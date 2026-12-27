/* v45.2: voltar atrás em todo o lado. O botão “Voltar” do telemóvel (ou o gesto) e o botão ‹ Voltar da app fazem o mesmo,
   por esta ordem: recolher o cronómetro, fechar a apresentação, a procura ou a janela aberta, e só depois voltar à parte
   da avaliação onde estavas. Nada se perde: um cronómetro a contar continua numa pastilha em baixo. */
(function(){const COMP=!!window.__lpComp,NAV={pilha:[],aPop:false,ign:0,esp:0,ab:0};
  const hpush=t=>{try{history.pushState({lp:t,n:Date.now()},'')}catch(e){}};
  const tirar=()=>{NAV.ign++;try{history.back()}catch(e){NAV.ign--}};
  const gate=()=>{const g=$('lpGate');return g&&!g.hidden&&getComputedStyle(g).display!=='none'};
  const abertos=()=>{let n=0;if($('pista')&&$('pista').classList.contains('on'))n++;if($('apr')&&!$('apr').hidden)n++;if($('cmdk')&&!$('cmdk').hidden)n++;document.querySelectorAll('.modal.on').forEach(()=>n++);if($('ficha')&&!$('ficha').hidden)n++;return n};
  function fecharTopo(){if($('pista').classList.contains('on')){pistaFechar();return true}
    if($('apr')&&!$('apr').hidden){aprFechar();return true}
    if($('cmdk')&&!$('cmdk').hidden){fecharCmd();return true}
    const M=[...document.querySelectorAll('.modal.on')];if(M.length){const m=M[M.length-1];
      if(m.id==='modal'){const c=m.querySelector('.mbtns button:not(.pri)')||m.querySelector('[data-x]');if(c)c.click();else m.classList.remove('on')}else m.classList.remove('on');return true}
    if($('ficha')&&!$('ficha').hidden){fecharFicha();return true}
    return false}
  function voltar(dePop){if(gate())return false;if(dePop)NAV.esp++;if(fecharTopo())return true;if(dePop)NAV.esp--;
    if(COMP){const y=NAV.pilha.pop();if(y==null)return false;scrollTo({top:y,behavior:'smooth'});voltaUI();return true}
    const id=NAV.pilha.pop();if(!id)return false;NAV.aPop=true;try{secAtiva(id)}finally{NAV.aPop=false}const s=$(id);s&&scrollTo({top:Math.max(0,s.getBoundingClientRect().top+scrollY-120)});voltaUI();return true}
  addEventListener('popstate',()=>{if(NAV.ign){NAV.ign--;return}voltar(true)});
  /* janelas: ao abrir cria um passo no histórico; ao fechar pela própria janela, retira-o */
  new MutationObserver(()=>{const n=abertos();if(n>NAV.ab)for(let i=NAV.ab;i<n;i++)hpush('ov');else if(n<NAV.ab)for(let i=n;i<NAV.ab;i++){if(NAV.esp)NAV.esp--;else tirar()}NAV.ab=n})
    .observe(document.body,{subtree:true,attributes:true,attributeFilter:['class','hidden']});
  function voltaUI(){if(COMP){let b=$('compVolta');if(!b){b=document.createElement('button');b.type='button';b.id='compVolta';b.className='compVolta';b.textContent='‹ Voltar';document.body.appendChild(b);b.onclick=()=>{if(voltar())tirar()}}b.hidden=!NAV.pilha.length;return}
    let b=$('etVolta');if(!b){const S=$('etS');if(!S)return;b=document.createElement('button');b.type='button';b.id='etVolta';b.className='etVolta';S.before(b);b.onclick=()=>{if(voltar())tirar()}}
    const id=NAV.pilha[NAV.pilha.length-1];b.hidden=!id;if(id){b.textContent='‹ '+(SECN[id]||'Voltar');b.title='Voltar a '+(SECN[id]||'onde estavas')}}
  if(COMP){document.addEventListener('click',e=>{const t=e.target.closest('#compTabs [data-ir]');if(!t)return;NAV.pilha.push(scrollY);if(NAV.pilha.length>30)NAV.pilha.shift();hpush('comp');voltaUI()},true);return}
  LP.on('sec:ativa',(id,ant)=>{if(NAV.aPop||!ant||ant===id||gate())return;NAV.pilha.push(ant);if(NAV.pilha.length>30)NAV.pilha.shift();hpush('sec');voltaUI()});
  LP.on('registo:aberto',()=>{NAV.pilha=[];setTimeout(voltaUI,0)});window.__lpVoltar=voltar})();
