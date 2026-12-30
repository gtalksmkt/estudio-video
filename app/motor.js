/* Motor: estado do projeto, desenho dos quadros, som e exportação */
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const uid=()=>Math.random().toString(36).slice(2,9),lim=(v,a,b)=>Math.min(b,Math.max(a,v)),FPS=30;
const PALETA=['#FFFFFF','#333333','#F51627','#A50216','#0074F2','#F5EE16','#00E9F4','#92FF29','#FF6700','#EAFF29','#F1F1F1','#D31C2B'];
const AJ0={exp:0,con:0,rea:0,som:0,bra:0,pre:0,tem:0,mat:0,sat:100,vin:0,des:0};
let P=null,M={};
const S={t:0,tocando:false,sel:[],zoom:40,ima:true,iman:true,exportando:false};
const FAIXAS=()=>[{id:'leg',tipo:'v',nome:'Legendas'},{id:'v3',tipo:'v',nome:'Textos'},{id:'v2',tipo:'v',nome:'Camada'},{id:'v1',tipo:'v',nome:'Vídeo',prin:true},{id:'a1',tipo:'a',nome:'Som'},{id:'a2',tipo:'a',nome:'Música'}];
const novoProjeto=(nome,w=1080,h=1920)=>({nome,w,h,fundo:'#000000',faixas:FAIXAS(),clips:[],pedidos:[]});
function mk(kind,o={}){
  const c={id:uid(),kind,track:'v1',start:0,dur:4,in:0,speed:1,x:0,y:0,s:1,r:0,o:1,flip:false,fit:'contain',fundoDes:false,crop:{l:0,t:0,r:0,b:0},mask:'none',blend:'source-over',vol:1,mudo:false,fi:0,fo:0,adj:{...AJ0},filtro:'',fx:'',fxk:.5,key:null,tr:null,ain:null,aout:null,kf:[]};
  if(kind==='text'||kind==='caption')Object.assign(c,{text:'Texto',size:88,weight:800,cor:'#FFFFFF',align:'center',bg:'none',bgc:'#F51627',traco:0,tracoc:'#333333',box:.86,hi:''});
  if(kind==='shape')Object.assign(c,{forma:'rect',cor:'#F51627',w:.5,h:.1,raio:0});
  return Object.assign(c,o);
}
const fim=c=>c.start+c.dur,total=()=>P?P.clips.reduce((m,c)=>Math.max(m,fim(c)),0):0;
const faixa=id=>P.faixas.find(f=>f.id===id),clip=id=>P.clips.find(c=>c.id===id);
const daFaixa=id=>P.clips.filter(c=>c.track===id).sort((a,b)=>a.start-b.start);
const prin=()=>P.faixas.find(f=>f.prin);
const temMidia=c=>c.kind==='video'||c.kind==='audio';

/* ---------- mídia ---------- */
function midia(src){
  if(M[src])return M[src];
  const m=M[src]={src,pronta:false,thumbs:[]};
  if(/\.(png|jpe?g|webp|svg|gif)$/i.test(src)){m.tipo='image';m.img=new Image();m.p=new Promise(r=>{m.img.onload=()=>{m.w=m.img.naturalWidth;m.h=m.img.naturalHeight;m.dur=5;m.pronta=true;r(m)};m.img.onerror=()=>{m.erro=true;r(m)}});m.img.src=encodeURI(src);return m}
  const so=/\.(mp3|wav|m4a|aac|ogg)$/i.test(src);m.tipo=so?'audio':'video';
  const v=document.createElement(so?'audio':'video');v.preload='metadata';v.muted=true;
  m.p=new Promise(r=>{v.onloadedmetadata=()=>{m.dur=v.duration;m.w=v.videoWidth;m.h=v.videoHeight;if(!so&&!m.w)m.tipo='audio';m.pronta=true;r(m)};v.onerror=()=>{m.erro=true;r(m)}});
  v.src=encodeURI(src);m.sonda=v;return m;
}
const espera=(el,ev,ms=4000)=>new Promise(r=>{const f=()=>{clearTimeout(k);el.removeEventListener(ev,f);r()},k=setTimeout(f,ms);el.addEventListener(ev,f)});
let filaT=Promise.resolve();
function tiras(m,feito){
  if(m.tirasP||m.tipo!=='video')return;
  m.tirasP=filaT=filaT.then(async()=>{
    const v=document.createElement('video');v.muted=true;v.preload='auto';v.src=encodeURI(m.src);await espera(v,'loadeddata',8000);
    const n=lim(Math.ceil(m.dur/2),2,30),h=112,w=Math.max(1,Math.round(h*m.w/m.h)),cv=document.createElement('canvas');cv.width=w;cv.height=h;
    for(let i=0;i<n;i++){const t=(i+.5)*m.dur/n;v.currentTime=t;await espera(v,'seeked',3000);cv.getContext('2d').drawImage(v,0,0,w,h);m.thumbs.push({t,u:cv.toDataURL('image/jpeg',.6)});if(i===0)feito()}
    v.removeAttribute('src');v.load();m.tw=w/h;feito();
  }).catch(()=>{});
}
/* volume a cada 10 ms, em 8 kHz para gastar pouca memória */
function ondas(m){
  return m.ondaP||(m.ondaP=(async()=>{
    const r=await fetch(encodeURI(m.src));if(+r.headers.get('content-length')>5e8)throw Error('Arquivo grande demais para analisar o som.');
    const buf=await new OfflineAudioContext(1,1,8000).decodeAudioData(await r.arrayBuffer());
    const a=buf.getChannelData(0),b=buf.numberOfChannels>1?buf.getChannelData(1):a,n=Math.floor(a.length/80),o=new Float32Array(n);
    for(let i=0;i<n;i++){let s=0;for(let j=i*80;j<i*80+80;j++){const x=(a[j]+b[j])/2;s+=x*x}o[i]=Math.sqrt(s/80)}
    return m.onda=o;
  })());
}

/* ---------- som e elementos ---------- */
let AC,mestre,saida,destino,medidor;
function som(){
  if(AC)return AC;AC=new AudioContext({latencyHint:'interactive'});mestre=AC.createGain();medidor=AC.createAnalyser();medidor.fftSize=1024;saida=AC.createGain();
  mestre.connect(medidor);mestre.connect(saida);saida.connect(AC.destination);return AC;
}
const pool=new Map();
function elemento(c){
  let e=pool.get(c.id);if(e&&e.src===c.src){e.uso=performance.now();return e}
  if(e)solta(c.id);
  const el=document.createElement(c.kind==='audio'?'audio':'video');el.preload='auto';el.playsInline=true;el.src=encodeURI(c.src);
  e={el,src:c.src,uso:performance.now()};som();e.no=AC.createMediaElementSource(el);e.g=AC.createGain();e.no.connect(e.g).connect(mestre);
  el.addEventListener('seeked',()=>{if(!S.tocando)pedeQuadro()});el.addEventListener('loadeddata',()=>{if(!S.tocando){sincroniza();pedeQuadro()}});
  pool.set(c.id,e);return e;
}
function solta(id){const e=pool.get(id);if(!e)return;e.el.pause();e.no.disconnect();e.g.disconnect();e.el.removeAttribute('src');e.el.load();pool.delete(id)}
const anterior=c=>P.clips.find(p=>p!==c&&p.track===c.track&&Math.abs(fim(p)-c.start)<.05);
const seguinte=c=>P.clips.find(n=>n!==c&&n.track===c.track&&Math.abs(n.start-fim(c))<.05);
const cauda=c=>{const n=seguinte(c);return n&&n.tr?Math.min(n.tr.d,n.dur):0};
function sincroniza(){
  if(!P)return;const t=S.t,vivos=new Set(),solo=P.faixas.some(f=>f.solo);
  for(const c of P.clips){
    if(!temMidia(c)||!c.src)continue;const f=faixa(c.track),cd=c.kind==='video'?cauda(c):0;
    if(t<c.start-1.6||t>=fim(c)+cd)continue;
    if(f.oculta&&f.muda)continue;
    vivos.add(c.id);const e=elemento(c),el=e.el,ativo=t>=c.start;
    const quer=lim(c.in+Math.max(0,t-c.start)*c.speed,0,Math.max(0,(M[c.src]?.dur||1e9)-.04));
    if(el.playbackRate!==c.speed)el.playbackRate=c.speed;
    let g=(f.muda||c.mudo||(solo&&!f.solo))?0:c.vol;const lt=t-c.start;
    if(c.fi)g*=lim(lt/c.fi,0,1);if(c.fo)g*=lim((c.dur-lt)/c.fo,0,1);
    if(c.tr&&anterior(c))g*=lim(lt/c.tr.d,0,1);if(lt>c.dur)g*=lim(1-(lt-c.dur)/cd,0,1);
    e.g.gain.value=ativo?g:0;
    if(S.tocando&&ativo){
      if(Math.abs(el.currentTime-quer)>(S.exportando?.12:.22)&&!el.seeking)el.currentTime=quer;
      if(el.paused&&!el.ended)el.play().catch(()=>{});
    }else{if(!el.paused)el.pause();if(!el.seeking&&Math.abs(el.currentTime-quer)>.015)el.currentTime=quer}
  }
  for(const[id,e]of pool)if(!vivos.has(id)){e.el.pause();if(performance.now()-e.uso>4000||pool.size>10||!clip(id))solta(id)}
}

/* ---------- cor e fundo verde (WebGL) ---------- */
let GL;
function gl(){
  if(GL)return GL;const cv=document.createElement('canvas'),g=cv.getContext('webgl',{premultipliedAlpha:true,preserveDrawingBuffer:true});
  const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(o));return o};
  const p=g.createProgram();
  g.attachShader(p,sh(g.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}'));
  g.attachShader(p,sh(g.FRAGMENT_SHADER,`precision mediump float;varying vec2 v;uniform sampler2D s;uniform float e[10];uniform vec4 k;uniform vec2 km;
  vec2 cc(vec3 c){return vec2(-.169*c.r-.331*c.g+.5*c.b,.5*c.r-.419*c.g-.081*c.b);}
  void main(){vec4 q=texture2D(s,v);vec3 c=q.a>0.?q.rgb/q.a:q.rgb;float a=q.a;
  if(k.a>.5){float d=distance(cc(c),cc(k.rgb));a*=smoothstep(km.x,km.x+km.y+.001,d);if(k.g>k.r&&k.g>k.b)c.g=min(c.g,max(c.r,c.b)*1.06);else if(k.b>k.r)c.b=min(c.b,max(c.r,c.g)*1.06);}
  c*=pow(2.,e[0]);c+=vec3(e[6]+e[7]*.5,-e[7]*.7,-e[6]+e[7]*.5)*.16;
  float l=dot(c,vec3(.299,.587,.114));
  c+=e[2]*.32*smoothstep(.45,1.,l)+e[3]*.32*(1.-smoothstep(0.,.55,l));
  c+=e[4]*.25*l*l*l+e[5]*.25*pow(1.-clamp(l,0.,1.),4.);
  c=(c-.5)*(1.+e[1])+.5;l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,e[8]);
  c*=1.-e[9]*smoothstep(.35,.85,distance(v,vec2(.5)));c=clamp(c,0.,1.);gl_FragColor=vec4(c*a,a);}`));
  g.linkProgram(p);g.useProgram(p);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);
  const a=g.getAttribLocation(p,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
  g.bindTexture(g.TEXTURE_2D,g.createTexture());for(const[x,y]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,x,y);
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  return GL={g,cv,e:g.getUniformLocation(p,'e'),k:g.getUniformLocation(p,'k'),km:g.getUniformLocation(p,'km')};
}
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const temCor=a=>['exp','con','rea','som','bra','pre','tem','mat','vin'].some(k=>a[k])||a.sat!==100;
function colore(src,w,h,a,key){
  const G=gl(),g=G.g;w=Math.max(1,Math.round(w));h=Math.max(1,Math.round(h));if(G.cv.width!==w||G.cv.height!==h){G.cv.width=w;G.cv.height=h}
  g.viewport(0,0,w,h);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src);
  g.uniform1fv(G.e,[a.exp/50,a.con/100,a.rea/100,a.som/100,a.bra/100,a.pre/100,a.tem/100,a.mat/100,a.sat/100,a.vin/100]);
  g.uniform4f(G.k,...(key?[...rgb(key.cor),1]:[0,0,0,0]));g.uniform2f(G.km,key?key.sim*.4:0,key?key.suave*.25:0);
  g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.drawArrays(g.TRIANGLE_STRIP,0,4);return G.cv;
}

/* ---------- desenho ---------- */
const suave=p=>1-Math.pow(1-lim(p,0,1),3),mola=p=>{p=lim(p,0,1);return 1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2)};
function pose(c,t){
  const b={x:c.x,y:c.y,s:c.s,r:c.r,o:c.o};if(!c.kf.length)return b;
  const l=t-c.start,k=c.kf;if(l<=k[0].t)return{...k[0]};const u=k[k.length-1];if(l>=u.t)return{...u};
  const i=k.findIndex(q=>q.t>l),A=k[i-1],B=k[i],p=(l-A.t)/(B.t-A.t),e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
  for(const q of['x','y','s','r','o'])b[q]=A[q]+(B[q]-A[q])*e;return b;
}
let caixas={},ruido;
/* posição, tamanho e opacidade num instante: usado no desenho e na saída para a Adobe */
function gesto(c,t,mod={}){
  const l=t-c.start,p=pose(c,t);let a=p.o*(mod.a??1),dx=mod.dx||0,dy=mod.dy||0,s=p.s*(mod.s??1),r=p.r,texto=1;
  const an=(A,q,entra)=>{if(!A||A.t==='')return;const e=suave(q);
    if(A.t==='fade')a*=e;else if(A.t==='up'){a*=e;dy+=(1-e)*.07}else if(A.t==='down'){a*=e;dy-=(1-e)*.07}else if(A.t==='left'){a*=e;dx-=(1-e)*.25}else if(A.t==='right'){a*=e;dx+=(1-e)*.25}
    else if(A.t==='zoom'){a*=e;s*=.75+.25*e}else if(A.t==='pop'){a*=lim(q*3,0,1);s*=Math.max(0,mola(q))}else if(A.t==='type')texto=lim(q,0,1)};
  if(l<=c.dur){if(c.ain)an(c.ain,l/c.ain.d,1);if(c.aout)an(c.aout,(c.dur-l)/c.aout.d,0)}
  const k=c.fxk,q=lim(l/c.dur,0,1);
  if(c.fx==='aprox')s*=1+.3*k*q;if(c.fx==='afasta')s*=1+.3*k*(1-q);
  if(c.fx==='tremor'){dx+=Math.sin(l*31)*.008*k;dy+=Math.cos(l*27)*.006*k;r+=Math.sin(l*23)*.8*k;s*=1+.03*k}
  if(c.fx==='pulso')s*=1+.05*k*Math.pow(Math.abs(Math.sin(l*Math.PI*1.1)),6);
  return{x:p.x,y:p.y,a,dx,dy,s,r,texto,q};
}
function desenhaClip(x,W,H,c,t,mod={}){
  const U=Math.min(W,H)/1080,l=t-c.start,p=gesto(c,t,mod),{a,dx,dy,s,r,texto,q}=p;
  if(c.kind==='adjust'){const f=c.adj;if(temCor(f)){const o=colore(x.canvas,W,H,f);x.save();x.globalAlpha=a;x.drawImage(o,0,0,W,H);x.restore()}if(f.des){x.save();x.globalAlpha=a;x.filter=`blur(${f.des*.4*U}px)`;x.drawImage(x.canvas,0,0);x.restore()}efeito(x,W,H,c,l,U);return}
  if(a<=.002&&c.kind!=='video')return;
  x.save();
  let fonte=null,fw=0,fh=0;
  if(c.kind==='video'){const e=pool.get(c.id);if(!e||e.el.readyState<2){x.restore();return}fonte=e.el;fw=e.el.videoWidth;fh=e.el.videoHeight}
  if(c.kind==='image'){const m=midia(c.src);if(!m.pronta){m.p.then(pedeQuadro);x.restore();return}fonte=m.img;fw=m.w;fh=m.h}
  if(fonte&&c.fundoDes){x.save();x.globalAlpha=a;x.filter=`blur(${34*U}px) brightness(.75)`;const z=Math.max(W/fw,H/fh)*1.15;x.drawImage(fonte,(W-fw*z)/2,(H-fh*z)/2,fw*z,fh*z);x.restore()}
  x.globalAlpha=a;x.globalCompositeOperation=c.blend;x.translate(W/2+(p.x+dx)*W,H/2+(p.y+dy)*H);x.rotate(r*Math.PI/180);x.scale(s,s);
  let bw=0,bh=0,oy=0;
  if(fonte){
    const cr=c.crop,sw=fw*(1-cr.l-cr.r),sh=fh*(1-cr.t-cr.b),z=c.fit==='cover'?Math.max(W/sw,H/sh):Math.min(W/sw,H/sh);bw=sw*z;bh=sh*z;
    if(c.mask!=='none'){x.beginPath();if(c.mask==='circle'){const R=Math.min(bw,bh)/2;x.arc(0,0,R,0,7);bw=bh=R*2}else x.roundRect(-bw/2,-bh/2,bw,bh,Math.min(bw,bh)*.07);x.clip();if(c.mask==='circle'){const z2=Math.max(bw/sw,bh/sh);x.scale(c.flip?-1:1,1);pinta(-sw*z2/2,-sh*z2/2,sw*z2,sh*z2);x.scale(c.flip?-1:1,1)}else vira()}else vira();
    function vira(){if(c.flip)x.scale(-1,1);pinta(-bw/2,-bh/2,bw,bh);if(c.flip)x.scale(-1,1)}
    function pinta(X,Y,w,h){let f=fonte,q=1;if(c.kind==='video'&&(temCor(c.adj)||c.key)||c.kind==='image'&&(temCor(c.adj)||c.key)){q=Math.min(1,Math.max(w,h)*s*1.2/Math.max(fw,fh));f=colore(fonte,fw*q,fh*q,c.adj,c.key)}
      if(c.adj.des)x.filter=`blur(${c.adj.des*.4*U}px)`;x.drawImage(f,fw*cr.l*q,fh*cr.t*q,sw*q,sh*q,X,Y,w,h);x.filter='none'}
  }
  if(c.kind==='shape'){
    bw=c.w*W;bh=c.h*(c.forma==='circle'?W:H);x.fillStyle=x.strokeStyle=c.cor;
    if(c.forma==='rect'){x.beginPath();x.roundRect(-bw/2,-bh/2,bw,bh,Math.min(bw,bh)/2*c.raio);x.fill()}
    if(c.forma==='circle'){bh=bw;x.beginPath();x.arc(0,0,bw/2,0,7);x.fill()}
    if(c.forma==='moldura'){const g=Math.max(2,10*U);x.lineWidth=g;x.beginPath();x.roundRect(-bw/2+g/2,-bh/2+g/2,bw-g,bh-g,Math.min(bw,bh)/2*c.raio);x.stroke()}
    if(c.forma==='seta'){const g=bh*.32;x.beginPath();x.moveTo(-bw/2,-g/2);x.lineTo(bw/2-bh*.8,-g/2);x.lineTo(bw/2-bh*.8,-bh/2);x.lineTo(bw/2,0);x.lineTo(bw/2-bh*.8,bh/2);x.lineTo(bw/2-bh*.8,g/2);x.lineTo(-bw/2,g/2);x.fill()}
    if(c.forma==='progresso'){x.globalAlpha=a*.3;x.fillRect(-bw/2,-bh/2,bw,bh);x.globalAlpha=a;x.fillRect(-bw/2,-bh/2,bw*q,bh)}
  }
  if(c.kind==='text'||c.kind==='caption'){
    const fs=c.size*U,mw=c.box*W,lh=fs*1.2;x.font=`${c.weight} ${fs}px "Inter Tight"`;x.textBaseline='middle';x.lineJoin='round';
    const linhas=[];let n=0;const palavras=c.text.trim().split(/\s+/).length;
    for(const par of c.text.split('\n')){let at='';for(const w of par.split(' ')){const T=at?at+' '+w:w;if(at&&x.measureText(T).width>mw){linhas.push(at);at=w}else at=T}linhas.push(at)}
    const larg=linhas.map(L=>x.measureText(L).width),pad=fs*.32;bw=Math.max(...larg,fs*.5);bh=linhas.length*lh;
    if(c.kind==='caption')oy=-bh/2;
    const X0=i=>c.align==='left'?-mw/2:c.align==='right'?mw/2-larg[i]:-larg[i]/2;const ox=c.align==='left'?-mw/2+bw/2:c.align==='right'?mw/2-bw/2:0;
    x.fillStyle=c.bgc;if(c.bg==='box'){x.beginPath();x.roundRect(ox-bw/2-pad,oy-bh/2-pad*.6,bw+2*pad,bh+pad*1.2,fs*.16);x.fill()}
    if(c.bg==='line')linhas.forEach((L,i)=>{if(L){x.beginPath();x.roundRect(X0(i)-pad*.7,oy-bh/2+i*lh-fs*.02,larg[i]+pad*1.4,lh+fs*.04,fs*.12);x.fill()}});
    let resta=Math.ceil(c.text.length*texto);const atual=c.hi?Math.min(palavras-1,Math.floor(lim(l/c.dur,0,.999)*palavras)):-1;
    linhas.forEach((L,i)=>{const y=oy-bh/2+lh*(i+.5)+fs*.03,V=L.slice(0,Math.max(0,resta));resta-=L.length+1;let X=X0(i);
      if(c.traco){x.strokeStyle=c.tracoc;x.lineWidth=c.traco*U*2;x.strokeText(V,X,y)}
      if(atual<0){x.fillStyle=c.cor;x.fillText(V,X,y);return}
      const e=x.measureText(' ').width;for(const w of V.split(' ')){if(!w)continue;x.fillStyle=n===atual?c.hi:c.cor;x.fillText(w,X,y);X+=x.measureText(w).width+e;n++}});
    bw+=c.bg!=='none'?2*pad:0;bh+=c.bg==='box'?pad*1.2:0;x.restore();caixas[c.id]={x:.5+p.x+dx+ox*s/W,y:.5+p.y+dy+oy*s/H,w:bw*s/W,h:bh*s/H,r};efeito(x,W,H,c,l,U);return;
  }
  x.restore();caixas[c.id]={x:.5+p.x+dx,y:.5+p.y+dy,w:bw*s/W,h:bh*s/H,r};efeito(x,W,H,c,l,U);
}
function efeito(x,W,H,c,l,U){
  const k=c.fxk;
  if(c.fx==='granulado'){if(!ruido){ruido=document.createElement('canvas');ruido.width=ruido.height=256;const g=ruido.getContext('2d'),d=g.createImageData(256,256);for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=Math.random()*255;d.data[i+3]=255}g.putImageData(d,0,0)}
    x.save();x.globalAlpha=.35*k;x.globalCompositeOperation='overlay';x.fillStyle=x.createPattern(ruido,'repeat');x.translate(-Math.random()*256,-Math.random()*256);x.fillRect(0,0,W+256,H+256);x.restore()}
  if(c.fx==='falha'&&l%1.4<.28)for(let i=0;i<7;i++){const y=(Math.sin(i*91+Math.floor(l*18)*7)*.5+.5)*H*.95,h=H*.035,d=Math.sin(i*37+Math.floor(l*18))*W*.09*k;x.drawImage(x.canvas,0,y,W,h,d,y,W,h)}
  if(c.fx==='cinema'){x.save();x.fillStyle='#000';const h=H*.12*k*2*lim(l/.6,0,1);x.fillRect(0,0,W,h);x.fillRect(0,H-h,W,h);x.restore()}
  if(c.fx==='clarao'){x.save();x.globalAlpha=lim(1-l/.5,0,1)*k*1.6>1?1:lim(1-l/.5,0,1)*k*1.6;x.fillStyle='#fff';x.fillRect(0,0,W,H);x.restore()}
}
function desenha(x,W,H,t){
  caixas={};x.globalAlpha=1;x.globalCompositeOperation='source-over';x.filter='none';x.fillStyle=P.fundo;x.fillRect(0,0,W,H);
  for(let i=P.faixas.length-1;i>=0;i--){const f=P.faixas[i];if(f.tipo!=='v'||f.oculta)continue;
    const c=P.clips.find(c=>c.track===f.id&&t>=c.start&&t<fim(c));if(!c)continue;
    const a=c.tr&&anterior(c),p=a?(t-c.start)/Math.min(c.tr.d,c.dur):1;
    if(p>=1){desenhaClip(x,W,H,c,t);continue}
    const T=c.tr.t,e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2,cobre=(cor,al)=>{x.save();x.globalAlpha=al;x.fillStyle=cor;x.fillRect(0,0,W,H);x.restore()};
    if(T==='dissolver'){desenhaClip(x,W,H,a,t);desenhaClip(x,W,H,c,t,{a:p})}
    else if(T==='preto'||T==='branco'){const k=T==='preto'?'#000':'#fff';if(p<.5){desenhaClip(x,W,H,a,t);cobre(k,p*2)}else{desenhaClip(x,W,H,c,t);cobre(k,2-p*2)}}
    else if(T==='deslizar'){desenhaClip(x,W,H,a,t,{dx:-e});desenhaClip(x,W,H,c,t,{dx:1-e})}
    else if(T==='subir'){desenhaClip(x,W,H,a,t,{dy:-e});desenhaClip(x,W,H,c,t,{dy:1-e})}
    else if(T==='cortina'){desenhaClip(x,W,H,a,t);x.save();x.beginPath();x.rect(0,0,W*e,H);x.clip();desenhaClip(x,W,H,c,t);x.restore()}
    else if(T==='zoom'){desenhaClip(x,W,H,c,t);desenhaClip(x,W,H,a,t,{s:1+e*.9,a:1-e})}
  }
}

/* ---------- relógio ---------- */
let relogio=0,pedido=0,aoQuadro=()=>{};
function pedeQuadro(){if(!pedido)pedido=requestAnimationFrame(()=>{pedido=0;if(!S.tocando)pinta()})}
function pinta(){const c=$('#tela');if(!P||!c.width)return;desenha(c.getContext('2d'),c.width,c.height,S.t);aoQuadro()}
function passo(){
  if(!S.tocando)return;const agora=performance.now();S.t+=(agora-relogio)/1000;relogio=agora;const T=total();
  if(S.t>=T){S.t=S.exportando?T:Math.max(0,T-1/FPS);if(!S.exportando){pausa();return}}
  sincroniza();pinta();if(S.tocando)document.hidden?setTimeout(passo,33):requestAnimationFrame(passo);
}
function toca(){if(S.tocando||!P||!total())return;som();AC.resume();if(S.t>=total()-.05)S.t=0;S.tocando=true;relogio=performance.now();sincroniza();passo();aoQuadro()}
function pausa(){S.tocando=false;sincroniza();pinta()}
function vai(t){S.t=lim(t,0,Math.max(total(),0));relogio=performance.now();if(!S.tocando){sincroniza();pedeQuadro()}aoQuadro()}

/* ---------- exportar em tempo real ---------- */
async function exporta({lado=1080,nome,progresso=()=>{},sinal={}}){
  pausa();som();const antes=S.t,T=total(),k=lado/Math.min(P.w,P.h),W=Math.round(P.w*k/2)*2,H=Math.round(P.h*k/2)*2,tela=$('#tela'),pw=tela.width,ph=tela.height;
  const mime=['video/mp4;codecs=avc1.640033,mp4a.40.2','video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));
  tela.width=W;tela.height=H;vai(0);await AC.resume();for(let i=0;i<20;i++){sincroniza();await new Promise(r=>setTimeout(r,60));if([...pool.values()].every(e=>e.el.readyState>=3))break}pinta();
  destino=AC.createMediaStreamDestination();mestre.connect(destino);saida.gain.value=0;
  const fluxo=new MediaStream([...tela.captureStream(FPS).getVideoTracks(),...destino.stream.getAudioTracks()]),rec=new MediaRecorder(fluxo,{mimeType:mime,videoBitsPerSecond:lado>=1080?14e6:8e6,audioBitsPerSecond:192000}),partes=[];
  rec.ondataavailable=e=>e.data.size&&partes.push(e.data);const parou=new Promise(r=>rec.onstop=r);
  S.exportando=true;rec.start(1000);S.tocando=true;relogio=performance.now();passo();
  while(S.t<T&&!sinal.cancela){progresso(S.t/T);await new Promise(r=>setTimeout(r,150))}
  S.tocando=false;await new Promise(r=>setTimeout(r,120));rec.stop();await parou;S.exportando=false;mestre.disconnect(destino);saida.gain.value=1;fluxo.getTracks().forEach(t=>t.stop());
  tela.width=pw;tela.height=ph;vai(antes);sincroniza();if(sinal.cancela)return null;progresso(1);
  const ext=mime.includes('mp4')?'mp4':'webm',b=new Blob(partes,{type:mime.split(';')[0]}),r=await envia(`/api/exportar/${encodeURIComponent(nome+'.'+ext)}`,b);return{...r,tam:b.size,W,H};
}
async function envia(url,corpo){const r=await fetch(url,{method:'PUT',headers:{'X-Estudio':'1'},body:corpo}),j=await r.json();if(!r.ok)throw Object.assign(Error(j.erro),{status:r.status,j});return j}
