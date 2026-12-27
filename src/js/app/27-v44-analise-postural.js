/* v44: análise postural nas fotos (frente, lado, costas).
   Deteção dos pontos do corpo no próprio aparelho (MediaPipe Pose, Apache-2.0): as fotos nunca saem do aparelho.
   Medidas: inclinação da cabeça, dos ombros e da bacia, desvio lateral do tronco e alinhamento dos joelhos (frente e costas);
   cabeça e ombros em relação à linha de prumo e hiperextensão do joelho (lado).
   Níveis definidos pelo erro de medição da fotogrametria (cerca de 1–2°; Ferreira et al., 2010 e 2011, SAPO) e pela linha de prumo
   de Kendall et al. (2005). É uma triagem: o treinador confirma cada achado, e a postura estática por si só pouco prevê dor
   (Swain et al., 2020, revisão de revisões sistemáticas). */
const POSEB='https://cdn.jsdelivr.net/npm/@mediapipe/pose@0.5.1675469404/';
let POST=null,POSE_P=null;
const PNIV=['Sem assimetria relevante','Ligeira','Moderada','Acentuada'],PCLS=['ok','lig','mod','ace'];
const nivelP=(v,c)=>v<c[0]?0:v<c[1]?1:v<c[2]?2:3;
async function poseCarregar(){if(POSE_P)return POSE_P;POSE_P=(async()=>{if(!window.Pose)await loadJs(POSEB+'pose.js');
  const p=new Pose({locateFile:f=>POSEB+f});p.setOptions({modelComplexity:1,smoothLandmarks:false,enableSegmentation:false,minDetectionConfidence:.5});await p.initialize();return p})();
  POSE_P.catch(()=>{POSE_P=null});return POSE_P}
/* v50.1: leitura fixa. O detetor guardava o seguimento da foto anterior (modo vídeo), por isso cada análise dava valores diferentes.
   Agora: reset antes de cada leitura e 3 leituras por foto (original, espelhada e com margem). A posição de cada ponto é a mediana
   das 3 e a diferença entre leituras dá a certeza de cada medida. Com as mesmas fotos, o resultado é sempre igual. */
const PSWAP=[0,4,5,6,1,2,3,8,7,10,9,12,11,14,13,16,15,18,17,20,19,22,21,24,23,26,25,28,27,30,29,32,31];
async function poseLer(p,cv){if(p.reset)p.reset();return await new Promise((ok,ko)=>{const t=setTimeout(()=>ko(new Error('tempo')),45000);p.onResults(r=>{clearTimeout(t);ok(r.poseLandmarks||null)});p.send({image:cv}).catch(e=>{clearTimeout(t);ko(e)})})}
async function poseDetetar(url){const p=await poseCarregar(),img=new Image();img.src=url;await img.decode();const w=img.naturalWidth,h=img.naturalHeight;
  const tela=(f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle='#808080';g.fillRect(0,0,w,h);f(g);return c};
  const pd=.08,V=[
    {cv:tela(g=>g.drawImage(img,0,0)),m:l=>l},
    {cv:tela(g=>{g.translate(w,0);g.scale(-1,1);g.drawImage(img,0,0)}),m:L=>L.map((_,i)=>{const q=L[PSWAP[i]];return {x:1-q.x,y:q.y,visibility:q.visibility}})},
    {cv:tela(g=>g.drawImage(img,w*pd,h*pd,w*(1-2*pd),h*(1-2*pd))),m:L=>L.map(q=>({x:(q.x-pd)/(1-2*pd),y:(q.y-pd)/(1-2*pd),visibility:q.visibility}))}];
  const runs=[];for(const v of V){const L=await poseLer(p,v.cv);if(L)runs.push(v.m(L).map(l=>[l.x,l.y,l.visibility]))}
  if(!runs.length)return {lm:null,runs:[],w,h};
  const med=a=>{const b=[...a].sort((x,y)=>x-y);return b[Math.floor(b.length/2)]},r4=v=>+v.toFixed(4);
  const lm=runs[0].map((_,i)=>[r4(med(runs.map(R=>R[i][0]))),r4(med(runs.map(R=>R[i][1]))),+Math.min(...runs.map(R=>R[i][2])).toFixed(2)]);
  return {lm,runs,w,h}}

/* ---------- medidas ---------- */
function poseMedir(k,D){const L=D.lm,w=D.w,h=D.h;if(!L)return {erro:'Não encontrei uma pessoa na foto. Tira-a de corpo inteiro, com boa luz e fundo simples.'};
  const p=i=>({x:L[i][0]*w,y:L[i][1]*h,v:L[i][2]}),vis=(ids,m=.5)=>ids.every(i=>L[i][2]>=m),mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2}),dst=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const tilt=(a,b)=>{let d=Math.abs(Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI);return d>90?180-d:d};
  // na foto de frente, o lado esquerdo da imagem é o lado direito do cliente; de costas, coincidem
  const lado=imgEsq=>k==='frente'?(imgEsq?'direito':'esquerdo'):(imgEsq?'esquerdo':'direito');
  const A=[],add=(id,nome,val,un,c,dir,pts)=>{const lvl=nivelP(val,c);A.push({id,foto:k,nome,val:+val.toFixed(1),un,lvl,dir:lvl?dir:'',pts,on:false})};
  if(k==='frente'||k==='costas'){
    if(!vis([11,12,23,24]))return {erro:'Não se veem bem os ombros e a anca. Repete de corpo inteiro, braços ao lado do corpo.'};
    const inc=(id,nome,i1,i2,parte)=>{const a=p(i1),b=p(i2),e=a.x<b.x?a:b,d=a.x<b.x?b:a,baixo=lado(e.y>d.y);add(id,nome,tilt(a,b),'°',[2,4,6],`${parte} ${baixo} mais baixo`,[i1,i2])};
    if(vis([7,8],.4))inc('cab','Inclinação da cabeça',7,8,'lado');else if(vis([2,5],.5))inc('cab','Inclinação da cabeça',2,5,'lado');
    inc('omb','Altura dos ombros',11,12,'ombro');inc('bac','Altura da bacia',23,24,'lado da bacia');
    const ms=mid(p(11),p(12)),mh=mid(p(23),p(24)),sw=dst(p(11),p(12))||1,off=Math.abs(ms.x-mh.x)/sw*100;
    add('tro','Desvio lateral do tronco',off,'%',[5,10,15],`tronco desviado para o lado ${lado(ms.x<mh.x)}`,[11,12,23,24]);
    if(k==='frente'&&vis([23,24,25,26,27,28],.5)){const dev=(H,K,An)=>{const hp=p(H),kn=p(K),an=p(An),xl=hp.x+(an.x-hp.x)*(kn.y-hp.y)/((an.y-hp.y)||1),dm=Math.abs(xl-mh.x)-Math.abs(kn.x-mh.x);return Math.atan2(dm,Math.abs(an.y-hp.y)/2)*180/Math.PI};
      const dE=dev(23,25,27),dD=dev(24,26,28);// MediaPipe: 23/25/27 = lado esquerdo do cliente, 24/26/28 = direito
      add('joe','Alinhamento dos joelhos',Math.abs(dE-dD),'°',[3,6,10],`joelho ${dE>dD?'esquerdo':'direito'} mais para dentro`,[23,25,27,24,26,28])}}
  if(k==='lado'){const sE=[7,11,23,25,27].reduce((s,i)=>s+L[i][2],0),sD=[8,12,24,26,28].reduce((s,i)=>s+L[i][2],0),I=sE>=sD?[7,11,23,25,27]:[8,12,24,26,28];
    if(!vis(I.slice(0,3),.4))return {erro:'De lado, não se veem bem a orelha, o ombro e a anca. Repete de perfil, braços ao lado do corpo.'};
    const [ea,sh,hp,kn,an]=I.map(p),nose=p(0),fw=nose.x>ea.x?1:-1,H=(vis([I[4]],.3)?an.y:hp.y+(hp.y-sh.y)*1.6)-ea.y||1;
    add('cabA','Cabeça à frente da linha do corpo',Math.max(0,(ea.x-sh.x)*fw/H*100),'%',[2.5,4.5,6.5],'cabeça projetada à frente do ombro',[I[0],I[1]]);
    const so=(sh.x-hp.x)*fw/H*100;add('ombA','Ombros em relação à anca',Math.abs(so),'%',[3,5,7],so>0?'ombros à frente da anca (tronco inclinado à frente)':'ombros atrás da anca (bacia projetada à frente)',[I[1],I[2]]);
    if(vis([I[2],I[3],I[4]],.5)){const xl=hp.x+(an.x-hp.x)*(kn.y-hp.y)/((an.y-hp.y)||1),d=(kn.x-xl)*fw,g=Math.atan2(Math.abs(d),Math.abs(an.y-hp.y)/2)*180/Math.PI;
      if(d<0)add('joeH','Hiperextensão do joelho',g,'°',[5,10,15],'joelho para trás da linha anca–tornozelo',[I[2],I[3],I[4]])}}
  return {A}}
/* certeza: quanto as 3 leituras concordam (e se dão o mesmo nível) */
const PLIM={cab:[2,4,6],omb:[2,4,6],bac:[2,4,6],tro:[5,10,15],joe:[3,6,10],cabA:[2.5,4.5,6.5],ombA:[3,5,7],joeH:[5,10,15]};
function poseCerteza(k,D,A){const R=(D.runs||[]).map(lm=>(poseMedir(k,{lm,w:D.w,h:D.h}).A||[]));
  A.forEach(a=>{const vs=R.map(r=>{const z=r.find(q=>q.id===a.id);return z?z.val:null}).filter(v=>v!=null),c=PLIM[a.id]||[2,4,6];
    if(vs.length<2){a.cert=1;a.var=null;return}const sp=Math.max(...vs)-Math.min(...vs),lv=new Set(vs.map(v=>nivelP(v,c)));a.var=+sp.toFixed(1);
    a.cert=sp<=c[0]/2&&lv.size===1?2:sp<=c[0]?1:0})}
const PCER=['Baixa','Média','Alta'];

/* ---------- o que fazer: foco e exercícios, sempre opcionais para o treinador ---------- */
const PCOR={
  cab:{foco:'Equilíbrio cervical',ex:[['Inclinação lateral do pescoço, suave, para o lado mais alto','2 × 30 s'],['Retração do queixo (encostado à parede)','2 × 10, 5 s']],ref:'Mobilidade suave; a inclinação ligeira é comum.'},
  omb:{foco:'Simetria dos ombros',ex:[['Remada unilateral com halter, começando pelo lado mais fraco','2–3 × 10–12 por lado'],['Encolhimento só do lado do ombro mais baixo','2 × 12'],['Alongamento do trapézio superior do lado mais alto','2 × 30 s']],ref:'Trabalho unilateral com as mesmas repetições nos dois lados.'},
  bac:{foco:'Estabilidade da bacia',ex:[['Prancha lateral, dos dois lados','2–3 × 20–30 s'],['Abdução da anca deitado de lado','2 × 12–15 por lado'],['Step-up ou búlgaro, começando pelo lado mais fraco','2–3 × 8–10 por lado']],ref:'Se acentuada, confirmar diferença de comprimento das pernas com fisioterapeuta.'},
  tro:{foco:'Alinhamento do tronco',ex:[['Prancha lateral, dos dois lados','2–3 × 20–30 s'],['Transporte unilateral de peso (farmer walk de um lado)','2 × 20 m por lado'],['Rotação torácica deitado de lado','2 × 8 por lado']],ref:'Se moderada ou acentuada, fazer o teste de Adams (flexão do tronco à frente) e, se houver gibosidade, encaminhar.'},
  joe:{foco:'Controlo dos joelhos',ex:[['Agachamento com elástico acima dos joelhos','2–3 × 10–12'],['Descida controlada do degrau (step-down)','2 × 8 por lado'],['Abdução da anca com elástico','2 × 15 por lado']],ref:'Joelho alinhado com o 2.º dedo do pé em todos os exercícios de pernas.'},
  cabA:{foco:'Postura da cabeça e do pescoço',ex:[['Retração do queixo (encostado à parede)','2–3 × 10, 5 s'],['Face pull com elástico ou polia','2–3 × 12–15'],['Extensão torácica no rolo','1–2 min']],ref:'Flexores profundos do pescoço e força escapular melhoram a posição da cabeça (Sheikhhoseini et al., 2018, meta-análise).'},
  ombA:{foco:'Alinhamento do tronco de lado',ex:[['Remada sentada ou com elástico, a apertar as omoplatas','2–3 × 12'],['Alongamento do peitoral na porta','2 × 30 s'],['Prancha frontal com bacia neutra','2–3 × 20–40 s']],ref:'Força dos músculos das costas e consciência da posição em pé.'},
  joeH:{foco:'Controlo do joelho em pé',ex:[['Peso morto romeno ou mesa flexora','2–3 × 10–12'],['Equilíbrio num pé com o joelho ligeiramente desbloqueado','2 × 30 s por lado'],['Agachamento parcial lento','2 × 10']],ref:'Em pé e nos exercícios, joelhos “desbloqueados”, sem os empurrar para trás.'}};
const posAtivos=x=>{const P=x&&x.postura;return P&&P.A?P.A.filter(a=>a.on&&a.lvl>=1).sort((a,b)=>b.lvl-a.lvl):[]};
function posFoco(x){const A=posAtivos(x),vis=new Set(),F=[];A.forEach(a=>{if(!vis.has(a.id)&&PCOR[a.id]){vis.add(a.id);F.push({a,...PCOR[a.id]})}});return F}
const posAnterior=x=>LIST.filter(z=>String(z.nome).toLowerCase()===String(x.nome).toLowerCase()&&z.data<x.data&&z.postura&&z.postura.A).sort((a,b)=>a.data<b.data?1:-1)[0];

/* ---------- interface na secção Fotos ---------- */
$('fotos').insertAdjacentHTML('afterend',`<div class="posW" id="posW" hidden><div class="posH"><div><b>Análise postural</b><small id="posSub">Deteção automática dos pontos do corpo nas fotos, feita neste aparelho.</small></div><button type="button" class="posB" id="posGo">Analisar postura</button></div><div id="posRes"></div></div>`);
function posUI(){const w=$('posW');if(!w)return;const tem=POSES.some(([k])=>FOTOS[k]);w.hidden=!tem&&!POST;if(w.hidden)return;R.postura=POST||null;
  const st=POST&&POSES.some(([k])=>FOTOS[k]&&POST.fotos&&POST.fotos[k]&&POST.fotos[k].id!==FOTOS[k]||FOTOS[k]&&!(POST.fotos||{})[k]);
  $('posGo').textContent=POST?(st?'Analisar de novo (há fotos novas)':'Analisar de novo'):'Analisar postura';$('posGo').classList.toggle('on',!POST||st);
  if(!POST){posUI.h='';$('posRes').innerHTML='<p class="posN">Tira as fotos de corpo inteiro, de pé, descalço, braços ao lado do corpo, câmara à altura da anca e direita (sem inclinar). Depois toca em <b>Analisar postura</b>: medimos ombros, bacia, cabeça, tronco e joelhos.</p>';return}
  const ant=posAnterior(R),va=(a)=>{const o=ant&&ant.postura.A.find(z=>z.id===a.id&&z.foto===a.foto);return o?`<small class="posAnt">antes ${String(o.val).replace('.',',')}${o.un}</small>`:''};
  const fotos=POSES.filter(([k])=>POST.fotos&&POST.fotos[k]);
  const html=`<div class="posG">${fotos.map(([k,l])=>{const F=POST.fotos[k];return `<figure class="posF"><div class="posI" data-pk="${k}"><img alt="${l}">${F.erro?'':posSVG(k)}</div><figcaption>${l}${F.erro?`<em>${esc(F.erro)}</em>`:''}</figcaption></figure>`}).join('')}</div>
  ${POST.A.length?`<table class="posT"><thead><tr><th>O que medimos</th><th>Medida</th><th>Nível</th><th>Certeza</th><th></th></tr></thead><tbody>${POST.A.map((a,i)=>`<tr class="${a.lvl&&!a.on?'pend':''}"><td><b>${esc(a.nome)}</b><small>${POSES.find(z=>z[0]===a.foto)[1]}${a.dir?' · '+esc(a.dir):''}</small></td><td>${String(a.val).replace('.',',')}${a.un}${va(a)}</td><td><span class="posL ${PCLS[a.lvl]}">${PNIV[a.lvl]}</span></td><td>${a.cert==null?'<small class="posAnt">–</small>':`<span class="posK k${a.cert}" title="Diferença entre as 3 leituras: ${String(a.var??'–').replace('.',',')}${a.un}">${PCER[a.cert]}</span>`}</td><td>${a.lvl?`<label class="posC" title="Marca depois de confirmares com o cliente à frente (roupa, pose e câmara podem enganar)"><input type="checkbox" data-pi="${i}"${a.on?' checked':''}> ${a.on?'confirmado':'confirmo'}</label>`:'<small class="posAnt">nada a confirmar</small>'}</td></tr>`).join('')}</tbody></table>
  ${POST.A.some(a=>a.lvl&&!a.on&&a.cert===2)?`<button type="button" class="posB2" id="posOkAlta">Confirmar os de certeza alta (${POST.A.filter(a=>a.lvl&&!a.on&&a.cert===2).length})</button>`:''}`:''}
  ${posFoco(R).length?`<div class="posFo"><b>O que vai para o plano</b>${posFoco(R).map(f=>`<p><span class="posL ${PCLS[f.a.lvl]}">${PNIV[f.a.lvl]}</span> <b>${esc(f.foco)}</b>: ${f.ex.map(e=>esc(e[0])+' ('+e[1]+')').join('; ')}.${f.a.lvl===3?' <em>Acentuada: confirma presencialmente e considera encaminhar para fisioterapeuta.</em>':''}</p>`).join('')}</div>`:POST.A.some(a=>a.lvl&&!a.on)?`<p class="posN">${POST.A.filter(a=>a.lvl&&!a.on).length} achado(s) por confirmar: só entram no plano e no relatório do cliente depois de os confirmares.</p>`:POST.A.length?'<p class="posN ok">Sem assimetrias relevantes.</p>':''}
  <p class="posN">Cada foto é lida 3 vezes (original, espelhada e com margem): usamos a mediana e a certeza mostra quanto as leituras concordam. Com as mesmas fotos, o resultado é sempre igual. Níveis pelo erro de medição da fotogrametria (cerca de 1–2°) e pela linha de prumo (Kendall). É uma triagem para orientar o treino, não um diagnóstico: pequenas assimetrias são comuns e a postura parada por si só pouco prevê dor (Swain et al., 2020). Confirma cada achado com o cliente à frente: só os confirmados vão para o plano e para o relatório do cliente.</p>`;
  if(posUI.h===html&&$('posRes').firstChild)return;posUI.h=html;$('posRes').innerHTML=html;
  fotos.forEach(async([k])=>{const im=$('posRes').querySelector(`[data-pk="${k}"] img`);if(im){const u=await fotoData(FOTOS[k]||POST.fotos[k].id);if(u)im.src=u}})}
function posSVG(k){const F=POST.fotos[k];if(!F||!F.lm)return '';const L=F.lm,ar=F.h/F.w,X=i=>L[i][0]*100,Y=i=>L[i][1]*100*ar,ln=(a,b,c)=>L[a]&&L[b]?`<line x1="${X(a)}" y1="${Y(a)}" x2="${X(b)}" y2="${Y(b)}" class="${c}"/>`:'';
  const A=POST.A.filter(a=>a.foto===k&&(a.on||!a.lvl)),cl=id=>{const a=A.find(z=>z.id===id);return a?'l'+PCLS[a.lvl]:'lbase'};let s='';
  if(k!=='lado'){s+=ln(7,8,cl('cab'))+ln(11,12,cl('omb'))+ln(23,24,cl('bac'));const mx=(L[27][0]+L[28][0])/2*100;s+=`<line x1="${mx}" y1="0" x2="${mx}" y2="${100*ar}" class="lprumo"/>`;if(k==='frente')s+=ln(23,25,cl('joe'))+ln(25,27,cl('joe'))+ln(24,26,cl('joe'))+ln(26,28,cl('joe'))}
  else{const sE=[7,11,23,25,27].reduce((q,i)=>q+L[i][2],0),sD=[8,12,24,26,28].reduce((q,i)=>q+L[i][2],0),I=sE>=sD?[7,11,23,25,27]:[8,12,24,26,28],ax=L[I[4]][0]*100;
    s+=`<line x1="${ax}" y1="0" x2="${ax}" y2="${100*ar}" class="lprumo"/>`+ln(I[0],I[1],cl('cabA'))+ln(I[1],I[2],cl('ombA'))+ln(I[2],I[3],cl('joeH'))+ln(I[3],I[4],cl('joeH'))}
  const P=k==='lado'?[0,7,8,11,12,23,24,25,26,27,28]:[7,8,11,12,23,24,25,26,27,28];s+=P.filter(i=>L[i][2]>=.4).map(i=>`<circle cx="${X(i)}" cy="${Y(i)}" r="1.1"/>`).join('');
  return `<svg viewBox="0 0 100 ${100*ar}" preserveAspectRatio="none">${s}</svg>`}
$('posW').addEventListener('change',e=>{const i=e.target.dataset.pi;if(i==null||!POST)return;POST.A[+i].on=e.target.checked;sujo=true;calc();try{guardarRascunho()}catch(x){}});
$('posW').addEventListener('click',e=>{if(e.target.id!=='posOkAlta'||!POST)return;POST.A.forEach(a=>{if(a.lvl&&a.cert===2)a.on=true});sujo=true;calc();try{guardarRascunho()}catch(x){}say('Confirmados os achados de certeza alta. Revê os outros com o cliente à frente.')});
$('posGo').onclick=async()=>{const b=$('posGo'),ks=POSES.filter(([k])=>FOTOS[k]);if(!ks.length){say('Tira primeiro pelo menos uma foto.');return}
  b.disabled=true;const t0=b.textContent;b.textContent='A preparar a análise…';
  try{const N={data:today(),ver:'MediaPipe Pose (full) · 3 leituras',fotos:{},A:[]},ant=POST;
    for(const [k,l] of ks){b.textContent=`A analisar: ${l.toLowerCase()}…`;const u=await fotoData(FOTOS[k]);if(!u){N.fotos[k]={id:FOTOS[k],erro:'Não foi possível abrir a foto.'};continue}
      const D=await poseDetetar(u),M=poseMedir(k,D);if(M.A)poseCerteza(k,D,M.A);N.fotos[k]={id:FOTOS[k],w:D.w,h:D.h,lm:D.lm,erro:M.erro||''};(M.A||[]).forEach(a=>{const o=ant&&ant.A&&ant.A.find(z=>z.id===a.id&&z.foto===a.foto&&ant.fotos[a.foto]&&ant.fotos[a.foto].id===FOTOS[a.foto]);if(o)a.on=o.on;N.A.push(a)})}
    POST=N;sujo=true;calc();try{guardarRascunho()}catch(x){}acesso('Analisou a postura nas fotos',R.nome);
    const n=N.A.filter(a=>a.lvl>=1).length,ig=ant&&ant.A&&N.A.length===ant.A.length&&N.A.every(a=>{const o=ant.A.find(z=>z.id===a.id&&z.foto===a.foto);return o&&o.val===a.val});
    say(ig?'Mesmas fotos, mesmo resultado: nada mudou.':n?`Análise feita: ${n} assimetria${n>1?'s':''} por confirmar.`:'Análise feita: sem assimetrias relevantes.');$('posW').scrollIntoView({behavior:'smooth',block:'start'})}
  catch(e){say(/lib|Failed|network|fetch/i.test(String(e&&e.message||e))?'Sem ligação para carregar o detetor de postura. Liga a internet uma vez e tenta de novo.':'Não foi possível analisar neste aparelho ('+String(e&&e.message||e).slice(0,60)+').')}
  finally{b.disabled=false;if(b.textContent.startsWith('A '))b.textContent=t0;posUI()}};
{const _c=calc;calc=function(){const r=_c.apply(this,arguments);try{posUI()}catch(e){}return r}}
LP.on('registo:antes',x=>{POST=x&&x.postura||null});
{const _rv=reavaliar;reavaliar=function(x){const r=_rv.apply(this,arguments);POST=null;try{posUI()}catch(e){}return r}}
{const _l=limparTudo;limparTudo=function(){POST=null;return _l.apply(this,arguments)}}

/* ---------- plano de treino ---------- */
{const _pg=planoGerar;planoGerar=function(ov){const p=_pg.apply(this,arguments);try{const F=posFoco(R);p.post=F;if(F.length){
  F.forEach(f=>{p.W.push([`Correção postural: ${f.foco.toLowerCase()}`,`análise das fotos (${PNIV[f.a.lvl].toLowerCase()}: ${f.a.dir})`])});
  const zz={cabA:'coluna torácica',ombA:'coluna torácica',tro:'coluna torácica',bac:'anca',joe:'anca'};F.filter(f=>f.a.lvl>=2&&zz[f.a.id]).forEach(f=>{if(!p.mb.includes(zz[f.a.id]))p.mb.push(zz[f.a.id])});
  F.filter(f=>f.a.lvl===3).forEach(f=>p.cuid.push(`Assimetria acentuada (${f.a.nome.toLowerCase()}: ${f.a.dir}): confirmar presencialmente${f.a.id==='tro'||f.a.id==='omb'?' (teste de Adams)':''} e considerar avaliação por fisioterapeuta antes de cargas pesadas unilaterais.`));
  p.cuid.push(`Correção postural no aquecimento ou no fim de cada treino: ${F.map(f=>f.foco.toLowerCase()).join(', ')}.`)}}catch(e){p.post=[]}return p}}
{const _ph=planoHTML;planoHTML=function(p){let h=_ph.apply(this,arguments);if(p.post&&p.post.length){const sec=`<h4>Correção postural <i>no aquecimento ou no fim, 3–4 vezes por semana</i></h4><table class="plt"><tr><th>Exercício</th><th>Séries</th></tr>${p.post.map(f=>f.ex.map((e,i)=>`<tr><td><b>${esc(e[0])}</b>${i===0?`<small>${esc(f.foco)} · ${PNIV[f.a.lvl].toLowerCase()} (${esc(f.a.dir)}). ${esc(f.ref)}</small>`:''}</td><td>${e[1]}</td></tr>`).join('')).join('')}</table>`;
  h=h.includes('<h4>Volume semanal por músculo</h4>')?h.replace('<h4>Volume semanal por músculo</h4>',sec+'<h4>Volume semanal por músculo</h4>'):h+sec}return h}}
{const _pp=planoPayload;planoPayload=function(p){const o=_pp.apply(this,arguments);if(p.post&&p.post.length)o.descricao+=` Correção postural (aquecimento ou fim, 3–4x/semana): ${p.post.map(f=>`${f.foco}: ${f.ex.map(e=>e[0]+' '+e[1]).join('; ')}`).join(' | ')}.`;return o}}

/* ---------- relatórios ---------- */
function posPDFTec(x,H,P,T){const P0=x.postura;if(!P0||!P0.A||!P0.A.length)return;const ant=posAnterior(x);
  H('Análise postural (fotografias)');
  T(['Medida','Foto','Valor','Nível','Observação'],P0.A.map(a=>{const o=ant&&ant.postura.A.find(z=>z.id===a.id&&z.foto===a.foto);return [a.nome,POSES.find(z=>z[0]===a.foto)[1],`${String(a.val).replace('.',',')}${a.un}${o?` (antes ${String(o.val).replace('.',',')}${o.un})`:''}`,a.on||!a.lvl?PNIV[a.lvl]:'Por confirmar',a.dir||'–']}));
  const F=posFoco(x);if(F.length){P('Foco no plano: '+F.map(f=>`${f.foco} (${f.ex.map(e=>e[0].toLowerCase()).join('; ')})`).join(' · '),{fs:8.5})}
  P(`Deteção automática (MediaPipe Pose) confirmada pelo avaliador. Níveis: erro da fotogrametria ~1–2° (Ferreira et al., 2010; 2011) e linha de prumo (Kendall et al., 2005). Triagem, não diagnóstico; a postura estática pouco prevê dor (Swain et al., 2020).`,{fs:7.5,c:[120,120,120]})}
async function posPDFCli(x,o){const P0=x.postura;if(!P0||!P0.A||!P0.A.length)return;const {doc,H,P,room,M,CW}=o,F=posFoco(x),ant=posAnterior(x);
  const ks=POSES.filter(([k])=>P0.fotos&&P0.fotos[k]&&P0.fotos[k].lm&&x.fotos&&x.fotos[k]&&x.cons&&x.cons.fotos);
  if(ks.length){const cols=ks.length,cw=Math.min(52,(CW-(cols-1)*5)/cols);let ih=0;const imgs=[];for(const [k,l] of ks){const u=await fotoData(x.fotos[k]);imgs.push([k,l,u]);const F0=P0.fotos[k];ih=Math.max(ih,cw*F0.h/F0.w)}
    room(ih+34);H('A tua postura');const y0=o.y;imgs.forEach(([k,l,u],q)=>{const F0=P0.fotos[k],x0=M+q*(cw+5),hh=cw*F0.h/F0.w,L=F0.lm,X=i=>x0+L[i][0]*cw,Y=i=>y0+L[i][1]*hh;
      try{if(u)doc.addImage(u,'JPEG',x0,y0,cw,hh)}catch(e){}
      const A=P0.A.filter(a=>a.foto===k&&(a.on||!a.lvl)),cor=id=>{const a=A.find(z=>z.id===id);return a?[[76,187,127],[214,170,74],[224,140,60],[214,90,80]][a.lvl]:[226,196,133]};
      const ln=(a,b,id)=>{doc.setDrawColor(...cor(id));doc.setLineWidth(.6);doc.line(X(a),Y(a),X(b),Y(b))};
      if(k!=='lado'){ln(11,12,'omb');ln(23,24,'bac');if(L[7][2]>.4&&L[8][2]>.4)ln(7,8,'cab')}else{const sE=[7,11,23].reduce((s,i)=>s+L[i][2],0),sD=[8,12,24].reduce((s,i)=>s+L[i][2],0),I=sE>=sD?[7,11,23,25,27]:[8,12,24,26,28];ln(I[0],I[1],'cabA');ln(I[1],I[2],'ombA');ln(I[2],I[3],'joeH');ln(I[3],I[4],'joeH')}
      doc.setFont('helvetica','bold');doc.setFontSize(8);doc.setTextColor(90,90,90);doc.text(W(l),x0,y0+hh+4)});o.y=y0+ih+7}
  if(!ks.length){room(40);H('A tua postura')}
  const A=P0.A.filter(a=>a.on||!a.lvl);
  doc.autoTable({startY:o.y,head:[['O que medimos','Hoje',ant?'Antes':'','Nível']].map(r=>r.map(W)),body:A.map(a=>{const p=ant&&ant.postura.A.find(z=>z.id===a.id&&z.foto===a.foto);return [W(a.nome+(a.dir?' ('+a.dir+')':'')),`${String(a.val).replace('.',',')}${a.un}`,p?`${String(p.val).replace('.',',')}${p.un}`:'',W(PNIV[a.lvl])]}),
    theme:'plain',margin:{left:M,right:M},styles:{font:'helvetica',fontSize:9,cellPadding:1.6,textColor:[50,50,50]},headStyles:{fontStyle:'bold',textColor:[110,110,110]},
    didParseCell:d=>{if(d.section==='body'&&d.column.index===3){const l=A[d.row.index].lvl;d.cell.styles.textColor=[[60,150,100],[170,130,40],[200,110,40],[190,70,60]][l];d.cell.styles.fontStyle='bold'}}});
  o.y=doc.lastAutoTable.finalY+3;
  if(F.length){P('O que vamos fazer: '+F.map(f=>`${f.foco.toLowerCase()} (${f.ex.slice(0,2).map(e=>e[0].toLowerCase()).join(' e ')})`).join('; ')+'. Estes exercícios entram no aquecimento ou no fim dos teus treinos.')}
  else P('Sem assimetrias relevantes: vamos manter o equilíbrio com treino dos dois lados por igual.');
  P('Pequenas diferenças entre lados são normais e comuns. Medimos para equilibrar o treino, não para diagnosticar.',{fs:8.5,c:[120,120,120]})}
function posSnap(x){const A=posAtivos(x);if(!x.postura||!x.postura.A||!x.postura.A.length)return null;return {A:A.map(a=>({nome:a.nome,dir:a.dir,lvl:a.lvl,txt:PNIV[a.lvl]})),foco:posFoco(x).map(f=>({foco:f.foco,ex:f.ex.slice(0,2).map(e=>e[0])})),ok:!A.length}}
window.__lpPose={detetar:poseDetetar,medir:poseMedir};
