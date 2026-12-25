/* v21: estilo de vida (IPAQ curto, sono) */
var VIDA=['v_vd','v_vm','v_md','v_mm','v_wd','v_wm','v_sit','v_sono','ad_exp','ad_dias','ad_min','ad_bar1','ad_bar2','ad_conf','ad_cont','ad_loc','ad_mat','ad_dor','ad_dorN'];
function ipaq(){const g=id=>n(id),dd=id=>{const v=g(id);return v==null?null:Math.max(0,Math.min(7,Math.round(v)))},mm=id=>{const v=g(id);return v==null?null:(v<10?0:Math.min(180,v))};
  const vd=dd('v_vd'),vm=mm('v_vm'),md=dd('v_md'),m=mm('v_mm'),wd=dd('v_wd'),wm=mm('v_wm');
  if([vd,md,wd].every(v=>v==null))return null;
  const V=(vd||0)*(vm||0),Mo=(md||0)*(m||0),Wk=(wd||0)*(wm||0),met=8*V+4*Mo+3.3*Wk,dias=Math.min(7,(vd&&vm?vd:0)+(md&&m?md:0)+(wd&&wm?wd:0));
  let cat='Baixo';if(((vd||0)>=3&&met>=1500&&vm)||(dias>=7&&met>=3000))cat='Elevado';
  else if(((vd||0)>=3&&(vm||0)>=20)||((md||0)+(wd||0)>=5&&Math.max(m||0,wm||0)>=30)||(dias>=5&&met>=600))cat='Moderado';
  return{met:Math.round(met),cat,oms:Mo+Wk+2*V,sit:g('v_sit')}}
function vidaUI(){const q=ipaq(),so=n('v_sono'),idd=R.idade||30,sR=idd>=65?[7,8]:idd>=18?[7,9]:[8,10];R.vida=null;
  const L=[];if(q)L.push(`<div><small>Atividade (IPAQ)</small><b class="${q.cat==='Baixo'?'r':q.cat==='Moderado'?'n':'g'}">${q.cat}</b><span>${f0(q.met)} MET-min/semana</span></div>`,
    `<div><small>Referência OMS</small><b class="${q.oms>=150?'g':'r'}">${f0(q.oms)} min</b><span>equivalente moderado/semana · meta 150–300</span></div>`);
  if(q&&q.sit!=null)L.push(`<div><small>Sentado</small><b class="${q.sit>=8?'r':'n'}">${f1(q.sit)} h/dia</b><span>${q.sit>=8?'Muito tempo sentado: interromper a cada 30–60 min':'Reduzir e interromper o tempo sentado'}</span></div>`);
  if(so!=null)L.push(`<div><small>Sono</small><b class="${so<sR[0]?'r':so>sR[1]+1?'n':'g'}">${f1(so)} h</b><span>Recomendado ${sR[0]}–${sR[1]} h para a idade</span></div>`);
  $('vRes').innerHTML=L.join('');if(q||so!=null)R.vida={...(q||{}),sono:so,sonoRec:sR}}
/* v21: idade de aptidão (mediana do Cooper Institute, a mesma norma da classificação) */
var HUNTA=[25,35,45,55,65,75];
function idadeAptidao(vo2,sx){if(vo2==null||!isFinite(vo2))return null;const v=NORM.vo2[sx==='f'?'f':'m'].map(t=>(t[0]+t[1])/2);
  if(vo2>=v[0])return{a:Math.max(20,Math.round(25-(vo2-v[0])/((v[0]-v[1])/10)))};
  if(vo2<=v[5])return{a:Math.min(85,Math.round(75+(v[5]-vo2)/((v[4]-v[5])/10)))};
  for(let i=0;i<5;i++)if(vo2<=v[i]&&vo2>=v[i+1])return{a:Math.round(HUNTA[i]+10*(v[i]-vo2)/(v[i]-v[i+1]))}}
/* v41: intervalo de idades compatível com o erro do teste de campo (±5 ml/kg/min; Kline et al., 1987, no Rockport) */
function faFrase(lo,hi,id){return id>hi?'Melhor do que o habitual para a idade':id<lo?'Abaixo do habitual para a idade: há margem para melhorar':'Em linha com a idade'}
function faUI(){const el=$('faWrap'),vo2=R.testes&&R.testes.vo2,fa=R.idade?idadeAptidao(vo2,R.sexo):null;R.fitAge=fa?fa.a:null;R.fitLo=R.fitHi=null;el.hidden=!fa;if(!fa)return;
  R.fitLo=idadeAptidao(vo2+5,R.sexo).a;R.fitHi=idadeAptidao(vo2-5,R.sexo).a;const cl=R.idade>R.fitHi?'g':R.idade<R.fitLo?'r':'n';
  el.innerHTML=`<div class="fa ${cl}"><div><small>Idade cardiorrespiratória</small><b>${R.fitLo}–${R.fitHi}<span> anos</span></b><em>${faFrase(R.fitLo,R.fitHi,R.idade)} (${R.idade})</em></div>
   <p>Idades em que o VO₂máx estimado (${f1(vo2)} ml/kg/min) é o valor mediano do mesmo sexo, nas normas do Cooper Institute. O intervalo é largo porque um teste de campo erra cerca de ±5 ml/kg/min. Fala só da capacidade aeróbia, não da saúde global. Para ver progresso, usa o VO₂máx.</p></div>`}
