/* v45: no telemóvel a barra de cima esconde-se ao descer e volta ao subir; os separadores da etapa mostram o ativo */
/* v45.1: os avisos (#msg) estavam dentro do painel de resultados, que tem animação; com isso ficavam presos ao painel
   e podiam aparecer fora do ecrã. Passam a viver no corpo da página, sempre visíveis em baixo. */
{const m=$('msg');if(m&&m.parentElement!==document.body)document.body.appendChild(m)}
(function(){if(window.__lpComp)return;const mq=matchMedia('(max-width:640px)');let y0=scrollY,ac=0;
  addEventListener('scroll',()=>{const y=scrollY,d=y-y0;if(!mq.matches||Math.abs(d)<6){if(y<80)document.body.classList.remove('navEsc');return}
    ac+=d;if(y<80||ac<-40){document.body.classList.remove('navEsc');ac=0}else if(ac>60&&!document.querySelector('.modal.on,#setModal.on,#plModal.on')){document.body.classList.add('navEsc');ac=0}y0=y},{passive:true});
  addEventListener('focusin',e=>{if(e.target.closest&&e.target.closest('nav.secnav'))document.body.classList.remove('navEsc')});
  const S=$('etS');if(!S)return;const fim=()=>S.classList.toggle('fim',S.scrollLeft+S.clientWidth>=S.scrollWidth-4);S.addEventListener('scroll',fim,{passive:true});
  new MutationObserver(()=>{const b=S.querySelector('button.on');if(b&&mq.matches){const l=b.offsetLeft-S.offsetLeft-16;if(l<S.scrollLeft||b.offsetLeft+b.offsetWidth>S.scrollLeft+S.clientWidth)S.scrollTo({left:Math.max(0,l),behavior:'smooth'})}fim()}).observe(S,{subtree:true,childList:true,attributes:true,attributeFilter:['class']})})();
