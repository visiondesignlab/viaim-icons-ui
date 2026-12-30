"""Verified, reproducible same-origin copies of OSS thumbnails for fast browsing."""
import hashlib
import json
from pathlib import Path
import subprocess
from zipfile import ZipFile, ZipInfo, ZIP_STORED

from storage import ROOT

PIN = ROOT / 'deployment/thumbnail-cache.json'


def thumbnails(catalog):
    return {item['thumbnail']['sha256'] + '.webp': item['thumbnail'] for item in catalog['items']}


def verify(content, metadata):
    if len(content) != metadata['bytes'] or hashlib.sha256(content).hexdigest() != metadata['sha256']:
        raise ValueError('Thumbnail cache content does not match the source catalog')


def create_archive():
    catalog = json.loads((ROOT / 'assets/product-ui/catalog.json').read_text())
    output = ROOT / 'output/thumbnail-cache/v7-thumbnails.zip'
    output.parent.mkdir(parents=True, exist_ok=True)
    with ZipFile(output, 'w', compression=ZIP_STORED) as archive:
        for name, metadata in sorted(thumbnails(catalog).items()):
            content = (ROOT / 'assets/product-ui' / metadata['src']).read_bytes()
            verify(content, metadata)
            info = ZipInfo(name, date_time=(2026, 1, 1, 0, 0, 0))
            info.external_attr = 0o100644 << 16
            archive.writestr(info, content)
    digest = hashlib.sha256(output.read_bytes()).hexdigest()
    pin = {'url': 'https://github.com/visiondesignlab/viaim-icons-ui/releases/download/thumbnail-cache-v7/v7-thumbnails.zip',
           'sha256': digest, 'bytes': output.stat().st_size, 'files': len(thumbnails(catalog))}
    PIN.write_text(json.dumps(pin, indent=2) + '\n')
    print(json.dumps(pin))


def install(catalog, destination):
    expected = thumbnails(catalog)
    pin = json.loads(PIN.read_text())
    if pin['files'] != len(expected):
        raise ValueError('Thumbnail cache pin does not match catalog')
    # Local originals are ignored by Git. Clean CI fetches a fixed, hashed bundle.
    local = ROOT / 'assets/product-ui/assets/v7/thumbnails'
    destination.mkdir(parents=True, exist_ok=True)
    if all((local / name).is_file() for name in expected):
        for name, metadata in expected.items():
            content = (local / name).read_bytes()
            verify(content, metadata)
            (destination / name).write_bytes(content)
        return
    cache = ROOT / '.deploy' / (pin['sha256'] + '.zip')
    cache.parent.mkdir(parents=True, exist_ok=True)
    def valid():
        return cache.is_file() and cache.stat().st_size == pin['bytes'] and hashlib.sha256(cache.read_bytes()).hexdigest() == pin['sha256']
    if not valid():
        partial = cache.with_suffix('.partial')
        subprocess.run(['curl', '--fail', '--location', '--retry', '3', '--max-time', '300',
                        '--max-filesize', str(pin['bytes']), '--output', str(partial), pin['url']], check=True)
        partial.replace(cache)
    if not valid():
        raise ValueError('Thumbnail cache archive failed SHA-256 verification')
    with ZipFile(cache) as archive:
        if len(archive.infolist()) != len(expected) or set(archive.namelist()) != set(expected):
            raise ValueError('Unexpected thumbnail cache entries')
        for name, metadata in expected.items():
            if archive.getinfo(name).file_size != metadata['bytes']:
                raise ValueError('Thumbnail cache size mismatch')
            content = archive.read(name)
            verify(content, metadata)
            (destination / name).write_bytes(content)


if __name__ == '__main__':
    create_archive()
