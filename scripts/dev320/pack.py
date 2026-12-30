"""Package base icons, source mappings and proofs. Keep the local SVGs in sync."""
from pathlib import Path
import csv, json, re, shutil, sys, zipfile
from collections import defaultdict
from xml.etree import ElementTree as ET
art=Path(sys.argv[1])
catalog=json.loads((art/'stats.json').read_text())
root=Path('design/dev320')
safe=lambda name:re.sub(r'[/\\:\x00-\x1f]','-',name)
mapping=defaultdict(dict)
with (root/'映射清单.csv').open(encoding='utf-8-sig') as f:
    for row in csv.DictReader(f):
        source=row['来源'];name=safe(row['原名或组件'])
        for key in row['新图标 ID（含状态）'].split(' | '):
            mapping[source].setdefault(name,dict())[key]=True
icons={item['id']:item for item in catalog}
readme='viaim 国内 3.2.0 · 8b1f0e97\n\n标准图形按工作台 ID 命名，各形态均为独立的 24 px SVG。\n原名目录按来源索引到同一套线性图形。代码组件目录收录关联的基础图形。动态传入的网络图像由调用端提供。\n推荐样式采用 line 目录的单色线性，共用墨色 #343731 和 2 px 标准线宽。分层动态外描边在 24 px 下为 2 px。三种样式为线性（line）、双色面性（bulk）、分层动态（layered）。duo 是线性的双色配色。所有文件均为无阴影静态帧。\n静态包可直接导入设计工具。更多颜色、线宽、尺寸、PNG、动态 SVG 和组件可在工作台导出。\n'
target=Path('review/viaim-dev320-24px.zip')
tmp=target.with_suffix('.tmp')
with zipfile.ZipFile(tmp,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=8) as z:
    for item in catalog:
        for variant,stats in item['variants'].items():
            assert stats['n']>0
            file=art/variant/(item['id']+'.svg')
            svg=ET.parse(file).getroot()
            assert svg.attrib['width']==svg.attrib['height']=='24'
            z.write(file,'标准图形/'+variant+'/'+file.name)
    for source,entries in mapping.items():
        for name,keys in entries.items():
            for key in keys:
                assert key in icons,key
                dest=(name+'/'+key if len(keys)>1 else name)+'.svg'
                z.write(art/'line'/(key+'.svg'),'原名/'+source+'/'+dest)
    z.write(root/'映射清单.csv','映射清单.csv')
    z.write(root/'新增图标清单.csv','新增图标清单.csv')
    for i in range(1,(sum(item.get('added',False) for item in catalog)+74)//75+1):
        z.write(f'review/new-styles-{i}.png',f'新增图标三种样式校样 {i}.png')
    for i in range(1,4):
        z.write(f'review/motion/motion-{i}.png',f'新增图标分层动作 {i}.png')
    for i in range(1,(sum(not item.get('added',False) for item in catalog)+39)//40+1):
        z.write(f'review/original/motion-{i}.png',f'原有图标分层动作 {i}.png')
    z.write('review/original-optical-pass.png','原有图标调整前后.png')
    z.write('review/new-optical-pass.png','新增图标调整前后.png')
    z.write('review/layered-outline.png','分层动态描边校样.png')
    z.write('review/dev320-styles.png','业务图标三种样式校样.png')
    z.write('review/dictionary-styles.png','字典三种样式校样.png')
    common_count=sum(item['group']=='common' for item in catalog)
    for i in range(1, (common_count+74)//75+1):
        z.write(f'review/common-styles-{i}.png',f'通用图标三种样式校样 {i}.png')
    z.write('vendor/kubai/LICENSE-ICONS','LICENSE-ICONS.txt')
    z.write('vendor/kubai/LICENSE','KUBAI-LICENSE.txt')
    z.write('vendor/inter/LICENSE.txt','INTER-OFL.txt')
    z.writestr('使用说明.txt',readme)
with zipfile.ZipFile(tmp) as z:
    assert z.testzip() is None
    assert len(z.namelist())==len(set(z.namelist()))
    for source,entries in mapping.items():
        assert sum(p.startswith('原名/'+source+'/') for p in z.namelist())==sum(map(len,entries.values()))
    print(len(catalog),'标准图形',len(z.namelist()),'压缩包文件',round(tmp.stat().st_size/1024**2,2),'MiB')
tmp.replace(target)

for item in catalog:
    name=item['id']+'.svg'
    targets=[('business','layered'),('business-line','line')] if item['group']=='business' else [('common','line')]
    for folder,variant in targets:
        dest=Path('svg')/folder/name
        dest.parent.mkdir(parents=True,exist_ok=True)
        shutil.copyfile(art/variant/name,dest)
