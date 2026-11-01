import {get,post} from './api.js';
import {$,esc,toast,modal} from './components.js';
import {renderAdmin} from './admin.js';
import {renderGallery} from './gallery.js';
import {renderLanding,renderEvents,renderChampionship,renderSeason,renderFavoriteShare,renderPlayer,renderTeam,renderOrder,renderDelivery,renderReset,renderProposal} from './public-pages.js';
import {renderServices,renderBooking,renderQuote} from './services.js';

let meta=null;
async function refreshMeta(){meta=await get('/api/meta');applyTheme();return meta}
function applyTheme(){const t=localStorage.getItem('fm_theme')||meta?.settings?.theme||'dark';document.documentElement.dataset.theme=t}
function toggleTheme(){const t=document.documentElement.dataset.theme==='light'?'dark':'light';document.documentElement.dataset.theme=t;localStorage.setItem('fm_theme',t)}
function routeParts(){const raw=(location.hash||'#/').slice(1),[path,query='']=raw.split('?');return{parts:path.split('/').filter(Boolean),query:new URLSearchParams(query)}}
const brandMark=(cls='')=>`<div class="brand-mark ${cls}"><img src="/assets/logo-hd.png" alt="Birelo Sports"></div>`;
const TITLES={eventos:'Eventos',servicos:'Serviços',agendar:'Agendar',orcamento:'Solicitar orçamento',login:'Entrar no painel',reset:'Recuperar acesso',pedido:'Meu pedido',entrega:'Minhas fotos',proposta:'Proposta comercial'};
const setTitle=parts=>{document.title=[TITLES[parts[0]||''],'Birelo Sports'].filter(Boolean).join(' — ')};
async function route(){
  try{if(!meta)await refreshMeta();const {parts,query}=routeParts(),kind=parts[0]||'';
    setTitle(parts);
    if(kind==='g'&&parts[1])return await renderGallery(parts[1]);
    if(kind==='eventos')return await renderEvents(query);
    if(kind==='servicos')return await renderServices();
    if(kind==='agendar')return await renderBooking(query);
    if(kind==='orcamento')return await renderQuote(query);
    if(kind==='campeonato'&&parts[1])return await renderChampionship(parts[1]);
    if(kind==='temporada'&&parts[1])return await renderSeason(parts[1]);
    if(kind==='favoritos'&&parts[1])return await renderFavoriteShare(parts[1]);
    if(kind==='j'&&parts[1])return await renderPlayer(parts[1]);
    if(kind==='t'&&parts[1])return await renderTeam(parts[1]);
    if(kind==='pedido'&&parts[1])return await renderOrder(parts[1],query);
    if(kind==='entrega'&&parts[1])return await renderDelivery(decodeURIComponent(parts[1]));
    if(kind==='proposta'&&parts[1])return await renderProposal(decodeURIComponent(parts[1]));
    if(kind==='reset')return renderReset(query.get('token')||'');
    if(meta.needsBootstrap)return renderBootstrap();
    if(kind==='login'&&!meta.user)return renderLogin();
    if(meta.user)return await renderAdmin(meta,{onLogout:async()=>{await refreshMeta();location.hash='#/login';route()},onTheme:toggleTheme});
    return await renderLanding(meta);
  }catch(e){console.error(e);$('#app').innerHTML=`<div class="auth-form-wrap" style="min-height:100vh"><div class="card card-pad auth-box"><h2>Erro ao abrir o Birelo Sports</h2><p class="danger">${esc(e.message)}</p><button class="btn" onclick="location.reload()">Tentar novamente</button></div></div>`}
  finally{setTimeout(()=>$('#boot')?.classList.add('done'),120)}
}
function renderBootstrap(){$('#app').innerHTML=`<div class="auth-page"><div class="auth-visual">${brandMark()}<h1>Birelo Sports, pronto para começar.</h1><p>Crie o primeiro proprietário. A senha será armazenada com hash no banco SQLite e nunca ficará exposta no frontend.</p></div><div class="auth-form-wrap"><div class="auth-box"><h2>Criar primeiro administrador</h2><p>Essa tela aparece somente na primeira execução.</p><form id="bootstrap-form"><label class="field"><span>Seu nome</span><input name="name" required autocomplete="name"></label><label class="field"><span>E-mail</span><input name="email" type="email" required autocomplete="email"></label><label class="field"><span>Senha</span><input name="password" type="password" minlength="8" required autocomplete="new-password"></label><button class="btn btn-primary">Criar proprietário</button></form></div></div></div>`;$('#bootstrap-form').onsubmit=async e=>{e.preventDefault();const b=Object.fromEntries(new FormData(e.currentTarget));try{await post('/api/auth/bootstrap',b);await post('/api/auth/login',{email:b.email,password:b.password});await refreshMeta();toast('Birelo Sports configurado','','success');location.hash='#/';route()}catch(err){toast('Não foi possível criar',err.message,'error')}}}
function renderLogin(){$('#app').innerHTML=`<div class="auth-page"><div class="auth-visual">${brandMark()}<h1>Seu trabalho, organizado em um só lugar.</h1><p>Eventos, centenas de fotos, clientes, pedidos e relatórios com uma experiência moderna.</p><a class="btn" style="width:max-content" href="/#/">← Voltar para galerias</a></div><div class="auth-form-wrap"><div class="auth-box"><h2>Entrar no painel</h2><p>Use sua conta Birelo Sports.</p><form id="login-form"><label class="field"><span>E-mail</span><input name="email" type="email" required autocomplete="email"></label><label class="field"><span>Senha</span><input name="password" type="password" required autocomplete="current-password"></label><button class="btn btn-primary">Entrar</button><button type="button" class="btn btn-ghost" id="forgot">Esqueci minha senha</button></form></div></div></div>`;$('#login-form').onsubmit=async e=>{e.preventDefault();try{await post('/api/auth/login',Object.fromEntries(new FormData(e.currentTarget)));await refreshMeta();location.hash='#/';route()}catch(err){toast('Login não realizado',err.message,'error')}};$('#forgot').onclick=()=>forgotModal()}
function forgotModal(){modal({title:'Recuperar acesso',body:`<p>Informe o e-mail cadastrado (Gmail ou outro). Se o envio de e-mail estiver configurado no servidor, você receberá um link para criar uma nova senha.</p><label class="field"><span>E-mail</span><input id="recover-email" type="email"></label><div id="recover-result" style="margin-top:12px"></div>`,footer:`<button class="btn" data-close>Cancelar</button><button class="btn btn-primary" id="recover-send">Gerar recuperação</button>`,onOpen:(m)=>{$('#recover-send',m).onclick=async()=>{const r=await post('/api/auth/recover',{email:$('#recover-email',m).value});$('#recover-result',m).innerHTML=r.dev_reset_url?`<div class="smart-tip">Link local: <a href="${esc(r.dev_reset_url)}">abrir recuperação</a></div>`:`<div class="smart-tip">${esc(r.message)}</div>`}}})}
window.addEventListener('hashchange',()=>{meta=null;route()});
if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
route();
