/* ---------- v52: agachamento com braços em cima, em vídeo, com análise em tempo real ----------
   Partilhado pela app do treinador e pela página do cliente (avaliação em casa).
   Deteção dos pontos do corpo no próprio aparelho (MediaPipe Pose, Apache-2.0): o vídeo nunca sai do aparelho.
   Protocolo: Overhead Squat Assessment (Clark & Lucett, NASM, 2010): 5 repetições de frente e 5 de lado, braços esticados por cima
   da cabeça, pés à largura da anca e virados para a frente.
   Medidas (2D, numa câmara):
   - de frente: deslocamento do joelho para dentro em relação ao tornozelo, em % da distância entre tornozelos (ideia da razão
     de separação joelho-tornozelo; Barber-Westin et al., 2005), medido em relação à posição de pé, em cada perna; desvio lateral da bacia;
     pés a rodar para fora. Num agachamento fundo a coxa fica de frente para a câmara e o ângulo FPPA deixa de ser fiável, por isso não é usado;
   - de lado: profundidade (coxa em relação à horizontal), tronco em relação à tíbia, braços em relação ao tronco, calcanhares a levantar.
   Fiabilidade: o alinhamento do joelho em 2D é fiável entre dias (Gwynne & Curran, 2014) e este detetor dá bons ângulos do joelho no agachamento
   (ICC 0,77, erro médio ~7°; Yue et al., 2026), mas tende a subestimar o valgo. Por isso: limiares acima do erro de medição,
   mediana de 5 repetições, e uma compensação só conta se aparecer na maioria delas. É uma triagem: o treinador confirma. */
(function(){
const D2R=Math.PI/180,R2D=180/Math.PI;
const med=a=>{const b=a.filter(v=>v!=null&&isFinite(v)).sort((x,y)=>x-y);if(!b.length)return null;const m=b.length>>1;return b.length%2?b[m]:(b[m-1]+b[m])/2};
const mad=a=>{const m=med(a);return m==null?null:med(a.map(v=>Math.abs(v-m)))};
/* limiares [ligeira, marcada] — acima do erro típico da medição em 2D */
const LIM={valgo:[10,20],shift:[15,25],pes:[10,20],tronco:[10,20],bracos:[10,20],calc:[8,15],prof:[5,20]};
const ACH={
 valgo:{nome:'Joelhos para dentro',vista:'frente',un:'%',foco:'Controlo dos joelhos (glúteo médio e rotadores da anca)',
  ex:[['Ponte com elástico acima dos joelhos','2–3×12'],['Abdução da anca deitado de lado ou com elástico','2–3×12–15'],['Agachamento com mini-band, a empurrar os joelhos para fora','2×10']],
  conf:'Confirma a mobilidade do tornozelo (joelho à parede) dos dois lados: um tornozelo rígido também empurra o joelho para dentro.',ref:'Valgo dinâmico associado a menos força dos abdutores e rotadores externos da anca e a menos dorsiflexão (Bell et al., 2008).'},
 shift:{nome:'Peso a fugir para um lado',vista:'frente',un:'%',foco:'Simetria entre pernas',
  ex:[['Agachamento dividido (split squat)','2–3×8 por lado'],['Step-up','2×8 por lado'],['Peso morto romeno numa perna, com apoio','2×8 por lado']],
  conf:'Pergunta por dor ou lesão antiga do lado de que foge e vê o tornozelo e a anca desse lado.',ref:'Assimetria de carga no agachamento bilateral: treino unilateral para equilibrar.'},
 pes:{nome:'Pés a rodar para fora',vista:'frente',un:'°',foco:'Tornozelo e gémeos',
  ex:[['Alongamento dos gémeos e do sóleo','2×30 s por lado'],['Mobilização do tornozelo, joelho à parede','2×10 por lado'],['Agachamento com pés paralelos e mini-band','2×10']],
  conf:'Joelho à parede: compara os dois lados.',ref:'Rotação dos pés durante o agachamento: frequentemente compensação de pouca dorsiflexão (Clark & Lucett, 2010).'},
 tronco:{nome:'Tronco a inclinar à frente',vista:'lado',un:'°',foco:'Tornozelo, anca e resistência do tronco',
  ex:[['Goblet squat para uma caixa','2–3×8'],['Mobilização do tornozelo, joelho à parede','2×10 por lado'],['Bird-dog','2×8 por lado']],
  conf:'Repete com os calcanhares em cima de uma tábua de 5 cm: se o tronco endireita, o limite é sobretudo o tornozelo.',ref:'No padrão ideal, o tronco fica paralelo à tíbia (FMS, Cook et al., 2014; Clark & Lucett, 2010).'},
 bracos:{nome:'Braços a cair para a frente',vista:'lado',un:'°',foco:'Mobilidade torácica e do ombro',
  ex:[['Wall slides (deslizar os braços na parede)','2×10'],['Extensão torácica no rolo','2×8'],['Alongamento do grande dorsal','2×30 s por lado']],
  conf:'De costas para a parede, levanta os braços esticados: se não tocam na parede sem arquear a lombar, falta flexão do ombro ou extensão torácica.',ref:'Braços a cair à frente: limite de flexão do ombro ou de extensão torácica (Clark & Lucett, 2010).'},
 calc:{nome:'Calcanhares a levantar',vista:'lado',un:'%',foco:'Mobilidade do tornozelo',
  ex:[['Mobilização do tornozelo, joelho à parede, com elástico','2×10 por lado'],['Alongamento dos gémeos e do sóleo','2×30 s por lado'],['Agachamento com calcanhares elevados (temporário)','2×10']],
  conf:'Joelho à parede: mede em centímetros os dois lados e regista para comparar.',ref:'Calcanhares a sair do chão: sinal típico de pouca dorsiflexão (Clark & Lucett, 2010).'},
 prof:{nome:'Profundidade limitada',vista:'lado',un:'°',foco:'Amplitude do agachamento',
  ex:[['Box squat, a baixar a caixa aos poucos','2–3×8'],['Goblet squat com pausa em baixo','2×5 (3 s)']],
  conf:'Sem dor, trabalha a amplitude aos poucos. Com dor, não forces a profundidade.',ref:'Coxa acima da horizontal em baixo (FMS, Cook et al., 2014).'}};
const NIV=['Sem compensação','Ligeira','Marcada'];

/* ---------- geometria ---------- */
function mk(lm,w,h){return i=>({x:lm[i].x*w,y:lm[i].y*h,v:lm[i].visibility==null?1:lm[i].visibility})}
const ang=(a,b,c)=>{const u=[a.x-b.x,a.y-b.y],v=[c.x-b.x,c.y-b.y],d=Math.hypot(...u)*Math.hypot(...v);return d?Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1])/d)))*R2D:null};
const vert=(a,b)=>Math.atan2(Math.abs(b.x-a.x),Math.abs(b.y-a.y))*R2D;   // ângulo de a→b com a vertical
const VIS_F=[11,12,23,24,25,26,27,28],VIS_L={E:[11,23,25,27,29,31],D:[12,24,26,28,30,32]};
/* qualidade do enquadramento, e que vista é */
function qualidade(lm,w,h){if(!lm)return {ok:false,msg:'Não te vejo: põe o corpo inteiro no ecrã.'};const P=mk(lm,w,h);
  const fora=[0,27,28].some(i=>lm[i].y<.01||lm[i].y>.99||lm[i].x<.01||lm[i].x>.99),alt=(Math.max(lm[27].y,lm[28].y)-lm[0].y);
  const sW=Math.abs(P(11).x-P(12).x),tr=Math.abs((P(23).y+P(24).y)/2-(P(11).y+P(12).y)/2)||1,r=sW/tr;
  const vista=r>.42?'frente':r<.28?'lado':'?';
  const ladoS=VIS_L.E.reduce((s,i)=>s+lm[i].visibility,0)>=VIS_L.D.reduce((s,i)=>s+lm[i].visibility,0)?'E':'D';
  const vis=vista==='lado'?VIS_L[ladoS].slice(0,4).map(i=>lm[i].visibility):VIS_F.map(i=>lm[i].visibility);
  const vm=vis.reduce((s,v)=>s+v,0)/vis.length;
  if(fora||Math.min(...vis)<.35)return {ok:false,vista,ladoS,vm,msg:fora?'Mostra o corpo todo, da cabeça aos pés.':'Não vejo bem as pernas: melhora a luz ou afasta-te um pouco.'};
  if(alt<.42)return {ok:false,vista,ladoS,vm,msg:'Aproxima-te um pouco da câmara.'};
  if(alt>.96)return {ok:false,vista,ladoS,vm,msg:'Afasta-te um pouco: os pés têm de caber no ecrã.'};
  return {ok:true,vista,ladoS,vm,alt}}
/* medidas de um fotograma */
function medir(lm,w,h,vista,ladoS,B){const P=mk(lm,w,h),M={};
  const hipY=(P(23).y+P(24).y)/2;M.hipY=hipY;
  if(vista==='frente'){const meio=(P(23).x+P(24).x)/2,aw=Math.abs(P(27).x-P(28).x)||Math.abs(P(23).x-P(24).x)||1,sE=Math.sign(P(27).x-meio)||1,sD=Math.sign(P(28).x-meio)||-1;
    M.fE=(P(27).x-P(25).x)*sE/aw*100;M.fD=(P(28).x-P(26).x)*sD/aw*100;   // >0: joelho para dentro do tornozelo
    const ux=P(24).x-P(23).x,mx=meio-(P(27).x+P(28).x)/2;M.s=mx/(ux||1)*100;   // >0: bacia desvia para o lado direito do cliente
    const pe=(hl,tt,lat)=>{const dx=(P(tt).x-P(hl).x)*lat,dy=P(tt).y-P(hl).y;return Math.atan2(dx,Math.abs(dy)+1e-6)*R2D};
    const latE=Math.sign(P(23).x-meio)||1,latD=Math.sign(P(24).x-meio)||-1;M.pE=pe(29,31,latE);M.pD=pe(30,32,latD);
    M.bracos=lm[15].y<lm[0].y&&lm[16].y<lm[0].y}
  else{const I=ladoS==='E'?{o:11,a:23,j:25,t:27,c:29,p:31,m:15,c2:13}:{o:12,a:24,j:26,t:28,c:30,p:32,m:16,c2:14};
    M.coxa=Math.atan2(P(I.j).y-P(I.a).y,Math.abs(P(I.j).x-P(I.a).x)+1e-6)*R2D;      // >0: anca acima do joelho
    M.tronco=vert(P(I.a),P(I.o));M.tibia=vert(P(I.t),P(I.j));M.dif=M.tronco-M.tibia;
    const pu=lm[I.m].visibility>.4?P(I.m):P(I.c2);M.braco=180-ang(P(I.a),P(I.o),pu);
    const fl=Math.hypot(P(I.p).x-P(I.c).x,P(I.p).y-P(I.c).y)||1;M.calc=(P(I.p).y-P(I.c).y)/fl*100;
    M.bracos=lm[I.m].y<lm[0].y}
  return M}

/* ---------- sessão: repetições a partir da descida da anca ---------- */
function Sessao(vista){this.vista=vista;this.st='prep';this.okDesde=0;this.buf=[];this.B=null;this.reps=[];this.cur=null;this.ultMsg='';this.rasas=0}
Sessao.prototype.passo=function(lm,w,h,t){const Q=qualidade(lm,w,h),out={Q,evt:null,msg:Q.msg||'',d:0,M:null};
  if(Q.ok&&Q.vista!==this.vista&&Q.vista!=='?'){out.msg=this.vista==='frente'?'Vira-te de frente para a câmara.':'Vira-te de lado para a câmara.';if(this.cur){this.cur=null;out.evt='perdida'}return out}
  if(!Q.ok){if(this.cur&&t-this.cur.ult>600){this.cur=null;out.evt='perdida'}if(this.st==='prep')this.okDesde=0;return out}
  const ladoS=this.B?this.B.ladoS:Q.ladoS,M=medir(lm,w,h,this.vista,ladoS,this.B);out.M=M;
  if(this.st==='prep'){if(!M.bracos){this.okDesde=0;out.msg='Estica os braços por cima da cabeça.';this.buf=[];return out}
    if(!this.okDesde)this.okDesde=t;this.buf.push({t,M,lm});this.buf=this.buf.filter(b=>t-b.t<1500);
    const ys=this.buf.map(b=>b.M.hipY),leg=lm=>(Math.max(lm[27].y,lm[28].y)-((lm[23].y+lm[24].y)/2))*h;
    const my=ys.reduce((a,b)=>a+b,0)/ys.length,sdv=Math.sqrt(ys.reduce((a,b)=>a+(b-my)**2,0)/ys.length);
    if(t-this.okDesde>=1200&&ys.length>=6&&sdv<.015*leg(lm)){
      this.B={fE:med(this.buf.map(b=>b.M.fE)),fD:med(this.buf.map(b=>b.M.fD)),hipY:med(ys),leg:med(this.buf.map(b=>leg(b.lm))),ladoS:Q.ladoS,s:med(this.buf.map(b=>b.M.s)),pE:med(this.buf.map(b=>b.M.pE)),pD:med(this.buf.map(b=>b.M.pD)),calc:med(this.buf.map(b=>b.M.calc)),braco:med(this.buf.map(b=>b.M.braco))};
      this.st='reps';out.evt='pronto';out.msg='Pronto. Faz 5 agachamentos, devagar.'}
    else out.msg='Fica quieto um instante, com os braços em cima…';return out}
  if(this.st!=='reps')return out;
  const d0=(M.hipY-this.B.hipY)/(this.B.leg||1),d=this.dS=this.dS==null?d0:this.dS*.5+d0*.5;out.d=d;
  if(!this.cur&&d>.12)this.cur={t0:t,ult:t,max:d,F:[],img:null,lm:null};
  if(this.cur){this.cur.ult=t;this.cur.F.push({d,M,lm});if(d>=this.cur.max){this.cur.max=d;this.cur.lm=lm;this.cur.tb=t;out.fundo=true}
    if(d<.06){const c=this.cur;this.cur=null;
      if(c.max<.18){this.rasas++;out.evt='rasa';out.msg='Desce mais, até onde conseguires sem dor.'}
      else{const R=resumoRep(c,this.vista,this.B);R.dur=(t-c.t0)/1000;this.reps.push(R);out.evt='rep';out.rep=R;out.msg=R.dur<1.4?'Mais devagar: cerca de 2 segundos a descer.':''}
      // a linha de base acompanha o cliente se ele mexer os pés entre repetições
      this.B.hipY=this.B.hipY*.7+M.hipY*.3}}
  return out};
function resumoRep(c,vista,B){const L=c.F.filter(f=>f.d>=c.max*.85),g=k=>med(L.map(f=>f.M[k])),R={prof:c.max,lm:c.lm,img:c.img};
  if(vista==='frente'){R.fE=g('fE')-(B.fE||0);R.fD=g('fD')-(B.fD||0);R.shift=g('s')-(B.s||0);R.pE=g('pE')-(B.pE||0);R.pD=g('pD')-(B.pD||0)}
  else{R.coxa=g('coxa');R.dif=g('dif');R.tronco=g('tronco');R.tibia=g('tibia');R.braco=g('braco');R.braco0=B.braco;R.calc=Math.max(0,g('calc')-(B.calc||0))}
  return R}

/* ---------- resultado: mediana, frequência e certeza ---------- */
function nivel(vals,lim){const n=vals.filter(v=>v!=null).length;if(!n)return {lvl:0,val:null,freq:0,n:0,cert:0};const m=med(vals),f1=vals.filter(v=>v>=lim[0]).length,maj=Math.ceil(n*.6);
  const lvl=m>=lim[1]&&vals.filter(v=>v>=lim[1]).length>=maj?2:m>=lim[0]&&f1>=maj?1:0,dv=mad(vals);
  const cert=n>=4&&dv<=lim[0]*.5?2:n>=3&&dv<=lim[0]?1:0;return {lvl,val:m,freq:f1,n,cert,mad:dv}}
function resultado(F,L,extra){const A=[],ok=(id,r,dir,obs)=>{if(!r.n)return;A.push({id,nome:ACH[id].nome,vista:ACH[id].vista,un:ACH[id].un,val:r.val==null?null:+r.val.toFixed(1),lvl:r.lvl,freq:r.freq,n:r.n,cert:r.cert,dir:dir||'',obs:obs||'',on:false})};
  if(F&&F.reps.length){const rp=F.reps,E=nivel(rp.map(r=>r.fE),LIM.valgo),Dd=nivel(rp.map(r=>r.fD),LIM.valgo),pior=E.val>=Dd.val?E:Dd;
    ok('valgo',{...pior,cert:Math.min(E.cert,Dd.cert),lvl:Math.max(E.lvl,Dd.lvl)},`esquerdo ${f(E.val)}% · direito ${f(Dd.val)}%`+(Math.max(E.lvl,Dd.lvl)?` (mais no ${E.val>=Dd.val?'esquerdo':'direito'})`:''));
    const sh=rp.map(r=>r.shift),S=nivel(sh.map(Math.abs),LIM.shift),sm=med(sh);ok('shift',S,S.lvl?`foge para o lado ${sm>0?'direito':'esquerdo'}`:'');
    const PE=nivel(rp.map(r=>r.pE),LIM.pes),PD=nivel(rp.map(r=>r.pD),LIM.pes),pp=PE.val>=PD.val?PE:PD;ok('pes',{...pp,cert:Math.min(pp.cert,1),lvl:Math.max(PE.lvl,PD.lvl)},`esquerdo ${f(PE.val)}° · direito ${f(PD.val)}°`)}
  if(L&&L.reps.length){const rp=L.reps;ok('tronco',nivel(rp.map(r=>r.dif),LIM.tronco),`tronco ${f(med(rp.map(r=>r.tronco)))}° · tíbia ${f(med(rp.map(r=>r.tibia)))}° (da vertical)`);
    const b0=L.B&&L.B.braco,BR=nivel(rp.map(r=>r.braco),LIM.bracos);ok('bracos',BR,b0!=null&&b0>=LIM.bracos[0]?`já em pé ficam ${f(b0)}° à frente do tronco`:'');
    ok('calc',nivel(rp.map(r=>r.calc),LIM.calc),'');
    const C=nivel(rp.map(r=>r.coxa),LIM.prof);ok('prof',C,C.val==null?'':C.val<=0?'coxa abaixo da horizontal':`coxa ${f(C.val)}° acima da horizontal`)}
  const g=id=>A.find(a=>a.id===id),fms=L&&L.reps.length&&F&&F.reps.length?(['valgo','tronco','bracos','calc','prof'].every(id=>!g(id)||g(id).lvl===0)?3:2):null;
  return {data:new Date().toISOString().slice(0,10),ver:'MediaPipe Pose (full) · vídeo',A,fms,reps:{frente:F?F.reps.length:0,lado:L?L.reps.length:0},lado:L&&L.B?L.B.ladoS:'',...(extra||{})}}
const f=v=>v==null?'–':String(Math.round(v*10)/10).replace('.',',');

/* ---------- desenho ---------- */
const OSSOS=[[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28],[27,29],[29,31],[27,31],[28,30],[30,32],[28,32]];
function esqueleto(g,lm,w,h,cores){if(!lm)return;g.lineCap='round';g.lineWidth=Math.max(3,w/180);
  OSSOS.forEach(([a,b])=>{if(lm[a].visibility<.3||lm[b].visibility<.3)return;g.strokeStyle=(cores&&cores[a+'-'+b])||'rgba(226,196,133,.9)';g.beginPath();g.moveTo(lm[a].x*w,lm[a].y*h);g.lineTo(lm[b].x*w,lm[b].y*h);g.stroke()});
  g.fillStyle='#fff';[0,11,12,13,14,15,16,23,24,25,26,27,28,29,30,31,32].forEach(i=>{if(lm[i].visibility<.3)return;g.beginPath();g.arc(lm[i].x*w,lm[i].y*h,Math.max(3,w/220),0,7);g.fill()})}
const COR={ok:'#4cbb7f',w:'#d6aa4a',b:'#d65a50'};
function coresDe(M,vista,B){const c={};if(!M)return c;const k=v=>v==null?null:v>=LIM.valgo[1]?COR.b:v>=LIM.valgo[0]?COR.w:COR.ok;
  if(vista==='frente'){const e=k(M.fE-(B&&B.fE||0)),d=k(M.fD-(B&&B.fD||0));if(e){c['23-25']=e;c['25-27']=e}if(d){c['24-26']=d;c['26-28']=d}}
  else if(M.dif!=null){const x=M.dif>=LIM.tronco[1]?COR.b:M.dif>=LIM.tronco[0]?COR.w:COR.ok;c['11-23']=x;c['12-24']=x}return c}

/* ---------- ecrã ao vivo ---------- */
const CSS=`#ohsV{position:fixed;inset:0;z-index:95;background:#0b0a08;color:#f3ede2;display:flex;flex-direction:column;font-family:Montserrat,system-ui,sans-serif;color-scheme:dark}
#ohsV .ohT{display:flex;align-items:center;gap:10px;padding:max(10px,env(safe-area-inset-top)) 14px 10px;border-bottom:1px solid rgba(227,203,147,.15)}
#ohsV .ohT b{font-size:15px;flex:1}#ohsV .ohT button,#ohsV .ohB button{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid rgba(227,203,147,.4);background:transparent;color:#f3ede2;font:600 14px Montserrat,sans-serif;cursor:pointer}
#ohsV .ohB button.pri{background:linear-gradient(135deg,#b8955e,#e2c485 55%,#b8955e);color:#111;border:0}
#ohsV .ohS{position:relative;flex:1;min-height:0;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#000}
#ohsV video,#ohsV canvas.ohC{position:absolute;max-width:100%;max-height:100%}#ohsV .esp{transform:scaleX(-1)}
#ohsV .ohH{position:absolute;left:12px;right:12px;top:12px;display:flex;justify-content:space-between;align-items:flex-start;gap:10px;pointer-events:none}
#ohsV .ohN{background:rgba(0,0,0,.6);border-radius:16px;padding:8px 14px;text-align:center}#ohsV .ohN b{display:block;font-size:34px;line-height:1;color:#e2c485}#ohsV .ohN small{font-size:12px;opacity:.8}
#ohsV .ohF{background:rgba(0,0,0,.6);border-radius:12px;padding:8px 12px;font-size:13px}
#ohsV .ohM{position:absolute;left:12px;right:12px;bottom:12px;background:rgba(0,0,0,.72);border-radius:14px;padding:12px 14px;font-size:17px;font-weight:600;text-align:center;min-height:24px}
#ohsV .ohM.ok{color:#9fe0bb}#ohsV .ohDp{position:absolute;right:12px;top:110px;bottom:80px;width:10px;border-radius:10px;background:rgba(255,255,255,.12)}#ohsV .ohDp i{position:absolute;left:0;right:0;top:0;border-radius:10px;background:#e2c485}#ohsV .ohDp em{position:absolute;left:-4px;right:-4px;height:2px;background:#fff;top:62%}
#ohsV .ohB{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;padding:10px 14px max(12px,env(safe-area-inset-bottom));border-top:1px solid rgba(227,203,147,.15)}
#ohsV .ohI{flex:1;overflow:auto;padding:18px 18px 8px;max-width:760px;margin:0 auto;width:100%;box-sizing:border-box}
#ohsV .ohI h2{font-family:'Cormorant Garamond',Georgia,serif;font-weight:500;font-size:28px;margin:0 0 10px}#ohsV .ohI p,#ohsV .ohI li{font-size:15.5px;line-height:1.5;color:#e6dfd2}
#ohsV .ohI ol{padding-left:22px}#ohsV .ohI .al{border:1px solid rgba(224,165,74,.5);background:rgba(224,165,74,.08);border-radius:14px;padding:12px 14px;font-size:14.5px;margin:12px 0}
#ohsV .ohR{list-style:none;padding:0;margin:12px 0;display:grid;gap:8px}#ohsV .ohR li{border:1px solid rgba(255,255,255,.12);border-radius:12px;padding:10px 12px;display:flex;justify-content:space-between;gap:10px;font-size:14.5px}
#ohsV .ohR li span{display:flex;flex-direction:column;gap:2px}#ohsV .ohR li small{font-size:12.5px;opacity:.75}#ohsV .ohR li b.l1{color:#d6aa4a}#ohsV .ohR li b.l2{color:#d65a50}#ohsV .ohR li b.l0{color:#4cbb7f}
#ohsV .ohK{display:flex;gap:10px;margin:10px 0}#ohsV .ohK canvas{flex:1;min-width:0;max-height:260px;object-fit:contain;border-radius:12px;background:#111}
#ohsV .ohFig{display:block;margin:6px auto 10px;max-width:260px;width:100%}`;
let ON=null;
function falar(t){try{if(!t||ON&&ON.mudo)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='pt-PT';u.rate=1.02;const v=speechSynthesis.getVoices().find(v=>/pt[-_]PT/i.test(v.lang))||speechSynthesis.getVoices().find(v=>/^pt/i.test(v.lang));if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}}
let AC=null;function bip(fq=880,d=.15){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume&&AC.resume();const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=fq;g.gain.setValueAtTime(.3,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}}
const FIG=`<svg class="ohFig" viewBox="0 0 240 150" aria-hidden="true"><g fill="none" stroke="#e2c485" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><circle cx="62" cy="34" r="9" fill="#e2c485"/><path d="M62 48v34M62 82l-10 30 4 26M62 82l10 30-4 26M56 50l-8-36M68 50l8-36"/><circle cx="170" cy="52" r="9" fill="#e2c485"/><path d="M166 66l-10 34M156 100l26 6 -6 32M166 66l-30-46M168 66l-26-46"/></g><path d="M20 140h200" stroke="#6d675c" stroke-width="3"/></svg>`;
function instrucoes(casa){return `<h2>Agachamento com braços em cima</h2>${FIG}
  <ol><li>${casa?'Encosta o telemóvel na vertical a uma cadeira ou estante, <b>à altura da anca</b>, a cerca de <b>3 passos</b> de ti.':'Telemóvel ou tablet apoiado na vertical, <b>à altura da anca</b>, a cerca de <b>3 metros</b>.'}</li>
  <li>Roupa justa, boa luz de frente${casa?'':', fundo sem pessoas a passar'}. Descalço(a) ou com ténis rasos (sempre igual nas reavaliações).</li>
  <li>Pés à largura da anca, virados para a frente. Braços <b>esticados por cima da cabeça</b>.</li>
  <li><b>De frente:</b> 5 agachamentos devagar (2 s a descer, 2 s a subir), como quem se senta numa cadeira. A app conta e avisa.</li>
  <li><b>Depois de lado</b> (o lado direito ou esquerdo para a câmara): mais 5.</li></ol>
  <div class="al"><b>Não faças</b> se tiveres dor forte nas costas, ancas, joelhos ou tornozelos. Para logo se doer. Não precisas de forçar a profundidade.</div>
  <p style="font-size:13.5px;opacity:.8">A análise é feita neste aparelho: o vídeo não é gravado nem enviado. ${casa?'Só seguem os resultados e, se autorizaste as fotos, 2 imagens.':'Ficam os resultados e 2 imagens-chave.'}</p>`}

async function abrir(o){if(ON)return;const casa=!!o.casa;document.getElementById('ohsCss')||document.head.insertAdjacentHTML('beforeend',`<style id="ohsCss">${CSS}</style>`);
  document.body.insertAdjacentHTML('beforeend',`<div id="ohsV" role="dialog" aria-label="Agachamento em vídeo"><div class="ohT"><b>Agachamento em vídeo</b><button type="button" id="ohMu" aria-label="Som">🔊</button><button type="button" id="ohX">Fechar</button></div><div class="ohI" id="ohI">${instrucoes(casa)}</div><div class="ohB" id="ohBt"><button type="button" class="pri" id="ohGo">Começar com a câmara</button>${o.ficheiro===false?'':'<button type="button" id="ohFl">Usar vídeo gravado</button>'}<input type="file" accept="video/*" id="ohFi" hidden></div></div>`);
  const V=document.getElementById('ohsV'),$$=id=>document.getElementById(id);ON={mudo:false,stop:null,o};document.documentElement.style.overflow='hidden';
  const fechar=()=>{try{ON&&ON.stop&&ON.stop()}catch(e){}speechSynthesis&&speechSynthesis.cancel();V.remove();document.documentElement.style.overflow='';const cb=ON&&ON.fecha;ON=null;cb&&cb()};
  $$('ohX').onclick=()=>{fechar();o.onFechar&&o.onFechar()};$$('ohMu').onclick=e=>{ON.mudo=!ON.mudo;e.target.textContent=ON.mudo?'🔇':'🔊';if(ON.mudo)speechSynthesis.cancel()};
  $$('ohGo').onclick=()=>correr('camara');if($$('ohFl')){$$('ohFl').onclick=()=>$$('ohFi').click();$$('ohFi').onchange=e=>{const fl=e.target.files[0];if(fl)correr('ficheiro',fl)}}
  async function correr(fonte,fl){const st=$$('ohI'),bt=$$('ohBt');st.outerHTML=`<div class="ohS" id="ohS"><video playsinline muted autoplay></video><canvas class="ohC"></canvas><div class="ohH"><div class="ohF" id="ohF">De frente · 1 de 2</div><div class="ohN"><b id="ohN">0</b><small>de 5</small></div></div><div class="ohDp"><i id="ohDi" style="height:0"></i><em></em></div><div class="ohM" id="ohM">A preparar a câmara…</div></div>`;
    bt.innerHTML=`<button type="button" id="ohSk">${'Passar à vista de lado'}</button><button type="button" id="ohEnd" class="pri" hidden>Terminar e ver resultado</button>`;
    const vid=V.querySelector('video'),cv=V.querySelector('canvas.ohC'),g=cv.getContext('2d'),msg=$$('ohM');let pose,stream=null,fim=false,ocup=false,raf=0;
    const S={frente:new Sessao('frente'),lado:new Sessao('lado')};let vista='frente',ultFala='',ultFalaT=0,imgs={};
    const diz=(t,voz)=>{msg.textContent=t||'';msg.classList.toggle('ok',/Pronto|Boa|Feito/.test(t||''));if(voz&&(t!==ultFala||performance.now()-ultFalaT>6000)){ultFala=t;ultFalaT=performance.now();falar(voz===true?t:voz)}};
    ON.stop=()=>{fim=true;cancelAnimationFrame(raf);if(stream)stream.getTracks().forEach(t=>t.stop());try{pose&&pose.setOptions&&pose.setOptions({smoothLandmarks:false});pose&&pose.reset&&pose.reset()}catch(e){}};
    try{pose=await o.carregar();pose.setOptions&&pose.setOptions({smoothLandmarks:true,minTrackingConfidence:.5});pose.reset&&pose.reset()}catch(e){diz('Não foi possível carregar o detetor neste aparelho. Verifica a internet e tenta outra vez.');return}
    if(fonte==='camara'){try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:o.camara||'user',width:{ideal:1280},height:{ideal:1280}},audio:false})}catch(e){diz('Sem acesso à câmara. Autoriza a câmara no navegador, ou usa um vídeo gravado.');return}
      vid.srcObject=stream;if((o.camara||'user')==='user'){vid.classList.add('esp');cv.classList.add('esp')}}
    else{vid.src=URL.createObjectURL(fl);vid.loop=false}
    await new Promise(ok=>{if(vid.readyState>=2)ok();else vid.onloadeddata=ok});try{await vid.play()}catch(e){}
    const ajusta=()=>{if(!$$('ohS'))return removeEventListener('resize',ajusta);const W=vid.videoWidth,H=vid.videoHeight,box=$$('ohS').getBoundingClientRect(),k=Math.min(box.width/W,box.height/H);cv.width=W;cv.height=H;[vid,cv].forEach(e=>{e.style.width=W*k+'px';e.style.height=H*k+'px'})};ajusta();addEventListener('resize',ajusta);
    diz('Põe-te de frente, com o corpo inteiro no ecrã e os braços esticados em cima.',true);
    const kf=document.createElement('canvas');
    const proximo=()=>{if(vista==='frente'){vista='lado';$$('ohF').textContent='De lado · 2 de 2';$$('ohN').textContent='0';$$('ohSk').textContent='Terminar sem a vista de lado';diz('Agora vira-te de lado para a câmara, com os braços em cima.',true);if(fonte==='ficheiro'){diz('Escolhe agora o vídeo de lado.');trocaFicheiro()}}else terminar()};
    const trocaFicheiro=()=>{vid.pause();const i=document.createElement('input');i.type='file';i.accept='video/*';i.onchange=async e=>{const f2=e.target.files[0];if(!f2){terminar();return}vid.src=URL.createObjectURL(f2);await new Promise(ok=>vid.onloadeddata=ok);vid.play();ajusta()};i.click()};
    const terminar=()=>{if(fim)return;const nF=S.frente.reps.length,nL=S.lado.reps.length;if(nF+nL<3){diz('Faz pelo menos 3 repetições para haver resultado.',true);return}ON.stop();mostrar(resultado(S.frente,S.lado,{imgs,casa,origem:fonte}),S)};
    $$('ohSk').onclick=proximo;$$('ohEnd').onclick=terminar;
    if(fonte==='ficheiro')vid.onended=()=>{if(!fim)proximo()};
    pose.onResults(r=>{ocup=false;if(fim)return;const lm=r.poseLandmarks||null,W=vid.videoWidth,H=vid.videoHeight,t=performance.now(),s=S[vista],out=s.passo(lm,W,H,t);
      g.clearRect(0,0,W,H);esqueleto(g,lm,W,H,s.B?coresDe(out.M,vista,s.B):null);
      $$('ohDi').style.height=Math.max(0,Math.min(100,out.d/.45*100))+'%';
      if(out.fundo){const W2=vid.videoWidth,H2=vid.videoHeight,k=360/Math.max(W2,H2);kf.width=Math.round(W2*k);kf.height=Math.round(H2*k);kf.getContext('2d').drawImage(vid,0,0,kf.width,kf.height)}
      if(out.evt==='pronto'){bip(990,.12);diz(out.msg,true)}
      else if(out.evt==='rep'){const n=s.reps.length;$$('ohN').textContent=n;bip(1100,.12);
        if(n===1||n===3){let src=null;try{src=kf.toDataURL('image/jpeg',.72)}catch(e){}imgs[vista]={src,lm:s.reps[n-1].lm}}
        if(n>=5){$$('ohEnd').hidden=false;if(vista==='frente'){diz('Boa! De frente está feito.',true);setTimeout(proximo,1400)}else{diz('Feito! A preparar o resultado.',true);setTimeout(terminar,900)}}
        else diz(out.msg||`Boa. ${n} de 5.`,out.msg?true:String(n))}
      else if(out.evt==='rasa')diz(out.msg,true);else if(out.evt==='perdida')diz('Perdi-te de vista: repete esse agachamento.',true);
      else if(out.msg&&s.st==='prep')diz(out.msg,true);else if(out.msg)diz(out.msg);else if(s.st==='reps'&&!s.cur)diz(`Agacha devagar. ${s.reps.length} de 5.`);
      });
    const ciclo=async()=>{if(fim)return;raf=requestAnimationFrame(ciclo);if(ocup||vid.readyState<2||vid.paused&&fonte==='ficheiro'&&!vid.ended&&vid.currentTime===0)return;ocup=true;try{await pose.send({image:vid})}catch(e){ocup=false}};
    if(fonte==='ficheiro')vid.playbackRate=.5;ciclo()}
  function mostrar(res,S){const bt=$$('ohBt'),sc=$$('ohS');sc.outerHTML=`<div class="ohI" id="ohI"><h2>${casa?'Feito, obrigado!':'Resultado'}</h2>
    <p>${res.reps.frente} repetições de frente e ${res.reps.lado} de lado analisadas.</p>
    ${casa?'<p>Vou ver os resultados com calma e digo-te o que vamos trabalhar no treino.</p>':`<ul class="ohR">${res.A.map(a=>`<li><span><b class="l${a.lvl}">${a.nome}</b><small>${a.val==null?'':f(a.val)+a.un+' · '}${a.freq}/${a.n} repetições${a.dir?' · '+a.dir:''}</small></span><span style="text-align:right"><b class="l${a.lvl}">${NIV[a.lvl]}</b><small>certeza ${['baixa','média','alta'][a.cert]}</small></span></li>`).join('')}</ul>
    <div class="ohK">${['frente','lado'].filter(k=>res.imgs[k]).map(k=>`<canvas data-k="${k}"></canvas>`).join('')}</div>`}</div>`;
    bt.innerHTML=`<button type="button" id="ohRe">Repetir</button><button type="button" class="pri" id="ohOk">${casa?'Continuar':'Guardar na avaliação'}</button>`;
    V.querySelectorAll('.ohK canvas').forEach(c=>desenhaKF(c,res.imgs[c.dataset.k]));
    $$('ohRe').onclick=()=>{fechar();abrir(o)};$$('ohOk').onclick=()=>{fechar();o.onFim&&o.onFim(res)}}}
function desenhaKF(c,K){if(!K)return;const done=(W,H,img)=>{c.width=W;c.height=H;const g=c.getContext('2d');if(img)g.drawImage(img,0,0,W,H);else{g.fillStyle='#161410';g.fillRect(0,0,W,H)}esqueleto(g,K.lm,W,H)};
  if(K.src){const i=new Image();i.onload=()=>done(i.naturalWidth,i.naturalHeight,i);i.src=K.src}else done(270,360,null)}
window.OHS={abrir,resultado,Sessao,qualidade,medir,nivel,LIM,ACH,NIV,desenhaKF,esqueleto,
  carregarPose:async base=>{if(!window.Pose)await new Promise((ok,ko)=>{const s=document.createElement('script');s.src=base+'pose.js';s.onload=ok;s.onerror=ko;document.head.appendChild(s)});
    const p=new Pose({locateFile:x=>base+x});p.setOptions({modelComplexity:1,smoothLandmarks:true,enableSegmentation:false,minDetectionConfidence:.5,minTrackingConfidence:.5});await p.initialize();return p}};
})();
