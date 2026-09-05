let eventPassword='';
export function setEventPassword(v){eventPassword=v||''}
export async function api(path,{method='GET',body,headers={}}={}){
  const opts={method,credentials:'same-origin',headers:{...headers}};
  if(eventPassword)opts.headers['X-Event-Password']=eventPassword;
  if(body!==undefined){opts.headers['Content-Type']='application/json';opts.body=JSON.stringify(body)}
  const res=await fetch(path,opts); const ct=res.headers.get('content-type')||''; let data;
  if(ct.includes('application/json')) data=await res.json(); else data=await res.text();
  if(!res.ok){const e=new Error(data?.error||`Erro ${res.status}`);e.status=res.status;e.code=data?.code;e.data=data;throw e} return data;
}
export const get=(p)=>api(p);
export const post=(p,b)=>api(p,{method:'POST',body:b});
export const put=(p,b)=>api(p,{method:'PUT',body:b});
export const del=(p)=>api(p,{method:'DELETE'});
export function download(url){const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();a.remove()}
