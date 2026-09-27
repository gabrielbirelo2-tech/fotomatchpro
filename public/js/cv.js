// Birelo Sports — visão computacional client-side (sem dependências)
function canvasFor(img,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,w,h);return[c,x]}
export async function loadImageFile(file){const url=URL.createObjectURL(file);try{const img=await new Promise((ok,err)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=err;i.src=url});return img}finally{URL.revokeObjectURL(url)}}
export function dataUrl(canvas,type='image/webp',quality=.82){try{return canvas.toDataURL(type,quality)}catch{return canvas.toDataURL('image/jpeg',quality)}}
export function scaledCanvas(img,maxW,maxH){const s=Math.min(1,maxW/img.naturalWidth,maxH/img.naturalHeight),w=Math.max(1,Math.round(img.naturalWidth*s)),h=Math.max(1,Math.round(img.naturalHeight*s));return canvasFor(img,w,h)[0]}
function luminance(r,g,b){return .2126*r+.7152*g+.0722*b}
function skinPixel(r,g,b){const max=Math.max(r,g,b),min=Math.min(r,g,b);return r>70&&g>40&&b>20&&(max-min)>12&&r>g&&r>b&&Math.abs(r-g)>8}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
export function analyzeCanvas(canvas){const w=64,h=48,[c,x]=canvasFor(canvas,w,h),d=x.getImageData(0,0,w,h).data;let lum=0,skin=0,edges=0,edgeN=0;const gray=new Float32Array(w*h);for(let i=0,p=0;i<d.length;i+=4,p++){const y=luminance(d[i],d[i+1],d[i+2]);gray[p]=y;lum+=y;if(skinPixel(d[i],d[i+1],d[i+2]))skin++}for(let y=1;y<h-1;y++)for(let xx=1;xx<w-1;xx++){const p=y*w+xx,v=Math.abs(4*gray[p]-gray[p-1]-gray[p+1]-gray[p-w]-gray[p+w]);edges+=v*v;edgeN++}const brightness=lum/(w*h),sharpness=Math.sqrt(edges/Math.max(1,edgeN)),skinRatio=skin/(w*h);return{brightness:+brightness.toFixed(1),sharpness:+sharpness.toFixed(1),skinRatio:+skinRatio.toFixed(4),flags:[...(brightness<48?['muito escura']:[]),...(brightness>220?['muito clara']:[]),...(sharpness<18?['possível desfoque']:[])]}}
export function dHash(canvas){const [c,x]=canvasFor(canvas,9,8),d=x.getImageData(0,0,9,8).data;let out='';for(let y=0;y<8;y++)for(let xx=0;xx<8;xx++){const a=(y*9+xx)*4,b=a+4;out+=luminance(d[a],d[a+1],d[a+2])>luminance(d[b],d[b+1],d[b+2])?'1':'0'}return out.match(/.{4}/g).map(s=>parseInt(s,2).toString(16)).join('')}
export function hammingHex(a='',b=''){if(a.length!==b.length)return 999;let n=0;for(let i=0;i<a.length;i++){let x=parseInt(a[i],16)^parseInt(b[i],16);while(x){n+=x&1;x>>=1}}return n}
function downscaleImageData(d,sw,sh,w,h){const out=new Uint8ClampedArray(w*h*4);for(let y=0;y<h;y++){const sy=Math.min(sh-1,Math.floor(y*sh/h));for(let x=0;x<w;x++){const sx=Math.min(sw-1,Math.floor(x*sw/w)),p=(sy*sw+sx)*4,q=(y*w+x)*4;out[q]=d[p];out[q+1]=d[p+1];out[q+2]=d[p+2];out[q+3]=d[p+3]}}return out}
function scoreRegions(d,w,h){
  const grid=[];
  for(let ry=0;ry<3;ry++)for(let rx=0;rx<3;rx++){
    const x0=Math.floor(rx*w/3),x1=Math.floor((rx+1)*w/3),y0=Math.floor(ry*h/3),y1=Math.floor((ry+1)*h/3);
    let skin=0,total=0,grad=0,gn=0;
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
      const p=(y*w+x)*4;if(skinPixel(d[p],d[p+1],d[p+2]))skin++;total++;
      if(x>x0&&y>y0){const q=(y*w+x-1)*4,r=((y-1)*w+x)*4,g=Math.abs(d[p]-d[q])+Math.abs(d[p]-d[r]);grad+=g;gn++}
    }
    grid.push({rx,ry,skinRatio:skin/Math.max(1,total),grad:grad/Math.max(1,gn)});
  }
  const eyeScore=grid.map((g,i)=>{
    const rx=g.rx,ry=g.ry;if(ry!==0&&ry!==1)return 0;
    const adj=grid.filter(o=>Math.abs(o.rx-rx)<=1&&Math.abs(o.ry-ry)<=1);
    const dark=adj.reduce((a,o)=>a+(1-o.skinRatio)*o.grad,0);
    return dark*(0.7+0.6*g.skinRatio);
  });
  return {grid,eyeScore};
}
function refineCenter(d,w,h,cx,cy,win){
  let bx=cx,by=cy,bs=-1;
  for(let it=0;it<3;it++){
    const step=Math.max(1,Math.round(win/4/(it+1))),R=Math.round(win/2);
    for(let y=by-R;y<=by+R;y+=step)for(let x=bx-R;x<=bx+R;x+=step){
      if(x<R||x>=w-R||y<R||y>=h-R)continue;
      let skin=0,n=0;
      for(let yy=y-R;yy<=y+R;yy+=2)for(let xx=x-R;xx<=x+R;xx+=2){
        const p=(clamp(yy,0,h-1)*w+clamp(xx,0,w-1))*4;
        if(skinPixel(d[p],d[p+1],d[p+2]))skin++;n++;
      }
      const s=skin/Math.max(1,n);
      if(s>bs){bs=s;bx=x;by=y}
    }
  }
  return{cx:bx,cy:by,skin:clamp(bs,0,1)};
}
function signatureFromRegion(canvas,box=null){
  const SW=112,SH=84,W=32,H=32;
  const [small,x]=canvasFor(canvas,SW,SH),big=downscaleImageData(x.getImageData(0,0,SW,SH).data,SW,SH,W,H);
  let cx=W/2,cy=H/2,bw=20,bh=20,confidence=.15,eyeScore=0;
  if(box&&canvas.width>0){
    const sx=W/canvas.width,sy=H/canvas.height;
    cx=clamp((box.x+box.width/2)*sx,0,W-1);cy=clamp((box.y+box.height/2)*sy,0,H-1);
    bw=bh=clamp(Math.max(box.width*sx,box.height*sy)/2,6,30);confidence=.95;
  }else{
    const {grid,eyeScore:es}=scoreRegions(big,W,H);
    eyeScore=Math.max(...es);
    let best={score:-1,cx:W/2,cy:H/2,win:20};
    const wins=[Math.round(W*.5),Math.round(W*.7),Math.round(W*.35)];
    for(const win of wins){
      for(let ry=0;ry<3;ry++)for(let rx=0;rx<3;rx++){
        const g=grid[ry*3+rx];
        const seedX=clamp(Math.round((rx+.5)*W/3),4,W-5),seedY=clamp(Math.round((ry+.5)*H/3),4,H-5);
        const prior=(.55+.45*g.skinRatio)*(ry<2?1.25:.8);
        const seed=seedX+seedY*W,p=seed*4;
        const skinHere=skinPixel(big[p],big[p+1],big[p+2])?1:.6;
        const score=prior*skinHere*(ry===1?1.1:1);
        if(score>best.score){best={score,cx:seedX,cy:seedY,win}}
      }
    }
    const r=refineCenter(big,W,H,best.cx,best.cy,best.win);
    cx=r.cx;cy=r.cy;bw=bh=clamp(best.win*(.7+.5*r.skin),8,30);
    confidence=clamp(.18+.62*r.skin+.12*(es.length?eyeScore/Math.max(1,eyeScore):0),.1,.92);
  }
  const sig=[];const rad=Math.max(6,bw);
  for(let gy=0;gy<6;gy++)for(let gx=0;gx<6;gx++){
    let rr=0,gg=0,bb=0,n=0;
    for(let yy=0;yy<3;yy++)for(let xx=0;xx<3;xx++){
      const px=clamp(Math.round(cx-rad+(gx+.5)*rad/3+xx-1),0,W-1),py=clamp(Math.round(cy-rad+(gy+.5)*rad/3+yy-1),0,H-1),p=(py*W+px)*4;
      rr+=big[p];gg+=big[p+1];bb+=big[p+2];n++;
    }
    sig.push(Math.round(rr/n/16),Math.round(gg/n/16),Math.round(bb/n/16));
  }
  return{signature:sig,confidence:+clamp(confidence,0,1).toFixed(2)};
}
export function faceDistance(a=[],b=[]){if(!a.length||a.length!==b.length)return 999;let s=0;for(let i=0;i<a.length;i++)s+=(a[i]-b[i])**2;return Math.sqrt(s/a.length)}
async function loadOverlay(src){if(!src)return null;try{return await new Promise((ok,err)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=err;i.src=src})}catch{return null}}
async function applyWatermark(canvas,wm={}){const ctx=canvas.getContext('2d'),text=wm.text||'BIRELO SPORTS • PRÉVIA',opacity=Math.max(.05,Math.min(.9,Number(wm.opacity??.3))),size=Math.max(.4,Math.min(2,Number(wm.size??1))),position=wm.position||'center',logo=await loadOverlay(wm.logo);ctx.save();ctx.globalAlpha=opacity;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`900 ${Math.max(16,canvas.width/26)*size}px system-ui`;const draw=(x,y)=>{ctx.save();ctx.translate(x,y);if(wm.diagonal!==false)ctx.rotate(-Math.PI/9);if(logo){const mw=Math.min(canvas.width*.26*size,logo.naturalWidth),mh=mw*(logo.naturalHeight/Math.max(1,logo.naturalWidth));ctx.drawImage(logo,-mw/2,-mh/2,mw,mh);if(text)y+=mh*.7}if(text){ctx.strokeStyle='rgba(0,0,0,.48)';ctx.lineWidth=Math.max(1,canvas.width/700);ctx.fillStyle='#fff';ctx.strokeText(text,0,0);ctx.fillText(text,0,0)}ctx.restore()};if(wm.repeat){const sx=Math.max(220,canvas.width/2.2),sy=Math.max(120,canvas.height/3.4);for(let y=sy/2;y<canvas.height;y+=sy)for(let x=sx/2;x<canvas.width;x+=sx)draw(x,y)}else{const pos={center:[.5,.5],top:[.5,.15],bottom:[.5,.86],left:[.2,.5],right:[.8,.5],top_left:[.2,.18],top_right:[.8,.18],bottom_left:[.2,.82],bottom_right:[.8,.82]}[position]||[.5,.5];draw(canvas.width*pos[0],canvas.height*pos[1])}ctx.restore()}
export async function processPhoto(file,watermark={}){
  const img=await loadImageFile(file),analysisCanvas=scaledCanvas(img,1600,1600),analysis=analyzeCanvas(analysisCanvas),hash=dHash(analysisCanvas);
  const regions=[null,{x:.05,y:.02,width:.42,height:.42},{x:.53,y:.02,width:.42,height:.42},{x:.05,y:.5,width:.42,height:.46},{x:.53,y:.5,width:.42,height:.46}];
  let best=null;
  try{
    if('FaceDetector' in window){
      const det=new FaceDetector({fastMode:false,maxDetectedFaces:3});
      const faces=await det.detect(analysisCanvas);
      if(faces?.length){const f=faces.sort((a,b)=>(b.boundingBox.width*b.boundingBox.height)-(a.boundingBox.width*a.boundingBox.height))[0];best=signatureFromRegion(analysisCanvas,f.boundingBox)}
    }
  }catch{}
  if(!best||best.confidence<.9){
    for(const r of regions){
      const box=r?{x:r.x*analysisCanvas.width,y:r.y*analysisCanvas.height,width:r.width*analysisCanvas.width,height:r.height*analysisCanvas.height}:null;
      const cand=signatureFromRegion(analysisCanvas,box);
      if(!best||cand.confidence>best.confidence)best=cand;
      if(best.confidence>=.95)break;
    }
  }
  const preview=scaledCanvas(img,1600,1600),thumb=scaledCanvas(img,520,520);
  await applyWatermark(preview,watermark);await applyWatermark(thumb,{...watermark,size:Number(watermark.size??1)*.65});
  const raw=await fileToDataUrl(file),n=file.name.match(/(\d+)(?=\.[^.]+$)/)?.[1]||'',sequence=n?`SEQ-${Math.floor(Number(n)/8)}`:'';
  return{original:raw,preview:dataUrl(preview,'image/webp',.84),thumb:dataUrl(thumb,'image/webp',.76),width:img.naturalWidth,height:img.naturalHeight,bytes:file.size,original_name:file.name,quality:{...analysis,faceSignature:best.signature,faceConfidence:best.confidence},perceptual_hash:hash,sequence_key:sequence};
}
export function fileToDataUrl(file){return new Promise((ok,err)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=err;r.readAsDataURL(file)})}
export async function selfieDescriptor(file){
  const img=await loadImageFile(file);
  const big=scaledCanvas(img,1400,1400),small=scaledCanvas(img,560,560),tiny=scaledCanvas(img,280,280);
  let detected=null;
  try{
    if('FaceDetector' in window){
      const det=new FaceDetector({fastMode:false,maxDetectedFaces:2});
      const faces=await det.detect(big);
      if(faces?.length){const f=faces.sort((a,b)=>(b.boundingBox.width*b.boundingBox.height)-(a.boundingBox.width*a.boundingBox.height))[0];detected=signatureFromRegion(big,f.boundingBox)}
    }
  }catch{}
  const variants=[];
  if(detected&&detected.confidence>=.9)variants.push(detected);
  for(const c of [big,small,tiny]){
    for(const box of [null,{x:.12,y:.05,width:.76,height:.76},{x:.25,y:.12,width:.5,height:.5}]){
      const b=box?{x:box.x*c.width,y:box.y*c.height,width:box.width*c.width,height:box.height*c.height}:null;
      const cand=signatureFromRegion(c,b);
      variants.push(cand);
    }
  }
  variants.sort((a,b)=>b.confidence-a.confidence);
  const top=variants.slice(0,4);
  const m=top.reduce((acc,v)=>{const k=v.signature.join(',');acc[k]=(acc[k]||0)+1;return acc},{});
  const dominant=Object.entries(m).sort((a,b)=>b[1]-a[1])[0][0];
  const chosen=variants.find(v=>v.signature.join(',')===dominant&&v.confidence>=.4)||top[0];
  return{signature:chosen.signature,confidence:chosen.confidence,variants:top.map(v=>({signature:v.signature,confidence:v.confidence})),hash:dHash(big)};
}
export function compareSelfie(selfie,photoSig,photoConf=0){
  if(!selfie||!Array.isArray(photoSig)||!photoSig.length)return 999;
  const d0=faceDistance(selfie.signature,photoSig);
  let best=d0;
  if(Array.isArray(selfie.variants)){
    for(const v of selfie.variants){
      const d=faceDistance(v.signature,photoSig);
      if(d<best)best=d;
    }
  }
  return best*(1+.35*Math.max(0,.55-photoConf));
}
export function similarGroups(photos,threshold=8){const used=new Set(),groups=[];for(const p of photos){if(used.has(p.id)||!p.perceptual_hash)continue;const g=[p];used.add(p.id);for(const q of photos){if(!used.has(q.id)&&q.perceptual_hash&&hammingHex(p.perceptual_hash,q.perceptual_hash)<=threshold){g.push(q);used.add(q.id)}}if(g.length>1)groups.push(g)}return groups}
