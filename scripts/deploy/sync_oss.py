"""Upload only owned screenshot assets; preserve bucket CORS and all existing objects.

Requires oss2. Credentials are read from the environment or a local config/CSV,
never written to the manifest. Every object is anonymously read and hashed.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor, as_completed
import csv
import hashlib
import json
import mimetypes
import os
from pathlib import Path
import threading
import time
from urllib.parse import urlsplit

import requests
import oss2
from oss2.models import BucketCors, CorsRule
from storage import CONFIG, MANIFEST, PREFIX, ROOT, files


def credentials(args):
    csv_path = args.credentials_csv
    if args.credentials_config:
        csv_path = json.loads(Path(args.credentials_config).read_text())['credentialsCsv']
    if csv_path:
        with open(csv_path, encoding='utf-8-sig') as stream:
            row = next(csv.DictReader(stream))
        return row['AccessKey ID'], row['AccessKey Secret']
    return os.environ['OSS_ACCESS_KEY_ID'], os.environ['OSS_ACCESS_KEY_SECRET']


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--credentials-config')
    parser.add_argument('--credentials-csv')
    parser.add_argument('--configure-cors', action='store_true')
    parser.add_argument('--verify-only', action='store_true')
    parser.add_argument('--workers', type=int, default=16)
    parser.add_argument('--head-only', action='store_true', help='CI checks availability, size and CORS after full upload verification')
    parser.add_argument('--check-cors', action='store_true', help='Require browser-readable responses from the production origin')
    args = parser.parse_args()
    if CONFIG['prefix'] != PREFIX or CONFIG['bucket'] != 'viaim-design':
        raise ValueError('Unexpected storage destination')
    bucket = None
    if not args.verify_only:
        key, secret = credentials(args)
        bucket = oss2.Bucket(oss2.Auth(key, secret), CONFIG['endpoint'], CONFIG['bucket'], connect_timeout=90)
    if args.configure_cors:
        if bucket is None:
            raise ValueError('CORS changes require authenticated mode')
        try:
            existing = bucket.get_bucket_cors()
            rules = existing.rules
            response_vary = existing.response_vary
        except oss2.exceptions.NoSuchCors:
            rules = []
            response_vary = True
        missing = [origin for origin in CONFIG['corsOrigins'] if not any(
            origin in rule.allowed_origins and {'GET', 'HEAD'}.issubset(rule.allowed_methods)
            for rule in rules)]
        if missing:
            if len(rules) >= 10:
                raise ValueError('CORS rule limit reached; preserve existing rules and review manually')
            rules.append(CorsRule(allowed_origins=missing, allowed_methods=['GET', 'HEAD'],
                                  allowed_headers=['Range'], expose_headers=['ETag', 'Content-Length', 'Content-Range', 'Accept-Ranges'], max_age_seconds=3600))
            bucket.put_bucket_cors(BucketCors(rules, response_vary=response_vary))
        actual = bucket.get_bucket_cors().rules
        assert all(any(origin in rule.allowed_origins and {'GET', 'HEAD'}.issubset(rule.allowed_methods)
                       for rule in actual) for origin in CONFIG['corsOrigins'])
        print('CORS read back; existing rules retained', flush=True)
    assets = dict(files())
    site = urlsplit(CONFIG['siteUrl'])
    origin = site.scheme + '://' + site.netloc

    journal = ROOT / '.deploy/oss-verified.jsonl'
    journal.parent.mkdir(exist_ok=True)
    verified = set()
    if not args.verify_only and journal.exists():
        for line in journal.read_text().splitlines():
            try:
                item = json.loads(line)
                if item.get('origin') == origin and item.get('cors') == args.check_cors: verified.add(item['key'])
            except (ValueError, KeyError): pass
    local = threading.local()

    def transfer(pair):
        path, item = pair
        key = item['key']
        if key in verified:return path
        if not key.startswith(PREFIX):
            raise ValueError('Out-of-scope object')
        if not hasattr(local, 'public'):
            local.public = oss2.Bucket(oss2.AnonymousAuth(), CONFIG['endpoint'], CONFIG['bucket'], connect_timeout=90)
            local.writer = oss2.Bucket(bucket.auth, CONFIG['endpoint'], CONFIG['bucket'], connect_timeout=90) if bucket else None
        writer = local.writer
        if writer is not None and not writer.object_exists(key):
            content_type = mimetypes.guess_type(path)[0] or 'application/octet-stream'
            writer.put_object_from_file(key, str(ROOT / path), headers={
                'Content-Type': content_type, 'Cache-Control': 'public, max-age=31536000, immutable'})
        response = (local.public.head_object if args.head_only else local.public.get_object)(key, headers={'Origin': origin})
        if args.head_only:
            if int(response.headers.get('Content-Length', -1)) != item['bytes']:
                raise ValueError(f'Object size verification failed: {path}')
        else:
            body = response.read()
            if len(body) != item['bytes'] or hashlib.sha256(body).hexdigest() != item['sha256']:
                raise ValueError(f'Object verification failed: {path}')
        if args.check_cors and response.headers.get('Access-Control-Allow-Origin') not in (origin, '*'):
            raise ValueError(f'CORS verification failed: {path}')
        return path

    def sync(pair):
        for attempt in range(5):
            try:
                return transfer(pair)
            except (oss2.exceptions.OssError, requests.exceptions.RequestException) as error:
                if attempt == 4 or (isinstance(error, oss2.exceptions.OssError) and 0 <= error.status < 500):
                    raise
                time.sleep(2 ** attempt)

    errors = []
    with ThreadPoolExecutor(max_workers=args.workers) as pool, journal.open('a') as checkpoint:
        tasks = {pool.submit(sync, pair):pair for pair in assets.items()}
        for index, task in enumerate(as_completed(tasks), 1):
            path, item = tasks[task]
            try:
                task.result()
                if not args.verify_only and item['key'] not in verified:
                    checkpoint.write(json.dumps({'key':item['key'],'origin':origin,'cors':args.check_cors})+'\n')
                    checkpoint.flush()
            except Exception as error:
                errors.append(path)
                print(f'Failed {path}: {type(error).__name__}', flush=True)
            if index % 100 == 0 or index == len(assets):
                print(f'Checked {index}/{len(assets)} objects; {len(errors)} failed', flush=True)
    if errors: raise ValueError(f'{len(errors)} objects failed verification; rerun to resume')
    if not args.verify_only:
        temporary = MANIFEST.with_suffix('.tmp')
        temporary.write_text(json.dumps({'prefix': PREFIX, 'assets': assets}, ensure_ascii=False, indent=2) + '\n')
        temporary.replace(MANIFEST)
    print(f'{len(assets)} public objects verified; no remote objects deleted', flush=True)


if __name__ == '__main__':
    main()
