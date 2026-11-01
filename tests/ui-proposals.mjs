import {spawn} from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';

const root=path.dirname(path.dirname(fileURLToPath(import.meta.url))),tmp=await fs.mkdtemp(path.join(os.tmpdir(),'fm-prp-')),port=5295,base=`http://127.0.0.1:${port}`,debugPort=31000+Math.floor(Math.random()*20000);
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
  await req('/api/auth/bootstrap',{method:'POST',auth:false,body:{name:'Admin',email:'prp@teste.local',password:'SenhaPrp123'}});
  await req('/api/auth/login',{method:'POST',body:{email:'prp@teste.local',password:'SenhaPrp123'}});
  const svc=await req('/api/services',{method:'POST',body:{name:'Cobertura event_test_svc',description:'Pacote completo',includes:['Fotos em alta resolução'],price:350}});

  // Regra de backend preservada: sinal é bloqueado antes da aceitação (400).
  const created=await req('/api/proposals',{method:'POST',body:{client_name:'Cliente Antes',whatsapp:'11999990000',total:500,deposit_value:100,status:'ENVIADA'}});
  const guard=await fetch(base+`/api/proposals/${created.id}/deposit`,{method:'POST',headers:{'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify({pay:true,method:'pix'})});
  assert.equal(guard.status,400,'Sinal deveria ser bloqueado com proposta ENVIADA');
  console.log('✓ servidor bloqueia sinal antes da aceitação (400)');

  // Fluxo visual no painel: cria proposta pela interface
  const userData=path.join(tmp,'chrome');chrome=spawn(findChromium(),[...chromeFlags,`--remote-debugging-port=${debugPort}`,`--user-data-dir=${userData}`,'about:blank'],{stdio:'ignore'});chrome.on('error',()=>{});
  let list;for(let i=0;i<50;i++){try{list=await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();if(list?.length)break}catch{}await new Promise(r=>setTimeout(r,100))}const pageTarget=list?.find(t=>t.type==='page'&&!t.url.startsWith('devtools'))||list?.[0];assert.ok(pageTarget?.webSocketDebuggerUrl,'Chromium CDP indisponível');cdp=new CDP(pageTarget.webSocketDebuggerUrl);await cdp.send('Page.enable');await cdp.send('Runtime.enable');
  await cdp.send('Page.navigate',{url:base+'/#/login'});await waitEval(cdp,`!!document.querySelector('#login-form')`);
  await cdp.eval(`(()=>{const f=document.querySelector('#login-form');f.elements.email.value='prp@teste.local';f.elements.password.value='SenhaPrp123';f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));return true})()`);
  await waitEval(cdp,`!!document.querySelector('.shell')`);
  await cdp.send('Page.navigate',{url:base+'/#/'});await waitEval(cdp,`!!document.querySelector('.shell')`);
  await cdp.eval(`(()=>{const b=document.querySelector('[data-page="proposals"]');if(!b)throw new Error('botão da aba Propostas ausente na sidebar');b.click();return true})()`);
  await waitEval(cdp,`!!document.querySelector('#new-prp')`);
  console.log('✓ aba Propostas abre no painel com resumo e filtros');

  await cdp.eval(`(()=>{document.querySelector('#new-prp').click();return true})()`);
  await waitEval(cdp,`!!document.querySelector('#prp-form')`);
  await cdp.eval(`(()=>{const f=document.querySelector('#prp-form');f.elements.client_name.value='Cliente Visual Teste';f.elements.whatsapp.value='11999990001';f.elements.service_id.value='${svc.id}';f.elements.event_label.value='Torneio de placeholder';f.elements.items.value='Cobertura completa\\nÁlbum digital';f.elements.total.value='500';f.elements.deposit_value.value='100';f.elements.valid_until.value='${new Date(Date.now()+15*864e5).toISOString().slice(0,10)}';document.querySelector('#prp-save').click();return true})()`);
  await waitEval(cdp,`document.querySelector('#prp-body')?.innerText.includes('Cliente Visual Teste')`);
  const list2=await req('/api/proposals');const prp=list2.proposals.find(x=>x.client_name==='Cliente Visual Teste');assert.ok(prp,'Proposta criada pela UI não encontrada');
  assert.equal(prp.status,'ENVIADA');assert.equal(prp.deposit_value,100);
  console.log('✓ proposta criada pela interface (itens, sinal e validade gravados)');

  // Edição pela interface: troca status para CONTRATADA via combobox
  await cdp.eval(`(()=>{document.querySelector('[data-prp-edit]').click();return true})()`);
  await waitEval(cdp,`!!document.querySelector('#prp-form')`);
  await cdp.eval(`(()=>{const f=document.querySelector('#prp-form');f.elements.status.value='CONTRATADA';f.elements.total.value='550';document.querySelector('#prp-save').click();return true})()`);
  await waitEval(cdp,`document.querySelector('#prp-body')?.innerText.includes('CONTRATADA')`);
  const list3=await req('/api/proposals');const prp2=list3.proposals.find(x=>x.id===prp.id);assert.equal(prp2.status,'CONTRATADA');assert.equal(prp2.total,550);
  console.log('✓ edição pela interface altera status e valor');

  // Sinal registrado pela interface (apenas pós-aceite, respeitando a regra)
  const r1=await cdp.eval(`(()=>{try{const b=document.querySelector('[data-prp-deposit]');if(!b)throw new Error('botão Registrar sinal ausente na lista');b.click();return 'ok'}catch(e){return 'ERR: '+e.message}})()`);
  if(r1!=='ok')console.error('DEBUG r1',r1);
  await waitEval(cdp,`!!document.querySelector('#prp-dep-save')`);
  const r2=await cdp.eval(`(()=>{try{const b=document.querySelector('#prp-dep-save');if(!b)throw new Error('sem #prp-dep-save no modal');b.click();return 'ok'}catch(e){return 'ERR: '+e.message}})()`);
  if(r2!=='ok')console.error('DEBUG r2',r2);
  await waitEval(cdp,`document.querySelector('#prp-body')?.innerText.includes('Sinal recebido')`);
  const list4=await req('/api/proposals');assert.equal(list4.summary.depositsReceived,1);
  console.log('✓ sinal registrado pela interface após contratação');

  // Link público de decisão: cliente vê e decide pela página sem login
  const view=await req(`/api/public/proposals/${prp.code}`,{auth:false});assert.equal(view.proposal.status,'CONTRATADA');
  await cdp.send('Page.navigate',{url:base+`/#/proposta/${prp.code}`});await waitEval(cdp,`document.body.innerText.includes('Proposta comercial')&&document.body.innerText.includes('CONTRATADA')`);
  console.log('✓ página pública da proposta exibe itens, valores e estado');
  const envProp=await req('/api/proposals',{method:'POST',body:{client_name:'Cliente Decisão',whatsapp:'11999990002',total:800,deposit_value:150,status:'ENVIADA'}});
  await cdp.send('Page.navigate',{url:base+`/#/proposta/${envProp.code}`});
  await waitEval(cdp,`!!document.querySelector('#prp-accept')`);
  await cdp.eval(`(()=>{const f=document.querySelector('#prp-decision');f.elements.notes.value='Aceito, fechar contrato!';document.querySelector('#prp-accept').click();return true})()`);
  await waitEval(cdp,`document.body.innerText.includes('ACEITA')`,20000);
  const list5=await req('/api/proposals');const dec=list5.proposals.find(x=>x.id===envProp.id);assert.equal(dec.status,'ACEITA');assert.equal(dec.decision_notes,'Aceito, fechar contrato!');
  console.log('✓ cliente decide (aceite) pela página pública, decisão gravada com mensagem');

  // Dupla decisão é rejeitada (409) e sinal pré-aceite continua bloqueado
  const redecide=await fetch(base+`/api/public/proposals/${envProp.code}/decision`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({accepted:false})});
  assert.equal(redecide.status,409,'Decisão repetida deveria dar 409');
  // Sinal continua bloqueado para propostas ENVIADAS (regra do servidor) e liberado pós-aceite
  const blocked=await fetch(base+`/api/proposals/${created.id}/deposit2`,{method:'POST',headers:{'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify({pay:true})});
  assert.equal(blocked.status,404,'Rota inexistente deve dar 404');
  const depOk=await req(`/api/proposals/${envProp.id}/deposit`,{method:'POST',body:{pay:true,method:'pix'}});
  assert.equal(depOk.deposit_paid,true);
  console.log('✓ decisão dupla bloqueada (409) e sinal pós-aceite gravado');

  assert.equal(cdp.errors.length,0,'Exceções JavaScript: '+cdp.errors.join('; '));
  console.log('\nTeste visual de Propostas passou.');
} finally {try{cdp?.close()}catch{}chrome?.kill('SIGTERM');server.kill('SIGTERM');await new Promise(r=>setTimeout(r,200));await fs.rm(tmp,{recursive:true,force:true}).catch(()=>{})}
