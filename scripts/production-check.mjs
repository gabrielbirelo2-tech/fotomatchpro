import fs from 'node:fs';
import {cfg,productionIssues} from '../src/config.mjs';
import {get} from '../src/db.mjs';
import {storage} from '../src/storage.mjs';
let fail=false;
const ok=m=>console.log(`✓ ${m}`),bad=m=>{console.error(`✗ ${m}`);fail=true};
if(cfg.nodeEnv!=='production')bad('NODE_ENV precisa ser production');else ok('NODE_ENV=production');
const issues=productionIssues();for(const i of issues){if(i.includes('STORAGE_DRIVER=local'))console.warn(`! ${i}`);else bad(i)}
if(!issues.filter(x=>!x.includes('STORAGE_DRIVER=local')).length)ok('segredos/URL essenciais configurados');
try{get('SELECT 1 ok');ok('SQLite acessível')}catch(e){bad(`SQLite: ${e.message}`)}
try{fs.accessSync(cfg.dataDir,fs.constants.W_OK);ok('DATA_DIR gravável')}catch(e){bad(`DATA_DIR não gravável: ${cfg.dataDir}`)}
try{const u=await storage.usage();ok(`armazenamento ${u.driver} acessível (${u.files??0} objetos)`)}catch(e){bad(`armazenamento: ${e.message}`)}
console.log('\nProntidão:',fail?'FALHOU':'APROVADA');process.exit(fail?1:0);
