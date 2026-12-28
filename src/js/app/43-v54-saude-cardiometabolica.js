/* v54: saúde cardiometabólica. Valores das análises do cliente (opcionais) e o que dizem, com os critérios oficiais:
   - SCORE2 (ESC 2021): risco a 10 anos de enfarte, AVC ou morte cardiovascular, dos 40 aos 69 anos, em pessoas sem doença
     cardiovascular, diabetes, doença renal crónica ou hipercolesterolemia familiar. Portugal pertence à região de risco moderado.
     Coeficientes, sobrevivência de base e recalibração regional do artigo original (SCORE2 working group, Eur Heart J 2021;42:2439);
     a implementação reproduz ao décimo os exemplos do artigo (50 anos, fumador, PAS 140, CT 5,5, HDL 1,3 mmol/L).
     Aos 70 ou mais a ESC usa o SCORE2-OP: não o calculamos aqui (a recalibração publicada não se reproduz com rigor) e mandamos
     para a calculadora oficial HeartScore.
   - Categorias de risco por idade: ESC 2021 (Visseren et al., Eur Heart J 2021;42:3227).
   - Síndrome metabólica: definição harmonizada (Alberti et al., Circulation 2009;120:1640), cintura de europeus 94/80 cm.
   - Glicemia em jejum e HbA1c: intervalos da ADA, Standards of Care 2026. O diagnóstico é sempre médico.
   A app não diagnostica nem prescreve: mostra o que os números dizem e o que levar ao médico. */
const CM_IDS=['cm_dt','cm_ct','cm_hdl','cm_ldl','cm_tg','cm_gl','cm_a1c'],CM_SEL=['cm_u','cm_fum','cm_dc'],CM_CK=['cm_mta','cm_mgl','cm_mco','cm_pdf'];
const CM_REG='moderado';                                   // Portugal (ESC 2021; Pereira-Silva et al., Front Cardiovasc Med 2024)
const CM_K={ct:38.67,hdl:38.67,ldl:38.67,tg:88.57,gl:18.016}; // mg/dL por mmol/L
const CM_LIM={ct:[70,500],hdl:[10,150],ldl:[10,400],tg:[20,2000],gl:[40,600]}; // mg/dL plausíveis
const CM_SC={m:{age:.3742,smoke:.6012,sbp:.2777,dm:.6457,tc:.1458,hdl:-.2698,as:-.0755,asb:-.0255,atc:-.0281,ah:.0426,adm:-.0983,s0:.9605},
  f:{age:.4648,smoke:.7744,sbp:.3131,dm:.8096,tc:.1002,hdl:-.2606,as:-.1088,asb:-.0277,atc:-.0226,ah:.0613,adm:-.1272,s0:.9776}};
const CM_RG={baixo:{m:[-.5699,.7476],f:[-.7380,.7019]},moderado:{m:[-.1565,.8009],f:[-.3143,.7701]},alto:{m:[.3207,.9360],f:[.5710,.9369]},muitoAlto:{m:[.5836,.8294],f:[.9412,.8329]}};
/* risco SCORE2 em %, com colesterol em mmol/L; dm entra no modelo mas a app só o usa com 0 (com diabetes a ESC manda para outro modelo) */
function score2(sx,age,smk,sbp,tc,hdl,reg=CM_REG,dm=0){const b=CM_SC[sx==='f'?'f':'m'],ca=(age-60)/5,cs=(sbp-120)/20,ct=tc-6,ch=(hdl-1.3)/.5;
  const lp=b.age*ca+b.smoke*smk+b.sbp*cs+b.dm*dm+b.tc*ct+b.hdl*ch+b.as*ca*smk+b.asb*ca*cs+b.atc*ca*ct+b.ah*ca*ch+b.adm*ca*dm,raw=1-Math.pow(b.s0,Math.exp(lp)),s=CM_RG[reg][sx==='f'?'f':'m'];
  return 100*(1-Math.exp(-Math.exp(s[0]+s[1]*Math.log(-Math.log(1-raw)))))}
/* ESC 2021, tabela 4: pessoas aparentemente saudáveis */
function score2Cat(v,age){const L=age<50?[2.5,7.5]:age<70?[5,10]:[7.5,15];return v<L[0]?['g','Baixo a moderado',L]:v<L[1]?['n','Alto',L]:['r','Muito alto',L]}
const cmFmt=(v,u,k)=>v==null?'–':u==='mmol'?(v/CM_K[k]).toLocaleString('pt-PT',{maximumFractionDigits:k==='tg'||k==='gl'?1:2}):Math.round(v).toLocaleString('pt-PT');
const cmUn=u=>u==='mmol'?'mmol/L':'mg/dL';

/* ---------- formulário (na secção Segurança, a seguir à tensão arterial) ---------- */
{const ref=document.querySelector('#sec-pq .medBar');
 ref.insertAdjacentHTML('beforebegin',`<h3 class="segH" id="cmH">Análises e risco cardiovascular <small>opcional</small></h3>
 <p class="hint">Valores das análises do cliente, de preferência com menos de 12 meses. A app não diagnostica: aplica os critérios oficiais (ESC, ADA) e diz o que levar ao médico.</p>
 <div class="grid cmG">
  <label class="f">Data das análises<input id="cm_dt" type="date"></label>
  <label class="f">Unidades<select id="cm_u"><option value="mg">mg/dL</option><option value="mmol">mmol/L</option></select></label>
  <label class="f">Colesterol total<span class="u"><input id="cm_ct" type="number" inputmode="decimal" step="any"><span class="cmUn">mg/dL</span></span></label>
  <label class="f">Colesterol HDL<span class="u"><input id="cm_hdl" type="number" inputmode="decimal" step="any"><span class="cmUn">mg/dL</span></span></label>
  <label class="f">Colesterol LDL<span class="u"><input id="cm_ldl" type="number" inputmode="decimal" step="any"><span class="cmUn">mg/dL</span></span></label>
  <label class="f">Triglicéridos<span class="u"><input id="cm_tg" type="number" inputmode="decimal" step="any"><span class="cmUn">mg/dL</span></span></label>
  <label class="f">Glicemia em jejum<span class="u"><input id="cm_gl" type="number" inputmode="decimal" step="any"><span class="cmUn">mg/dL</span></span></label>
  <label class="f">HbA1c<span class="u"><input id="cm_a1c" type="number" inputmode="decimal" step="0.1"><span>%</span></span></label>
  <label class="f">Fuma atualmente?<select id="cm_fum"><option value="">por responder</option><option value="nao">Não</option><option value="sim">Sim</option></select></label>
  <label class="f cmW">Doença diagnosticada<select id="cm_dc"><option value="">por responder</option><option value="nenhuma">Nenhuma destas</option><option value="dcv">Doença cardiovascular (enfarte, AVC, angina, stent, bypass, doença arterial periférica)</option><option value="dm">Diabetes</option><option value="drc">Doença renal crónica</option><option value="hf">Hipercolesterolemia familiar</option></select></label>
 </div>
 <div class="cmCk"><label><input type="checkbox" id="cm_mta"> Toma medicação para a tensão</label><label><input type="checkbox" id="cm_mco"> Toma medicação para o colesterol ou triglicéridos</label><label><input type="checkbox" id="cm_mgl"> Toma medicação para a glicemia</label><label><input type="checkbox" id="cm_pdf" checked> Incluir no relatório do cliente</label></div>
 <button type="button" class="btnL" id="cmImp" hidden>Usar os valores do documento médico importado</button>
 <div id="cmRes" class="cmRes" hidden></div>`);
 $('cm_u').addEventListener('change',()=>{const u=$('cm_u').value,a=$('cm_u').dataset.a||'mg';if(u!==a){['ct','hdl','ldl','tg','gl'].forEach(k=>{const el=$('cm_'+k),v=parseFloat(el.value);if(isFinite(v))el.value=+(u==='mmol'?v/CM_K[k]:v*CM_K[k]).toFixed(u==='mmol'?2:0)})}$('cm_u').dataset.a=u})}

function cmLer(){const u=$('cm_u').value,o={dt:$('cm_dt').value||'',u,fum:$('cm_fum').value,dc:$('cm_dc').value,mta:$('cm_mta').checked,mco:$('cm_mco').checked,mgl:$('cm_mgl').checked,pdf:$('cm_pdf').checked,av:[]};
  for(const k of ['ct','hdl','ldl','tg','gl']){let v=n('cm_'+k);if(v==null){o[k]=null;continue}const mg=u==='mmol'?v*CM_K[k]:v;
    if(u==='mg'&&k!=='gl'&&v<20||u==='mg'&&k==='gl'&&v<25){o.av.push(`${{ct:'Colesterol total',hdl:'HDL',ldl:'LDL',tg:'Triglicéridos',gl:'Glicemia'}[k]}: ${v} parece estar em mmol/L. Muda as unidades para mmol/L.`);o[k]=null;continue}
    if(mg<CM_LIM[k][0]||mg>CM_LIM[k][1]){o.av.push(`${{ct:'Colesterol total',hdl:'HDL',ldl:'LDL',tg:'Triglicéridos',gl:'Glicemia'}[k]} fora do intervalo plausível: confirma o valor.`);o[k]=null;continue}o[k]=mg}
  const a=n('cm_a1c');o.a1c=a!=null&&a>=3.5&&a<=18?a:null;if(a!=null&&o.a1c==null)o.av.push(a>18?'HbA1c em mmol/mol? Escreve a percentagem (%).':'HbA1c fora do intervalo plausível: confirma.');
  if(o.ct!=null&&o.hdl!=null&&o.hdl>=o.ct){o.av.push('O HDL não pode ser maior do que o colesterol total: confirma os dois.');o.hdl=null}
  return o}
const cmVazio=o=>['ct','hdl','ldl','tg','gl','a1c'].every(k=>o[k]==null)&&!o.fum&&!o.dc;

function cmCalc(){const o=cmLer(),s=R.sexo,age=R.idade,pas=R.pas,pad=R.pad,res={};
  if(cmVazio(o)){R.cm=o.av.length?{...o,res}:null;return R.cm}
  /* SCORE2 */
  const why=[];if(age==null)why.push('falta a idade');else if(age<40)why.push('a ESC só estima o risco a partir dos 40 anos');else if(age>=70)why.push('op');
  if(o.dc&&o.dc!=='nenhuma')why.push('dc');if(!o.dc)why.push('falta responder à doença diagnosticada');
  if(o.fum==='')why.push('falta responder se fuma');if(pas==null)why.push('falta a tensão sistólica');if(o.ct==null)why.push('falta o colesterol total');if(o.hdl==null)why.push('falta o HDL');
  if(!why.length){const v=score2(s,age,o.fum==='sim'?1:0,pas,o.ct/CM_K.ct,o.hdl/CM_K.hdl),c=score2Cat(v,age);
    res.s2={v,cl:c[0],cat:c[1],lim:c[2],med:o.mta||o.mco,semFumo:o.fum==='sim'?score2(s,age,0,pas,o.ct/CM_K.ct,o.hdl/CM_K.hdl):null,pas120:pas>130?score2(s,age,o.fum==='sim'?1:0,120,o.ct/CM_K.ct,o.hdl/CM_K.hdl):null}}
  else res.s2={nao:why};
  /* síndrome metabólica (Alberti 2009): 3 ou mais de 5 */
  const C=[['Cintura',R.cintura==null?null:R.cintura>=(s==='f'?80:94),s==='f'?'≥ 80 cm':'≥ 94 cm'],
    ['Triglicéridos',o.tg==null?null:o.tg>=150,o.u==='mmol'?'≥ 1,7 mmol/L':'≥ 150 mg/dL'],
    ['HDL',o.hdl==null?null:o.hdl<(s==='f'?50:40),o.u==='mmol'?(s==='f'?'< 1,3 mmol/L':'< 1,0 mmol/L'):(s==='f'?'< 50 mg/dL':'< 40 mg/dL')],
    ['Tensão arterial',o.mta?true:pas==null&&pad==null?null:(pas||0)>=130||(pad||0)>=85,'≥ 130/85 mmHg ou medicação'],
    ['Glicemia em jejum',o.mgl?true:o.gl==null?null:o.gl>=100,o.u==='mmol'?'≥ 5,6 mmol/L ou medicação':'≥ 100 mg/dL ou medicação']];
  const av=C.filter(c=>c[1]!=null),sim=av.filter(c=>c[1]).length;
  res.ms={C:C.map(c=>({n:c[0],v:c[1],ref:c[2]})),sim,av:av.length,pres:sim>=3,poss:sim<3&&sim+(5-av.length)>=3};
  /* glicemia e HbA1c (ADA 2026) */
  if(o.gl!=null)res.gl=o.gl<100?['g','Normal']:o.gl<126?['n','Intervalo de pré-diabetes']:['r','Intervalo de diabetes'];
  if(o.a1c!=null)res.a1c=o.a1c<5.7?['g','Normal']:o.a1c<6.5?['n','Intervalo de pré-diabetes']:['r','Intervalo de diabetes'];
  if(o.ct!=null&&o.hdl!=null)res.nhdl=o.ct-o.hdl;
  const meses=o.dt&&R.data?(new Date(R.data)-new Date(o.dt))/2.63e9:null;res.antigas=meses!=null&&meses>12;res.futuro=meses!=null&&meses<-0.05;
  res.medico=!!(res.s2&&res.s2.cl&&res.s2.cl!=='g')||res.ms.pres||(res.gl&&res.gl[0]==='r')||(res.a1c&&res.a1c[0]==='r')||(o.ldl!=null&&o.ldl>=190)||(o.tg!=null&&o.tg>=500);
  return R.cm={...o,res}}

function cmUI(){const w=$('cmRes');if(!w)return;let o=null;try{o=cmCalc()}catch(e){R.cm=null;if(self.reportError)reportError(e)}
  document.querySelectorAll('#sec-pq .cmUn').forEach(s=>s.textContent=cmUn($('cm_u').value));
  const imp=cmDoDoc();$('cmImp').hidden=!imp||!cmVazio(cmLer());
  if(!o){w.hidden=true;w.innerHTML='';return}const r=o.res||{},L=[],u=o.u;w.hidden=false;
  if(o.av.length)L.push(`<p class="cmAv">${o.av.map(esc).join('<br>')}</p>`);
  if(r.antigas)L.push(`<p class="cmAv">Análises de ${dPT(o.dt)}, com mais de 12 meses: os valores podem já não ser os atuais. Pede análises recentes antes de tirar conclusões.</p>`);
  if(r.futuro)L.push('<p class="cmAv">A data das análises é posterior à da avaliação: confirma-a.</p>');
  const s2=r.s2;let s2h='';
  if(s2&&s2.v!=null){const p=x=>x.toLocaleString('pt-PT',{minimumFractionDigits:1,maximumFractionDigits:1});
    s2h=`<div class="cmS ${s2.cl}"><small>SCORE2 · risco a 10 anos</small><b>${p(s2.v)}<i> %</i></b><em>${s2.cat}</em><span>Enfarte, AVC ou morte cardiovascular nos próximos 10 anos. Para ${R.idade<50?'menos de 50':'50 a 69'} anos: baixo a moderado abaixo de ${p(s2.lim[0])} %, muito alto a partir de ${p(s2.lim[1])} % (ESC 2021).</span>
     ${s2.semFumo!=null||s2.pas120!=null?`<span class="cmIf">O que o modelo prevê: ${[s2.semFumo!=null?`sem tabaco, ${p(s2.semFumo)} %`:'',s2.pas120!=null?`com a tensão sistólica a 120, ${p(s2.pas120)} %`:''].filter(Boolean).join('; ')}.</span>`:''}
     ${s2.med?'<span class="cmIf">Já faz medicação para a tensão ou o colesterol: o resultado usa os valores tratados e quem o interpreta é o médico.</span>':''}</div>`}
  else if(s2&&s2.nao){const nao=s2.nao;s2h=`<div class="cmS m"><small>SCORE2 · risco a 10 anos</small><b>–</b><em>${nao.includes('dc')?'Não se aplica':nao.includes('op')?'70 ou mais anos':'Por calcular'}</em><span>${nao.includes('dc')?'Com doença cardiovascular, diabetes, doença renal crónica ou hipercolesterolemia familiar, a ESC classifica o risco de outra forma: quem o define é o médico.':nao.includes('op')?'Aos 70 ou mais, a ESC usa o SCORE2-OP. Calcula-o na ferramenta oficial da ESC, <a href="https://heartscore.escardio.org" target="_blank" rel="noopener">HeartScore</a>, com estes valores.':'Para estimar: '+nao.filter(x=>x!=='op'&&x!=='dc').join(', ')+'.'}</span></div>`}
  const ms=r.ms;const msh=ms?`<div class="cmS ${ms.pres?'r':ms.sim?'n':'g'}"><small>Síndrome metabólica</small><b>${ms.sim}<i> de 5</i></b><em>${ms.pres?'Critérios presentes':ms.poss?`Faltam ${5-ms.av} dados para concluir`:'Critérios ausentes'}</em>
    <ul class="cmL">${ms.C.map(c=>`<li class="${c.v==null?'na':c.v?'s':'ok'}">${c.v==null?'–':c.v?'●':'○'} ${c.n} <small>${c.ref}</small></li>`).join('')}</ul><span>Três ou mais critérios definem síndrome metabólica (definição harmonizada, 2009).</span></div>`:'';
  const gh=r.gl||r.a1c?`<div class="cmS ${[r.gl,r.a1c].some(z=>z&&z[0]==='r')?'r':[r.gl,r.a1c].some(z=>z&&z[0]==='n')?'n':'g'}"><small>Glicemia</small>${r.gl?`<b>${cmFmt(o.gl,u,'gl')}<i> ${cmUn(u)}</i></b><em>${r.gl[1]}</em>`:''}${r.a1c?`<span class="cmA">HbA1c ${o.a1c.toLocaleString('pt-PT')} % · ${r.a1c[1]}</span>`:''}<span>Intervalos da ADA (2026). Só o médico faz o diagnóstico, que exige confirmação.</span></div>`:'';
  const lip=[['Colesterol total',o.ct,'ct'],['HDL',o.hdl,'hdl'],['LDL',o.ldl,'ldl'],['Não-HDL',r.nhdl,'ct'],['Triglicéridos',o.tg,'tg']].filter(z=>z[1]!=null);
  const lh=lip.length?`<div class="cmS m"><small>Perfil lipídico</small><ul class="cmV">${lip.map(z=>`<li>${z[0]} <b>${cmFmt(z[1],u,z[2])}</b></li>`).join('')}</ul><span>${cmUn(u)}. As metas de LDL dependem do risco e são definidas pelo médico (ESC/EAS).${o.ldl!=null&&o.ldl>=190?' LDL ≥ 190 mg/dL: valor que a ESC manda avaliar sem demora.':''}${o.tg!=null&&o.tg>=500?' Triglicéridos ≥ 500 mg/dL: falar com o médico antes de aumentar o esforço.':''}</span></div>`:'';
  L.push(`<div class="cmGr">${s2h}${msh}${gh}${lh}</div>`);
  if(r.medico)L.push(`<p class="cmMd"><b>Levar ao médico de família.</b> Estes valores justificam uma consulta. O exercício continua indicado: a autorização para esforços mais intensos segue o PAR-Q+. <button type="button" class="lk" id="cmCarta">Pedir parecer ao médico</button></p>`);
  w.innerHTML=L.join('');const cb=$('cmCarta');if(cb)cb.onclick=()=>$('bCarta').click()}
{const _c=calc;calc=function(){const r=_c.apply(this,arguments);try{cmUI()}catch(e){}return r}}

/* ---------- guardar, abrir, limpar, reavaliar ---------- */
function cmPor(x){const c=x&&x.cm;CM_IDS.forEach(i=>$(i).value='');$('cm_u').value=(c&&c.u)||'mg';$('cm_u').dataset.a=$('cm_u').value;$('cm_fum').value=(c&&c.fum)||'';$('cm_dc').value=(c&&c.dc)||'';
  ['mta','mco','mgl'].forEach(k=>$('cm_'+k).checked=!!(c&&c[k]));$('cm_pdf').checked=!c||c.pdf!==false;if(!c)return;$('cm_dt').value=c.dt||'';
  for(const k of ['ct','hdl','ldl','tg','gl']){const v=c[k];if(v!=null)$('cm_'+k).value=c.u==='mmol'?+(v/CM_K[k]).toFixed(2):Math.round(v)}if(c.a1c!=null)$('cm_a1c').value=c.a1c}
LP.on('registo:aberto',x=>{cmPor(x);try{cmUI()}catch(e){}});
{const _lt=limparTudo;limparTudo=function(){cmPor(null);return _lt.apply(this,arguments)}}
{const _rv=reavaliar;reavaliar=function(x){const r=_rv.apply(this,arguments);const c=x&&x.cm;if(c){const ok=c.dt&&(new Date($('data').value)-new Date(c.dt))/2.63e9<=12;
   cmPor({cm:ok?c:{u:c.u,fum:c.fum,dc:c.dc,mta:c.mta,mco:c.mco,mgl:c.mgl,pdf:c.pdf}});try{calc()}catch(e){}}return r}}

/* ---------- valores do documento médico importado (ficha de saúde) ---------- */
const CM_RX=[['ct',/colesterol\s*(total|tot\.?)\b|^\s*ct\b/i],['hdl',/\bhdl\b/i],['ldl',/\bldl\b/i],['tg',/triglic/i],['gl',/glic[oe]mia|glucose|glicose/i],['a1c',/hb\s*a1c|hemoglobina\s*glic/i]];
function cmDoDoc(){if(typeof saudeResumo!=='function'||!SAUDE)return null;const Z=saudeResumo(SAUDE);if(!Z||!Z.u)return null;const d=Z.u,out={dt:d.data||'',u:null};let n0=0;
  for(const ln of d.val||[]){const t=String(ln),m=t.match(/:\s*([\d]+(?:[.,]\d+)?)\s*([a-zA-Z%/]+)?/);if(!m)continue;const v=parseFloat(m[1].replace(',','.')),un=(m[2]||'').toLowerCase();
    const hit=CM_RX.find(([k,re])=>re.test(t.split(':')[0])&&!(k==='ct'&&/hdl|ldl/i.test(t.split(':')[0])));if(!hit||out[hit[0]]!=null)continue;const k=hit[0];
    if(k==='a1c'){if(!/mmol/.test(un)){out.a1c=v;n0++}continue}
    const u=/mmol/.test(un)?'mmol':/mg/.test(un)?'mg':null;if(!u)continue;if(out.u&&out.u!==u)continue;out.u=u;out[k]=v;n0++}
  return n0?out:null}
$('cmImp').onclick=()=>{const o=cmDoDoc();if(!o)return;$('cm_u').value=o.u||'mg';$('cm_u').dataset.a=$('cm_u').value;if(o.dt)$('cm_dt').value=o.dt;
  ['ct','hdl','ldl','tg','gl','a1c'].forEach(k=>{if(o[k]!=null)$('cm_'+k).value=o[k]});sujo=true;calc();say('Valores das análises copiados do documento médico: confirma-os.')};

/* ---------- carta ao médico ---------- */
{const _cd=cartaDados;cartaDados=function(){const r=_cd.apply(this,arguments);try{const c=R.cm,x=c&&c.res;if(c&&x){const u=c.u;
   if(x.s2&&x.s2.v!=null&&x.s2.cl!=='g')r.M.push(`SCORE2 estimado (ESC 2021, região de risco moderado): ${x.s2.v.toLocaleString('pt-PT',{maximumFractionDigits:1})} % a 10 anos, risco ${x.s2.cat.toLowerCase()}`);
   if(x.ms&&x.ms.pres)r.M.push(`Critérios de síndrome metabólica presentes (${x.ms.sim} de 5; definição harmonizada, 2009)`);
   if(x.gl&&x.gl[0]==='r')r.M.push(`Glicemia em jejum de ${cmFmt(c.gl,u,'gl')} ${cmUn(u)} (intervalo de diabetes da ADA), por confirmar`);
   if(x.a1c&&x.a1c[0]==='r')r.M.push(`HbA1c de ${c.a1c.toLocaleString('pt-PT')} % (intervalo de diabetes da ADA), por confirmar`);
   const v=[['Colesterol total',c.ct,'ct'],['HDL',c.hdl,'hdl'],['LDL',c.ldl,'ldl'],['Triglicéridos',c.tg,'tg'],['Glicemia em jejum',c.gl,'gl']].filter(z=>z[1]!=null).map(z=>`${z[0]} ${cmFmt(z[1],u,z[2])}`);
   if(c.a1c!=null)v.push(`HbA1c ${c.a1c.toLocaleString('pt-PT')} %`);if(v.length)r.D.push([`Análises${c.dt?' de '+dPT(c.dt):''}`,v.join(' · ')+(v.length&&u?` (${cmUn(u)})`:'')])}}catch(e){}return r}}

/* ---------- relatórios PDF ---------- */
function cmPDFTec(x,H,P,T){const c=x.cm,r=c&&c.res;if(!c||!r)return;const u=c.u;H(`Saúde cardiometabólica${c.dt?' (análises de '+dPT(c.dt)+')':''}`);
  const rows=[['Colesterol total',c.ct,'ct'],['Colesterol HDL',c.hdl,'hdl'],['Colesterol LDL',c.ldl,'ldl'],['Não-HDL',r.nhdl,'ct'],['Triglicéridos',c.tg,'tg'],['Glicemia em jejum',c.gl,'gl']].filter(z=>z[1]!=null).map(z=>[z[0],`${cmFmt(z[1],u,z[2])} ${cmUn(u)}`,z[0]==='Glicemia em jejum'&&r.gl?r.gl[1]:'']);
  if(c.a1c!=null)rows.push(['HbA1c',c.a1c.toLocaleString('pt-PT')+' %',r.a1c?r.a1c[1]:'']);
  rows.push(['Fuma atualmente',c.fum==='sim'?'Sim':c.fum==='nao'?'Não':'por responder',''],['Medicação',[c.mta&&'tensão',c.mco&&'colesterol',c.mgl&&'glicemia'].filter(Boolean).join(', ')||'nenhuma indicada','']);
  if(rows.length)T(['Parâmetro','Valor','Leitura'],rows,{0:{cellWidth:56}});
  const p=v=>v.toLocaleString('pt-PT',{minimumFractionDigits:1,maximumFractionDigits:1});
  if(r.s2&&r.s2.v!=null)P(`SCORE2 (ESC 2021, região de risco moderado): ${p(r.s2.v)} % de risco a 10 anos de enfarte, AVC ou morte cardiovascular. Categoria: ${r.s2.cat.toLowerCase()} (para a idade: baixo a moderado < ${p(r.s2.lim[0])} %, muito alto ≥ ${p(r.s2.lim[1])} %).${r.s2.semFumo!=null?` Sem tabaco, o modelo prevê ${p(r.s2.semFumo)} %.`:''}${r.s2.med?' Com medicação: valores tratados, interpretação médica.':''}`,{fs:9});
  else if(r.s2&&r.s2.nao)P(r.s2.nao.includes('dc')?'SCORE2 não aplicável: doença diagnosticada (a ESC classifica o risco de outra forma; definido pelo médico).':r.s2.nao.includes('op')?'70 ou mais anos: a ESC usa o SCORE2-OP (calcular no HeartScore).':'SCORE2 por calcular: '+r.s2.nao.join(', ')+'.',{fs:9});
  if(r.ms)P(`Síndrome metabólica (definição harmonizada, 2009): ${r.ms.sim} de 5 critérios${r.ms.av<5?` (${r.ms.av} avaliados)`:''}: ${r.ms.C.map(q=>`${q.n} ${q.v==null?'sem dado':q.v?'sim':'não'}`).join('; ')}.${r.ms.pres?' Critérios presentes.':''}`,{fs:9});
  if(r.medico)P('Recomendação: levar estes valores ao médico de família. O exercício continua indicado; a autorização para esforços intensos segue o PAR-Q+.',{fs:9,c:[150,40,30]});
  P('A app não diagnostica: aplica os critérios da ESC (2021), da definição harmonizada de síndrome metabólica (2009) e da ADA (2026).',{fs:8,c:[90,90,90]})}
function cmPDFCli(x,o){const c=x.cm,r=c&&c.res;if(!c||!r||c.pdf===false)return;const {H,P,room}=o,p=v=>v.toLocaleString('pt-PT',{minimumFractionDigits:1,maximumFractionDigits:1});
  const lin=[];if(r.s2&&r.s2.v!=null)lin.push(`Risco cardiovascular a 10 anos (SCORE2): ${p(r.s2.v)} %, ${r.s2.cat.toLowerCase()} para a tua idade.${r.s2.semFumo!=null?` Se deixares de fumar, o modelo prevê ${p(r.s2.semFumo)} %.`:''}`);
  if(r.ms&&r.ms.av)lin.push(`Síndrome metabólica: ${r.ms.sim} de 5 critérios${r.ms.pres?' (presente)':''}.`);
  if(r.gl)lin.push(`Glicemia em jejum: ${r.gl[1].toLowerCase()}.`);if(r.a1c)lin.push(`HbA1c: ${r.a1c[1].toLowerCase()}.`);if(!lin.length)return;
  room(30);H('O teu coração em números');lin.forEach(t=>P(t));
  P(r.medico?'Leva estes resultados ao teu médico de família. Treinar com regularidade ajuda a baixar a tensão e os triglicéridos, a subir o HDL e a controlar a glicemia.':'Treinar com regularidade ajuda a manter a tensão, o colesterol e a glicemia em bons valores.',{fs:9});
  P('Estimativas com os critérios oficiais (ESC, ADA). Não são um diagnóstico: quem diagnostica é o médico.',{fs:8,c:[90,90,90]})}

window.__lpCM={score2,score2Cat,calc:cmCalc,doc:cmDoDoc,carta:()=>cartaDados()};window.__lpAbrir=x=>abrirRegisto(x);window.__lpReav=x=>reavaliar(x);
