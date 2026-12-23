/* validação de valores improváveis */
const RNG={per_braco:[18,60],per_torax:[65,160],per_coxa:[35,95],per_gemeo:[25,60],peso:[35,250],altura:[120,220],cintura:[50,180],anca:[60,190],pas:[80,240],pad:[40,140],fcr:[35,130],bio:[3,60],
  t_cooper:[800,4200],t_rp_min:[8,35],t_rp_fc:[60,210],t_flex:[0,100],t_sr:[-20,60],t_bal:[0,120],t_grip:[5,90],t_chair:[0,40],t_arm:[0,45],t_walk:[150,900],t_tug:[2,30],t_rm_kg:[1,400],t_rm_reps:[1,20]};
JP7.forEach(k=>RNG['p_'+k]=[2,60]);
const RNOME={per_braco:'braço',per_torax:'tórax',per_coxa:'coxa',per_gemeo:'gémeo',peso:'peso',altura:'altura',cintura:'cintura',anca:'anca',pas:'tensão sistólica',pad:'tensão diastólica',fcr:'FC de repouso',bio:'% massa gorda'};
function validar(){const bad=[];Object.entries(RNG).forEach(([id,[lo,hi]])=>{const el=$(id);if(!el)return;const v=parseFloat(el.value),w=el.value!==''&&isFinite(v)&&(v<lo||v>hi);
  el.classList.toggle('warnv',w);el.title=w?`Valor fora do habitual (${lo}–${hi}). Confirma a medição.`:'';if(w)bad.push(RNOME[id]||(id.startsWith('p_')?'prega '+PNOME[id.slice(2)].toLowerCase():'teste'))});
  if(n('pas')&&n('pad')&&n('pad')>=n('pas')){$('pad').classList.add('warnv');bad.push('diastólica ≥ sistólica')}
  const m=$('valMsg');m.style.display=bad.length?'block':'none';m.textContent=bad.length?`Valores a confirmar: ${[...new Set(bad)].join(', ')}.`:'';return bad.length}
/* navegação por secções */
function navUI(){const lv=riskLvl(),au=$('pq_auth').checked,nt=R.testes?R.testes.all.length:0;
  const it=[['sec-cli','Cliente',$('nome').value.trim()&&$('nasc').value?'ok':''],['consent','RGPD',consOK()?'ok':'bad'],['sec-pq','PAR-Q+',lv===3&&!au?'bad':lv&&!au?'warn':'ok'],
    ['sec-ant','Medidas',R.peso&&R.altura&&R.cintura?(R.bp&&R.bp.stop?'bad':'ok'):''],['sec-comp','Composição',R.mg!=null?'ok':''],['sec-fotos','Fotos',Object.keys(FOTOS).length?'ok':''],['testes','Testes',nt?'ok':'',nt?` <b>${nt}</b>`:''],['sec-vida','Estilo de vida',n('v_sono')!=null||n('v_wd')!=null||n('v_md')!=null||n('v_vd')!=null?'ok':''],['sec-obs','Notas',$('obs').value.trim()?'ok':''],['sec-sup','Suplementos',!R.sup?'':R.sup.estado==='ok'?'ok':R.sup.estado==='bloq'?'warn':'']];
  $('secnav').innerHTML=it.map(([id,l,c,ex])=>`<a href="#${id}" class="${c}"><i></i>${l}${ex||''}</a>`).join('')}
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
  const mcp=await MCP();if(!mcp){say('Ligação ao Gmail indisponível aqui. Abre a app no claude.ai com o Gmail ligado.');return}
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
