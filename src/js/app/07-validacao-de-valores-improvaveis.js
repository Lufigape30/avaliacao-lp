/* validação de valores improváveis */
const RNG={per_braco:[18,60],per_torax:[65,160],per_coxa:[35,95],per_gemeo:[25,60],peso:[35,250],altura:[120,220],cintura:[50,180],anca:[60,190],pas:[80,240],pad:[40,140],fcr:[35,130],bio:[3,60],
  t_cooper:[800,4200],t_rp_min:[8,35],t_rp_fc:[60,210],t_flex:[0,100],t_sr:[-20,60],t_bal:[0,120],t_grip:[5,90],t_chair:[0,40],t_arm:[0,45],t_walk:[150,900],t_tug:[2,30],t_rm_kg:[1,400],t_rm_reps:[1,20]};
[...JP7,'bicipite'].forEach(k=>RNG['p_'+k]=[2,60]);
const RNOME={per_braco:'braço',per_torax:'tórax',per_coxa:'coxa',per_gemeo:'gémeo',peso:'peso',altura:'altura',cintura:'cintura',anca:'anca',pas:'tensão sistólica',pad:'tensão diastólica',fcr:'FC de repouso',bio:'% massa gorda'};
function validar(){const bad=[];Object.entries(RNG).forEach(([id,[lo,hi]])=>{const el=$(id);if(!el)return;const v=parseFloat(el.value),w=el.value!==''&&isFinite(v)&&(v<lo||v>hi);
  el.classList.toggle('warnv',w);el.title=w?`Valor fora do habitual (${lo}–${hi}). Confirma a medição.`:'';if(w)bad.push(RNOME[id]||(id.startsWith('p_')?'prega '+PNOME[id.slice(2)].toLowerCase():'teste'))});
  if(n('pas')&&n('pad')&&n('pad')>=n('pas')){$('pad').classList.add('warnv');bad.push('diastólica ≥ sistólica')}
  const m=$('valMsg');if(!$('sx_m').checked&&!$('sx_f').checked&&(n('peso')||n('altura')))bad.push('falta indicar o sexo');m.style.display=bad.length?'block':'none';m.textContent=bad.length?`Valores a confirmar: ${[...new Set(bad)].join(', ')}.`:'';return bad.length}
/* navegação por secções */
/* o essencial que falta em cada passo: [campo a mostrar, nome] */
function faltaEm(id){const F=[],f=(ok,c,t)=>{if(!ok)F.push([c,t])},sx=$('sx_m').checked||$('sx_f').checked;
  if(id==='sec-cli'){f($('nome').value.trim(),'nome','nome');f($('nasc').value||$('idade').value,'nasc','data de nascimento');f(sx,'sx_m','sexo');f($('obj').value,'obj','objetivo')}
  if(id==='consent')f(consOK(),'cs_dados','consentimento assinado');
  if(id==='sec-vida'){f($('ad_exp').value,'ad_exp','experiência');f($('ad_dias').value,'ad_dias','dias por semana');f($('ad_min').value,'ad_min','tempo por treino');f($('ad_loc').value,'ad_loc','local')}
  if(id==='sec-pq'){const k=pqFalta();f(!k,'pqi'+(PARQ.findIndex((_,i)=>pqVal(i)==null)+1),k===7?'PAR-Q+':k===1?'1 resposta do PAR-Q+':k+' respostas do PAR-Q+');f($('ad_dor').value,'dorG','dores');f(n('pas')!=null&&n('pad')!=null,'pas','tensão arterial')}
  if(id==='sec-ant'){f(n('peso')!=null,'peso','peso');f(n('altura')!=null,'altura','altura');f(n('cintura')!=null,'cintura','cintura')}
  if(id==='sec-comp')f(R.mg!=null||$('fu_grav').checked,met()==='bio'?'bio':met()==='rfm'?'cintura':'m_jp3','composição corporal');
  if(id==='testes')f($('testes').classList.contains('locked')||(R.testes&&R.testes.all.length),'recbox','pelo menos um teste');
  return F}
function secEst(){const lv=riskLvl(),au=$('pq_auth').checked,E={};Object.keys(SECN).forEach(id=>E[id]=faltaEm(id).length?'':'ok');
  if(pqFalta()||$('testes').classList.contains('locked'))E['testes']='';if(lv&&!au)E['sec-pq']=lv===3?'bad':E['sec-pq']&&'warn';E['sec-fotos']=Object.keys(FOTOS).length?'ok':'';E['sec-obs']=$('obs').value.trim()?'ok':'';E['sec-sup']=!R.sup?'':R.sup.estado==='ok'?'ok':R.sup.estado==='bloq'?'warn':'';E['sec-fim']='';return E}
function navUI(){const st=secEst(),at=etapaDe(ATIVA);
  const h=ETAPAS.map(([nm,ids],i)=>{const e=ids.filter(x=>!OPCS.includes(x)&&x!=='sec-fim'),c=ids.some(x=>st[x]==='bad')?'bad':ids.some(x=>st[x]==='warn')?'warn':e.length&&e.every(x=>st[x]==='ok')?'ok':'';
    return `<a href="#${ids[0]}" class="${c}${i===at?' act':''}"${i===at?' aria-current="step"':''}><i>${c==='ok'&&i!==at?'✓':c==='bad'?'!':i+1}</i><span>${nm}</span></a>`}).join('');
  if(navUI.h!==h){navUI.h=h;$('secnav').innerHTML=h}
  const [nm,ids]=ETAPAS[at],q=ids.length>1?ids.map(x=>`<button type="button" data-irs="${x}" class="${st[x]}${x===ATIVA?' on':''}">${st[x]==='ok'?'✓ ':''}${SECN[x]}${OPCS.includes(x)?' <small>opcional</small>':''}</button>`).join(''):'';
  if(navUI.q!==q){navUI.q=q;$('etS').innerHTML=q;$('etS').hidden=!q}
  if(navUI.e!==at){navUI.e=at;$('etT').innerHTML=`<small>Etapa ${at+1} de 5</small>${nm}`;$('etL').innerHTML=ETAPAS[at][2].map(t=>`<li>${t}</li>`).join('')}
  // campos opcionais que já têm valor ficam sempre à vista
  document.querySelectorAll('main .op').forEach(o=>o.classList.toggle('tem',o.classList.contains('medBar')?!!riskLvl():[...o.querySelectorAll('input:not([type=file]):not([type=checkbox]):not([type=radio]),textarea,select')].some(x=>x.id!=='mp_met'&&!x.closest('[hidden]')&&x.value!=='')||[...o.querySelectorAll('input[type=checkbox]')].some(x=>x.checked)));
  document.querySelectorAll('#tests .test').forEach(t=>t.classList.toggle('tem',[...t.querySelectorAll('input,select')].some(x=>x.id!=='t_rm_ex'&&x.value!=='')))}
$('secnav').addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();document.querySelector(a.getAttribute('href')).scrollIntoView({behavior:'smooth',block:'start'})});
consUI();calc();hist();

/* ---------- v16: agenda, email, histórico PC, cópia de segurança, Excel ---------- */
const MCP=()=>window.claude?.use?.('mcp');
const gravar=async x=>{const id=docId(x);LIST=LIST.filter(y=>docId(y)!==id);LIST.push(x);putLocal();if(COL){try{await COL.doc(id).set(JSON.parse(JSON.stringify(x)))}catch(e){}}};
async function agendar(nome,d,btn){
  const mcp=await MCP();if(!mcp){open(gcal(nome,d),'_blank','noopener');return}
  const old=btn.textContent;btn.disabled=true;btn.textContent='A marcar…';
  try{
    await mcp.callTool('Google Calendar','create_event',{summary:`Reavaliação física – ${nome}`,startTime:`${d}T00:00:00`,endTime:`${addDays(d,1)}T00:00:00`,allDay:true,
      description:`Reavaliação de 8 semanas (app Avaliação física LP).\nRepetir: PAR-Q+, peso, perímetros, composição, testes e fotos nas mesmas condições.`,overrideReminders:[{method:'popup',minutes:900}]});
    const k=String(nome).toLowerCase(),ult=LIST.filter(y=>String(y.nome).toLowerCase()===k).sort((u,v)=>u.data<v.data?1:-1)[0];
    if(ult){ult.agendada=d;await gravar(ult)}
    hist();compare();say(`Reavaliação de ${nome} marcada no Google Calendar para ${dPT(d)} (lembrete na véspera às 9h).`);
  }catch(e){btn.disabled=false;btn.textContent=old;say(e&&e.code==='tool_error'?'O Google Calendar recusou: verifica a ligação no claude.ai.':'Não foi possível marcar. Tenta de novo.')}
}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cal-d]');if(b){e.preventDefault();e.stopPropagation();agendar(b.dataset.calNome,b.dataset.calD,b)}},true);
const emailOK=t=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t||'');
async function porEmail(x,btn){
  const mcp=await MCP();if(!mcp){/* v67: fora do claude.ai, descarrega o PDF e abre o email já escrito para o anexares */
    try{await getLibs();await gerarPDFCliente(x)}catch(e){say('Sem ligação para gerar o PDF.');return}const n1=String(x.nome).split(' ')[0];
    const c=`Olá ${n1},\n\nEm anexo segue o relatório da tua avaliação física de ${dPT(x.data)}.\n\nA próxima reavaliação está prevista para ${dPT(x.reav||addDays(x.data,56))}.\n\nQualquer dúvida, fala comigo.\n\nBons treinos,\nLuís Pereira\nPersonal Trainer`;
    emAbrir(`mailto:${emailOK(x.email)?x.email:''}?subject=${encodeURIComponent('O teu relatório de avaliação física – '+dPT(x.data))}&body=${encodeURIComponent(c)}`);say('PDF descarregado: anexa-o ao email antes de enviar.');return}
  try{await getLibs()}catch(e){say('Sem ligação para gerar o PDF.');return}
  const old=btn.textContent;btn.disabled=true;btn.textContent='A preparar…';
  try{
    const doc=await gerarPDFCliente(x,true),nome1=String(x.nome).split(' ')[0];
    const corpo=`Olá ${nome1},\n\nEm anexo segue o relatório da tua avaliação física de ${dPT(x.data)}, com os resultados, a comparação com a avaliação anterior e as metas para as próximas semanas.\n\nA próxima reavaliação está prevista para ${dPT(x.reav||addDays(x.data,56))}.\n\nQualquer dúvida, fala comigo.\n\nBons treinos,\nLuís Pereira\nPersonal Trainer`;
    const r=pl(await mcp.callTool('Gmail','create_draft',{to:emailOK(x.email)?[x.email]:undefined,subject:`O teu relatório de avaliação física – ${dPT(x.data)}`,body:corpo,includeSignature:true,
      attachments:[{content:doc.output('datauristring').split(',')[1],filename:nomeF('Relatorio',x),mimeType:'application/pdf'}]}));
    say(emailOK(x.email)?`Rascunho criado no Gmail para ${x.email}. Revê e carrega em Enviar.`:'Rascunho criado no Gmail (sem destinatário: falta o email do cliente). Revê, põe o email e envia.');
    if(r&&/^https:\/\//.test(r.viewUrl||'')){const a=document.createElement('a');a.href=r.viewUrl;a.target='_blank';a.rel='noopener';a.textContent=' Abrir rascunho';$('msg').appendChild(a);clearTimeout(say.t);say.t=setTimeout(()=>$('msg').textContent='',12000)}
  }catch(e){say(e&&e.code==='tool_error'?'O Gmail recusou o rascunho: verifica a ligação no claude.ai.':'Não foi possível criar o rascunho.')}
  finally{btn.disabled=false;btn.textContent=old}
}
