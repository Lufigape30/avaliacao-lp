/* v21: grelha postural com medição de inclinação */
function grdOn(foto){const host=foto.querySelector('.sld,.pv');if(!host||!host.querySelector('img'))return;let o=host.querySelector('.grd');
  if(o){o.remove();foto.classList.remove('grdOn');return}foto.classList.add('grdOn');
  o=document.createElement('div');o.className='grd';o.innerHTML=`<svg viewBox="0 0 100 133" preserveAspectRatio="none">${[...Array(9)].map((_,i)=>`<line x1="${(i+1)*10}" y1="0" x2="${(i+1)*10}" y2="133" class="${i===4?'pr':''}"/>`).join('')}${[...Array(12)].map((_,i)=>`<line x1="0" y1="${(i+1)*10.23}" x2="100" y2="${(i+1)*10.23}"/>`).join('')}<g class="ms"></g></svg><span class="grdT">Toca em dois pontos (ex.: os dois ombros) para medir a inclinação</span>`;
  host.appendChild(o);const pts=[];
  o.addEventListener('click',e=>{e.stopPropagation();const b=o.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*100,y=(e.clientY-b.top)/b.height*133,g=o.querySelector('.ms');
    if(pts.length===2){pts.length=0;g.innerHTML=''}pts.push([x,y]);g.insertAdjacentHTML('beforeend',`<circle cx="${x}" cy="${y}" r="1.3"/>`);
    if(pts.length===2){const [[x1,y1],[x2,y2]]=pts,ww=b.width/100,hh=b.height/133,ang=Math.atan2((y2-y1)*hh,(x2-x1)*ww)*180/Math.PI,a=Math.abs(ang)>90?180-Math.abs(ang):Math.abs(ang);
      g.insertAdjacentHTML('beforeend',`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="ml"/>`);
      o.querySelector('.grdT').textContent=`Inclinação: ${a.toFixed(1).replace('.',',')}° ${a<1.5?'(praticamente alinhado)':(y2>y1)===(x2>x1)?'(lado direito da foto mais baixo)':'(lado esquerdo da foto mais baixo)'} · toca de novo para nova medição`}})}
$('fotos').addEventListener('click',e=>{const b=e.target.closest('[data-grd]');if(!b)return;e.stopPropagation();grdOn(b.closest('.foto'))},true);

