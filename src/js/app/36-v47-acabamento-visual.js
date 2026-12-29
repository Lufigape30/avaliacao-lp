/* v47: acabamento visual.
   - Tema escuro por omissão (opção “Seguir o aparelho” nas Definições).
   - Clientes arrumado por prioridade: números → enviar ao cliente → precisa de atenção → reavaliações → clientes → cópias.
   - Cada avaliação mostra só “Abrir” e “PDF cliente”; o resto fica em ⋯ (menos ruído, as mesmas ações).
   - Reavaliações: um só botão dourado por linha (o principal).
   - Telemóvel: Essencial/Completo passa para o menu ⋯ da barra de baixo, para a etapa caber numa linha. */
document.addEventListener('change',e=>{const s=e.target.closest&&e.target.closest('[data-k=lp-tema]');if(s)document.documentElement.style.colorScheme=s.value==='auto'?'':'dark'});
/* Clientes: ordem e secções */
(function(){const v=$('vCli');if(!v)return;const neg=$('negWrap'),pre=$('preWrap'),rv=$('reavWrap'),hw=$('histWrap');
  const fer=document.createElement('section');fer.id='cliFer';fer.className='cliFer';fer.innerHTML='<h3 class="cliH">Cópias e exportação</h3>';
  const sy=$('sync'),hb=hw&&hw.querySelector('.hbar');if(hw&&hw.parentNode){hw.after(fer);if(hb)fer.appendChild(hb);if(sy)fer.appendChild(sy);const h=hw.querySelector('h3');if(h)h.textContent='Todos os clientes';fer.hidden=false}
  if(pre&&neg)neg.after(pre);
  const mover=()=>{const b=$('bakW');if(b&&b.parentNode!==fer)fer.insertBefore(b,fer.children[1]||null);const en=$('entWrap');if(en&&rv&&en.nextElementSibling!==rv&&pre)pre.after(en)};
  mover();new MutationObserver(mover).observe(v,{childList:true,subtree:false});setTimeout(mover,1500)})();
/* Clientes: ações de cada avaliação em ⋯ */
const _hist47=hist;hist=function(){_hist47.apply(this,arguments);
  document.querySelectorAll('#hist section.hc>div').forEach(r=>{if(r.querySelector('.hMais'))return;const m=[...r.querySelectorAll('[data-sh],[data-p],[data-g],[data-em],[data-pc],[data-d]')];if(!m.length)return;
    const d=document.createElement('details');d.className='hMais';d.innerHTML='<summary aria-label="Mais ações">⋯</summary><div class="hMn"></div>';m.forEach(b=>d.lastChild.appendChild(b));r.appendChild(d)})};
document.addEventListener('click',e=>{document.querySelectorAll('.hMais[open]').forEach(d=>{if(!d.contains(e.target)||e.target.closest('.hMn button:not([data-d])'))d.open=false})});
/* Reavaliações: um só botão principal por linha */
const _reavUI47=reavUI;reavUI=function(){_reavUI47.apply(this,arguments);document.querySelectorAll('#rv>div').forEach(d=>{const B=[...d.querySelectorAll('button:not(.rvTag):not(.fiNome)')];B.forEach(b=>b.classList.remove('rvPri'));
  const pri=B.find(b=>b.dataset.distNome&&!b.classList.contains('rvSec'))||B.find(b=>b.dataset.r!=null&&!b.classList.contains('rvSec'))||B.find(b=>b.dataset.r!=null);pri&&pri.classList.add('rvPri')})};
/* Telemóvel: Essencial/Completo no menu ⋯ */
(function(){const mn=$('bSave2')&&$('bSave2').parentElement;if(!mn)return;const b=document.createElement('button');b.type='button';b.id='bModoM';mn.appendChild(b);
  const pinta=()=>{const full=PREF('lp-modo','ess')==='full';b.textContent=full?'Mostrar só o essencial':'Mostrar todos os campos'};pinta();
  b.onclick=()=>{const full=PREF('lp-modo','ess')==='full',t=document.querySelector(`.etM [data-modo="${full?'ess':'full'}"]`);if(t)t.click();else{SETP('lp-modo',full?'ess':'full');aplicaModo()}setTimeout(pinta,50);b.closest('details')&&(b.closest('details').open=false)};
  new MutationObserver(pinta).observe(document.body,{attributes:true,attributeFilter:['class']})})();
