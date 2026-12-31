/* v65: o estúdio corporal passa a usar um corpo humano anatómico (malha do MakeHuman, CC0), deformado pelas medidas.
   Como: a malha base (homem ou mulher) é escalada à altura do cliente; depois cada zona é alargada ou estreitada à volta
   do seu eixo (tronco, pernas, braços), com fatores que passam suavemente de um ponto de medida para o seguinte e se
   misturam nas articulações pelos pesos do esqueleto. Os fatores são acertados até o perímetro de fita (envolvente
   convexa) da figura em cada ponto ser o medido. Cabeça, mãos e pés mantêm a forma. */
let EC3=null,EC3p=null;
function ec3Pronto(){if(EC3)return Promise.resolve(EC3);if(EC3p)return EC3p;
  EC3p=(async()=>{if(typeof DecompressionStream!=='function'||typeof EC3D_BIN!=='string')return null;
    const bin=Uint8Array.from(atob(EC3D_BIN),c=>c.charCodeAt(0)),buf=await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    const M=EC3D_META,N=M.N,T=M.T,u8=new Uint8Array(buf);let o=0;
    const pl=n=>{const r=new Int16Array(n);for(let i=0;i<n;i++)r[i]=(u8[o+i]|u8[o+n+i]<<8)<<16>>16;o+=2*n;return r};
    const cm=pl(N*3),cd=pl(N*3),pw=u8.subarray(o,o+N*6);o+=N*6;const ro=u8.subarray(o,o+N*2);o+=N*2;const di=pl(T*3),idx=new Uint16Array(T*3);let ac=0;for(let i=0;i<T*3;i++){ac+=di[i];idx[i]=ac}
    const i16=new Int16Array(N*6);for(let i=0;i<N;i++)for(let k=0;k<3;k++){const c=cm[k*N+i];i16[i*3+k]=c;i16[N*3+i*3+k]=c+cd[k*N+i]}const W=new Float32Array(N*6);for(let i=0;i<N;i++){let s=0;for(let k=0;k<6;k++)s+=pw[i*6+k];for(let k=0;k<6;k++)W[i*6+k]=s?pw[i*6+k]/s:(k===1?1:0)}
    const X={N,T,idx,W,s:{}};[['m',0],['f',1]].forEach(([sx,j])=>{const P=new Float32Array(N*3);for(let i=0;i<N*3;i++)P[i]=i16[j*N*3+i]/M.Q;
      const r=new Float32Array(N);for(let i=0;i<N;i++)r[i]=ro[j*N+i];X.s[sx]=ec3Prep(P,r,M[sx],X)});return EC3=X})().catch(e=>{console.warn('corpo 3D',e);return null});return EC3p}
const ec3Tab=(L,a)=>{/* L: linhas [a, ...valores] ordenadas por a; interpolação linear com extremos fixos */
  if(a<=L[0][0])return L[0].slice(1);const n=L.length;if(a>=L[n-1][0])return L[n-1].slice(1);let lo=0,hi=n-1;while(hi-lo>1){const m=(lo+hi)>>1;if(L[m][0]<=a)lo=m;else hi=m}
  const t=(a-L[lo][0])/(L[hi][0]-L[lo][0]);return L[lo].slice(1).map((v,i)=>v+(L[hi][i+1]-v)*t)};
function ec3Prep(P,roupa,D,X){const N=X.N,ax=D.ax,o=ax.bracoO,n=ax.bracoN,C=[0,1,2,3,4,5].map(()=>new Float32Array(N*3)),A=[0,1,2,3,4,5].map(()=>new Float32Array(N));
  for(let i=0;i<N;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];
    const t0=ec3Tab(ax.tronco,y);C[0].set([t0[0],y,t0[1]],i*3);A[0][i]=y;
    const l=ec3Tab(ax.perna,y);C[4].set([l[0],y,l[1]],i*3);C[5].set([-l[0],y,l[1]],i*3);A[4][i]=A[5][i]=y;
    [[2,1],[3,-1]].forEach(([k,sx])=>{const oo=[sx*o[0],o[1],o[2]],nn=[sx*n[0],n[1],n[2]],t=(x-oo[0])*nn[0]+(y-oo[1])*nn[1]+(z-oo[2])*nn[2],c=ec3Tab(ax.braco,t);C[k].set([sx*c[0],c[1],c[2]],i*3);A[k][i]=t})}
  /* v71: roupa de treino desenhada no shader, por altura, com orlas direitas e uma costura dourada. Aqui fica só onde ela
     pode existir (tronco e pernas, pelos pesos do esqueleto: mãos encostadas às coxas e braços ficam de fora) e as alturas
     das orlas: calções do meio da coxa até logo abaixo da cintura (tapam os glúteos por inteiro) e, na mulher, um top à volta do peito. Por baixo da roupa a malha
     é alisada, como um tecido justo faria (sem mamilos nem relevo genital). */
  const R=new Float32Array(N),Hb=D.H,yy=D.y,f=D===EC3D_META.f,sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)},nit=v=>Math.min(1,Math.max(0,(v-.6)*5+.5));
  const fb=[yy.virilha-.085*Hb,Math.min(yy.anca+(f?.088:.118)*Hb,(yy.cintura||1e9)-.012*Hb),f?yy.peito-.07*Hb:-1e4,f?yy.peito+.045*Hb:-1e4],dentro=y=>{const g=.02*Hb,a=sm(fb[0]-g,fb[0],y)*(1-sm(fb[1],fb[1]+g,y)),b=f?sm(fb[2]-g,fb[2],y)*(1-sm(fb[3],fb[3]+g,y)):0;return Math.max(a,b)};
  for(let i=0;i<N;i++){const w=X.W.subarray(i*6,i*6+6);R[i]=nit(w[0]+w[4]+w[5])}
  if(!X.viz){const nb=Array.from({length:N},()=>new Set()),ix=X.idx;for(let t=0;t<ix.length;t+=3){const a=ix[t],b=ix[t+1],c=ix[t+2];nb[a].add(b).add(c);nb[b].add(a).add(c);nb[c].add(a).add(b)}X.viz=nb.map(q=>Uint16Array.from(q))}
  const wl=new Float32Array(N);for(let i=0;i<N;i++)wl[i]=R[i]*dentro(P[i*3+1]);
  /* na mulher, o top de desporto comprime o peito: a saliência à frente do esterno fica a cerca de um terço, com transição suave */
  if(f){let zs=-1e9;for(let i=0;i<N;i++){const y=P[i*3+1];if(Math.abs(P[i*3])<1.5&&Math.abs(y-yy.peito)<.03*Hb&&X.W[i*6]>.9)zs=Math.max(zs,P[i*3+2])}
    if(zs>-1e9){const ys=yy.peito-.012*Hb;for(let i=0;i<N;i++){const y=P[i*3+1],z=P[i*3+2],d=z-zs+2.5;if(d<=0||X.W[i*6]<.5)continue;
      const g=Math.exp(-Math.pow((y-ys)/(.05*Hb),2))*Math.min(1,(X.W[i*6]-.5)*4);P[i*3+2]=z-d*.72*g}}}
  for(let i=0;i<N;i++)if(wl[i])wl[i]=Math.min(1,wl[i]*1.4);
  for(let it=0;it<10;it++){const Q=P.slice();for(let i=0;i<N;i++){if(!wl[i])continue;const v=X.viz[i];let x=0,y=0,z=0;for(const j of v){x+=Q[j*3];y+=Q[j*3+1];z+=Q[j*3+2]}const n=v.length,w=wl[i]*.5;
    P[i*3]+=(x/n-Q[i*3])*w;P[i*3+1]+=(y/n-Q[i*3+1])*w;P[i*3+2]+=(z/n-Q[i*3+2])*w}}
  /* Taubin (λ/μ): tira o relevo fino sem encolher o volume */
  for(let it=0;it<24;it++){const k=it%2?-.53:.5,Q=P.slice();for(let i=0;i<N;i++){if(!wl[i])continue;const v=X.viz[i];let x=0,y=0,z=0;for(const j of v){x+=Q[j*3];y+=Q[j*3+1];z+=Q[j*3+2]}const n=v.length,w=wl[i]*k;
    P[i*3]+=(x/n-Q[i*3])*w;P[i*3+1]+=(y/n-Q[i*3+1])*w;P[i*3+2]+=(z/n-Q[i*3+2])*w}}
  return {P,roupa:R,fb,D,C,A}}
const ec3Perf=(L,x)=>{if(x<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(x<=L[i][0]){const a=L[i-1],b=L[i],t=(x-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*t}return L[L.length-1][1]};
function ec3Deforma(S,X,H,f){const N=X.N,P=S.P,W=X.W,y=S.D.y,s=H/S.D.H,out=new Float32Array(N*3),ax=S.D.ax,l=(a,v)=>1+(a-1)*v;
  const pT=[[0,f.anca],[y.virilha,f.anca],[y.anca,f.anca],[y.cintura,f.cintura],[y.peito,f.peito],[S.D.H*.8,l(f.peito,.6)],[S.D.H*.86,l(f.peito,.3)],[S.D.H,l(f.peito,.3)]];
  const pL=[[0,1],[y.tornozelo,l(f.gemeo,.35)],[y.gemeo,f.gemeo],[y.joelho,l((f.gemeo+f.coxa)/2,.85)],[y.coxa,f.coxa],[y.anca,f.anca],[S.D.H,f.anca]];
  const tb=(ax.cotovelo)*.5,pA=[[-12,l(f.peito,.6)],[0,(l(f.peito,.6)+f.braco)/2],[tb,f.braco],[ax.cotovelo,l(f.braco,.75)],[ax.cotovelo+(ax.pulso-ax.cotovelo)*.3,l(f.braco,.7)],[ax.pulso,l(f.braco,.3)],[ax.pulso+12,l(f.braco,.12)]];
  const fT=new Float32Array(N),fL=new Float32Array(N),fA=[new Float32Array(N),new Float32Array(N)];for(let i=0;i<N;i++){fT[i]=ec3Perf(pT,S.A[0][i]);fL[i]=ec3Perf(pL,S.A[4][i]);fA[0][i]=ec3Perf(pA,S.A[2][i]);fA[1][i]=ec3Perf(pA,S.A[3][i])}
  for(let i=0;i<N;i++){const j=i*3,vx=P[j],vy=P[j+1],vz=P[j+2];let ox=0,oy=0,oz=0;
    for(let k=0;k<6;k++){const w=W[i*6+k];if(!w)continue;let tx=vx,ty=vy,tz=vz;
      if(k===1){}else{const c=S.C[k],cx=c[j],cy=c[j+1],cz=c[j+2],fk=k===0?fT[i]:k>3?fL[i]:fA[k-2][i];
        if(k===2||k===3){tx=cx+(vx-cx)*fk;ty=cy+(vy-cy)*fk;tz=cz+(vz-cz)*fk}else{tx=cx+(vx-cx)*fk;tz=cz+(vz-cz)*fk}}
      ox+=w*tx;oy+=w*ty;oz+=w*tz}
    out[j]=ox*s;out[j+1]=oy*s;out[j+2]=oz*s}
  return out}
function ec3Base(n){let u=[n[1]*0-n[2]*0,n[2]*1-n[0]*0,0];/* u = n × z */u=[n[1],-n[0],0];let l=Math.hypot(...u);if(l<1e-6){u=[1,0,0];l=1}u=u.map(q=>q/l);const v=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]];return [u,v]}
function ec3Fita(Pos,X,E,s){/* perímetro de fita (envolvente convexa) no plano do ponto de medida + o contorno para desenhar */
  const o=E.o.map(q=>q*s),n=E.n,[u,v]=ec3Base(n),pts=[],ix=X.idx;
  for(const ti of E.T){const a=ix[ti*3],b=ix[ti*3+1],c=ix[ti*3+2],d=[a,b,c].map(q=>(Pos[q*3]-o[0])*n[0]+(Pos[q*3+1]-o[1])*n[1]+(Pos[q*3+2]-o[2])*n[2]);
    [[a,b,d[0],d[1]],[b,c,d[1],d[2]],[c,a,d[2],d[0]]].forEach(([p,q,dp,dq])=>{if((dp<=0)!==(dq<=0)){const t=dp/(dp-dq),w=[0,1,2].map(k=>Pos[p*3+k]+(Pos[q*3+k]-Pos[p*3+k])*t-o[k]);pts.push([w[0]*u[0]+w[1]*u[1]+w[2]*u[2],w[0]*v[0]+w[1]*v[1]+w[2]*v[2]])}})}
  if(pts.length<3)return {P:0,L:[]};pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(O,A,B)=>(A[0]-O[0])*(B[1]-O[1])-(A[1]-O[1])*(B[0]-O[0]),lo=[],up=[];
  for(const p of pts){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}for(let i=pts.length-1;i>=0;i--){const p=pts[i];while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}
  const h=lo.slice(0,-1).concat(up.slice(0,-1));let P=0;for(let i=0;i<h.length;i++){const a=h[i],b=h[(i+1)%h.length];P+=Math.hypot(a[0]-b[0],a[1]-b[1])}
  const cx=h.reduce((t,p)=>t+p[0],0)/h.length,cy=h.reduce((t,p)=>t+p[1],0)/h.length,L=h.concat([h[0]]).map(p=>{const x=cx+(p[0]-cx)*1.012,y=cy+(p[1]-cy)*1.012;return [0,1,2].map(k=>o[k]+u[k]*x+v[k]*y)});
  return {P,L,c:[0,1,2].map(k=>o[k]+u[k]*cx+v[k]*cy)}}
const EC3_K=['peito','cintura','anca','braco','coxa','gemeo'];
/* figura: deforma, mede e acerta (3 passagens) até cada perímetro ser o medido */
function ec3Corpo(M){const X=EC3,S=X&&X.s[M.s];if(!S)return null;const s=M.H/S.D.H,f={};EC3_K.forEach(k=>f[k]=M.P[k]/(S.D.E[k].P*s));let Pos,F;
  for(let it=0;it<6;it++){Pos=ec3Deforma(S,X,M.H,f);F={};EC3_K.forEach(k=>{F[k]=ec3Fita(Pos,X,S.D.E[k],s);if(F[k].P>0&&it<5)f[k]*=M.P[k]/F[k].P})}
  const RG={};EC3_K.forEach(k=>{const L0=F[k].L,c=[0,1,2].map(j=>L0.reduce((q,p)=>q+p[j],0)/L0.length),L=L0.map(p=>[c[0]+(p[0]-c[0])*1.006,p[1],c[2]+(p[2]-c[2])*1.006]);RG[k]=k==='braco'||k==='coxa'||k==='gemeo'?[L,L.map(p=>[-p[0],p[1],p[2]])]:[L]});
  return {pos:Pos,idx:X.idx,nor:ecNormais(Pos,X.idx),roupa:S.roupa,faixa:S.fb.map(v=>v>-1e3?v*s:v),RG,H:M.H,medido:Object.fromEntries(EC3_K.map(k=>[k,F[k].P])),fat:f}}
/* silhueta do "antes": cortes horizontais a cada 3% da altura */
function ec3Silhueta(G){const P=G.pos,ix=G.idx,H=G.H,out=[];for(let y=H*.03;y<H*.99;y+=H*.03){for(let t=0;t<ix.length;t+=3){const a=ix[t],b=ix[t+1],c=ix[t+2],da=P[a*3+1]-y,db=P[b*3+1]-y,dc=P[c*3+1]-y;
    if((da>0&&db>0&&dc>0)||(da<0&&db<0&&dc<0))continue;const q=[];[[a,b,da,db],[b,c,db,dc],[c,a,dc,da]].forEach(([p,r,dp,dr])=>{if((dp<=0)!==(dr<=0)){const k=dp/(dp-dr);q.push(P[p*3]+(P[r*3]-P[p*3])*k,y,P[p*3+2]+(P[r*3+2]-P[p*3+2])*k)}});if(q.length===6)out.push(...q)}}
  return new Float32Array(out)}
window.__lpEC3={pronto:ec3Pronto,corpo:ec3Corpo};
