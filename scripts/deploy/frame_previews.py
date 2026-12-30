"""Small device overlays for UI previews; export sources remain unchanged."""
import hashlib
import io
from PIL import Image
from storage import ROOT


def install(source, published, directory):
    target = directory / 'frame-cache'
    target.mkdir()
    for original, output in zip(source['mockupVariants'], published['mockupVariants']):
        for key in ('frame', 'shadow'):
            asset = original.get(key)
            if not asset:
                continue
            path = ROOT / 'assets/product-ui' / asset['src']
            raw = path.read_bytes()
            assert hashlib.sha256(raw).hexdigest() == asset['sha256']
            if path.suffix == '.svg':
                content, suffix = raw, '.svg'
            else:
                with Image.open(path) as image:
                    image.thumbnail((512, 512), Image.Resampling.LANCZOS)
                    buffer = io.BytesIO()
                    image.save(buffer, format='WEBP', quality=90, method=6)
                    content, suffix = buffer.getvalue(), '.webp'
            name = hashlib.sha256(content).hexdigest() + suffix
            (target / name).write_bytes(content)
            output[key]['previewSrc'] = 'frame-cache/' + name
