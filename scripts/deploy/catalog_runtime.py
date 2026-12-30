"""Small first-screen data and on-demand catalog metadata; source URLs stay identical."""
import copy
import json
from pathlib import Path
from storage import CONFIG, PREFIX


def encode(catalog):
    result = copy.deepcopy(catalog)
    base = CONFIG['assetBaseUrl'] + '/' + PREFIX
    result['compactAssets'] = base
    for item in result['items']:
        sha = item['sha256']
        assert item.pop('src') == base + 'originals/' + sha + '/' + sha + '.png'
        thumb = item['thumbnail']
        sha = thumb['sha256']
        assert thumb.pop('src') == base + 'thumbnails/' + sha + '/' + sha + '.webp'
        assert thumb.pop('previewSrc') == 'thumb-cache/' + sha + '.webp'
    return result


def dump(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':'))


def install(catalog, directory, html_path):
    compact = encode(catalog)
    (directory / 'catalog-index.json').write_text(dump(compact) + '\n')
    group_ids = list(dict.fromkeys(item['groupId'] for item in catalog['items']))
    page_for = {group: n // 24 for n, group in enumerate(group_ids)}
    pages = [[] for _ in range((len(group_ids) + 23) // 24)]
    index = {'ids': {}, 'names': {}}
    for item in compact['items']:
        page = page_for[item['groupId']]
        pages[page].append(item)
        index['ids'][item['id']] = page
        index['names'].setdefault(item['name'], set()).add(page)
    index['names'] = {name: sorted(value) for name, value in index['names'].items()}
    (directory / 'entry-index.json').write_text(dump(index) + '\n')
    target = directory / 'catalog-pages'
    target.mkdir()
    for number, items in enumerate(pages):
        (target / (str(number) + '.json')).write_text(dump({'items': items, 'compactAssets': compact['compactAssets']}) + '\n')
    boot = {**compact, 'items': pages[0], 'partial': True}
    # Inert JSON is preserved by SPA navigation; literal '<' cannot close its tag.
    embedded = dump(boot).replace('<', '\\u003c')
    html = html_path.read_text().replace('<script src="src/load-studio.js', '<script id="product-bootstrap" type="application/json">' + embedded + '</script>\n<script src="src/load-studio.js')
    first = []
    for item in catalog['items']:
        if item['groupId'] not in {i['groupId'] for i in first}:
            first.append(item)
        if len(first) == 3:
            break
    # Only the ordinary first screen is hinted. Shared/filtered views choose their
    # actual images after the tiny entry lookup instead of fetching unrelated ones.
    hints = [["assets/product-ui/" + item['thumbnail']['previewSrc'], media] for item, media in zip(first, ['', '(min-width: 901px)', '(min-width: 1701px)'])]
    hints.append(['assets/product-ui/' + catalog['mockupVariants'][0]['frame']['previewSrc'], ''])
    hint_script = '''<script>(()=>{const p=new URLSearchParams(location.search);if([...p.keys()].some(k=>k==='q'||k==='group'||k==='category'||k==='browse'||k==='filters'||k.startsWith('filter-'))||p.get('shot')&&p.get('shot')!==%s)return;for(const [href,media] of %s){if(media&&!matchMedia(media).matches||href.includes('/frame-cache/')&&p.get('export')==='raw')continue;const l=document.createElement('link');l.rel='preload';l.as='image';l.href=href;l.fetchPriority='high';document.head.append(l)}})();</script>''' % (json.dumps(first[0]['id']), dump(hints))
    html = html.replace('<link rel="stylesheet" href="vendor/geist/latin.css">', hint_script + '\n<link rel="stylesheet" href="vendor/geist/latin.css">')
    html_path.write_text(html)
    return {'bootstrapRecords': len(boot['items']), 'bootstrapBytes': len(embedded.encode()), 'pages': len(pages)}
