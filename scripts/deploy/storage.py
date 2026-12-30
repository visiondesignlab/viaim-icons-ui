"""Owned product UI objects and a deterministic, credential-free manifest."""
import hashlib
import json
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[2]
CONFIG = json.loads((ROOT / 'deployment/storage.json').read_text())
MANIFEST = ROOT / 'deployment/oss-assets.json'
PREFIX = 'design-tools/product-ui/'


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def files():
    catalog = json.loads((ROOT / 'assets/product-ui/catalog.json').read_text())
    paths = set()

    def visit(value):
        if isinstance(value, dict):
            for key, child in value.items():
                if key == 'src' and isinstance(child, str):
                    paths.add('assets/product-ui/' + child)
                visit(child)
        elif isinstance(value, list):
            for child in value:
                visit(child)

    visit(catalog)
    paths.update(p.relative_to(ROOT).as_posix() for p in (ROOT / 'review/product-ui/views').glob('*.jpg'))
    for path in sorted(paths):
        source = (ROOT / path).resolve()
        if not source.is_relative_to(ROOT) or not source.is_file():
            raise ValueError(f'Missing or invalid asset: {path}')
        if '/screenshots/' in path:
            category = 'originals'
        elif '/simulated/' in path:
            category = 'simulated'
        elif path.startswith('review/'):
            category = 'thumbnails'
        else:
            category = 'mockups'
        sha = digest(source)
        key = PREFIX + category + '/' + sha + '/' + source.name
        yield path, {'key': key, 'sha256': sha, 'bytes': source.stat().st_size}


def url(item):
    if not item['key'].startswith(PREFIX):
        raise ValueError('Object is outside the design-tools namespace')
    return CONFIG['assetBaseUrl'] + '/' + quote(item['key'], safe='/@-._~')


def verified_manifest():
    manifest = json.loads(MANIFEST.read_text())
    expected = dict(files())
    if manifest.get('assets') != expected or manifest.get('prefix') != PREFIX:
        raise ValueError('OSS manifest is stale. Run sync_oss.py and verify uploaded objects first.')
    return expected
