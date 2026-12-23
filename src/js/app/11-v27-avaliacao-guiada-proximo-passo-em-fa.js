/* v27: avaliação guiada — próximo passo em falta */
const PASSOS=[['nome','Nome do cliente',()=>$('nome').value.trim()],['nasc','Data de nascimento',()=>$('nasc').value||$('idade').value],
 ['q1','PAR-Q+',()=>true],['cs_dados','Consentimento',()=>consOK()],['peso','Peso',()=>n('peso')!=null],['altura','Altura',()=>n('altura')!=null],
 ['cintura','Perímetro da cintura',()=>n('cintura')!=null],['anca','Perímetro da anca',()=>n('anca')!=null],
 ['m_jp3','Composição corporal',()=>R.mg!=null],['t_cooper','Pelo menos um teste',()=>R.testes&&R.testes.cats&&R.testes.cats.length>0]];
function proximo(){return PASSOS.find(([id,_,ok])=>{try{return !ok()}catch(e){return false}})}
function irPara(id){const el=$(id);if(!el)return;const sec=el.closest('section.card');if(sec&&sec.classList.contains('fold'))sec.classList.remove('fold');
  el.scrollIntoView({behavior:'smooth',block:'center'});const box=el.closest('label,.f,.seg,.consent,div')||el;box.classList.remove('pulse');void box.offsetWidth;box.classList.add('pulse');setTimeout(()=>{try{el.focus({preventScroll:true})}catch(e){}},450)}

/* v29: modo cockpit — tudo no ecrã, sem andar para cima e para baixo */
let ATIVA=SECS[0];
const cockPref=()=>{try{return localStorage.getItem('lp-cockpit')!=='0'}catch(e){return true}};
const cockOK=()=>cockPref()&&innerWidth>=1100&&innerHeight>=620&&!document.body.classList.contains('cli');
function secAtiva(id,foco){if(!SECS.includes(id))return;ATIVA=id;const B=document.body.classList.contains('cockpit');
  SECS.forEach(x=>{const e=$(x);e.classList.toggle('cpOn',x===id);if(B&&x===id)e.classList.remove('fold')});
  [...$('secnav').querySelectorAll('a')].forEach(a=>a.classList.toggle('act',a.getAttribute('href')==='#'+id));
  const a=$('secnav').querySelector(`a[href="#${id}"]`);a&&a.scrollIntoView({block:'nearest',inline:'nearest'});
  if(B){const col=$(id).parentElement;col.scrollTop=0;$(id).classList.remove('cpIn');void $(id).offsetWidth;$(id).classList.add('cpIn');cpNav()}}
function cpNav(){const k=SECS.indexOf(ATIVA);const n=$('cpNav');if(!n)return;
  n.innerHTML=`<button type="button" data-cp="-1" ${k<=0?'disabled':''}>‹ ${k>0?$(SECS[k-1]).querySelector('h2').childNodes[1]?.textContent||'Anterior':'Anterior'}</button><span>${k+1} / ${SECS.length}</span><button type="button" data-cp="1" ${k>=SECS.length-1?'disabled':''}>${k<SECS.length-1?$(SECS[k+1]).querySelector('h2').childNodes[1]?.textContent||'Seguinte':'Seguinte'} ›</button>`}
function cockpit(){const on=cockOK();document.body.classList.toggle('cockpit',on);
  if(on){const m=document.querySelector('main'),top=m.getBoundingClientRect().top+scrollY,ab=document.querySelector('.abar'),h=ab?ab.offsetHeight:0;
    document.documentElement.style.setProperty('--cpH',Math.max(360,innerHeight-top-h-14)+'px');secAtiva(ATIVA)}
  else SECS.forEach(x=>$(x).classList.remove('cpOn'));const b=$('bVista');if(b){b.textContent=cockPref()?'Ver tudo seguido':'Ver um passo de cada vez';b.hidden=innerWidth<1100}}
$('bVista').addEventListener('click',()=>{try{localStorage.setItem('lp-cockpit',cockPref()?'0':'1')}catch(e){}cockpit();scrollTo(0,0);$('bVista').closest('details').open=false});
{const col=$(SECS[0]).parentElement,n=document.createElement('div');n.id='cpNav';n.className='cpNav';col.appendChild(n);
 n.addEventListener('click',e=>{const b=e.target.closest('[data-cp]');if(!b)return;const k=SECS.indexOf(ATIVA)+(+b.dataset.cp);if(SECS[k])secAtiva(SECS[k])})}
addEventListener('resize',()=>{clearTimeout(cockpit.t);cockpit.t=setTimeout(cockpit,120)});
document.addEventListener('fullscreenchange',()=>setTimeout(cockpit,200));
addEventListener('keydown',e=>{if(!document.body.classList.contains('cockpit')||!e.altKey)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const k=SECS.indexOf(ATIVA)+(e.key==='ArrowRight'?1:-1);if(SECS[k])secAtiva(SECS[k])}});
{const _v=view;view=function(v){_v(v);setTimeout(cockpit,0)}}
{const _ir=irPara;irPara=function(id){const el=$(id),sec=el&&el.closest('section.card');if(sec&&document.body.classList.contains('cockpit'))secAtiva(sec.id);setTimeout(()=>_ir(id),60)}}
{const _ab=abrirRegisto;abrirRegisto=function(x){const r=_ab(x);setTimeout(()=>{cockpit();secAtiva(SECS[0])},0);return r}}
{const _lt=limparTudo;limparTudo=function(){const r=_lt();setTimeout(()=>{cockpit();secAtiva(SECS[0])},0);return r}}
setTimeout(cockpit,0);setTimeout(cockpit,800);
function barraUI(){
  const st={};[...$('secnav').querySelectorAll('a')].forEach(a=>st[a.getAttribute('href').slice(1)]=a.className);
  const fs={'ok':'✓ completo','warn':'atenção','bad':'por resolver','':'por preencher'};
  SECS.forEach(id=>{const f=$(id).querySelector('.fs');if(f){const c=st[id]||'';f.className='fs '+c;f.textContent='· '+fs[c]}});
  const feitas=Object.values(st).filter(c=>c==='ok').length,falta=consOK()?'':'<em class="bad">Falta consentimento</em>';
  $('asum').innerHTML=`<span><small>% MG</small><b>${R.mg!=null?f1(R.mg)+'%':'–'}</b></span><span class="opt"><small>IMC</small><b>${R.imc?f1(R.imc):'–'}</b></span><span><small>Aptidão</small><b>${R.testes&&R.testes.avg!=null?f1(R.testes.avg):'–'}</b></span><span><small>Secções</small><b>${feitas}/9</b></span>${(()=>{const p=proximo();return p?`<em class="nxt2" data-ir="${p[0]}" role="button" tabindex="0">Seguinte: ${p[1]} →</em>`:`<em class="ok opt">✓ Pronta a guardar</em>`})()}`;
  const L=new Map();LIST.forEach(x=>{const k=String(x.nome).toLowerCase(),c=L.get(k);if(!c||x.data>c.data)L.set(k,x)});
  const hoje=today(),atr=[...L.values()].filter(x=>(x.reav||addDays(x.data,56))<hoje).length;$('tClN').textContent=atr;$('tClN').classList.toggle('on',atr>0);$('tClN').title=atr+' reavaliação(ões) em atraso';
}
const _nav=navUI;navUI=function(){_nav();barraUI()};
const _hist=hist;hist=function(){_hist();barraUI();if(document.body.classList.contains('cli'))$('cliEmpty').hidden=LIST.length>0};
navUI();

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


