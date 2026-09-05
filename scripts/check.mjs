import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const roots=['server.mjs','src','public/js','scripts','tests'];const files=[];for(const r of roots){if(!fs.existsSync(r))continue;const st=fs.statSync(r);if(st.isFile())files.push(r);else walk(r)}function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())walk(p);else if(/\.(mjs|js)$/.test(e.name))files.push(p)}}let bad=0;for(const f of files){const r=spawnSync(process.execPath,['--check',f],{stdio:'inherit'});if(r.status!==0)bad++}if(bad)process.exit(1);console.log(`Sintaxe OK em ${files.length} arquivos JavaScript.`);
