"""Validate production links, owned OSS URLs, and absence of private build material."""
from html.parser import HTMLParser
import json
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
assert count > 200
assert not errors, '\n'.join(errors)
print(f'Production links and {count} screenshot references verified')
