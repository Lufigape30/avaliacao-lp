/* Gera agachamentos sintéticos (pontos do corpo) e verifica o motor do agachamento em vídeo. Uso: node tests/js/ohs_sintetico.js */
global.window={};require('../../src/js/agachamento.js');const O=window.OHS;const W=720,H=1280;
const P=(x,y,v=.95)=>({x:x/W,y:y/H,visibility:v});
function frente(q,o){const lm=Array.from({length:33},()=>P(360,640,.95));const cx=360+(o.shift||0)*q*40,hw=45,sw=80,ankY=1126,legL=460;
  const hipY=665+q*0.42*legL,kneeY=896-q*15;
  lm[0]=P(cx,260);lm[11]=P(cx+sw,385);lm[12]=P(cx-sw,385);lm[23]=P(cx+hw,hipY);lm[24]=P(cx-hw,hipY);
  const vv=(o.valgo||0)*q,vvE=(o.valgoE!=null?o.valgoE:o.valgo||0)*q;
  // joelho desviado para dentro: deslocamento horizontal que dá aproximadamente o FPPA pedido
  const kE=360+hw-vvE/100*2*hw,kD=360-hw+vv/100*2*hw;
  lm[25]=P(kE,kneeY);lm[26]=P(kD,kneeY);lm[27]=P(360+hw,ankY);lm[28]=P(360-hw,ankY);
  const rot=(o.pes||0)*q*Math.PI/180;lm[29]=P(360+hw,1150);lm[30]=P(360-hw,1150);lm[31]=P(360+hw+Math.sin(rot)*40,1150+Math.cos(rot)*40);lm[32]=P(360-hw-Math.sin(rot)*40,1150+Math.cos(rot)*40);
  lm[13]=P(cx+sw+10,290);lm[14]=P(cx-sw-10,290);lm[15]=P(cx+sw+5,200);lm[16]=P(cx-sw-5,200);return lm}
function lado(q,o){const lm=Array.from({length:33},()=>P(360,640,.2));const r=a=>a*Math.PI/180,Lt=230,Lf=230,Ltr=290,La=280;
  const A={x:360,y:1126},tt=r(q*34),al=r(90-q*(o.prof!=null?o.prof:96)),tr=r(q*34+(o.tronco||0)*q),dv=r((o.bracos||0)*q);
  const K={x:A.x+Lt*Math.sin(tt),y:A.y-Lt*Math.cos(tt)},Hh={x:K.x-Lf*Math.cos(al),y:K.y-Lf*Math.sin(al)},S={x:Hh.x+Ltr*Math.sin(tr),y:Hh.y-Ltr*Math.cos(tr)},Wr={x:S.x+La*Math.sin(tr+dv),y:S.y-La*Math.cos(tr+dv)};
  const lift=(o.calc||0)*q*.01*110;
  const set=(i,p,v=.95)=>{lm[i]=P(p.x,p.y,v)};set(0,{x:S.x+20,y:S.y-120});set(11,S);set(23,Hh);set(25,K);set(27,A);set(29,{x:A.x-30,y:1150-lift});set(31,{x:A.x+80,y:1152});set(15,Wr);set(13,{x:(S.x+Wr.x)/2,y:(S.y+Wr.y)/2});
  set(12,{x:S.x+4,y:S.y},.3);set(24,{x:Hh.x+4,y:Hh.y},.3);set(26,{x:K.x+4,y:K.y},.3);set(28,{x:A.x+4,y:A.y},.3);set(16,{x:Wr.x+4,y:Wr.y},.3);set(30,{x:A.x-26,y:1150},.3);set(32,{x:A.x+84,y:1152},.3);return lm}
function correr(vista,gen,o,nreps=5,dur=3){const s=new O.Sessao(vista);let t=0;const ev=[];const fr=(q)=>{const out=s.passo(gen(q,o),W,H,t);t+=33;if(out.evt)ev.push(out.evt)};
  for(let i=0;i<60;i++)fr(0);for(let r=0;r<nreps;r++){const n=Math.round(dur*30);for(let i=0;i<=n;i++)fr(Math.sin(Math.PI*i/n)**2);for(let i=0;i<20;i++)fr(0)}return {s,ev}}
let falhas=0;const ok=(c,m)=>{if(!c){falhas++;console.log('FALHOU:',m)}else console.log('ok:',m)};
// 1) padrão limpo
let F=correr('frente',frente,{}),L=correr('lado',lado,{});let R=O.resultado(F.s,L.s);const g=(R,id)=>R.A.find(a=>a.id===id);
ok(F.ev[0]==='pronto'&&F.s.reps.length===5&&L.s.reps.length===5,`5+5 repetições (${F.s.reps.length}+${L.s.reps.length}) ${F.ev.join(',')}`);
ok(R.A.every(a=>a.lvl===0),'sem compensações: '+R.A.map(a=>a.id+'='+a.val+'/'+a.lvl).join(' '));ok(R.fms===3,'sugestão FMS 3');
ok(g(R,'valgo').cert===2,'certeza alta no padrão limpo');
// 2) valgo marcado à esquerda, ligeiro à direita
F=correr('frente',frente,{valgo:12,valgoE:28});R=O.resultado(F.s,null);const v=g(R,'valgo');ok(v.lvl===2&&/mais no esquerdo/.test(v.dir),'valgo marcado no esquerdo: '+v.dir+' val '+v.val);
// 3) tronco, braços, calcanhares, profundidade
L=correr('lado',lado,{tronco:22,bracos:25,calc:20,prof:60});R=O.resultado(null,L.s);
ok(g(R,'tronco').lvl===2,'tronco à frente: '+g(R,'tronco').val+'° '+g(R,'tronco').dir);ok(g(R,'bracos').lvl===2,'braços a cair: '+g(R,'bracos').val);ok(g(R,'calc').lvl>=1,'calcanhares: '+g(R,'calc').val);ok(g(R,'prof').lvl===2,'profundidade limitada: '+g(R,'prof').val+' '+g(R,'prof').dir);ok(R.fms===null,'sem as duas vistas não sugere FMS');
// 4) desvio lateral e pés
F=correr('frente',frente,{shift:1,pes:25});R=O.resultado(F.s,null);ok(g(R,'shift').lvl>=1,'desvio lateral: '+g(R,'shift').val+' '+g(R,'shift').dir);ok(g(R,'pes').lvl>=1&&g(R,'pes').cert<=1,'pés a rodar (certeza no máximo média): '+g(R,'pes').val);
// 5) repetições rasas não contam; vista errada avisa
F=correr('frente',(q,o)=>frente(q*.3,o),{});ok(F.s.reps.length===0&&F.ev.includes('rasa'),'repetições rasas não contam ('+F.ev.join(',')+')');
const s2=new O.Sessao('lado');const o2=s2.passo(frente(0,{}),W,H,0);ok(/lado/.test(o2.msg),'pede para virar de lado: '+o2.msg);
const lm3=frente(0,{});lm3[27]=P(360,1290);lm3[28]=P(300,1290);ok(!O.qualidade(lm3,W,H).ok,'pés fora do ecrã: '+O.qualidade(lm3,W,H).msg);
// 6) braços em baixo: não arranca
const s4=new O.Sessao('frente');let m='';for(let i=0;i<60;i++){const lm=frente(0,{});lm[15]=P(440,700);lm[16]=P(280,700);m=s4.passo(lm,W,H,i*33).msg}ok(s4.st==='prep'&&/braços/.test(m),'braços em baixo: '+m);
// 7) ruído do detetor (~4 px por ponto): o padrão limpo continua limpo e as compensações continuam a aparecer
let sd=7;const rnd=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
const ruido=gen=>(q,o)=>gen(q,o).map(p=>({...p,x:p.x+rnd()*4/W,y:p.y+rnd()*4/H}));
let fp=0,fn=0;for(let k=0;k<sd;k++){const a=O.resultado(correr('frente',ruido(frente),{}).s,correr('lado',ruido(lado),{}).s);if(a.A.some(z=>z.lvl>0)){fp++;console.log("  FP:",a.A.filter(z=>z.lvl>0).map(z=>z.id+"="+z.val+" cert"+z.cert).join(" "))}
  const b=O.resultado(correr('frente',ruido(frente),{valgo:25}).s,correr('lado',ruido(lado),{tronco:22}).s);if(g(b,'valgo').lvl<1||g(b,'tronco').lvl<1)fn++}
ok(fp===0&&fn===0,`com ruído: ${fp} falsos positivos e ${fn} falhas em ${sd} sessões`);
// 8) v69: agachamento real a 2–3 m: a cabeça e os ombros descem com a anca, de frente as coxas tapam a anca (confiança baixa),
//    de lado o tronco inclina e os ombros afastam-se (parece outra vista). Tem de contar as 5, sem "perdi-te de vista".
const longe=(lm,f=.72)=>lm.map(p=>({...p,x:.5+(p.x-.5)*f,y:.62+(p.y-.62)*f}));
const frReal=(q,o)=>{const lm=frente(q,o),dy=q*0.42*460;[0,11,12,13,14,15,16].forEach(i=>lm[i]={...lm[i],y:lm[i].y+dy*.95/H});if(q>.6){[23,24].forEach(i=>lm[i]={...lm[i],visibility:.2});[11,12].forEach(i=>lm[i]={...lm[i],visibility:.3})}return longe(lm)};
const ldReal=(q,o)=>{const lm=lado(q,o);lm[12]={...lm[12],x:lm[11].x-60/W*(1+q),visibility:.35};return longe(lm,.75)};
F=correr('frente',frReal,{});L=correr('lado',ldReal,{tronco:24});
ok(F.s.reps.length===5&&!F.ev.includes('perdida'),`real de frente: ${F.s.reps.length} repetições, eventos ${F.ev.join(',')}`);
ok(L.s.reps.length===5&&!L.ev.includes('perdida'),`real de lado: ${L.s.reps.length} repetições, eventos ${L.ev.join(',')}`);
// e se sair mesmo do ecrã a meio, perde-se (não inventa repetições)
const s5=new O.Sessao('frente');let ev5=[],t5=0;const f5=q=>{const o=s5.passo(frente(q,{}),W,H,t5);t5+=33;if(o.evt)ev5.push(o.evt)};for(let i=0;i<60;i++)f5(0);for(let i=0;i<40;i++)f5(Math.sin(Math.PI*i/90)**2);
for(let i=0;i<60;i++){const lm=frente(.5,{});[25,26,27,28].forEach(k=>lm[k]={...lm[k],visibility:.05});const o=s5.passo(lm,W,H,t5);t5+=33;if(o.evt)ev5.push(o.evt)}
ok(ev5.includes('perdida')&&s5.reps.length===0,'sai do ecrã a meio: perde a repetição ('+ev5.join(',')+')');
console.log(falhas?`${falhas} falha(s)`:'tudo certo');process.exit(falhas?1:0)
