/* v69: o mapa corporal da avaliação passa a ser a mesma figura da ficha do cliente (corpo MakeHuman deformado pelas medidas),
   mas parada de frente: aqui serve para trabalhar — ler cada perímetro no sítio certo enquanto se escreve —, por isso não roda
   e só se volta a desenhar quando uma medida muda. A rotação, o Antes ⟷ Agora e o resto do efeito ficam na ficha.
   Sem altura ou peso usa proporções de referência (v71). v82: já não existe desenho 2D alternativo. */
const BM3={E:null,cv:null,M:null,chave:'',pend:0,ro:null,lst:null};
function bm3Dados(){const v=id=>{const x=n(id);return x>0?x:null};
  return {sexo:R.sexo,altura:v('altura'),peso:v('peso'),cintura:v('cintura'),anca:v('anca'),per:{torax:v('per_torax'),braco:v('per_braco'),coxa:v('per_coxa'),gemeo:v('per_gemeo')}}}
/* que medidas foram mesmo escritas (as outras a figura estima, mas aqui não se etiquetam) e a diferença face à anterior */
function bm3Lista(x,prev){const g={peito:y=>y.per&&y.per.torax,cintura:y=>y.cintura,anca:y=>y.anca,braco:y=>y.per&&y.per.braco,coxa:y=>y.per&&y.per.coxa,gemeo:y=>y.per&&y.per.gemeo};
  const L={};for(const k in g){const v=g[k](x);if(v>0){const pv=prev?g[k](prev):null,dv=pv>0?v-pv:null;L[k]={v,dv}}}return L}
function bm3Desenha(){BM3.pend=0;const cv=BM3.cv,E=BM3.E,G=BM3.M;if(!cv||!E||!G||!E.anS||!cv.isConnected)return;const W=cv.clientWidth,Hc=cv.clientHeight;if(W<40||Hc<40)return;
  const dpr=ecDpr(),{gl,P,L,b}=E;if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(Hc*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(Hc*dpr)}
  const H=G.H,asp=W/Hc,fov=.5,dist=H*.55/Math.tan(fov/2)*Math.max(1,.62/asp)+H*.1,cam=[0,H*.5,dist],V=m4.mul(m4.per(fov,asp,10,dist*3),m4.look(cam,[0,H*.49,0])),Mm=m4.rotY(0);
  gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
  gl.useProgram(P);const u=k=>gl.getUniformLocation(P,k);gl.uniformMatrix4fv(u('M'),false,Mm);gl.uniformMatrix4fv(u('V'),false,V);gl.uniform3fv(u('cam'),cam);gl.uniform3fv(u('ouro'),[.86,.68,.4]);
  gl.uniform1f(u('H'),H);gl.uniform1f(u('scan'),-999);gl.uniform1f(u('claro'),EC_CLARO);gl.uniform4fv(u('faixa'),G.faixa||[0,0,0,0]);
  const at=(pr,nm,buf,sz)=>{const l=gl.getAttribLocation(pr,nm);if(l<0)return l;gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,sz,gl.FLOAT,false,0,0);return l};
  const ln=at(P,'n',b.n,3),lr=at(P,'r',b.ro,1);at(P,'p',b.p,3);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.i);gl.drawElements(gl.TRIANGLES,E.nI,gl.UNSIGNED_SHORT,0);
  if(ln>=0)gl.disableVertexAttribArray(ln);if(lr>=0)gl.disableVertexAttribArray(lr);
  gl.useProgram(L);const ul=k=>gl.getUniformLocation(L,k);gl.uniformMatrix4fv(ul('M'),false,Mm);gl.uniformMatrix4fv(ul('V'),false,V);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  at(L,'p',b.r,3);let o=0;E.anS.forEach(q=>{gl.uniform4fv(ul('cor'),EC_FITA);gl.drawArrays(gl.TRIANGLES,o,q);o+=q});
  /* etiquetas: tronco à direita, membros à esquerda (o membro do lado esquerdo do ecrã), afastadas para não se tocarem */
  const c=BM3.lb,x=c.getContext('2d');if(c.width!==Math.round(W*dpr)||c.height!==Math.round(Hc*dpr)){c.width=Math.round(W*dpr);c.height=Math.round(Hc*dpr)}
  x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,Hc);const MV=m4.mul(V,Mm),sc=p=>{const q=m4.ap(MV,p);return [(q[0]+1)/2*W,(1-q[1])/2*Hc]};
  const cen=A=>{const s=[0,0,0];A.forEach(p=>{s[0]+=p[0];s[1]+=p[1];s[2]+=p[2]});return s.map(q=>q/A.length)},estreito=W<360;
  const col=(ks,lado)=>{const out=[];ks.forEach(k=>{if(!BM3.lst[k]||!G.RG[k])return;let r=G.RG[k][0];if(G.RG[k].length>1){const a=sc(cen(G.RG[k][0])),bb=sc(cen(G.RG[k][1]));r=(lado<0?a[0]<=bb[0]:a[0]>=bb[0])?G.RG[k][0]:G.RG[k][1]}
      let best=null;r.forEach(p=>{const s=sc(p);if(!best||(lado<0?s[0]<best[0]:s[0]>best[0]))best=s});if(best)out.push({k,p:best,y:best[1]})});
    out.sort((a,b)=>a.y-b.y);const gap=estreito?34:40;for(let i=1;i<out.length;i++)out[i].y=Math.max(out[i].y,out[i-1].y+gap);for(let i=out.length-2;i>=0;i--)out[i].y=Math.min(out[i].y,out[i+1].y-gap);
    const bx=lado<0?6:W-6;out.forEach(l=>{const d=BM3.lst[l.k],up=l.k==='braco'||l.k==='peito'||l.k==='coxa'||l.k==='gemeo';
      x.strokeStyle='rgba(231,206,151,.5)';x.lineWidth=1;x.beginPath();x.moveTo(l.p[0],l.p[1]);const mx=lado<0?Math.min(l.p[0]-10,bx+(estreito?62:96)):Math.max(l.p[0]+10,bx-(estreito?62:96));x.lineTo(mx,l.y);x.lineTo(bx,l.y);x.stroke();
      x.fillStyle='#e7ce97';x.beginPath();x.arc(l.p[0],l.p[1],2.4,0,7);x.fill();x.textAlign=lado<0?'left':'right';
      x.fillStyle='rgba(200,194,182,.92)';x.font=`600 ${estreito?8.5:9.5}px Montserrat,sans-serif`;x.fillText(EC_NOME[l.k].toUpperCase(),bx,l.y-6);
      const tv=`${f1(d.v)} cm`;x.font=`600 ${estreito?13:15}px Montserrat,sans-serif`;x.fillStyle='#f3ede2';x.fillText(tv,bx,l.y+11);
      if(d.dv!=null&&Math.abs(d.dv)>=.05){const w=x.measureText(tv).width;x.font=`600 ${estreito?10:11}px Montserrat,sans-serif`;
        /* mesma leitura do mapa antigo: cintura e anca a descer é bom; membros e tórax dependem do objetivo (dourado) */
        x.fillStyle=up?'#d9b878':d.dv<0?'#3fa66b':'#d9534f';const td=` ${d.dv>0?'+':'−'}${f1(Math.abs(d.dv))}`;
        if(lado<0)x.fillText(td,bx+w+2,l.y+11);else{x.textAlign='right';x.fillText(td,bx-w-2,l.y+11)}}})};
  col(EC_TRONCO,1);col(EC_MEMB,-1);BM3.desenhado=(BM3.desenhado||0)+1}
const bm3Pedir=()=>{if(!BM3.pend)BM3.pend=requestAnimationFrame(bm3Desenha)};
function bm3Carregar(M){const E=BM3.E,{gl,b}=E;let G=null;try{G=ec3Corpo(M)}catch(e){console.warn('mapa 3D',e)}if(!G)return false;BM3.M=G;
  gl.bindBuffer(gl.ARRAY_BUFFER,b.p);gl.bufferData(gl.ARRAY_BUFFER,G.pos,gl.DYNAMIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,b.n);gl.bufferData(gl.ARRAY_BUFFER,G.nor,gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER,b.ro);gl.bufferData(gl.ARRAY_BUFFER,G.roupa,gl.DYNAMIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,G.idx,gl.DYNAMIC_DRAW);E.nI=G.idx.length;
  /* anéis só nas medidas escritas: as estimadas dão forma ao corpo mas não se marcam como medidas */
  const rg=[];for(const k in G.RG)if(BM3.lst[k])G.RG[k].forEach(A=>rg.push(ecFita(A,G.H*.0095)));E.anS=rg.map(a=>a.length/3);
  gl.bindBuffer(gl.ARRAY_BUFFER,b.r);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(rg.flat()),gl.DYNAMIC_DRAW);return true}
function bm3Montar(){const m=$('bodyMap');let st=m.querySelector('.bm3');if(st&&BM3.E&&BM3.cv===st.querySelector('.bm3C'))return true;
  m.innerHTML=`<div class="bm3"><canvas class="bm3C" role="img"></canvas><canvas class="bm3L" aria-hidden="true"></canvas></div><p class="rdL" id="bm3N"></p>`;
  st=m.querySelector('.bm3');const cv=st.querySelector('.bm3C'),E=ecGL(cv);if(!E){m.innerHTML='';return false}
  BM3.E=E;BM3.cv=cv;BM3.lb=st.querySelector('.bm3L');BM3.chave='';BM3.M=null;if(BM3.ro)BM3.ro.disconnect();if(typeof ResizeObserver==='function'){BM3.ro=new ResizeObserver(bm3Pedir);BM3.ro.observe(st)}
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();BM3.E=null;/* o aparelho tirou o 3D (memória): refaz a figura */setTimeout(()=>{if(cv.isConnected&&!BM3.E){BM3.chave='';bodyUI(BM3.prev)}},400)},{once:true});return true}
/* enquanto o corpo 3D se prepara, ou se o aparelho não tiver 3D: o mesmo palco, sem nenhum desenho alternativo */
function bm3Sem(lst,txt){BM3.E=null;BM3.cv=null;$('bodyMap').innerHTML=`<div class="bm3 bm3V"><p>${txt}</p><dl>${Object.entries(lst).map(([k,d])=>`<div><dt>${EC_NOME[k]}</dt><dd>${f1(d.v)} cm</dd></div>`).join('')}</dl></div>`}
bodyUI=function(prev){BM3.prev=prev;let x=bm3Dados();const lst=bm3Lista(x,prev),nk=Object.keys(lst).length,ref=!(x.altura>0&&x.peso>0);
  /* v71: sem altura ou peso, a figura usa uma altura e um peso de referência só para a escala, e di-lo por baixo */
  if(ref){x={...x,sexo:x.sexo||sexo()};if(!(x.altura>0))x.altura=x.sexo==='f'?164:176;if(!(x.peso>0))x.peso=+(22.5*(x.altura/100)**2).toFixed(1)}
  const M=typeof ecMed==='function'?ecMed(x):null;
  if(!M||nk<2){BM3.E=null;BM3.cv=null;$('bodyWrap').hidden=true;$('bodyMap').innerHTML='';return}
  $('bodyWrap').hidden=false;
  const sem='Este aparelho não consegue mostrar a figura 3D. As medidas estão aqui:';
  if(!EC3){bm3Sem(lst,'A preparar a figura…');ec3Pronto().then(d=>{if(d)bodyUI(BM3.prev);else bm3Sem(lst,sem)});return}
  if(!bm3Montar())return bm3Sem(lst,sem);
  BM3.lst=lst;const ch=JSON.stringify([M.s,M.H,M.P,lst]);
  $('bm3N').textContent=ref?'Altura e peso por preencher: a figura usa proporções de referência até os escreveres':prev?`Diferença face a ${dPT(prev.data)} · cintura e anca: descer é bom; membros: depende do objetivo`:'Perímetros de hoje · a figura acompanha as medidas que escreves';
  BM3.cv.setAttribute('aria-label','Figura do corpo a partir das medidas: '+Object.entries(lst).map(([k,d])=>`${EC_NOME[k]} ${f1(d.v)} cm`).join(', '));
  if(ch===BM3.chave){bm3Pedir();return}BM3.chave=ch;
  /* escrever um número dispara isto a cada tecla: junta as mudanças e refaz a figura uma vez */
  clearTimeout(BM3.t);BM3.t=setTimeout(()=>{if(BM3.E&&bm3Carregar(M))bm3Pedir();else bm3Sem(lst,sem)},BM3.M?90:0)};
window.__lpBM3=BM3;
