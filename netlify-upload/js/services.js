import {get,post} from './api.js';
import {$,$$,esc,fmtMoney,toast} from './components.js';
import {nav,publicFoot} from './public-pages.js';

const cleanPhone=v=>String(v||'').replace(/\D/g,'');

/** Link do WhatsApp comercial (número configurado no painel). Sem número, retorna string vazia — nada é inventado. */
async function waNumber(){try{const d=await get('/api/public/profile');return cleanPhone(d.settings?.whatsapp)}catch{return ''}}
export async function waLink(extra,message){
  const wa=await waNumber();if(!wa)return '';
  const msg=message||'Olá! Vim pelo site do FotoMatch Pro e gostaria de mais informações.';
  return `https://wa.me/${wa}?text=${encodeURIComponent(msg+(extra||''))}`;
}
function waButtons(extra,message){return waLink(extra,message).then(href=>{if(!href)return '';return `<a class="btn wa-btn" href="${href}" target="_blank" rel="noopener" aria-label="Falar pelo WhatsApp">💬 Falar pelo WhatsApp</a>`}).catch(()=>'')}

function servicePrice(s){
  return s.price_on_request||Number(s.price||0)<=0
    ? '<span class="svc-price on-request">Orçamento personalizado</span>'
    : `<span class="svc-price">${fmtMoney(s.price)}</span>`;
}
const includeItem=x=>`<li>${esc(x)}</li>`;
const metaItem=(icon,label,value)=>value&&value!=='a combinar'?`<span class="svc-meta-item">${icon} ${esc(label?`${label}: `:'')}${esc(value)}</span>`:'';

function card(s){
  return `<article class="card svc-card reveal">
    ${s.badge?`<span class="pill blue svc-badge">${esc(s.badge)}</span>`:''}
    <h3>${esc(s.name)}</h3>
    <p class="svc-desc">${esc(s.description||'')}</p>
    ${(s.includes||[]).length?`<ul class="svc-includes">${s.includes.map(includeItem).join('')}</ul>`:''}
    <div class="svc-meta">${metaItem('📸','Fotos',s.photo_qty&&s.photo_qty!=='a combinar'?s.photo_qty:'')}${metaItem('⏱','Cobertura',s.duration&&s.duration!=='a combinar'?s.duration:'')}${metaItem('🎬','Vídeo',s.video_delivery==='sim'?'Entrega incluída':s.video_delivery==='opcional'?'Opcional':'')}${metaItem('📅','Prazo',s.lead_time&&s.lead_time!=='a combinar'?s.lead_time:'')}</div>
    <div class="svc-foot">${servicePrice(s)}
      <div class="actions">
        <a class="btn btn-sm btn-primary" href="/#/orcamento?service=${encodeURIComponent(s.id)}">Solicitar orçamento</a>
        <a class="btn btn-sm" href="/#/agendar?service=${encodeURIComponent(s.id)}">Agendar</a>
      </div>
    </div>
  </article>`;
}

const emptyServices=`<div class="card empty"><b>Catálogo em atualização.</b><p class="muted">Os pacotes estão sendo ajustados. Fale direto pelo WhatsApp para orçamentos personalizados.</p><div class="actions" style="justify-content:center;margin-top:12px" id="svc-empty-wa"></div></div>`;

export async function renderServices(){
  const s=await fetchServices();
  $('#app').innerHTML=`${nav()}<main class="public-wrap">
    <div class="page-head" style="margin-top:24px"><div><span class="pill blue">Serviços</span><h1>Serviços e pacotes</h1><p>Escolha uma cobertura e solicite o orçamento — sem compromisso.</p></div></div>
    ${s.length?`<div class="svc-grid">${s.map(card).join('')}</div>`:emptyServices}
    <div class="card card-pad smart-neutral" style="margin-top:26px">
      <b>Como funciona a contratação</b>
      <p class="muted">Os valores e condições finais são combinados pelo WhatsApp, conforme o evento, o tempo de cobertura e a distância. Nenhum serviço exibido aqui gera reserva automática — a agenda só é reservada com a confirmação do fotógrafo.</p>
      <div class="actions" style="margin-top:10px" id="svc-page-wa"></div>
    </div>
  </main>${publicFoot()}`;
  const msg='Olá! Gostaria de um orçamento de fotografia.';
  const emptyWa=$('#svc-empty-wa');if(emptyWa)emptyWa.innerHTML=await waButtons('\n(Página: Serviços)',msg);
  const pageWa=$('#svc-page-wa');if(pageWa)pageWa.innerHTML=await waButtons('\n(Página: Serviços)',msg);
}

async function fetchServices(){try{const r=await get('/api/public/services');return r.services||[]}catch{return []}}

function bookingSuccess(ctx,waHref){
  const kind=ctx.kind,isSched=kind==='agendamento';
  return `<main class="public-wrap" style="max-width:680px">
    <div class="card card-pad booking-ok" style="margin-top:40px">
      <div class="order-ok">${isSched?'🗓':'📩'}</div>
      <span class="pill blue">${isSched?'RESERVA PENDENTE':'ORÇAMENTO ENVIADO'}</span>
      <h1 style="margin:10px 0 6px">${isSched?'Solicitação de agendamento enviada':'Solicitação de orçamento enviada'}</h1>
      <p class="muted">${esc(ctx.message||'')}</p>
      <div class="checklist" style="margin-top:16px">
        <div class="check-item"><span>Serviço</span><b>${esc(ctx.serviceName||'—')}</b></div>
        <div class="check-item"><span>Contato</span><b>${esc(ctx.name||'')}</b></div>
        ${isSched?`<div class="check-item"><span>Data e horário</span><b>${fmtDay(ctx.date)} ${esc(ctx.time||'')}</b></div>`:''}
        ${isSched?`<div class="check-item"><span>Status</span><b class="warning">PENDENTE — aguardando confirmação</b></div>`:''}
      </div>
      <p class="muted" style="margin-top:14px">${isSched?'O horário só é reservado de fato quando o fotógrafo confirma a solicitação.':'O fotógrafo responderá pelo WhatsApp com valores e condições.'}</p>
      <div class="actions" style="margin-top:14px">
        <a class="btn btn-primary" href="/#/servicos">Voltar aos serviços</a>
        <a class="btn" href="/#/">Início</a>
        ${waHref?`<a class="btn wa-btn" target="_blank" rel="noopener" href="${waHref}">💬 Adiantar pelo WhatsApp</a>`:''}
      </div>
    </div>
  </main>`;
}

export async function renderBooking(query=new URLSearchParams()){
  const services=await fetchServices();
  let pre=services.find(x=>x.id===query.get('service'))||null;
  const minDate=new Date().toISOString().slice(0,10);
  $('#app').innerHTML=`${nav()}<main class="public-wrap" style="max-width:820px">
    <div class="page-head" style="margin-top:24px"><div><span class="pill blue">Agendamento</span><h1>Agendar uma cobertura</h1><p>Consulte horários reais disponíveis e envie a solicitação — a reserva é confirmada pelo fotógrafo.</p></div></div>
    <form id="booking-form" class="card card-pad form-grid booking-form">
      <label class="field full"><span>Serviço desejado</span>
        <select name="service_id" id="bk-service"><option value="">Sem serviço específico</option>${services.map(s=>`<option value="${s.id}" ${pre?.id===s.id?'selected':''}>${esc(s.name)}</option>`).join('')}</select>
      </label>
      <label class="field full"><span>Duração estimada da cobertura</span>
        <select name="duration_min" id="bk-duration"><option value="60">1 hora</option><option value="120" selected>2 horas</option><option value="180">3 horas</option><option value="240">4 horas</option><option value="360">6 horas</option></select>
      </label>
      <label class="field"><span>Data</span><input type="date" id="bk-date" name="date" min="${minDate}" required></label>
      <label class="field"><span>Horário de início</span><div id="bk-times" class="time-chips"><span class="muted">Escolha a data para ver os horários…</span></div><input type="hidden" id="bk-time" name="time"></label>
      <label class="field"><span>Seu nome *</span><input name="customer_name" required minlength="2" autocomplete="name"></label>
      <label class="field"><span>WhatsApp (com DDD) *</span><input name="whatsapp" required inputmode="tel" placeholder="11999999999" autocomplete="tel"></label>
      <label class="field"><span>E-mail (opcional)</span><input type="email" name="email" autocomplete="email"></label>
      <label class="field"><span>Local / cidade do evento</span><input name="location" placeholder="Ex.: Ginásio municipal, Parque central…"></label>
      <label class="field full"><span>Detalhes do evento ou trabalho</span><textarea name="notes" rows="4" placeholder="Conte o essencial: tipo de evento, horários, quantidade de pessoas, quem contrata…"></textarea></label>
      <div class="full muted booking-note">Agenda em America/Sao_Paulo (GMT-3). A solicitação fica <b>PENDENTE</b> até ser confirmada pelo fotógrafo.</div>
      <div class="full actions">
        <button class="btn btn-primary" type="submit" id="bk-send">Enviar solicitação</button>
        <a class="btn" href="/#/servicos">← Serviços</a>
        <div id="bk-wa-slot"></div>
      </div>
      <div class="full danger" id="bk-error" role="alert"></div>
    </form>
  </main>${publicFoot()}`;
  const f=$('#booking-form');
  $('#bk-service').onchange=()=>{pre=services.find(x=>x.id===$('#bk-service').value)};
  $('#bk-duration').onchange=()=>{if($('#bk-date').value)loadSlots($('#bk-date').value)};
  $('#bk-date').onchange=e=>{if(e.target.value)loadSlots(e.target.value)};
  async function loadSlots(date){
    const dur=$('#bk-duration').value||120;
    const box=$('#bk-times');box.innerHTML='<span class="muted">Consultando agenda…</span>';$('#bk-time').value='';
    try{
      const d=await get(`/api/public/availability?date=${encodeURIComponent(date)}&duration=${dur}`);
      if(d.blocked_day){box.innerHTML=`<span class="warning">Data inteira indisponível na agenda.</span>`;return}
      const chips=d.slots.map(x=>`<button type="button" class="chip time-chip ${x.state}" data-time="${x.time}" ${x.state!=='livre'?'disabled title="'+(x.state==='ocupado'?'Horário reservado':'Indisponível')+'"':''}>${x.time}</button>`).join('');
      box.innerHTML=chips||'<span class="muted">Sem horários para esta duração.</span>';
      $$('.time-chip',box).forEach(c=>c.onclick=()=>{$$('.time-chip',box).forEach(o=>o.classList.remove('active'));c.classList.add('active');$('#bk-time').value=c.dataset.time});
    }catch(e){box.innerHTML=`<span class="danger">${esc(e.message)}</span>`}
  }
  f.onsubmit=async e=>{
    e.preventDefault();
    const err=$('#bk-error');err.textContent='';
    const b=Object.fromEntries(new FormData(f));
    if(!b.time){err.textContent='Escolha um horário na agenda acima.';return}
    const btn=$('#bk-send');btn.disabled=true;btn.textContent='Enviando…';
    try{
      const r=await post('/api/public/bookings',{...b,kind:'agendamento'});
      const wa=await waLink('',buildWaMessage({...b,kind:'agendamento',service_name:pre?.name||''}));
      $('#app').innerHTML=bookingSuccess({kind:'agendamento',message:r.message,serviceName:pre?.name||'Sem serviço específico',date:b.date,time:b.time,name:b.customer_name},wa);
      window.scrollTo({top:0,behavior:'smooth'});
    }catch(ex){err.textContent=ex.message;toast('Não foi possível agendar',ex.message,'error');btn.disabled=false;btn.textContent='Enviar solicitação'}
  };
  $('#bk-wa-slot').innerHTML=await waButtons('\n(Pré-atendimento)','Olá! Tenho uma dúvida antes de agendar.');
}

function buildWaMessage(b){
  const when=b.date?`${fmtDay(b.date)} às ${b.time||''}`:'';
  let msg=`Olá! Vim pelo site do FotoMatch Pro.\nServiço: ${b.service_name||'--'}\nNome: ${b.customer_name||''}\n`;
  if(when)msg+=`Cobertura: ${when}\n`;
  return msg;
}
function fmtDay(date){
  try{const d=new Date(`${date}T12:00:00`);return d.toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'long',year:'numeric'})}catch{return date||''}
}

export async function renderQuote(query=new URLSearchParams()){
  const services=await fetchServices();
  const pre=services.find(x=>x.id===query.get('service'));
  $('#app').innerHTML=`${nav()}<main class="public-wrap" style="max-width:760px">
    <div class="page-head" style="margin-top:24px"><div><span class="pill blue">Orçamento</span><h1>Solicitar orçamento</h1><p>Sem compromisso. A resposta vem pelo WhatsApp com valores e condições.</p></div></div>
    <form id="quote-form" class="card card-pad form-grid">
      <label class="field full"><span>Serviço de interesse</span>
        <select name="service_id" id="qt-service"><option value="">Ainda não sei / outro serviço</option>${services.map(s=>`<option value="${s.id}" ${pre?.id===s.id?'selected':''}>${esc(s.name)}</option>`).join('')}</select>
      </label>
      <label class="field"><span>Seu nome *</span><input name="customer_name" required minlength="2" autocomplete="name"></label>
      <label class="field"><span>WhatsApp (com DDD) *</span><input name="whatsapp" required inputmode="tel" placeholder="11999999999" autocomplete="tel"></label>
      <label class="field"><span>E-mail (opcional)</span><input type="email" name="email" autocomplete="email"></label>
      <label class="field"><span>Data do evento (opcional)</span><input type="date" name="date"></label>
      <label class="field full"><span>O que você precisa *</span><textarea name="notes" rows="4" required placeholder="Ex.: cobertura de jogo na lua às 15h, 2 horas, para o time…"></textarea></label>
      <div class="full actions">
        <button class="btn btn-primary" type="submit" id="qt-send">Enviar orçamento</button>
        <a class="btn" href="/#/servicos">← Serviços</a>
        <div id="qt-wa-slot"></div>
      </div>
      <div class="full danger" id="qt-error" role="alert"></div>
    </form>
  </main>${publicFoot()}`;
  const f=$('#quote-form');
  f.onsubmit=async e=>{
    e.preventDefault();
    const err=$('#qt-error');err.textContent='';
    const b=Object.fromEntries(new FormData(f));b.kind='orcamento';
    const btn=$('#qt-send');btn.disabled=true;btn.textContent='Enviando…';
    try{
      const r=await post('/api/public/bookings',b);
      const svc=services.find(x=>x.id===b.service_id);
      const wa=await waLink('',buildWaMessage({...b,service_name:svc?.name||'',time:''}));
      $('#app').innerHTML=bookingSuccess({kind:'orcamento',message:r.message,serviceName:svc?.name||'A definir com o cliente',date:b.date||'',time:'',name:b.customer_name},wa);
      window.scrollTo({top:0,behavior:'smooth'});
    }catch(ex){err.textContent=ex.message;toast('Não foi possível enviar',ex.message,'error');btn.disabled=false;btn.textContent='Enviar orçamento'}
  };
  $('#qt-wa-slot').innerHTML=await waButtons('\n(Orçamento)','Olá! Quero um orçamento de fotografia/vídeo.');
}
