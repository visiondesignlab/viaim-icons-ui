"""Import the reviewed V7 CSV without dropping any source records or similar states."""
import argparse
import csv
import hashlib
import json
import os
import struct
from pathlib import Path
from collections import Counter

ROOT = Path(__file__).resolve().parents[2]

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--originals', type=Path, required=True)
    p.add_argument('--review', type=Path, required=True)
    args = p.parse_args()
    old = json.loads((ROOT / 'assets/product-ui/catalog.json').read_text())
    rows = list(csv.DictReader((args.review / '01-全量索引.csv').open(encoding='utf-8-sig')))
    assert len(rows) == 10097 and len({r['节点'] for r in rows}) == 10097
    variants = old['mockupVariants']
    for v in variants:
        v['simulated'] = False
    mapping = {('Android Pixel 10','竖屏'):'pixel-10-portrait', ('iPhone Air','竖屏'):'air-portrait',
        ('iPad Air 13-inch M4','横屏'):'ipad-landscape', ('iPad Air 13-inch M4','竖屏'):'ipad-portrait',
        ('iPhone Duo','内屏横屏'):'duo-white-inner-landscape', ('iPhone Duo','内屏竖屏'):'duo-white-inner-portrait',
        ('iPhone Duo','外屏竖屏'):'duo-white-outer-portrait'}
    models = {v['id']:v for v in variants}
    aliases = {'P029.home': '首页 · 未开始倾听', 'P037.recording': '正在录音 · 实时转写', 'P038.translation': '实时翻译 · 译文与原文', 'P043.editor': '文档编辑', 'P066.tasks': '任务中心', 'P074.now': '现在 · 未开始倾听的时间轴'}
    assets = ROOT / 'assets/product-ui/assets/v7'
    seen, items = {}, []
    for row in rows:
        sha = row['SHA256']
        if sha not in seen:
            original = (args.originals / row['原图相对路径']).resolve()
            assert original.is_relative_to(args.originals.resolve())
            raw = original.read_bytes()
            assert len(raw) == int(row['字节数']) and hashlib.sha256(raw).hexdigest() == sha
            assert raw[:8] == b'\x89PNG\r\n\x1a\n'
            assert struct.unpack('>II',raw[16:24]) == (int(row['宽']),int(row['高']))
            thumb = args.review / 'thumbs' / (sha[:20]+'.webp')
            thumb_bytes = thumb.read_bytes()
            thumb_sha = hashlib.sha256(thumb_bytes).hexdigest()
            for source, dest in [(original,assets/'originals'/(sha+'.png')), (thumb,assets/'thumbnails'/(thumb_sha+'.webp'))]:
                dest.parent.mkdir(parents=True, exist_ok=True)
                if not dest.exists(): os.link(source,dest)
            seen[sha] = {'src':'assets/v7/originals/'+sha+'.png','sha256':sha,'bytes':len(raw),
                'thumbnail':{'src':'assets/v7/thumbnails/'+thumb_sha+'.webp','sha256':thumb_sha,'bytes':len(thumb_bytes)}}
        variant_id = mapping[row['机型'],row['姿态']]
        v = models[variant_id]
        items.append({'id':'v7-'+row['节点'].replace(':','-'),'name':row['原始名称'],
            'module':' · '.join(filter(None,[row['地区'],row['用途']])), 'groupId':'v7-group-'+row['页面组'],
            'language':row['语言'],'region':row['地区'] or '未区分地区','purpose':row['用途'],
            'sourceNode':row['节点'],'variantId':variant_id,'deviceId':v['deviceId'],'viewId':v['viewId'],
            'width':int(row['宽']),'height':int(row['高']),'nativeScale':2 if 'iPad' in row['机型'] else 3,
            **seen[sha], **({'aliases':[aliases[row['原始名称']]]} if row['原始名称'] in aliases else {})})
    # Prefer the familiar native home screen; source records retain stable Figma-node ids.
    items.sort(key=lambda i:(i['id']!='v7-45-4', i['groupId'], i['language']!='zh-Hans',i['deviceId']!='iphone-air',i['id']))
    labels={'zh-Hans':'简体中文','en':'English','ja':'日本語','ko':'한국어','th':'ไทย','zh-HK':'香港繁中','es':'Español','ar':'العربية'}
    catalog = {'version':'V7','library':True,'sourceLabel':'Capture V7 · 全量截图','sourceManifestSha256':hashlib.sha256((args.review/'01-全量索引.csv').read_bytes()).hexdigest(),
        'sourceLabelDetail':'已整理的 Figma Capture V7 原始导出','defaultVariantId':'air-portrait',
        'items':items,'locales':[{'id':k,'label':v} for k,v in labels.items()],
        'mockupVariants':variants,'simulation':{'layouts':{},'note':''},
        'stats':{'records':len(items),'originals':len(seen),'groups':len({i['groupId'] for i in items})}}
    (ROOT / 'assets/product-ui/catalog.json').write_text(json.dumps(catalog,ensure_ascii=False,separators=(',',':'))+'\n')
    print(json.dumps(catalog['stats']),flush=True)

if __name__ == '__main__': main()
