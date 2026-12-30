"""Rebuild catalog from the 8b1f0e97 inventory. Run from the studio root with the inventory folder as argument."""
from inventory import base, sheet
from pathlib import Path
import collections, csv, json, re

root=Path('design/dev320')
skill=Path.home()/'.agents/skills/kubai-icons/icons-line'
def table(name):
    result={}
    for row in (root/(name+'.txt')).read_text().splitlines():
        if not row or row.startswith('#'):continue
        key,*values=row.split()
        for value in values: result[value.replace('~',' ')]=key
    return result
local=table('local-resources'); system=table('system-symbols')
source_rows=sheet(2)[1:]
core=[r for r in source_rows if r['B'] in ('功能与状态图标','自定义符号')]
system_rows=sheet(6)[1:]; code_rows=sheet(8)[1:]
states=dict((parts[0],parts[1:]) for row in (root/'code-components.txt').read_text().splitlines() if row and not row.startswith('#') for parts in [row.split()])
assert set(states)=={r['A'] for r in code_rows} and set(system)=={r['A'] for r in system_rows}
# Inventory is semantic input only. The artwork lives in src/glyphs-*.js.
sources=[]
shortnames={}
def clean(s):return re.sub(r'[^a-z0-9]+','-',s.lower()).strip('-')
def is_brand(key):
    return key.startswith('mark-') or key in ('game-console+ps','game-console+xb')
# These Kubai motifs include the lower-right mark in their own artwork in at
# least one style, independently of the generated corner-badge recipes.
native_corner_states={
    'bookmark-plus','calendar-clock','file-check','folder-input','folder-output',
    'folder-plus','image-down','image-plus','user-check','user-round-minus','user-round-plus',
}
# Keep independent commands and content types (including dictionary languages).
# Status artwork also exists as standalone Kubai IDs without a "+" modifier.
state_motifs={
    'badge-verified','battery-charging','bell-dot','bell-ring','bluetooth-connected',
    'bluetooth-searching','circle-check','circle-dot','cloud-x','file-warning',
    'folder-open','listen-pixels','loader-circle','mail-unread','orb','square-minus',
    'toggle-left','volume-2','volume-x',
}
dictionary_languages={'ar','ja','ko','th','zh'}
def in_catalog(key):
    base,_,modifiers=key.partition('+')
    if is_brand(key) or base in native_corner_states or base in state_motifs:return False
    if base.endswith('-off') or re.fullmatch(r'(?:widget-battery|battery|speech-speed|speed)-\d+',base):return False
    return not modifiers or (base=='book-a' and modifiers in dictionary_languages)

def local_recipe(r):
    name=r['C']
    if name in local:return local[name]
    if m:=re.fullmatch(r'(device(?:_island)?|icon_widget)_battery_(\d)',name):
        k=int(m[2]);return ('widget-battery-' if m[1]=='icon_widget' else 'battery-')+str(k)
    if name.startswith('file_type_'):return 'format-'+name[10:]
    if name.startswith('record_export_') and '_app_' not in name:return 'export-format-'+name[14:]
    if name.startswith('record_speed_'):return 'speed-'+name[13:]
    if name.startswith('recording_option_speed_'):return 'speech-speed-'+name[-1]
    return 'mark-'+clean(name)
def add(source,id,label,module,keys,reference='',target='',evidence=''):
    if source=='代码组件' and re.search(r'选中状态|禁用状态',label):return
    if source in ('本地资源','H5 图形','动效标记') and (
        re.search(r'选中态|选中标记|已选|未选|部分选中|禁用|不可用|按下态|^选中的',label)
        or re.search(r'(?:^|[_-])(?:sel|unsel|selected|unselect|disabled|pressed)(?:[_.-]|$)',id,re.I)
    ):return
    if source=='系统符号' and 'fill' in id.split('.'):return
    keys=[key for key in keys if in_catalog(key)]
    if not keys:return
    sources.append(dict(source=source,id=id,label=label,module=module,keys=list(dict.fromkeys(keys)),reference=reference,target=target,evidence=evidence))
for r in sorted(core,key=lambda r:r['E']!='主应用'):
    key=local_recipe(r);local[r['C']]=key;shortnames.setdefault(key,r['D'])
    add('本地资源',r['C'],r['D'],r['A'],[key],r.get('K',r['I']),r['E'],r['F'])
for r in system_rows:
    key=system[r['A']];shortnames.setdefault(key,r['B']);add('系统符号',r['A'],r['B'],r['D'],[key],r['F'])
swift_assets={''.join(p.title() if i else p for i,p in enumerate(re.split(r'[^\w]|_',name))):key for name,key in local.items()}
for r in code_rows:
    snippet=(base/r['F']).read_text();parts=states[r['A']][:]
    for literal in re.findall(r'"([^"\n]+)"',snippet):
        if literal in local:parts.append(local[literal])
        elif literal in system:parts.append(system[literal])
    for ident in re.findall(r'\bAsset\.(\w+)',snippet):
        if ident in swift_assets:parts.append(swift_assets[ident])
    add('代码组件',r['A'],r['C'],r['B'],parts,r['D']+':'+r['E'],evidence='静态片段与组件状态设计')
appendix=table('appendix')
for tab,kind in [(10,'H5 图形'),(11,'补充原生图标'),(12,'动效标记')]:
    for r in sheet(tab)[1:]:
        ref=r['A']
        stem=re.sub(r'(_dark|_light|_[0-9]+)+(?=\.)','',ref)
        key=appendix.get(ref) or appendix.get(stem)
        if key:
            add(kind,ref,r['B'],'网页与扩展' if tab==10 else '界面状态',[key],r['C'] if tab==11 else r['D'])
        elif tab==10:raise ValueError('Missing H5 icon '+ref)
# Some families previously existed only as a numbered level or a state.
base_functions={'cpu':'芯片','wifi':'无线网络','zap':'电源','voicemail':'语音信箱',
                'volume':'音量','playback-speed':'播放速度','speech-rate':'翻译播报速度'}
for key,label in base_functions.items():
    add('基础功能',key,label,'基础操作',[key],evidence='状态家族的基础功能')
# Recover distinct actions by meaning, including those whose only upstream
# symbol was a state variant. No original SVG, badge or state is imported.
rows_by_id={}
for n,kind,rows in [(2,'本地资源',source_rows),(6,'系统符号',system_rows),
                    (8,'代码组件',code_rows),(10,'H5 图形',sheet(10)[1:]),
                    (11,'补充原生图标',sheet(11)[1:]),(12,'动效标记',sheet(12)[1:])]:
    for r in rows:
        rid=r['C' if n==2 else 'A']
        if n==2: fields=(r['D'],r['A'],r.get('K') or r.get('I',''),r.get('E',''),r.get('F',''))
        elif n==6: fields=(r['B'],r['D'],r['F'],'','系统符号的独立语义')
        elif n==8: fields=(r['C'],r['B'],r['D']+':'+r['E'],'','组件功能')
        else: fields=(r['B'],'网页与扩展' if n==10 else '设备交互',r['C' if n==11 else 'D'],'','功能定义')
        rows_by_id.setdefault(f'{n}:{rid}',(kind,rid,*fields))
prior={key for s in sources for key in s['keys']}
additions={}
for path in sorted(root.glob('extra-*.json')):
    for item in json.loads(path.read_text()):
        key=item['id']
        assert key not in prior and key not in additions and in_catalog(key),key
        assert re.fullmatch('[a-z0-9]+(-[a-z0-9]+)*',key) and item['refs'],key
        assert item['group'] in ('common','business') and (item['group']=='business')==(item['cat']=='business'),key
        additions[key]=item
        for ref in dict.fromkeys(item['refs']):
            kind,rid,label,module,reference,target,evidence=rows_by_id[ref]
            existing=[s for s in sources if (s['source'],s['id'])==(kind,rid)]
            if existing:
                for s in existing:
                    # Only a component that actually offers several choices
                    # needs to point to multiple base icons.
                    if rid=='VISpaceIconOption':
                        s['keys'].insert(0,key)
                    else:
                        s['keys']=[key]
            else:
                sources.append(dict(source=kind,id=rid,label=label,module=module,keys=[key],
                    reference=reference,target=target,evidence=evidence))
# Move generic commands that lost their last product reference into the base set.
unbound=prior-{key for s in sources for key in s['keys']}
for key in sorted(unbound):
    add('基础功能',key,shortnames.get(key,key),'通用操作',[key],evidence='从具体业务功能中保留的通用图形')
allkeys=sorted(set(x for s in sources for x in s['keys']))
assert set(additions)=={key for s in sources for key in s['keys'] if key in additions}
assert set(allkeys)==prior | set(additions)
assert not any(is_brand(key) for key in allkeys)
common_source=Path('src/product-definitions.js').read_text()
product=json.loads(common_source.split('const BUSINESS = ',1)[1].split(';',1)[0])
business_keys={icon['id'] for icon in product} | {
    'channel-pair','channel-left','channel-right','earbud-left','earbud-right',
    'assistant','git-branch','speech-rate'
}
names={'earbud-left':'左耳机','earbud-right':'右耳机','channel-pair':'双声道',
       'channel-left':'左声道','channel-right':'右声道','assistant':'Vitana 助手',
       'popcorn':'爆米花','panel-top':'顶部面板','files':'多个文件','git-branch':'继续处理分支'}
qualifiers={'ar':'阿拉伯语','ja':'日语','ko':'韩语','th':'泰语','zh':'中文'}
def title(key):
    if key in base_functions:return base_functions[key]
    if key=='record-space':return '记录空间'
    if key in names:return names[key]
    b,_,mods=key.partition('+')
    if mods:return title(b)+' · '+' / '.join(qualifiers.get(m,m) for m in mods.split('-'))
    if b.startswith('number-'):return '编号 '+b[-1]
    if 'format-' in b:return ('导出 ' if b.startswith('export-') else '')+b.partition('format-')[2].upper()+' 文件'
    if (skill/(b+'.json')).exists():return json.loads((skill/(b+'.json')).read_text())['zh']
    return shortnames.get(key,key)
definitions={}
for key in allkeys:
    if key in additions:
        item=additions[key]
        definitions[key]=dict(name=item['name'],group=item['group'],cat=item['cat'],
            category='viaim 业务' if item['group']=='business' else '通用操作',
            keywords=item['keywords'],added=True)
        continue
    business=key in business_keys
    if business:
        category=next((s['module'] for s in sources if key in s['keys'] and s['source']=='本地资源'),'产品状态')
    elif 'format-' in key:
        category='文件格式'
    else:
        category='通用操作'
    definitions[key]=dict(name=title(key),group='business' if business else 'common',category=category)
for s in sources:
    if s['source']=='基础功能':s['label']=definitions[s['id']]['name']
extras={}
for action in json.loads(common_source.split('const COMMON = ',1)[1].rstrip().removesuffix(';')):
    key=action['id']
    if key in definitions or not in_catalog(key):continue
    extras[key]=dict(name=action['name'],group='common',category='通用操作')
out=Path('src/dev320-data.js')
out.write_text('// Generated by scripts/dev320/build.py. Resource names and definitions only.\nconst DEV320='+json.dumps({'icons':definitions,'extra':extras,'sources':sources},ensure_ascii=False,separators=(',',':'))+';\n')
with (root/'新增图标清单.csv').open('w',encoding='utf-8-sig',newline='') as f:
    w=csv.writer(f);w.writerow(['ID','名称','分类','关键词','原始来源（表号:名称）'])
    for key,item in additions.items():
        w.writerow([key,item['name'],item['cat'],item['keywords'],' | '.join(item['refs'])])
with (root/'映射清单.csv').open('w',encoding='utf-8-sig',newline='') as f:
    w=csv.writer(f);w.writerow(['来源','原名或组件','原业务定义','目标','模块','新图标 ID（含状态）','证据','证据类型'])
    for s in sources:w.writerow([s['source'],s['id'],s['label'],s['target'],s['module'],' | '.join(s['keys']),s['reference'],s['evidence']])
print('图形',len(definitions),collections.Counter(v['group'] for v in definitions.values()),'记录',collections.Counter(s['source'] for s in sources),'JS',round(out.stat().st_size/1024),'KiB')
