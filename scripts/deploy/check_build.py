"""Validate production links, owned OSS URLs, and absence of private build material."""
from html.parser import HTMLParser
import json
import hashlib
from pathlib import Path
from urllib.parse import unquote, urlsplit

from storage import CONFIG, ROOT, PREFIX

OUTPUT = ROOT / 'dist'
errors = []


class Links(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.source = source

    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            if name not in ('href', 'src') or not value:
                continue
            parsed = urlsplit(value)
            if parsed.scheme or parsed.netloc or not parsed.path:
                continue
            target = (OUTPUT / unquote(parsed.path).lstrip('/')) if parsed.path.startswith('/') else (self.source.parent / unquote(parsed.path))
            if not target.resolve().is_relative_to(OUTPUT.resolve()) or not target.exists():
                errors.append(f'{self.source.relative_to(OUTPUT)}: missing {value}')


for source in OUTPUT.rglob('*.html'):
    Links(source).feed(source.read_text())
for source in OUTPUT.rglob('*'):
    if source.is_file() and (source.suffix in ('.py', '.csv') and 'design/dev320' not in source.as_posix()
                            or source.name.startswith('.env') or '.git' in source.parts):
        errors.append(f'Unexpected public file: {source.relative_to(OUTPUT)}')
catalog = json.loads((OUTPUT / 'assets/product-ui/catalog.json').read_text())
count = 0


def visit(value):
    global count
    if isinstance(value, dict):
        for key, child in value.items():
            if key == 'src':
                assert child.startswith(CONFIG['assetBaseUrl'] + '/' + PREFIX), child
                count += 1
            visit(child)
    elif isinstance(value, list):
        for child in value:
            visit(child)


visit(catalog)
assert catalog.get('library') is True
assert len(catalog['items']) == 10097
assert len({item['id'] for item in catalog['items']}) == 10097
assert len({item['src'] for item in catalog['items']}) == 10040
assert len({item['groupId'] for item in catalog['items']}) == 1496
assert all('/originals/' in item['src'] and '/thumbnails/' in item['thumbnail']['src'] for item in catalog['items'])
assert not catalog['simulation']['layouts']
cache = {}
for item in catalog['items']:
    thumbnail = item['thumbnail']
    path = OUTPUT / 'assets/product-ui' / thumbnail['previewSrc']
    assert path.resolve().is_relative_to((OUTPUT / 'assets/product-ui/thumb-cache').resolve())
    cache[path] = thumbnail
for path, thumbnail in cache.items():
    content = path.read_bytes()
    assert len(content) == thumbnail['bytes']
    assert hashlib.sha256(content).hexdigest() == thumbnail['sha256']
assert len(cache) == 10010
assert count > 200
assert not errors, '\n'.join(errors)
print(f'Production links and {count} screenshot references verified')

# Runtime data must reconstruct the complete published catalog without loss.
from catalog_runtime import encode
runtime = json.loads((OUTPUT / 'assets/product-ui/catalog-index.json').read_text())
assert runtime == encode(catalog)
entry = json.loads((OUTPUT / 'assets/product-ui/entry-index.json').read_text())
page_items = []
for number in range(63):
    page = json.loads((OUTPUT / f'assets/product-ui/catalog-pages/{number}.json').read_text())
    assert len({i['groupId'] for i in page['items']}) <= 24
    for item in page['items']:
        assert entry['ids'][item['id']] == number
        assert number in entry['names'][item['name']]
    page_items.extend(page['items'])
assert sorted(page_items, key=lambda x: x['id']) == sorted(runtime['items'], key=lambda x: x['id'])
import re
boot = json.loads(re.search(r'<script id="product-bootstrap" type="application/json">(.*?)</script>', (OUTPUT / 'product-ui.html').read_text()).group(1))
assert 'partial' not in boot and len(boot['items']) == 84
from catalog_runtime import interaction_columns, META_KEYS
assert boot['interactionColumns'] == interaction_columns(catalog['items'])
metadata = [{} for _ in catalog['items']]
for column in boot['interactionColumns']:
    key, values, *indices = column
    for n, item in enumerate(metadata):
        item[key] = values[indices[0][n] if indices else n]
for actual, item in zip(metadata, catalog['items']):
    assert actual == {key: item.get(key) for key in META_KEYS}
    assert item['id'] == 'v7-' + item['sourceNode'].replace(':', '-')
    variant = next(v for v in catalog['mockupVariants'] if v['id'] == item['variantId'])
    assert (item['deviceId'], item['viewId']) == (variant['deviceId'], variant['viewId'])
assert len({i['groupId'] for i in boot['items']}) == 24
assert boot['items'] == json.loads((OUTPUT / 'assets/product-ui/catalog-pages/0.json').read_text())['items']
for variant in catalog['mockupVariants']:
    for key in ('frame', 'shadow'):
        if not variant.get(key):
            continue
        path = OUTPUT / 'assets/product-ui' / variant[key]['previewSrc']
        assert hashlib.sha256(path.read_bytes()).hexdigest() == path.stem
print('Embedded bootstrap, compact index, 63 pages, lookup and preview overlays verified')
