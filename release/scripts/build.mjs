import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
const check=spawnSync(process.execPath,['scripts/check.mjs'],{stdio:'inherit'});if(check.status!==0)process.exit(check.status||1);
fs.rmSync('dist',{recursive:true,force:true});fs.cpSync('public','dist',{recursive:true});
const required=['index.html','styles.css','manifest.webmanifest','sw.js','js/app.js'];for(const f of required)if(!fs.existsSync(path.join('dist',f)))throw new Error(`Build incompleto: ${f}`);
console.log('Build frontend concluído em dist/. Backend: server.mjs + src/.');
