/* v27: avaliação guiada — próximo passo em falta */
function irPara(id){const el=$(id);if(!el)return;const sec=el.closest('section.card');if(sec&&sec.classList.contains('fold'))sec.classList.remove('fold');const op=el.closest('.op');if(op&&sec&&!op.classList.contains('tem'))maisSec(sec,true);
  el.scrollIntoView({behavior:'smooth',block:'center'});const box=el.closest('label,.f,.seg,.consent,div')||el;box.classList.remove('pulse');void box.offsetWidth;box.classList.add('pulse');setTimeout(()=>{try{el.focus({preventScroll:true})}catch(e){}},450)}

/* v40: um passo de cada vez em todos os aparelhos ("passo"); no computador, com os resultados ao lado e sem deslizar a página ("cockpit") */
const cockPref=()=>{try{return localStorage.getItem('lp-cockpit')!=='0'}catch(e){return true}};
const cockOK=()=>cockPref()&&innerWidth>=1100&&innerHeight>=620&&!document.body.classList.contains('cli');
const essen=()=>document.body.classList.contains('ess');
const caminho=()=>SECS.filter(id=>!essen()||!OPCS.includes(id)||id===ATIVA);
function pintaPasso(){const P=document.body.classList.contains('passo');SECS.forEach(x=>{const e=$(x);e.classList.toggle('cpOn',P&&x===ATIVA);if(P&&x===ATIVA)e.classList.remove('fold')});
  document.body.classList.toggle('noFim',P&&ATIVA!=='sec-fim');const C=caminho(),k=C.indexOf(ATIVA),nx=C[k+1];
  $('bAnt').hidden=!P;$('bAnt').disabled=k<=0;$('bSeg').hidden=!P||!nx;$('bSeg').innerHTML=nx?`<span>Seguinte<em>: ${SECN[nx]}</em></span> ›`:'';$('bSave').classList.toggle('pri',!P||!nx);if(ATIVA==='sec-fim')fimUI();barraUI()}
function secAtiva(id){if(!SECS.includes(id))return;const ant=ATIVA;ATIVA=id;LP.emit('sec:ativa',id,ant);avisado='';navUI();pintaPasso();const w=$('etS').querySelector('.on');if(w)$('etS').scrollLeft=w.offsetLeft-$('etS').offsetLeft-20;
  if(document.body.classList.contains('passo')){const col=$(id).parentElement;col.scrollTop=0;if(!document.body.classList.contains('cockpit'))scrollTo(0,0);$(id).classList.remove('cpIn');void $(id).offsetWidth;$(id).classList.add('cpIn')}}
/* um único "seguinte": avisa uma vez do que falta e deixa avançar ao segundo toque */
let avisado='';
function anda(d){const C=caminho(),k=C.indexOf(ATIVA),nx=C[k+d];if(!nx)return;
  if(d>0&&!DEMO){const F=faltaEm(ATIVA);if(F.length&&avisado!==ATIVA){irPara(F[0][0]);avisado=ATIVA;say(`Falta: ${F.map(f=>f[1]).join(', ')}. Toca outra vez em Seguinte para avançar mesmo assim.`);return}}
  secAtiva(nx)}
$('bSeg').onclick=()=>anda(1);$('bAnt').onclick=()=>anda(-1);
function cockpit(){const cli=document.body.classList.contains('cli'),on=cockOK(),P=cockPref()&&!cli;document.body.classList.toggle('cockpit',on);document.body.classList.toggle('passo',P);
  if(on){const m=document.querySelector('main'),top=m.getBoundingClientRect().top+scrollY,ab=document.querySelector('.abar'),h=ab?ab.offsetHeight:0;
    document.documentElement.style.setProperty('--cpH',Math.max(360,innerHeight-top-h-14)+'px')}
  pintaPasso();$('bVista').textContent=cockPref()?'Ver tudo seguido':'Ver um passo de cada vez'}
$('bVista').addEventListener('click',()=>{try{localStorage.setItem('lp-cockpit',cockPref()?'0':'1')}catch(e){}cockpit();scrollTo(0,0)});
addEventListener('resize',()=>{clearTimeout(cockpit.t);cockpit.t=setTimeout(cockpit,120)});
document.addEventListener('fullscreenchange',()=>setTimeout(cockpit,200));
addEventListener('keydown',e=>{if(!document.body.classList.contains('passo')||!e.altKey)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();anda(e.key==='ArrowRight'?1:-1)}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-irs]');if(b){irSec(b.dataset.irs);if(b.dataset.irc)setTimeout(()=>irPara(b.dataset.irc),80)}});
{const _v=view;view=function(v){_v(v);setTimeout(cockpit,0)}}
{const _ir=irPara;irPara=function(id){const el=$(id),sec=el&&el.closest('section.card');if(sec&&document.body.classList.contains('passo')&&sec.id!==ATIVA)secAtiva(sec.id);setTimeout(()=>_ir(id),60)}}
LP.on('registo:aberto',()=>setTimeout(()=>{cockpit();secAtiva(SECS[0])},0));
{const _lt=limparTudo;limparTudo=function(){const r=_lt();setTimeout(()=>{cockpit();secAtiva(SECS[0])},0);return r}}
setTimeout(cockpit,0);setTimeout(cockpit,800);
/* essencial / completo */
{const L=[$('email').closest('.f'),$('bImpPC').parentElement,document.querySelector('.mpBox'),document.querySelector('.ipaq'),document.querySelector('.medBar'),$('anca').closest('.f'),$('per_braco').closest('.grid').previousElementSibling,$('per_braco').closest('.grid'),document.querySelector('.impBar'),document.querySelector('.isakBar'),$('chips')];L.forEach(e=>e.classList.add('op'));
 const N={'sec-cli':'meta pessoal e ciclo, e-mail, importar histórico','sec-vida':'obstáculos, atividade da semana','sec-pq':'documentos e parecer do médico','sec-ant':'anca e outros perímetros','sec-comp':'importar pesagem, medição repetida','testes':'todos os outros testes'};
 Object.entries(N).forEach(([id,t])=>{const b=document.createElement('button');b.type='button';b.className='maisB';b.dataset.t=t;b.innerHTML=`+ Mais opções <small>${t}</small>`;b.onclick=()=>maisSec($(id),!$(id).classList.contains('mais'));const nx=$(id).querySelector('.nxt');$(id).insertBefore(b,nx)})}
function maisSec(sec,on){sec.classList.toggle('mais',on);const b=sec.querySelector('.maisB');if(b)b.innerHTML=on?'− Mostrar só o essencial':`+ Mais opções <small>${b.dataset.t}</small>`}
function aplicaModo(){let m='ess',a='1';try{m=localStorage.getItem('lp-modo')||'ess';a=localStorage.getItem('lp-ajuda')||'1'}catch(e){}document.body.classList.toggle('ess',m!=='full');$('etH').hidden=a==='0';document.querySelectorAll('[data-modo]').forEach(b=>b.setAttribute('aria-checked',(b.dataset.modo==='full')===(m==='full')));pintaPasso()}
document.querySelector('.etM').addEventListener('click',e=>{const b=e.target.closest('[data-modo]');if(!b)return;try{localStorage.setItem('lp-modo',b.dataset.modo)}catch(x){}SECS.forEach(id=>maisSec($(id),false));aplicaModo();say(b.dataset.modo==='full'?'Completo: todos os campos e passos à vista.':'Essencial: só o indispensável. O resto fica em “Mais opções”.')});
/* última etapa: o que falta e a ordem de entrega */
const faltas=()=>SECS.flatMap(id=>faltaEm(id).map(f=>[id,...f]));
function fimUI(){const F=faltas(),G=F.some(f=>f[0]==='consent'||f[1]==='nome'||f[1]==='sx_m');
  const h=F.length?`<div class="fimL ${G?'bad':''}"><b>${F.length===1?'Falta 1 ponto essencial':`Faltam ${F.length} pontos essenciais`}</b><div>${F.map(([s,c,t])=>`<button type="button" data-irs="${s}" data-irc="${c}">${t}</button>`).join('')}</div></div>`:'<div class="fimL ok"><b>✓ Tudo o que é essencial está preenchido.</b></div>';
  if(fimUI.h!==h){fimUI.h=h;$('fimF').innerHTML=h}$('fimD').innerHTML=`Próxima avaliação sugerida: <b>${dPT(R.reav||addDays(R.data||today(),56))}</b>. Depois de guardares, marcas em Clientes.`}
$('bFimG').onclick=$('bSave2').onclick=()=>$('bSave').click();
/* exemplo: à parte, nunca guardado */
$('bDemo').onclick=()=>{limparTudo();DEMO=true;const V={nome:'Cliente exemplo',nasc:'1988-03-15',peso:84,altura:178,cintura:92,anca:100,pas:124,pad:78,fcr:66,p_peito:14,p_abdominal:24,p_coxa:18,t_cooper:2200,t_flex:20,t_sr:27,obj:'Perda de gordura',ad_exp:'parou',ad_dias:'3',ad_min:'45',ad_loc:'gin',ad_dor:'nada',ad_conf:'7'};
  Object.entries(V).forEach(([k,v])=>$(k).value=v);$('sx_m').checked=true;PQR=PARQ.map(()=>false);calc();demoUI();scrollTo(0,0)};
$('demoX').onclick=()=>{limparTudo();demoUI();$('nome').focus()};
function demoUI(){$('demoB').hidden=!DEMO;$('demoP').hidden=DEMO||!!$('nome').value.trim()}
function barraUI(){const st=secEst(),fs={'ok':'✓ completo','warn':'atenção','bad':'por resolver','':'por preencher'};
  SECS.forEach(id=>{const f=$(id).querySelector('.fs');if(f){const c=st[id]||'';f.className='fs '+c;f.textContent='· '+fs[c]}});
  const F=faltas(),e=etapaDe(ATIVA),P=document.body.classList.contains('passo');
  /* v60: durante as etapas conta só o que falta na etapa atual; o total fica para Entregar */
  const loc=P&&e>=0&&e<4,FE=loc?F.filter(f=>ETAPAS[e][1].includes(f[0])):F;
  $('asum').innerHTML=`<span><small>${P?`Etapa ${e+1} de 5${loc?' · '+ETAPAS[e][0]:''}`:'Avaliação'}</small><b>${FE.length?`${FE.length} em falta`:loc?'✓ Etapa feita':'✓ Completa'}</b></span>`;
  $('asum').title=F.length?`${F.length===1?'Falta 1 ponto essencial':`Faltam ${F.length} pontos essenciais`} na avaliação toda: vê a lista em Entregar.`:'Tudo o que é essencial está preenchido.';demoUI();if(ATIVA==='sec-fim'||!P)fimUI();
  const L=new Map();LIST.forEach(x=>{const k=String(x.nome).toLowerCase(),c=L.get(k);if(!c||x.data>c.data)L.set(k,x)});
  const hoje=today(),atr=[...L.values()].filter(x=>(x.reav||addDays(x.data,56))<hoje).length;$('tClN').textContent=atr;$('tClN').classList.toggle('on',atr>0);$('tClN').title=atr+' reavaliação(ões) em atraso';LP.emit('barra');
}
const _nav=navUI;navUI=function(){_nav();barraUI()};
const _hist=hist;hist=function(){_hist();barraUI();if(document.body.classList.contains('cli'))$('cliEmpty').hidden=LIST.length>0};
navUI();aplicaModo();

/* ---------- v18: anel de composição e números animados ---------- */
(function(){
  const h=document.querySelector('.hero>div');if(!h)return;
  h.insertAdjacentHTML('beforeend','<svg class="ring" viewBox="0 0 100 100" role="img" aria-label="Composição corporal"><defs><linearGradient id="lxg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8d29e"/><stop offset="1" stop-color="#b48d52"/></linearGradient></defs><circle class="tr" cx="50" cy="50" r="42"/><circle class="mm" cx="50" cy="50" r="42" transform="rotate(-90 50 50)" stroke-dasharray="0 264"/><text x="50" y="46">MAGRA</text><text class="rv" x="50" y="64" id="ringV">–</text></svg>');
  const C=2*Math.PI*42,mm=h.querySelector('.mm'),rv=h.querySelector('#ringV');
  const ring=()=>{const m=parseFloat(String($('hMg').dataset.v??$('hMg').textContent).replace(',','.'));const ok=isFinite(m)&&m>0&&m<70;
    mm.setAttribute('stroke-dasharray',ok?`${(C*(100-m)/100).toFixed(1)} ${C.toFixed(1)}`:`0 ${C.toFixed(1)}`);rv.textContent=ok?(100-m).toFixed(1).replace('.',',')+'%':'–'};
  const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const num=/^(-?\d[\d.,]*)(.*)$/,pf=x=>parseFloat(x.replace(/\./g,'').replace(',','.'));
  const anim=el=>{let shown=el.textContent,mine=null,raf=0;
    new MutationObserver(()=>{const t=el.textContent;if(t===mine)return;el.dataset.v=t;if(el.id==='hMg')ring();
      const m=t.match(num),fm=shown.match(num);cancelAnimationFrame(raf);
      if(!m||!fm||RM){shown=t;mine=null;return}const to=pf(m[1]),fr=pf(fm[1]);if(!isFinite(to)||!isFinite(fr)||fr===to){shown=t;mine=null;return}
      const dec=(m[1].split(',')[1]||'').length,suf=m[2],t0=performance.now(),D=650;
      const step=n=>{const k=Math.min(1,(n-t0)/D),e=1-Math.pow(1-k,3);const txt=k<1?(fr+(to-fr)*e).toFixed(dec).replace('.',',')+suf:t;mine=txt;shown=txt;el.textContent=txt;if(k<1)raf=requestAnimationFrame(step)};
      raf=requestAnimationFrame(step)}).observe(el,{childList:true,characterData:true,subtree:true});};
  ['hMg','hMm','hGet'].forEach(id=>$(id)&&anim($(id)));ring();
})();


