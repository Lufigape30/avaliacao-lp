/* v71: a figura do corpo é a mesma em toda a app: o corpo 3D (MakeHuman, CC0) deformado pelas medidas do cliente.
   - Guia "Como medir" (o "?" de cada medida): o local aparece no corpo 3D, de frente ou de costas, com a fita à volta
     (perímetros), a pinça no sítio da prega ou o estadiómetro (altura). Os locais das pregas são encontrados na própria
     malha a partir dos anéis de medida (tórax, cintura, anca, braço, coxa, gémeo), por isso acompanham o corpo da pessoa.
   - Mapa corporal da avaliação: sem altura ou peso já não volta ao desenho 2D; usa uma altura e um peso de referência
     (só para a escala) e diz isso por baixo, até serem escritos.
   Só sem WebGL (aparelhos muito antigos) fica o desenho de sempre. */
const G3={cv:null,E:null,cache:new Map()};
const g3Ref=x=>{const f=(x.sexo||sexo())==='f',y={...x,sexo:f?'f':'m',per:{...(x.per||{})}},ref=!(x.altura>0&&x.peso>0);
  if(!(y.altura>0))y.altura=f?164:176;if(!(y.peso>0))y.peso=+(22.5*(y.altura/100)**2).toFixed(1);return {x:y,ref}};
function g3GL(){if(G3.E&&!G3.E.gl.isContextLost())return G3.E;const cv=document.createElement('canvas');cv.width=440;cv.height=900;const E=ecGL(cv);if(!E)return null;G3.cv=cv;G3.E=E;return E}
/* desenha o corpo G num ângulo, com os anéis pedidos (lista de {pts,cor,esp}); devolve a matriz de projeção para as marcas */
function g3Frame(G,ang,aneis){const E=g3GL();if(!E)return null;const {gl,P,L,b}=E,cv=G3.cv,W=cv.width,Hc=cv.height,H=G.H;
  gl.bindBuffer(gl.ARRAY_BUFFER,b.p);gl.bufferData(gl.ARRAY_BUFFER,G.pos,gl.STATIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,b.n);gl.bufferData(gl.ARRAY_BUFFER,G.nor,gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER,b.ro);gl.bufferData(gl.ARRAY_BUFFER,G.roupa,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,G.idx,gl.STATIC_DRAW);
  const asp=W/Hc,fov=.5,dist=H*.55/Math.tan(fov/2)*Math.max(1,.62/asp)+H*.1,cam=[0,H*.5,dist],V=m4.mul(m4.per(fov,asp,10,dist*3),m4.look(cam,[0,H*.49,0])),Mm=m4.rotY(ang);
  gl.viewport(0,0,W,Hc);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
  gl.useProgram(P);const u=k=>gl.getUniformLocation(P,k);gl.uniformMatrix4fv(u('M'),false,Mm);gl.uniformMatrix4fv(u('V'),false,V);gl.uniform3fv(u('cam'),cam);gl.uniform3fv(u('ouro'),[.86,.68,.4]);
  gl.uniform1f(u('H'),H);gl.uniform1f(u('scan'),-999);gl.uniform1f(u('claro'),0);gl.uniform4fv(u('faixa'),G.faixa||[0,0,0,0]);
  const at=(pr,nm,buf,sz)=>{const l=gl.getAttribLocation(pr,nm);if(l<0)return l;gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,sz,gl.FLOAT,false,0,0);return l};
  const ln=at(P,'n',b.n,3),lr=at(P,'r',b.ro,1);at(P,'p',b.p,3);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.i);gl.drawElements(gl.TRIANGLES,G.idx.length,gl.UNSIGNED_SHORT,0);
  if(ln>=0)gl.disableVertexAttribArray(ln);if(lr>=0)gl.disableVertexAttribArray(lr);
  gl.useProgram(L);const ul=k=>gl.getUniformLocation(L,k);gl.uniformMatrix4fv(ul('M'),false,Mm);gl.uniformMatrix4fv(ul('V'),false,V);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthFunc(gl.LEQUAL);
  aneis.forEach(a=>{const c=[0,1,2].map(j=>a.pts.reduce((q,p)=>q+p[j],0)/a.pts.length);(a.esp||[1]).forEach(f=>{const v=[];a.pts.concat([a.pts[0]]).forEach(p=>v.push(c[0]+(p[0]-c[0])*f,p[1],c[2]+(p[2]-c[2])*f));
    gl.bindBuffer(gl.ARRAY_BUFFER,b.r);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STREAM_DRAW);at(L,'p',b.r,3);gl.uniform4fv(ul('cor'),a.cor);gl.drawArrays(gl.LINE_STRIP,0,v.length/3)})});
  gl.depthFunc(gl.LESS);const MV=m4.mul(V,Mm);return {W,Hc,sc:p=>{const q=m4.ap(MV,p);return [(q[0]+1)/2*W,(1-q[1])/2*Hc]}}}
/* locais de medida na malha. Lado direito do cliente = x negativo (o corpo olha para +z). */
const g3Cen=A=>[0,1,2].map(j=>A.reduce((q,p)=>q+p[j],0)/A.length);
const g3Dir=k=>G=>{const R=G.RG[k];return R.length>1?(g3Cen(R[0])[0]<g3Cen(R[1])[0]?R[0]:R[1]):R[0]};
function g3Perto(G,t){const P=G.pos;let bi=0,bd=1e18;for(let i=0;i<P.length/3;i++){const d=(P[i*3]-t[0])**2+(P[i*3+1]-t[1])**2+(P[i*3+2]-t[2])**2;if(d<bd){bd=d;bi=i}}return [P[bi*3],P[bi*3+1],P[bi*3+2]]}
/* ponto do anel do tronco (à altura y0) com x≈fração da meia-largura, à frente (s=1) ou atrás (s=-1) */
function g3Tronco(G,k,y0,fx,s){const A=G.RG[k][0],hw=Math.max(...A.map(p=>Math.abs(p[0]))),xt=fx*hw,lado=A.filter(p=>s>0?p[2]>g3Cen(A)[2]:p[2]<g3Cen(A)[2]);
  const q=lado.reduce((m,p)=>Math.abs(p[0]-xt)<Math.abs(m[0]-xt)?p:m,lado[0]);return g3Perto(G,[q[0],y0,q[2]])}
/* ponto da linha média de um membro, à frente (s=1) ou atrás (s=-1) */
const g3Meio=(A,s)=>{const xs=A.map(p=>p[0]),zs=A.map(p=>p[2]),cx=(Math.min(...xs)+Math.max(...xs))/2,cz=(Math.min(...zs)+Math.max(...zs))/2,L=A.filter(p=>s>0?p[2]>cz:p[2]<cz);return L.reduce((m,p)=>Math.abs(p[0]-cx)<Math.abs(m[0]-cx)?p:m,L[0])};
const G3_PREGA={
  p_peito:G=>g3Tronco(G,'peito',G.RG.peito[0][0][1]+G.H*.025,-.5,1),
  p_axilar:G=>{const A=G.RG.peito[0],q=A.reduce((m,p)=>p[0]<m[0]?p:m,A[0]);return [q[0]*.97,q[1]-G.H*.035,q[2]+G.H*.006]},
  p_tricipite:G=>g3Meio(g3Dir('braco')(G),-1),
  p_bicipite:G=>g3Meio(g3Dir('braco')(G),1),
  p_subescapular:G=>g3Tronco(G,'peito',G.RG.peito[0][0][1]-G.H*.045,-.45,-1),
  p_abdominal:G=>g3Tronco(G,'cintura',G.RG.cintura[0][0][1]-G.H*.012,-.14,1),
  p_suprailiaca:G=>g3Tronco(G,'cintura',G.RG.cintura[0][0][1]-G.H*.025,-.72,1),
  p_coxa:G=>g3Meio(g3Dir('coxa')(G),1)};
/* vista de cada local: de frente, de costas, ou a três quartos pela direita do cliente (linha axilar média) */
const G3_ANG={p_axilar:.6};
const G3_FITA={cintura:'cintura',anca:'anca',per_torax:'peito',per_braco:'braco',per_coxa:'coxa',per_gemeo:'gemeo'};
/* imagem do local, guardada por medidas + local */
function g3Imagem(id){const g=GM[id];if(!g||typeof ecMed!=='function'||!EC3)return null;const {x,ref}=g3Ref(bm3Dados()),M=ecMed(x);if(!M)return null;
  const ch=id+JSON.stringify([M.s,M.H,M.P]);if(G3.cache.has(ch))return G3.cache.get(ch);let G=null;try{G=ec3Corpo(M)}catch(e){return null}if(!G)return null;
  const costas=g.v==='c',ang=G3_ANG[id]!=null?G3_ANG[id]:costas?Math.PI:0,ou=[1,.86,.55,1],aneis=[],k=G3_FITA[id];
  if(k&&G.RG[k]){const A=G.RG[k].length>1?g3Dir(k)(G):G.RG[k][0];aneis.push({pts:A,cor:ou,esp:[1,1.006,1.012,1.018]})}
  const F=g3Frame(G,ang,aneis);if(!F)return null;const c=document.createElement('canvas');c.width=F.W;c.height=F.Hc;const x2=c.getContext('2d');x2.drawImage(G3.cv,0,0);
  x2.strokeStyle='#ecd4a0';x2.fillStyle='#ecd4a0';x2.lineCap='round';
  if(g.d.t==='prega'&&G3_PREGA[id]){const [px,py]=F.sc(G3_PREGA[id](G)),r=g.d.a*Math.PI/180,ux=Math.cos(r),uy=Math.sin(r),L=20,s=6;
    x2.lineWidth=5;[-1,1].forEach(q=>{x2.beginPath();x2.moveTo(px-ux*L-uy*s*q,py-uy*L+ux*s*q);x2.lineTo(px+ux*L-uy*s*q,py+uy*L+ux*s*q);x2.stroke()});
    x2.lineWidth=2;x2.globalAlpha=.6;x2.beginPath();x2.arc(px,py,32,0,7);x2.stroke();x2.globalAlpha=1}
  else if(g.d.t==='alt'){let top=1e9,bot=-1e9;for(let i=0;i<G.pos.length/3;i+=3){const q=F.sc([G.pos[i*3],G.pos[i*3+1],G.pos[i*3+2]]);if(q[1]<top)top=q[1];if(q[1]>bot)bot=q[1]}
    const xr=F.W*.86;x2.lineWidth=4;x2.beginPath();x2.moveTo(xr,top-6);x2.lineTo(xr,bot+4);x2.stroke();x2.lineWidth=6;x2.beginPath();x2.moveTo(F.W*.44,top-3);x2.lineTo(xr+14,top-3);x2.stroke();
    x2.lineWidth=2;for(let i=0;i<=10;i++){const y=top+(bot-top)*i/10;x2.beginPath();x2.moveTo(xr-10,y);x2.lineTo(xr+10,y);x2.stroke()}}
  const out={src:c.toDataURL('image/png'),ref};G3.cache.set(ch,out);if(G3.cache.size>40)G3.cache.delete(G3.cache.keys().next().value);return out}
function g3Troca(id){const v=$('setBox')&&$('setBox').querySelector('.gmV');if(!v)return;const svg=v.querySelector('svg.gmF');if(!svg)return;
  const pinta=()=>{if(!v.isConnected||v.dataset.gm3===id)return;let o=null;try{o=g3Imagem(id)}catch(e){console.warn('guia 3D',e)}if(!o)return;
    const im=Object.assign(document.createElement('img'),{className:'gmF gmF3',src:o.src,alt:svg.getAttribute('aria-label')||''});v.querySelector('svg.gmF')?.replaceWith(im);v.dataset.gm3=id;
    if(o.ref){const s=v.querySelector('small');if(s&&!s.querySelector('.gm3R'))s.insertAdjacentHTML('beforeend','<span class="gm3R"> · proporções de referência até escreveres altura e peso</span>')}};
  if(EC3)pinta();else if(typeof ec3Pronto==='function')ec3Pronto().then(d=>{if(d)pinta()})}
const _gmAbrir71=gmAbrir;
gmAbrir=function(id){_gmAbrir71(id);g3Troca(id)};
window.__lpGM.abrir=gmAbrir;window.__lpG3=G3;
