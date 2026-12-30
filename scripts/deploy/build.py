"""Create a public website artifact; screenshot bytes stay in the owned OSS prefix."""
import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys

from storage import CONFIG, ROOT, url, verified_manifest
from frame_previews import install as install_frames
from thumbnail_cache import install as install_thumbnails
from catalog_runtime import install as install_catalog_runtime

OUTPUT = ROOT / 'dist'
PAGES = ('index.html', 'studio.html', 'docs.html', 'corner-lab.html', 'product-ui.html')
SCRIPTS = ('load-studio', 'site', 'catalogue.bundle', 'icon-detail', 'browser', 'docs', 'studio',
           'corner-lab', 'product-export', 'product-uploads', 'product-gallery', 'product-viewer', 'product-ui')


def main():
    subprocess.run([sys.executable, str(ROOT / 'scripts/dev320/build_bundle.py')], check=True)
    assets = verified_manifest()
    if OUTPUT.exists():
        if not (OUTPUT / '.viaim-tools-build').exists():
            raise ValueError('Refusing to replace an unowned output directory')
        shutil.rmtree(OUTPUT)
    OUTPUT.mkdir()
    (OUTPUT / '.viaim-tools-build').write_text('viaim-design-tools\n')
    allowed = [ROOT / page for page in PAGES] + list(ROOT.glob('*.css'))
    allowed += [ROOT / 'src' / (name + '.js') for name in SCRIPTS]
    allowed += [p for name in ('vendor', 'svg') for p in (ROOT / name).rglob('*') if p.is_file() and not p.name.startswith('.')]
    allowed += [ROOT / 'review/viaim-dev320-24px.zip',
                ROOT / 'design/dev320/映射清单.csv']
    catalog_bytes = (ROOT / 'assets/product-ui/catalog.json').read_bytes()
    revision = hashlib.sha256(b''.join(p.read_bytes() for p in sorted(allowed + list((ROOT / 'scripts/deploy').glob('*.py')))) + catalog_bytes +
                              CONFIG['siteUrl'].encode() + json.dumps(assets, sort_keys=True).encode()).hexdigest()[:16]
    for source in allowed:
        target = OUTPUT / source.relative_to(ROOT)
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, target)
        if target.suffix == '.html':
            text = target.read_text().replace('?v=product-1', '?v=' + revision).replace('· viaim Design', '· viaim 设计工具')
            if target.name == 'index.html' and 'views' in target.parts:
                for path, item in assets.items():
                    if path.startswith('review/product-ui/views/'):
                        text = text.replace('"' + Path(path).name + '"', '"' + url(item) + '"')
            target.write_text(text)
    catalog = json.loads(catalog_bytes)

    def rewrite(value):
        if isinstance(value, dict):
            return {key: url(assets['assets/product-ui/' + child]) if key == 'src' and isinstance(child, str)
                    else rewrite(child) for key, child in value.items()}
        if isinstance(value, list):
            return [rewrite(child) for child in value]
        return value

    target = OUTPUT / 'assets/product-ui/catalog.json'
    target.parent.mkdir(parents=True)
    published = rewrite(catalog)
    install_thumbnails(catalog, target.parent / 'thumb-cache')
    for item in published['items']:
        item['thumbnail']['previewSrc'] = 'thumb-cache/' + item['thumbnail']['sha256'] + '.webp'
    install_frames(catalog, published, target.parent)
    target.write_text(json.dumps(published, ensure_ascii=False, separators=(',', ':')) + '\n')
    print(install_catalog_runtime(published, target.parent, OUTPUT / 'product-ui.html'))
    (OUTPUT / '.nojekyll').touch()
    commit = subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True).strip()
    (OUTPUT / 'release.json').write_text(json.dumps({'version': revision, 'revision': revision, 'basePath': '/tools/', 'sourceCommit': commit,
        'siteUrl': CONFIG['siteUrl'], 'assetPrefix': CONFIG['prefix'], 'assetCount': len(assets)}, indent=2) + '\n')
    (OUTPUT / 'README.md').write_text('# viaim 设计工具\n\nPublic website artifacts for https://design.viaim.cn/tools/.\n'
                                    'Product screenshots are delivered from a dedicated OSS prefix.\n'
                                    'Third-party notices are included under vendor/.\n')
    print(f'Built {sum(p.is_file() for p in OUTPUT.rglob("*"))} files, revision {revision}, {len(assets)} OSS assets')


if __name__ == '__main__':
    main()
