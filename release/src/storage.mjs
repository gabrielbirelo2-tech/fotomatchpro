import fsp from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { cfg } from './config.mjs';

function mimeExt(mime='image/jpeg'){return mime.includes('png')?'.png':mime.includes('webp')?'.webp':mime.includes('avif')?'.avif':'.jpg'}
function hmac(key,data,enc){return crypto.createHmac('sha256',key).update(data).digest(enc)}
function sha(data){return crypto.createHash('sha256').update(data).digest('hex')}
function amzDate(d=new Date()){return d.toISOString().replace(/[:-]|\.\d{3}/g,'')}
function enc(v){return encodeURIComponent(String(v)).replace(/[!'()*]/g,c=>`%${c.charCodeAt(0).toString(16).toUpperCase()}`)}
function canonicalQuery(params={}){return Object.entries(params).filter(([,v])=>v!==undefined&&v!==null&&v!=='').sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>`${enc(k)}=${enc(v)}`).join('&')}
function xmlDecode(s=''){return s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&')}
async function r2Fetch(method,key='',body=null,mime='application/octet-stream',query={}){
  const {accountId,accessKeyId,secretAccessKey,bucket}=cfg.r2;
  if(!accountId||!accessKeyId||!secretAccessKey||!bucket) throw new Error('Credenciais do Cloudflare R2 não configuradas.');
  const host=`${accountId}.r2.cloudflarestorage.com`;
  const suffix=key?`/${key.split('/').map(enc).join('/')}`:'';
  const canonicalUri=`/${enc(bucket)}${suffix}`;
  const q=canonicalQuery(query);
  const date=amzDate(), short=date.slice(0,8), payloadHash=sha(body??'');
  const headers={host,'x-amz-content-sha256':payloadHash,'x-amz-date':date};
  if(body!=null) headers['content-type']=mime;
  const names=Object.keys(headers).sort();
  const canonicalHeaders=names.map(k=>`${k}:${headers[k]}\n`).join('');
  const signedHeaders=names.join(';');
  const canonicalRequest=[method,canonicalUri,q,canonicalHeaders,signedHeaders,payloadHash].join('\n');
  const scope=`${short}/auto/s3/aws4_request`;
  const stringToSign=['AWS4-HMAC-SHA256',date,scope,sha(canonicalRequest)].join('\n');
  const kDate=hmac(Buffer.from('AWS4'+secretAccessKey),short), kRegion=hmac(kDate,'auto'), kService=hmac(kRegion,'s3'), kSigning=hmac(kService,'aws4_request');
  const signature=hmac(kSigning,stringToSign,'hex');
  const authorization=`AWS4-HMAC-SHA256 Credential=${accessKeyId}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;
  const res=await fetch(`https://${host}${canonicalUri}${q?`?${q}`:''}`,{method,headers:{...headers,Authorization:authorization},body});
  if(!res.ok && res.status!==404) throw new Error(`R2 ${method} falhou: ${res.status} ${await res.text()}`);
  return res;
}

export class Storage {
  constructor(){this.driver=cfg.storageDriver}
  async put(kind,id,base64,mime='image/jpeg'){
    const ext=mimeExt(mime), key=`${kind}/${id}${ext}`, buf=Buffer.from(base64,'base64');
    if(this.driver==='r2'){await r2Fetch('PUT',key,buf,mime);return key;}
    const dir=path.join(cfg.uploadDir,kind); await fsp.mkdir(dir,{recursive:true}); await fsp.writeFile(path.join(cfg.uploadDir,key),buf); return key;
  }
  async putBuffer(key,buf,mime='application/octet-stream'){
    if(this.driver==='r2'){await r2Fetch('PUT',key,buf,mime);return key;}
    const p=path.join(cfg.uploadDir,key); await fsp.mkdir(path.dirname(p),{recursive:true}); await fsp.writeFile(p,buf); return key;
  }
  async get(key){
    if(this.driver==='r2'){const r=await r2Fetch('GET',key); if(r.status===404)return null; return Buffer.from(await r.arrayBuffer());}
    const p=path.join(cfg.uploadDir,key); try{return await fsp.readFile(p)}catch{return null}
  }
  async del(key){if(!key)return; if(this.driver==='r2'){await r2Fetch('DELETE',key);return;} try{await fsp.unlink(path.join(cfg.uploadDir,key))}catch{}}
  async list(prefix=''){
    if(this.driver==='r2'){
      const out=[];let token='';
      do{
        const r=await r2Fetch('GET','',null,'application/octet-stream',{'list-type':'2',prefix,'continuation-token':token||undefined,'max-keys':'1000'});
        const xml=await r.text();
        const itemRe=/<Contents>([\s\S]*?)<\/Contents>/g;let m;
        while((m=itemRe.exec(xml))){const block=m[1],km=block.match(/<Key>([\s\S]*?)<\/Key>/),sm=block.match(/<Size>(\d+)<\/Size>/),lm=block.match(/<LastModified>([\s\S]*?)<\/LastModified>/);if(km)out.push({key:xmlDecode(km[1]),size:Number(sm?.[1]||0),lastModified:lm?.[1]||''});}
        const tm=xml.match(/<NextContinuationToken>([\s\S]*?)<\/NextContinuationToken>/);token=tm?xmlDecode(tm[1]):'';
      }while(token);
      return out;
    }
    const out=[];
    async function walk(dir,rel=''){for(const e of await fsp.readdir(dir,{withFileTypes:true}).catch(()=>[])){const p=path.join(dir,e.name),r=path.join(rel,e.name);if(e.isDirectory())await walk(p,r);else{const s=await fsp.stat(p);const key=r.split(path.sep).join('/');if(!prefix||key.startsWith(prefix))out.push({key,size:s.size,lastModified:s.mtime.toISOString()});}}}
    await walk(cfg.uploadDir);return out;
  }
  async usage(){
    const items=await this.list();let bytes=0,files=0;const byKind={};
    for(const item of items){bytes+=Number(item.size||0);files++;const k=item.key.split('/')[0]||'outros';byKind[k]=(byKind[k]||0)+Number(item.size||0)}
    return {driver:this.driver,bytes,files,byKind};
  }
}
export const storage=new Storage();
export function contentTypeFor(key=''){if(key.endsWith('.png'))return'image/png';if(key.endsWith('.webp'))return'image/webp';if(key.endsWith('.avif'))return'image/avif';if(key.endsWith('.svg'))return'image/svg+xml';return'image/jpeg'}
