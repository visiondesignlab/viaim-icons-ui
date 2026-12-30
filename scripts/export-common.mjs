// Usage: node scripts/export-common.mjs /path/to/kubai-icons
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const root = process.argv[2];
if (!root) throw new Error('Pass the path of the pinned Kubai Icons checkout.');
const { lineStill } = await import(pathToFileURL(path.resolve(root, 'packages/core/src/line.js')));
const notice = fs.readFileSync(path.join(root,'licenses/LICENSE-ICONS'),'utf8');
const actions = [
  ['search','搜索'],['filter','筛选'],['arrow-up-down','排序'],['plus','新建'],
  ['arrow-left','返回'],['chevron-right','进入详情'],['x','关闭'],['check','确认'],
  ['pencil','编辑'],['copy','复制'],['share','分享'],['link','复制链接'],
  ['download','下载'],['upload','上传'],['bookmark','收藏'],['folder','文件夹'],
  ['play','播放'],['pause','暂停'],['stop','停止'],
  ['trash','移入回收站'],['settings','设置'],['calendar','日期'],['more-horizontal','更多操作']
];
const common = actions.map(([id,name])=>{
  const data = JSON.parse(fs.readFileSync(path.join(root,'icons-line',id+'.json')));
  const svg = lineStill(data,{s:1.5,id:'viaim-'+id}).replace('</svg>', '<metadata>'+notice+'</metadata></svg>');
  fs.writeFileSync('svg/common/'+id+'.svg',svg+'\n');
  return {id,name,data};
});
fs.writeFileSync('src/common.js','// Exported from the MIT-licensed Kubai line icons. See vendor/kubai/LICENSE-ICONS.\nconst COMMON = '+JSON.stringify(common,null,2)+';\n');

// Bundle the two MIT renderer modules into a classic script for offline file:// previews.
const src = path.join(root, 'packages/core/src');
const parts = ['line-motion.js', 'line.js'].map(file => fs.readFileSync(path.join(src,file),'utf8')
  .replace(/^import .*?;$/gm,'').replace(/^export /gm,''));
fs.writeFileSync('vendor/kubai/line.js', '// Copyright (c) 2026 Kubai087. MIT. See LICENSE-ICONS.\nconst KubaiLine = (() => {\n' +
  parts.join('\n') + '\nreturn {lineMarkup,attach};\n})();\n');
