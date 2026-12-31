/* v73: a entrada tem o mesmo corpo 3D do resto da app, a rodar devagar com um varrimento de luz. É um corpo de referência:
   nenhum dado de cliente é usado antes do PIN. Só desenha com a entrada à vista; com movimento reduzido fica parado. */
(function(){const G=$('lpGate'),cv=$('gCorpo');if(!G||!cv||window.__lpComp||typeof ec3Pronto!=='function')return;
  let E=null,M=null,raf=0,ang=-.42,ant=0,t0=0;const calmo=matchMedia('(prefers-reduced-motion: reduce)');
  function carrega(d){if(!d||M)return!!M;const m=ecMed({sexo:'m',altura:178,peso:76,per:{}});M=m&&ec3Corpo(m);E=M&&ecGL(cv);if(!E){M=null;return false}const {gl,b}=E,pe=(k,a,t)=>{gl.bindBuffer(t||gl.ARRAY_BUFFER,b[k]);gl.bufferData(t||gl.ARRAY_BUFFER,a,gl.STATIC_DRAW)};
    pe('p',M.pos);pe('n',M.nor);pe('ro',M.roupa);pe('i',M.idx,gl.ELEMENT_ARRAY_BUFFER);cv.addEventListener('webglcontextlost',()=>{E=null;G.classList.remove('g3d')},{once:true});return true}
  function desenha(t){const W=cv.clientWidth,Hc=cv.clientHeight;if(!E||W<20||Hc<20)return;const dpr=Math.max(1.6,Math.min(2,devicePixelRatio||1)),w=Math.round(W*dpr),h=Math.round(Hc*dpr);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
    const {gl,P,b}=E,H=M.H,asp=w/h,fov=.5,dist=H*.55/Math.tan(fov/2)*Math.max(1,.5/asp)+H*.06,cam=[0,H*.52,dist],V=m4.mul(m4.per(fov,asp,10,dist*3),m4.look(cam,[0,H*.5,0])),u=k=>gl.getUniformLocation(P,k);
    gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.useProgram(P);
    gl.uniformMatrix4fv(u('M'),false,m4.rotY(ang));gl.uniformMatrix4fv(u('V'),false,V);gl.uniform3fv(u('cam'),cam);gl.uniform3fv(u('ouro'),[.86,.68,.4]);gl.uniform1f(u('H'),H);gl.uniform1f(u('claro'),EC_CLARO);gl.uniform4fv(u('faixa'),M.faixa||[0,0,0,0]);
    const ok=G.classList.contains('ok');if(ok&&!t0)t0=t;if(!ok)t0=0;gl.uniform1f(u('scan'),calmo.matches?-999:ok?H*Math.min(1.2,(t-t0)/600):H*(1.25-((t/5200)%1)*1.6));
    [['p','p',3],['n','n',3],['r','ro',1]].forEach(([a,k,n])=>{const l=gl.getAttribLocation(P,a);if(l<0)return;gl.bindBuffer(gl.ARRAY_BUFFER,b[k]);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,0,0)});
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.i);gl.drawElements(gl.TRIANGLES,M.idx.length,gl.UNSIGNED_SHORT,0)}
  function passo(t){raf=0;if(G.hidden||!E)return;const dt=Math.min(.05,(t-(ant||t))/1000);ant=t;if(!calmo.matches)ang+=dt*(G.classList.contains('ok')?2.2:.3);desenha(t);if(!calmo.matches)raf=requestAnimationFrame(passo)}
  const anda=()=>{if(!raf&&!G.hidden&&E){ant=0;raf=requestAnimationFrame(passo)}};
  const liga=()=>{if(G.hidden)return;if(E)return anda();ec3Pronto().then(d=>{try{if(carrega(d)){desenha(0);G.classList.add('g3d');anda()}}catch(e){console.warn('entrada 3D',e)}})};
  new MutationObserver(liga).observe(G,{attributes:true,attributeFilter:['hidden']});addEventListener('resize',()=>{if(calmo.matches)anda()});liga()})();
