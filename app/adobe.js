/* Saída para a Adobe: um plano único da linha do tempo, escrito como XML (Premiere) e como script (After Effects) */
'use strict';
const QF=t=>Math.round(t*FPS+1e-6),r3=v=>+(+v).toFixed(4);
const semAc=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w.\-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,60)||'item';
const xesc=s=>esc(String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,''));
const caminhoURL=p=>'file://localhost'+p.split('/').map(encodeURIComponent).join('/');

/* guarda só os quadros-chave que mudam o desenho */
function reduz(v,tol){
  const n=v.length;let mn=1/0,mx=-1/0;for(const x of v){if(x<mn)mn=x;if(x>mx)mx=x}if(mx-mn<=tol)return null;
  const fica=new Set([0,n-1]),pilha=[[0,n-1]];
  while(pilha.length){const[a,b]=pilha.pop();let pior=0,k=-1;for(let i=a+1;i<b;i++){const d=Math.abs(v[i]-(v[a]+(v[b]-v[a])*(i-a)/(b-a)));if(d>pior){pior=d;k=i}}if(pior>tol){fica.add(k);pilha.push([a,k],[k,b])}}
  return[...fica].sort((a,b)=>a-b);
}
const passagemE=p=>p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
const MEXE=['aprox','afasta','tremor','pulso'],SOZOOM=['fade','up','down','left','right','zoom','pop'];

async function planoAdobe(progresso=()=>{}){
  const W=P.w,H=P.h,U=Math.min(W,H)/1080,av=new Map(),avisa=(k,c)=>{if(!av.has(k))av.set(k,new Set());av.get(k).add(c?.id)};
  const arquivos=[],porSrc={},pngs=[],fichas={},V=[],A=[];
  const nomeArq=(base,ext)=>String(arquivos.length+1).padStart(2,'0')+'-'+semAc(base).replace(/\.[^.]*$/,'')+ext;
  async function nativo(src){
    if(porSrc[src])return porSrc[src];const m=midia(src);await m.p;if(m.erro)throw Error('Não consegui abrir '+src.split('/').pop());
    const base=decodeURIComponent(src.split('/').pop()),ext=(base.match(/\.[^.]+$/)||[''])[0].toLowerCase(),r=await fetch('/api/ficha?src='+encodeURIComponent(src)),f=fichas[src]=r.ok?await r.json():{};
    if(['.webm','.ogg'].includes(ext))avisa('Arquivo WebM ou OGG: converta para MP4 ou WAV, a Adobe pode não abrir');
    const a={arq:nomeArq(base,ext),src,w:m.w||0,h:m.h||0,dur:m.dur||5,tipo:m.tipo,fps:f.fps||(m.tipo==='video'?FPS:0),canais:f.canais??(m.tipo==='image'?0:2)};arquivos.push(a);return porSrc[src]=a;
  }
  async function pinta(c,nome,larg=W,alt=H){
    const cv=document.createElement('canvas');cv.width=larg;cv.height=alt;const x=cv.getContext('2d');x.translate((larg-W)/2,(alt-H)/2);desenhaClip(x,W,H,c,c.start+c.dur/2);
    const b=await new Promise(r=>cv.toBlob(r,'image/png')),a={arq:nomeArq(nome,'.png'),w:larg,h:alt,dur:3600,tipo:'image',fps:0,canais:0};arquivos.push(a);pngs.push({nome:a.arq,b});return a;
  }
  async function cor(hex,nome){const k='cor'+hex;if(porSrc[k])return porSrc[k];return porSrc[k]=await pinta(mk('shape',{cor:hex,w:1,h:1}),nome)}
  /* cada faixa do Estúdio vira um grupo; o que se sobrepõe sobe para uma faixa vizinha */
  const cabeEm=(gr,it)=>{let k=gr.findIndex(f=>!f.itens.some(o=>o.ini<it.fim&&o.fim>it.ini));if(k<0){gr.push({itens:[]});k=gr.length-1}gr[k].itens.push(it);return it};
  let feito=0;
  for(let i=P.faixas.length-1;i>=0;i--){
    const f=P.faixas[i],solo=P.faixas.some(q=>q.solo),mudaF=!!(f.muda||solo&&!f.solo),baixo=[],meio=[{itens:[]}],cima=[],aud=[{itens:[]}],audC=[];
    for(const c of daFaixa(f.id)){
      progresso(feito++/P.clips.length);await 0;
      const ini=QF(c.start),fimF=QF(fim(c)),rot=c.kind==='text'||c.kind==='caption'?c.text.replace(/\s+/g,' ').slice(0,40):c.kind==='shape'?({progresso:'Barra de progresso',circle:'Círculo',moldura:'Moldura',seta:'Seta'}[c.forma]||'Forma'):c.kind==='adjust'?'Camada de ajuste':decodeURIComponent((c.src||'').split('/').pop());
      if(fimF<=ini)continue;
      const tr=c.tr&&anterior(c)?{t:c.tr.t,d:Math.min(c.tr.d,c.dur)}:null,prox=seguinte(c),trP=prox&&prox.tr?{t:prox.tr.t,d:Math.min(prox.tr.d,prox.dur)}:null;
      if(!temMidia(c)&&!['image','text','caption','shape','adjust'].includes(c.kind))continue;
      const a=temMidia(c)?await nativo(c.src):null;
      /* som */
      const somde=(a0,b0,cauda)=>{const v=[];for(let q=a0;q<=b0;q++){const lt=q/FPS-c.start;let g=c.vol;if(c.fi)g*=lim(lt/c.fi,0,1);if(c.fo)g*=lim((c.dur-lt)/c.fo,0,1);if(tr)g*=lim(lt/tr.d,0,1);if(cauda)g*=lim(1-(lt-c.dur)/trP.d,0,1);v.push(Math.min(g,3.98))}
        const k=reduz(v,.01);return k?{f:k.map(i=>i+a0),v:k.map(i=>r3(v[i]))}:{v:r3(v[0])}};
      const temSom=a&&a.canais>0&&!c.mudo;
      let caudaF=0;
      if(trP&&c.kind!=='adjust'){caudaF=Math.max(1,QF(trP.d));if(a&&a.tipo==='video'){const sobra=Math.floor(((a.dur-c.in)/c.speed-c.dur)*FPS+.01);if(sobra<caudaF){caudaF=Math.max(0,sobra);avisa('Transição encurtada: faltou sobra no fim do vídeo original',c)}}}
      const comum={id:c.id,c,nome:rot||c.kind,a,ini,fim:fimF,ent:c.in,vel:c.speed};
      let audI=null;if(temSom){audI=cabeEm(aud,{...comum,vol:somde(ini,fimF)});if(caudaF&&c.kind==='video')cabeEm(audC,{...comum,nome:rot+' (transição)',ini:fimF,fim:fimF+caudaF,ent:c.in+(fimF-ini)/FPS*c.speed,vol:somde(fimF,fimF+caudaF,true)})}
      if(c.kind==='audio'||a&&a.tipo==='audio')continue;
      if(c.kind==='adjust'){avisa('Camada de ajuste: vai para o After Effects; no Premiere, refaça a cor',c);cabeEm(meio,{...comum,ajuste:true,px:{v:W/2},py:{v:H/2},s:{v:1},r:{v:0},o:{v:r3(c.o)},cr:null});continue}
      /* curva de cada propriedade, quadro a quadro, com a mesma conta do Estúdio */
      const amostra=(a0,b0,cauda)=>{const o={x:[],y:[],s:[],r:[],o:[],w:[],tx:[]};for(let q=a0;q<=b0;q++){const t=q/FPS,mod={};
        const T=cauda?trP:tr;if(T){const p=(t-(cauda?prox.start:c.start))/T.d;if(cauda||p<1){const pp=lim(p,0,1),e=passagemE(pp);
          if(T.t==='preto'||T.t==='branco')mod.a=cauda?(pp<.5?1:0):(pp<.5?0:1);else if(T.t==='deslizar')mod.dx=cauda?-e:1-e;else if(T.t==='subir')mod.dy=cauda?-e:1-e;
          else if(cauda&&T.t==='dissolver')mod.a=1-pp;else if(cauda&&T.t==='zoom'){mod.s=1+e*.9;mod.a=1-e}else if(cauda&&T.t==='cortina')o.w[q-a0]=e}}
        const g=gesto(c,t,mod);o.x.push(g.x+g.dx);o.y.push(g.y+g.dy);o.s.push(g.s);o.r.push(g.r);o.o.push(lim(g.a,0,1));o.tx.push(g.texto)}return o};
      const cur=amostra(ini,fimF),cau=caudaF?amostra(fimF,fimF+caudaF,true):null,varia=v=>Math.max(...[0,1].map(k=>0),v.reduce((m,x)=>Math.max(m,x),-1/0)-v.reduce((m,x)=>Math.min(m,x),1/0));
      const mexe=!!c.kf.length||!!cau||varia(cur.x)+varia(cur.y)+varia(cur.s)+varia(cur.r)>.0001;
      let arq=a,base=1,cx=0,cy=0,crop={...c.crop},assado=false,pb=null,smax=1;
      const cores=temCor(c.adj)||c.adj.des,limpa=c.kind==='image'&&/\.(png|jpe?g)$/i.test(c.src)&&!cores&&!c.key&&!c.flip&&c.mask==='none'&&!Object.values(c.crop).some(Boolean);
      if(limpa)arq=await nativo(c.src);
      if(c.kind==='video'||limpa){const cr=c.crop,sw=arq.w*(1-cr.l-cr.r),sh=arq.h*(1-cr.t-cr.b);base=c.fit==='cover'?Math.max(W/sw,H/sh):Math.min(W/sw,H/sh);cx=(cr.l-cr.r)/2*arq.w;cy=(cr.t-cr.b)/2*arq.h}
      else{
        if(c.kind==='image')await midia(c.src).p;assado=true;
        pb={...c,kf:[],ain:null,aout:null,fx:'',tr:null,o:1,blend:'source-over',fundoDes:false,hi:''};
        if(c.forma==='progresso')pb.forma='rect';
        if(mexe){smax=lim([...cur.s,...(cau?cau.s:[])].reduce((m,x)=>Math.max(m,x),.01),.01,3);Object.assign(pb,{x:0,y:0,r:0,s:smax})}
        const x=document.createElement('canvas').getContext('2d');desenhaClip(x,W,H,pb,c.start+c.dur/2);const b=caixas[c.id]||{x:.5,y:.5,w:1,h:1},folga=20*U,q=mexe?[(Math.abs(b.x-.5)*2+b.w)*W+folga,(Math.abs(b.y-.5)*2+b.h)*H+folga]:[W,H];
        arq=await pinta(pb,rot||c.kind,Math.min(8192,Math.max(W,Math.ceil(q[0]/2)*2)),Math.min(8192,Math.max(H,Math.ceil(q[1]/2)*2)));
      }
      const curvas=(o,a0)=>{const kx=reduz(o.x,.0006),ky=reduz(o.y,.0004),uni=kx||ky?[...new Set([...(kx||[]),...(ky||[])])].sort((a,b)=>a-b):null,um=(v,tol)=>{const k=reduz(v,tol);return k?{f:k.map(i=>i+a0),v:k.map(i=>r3(v[i]))}:{v:r3(v[0])}};
        const cv={x:uni?{f:uni.map(i=>i+a0),v:uni.map(i=>r3(o.x[i]))}:{v:r3(o.x[0])},y:uni?{f:uni.map(i=>i+a0),v:uni.map(i=>r3(o.y[i]))}:{v:r3(o.y[0])},s:um(o.s,.002),r:um(o.r,.05),o:um(o.o,.006)};
        if(o.w.length)cv.w=um(o.w,.004);if(varia(o.tx)>0){const u=[];o.tx.forEach((v,i)=>{const n=Math.ceil(c.text.length*v);if(!u.length||u[u.length-1][1]!==n)u.push([i+a0,n])});cv.tx=u}return cv};
      const item={...comum,arq,base,cx,cy,crop,assado,mexe,smax,cv:curvas(cur,ini)};
      if(audI&&c.kind==='video')item.som=audI;
      if(c.kind==='video'&&(mudaF||!temSom))item.semSom=true;
      if((c.kind==='video'||c.kind==='image')&&c.fundoDes){const z=(c.kind==='video'?a:await nativo(c.src)),k=Math.max(W/z.w,H/z.h)*1.15;cabeEm(baixo,{...comum,nome:rot+' (fundo)',arq:z,base:k,cx:0,cy:0,crop:{l:0,t:0,r:0,b:0},fundoD:true,semSom:true,cv:{x:{v:0},y:{v:0},s:{v:1},r:{v:0},o:item.cv.o}});if(cau){const kc=curvas(cau,fimF);cabeEm(['deslizar','subir','cortina'].includes(trP.t)?baixo:cima,{...comum,nome:rot+' (fundo, transição)',ini:fimF,fim:fimF+caudaF,ent:c.in+(fimF-ini)/FPS*c.speed,arq:z,base:k,cx:0,cy:0,crop:{l:0,t:0,r:0,b:0},fundoD:true,semSom:true,cv:{x:{v:0},y:{v:0},s:{v:1},r:{v:0},o:kc.o}})}avisa('Fundo desfocado: no Premiere a cópia vai sem o desfoque, aplique Gaussian Blur nela',c)}
      cabeEm(meio,item);
      if(c.forma==='progresso'){const xs=[],b={esq:.5+(mexe?0:c.x)-c.w*(mexe?smax:c.s)/2,w:c.w*(mexe?smax:c.s)};for(let q=ini;q<=fimF;q++)xs.push(lim((q-ini)/(fimF-ini),0,1));item.prog={f:[ini,fimF],b};cabeEm(cima,{...comum,nome:'Barra de progresso (base)',arq,base,cx,cy,crop,assado,mexe,smax,progBase:true,cv:{...item.cv,o:item.cv.o.f?{f:item.cv.o.f,v:item.cv.o.v.map(v=>r3(v*.3))}:{v:r3(item.cv.o.v*.3)}}})}
      if(cau)cabeEm(cima,{...item,nome:rot+' (transição)',ini:fimF,fim:fimF+caudaF,ent:c.in+(fimF-ini)/FPS*c.speed,cauda:true,som:caudaF&&temSom?{vol:somde(fimF,fimF+caudaF,true)}:null,cv:curvas(cau,fimF)});
      if(tr&&(tr.t==='preto'||tr.t==='branco')){const d=Math.max(2,QF(tr.d)),hx=tr.t==='preto'?'#000000':'#FFFFFF',s=await cor(hx,tr.t);cabeEm(cima,{...comum,nome:'Passagem para o '+tr.t,arq:s,solido:hx,ini,fim:ini+d,base:1,cx:0,cy:0,crop:{l:0,t:0,r:0,b:0},cv:{x:{v:0},y:{v:0},s:{v:1},r:{v:0},o:{f:[ini,ini+Math.round(d/2),ini+d],v:[0,1,0]}}})}
      /* o que não atravessa */
      if(c.kind==='video'){if(cores)avisa('Cor e desfoque dos vídeos: no Premiere, refaça no Lumetri; no After Effects vão exposição, contraste, saturação e desfoque, aproximados',c);if(c.key)avisa('Fundo verde: no Premiere, aplique Ultra Key; no After Effects já vai com Keylight',c);if(c.flip)avisa('Vídeo espelhado: no Premiere, aplique Horizontal Flip',c);if(c.mask!=='none')avisa('Máscara em vídeo: no Premiere, refaça a máscara em Opacidade',c);if(['rea','som','bra','pre','tem','mat','vin'].some(k=>c.adj[k]))avisa('Realces, sombras, temperatura, matiz e vinheta não vão para nenhum dos dois',c)}
      if(c.fx&&!MEXE.includes(c.fx))avisa('Efeitos granulado, falha, cinema e clarão não vão para nenhum dos dois',c);
      if(c.hi)avisa('Destaque palavra por palavra: a legenda vai sem o destaque',c);
      if(cur.tx.some(v=>v<1))avisa('Texto digitando: no Premiere aparece inteiro; no After Effects vai animado',c);
      if(c.blend!=='source-over')avisa('Modos de mistura: confira se o Premiere manteve',c);
    }
    const nv=(fs,n)=>fs.filter(q=>q.itens.length).map((q,k)=>({nome:n+(k?' '+(k+1):''),itens:q.itens.sort((a,b)=>a.ini-b.ini),oculta:!!f.oculta}));
    if(f.tipo==='v')V.push(...nv(baixo,f.nome+' (fundo)'),...nv(meio,f.nome),...nv(cima,f.nome+' (transições)'));
    A.push(...[...nv(aud,f.nome),...nv(audC,f.nome+' (transições)')].map(q=>({...q,muda:mudaF})));
  }
  if(P.fundo.toUpperCase()!=='#000000'&&P.clips.length){const s=await cor(P.fundo,'cor-de-fundo');V.unshift({nome:'Cor de fundo',itens:[{id:'fundo',nome:'Cor de fundo',arq:s,solido:P.fundo,ini:0,fim:QF(total()),ent:0,vel:1,base:1,cx:0,cy:0,crop:{l:0,t:0,r:0,b:0},cv:{x:{v:0},y:{v:0},s:{v:1},r:{v:0},o:{v:1}}}]})}
  return{nome:P.nome,w:W,h:H,dur:QF(total()),V,A,arquivos,pngs,avisos:[...av].map(([k,s])=>k+(s.size>1?` (${s.size} clipes)`:'')+'.')};
}

/* valor de uma curva em qualquer quadro */
const noQ=(k,q)=>{if(!k.f)return k.v;if(q<=k.f[0])return k.v[0];for(let i=1;i<k.f.length;i++)if(q<=k.f[i])return k.v[i-1]+(k.v[i]-k.v[i-1])*(q-k.f[i-1])/(k.f[i]-k.f[i-1]);return k.v[k.v.length-1]};
const uniao=(...k)=>{const f=[...new Set(k.flatMap(q=>q.f||[]))].sort((a,b)=>a-b);return f.length?f:null};
const escala=it=>it.assado?(it.mexe?1/it.smax:0):it.base;

/* ---------- Premiere: XML do Final Cut 7, que o Premiere importa ---------- */
function xmlPremiere(pl,pasta){
  const o=[],visto=new Set(),TK=254016000000;let n=0;
  const taxa=f=>{const tb=Math.round(f),nt=Math.abs(f-tb)>.004;return`<rate><timebase>${tb}</timebase><ntsc>${nt?'TRUE':'FALSE'}</ntsc></rate>`},R=taxa(FPS);
  const arquivo=a=>{const id='file-'+(pl.arquivos.indexOf(a)+1);if(visto.has(id))return`<file id="${id}"/>`;visto.add(id);const f=a.fps||FPS;
    return`<file id="${id}"><name>${xesc(a.arq)}</name><pathurl>${xesc(caminhoURL(pasta+'/midias/'+a.arq))}</pathurl>${taxa(f)}<duration>${Math.max(1,Math.floor(a.dur*f))}</duration><media>${a.w&&a.tipo!=='audio'?`<video><samplecharacteristics>${taxa(f)}<width>${a.w}</width><height>${a.h}</height><anamorphic>FALSE</anamorphic><pixelaspectratio>square</pixelaspectratio><fielddominance>none</fielddominance></samplecharacteristics></video>`:''}${a.canais?`<audio><samplecharacteristics><depth>16</depth><samplerate>48000</samplerate></samplecharacteristics><channelcount>${a.canais}</channelcount></audio>`:''}</media></file>`};
  const par=(id,nome,k,f0,mn,mx,vf=v=>v)=>`<parameter authoringApp="PremierePro"><parameterid>${id}</parameterid><name>${nome}</name>${mn===undefined?'':`<valuemin>${mn}</valuemin><valuemax>${mx}</valuemax>`}<value>${vf(k.f?k.v[0]:k.v)}</value>${k.f?k.f.map((q,i)=>`<keyframe><when>${f0(q)}</when><value>${vf(k.v[i])}</value></keyframe>`).join(''):''}</parameter>`;
  const filtro=(nome,id,cat,tipo,m,p)=>`<filter><effect><name>${nome}</name><effectid>${id}</effectid><effectcategory>${cat}</effectcategory><effecttype>${tipo}</effecttype><mediatype>${m}</mediatype><pproBypass>false</pproBypass>${p}</effect></filter>`;
  const veloc=(it,m)=>it.vel===1?'':filtro('Time Remap','timeremap','motion','motion',m,`<parameter authoringApp="PremierePro"><parameterid>variablespeed</parameterid><name>variablespeed</name><valuemin>0</valuemin><valuemax>1</valuemax><value>0</value></parameter><parameter authoringApp="PremierePro"><parameterid>speed</parameterid><name>speed</name><valuemin>-100000</valuemin><valuemax>100000</valuemax><value>${r3(it.vel*100)}</value></parameter><parameter authoringApp="PremierePro"><parameterid>reverse</parameterid><name>reverse</name><value>FALSE</value></parameter><parameter authoringApp="PremierePro"><parameterid>frameblending</parameterid><name>frameblending</name><value>FALSE</value></parameter>`);
  /* entrada contada em quadros já com a velocidade; os "ticks" guardam o ponto exato no arquivo */
  const tempos=(it,img)=>{const e=img?0:Math.round(it.ent/it.vel*FPS),d=it.fim-it.ini,ti=img?0:Math.round(it.ent*TK),dt=Math.round(d/FPS*it.vel*TK);return{e,x:`<duration>${img?d:Math.max(1,Math.floor(it.arqD/it.vel*FPS))}</duration>${R}<start>${it.ini}</start><end>${it.fim}</end><in>${e}</in><out>${e+d}</out>${img?'':`<pproTicksIn>${ti}</pproTicksIn><pproTicksOut>${ti+dt}</pproTicksOut>`}`}};
  const MIX={multiply:'multiply',screen:'screen',overlay:'overlay',lighten:'lighten',darken:'darken','soft-light':'softlight','hard-light':'hardlight',lighter:'add',difference:'difference'};
  const Vs=pl.V.map(f=>({...f,itens:f.itens.filter(i=>!i.ajuste)})).filter(f=>f.itens.length);
  /* numeração antes de escrever, para ligar vídeo e som */
  const idV=new Map(),idA=new Map(),camA=[];Vs.forEach((f,i)=>f.itens.forEach((it,j)=>idV.set(it,{id:'clipitem-'+(++n),tr:i+1,ix:j+1})));
  for(const f of pl.A){const est=f.itens.some(i=>i.a.canais>1);for(let e=0;e<(est?2:1);e++){camA.push({f,e,est});f.itens.forEach((it,j)=>{const L=idA.get(it)||[];L.push({id:'clipitem-'+(++n),tr:camA.length,ix:j+1});idA.set(it,L)})}}
  const donoDe=new Map();for(const[it]of idV)if(it.som&&idA.has(it.som))donoDe.set(it.som,it);
  const elos=(v,a)=>{if(!v||!a)return'';const g=x=>`<link><linkclipref>${x[1].id}</linkclipref><mediatype>${x[0]}</mediatype><trackindex>${x[1].tr}</trackindex><clipindex>${x[1].ix}</clipindex></link>`;return[['video',idV.get(v)],...idA.get(a).map(q=>['audio',q])].map(g).join('')};
  const trilhaV=Vs.map(f=>`<track>${f.itens.map(it=>{
    const a=it.arq,img=a.tipo==='image';it.arqD=a.dur;const T=tempos(it,img),q=k=>T.e+k-it.ini,z=escala(it),cv=it.cv,sinal=it.c?.flip?1:1;
    let fil='';
    if(!it.assado||it.mexe){
      const s={f:cv.s.f,v:cv.s.f?cv.s.v.map(v=>r3(v*z*100)):r3(cv.s.v*z*100)},giraC=!!(it.cx||it.cy),fs=uniao(cv.x,cv.y,...(giraC?[cv.s,cv.r]:[])),centro=k=>{const S0=noQ(cv.s,k)*z,ang=noQ(cv.r,k)*Math.PI/180,ox=it.cx*S0*sinal,oy=it.cy*S0;return[(noQ(cv.x,k)*pl.w-(ox*Math.cos(ang)-oy*Math.sin(ang)))/a.w,(noQ(cv.y,k)*pl.h-(ox*Math.sin(ang)+oy*Math.cos(ang)))/a.h]};
      const pv=v=>`<horiz>${v[0].toFixed(6)}</horiz><vert>${v[1].toFixed(6)}</vert>`,c0=fs?{f:fs,v:fs.map(centro)}:{v:centro(it.ini)};
      if(s.f||c0.f||cv.r.f||s.v!==100||c0.v.some(v=>Math.abs(v)>1e-6)||cv.r.v)fil+=filtro('Basic Motion','basic','motion','motion','video',par('scale','Scale',s,q,0,1000)+par('rotation','Rotation',cv.r,q,-8640,8640)+par('center','Center',c0,q,undefined,undefined,pv)+`<parameter authoringApp="PremierePro"><parameterid>centerOffset</parameterid><name>Anchor Point</name><value><horiz>0</horiz><vert>0</vert></value></parameter>`);
    }
    const cr=it.assado?{l:0,t:0,r:0,b:0}:it.crop;let L={v:r3(cr.l*100)},D={v:r3(cr.r*100)};
    if(cv.w){const fs=uniao(cv.w,cv.x,cv.s),larg=a.w*(it.assado?1:0)+a.w*(it.assado?0:1);L={f:fs,v:fs.map(k=>{const S0=(z||1)*(it.assado&&!it.mexe?1:noQ(cv.s,k)),m=pl.w/2+noQ(cv.x,k)*pl.w-it.cx*S0;return r3(lim(((noQ(cv.w,k)*pl.w-m)/(larg*S0)+.5)*100,cr.l*100,100))})}}
    if(it.prog){const b=it.prog.b,off=(a.w-pl.w)/2,p=x=>r3(lim(1-(off+x*pl.w)/a.w,0,1)*100);D={f:it.prog.f,v:[p(b.esq),p(b.esq+b.w)]};if(it.cauda)D={v:0}}
    if(L.f||D.f||cr.l||cr.r||cr.t||cr.b)fil+=filtro('Crop','crop','motion','motion','video',par('left','left',L,q,0,100)+par('right','right',D,q,0,100)+par('top','top',{v:r3(cr.t*100)},q,0,100)+par('bottom','bottom',{v:r3(cr.b*100)},q,0,100));
    const op=cv.o;if(op.f||op.v!==1)fil+=filtro('Opacity','opacity','motion','motion','video',par('opacity','opacity',{f:op.f,v:op.f?op.v.map(v=>r3(v*100)):r3(op.v*100)},q,0,100));
    fil+=veloc(it,'video');const I=idV.get(it),mix=MIX[it.c?.blend];
    return`<clipitem id="${I.id}"><masterclipid>master-${pl.arquivos.indexOf(a)+1}</masterclipid><name>${xesc(it.nome)}</name><enabled>TRUE</enabled>${T.x}${img?'<stillframe>TRUE</stillframe><alphatype>straight</alphatype>':'<alphatype>none</alphatype>'}<pixelaspectratio>square</pixelaspectratio><anamorphic>FALSE</anamorphic>${arquivo(a)}<compositemode>${mix||'normal'}</compositemode>${fil}${elos(it,it.som&&idA.has(it.som)?it.som:null)}</clipitem>`}).join('\n')}<enabled>${f.oculta?'FALSE':'TRUE'}</enabled><locked>FALSE</locked></track>`);
  const trilhaA=camA.map(({f,e,est})=>`<track currentExplodedTrackIndex="${e}" totalExplodedTrackCount="${est?2:1}" premiereTrackType="${est?'Stereo':'Mono'}">${f.itens.map(it=>{
    const a=it.a;it.arqD=a.dur;const T=tempos(it,false),I=idA.get(it)[e],q=k=>T.e+k-it.ini;
    return`<clipitem id="${I.id}" premiereChannelType="${est?'stereo':'mono'}"><masterclipid>master-${pl.arquivos.indexOf(a)+1}</masterclipid><name>${xesc(it.nome)}</name><enabled>TRUE</enabled>${T.x}${arquivo(a)}<sourcetrack><mediatype>audio</mediatype><trackindex>${Math.min(e,a.canais-1)+1}</trackindex></sourcetrack>${it.vol.f||it.vol.v!==1?filtro('Audio Levels','audiolevels','audiolevels','audiolevels','audio',par('level','Level',it.vol,q,0,3.98109)):''}${veloc(it,'audio')}${elos(donoDe.get(it),donoDe.has(it)?it:null)}</clipitem>`}).join('\n')}<enabled>${f.muda?'FALSE':'TRUE'}</enabled><locked>FALSE</locked>${est?`<outputchannelindex>${e+1}</outputchannelindex>`:'<outputchannelindex>1</outputchannelindex>'}</track>`);
  o.push(`<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE xmeml>\n<xmeml version="4">\n<sequence id="sequence-1" explodedTracks="true"><name>${xesc(pl.nome)}</name><duration>${pl.dur}</duration>${R}<media>\n<video><format><samplecharacteristics>${R}<width>${pl.w}</width><height>${pl.h}</height><anamorphic>FALSE</anamorphic><pixelaspectratio>square</pixelaspectratio><fielddominance>none</fielddominance><colordepth>24</colordepth></samplecharacteristics></format>`,...trilhaV,'</video>\n<audio><numOutputChannels>2</numOutputChannels><format><samplecharacteristics><depth>16</depth><samplerate>48000</samplerate></samplecharacteristics></format>',...trilhaA,`</audio>\n</media><timecode>${R}<string>00:00:00:00</string><frame>0</frame><displayformat>NDF</displayformat></timecode></sequence>\n</xmeml>\n`);
  return o.join('\n');
}

/* ---------- After Effects: script que monta a composição com textos editáveis ---------- */
function quebra(c,W,U){
  const x=document.createElement('canvas').getContext('2d'),fs=c.size*U,mw=c.box*W,L=[];x.font=`${c.weight} ${fs}px "Inter Tight"`;
  for(const par of c.text.split('\n')){let at='';for(const w of par.split(' ')){const T=at?at+' '+w:w;if(at&&x.measureText(T).width>mw){L.push(at);at=w}else at=T}L.push(at)}
  const lg=L.map(l=>x.measureText(l).width),lh=fs*1.2,bw=Math.max(...lg,fs*.5),bh=L.length*lh,pad=fs*.32,oy=c.kind==='caption'?-bh/2:0,X0=i=>c.align==='left'?-mw/2:c.align==='right'?mw/2-lg[i]:-lg[i]/2,ox=c.align==='left'?-mw/2+bw/2:c.align==='right'?mw/2-bw/2:0,cx=[];
  if(c.bg==='box')cx.push([ox,oy,bw+2*pad,bh+1.2*pad,fs*.16]);if(c.bg==='line')L.forEach((l,i)=>l&&cx.push([X0(i)+lg[i]/2,oy-bh/2+(i+.5)*lh,lg[i]+1.4*pad,lh+fs*.04,fs*.12]));
  return{L,fs,lh,ox,oy,caixas:cx.map(b=>b.map(r3))};
}
const FONTES=[[350,'Light'],[450,'Regular'],[550,'Medium'],[650,'SemiBold'],[750,'Bold'],[850,'ExtraBold'],[1e4,'Black']];
function jsxAfter(pl){
  const seg=q=>r3(q/FPS),K=(k,f=v=>v)=>k.f?{t:k.f.map(seg),v:k.v.map(f)}:{v:f(k.v)},dB=g=>g<.0005?-96:r3(20*Math.log10(g)),its=[],U=Math.min(pl.w,pl.h)/1080,db2=v=>[dB(v),dB(v)];
  const MIX={multiply:'MULTIPLY',screen:'SCREEN',overlay:'OVERLAY',lighten:'LIGHTEN',darken:'DARKEN','soft-light':'SOFT_LIGHT','hard-light':'HARD_LIGHT',lighter:'ADD',difference:'DIFFERENCE'};
  /* som em decibéis: mais pontos onde o volume cai a zero */
  const volume=k=>{if(!k.f)return{v:db2(k.v)};const f=new Set(k.f);for(let i=1;i<k.f.length;i++)for(let j=1;j<6;j++)f.add(Math.round(k.f[i-1]+(k.f[i]-k.f[i-1])*j/6));const q=[...f].sort((a,b)=>a-b);return{t:q.map(seg),v:q.map(i=>db2(noQ(k,i)))}};
  for(const f of pl.A.slice().reverse())for(const it of f.itens)if(!(it.c.kind==='video'&&it.a.tipo==='video'))its.push({n:it.nome,k:'som',a:it.a.arq,i:seg(it.ini),f:seg(it.fim),e:r3(it.ent),ve:it.vel,vol:volume(it.vol),off:f.muda});
  for(const f of pl.V)for(const it of f.itens){
    const c=it.c||{},o={n:it.nome,i:seg(it.ini),f:seg(it.fim),off:!!f.oculta};
    if(it.ajuste){its.push({...o,k:'ajuste',op:c.o*100,cor:corAE(c.adj,U)});continue}
    const cv=it.cv,fs=uniao(cv.x,cv.y),ps=k=>[r3(pl.w/2+noQ(cv.x,k)*pl.w),r3(pl.h/2+noQ(cv.y,k)*pl.h)];
    o.po=fs?{t:fs.map(seg),v:fs.map(ps)}:{v:ps(it.ini)};o.r=K(cv.r);o.op=K(cv.o,v=>r3(v*100));if(MIX[c.blend])o.mi=MIX[c.blend];
    if(it.solido){its.push({...o,k:'solido',c:rgb(it.solido).map(r3)});continue}
    if(c.kind==='text'||c.kind==='caption'){
      const q=quebra(c,pl.w,U);o.s=K(cv.s,v=>[r3(v*100),r3(v*100)]);
      if(q.caixas.length)its.push({...o,n:it.nome+' (fundo)',k:'forma',g:q.caixas.map(b=>({q:'rect',p:[b[0],b[1]],z:[b[2],b[3]],raio:b[4]})),c:rgb(c.bgc).map(r3)});
      its.push({...o,k:'texto',x:q.L.join('\r'),fs:r3(q.fs),lh:r3(q.lh),fo:'InterTight-'+FONTES.find(z=>c.weight<z[0])[1],c:rgb(c.cor).map(r3),al:c.align,tr:c.traco?r3(c.traco*U*2):0,tc:rgb(c.tracoc).map(r3),d:[r3(q.ox),r3(q.oy)],dig:cv.tx?cv.tx.map(z=>[seg(z[0]),z[1]]):null});continue}
    if(c.kind==='shape'){
      o.s=K(cv.s,v=>[r3(v*100),r3(v*100)]);const bw=c.w*pl.w,bh=c.forma==='circle'?bw:c.h*pl.h,ra=Math.min(bw,bh)/2*c.raio,g={q:'rect',p:[0,0],z:[r3(bw),r3(bh)],raio:r3(ra)};
      if(c.forma==='circle')g.q='elipse';if(c.forma==='moldura'){const l=Math.max(2,10*U);g.z=[r3(bw-l),r3(bh-l)];g.linha=r3(l)}
      if(c.forma==='seta'){const h=bh*.32,m=bw/2-bh*.8;g.q='path';g.pts=[[-bw/2,-h/2],[m,-h/2],[m,-bh/2],[bw/2,0],[m,bh/2],[m,h/2],[-bw/2,h/2]].map(p=>p.map(r3))}
      if(c.forma==='progresso'&&!it.progBase&&!it.cauda)g.prog=[o.i,o.f,r3(bw),r3(bh)];
      its.push({...o,k:'forma',g:[g],c:rgb(c.cor).map(r3)});continue}
    /* vídeo e imagem */
    const a=it.arq,z=escala(it),esp=c.flip&&!it.assado&&!it.fundoD?-1:1;
    if(it.assado&&!it.mexe){o.po={v:[pl.w/2,pl.h/2]};o.r={v:0};o.s={v:[100,100]}}else o.s=K(cv.s,v=>[r3(v*z*100*esp),r3(v*z*100)]);
    Object.assign(o,{k:'midia',a:a.arq,an:[r3(a.w/2+it.cx),r3(a.h/2+it.cy)],e:r3(it.ent),ve:it.vel,img:a.tipo==='image',mudo:!!it.semSom||!it.som});
    if(it.som&&it.som.vol)o.vol=volume(it.som.vol);
    if(it.fundoD)o.cor=[['blur',r3(34*U*2/z)],['bc',-25,0]];
    else if(!it.assado){
      const cr=it.crop,S=noQ(cv.s,it.ini)*z||1;o.cor=corAE(c.adj||AJ0,U/S);if(c.key)o.key=rgb(c.key.cor).map(r3);
      const q=[cr.l*a.w,cr.t*a.h,(1-cr.r)*a.w,(1-cr.b)*a.h].map(r3),R0=Math.min(q[2]-q[0],q[3]-q[1]);
      if(c.mask==='circle')o.m={q:[(q[0]+q[2]-R0)/2,(q[1]+q[3]-R0)/2,(q[0]+q[2]+R0)/2,(q[1]+q[3]+R0)/2].map(r3),r:r3(R0/2)};else if(c.mask!=='none')o.m={q,r:r3(R0*.07)};else if(cr.l||cr.r||cr.t||cr.b)o.m={q,r:0};
    }
    if(cv.w){const fs=uniao(cv.w,cv.x,cv.s),b=o.m?.q||[0,0,a.w,a.h],S0=k=>(z||1)*(it.assado&&!it.mexe?1:noQ(cv.s,k));o.m={q:b,r:0,t:fs.map(seg),l:fs.map(k=>{const X=(noQ(cv.w,k)*pl.w-pl.w/2-(it.assado&&!it.mexe?0:noQ(cv.x,k)*pl.w))/S0(k)*esp+a.w/2+it.cx;return r3(lim(X,b[0],b[2]))}),dir:esp<0}}
    its.push(o);
  }
  /* só ASCII no arquivo, para acentos chegarem certos em qualquer computador */
  const dados=JSON.stringify({nome:pl.nome,w:pl.w,h:pl.h,fps:FPS,dur:r3(pl.dur/FPS),itens:its}).replace(/[\u007f-\uffff]/g,m=>'\\u'+m.charCodeAt(0).toString(16).padStart(4,'0'));
  return MOTOR_AE.replace('__DADOS__',()=>dados);
}
function corAE(a,U){const r=[];if(a.exp)r.push(['exp',r3(a.exp/50*2.2)]);if(a.con)r.push(['bc',0,a.con]);if(a.sat!==100)r.push(['sat',a.sat-100]);if(a.des)r.push(['blur',r3(a.des*.4*U*2)]);return r}

/* roda dentro do After Effects: ExtendScript antigo, sem let, seta ou JSON */
const MOTOR_AE=String.raw`// Feito pelo Estudio de video. No After Effects: File > Scripts > Run Script File
(function () {
  var D = __DADOS__;
  var pasta = File($.fileName).parent, faltas = [], falhas = [], cache = {};
  function anota(l, x) { for (var i = 0; i < l.length; i++) { if (l[i] === x) { return; } } l.push(x); }
  function tenta(nome, f) { try { return f(); } catch (e) { anota(falhas, nome + ": " + e.toString()); return null; } }
  function poe(p, k) { if (k.t) { p.setValuesAtTimes(k.t, k.v); } else { p.setValue(k.v); } }
  function acha(nome) {
    if (cache[nome]) { return cache[nome]; }
    var f = new File(pasta.fsName + "/midias/" + nome);
    if (!f.exists) { anota(faltas, nome); return null; }
    var it = app.project.importFile(new ImportOptions(f));
    it.parentFolder = dir; cache[nome] = it; return it;
  }
  function reta(p) {
    for (var i = 1; i <= p.numKeys; i++) {
      try { p.setSpatialTangentsAtKey(i, [0, 0, 0], [0, 0, 0]); } catch (e) { p.setSpatialTangentsAtKey(i, [0, 0], [0, 0]); }
    }
  }
  function mexe(l, o) {
    var t = l.property("ADBE Transform Group");
    if (o.po) { poe(t.property("ADBE Position"), o.po); if (o.po.t) { tenta("Trajeto", function () { reta(t.property("ADBE Position")); }); } }
    if (o.s) { poe(t.property("ADBE Scale"), o.s); }
    if (o.r) { poe(t.property("ADBE Rotate Z"), o.r); }
    if (o.op) { poe(t.property("ADBE Opacity"), o.op); }
    if (o.mi) { tenta("Mistura", function () { l.blendingMode = BlendingMode[o.mi]; }); }
  }
  function tempo(l, o) { l.startTime = 0; l.inPoint = o.i; l.outPoint = o.f; }
  function fx(l, nome) { return l.property("ADBE Effect Parade").addProperty(nome); }
  function cores(l, lista) {
    if (!lista) { return; }
    for (var i = 0; i < lista.length; i++) {
      (function (c) {
        tenta("Cor " + c[0], function () {
          var e;
          if (c[0] === "exp") { e = fx(l, "ADBE Exposure2"); e.property("ADBE Exposure2-0003").setValue(c[1]); }
          if (c[0] === "bc") { e = fx(l, "ADBE Brightness & Contrast 2"); e.property(1).setValue(c[1]); e.property(2).setValue(c[2]); }
          if (c[0] === "sat") { e = fx(l, "ADBE HUE SATURATION"); e.property("ADBE HUE SATURATION-0004").setValue(c[1]); }
          if (c[0] === "blur") { e = fx(l, "ADBE Gaussian Blur 2"); e.property(1).setValue(c[1]); e.property(3).setValue(1); }
        });
      }(lista[i]));
    }
  }
  function caixa(q, r) {
    var s = new Shape(), a = q[0], b = q[1], c = q[2], d = q[3], k = r * 0.5523, z = [0, 0];
    s.closed = true;
    if (r <= 0) { s.vertices = [[a, b], [c, b], [c, d], [a, d]]; return s; }
    s.vertices = [[a + r, b], [c - r, b], [c, b + r], [c, d - r], [c - r, d], [a + r, d], [a, d - r], [a, b + r]];
    s.inTangents = [[-k, 0], z, [0, -k], z, [k, 0], z, [0, k], z];
    s.outTangents = [z, [k, 0], z, [0, k], z, [-k, 0], z, [0, -k]];
    return s;
  }
  function mascara(l, m) {
    var p = l.property("ADBE Mask Parade").addProperty("ADBE Mask Atom").property("ADBE Mask Shape"), i, v = [], q = m.q;
    if (!m.t) { p.setValue(caixa(q, m.r)); return; }
    for (i = 0; i < m.t.length; i++) { v.push(caixa(m.dir ? [q[0], q[1], m.l[i], q[3]] : [m.l[i], q[1], q[2], q[3]], 0)); }
    p.setValuesAtTimes(m.t, v);
  }
  function som(l, o) {
    if (o.mudo || !o.vol) { l.audioEnabled = false; return; }
    poe(l.property("ADBE Audio Group").property("ADBE Audio Levels"), o.vol);
  }
  function midia(o) {
    var it = acha(o.a), l; if (!it) { return; }
    l = comp.layers.add(it); l.name = o.n;
    if (!o.img && o.ve !== 1) { l.stretch = 100 / o.ve; }
    l.startTime = o.img ? o.i : o.i - o.e / o.ve;
    l.inPoint = o.i; l.outPoint = o.f;
    if (o.k === "som") { tenta("Som", function () { som(l, o); }); if (o.off) { l.audioEnabled = false; } return; }
    l.property("ADBE Transform Group").property("ADBE Anchor Point").setValue(o.an);
    mexe(l, o);
    if (it.hasAudio) { tenta("Som", function () { som(l, o); }); }
    if (o.m) { tenta("Mascara", function () { mascara(l, o.m); }); }
    if (o.key) { tenta("Fundo verde", function () {
      var e = fx(l, "Keylight 906"), i;
      for (i = 1; i <= e.numProperties; i++) { if (e.property(i).propertyValueType === PropertyValueType.COLOR) { e.property(i).setValue([o.key[0], o.key[1], o.key[2], 1]); break; } }
    }); }
    cores(l, o.cor);
    if (o.off) { l.enabled = false; }
  }
  function texto(o) {
    var l = comp.layers.addText(o.x), p = l.property("ADBE Text Properties").property("ADBE Text Document"), d = p.value, r, i, t, v;
    d.fontSize = o.fs; d.applyFill = true; d.fillColor = o.c;
    d.justification = o.al === "left" ? ParagraphJustification.LEFT_JUSTIFY : (o.al === "right" ? ParagraphJustification.RIGHT_JUSTIFY : ParagraphJustification.CENTER_JUSTIFY);
    if (o.tr) { d.applyStroke = true; d.strokeColor = o.tc; d.strokeWidth = o.tr; d.strokeOverFill = false; } else { d.applyStroke = false; }
    p.setValue(d);
    tenta("Espaco entre linhas", function () { var q = p.value; q.leading = o.lh; p.setValue(q); });
    tenta("Fonte Inter Tight (instale no computador)", function () { var q = p.value; q.font = o.fo; p.setValue(q); if (p.value.font !== o.fo) { throw new Error(o.fo); } });
    l.name = o.n; tempo(l, o);
    r = l.sourceRectAtTime(o.i, false);
    l.property("ADBE Transform Group").property("ADBE Anchor Point").setValue([r.left + r.width / 2 - o.d[0], r.top + r.height / 2 - o.d[1]]);
    mexe(l, o);
    if (o.dig) { tenta("Texto digitando", function () {
      t = []; v = [];
      for (i = 0; i < o.dig.length; i++) { d = p.value; d.text = o.x.substr(0, o.dig[i][1]); t.push(o.dig[i][0]); v.push(d); }
      for (i = 0; i < t.length; i++) { p.setValueAtTime(t[i], v[i]); }
    }); }
    if (o.off) { l.enabled = false; }
  }
  function forma(o) {
    var l = comp.layers.addShape(), i, g, c, e, s; l.name = o.n; tempo(l, o);
    for (i = 0; i < o.g.length; i++) {
      g = o.g[i];
      c = l.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
      if (g.q === "path") { s = new Shape(); s.vertices = g.pts; s.closed = true; c.addProperty("ADBE Vector Shape - Group").property("ADBE Vector Shape").setValue(s); }
      else if (g.q === "elipse") { c.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue(g.z); }
      else {
        e = c.addProperty("ADBE Vector Shape - Rect");
        if (g.prog) {
          e.property("ADBE Vector Rect Size").setValuesAtTimes([g.prog[0], g.prog[1]], [[0, g.prog[3]], [g.prog[2], g.prog[3]]]);
          e.property("ADBE Vector Rect Position").setValuesAtTimes([g.prog[0], g.prog[1]], [[-g.prog[2] / 2, 0], [0, 0]]);
        } else { e.property("ADBE Vector Rect Size").setValue(g.z); e.property("ADBE Vector Rect Position").setValue(g.p); }
        e.property("ADBE Vector Rect Roundness").setValue(g.raio);
      }
      if (g.linha) { e = c.addProperty("ADBE Vector Graphic - Stroke"); e.property("ADBE Vector Stroke Color").setValue([o.c[0], o.c[1], o.c[2], 1]); e.property("ADBE Vector Stroke Width").setValue(g.linha); }
      else { c.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue([o.c[0], o.c[1], o.c[2], 1]); }
    }
    l.property("ADBE Transform Group").property("ADBE Anchor Point").setValue([0, 0]);
    mexe(l, o);
    if (o.off) { l.enabled = false; }
  }
  function solido(o) {
    var l = comp.layers.addSolid(o.c || [1, 1, 1], o.n, D.w, D.h, 1, D.dur); tempo(l, o);
    if (o.k === "ajuste") { l.adjustmentLayer = true; l.property("ADBE Transform Group").property("ADBE Opacity").setValue(o.op); cores(l, o.cor); }
    else { mexe(l, o); }
    if (o.off) { l.enabled = false; }
  }
  var dir, comp, i, m;
  app.beginUndoGroup("Montar video do Estudio");
  try {
    if (!app.project) { app.newProject(); }
    dir = app.project.items.addFolder(D.nome);
    comp = app.project.items.addComp(D.nome, D.w, D.h, 1, Math.max(D.dur, 1 / D.fps), D.fps);
    comp.parentFolder = dir;
    for (i = 0; i < D.itens.length; i++) {
      (function (o) { tenta(o.n, function () {
        if (o.k === "midia" || o.k === "som") { midia(o); } else if (o.k === "texto") { texto(o); } else if (o.k === "forma") { forma(o); } else { solido(o); }
      }); }(D.itens[i]));
    }
    comp.openInViewer();
  } finally { app.endUndoGroup(); }
  m = "";
  if (faltas.length) { m += "Arquivos que faltam na pasta midias:\n" + faltas.join("\n") + "\n\n"; }
  if (falhas.length) { m += "Confira estes pontos:\n" + falhas.slice(0, 12).join("\n"); }
  if (m) { alert(m, "Estudio de video"); }
}());
`;

/* ---------- gera a pasta e mostra o resultado ---------- */
async function paraAdobe(progresso){
  if(!P.clips.length)throw Error('O projeto está vazio. Coloque um vídeo na linha do tempo primeiro.');
  await document.fonts.load('800 40px "Inter Tight"');const pl=await planoAdobe(progresso);
  const j=await envia('/api/adobe/'+encodeURIComponent(P.nome+' para Adobe'),JSON.stringify({midias:pl.arquivos.filter(a=>a.src).map(a=>({src:a.src,nome:a.arq}))})),por=(n,b)=>envia(`/api/adobe/${encodeURIComponent(j.pasta)}/${encodeURIComponent(n)}`,b),n=semAc(P.nome);
  for(const p of pl.pngs)await por(p.nome,p.b);
  await por(n+' Premiere.xml',xmlPremiere(pl,j.caminho));await por(n+' After Effects.jsx',jsxAfter(pl));
  const leg=P.clips.some(c=>c.kind==='caption');if(leg)await por(n+' legendas.srt',srt());
  await por('LEIA-ME.txt',`${P.nome}: projeto do Estúdio de vídeo para a Adobe

Leve a pasta inteira, com a subpasta "midias".

PREMIERE
1. Abra ou crie um projeto e use File > Import (Arquivo > Importar).
2. Escolha "${n} Premiere.xml". A sequência aparece pronta.
3. Se pedir os arquivos (Link Media), aponte para um deles dentro de "midias": os outros são achados juntos.
Textos e formas chegam como imagens transparentes.${leg?'\nAs legendas já estão na sequência como imagens. Para legendas editáveis, desligue essa faixa e importe o arquivo .srt.':''}

AFTER EFFECTS
1. Use File > Scripts > Run Script File (Arquivo > Scripts > Executar arquivo de script).
2. Escolha "${n} After Effects.jsx". A composição é montada com textos e formas editáveis.
Para os textos ficarem iguais, instale a fonte gratuita Inter Tight (Google Fonts).

PARA CONFERIR
${pl.avisos.length?pl.avisos.map(a=>'- '+a).join('\n'):'- Compare com o Estúdio antes de publicar.'}
`);
  progresso?.(1);return{...j,avisos:pl.avisos,plano:pl};
}
