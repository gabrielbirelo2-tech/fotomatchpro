// Fase 1 — logs estruturados (JSON Lines) em DATA_DIR/events.log.
// Regra: apenas detalhes explicitamente passados são registrados — nunca segredos, tokens ou dados pessoais completos.
// Rotaciona: se o arquivo passa de LOG_MAX_MB (padrão 5), renomeia para events.log.1 e recomeça.
import fs from 'node:fs';
import path from 'node:path';
import { cfg } from './config.mjs';
const maxBytes=Math.max(1,Number(process.env.LOG_MAX_MB||5))*1024*1024;
let warned=false;
export function logEvent(level,event,details={}){
  const line=JSON.stringify({ts:new Date().toISOString(),level,event,...details});
  try{
    const file=path.join(cfg.dataDir,'events.log');
    const st=fs.existsSync(file)?fs.statSync(file):null;
    if(st&&st.size>maxBytes)fs.renameSync(file,file+'.1');
    fs.appendFileSync(file,line+'\n');
    if(level==='error')console.error(line);
  }catch(e){if(!warned){warned=true;console.error('logEvent: não foi possível escrever o log:',e.message)}}
}
