// Fase 1 — backup automático do FotoMatch Pro.
// Copia o banco SQLite (VACUUM INTO — snapshot consistente mesmo com o servidor em execução) e a pasta de uploads.
// Uso (na raiz do projeto): node scripts/backup.mjs [destino-sqlite]
// Variáveis: DATA_DIR e UPLOAD_DIR (as mesmas do servidor); BACKUP_KEEP (retenção, padrão 7); BACKUP_DIR (padrão DATA_DIR/backups).
// No VPS, agende via cron, ex.: 0 3 * * * cd /srv/fotomatch && node scripts/backup.mjs >> data/backup.log 2>&1
// A pasta de backups contém todos os dados do negócio — mantenha-a fora do servidor web e com permissão restrita.
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
const env=(k,d='')=>process.env[k]||d;
const dataDir=path.resolve(env('DATA_DIR','./data'));
const uploadDir=path.resolve(env('UPLOAD_DIR','./uploads'));
const backupDir=path.resolve(env('BACKUP_DIR')||path.join(dataDir,'backups'));
const keep=Math.max(1,Number(env('BACKUP_KEEP','7'))||7);
const dest=path.resolve(process.argv[2]||path.join(backupDir,`backup-${new Date().toISOString().replace(/[:.]/g,'-')}.sqlite`));
fs.mkdirSync(path.dirname(dest),{recursive:true});
const sqlite=path.join(dataDir,'fotomatch.sqlite');
if(!fs.existsSync(sqlite)){console.error(`Banco não encontrado: ${sqlite}`);process.exit(1)}
// VACUUM INTO gera snapshot consistente do banco com o servidor rodando (WAL).
new DatabaseSync(sqlite).exec(`VACUUM INTO '${dest.replace(/'/g,"''")}'`);
const uploadsDest=path.join(path.dirname(dest),path.basename(dest,'.sqlite')+'.uploads');
fs.mkdirSync(uploadsDest,{recursive:true});
nCopy(uploadDir,uploadsDest);
// Verificação de integridade do snapshot.
const check=new DatabaseSync(dest);
const integrity=check.prepare('PRAGMA integrity_check').get()?.integrity_check||'erro';
check.close();
// Retenção: mantém os `keep` conjuntos de backup mais recentes.
pool(path.dirname(dest)).sort().reverse().slice(keep).forEach(f=>{for(const suf of ['.sqlite','.uploads'])fs.rmSync(path.join(path.dirname(dest),f+suf),{recursive:true,force:true})});
console.log(JSON.stringify({ok:integrity==='ok',integrity,db:dest,uploads:uploadsDest,files:count(uploadsDest)}));
function nCopy(from,to){for(const e of fs.readdirSync(from,{withFileTypes:true})){const s=path.join(from,e.name),o=path.join(to,e.name);if(e.isDirectory()){fs.mkdirSync(o,{recursive:true});nCopy(s,o)}else if(!fs.existsSync(o)||fs.statSync(o).size!==fs.statSync(s).size)fs.copyFileSync(s,o)}}
function pool(dir){const names=new Set();for(const f of fs.readdirSync(dir))if(f.endsWith('.sqlite')||f.endsWith('.uploads'))names.add(f.replace(/\.sqlite$|\.uploads$/,''));return[...names].filter(n=>fs.existsSync(path.join(dir,n+'.sqlite')))}
function count(dir){let n=0;for(const e of fs.readdirSync(dir,{withFileTypes:true}))n+=e.isDirectory()?count(path.join(dir,e.name)):1;return n}
