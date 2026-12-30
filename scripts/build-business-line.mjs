// Rebuild the offline line data and the 24 px SVG assets using the installed Kubai Skill.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {businessOutlines} from '../design/business-line.mjs';
const project=fileURLToPath(new URL('../',import.meta.url));
const skill=path.resolve(process.argv[2] || path.join(os.homedir(),'.agents/skills/kubai-icons'));
const kit=await import(pathToFileURL(path.join(skill,'styles/line/kit.mjs')));
const {lineStill}=await import(pathToFileURL(path.join(skill,'packages/core/src/line.js')));
const definitions={};
for(const [name,icon] of Object.entries(businessOutlines(kit))){
  icon.name=name;
  const weights={};
  // Keep a geometry sample for each selectable weight. The same data drives preview and export.
  for(let stroke=1;stroke<=3;stroke+=.25){
    const layers=kit.layersOf(icon,stroke,'outline').map((layer,i)=>({...layer,key:layer.n,part:layer.part??'#'+i}));
    const lights=kit.lightOf(icon,layers);
    const clips=kit.litClips(layers,lights,stroke,icon.fx);
    weights[stroke]={o:layers.map(layer=>({d:layer.d,k:layer.k,key:layer.key,part:layer.part,
      ...(layer.on?{on:layer.on}:{}),...(lights.has(layer)?{lit:true}:{}),...(clips.has(layer)?{clip:clips.get(layer)}:{})}))};
  }
  const data={name,fx:icon.fx,w:weights};
  definitions[name]=data;
  const svg=lineStill(data,{s:1.5,color:'#FF3B0F',size:24,id:'viaim-'+name})
    .replace('<svg ', '<svg role="img" aria-label="'+icon.label+'" ');
  await fs.writeFile(path.join(project,'svg/business-line',name+'.svg'),svg+'\n');
}
const rows=Object.entries(definitions).map(([name,data])=>'  '+JSON.stringify(name)+': '+JSON.stringify(data));
const output='// Generated from design/business-line.mjs using scripts/build-business-line.mjs.\nconst BUSINESS_LINES = {\n'+rows.join(',\n')+'\n};\nfunction businessLineData(icon) { return BUSINESS_LINES[icon.id]; }\n';
await fs.writeFile(path.join(project,'src/business-line.js'),output);
