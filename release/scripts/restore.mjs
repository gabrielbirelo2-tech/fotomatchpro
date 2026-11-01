// Fase 1 — restauração de backup do FotoMatch Pro.
// Uso (na raiz, com o servidor PARADO): node scripts/restore.mjs <backup.sqlite> [--overwrite]
// A pasta <backup>.uploads equivalente é detectada automaticamente junto ao arquivo .sqlite.
// Exemplo (VPS): node scripts/restore.mjs data/backups/backup-2026-10-15T03-00-00-000Z.sqlite --overwrite
// Segurança: movimento o banco atual e os uploads para data/antes-restauracao-<ts>/ antes de sobrescrever.
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
const env=(k,d='')=>process.env[k]||d;
const dataDir=path.resolve(env('DATA_DIR','./data'));
const uploadDir=path.resolve(env('UPLOAD_DIR','./uploads'));
const src=path.resolve(process.argv[2]||'');
if(!src||!fs.existsSync(src)){console.error('Informe o arquivo do backup. Ex.: node scripts/restore.mjs data/backups/backup-XXX.sqlite');process.exit(1)}
const overwrite=process.argv.includes('--overwrite');
function dbFolder(p){if(fs.statSync(p).isDirectory())return path.join(p,'fotomatch.sqlite');return p}
const dbSrc=dbFolder(src);
const upSrc=[src.replace(/\.sqlite$/,'')+'.uploads',path.join(path.dirname(src),path.basename(path.dirname(src))+'-arquivos')].find(f=>fs.existsSync(f));
if(!fs.existsSync(dbSrc)){console.error('Banco SQLite não encontrado no caminho informado: '+dbSrc);process.exit(1)}
if(!overwrite&&fs.existsSync(path.join(dataDir,'fotomatch.sqlite'))){console.error(`Já existe o banco ${path.join(dataDir,'fotomatch.sqlite')}. Pare o servidor e reexecute com --overwrite para confirmar a restauração.`);process.exit(1)}
fs.mkdirSync(dataDir,{recursive:true});fs.mkdirSync(uploadDir,{recursive:true});
const stamp=new Date().toISOString().replace(/[:.]/g,'-');
const saveDir=path.join(dataDir,`antes-restauracao-${stamp}`);fs.mkdirSync(saveDir,{recursive:true});
if(fs.existsSync(path.join(dataDir,'fotomatch.sqlite')))fs.copyFileSync(path.join(dataDir,'fotomatch.sqlite'),path.join(saveDir,'fotomatch.sqlite'));
for(const f of fs.readdirSync(dataDir))if(/^fotomatch\.sqlite-(wal|shm)/.test(f))fs.rmSync(path.join(dataDir,f),{force:true});
fs.rmSync(path.join(dataDir,'fotomatch.sqlite'),{force:true});
fs.copyFileSync(dbSrc,path.join(dataDir,'fotomatch.sqlite'));
let uploaded=0;
if(upSrc)nCopy(upSrc,uploadDir);
const check=new DatabaseSync(path.join(dataDir,'fotomatch.sqlite'));
const integrity=check.prepare('PRAGMA integrity_check').get()?.integrity_check||'erro';check.close();
console.log(JSON.stringify({ok:integrity==='ok',integrity,dbSrc,uploads:upSrc||null,restored_files:uploaded,saved_to:saveDir}));
function nCopy(from,to){for(const e of fs.readdirSync(from,{withFileTypes:true})){const s=path.join(from,e.name),o=path.join(to,e.name);if(e.isDirectory()){fs.mkdirSync(o,{recursive:true});nCopy(s,o)}else{fs.copyFileSync(s,o);uploaded++}}}
