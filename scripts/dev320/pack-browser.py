"""Create a local viaim workbench, including its renderer, font and linked files."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

from build_bundle import build

build()
ROOT = Path(__file__).resolve().parents[2]
output = ROOT / 'review' / 'viaim-icons-workbench.zip'
folders = ['src','assets/product-ui','scripts','vendor','design','svg','review']
files = [*ROOT.glob('*.html'), *ROOT.glob('*.css'), ROOT / 'README.md']
for folder in folders:
    files.extend((ROOT / folder).rglob('*'))
with ZipFile(output,'w',compression=ZIP_DEFLATED,compresslevel=7) as package:
    for item in sorted(files):
        if not item.is_file() or item == output or item.name == 'interactions.zip':
            continue
        if '__pycache__' in item.parts or item.name.startswith('.'):
            continue
        package.write(item, Path('viaim Design') / item.relative_to(ROOT))
with ZipFile(output) as package:
    assert package.testzip() is None
    print(output, len(package.infolist()), 'files')
