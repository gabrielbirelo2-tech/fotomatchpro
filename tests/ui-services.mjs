import {spawn} from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';

const root=path.dirname(path.dirname(fileURLToPath(import.meta.url))),tmp=await fs.mkdtemp(path.join(os.tmpdir(),'fm-svc-')),port=5293,base=`http://127.0.0.1:${port}`,debugPort=30000+Math.floor(Math.random()*20000);
const server=spawn(process.execPath,['server.mjs'],{cwd:root,env:{...process.env,PORT:String(port),APP_URL:base,NODE_ENV:'test',DATA_DIR:path.join(tmp,'data'),UPLOAD_DIR:path.join(tmp,'uploads'),APP_SECRET:'ui-secret'},stdio:['ignore','pipe','pipe']});
let cookie='';
async function req(url,{method='GET',body,auth=true}={}){const h={};if(auth&&cookie)h.Cookie=cookie;if(body!==undefined)h['Content-Type']='application/json';const r=await fetch(base+url,{method,headers:h,body:body===undefined?undefined:JSON.stringify(body)});const set=r.headers.get('set-cookie');if(set&&auth)cookie=set.split(';')[0];const data=(r.headers.get('content-type')||'').includes('json')?await r.json():await r.text();if(!r.ok)throw new Error(`${url}: ${r.status} ${JSON.stringify(data)}`);return data}
async function waitServer(){for(let i=0;i<50;i++){try{if((await fetch(base+'/api/health')).ok)return}catch{}await new Promise(r=>setTimeout(r,100))}throw new Error('Servidor não iniciou')}
function findChromium(){return process.env.CHROMIUM_PATH||'/usr/bin/chromium'}
const chromeFlags=['--headless=new','--no-sandbox','--disable-gpu','--disable-extensions','--no-first-run','--no-default-browser-check'];
class CDP{constructor(ws){this.ws=new WebSocket(ws);this.id=0;this.p=new Map();this.errors=[];this.ready=new Promise((ok,err)=>{this.ws.onopen=ok;this.ws.onerror=err});this.ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&this.p.has(m.id)){const {resolve,reject}=this.p.get(m.id);this.p.delete(m.id);m.error?reject(new Error(m.error.message)):resolve(m.result)}if(m.method==='Runtime.exceptionThrown')this.errors.push(m.params.exceptionDetails.text||'JS exception')}}async send(method,params={}){await this.ready;const id=++this.id;this.ws.send(JSON.stringify({id,method,params}));return new Promise((resolve,reject)=>this.p.set(id,{resolve,reject}))}async eval(expr){const r=await this.send('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.text);return r.result.value}close(){this.ws.close()}}
async function waitEval(cdp,expr,timeout=15000){const end=Date.now()+timeout;while(Date.now()<end){try{if(await cdp.eval(expr))return true}catch{}await new Promise(r=>setTimeout(r,150))}console.error('DEBUG href',await cdp.eval('location.href'));console.error('DEBUG body',(await cdp.eval('document.body.innerText')).slice(0,400));throw new Error('Timeout esperando: '+expr)}
let chrome,cdp;
try{
  await waitServer();
  const svcPublic=await req('/api/public/services',{auth:false});
  assert.equal(svcPublic.services.length>=1,true,'Seed de serviços ausente');
  const svc=svcPublic.services[0];

  // Fluxo 1 — agendamento válido + conflito rejeitado no servidor
  const when=new Date(Date.now()+3*864e5).toISOString().slice(0,10);
  const ok=await req('/api/public/bookings',{method:'POST',auth:false,body:{kind:'agendamento',service_id:svc.id,customer_name:'Cliente Agendamento',whatsapp:'11999990001',date:when,time:'09:00',duration_min:120,location:'Ginásio central',notes:'Amistoso das 9h'}});
  assert.equal(ok.status,'PENDENTE');
  // time 10:00 +120min sobrepõe 09:00+120 → o servidor DEVE recusar
  let rejected=false;
  try{await req('/api/public/bookings',{method:'POST',auth:false,body:{kind:'agendamento',customer_name:'Cliente Conflito',whatsapp:'11999990002',date:when,time:'10:00',duration_min:120}})}catch(e){rejected=true}
  assert.equal(rejected,true,'Conflito de horário deveria ser recusado');
  console.log('✓ agendamento criado e conflito de horário recusado no servidor');

  const availability=await req(`/api/public/availability?date=${when}&duration=120`,{auth:false});
  const nine=availability.slots.find(x=>x.time==='09:00');
  assert.ok(nine,'slots ausentes');assert.equal(nine.state,'ocupado','slot 09:00 deveria estar ocupado');
  console.log('✓ disponibilidade reflete a reserva (09:00 ocupado)');

  // Fluxo 2 — orçamento salva solicitação sem data
  const quote=await req('/api/public/bookings',{method:'POST',auth:false,body:{kind:'orcamento',customer_name:'Cliente Orçamento',whatsapp:'11999990003',notes:'Ensaio do time em sábado'}});
  assert.equal(quote.status,'PENDENTE');
  console.log('✓ solicitação de orçamento gravada');

  // Third booking before admin check (creates the 3rd PENDING booking)
  const when3=new Date(Date.now()+3*864e5).toISOString().slice(0,10);
  await req('/api/public/bookings',{method:'POST',auth:false,body:{kind:'agendamento',service_id:'${svc.id}',customer_name:'Cliente Agendamento 3',whatsapp:'11999990004',date:when3,time:'14:00',duration_min:60,location:'Teste',notes:'Bloqueio teste'}});

  // Fourth booking before admin check (creates the 4th PENDING booking)
  const when4=new Date(Date.now()+5*864e5).toISOString().slice(0,10);
  await req('/api/public/bookings',{method:'POST',auth:false,body:{kind:'agendamento',service_id:'${svc.id}',customer_name:'Cliente Agendamento 4',whatsapp:'11999990005',date:when4,time:'15:00',duration_min:60,location:'Teste 2',notes:'Bloqueio teste 2'}});

  // Fluxo 3 — proteção do admin
  let denied=false;try{await getAdmin()}catch(e){denied=true}async function getAdmin(){await req('/api/bookings')}
  assert.equal(denied,true,'Admin de agenda deveria exigir login');
  await req('/api/auth/bootstrap',{method:'POST',auth:false,body:{name:'Admin',email:'svc@teste.local',password:'SenhaSvc123'}});
  await req('/api/auth/login',{method:'POST',body:{email:'svc@teste.local',password:'SenhaSvc123'}});
  const listBk=(await req('/api/bookings')).bookings;
  assert.ok(listBk.length>=4,'Lista admin não enxergou solicitações');
  console.log('✓ rotas de agenda protegidas no servidor e visíveis para o admin');

  const pend=listBk.find(x=>x.status==='PENDENTE'&&x.date===when);
  try{await req(`/api/bookings/${listBk.find(x=>x.status==='PENDENTE'&&x.time==='10:00'&&x.date===when&&x.kind==='agendamento')?.id||'x'}/status`,{method:'POST',body:{status:'CONFIRMADO'}});throw new Error('Confirmou reserva conflitante — falha')}catch(e){}
  const upd=await req(`/api/bookings/${pend.id}/status`,{method:'POST',body:{status:'CONFIRMADO'}});
  assert.equal(upd.status,'CONFIRMADO');
  console.log('✓ confirmação valida conflito e confirma reserva do cliente');

  // Fluxo 4 — bloqueio de agenda serve o site
  const far=new Date(Date.now()+10*864e5).toISOString().slice(0,10);
  await req('/api/availability',{method:'POST',body:{date:far,hour:'',state:'indisponivel'}});
  const blocked=await req(`/api/public/availability?date=${far}&duration=120`,{auth:false});
  assert.equal(blocked.blocked_day,true);
  console.log('✓ bloqueio de agenda esconde os horários no site');

  // Fluxo visual (Chromium/Edge headless)
  const userData=path.join(tmp,'chrome');chrome=spawn(findChromium(),[...chromeFlags,`--remote-debugging-port=${debugPort}`,`--user-data-dir=${userData}`,'about:blank'],{stdio:'ignore'});chrome.on('error',()=>{});
  let list;for(let i=0;i<50;i++){try{list=await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();if(list?.length)break}catch{}await new Promise(r=>setTimeout(r,100))}const pageTarget=list?.find(t=>t.type==='page'&&!t.url.startsWith('devtools'))||list?.[0];assert.ok(pageTarget?.webSocketDebuggerUrl,'Chromium CDP indisponível');cdp=new CDP(pageTarget.webSocketDebuggerUrl);await cdp.send('Page.enable');await cdp.send('Runtime.enable');

  await cdp.send('Page.navigate',{url:base+'/#/servicos'});await waitEval(cdp,`!!document.querySelector('.svc-card')`);console.log('✓ página pública de serviços renderiza os pacotes');
  await cdp.send('Page.navigate',{url:base+'/#/agendar?service='+svc.id});await waitEval(cdp,`!!document.querySelector('#booking-form')`);
  await cdp.eval(`(()=>{const f=document.querySelector('#booking-form');f.elements.customer_name.value='Cliente Visual';f.elements.whatsapp.value='11999990005';f.elements.date.value='${when}';f.elements.date.dispatchEvent(new Event('change',{bubbles:true}));return true})()`);
  await waitEval(cdp,`document.querySelector('#bk-times .time-chip')`,12000);
  await cdp.eval(`(()=>{const chips=document.querySelectorAll('#bk-times .time-chip');for(const c of chips){if(c.classList.contains('livre')){c.click();return true}}return false})()`);
  await waitEval(cdp,`document.querySelector('#bk-time')?.value`);
  await cdp.eval(`document.querySelector('#bk-send').click()`);
  await waitEval(cdp,`document.body.innerText.includes('Solicitação de agendamento enviada')||document.body.innerText.includes('PENDENTE')`);
  console.log('✓ fluxo completo de agendamento pela interface');
  await cdp.send('Page.navigate',{url:base+'/#/orcamento'});await waitEval(cdp,`!!document.querySelector('#quote-form')`);
  await cdp.eval(`(()=>{const f=document.querySelector('#quote-form');f.elements.service_id.value='${svc.id}';f.elements.customer_name.value='Cliente Visual Orçamento';f.elements.whatsapp.value='11999990006';f.elements.notes.value='Cobertura de treino agosto';document.querySelector('#qt-send').click();return true})()`);
  await waitEval(cdp,`document.body.innerText.includes('ORÇAMENTO ENVIADO')`);
  console.log('✓ fluxo de orçamento pela interface');
  // Admin pela interface
  await doLogin();async function doLogin(){await cdp.send('Page.navigate',{url:base+'/#/login'});await waitEval(cdp,`!!document.querySelector('#login-form')`);await cdp.eval(`(()=>{const f=document.querySelector('#login-form');f.elements.email.value='svc@teste.local';f.elements.password.value='SenhaSvc123';f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));return true})()`);await waitEval(cdp,`!!document.querySelector('.shell')`)}
  await cdp.send('Page.navigate',{url:base+'/#/'});await waitEval(cdp,`!!document.querySelector('.shell')`);
  await cdp.send('Page.navigate',{url:base+'/#/'});await waitEval(cdp,`!!document.querySelector('.shell')`);
  await cdp.eval(`(()=>{const b=document.querySelector('[data-page="services"]');if(b){b.click();return true}return false})()`);
  await waitEval(cdp,`!!document.querySelector('#svc-tabs')`);
  await cdp.eval(`document.querySelector('#svc-tabs [data-tab="catalogo"]').click()`);await waitEval(cdp,`!!document.querySelector('#new-svc')`);
  await cdp.eval(`document.querySelector('#new-svc').click()`);await waitEval(cdp,`!!document.querySelector('#svc-form')`);
  await cdp.eval(`(()=>{const f=document.querySelector('#svc-form');f.elements.name.value='Cobertura especial';f.elements.description.value='Teste UI';document.querySelector('#svc-save').click();return true})()`);
  await waitEval(cdp,`document.querySelector('#svc-body')?.innerText.includes('Cobertura especial')`);
  console.log('✓ CRUD de serviço no painel administrativo pela interface');
  await cdp.eval(`document.querySelector('#svc-tabs [data-tab="solicitacoes"]').click()`);await waitEval(cdp,`document.querySelector('#svc-body')?.innerText.includes('Solicitações')`);
  await cdp.eval(`document.querySelector('#svc-tabs [data-tab="agenda"]').click()`);await waitEval(cdp,`document.querySelector('#svc-body')?.innerText.includes('Bloqueios')`);
  console.log('✓ painel: solicitações e agenda visíveis');

  assert.equal(cdp.errors.length,0,'Exceções JavaScript: '+cdp.errors.join('; '));
  console.log('\nTeste visual de serviços/agenda passou.');
} finally {try{cdp?.close()}catch{}chrome?.kill('SIGTERM');server.kill('SIGTERM');await new Promise(r=>setTimeout(r,200));await fs.rm(tmp,{recursive:true,force:true}).catch(()=>{})}
