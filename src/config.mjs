import fs from 'node:fs';
import path from 'node:path';

export function loadEnv(file='.env'){if(!fs.existsSync(file))return;for(const raw of fs.readFileSync(file,'utf8').split(/\r?\n/)){const line=raw.trim();if(!line||line.startsWith('#'))continue;const i=line.indexOf('=');if(i<0)continue;const key=line.slice(0,i).trim(),value=line.slice(i+1).trim();if(!(key in process.env))process.env[key]=value;}}
loadEnv();
const env=(k,d='')=>process.env[k]??d;
export const cfg={
  port:Number(env('PORT','5173')),
  appUrl:env('APP_URL',`http://127.0.0.1:${env('PORT','5173')}`).replace(/\/$/,''),
  nodeEnv:env('NODE_ENV','development'),
  dataDir:path.resolve(env('DATA_DIR','./data')),
  uploadDir:path.resolve(env('UPLOAD_DIR','./uploads')),
  sessionDays:Number(env('SESSION_DAYS','14')),
  storageDriver:env('STORAGE_DRIVER','local'),
  appSecret:env('APP_SECRET','fotomatch-local-development-secret'),
  recoveryBaseUrl:env('RECOVERY_BASE_URL','http://127.0.0.1:5173/#/reset'),
  recoveryWebhookUrl:env('RECOVERY_WEBHOOK_URL',''),
  recoveryWebhookToken:env('RECOVERY_WEBHOOK_TOKEN',''),
  recoveryGmailUser:env('RECOVERY_GMAIL_USER',''),
  recoveryGmailPass:env('RECOVERY_GMAIL_APP_PASSWORD',''),
  recoveryRequired:env('RECOVERY_REQUIRED',env('NODE_ENV','development')==='production'?'true':'false')==='true',
  pixWebhookSecret:env('PIX_WEBHOOK_SECRET',''),
  trustProxy:env('TRUST_PROXY','false')==='true',
  maxJsonMb:Number(env('MAX_JSON_MB','40')),
  r2:{accountId:env('R2_ACCOUNT_ID'),accessKeyId:env('R2_ACCESS_KEY_ID'),secretAccessKey:env('R2_SECRET_ACCESS_KEY'),bucket:env('R2_BUCKET'),publicBaseUrl:env('R2_PUBLIC_BASE_URL')},
  ai:{endpoint:env('AI_VISION_ENDPOINT'),token:env('AI_VISION_TOKEN'),required:env('AI_VISION_REQUIRED','false')==='true'},
  telemetry:{enabled:env('TELEMETRY_ENABLED','false')==='true'},
  productionStrict:env('PRODUCTION_STRICT','true')!=='false'
};
for(const d of [cfg.dataDir,cfg.uploadDir])fs.mkdirSync(d,{recursive:true});
export function productionIssues(){const issues=[];if(cfg.nodeEnv!=='production')return issues;if(!/^https:\/\//i.test(cfg.appUrl))issues.push('APP_URL deve usar HTTPS em produção.');if(!cfg.appSecret||cfg.appSecret==='fotomatch-local-development-secret'||cfg.appSecret.length<32)issues.push('APP_SECRET precisa ter pelo menos 32 caracteres e não pode ser o segredo local padrão.');if(cfg.storageDriver==='r2'){for(const [k,v] of Object.entries({R2_ACCOUNT_ID:cfg.r2.accountId,R2_ACCESS_KEY_ID:cfg.r2.accessKeyId,R2_SECRET_ACCESS_KEY:cfg.r2.secretAccessKey,R2_BUCKET:cfg.r2.bucket}))if(!v)issues.push(`${k} não configurado.`);}else issues.push('STORAGE_DRIVER=local exige volume persistente; para produção pública com muitas fotos, use r2.');if(cfg.recoveryRequired&&!cfg.recoveryWebhookUrl)issues.push('RECOVERY_REQUIRED=true mas RECOVERY_WEBHOOK_URL não foi configurado.');if(cfg.ai.required&&!cfg.ai.endpoint)issues.push('AI_VISION_REQUIRED=true mas AI_VISION_ENDPOINT não foi configurado.');if(!['local','r2'].includes(cfg.storageDriver))issues.push('STORAGE_DRIVER deve ser local ou r2.');return issues;}
