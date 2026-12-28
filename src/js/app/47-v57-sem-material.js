/* v57: sem material. Em cada medida e em cada teste, o avaliador diz que não tem o aparelho: o campo fica em branco e fechado,
   deixa de contar como "em falta" e a app segue para o ponto seguinte. Sem adipómetro, a composição passa para a fita (RFM).
   O que falta fica registado na avaliação e no relatório técnico, e a app lembra o teu material nas avaliações seguintes. */
const SM_G={balanca:{n:'balança',ids:['peso'],sec:'sec-ant'},estadi:{n:'estadiómetro',ids:['altura'],sec:'sec-ant'},fita:{n:'fita métrica',ids:['cintura','anca','per_braco','per_torax','per_coxa','per_gemeo'],sec:'sec-ant'},
  tensio:{n:'tensiómetro',ids:['pas','pad'],sec:'sec-pq'},adipo:{n:'adipómetro',ids:[],sec:'sec-comp'}};
const SM_K='lp-semmat';let SM={g:[],t:[]};
const smLembrar=()=>{try{localStorage.setItem(SM_K,JSON.stringify(SM))}catch(e){}};
const smPadrao=()=>{try{const o=JSON.parse(localStorage.getItem(SM_K)||'null');if(o&&Array.isArray(o.g)&&Array.isArray(o.t))return {g:o.g.filter(k=>SM_G[k]),t:o.t.filter(id=>$('d_'+id))}}catch(e){}return {g:[],t:[]}};
/* botões */
{const chip=k=>`<button type="button" class="smB" data-smg="${k}" aria-pressed="false"><span>Sem ${SM_G[k].n}</span></button>`;
 /* v60: nas medidas, um só botão que abre as três opções (menos ruído no telemóvel) */
 $('sec-ant').querySelector('.hint').insertAdjacentHTML('afterend',`<div class="smBar smFold"><button type="button" class="smB smAbre" aria-expanded="false">Falta material?</button><span class="smOps" hidden>${chip('balanca')}${chip('estadi')}${chip('fita')}</span></div>`);
 $('sec-ant').querySelector('.smAbre').onclick=e=>{const b=e.currentTarget,o=b.nextElementSibling;o.hidden=!o.hidden;b.setAttribute('aria-expanded',!o.hidden)};
 $('pas').closest('.grid').insertAdjacentHTML('beforebegin',`<div class="smBar">${chip('tensio')}</div>`);
 $('metHint').insertAdjacentHTML('beforebegin',`<div class="smBar">${chip('adipo')}</div>`);
 ALLT.forEach(t=>{const th=$('d_'+t.id)&&$('d_'+t.id).querySelector('.th');if(!th||!t.inp.length)return;
   /* v60: dentro do teste, junto às instruções, e não no título: o resumo fica limpo */
   const d=$('d_'+t.id),ref=[...d.children].find(x=>x.tagName==='DETAILS')||d.querySelector('summary');ref.insertAdjacentHTML('afterend',`<div class="smRow"><span>Sem material?</span><button type="button" class="smT" data-smt="${t.id}" aria-pressed="false">Deixar em branco</button></div>`)})}
function smAplicar(){
  for(const [k,G] of Object.entries(SM_G)){const on=SM.g.includes(k);document.querySelectorAll(`[data-smg="${k}"]`).forEach(b=>{b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.firstChild.textContent=on?`Sem ${G.n} · desfazer`:`Sem ${G.n}`});
    G.ids.forEach(id=>{const el=$(id),lb=el&&el.closest('label');if(!el)return;el.disabled=on;if(lb)lb.classList.toggle('smOff',on)})}
  const ad=SM.g.includes('adipo');document.querySelectorAll('#pregas [data-p]').forEach(l=>{if(l.dataset.p!=='bio')l.classList.toggle('smOff',ad)});
  ALLT.forEach(t=>{const d=$('d_'+t.id),b=d&&d.querySelector('.smT');if(!b)return;const on=SM.t.includes(t.id);d.classList.toggle('smOff',on);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.textContent=on?'Desfazer':'Deixar em branco';b.previousElementSibling.textContent=on?'Sem material: fica em branco.':'Sem material?';
    t.inp.forEach(([i])=>{const el=$(i);if(el)el.disabled=on});if(on){$('tag_'+t.id).textContent='Sem material';d.classList.remove('rec');if(d.dataset.sm!=='1')d.open=false}d.dataset.sm=on?'1':''});
  const fo=document.querySelector('#sec-ant .smFold');if(fo){const n=['balanca','estadi','fita'].filter(k=>SM.g.includes(k)).length,ab=fo.querySelector('.smAbre');ab.classList.toggle('on',n>0);ab.textContent=n?`Sem material · ${n}`:'Falta material?';if(n){fo.querySelector('.smOps').hidden=false;ab.setAttribute('aria-expanded',true)}}}
function smLimparCampos(ids){let mud=false;ids.forEach(id=>{const el=$(id);if(el&&el.value!==''){el.value='';mud=true}});return mud}
function smSeguinte(sec){setTimeout(()=>{try{const F=faltaEm(sec);if(F.length)irPara(F[0][0])}catch(e){}},80)}
function smTesteSeguinte(id){const ord=[...document.querySelectorAll('#tests details.test')].filter(d=>!d.hidden&&d.offsetParent);const i=ord.findIndex(d=>d.id==='d_'+id);
  const nx=ord.slice(i+1).find(d=>d.classList.contains('rec')&&!d.classList.contains('smOff')&&!d.classList.contains('tem'))||ord.slice(i+1).find(d=>!d.classList.contains('smOff'));if(nx){nx.open=true;nx.scrollIntoView({behavior:'smooth',block:'start'})}}
document.addEventListener('click',e=>{const g=e.target.closest('[data-smg]'),t=e.target.closest('[data-smt]');if(!g&&!t)return;e.preventDefault();e.stopPropagation();
  if(g){const k=g.dataset.smg,on=!SM.g.includes(k);SM.g=on?[...SM.g,k]:SM.g.filter(z=>z!==k);
    if(on)smLimparCampos(SM_G[k].ids);
    if(k==='adipo'&&on&&['jp3','jp7','dw'].includes(met())){const alvo=SM.g.includes('fita')?'m_bio':'m_rfm';$(alvo).checked=true;$(alvo).dispatchEvent(new Event('change',{bubbles:true}));say(alvo==='m_rfm'?'Sem adipómetro: a gordura passa a ser estimada pela altura e pela cintura (RFM).':'Sem adipómetro nem fita: usa a bioimpedância, se houver, ou deixa a composição em branco.')}
    smLembrar();sujo=true;calc();if(on){say(`Sem ${SM_G[k].n}: fica em branco e não conta como em falta. A app lembra-se para as próximas avaliações.`);smSeguinte(SM_G[k].sec)}return}
  const id=t.dataset.smt,on=!SM.t.includes(id),T=ALLT.find(z=>z.id===id),d=$('d_'+id);SM.t=on?[...SM.t,id]:SM.t.filter(z=>z!==id);
  if(on){smLimparCampos(T.inp.map(i=>i[0]));d.open=false}smLembrar();sujo=true;calc();if(on){say(`${T.nome}: sem material, fica em branco.`);smTesteSeguinte(id)}},true);
/* contas: o que não se pode medir não está "em falta" */
{const _f=faltaEm;faltaEm=function(id){let F=_f.apply(this,arguments);
   const fora=new Set(SM.g.flatMap(k=>SM_G[k].ids));F=F.filter(([c])=>!fora.has(c));
   if(id==='sec-pq'&&SM.g.includes('tensio'))F=F.filter(([,t])=>t!=='tensão arterial');
   if(id==='sec-comp'&&SM.g.includes('adipo')&&(SM.g.includes('fita')||met()==='bio'&&n('bio')==null))F=F.filter(([,t])=>t!=='composição corporal');
   if(id==='testes'){const rec=ALLT.filter(t=>$('d_'+t.id)&&$('d_'+t.id).classList.contains('rec')||SM.t.includes(t.id));if(SM.t.length&&rec.length&&rec.every(t=>SM.t.includes(t.id)))F=F.filter(([,t])=>t!=='pelo menos um teste')}
   return F}}
{const _c=calc;calc=function(){const r=_c.apply(this,arguments);try{smAplicar();R.semMat=SM.g.length||SM.t.length?{g:[...SM.g],t:[...SM.t]}:null}catch(e){}return r}}
LP.on('registo:aberto',x=>{SM=x&&x.semMat?{g:[...(x.semMat.g||[])],t:[...(x.semMat.t||[])]}:{g:[],t:[]};try{calc()}catch(e){}});
{const _lt=limparTudo;limparTudo=function(){SM=smPadrao();return _lt.apply(this,arguments)}}
SM=smPadrao();setTimeout(()=>{try{calc()}catch(e){}},0);
function smPDFTec(x,P){const s=x.semMat;if(!s)return;const a=[...(s.g||[]).map(k=>SM_G[k]&&SM_G[k].n).filter(Boolean)],t=(s.t||[]).map(id=>(ALLT.find(z=>z.id===id)||{}).nome).filter(Boolean);
  if(a.length||t.length)P(`Sem material nesta avaliação: ${[a.length?a.join(', '):'',t.length?'testes não feitos: '+t.join(', '):''].filter(Boolean).join('; ')}.`,{fs:8.5,c:[90,90,90]})}
window.__lpSM={get:()=>SM,falta:id=>faltaEm(id)};
