from pathlib import Path
import zipfile,xml.etree.ElementTree as ET,re,json,collections
import sys
base=Path(sys.argv[1]).resolve()
z=zipfile.ZipFile(base/'产品图标清单.xlsx')
ss=[''.join(e.itertext()) for e in ET.fromstring(z.read('xl/sharedStrings.xml'))]
def sheet(i):
 rows=[]
 for r in ET.fromstring(z.read(f'xl/worksheets/sheet{i}.xml')).findall('.//{*}row'):
  row={}
  for c in r:
   v=c.findtext('{*}v',''); row[re.sub('[0-9]','',c.get('r'))]=ss[int(v)] if c.get('t')=='s' else v
  rows.append(row)
 return rows
