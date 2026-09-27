function emv(id, value) { const s=String(value ?? ''); return id + String(s.length).padStart(2,'0') + s; }
function crc16(payload) {
  let crc=0xffff;
  for (let i=0;i<payload.length;i++) { crc ^= payload.charCodeAt(i)<<8; for(let b=0;b<8;b++) crc=(crc&0x8000)?((crc<<1)^0x1021):(crc<<1); crc &=0xffff; }
  return crc.toString(16).toUpperCase().padStart(4,'0');
}
function clean(s,max){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z0-9 .-]/g,' ').trim().replace(/\s+/g,' ').toUpperCase().slice(0,max)}
function pixKey(value){
  const key=String(value||'').trim();
  if(!key) return '';
  if(/^[+-]?\d[\d\s().-]{7,}\d$/.test(key)){ // telefone
    let d=key.replace(/\D/g,'');
    if(d.length===10||d.length===11) d='55'+d;
    if(d.length===12||d.length===13) return '+'+d;
    return key;
  }
  return key; // e-mail, CPF/CNPJ, aleatória — seguem como estão
}
export function pixPayload({key,name,city,amount,txid='***'}) {
  const normalized=pixKey(key);
  if(!normalized) return '';
  const merchant = emv('00','BR.GOV.BCB.PIX') + emv('01', normalized);
  let p = emv('00','01') + emv('26',merchant) + emv('52','0000') + emv('53','986');
  const value=Number(amount);
  if(value>0) p += emv('54',value.toFixed(2));
  p += emv('58','BR') + emv('59',clean(name,25)||'BIRELO SPORTS') + emv('60',clean(city,15)||'SAO PAULO');
  const safeTxid=String(txid||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,25);
  p += emv('62', emv('05', safeTxid||'***'));
  const base = p + '6304';
  return base + crc16(base);
}
