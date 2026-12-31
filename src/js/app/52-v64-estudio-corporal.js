/* v64: Estúdio corporal — a ficha do cliente abre com uma figura 3D construída a partir das medidas da pessoa.
   Como é feita: um corpo base (homem ou mulher) em secções elípticas; em cada altura onde se mediu (peito, cintura, anca,
   braço, coxa, gémeo) a secção tem exatamente esse perímetro (perímetro da elipse pela aproximação de Ramanujan) e a altura
   vem da avaliação. Entre medidas, a forma é suavizada (Catmull-Rom). Uma medida que falte é estimada a partir das outras
   (ou do IMC) e aparece como "estimada". É uma representação de volumes e proporções, não um scan.
   Desenho próprio em WebGL (sem bibliotecas), leve para tablet e sem internet. Antes ⟷ Agora transforma a figura entre
   duas avaliações. Por baixo: pontos fortes e pontos a melhorar, a partir das mesmas tabelas que a avaliação usa. */
const EC={on:false,raf:0,ang:.35,alvo:null,auto:true,t:1,hi:null,A:null,B:null,M:null,gl:null,arr:null,vis:true,io:null,ul:0};
const EC_BASE={m:{peito:.56,cintura:.48,anca:.56,braco:.175,coxa:.31,gemeo:.21},f:{peito:.535,cintura:.43,anca:.58,braco:.165,coxa:.325,gemeo:.205}};
const EC_NOME={peito:'Tórax',cintura:'Cintura',anca:'Anca',braco:'Braço',coxa:'Coxa',gemeo:'Gémeo'};
const EC_TRONCO=['peito','cintura','anca'],EC_MEMB=['braco','coxa','gemeo'];
/* perímetro → semi-eixos (a lateral, b profundidade = k·a), pela inversa exata da fórmula de Ramanujan */
const ecRam=(P,k)=>{const f=Math.PI*(3*(1+k)-Math.sqrt((3+k)*(1+3*k)));return [P/f,P/f*k]};
function ecMed(x){if(!x||!(x.altura>100)||!(x.peso>25))return null;const s=x.sexo==='f'?'f':'m',H=+x.altura,p=x.per||{},B=EC_BASE[s];
  const real={peito:p.torax,cintura:x.cintura,anca:x.anca,braco:p.braco,coxa:p.coxa,gemeo:p.gemeo},ks=Object.keys(B).filter(k=>+real[k]>0);
  const bmi=x.peso/(H/100)**2,f=ks.length?ks.reduce((t,k)=>t+real[k]/(B[k]*H),0)/ks.length:Math.sqrt(bmi/22.5);
  /* medida em falta: perímetro do corpo base à altura do cliente × fator das medidas conhecidas da mesma família
     (membros pelos membros, tronco pelo tronco), atenuado; sem nenhuma, pelo IMC */
  const P={},est={},S3=typeof EC3!=='undefined'&&EC3&&EC3.s[s],FAM={braco:'m',coxa:'m',gemeo:'m',peito:'t',cintura:'t',anca:'t'};
  const fk=k=>S3?real[k]/(S3.D.E[k].P*H/S3.D.H):real[k]/(B[k]*H),med=L=>L.length?L.reduce((a,b)=>a+b,0)/L.length:null;
  for(const k in B){const v=+real[k];if(v>0)P[k]=Math.max(B[k]*H*.55,Math.min(B[k]*H*2.1,v));else{const q=med(ks.filter(j=>FAM[j]===FAM[k]).map(fk))??med(ks.map(fk))??Math.sqrt(bmi/22.5),fe=Math.max(.75,Math.min(1.6,1+(q-1)*.85));
    P[k]=(S3?S3.D.E[k].P*(H/S3.D.H):B[k]*H)*fe;est[k]=1}}
  /* gémeo e coxa estimam-se melhor um pelo outro (razões médias de adultos, NHANES: gémeo ≈ 0,72 × coxa média nos homens, 0,69 nas mulheres) */
  const rg=s==='f'?.69:.72;if(est.gemeo&&real.coxa>0)P.gemeo=real.coxa*rg;else if(est.coxa&&real.gemeo>0)P.coxa=real.gemeo/rg;
  return {s,H,peso:+x.peso,bmi,P,est,data:x.data,real}}
const ecMix=(A,B,t)=>{if(!A||t>=1)return B;const P={};for(const k in B.P)P[k]=A.P[k]+(B.P[k]-A.P[k])*t;return {...B,H:A.H+(B.H-A.H)*t,bmi:A.bmi+(B.bmi-A.bmi)*t,P}};
/* ---------- malha ---------- */
const cr=(p0,p1,p2,p3,t)=>{const t2=t*t,t3=t2*t;return .5*(2*p1+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t2+(-p0+3*p1-3*p2+p3)*t3)};
function ecLoft(G,S,N,cap){/* S: estações {c:[x,y,z],u,v,a,b}; interpola 4 passos por intervalo */
  const R=[],K=4;for(let i=0;i<S.length-1;i++)for(let j=0;j<(i===S.length-2?K+1:K);j++){const t=j/K,a=S[Math.max(0,i-1)],b=S[i],c=S[i+1],d=S[Math.min(S.length-1,i+2)];
    const I=k=>cr(a[k],b[k],c[k],d[k],t),C=[0,1,2].map(q=>cr(a.c[q],b.c[q],c.c[q],d.c[q],t));R.push({c:C,u:b.u,v:b.v,a:Math.max(.2,I('a')),b:Math.max(.2,I('b'))})}
  const o=G.p.length/3;R.forEach(r=>{for(let k=0;k<N;k++){const th=k/N*Math.PI*2,ca=Math.cos(th),sa=Math.sin(th);for(let q=0;q<3;q++)G.p.push(r.c[q]+r.u[q]*r.a*ca+r.v[q]*r.b*sa)}});
  for(let i=0;i<R.length-1;i++)for(let k=0;k<N;k++){const a=o+i*N+k,b=o+i*N+(k+1)%N,c=a+N,d=b+N;G.i.push(a,c,b,b,c,d)}
  if(cap){[[0,o],[R.length-1,o+(R.length-1)*N]].forEach(([ri,base],e)=>{const ci=G.p.length/3;G.p.push(...R[ri].c);for(let k=0;k<N;k++)e?G.i.push(ci,base+k,base+(k+1)%N):G.i.push(ci,base+(k+1)%N,base+k)})}
  R.forEach((r,i)=>{if(i%2===0){const L=[];for(let k=0;k<=N;k++){const th=k/N*Math.PI*2;L.push(r.c.map((q,z)=>q+r.u[z]*r.a*Math.cos(th)+r.v[z]*r.b*Math.sin(th)))}G.g.push(L)}})}
function ecElip(G,c,r,ax){/* elipsoide; ax = [eixo1,eixo2,eixo3] unitários */const NU=18,NV=12,o=G.p.length/3;ax=ax||[[1,0,0],[0,1,0],[0,0,1]];
  for(let i=0;i<=NV;i++){const ph=i/NV*Math.PI,sp=Math.sin(ph),cp=Math.cos(ph);for(let j=0;j<NU;j++){const th=j/NU*Math.PI*2,x=sp*Math.cos(th)*r[0],y=cp*r[1],z=sp*Math.sin(th)*r[2];
    for(let q=0;q<3;q++)G.p.push(c[q]+ax[0][q]*x+ax[1][q]*y+ax[2][q]*z)}}
  for(let i=0;i<NV;i++)for(let j=0;j<NU;j++){const a=o+i*NU+j,b=o+i*NU+(j+1)%NU;G.i.push(a,a+NU,b,b,a+NU,b+NU)}}
function ecMalha(M){const {H,P,s}=M,f=s==='f',G={p:[],i:[],g:[]},RG={},X=[1,0,0],Z=[0,0,1],fat=Math.max(.85,Math.min(1.35,Math.sqrt(M.bmi/22.5)));
  const [ha,hb]=ecRam(P.anca,f?.72:.68),[wa,wb]=ecRam(P.cintura,f?.72:.8),[ca,cb]=ecRam(P.peito,f?.68:.68),SH=Math.max(H*(f?.108:.12),ca*1.04),
    [na,nb]=ecRam((f?33:38)*(H/(f?163:176))*Math.min(1.25,fat),.92),L=(a,b,t)=>a+(b-a)*t,yw=f?.622:.612,gl=f?.27:.27;
  /* tronco: secções elípticas; o deslocamento em profundidade dá o perfil (peito à frente, lombar, glúteos atrás) */
  const T=[[.452,ha*.78,hb*.66,-hb*.1],[.48,ha*.95,hb*.9,-hb*gl],[.515,ha,hb,-hb*gl],[.565,L(ha,wa,.55),L(hb,wb,.55),-hb*.06],[yw,wa,wb,wb*.02],[.665,L(wa,ca,.55),L(wb,cb,.55),cb*.06],
    [.715,ca,cb,cb*.12],[.755,L(ca,SH,.4),cb*.95,cb*.07],[.785,SH*.88,cb*.82,0],[.806,SH*.7,cb*.64,-cb*.05],[.82,SH*.48,cb*.52,-cb*.07],[.832,na*1.45,nb*1.25,-cb*.08],[.842,na*1.12,nb*1.05,-nb*.12],[.858,na,nb,-nb*.05],[.874,na*.97,nb*.97,nb*.05]]
    .map(([y,a,b,z])=>({c:[0,y*H,z],u:X,v:Z,a,b}));
  ecLoft(G,T,44,true);
  RG.cintura=[{c:[0,yw*H,wb*.02],u:X,v:Z,a:wa,b:wb}];RG.anca=[{c:[0,.515*H,-hb*gl],u:X,v:Z,a:ha,b:hb}];RG.peito=[{c:[0,.715*H,cb*.12],u:X,v:Z,a:ca,b:cb}];
  if(f){const r=Math.min(.046,Math.max(.028,.034*Math.sqrt(P.peito/(EC_BASE.f.peito*H))))*H;[-1,1].forEach(sx=>ecElip(G,[sx*ca*.4,.703*H,cb*.12+cb*.7],[r,r*.86,r*.7]))}
  /* cabeça com queixo, face e crânio */
  const HD=[[.872,na*.9,nb*.9,.004],[.884,.034,.04,.014],[.9,.039,.05,.011],[.92,.042,.055,.007],[.945,.043,.056,.002],[.965,.041,.053,-.002],[.982,.034,.045,-.004],[.994,.02,.028,-.004],[.999,.006,.008,-.003]]
    .map(([y,a,b,z],i)=>({c:[0,y*H,z*H+(i?0:0)],u:X,v:Z,a:i?a*H:a,b:i?b*H:b}));ecLoft(G,HD,32,true);
  ecElip(G,[0,.922*H,.062*H],[.006*H,.013*H,.008*H]);[-1,1].forEach(sx=>ecElip(G,[sx*.042*H,.93*H,-.002*H],[.004*H,.011*H,.007*H]));
  /* pernas: a coxa nasce dentro da anca para o contorno ser contínuo */
  const xh=ha*.46,xf=ha*.46+.014*H,yt=.49,ya=.045,lx=y=>xh+(xf-xh)*(yt-y)/(yt-ya),gq=P.gemeo/P.coxa;
  const LG=[[.49,1.02,.92,-.004],[.46,1.04,.94,.002],[.43,1,.95,.004],[.37,.87,.95,.006],[.32,.74,.96,.006],[.29,Math.max(.63,gq*.98),.95,.006],[.262,.95*gq,.9,-.002],[.24,.99*gq,.86,-.008],[.215,gq,.85,-.012],[.17,.86*gq,.88,-.008],[.12,.7*gq,.9,-.003],[.075,.6*gq,.9,0],[.05,.6*gq,.9,0]];
  [-1,1].forEach(sx=>{const S=LG.map(([y,m,k,z])=>{const [a,b]=ecRam(P.coxa*m,k);return {c:[sx*lx(y),y*H,z*H],u:X,v:Z,a,b}});ecLoft(G,S,30,true);
    ecElip(G,[sx*xf,.024*H,.04*H],[.026*H,.023*H,.074*H]);
    (RG.coxa=RG.coxa||[]).push({...S[2]});(RG.gemeo=RG.gemeo||[]).push({...S[8]})});
  /* braços em A (12°): deltoide arredondado a cobrir o ombro, cotovelo, antebraço, pulso e mão achatada (palma virada para a coxa) */
  const ang=12*Math.PI/180,w=P.braco,AR=[[-.012,1.05,.95],[.02,1.13,.93],[.06,1.07,.9],[.092,1,.9],[.14,.9,.9],[.172,.8,.92],[.205,.9,.86],[.25,.76,.8],[.3,.6,.72],[.322,.55,.7]];
  [-1,1].forEach(sx=>{const j=[sx*SH*.86,.792*H,-cb*.04],[da]=ecRam(w*1.13,.92);ecElip(G,[sx*SH*.84,.789*H,-cb*.04],[da*.98,da*.95,da*1.02]);d=[sx*Math.sin(ang),-Math.cos(ang),0],u=[Math.cos(ang),sx*Math.sin(ang),0];
    const S=AR.map(([t,m,k])=>{const [a,b]=ecRam(w*m,k);return {c:j.map((q,i)=>q+d[i]*t*H),u,v:Z,a,b}});
    [[.345,.0105,.024],[.375,.011,.025],[.405,.0095,.021],[.43,.0065,.015],[.44,.003,.006]].forEach(([t,a,b])=>S.push({c:j.map((q,i)=>q+d[i]*t*H+(i===2?.004*H:0)),u,v:Z,a:a*H,b:b*H}));
    ecLoft(G,S,26,true);(RG.braco=RG.braco||[]).push({...S[3]})});
  return {pos:new Float32Array(G.p),idx:new Uint16Array(G.i),nor:ecNormais(G.p,G.i),fan:G.g,RG,H}}
function ecNormais(p,ix){const n=new Float32Array(p.length);for(let i=0;i<ix.length;i+=3){const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3,
  ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;
  for(const q of [a,b,c]){n[q]+=x;n[q+1]+=y;n[q+2]+=z}}
  for(let i=0;i<n.length;i+=3){const l=Math.hypot(n[i],n[i+1],n[i+2])||1;n[i]/=l;n[i+1]/=l;n[i+2]/=l}return n}
const ecAnel=(r,e,n=64)=>{const L=[];for(let k=0;k<=n;k++){const th=k/n*Math.PI*2;L.push(r.c.map((q,z)=>q+(r.u[z]*r.a*Math.cos(th)+r.v[z]*r.b*Math.sin(th))*(e||1)))}return L};
/* ---------- WebGL ---------- */
const EC_VS='attribute vec3 p;attribute vec3 n;attribute float r;uniform mat4 M,V;varying vec3 vN,vW;varying float vR;void main(){vec4 w=M*vec4(p,1.);vW=w.xyz;vN=mat3(M)*n;vR=r;gl_Position=V*w;}';
const EC_FS='precision mediump float;varying vec3 vN,vW;varying float vR;uniform vec3 cam,ouro;uniform float H,scan,claro;uniform vec4 faixa;void main(){vec3 N=normalize(vN),Vd=normalize(cam-vW);float fr=pow(1.-abs(dot(N,Vd)),2.3);'+
 'float di=abs(dot(N,normalize(vec3(-.35,.6,.75))));float st=H*.024;float d=abs(fract(vW.y/st)-.5)*st;float ln=1.-smoothstep(.09,.2,d);float sc=exp(-pow((vW.y-scan)/(H*.012),2.));'+
 /* v71: roupa por altura (orlas direitas) com costura; claro>1 = versão porcelana para fundos claros */
 'float pc=clamp(claro-1.,0.,1.),e=H*.0025,y=vW.y,el=clamp(vR,0.,1.);float b1=smoothstep(faixa.x-e,faixa.x+e,y)*(1.-smoothstep(faixa.y-e,faixa.y+e,y)),b2=smoothstep(faixa.z-e,faixa.z+e,y)*(1.-smoothstep(faixa.w-e,faixa.w+e,y));float rp=el*max(b1,b2);'+
 'float w=H*.0022;float cs=el*(exp(-pow((y-faixa.x)/w,2.))+exp(-pow((y-faixa.y)/w,2.))+exp(-pow((y-faixa.z)/w,2.))+exp(-pow((y-faixa.w)/w,2.)));'+
 'vec3 base=mix(mix(vec3(.07,.062,.052),vec3(.16,.14,.12),min(claro,1.)),vec3(.72,.67,.6),pc)+vec3(.11,.092,.066)*di*(1.+pc);vec3 pele=base+ouro*(fr*mix(1.1,.5,pc)+ln*.035+sc*.5);'+
 'vec3 tec=mix(vec3(.05,.045,.04),vec3(.3,.27,.23),pc)+vec3(.075,.066,.056)*di*(1.+pc)+ouro*(fr*.7+sc*.3);'+
 /* v82: acabamento único em toda a app — corpo sólido com luz de estúdio (principal à esquerda, enchimento à direita, contraluz) */
 'if(pc>.5){vec3 n2=dot(N,Vd)<0.?-N:N;float k=dot(n2,normalize(vec3(-.5,.55,.75)))*.5+.5,f2=max(dot(n2,normalize(vec3(.8,.1,.35))),0.),lz=.2+.74*k*k+.16*f2,r2=pow(1.-max(dot(n2,Vd),0.),3.);float r3=pow(1.-max(dot(n2,Vd),0.),2.2),lg=step(2.5,claro);vec3 lu=vec3(1.,.86,.62);'+
 /* v84: pele clara europeia (sombra avermelhada, luz rosada) e calções azul-petróleo, iguais nos dois fundos. No claro (claro=3) as orlas escurecem; no escuro (2) recebem luz */
 'vec3 pl=mix(vec3(.5,.325,.235),vec3(.93,.775,.655),smoothstep(.14,1.02,lz));pele=mix(pl*.97+lu*(r2*.36+sc*.4),pl*(1.-.36*r3),lg);vec3 ca=vec3(.18,.385,.445)*(.6+.62*k*k+.15*f2);tec=mix(ca+vec3(.7,.9,.95)*r2*.3+lu*sc*.25,ca*(1.-.2*r3),lg);}'+
 'gl_FragColor=vec4(mix(pele,tec,rp)+ouro*min(cs,1.)*.35,1.);}';
const EC_LVS='attribute vec3 p;uniform mat4 M,V;void main(){gl_Position=V*(M*vec4(p,1.));}',EC_LFS='precision mediump float;uniform vec4 cor;void main(){gl_FragColor=cor;}';
/* v82: o mesmo acabamento e a mesma nitidez em todos os sítios onde a figura aparece */
const EC_CLARO=2,ecDpr=()=>Math.max(2,Math.min(2.5,devicePixelRatio||1)),EC_FITA=[.9,.66,.27,1],EC_REB=[.13,.085,.035,1];
/* fita métrica: faixa com altura h à volta de um anel, ligeiramente afastada da pele, em triângulos */
function ecFita(A,h,f=1.016){const n0=A.length,q=A[0],z=A[n0-1],L=Math.hypot(q[0]-z[0],q[1]-z[1],q[2]-z[2])>1e-3?A.concat([q]):A,c=[0,1,2].map(j=>A.reduce((s,p)=>s+p[j],0)/n0);let nx=0,ny=0,nz=0;
  for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1];nx+=(a[1]-b[1])*(a[2]+b[2]);ny+=(a[2]-b[2])*(a[0]+b[0]);nz+=(a[0]-b[0])*(a[1]+b[1])}const l=Math.hypot(nx,ny,nz)||1,u=[nx/l*h/2,ny/l*h/2,nz/l*h/2];
  const P=L.map(p=>p.map((v,j)=>c[j]+(v-c[j])*f)),o=[],s=(p,k)=>[p[0]+u[0]*k,p[1]+u[1]*k,p[2]+u[2]*k];for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];o.push(...s(a,-1),...s(b,-1),...s(b,1),...s(a,-1),...s(b,1),...s(a,1))}return o}
/* a fita leva um rebordo escuro: primeira metade dos vértices = rebordo, segunda = dourado */
const ecFitas=(A,H)=>ecFita(A,H*.0165,1.012).concat(ecFita(A,H*.0098,1.021));
function ecPintaFita(gl,cor,o,n,ouro){gl.uniform4fv(cor,EC_REB);gl.drawArrays(gl.TRIANGLES,o,n/2);gl.uniform4fv(cor,ouro||EC_FITA);gl.drawArrays(gl.TRIANGLES,o+n/2,n/2)}
function ecProg(gl,vs,fs){const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,vs));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(P);return gl.getProgramParameter(P,gl.LINK_STATUS)?P:null}
const m4={per:(f,a,n,x)=>{const t=1/Math.tan(f/2);return [t/a,0,0,0,0,t,0,0,0,0,(x+n)/(n-x),-1,0,0,2*x*n/(n-x),0]},
  mul:(a,b)=>{const o=new Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o},
  look:(e,c)=>{const z=[e[0]-c[0],e[1]-c[1],e[2]-c[2]],zl=Math.hypot(...z);z.forEach((v,i)=>z[i]=v/zl);const x=[z[2],0,-z[0]],xl=Math.hypot(...x);x.forEach((v,i)=>x[i]=v/xl);const y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];
    return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-(x[0]*e[0]+x[1]*e[1]+x[2]*e[2]),-(y[0]*e[0]+y[1]*e[1]+y[2]*e[2]),-(z[0]*e[0]+z[1]*e[1]+z[2]*e[2]),1]},
  rotY:a=>{const c=Math.cos(a),s=Math.sin(a);return [c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]},
  ap:(m,v)=>{const x=v[0],y=v[1],z=v[2],w=m[3]*x+m[7]*y+m[11]*z+m[15];return [(m[0]*x+m[4]*y+m[8]*z+m[12])/w,(m[1]*x+m[5]*y+m[9]*z+m[13])/w,w]}};
function ecGL(cv){const gl=cv.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true});if(!gl)return null;
  const P=ecProg(gl,EC_VS,EC_FS),L=ecProg(gl,EC_LVS,EC_LFS);if(!P||!L)return null;
  return {gl,P,L,b:{ro:gl.createBuffer(),p:gl.createBuffer(),n:gl.createBuffer(),i:gl.createBuffer(),g:gl.createBuffer(),r:gl.createBuffer(),gA:gl.createBuffer()},nI:0,nG:0,nGA:0}}
function ecCarregar(){const E=EC.gl;if(!E)return;const {gl,b}=E,mx=ecMix(EC.A,EC.B,EC.t);let M=null;try{M=EC3?ec3Corpo(mx):null}catch(e){console.warn('figura 3D',e);M=null}
  if(!M){const V=ecMalha(mx);M={...V,roupa:new Float32Array(V.pos.length/3),RG:Object.fromEntries(Object.entries(V.RG).map(([k,R])=>[k,R.map(r=>ecAnel(r,1.018))]))}}
  EC.M=M;gl.bindBuffer(gl.ARRAY_BUFFER,b.p);gl.bufferData(gl.ARRAY_BUFFER,M.pos,gl.DYNAMIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,b.n);gl.bufferData(gl.ARRAY_BUFFER,M.nor,gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER,b.ro);gl.bufferData(gl.ARRAY_BUFFER,M.roupa,gl.DYNAMIC_DRAW);EC.faixa=M.faixa||[0,0,0,0];
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,M.idx,gl.DYNAMIC_DRAW);E.nI=M.idx.length;
  const seg=L=>{const o=[];for(let i=0;i<L.length-1;i++)o.push(...L[i],...L[i+1]);return o};
  const rg=[];EC.ordem=[];for(const k in M.RG)M.RG[k].forEach(L=>{EC.ordem.push(k);rg.push(ecFitas(L,M.H))});E.anS=rg.map(a=>a.length/3);
  gl.bindBuffer(gl.ARRAY_BUFFER,b.r);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(rg.flat()),gl.DYNAMIC_DRAW);
  /* "antes": silhueta em linhas finas da avaliação escolhida para comparar */
  if(EC.A&&EC.MA!==EC.A){EC.MA=EC.A;let f;if(EC3){const G=ec3Corpo(EC.A);f=G?ec3Silhueta(G):new Float32Array(0)}else{const G=ecMalha(EC.A);f=new Float32Array(G.fan.filter((_,i)=>i%2===0).flatMap(seg))}
    gl.bindBuffer(gl.ARRAY_BUFFER,b.gA);gl.bufferData(gl.ARRAY_BUFFER,f,gl.STATIC_DRAW);E.nGA=f.length/3}}
function ecFrame(ts){EC.raf=0;const cv=$('ecCv'),E=EC.gl;if(!cv||!E||!EC.on||!EC.M)return;const {gl,P,L,b}=E,dpr=ecDpr(),W=cv.clientWidth,Hc=cv.clientHeight;
  if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(Hc*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(Hc*dpr)}
  const dt=Math.min(.05,(ts-(EC.ult||ts))/1000);EC.ult=ts;
  if(EC.alvo!=null){let d=EC.alvo-EC.ang;d=Math.atan2(Math.sin(d),Math.cos(d));EC.ang+=d*Math.min(1,dt*6);if(Math.abs(d)<.002){EC.ang=EC.alvo;EC.alvo=null}}else if(EC.auto&&!EC.arr)EC.ang+=dt*.42;
  const H=EC.M.H,asp=W/Hc,fov=.62,dist=H*.56/Math.tan(fov/2)*Math.max(1,.9/asp)+H*.15,cam=[0,H*.52,dist],V=m4.mul(m4.per(fov,asp,10,dist*3),m4.look(cam,[0,H*.5,0])),Mm=m4.rotY(EC.ang);
  EC.V=V;EC.Mm=Mm;EC.cam=cam;
  gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
  const at=(prog,nm,buf,sz)=>{const l=gl.getAttribLocation(prog,nm);if(l<0)return;gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,sz,gl.FLOAT,false,0,0)};
  /* o contorno do “antes” fica por trás: só se vê o que sobrava ao corpo de hoje */
  if(EC.A&&E.nGA&&EC.t>.02){const ug=n=>gl.getUniformLocation(L,n);gl.useProgram(L);gl.uniformMatrix4fv(ug('M'),false,Mm);gl.uniformMatrix4fv(ug('V'),false,V);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.DEPTH_TEST);gl.uniform4fv(ug('cor'),[.92,.9,.86,.2*Math.min(1,EC.t*1.5)]);at(L,'p',b.gA,3);gl.drawArrays(gl.LINES,0,E.nGA);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND)}
  gl.useProgram(P);const u=n=>gl.getUniformLocation(P,n);gl.uniformMatrix4fv(u('M'),false,Mm);gl.uniformMatrix4fv(u('V'),false,V);gl.uniform3fv(u('cam'),cam);gl.uniform3fv(u('ouro'),[.86,.68,.4]);
  gl.uniform1f(u('H'),H);gl.uniform1f(u('scan'),EC.mov?((ts/1000)%6)/6*H*1.25-H*.1:-999);gl.uniform1f(u('claro'),EC_CLARO);gl.uniform4fv(u('faixa'),EC.faixa||[0,0,0,0]);
  at(P,'p',b.p,3);at(P,'n',b.n,3);at(P,'r',b.ro,1);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.i);gl.drawElements(gl.TRIANGLES,E.nI,gl.UNSIGNED_SHORT,0);gl.disableVertexAttribArray(gl.getAttribLocation(P,'n'));gl.disableVertexAttribArray(gl.getAttribLocation(P,'r'));
  gl.useProgram(L);const ul=n=>gl.getUniformLocation(L,n);gl.uniformMatrix4fv(ul('M'),false,Mm);gl.uniformMatrix4fv(ul('V'),false,V);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  at(L,'p',b.r,3);let o=0;E.anS.forEach((n,i)=>{const k=EC.ordem[i],h=EC.hi===k,es=EC.estAtual&&EC.estAtual[k];ecPintaFita(gl,ul('cor'),o,n,es?(h?[.86,.84,.8,1]:[.62,.6,.57,1]):h?[1,.9,.6,1]:EC_FITA);o+=n});
  ecRotulos(W,Hc);if(EC.on&&EC.vis&&(EC.auto||EC.alvo!=null||EC.arr||EC.mov))EC.raf=requestAnimationFrame(ecFrame)}
const ecPedir=()=>{if(!EC.raf&&EC.on)EC.raf=requestAnimationFrame(ecFrame)};
/* etiquetas que acompanham a rotação: tronco à direita, membros (o do lado esquerdo do ecrã) à esquerda */
function ecRotulos(W,H){const c=$('ecLb');if(!c)return;const dpr=Math.min(2,devicePixelRatio||1);if(c.width!==Math.round(W*dpr)||c.height!==Math.round(H*dpr)){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr)}
  const x=c.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);if(W<300)return;const MV=m4.mul(EC.V,EC.Mm),sc=p=>{const q=m4.ap(MV,p);return [(q[0]+1)/2*W,(1-q[1])/2*H]};
  const rx=m4.rotY(EC.ang),rot=p=>[rx[0]*p[0]+rx[8]*p[2],p[1],rx[2]*p[0]+rx[10]*p[2]],cen=L=>{const c=[0,0,0];L.forEach(p=>{c[0]+=p[0];c[1]+=p[1];c[2]+=p[2]});return c.map(q=>q/L.length)};
  const ponto=(L,lado)=>{let best=null;const c=cen(L),cw=EC.cam;for(let k=0;k<L.length;k++){const p=L[k],nr=rot([p[0]-c[0],p[1]-c[1],p[2]-c[2]]),pr=rot(p);
      if(nr[0]*(cw[0]-pr[0])+nr[1]*(cw[1]-pr[1])+nr[2]*(cw[2]-pr[2])<0)continue;const s2=sc(p);if(!best||(lado<0?s2[0]<best[0]:s2[0]>best[0]))best=s2}return best};
  const col=(ks,lado)=>{const L=[];ks.forEach(k=>{const rr=EC.M.RG[k];if(!rr)return;let r=rr[0];if(rr.length>1){const a=sc(cen(rr[0])),b=sc(cen(rr[1]));r=(lado<0?a[0]<=b[0]:a[0]>=b[0])?rr[0]:rr[1]}const p=ponto(r,lado);if(p)L.push({k,p,y:p[1]})});
    L.sort((a,b)=>a.y-b.y);for(let i=1;i<L.length;i++)L[i].y=Math.max(L[i].y,L[i-1].y+40);for(let i=L.length-2;i>=0;i--)L[i].y=Math.min(L[i].y,L[i+1].y-40);
    const bx=lado<0?14:W-14;L.forEach(l=>{const h=EC.hi===l.k,es=EC.estAtual&&EC.estAtual[l.k],g=es?'rgba(200,195,186,':'rgba(231,206,151,';
      x.strokeStyle=g+(h?'.95)':'.55)');x.lineWidth=1;x.beginPath();x.moveTo(l.p[0],l.p[1]);const mx=bx+(lado<0?118:-118);x.lineTo(mx,l.y);x.lineTo(bx+(lado<0?0:0),l.y);x.stroke();
      x.fillStyle=g+'1)';x.beginPath();x.arc(l.p[0],l.p[1],h?3.4:2.4,0,7);x.fill();
      x.textAlign=lado<0?'left':'right';x.fillStyle='rgba(200,194,182,.9)';x.font='600 9.5px Montserrat,sans-serif';x.fillText((EC_NOME[l.k]+(es?' · estimada':'')).toUpperCase(),bx,l.y-6);
      const v=EC.vals[l.k],dl=EC.del[l.k];x.font='600 15px Montserrat,sans-serif';x.fillStyle=es?'#cfc8bb':'#f3ede2';const tv=`${f1(v)} cm`;x.fillText(tv,bx,l.y+12);
      if(dl!=null&&Math.abs(dl)>=.05&&EC.t>.98){const w=x.measureText(tv).width;x.font='600 11px Montserrat,sans-serif';x.fillStyle='#d9b878';const td=` ${dl>0?'+':'−'}${f1(Math.abs(dl))}`;x.fillText(td,lado<0?bx+w+2:bx-w-2,l.y+12)}})};
  col(EC_TRONCO,1);col(EC_MEMB,-1)}
/* ---------- HTML da ficha ---------- */
function ecLista(R){return R.filter(x=>ecMed(x))}
function ecHTML(R,kpi){const L=ecLista(R);if(!L.length){/* v66: sem altura e peso não há figura; diz porquê em vez de a esconder */
    const u=R.at(-1),fa=[!(u&&u.altura>100)&&'altura',!(u&&u.peso>25)&&'peso'].filter(Boolean);
    return `<section class="ecS0" id="ecS0"><div><b>Figura 3D do corpo</b><p>Para a desenhar falta ${fa.length?fa.join(' e '):'a altura e o peso'} numa avaliação deste cliente.</p></div><button type="button" data-fi-a="abrir">Completar a última avaliação</button></section>${kpi?`<section class="fiKs" aria-label="Números principais">${kpi}</section>`:''}`}const u=L.at(-1),B=ecMed(u),A=L.length>1?ecMed(L[0]):null;
  const per=Object.keys(EC_NOME).map(k=>`<button type="button" class="ecP${B.est[k]?' est':''}" data-ec-k="${k}"><span>${EC_NOME[k]}</span><b data-ec-v="${k}">${f1(B.P[k])}<em> cm</em></b><i data-ec-d="${k}"></i></button>`).join('');
  const op=L.slice(0,-1).map((x,i)=>`<option value="${i}"${i===0?' selected':''}>${esc(dPT(x.data))}</option>`).join('');
  return `<section class="ecS" id="ecS" aria-label="Estúdio corporal">
   <div class="ecL" aria-label="Composição">${kpi||''}</div>
   <div class="ecV"><div class="ecSt" id="ecSt"><canvas id="ecCv" aria-label="Figura 3D construída a partir das medidas de ${esc(u.nome)}" role="img"></canvas><canvas id="ecLb" aria-hidden="true"></canvas><p class="ecNo" id="ecNo" hidden>Este aparelho não mostra 3D. Os números continuam ao lado.</p></div>
    <div class="ecCt"><div class="ecVw" role="group" aria-label="Vista"><button type="button" data-ec-vw="f">Frente</button><button type="button" data-ec-vw="l">Lado</button><button type="button" data-ec-vw="r" aria-pressed="true">Rodar</button></div>
     ${A?`<div class="ecCmp"><label>Antes <select id="ecDe" aria-label="Comparar com a avaliação de">${op}</select></label><input type="range" id="ecT" min="0" max="100" value="100" aria-label="Antes e agora"><span>Agora · ${esc(dPT(u.data))}</span></div>`:''}</div>
    <p class="ecNota">Representação a partir das medidas: mostra volumes e proporções, não é um scan.${Object.keys(B.est).length?' <span class="ecE">Anel cinzento: medida estimada</span>':''}</p></div>
   <div class="ecR" aria-label="Perímetros"><h3>Perímetros</h3>${per}</div></section>`}
function ecValores(){const B=EC.B,A=EC.A,M=ecMix(A,B,EC.t);EC.vals=M.P;EC.estAtual=B.est;EC.del={};
  for(const k in B.P){const d=A&&!A.est[k]&&!B.est[k]?B.P[k]-A.P[k]:null;EC.del[k]=d;const v=document.querySelector(`[data-ec-v="${k}"]`),i=document.querySelector(`[data-ec-d="${k}"]`);
    if(v)v.innerHTML=`${f1(M.P[k])}<em> cm</em>`;if(i)i.textContent=B.est[k]?'estimada':d!=null&&EC.t>.98?(Math.abs(d)<.05?'igual':`${d>0?'+':'−'}${f1(Math.abs(d))} cm`):'';}}
function ecMontar(R){ecParar();const L=ecLista(R),cv=$('ecCv');if(!L.length||!cv)return;EC.L=L;EC.B=ecMed(L.at(-1));EC.A=L.length>1?ecMed(L[0]):null;EC.MA=null;EC.t=1;EC.hi=null;
  EC.mov=!matchMedia('(prefers-reduced-motion: reduce)').matches;EC.auto=EC.mov;EC.ang=.35;EC.alvo=null;
  EC.gl=ecGL(cv);if(!EC.gl){$('ecNo').hidden=false;cv.hidden=true;return}EC.on=true;ecValores();
  const gl0=EC.gl;ec3Pronto().then(()=>{if(EC.gl!==gl0)return;EC.B=ecMed(L.at(-1));const sel=$('ecDe');EC.A=L.length>1?ecMed(L[sel?+sel.value:0]):null;EC.MA=null;ecValores();ecCarregar();ecPedir()});
  const S=$('ecS');S.querySelector('[data-ec-vw=r]').setAttribute('aria-pressed',EC.auto);
  S.addEventListener('click',e=>{const v=e.target.closest('[data-ec-vw]');if(v){const m=v.dataset.ecVw;S.querySelectorAll('[data-ec-vw]').forEach(b=>b.setAttribute('aria-pressed',b===v&&m==='r'?!EC.auto:false));
      if(m==='r'){EC.auto=!EC.auto;v.setAttribute('aria-pressed',EC.auto);EC.alvo=null}else{EC.auto=false;EC.alvo=m==='f'?0:Math.PI/2}EC.ult=0;ecPedir();return}
    const p=e.target.closest('[data-ec-k]');if(p){EC.hi=EC.hi===p.dataset.ecK?null:p.dataset.ecK;S.querySelectorAll('[data-ec-k]').forEach(b=>b.classList.toggle('on',b.dataset.ecK===EC.hi));ecPedir()}});
  const T=$('ecT');if(T){const pinta=()=>T.style.setProperty('--p',T.value+'%');pinta();T.oninput=()=>{EC.t=T.value/100;pinta();ecValores();if(!EC.pend){EC.pend=1;requestAnimationFrame(()=>{EC.pend=0;ecCarregar();ecPedir()})}};
    $('ecDe').onchange=e=>{EC.A=ecMed(EC.L[+e.target.value]);EC.MA=null;ecValores();ecCarregar();ecPedir()}}
  const st=$('ecSt');st.addEventListener('pointerdown',e=>{EC.arr={x:e.clientX,a:EC.ang};EC.alvo=null;st.setPointerCapture(e.pointerId);ecPedir()});
  st.addEventListener('pointermove',e=>{if(EC.arr){EC.ang=EC.arr.a+(e.clientX-EC.arr.x)*.012;ecPedir()}});
  const solta=()=>{if(EC.arr&&Math.abs(EC.ang-EC.arr.a)>.05){EC.auto=false;S.querySelector('[data-ec-vw=r]').setAttribute('aria-pressed',false)}EC.arr=null;ecPedir()};st.addEventListener('pointerup',solta);st.addEventListener('pointercancel',solta);
  EC.io=new IntersectionObserver(es=>{EC.vis=es[0].isIntersecting;if(EC.vis){EC.ult=0;ecPedir()}});EC.io.observe(st);EC.ult=0;ecPedir()}
function ecParar(){EC.on=false;if(EC.raf)cancelAnimationFrame(EC.raf);EC.raf=0;if(EC.io)EC.io.disconnect();EC.io=null;if(EC.gl){const x=EC.gl.gl.getExtension('WEBGL_lose_context');if(x)x.loseContext()}EC.gl=null}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){EC.ult=0;ecPedir()}});
addEventListener('resize',()=>{if(EC.on){EC.ult=0;ecPedir()}});
/* ---------- pontos fortes e a melhorar (as mesmas tabelas da avaliação; nada aqui é diagnóstico) ---------- */
function ecFortes(u){const F=[],M=[],s=u.sexo==='f'?'f':'m',put=(l,o,t,x,g)=>(l==='ok'?F:M).push({t,x,g:l==='bad'?2:l==='warn'?1:0,o});
  if(u.mg!=null){const c=cls.mg(u.mg,s);put(c[0],1,'% de gordura',`${f1(u.mg)}% · ${c[1]}`)}else if(u.imc!=null){const c=cls.imc(u.imc);put(c[0],1,'IMC',`${f1(u.imc)} · ${c[1]}`)}
  if(u.rca){const c=cls.rca(u.rca);put(c[0],2,'Cintura / altura',`${u.rca.toFixed(2).replace('.',',')} · ${c[1]}`)}
  if(u.ffmi){const c=cls.ffmi(u.ffmi,s);if(/Acima/.test(c[1]))F.push({t:'Massa muscular',x:'acima da mediana da população (FFMI)',o:3});else if(c[0]!=='ok')M.push({t:'Massa muscular',x:'baixa para a altura (FFMI)',g:1,o:3})}
  ((u.testes&&u.testes.all)||[]).forEach(t=>{if(t.score>=3)F.push({t:t.nome.replace(/\s*\(.*\)$/,''),x:`${t.val} · ${t.lab}`,o:4});else if(t.score<=1)M.push({t:t.nome.replace(/\s*\(.*\)$/,''),x:`${t.val} · ${t.lab}`,g:1,o:4})});
  if(u.bp&&u.pas){put(u.bp.dot,5,'Tensão arterial',`${u.pas}/${u.pad} mmHg · ${u.bp.lab}`)}
  if(u.fcr){if(u.fcr<60)F.push({t:'FC de repouso',x:`${u.fcr} bpm`,o:6});else if(u.fcr>90)M.push({t:'FC de repouso',x:`${u.fcr} bpm`,g:1,o:6})}
  if(u.fitAge&&u.idade){const d=u.idade-u.fitAge;if(d>=3)F.push({t:'Idade de aptidão',x:`${u.fitAge} anos · ${d} abaixo da idade real`,o:0});else if(d<=-3)M.push({t:'Idade de aptidão',x:`${u.fitAge} anos · ${-d} acima da idade real`,g:1,o:0})}
  try{const ps=posSnap(u);if(ps&&ps.A.length)M.push({t:'Postura',x:ps.A.slice(0,2).map(a=>a.nome.toLowerCase()).join(', '),g:0,o:7})}catch(e){}
  F.sort((a,b)=>a.o-b.o);M.sort((a,b)=>b.g-a.g||a.o-b.o);return {F:F.slice(0,5),M:M.slice(0,5)}}
function ecFortesHTML(u){const {F,M}=ecFortes(u);if(!F.length&&!M.length)return '';const li=(L,c)=>L.map(i=>`<li class="${c}${i.g===2?' bad':''}"><b>${esc(i.t)}</b><span>${esc(i.x)}</span></li>`).join('');
  return `<section class="ecFM" aria-label="Pontos fortes e a melhorar"><div><h3><i class="ok"></i>Pontos fortes</h3>${F.length?`<ul>${li(F,'ok')}</ul>`:'<p class="fiVz">Ainda sem pontos fortes claros nesta avaliação.</p>'}</div>
   <div><h3><i class="warn"></i>A melhorar</h3>${M.length?`<ul>${li(M,'warn')}</ul>`:'<p class="fiVz">Nada fora do esperado nesta avaliação.</p>'}</div>
   <p class="fiNota">Comparado com as tabelas de referência que a avaliação usa (ACSM, OMS, ESH…). Nada aqui é diagnóstico.</p></section>`}
/* fechar a ficha liberta o 3D */
{const _ff=fecharFicha;fecharFicha=function(){ecParar();return _ff.apply(this,arguments)}}
window.__lpEC={EC,ecMed,ecMalha,ecRam,ecFortes,sh:{EC_VS,EC_FS,EC_LVS,EC_LFS}};
