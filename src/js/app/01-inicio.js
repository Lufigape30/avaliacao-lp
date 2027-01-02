
{
const $=i=>document.getElementById(i);
const PQX=[
 {lvl:2,porque:'Doença cardíaca ou tensão arterial alta aumentam o risco de um evento cardiovascular durante esforço intenso.',fazer:['Medir a tensão arterial em repouso. Com valores iguais ou acima de 160/90 mmHg, não avançar sem avaliação médica.','Completar as perguntas de seguimento do PAR-Q+ (páginas 2–3).','Sem autorização médica: só medições e atividade ligeira, nada de testes máximos.'],dizer:'Antes de fazermos testes de esforço, preciso que fales com o teu médico sobre o coração e a tensão. É para treinarmos com segurança desde o primeiro dia.'},
 {lvl:3,porque:'Dor no peito, em repouso ou em esforço, pode ser sinal de um problema cardíaco que tem de ser avaliado por um médico antes de qualquer esforço.',fazer:['Parar a avaliação de esforço agora.','Não fazer nenhum teste de aptidão física nem treino até haver avaliação médica.','Registar a resposta e encaminhar o cliente para o médico de família.'],dizer:'Pelo que me disseste sobre a dor no peito, o mais responsável é parar por aqui e pedires uma consulta ao teu médico antes de começarmos. Fico à espera da autorização dele para avançarmos.',sos:true},
 {lvl:3,porque:'Tonturas com perda de equilíbrio ou desmaios podem ter origem cardíaca, de tensão arterial ou neurológica, e aumentam o risco de queda durante os testes.',fazer:['Parar a avaliação de esforço agora.','Não fazer testes de esforço nem de equilíbrio até haver avaliação médica.','Encaminhar o cliente para o médico de família.'],dizer:'As tonturas e o desmaio que referiste precisam de ser vistos por um médico antes de fazermos esforço. Quando tiveres o ok dele, avançamos com toda a confiança.',sos:true},
 {lvl:2,porque:'Doenças crónicas (diabetes, asma, artrite, doenças metabólicas, entre outras) podem mudar a resposta ao esforço e exigir adaptações.',fazer:['Completar as perguntas de seguimento do PAR-Q+ (páginas 2–3) para a condição em causa.','Preferir testes submáximos e evitar testes máximos até haver autorização médica.','Confirmar se a condição está controlada (ex.: glicemia, inalador por perto).'],dizer:'Para ajustar o plano à tua condição com segurança, convém teres a opinião do teu médico. Hoje fazemos só as medições e os testes mais leves.'},
 {lvl:2,porque:'Alguns medicamentos alteram a frequência cardíaca e a tensão (ex.: betabloqueadores), o que torna inválidos os testes baseados na FC, como o Rockport, e muda a resposta ao esforço.',fazer:['Perguntar que medicação toma e para quê, e registar.','Não usar testes que dependem da FC se a medicação a afetar; usar a perceção de esforço.','Pedir autorização médica antes de testes máximos.'],dizer:'A tua medicação pode mudar a forma como o corpo responde ao esforço. Vou adaptar os testes e convém confirmares com o teu médico antes de esforços intensos.'},
 {lvl:2,porque:'Um problema ósseo, articular ou muscular pode agravar-se com testes que carregam a zona afetada.',fazer:['Identificar a zona e evitar os testes que a carregam (ex.: flexões com ombro lesionado, Cooper com joelho dorido).','Se houver dor ativa ou lesão recente, pedir avaliação médica ou de fisioterapia.','Escolher testes alternativos que não envolvam a zona.'],dizer:'Vamos poupar essa zona nos testes de hoje. Se a dor estiver ativa, o ideal é veres um médico ou fisioterapeuta antes de a treinarmos.'},
 {lvl:3,porque:'O médico já indicou que o exercício deve ser feito com supervisão médica. Um PT não substitui essa supervisão.',fazer:['Parar a avaliação de esforço agora.','Não avançar com testes nem treino sem autorização médica escrita que indique o que é permitido.','Sugerir que o cliente leve ao médico o plano pretendido.'],dizer:'Como o teu médico indicou exercício com supervisão médica, preciso da autorização dele por escrito, a dizer o que podemos fazer, antes de avançarmos.'}];
const PARQ=[
"O médico já disse que tens um problema cardíaco ou tensão arterial alta?",
"Sentes dor no peito em repouso, no dia a dia ou durante a atividade física?",
"Perdes o equilíbrio por tonturas ou perdeste a consciência nos últimos 12 meses?",
"Tens outra doença crónica diagnosticada (além de cardíaca ou tensão alta)?",
"Tomas medicação prescrita para uma doença crónica?",
"Tens (ou tiveste nos últimos 12 meses) um problema ósseo, articular ou muscular que possa piorar com a atividade física?",
"O médico já disse que só deves fazer atividade física com supervisão médica?"];
/* v40: cada pergunta tem de ter resposta. PQR = null (por perguntar), false ou true; a caixa q1–q7 continua a guardar o "Sim" */
var PQR=PARQ.map(()=>null);
$('parq').innerHTML=PARQ.map((q,i)=>`<div class="pqi" id="pqi${i+1}"><p id="pqt${i+1}">${i+1}. ${q}</p><div role="radiogroup" aria-labelledby="pqt${i+1}"><button type="button" role="radio" data-pqr="${i}" data-v="0">Não</button><button type="button" role="radio" data-pqr="${i}" data-v="1">Sim</button></div><input type="checkbox" id="q${i+1}" tabindex="-1" aria-hidden="true"></div>`).join('');
const pqVal=i=>$('q'+(i+1)).checked?true:PQR[i];
const pqFalta=()=>PARQ.filter((_,i)=>pqVal(i)==null).length;
$('parq').addEventListener('click',e=>{const b=e.target.closest('[data-pqr]');if(!b)return;const i=+b.dataset.pqr,v=b.dataset.v==='1',q=$('q'+(i+1)),era=q.checked;PQR[i]=v;q.checked=v;sujo=true;if(era!==v)q.dispatchEvent(new Event('change',{bubbles:true}));else{calc();guardarRascunho()}});
const pqSel=()=>PARQ.map((_,i)=>$('q'+(i+1)).checked);
const FU=[
 ['1','Artrite, osteoporose ou problemas de costas',[['a','Tem dificuldade em controlar a condição com medicação ou outros tratamentos?'],['b','Tem dor articular, uma fratura recente ou causada por osteoporose ou cancro, uma vértebra deslocada ou espondilólise/espondilolistese?'],['c','Faz injeções ou toma comprimidos de corticosteroides de forma regular há mais de 3 meses?']]],
 ['2','Cancro',[['a','O diagnóstico é de cancro do pulmão/broncogénico, mieloma múltiplo ou cancro da cabeça e pescoço?'],['b','Está a fazer tratamento oncológico (quimioterapia, radioterapia)?']]],
 ['3','Condição cardíaca ou cardiovascular',[['a','Tem dificuldade em controlar a condição com medicação ou outros tratamentos?'],['b','Tem um ritmo cardíaco irregular que precisa de acompanhamento médico (ex.: fibrilhação auricular, extrassístoles ventriculares)?'],['c','Tem insuficiência cardíaca crónica?'],['d','Tem doença coronária diagnosticada e não fez atividade física regular nos últimos 2 meses?']]],
 ['4','Tensão arterial alta',[['a','Tem dificuldade em controlar a tensão com medicação ou outros tratamentos?'],['b','Tem tensão em repouso igual ou acima de 160/90 mmHg, com ou sem medicação? (Sim se não souber.)']]],
 ['5','Condição metabólica (diabetes tipo 1 ou 2, pré-diabetes)',[['a','Tem dificuldade em controlar a glicemia com alimentação, medicação ou outros tratamentos?'],['b','Tem muitas vezes sinais de hipoglicemia depois do exercício ou no dia a dia (tremores, suores, tonturas, confusão)?'],['c','Tem complicações da diabetes (doença cardíaca ou vascular, ou nos olhos, rins ou sensibilidade dos pés)?'],['d','Tem outra condição metabólica (diabetes gestacional atual, doença renal crónica, problemas de fígado)?'],['e','Vai fazer em breve exercício de intensidade invulgarmente alta para si?']]],
 ['6','Saúde mental ou dificuldades de aprendizagem',[['a','Tem dificuldade em controlar a condição com medicação ou outros tratamentos?'],['b','Tem síndrome de Down e problemas nas costas que afetam nervos ou músculos?']]],
 ['7','Doença respiratória (DPOC, asma, hipertensão pulmonar)',[['a','Tem dificuldade em controlar a condição com medicação ou outros tratamentos?'],['b','O médico já disse que tem oxigénio baixo no sangue em repouso ou em esforço, ou precisa de oxigénio suplementar?'],['c','Se tem asma: tem sintomas (aperto no peito, pieira, falta de ar, tosse mais de 2 dias por semana) ou usou a medicação de alívio mais de 2 vezes na última semana?'],['d','O médico já disse que tem tensão alta nos vasos dos pulmões?']]],
 ['8','Lesão medular (tetraplegia, paraplegia)',[['a','Tem dificuldade em controlar a condição com medicação ou outros tratamentos?'],['b','Tem tensão baixa em repouso que causa tonturas ou desmaios?'],['c','O médico indicou episódios de subidas súbitas da tensão (disreflexia autonómica)?']]],
 ['9','AVC (inclui AIT)',[['a','Tem dificuldade em controlar a condição com medicação ou outros tratamentos?'],['b','Tem dificuldade em andar ou na mobilidade?'],['c','Teve um AVC ou lesão de nervos ou músculos nos últimos 6 meses?']]],
 ['10','Outra condição ou mais do que uma',[['a','Teve um traumatismo craniano com perda de consciência ou uma concussão nos últimos 12 meses?'],['b','Tem uma condição não listada (ex.: epilepsia, doença renal, condição neurológica)?'],['c','Tem duas ou mais condições em simultâneo?']]]];
$('fuList').innerHTML=FU.map(([n,t,qs])=>`<details class="fu"><summary><span>${n}. ${t}</span><b class="fuN" id="fuN${n}"></b></summary>${qs.map(([k,q])=>`<label><input type="checkbox" id="fu_${n}${k}"><span>${n}${k}. ${q}</span></label>`).join('')}</details>`).join('');
const FUIDS=FU.flatMap(([n,_,qs])=>qs.map(([k])=>n+k));
const fuSel=()=>FUIDS.filter(k=>$('fu_'+k).checked);
const fuTxt=k=>{for(const [n,t,qs] of FU)for(const [l,q] of qs)if(n+l===k)return[t,q];return['',''];};
const pqAdiar=()=>$('fu_doente').checked||$('fu_grav').checked;
const pqBase=()=>Math.max(0,...pqSel().map((v,i)=>v?PQX[i].lvl:0));
const pqLimpo=()=>pqBase()===2&&$('fu_ok').checked&&!fuSel().length;
const pqLvl=()=>{const b=pqBase();if(b===3)return 3;if(pqAdiar())return 2;if(fuSel().length)return 2;return pqLimpo()?0:b};
const fuCount=()=>FU.forEach(([n,_,qs])=>{const c=qs.filter(([k])=>$('fu_'+n+k).checked).length;$('fuN'+n).textContent=c?c+' Sim':''});
$('fuList').addEventListener('change',fuCount);
const num=id=>{const v=parseFloat($(id).value);return isFinite(v)?v:null};
const BPL=['Ótima','Normal','Normal-alta','Hipertensão grau 1','Hipertensão grau 2','Hipertensão grau 3'];
function bpCls(sy,di){if(sy==null&&di==null)return null;
  const gs=sy==null?0:sy<120?0:sy<130?1:sy<140?2:sy<160?3:sy<180?4:5,gd=di==null?0:di<80?0:di<85?1:di<90?2:di<100?3:di<110?4:5,g=Math.max(gs,gd);
  return{g,lab:BPL[g],dot:g<=1?'ok':g===2?'warn':'bad',stop:(sy!=null&&sy>=160)||(di!=null&&di>=90),urg:(sy!=null&&sy>=180)||(di!=null&&di>=110)}}
const bpNow=()=>bpCls(num('pas'),num('pad'));
const bpLvl=()=>{const b=bpNow();return b&&b.stop?3:0};
const riskLvl=()=>Math.max(pqLvl(),bpLvl());
function BPX(){const b=bpNow(),v=`${num('pas')??'–'}/${num('pad')??'–'} mmHg`;
  return b.urg?{lvl:3,porque:`Tensão em repouso de ${v} (${b.lab}). Valores iguais ou acima de 180/110 mmHg são muito elevados e o esforço físico é contraindicado.`,
    fazer:['Não fazer nenhum teste de esforço.','Repetir a medição após 5 minutos sentado e em silêncio.','Se continuar igual ou acima de 180/110: contactar o médico no próprio dia.'],
    dizer:'A tua tensão está bastante alta hoje. Não vamos fazer esforço; o mais importante agora é falares com o teu médico, de preferência ainda hoje.',
    sos:'Se houver dor no peito, falta de ar, dor de cabeça intensa, confusão ou alterações da visão: ligar 112.'}
   :{lvl:3,porque:`Tensão em repouso de ${v} (${b.lab}). O PAR-Q+ indica avaliação médica antes de aumentar a atividade física quando a tensão em repouso é igual ou superior a 160/90 mmHg.`,
    fazer:['Parar a avaliação de esforço.','Confirmar com uma segunda medição após 5 minutos de repouso.','Encaminhar para o médico de família antes de testes de esforço ou treino intenso.'],
    dizer:'A tua tensão em repouso está acima do valor seguro para fazermos testes de esforço. Pede uma consulta ao teu médico; com o ok dele, avançamos com toda a segurança.'}}
/* adiar o aumento de atividade (PAR-Q+, pág. 4): doença temporária e gravidez */
function ADX(){const d=$('fu_doente').checked,g=$('fu_grav').checked,F=[],P=[];let dz='';
  if(d){P.push('Com uma doença temporária (constipação, gripe, febre), o PAR-Q+ manda esperar até a pessoa se sentir melhor. A febre aumenta a frequência cardíaca e a desidratação, e os resultados dos testes não seriam fiáveis.');
    F.push('Não fazer testes de esforço nem testes máximos hoje.','Se o cliente se sentir bem, fazer só as medições em repouso (peso, perímetros, pregas) e remarcar os testes físicos.','Com febre ou mal-estar geral: adiar toda a avaliação.','Retomar de forma gradual depois de recuperar.');
    dz='Hoje não é o dia certo para fazermos esforço: com o corpo a combater a doença, os testes não mostravam o teu valor real e não seria seguro. Fazemos só as medições e marcamos os testes para quando estiveres recuperado.'}
  if(g){P.push('Na gravidez, o PAR-Q+ indica falar com o profissional de saúde (médico/obstetra) ou preencher o ePARmed-X+ antes de aumentar a atividade física. Sem contraindicações obstétricas, o exercício regular é recomendado durante a gravidez (ACOG, 2020).');
    F.push('Pedir a indicação do obstetra (de preferência escrita) antes de começar ou aumentar o treino.','Não fazer testes máximos nem testes de esforço até haver essa indicação.','Não estimar a % de massa gorda (pregas e bioimpedância não são válidas na gravidez): registar só peso, perímetros e a semana de gestação.','Evitar exercícios deitada de barriga para cima durante muito tempo a partir do 2.º trimestre, e atividades com risco de queda ou impacto no abdómen.','Parar e encaminhar perante hemorragia, dor no peito, tonturas, falta de ar antes do esforço, contrações ou perda de líquido.');
    dz=(dz?dz+' ':'')+'Durante a gravidez, o treino é muito benéfico, mas primeiro preciso da indicação do teu obstetra para adaptarmos tudo à tua fase. Até lá, fazemos só as medições básicas e conversamos sobre os teus objetivos.'}
  return {lvl:2,porque:P.join(' '),fazer:F,dizer:dz,sos:g?'se surgir hemorragia, dor no peito ou abdominal intensa, desmaio ou perda de líquido: parar e ligar 112.':false}}
function abrirAlerta(i){
  if(i==null||(i!=='bp'&&i!=='adiar'&&!PQX[i])){if($('fu_doente').checked||$('fu_grav').checked)i='adiar';else return}
  const x=i==='bp'?BPX():i==='adiar'?ADX():PQX[i],red=x.lvl===3;
  $('mbox').style.setProperty('--c',red?'var(--bad)':'var(--warn)');
  $('mbox').innerHTML=`<span class="lvl">${red?'PARAR A AVALIAÇÃO':'ATENÇÃO'}</span>
  <h3 id="mTitle">${i==='adiar'?($('fu_grav').checked?'Pedir a indicação do obstetra antes de aumentar a atividade':'Adiar os testes de esforço até recuperar'):red?'Encaminhar para o médico antes de continuar':'Pedir autorização médica antes de esforço intenso'}</h3>
  <p>${i==='bp'?`<b>Tensão arterial:</b> ${num('pas')??'–'}/${num('pad')??'–'} mmHg`:i==='adiar'?`<b>Adiar o aumento de atividade (PAR-Q+, pág. 4):</b> ${[$('fu_doente').checked&&'doença temporária',$('fu_grav').checked&&'gravidez'].filter(Boolean).join(' e ')}`:`<b>Pergunta ${i+1}:</b> ${PARQ[i]}`}</p>
  <h4>Porquê</h4><p>${x.porque}</p>
  <h4>O que fazer agora</h4><ul>${x.fazer.map(f=>`<li>${f}</li>`).join('')}</ul>
  <h4>Como explicar ao cliente</h4><p class="say" id="mSay">"${x.dizer}"</p>
  ${x.sos?`<p class="sos"><b>Urgência:</b> ${x.sos===true?'se os sintomas estiverem a acontecer agora (dor no peito, falta de ar, desmaio), parar tudo e ligar 112.':x.sos}</p>`:''}
  <div class="mbtns"><button class="pri" id="mOk">${red?'Compreendi: parar os testes':'Compreendi'}</button><button id="mCopy">Copiar mensagem para o cliente</button></div>
  <p class="msg" id="mMsg" style="color:#e2c485;font-size:13px;margin-top:8px"></p>`;
  $('modal').classList.add('on');$('mOk').focus();
}
$('modal').addEventListener('click',async e=>{
  if(e.target.id==='mOk'||e.target.id==='modal'){$('modal').classList.remove('on');if(riskLvl()===3&&!$('pq_auth').checked)$('pqAlert').scrollIntoView({behavior:'smooth',block:'center'})}
  if(e.target.id==='mCopy'){try{await navigator.clipboard.writeText($('mSay').textContent.replace(/^"|"$/g,''));$('mMsg').textContent='Mensagem copiada.'}catch(err){$('mMsg').textContent='Não foi possível copiar neste navegador.'}}
});
addEventListener('keydown',e=>{if(e.key==='Escape')$('modal').classList.remove('on')});
$('parq').addEventListener('change',e=>{const i=+e.target.id.slice(1)-1;if(e.target.checked&&PQX[i])abrirAlerta(i)});
function pqUI(){
  const sel=pqSel(),lvl=riskLvl(),auth=$('pq_auth').checked,a=$('pqAlert'),b=bpNow();
  const fal=pqFalta();PARQ.forEach((_,i)=>{const v=pqVal(i),w=$('pqi'+(i+1));w.classList.toggle('sim',v===true);w.classList.toggle('feita',v!=null);w.querySelectorAll('[data-pqr]').forEach(b=>b.setAttribute('aria-checked',v!=null&&(b.dataset.v==='1')===v))});
  $('testes').classList.toggle('falta',!!fal);$('lmTxt').textContent=`${fal===7?'O cliente ainda não respondeu ao questionário de prontidão.':fal===1?'Falta 1 resposta.':`Faltam ${fal} respostas.`} Os testes abrem quando a triagem estiver completa.`;
  $('pqfu').hidden=!sel.some(Boolean);
  if(!lvl&&pqLimpo()){a.classList.add('on');a.classList.remove('red');a.classList.add('ok');$('authWrap').hidden=true;a.innerHTML='<b>PAR-Q+ completo: seguimento sem respostas "Sim".</b> Pode aumentar a atividade física, começando devagar e progredindo de forma gradual.';$('testes').classList.toggle('locked',!!fal);return}
  if(!lvl&&!fal&&!sel.some(Boolean)){a.className='alert on ok';$('authWrap').hidden=true;a.innerHTML='<b>PAR-Q+ completo, tudo “Não”.</b> Apto para aumentar a atividade física, de forma gradual.';$('testes').classList.remove('locked');return}
  a.classList.remove('ok');
  $('authWrap').hidden=!lvl;
  a.classList.toggle('on',!!lvl);a.classList.toggle('red',lvl===3);
  const qs=sel.map((v,i)=>v?i:-1).filter(i=>i>=0);
  a.innerHTML=!lvl?'':auth?'<b>Autorização médica registada.</b> Respeita as indicações e limites que o médico tiver escrito.':
   `<b>${lvl===3?'PARAR: encaminhar para o médico antes de qualquer teste de esforço.':!qs.length&&($('fu_doente').checked||$('fu_grav').checked)?'Atenção: adiar o aumento de atividade (PAR-Q+, pág. 4).':'Atenção: pedir autorização médica antes de testes máximos ou de treino intenso.'}</b><ul>${qs.map(i=>`<li>P${i+1}: ${PQX[i].porque}</li>`).join('')}${b&&b.stop?`<li>Tensão arterial: ${BPX().porque}</li>`:''}${fuSel().map(k=>`<li>Seguimento ${k}: ${fuTxt(k)[1]}</li>`).join('')}${fuSel().length?'<li>Com um "Sim" no seguimento, o PAR-Q+ indica completar o <a href="https://eparmedx.com" target="_blank" rel="noopener">ePARmed-X+</a> e obter mais informação antes de aumentar a atividade.</li>':''}${pqAdiar()?'<li>Doença temporária ou gravidez: adiar o aumento de atividade até recuperar ou até falar com o médico/obstetra (PAR-Q+, pág. 4).</li>':''}</ul><button type="button" id="pqVer" style="min-height:40px;padding:0 14px;border-radius:10px;border:1px solid currentColor;background:transparent;font-weight:600;cursor:pointer">Ver o que fazer e o que dizer</button>`;
  $('testes').classList.toggle('locked',!!fal||lvl===3&&!auth);
}
$('pqAlert').addEventListener('click',e=>{if(e.target.id==='pqVer'){if(bpLvl()===3)return abrirAlerta('bp');const i=pqSel().map((v,k)=>v?k:-1).filter(k=>k>=0).sort((x,y)=>PQX[y].lvl-PQX[x].lvl)[0];abrirAlerta(i)}});
let bpWas=false;
['pas','pad'].forEach(id=>$(id).addEventListener('change',()=>{const st=bpLvl()===3;if(st&&!bpWas&&!$('pq_auth').checked)abrirAlerta('bp');bpWas=st}));
/* ---------- assinatura ---------- */
const cv=$('sig'),cx=cv.getContext('2d');let sigDirty=false,drawing=false,last=null;
const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]};
cx.lineWidth=2.6;cx.lineCap='round';cx.lineJoin='round';cx.strokeStyle='#111';
cv.addEventListener('pointerdown',e=>{drawing=true;last=pt(e);cv.setPointerCapture(e.pointerId);e.preventDefault()});
cv.addEventListener('pointermove',e=>{if(!drawing)return;const p=pt(e);cx.beginPath();cx.moveTo(...last);cx.lineTo(...p);cx.stroke();last=p;if(!sigDirty){sigDirty=true;$('sigPh').hidden=true}});
const endSig=()=>{if(drawing){drawing=false;consUI();calc()}};
cv.addEventListener('pointerup',endSig);cv.addEventListener('pointercancel',endSig);
function limparSig(){cx.clearRect(0,0,cv.width,cv.height);sigDirty=false;$('sigPh').hidden=false}
function pintarSig(url){limparSig();if(!url)return;const im=new Image();im.onload=()=>{cx.drawImage(im,0,0,cv.width,cv.height);sigDirty=true;$('sigPh').hidden=true;consUI();calc()};im.src=url}
$('sigClr').addEventListener('click',()=>{limparSig();consUI();calc()});
const consOK=()=>$('cs_dados').checked&&$('cs_verdade').checked&&sigDirty;
function consUI(){const st=$('csState'),ok=consOK();st.className='csok '+(ok?'ok':'bad');st.textContent=ok?'Consentimento completo':'Falta '+[!$('cs_dados').checked&&'autorização de dados',!$('cs_verdade').checked&&'declaração',!sigDirty&&'assinatura'].filter(Boolean).join(', ')}
const sigURL=()=>sigDirty?cv.toDataURL('image/png'):'';

const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
$('data').value=today();

/* ---------- v18: suplementação (regras fixas; fontes revistas em dez/2026) ---------- */
const SREF={
 ais:['Australian Institute of Sport: Sports Supplement Framework, classificação ABCD','https://www.ais.gov.au/nutrition/supplements'],
 coi:['Comité Olímpico Internacional: consenso sobre suplementos (Maughan et al., 2018)','https://pmc.ncbi.nlm.nih.gov/articles/PMC5867441'],
 cre:['ISSN: segurança e eficácia da creatina (Kreider et al., 2017)','https://pubmed.ncbi.nlm.nih.gov/28615996/'],
 cre2:['Perguntas comuns sobre creatina (Antonio et al., 2021)','https://pmc.ncbi.nlm.nih.gov/articles/PMC7871530'],
 creue:['Regulamento (UE) 2017/672: creatina e treino de força acima dos 55 anos','https://eur-lex.europa.eu/eli/reg/2017/672/oj'],
 prot:['ISSN: proteína e exercício (Jäger et al., 2017)','https://pubmed.ncbi.nlm.nih.gov/28642676/'],
 caf:['EFSA: segurança da cafeína (2015)','https://efsa.europa.eu/en/efsajournal/pub/4102'],
 sono:['Cafeína e sono: revisão com meta-análise (Gardiner et al., 2023)','https://pubmed.ncbi.nlm.nih.gov/36870101/'],
 beta:['ISSN: beta-alanina (Trexler et al., 2015)','https://pmc.ncbi.nlm.nih.gov/articles/PMC4501114/'],
 nit:['EFSA: dose diária admissível de nitrato (2017)','https://efsa.europa.eu/en/efsajournal/pub/4787'],
 hc:['Hidratos de carbono durante o exercício (Jeukendrup, 2014)','https://pmc.ncbi.nlm.nih.gov/articles/PMC4008807'],
 ul:['EFSA: limites máximos toleráveis de vitaminas e minerais (2025)','https://www.efsa.europa.eu/sites/default/files/2024-05/ul-summary-report.pdf'],
 b12:['BfR: vitamina B12 em dietas de base vegetal','https://www.bfr.bund.de/assets/01_Ver%C3%B6ffentlichungen/FAQ_englisch/vitamin-b12-ensure-an-adequate-intake-particularly-if-following-a-plant-based-diet_.pdf'],
 ome:['EFSA: ómega-3 de cadeia longa (2012)','https://www.efsa.europa.eu/en/press/news/120727'],
 fa:['EMA/PRAC: ómega-3 em dose alta e fibrilhação auricular (2023)','https://www.ema.europa.eu/en/news/meeting-highlights-pharmacovigilance-risk-assessment-committee-prac-25-28-september-2023'],
 vd:['DGS, INFARMED e INSA: vitamina D (2019)','https://www.infarmed.pt/documents/15786/2961638/Vitamina+D/2f1d946d-0647-be8d-1e0b-e6cd1dbd3127']};
const SCHK=[['s_grav','Grávida, a tentar engravidar ou a amamentar',1],['s_rim','Doença ou problema nos rins',1],['s_fig','Doença no fígado',1],['s_card','Doença cardíaca, arritmia ou tensão alta',1],['s_diab','Diabetes ou outra doença crónica',1],['s_med','Toma medicação regular (inclui anticoagulantes)',1],['s_alim','Relação difícil com a comida (atual ou passada)',1],['s_cir','Cirurgia marcada',1],['s_ans','Ansiedade, insónia ou sensível à cafeína',0],['s_sol','Quase não apanha sol',0],['s_comp','Compete (sujeito a controlo antidopagem)',0]];
const SIN=['s_dieta','s_peixe','s_leite','s_tipo','s_hora','s_dur','s_sono','s_cafe','s_prot'],SDEF={s_dieta:'omni',s_peixe:'sim',s_leite:'ok',s_tipo:'forca',s_hora:'18:30',s_dur:'60',s_sono:'23:00',s_cafe:'',s_prot:''};
const STAG={rec:'Recomendado',opt:'Opcional',val:'Validar com o médico',no:'Não precisa agora'};
$('supChk').innerHTML=SCHK.map(([i,l])=>`<label><input type="checkbox" id="${i}">${l}</label>`).join('');
const hm=t=>{const m=/^(\d\d):(\d\d)/.exec(t||'');return m?+m[1]*60+ +m[2]:null};
const mh=m=>{m=(m%1440+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const lim=(v,a,b)=>Math.min(b,Math.max(a,v));
function supSet(o,soHabitos){const i=o||{};SIN.forEach(k=>$(k).value=i[k]??SDEF[k]);SCHK.forEach(([k])=>$(k).checked=!soHabitos&&!!i[k]);$('s_conf').checked=!soHabitos&&!!i.s_conf;$('s_inc').checked=i.s_inc!==false}
/* c: {a,s,p,h,imc,fa,obj,pq[],bp,fcr,i} -> {estado,mot[],itens[],slots[]} */
function supRegras(c){
  const i=c.i,mot=[];
  if(c.a!==null&&c.a!==''&&c.a<18)mot.push('Idade inferior a 18 anos');
  if(c.imc!=null&&c.imc<18.5)mot.push('IMC abaixo de 18,5: avaliar primeiro a causa e a alimentação');
  ['Problema cardíaco ou tensão alta (PAR-Q+)','Dor no peito (PAR-Q+)','Tonturas ou perda de consciência (PAR-Q+)','Doença crónica (PAR-Q+)','Medicação prescrita (PAR-Q+)',null,'Exercício só com supervisão médica (PAR-Q+)'].forEach((t,k)=>{if(t&&c.pq[k])mot.push(t)});
  if(c.bp&&c.bp.g>=3)mot.push('Tensão medida igual ou acima de 140/90 mmHg');
  if(c.fcr&&c.fcr>100)mot.push('FC de repouso acima de 100 bpm');
  SCHK.forEach(([k,l,b])=>{if(b&&i[k])mot.push(l)});
  if(mot.length)return{estado:'bloq',mot,itens:[],slots:[]};
  const falta=[!c.a&&'data de nascimento',!c.p&&'peso',!c.h&&'altura'].filter(Boolean);
  if(falta.length)return{estado:'falta',mot:falta,itens:[],slots:[]};
  if(!i.s_conf)return{estado:'conf',mot:[],itens:[],slots:[]};
  const I=[],S={dia:[],pre:[],intra:[],pos:[]},p=c.p,T=hm(i.s_hora),dur=parseFloat(i.s_dur)||60,ob=c.obj,tp=i.s_tipo;
  const forca=tp==='forca'||tp==='misto',vegt=i.s_dieta!=='omni',vegan=i.s_dieta==='vegan',ativo=c.fa>=1.55;
  const add=(id,nome,st,dose,quando,porque,cuidado,ev,refs)=>I.push({id,nome,st,dose,quando,porque,cuidado,ev,refs});
  // proteína
  const pr=c.imc>=30?25*(c.h/100)**2:p,lo=Math.round(1.4*pr),hi=Math.round(2*pr),at=i.s_prot===''||i.s_prot==null?null:parseFloat(i.s_prot),def=at==null?null:lo-at;
  const fonte=vegan||i.s_leite==='alerg'?'proteína de soja ou ervilha':i.s_leite==='lact'?'whey isolada (pouca lactose) ou proteína vegetal':'whey ou proteína vegetal';
  const alvo=`Referência de quem treina: ${lo}–${hi} g/dia (1,4–2,0 g/kg${c.imc>=30?', calculado para o peso com IMC 25: critério prático, não da ISSN':''}).`;
  if(def==null)add('prot','Proteína em pó','no','Sem dose: falta saber quanto come','','Regista 2–3 dias de alimentação antes de comprar. '+alvo,'','AIS: grupo A',['prot','ais']);
  else if(def<15)add('prot','Proteína em pó','no',def<=0?'A alimentação já chega':`Faltam cerca de ${Math.round(def)} g: resolve com comida`,'',alvo,'','AIS: grupo A',['prot','ais']);
  else{const d=lim(Math.round(def/5)*5,20,40);add('prot','Proteína em pó','rec',`${d} g de proteína por dia (${fonte})`,'Depois do treino ou na refeição mais pobre em proteína',`Come cerca de ${Math.round(at)} g/dia. ${alvo} O total do dia conta mais do que a hora.`,def>40?`Faltam ${Math.round(def)} g: o pó cobre só uma parte, o resto deve vir das refeições.`:'Lê no rótulo os gramas de proteína, não os gramas de pó.','AIS: grupo A',['prot','ais']);S.pos.push(`Proteína: ${d} g, se a refeição seguinte não a tiver`)}
  // creatina
  const cg=lim(Math.round(p/10*2)/2,3,5),cd=String(cg).replace('.',',')+' g/dia de creatina mono-hidratada',cu='Pode subir 1–2 kg na balança (sobretudo água). Avisar o médico antes de análises: pode aumentar a creatinina.';
  const cOK=forca||tp==='hiit',cR=cOK&&(['Hipertrofia','Força','Desempenho desportivo'].includes(ob)||(forca&&c.a>55));
  if(cOK&&!['Mobilidade e postura','Regresso ao treino / pós-lesão'].includes(ob)||cR){add('cre','Creatina',cR?'rec':'opt',cd,'Todos os dias, a qualquer hora, com uma refeição. Não precisa de fase de carga',forca&&c.a>55?'Melhora a força com treino de força regular; efeito reconhecido na UE acima dos 55 anos (3 g/dia).':'Melhora esforços curtos e intensos e a adaptação ao treino de força.'+(vegt?' Quem não come carne tende a ter reservas mais baixas.':''),cu,'AIS: grupo A',c.a>55?['cre','cre2','creue','coi']:['cre','cre2','coi']);S.dia.push('Creatina: '+cd.split(' de ')[0]+' com uma refeição')}
  else add('cre','Creatina','no','Sem vantagem clara para este objetivo','','Ajuda sobretudo na força e em esforços curtos e intensos.','','AIS: grupo A',['cre','coi']);
  // cafeína
  const cafe=i.s_cafe===''||i.s_cafe==null?null:parseFloat(i.s_cafe),so=hm(i.s_sono),cobj=['Força','Hipertrofia','Resistência e condicionamento','Desempenho desportivo'].includes(ob);
  const nc=(d,w)=>add('caf','Cafeína','no',d,'',w,'','AIS: grupo A',['caf','sono','coi']);
  if(i.s_ans)nc('Evitar','Há ansiedade, insónia ou sensibilidade à cafeína.');
  else if(!cobj||c.fa<=1.2)nc('Não é prioridade','Só ajuda no rendimento da sessão; consistência, sono e alimentação vêm primeiro.');
  else if(!c.bp||c.pas==null||c.pad==null)nc('Mede primeiro a tensão arterial','Sem a tensão completa, a app não sugere estimulantes.');
  else if(cafe==null)nc('Indica quantos cafés toma por dia','É preciso para respeitar o máximo de 400 mg/dia de todas as fontes.');
  else if(T==null||so==null)nc('Indica a hora do treino e a de deitar','São precisas para proteger o sono.');
  else{const horas=((so-(T-60))%1440+1440)%1440/60,res=400-cafe*80;let d=Math.min(200,3*p,res);if(horas<13.2)d=Math.min(d,100);d=Math.floor(d/25)*25;
    if(horas<8.8)nc('Evitar a esta hora',`Entre a toma (${mh(T-60)}) e a hora de deitar há só ${f1(horas)} h. Para proteger o sono, um café pede cerca de 9 h e um pré-treino normal cerca de 13 h.`);
    else if(d<75)nc('Não acrescentar',`Com ${cafe} cafés (cerca de ${cafe*80} mg) já ${cafe*80>400?'passa o':'está perto do'} máximo de 400 mg/dia${cafe*80>400?' da EFSA: reduzir aos poucos.':'. Pode usar um desses cafés antes do treino.'}`);
    else{add('caf','Cafeína','opt',`${d} mg (${d<=100?'cerca de 1 café':'cerca de 2 cafés'})`,`Às ${mh(T-60)}, cerca de 60 min antes do treino, só nas sessões mais exigentes`,'Melhora o rendimento em força e resistência. A app fica no limite da EFSA (200 mg por toma), abaixo das doses usadas em atletas.','Não juntar pré-treinos, energéticas ou comprimidos com cafeína. Parar se houver palpitações, ansiedade ou mau sono. Nunca usar cafeína pura em pó.','AIS: grupo A',['caf','sono','coi']);S.pre.push(`${mh(T-60)} · Cafeína: ${d} mg (opcional)`)}}
  // hidratos durante
  if(tp!=='forca'&&dur>=75){const g=dur>150?'30–60 g por hora; até 90 g por hora em atletas treinados, com mistura de glicose e frutose':'30–60 g por hora';add('hc','Hidratos de carbono durante o treino',tp==='end'||ob==='Desempenho desportivo'?'rec':'opt',g,'Durante a sessão, em pequenas tomas (bebida, gel ou fruta)','Em esforços contínuos longos ajuda a manter o ritmo.','Testar em treino antes de uma prova: pode causar desconforto intestinal.','AIS: grupo A',['hc','ais']);S.intra.push('Hidratos: 30–60 g por hora, com água')}
  else{add('hc','Bebidas e géis durante o treino','no','Água chega','',tp==='forca'?'Num treino de força, com refeições normais, não fazem falta.':'Abaixo de cerca de 75 min não fazem falta com refeições normais.','','AIS: grupo A',['hc']);S.intra.push('Água, conforme a sede')}
  // beta-alanina
  if(ativo&&(tp==='hiit'||tp==='misto')&&['Desempenho desportivo','Resistência e condicionamento'].includes(ob)){const d=lim(Math.round(.065*p*10)/10,4,6),k=Math.ceil(d/1.6);add('beta','Beta-alanina','opt',`${f1(d)} g/dia, dividida em ${k} tomas (máx. 1,6 g cada)`,'Todos os dias, com 3–4 h entre tomas, pelo menos 4 semanas','Ajuda em esforços intensos de 1 a 4 minutos.','Pode causar formigueiro na pele, que passa.','AIS: grupo A',['beta','coi']);S.dia.push(`Beta-alanina: ${k} tomas ao longo do dia (opcional)`)}
  // nitratos
  if(ativo&&tp==='end'&&['Desempenho desportivo','Resistência e condicionamento'].includes(ob)){add('nit','Nitratos (sumo de beterraba)','opt','310–560 mg de nitrato','2–3 h antes de uma prova ou treino-chave, não todos os dias','Pode melhorar o rendimento em esforços de resistência.',`A dose diária admissível da EFSA para este peso é ${f0(3.7*p)} mg, por isso não é para uso diário. Pode baixar a tensão e tingir a urina. Evitar se já teve pedras nos rins.`,'AIS: grupo A',['coi','nit']);S.pre.push(`${T!=null?mh(T-150)+' · ':''}Nitratos, só em provas (opcional)`)}
  // B12, ómega-3, D, ferro
  if(vegan){add('b12','Vitamina B12','rec','Suplemento diário com até 25 µg','Com uma refeição','Uma dieta vegana não tem uma fonte natural fiável de B12.','Confirmar os níveis com o médico regularmente.','Essencial na dieta vegana',['b12']);S.dia.push('Vitamina B12: até 25 µg')}
  else if(vegt)add('b12','Vitamina B12','val','Sem dose pela app','','Alguns vegetarianos ficam abaixo do necessário: pedir análise ao médico.','','',['b12']);
  if(i.s_peixe!=='sim'||vegt){const alga=vegt||i.s_peixe==='alerg';add('ome','Ómega-3 (EPA + DHA)','opt','250 mg/dia de EPA + DHA'+(alga?', de óleo de algas':''),'Com uma refeição',(alga?'':'Primeira opção: peixe gordo 1–2x por semana. ')+'É a ingestão adequada da EFSA quando não há peixe na dieta.','Não usar doses altas por conta própria: em pessoas com risco cardiovascular aumentam o risco de fibrilhação auricular.','AIS: óleo de peixe no grupo B',['ome','fa']);S.dia.push('Ómega-3: 250 mg de EPA + DHA (opcional)')}
  if(i.s_sol)add('vd','Vitamina D','val','Sem dose pela app','','Pouca exposição solar: falar com o médico sobre o risco de défice e a necessidade de análise.','Máximo de todas as fontes em adultos: 100 µg (4000 UI) por dia.','AIS: grupo A, uso médico',['vd','ul']);
  if(vegt||(c.s==='f'&&tp==='end'))add('fe','Ferro','val','Nunca sem análises','','Perfil com maior probabilidade de reservas baixas: pedir análise ao médico, sobretudo com cansaço fora do normal.','Ferro sem défice pode fazer mal.','AIS: grupo A, uso médico',['coi','ul']);
  const o={rec:0,opt:1,val:2,no:3};I.sort((a,b)=>o[a.st]-o[b.st]);
  const fim=T!=null?mh(T+dur):'';
  return{estado:'ok',mot:[],itens:I,slots:[['Com as refeições',S.dia],['Antes do treino',S.pre],['Durante',S.intra],['Depois'+(fim?` (${fim})`:''),S.pos]].filter(x=>x[1].length)};
}
const SNAO=[['BCAA e leucina','grupo C do AIS; com proteína suficiente não acrescentam'],['HMB e tirosina','grupo C do AIS'],['Magnésio "para as cãibras" ou rendimento','grupo C do AIS; em suplemento, o máximo da EFSA é 250 mg/dia'],['"Estimulantes de testosterona", tribulus e maca','grupo D do AIS: risco de contaminação e doping'],['Queimadores de gordura e pré-treinos com misturas secretas','não dá para saber a dose de estimulantes; risco de contaminação'],['Bicarbonato de sódio','tem evidência em provas curtas, mas muita carga de sódio e desconforto intestinal: só com acompanhamento profissional']];
const SMSG='Antes de tomares qualquer suplemento, fala com o teu médico, nutricionista ou farmacêutico: há um ponto na tua triagem que precisa de ser visto por um deles. Pergunta-lhes que suplementos são seguros para ti, em que dose e se interferem com a medicação ou com alguma condição tua.';
function supUI(fa){
  const i={};SIN.forEach(k=>i[k]=$(k).value);SCHK.forEach(([k])=>i[k]=$(k).checked);i.s_conf=$('s_conf').checked;i.s_inc=$('s_inc').checked;
  const O=$('supOut'),aut=$('cs_sup').checked;
  if(!aut){R.sup=null;O.innerHTML='<div class="sbox"><b>Falta a autorização do cliente.</b><p>Assinala "Autorizo o uso das minhas respostas de saúde e alimentação para orientação de suplementação" no consentimento.</p></div>';return}
  const r=supRegras({a:R.idade,s:R.sexo,p:R.peso,h:R.altura,imc:R.imc,fa,obj:R.obj,pq:pqSel(),bp:R.bp,pas:R.pas,pad:R.pad,fcr:R.fcr,i});
  R.sup={i,...r};
  if(r.estado==='bloq'){O.innerHTML=`<div class="sbox bad"><b>Sem sugestões: encaminhar para médico ou nutricionista.</b><ul>${r.mot.map(m=>`<li>${esc(m)}</li>`).join('')}</ul><p>A autorização médica para treinar não cobre suplementos. Se um profissional os indicar, segue a dose dele e regista-a nas observações.</p><p>"${SMSG}"</p><button type="button" id="supMsg">Copiar mensagem para o cliente</button></div>`;return}
  if(r.estado==='falta'){O.innerHTML=`<div class="sbox">Falta preencher: ${r.mot.join(', ')}.</div>`;return}
  if(r.estado==='conf'){O.innerHTML='<div class="sbox">Faz as perguntas da triagem e confirma acima para veres as sugestões.</div>';return}
  const card=x=>`<div class="sit"><header><b>${x.nome}</b><span class="stg ${x.st}">${STAG[x.st]}</span></header><p class="dz">${esc(x.dose)}</p>${x.quando?`<p><b>Quando:</b> ${esc(x.quando)}</p>`:''}<p>${esc(x.porque)}</p>${x.cuidado?`<p><b>Atenção:</b> ${esc(x.cuidado)}</p>`:''}<p><small>${x.ev?x.ev+' · ':''}${x.refs.map(k=>`<a href="${SREF[k][1]}" target="_blank" rel="noopener">${SREF[k][0].split(':')[0]}</a>`).join(' · ')}</small></p></div>`;
  const sim=r.itens.filter(x=>x.st!=='no'),nao=r.itens.filter(x=>x.st==='no');
  O.innerHTML=(R.obj?'':'<div class="sbox">Escolhe o objetivo do cliente: muda as sugestões.</div>')+
   `<h3>Horário do dia</h3>${r.slots.map(([t,l])=>`<div class="slot"><b>${t}</b><span>${l.map(esc).join('<br>')}</span></div>`).join('')}
   <h3>Sugestões para este cliente</h3>${sim.map(card).join('')||'<p>Nenhum suplemento faz falta agora. Alimentação, sono e treino chegam.</p>'}
   ${i.s_comp?'<div class="sbox"><b>Compete:</b> usar só produtos testados por lote por uma entidade independente (ex.: Informed Sport) e confirmar os ingredientes na lista da Agência Mundial Antidopagem. O atleta é sempre responsável pelo que toma.</div>':''}
   <details><summary>Não precisa agora (${nao.length})</summary>${nao.map(card).join('')}</details>
   <details><summary>O que não vale a pena comprar</summary><ul>${SNAO.map(([a,b])=>`<li><b>${a}:</b> ${b}.</li>`).join('')}</ul></details>
   <details><summary>Fontes científicas e oficiais</summary><ul class="srefs">${Object.values(SREF).map(([t,u])=>`<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('')}</ul><p>Fontes consultadas em dezembro de 2026. Convém rever as regras de 6 em 6 meses.</p></details>`;
}
$('supOut').addEventListener('click',async e=>{if(e.target.id!=='supMsg')return;try{await navigator.clipboard.writeText(SMSG);e.target.textContent='Mensagem copiada'}catch(err){e.target.textContent='Não foi possível copiar'}});
const supPDF=x=>x.sup&&x.sup.i&&x.sup.i.s_inc!==false&&(x.sup.estado==='ok'||x.sup.estado==='bloq')?x.sup:null;
const SNOTA='Orientação geral para adultos saudáveis, com base em fontes científicas e oficiais. Não é prescrição nutricional nem médica. Parar e falar com um profissional de saúde se surgirem sintomas, medicação nova, gravidez ou uma doença.';
let sigAntiga=false;
$('cs_sup').addEventListener('change',e=>{if(e.target.checked&&sigAntiga){sigAntiga=false;limparSig();consUI();say('Autorização nova: recolhe outra vez a assinatura do cliente.')}});

/* ---------- Testes de aptidão física ---------- */
const LBL=['','Fraco','Razoável','Bom','Muito bom','Excelente'];
const grp=(a,edges)=>{let i=0;edges.forEach((e,k)=>{if(a>=e)i=k});return i};
const sc=(v,mins)=>1+mins.filter(m=>v>=m).length;
const CSEP_AG=[15,20,30,40,50,60];
const NORM={
  vo2:{ag:[20,30,40,50,60,70],
    m:[[41.7,45.4,51.1,55.4],[40.5,44,48.3,54],[38.5,42.4,46.4,52.5],[35.6,39.2,43.4,48.9],[32.3,35.5,39.5,45.7],[29.4,32.3,36.7,42.1]],
    f:[[36.1,39.5,43.9,49.6],[34.4,37.8,42.4,47.4],[33,36.3,39.7,45.3],[30.1,33,36.7,41.1],[27.5,30,33,37.8],[25.9,28.1,30.9,36.7]]},
  flex:{m:[[18,23,29,39],[17,22,29,36],[12,17,22,30],[10,13,17,25],[7,10,13,21],[5,8,11,18]],
        f:[[12,18,25,33],[10,15,21,30],[8,13,20,27],[5,11,15,24],[2,7,11,21],[2,5,12,17]]},
  sr:{m:[[24,29,34,39],[25,30,34,40],[23,28,33,38],[18,24,29,35],[16,24,28,35],[15,20,25,33]],
      f:[[29,34,38,43],[28,33,37,41],[27,32,36,41],[25,30,34,38],[25,30,33,39],[23,27,31,35]]},
  sft:{ag:[60,65,70,75,80,85,90],
    chair:{m:[[14,19],[12,18],[12,17],[11,17],[10,15],[8,14],[7,12]],f:[[12,17],[11,16],[10,15],[10,15],[9,14],[8,13],[4,11]]},
    arm:{m:[[16,22],[15,21],[14,21],[13,19],[13,19],[11,17],[10,14]],f:[[13,19],[12,18],[12,17],[11,17],[10,16],[10,15],[8,13]]},
    walk:{m:[[558,672],[512,640],[498,622],[430,585],[407,553],[347,521],[279,457]],f:[[498,604],[457,581],[439,562],[398,535],[352,494],[311,466],[251,402]]},/* jardas x 0,9144 = metros */
    tug:{m:[[3.8,5.6],[4.3,5.7],[4.2,6.0],[4.6,7.2],[5.2,7.6],[5.3,8.9],[6.2,10.0]],f:[[4.4,6.0],[4.8,6.4],[4.9,7.1],[5.2,7.4],[5.7,8.7],[6.2,9.6],[7.3,11.5]]}},
  bal:{ag:[18,40,50,60,70,80],m:[44.4,41.6,41.5,33.8,25.9,8.7],f:[45.1,42.1,40.9,30.4,16.7,10.6]},/* Springer 2007, melhor de 3, olhos abertos */
  grip:{/* Dodds et al. 2014: P10,P25,P50,P75,P90 aos 20,25,...,90 anos */
    m:[[30,35,40,46,52],[36,41,48,55,61],[38,44,51,58,64],[39,45,51,58,64],[38,44,50,57,63],[36,42,49,56,61],[35,41,48,54,60],[34,40,47,53,59],[33,39,45,51,56],[31,37,43,48,53],[29,34,39,44,49],[26,31,35,41,45],[23,27,32,37,42],[19,24,29,33,38],[16,20,25,29,33]],
    f:[[21,24,28,32,36],[23,26,30,35,38],[24,27,31,35,39],[23,27,31,35,39],[23,27,31,35,39],[22,26,30,34,38],[21,25,29,33,37],[19,23,28,32,35],[18,22,27,31,34],[17,21,25,29,33],[16,20,24,27,31],[14,18,21,25,28],[13,16,19,23,26],[11,14,17,20,23],[9,11,14,17,20]]}
};
const vo2Res=(vo2,c)=>{const t=NORM.vo2[c.s][grp(c.a,NORM.vo2.ag)],s=sc(vo2,t);return{vo2,val:f1(vo2)+' ml/kg/min',score:s,lab:LBL[s],exp:`Bom ≥ ${f1(t[1])} · Excelente ≥ ${f1(t[3])} ml/kg/min`}};
const sftRes=(key,v,c,lowerBetter)=>{
  const [lo,hi]=NORM.sft[key][c.s][grp(c.a,NORM.sft.ag)];
  const s=lowerBetter?(v>hi?1:v<lo?5:3):(v<lo?1:v>hi?5:3);
  return{score:s,lab:s===1?'Abaixo do normal':s===5?'Acima do normal':'Normal',exp:`Normal para a idade: ${String(lo).replace('.',',')}–${String(hi).replace('.',',')}`+(c.a<60?' (norma 60+)':'')};
};
const ARTIC=[['t_ar_tor','tornozelo/pé'],['t_ar_anc','anca'],['t_ar_tx','coluna torácica'],['t_ar_omb','ombro']];
function fmsRes(v){if(v==='')return null;const k=+v,M={3:[4,'Padrão completo'],2:[2,'Com compensações'],1:[1,'Não executa o padrão'],0:[1,'Dor: encaminhar']}[k];return{val:k+' / 3',score:M[0],lab:M[1],exp:'Meta: 3 sem compensações e sem dor'}}
const CATS=[
 {id:'cardio',nome:'Cardiorrespiratória',desc:'Estima o VO₂máx, o melhor indicador isolado de aptidão aeróbia e saúde cardiovascular.',tests:[
  {id:'cooper',nome:'Teste de Cooper (12 minutos)',why:'Para clientes ativos que conseguem correr. Estima o VO₂máx pela distância.',
   como:['Pista ou percurso plano medido (ou passadeira a 1% de inclinação).','Aquecer 5–10 min.','Correr (ou alternar com caminhada) a maior distância possível em 12 minutos, a ritmo sustentado.','Registar a distância total em metros.'],
   inp:[['t_cooper','Distância','m',10]],
   f:(v,c)=>v.t_cooper>0?vo2Res((v.t_cooper-504.9)/44.73,c):null},
  {id:'rockport',nome:'Caminhada de Rockport (1609 m)',why:'Ideal para iniciantes, sedentários ou com excesso de peso: só caminhada.',
   como:['Percurso plano de 1609 m. Numa pista de 400 m: 4 voltas completas + 9 m.','Caminhar o mais depressa possível, sem correr.','Parar o cronómetro no fim e medir logo a FC (relógio ou 15 s no pulso × 4).','Registar tempo e FC final.'],
   inp:[['t_rp_min','Minutos','min',1],['t_rp_s','Segundos','s',1],['t_rp_fc','FC final','bpm',1]],
   f:(v,c)=>{if(!(v.t_rp_min>0&&v.t_rp_fc>0&&c.p&&c.a))return null;const t=v.t_rp_min+(v.t_rp_s||0)/60;
     return vo2Res(132.853-0.0769*c.p*2.2046-0.3877*c.a+6.315*(c.s==='m'?1:0)-3.2649*t-0.1565*v.t_rp_fc,c)}},
  {id:'step',nome:'Teste do degrau YMCA (3 minutos)',why:'Cabe em qualquer ginásio: 3 minutos, um degrau e um metrónomo. Quanto mais baixa a FC de recuperação, melhor a aptidão aeróbia.',
   como:['Degrau de 30,5 cm e metrónomo a 96 batidas por minuto (24 subidas por minuto: sobe-sobe-desce-desce). O modo pista dá a batida.','Subir e descer durante 3 minutos seguidos, sem aquecimento intenso antes.','No fim, sentar logo e, nos primeiros 5 segundos, começar a contar a FC durante 1 minuto completo (pulso ou cardiofrequencímetro).','Registar as batidas desse minuto.'],
   inp:[['t_step','FC no 1.º minuto','bpm',1]],
   f:(v,c)=>{if(!(v.t_step>0))return null;const k=c.a<=25?0:c.a<=35?1:c.a<=45?2:c.a<=55?3:c.a<=65?4:5,[bo,fr]=STEPN[c.s][k],s=v.t_step<=bo?4:v.t_step>=fr?2:3;
     return{val:f0(v.t_step)+' bpm',score:s,lab:['','','Abaixo da média','Na média','Bom a excelente'][s],exp:`Bom ≤ ${bo} bpm · abaixo da média ≥ ${fr} bpm (YMCA, ${c.s==='m'?'homens':'mulheres'} desta idade)`}}}
 ]},
 {id:'forca',nome:'Força e resistência muscular',desc:'Resistência muscular da parte superior e força máxima estimada para orientar cargas.',tests:[
  {id:'flex',nome:'Flexões de braços (máximo)',why:'Resistência muscular de peito, ombros e tríceps.',
   como:['Homens: posição de prancha nas mãos e pés. Mulheres: apoio nos joelhos (protocolo CSEP).','Mãos à largura dos ombros, corpo alinhado.','Descer até o peito ficar a um punho do chão e subir até extensão completa.','Contar repetições seguidas e corretas, sem pausa, até à falha técnica.'],
   inp:[['t_flex','Repetições','reps',1]],
   f:(v,c)=>{if(!(v.t_flex>=0&&$('t_flex').value!==''))return null;const t=NORM.flex[c.s][grp(c.a,CSEP_AG)],s=sc(v.t_flex,t);return{val:v.t_flex+' reps',score:s,lab:LBL[s],exp:`Bom ≥ ${t[1]} · Excelente ≥ ${t[3]} reps`}}},
  {id:'rm',nome:'1RM estimado (teste submáximo)',why:'Mais seguro do que um 1RM real. Serve para definir cargas e medir progressão (sem norma de classificação).',
   como:['Escolher o exercício e aquecer com 2–3 séries leves.','Usar uma carga que permita entre 3 e 10 repetições com técnica correta.','Registar a carga e o número de repetições até à falha técnica.','A app estima o 1RM (Brzycki) e a relação com o peso corporal.'],
   inp:[['t_rm_ex','Exercício','sel'],['t_rm_kg','Carga','kg',0.5],['t_rm_reps','Reps','reps',1]],
   f:(v,c)=>{if(!(v.t_rm_kg>0&&v.t_rm_reps>0))return null;if(v.t_rm_reps>10)return{val:'–',score:null,lab:'Usa uma carga para ≤10 reps',exp:''};
     const rm=v.t_rm_kg*36/(37-v.t_rm_reps);return{val:f1(rm)+' kg',score:null,lab:c.p?`${f1(rm/c.p).replace(',0','')} × peso corporal`:'',exp:`Zona de hipertrofia (67–85%): ${f0(rm*.67)}–${f0(rm*.85)} kg`}}}
,
  {id:'grip',nome:'Força de preensão (dinamómetro)',why:'Indicador simples de força global, associado à saúde e longevidade; deteta força baixa (sarcopenia provável).',
   como:['Dinamómetro (ex.: Jamar) ajustado ao tamanho da mão.','Sentado, ombro junto ao corpo, cotovelo a 90° e punho neutro.','Apertar com força máxima durante cerca de 3 s. 3 tentativas por mão, com 1 min de pausa.','Registar o melhor valor de todas as tentativas (protocolo das normas de Dodds et al., 2014).'],
   inp:[['t_grip','Melhor valor','kg',0.5]],
   f:(v,c)=>{if(!(v.t_grip>0))return null;const t=NORM.grip[c.s][Math.max(0,Math.min(14,Math.round((c.a-20)/5)))],low=v.t_grip<(c.s==='m'?27:16);
     let s=sc(v.t_grip,[t[0],t[1],t[3],t[4]]);if(low)s=1;
     return{val:f1(v.t_grip)+' kg',score:s,lab:low?'Baixa (critério EWGSOP2)':['','Abaixo do P10','P10–P25','Normal (P25–P75)','P75–P90','Acima do P90'][s],exp:`Mediana para a idade: ${t[2]} kg · normal ${t[1]}–${t[3]} kg`}}},
  {id:'salto',nome:'Salto horizontal (potência)',why:'Mede a potência dos membros inferiores. Não há normas fiáveis para adultos, por isso compara-se o cliente consigo próprio.',
   como:['Aquecer 5 min e fazer 2 saltos de ensaio.','Pés à largura da anca atrás de uma linha; balanço de braços permitido.','Saltar o mais longe possível para a frente, aterrando com os dois pés e sem cair para trás.','Medir da linha ao calcanhar mais recuado. 3 tentativas, regista a melhor.'],
   inp:[['t_salto','Melhor tentativa','cm',1]],
   f:(v,c)=>{if(!(v.t_salto>0))return null;const h=n('altura');return{val:f0(v.t_salto)+' cm',score:null,lab:'Compara contigo na próxima avaliação',exp:(h?`${f1(v.t_salto/h*100).replace(',0','')}% da altura. `:'')+'Mudança real: mais de ~5 cm entre avaliações.'}}}
 ]},
 {id:'mobil',nome:'Mobilidade e padrões de movimento',desc:'Qualidade do movimento antes de carregar: agachamento, ombro e mapa articular (avaliação por articulação).',tests:[
  {id:'dsq',nome:'Agachamento profundo (FMS)',why:'Mostra limitações de tornozelo, anca, torácica e ombro num só padrão.',
   como:['Pés à largura dos ombros, pontas para a frente; bastão sobre a cabeça com os braços estendidos.','Descer o mais fundo possível, devagar, com os calcanhares no chão. Até 3 tentativas.','Se não conseguir o padrão completo, repetir com os calcanhares elevados (tábua de ~5 cm).','3: tronco paralelo à tíbia ou vertical, coxas abaixo da horizontal, joelhos alinhados com os pés e bastão alinhado sobre os pés. 2: só consegue com os calcanhares elevados. 1: não consegue mesmo assim. 0: dor em qualquer momento.'],
   inp:[['t_dsq','Pontuação','sel',0,[['','Escolher'],['3','3 – padrão completo'],['2','2 – com compensações'],['1','1 – não executa'],['0','0 – dor']]]],f:(v,c)=>fmsRes($('t_dsq').value)},
  {id:'shm',nome:'Mobilidade do ombro (FMS)',why:'Rotação e extensão/flexão combinadas dos dois ombros; deteta assimetrias.',
   como:['Medir o comprimento da mão: da prega do punho à ponta do dedo médio.','De pé, mãos fechadas com o polegar dentro; num só movimento, uma mão vai por cima do ombro e a outra por baixo, pelas costas.','Medir a distância entre os punhos. Testar os dois lados e registar o pior.','3: até 1 mão de distância. 2: até 1,5 mãos. 1: mais de 1,5 mãos.','Teste de exclusão: mão no ombro oposto e elevar o cotovelo. Se doer, a pontuação é 0.'],
   inp:[['t_shm','Pontuação (pior lado)','sel',0,[['','Escolher'],['3','3 – padrão completo'],['2','2 – com compensações'],['1','1 – não executa'],['0','0 – dor']]]],f:(v,c)=>fmsRes($('t_shm').value)},
  {id:'art',nome:'Mapa de mobilidade articular',why:'Identifica as articulações a trabalhar e leva-as para as prioridades, para prescreveres mobilidade dirigida.',
   como:['Avalia cada articulação com o teu teste habitual (ex.: tornozelo com joelho à parede; anca em flexão e rotação; torácica em rotação sentado; ombro em flexão completa).','Marca "Com défice" quando houver limitação clara, assimetria ou compensação.','As articulações com défice passam para as prioridades de treino.'],
   inp:[['t_ar_tor','Tornozelo / pé','sel',0,[['','Não avaliado'],['ok','Sem défice'],['d','Com défice']]],['t_ar_anc','Anca','sel',0,[['','Não avaliado'],['ok','Sem défice'],['d','Com défice']]],['t_ar_tx','Coluna torácica','sel',0,[['','Não avaliado'],['ok','Sem défice'],['d','Com défice']]],['t_ar_omb','Ombro','sel',0,[['','Não avaliado'],['ok','Sem défice'],['d','Com défice']]]],
   f:(v,c)=>{const ids=ARTIC.map(a=>a[0]);if(ids.every(i=>$(i).value===''))return null;const d=ARTIC.filter(a=>$(a[0]).value==='d').map(a=>a[1]),n=d.length;
     const s=n===0?4:n===1?3:n===2?2:1;return{val:`${n} de ${ids.filter(i=>$(i).value!=='').length} com défice`,score:s,lab:n?d.join(', '):'Sem défices',exp:'Défice: incluir mobilidade dirigida no início ou fim do treino'}}}
 ]},
 {id:'flexib',nome:'Flexibilidade',desc:'Flexibilidade da cadeia posterior (isquiotibiais e lombar).',tests:[
  {id:'sr',nome:'Sit-and-reach (banco de Wells)',why:'Teste padrão de flexibilidade da cadeia posterior.',
   como:['Sem sapatos, sentado com as pernas estendidas e as plantas dos pés contra o banco (marca dos 26 cm ao nível dos pés).','Mãos sobrepostas, inspirar e, a expirar, deslizar à frente devagar, sem balanço e com os joelhos estendidos.','Manter a posição máxima 2 segundos.','Fazer 2 tentativas e registar a melhor, em cm.'],
   inp:[['t_sr','Melhor tentativa','cm',0.5]],
   f:(v,c)=>{if($('t_sr').value==='')return null;const t=NORM.sr[c.s][grp(c.a,CSEP_AG)],s=sc(v.t_sr,t);return{val:f1(v.t_sr)+' cm',score:s,lab:LBL[s],exp:`Bom ≥ ${t[1]} · Excelente ≥ ${t[3]} cm`}}}
 ]},
 {id:'tronco',nome:'Resistência do tronco',desc:'Resistência dos extensores, flexores e laterais do tronco (McGill). Útil em quem tem ou teve dor lombar.',tests:[
  {id:'sor',nome:'Extensores do tronco (Biering-Sørensen)',why:'Nos homens, menos de 176 s prevê lombalgia nos anos seguintes; também entra nas proporções de McGill.',
   como:['Deitado de barriga para baixo num banco, com o tronco fora a partir das cristas ilíacas; pernas presas (cintas ou ajudante).','Braços cruzados no peito; manter o tronco na horizontal.','Cronometrar até o tronco descer da horizontal ou até 240 s.','Parar logo se houver dor.'],
   inp:[['t_sor','Tempo','s',1]],
   f:(v,c)=>{if(!(v.t_sor>0))return null;const t=Math.min(v.t_sor,240);if(c.s!=='m')return{val:f0(t)+' s',score:null,lab:'Sem valor preditivo nas mulheres',exp:'Compara contigo e usa as proporções de McGill.'};
     const s=t<176?2:t>198?4:3;return{val:f0(t)+' s',score:s,lab:['','','Abaixo de 176 s (risco aumentado)','Zona intermédia','Acima de 198 s'][s],exp:'Biering-Sørensen (1984): < 176 s associado a lombalgia; > 198 s à sua ausência (homens).'}}},
  {id:'mcg',nome:'Flexores e pranchas laterais (McGill)',why:'Mais do que os tempos, contam as proporções entre lados e músculos: desequilíbrios estão ligados a dor lombar.',
   como:['Flexores: sentado, tronco inclinado a 60° (encostado a uma cunha), joelhos e ancas a 90°, pés presos. Retirar a cunha 10 cm e cronometrar até o tronco descer.','Prancha lateral: apoio no antebraço e nos pés (pé de cima à frente), anca elevada e corpo alinhado. Cronometrar até a anca descer. Repetir do outro lado.','Fazer depois do teste dos extensores, com 5 min de pausa entre testes.'],
   inp:[['t_mg_flex','Flexores','s',1],['t_mg_ld','Prancha lateral dir.','s',1],['t_mg_le','Prancha lateral esq.','s',1]],
   f:(v,c)=>{const fl=v.t_mg_flex,d=v.t_mg_ld,e=v.t_mg_le,x=v.t_sor;if(!(fl>0||d>0||e>0))return null;const R=[],mal=[],r2=k=>k.toFixed(2).replace('.',',');
     if(fl>0&&x>0){const q=fl/x;R.push('flexores/extensores '+r2(q));if(q>=1)mal.push('flexores fortes demais face aos extensores')}
     if(d>0&&e>0){const q=d/e;R.push('direita/esquerda '+r2(q));if(q<.95||q>1.05)mal.push(`lado ${q<1?'direito':'esquerdo'} mais fraco`)}
     if(x>0)[[d,'direita'],[e,'esquerda']].forEach(([w,l])=>{if(w>0){const q=w/x;R.push(`lateral ${l}/extensores `+r2(q));if(q>=.75)mal.push('extensores fracos face às laterais')}});
     if(!R.length)return{val:[fl&&f0(fl)+' s',d&&f0(d)+' s',e&&f0(e)+' s'].filter(Boolean).join(' · '),score:null,lab:'Faz os dois lados e os extensores para ver as proporções',exp:''};
     const M=[...new Set(mal)],s=!M.length?4:M.length===1?3:2;return{val:`${R.length-mal.length} de ${R.length} proporções certas`,score:s,lab:M.length?M.join('; '):'Proporções equilibradas',exp:R.join(' · ')+'. Alvo (McGill, 1999): flexores/extensores < 1,0; direita/esquerda 0,95–1,05; lateral/extensores < 0,75.'}}}
 ]},
 {id:'equil',nome:'Equilíbrio',desc:'Controlo postural, importante para prevenção de quedas e estabilidade nos exercícios.',tests:[
  {id:'bal',nome:'Apoio unipodal (olhos abertos)',why:'Simples, rápido e com valores de referência por idade.',
   como:['Descalço, braços cruzados no peito, olhar num ponto fixo.','Levantar um pé sem o encostar à outra perna.','Cronometrar até baixar o pé, mexer o pé de apoio, descruzar os braços ou chegar aos 45 s.','3 tentativas; registar a melhor.'],
   inp:[['t_bal','Melhor tempo','s',1]],
   f:(v,c)=>{if(!(v.t_bal>=0&&$('t_bal').value!==''&&c.a))return null;const m=NORM.bal[c.s][grp(c.a,NORM.bal.ag)],r=Math.min(v.t_bal,45)/m;
     const s=r>=1?4:r>=.75?3:r>=.5?2:1;return{val:f0(Math.min(v.t_bal,45))+' s',score:s,lab:['','Bem abaixo da média','Abaixo da média','Próximo da média','Na média ou acima'][s],exp:`Valor típico para a idade (melhor de 3): ${f1(m)} s`}}}
 ]},
 {id:'senior',nome:'Senior Fitness Test (60+)',desc:'Bateria de Rikli & Jones para avaliar a autonomia funcional. Recomendada a partir dos 60 anos.',tests:[
  {id:'chair',nome:'Levantar e sentar da cadeira (30 s)',why:'Força dos membros inferiores.',
   como:['Cadeira de 43 cm encostada à parede, braços cruzados no peito.','Levantar até extensão completa e sentar, o máximo de vezes em 30 s.','Contar as repetições completas.'],
   inp:[['t_chair','Repetições','reps',1]],f:(v,c)=>$('t_chair').value===''?null:{val:v.t_chair+' reps',...(c.a<60&&distTem('t_chair')?{score:null,lab:'Sem norma abaixo dos 60: compara consigo próprio',exp:'Vale a evolução entre avaliações à distância'}:sftRes('chair',v.t_chair,c))}},
  {id:'pot',nome:'Potência ao levantar da cadeira',why:'A potência cai mais cedo do que a força e prevê melhor a perda de autonomia. Calculada a partir do teste da cadeira, do peso e da altura.',
   como:['Não há nada a fazer: usa as repetições do teste de levantar e sentar (30 s), o peso e a altura.','Equação de Alcazar et al. (2018), cadeira de 43 cm.'],inp:[],
   f:(v,c)=>{const r=v.t_chair,h=n('altura');if(!(r>0&&c.p&&h))return null;const P=c.p*0.9*9.81*(h/200-0.43)/((30/r)*0.5);if(!(P>0))return null;const rel=P/c.p,cut=c.s==='m'?2.53:2.01,low=rel<cut;
     return{val:rel.toFixed(2).replace('.',',')+' W/kg',score:c.a>=60?(low?2:4):null,lab:c.a<60?'Sem limiar abaixo dos 60: compara contigo':low?'Baixa (risco de perda de autonomia)':'Acima do limiar de risco',exp:`${f0(P)} W no total. Limiar de risco: ${String(cut).replace('.',',')} W/kg (${c.s==='m'?'homens':'mulheres'}).`}}},
  {id:'arm',nome:'Flexão do antebraço (30 s)',why:'Força dos membros superiores.',
   como:['Sentado, halter de 2,3 kg (mulheres) ou 3,6 kg (homens) na mão dominante.','Fletir o cotovelo em amplitude completa o máximo de vezes em 30 s.'],
   inp:[['t_arm','Repetições','reps',1]],f:(v,c)=>$('t_arm').value===''?null:{val:v.t_arm+' reps',...sftRes('arm',v.t_arm,c)}},
  {id:'walk',nome:'Andar 6 minutos',why:'Resistência aeróbia funcional.',
   como:['Percurso retangular de 45,7 m marcado de 4,57 em 4,57 m.','Andar o mais depressa possível (sem correr) durante 6 minutos.','Registar a distância total em metros.'],
   inp:[['t_walk','Distância','m',1]],f:(v,c)=>!(v.t_walk>0)?null:{val:f0(v.t_walk)+' m',...sftRes('walk',v.t_walk,c)}},
  {id:'sts5',nome:'Levantar 5 vezes da cadeira (tempo)',why:'Força das pernas pelo critério europeu da sarcopenia (EWGSOP2): mais de 15 s indica força baixa. Alternativa à preensão quando o punho não deixa.',
   como:['Cadeira de 43 cm sem braços, encostada à parede; braços cruzados no peito.','Ao sinal, levantar até ficar direito e sentar, 5 vezes, o mais depressa possível, sem usar os braços.','Parar o cronómetro quando fica de pé pela 5.ª vez (protocolo SPPB).'],
   inp:[['t_sts5','Tempo','s',0.1]],f:(v,c)=>!(v.t_sts5>0)?null:(()=>{const low=v.t_sts5>15;return{val:f1(v.t_sts5)+' s',score:c.a>=60?(low?2:4):null,lab:c.a<60?'Limiar definido para 60+: compara contigo':low?'Força baixa (> 15 s, EWGSOP2)':'Normal (até 15 s)',exp:'Limiar EWGSOP2: 15 s para 5 repetições.'}})()},
  {id:'marcha',nome:'Velocidade da marcha (4 m)',why:'Mede o desempenho físico: a 0,8 m/s ou menos, o critério europeu considera a sarcopenia grave.',
   como:['Marcar 4 m no chão, com a partida parada na primeira linha.','Andar ao ritmo habitual (não o mais depressa possível) até passar a linha dos 4 m.','Cronometrar até o primeiro pé passar a linha final. 2 tentativas; registar a melhor (protocolo SPPB).'],
   inp:[['t_marcha','Melhor tempo','s',0.1]],f:(v,c)=>!(v.t_marcha>0)?null:(()=>{const ms=4/v.t_marcha,low=ms<=0.8;return{val:ms.toFixed(2).replace('.',',')+' m/s',score:c.a>=60?(low?1:4):null,lab:c.a<60?'Limiar definido para 60+: compara contigo':low?'Desempenho baixo (≤ 0,8 m/s)':'Normal (> 0,8 m/s)',exp:`${f1(v.t_marcha)} s em 4 m. Limiar EWGSOP2: 0,8 m/s.`}})()},
  {id:'tug',nome:'Sentado, caminhar 2,44 m e voltar',why:'Agilidade e equilíbrio dinâmico.',
   como:['Sentado numa cadeira, com um cone a 2,44 m.','Ao sinal, levantar, contornar o cone e voltar a sentar o mais depressa possível.','2 tentativas; registar a melhor (menor tempo).'],
   inp:[['t_tug','Melhor tempo','s',0.1]],f:(v,c)=>!(v.t_tug>0)?null:{val:f1(v.t_tug)+' s',...sftRes('tug',v.t_tug,c,true)}}
 ]}
];
const ALLT=CATS.flatMap(c=>c.tests);
const TIDS=ALLT.flatMap(t=>t.inp.map(i=>i[0]));
$('chips').innerHTML=CATS.map(c=>`<a href="#cat-${c.id}" id="chip-${c.id}"><i></i>${c.nome}</a>`).join('');
$('tests').innerHTML=CATS.map(c=>`<div class="cat" id="cat-${c.id}"><h3>${c.nome}</h3><p>${c.desc}</p>${c.tests.map(t=>`
<details class="test" id="d_${t.id}" open><summary><div class="th"><h4>${t.nome}</h4><span class="tag" id="tag_${t.id}"></span></div><p class="rwhy" id="rw_${t.id}"></p><p class="why">${t.why}</p></summary>
<details><summary>Como executar</summary><ol>${t.como.map(x=>`<li>${x}</li>`).join('')}</ol></details>
<div class="grid">${t.inp.map(([id,l,u,st,op])=>u==='sel'?`<label class="f">${l}<select id="${id}">${(op||['Agachamento','Supino','Peso morto','Remada','Leg press']).map(o=>Array.isArray(o)?`<option value="${o[0]}">${o[1]}</option>`:`<option>${o}</option>`).join('')}</select></label>`:
`<label class="f">${l}<span class="u"><input id="${id}" type="number" inputmode="decimal" min="0" step="${st}"><span>${u}</span></span></label>`).join('')}</div>
<div class="out" id="o_${t.id}"><span class="exp">Preenche para classificar.</span></div></details>`).join('')}</div>`).join('');
$('chips').addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();document.querySelector(a.getAttribute('href')).scrollIntoView({behavior:'smooth',block:'start'})});
function recomendar(c){
  const a=c.a,sed=c.sed,ob=c.imc!=null&&c.imc>=30,pq=c.parq,sen=a>=60,R={};
  const set=(id,ok,why)=>R[id]={ok,why};
  const ob0=$('obj')?$('obj').value:'',ativo=!sen&&!sed&&!ob&&!pq,corre=/Desempenho|Resistência/.test(ob0);
  set('cooper',ativo&&corre,pq?'Evitar até haver autorização médica (PAR-Q+).':sen?'Para 60+ prefere os 6 minutos a andar.':(sed||ob)?'Muito exigente para já: prefere a caminhada de Rockport.':corre?'Objetivo de resistência ou desempenho: o Cooper discrimina melhor quem já corre.':'Opcional: com pista ou passadeira, discrimina melhor quem já corre (12 min).');
  set('step',ativo&&!corre,pq?'Evitar até haver autorização médica (PAR-Q+).':sen?'Para 60+ prefere os 6 minutos a andar.':(sed||ob)?'Opcional: para quem está a começar, a caminhada é mais segura para os joelhos.':corre?'Opcional: o Cooper discrimina melhor para este objetivo.':'Cliente ativo no ginásio: 3 minutos, sem pista.');
  set('salto',ativo&&a<60&&/Desempenho|Força/.test(ob0),pq?'Só com autorização médica (PAR-Q+).':sen?'Para 60+ a potência vem do teste da cadeira.':!ativo?'Opcional: só quando já houver base de treino.':/Desempenho|Força/.test(ob0)?'Objetivo de força ou desempenho: acompanha a potência.':'Opcional: útil se o objetivo for desempenho ou força.');
  const lomb=$('ad_dor')&&$('ad_dor').value.split(',').includes('lom'),posL=/Regresso/.test(ob0);
  ['sor','mcg'].forEach(id=>set(id,!pq&&(lomb||posL),pq?'Só com autorização médica (PAR-Q+).':lomb?'Dor no fundo das costas: a resistência do tronco orienta o treino (McGill).':posL?'Regresso ao treino: mostra desequilíbrios do tronco antes de carregar.':'Opcional: indicado sobretudo com dor lombar, atual ou passada.'));
  set('pot',sen,sen?'Calculado automaticamente a partir do teste da cadeira.':'Opcional: o limiar de risco só existe para 60+.');
  set('rockport',!sen&&!pq&&(sed||ob),pq?'Só com autorização médica (PAR-Q+).':sen?'Para 60+ prefere os 6 minutos a andar.':(sed||ob)?'Só marcha, seguro para quem está a começar.':'Opcional: o Cooper discrimina melhor clientes ativos.');
  set('flex',!sen&&!pq,pq?'Só com autorização médica (PAR-Q+).':sen?'Para 60+ a flexão do antebraço substitui.':'Resistência muscular superior.');
  set('rm',!sen&&!sed&&!pq,pq?'Só com autorização médica (PAR-Q+).':sen?'Opcional: a bateria 60+ chega para avaliar a força.':sed?'Primeiro 4–6 semanas de adaptação técnica.':'Para definir cargas de treino.');
  set('grip',true,'Rápido, seguro e útil em qualquer idade.');
  set('dsq',!sen&&!pq,pq?'Só com autorização médica (PAR-Q+).':sen?'Opcional: exige boa amplitude; usa o mapa articular.':'Avalia a qualidade do agachamento antes de carregar.');
  set('shm',true,'Rápido e deteta assimetrias entre ombros.');
  set('art',true,'Orienta a mobilidade a prescrever.');
  set('sr',!sen,sen?'Opcional: obriga a sentar no chão.':'Flexibilidade da cadeia posterior.');
  set('bal',a>=40,a>=40?'O equilíbrio começa a diminuir a partir dos 40.':'Opcional: raramente é uma limitação nesta idade.');
  ['chair','arm','walk','tug'].forEach(id=>set(id,sen,sen?'Bateria de autonomia funcional para 60+.':'Bateria pensada para 60+.'));
  {const z=typeof sarcPasso==='function'?sarcPasso():{},gp=$('t_grip')&&$('t_grip').value!=='';
   set('sts5',sen&&(z.rastreio||z.forcaBaixa)&&!gp,!sen?'Opcional: o limiar só existe para 60+.':gp?'A preensão já mede a força: faz este só se quiseres confirmar nas pernas.':z.rastreio?'Rastreio SARC-F positivo: mede a força (este ou a preensão).':'Opcional: alternativa à preensão para medir a força.');
   set('marcha',sen&&!!z.provavel,!sen?'Opcional: o limiar só existe para 60+.':z.provavel?'Força baixa: a velocidade da marcha diz se a sarcopenia é grave.':'Só é preciso se a força estiver baixa (EWGSOP2).')}
  /* v42: as dores mudam os testes. Regra prudente nossa (não é um protocolo publicado): não testar em esforço a zona que dói */
  const D=$('ad_dor')?$('ad_dor').value.split(',').filter(z=>AD_ZON[z]):[],forte=D.length&&$('ad_dorN').value==='for',tem=(...z)=>D.filter(q=>z.includes(q)).map(q=>AD_ZON[q].toLowerCase()).join(' e ');
  const tira=(ids,z,t)=>{if(z)ids.forEach(id=>{if(R[id].ok)R[id]={ok:false,why:`Dor (${z}): ${t}`}})},perna=tem('joe','tor','anc','lom');
  if(perna&&(R.cooper.ok||R.step.ok)&&!forte)R.rockport={ok:true,why:`Dor (${perna}): a caminhar em vez de correr. Para se a dor aumentar.`};
  tira(['cooper'],perna,'evita a corrida.');tira(['flex'],tem('omb','pun','cot','cer'),'não testar até ao máximo.');tira(['step','salto'],perna,'evita impacto e degrau.');tira(['mcg'],tem('omb','cot'),'a prancha lateral carrega o ombro.');tira(['grip'],tem('pun','cot'),'evita apertar com força máxima.');tira(['rm'],D.length?D.map(q=>AD_ZON[q].toLowerCase()).join(' e '):'','deixa as cargas altas para quando passar.');
  if(forte){tira(['rockport','walk','chair','tug','dsq','bal','sts5','marcha'],perna,'é forte, não testar esta zona.');tira(['shm','arm'],tem('omb','cot','cer'),'é forte, não testar esta zona.');tira(['sr','sor','mcg'],tem('lom','anc'),'é forte, não testar esta zona.')}
  return R;
}
/* v50: YMCA 3 min step test. FC de recuperação [limite de "bom" ou melhor, início de "abaixo da média"] por idade 18–25, 26–35, 36–45, 46–55, 56–65, >65 */
const STEPN={m:[[84,101],[86,104],[90,107],[93,113],[96,116],[102,119]],f:[[93,111],[94,112],[96,120],[101,125],[103,127],[105,131]]};
let recKey='';
function aplicarRec(c){
  if(!c.a){$('recbox').textContent='Indica a data de nascimento para a app destacar os testes recomendados.';ALLT.forEach(t=>{$('tag_'+t.id).textContent='';$('rw_'+t.id).textContent='';$('d_'+t.id).classList.remove('rec')});recKey='';ocUI();return}
  const R=recomendar(c),key=JSON.stringify(R);
  ALLT.forEach(t=>{const r=R[t.id],d=$('d_'+t.id);
    d.classList.toggle('rec',r.ok);$('tag_'+t.id).textContent=r.ok?'Prioridade':'Opcional';$('rw_'+t.id).textContent=r.why;
    if(key!==recKey)d.open=r.ok||t.inp.some(i=>i[0]!=='t_rm_ex'&&$(i[0]).value!=='')});
  if(key!==recKey){
    const box=$('tests');CATS.map(cat=>({cat,n:cat.tests.filter(t=>R[t.id].ok).length})).sort((x,y)=>(y.n>0)-(x.n>0)).forEach(x=>box.appendChild($('cat-'+x.cat.id)));
    const ch=$('chips');[...box.children].forEach(el=>ch.appendChild($('chip-'+el.id.slice(4))));
  }
  CATS.forEach(cat=>{const n=cat.tests.filter(t=>R[t.id].ok).length;$('chip-'+cat.id).lastChild.textContent=cat.nome+(n?` · ${n}`:'')});
  const n=ALLT.filter(t=>R[t.id].ok).length,perfil=[`${c.a} anos`,c.sed&&'sedentário',c.imc>=30&&'IMC ≥ 30',c.parq&&'PAR-Q+ com "Sim"',$('ad_dor')&&$('ad_dor').value&&$('ad_dor').value!=='nada'&&'com dor'].filter(Boolean).join(', ');
  $('recbox').innerHTML=`<b>${n} testes recomendados</b> para este perfil (${esc(perfil)}). Estão marcados a dourado. Faz só estes, pela ordem em que aparecem.`;
  recKey=key;ocUI();
}
/* v50: no modo Essencial só ficam à vista os testes recomendados (e os já preenchidos); o botão diz quantos ficam guardados */
function ocUI(){const b=document.querySelector('#testes .maisB');if(!b)return;const n=ALLT.filter(t=>!$('d_'+t.id).classList.contains('rec')&&!$('d_'+t.id).classList.contains('tem')).length;
  b.dataset.t=n?`mais ${n} ${n===1?'teste opcional':'testes opcionais'} para este perfil`:'todos os outros testes';if(!$('testes').classList.contains('mais'))b.innerHTML=`+ Mais opções <small>${b.dataset.t}</small>`}
const dotC=s=>s==null?'':s>=3?'ok':s===2?'warn':'bad';
function calcTests(c){
  aplicarRec(c);
  const v={};TIDS.forEach(i=>{const x=parseFloat($(i).value);v[i]=isFinite(x)?x:null});
  const out={cats:[],all:[]};
  CATS.forEach(cat=>{
    const arr=[];
    cat.tests.forEach(t=>{const catN=cat.nome;
      const r=c.a?t.f(v,c):null,o=$('o_'+t.id);
      if(!r){o.innerHTML=`<span class="exp">${c.a?'Preenche para classificar.':'Indica a data de nascimento para classificar.'}</span>`;return}
      o.innerHTML=`<b>${esc(r.val)}</b><span class="badge ${dotC(r.score)}"><i></i>${esc(r.lab)}</span><span class="exp">${esc(r.exp)}</span>`;
      if(r.vo2!=null&&(out.vo2==null||r.vo2>out.vo2))out.vo2=r.vo2;
      if(r.score!=null){arr.push(r.score);out.all.push({cat:catN,nome:t.nome,val:r.val,lab:r.lab,score:r.score,exp:r.exp})}
      else out.all.push({cat:catN,nome:t.nome,val:r.val,lab:r.lab,score:null,exp:r.exp});
    });
    const avg=arr.length?arr.reduce((a,b)=>a+b,0)/arr.length:null;
    $('chip-'+cat.id).className=dotC(avg==null?null:Math.round(avg));
    if(avg!=null&&!(cat.id==='senior'&&c.a<60))out.cats.push({id:cat.id,nome:cat.nome,avg});
  });
  const S=out.cats.map(x=>x.avg);
  out.avg=S.length?S.reduce((a,b)=>a+b,0)/S.length:null;
  out.lab=out.avg==null?null:LBL[Math.min(5,Math.max(1,Math.round(out.avg)))];
  $('apt').innerHTML=out.avg==null?'<p>Sem testes registados. Faz pelo menos um na etapa Testar.</p>':
    `<div class="avg"><b>${f1(out.avg)}</b><span>de 5 · ${out.lab}</span></div><ul>${out.cats.map(x=>`<li class="${dotC(Math.round(x.avg))}"><i></i>${x.nome}<em>${LBL[Math.round(x.avg)]}</em></li>`).join('')}</ul><p>Média por área (1 = fraco, 3 = bom/normal, 5 = excelente). "Bom" é o mínimo esperado para a idade e sexo.</p>`;
  return out;
}

const SITES={m:{jp3:['peito','abdominal','coxa']},f:{jp3:['tricipite','suprailiaca','coxa']}};
const JP7=['peito','axilar','tricipite','subescapular','abdominal','suprailiaca','coxa'];
/* v50: Durnin & Womersley (1974), 4 pregas; coeficientes por sexo e idade (D = c − m·log10 Σ4) */
const DW4=['bicipite','tricipite','subescapular','suprailiaca'];
const DWC={m:[[0,1.1533,0.0643],[17,1.1620,0.0630],[20,1.1631,0.0632],[30,1.1422,0.0544],[40,1.1620,0.0700],[50,1.1715,0.0779]],f:[[0,1.1369,0.0598],[17,1.1549,0.0678],[20,1.1599,0.0717],[30,1.1423,0.0632],[40,1.1333,0.0612],[50,1.1339,0.0645]]};
const sitesDe=(m,s)=>m==='bio'||m==='rfm'?[]:m==='jp7'?JP7:m==='dw'?DW4:SITES[s==='f'?'f':'m'].jp3;
/* v50: Relative Fat Mass (Woolcott & Bergman 2018): só altura e cintura */
const rfmDe=(alt,cin,s)=>alt>0&&cin>0?(s==='f'?76:64)-20*(alt/cin):null;
const n=id=>{const v=parseFloat($(id).value);return isFinite(v)?v:null};
const sexo=()=>$('sx_f').checked?'f':'m';
const met=()=>$('m_jp7').checked?'jp7':$('m_bio').checked?'bio':$('m_dw')&&$('m_dw').checked?'dw':$('m_rfm')&&$('m_rfm').checked?'rfm':'jp3';
const f1=x=>x==null?'–':x.toLocaleString('pt-PT',{maximumFractionDigits:1,minimumFractionDigits:1});
const f0=x=>x==null?'–':Math.round(x).toLocaleString('pt-PT');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function sites(){const m=met();return m==='bio'?['bio']:sitesDe(m,sexo())}
function showSites(){
  const s=sites();
  document.querySelectorAll('#pregas [data-p]').forEach(l=>l.hidden=!s.includes(l.dataset.p));
  if(met()==='rfm'){$('metHint').textContent='Sem adipómetro: a % de massa gorda é estimada pela altura e pela cintura (Relative Fat Mass, Woolcott & Bergman, 2018; validada contra DEXA). Mede a cintura com cuidado: é ela que manda. Só se compara com outras avaliações feitas da mesma forma.';return}
  $('metHint').textContent=met()==='bio'?'Introduz a % de massa gorda dada pela balança ou aparelho de bioimpedância (de preferência em jejum e sempre nas mesmas condições).':
    `Pregas do lado direito, em mm. Mede cada uma 2–3 vezes e usa a média. ${met()==='jp3'?(sexo()==='m'?'Homem: peitoral, abdominal e coxa.':'Mulher: tricipital, suprailíaca e coxa.'):met()==='dw'?'Durnin-Womersley: bicipital, tricipital, subescapular e suprailíaca. Indicada para adultos de todas as idades e para quem tem mais gordura.':'Sete locais de Jackson-Pollock.'}`;
}

/* v85: erro de cada método em pontos percentuais (1 erro-padrão: cerca de 2 em cada 3 pessoas ficam dentro do intervalo), arredondado para cima.
   Pregas: Jackson & Pollock 1978 (erro de 0,0077 g/ml, perto de 3,4 pp); mulheres 3,4–3,8 pp (Jackson et al. 2009); Durnin & Womersley com precisão semelhante (Peterson et al. 2003).
   RFM: dispersão de 4,2 (H) e 4,9 (M) em intervalo interquartil, perto de 3,1 e 3,6 pp (Woolcott & Bergman 2018). Bioimpedância: 3,1 a 7,5 pp conforme o aparelho (estudo de 15 aparelhos contra 4 compartimentos, 2023). */
const MGERR={jp3:{m:3.5,f:4},jp7:{m:3.5,f:4},dw:{m:4,f:4},rfm:{m:3.5,f:4},bio:{m:5,f:5}};
function mgInt(mg,m,s){const e=MGERR[m]&&MGERR[m][s==='f'?'f':'m'];if(!e||mg==null||!isFinite(mg))return null;const a=Math.max(2,Math.round(mg-e)),b=Math.round(mg+e);return{a,b,e,t:`entre ${a} e ${b}%`}}
function pctGordura(){
  const s=sexo(),a=n('idade'),m=met();
  if(m==='bio')return n('bio');
  if(m==='rfm')return rfmDe(n('altura'),n('cintura'),s);
  const v=sites().map(p=>n('p_'+p));
  if(v.some(x=>x==null)||a==null)return null;
  const S=v.reduce((x,y)=>x+y,0);
  let D;
  if(m==='dw'){const T=DWC[s];let k=T[0];T.forEach(r=>{if(a>=r[0])k=r});D=k[1]-k[2]*Math.log10(S)}
  else if(m==='jp3')D=s==='m'?1.10938-0.0008267*S+0.0000016*S*S-0.0002574*a:1.0994921-0.0009929*S+0.0000023*S*S-0.0001392*a;
  else D=s==='m'?1.112-0.00043499*S+0.00000055*S*S-0.00028826*a:1.097-0.00046971*S+0.00000056*S*S-0.00012828*a;
  return 495/D-450;
}

const cls={
  imc:v=>v<18.5?['warn','Baixo peso']:v<25?['ok','Peso normal']:v<30?['warn','Pré-obesidade']:v<35?['bad','Obesidade grau I']:v<40?['bad','Obesidade grau II']:['bad','Obesidade grau III'],
  mg:(v,s)=>{const t=s==='m'?[6,14,18,25]:[14,21,25,32];return v<t[0]?['warn','Abaixo do essencial/atleta']:v<t[1]?['ok','Atleta']:v<t[2]?['ok','Fitness']:v<t[3]?['warn','Aceitável']:['bad','Elevada']},
  cin:(v,s)=>{const t=s==='m'?[94,102]:[80,88];return v<t[0]?['ok','Sem risco aumentado']:v<t[1]?['warn','Risco aumentado']:['bad','Risco muito aumentado']},
  rca:v=>v<0.5?['ok','Saudável']:v<0.6?['warn','Risco aumentado']:['bad','Risco elevado'],
  rcq:(v,s)=>v<(s==='m'?0.9:0.85)?['ok','Sem risco aumentado']:['bad','Risco aumentado'],
  /* v50: FFMI. Baixo: <17 (H) / <15 (M), ESPEN 2015; medianas 18,9 / 15,4 (Schutz et al., 2002) */
  ffmi:(v,s)=>v<(s==='m'?17:15)?['warn','Baixo (critério ESPEN)']:v<(s==='m'?18.9:15.4)?['ok','Adequado, abaixo da mediana']:['ok','Acima da mediana da população']
};

let R={};
/* v38: registo feito à distância (medidas e testes do próprio cliente); null nas avaliações presenciais */
var DIST=null;
function idadeDe(nasc,ref){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(nasc||''))return '';
  const [y,m,d]=nasc.split('-').map(Number),[Y,M,D]=(ref||today()).split('-').map(Number);
  const a=Y-y-((M<m||(M===m&&D<d))?1:0);
  return a>=0&&a<120?a:'';
}
function fcCls(v){return v<40?['warn','Muito baixa: confirmar']:v<60?['ok','Baixa (comum em pessoas treinadas)']:v<=100?['ok','Normal']:['bad','Elevada (acima de 100)']}
function zonas(a,fcr){if(!a)return null;const fcmax=Math.round(208-0.7*a),k=fcr&&fcr<fcmax;
  const Zd=[['Z1',.5,.6,'Recuperação','Aquecimento e recuperação ativa','#9fb8c9'],['Z2',.6,.7,'Base aeróbia','Cárdio longo e confortável, consegue conversar','#7fc49a'],['Z3',.7,.8,'Aeróbio moderado','Ritmo sustentado, fala com frases curtas','#e2c485'],['Z4',.8,.9,'Limiar','Intervalos exigentes, poucas palavras','#e0973a'],['Z5',.9,1,'Máximo','Esforços curtos e máximos','#d9534f']];
  const f=pc=>Math.round(k?fcr+(fcmax-fcr)*pc:fcmax*pc);
  return{fcmax,met:k?'Zonas pela reserva de FC (Karvonen).':'Zonas em % da FC máxima (mete a FC de repouso para usar Karvonen, mais individual).',z:Zd.map(([id,l,h,nome,uso,cor])=>({id,nome,uso,cor,lo:f(l),hi:f(h)}))}}
function calc(){
  if($('nasc').value)$('idade').value=idadeDe($('nasc').value,$('data').value);
  showSites();
  const s=sexo(),a=n('idade'),p=n('peso'),h=n('altura'),c=n('cintura'),an=n('anca'),fa=parseFloat($('ativ').value);
  const imc=p&&h?p/((h/100)**2):null;
  const mg=pctGordura();
  const mgKg=mg!=null&&p?p*mg/100:null, mm=mgKg!=null?p-mgKg:null;
  const rca=c&&h?c/h:null, rcq=c&&an?c/an:null, rfm=met()!=='rfm'?rfmDe(h,c,s):null, ffmi=mm!=null&&h?mm/((h/100)**2):null;
  let tmb=null,eq='';
  if(mm!=null){tmb=370+21.6*mm;eq='Katch-McArdle'}
  else if(p&&h&&a){tmb=10*p+6.25*h-5*a+(s==='m'?5:-161);eq='Mifflin-St Jeor'}
  const get=tmb?tmb*fa:null;
  const pqL=riskLvl(),pqAuth=$('pq_auth').checked,parq=pqL>0&&!pqAuth;pqUI();consUI();
  const pas=n('pas'),pad=n('pad'),fcr=n('fcr'),bp=bpCls(pas,pad);
  R={dist:DIST,pqInc:pqFalta(),nome:$('nome').value.trim()||'Sem nome',data:$('data').value,nasc:$('nasc').value,pqL,pqAuth,sexo:s,idade:a,peso:p,altura:h,cintura:c,anca:an,imc,mg,mgKg,mm,rca,rcq,rfm,ffmi,tmb,get,eq,parq,met:met(),pas,pad,fcr,bp,obj:$('obj').value,obs:$('obs').value.trim(),per:{braco:n('per_braco'),torax:n('per_torax'),coxa:n('per_coxa'),gemeo:n('per_gemeo')},fotos:{...FOTOS},cons:{dados:$('cs_dados').checked,verdade:$('cs_verdade').checked,partilha:$('cs_partilha').checked,fotos:$('cs_fotos').checked,sup:$('cs_sup').checked}};

  $('who').textContent=`${R.nome} · ${!$('sx_m').checked&&!$('sx_f').checked?'sexo por indicar':s==='m'?'Masculino':'Feminino'}${a?`, ${a} anos`:''} · ${R.data?new Date(R.data+'T12:00').toLocaleDateString('pt-PT'):''}${DIST?' · à distância':''}`;
  $('hMg').textContent=mg!=null?f1(mg)+'%':'–';
  $('hMgC').textContent=mg!=null?cls.mg(mg,s)[1]:'preenche as pregas';
  {const I=mgInt(mg,met(),s),el=$('hMgI');el.hidden=!I;if(I)el.textContent='Provável '+I.t}
  $('hMm').textContent=f1(mm);
  $('hGet').textContent=f0(get);

  const rows=[
    ['IMC',imc,imc!=null&&cls.imc(imc),f1(imc)],
    ['Massa gorda',mgKg,mg!=null&&cls.mg(mg,s),f1(mgKg)+' kg'],
    ['Perímetro da cintura',c,c&&cls.cin(c,s),f1(c)+' cm'],
    ['Relação cintura/altura',rca,rca&&cls.rca(rca),rca?rca.toFixed(2).replace('.',','):'–'],
    ['Relação cintura/anca',rcq,rcq&&cls.rcq(rcq,s),rcq?rcq.toFixed(2).replace('.',','):'–'],
    ...(mm!=null?[['Índice de massa magra (FFMI)',ffmi,ffmi&&cls.ffmi(ffmi,s),ffmi?f1(ffmi)+' kg/m²':'–']]:[]),
    ...(rfm!=null?[['%MG pela cintura (RFM)',rfm,[mg!=null&&Math.abs(rfm-mg)>8?'warn':'',mg!=null&&Math.abs(rfm-mg)>8?`Difere ${f0(Math.abs(rfm-mg))} pp das pregas: confirma as medições`:'Estimativa só com fita, para comparar'],f1(rfm)+' %']]:[]),
    ['Metabolismo basal',tmb,tmb&&['', eq],f0(tmb)+' kcal'],
    ['Tensão arterial',bp,bp&&[bp.dot,bp.lab],`${pas??'–'}/${pad??'–'} mmHg`],
    ['FC de repouso',fcr,fcr&&fcCls(fcr),f0(fcr)+' bpm']
  ];
  const Z=zonas(a,fcr);R.fcmax=Z&&Z.fcmax;R.zonas=Z&&Z.z;R.zMet=Z&&Z.met;
  $('znWrap').hidden=!Z;
  if(Z){$('zn').innerHTML=Z.z.map(z=>`<div><b style="background:${z.cor}">${z.id}</b><span>${z.nome}<span class="c" style="display:block;font-size:12px;color:#a39d92">${z.uso}</span></span><em>${z.lo}–${z.hi} bpm</em></div>`).join('');
    $('znN').textContent=`FC máx. estimada ${Z.fcmax} bpm (Tanaka). ${Z.met}`+(pqSel()[4]?' Toma medicação: se afetar a FC, usa também a perceção de esforço (escala 0–10).':'')}
  $('rows').innerHTML=rows.map(([l,v,k,t])=>`<div class="row"><i class="dot ${k?k[0]:''}"></i><span>${l}<span class="c">${v==null?'Por preencher':k?k[1]:''}</span></span><span class="v">${v==null?'–':t}</span></div>`).join('');

  if($('distMsg'))distUI();const T=calcTests({s,a,p,imc,parq,sed:fa<=1.2});R.testes=T;
  const P=[];
  if(R.pqInc)P.push('Completar o PAR-Q+ antes de qualquer teste ou treino.');
  if(parq)P.push(pqL===3?'PARAR: encaminhar para o médico antes de qualquer teste de esforço ou treino (PAR-Q+).':'Pedir autorização médica antes de testes máximos ou treino intenso (PAR-Q+).');
  else if(pqL&&pqAuth)P.push('Autorização médica apresentada: respeitar as indicações escritas pelo médico.');
  if(bp&&bp.g>=2&&!bp.stop)P.push('Tensão arterial acima do ótimo: medir no início das sessões e privilegiar treino aeróbio regular (orientação geral; acompanhamento com o médico de família).');
  if(fcr&&fcr>100)P.push('FC de repouso acima de 100 bpm: repetir a medição em repouso e, se se mantiver, pedir avaliação médica.');
  const lv=[imc!=null&&cls.imc(imc)[0],mg!=null&&cls.mg(mg,s)[0],rca&&cls.rca(rca)[0]];
  const baixo=(imc!=null&&imc<18.5)||(mg!=null&&mg<(s==='m'?6:14));
  if(baixo)P.push('Ganhar massa magra: hipertrofia com progressão de carga. Alimentação ajustada com a nutricionista.');
  else if(lv.includes('bad'))P.push('Reduzir massa gorda: força 2–3x/semana, mais passos no dia a dia e cárdio moderado. Défice calórico moderado, com orientação da nutricionista.');
  else if(lv.includes('warn'))P.push('Recomposição corporal: força com progressão de carga e atividade aeróbia regular.');
  else if(imc!=null||mg!=null)P.push('Composição corporal saudável: foco no objetivo (força, hipertrofia ou capacidade aeróbia).');
  if((rca&&rca>=0.5)||(c&&cls.cin(c,s)[0]!=='ok'))P.push('Gordura abdominal acima do ideal: reavaliar a cintura a cada 4–6 semanas.');
  if(!baixo&&mm!=null&&p&&mm/p<(s==='m'?0.75:0.68))P.push('Pouca massa magra para o peso: dar prioridade ao treino de força.');
  const CP={tronco:'Treinar a resistência do tronco 2–3x/semana: curl-up, prancha lateral e bird-dog (McGill), em séries curtas e repetidas, sem dor.',mobil:'Melhorar a qualidade do movimento (agachamento e ombro) antes de aumentar cargas.',cardio:'Melhorar a capacidade aeróbia: 3–5 sessões/semana de cárdio, sobretudo moderado, com progressão gradual.',forca:'Desenvolver força e massa muscular: todos os grandes grupos musculares pelo menos 2x/semana, com progressão gradual. Força: cargas perto de 80% de 1RM, 2–3 séries por exercício; hipertrofia: cerca de 10 séries por grupo muscular por semana (ACSM, 2026).',flexib:'Trabalhar a mobilidade da cadeia posterior (isquiotibiais e anca) no fim de cada sessão.',equil:'Incluir exercícios de equilíbrio e estabilidade (apoio unipodal, base instável progressiva).',senior:'Reforçar a autonomia funcional: força de pernas, marcha e agilidade, 2–3x/semana.'};
  const dfc=ARTIC.filter(a=>$(a[0]).value==='d').map(a=>a[1]);if(dfc.length)P.push(`Mobilidade articular dirigida: ${dfc.join(', ')} (4–5 exercícios no início ou no fim do treino).`);
  if($('t_dsq').value==='0'||$('t_shm').value==='0')P.push('Dor num teste de movimento (pontuação 0): encaminhar para fisioterapeuta ou médico antes de carregar esse padrão.');
  T.cats.filter(x=>x.avg<2.5).sort((x,y)=>x.avg-y.avg).forEach(x=>P.push(CP[x.id]));
  {const q=ipaq(),so=n('v_sono'),idd=a||30;if(q&&q.oms<150)P.push(`Atividade física abaixo da recomendação da OMS (${f0(q.oms)} de 150 min/semana): aumentar passos e atividade moderada de forma gradual.`);if(q&&q.sit!=null&&q.sit>=8)P.push('Muito tempo sentado: interromper a cada 30–60 min com 2–3 min de movimento.');if(so!=null&&so<(idd>=65?7:7))P.push(`Sono curto (${f1(so)} h): o recomendado são 7 a ${idd>=65?8:9} h; o sono afeta a recuperação e a composição corporal.`)}
  P.push('Referência OMS: 150–300 min/semana de atividade aeróbia moderada e força em pelo menos 2 dias.');
  P.push('Referência ACSM (2026): o melhor programa de força é aquele que se cumpre com regularidade; individualizar pelo objetivo, gosto e segurança.');
  R.prio=P;supUI(fa);validar();
  $('prio').innerHTML=P.map(x=>`<li>${x}</li>`).join('');
  compare();
}

const KEY='lp-avaliacoes-v1';
const load=()=>{if(window.__lpV&&__lpV.temCofre())return [];try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(e){return []}};
let PEND=null;
const store=a=>{const V=window.__lpV;if(V&&V.temCofre()){if(V.aberto()){V.guardarLista(a);agendarSync()}else PEND=a.slice();return true}try{localStorage.setItem(KEY,JSON.stringify(a));return true}catch(e){return false}};
/* ---------- nuvem (privada: data/users/<id>) ---------- */
let LIST=load().sort((x,y)=>x.data<y.data?1:-1),COL=null,cloudOK=false;
window.__lpList=()=>cofreBloqueado()?[]:LIST
const docId=x=>(String(x.nome||'sem-nome').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,80)||'sem-nome')+'_'+(x.data||'sem-data');
const setSync=t=>{$('sync').textContent=t};
const putLocal=()=>{LIST.sort((x,y)=>x.data<y.data?1:-1);store(LIST)};
(async()=>{
  const fail=t=>{setSync(t);hist()};
  const tm=setTimeout(()=>fail('Sem ligação à nuvem: a guardar só neste aparelho por agora.'),10000);
  try{
    const db=await window.claude?.use?.('db'),us=await window.claude?.use?.('user'),uid=us&&await us.id();
    if(!db||!uid){clearTimeout(tm);return fail('Nuvem indisponível aqui: o histórico fica só neste aparelho.')}
    COL=db.collection('data/users/'+uid);let first=true;
    COL.onSnapshot(async snap=>{
      if(snap.metadata.fromCache)return;
      clearTimeout(tm);
      const cloud=snap.docs.map(d=>d.data());
      if(first){first=false;
        const ids=new Set(snap.docs.map(d=>d.id)),falta=LIST.filter(x=>!ids.has(docId(x)));
        for(const x of falta){try{await COL.doc(docId(x)).set(JSON.parse(JSON.stringify(x)))}catch(e){}}
        if(falta.length)say(`${falta.length} avaliação(ões) deste aparelho enviada(s) para a nuvem.`);
      }
      const m=new Map(LIST.map(x=>[docId(x),x]));cloud.forEach(x=>m.set(docId(x),x));
      if(!first&&snap.docChanges().some(c=>c.type==='removed'))snap.docChanges().filter(c=>c.type==='removed').forEach(c=>m.delete(c.doc.id));
      LIST=[...m.values()];putLocal();cloudOK=true;
      setSync('Guardado na nuvem, privado: só tu vês estas avaliações, em qualquer aparelho.');hist();compare();
    },e=>{clearTimeout(tm);fail('Ligação à nuvem perdida: a guardar só neste aparelho.')});
  }catch(e){clearTimeout(tm);fail('Nuvem indisponível: o histórico fica só neste aparelho.')}
})();
function metas(x){
  const M=[],fem=x.sexo==='f';
  if(x.mg!=null){const t=fem?[21,25,32]:[14,18,25];if(x.mg>=t[2])M.push(`% de massa gorda: aproximar de ${t[2]}% (hoje ${f1(x.mg)}%).`);else if(x.mg>=t[1])M.push(`% de massa gorda: aproximar de ${t[1]}% (hoje ${f1(x.mg)}%).`)}
  if(x.cintura){const t=fem?[80,88]:[94,102];if(x.cintura>=t[1])M.push(`Cintura: abaixo de ${t[1]} cm (hoje ${f1(x.cintura)} cm).`);else if(x.cintura>=t[0])M.push(`Cintura: abaixo de ${t[0]} cm (hoje ${f1(x.cintura)} cm).`)}
  else if(x.rca&&x.rca>=.5&&x.altura)M.push(`Cintura: abaixo de metade da altura, ${f0(x.altura/2)} cm.`);
  if(x.bp&&x.bp.g>=2)M.push(`Tensão em repouso: abaixo de 130/85 mmHg, com acompanhamento do médico de família.`);
  (x.testes&&x.testes.all||[]).filter(t=>t.score!=null&&t.score<3).forEach(t=>{const e=String(t.exp||'').split(' · ')[0].replace('Normal para a idade:','intervalo normal').replace('Média para a idade:','média da idade,');M.push(`${t.nome}: chegar a ${e||'Bom'} (hoje ${t.val}).`)});
  if(!M.length)M.push('Manter a composição corporal e melhorar os resultados dos testes em relação a hoje.');
  return M.slice(0,6);
}
const addDays=(d,k)=>{const t=new Date(d+'T12:00');t.setDate(t.getDate()+k);return `${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`};
const gcal=(nome,d)=>{const a=d.replace(/-/g,''),b=addDays(d,1).replace(/-/g,'');return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent('Reavaliação física – '+nome)+'&dates='+a+'/'+b+'&details='+encodeURIComponent('Reavaliação física (6–8 semanas após a última avaliação).')};
/* v38: comparar com a última avaliação feita da mesma forma; só na falta dela usa a última de todas */
const mesmoModo=(a,b)=>!!(a&&b&&!!a.dist===!!b.dist);
function anterior(x){const L=LIST.filter(y=>String(y.nome).toLowerCase()===String(x.nome).toLowerCase()&&y.data<x.data).sort((a,b)=>a.data<b.data?1:-1);return L.find(y=>mesmoModo(y,x))||L[0]}
function serie(x){const k=String(x.nome).toLowerCase(),m=new Map();LIST.filter(y=>String(y.nome).toLowerCase()===k&&!!y.dist===!!x.dist).forEach(y=>m.set(y.data,y));m.set(x.data,x);return [...m.values()].sort((a,b)=>a.data<b.data?-1:1).slice(-8)}
/* v40: só se comparam medições de gordura feitas com o mesmo método; soma de pregas em mm; margem na previsão */
const mesmoMet=(a,b)=>!a.met||!b.met||a.met===b.met;
function somaPregas(y){if(!y||y.met==='bio'||y.met==='rfm'||!y.met)return null;const L=sitesDe(y.met,y.sexo),v=L.map(k=>y===R?n('p_'+k):parseFloat((y.campos||{})['p_'+k]));return v.every(q=>q!=null&&isFinite(q)&&q>0)?Math.round(v.reduce((a,b)=>a+b,0)*10)/10:null}
const EVO=[['Peso','peso',' kg',true],['% massa gorda','mg','%',true],['Soma das pregas',somaPregas,' mm',true],['Cintura','cintura',' cm',true],['Aptidão (0–5)',y=>y.testes&&y.testes.avg,'',false]];
let svgN=0;
function svgLinha(pts,inv){const W=300,H=90,p=12;const vs=pts.map(q=>q.v),mn=Math.min(...vs),mx=Math.max(...vs),rg=mx-mn||1,id='eg'+(++svgN);
  const X=i=>p+(W-2*p)*(pts.length===1?.5:i/(pts.length-1)),Y=v=>H-p-(H-2*p)*(v-mn)/rg;
  const P=pts.map((q,i)=>[X(i),Y(q.v)]);let d=`M${P[0][0].toFixed(1)},${P[0][1].toFixed(1)}`;
  for(let i=1;i<P.length;i++){const [x0,y0]=P[i-1],[x1,y1]=P[i],cx=(x0+x1)/2;d+=`C${cx.toFixed(1)},${y0.toFixed(1)} ${cx.toFixed(1)},${y1.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`}
  const up=pts.at(-1).v-pts[0].v,good=inv?up<0:up>0,col=Math.abs(up)<1e-9?'#cfc8bb':good?'#3fa66b':'#d9534f',L=P.at(-1);
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolução"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cdb07a" stop-opacity=".28"/><stop offset="1" stop-color="#cdb07a" stop-opacity="0"/></linearGradient></defs><line x1="${p}" y1="${H-p}" x2="${W-p}" y2="${H-p}" stroke="rgba(255,255,255,.12)" stroke-dasharray="2 4"/><path d="${d}L${L[0].toFixed(1)},${H-p}L${P[0][0].toFixed(1)},${H-p}Z" fill="url(#${id})"/><path d="${d}" fill="none" stroke="#d9bf86" stroke-width="1.8" stroke-linecap="round"/>${P.slice(0,-1).map(q=>`<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="2.4" fill="#0e0e10" stroke="#cdb07a" stroke-width="1.2"/>`).join('')}<circle cx="${L[0].toFixed(1)}" cy="${L[1].toFixed(1)}" r="9" fill="${col}" opacity=".18"/><circle cx="${L[0].toFixed(1)}" cy="${L[1].toFixed(1)}" r="4.2" fill="${col}"/></svg>`}
function evo(){const S=serie(R);const ok=S.length>=2;$('evoWrap').hidden=!ok;if(!ok)return;
  $('evo').innerHTML=EVO.map(([l,k,u,inv])=>{const pts=S.filter(y=>(k!=='mg'&&k!==somaPregas)||mesmoMet(y,R)).map(y=>({d:y.data,v:typeof k==='function'?k(y):y[k]})).filter(q=>q.v!=null&&isFinite(q.v));if(pts.length<2)return '';
    const dv=pts.at(-1).v-pts[0].v;return `<figure><figcaption><span>${l}</span><b>${f1(pts.at(-1).v)}${u} <small style="color:${Math.abs(dv)<1e-9?'#cfc8bb':(inv?dv<0:dv>0)?'#3fa66b':'#d9534f'}">${dv>0?'+':''}${f1(dv)}</small></b></figcaption>${svgLinha(pts,inv)}<figcaption><span>${dPT(pts[0].d)}</span><span>${dPT(pts.at(-1).d)}</span></figcaption></figure>`}).join('')}

