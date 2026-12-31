/* Entrada da Agenda LP: três anéis do tempo (o dia, a semana e o ano), cada um com um ponto de luz na posição de agora.
   Nenhum dado da agenda é usado antes do PIN. Ao entrar, os anéis alinham-se e dão lugar ao ecrã Hoje. */
(function(){const G=document.getElementById('agPorta'),cv=document.getElementById('agAro'),$=i=>document.getElementById(i);if(!G||!cv)return;
  const c=cv.getContext('2d'),calmo=matchMedia('(prefers-reduced-motion: reduce)');let raf=0,t0=0,abre=0,intro=0,W=0,H=0,D=1;
  const A=[{r:1,h:.05,n:24,f:d=>(d.getHours()*60+d.getMinutes())/1440+.5,tx:1.12,ty:.34,v:.05},{r:.76,h:.045,n:7,f:d=>((d.getDay()+6)%7+d.getHours()/24)/7,tx:.72,ty:-.62,v:-.07},{r:.53,h:.04,n:12,f:d=>(d.getMonth()+d.getDate()/31)/12,tx:1.34,ty:.92,v:.09}];
  const suave=x=>x<0?0:x>1?1:x*x*(3-2*x);
  function mede(){D=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*D;cv.height=H*D}
  function desenha(t){if(!W||cv.clientWidth!==W||cv.clientHeight!==H)mede();if(!W)return;const s=(t-t0)/1000,k=abre?suave((t-abre)/850):0,ent=calmo.matches?1:suave(s/1.4),R=Math.min(W,H)*.43*(.86+.14*ent),X=W/2,Y=H/2,ag=new Date();
    c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,W,H);const g=c.createRadialGradient(X,Y,0,X,Y,R*1.1);g.addColorStop(0,`rgba(231,206,151,${.13+.1*k})`);g.addColorStop(1,'rgba(231,206,151,0)');c.fillStyle=g;c.fillRect(0,0,W,H);
    const Q=[];A.forEach((o,j)=>{const m=calmo.matches?0:s,tx=(o.tx+Math.sin(m*.23+j)*.16)*(1-k),ty=(o.ty+m*o.v*2)*(1-k),cx=Math.cos(tx),sx=Math.sin(tx),cy=Math.cos(ty),sy=Math.sin(ty);
      const P=(a,z,r=o.r)=>{let x=Math.sin(a)*r,y=-Math.cos(a)*r,w=z;[y,w]=[y*cx-w*sx,y*sx+w*cx];[x,w]=[x*cy+w*sy,-x*sy+w*cy];const p=3.4/(3.4-w);return[X+x*R*p,Y+y*R*p,w]};
      const N=120;for(let i=0;i<N;i++){const a=i/N*2*Math.PI,b=(i+1.15)/N*2*Math.PI,p=P(a,-o.h),q=P(b,-o.h),u=P(b,o.h),v=P(a,o.h);Q.push({z:(p[2]+u[2])/2,f:()=>{const pr=(p[2]+1)/2,al=(.10+.5*pr*pr)*ent;c.fillStyle=`rgba(${150+80*pr|0},${120+80*pr|0},${70+75*pr|0},${al})`;c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.lineTo(u[0],u[1]);c.lineTo(v[0],v[1]);c.fill();c.strokeStyle=`rgba(243,226,187,${al*.9})`;c.lineWidth=1;c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.moveTo(v[0],v[1]);c.lineTo(u[0],u[1]);c.stroke()}})}
      for(let i=0;i<o.n;i++){const a=i/o.n*2*Math.PI,p=P(a,0,o.r-.035),q=P(a,0,o.r+.035);Q.push({z:p[2]+.02,f:()=>{c.strokeStyle=`rgba(255,240,208,${(.18+.5*(p[2]+1)/2)*ent})`;c.lineWidth=1.3;c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.stroke()}})}
      const e=P(o.f(ag)*2*Math.PI,0);Q.push({z:e[2]+.05,f:()=>{const r=5.5-j*.8,h=c.createRadialGradient(e[0],e[1],0,e[0],e[1],r*5);h.addColorStop(0,`rgba(255,236,190,${.75*ent})`);h.addColorStop(1,'rgba(255,220,150,0)');c.fillStyle=h;c.beginPath();c.arc(e[0],e[1],r*5,0,7);c.fill();c.fillStyle=`rgba(255,248,230,${ent})`;c.beginPath();c.arc(e[0],e[1],r*.8,0,7);c.fill()}})});
    Q.sort((a,b)=>a.z-b.z).forEach(q=>q.f())}
  function passo(t){raf=0;if(G.hidden)return;if(!t0)t0=t;desenha(t);if(!calmo.matches)raf=requestAnimationFrame(passo)}
  function textos(){const d=new Date(),h=d.getHours();$('agOla').innerHTML=(h<6?'Boa noite':h<13?'Bom dia':h<20?'Boa tarde':'Boa noite')+',<br><em>Luís.</em>';const s=d.toLocaleDateString('pt-PT',{weekday:'long',day:'numeric',month:'long'});$('agDia').textContent=s[0].toUpperCase()+s.slice(1)+'  ·  '+d.toLocaleTimeString('pt-PT',{hour:'2-digit',minute:'2-digit'})}
  function mostra(){if(G.hidden)return;abre=0;t0=0;if(!intro)G.classList.remove('so');G.classList.remove('ok');textos();if(!raf)raf=requestAnimationFrame(passo)}
  setInterval(()=>{if(!G.hidden)textos()},15000);new MutationObserver(mostra).observe(G,{attributes:true,attributeFilter:['hidden']});addEventListener('resize',()=>{if(!G.hidden&&!raf)raf=requestAnimationFrame(passo)});
  const i=$('agPin'),toque=matchMedia('(pointer: coarse)').matches;if(toque&&i)i.inputMode='none';
  if($('agTec'))$('agTec').addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(!b)return;const k=b.dataset.k;if(k==='x')i.value=i.value.slice(0,-1);else if(i.value.length<12)i.value+=k;if(!toque)i.focus()});
  /* espera pelo alinhamento dos anéis antes de mostrar a agenda */
  const abreAneis=()=>new Promise(r=>{if(G.hidden||calmo.matches)return r();abre=performance.now();G.classList.add('ok');setTimeout(r,900)});
  /* sem PIN a pedir (já desbloqueada, ou a versão do Claude): a entrada passa sozinha enquanto a agenda carrega; um toque ou uma tecla salta-a */
  const so=()=>new Promise(r=>{intro=1;G.classList.add('so');G.hidden=false;mostra();let f=0;const fim=()=>{if(f++)return;clearTimeout(z);removeEventListener('keydown',tecla,true);G.removeEventListener('click',fim);abreAneis().then(()=>{r();setTimeout(()=>{intro=0},50)})},tecla=e=>{e.preventDefault();e.stopPropagation();fim()},z=setTimeout(fim,calmo.matches?1100:1900);G.addEventListener('click',fim);addEventListener('keydown',tecla,true)});
  window.AG_ENTRADA={abre:abreAneis,intro:so};mostra()})();
