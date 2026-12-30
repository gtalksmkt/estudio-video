/* Painel: ferramentas, linha do tempo, propriedades, histórico e gravação */
'use strict';
const IC={
 midia:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/>',modelos:'<rect x="3" y="3" width="8" height="18" rx="1.5"/><rect x="14" y="3" width="7" height="8" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 elementos:'<circle cx="7.5" cy="7.5" r="4"/><rect x="13" y="13" width="8" height="8" rx="1.5"/><path d="M17 3l4 7h-8zM3 21l8-8"/>',audio:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',texto:'<path d="M5 7V4h14v3M12 4v16M9 20h6"/>',
 legendas:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 15h5M15 15h2M7 11.500h2M12 11.500h5"/>',efeitos:'<path d="m12 3 2.300 5.700L20 11l-5.700 2.300L12 19l-2.300-5.700L4 11l5.700-2.300zM19 16v5M16.500 18.500h5"/>',transicoes:'<path d="M4 5v14l8-7zM20 5v14l-8-7z"/>',
 filtros:'<circle cx="12" cy="8.500" r="5"/><circle cx="8" cy="15" r="5"/><circle cx="16" cy="15" r="5"/>',marca:'<path d="M12 3l8 4v6c0 4-3.500 7-8 8-4.500-1-8-4-8-8V7z"/><path d="m9 12 2 2 4-4"/>',auto:'<path d="M4 12h2l2-6 3 13 3-10 2 5h4"/>',
 pedidos:'<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>',edicoes:'<path d="M4 12a8 8 0 1 0 2.500-5.800L4 8.500M4 4v4.500h4.500"/><path d="M12 8v4.500l3 2"/>',
 undo:'<path d="M8 5 4 9l4 4M4 9h10a6 6 0 0 1 0 12h-3"/>',redo:'<path d="m16 5 4 4-4 4M20 9H10a6 6 0 0 0 0 12h3"/>',tema:'<circle cx="12" cy="12" r="8.500"/><path d="M12 3.500v17a8.500 8.500 0 0 0 0-17z" fill="currentColor"/>',
 play:'<path d="M8 5v14l11-7z"/>',pause:'<path d="M7 5h4v14H7zM14 5h4v14h-4z"/>',ini:'<path d="M6 5v14M19 5v14l-10-7z"/>',fimm:'<path d="M18 5v14M5 5v14l10-7z"/>',q0:'<path d="M17 5v14L8 12z"/>',q1:'<path d="M7 5v14l9-7z"/>',foto:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/>',
 corta:'<path d="M12 3v18M8 7H4v10h4M16 7h4v10h-4"/>',lixo:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',dup:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',ima:'<path d="M6 4v8a6 6 0 0 0 12 0V4h-4v8a2 2 0 0 1-4 0V4zM6 8h4M14 8h4"/>',ripple:'<path d="M3 6h7v12H3zM14 6h7v12h-7zM10 12h4"/>',
 esq:'<path d="M9 5v14M20 5h-7v14h7"/>',dir:'<path d="M15 5v14M4 5h7v14H4"/>',ped:'<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><path d="M12 7.500v5M9.500 10h5"/>',menos:'<path d="M5 12h14"/>',mais:'<path d="M12 5v14M5 12h14"/>',cabe:'<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/>',
 olho:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="2.500"/>',nolho:'<path d="M4 4l16 16M9 5.500c7-2 13 6.500 13 6.500a18 18 0 0 1-3 3.500M6 8a17 17 0 0 0-4 4s4 7 10 7c1.500 0 3-.4 4-1"/>',som:'<path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6"/>',mudo:'<path d="M4 9v6h4l5 4V5L8 9zM17 9l4 6M21 9l-4 6"/>',
 trava:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',ntrava:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.500-2"/>'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const mmss=t=>{t=Math.max(0,t);return`${String(Math.floor(t/60)).padStart(2,'0')}:${String(Math.floor(t%60)).padStart(2,'0')}`};
const tc=t=>{const f=Math.round(Math.max(0,t)*FPS);return[f/FPS/3600,f/FPS/60%60,f/FPS%60,f%FPS].map(v=>String(Math.floor(v+1e-6)).padStart(2,'0')).join(':')};
const aviso=m=>{const a=$('#aviso');a.textContent=m;a.classList.add('v');clearTimeout(aviso.k);aviso.k=setTimeout(()=>a.classList.remove('v'),3200)};
let aba='midia',abaI='video',estado={midias:[],exportados:[],projetos:[]},rev='',H=[],hi=-1,sujo=false,salvando=false;
const estreito=()=>innerWidth<=1020;

/* ---------- histórico e gravação ---------- */
const foto=()=>JSON.stringify(P,(k,v)=>k==='_edicao'?undefined:v);
function difere(a,b){const A=new Map(JSON.parse(a).clips.map(c=>[c.id,JSON.stringify(c)]));return JSON.parse(b).clips.filter(c=>A.get(c.id)!==JSON.stringify(c)).map(c=>c.id)}
function grava(rot,quem='Você'){
  const f=foto();if(hi>=0&&H[hi].f===f)return;const mud=hi>=0?difere(H[hi].f,f):[];
  H.length=hi+1;H.push({f,rot,quem,em:Date.now()});if(H.length>120)H.shift();hi=H.length-1;P._edicao={rot,quem};sujo=true;agendaSalvar();tudo();
  if(quem==='Claude')brilha(mud);
}
function brilha(ids){ids.forEach(i=>{const e=$(`.cl[data-id="${i}"]`);if(e){e.classList.add('novo');setTimeout(()=>e.classList.remove('novo'),1900)}})}
function volta(i){if(i<0||i>=H.length||i===hi)return;pausa();hi=i;P=JSON.parse(H[i].f);S.sel=S.sel.filter(clip);P._edicao={rot:'Voltou para: '+H[i].rot,quem:'Você'};sujo=true;agendaSalvar();mede();tudo();vai(S.t)}
let kS;const agendaSalvar=()=>{clearTimeout(kS);kS=setTimeout(salva,500)};
async function salva(){
  if(salvando)return agendaSalvar();if(!sujo)return;salvando=true;sujo=false;
  try{const r=await envia(`/api/projeto/${encodeURIComponent(P.nome)}?base=${rev}`,JSON.stringify(P));rev=r.rev}
  catch(e){if(e.status===409){aviso('O projeto foi alterado em outro lugar. Carreguei a versão mais nova.');await abre(P.nome,true)}else{sujo=true;aviso('Não consegui salvar. Confira se o Estúdio está ligado.');setTimeout(agendaSalvar,3000)}}
  salvando=false;
}
function normal(p){p.faixas=p.faixas||FAIXAS();p.pedidos=p.pedidos||[];p.clips=(p.clips||[]).map(c=>{const n=mk(c.kind,c);n.adj={...AJ0,...c.adj};n.crop={l:0,t:0,r:0,b:0,...c.crop};return n});return p}
async function abre(nome,fora){
  const r=await fetch('/api/projeto/'+encodeURIComponent(nome));if(!r.ok)return false;const j=await r.json();
  const e=j.dados._edicao;rev=j.rev;P=normal(j.dados);P.nome=nome;
  if(fora&&hi>=0){const mud=difere(H[hi].f,foto());H.length=hi+1;H.push({f:foto(),rot:e?.rot||'Edição pelo arquivo',quem:e?.quem||'Claude',em:Date.now()});hi=H.length-1;S.sel=S.sel.filter(clip);mede();tudo();vai(S.t);brilha(mud)}
  else{H=[{f:foto(),rot:'Projeto aberto',quem:'Você',em:Date.now()}];hi=0;S.sel=[];S.t=0;[...pool.keys()].forEach(solta);mede();tudo();cabe();vai(0)}
  localStorage.estudioProj=nome;return true;
}
setInterval(async()=>{if(!P||sujo||salvando||S.exportando||arrasto)return;try{const j=await(await fetch(`/api/projeto/${encodeURIComponent(P.nome)}?rev=${rev}`)).json();if(j.rev&&!j.igual&&!sujo&&!salvando&&j.rev!==rev)await abre(P.nome,true)}catch{}},1500);
async function lista(){estado=await(await fetch('/api/estado')).json();estado.midias.forEach(m=>midia(m.src))}

/* ---------- operações de edição ---------- */
const sel1=()=>clip(S.sel[S.sel.length-1]);
const selVis=()=>{const c=sel1();return c&&(c.kind==='video'||c.kind==='image')?c:P.clips.find(c=>c.track===prin().id&&S.t>=c.start&&S.t<fim(c))};
const livre=(tr,a,b,ig=[])=>!P.clips.some(c=>c.track===tr&&!ig.includes(c.id)&&c.start<b-.001&&fim(c)>a+.001);
function achaFaixa(c,pref){
  const tipo=c.kind==='audio'?'a':'v',f=faixa(pref);if(f&&f.tipo===tipo&&!f.trava&&livre(pref,c.start,fim(c),[c.id]))return pref;
  const o=P.faixas.filter(f=>f.tipo===tipo&&!f.prin&&!f.trava&&(c.kind==='caption')===(f.id==='leg'));for(const f of tipo==='v'?o.reverse():o)if(livre(f.id,c.start,fim(c),[c.id]))return f.id;
  const n={id:uid(),tipo,nome:tipo==='a'?'Som extra':'Camada extra'};if(tipo==='a')P.faixas.push(n);else P.faixas.splice(1,0,n);return n.id;
}
function junta(){if(!S.ima)return;let t=0;for(const c of daFaixa(prin().id)){c.start=t;t+=c.dur}}
function poe(c,rot,quem){c.track=achaFaixa(c,c.track);P.clips.push(c);S.sel=[c.id];grava(rot,quem);if(estreito())mostraInsp(true);return c}
async function poeMidia(src,t,tr,quem){
  const m=await midia(src).p;if(m.erro){aviso('Este arquivo não abre no Estúdio. Converta para MP4 (H.264).');return}
  const k=m.tipo,vazio=!P.clips.some(c=>c.track===prin().id),c=mk(k,{src,dur:k==='image'?4:m.dur});
  if(k==='video'&&vazio&&!P.clips.length&&m.h){const r=m.w/m.h;[P.w,P.h]=r>1.2?[1920,1080]:r<.7?[1080,1920]:[1080,1080];mede()}
  if(k==='audio'){c.track=tr||'a2';c.start=t??S.t}
  else if(k==='video'&&(!tr||faixa(tr)?.prin)){c.track=prin().id;const L=daFaixa(prin().id);
    if(S.ima){const i=t==null?L.length:L.filter(o=>o.start+o.dur/2<t).length;c.start=i?fim(L[i-1])-.0005:-.001;const n=poe2(c);junta();grava('Vídeo adicionado: '+nomeSrc(src),quem);return n}c.start=t??(L.length?fim(L[L.length-1]):0)}
  else{c.track=tr||'v2';c.start=t??S.t;if(k==='image'&&!P.clips.length)c.track=tr||prin().id}
  return poe(c,'Adicionado: '+nomeSrc(src),quem);
}
const poe2=c=>{P.clips.push(c);S.sel=[c.id];return c},nomeSrc=s=>decodeURIComponent(s.split('/').pop()).replace(/\.\w+$/,'');
function divide(t=S.t,ids=S.sel,quem){
  let alvo=P.clips.filter(c=>ids.includes(c.id)&&t>c.start+.04&&t<fim(c)-.04);if(!alvo.length)alvo=P.clips.filter(c=>c.track===prin().id&&t>c.start+.04&&t<fim(c)-.04);
  alvo=alvo.filter(c=>!faixa(c.track).trava);if(!alvo.length)return aviso('Posicione a agulha sobre um clipe para dividir.');
  const novos=alvo.map(c=>{const l=t-c.start,n=JSON.parse(JSON.stringify(c));n.id=uid();n.start=t;n.dur=c.dur-l;n.in=c.in+l*c.speed;n.tr=null;n.ain=null;n.fi=0;n.kf=c.kf.filter(k=>k.t>=l).map(k=>({...k,t:k.t-l}));if(c.kf.length&&!n.kf.length)Object.assign(n,pose(c,t),{kf:[]});c.kf=c.kf.filter(k=>k.t<l);c.dur=l;c.aout=null;c.fo=0;P.clips.push(n);return n.id});
  S.sel=novos;grava('Clipe dividido',quem);
}
function tira(ids=S.sel,quem){
  const cs=P.clips.filter(c=>ids.includes(c.id)&&!faixa(c.track).trava);if(!cs.length)return;
  P.clips=P.clips.filter(c=>!cs.includes(c));
  if(S.ima)for(const c of cs.filter(c=>c.track===prin().id).sort((a,b)=>b.start-a.start))for(const o of P.clips)if(faixa(o.track).tipo==='v'&&!faixa(o.track).prin&&o.start>=fim(c)-.01)o.start-=c.dur;
  junta();S.sel=[];grava(cs.length>1?cs.length+' clipes excluídos':'Clipe excluído',quem);vai(S.t);
}
function duplica(){const c=sel1();if(!c)return;const n=JSON.parse(JSON.stringify(c));n.id=uid();n.start=fim(c)+(faixa(c.track).prin&&S.ima?-.0005:0);if(faixa(c.track).prin&&S.ima){poe2(n);junta();grava('Clipe duplicado')}else poe(n,'Clipe duplicado')}
function apara(lado){const c=sel1()||selVis();if(!c||S.t<=c.start+.03||S.t>=fim(c)-.03)return aviso('Selecione um clipe e posicione a agulha dentro dele.');const l=S.t-c.start;if(lado==='ini'){c.in+=l*c.speed;c.start+=l;c.dur-=l;c.kf=c.kf.map(k=>({...k,t:k.t-l})).filter(k=>k.t>=0);if(faixa(c.track).prin&&S.ima){junta();S.t=c.start}}else{c.dur=l;junta()}grava(lado==='ini'?'Início aparado':'Final aparado');vai(S.t)}
/* tira trechos [a,b] do tempo do projeto e puxa tudo junto */
function tiraTrechos(c,trechos,rot,quem){
  let base=c,fora=0;const v=trechos.sort((a,b)=>a[0]-b[0]);
  const novos=[];let ini=c.start;for(const[a,b]of v){if(a>ini+.05)novos.push([ini,a]);ini=b}if(fim(c)>ini+.05)novos.push([ini,fim(c)]);
  const map=t=>{let r=t;for(const[a,b]of v)if(t>a)r-=Math.min(t,b)-a;return r};
  P.clips=P.clips.filter(o=>o!==c);
  const pedacos=novos.map(([a,b],i)=>{const n=JSON.parse(JSON.stringify(base));n.id=i?uid():c.id;n.in=c.in+(a-c.start)*c.speed;n.start=map(a);n.dur=b-a;n.kf=[];if(i){n.tr=null;n.ain=null;n.fi=0}if(i<novos.length-1){n.aout=null;n.fo=0}return n});
  for(const o of P.clips)if(o.track!==c.track||o.start>=fim(c)-.01){const s=map(o.start),e=map(fim(o));if(faixa(o.track).tipo==='v'||o.track===c.track){o.start=s;if(!temMidia(o))o.dur=Math.max(.2,e-s)}}
  P.clips.push(...pedacos);junta();S.sel=[];grava(rot,quem);vai(Math.min(S.t,total()));return pedacos.length;
}
async function pausas(c,{sens=50,min=.6,folga=.12}={}){
  const o=await ondas(midia(c.src)),a=Math.floor(c.in*100),b=Math.min(o.length,Math.floor((c.in+c.dur*c.speed)*100)),v=o.slice(a,b).sort(),chao=v[Math.floor(v.length*.05)]||0,alto=v[Math.floor(v.length*.92)]||0;
  if(alto<.002)return[];const lim_=chao+(alto-chao)*(.03+sens/100*.22),r=[];let i0=-1;
  const quieto=i=>{let s=0,n=0;for(let j=Math.max(a,i-4);j<Math.min(b,i+5);j++){s+=o[j];n++}return s/n<lim_};
  for(let i=a;i<=b;i++){const q=i<b&&quieto(i);if(q&&i0<0)i0=i;if(!q&&i0>=0){const x=(i0/100-c.in)/c.speed+c.start,y=(i/100-c.in)/c.speed+c.start;if(y-x>=min){const A=i0===a?x:x+folga,B=i===b?y:y-folga;if(B-A>.08)r.push([A,B])}i0=-1}}return r;
}
function lerSRT(t){const s=x=>{const p=x.trim().replace(',','.').split(':').map(Number);return p.reduce((a,b)=>a*60+b,0)};return[...t.replace(/\r/g,'').matchAll(/([\d:.,]+)\s*-->\s*([\d:.,]+)[^\n]*\n([\s\S]*?)(?=\n\s*\n|$)/g)].map(m=>({a:s(m[1]),b:s(m[2]),x:m[3].replace(/<[^>]+>/g,'').trim()})).filter(l=>l.x&&l.b>l.a)}
const ESTLEG={limpa:{nome:'Limpa',cor:'#FFFFFF',bg:'none',traco:5,tracoc:'#333333',hi:'',weight:700,size:54},marca:{nome:'Faixa vermelha',cor:'#FFFFFF',bg:'line',bgc:'#F51627',traco:0,hi:'',weight:750,size:52},destaque:{nome:'Palavra em destaque',cor:'#FFFFFF',bg:'none',traco:7,tracoc:'#333333',hi:'#F5EE16',weight:850,size:62},caixa:{nome:'Caixa escura',cor:'#FFFFFF',bg:'box',bgc:'#333333',traco:0,hi:'',weight:650,size:50}};
const estLeg=k=>{const{nome,...e}=ESTLEG[k];return{bgc:'#333333',tracoc:'#333333',...e}};
function novaLeg(a,b,x){const m=P.clips.find(c=>c.kind==='caption');const e=m?Object.fromEntries(['cor','bg','bgc','traco','tracoc','hi','weight','size','y','box'].map(k=>[k,m[k]])):{...estLeg('destaque'),y:P.h>P.w?.27:.38};return mk('caption',{track:'leg',start:a,dur:b-a,text:x,...e})}
function srt(){const f=t=>{const m=Math.round(t*1000);return`${String(Math.floor(m/36e5)).padStart(2,'0')}:${String(Math.floor(m/6e4)%60).padStart(2,'0')}:${String(Math.floor(m/1e3)%60).padStart(2,'0')},${String(m%1000).padStart(3,'0')}`};return P.clips.filter(c=>c.kind==='caption').sort((a,b)=>a.start-b.start).map((c,i)=>`${i+1}\n${f(c.start)} --> ${f(fim(c))}\n${c.text}\n`).join('\n')}
const baixa=(b,n)=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3)};

/* ---------- catálogos ---------- */
const TXT=[['Título',{text:'Título do vídeo',size:120,weight:850}],['Subtítulo',{text:'Uma frase de apoio',size:62,weight:500}],['Nome e cargo',{text:'Nome Sobrenome\nMédica emergencista',size:50,weight:700,bg:'box',align:'left',y:.3,ain:{t:'left',d:.5}}],['Chamada',{text:'Inscreva-se agora',size:72,weight:800,bg:'box',y:.32,ain:{t:'pop',d:.5}}],['Marca-texto',{text:'O ponto que mais cai na prova',size:80,weight:850,bg:'line',bgc:'#F5EE16',cor:'#333333'}],['Digitando',{text:'Texto que vai se escrevendo',size:70,weight:650,ain:{t:'type',d:1.6}}]];
const FORMAS=[['Retângulo',{forma:'rect'}],['Pílula',{forma:'rect',raio:1,w:.4,h:.06}],['Círculo',{forma:'circle',w:.3}],['Moldura',{forma:'moldura',w:.7,h:.4,raio:.1}],['Seta',{forma:'seta',w:.3,h:.06}],['Barra de progresso',{forma:'progresso',w:1,h:.012,y:.494}]];
const FILTROS=[['Original',{}],['Vívido',{con:14,sat:128,som:8}],['Quente',{tem:32,exp:4,sat:106}],['Frio',{tem:-30,con:8}],['Estúdio',{exp:7,som:22,rea:-14,con:6,sat:106}],['Cinema',{con:22,sat:84,tem:12,mat:-8,som:-10,vin:36}],['Suave',{con:-16,som:18,sat:92}],['Preto e branco',{sat:0,con:20}],['Contraste forte',{con:42,pre:-20,bra:12}]];
const EFX=[['','Nenhum'],['aprox','Aproximar devagar'],['afasta','Afastar devagar'],['tremor','Câmera na mão'],['pulso','Pulsar'],['granulado','Granulado'],['falha','Falha digital'],['cinema','Faixas de cinema'],['clarao','Clarão']];
const TRS=[['','Corte seco'],['dissolver','Dissolver'],['preto','Passar pelo preto'],['branco','Passar pelo branco'],['deslizar','Deslizar'],['subir','Subir'],['cortina','Cortina'],['zoom','Zoom']];
const ANI=[['','Nenhuma'],['fade','Surgir'],['up','Subir'],['down','Descer'],['left','Da esquerda'],['right','Da direita'],['zoom','Zoom'],['pop','Saltar'],['type','Digitar']];
const LOGOS=[['Emergency Talks','emergency-escuro.svg','esc'],['Emergency branca','emergency-branca.svg','vrm'],['Emergency colorida','emergency-cor.svg','clr'],['Grupo Talks','grupo-branca.svg','esc'],['Grupo colorida','grupo-cor.svg','clr']];
const FORMATOS=[['Vertical',1080,1920],['Quadrado',1080,1080],['Feed',1080,1350],['Horizontal',1920,1080]];
const MODELOS={
 depoimento:['Depoimento vertical','Fundo desfocado, nome do aluno e logo no topo',()=>{fmt(1080,1920);const T=Math.max(total(),6);daFaixa(prin().id).forEach(c=>c.fundoDes=true);return[mk('image',{src:'/app/marca/emergency-escuro.svg',track:'v2',start:0,dur:T,s:.36,y:-.4}),mk('text',{track:'v3',start:.6,dur:4.5,text:'Nome do aluno\nAprovado no TEME',size:54,weight:750,bg:'box',align:'left',y:.24,ain:{t:'left',d:.5},aout:{t:'fade',d:.3}})]}],
 aula:['Corte de aula','Gancho em destaque nos primeiros segundos e barra de progresso',()=>{fmt(1080,1920);const T=Math.max(total(),8);daFaixa(prin().id).forEach(c=>c.fundoDes=true);return[mk('text',{track:'v3',start:0,dur:3.2,text:'Escreva aqui o gancho do vídeo',size:92,weight:850,bg:'line',bgc:'#F51627',y:-.3,ain:{t:'pop',d:.45},aout:{t:'fade',d:.25}}),mk('shape',{track:'v2',start:0,dur:T,forma:'progresso',w:1,h:.01,y:.495})]}],
 professor:['Aula na horizontal','Nome do professor e logo no canto',()=>{fmt(1920,1080);const T=Math.max(total(),8);return[mk('image',{src:'/app/marca/emergency-escuro.svg',track:'v2',start:0,dur:T,s:.13,x:.4,y:-.41}),mk('text',{track:'v3',start:1,dur:5,text:'Nome do professor\nEspecialidade',size:46,weight:700,bg:'box',align:'left',x:0,y:.34,box:.9,ain:{t:'left',d:.5},aout:{t:'fade',d:.3}})]}],
 abertura:['Vinheta de abertura','Quatro segundos com logo e título, no fim do vídeo atual',()=>{const s=total();return[mk('shape',{track:'v1',start:s,dur:4,cor:'#F51627',w:1,h:1}),mk('image',{src:'/app/marca/emergency-branca.svg',track:'v2',start:s,dur:4,s:.62,y:-.05,ain:{t:'zoom',d:.6}}),mk('text',{track:'v3',start:s+.7,dur:3.3,text:'Título da aula',size:64,weight:700,y:.12,ain:{t:'up',d:.5}})]}]};
function fmt(w,h){P.w=w;P.h=h;mede()}

/* ---------- biblioteca ---------- */
const ABAS=[['midia','Mídia'],['modelos','Modelos'],['elementos','Elementos'],['audio','Áudio'],['texto','Texto'],['legendas','Legendas'],['efeitos','Efeitos'],['transicoes','Transições'],['filtros','Filtros'],['marca','Marca'],['auto','Automático'],['pedidos','Pedidos'],['edicoes','Edições']];
function trilho(){const n=P.pedidos.filter(p=>!p.ok).length;$('#trilho').innerHTML=ABAS.map(([k,n2])=>`<button data-aba="${k}" class="${aba===k?'on':''}" ${aba===k?'aria-current="true"':''}>${ic(k)}${n2}${k==='pedidos'&&n?`<em>${n}</em>`:''}</button>`).join('')}
const cartao=m=>{const d=midia(m.src);return`<div class="mid" data-src="${esc(m.src)}" title="${esc(m.nome)}"><div class="cx" ${d.tipo==='image'?`style="background-image:url('${encodeURI(m.src)}')"`:d.thumbs[0]?`style="background-image:url(${d.thumbs[0].u})"`:''}>${d.tipo==='audio'?ic('audio'):''}${d.erro?'<small>Não abre</small>':d.tipo!=='image'&&d.dur?`<small>${mmss(d.dur)}</small>`:''}<button class="mais" data-a="poe" title="Pôr na linha do tempo">${ic('mais')}</button></div><span>${esc(m.nome)}</span></div>`};
const ops=(l,at,a)=>`<div class="grade">${l.map(([k,n])=>`<button class="op ${at===k?'on':''}" data-a="${a}" data-v="${k}">${n}</button>`).join('')}</div>`;
const alvoTxt=c=>c?`<p>Vale para <b>${esc(rotulo(c))}</b>.</p>`:'<p>Selecione um clipe na linha do tempo.</p>';
const rotulo=c=>c.kind==='text'||c.kind==='caption'?c.text.replace(/\n/g,' ')||'Texto':c.kind==='shape'?(FORMAS.find(f=>f[1].forma===c.forma)||['Forma'])[0]:c.kind==='adjust'?'Camada de ajuste':nomeSrc(c.src||'');
const V={
 midia(){const l=estado.midias.filter(m=>midia(m.src).tipo!=='audio');return`<h2>Mídia</h2><button class="pri larg" data-a="importar" style="margin-bottom:12px">Importar do Mac</button>${l.length?`<div class="grade">${l.map(cartao).join('')}</div>`:'<p>Os vídeos ficam só neste Mac, na pasta estudio-video/midias. Você também pode arrastar arquivos para a tela.</p>'}`},
 modelos(){return`<h2>Modelos</h2><p>Aplicam formato, textos e logo sobre o que já está no projeto.</p>${Object.entries(MODELOS).map(([k,m])=>`<button class="modT" data-a="modelo" data-v="${k}"><b>${m[0]}</b><small>${m[1]}</small></button>`).join('')}`},
 elementos(){return`<h2>Elementos</h2><div class="grade">${FORMAS.map((f,i)=>`<button class="op" data-a="forma" data-v="${i}">${f[0]}</button>`).join('')}</div><h3>Camada de ajuste</h3><p>Muda a cor de tudo o que está abaixo dela, sem mexer nos clipes.</p><button class="sec larg" data-a="ajuste">Adicionar camada de ajuste</button>`},
 audio(){const l=estado.midias.filter(m=>midia(m.src).tipo==='audio');return`<h2>Áudio</h2><button class="pri larg" data-a="importar" style="margin-bottom:12px">Importar música ou som</button>${l.length?`<div class="grade">${l.map(cartao).join('')}</div>`:'<p>Nenhum áudio ainda. Use músicas que a empresa tem direito de publicar.</p>'}<h3>Som do vídeo</h3><button class="sec larg" data-a="separa">Separar o áudio do clipe</button>`},
 texto(){return`<h2>Texto</h2>${TXT.map((t,i)=>`<button class="modT" data-a="texto" data-v="${i}"><b style="font-size:${Math.max(13,Math.min(21,t[1].size/5.5))}px;font-weight:${t[1].weight}">${t[0]}</b></button>`).join('')}`},
 legendas(){const l=P.clips.filter(c=>c.kind==='caption').sort((a,b)=>a.start-b.start);return`<h2>Legendas</h2><div class="linhaB"><button class="sec" data-a="leg+">Nova</button><button class="sec" data-a="legImp">Importar SRT</button></div>${l.length?`<h3 style="margin-top:4px">Estilo de todas</h3><div class="grade">${Object.entries(ESTLEG).map(([k,e])=>`<button class="op" data-a="legEst" data-v="${k}">${e.nome}</button>`).join('')}</div><h3>${l.length} ${l.length>1?'legendas':'legenda'}</h3>${l.map(c=>`<div class="leg ${S.t>=c.start&&S.t<fim(c)?'on':''}" data-leg="${c.id}"><button data-a="ir" data-v="${c.start}">${mmss(c.start)}</button><textarea rows="1" data-legt="${c.id}">${esc(c.text)}</textarea><button data-a="legX" data-v="${c.id}" title="Excluir legenda">${ic('lixo')}</button></div>`).join('')}<button class="sec larg" data-a="legExp" style="margin-top:12px">Baixar SRT</button>`:''}<h3>A partir de um texto</h3><p>Cole a fala. Eu divido em frases curtas ao longo do clipe principal; depois ajuste o tempo na linha.</p><textarea id="legTxt" placeholder="Cole aqui a transcrição"></textarea><button class="sec larg" data-a="legTexto" style="margin-top:8px">Distribuir no vídeo</button>`},
 efeitos(){const c=selVis();return`<h2>Efeitos</h2>${alvoTxt(c)}${c?ops(EFX,c.fx,'fx'):''}`},
 transicoes(){const c=sel1(),k=c&&c.kind!=='audio'&&anterior(c);return`<h2>Transições</h2>${k?`<p>Na entrada de <b>${esc(rotulo(c))}</b>.</p>${ops(TRS,c.tr?.t||'','tr')}`:'<p>Selecione um clipe que venha logo depois de outro na mesma faixa.</p>'}<button class="sec larg" data-a="trTodas" style="margin-top:12px">Dissolver em todos os cortes</button>`},
 filtros(){const c=selVis();return`<h2>Filtros</h2>${alvoTxt(c)}${c?`<div class="grade">${FILTROS.map((f,i)=>`<button class="op fil ${(c.filtro||'Original')===f[0]?'on':''}" data-a="filtro" data-v="${i}"><canvas data-f="${i}" width="110" height="74"></canvas>${f[0]}</button>`).join('')}</div>`:''}`},
 marca(){return`<h2>Marca</h2><h3 style="margin-top:0">Logos</h3><div class="grade">${LOGOS.map((l,i)=>`<button class="op ${l[2]}" data-a="logo" data-v="${i}" title="${l[0]}" ${l[2]==='clr'?'style="background:#fff"':''}><img src="/app/marca/${l[1]}" alt="${l[0]}"></button>`).join('')}</div><h3>Cores do brandbook</h3><p>Aplicam no texto ou na forma selecionada.</p><div class="cores">${PALETA.map(c=>`<button class="cor" style="background:${c}" data-a="corM" data-v="${c}" title="${c}"></button>`).join('')}</div><h3>Cor de fundo do vídeo</h3><div class="cores">${['#000000',...PALETA.slice(0,5)].map(c=>`<button class="cor ${P.fundo===c?'on':''}" style="background:${c}" data-a="fundo" data-v="${c}" title="${c}"></button>`).join('')}</div>`},
 auto(){return`<h2>Automático</h2><h3 style="margin-top:0">Cortar pausas</h3><p>Acha os silêncios do clipe e fecha os espaços, levando textos e legendas junto.</p><div class="cp"><label for="aS">Sensibilidade</label><input type="range" id="aS" min="5" max="100" value="45"><output>45</output></div><div class="cp"><label for="aM">Pausa mínima</label><input type="range" id="aM" min=".3" max="2" step=".1" value=".6"><output>0,6 s</output></div><div class="cp"><label for="aF">Respiro</label><input type="range" id="aF" min="0" max=".4" step=".02" value=".12"><output>0,12 s</output></div><button class="sec larg" data-a="achaP">Procurar pausas</button><div id="achou"></div><h3>Fundo verde</h3><p>Tira o verde do clipe selecionado e revela o que está abaixo.</p><button class="sec larg" data-a="verde">Remover fundo verde</button><h3>Igualar o volume</h3><p>Deixa a fala de todos os clipes no mesmo nível.</p><button class="sec larg" data-a="iguala">Igualar volume dos clipes</button>`},
 pedidos(){return`<h2>Pedidos ao Claude</h2><p>Pare no ponto do vídeo e escreva o que quer. Depois diga no chat: “veja os pedidos do Estúdio”.</p><textarea id="pedT" placeholder="Ex.: cortar esta parte e aproximar o rosto"></textarea><button class="pri larg" data-a="ped+" style="margin:8px 0 10px">Marcar em ${tc(S.t).slice(3)}</button>${P.pedidos.slice().sort((a,b)=>a.t-b.t).map(p=>`<div class="ped ${p.ok?'ok':''}"><p>${esc(p.x)}</p><button data-a="ir" data-v="${p.t}">${mmss(p.t)}</button>${p.resp?`<p style="color:var(--ink2);text-decoration:none">${esc(p.resp)}</p>`:'<span></span>'}<button data-a="pedOk" data-v="${p.id}">${p.ok?'Reabrir':'Feito'}</button></div>`).join('')}`},
 edicoes(){return`<h2>Edições</h2><p>Clique para voltar a qualquer ponto. Vermelho é o que o Claude fez.</p>${H.map((h,i)=>`<button class="hist ${h.quem==='Claude'?'claude':''} ${i>hi?'fut':''} ${i===hi?'on':''}" data-a="hist" data-v="${i}"><b>${esc(h.rot)}</b><small>${h.quem}, ${new Date(h.em).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}</small></button>`).reverse().join('')}`}};
function bib(){const b=$('#bib'),y=b.scrollTop,f=document.activeElement;if(f&&b.contains(f)&&(f.tagName==='TEXTAREA')&&b.dataset.aba===aba)return;b.innerHTML=V[aba]();if(b.dataset.aba===aba)b.scrollTop=y;else b.scrollTop=0;b.dataset.aba=aba;faixaCor(b);if(aba==='filtros')miniFiltros()}
function miniFiltros(){const c=selVis();if(!c)return;const f=c.kind==='video'?pool.get(c.id)?.el:midia(c.src).img,w=f?.videoWidth||f?.naturalWidth;if(!w||(f.readyState!==undefined&&f.readyState<2)){if(!miniFiltros.k)miniFiltros.k=setTimeout(()=>{miniFiltros.k=0;if(aba==='filtros')miniFiltros()},500);return}const h=f.videoHeight||f.naturalHeight;$$('[data-f]').forEach(cv=>{const z=Math.max(110/w,74/h),x=cv.getContext('2d'),g=colore(f,w*z,h*z,{...AJ0,...FILTROS[cv.dataset.f][1]});x.drawImage(g,(110-w*z)/2,(74-h*z)/3)})}
function faixaCor(r){$$('input[type=range]',r).forEach(i=>i.style.setProperty('--p',(i.value-i.min)/(i.max-i.min)*100+'%'))}

/* ---------- propriedades ---------- */
let campos={};
function cp(id,rot,get,set,min,max,st=1,o={}){campos[id]={rot,get,set,min,max,st};const v=get();return`<div class="cp"><label for="r_${id}" title="Clique duas vezes para voltar ao padrão">${rot}</label><input type="range" class="${o.cl||''}" id="r_${id}" data-c="${id}" min="${min}" max="${max}" step="${st}" value="${v}" data-pad="${o.pad??''}"><input class="n" data-n="${id}" aria-label="${rot}" value="${num(v)}"></div>`}
const num=v=>String(+(+v).toFixed(2)).replace('.',',');
const sg=(rot,l,at,a)=>`<div class="cp"><label>${rot}</label><div class="seg w">${l.map(([k,n])=>`<button data-a="${a}" data-v="${k}" class="${String(at)===String(k)?'on':''}">${n}</button>`).join('')}</div></div>`;
const cbx=(rot,at,a)=>sg(rot,[['1','Sim'],['','Não']],at?'1':'',a);
const sl=(rot,l,at,a)=>`<div class="cp"><label>${rot}</label><select class="w" data-s="${a}" aria-label="${rot}">${l.map(([k,n])=>`<option value="${k}" ${at===k?'selected':''}>${n}</option>`).join('')}</select></div>`;
const co=(rot,at,a)=>`<div class="cp" style="align-items:start"><label>${rot}</label><div class="cores w">${PALETA.map(c=>`<button class="cor ${at===c?'on':''}" style="background:${c}" data-a="${a}" data-v="${c}" title="${c}"></button>`).join('')}</div></div>`;
const gr=(k,t,h,aberto=1)=>`<details class="gr" data-g="${k}" ${(fechados[k]??aberto)?'open':''}><summary>${t}</summary>${h}</details>`;let fechados={};
function insp(){
  const c=sel1(),I=$('#insp'),y=I.scrollTop,f=document.activeElement;if(f&&I.contains(f)&&['TEXTAREA','INPUT'].includes(f.tagName)&&f.type!=='range'&&I.dataset.id===c?.id)return;campos={};
  if(!c){I.dataset.id='';I.innerHTML=`<button class="volta" data-a="fechaI">Voltar às ferramentas</button><h2>Projeto</h2><div class="cp"><label>Formato</label><span class="w">${P.w} × ${P.h}</span></div><div class="cp"><label>Duração</label><span class="w">${tc(total())}</span></div><div class="cp"><label>Clipes</label><span class="w">${P.clips.length}</span></div><h3>Atalhos</h3>${[['Espaço','tocar ou parar'],['S','dividir'],['Q e W','aparar início e final'],['M','pedido ao Claude'],['← →','um quadro'],['⌘D','duplicar'],['Delete','excluir']].map(a=>`<div class="cp"><b>${a[0]}</b><span class="w">${a[1]}</span></div>`).join('')}`;return}
  const vis=c.kind==='video'||c.kind==='image',tx=c.kind==='text'||c.kind==='caption',som=temMidia(c),L=[];
  if(tx)L.push(['texto','Texto']);if(vis)L.push(['video','Vídeo']);if(c.kind==='shape')L.push(['forma','Forma']);if(vis||c.kind==='adjust')L.push(['cor','Cor']);if(tx||c.kind==='shape')L.push(['pos','Posição']);if(som)L.push(['som','Som']);if(c.kind==='video'||c.kind==='audio')L.push(['vel','Velocidade']);if(c.kind!=='audio'&&c.kind!=='adjust')L.push(['ani','Animação']);
  if(!L.some(a=>a[0]===abaI))abaI=L[0][0];const g=k=>()=>c[k],s=k=>v=>c[k]=v;
  const pk=(k,m=1)=>[()=>pose(c,S.t)[k]*m,v=>{v/=m;if(c.kf.length){marcaKf(c)[k]=v}else c[k]=v}];
  const posi=()=>gr('mov','Movimento',cp('x','Horizontal',...pk('x',100),-100,100,.5,{pad:0})+cp('y','Vertical',...pk('y',100),-100,100,.5,{pad:0})+cp('s','Tamanho',...pk('s',100),5,400,1,{pad:100})+cp('r','Rotação',...pk('r'),-180,180,1,{pad:0})+cp('o','Opacidade',...pk('o',100),0,100,1,{pad:100})+`<div class="linhaB" style="margin:8px 0 0"><button class="sec" data-a="kf+">Marcar quadro-chave</button>${c.kf.length?'<button class="sec" data-a="kfx">Limpar</button>':''}</div>${c.kf.length?`<p style="margin:8px 0 0">${c.kf.length} quadros-chave. Mova a agulha e mude os valores para criar outro.</p>`:''}`);
  const A={
   texto:()=>`<textarea data-tx rows="3">${esc(c.text)}</textarea>`+gr('fonte','Letra',cp('size','Tamanho',g('size'),s('size'),16,320,1)+cp('w','Peso',g('weight'),s('weight'),300,900,50)+cp('box','Largura',()=>c.box*100,v=>c.box=v/100,20,100)+sg('Alinhar',[['left','Esq.'],['center','Centro'],['right','Dir.']],c.align,'align')+co('Cor',c.cor,'cor'))+gr('fdo','Fundo e contorno',sg('Fundo',[['none','Sem'],['box','Caixa'],['line','Linha']],c.bg,'bg')+(c.bg!=='none'?co('Cor do fundo',c.bgc,'bgc'):'')+cp('traco','Contorno',g('traco'),s('traco'),0,24)+(c.traco?co('Cor contorno',c.tracoc,'tracoc'):''))+(c.kind==='caption'?gr('hi','Palavra em destaque',cbx('Destacar',c.hi,'hiOn')+(c.hi?co('Cor',c.hi,'hi'):'')):''),
   video:()=>posi()+gr('enq','Enquadramento',sg('Preencher',[['contain','Inteiro'],['cover','Cobrir']],c.fit,'fit')+cbx('Fundo desfocado',c.fundoDes,'fundoDes')+cbx('Espelhar',c.flip,'flip')+sg('Recorte',[['none','Livre'],['round','Cantos'],['circle','Círculo']],c.mask,'mask')+cp('ct','Cortar topo',()=>c.crop.t*100,v=>c.crop.t=v/100,0,45)+cp('cb','Cortar base',()=>c.crop.b*100,v=>c.crop.b=v/100,0,45)+cp('cl','Cortar esq.',()=>c.crop.l*100,v=>c.crop.l=v/100,0,45)+cp('cr','Cortar dir.',()=>c.crop.r*100,v=>c.crop.r=v/100,0,45))+gr('chr','Fundo verde',cbx('Remover cor',c.key,'key')+(c.key?`<div class="cp"><label>Cor</label><input type="color" class="w" data-key value="${c.key.cor}" style="height:30px;width:100%"></div><button class="sec larg" data-a="pega">Pegar a cor no vídeo</button>`+cp('ks','Alcance',()=>c.key.sim*100,v=>c.key.sim=v/100,1,100)+cp('kv','Suavidade',()=>c.key.suave*100,v=>c.key.suave=v/100,0,100):''),!!c.key)+gr('mis','Mistura',sl('Modo',[['source-over','Normal'],['multiply','Multiplicar'],['screen','Tela'],['overlay','Sobrepor'],['soft-light','Luz suave'],['lighten','Clarear'],['darken','Escurecer']],c.blend,'blend'),0),
   forma:()=>co('Cor',c.cor,'cor')+cp('fw','Largura',()=>c.w*100,v=>c.w=v/100,1,100)+(c.forma!=='circle'?cp('fh','Altura',()=>c.h*100,v=>c.h=v/100,.5,100,.5):'')+(['rect','moldura'].includes(c.forma)?cp('fr','Cantos',()=>c.raio*100,v=>c.raio=v/100,0,100):''),
   pos:posi,
   cor:()=>{const a=(k,r,cl,mi=-100)=>cp('a_'+k,r,()=>c.adj[k],v=>c.adj[k]=v,mi,100,1,{cl,pad:AJ0[k]});return gr('bal','Balanço de branco',a('tem','Temperatura','r-tem')+a('mat','Matiz','r-mat'))+gr('tom','Tom',a('exp','Exposição')+a('con','Contraste')+a('rea','Realces')+a('som','Sombras')+a('bra','Brancos')+a('pre','Pretos'))+gr('cri','Criativo',cp('a_sat','Saturação',()=>c.adj.sat,v=>c.adj.sat=v,0,200,1,{pad:100})+a('vin','Vinheta','',0)+a('des','Desfoque','',0))+`<div class="linhaB" style="margin-top:10px"><button class="sec" data-a="corAuto">Automático</button><button class="sec" data-a="corZ">Zerar</button></div>${vis?'<button class="sec larg" data-a="corT">Aplicar em todos os clipes</button>':''}`},
   som:()=>cp('vol','Volume',()=>c.vol*100,v=>c.vol=v/100,0,300,1,{pad:100})+cbx('Mudo',c.mudo,'mudo')+cp('fi','Entrada suave',g('fi'),s('fi'),0,5,.1,{pad:0})+cp('fo','Saída suave',g('fo'),s('fo'),0,5,.1,{pad:0}),
   vel:()=>cp('sp','Velocidade',g('speed'),v=>{const tot=c.dur*c.speed;c.speed=v;c.dur=tot/v;if(faixa(c.track).prin)junta()},.25,4,.05,{pad:1})+`<div class="grade3">${[.5,.75,1,1.25,1.5,2].map(v=>`<button class="op" style="min-height:34px" data-a="sp" data-v="${v}">${num(v)}×</button>`).join('')}</div><p style="margin-top:10px">O tom da voz é mantido.</p>`,
   ani:()=>`<h3 style="margin-top:0">Entrada</h3>`+sl('Tipo',ANI.filter(a=>a[0]!=='type'||tx),c.ain?.t||'','ain')+(c.ain?cp('aid','Duração',()=>c.ain.d,v=>c.ain.d=v,.1,4,.1):'')+`<h3>Saída</h3>`+sl('Tipo',ANI.filter(a=>a[0]!=='type'),c.aout?.t||'','aout')+(c.aout?cp('aod','Duração',()=>c.aout.d,v=>c.aout.d=v,.1,4,.1):'')+(vis||c.kind==='adjust'?`<h3>Efeito</h3>`+sl('Tipo',EFX,c.fx,'fx')+(c.fx?cp('fxk','Força',()=>c.fxk*100,v=>c.fxk=v/100,5,100):''):'')+(anterior(c)?`<h3>Transição</h3>`+sl('Tipo',TRS,c.tr?.t||'','tr')+(c.tr?cp('trd','Duração',()=>c.tr.d,v=>c.tr.d=v,.1,2,.1):''):'')};
  I.innerHTML=`<button class="volta" data-a="fechaI">Voltar às ferramentas</button><h2 style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(rotulo(c))}</h2><div class="abas">${L.map(a=>`<button data-a="abaI" data-v="${a[0]}" class="${abaI===a[0]?'on':''}">${a[1]}</button>`).join('')}</div>${A[abaI]()}`;
  I.scrollTop=I.dataset.id===c.id?y:0;I.dataset.id=c.id;faixaCor(I);
}
function marcaKf(c){const l=lim(S.t-c.start,0,c.dur);let k=c.kf.find(k=>Math.abs(k.t-l)<.05);if(!k){k={t:l,...pose(c,S.t)};c.kf.push(k);c.kf.sort((a,b)=>a.t-b.t)}return k}
const mostraInsp=v=>document.body.classList.toggle('ins',v);

/* ---------- linha do tempo ---------- */
const cab=()=>parseInt(getComputedStyle($('#rol')).getPropertyValue('--cab'));
function linha(){
  const T=Math.max(total()+12,20),Z=S.zoom,cb=cab();let vi=P.faixas.filter(f=>f.tipo==='v').length,ai=0;
  $('#cont').style.width=cb+T*Z+'px';
  $('#faixas').innerHTML=P.faixas.map(f=>{const n=f.tipo==='v'?'V'+vi--:'A'+ ++ai;return`<div class="fx ${f.prin?'prin':f.id==='leg'||f.id==='v3'?'fina':''} ${f.oculta?'oc':''}" data-f="${f.id}"><div class="cab"><b>${n}</b><span title="${esc(f.nome)}">${esc(f.nome)}</span>${f.tipo==='v'?`<button class="olho ${f.oculta?'on':''}" data-a="fxO" title="Mostrar ou ocultar">${ic(f.oculta?'nolho':'olho')}</button>`:''}${f.tipo==='a'||f.prin?`<button class="${f.muda?'on':''}" data-a="fxM" title="Som da faixa">${ic(f.muda?'mudo':'som')}</button>`:''}<button class="${f.trava?'on':''} olho" data-a="fxT" title="Travar faixa">${ic(f.trava?'trava':'ntrava')}</button></div>${daFaixa(f.id).map(c=>desClip(c,Z,cb)).join('')}</div>`}).join('');
  $$('#faixas canvas[data-w]').forEach(desOnda);regua();agulha();
  $('#marcas').innerHTML=P.pedidos.map(p=>`<i class="${p.ok?'ok':''}" style="left:${cb+p.t*Z}px" data-ped="${p.t}" title="${esc(p.x)}"></i>`).join('');
}
function desClip(c,Z,cb){
  const w=Math.max(4,c.dur*Z),m=c.src&&midia(c.src);let dentro='';
  if(m&&!m.pronta&&!m.erro)m.p.then(()=>{clearTimeout(desClip.k);desClip.k=setTimeout(linha,60)});
  if(c.kind==='video'&&m.pronta){tiras(m,()=>{linha();if(aba==='midia')bib()});if(m.thumbs.length){const tw=Math.max(20,56*(m.w/m.h)),n=Math.min(80,Math.ceil(w/tw));dentro+=`<div class="fita">${Array.from({length:n},(_,i)=>{const t=c.in+(i+.5)*(w/n)/Z*c.speed;const q=m.thumbs.reduce((a,b)=>Math.abs(b.t-t)<Math.abs(a.t-t)?b:a);return`<i style="width:${w/n}px;background-image:url(${q.u})"></i>`}).join('')}</div>`}}
  if(temMidia(c)&&w>16)dentro+=`<canvas data-w="${c.id}" ${c.kind==='video'?'style="top:auto;height:16px"':''}></canvas>`;
  if(c.tr&&anterior(c))dentro+=`<div class="tr" style="width:${Math.min(w,c.tr.d*Z)}px"></div>`;
  return`<div class="cl k-${c.kind} ${S.sel.includes(c.id)?'on':''}" data-id="${c.id}" style="left:${cb+c.start*Z}px;width:${w}px"><i class="pg e"></i><i class="pg d"></i>${dentro}<span class="nm" ${w<34?'hidden':''}>${esc(rotulo(c))}${c.speed!==1?' '+num(c.speed)+'×':''}</span>${c.kf.map(k=>`<i class="kf" style="left:${k.t*Z}px"></i>`).join('')}</div>`;
}
function desOnda(cv){
  const c=clip(cv.dataset.w),m=midia(c.src);if(!m.onda){if(!m.ondaF){m.ondaF=1;ondas(m).then(()=>linha()).catch(()=>{})}return}
  const w=cv.width=Math.min(3000,Math.max(8,cv.clientWidth)),h=cv.height=cv.clientHeight,x=cv.getContext('2d'),o=m.onda;x.fillStyle=c.kind==='audio'?'#333':'#00E9F4';if(c.kind==='video'){x.fillStyle='#262626';x.fillRect(0,0,w,h);x.fillStyle='#00E9F4'}
  const p=c.dur*c.speed*100/w;for(let i=0;i<w;i++){let mx=0;const a=Math.floor(c.in*100+i*p);for(let j=a;j<=a+p;j+=Math.max(1,p/12|0))mx=Math.max(mx,o[j]||0);const v=Math.min(1,Math.sqrt(mx*c.vol*2.2))*h*.86;x.fillRect(i,c.kind==='audio'?(h-v)/2:h-v,1,Math.max(1,v))}
}
function regua(){
  const r=$('#rol'),cv=$('#regua canvas'),w=r.clientWidth,d=devicePixelRatio;cv.width=w*d;cv.height=24*d;cv.style.width=w+'px';const x=cv.getContext('2d'),cs=getComputedStyle(document.body),cb=cab(),Z=S.zoom,o=r.scrollLeft;x.scale(d,d);
  const pas=[1/FPS,.1,.5,1,2,5,10,15,30,60,120,300,600].find(p=>p*Z>=(p<1?84:58))||600;x.font='500 10.5px "Inter Tight"';x.strokeStyle=cs.getPropertyValue('--lin');x.beginPath();
  for(let t=Math.floor(o/Z/pas)*pas;t*Z-o<w;t+=pas){const X=cb+t*Z-o;if(X<cb-1)continue;x.moveTo(X+.5,10);x.lineTo(X+.5,24);x.fillStyle=cs.getPropertyValue('--ink2');x.fillText(pas<1?tc(t).slice(3):mmss(t),X+4,14);for(let i=1;i<5;i++){const q=X+i*pas*Z/5;x.moveTo(q+.5,19);x.lineTo(q+.5,24)}}
  x.stroke();x.fillStyle=cs.getPropertyValue('--sup');x.fillRect(0,0,cb,24);
}
function agulha(){const X=cab()+S.t*S.zoom,r=$('#rol');$('#agulha').style.transform=`translateX(${X}px)`;$('#agulha').style.visibility=X<r.scrollLeft+cab()-1?'hidden':'';if(S.tocando&&(X>r.scrollLeft+r.clientWidth-60||X<r.scrollLeft+cab()-1))r.scrollLeft=X-cab()-40}
function mostraAgulha(){const X=cab()+S.t*S.zoom,r=$('#rol');if(X>r.scrollLeft+r.clientWidth-20||X<r.scrollLeft+cab())r.scrollLeft=Math.max(0,X-r.clientWidth/2)}
function cabe(){S.zoom=lim(($('#rol').clientWidth-cab()-30)/Math.max(total(),4),.4,220);linha();ferr();$('#rol').scrollLeft=0}
function zoom(f){const r=$('#rol'),X=cab()+S.t*S.zoom-r.scrollLeft;S.zoom=lim(S.zoom*f,.4,400);linha();ferr();r.scrollLeft=cab()+S.t*S.zoom-X}
const b=(a,i,t,c='')=>`<button class="ic ${c}" data-a="${a}" title="${t}" aria-label="${t}">${ic(i)}</button>`;
function ferr(){$('#ferr').innerHTML=b('divide','corta','Dividir na agulha (S)')+b('ini','esq','Aparar o início (Q)')+b('fim','dir','Aparar o final (W)')+b('dup','dup','Duplicar (⌘D)')+b('tira','lixo','Excluir (Delete)')+b('pedir','ped','Pedido ao Claude neste ponto (M)')+'<span class="esp"></span>'+b('ripple','ripple','Fechar espaços na faixa principal',S.ima?'on':'')+b('iman','ima','Encaixar nas bordas',S.iman?'on':'')+`<span class="so" style="width:8px"></span>`+b('z-','menos','Afastar')+`<input type="range" id="zm" aria-label="Zoom da linha do tempo" min="-1" max="6" step=".05" value="${Math.log(S.zoom)}">`+b('z+','mais','Aproximar')+b('cabe','cabe','Ver tudo');faixaCor($('#ferr'))}
function transp(){$('#transp').innerHTML='<span class="tempo a" id="tA"></span>'+b('t0','ini','Ir para o início')+b('q-','q0','Quadro anterior (←)')+`<button class="play ic" data-a="play" id="pl" aria-label="Tocar ou parar" title="Tocar ou parar (Espaço)"></button>`+b('q+','q1','Próximo quadro (→)')+b('tf','fimm','Ir para o final')+b('quadro','foto','Salvar este quadro como imagem')+'<span class="tempo b" id="tB"></span>'}
function barra(){$('#barraPalco').innerHTML=FORMATOS.map(([n,w,h])=>{const k=13/Math.max(w,h);return`<button data-a="fmt" data-v="${w}x${h}" title="${n}, ${w} × ${h}" class="${P.w===w&&P.h===h?'on':''}"><i style="width:${w*k}px;height:${h*k}px"></i><span>${n}</span></button>`}).join('')}

/* ---------- visor ---------- */
function mede(){const a=$('#area').getBoundingClientRect(),k=Math.min(a.width/P.w,a.height/P.h),w=Math.max(40,Math.floor(P.w*k)),h=Math.max(40,Math.floor(P.h*k)),q=$('#quadro'),t=$('#tela');q.style.width=w+'px';q.style.height=h+'px';if(!S.exportando){const d=Math.min(devicePixelRatio,2,1100/Math.max(w,h));t.width=Math.round(w*d);t.height=Math.round(h*d);if(!S.tocando)pinta()}}
function contorno(){const c=sel1(),x=c&&caixas[c.id],e=$('#sel');if(!x||S.tocando||S.exportando||c.kind==='adjust'){e.hidden=true;return}e.hidden=false;Object.assign(e.style,{width:x.w*100+'%',height:x.h*100+'%',left:(x.x-x.w/2)*100+'%',top:(x.y-x.h/2)*100+'%',transform:`rotate(${x.r}deg)`})}
let ultTocando=null;
aoQuadro=()=>{if(!$('#tA'))return;$('#tA').textContent=tc(S.t);$('#tB').textContent=tc(total());if(ultTocando!==S.tocando){ultTocando=S.tocando;$('#pl').innerHTML=ic(S.tocando?'pause':'play');if(!S.tocando){insp();if(['legendas','pedidos','filtros','efeitos'].includes(aba))bib()}}agulha();contorno()};
(function mede2(){const cv=$('#med canvas'),x=cv.getContext('2d');let pico=0,buf;(function f(){requestAnimationFrame(f);const h=cv.clientHeight,w=22;if(!h)return;if(cv.height!==h){cv.height=h;cv.width=w}let v=0;if(medidor&&(S.tocando||pico>.01)){buf=buf||new Float32Array(1024);medidor.getFloatTimeDomainData(buf);for(const s of buf)v=Math.max(v,Math.abs(s))}if(!v&&!pico&&f.z)return;f.z=!v;const y=a=>a<=.001?0:lim((20*Math.log10(a)+54)/54,0,1)*h;pico=v>pico?v:pico*.95;if(pico<.002)pico=0;x.clearRect(0,0,w,h);x.fillStyle=getComputedStyle(document.body).getPropertyValue('--campo');x.fillRect(4,0,14,h);const g=x.createLinearGradient(0,h,0,0);g.addColorStop(0,'#92FF29');g.addColorStop(.75,'#F5EE16');g.addColorStop(.9,'#F51627');x.fillStyle=g;x.fillRect(4,h-y(v),14,y(v));x.fillRect(4,h-y(pico),14,2)})()})();

function tudo(){
  const h=H[hi],u=$('#ultima');u.textContent=h&&hi?`${h.quem}: ${h.rot}`:'';u.classList.toggle('claude',h?.quem==='Claude');$('#undo').disabled=hi<=0;$('#redo').disabled=hi>=H.length-1;$('#projBtn').textContent=P.nome;$('#exp').disabled=!P.clips.length;$('#vazio').hidden=P.clips.length>0;
  document.title=P.nome+', Estúdio de vídeo';trilho();bib();insp();linha();ferr();barra();sincroniza();if(!S.tocando)pedeQuadro();
}
function seleciona(ids,mais){S.sel=mais?[...new Set([...S.sel,...ids])]:ids;if(ids.length&&estreito())mostraInsp(true);if(!ids.length)mostraInsp(false);$$('.cl').forEach(e=>e.classList.toggle('on',S.sel.includes(e.dataset.id)));insp();if(['efeitos','transicoes','filtros','marca'].includes(aba))bib();contorno()}

/* ---------- arrastar ---------- */
let arrasto=null;
const tempoEm=e=>{const r=$('#rol').getBoundingClientRect();return Math.max(0,(e.clientX-r.left+$('#rol').scrollLeft-cab())/S.zoom)};
function encaixa(t,ig){if(!S.iman)return t;let m=9/S.zoom,r=t;for(const q of[0,S.t,...P.pedidos.map(p=>p.t),...P.clips.filter(c=>!ig.includes(c.id)).flatMap(c=>[c.start,fim(c)])])if(Math.abs(q-t)<m){m=Math.abs(q-t);r=q}return r}
$('#rol').addEventListener('pointerdown',e=>{
  if(e.button||e.target.closest('button'))return;const pd=e.target.closest('[data-ped]');if(pd){vai(+pd.dataset.ped);muda('pedidos');return}
  const el=e.target.closest('.cl');if(!el){if(e.target.closest('.cab'))return;const r=$('#rol');if(e.clientX>r.getBoundingClientRect().left+r.clientWidth||e.clientY>r.getBoundingClientRect().top+r.clientHeight)return;arrasto={tipo:'ag'};pausa();vai(tempoEm(e));if(!e.target.closest('#regua'))seleciona([]);r.setPointerCapture(e.pointerId);return}
  const c=clip(el.dataset.id);if(!S.sel.includes(c.id)||e.shiftKey)seleciona([c.id],e.shiftKey||e.metaKey);if(faixa(c.track).trava)return aviso('Esta faixa está travada.');
  arrasto={tipo:e.target.classList.contains('pg')?(e.target.classList.contains('e')?'ini':'fim'):'move',c,x:e.clientX,o:JSON.parse(JSON.stringify(c)),mov:false,ant:foto()};$('#rol').setPointerCapture(e.pointerId);
});
$('#rol').addEventListener('pointermove',e=>{
  const a=arrasto;if(!a)return;if(a.tipo==='ag'){vai(tempoEm(e));return}
  const d=(e.clientX-a.x)/S.zoom,{c,o}=a;if(!a.mov&&Math.abs(e.clientX-a.x)<4&&(a.tipo!=='move'||!foraDaFaixa(e,c)))return;a.mov=true;if(S.tocando)pausa();
  const mx=temMidia(c)?midia(c.src).dur||1e9:1e9,pr=faixa(c.track).prin&&S.ima;
  if(a.tipo==='ini'){let s=pr?o.start+d:encaixa(o.start+d,[c.id]);s=lim(s,Math.max(pr?-1e9:0,temMidia(c)?o.start-o.in/o.speed:-1e9),fim(o)-.1);c.start=s;c.dur=fim(o)-s;if(temMidia(c))c.in=o.in+(s-o.start)*o.speed;S.t=lim(s,0,total())}
  if(a.tipo==='fim'){let f=encaixa(fim(o)+d,[c.id]);c.dur=lim(f-o.start,.1,temMidia(c)?(mx-o.in)/o.speed:1e9);S.t=Math.max(0,fim(c)-1/FPS)}
  if(a.tipo==='move'){let s=o.start+d;const s1=encaixa(s,[c.id]),s2=encaixa(s+c.dur,[c.id])-c.dur;s=s1!==s?s1:s2;c.start=Math.max(0,s);const f=faixaEm(e);$$('.fx').forEach(x=>x.classList.toggle('alvo',!!f&&x.dataset.f===f.id&&f.id!==o.track));a.para=f&&f.tipo===(c.kind==='audio'?'a':'v')&&!f.trava?f.id:o.track}
  const el=$(`.cl[data-id="${c.id}"]`);el.style.left=cab()+c.start*S.zoom+'px';el.style.width=c.dur*S.zoom+'px';el.style.zIndex=4;if(a.tipo!=='move'){sincroniza();pedeQuadro()}
});
const faixaEm=e=>{const x=$$('.fx').find(x=>{const r=x.getBoundingClientRect();return e.clientY>=r.top&&e.clientY<r.bottom});return x&&faixa(x.dataset.f)},foraDaFaixa=(e,c)=>{const f=faixaEm(e);return f&&f.id!==c.track};
function solto(){
  const a=arrasto;arrasto=null;$$('.fx.alvo').forEach(x=>x.classList.remove('alvo'));if(!a||a.tipo==='ag'||!a.mov)return;const c=a.c,pr=prin().id;
  if(a.tipo==='move'){const dest=a.para||c.track;
    if(dest===pr&&S.ima){c.track=pr;const L=daFaixa(pr).filter(x=>x!==c),i=L.filter(x=>x.start+x.dur/2<c.start+(c.start>a.o.start?c.dur:0)).length;L.splice(i,0,c);let t=0;L.forEach(x=>{x.start=t;t+=x.dur})}
    else{c.track=achaFaixa(c,dest);junta()}}
  else if(faixa(c.track).prin&&S.ima)junta();
  else{const v=daFaixa(c.track).filter(x=>x!==c);const n=v.find(x=>x.start<fim(c)-.001&&fim(x)>c.start+.001);if(n){if(a.tipo==='fim')c.dur=Math.max(.1,n.start-c.start);else{const q=fim(n)-c.start;c.start+=q;c.dur-=q;if(temMidia(c))c.in+=q*c.speed}}}
  if(a.tipo==='ini'){const q=c.start-a.o.start;if(c.kf.length&&!faixa(c.track).prin)c.kf=c.kf.map(k=>({...k,t:k.t-q})).filter(k=>k.t>=0)}
  grava(a.tipo==='move'?'Clipe movido':'Clipe aparado');vai(S.t);
}
$('#rol').addEventListener('pointerup',solto);$('#rol').addEventListener('pointercancel',solto);$('#rol').addEventListener('scroll',()=>{regua();agulha()});
$('#rol').addEventListener('wheel',e=>{if(e.metaKey||e.ctrlKey){e.preventDefault();zoom(Math.exp(-e.deltaY*.01))}},{passive:false});
/* mover, girar e aumentar no visor */
let pegando=false;
$('#quadro').addEventListener('pointerdown',e=>{
  const r=$('#quadro').getBoundingClientRect(),X=(e.clientX-r.left)/r.width,Y=(e.clientY-r.top)/r.height;
  if(pegando){const c=sel1(),x=document.createElement('canvas'),el=pool.get(c.id)?.el||midia(c.src).img;pegando=false;$('#quadro').style.cursor='';const b=caixas[c.id];if(!b)return;const fx=(X-b.x)/b.w+.5,fy=(Y-b.y)/b.h+.5;x.width=x.height=1;const w=el.videoWidth||el.naturalWidth,h=el.videoHeight||el.naturalHeight;const g=x.getContext('2d');g.drawImage(el,fx*w-2,fy*h-2,5,5,0,0,1,1);const d=g.getImageData(0,0,1,1).data;c.key.cor='#'+[d[0],d[1],d[2]].map(v=>v.toString(16).padStart(2,'0')).join('');grava('Cor do fundo escolhida');return}
  pausa();let c=sel1(),modo=e.target.className;const dentro=(b)=>{const an=-b.r*Math.PI/180,dx=(X-b.x)*r.width,dy=(Y-b.y)*r.height,u=dx*Math.cos(an)-dy*Math.sin(an),v=dx*Math.sin(an)+dy*Math.cos(an);return Math.abs(u)<=b.w*r.width/2+4&&Math.abs(v)<=b.h*r.height/2+4};
  if(modo!=='esc'&&modo!=='gir'){modo='move';const achou=P.faixas.filter(f=>f.tipo==='v'&&!f.oculta&&!f.trava).map(f=>P.clips.find(k=>k.track===f.id&&S.t>=k.start&&S.t<fim(k)&&caixas[k.id])).filter(Boolean).find(k=>dentro(caixas[k.id]));if(!(c&&caixas[c.id]&&dentro(caixas[c.id])&&c.track!==prin().id))c=achou;seleciona(c?[c.id]:[]);if(!c)return}
  const b0={...caixas[c.id]},p0=pose(c,S.t),cx=r.left+b0.x*r.width,cy=r.top+b0.y*r.height,d0=Math.hypot(e.clientX-cx,e.clientY-cy),a0=Math.atan2(e.clientY-cy,e.clientX-cx);let mov=false;
  const mm=v=>{const alvo=c.kf.length?marcaKf(c):c;mov=mov||Math.hypot(v.clientX-e.clientX,v.clientY-e.clientY)>3;if(!mov)return;
    if(modo==='move'){let x=p0.x+(v.clientX-e.clientX)/r.width,y=p0.y+(v.clientY-e.clientY)/r.height;const gx=Math.abs(x)<.012,gy=Math.abs(y)<.012;if(gx)x=0;if(gy)y=0;$('#gx').hidden=!gx;$('#gy').hidden=!gy;alvo.x=x;alvo.y=y}
    if(modo==='esc')alvo.s=lim(p0.s*Math.hypot(v.clientX-cx,v.clientY-cy)/d0,.03,8);
    if(modo==='gir'){let g=p0.r+(Math.atan2(v.clientY-cy,v.clientX-cx)-a0)*180/Math.PI;const q=Math.round(g/45)*45;if(Math.abs(g-q)<3)g=q;alvo.r=g}pedeQuadro()};
  const up=()=>{removeEventListener('pointermove',mm);removeEventListener('pointerup',up);arrasto=null;$('#gx').hidden=$('#gy').hidden=true;if(mov)grava({move:'Posição alterada',esc:'Tamanho alterado',gir:'Rotação alterada'}[modo])};arrasto={tipo:'visor'};
  addEventListener('pointermove',mm);addEventListener('pointerup',up);
});
$('#quadro').addEventListener('dblclick',()=>{const c=sel1();if(c&&'text'in c){abaI='texto';mostraInsp(true);insp();const t=$('#insp [data-tx]');t.focus();t.select()}});
$('#puxa').addEventListener('pointerdown',e=>{const y=e.clientY,h=$('#linha').offsetHeight,mm=v=>{document.body.style.setProperty('--tl',lim(h+y-v.clientY,150,innerHeight-260)+'px');mede();regua()},up=()=>{removeEventListener('pointermove',mm);removeEventListener('pointerup',up)};addEventListener('pointermove',mm);addEventListener('pointerup',up)});
/* da biblioteca para a linha */
$('#bib').addEventListener('pointerdown',e=>{const m=e.target.closest('.mid');if(!m||e.target.closest('button'))return;const x=e.clientX,y=e.clientY;let g;const mm=v=>{if(!g){if(Math.hypot(v.clientX-x,v.clientY-y)<6)return;g=m.cloneNode(true);g.style.cssText='position:fixed;width:110px;z-index:60;pointer-events:none;opacity:.9';document.body.append(g)}g.style.left=v.clientX-55+'px';g.style.top=v.clientY-34+'px';const f=faixaEm(v);$$('.fx').forEach(q=>q.classList.toggle('alvo',!!f&&q.dataset.f===f.id))},up=v=>{removeEventListener('pointermove',mm);removeEventListener('pointerup',up);$$('.fx.alvo').forEach(q=>q.classList.remove('alvo'));if(!g)return;g.remove();const r=$('#rol').getBoundingClientRect();if(v.clientY<r.top){if(v.target.closest?.('#palco')||document.elementFromPoint(v.clientX,v.clientY)?.closest('#palco'))poeMidia(m.dataset.src);return}poeMidia(m.dataset.src,encaixa(tempoEm(v),[]),faixaEm(v)?.tipo===(midia(m.dataset.src).tipo==='audio'?'a':'v')?faixaEm(v).id:undefined)};addEventListener('pointermove',mm);addEventListener('pointerup',up)});

/* ---------- arquivos ---------- */
async function importa(fs){
  const novos=[];for(const f of fs){if(/\.(srt|vtt)$/i.test(f.name)){poeSRT(await f.text());continue}aviso(`Copiando ${f.name} (${Math.round(f.size/1e6)} MB)`);try{novos.push(await envia('/api/midia/'+encodeURIComponent(f.name),f))}catch(e){aviso(`${f.name}: ${e.message}`)}}
  if(!novos.length)return;await lista();const vazio=!P.clips.length;for(const n of novos){const m=await midia(n.src).p;if(!m.erro)tiras(m,()=>aba==='midia'&&bib());else aviso('Este arquivo não abre no Estúdio. Converta para MP4 (H.264).');if(vazio&&!m.erro)await poeMidia(n.src)}bib();if(vazio)cabe();aviso(novos.length>1?novos.length+' arquivos importados':'Arquivo importado');
}
function poeSRT(t,quem){const l=lerSRT(t);if(!l.length)return aviso('Não encontrei legendas com tempo neste arquivo.');P.clips=P.clips.filter(c=>c.kind!=='caption');l.forEach(x=>P.clips.push(novaLeg(x.a,x.b,x.x)));grava(l.length+' legendas importadas',quem);muda('legendas')}
$('#arq').onchange=e=>{importa([...e.target.files]);e.target.value=''};$('#arqSrt').onchange=async e=>{poeSRT(await e.target.files[0].text());e.target.value=''};
addEventListener('dragover',e=>{e.preventDefault();document.body.classList.add('solta')});addEventListener('dragleave',e=>{if(!e.relatedTarget)document.body.classList.remove('solta')});addEventListener('drop',e=>{e.preventDefault();document.body.classList.remove('solta');importa([...e.dataTransfer.files])});

/* ---------- comandos ---------- */
function muda(a){aba=a;mostraInsp(false);trilho();bib();insp()}
let achadas=null;
const A={
 importar:()=>$('#arq').click(),poe:(v,e)=>poeMidia(e.closest('.mid').dataset.src),
 modelo:v=>{const n=MODELOS[v][2]();n.forEach(c=>{c.track=achaFaixa(c,c.track);P.clips.push(c)});S.sel=[(n.find(c=>c.kind==='text')||n[0]).id];grava('Modelo aplicado: '+MODELOS[v][0]);cabe();const t=clip(S.sel[0]);vai(t.start+Math.min(1,t.dur/2))},
 forma:v=>{const[n,o]=FORMAS[v];poe(mk('shape',{track:'v2',start:o.forma==='progresso'?0:S.t,dur:o.forma==='progresso'?Math.max(total(),4):4,...o}),n+' adicionado')},
 ajuste:()=>{abaI='cor';poe(mk('adjust',{track:'v2',start:0,dur:Math.max(total(),4)}),'Camada de ajuste adicionada')},
 texto:v=>{const[n,o]=TXT[v];abaI='texto';poe(mk('text',{track:'v3',start:S.t,dur:4,...JSON.parse(JSON.stringify(o))}),n+' adicionado');vai(S.t+Math.min(1.7,(o.ain?.d||0)+.05))},
 logo:v=>poe(mk('image',{src:'/app/marca/'+LOGOS[v][1],track:'v2',start:S.t,dur:Math.max(4,total()-S.t),s:P.h>P.w?.4:.16,x:P.h>P.w?0:.38,y:-.4}),'Logo adicionada'),
 separa:()=>{const c=sel1();if(!c||c.kind!=='video')return aviso('Selecione um clipe de vídeo.');const n=mk('audio',{src:c.src,start:c.start,dur:c.dur,in:c.in,speed:c.speed,vol:c.vol,track:'a1'});c.mudo=true;poe(n,'Áudio separado do vídeo')},
 'leg+':()=>{const c=novaLeg(S.t,S.t+2,'Nova legenda');if(!livre('leg',c.start,fim(c)))return aviso('Já existe uma legenda neste ponto.');P.clips.push(c);S.sel=[c.id];grava('Legenda adicionada')},
 legImp:()=>$('#arqSrt').click(),legExp:()=>baixa(new Blob([srt()],{type:'text/plain'}),P.nome+'.srt'),legX:v=>tira([v]),ir:v=>{vai(+v);mostraAgulha()},
 legEst:v=>{P.clips.filter(c=>c.kind==='caption').forEach(c=>Object.assign(c,estLeg(v)));grava('Estilo das legendas: '+ESTLEG[v].nome)},
 legTexto:()=>{const t=$('#legTxt').value.trim();if(!t)return aviso('Cole o texto primeiro.');const T=total()||t.length/15,bl=[];for(const f of t.replace(/\s+/g,' ').match(/[^.!?]+[.!?]*/g)){let a='';for(const w of f.trim().split(' ')){if((a+' '+w).length>38){bl.push(a);a=w}else a=a?a+' '+w:w}if(a)bl.push(a)}const n=bl.reduce((s,x)=>s+x.length+4,0);let p=0;P.clips=P.clips.filter(c=>c.kind!=='caption');bl.forEach(x=>{const d=(x.length+4)/n*T;P.clips.push(novaLeg(p,p+d,x));p+=d});document.activeElement.blur();$('#legTxt').value='';grava(bl.length+' legendas distribuídas')},
 fx:v=>{const c=selVis();c.fx=v;S.sel=[c.id];grava(v?'Efeito: '+EFX.find(e=>e[0]===v)[1]:'Efeito removido')},
 tr:v=>{const c=sel1();c.tr=v?{t:v,d:c.tr?.d||.6}:null;grava(v?'Transição: '+TRS.find(e=>e[0]===v)[1]:'Transição removida');if(v)vai(c.start+c.tr.d/2)},
 trTodas:()=>{let n=0;for(const c of daFaixa(prin().id))if(anterior(c)){c.tr={t:'dissolver',d:Math.min(.5,c.dur/2)};n++}n?grava(`Dissolver em ${n} cortes`):aviso('Ainda não há cortes na faixa principal.')},
 filtro:v=>{const c=selVis();c.adj={...AJ0,...FILTROS[v][1]};c.filtro=FILTROS[v][0];grava('Filtro: '+FILTROS[v][0])},
 corM:v=>{const c=sel1();if(!c||!('cor'in c))return aviso('Selecione um texto ou uma forma.');c.cor=v;grava('Cor alterada')},fundo:v=>{P.fundo=v;grava('Cor de fundo alterada')},
 achaP:async()=>{const c=selVis()||daFaixa(prin().id)[0];if(!c||c.kind!=='video'&&c.kind!=='audio')return aviso('Selecione um clipe com som.');const d=$('#achou');d.innerHTML='<p style="margin-top:10px">Analisando o som…</p>';try{const r=await pausas(c,{sens:+$('#aS').value,min:+$('#aM').value,folga:+$('#aF').value});achadas=[c.id,r];const s=r.reduce((a,b)=>a+b[1]-b[0],0);d.innerHTML=r.length?`<p style="margin-top:10px"><b>${r.length} ${r.length>1?'pausas':'pausa'}</b>, ${num(s)} s a menos.</p><button class="pri larg" data-a="cortaP">Cortar pausas</button>`:'<p style="margin-top:10px">Nenhuma pausa com esses ajustes. Aumente a sensibilidade.</p>'}catch(e){d.innerHTML='<p style="margin-top:10px">Este clipe não tem som que eu consiga analisar.</p>'}},
 cortaP:()=>{const c=clip(achadas?.[0]);if(!c)return;tiraTrechos(c,achadas[1],achadas[1].length+' pausas cortadas');achadas=null},
 verde:()=>{const c=selVis();if(!c)return aviso('Selecione o clipe com fundo verde.');c.key={cor:'#00B140',sim:.45,suave:.3};S.sel=[c.id];abaI='video';grava('Fundo verde removido');if(estreito())mostraInsp(true)},
 iguala:async()=>{let n=0;for(const c of P.clips.filter(c=>temMidia(c)&&!c.mudo&&c.track!=='a2')){try{const o=await ondas(midia(c.src)),v=o.slice(c.in*100,(c.in+c.dur*c.speed)*100).filter(x=>x>.004).sort();if(v.length<20)continue;c.vol=+lim(.11/v[Math.floor(v.length*.7)],.2,3).toFixed(2);n++}catch{}}n?grava('Volume igualado em '+n+(n>1?' clipes':' clipe')):aviso('Nenhum clipe com fala para igualar.')},
 'ped+':()=>{const t=$('#pedT').value.trim();if(!t)return aviso('Escreva o pedido primeiro.');P.pedidos.push({id:uid(),t:S.t,x:t,ok:false});$('#pedT').value='';document.activeElement.blur();grava('Pedido ao Claude em '+mmss(S.t))},
 pedOk:v=>{const p=P.pedidos.find(p=>p.id===v);p.ok=!p.ok;grava(p.ok?'Pedido concluído':'Pedido reaberto')},pedir:()=>{pausa();muda('pedidos');$('#pedT').focus()},hist:v=>volta(+v),
 abaI:v=>{abaI=v;insp()},fechaI:()=>mostraInsp(false),
 'kf+':()=>{marcaKf(sel1());grava('Quadro-chave marcado')},kfx:()=>{const c=sel1();Object.assign(c,(({t,...p})=>p)(c.kf[0]));c.kf=[];grava('Quadros-chave removidos')},
 pega:()=>{pegando=true;$('#quadro').style.cursor='crosshair';aviso('Clique no fundo do vídeo para pegar a cor.')},
 key:v=>{sel1().key=v?{cor:'#00B140',sim:.45,suave:.3}:null;grava(v?'Fundo removido':'Fundo restaurado')},
 hiOn:v=>{sel1().hi=v?'#F5EE16':'';grava('Destaque alterado')},sp:v=>{const c=sel1(),t=c.dur*c.speed;c.speed=+v;c.dur=t/v;junta();if(!faixa(c.track).prin)c.track=achaFaixa(c,c.track);grava('Velocidade: '+num(v)+'×')},
 corZ:()=>{const c=sel1();c.adj={...AJ0};c.filtro='';grava('Cor zerada')},corT:()=>{const c=sel1();P.clips.filter(o=>o.kind==='video').forEach(o=>{o.adj={...c.adj};o.filtro=c.filtro});grava('Cor aplicada em todos os clipes')},
 corAuto:()=>{const c=sel1(),f=c.kind==='video'?pool.get(c.id)?.el:c.kind==='image'?midia(c.src).img:$('#tela'),x=document.createElement('canvas');x.width=x.height=64;const g=x.getContext('2d');g.drawImage(f,0,0,64,64);const d=g.getImageData(0,0,64,64).data,L=[];let r=0,b=0;for(let i=0;i<d.length;i+=4){L.push((d[i]*.299+d[i+1]*.587+d[i+2]*.114)/255);r+=d[i];b+=d[i+2]}L.sort((a,b)=>a-b);const m=L[2048],lo=L[120],hi=L[3970];c.adj={...c.adj,exp:Math.round(lim(Math.log2(.46/Math.max(m,.05))*22,-30,30)),con:Math.round(lim((.8-(hi-lo))*50,-10,35)),som:Math.round(lim((.12-lo)*60,0,20)),tem:Math.round(lim((b-r)/(4096*255)*140,-25,25)),sat:106};grava('Cor automática')},
 divide:()=>divide(),ini:()=>apara('ini'),fim:()=>apara('fim'),dup:duplica,tira:()=>tira(),ripple:()=>{S.ima=!S.ima;if(S.ima){junta();grava('Espaços fechados na faixa principal')}ferr()},iman:()=>{S.iman=!S.iman;ferr()},'z-':()=>zoom(.7),'z+':()=>zoom(1.4),cabe,
 t0:()=>{vai(0);mostraAgulha()},tf:()=>{vai(total());mostraAgulha()},'q-':()=>{pausa();vai(S.t-1/FPS)},'q+':()=>{pausa();vai(S.t+1/FPS)},play:()=>S.tocando?pausa():toca(),
 quadro:()=>{const c=document.createElement('canvas');c.width=P.w;c.height=P.h;desenha(c.getContext('2d'),P.w,P.h,S.t);c.toBlob(async b=>{const r=await envia('/api/exportar/'+encodeURIComponent(`${P.nome} ${mmss(S.t).replace(':','m')}s.png`),b);aviso('Imagem salva em exportados: '+r.nome)})},
 fmt:v=>{const[w,h]=v.split('x').map(Number);fmt(w,h);grava(`Formato ${w} × ${h}`)},
 fxO:(v,e)=>{const f=faixa(e.closest('.fx').dataset.f);f.oculta=!f.oculta;grava(f.oculta?'Faixa oculta':'Faixa visível')},fxM:(v,e)=>{const f=faixa(e.closest('.fx').dataset.f);f.muda=!f.muda;grava(f.muda?'Faixa sem som':'Faixa com som')},fxT:(v,e)=>{const f=faixa(e.closest('.fx').dataset.f);f.trava=!f.trava;grava(f.trava?'Faixa travada':'Faixa destravada')}
};
for(const k of['align','cor','bg','bgc','tracoc','hi','fit','mask'])A[k]=v=>{sel1()[k]=v;grava('Estilo alterado')};
for(const k of['fundoDes','flip','mudo'])A[k]=v=>{sel1()[k]=!!v;grava({fundoDes:'Fundo desfocado',flip:'Clipe espelhado',mudo:'Som do clipe'}[k]+(v?'':' desligado'))};
document.addEventListener('click',e=>{const n=e.target.closest('[data-aba]');if(n)return muda(n.dataset.aba);const x=e.target.closest('[data-a]');if(x&&!x.closest('#modal,#menu')){A[x.dataset.a]?.(x.dataset.v,x)}if(!e.target.closest('#menu,#projBtn'))$('#menu').hidden=true});
document.addEventListener('toggle',e=>{if(e.target.dataset?.g)fechados[e.target.dataset.g]=e.target.open},true);
document.addEventListener('input',e=>{const t=e.target,d=t.dataset;if(t.type==='range')faixaCor(t.parentNode);
  if(d.c){const c=campos[d.c];c.set(+t.value);$(`[data-n="${d.c}"]`).value=num(t.value);if(d.c==='sp')linha();sincroniza();S.tocando||pedeQuadro()}
  if('tx'in d){sel1().text=t.value;pedeQuadro()}if(d.legt){clip(d.legt).text=t.value;pedeQuadro()}if('key'in d){sel1().key.cor=t.value;pedeQuadro()}
  if(t.id==='zm'){const r=$('#rol'),X=cab()+S.t*S.zoom-r.scrollLeft;S.zoom=Math.exp(+t.value);linha();r.scrollLeft=cab()+S.t*S.zoom-X}
  if(['aS','aM','aF'].includes(t.id)){t.nextElementSibling.value=t.id==='aS'?t.value:num(t.value)+' s'}});
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;if(d.c)grava(campos[d.c].rot+': '+num(t.value));if('tx'in d||d.legt)grava('Texto alterado');if('key'in d)grava('Cor do fundo escolhida');
  if(d.n){const c=campos[d.n],v=parseFloat(t.value.replace(',','.'));if(!isNaN(v)){c.set(lim(v,c.min,c.max));t.blur();grava(c.rot+': '+num(v))}}
  if(d.s){const c=sel1(),v=t.value;if(d.s==='ain'||d.s==='aout')c[d.s]=v?{t:v,d:c[d.s]?.d||.5}:null;else if(d.s==='tr')return A.tr(v);else c[d.s]=v;t.blur();grava({ain:'Animação de entrada',aout:'Animação de saída',fx:'Efeito alterado',blend:'Mistura alterada'}[d.s])}});
document.addEventListener('dblclick',e=>{const l=e.target.closest('.cp label[for]');if(!l)return;const i=document.getElementById(l.htmlFor);if(i?.dataset.pad){campos[i.dataset.c].set(+i.dataset.pad);grava(l.textContent+' no padrão')}});
document.addEventListener('keydown',e=>{
  if(S.exportando)return;const m=e.metaKey||e.ctrlKey,k=e.key.toLowerCase(),dig=/TEXTAREA|SELECT/.test(e.target.tagName)||e.target.tagName==='INPUT'&&e.target.type!=='range';if(e.key==='Escape'){$('#menu').hidden=true;if($('#modal').dataset.fecha)fechaModal();e.target.blur?.();return}if(!$('#modal').hidden)return;
  if(dig){if(k==='enter'&&e.target.classList.contains('n'))e.target.blur();return}
  const f=m&&k==='z'?()=>volta(hi+(e.shiftKey?1:-1)):m&&k==='d'?duplica:m?null:{' ':A.play,s:A.divide,q:A.ini,w:A.fim,m:A.pedir,delete:A.tira,backspace:A.tira,arrowleft:()=>{pausa();vai(S.t-(e.shiftKey?1:1/FPS))},arrowright:()=>{pausa();vai(S.t+(e.shiftKey?1:1/FPS))},home:A.t0,end:A.tf,'+':A['z+'],'=':A['z+'],'-':A['z-']}[k];
  if(f){e.preventDefault();if(e.target.tagName==='BUTTON')e.target.blur();f()}});
$('#undo').innerHTML=ic('undo');$('#redo').innerHTML=ic('redo');$('#tema').innerHTML=ic('tema');$('#undo').onclick=()=>volta(hi-1);$('#redo').onclick=()=>volta(hi+1);
const tema=t=>{document.documentElement.dataset.tema=localStorage.estudioTema=t;$('#logo').src='/app/marca/grupo-'+(t==='escuro'?'branca':'cor')+'.svg';if(P)regua()};tema(localStorage.estudioTema||'escuro');$('#tema').onclick=()=>tema(document.documentElement.dataset.tema==='escuro'?'claro':'escuro');

/* ---------- projetos e janelas ---------- */
const fechaModal=()=>{$('#modal').hidden=true;$('#modal').innerHTML='';delete $('#modal').dataset.fecha};
const modal=(h,f=1)=>{$('#modal').innerHTML=`<div role="dialog" aria-modal="true">${h}</div>`;$('#modal').hidden=false;if(f)$('#modal').dataset.fecha=1;else delete $('#modal').dataset.fecha};
function pergunta(t,v,ok){modal(`<h2>${t}</h2><input type="text" id="mN" value="${esc(v)}" maxlength="80"><div class="fim"><button class="sec" id="mC">Cancelar</button><button class="pri" id="mO">Salvar</button></div>`);const i=$('#mN');i.focus();i.select();$('#mC').onclick=fechaModal;$('#mO').onclick=()=>{const n=i.value.trim().replace(/[^\p{L}\p{N} .()_-]/gu,'').replace(/^[ .]+|[ .]+$/g,'');if(!n)return;if(estado.projetos.includes(n))return aviso('Já existe um projeto com este nome.');fechaModal();ok(n)};i.onkeydown=e=>e.key==='Enter'&&$('#mO').click()}
async function criaProj(p){if(sujo)await salva();const r=await envia(`/api/projeto/${encodeURIComponent(p.nome)}?base=`,JSON.stringify(p));await lista();await abre(p.nome);return r}
$('#projBtn').onclick=async()=>{await lista();const m=$('#menu'),r=$('#projBtn').getBoundingClientRect();m.innerHTML='<button data-m="novo">Novo projeto</button><button data-m="copia">Duplicar este projeto</button><hr>'+estado.projetos.map(n=>`<button data-p="${esc(n)}" ${n===P.nome?'style="font-weight:800"':''}>${esc(n)}</button>`).join('');m.style.left=r.left+'px';m.style.top=r.bottom+6+'px';m.hidden=false;
  m.onclick=async e=>{const x=e.target.closest('button');if(!x)return;m.hidden=true;if(x.dataset.m==='novo')pergunta('Nome do projeto','',n=>criaProj(novoProjeto(n)));else if(x.dataset.m==='copia')pergunta('Nome da cópia',P.nome+' cópia',n=>criaProj({...JSON.parse(foto()),nome:n}));else{if(sujo)await salva();abre(x.dataset.p)}}};
$('#exp').onclick=()=>{pausa();let lado=1080;modal(`<h2>Exportar vídeo</h2><p>${mmss(total())} em ${P.w} × ${P.h}. A gravação leva o mesmo tempo do vídeo: deixe o painel aberto e visível até terminar.</p><div class="cp"><label>Qualidade</label><div class="seg w" id="mQ"><button data-q="1080" class="on">1080p</button><button data-q="720">720p, mais leve</button></div></div><h3 style="margin:14px 0 6px">Nome do arquivo</h3><input type="text" id="mN" value="${esc(P.nome)}"><div class="fim"><button class="sec" id="mC">Cancelar</button><button class="pri" id="mO">Exportar</button></div>`);
  $('#mQ').onclick=e=>{const b=e.target.closest('button');if(!b)return;lado=+b.dataset.q;$$('#mQ button').forEach(x=>x.classList.toggle('on',x===b))};$('#mC').onclick=fechaModal;$('#mO').onclick=()=>exportar(lado,$('#mN').value.trim()||P.nome)};
async function exportar(lado,nome){const sinal={};modal(`<h2>Exportando</h2><p id="mT">Preparando…</p><div class="barra"><i></i></div><div class="fim"><button class="sec" id="mC">Cancelar</button></div>`,0);$('#mC').onclick=()=>sinal.cancela=true;
  try{const r=await exporta({lado,nome,sinal,progresso:p=>{const i=$('.barra i');if(i){i.style.width=p*100+'%';$('#mT').textContent=`${Math.round(p*100)}%, faltam ${mmss((1-p)*total())}`}}});mede();mostraAgulha();if(!r)return fechaModal();
    modal(`<h2>Vídeo pronto</h2><p>${esc(r.nome)}, ${r.W} × ${r.H}, ${num(r.tam/1e6)} MB. Está em estudio-video/exportados.</p><video controls src="${encodeURI(r.src)}"></video><div class="fim"><a class="sec" href="${encodeURI(r.src)}" download style="text-decoration:none">Baixar cópia</a><button class="pri" id="mO">Fechar</button></div>`);$('#mO').onclick=fechaModal;return r}
  catch(e){S.exportando=false;S.tocando=false;if(typeof saida!=='undefined'&&saida)saida.gain.value=1;mede();modal(`<h2>A exportação falhou</h2><p>${esc(e.message)}</p><div class="fim"><button class="pri" id="mO">Fechar</button></div>`);$('#mO').onclick=fechaModal}}

/* ---------- continuar na Adobe ---------- */
$('#adobe').onclick=()=>{pausa();modal(`<h2>Continuar na Adobe</h2><p>O Estúdio prepara uma pasta com os vídeos e dois arquivos. No Premiere, a sequência chega com cortes, faixas, volumes e movimentos. No After Effects, a composição chega com textos e formas editáveis.</p><div class="fim"><button class="sec" id="mC">Cancelar</button><button class="pri" id="mO">Preparar os dois</button></div>`);$('#mC').onclick=fechaModal;$('#mO').onclick=()=>enviaAdobe()};
async function enviaAdobe(){modal(`<h2>Preparando para a Adobe</h2><p>Lendo a linha do tempo…</p><div class="barra"><i></i></div>`,0);
  try{const r=await paraAdobe(p=>{const i=$('.barra i');if(i)i.style.width=p*100+'%'});await lista();const ap=estado.adobe||{},b1=k=>ap[k]?`<button class="pri" data-ab="${k}">Abrir no ${k==='premiere'?'Premiere':'After Effects'}</button>`:'';
    modal(`<h2>Pronto para a Adobe</h2><p>Pasta “${esc(r.pasta)}”, em estudio-video/exportados. Para usar em outro computador, leve a pasta inteira.</p>${ap.premiere&&ap.after?'':`<p>${!ap.premiere&&!ap.after?'O Premiere e o After Effects não estão instalados':ap.premiere?'O After Effects não está instalado':'O Premiere não está instalado'} neste Mac. O passo a passo está no LEIA-ME da pasta.</p>`}${r.avisos.length?`<h3 style="margin:14px 0 6px">Confira depois de abrir</h3><ul style="margin:0 0 4px 18px;color:var(--ink2)">${r.avisos.map(a=>`<li>${esc(a)}</li>`).join('')}</ul>`:''}<div class="fim" style="flex-wrap:wrap"><button class="sec" id="mC">Fechar</button><button class="${ap.premiere||ap.after?'sec':'pri'}" data-ab="pasta">Mostrar a pasta</button>${b1('premiere')}${b1('after')}</div>`);
    $('#mC').onclick=fechaModal;$$('#modal [data-ab]').forEach(b=>b.onclick=async()=>{try{await envia(`/api/abrir/${b.dataset.ab}/${encodeURIComponent(r.pasta)}`,'');aviso(b.dataset.ab==='pasta'?'Pasta aberta no Finder.':'Abrindo. Pode levar um minuto.')}catch(e){aviso(e.message)}});return r}
  catch(e){modal(`<h2>Não consegui preparar</h2><p>${esc(e.message)}</p><div class="fim"><button class="pri" id="mO">Fechar</button></div>`);$('#mO').onclick=fechaModal}}

/* porta de entrada do Claude: cada edição aparece no painel assinada */
window.Estudio={get P(){return P},get S(){return S},clip,mk,poe:(c,r)=>poe(c,r,'Claude'),poeMidia:(s,t,f)=>poeMidia(s,t,f,'Claude'),divide:(t,ids)=>divide(t,ids,'Claude'),tira:ids=>tira(ids,'Claude'),
 edita(rot,f){f(P);junta();mede();grava(rot,'Claude');vai(S.t)},pausas,async cortaPausas(id,o){const c=clip(id),r=await pausas(c,o);if(r.length)tiraTrechos(c,r,r.length+' pausas cortadas','Claude');return r},tiraTrechos:(id,t,r)=>tiraTrechos(clip(id),t,r,'Claude'),srt:t=>poeSRT(t,'Claude'),vai,toca,pausa,exportar,adobe:enviaAdobe,responde(id,resp){const p=P.pedidos.find(p=>p.id===id);p.ok=true;p.resp=resp;grava('Pedido atendido: '+p.x.slice(0,50),'Claude')}};
new ResizeObserver(()=>{if(P){mede();regua()}}).observe($('#area'));addEventListener('resize',()=>P&&linha());
(async()=>{
  transp();await document.fonts.load('800 40px "Inter Tight"');await lista();const n=localStorage.estudioProj;
  if(!(n&&estado.projetos.includes(n)&&await abre(n))&&!(estado.projetos[0]&&await abre(estado.projetos[0])))await criaProj(novoProjeto('Meu primeiro vídeo'));
  estado.midias.forEach(m=>midia(m.src).p.then(d=>{if(d.tipo==='video')tiras(d,()=>aba==='midia'&&bib());else if(aba==='midia')bib()}));
})();
