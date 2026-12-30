"""Package a verified static release for the parent site's /tools/ mount."""
import hashlib
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

from storage import ROOT

source = ROOT / 'dist'
assert (source / '.viaim-tools-build').exists()
release = json.loads((source / 'release.json').read_text())
output = ROOT / 'output/release'
output.mkdir(parents=True, exist_ok=True)
target = output / 'viaim-design-tools.zip'
with ZipFile(target, 'w', compression=ZIP_DEFLATED, compresslevel=9) as archive:
    for item in sorted(source.rglob('*')):
        if not item.is_file() or item.name.startswith('.'):
            continue
        name = item.relative_to(source).as_posix()
        info = ZipInfo(name, date_time=(2026, 1, 1, 0, 0, 0))
        info.compress_type = ZIP_DEFLATED
        info.external_attr = 0o100644 << 16
        archive.writestr(info, item.read_bytes())
digest = hashlib.sha256(target.read_bytes()).hexdigest()
(output / 'viaim-design-tools.zip.sha256').write_text(digest + '  viaim-design-tools.zip\n')
(output / 'release.json').write_text(json.dumps({**release, 'archiveSha256': digest, 'archiveBytes': target.stat().st_size}, indent=2) + '\n')
print(json.dumps({'archive': str(target), 'sha256': digest, 'bytes': target.stat().st_size, **release}))
