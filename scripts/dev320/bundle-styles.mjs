// Bundle the Kubai renderers used by the viaim drawings. The result works offline.
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const kit=process.argv[2] || path.join(os.homedir(),'.agents/skills/kubai-icons');
const source=file=>JSON.stringify(path.join(kit,file));
const lines=[
  'export {renderInner} from '+source('packages/core/src/render.js')+';',
  'export {duoMarkup} from '+source('packages/core/src/duotone.js')+';'
];
execFileSync(process.env.ESBUILD || 'esbuild',['--bundle','--format=iife','--global-name=KubaiStyles','--target=es2020','--outfile=vendor/kubai/styles.js'],{input:lines.join('\n'),stdio:['pipe','inherit','inherit']});
