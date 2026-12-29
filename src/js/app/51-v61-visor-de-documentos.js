/* v61: visor do documento importado (pesagem de outro profissional, documento médico). Antes era uma imagem pequena ao lado dos
   campos; agora é um visor com zoom (botões, duplo clique, Ctrl+roda), arrastar para mover e ecrã inteiro. No PC o relatório
   ocupa a coluna maior e fica fixo enquanto escreves; no telemóvel fica preso em cima e os campos deslizam por baixo. */
const EXV_Z=[1,1.5,2,3,4];
function exVisor(src,alt){return `<div class="exP"><div class="exV" tabindex="0" aria-label="${esc(alt)}: usa + e − para ampliar"><img src="${src}" alt="${esc(alt)}" draggable="false"></div>
 <div class="exVb"><button type="button" data-vz="-" aria-label="Diminuir" title="Diminuir">−</button><button type="button" data-vz="0" class="exVz" title="Ajustar à largura">1×</button><button type="button" data-vz="+" aria-label="Ampliar" title="Ampliar">+</button><span class="exVh">Duplo clique para ampliar · arrasta para mover</span><button type="button" data-vz="f" class="exVf" title="Ecrã inteiro">⤢<span> Ecrã inteiro</span></button></div></div>`}
function exVisorLiga(){const P=document.querySelector('#setBox .exP');if(!P||!P.querySelector('.exV img'))return;const V=P.querySelector('.exV'),I=V.querySelector('img'),zb=P.querySelector('.exVz');let z=1;
  const por=(nz,cx,cy)=>{nz=Math.max(1,Math.min(4,nz));const r=V.getBoundingClientRect(),px=cx==null?V.clientWidth/2:cx-r.left,py=cy==null?V.clientHeight/2:cy-r.top,
    fx=(V.scrollLeft+px)/V.scrollWidth,fy=(V.scrollTop+py)/V.scrollHeight;z=nz;I.style.width=z*100+'%';V.classList.toggle('zoom',z>1);
    zb.textContent=String(z).replace('.',',')+'×';V.scrollLeft=fx*V.scrollWidth-px;V.scrollTop=fy*V.scrollHeight-py};
  const passo=d=>{const i=EXV_Z.findIndex(x=>x>=z-1e-6);return EXV_Z[Math.max(0,Math.min(EXV_Z.length-1,(EXV_Z[i]===z?i:d>0?i-1:i)+d))]};
  P.querySelector('.exVb').onclick=e=>{const b=e.target.closest('[data-vz]');if(!b)return;const a=b.dataset.vz;
    if(a==='f'){const on=!P.classList.contains('exFull');P.classList.toggle('exFull',on);b.title=on?'Sair do ecrã inteiro':'Ecrã inteiro';b.querySelector('span').textContent=on?' Sair':' Ecrã inteiro';setTimeout(()=>por(z),0);return}
    por(a==='0'?1:passo(a==='+'?1:-1))};
  V.addEventListener('dblclick',e=>{e.preventDefault();por(z>1?1:2.5,e.clientX,e.clientY)});
  V.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();por(z*(e.deltaY<0?1.15:1/1.15),e.clientX,e.clientY)},{passive:false});
  V.addEventListener('keydown',e=>{if(e.key==='+'||e.key==='='){e.preventDefault();por(passo(1))}else if(e.key==='-'){e.preventDefault();por(passo(-1))}else if(e.key==='0'){por(1)}});
  let ar=null;V.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||z<=1||e.button)return;ar={x:e.clientX,y:e.clientY,l:V.scrollLeft,t:V.scrollTop};V.setPointerCapture(e.pointerId);V.classList.add('arr')});
  V.addEventListener('pointermove',e=>{if(!ar)return;V.scrollLeft=ar.l-(e.clientX-ar.x);V.scrollTop=ar.t-(e.clientY-ar.y)});
  const solta=()=>{ar=null;V.classList.remove('arr')};V.addEventListener('pointerup',solta);V.addEventListener('pointercancel',solta)}
/* Esc sai primeiro do ecrã inteiro, sem fechar a janela */
addEventListener('keydown',e=>{if(e.key!=='Escape')return;const P=document.querySelector('#setBox .exP.exFull');if(!P)return;e.preventDefault();e.stopImmediatePropagation();P.querySelector('[data-vz=f]').click()},true);
