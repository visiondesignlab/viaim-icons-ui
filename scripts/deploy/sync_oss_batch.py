"""Resumable full-byte OSS verification through curl's reusable connection pool.

The SDK signs PUT requests; signed URLs stay on stdin. No remote deletes.
"""
import argparse
import base64
from concurrent.futures import ThreadPoolExecutor, as_completed
import hashlib
import json
import mimetypes
from pathlib import Path
import subprocess
import tempfile
from urllib.parse import urlsplit
import oss2
from storage import CONFIG, ROOT, PREFIX, MANIFEST, files, url
from sync_oss import credentials

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--credentials-config',required=True)
    parser.add_argument('--credentials-csv')
    parser.add_argument('--batches',type=int,default=2)
    parser.add_argument('--connections',type=int,default=8)
    parser.add_argument('--chunk-size',type=int,default=25)
    args=parser.parse_args()
    key,secret=credentials(args)
    bucket=oss2.Bucket(oss2.Auth(key,secret),CONFIG['endpoint'],CONFIG['bucket'])
    assets=dict(files())
    site=urlsplit(CONFIG['siteUrl']);origin=site.scheme+'://'+site.netloc
    journal=ROOT/'.deploy/oss-verified.jsonl';journal.parent.mkdir(exist_ok=True)
    completed=set()
    if journal.exists():
        for line in journal.read_text().splitlines():
            try:
                item=json.loads(line)
                if item.get('origin')==origin and item.get('cors'):completed.add(item['key'])
            except (ValueError,KeyError):pass
    remaining=[(path,item) for path,item in assets.items() if item['key'] not in completed]
    print(f'Resuming {len(remaining)} objects; {len(assets)-len(remaining)} already verified',flush=True)

    def batch(rows):
        with tempfile.TemporaryDirectory(prefix='viaim-v7-oss-') as temp:
            folder=Path(temp)
            def transfer(method,selected):
                configs=[]
                for index,(path,item) in selected:
                    if not item['key'].startswith(PREFIX):raise ValueError('Out of scope')
                    headers={'Origin':origin} if method!='PUT' else {
                        'Content-Type':mimetypes.guess_type(path)[0] or 'application/octet-stream',
                        'Cache-Control':'public, max-age=31536000, immutable',
                        'x-oss-forbid-overwrite':'true','x-oss-meta-sha256':item['sha256']}
                    if method=='PUT':
                        body=(ROOT/path).read_bytes()
                        if hashlib.sha256(body).hexdigest()!=item['sha256']:raise ValueError('Local asset changed')
                        headers['Content-MD5']=base64.b64encode(hashlib.md5(body).digest()).decode()
                    address=bucket.sign_url(method,item['key'],7200,headers=headers) if method=='PUT' else url(item)
                    settings=['url = '+json.dumps(address),'request = '+json.dumps(method),
                        'connect-timeout = 10','max-time = 45','retry = 1','retry-all-errors','retry-delay = 1',
                        'output = '+json.dumps(str(folder/(method+str(index)))),
                        'dump-header = '+json.dumps(str(folder/(method+str(index)+'.headers'))),
                        'write-out = '+json.dumps(str(index)+' %{http_code}\\n')]
                    settings += ['header = '+json.dumps(k+': '+v) for k,v in headers.items()]
                    if method=='PUT':settings.append('upload-file = '+json.dumps(str((ROOT/path).resolve())))
                    if method=='HEAD':settings.append('head')
                    configs.append('\n'.join(settings))
                if not configs:return {}
                result=subprocess.run(['curl','--parallel','--parallel-max',str(args.connections),'--silent','--show-error','--config','-'],
                    input='\nnext\n'.join(configs)+'\n',text=True,capture_output=True,timeout=1200)
                statuses={}
                for line in result.stdout.replace('\\n','\n').splitlines():
                    parts=line.split()
                    if len(parts)==2 and all(x.isdigit() for x in parts):statuses[int(parts[0])]=int(parts[1])
                return statuses
            selected=list(enumerate(rows));existing=transfer('HEAD',selected)
            writes=transfer('PUT',[pair for pair in selected if existing.get(pair[0])==404])
            reads=transfer('GET',[pair for pair in selected if existing.get(pair[0])==200 or writes.get(pair[0]) in (200,409)])
            results=[]
            for index,(path,item) in selected:
                downloaded=folder/('GET'+str(index));headers=folder/('GET'+str(index)+'.headers')
                ok=reads.get(index)==200 and downloaded.exists() and downloaded.stat().st_size==item['bytes']
                if ok:
                    ok=hashlib.sha256(downloaded.read_bytes()).hexdigest()==item['sha256']
                    cors=[line.split(':',1)[1].strip() for line in headers.read_text().splitlines() if line.lower().startswith('access-control-allow-origin:')]
                    ok=ok and bool(cors) and cors[-1] in (origin,'*')
                results.append((item['key'],ok,{'put':writes.get(index),'get':reads.get(index)}))
            return results
    count=len(assets)-len(remaining);failed=[]
    with journal.open('a') as checkpoint,ThreadPoolExecutor(max_workers=args.batches) as pool:
        tasks=[pool.submit(batch,remaining[i:i+args.chunk_size]) for i in range(0,len(remaining),args.chunk_size)]
        for task in as_completed(tasks):
            for key,ok,status in task.result():
                if ok:
                    checkpoint.write(json.dumps({'key':key,'origin':origin,'cors':True})+'\n');count+=1
                else:failed.append(key);print('Failed '+key+' '+json.dumps(status),flush=True)
            checkpoint.flush();print(f'Verified {count}/{len(assets)}; failed {len(failed)}',flush=True)
    if failed:raise ValueError(f'{len(failed)} failed; rerun to resume')
    temporary=MANIFEST.with_suffix('.tmp');temporary.write_text(json.dumps({'prefix':PREFIX,'assets':assets},ensure_ascii=False,indent=2)+'\n');temporary.replace(MANIFEST)
    print('All objects verified by anonymous SHA-256 and production CORS; manifest saved',flush=True)

if __name__=='__main__':main()
