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


# All fields needed for search, filters, counts and controls, without asset hashes.
# Columns choose a dictionary only when it is smaller than their plain values.
META_KEYS = ('sourceNode', 'name', 'module', 'groupId', 'language', 'region', 'purpose',
             'variantId', 'width', 'height', 'nativeScale', 'aliases')

def interaction_columns(items):
    columns = []
    for key in META_KEYS:
        values = [item.get(key) for item in items]
        unique = list(dict.fromkeys(dump(value) for value in values))
        indices = {value: n for n, value in enumerate(unique)}
        plain = [key, values]
        dictionary = [key, [json.loads(value) for value in unique],
                      [indices[dump(value)] for value in values]]
        columns.append(min((plain, dictionary), key=lambda value: len(dump(value))))
    return columns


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
    boot = {**compact, 'items': pages[0], 'interactionColumns': interaction_columns(catalog['items'])}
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
    # Discover interaction scripts with the document, not after the loader RTT.
    files = ('vendor/kubai/ui.js', 'src/site.js', 'src/product-export.js',
             'src/product-uploads.js', 'src/product-gallery.js', 'src/product-ui.js')
    import re
    revision = re.search(r'src/load-studio.js(\?[^"]+)', html).group(1)
    preloads = ''.join('<link rel="preload" as="script" href="' + name + revision + '">\n' for name in files)
    html = html.replace('<link rel="stylesheet" href="vendor/geist/latin.css">', preloads + '<link rel="stylesheet" href="vendor/geist/latin.css">')
    html_path.write_text(html)
    return {'bootstrapRecords': len(boot['items']), 'bootstrapBytes': len(embedded.encode()), 'pages': len(pages)}
