/* v31: mudança mínima detetável (MDC) */
const MDC={peso:{l:'Peso',v:1,u:' kg',src:'o peso oscila até ~1 kg de um dia para o outro (Br J Nutr, 1964)'},
 mg:{l:'% massa gorda',v:3,u:' pp',src:'estimativas por espessura subcutânea (JP7): MDC 2,5–3,4 pp (Eur J Clin Nutr, 2021)'},
 cintura:{l:'Cintura',v:3,u:' cm',src:'revisão do erro de medição da cintura: mudança relevante a curto prazo a partir de ~3 cm (PMC10271771)'},
 t_grip:{l:'Preensão',v:5,u:' kg',src:'dinamómetro Jamar: MDC95 4,7–5,7 kg (PMC10584072)'},
 t_sr:{l:'Sentar e alcançar',v:4.5,u:' cm',src:'teste-reteste: MDD95 4,5 cm (PMC9240627)'},
 t_walk:{l:'6 min a andar',v:50,u:' m',src:'MDC ≈45 m e diferença clinicamente importante ≈54 m (PMC/ClinicalTrials, Redelmeier 1997)'}};
function mudancas(prev){const out=[],pc=prev.campos||{},num=v=>{const x=parseFloat(v);return isFinite(x)?x:null};
  const add=(l,a,b,u,inv,k,id)=>{if(a==null||b==null)return;
    if(id&&distTem(id,R)!==distTem(id,prev)){out.push({l,txt:'não comparável',x:0,real:null,good:false,src:'Uma medição foi feita por ti e a outra pelo cliente em casa: métodos diferentes não se comparam.',cls:'neu',metodo:1});return}
    const x=a-b,good=inv?x<0:x>0,z=k&&MDC[k],real=z?Math.abs(x)>=z.v:null,zero=Math.abs(x)<0.05;
    out.push({l,txt:`${x>0?'+':''}${f1(x)}${u}`,x,real,good,src:z&&z.src,cls:zero||real===false?'neu':good?'up':'down'})};
  add('Peso',R.peso,prev.peso,' kg',true,'peso','peso');if(mesmoMet(R,prev)){add('%MG',R.mg,prev.mg,' pp',true,'mg');add('Soma das pregas',somaPregas(R),somaPregas(prev),' mm',true);add('Massa magra',R.mm,prev.mm,' kg',false)}
  else if(R.mg!=null&&prev.mg!=null)['%MG','Massa magra'].forEach(l=>out.push({l,txt:'não comparável',x:0,real:null,good:false,src:`Métodos diferentes: ${METN[prev.met]||prev.met} antes, ${METN[R.met]||R.met} hoje.`,cls:'neu',metodo:1}));
  add('Cintura',R.cintura,prev.cintura,' cm',true,'cintura','cintura');
  [['t_grip','Preensão',' kg'],['t_sr','Sentar e alcançar',' cm'],['t_walk','6 min a andar',' m'],['t_chair','Cadeira 30 s',' rep'],['t_flex','Flexões',' rep'],['t_bal','Equilíbrio',' s'],['t_cooper','Cooper',' m']].forEach(([id,l,u])=>{if($(id))add(l,n(id),num(pc[id]),u,false,MDC[id]?id:null,id)});
  /* 1RM: só com o mesmo exercício e até 10 repetições (Brzycki) */
  const rm=(k,r)=>k>0&&r>0&&r<=10?k*36/(37-r):null;if($('t_rm_ex').value&&$('t_rm_ex').value===pc.t_rm_ex)add('1RM estimado ('+$('t_rm_ex').value+')',rm(n('t_rm_kg'),n('t_rm_reps')),rm(num(pc.t_rm_kg),num(pc.t_rm_reps)),' kg',false);
  return out}

function reavUI(){
  const G=new Map();LIST.forEach((x,i)=>{const k=String(x.nome).toLowerCase(),c=G.get(k);if(c===undefined||x.data>LIST[c].data)G.set(k,i)});
  const hoje=today(),dd=d=>Math.round((new Date(d+'T12:00')-new Date(hoje+'T12:00'))/864e5);
  const L=[...G.values()].map(i=>{const x=LIST[i],rv=x.reav||addDays(x.data,56),d=dd(rv);return{i,x,rv,d,st:d<0?'bad':d<=7?'warn':'ok'}}).sort((a,b)=>a.d-b.d);
  $('reavWrap').hidden=!L.length;if(!L.length)return;
  const c=k=>L.filter(z=>z.st===k).length;
  $('rvSum').innerHTML=`<span class="bad">${c('bad')} em atraso</span><span class="warn">${c('warn')} esta semana</span><span class="ok">${c('ok')} mais tarde</span>`;
  $('rv').innerHTML=L.map(z=>`<div class="${z.st}"><p><b>${esc(z.x.nome)}</b><small>${z.d<0?`Atrasada ${-z.d} dia(s)`:z.d===0?'Hoje':z.d<=7?`Daqui a ${z.d} dia(s)`:'Prevista'} · ${esc(dPT(z.rv))}</small></p>${z.x.agendada===z.rv?'<span class="ag">Na agenda ✓</span>':`<button data-cal-nome="${esc(z.x.nome)}" data-cal-d="${z.rv}">Agendar</button>`}<button data-lemb="${z.i}" data-rv="${z.rv}">Lembrar</button><button data-r="${z.i}">Reavaliar</button></div>`).join('');
}
$('rv').addEventListener('click',e=>{const b=e.target.closest('button[data-r]');if(b)reavaliar(LIST[+b.dataset.r])});
function hist(){reavUI();
  const a=LIST,q=($('hq').value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  $('histWrap').hidden=!a.length;
  const G=new Map();a.forEach((x,i)=>{const k=String(x.nome).toLowerCase();if(!G.has(k))G.set(k,[]);G.get(k).push(i)});
  const hojeS=today(),lim7=addDays(hojeS,7),est=ix=>{const x=[...ix].map(i=>a[i]).sort((u,v)=>u.data<v.data?1:-1)[0];return !x.reav?'sem':x.reav<hojeS?'atr':x.reav<=lim7?'sem7':'ok'};
  const all=[...G.values()],cnt={tudo:all.length,atr:0,sem7:0,ok:0,sem:0};all.forEach(ix=>cnt[est(ix)]++);
  const HF=hist.f||'tudo';$('hfil').innerHTML=[['tudo','Todos'],['atr','Em atraso'],['sem7','Esta semana'],['ok','Em dia'],['sem','Sem data']].filter(([k])=>k==='tudo'||cnt[k]).map(([k,t])=>`<button type="button" role="tab" data-hf="${k}" aria-selected="${HF===k}" class="${k}">${t}<i>${cnt[k]}</i></button>`).join('');
  const ultD=ix=>ix.map(i=>a[i].data).sort().at(-1);cnt.prazo=all.filter(ix=>foraPrazo(ultD(ix))).length;if(cnt.prazo)$('hfil').insertAdjacentHTML('beforeend',`<button type="button" role="tab" data-hf="prazo" aria-selected="${HF==='prazo'}" class="prazo">Fora do prazo<i>${cnt.prazo}</i></button>`);
  const gs=all.filter(ix=>(!q||String(a[ix[0]].nome).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes(q))&&(HF==='tudo'||(HF==='prazo'?foraPrazo(ultD(ix)):est(ix)===HF)));
  const spark=ix=>{const v=[...ix].map(i=>a[i]).filter(x=>x.mg!=null).sort((u,w)=>u.data<w.data?-1:1).map(x=>x.mg);if(v.length<2)return '';const mn=Math.min(...v),mx=Math.max(...v),rg=mx-mn||1,W=84,H=22;
    const pts=v.map((y,i)=>`${(i/(v.length-1)*W).toFixed(1)},${(H-2-(y-mn)/rg*(H-4)).toFixed(1)}`).join(' '),d=v.at(-1)-v[0];return `<svg class="hsp" viewBox="0 0 ${W} ${H}" aria-label="Evolução da massa gorda"><polyline points="${pts}" fill="none" stroke="${d<0?'#3fa66b':d>0?'#d9534f':'#cdb07a'}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="hspv ${d<0?'g':d>0?'r':''}">${d>0?'+':''}${f1(d)} pp</span>`};
  const ESTT={atr:'Reavaliação em atraso',sem7:'Reavaliação esta semana',ok:'Em dia',sem:'Sem reavaliação marcada'};
  $('hist').innerHTML=gs.length?gs.map(ix=>{ix.sort((u,v)=>a[u].data<a[v].data?1:-1);const x0=a[ix[0]];
    const es=est(ix);return `<section class="hc st-${es}"><header><b>${esc(x0.nome)}</b><small>${ix.length} avaliação(ões) · última ${esc(dPT(x0.data))}${x0.reav?' · próxima '+esc(dPT(x0.reav)):''}</small><span class="hst ${es}">${ESTT[es]}</span>${spark(ix)}<button type="button" class="rgB" data-rgpd="${esc(x0.nome)}" title="Proteção de dados: exportar ou apagar">RGPD</button><button data-r="${ix[0]}">Reavaliar</button></header>`+
    ix.map(i=>{const x=a[i];return `<div><p>${esc(dPT(x.data))} · ${x.mg!=null?esc(f1(x.mg))+'% MG':esc(f1(x.peso))+' kg'}${x.testes&&x.testes.avg!=null?' · aptidão '+esc(f1(x.testes.avg)):''}${x.dist?' · <span class="dtg">À distância</span>':''}</p>${x.origem==='pc'?'':`<button data-l="${i}">Abrir</button><button data-sh="${i}" title="Link privado com o relatório interativo">Link cliente</button><button data-p="${i}">PDF médico</button><button data-c="${i}">PDF cliente</button>`}${x.origem==='pc'?`<small style="flex:1;color:#a39d92">Importada da Premium Coach</small>`:`<button data-g="${i}">Drive</button><button data-em="${i}">Email</button><button data-pc="${i}">Premium Coach</button>`}<button data-d="${i}" aria-label="Apagar">Apagar</button></div>`}).join('')+'</section>'}).join(''):'<p style="font-size:13px;color:#a39d92;margin:0">Nenhum cliente encontrado.</p>';
}
const say=t=>{try{window.__sayHook&&window.__sayHook(t)}catch(e){}$('msg').textContent=t;clearTimeout(say.t);say.t=setTimeout(()=>$('msg').textContent='',4000)};

$('hfil').addEventListener('click',e=>{const b=e.target.closest('[data-hf]');if(!b)return;hist.f=b.dataset.hf;hist()});
$('hist').addEventListener('click',e=>{
  const a=LIST,l=e.target.dataset.l,d=e.target.dataset.d;
  if(e.target.dataset.rgpd!=null){abrirRGPD(e.target.dataset.rgpd);return}
  if(e.target.dataset.r!=null){reavaliar(a[e.target.dataset.r]);return}
  if(l!=null){abrirRegisto(a[l]);say('Avaliação aberta.');scrollTo({top:0,behavior:'smooth'})}
  if(e.target.dataset.p!=null){gerarPDF(a[e.target.dataset.p]);return}
  if(e.target.dataset.c!=null){gerarPDFCliente(a[e.target.dataset.c]);return}
  if(e.target.dataset.g!=null){paraDrive(a[e.target.dataset.g],e.target);return}
  if(e.target.dataset.pc!=null){paraPC(a[e.target.dataset.pc]);return}
  if(e.target.dataset.em!=null){porEmail(a[e.target.dataset.em],e.target);return}
  if(d!=null){
    if(e.target.dataset.sure){const x=a[d];LIST=a.filter((_,k)=>k!=d);putLocal();hist();compare();
      if(COL)COL.doc(docId(x)).delete().then(()=>say('Avaliação apagada (também da nuvem).')).catch(()=>say('Apagada neste aparelho; não foi possível apagar da nuvem.'));else say('Avaliação apagada.')}
    else{e.target.dataset.sure=1;e.target.textContent='Confirmar';setTimeout(()=>{if(e.target.isConnected){delete e.target.dataset.sure;e.target.textContent='Apagar'}},3000)}
  }
});
/* abrir uma avaliação: os módulos ouvem registo:antes / registo:aberto (00-eventos.js) */
function abrirRegisto(x){LP.emit('registo:antes',x);const r=abrirRegisto0(x);LP.emit('registo:aberto',x);try{calc()}catch(e){}return r}
function abrirRegisto0(x){
    const set=(id,v)=>{$(id).value=v??''};
    set('nome',x.nome);set('email',x.email);set('tel',x.tel);set('data',x.data);set('nasc',x.nasc);set('idade',x.idade);set('peso',x.peso);set('altura',x.altura);set('cintura',x.cintura);set('anca',x.anca);
    $(x.sexo==='f'?'sx_f':'sx_m').checked=true;$('m_'+(x.met||'jp3')).checked=true;
    [...JP7.map(k=>'p_'+k),'p_bicipite','bio'].forEach(i=>set(i,''));
    TIDS.forEach(i=>$(i).tagName==='SELECT'?$(i).selectedIndex=0:set(i,''));VIDA.forEach(i=>set(i,''));
    if(x.campos)Object.entries(x.campos).forEach(([k,v])=>{if($(k))set(k,v)});
    $('ativ').value=x.ativ||'1.375';$('obj').value=x.obj||'';$('obs').value=x.obs||'';
    DEMO=false;PQR=Array.isArray(x.pqR)?PARQ.map((_,i)=>typeof x.pqR[i]==='boolean'?x.pqR[i]:null):PARQ.map((_,i)=>x.pq&&x.pq.length&&x.pq[i]!=null?!!x.pq[i]:null);
    PARQ.forEach((_,i)=>$('q'+(i+1)).checked=!!(x.pq&&x.pq[i]));$('pq_auth').checked=!!x.pqAuth;
    FUIDS.forEach(k=>$('fu_'+k).checked=!!(x.pqfu||[]).includes(k));$('fu_ok').checked=!!x.pqfuOk;$('fu_doente').checked=!!(x.pqAdiar&&x.pqAdiar.doente);$('fu_grav').checked=!!(x.pqAdiar&&x.pqAdiar.grav);fuCount();
    set('pas',x.pas);set('pad',x.pad);set('fcr',x.fcr);bpWas=bpLvl()===3;
    const c=x.cons||{};$('cs_dados').checked=!!c.dados;$('cs_verdade').checked=!!c.verdade;$('cs_partilha').checked=!!c.partilha;$('cs_fotos').checked=!!c.fotos;$('cs_sup').checked=!!c.sup;sigAntiga=!!x.assin&&!c.sup;supSet(x.sup&&x.sup.i);pintarSig(x.assin);
    const pe=x.per||{};set('per_braco',pe.braco);set('per_torax',pe.torax);set('per_coxa',pe.coxa);set('per_gemeo',pe.gemeo);
    FOTOS={...(x.fotos||{})};DIST=x.dist||null;
    sujo=false;calc();
}
function reavaliar(x){
  limparTudo();
  const set=(id,v)=>{$(id).value=v??''};
  set('nome',x.nome);set('email',x.email);set('nasc',x.nasc);set('altura',x.altura);$(x.sexo==='f'?'sx_f':'sx_m').checked=true;$('ativ').value=x.ativ||'1.375';$('obj').value=x.obj||'';$('m_'+(x.met||'jp3')).checked=true;
  const c=x.cons||{};if(c.dados&&c.verdade&&x.assin){$('cs_dados').checked=true;$('cs_verdade').checked=true;$('cs_partilha').checked=!!c.partilha;$('cs_fotos').checked=!!c.fotos;$('cs_sup').checked=!!c.sup;sigAntiga=!c.sup;pintarSig(x.assin)}
  supSet(x.sup&&x.sup.i,true);
  sujo=true;calc();scrollTo({top:0,behavior:'smooth'});
  say(`Reavaliação de ${x.nome}: dados fixos e consentimento de ${dPT(x.data)} preenchidos. Volta a fazer o PAR-Q+ e a triagem de suplementação.`);
}
/* ---------- fotos de progresso ---------- */
let FOTOS={};
const POSES=[['frente','Frente'],['lado','Lado'],['costas','Costas']];
const blobURL=id=>'/_blob/'+id;
function fotosUI(){
  const ok=$('cs_fotos').checked,box=$('fotos');box.classList.toggle('off',!ok);
  $('fotoHint').textContent=ok?'Mesma luz, distância e roupa em todas as avaliações; câmara à altura da anca, a 2–3 m.':'Para tirar fotos, assinala primeiro a autorização de fotografias no consentimento.';
  const ant=LIST.filter(z=>String(z.nome).toLowerCase()===String(R.nome).toLowerCase()&&z.data<R.data&&z.fotos&&Object.keys(z.fotos).length).sort((u,v)=>u.data<v.data?1:-1)[0];
  const key=JSON.stringify([FOTOS,ant&&ant.data,ok]);if(fotosUI.k===key)return;fotosUI.k=key;
  box.innerHTML=POSES.map(([k,l])=>{const id=FOTOS[k],a=ant&&ant.fotos[k];
    return `<div class="foto"><b>${l}</b>${id&&a?`<div class="sld" style="--p:50%"><img src="${blobURL(a)}" alt="${l} anterior"><img class="sldB" src="${blobURL(id)}" alt="${l} atual"><span class="sldL">${esc(dPT(ant.data))}</span><span class="sldR">Hoje</span><i class="sldH"></i><input type="range" min="0" max="100" value="50" aria-label="Comparar ${l}: antes e hoje"></div>`:`<div class="pv">${id?`<img src="${blobURL(id)}" alt="${l}">`:'Sem foto'}</div>`}
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px"><label class="btn">${id?'Tirar outra':'Tirar foto'}<input type="file" accept="image/*" capture="environment" data-pose="${k}"></label><label class="btn">Galeria<input type="file" accept="image/*" data-pose="${k}"></label></div>${id?`<button type="button" class="grdB" data-grd="${k}">Grelha postural</button><button type="button" data-rm="${k}">Remover desta avaliação</button>`:''}</div>`}).join('');
}
async function reduzir(file){const url=URL.createObjectURL(file);try{const im=await new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=url});
  const sc=Math.min(1,1400/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*sc);c.height=Math.round(im.height*sc);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
  return await new Promise(ok=>c.toBlob(ok,'image/jpeg',.82))}finally{URL.revokeObjectURL(url)}}
$('fotos').addEventListener('change',async e=>{const inp=e.target;if(!inp.dataset.pose||!inp.files[0])return;
  const as=await window.claude?.use?.('assets');if(!as){say('Fotos indisponíveis aqui: abre a app no claude.ai.');return}
  say('A guardar a foto…');
  try{const b=await reduzir(inp.files[0]);const u=await as.upload(b,{type:'image/jpeg'});FOTOS[inp.dataset.pose]=u.id;sujo=true;fotosUI.k='';calc();guardarRascunho();say('Foto guardada. Não te esqueças de guardar a avaliação.')}
  catch(err){say(err&&err.code==='quota_or_state'?'Sem espaço para mais fotos.':'Não foi possível guardar a foto.')}});
$('fotos').addEventListener('input',e=>{if(e.target.type==='range'){e.target.closest('.sld').style.setProperty('--p',e.target.value+'%');e.stopPropagation()}},true);
$('fotos').addEventListener('click',e=>{const k=e.target.dataset&&e.target.dataset.rm;if(!k)return;delete FOTOS[k];sujo=true;fotosUI.k='';calc();guardarRascunho()});
$('cs_fotos').addEventListener('change',()=>{fotosUI.k=''});
async function fotoData(id){try{const r=await fetch(blobURL(id));if(!r.ok)return null;const b=await r.blob();return await new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result);f.readAsDataURL(b)})}catch(e){return null}}
/* ---------- Premium Coach ---------- */
const PC='Premium coach';
const DOBRA={bicipite:'biceps',peito:'peitoral',axilar:'axilar_media',tricipite:'triceps',subescapular:'subescapular',abdominal:'abdominal',suprailiaca:'supra_iliaca',coxa:'coxa'};
function payloadPC(x,alunoId){
  const num=v=>v===''||v==null||!isFinite(+v)?undefined:+v,cl=o=>{Object.keys(o).forEach(k=>o[k]===undefined&&delete o[k]);return o};
  const med={circunferencias:cl({cintura:num(x.cintura),quadril:num(x.anca),braco_relaxado_direito:num(x.per&&x.per.braco),torax:num(x.per&&x.per.torax),coxa_medial_direita:num(x.per&&x.per.coxa),panturrilha_direita:num(x.per&&x.per.gemeo)})};
  if(x.met==='bio'){if(num(x.mg)!=null)med.composicao_corporal={percentual_gordura:num(x.mg)}}
  else if(x.met==='rfm'){if(num(x.mg)!=null)med.composicao_corporal={percentual_gordura:num(x.mg)}}
  else if(x.campos){const ss=sitesDe(x.met,x.sexo);med.protocolo_dobras=x.met==='jp7'?'jackson_pollock_7':x.met==='dw'?'durnin_womersley_4':'jackson_pollock_3';med.dobras=cl(Object.fromEntries(ss.map(k=>[DOBRA[k],num(x.campos['p_'+k])])))}
  const tests=(x.testes&&x.testes.all||[]).map(t=>`- ${t.nome}: ${t.val} (${t.lab})`).join('\n');
  const obsTxt=[`Avaliação feita na app Avaliação física LP em ${dPT(x.data)}.`,x.obj&&`Objetivo: ${x.obj}.`,(x.pas||x.pad)&&`Tensão arterial: ${x.pas??'–'}/${x.pad??'–'} mmHg${x.bp?' ('+x.bp.lab+')':''}. FC de repouso: ${x.fcr??'–'} bpm.`,
    `PAR-Q+: ${x.pqInc?'incompleto, por confirmar':!x.pqL?'sem restrições':x.pqAuth?'respostas Sim, com autorização médica':'respostas Sim, requer autorização médica'}.`,tests&&`Testes de aptidão:\n${tests}`,x.testes&&x.testes.avg!=null&&`Índice de aptidão: ${f1(x.testes.avg)}/5 (${x.testes.lab}).`,
    x.prio&&x.prio.length&&`Prioridades:\n${x.prio.map((t,i)=>`${i+1}. ${t}`).join('\n')}`,x.obs&&`Observações: ${x.obs}`].filter(Boolean).join('\n\n');
  const cooper=(x.campos&&num(x.campos.t_cooper));
  return cl({alunoId,calculos:cl({peso:num(x.peso),altura:num(x.altura),fator_atividade:num(x.ativ),formula_tmb:x.mm!=null?'katch_mcardle':'mifflin_st_jeor'}),medidas:med,
    desempenho:cooper?[{protocolo:'cooper_12min',entradas:{distancia_m:cooper}}]:undefined,subjetivas:{observacoes:obsTxt}});
}
async function paraPC(x){
  const mcp=await window.claude?.use?.('mcp');if(!mcp){say('Ligação à Premium Coach indisponível aqui. Abre a app no claude.ai.');return}
  say('A procurar o aluno na Premium Coach…');
  let al=[],aviso='';try{const r=pl(await mcp.callTool(PC,'listarAlunos',{termoBusca:x.nome}));al=r.alunos||[];aviso=r.aviso||''}catch(e){say('A Premium Coach não respondeu. Verifica a ligação no claude.ai.');return}
  if(!al.length){say('Não há alunos na Premium Coach.');return}
  const best=aviso?'':al[0].id;
  $('pcBox').innerHTML=`<h3 id="pcT">Enviar para a Premium Coach</h3><p>${aviso?`Não encontrei "${esc(x.nome)}" pelo nome. Escolhe o aluno certo:`:'Confirma o aluno. A avaliação fica em Avaliações, na ficha dele.'}</p>
   <select id="pcSel">${aviso?'<option value="">Escolher aluno…</option>':''}${al.map(a=>`<option value="${esc(a.id)}" ${a.id===best?'selected':''}>${esc(a.nome)}${a.status==='inativo'?' (inativo)':''}</option>`).join('')}</select>
   <ul><li>Peso, altura, fator de atividade${x.met==='bio'||x.met==='rfm'?', % de gordura':x.met==='dw'?', pregas (Durnin-Womersley)':', pregas (Jackson & Pollock)'} e perímetros</li><li>Tensão, PAR-Q+, testes, prioridades e observações (nas observações)</li><li>As fotos não são enviadas</li></ul>
   <div class="mbtns"><button class="pri" id="pcGo" style="--c:#b8955e">Enviar avaliação de ${esc(dPT(x.data))}</button><button id="pcNo">Cancelar</button></div><p id="pcMsg" style="margin-top:10px;color:#e2c485"></p>`;
  $('pcModal').classList.add('on');
  $('pcNo').onclick=()=>$('pcModal').classList.remove('on');
  $('pcGo').onclick=async()=>{const id=$('pcSel').value;if(!id){$('pcMsg').textContent='Escolhe o aluno.';return}
    $('pcGo').disabled=true;$('pcMsg').textContent='A enviar…';
    try{const r=pl(await mcp.callTool(PC,'criarAvaliacao',payloadPC(x,id)));const ig=r.ignorados&&(Array.isArray(r.ignorados)?r.ignorados.length:Object.keys(r.ignorados).length);
      $('pcModal').classList.remove('on');say(`Avaliação enviada para a Premium Coach (${$('pcSel').selectedOptions[0].textContent}).${ig?` ${ig} campo(s) não foram aceites pela plataforma.`:''}`)}
    catch(e){$('pcGo').disabled=false;$('pcMsg').textContent=e&&e.code==='tool_error'?'A Premium Coach recusou o envio: '+(e.message||'').slice(0,140):'Não foi possível enviar. Tenta de novo.'}};
}
function registo(){
  const campos={};[...JP7,'bicipite','bio'].forEach(p=>{const id=p==='bio'?'bio':'p_'+p;campos[id]=$(id).value});TIDS.forEach(i=>campos[i]=$(i).value);VIDA.forEach(i=>campos[i]=$(i).value);
  return JSON.parse(JSON.stringify({...R,campos,tem:TEMS||(LIST.find(y=>docId(y)===docId(R))||{}).tem,ativ:$('ativ').value,pq:PARQ.map((_,i)=>$('q'+(i+1)).checked),pqR:PARQ.map((_,i)=>pqVal(i)??null),pqfu:fuSel(),pqfuOk:$('fu_ok').checked,pqAdiar:{doente:$('fu_doente').checked,grav:$('fu_grav').checked},assin:sigURL(),email:$('email').value.trim(),tel:$('tel').value.trim(),agendada:(LIST.find(y=>docId(y)===docId(R))||{}).agendada,guardado:Date.now()}));
}
let salvarInc=0;
$('bSave').addEventListener('click',async()=>{
  if(DEMO){say('Isto é um exemplo: não é guardado. Sai do exemplo para começar uma avaliação.');return}
  const basico=[...faltaEm('sec-cli')].filter(f=>f[0]==='nome'||f[0]==='sx_m');if(basico.length){say('Falta '+basico.map(f=>f[1]).join(' e ')+' para guardar.');irPara(basico[0][0]);return}
  if(!consOK()){say('Falta o consentimento: assinala as duas autorizações obrigatórias e recolhe a assinatura.');$('consent').scrollIntoView({behavior:'smooth',block:'start'});return}
  if(pqFalta()&&Date.now()-salvarInc>8000){salvarInc=Date.now();say(`PAR-Q+ incompleto (${pqFalta()} por responder). Completa-o, ou toca outra vez em Guardar para guardar assim.`);return}
  salvarInc=0;const x=registo(),id=docId(x);
  LIST=LIST.filter(y=>docId(y)!==id);LIST.unshift(x);putLocal();hist();compare();apagarRascunho();sujo=false;
  try{window.dispatchEvent(new CustomEvent('lp-saved',{detail:x}))}catch(e){}
  if(!COL){say('Guardada neste aparelho.');return}
  say('A guardar na nuvem…');
  try{await COL.doc(id).set(x);say('Guardada na nuvem (privada).')}
  catch(e){say(e&&e.code==='quota_exceeded'?'Nuvem cheia: guardada só neste aparelho.':'Guardada neste aparelho; a nuvem falhou. Volta a guardar mais tarde.')}
});
/* ---------- PDF ---------- */
let libs=null;
const loadJs=src=>new Promise((ok,ko)=>{const e=document.createElement('script');e.src=src;e.onload=ok;e.onerror=()=>ko(new Error('lib'));document.head.appendChild(e)});
const getLibs=()=>libs||(libs=loadJs('https://cdn.jsdelivr.net/npm/jspdf@2.5.2/dist/jspdf.umd.min.js').then(()=>loadJs('https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.4/dist/jspdf.plugin.autotable.min.js')).catch(e=>{libs=null;throw e}));
const ATIV={'1.2':'Sedentário','1.375':'Ligeiro (1–3x/semana)','1.55':'Moderado (3–5x/semana)','1.725':'Elevado (6–7x/semana)','1.9':'Muito elevado'};
const MET={dw:'Pregas cutâneas: Durnin & Womersley, 4 locais (bicipital, tricipital, subescapular, suprailíaca; 1974), densidade por sexo e idade convertida em %MG pela equação de Siri (1961). Medições do lado direito, com adipómetro.',rfm:'Sem adipómetro: Relative Fat Mass (Woolcott & Bergman, Sci Rep 2018), a partir da altura e do perímetro da cintura; validada contra DEXA. Estimativa populacional: comparar só com avaliações feitas da mesma forma.',jp3:'Pregas cutâneas: Jackson & Pollock, 3 locais (1978/1980), densidade convertida em %MG pela equação de Siri (1961). Medições do lado direito, com adipómetro.',jp7:'Pregas cutâneas: Jackson & Pollock, 7 locais (1978/1980), densidade convertida em %MG pela equação de Siri (1961). Medições do lado direito, com adipómetro.',bio:'Bioimpedância: % de massa gorda indicada pelo aparelho.'};
const PNOME={bicipite:'Bicipital',peito:'Peitoral',axilar:'Axilar média',tricipite:'Tricipital',subescapular:'Subescapular',abdominal:'Abdominal',suprailiaca:'Suprailíaca',coxa:'Coxa'};
const W=t=>String(t??'').replace(/≥/g,'>=').replace(/≤/g,'<=').replace(/₂/g,'2').replace(/[−]/g,'-').replace(/≈/g,'~').replace(/→/g,'->').replace(/[“”]/g,'"');
const dPT=d=>d?new Date(d+'T12:00').toLocaleDateString('pt-PT'):'–';
const LOGOPDF=()=>{try{return window.__lpIcon||APP_ICON}catch(e){return window.__lpIcon||null}};
async function gerarPDF(x,ret){
  if(!ret)say('A preparar o PDF…');
  const dl=ret?1:await window.claude?.use?.('downloads');
  if(!dl){say('Neste ecrã não é possível descarregar ficheiros. Abre a app no claude.ai.');return}
  try{await getLibs()}catch(e){say('Sem ligação para gerar o PDF. Verifica a internet e tenta de novo.');return}
  const {jsPDF}=window.jspdf,doc=new jsPDF({unit:'mm',format:'a4'});
  const G=[184,149,94],K=[20,20,20],M=15,PW=210,CW=PW-2*M;let y=0;
  const fem=x.sexo==='f',sx=fem?'Feminino':'Masculino';
  // cabeçalho
  doc.setFillColor(...K);doc.rect(0,0,PW,30,'F');
  const lg=LOGOPDF();if(lg){try{doc.addImage(lg,'PNG',M,7,16,16,undefined,'FAST')}catch(e){}}else{doc.setDrawColor(...G);doc.setLineWidth(.6);doc.rect(M,7,16,16);doc.setTextColor(...G);doc.setFont('helvetica','bold');doc.setFontSize(15);doc.text('LP',M+8,17.6,{align:'center'})}
  doc.setDrawColor(...G);doc.setLineWidth(.3);doc.line(0,30,PW,30);doc.setFont('helvetica','bold');
  doc.setTextColor(255,255,255);doc.setFontSize(13);doc.text('LUÍS',M+21,13);doc.setTextColor(...G);doc.text('PEREIRA',M+21+doc.getTextWidth('LUÍS '),13);
  doc.setTextColor(220,214,200);doc.setFont('helvetica','normal');doc.setFontSize(8);doc.text('PERSONAL TRAINER · TPTEF n.º 142569 (IPDJ)',M+21,18.5);doc.text('Torres Vedras',M+21,22.5);
  doc.setTextColor(255,255,255);doc.setFont('helvetica','bold');doc.setFontSize(14);doc.text('Relatório de Avaliação Física',PW-M,15,{align:'right'});
  doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(...G);doc.text('Data da avaliação: '+dPT(x.data),PW-M,21,{align:'right'});
  y=38;
  const room=h=>{if(y+h>282){doc.addPage();y=18}};
  let nsec=0;const H=t=>{t=(++nsec)+'. '+t;y+=3;room(22);doc.setFont('helvetica','bold');doc.setFontSize(11.5);doc.setTextColor(...K);doc.text(W(t),M,y);doc.setDrawColor(...G);doc.setLineWidth(.5);doc.line(M,y+1.8,PW-M,y+1.8);y+=6};
  const P=(t,o={})=>{doc.setFont('helvetica',o.b?'bold':'normal');doc.setFontSize(o.fs||9);doc.setTextColor(...(o.c||[50,50,50]));const L=doc.splitTextToSize(W(t),CW);room(L.length*4.2+1);doc.text(L,M,y+3);y+=L.length*4.2+1.5};
  const T=(head,body,cs={})=>{room(22);doc.autoTable({startY:y,head:[head.map(W)],body:body.map(r=>r.map(W)),theme:'grid',margin:{left:M,right:M},
    styles:{font:'helvetica',fontSize:8.5,cellPadding:1.6,lineColor:[221,214,200],lineWidth:.2,textColor:[35,35,35],valign:'middle'},
    headStyles:{fillColor:K,textColor:[226,196,133],fontStyle:'bold'},alternateRowStyles:{fillColor:[248,245,239]},columnStyles:cs,
    didParseCell:d=>{if(d.section==='body'&&d.cell.raw&&/^(PARAR|Risco elevado|Risco muito|Obesidade|Elevada|Fraco|Abaixo do normal|Bem abaixo|Sim)/.test(d.cell.raw))d.cell.styles.textColor=[176,48,44]}});
    y=doc.lastAutoTable.finalY+5};
  // 1 identificação
  H('Identificação');
  T(['Nome','Sexo','Data de nascimento','Idade','Nível de atividade','Objetivo'],[[x.nome,sx,dPT(x.nasc),x.idade!=null&&x.idade!==''?x.idade+' anos':'–',ATIV[x.ativ]||'–',x.obj||'–']]);
  // 2 PAR-Q+
  H('Triagem de prontidão para a atividade física (PAR-Q+ 2025)');
  T(['#','Pergunta','Resposta'],PARQ.map((q,i)=>[String(i+1),q,x.pq&&x.pq[i]?'Sim':x.pqR&&x.pqR[i]==null?'Por responder':'Não']),{0:{cellWidth:8,halign:'center'},2:{cellWidth:20,halign:'center'}});
  const lv=x.pqL||Math.max(0,...(x.pq||[]).map((v,i)=>v?PQX[i].lvl:0));
  if(x.pqInc)P('Resultado: triagem INCOMPLETA. Não concluir que está apto até todas as perguntas terem resposta.',{b:true,c:[176,48,44]});
  if(!x.pqInc||lv)P(!lv?''+((x.pq||[]).some(Boolean)?'Resultado: respostas Sim na página 1, mas seguimento completo sem Sim. Apto para aumentar a atividade de forma progressiva, de acordo com o PAR-Q+.':'Resultado: sem respostas positivas. Apto para atividade física sem restrições adicionais, de acordo com o PAR-Q+.'):
    x.pqAuth?'Resultado: respostas positivas, com autorização médica escrita apresentada. Respeitar as indicações e limites definidos pelo médico.':
    lv===3?'Resultado: PARAR. Respostas positivas que exigem avaliação médica antes de qualquer teste de esforço ou treino. Testes de aptidão física não realizados por esse motivo.':
    'Resultado: respostas positivas. Recomenda-se autorização médica antes de testes máximos ou de treino de intensidade elevada.',{b:true,c:lv&&!x.pqAuth?[176,48,44]:[35,35,35]});
  if(lv&&!x.pqAuth)(x.pq||[]).forEach((v,i)=>{if(v)P(`P${i+1}: ${PQX[i].porque}`,{fs:8.5})});
  if((x.pq||[]).some(Boolean)){const fs=x.pqfu||[];
    if(fs.length){y+=1;T(['Seguimento (págs. 2–3)','Condição','Resposta'],fs.map(k=>[k,fuTxt(k)[0]+': '+fuTxt(k)[1],'Sim']),{0:{cellWidth:16,halign:'center'},2:{cellWidth:20,halign:'center'}});P('Com resposta Sim no seguimento, o PAR-Q+ indica completar o ePARmed-X+ (eparmedx.com) e/ou obter orientação médica antes de aumentar a atividade.',{fs:8.5})}
    else P(x.pqfuOk?'Perguntas de seguimento (págs. 2–3) feitas, todas com resposta Não: pode aumentar a atividade, começando devagar e de forma gradual.':'Perguntas de seguimento (págs. 2–3) não registadas.',{fs:8.5})}
  if(x.pqAdiar&&(x.pqAdiar.doente||x.pqAdiar.grav))P('Adiar o aumento de atividade: '+[x.pqAdiar.doente&&'doença temporária',x.pqAdiar.grav&&'gravidez (falar com o médico/obstetra; ePARmed-X+)'].filter(Boolean).join('; ')+'.',{fs:8.5,b:true})
  y+=2;
  {const Z=saudeResumo(x.saude);if(Z){H('Ficha de saúde (documentos médicos apresentados)');
    T(['Documento','Data','Médico / entidade','Aptidão'],Z.D.map(d=>[d.tipo,dPT(d.data||d.importado),d.autor||'–',d.aptidao||'–']));
    [['Condições',Z.diag],['Medicação atual',Z.med],['Restrições ao exercício',Z.rest],['Alergias',Z.alerg],['Cirurgias',Z.cir],['Valores (documento mais recente)',Z.val.map(t=>({t}))],['Recomendações do médico',Z.rec.map(t=>({t}))]].forEach(([l,a])=>{if(a.length)P(l+': '+a.map(z=>z.t).join('; '),{fs:8.5})});
    const C=[...Z.cond,...Z.meds].map(k=>SRULE[k]).filter(Boolean);if(C.length){P('Considerações para o treino (orientação geral, a confirmar pelo médico):',{b:true,fs:8.5});C.forEach(t=>P('•  '+t,{fs:8.5}))}
    P('Informação transcrita dos documentos apresentados pelo cliente; não constitui interpretação clínica.',{fs:7.5,c:[120,120,120]});y+=2}}
  if(x.externa){const E=x.externa,v=(k,u)=>E[k]!=null?f1(E[k])+u:'–';H('Pesagem externa ('+[E.aparelho,E.origem].filter(Boolean).join(' · ')+(E.data?', '+dPT(E.data):'')+')');
    T(['Peso','% massa gorda','Massa gorda','Massa magra','M. muscular esquelética','Gordura visceral','Água'],[[v('peso',' kg'),v('mg','%'),v('mgKg',' kg'),v('mm',' kg'),v('smm',' kg'),E.visc!=null?String(Math.round(E.visc)):'–',E.agua!=null?f1(E.agua)+'%':E.aguaL!=null?f1(E.aguaL)+' L':'–']]);
    P('Método diferente das pregas cutâneas: comparar só com pesagens do mesmo aparelho e nas mesmas condições (Kyle et al., 2004, ESPEN).',{fs:7.5,c:[120,120,120]});y+=2}
  if(x.dist)P(distNota(x),{fs:8.5,b:true});
  // 3 antropometria
  H('Antropometria e composição corporal');
  const rows=[
    ['Peso',x.peso!=null?f1(x.peso)+' kg':'–','',''],
    ['Altura',x.altura!=null?f0(x.altura)+' cm':'–','',''],
    ['Índice de massa corporal (IMC)',x.imc!=null?f1(x.imc)+' kg/m²':'–',x.imc!=null?cls.imc(x.imc)[1]:'–','OMS: <18,5 baixo peso; 18,5–24,9 normal; 25–29,9 pré-obesidade; >=30 obesidade'],
    ['Perímetro da cintura',x.cintura?f1(x.cintura)+' cm':'–',x.cintura?cls.cin(x.cintura,x.sexo)[1]:'–',fem?'OMS/IDF (M): <80 sem risco; 80–87,9 aumentado; >=88 muito aumentado':'OMS/IDF (H): <94 sem risco; 94–101,9 aumentado; >=102 muito aumentado'],
    ['Perímetro da anca',x.anca?f1(x.anca)+' cm':'–','',''],
    ['Relação cintura/altura',x.rca?x.rca.toFixed(2).replace('.',','):'–',x.rca?cls.rca(x.rca)[1]:'–','Ashwell (2012): <0,50 saudável; 0,50–0,59 aumentado; >=0,60 elevado'],
    ['Relação cintura/anca',x.rcq?x.rcq.toFixed(2).replace('.',','):'–',x.rcq?cls.rcq(x.rcq,x.sexo)[1]:'–',fem?'OMS (M): >=0,85 risco aumentado':'OMS (H): >=0,90 risco aumentado'],
    ['Massa gorda',x.mg!=null?f1(x.mg)+' % ('+f1(x.mgKg)+' kg)':'–',x.mg!=null?cls.mg(x.mg,x.sexo)[1]:'–',fem?'ACE (M): atleta 14–20; fitness 21–24; aceitável 25–31; >=32 elevada':'ACE (H): atleta 6–13; fitness 14–17; aceitável 18–24; >=25 elevada'],
    ['Massa magra',x.mm!=null?f1(x.mm)+' kg':'–','',''],
    ...(x.ffmi!=null?[['Índice de massa magra (FFMI)',f1(x.ffmi)+' kg/m²',cls.ffmi(x.ffmi,x.sexo)[1],fem?'Baixo <15 (ESPEN 2015); mediana 15,4 (Schutz 2002)':'Baixo <17 (ESPEN 2015); mediana 18,9 (Schutz 2002)']]:[]),
    ...(x.rfm!=null?[['%MG pela cintura (RFM)',f1(x.rfm)+' %',cls.mg(x.rfm,x.sexo)[1],'Woolcott & Bergman (2018): estimativa com altura e cintura']]:[]),
    ['Metabolismo basal',x.tmb?f0(x.tmb)+' kcal/dia':'–','',x.eq?'Equação de '+x.eq:''],
    ['Gasto energético diário estimado',x.get?f0(x.get)+' kcal/dia':'–','',x.ativ?'Metabolismo basal × fator de atividade '+String(x.ativ).replace('.',','):''],
    ['Tensão arterial em repouso',x.pas||x.pad?`${x.pas??'–'}/${x.pad??'–'} mmHg`:'–',x.bp?x.bp.lab:'–','ESH 2023: ótima <120/80; normal 120–129/80–84; normal-alta 130–139/85–89; HTA grau 1 140–159/90–99; grau 2 160–179/100–109; grau 3 >=180/110'],
    ['FC de repouso',x.fcr?f0(x.fcr)+' bpm':'–',x.fcr?fcCls(x.fcr)[1]:'–','60–100 bpm (valores abaixo de 60 são comuns em pessoas treinadas)'],
    ...[['Perímetro do braço (relaxado)','braco'],['Perímetro do tórax','torax'],['Perímetro da coxa média','coxa'],['Perímetro do gémeo','gemeo']].filter(([,k])=>x.per&&x.per[k]!=null).map(([l,k])=>[l,f1(x.per[k])+' cm','','Lado direito'])];
  T(['Parâmetro','Valor','Classificação','Critério de referência'],rows,{0:{cellWidth:44},1:{cellWidth:30},2:{cellWidth:32}});
  P('Método de composição corporal: '+(MET[x.met]||'–'),{fs:8.5});
  if(x.met!=='bio'&&x.met!=='rfm'&&x.campos){const ss=sitesDe(x.met,x.sexo);const pr=ss.map(k=>[PNOME[k],x.campos['p_'+k]?String(x.campos['p_'+k]).replace('.',',')+' mm':'–']);
    const tot=ss.reduce((a,k)=>a+(parseFloat(x.campos['p_'+k])||0),0);pr.push(['Soma',f1(tot)+' mm']);
    T(['Prega cutânea','Medida'],pr,{0:{cellWidth:60}})}
  if(x.zonas&&x.zonas.length){P(`Zonas de frequência cardíaca para prescrição do treino aeróbio. FC máxima estimada: ${x.fcmax} bpm (Tanaka, 2001). ${x.zMet||''}`,{fs:8.5});
    T(['Zona','Intensidade','Uso no treino','Intervalo de FC'],x.zonas.map(z=>[z.id,z.nome,z.uso,`${z.lo}–${z.hi} bpm`]),{0:{cellWidth:14,halign:'center'},1:{cellWidth:34},3:{cellWidth:32}})}
  // 4 testes
  H('Testes de aptidão física');
  const tt=x.testes&&x.testes.all||[];
  if(!tt.length)P(lv===3&&!x.pqAuth?'Não realizados: aguarda avaliação médica (ver triagem PAR-Q+).':'Não foram realizados testes de aptidão física nesta avaliação.');
  else{
    T(['Área','Teste','Resultado','Classificação','Valor de referência'],tt.map(t=>[t.cat||'',t.nome,t.val,t.lab,t.exp||'']),{0:{cellWidth:30},1:{cellWidth:42},2:{cellWidth:26},3:{cellWidth:28}});
    if(x.testes.avg!=null)P(`Índice global de aptidão física: ${f1(x.testes.avg)} em 5 (${x.testes.lab}). Por área: ${x.testes.cats.map(c=>`${c.nome} ${f1(c.avg)}`).join('; ')}. Escala: 1 fraco, 2 razoável, 3 bom/normal, 4 muito bom, 5 excelente.`,{fs:8.5});
  }
  // 5 recomendações
  const ant=LIST.filter(z=>String(z.nome).toLowerCase()===String(x.nome).toLowerCase()&&z.data<x.data).sort((u,v)=>u.data<v.data?1:-1)[0];
  if(ant){H('Evolução desde a avaliação anterior');
    const rw=(l,k,u,dig,inv)=>{const a0=typeof k==='function'?k(ant):ant[k],a1=typeof k==='function'?k(x):x[k];if(a0==null&&a1==null)return null;const fm=v=>v==null||v===''?'–':(dig?f1(+v):f0(+v))+u;
      const d=a0!=null&&a1!=null&&a0!==''&&a1!==''?(+a1)-(+a0):null;return[l,fm(a0),fm(a1),d==null?'–':(d>0?'+':'')+(dig?f1(d):f0(d))+u]};
    const lin=[rw('Peso','peso',' kg',1),rw('IMC','imc','',1),rw('% massa gorda','mg',' %',1),rw('Massa magra','mm',' kg',1),rw('Perímetro da cintura','cintura',' cm',1),
      rw('Tensão sistólica','pas',' mmHg',0),rw('Tensão diastólica','pad',' mmHg',0),rw('FC de repouso','fcr',' bpm',0),rw('Braço',z=>z.per&&z.per.braco,' cm',1),rw('Tórax',z=>z.per&&z.per.torax,' cm',1),rw('Coxa média',z=>z.per&&z.per.coxa,' cm',1),rw('Gémeo',z=>z.per&&z.per.gemeo,' cm',1),rw('Índice de aptidão (1–5)',z=>z.testes&&z.testes.avg,'',1)].filter(Boolean);
    T(['Parâmetro',`Anterior (${dPT(ant.data)})`,`Atual (${dPT(x.data)})`,'Variação'],lin,{0:{cellWidth:56}});}
  try{posPDFTec(x,H,P,T)}catch(e){}
  try{ohsPDFTec(x,H,P,T)}catch(e){}
  try{cmPDFTec(x,H,P,T)}catch(e){}
  try{sarcPDFTec(x,H,P,T)}catch(e){}
  try{smPDFTec(x,P)}catch(e){}
  if(x.fotos&&Object.keys(x.fotos).length)P(`Fotografias de progresso registadas (${Object.keys(x.fotos).length}), com autorização do cliente; não incluídas neste relatório por privacidade.`,{fs:8.5,c:[90,90,90]});
  if(x.obs){H('Observações do avaliador');P(x.obs);y+=2}
  const sp=supPDF(x);if(sp){H('Suplementação (orientação geral)');
    if(sp.estado==='bloq')P('Sem sugestões: a triagem indica avaliação por médico ou nutricionista antes de tomar suplementos. Motivos: '+sp.mot.join('; ')+'.');
    else{const l=sp.itens.filter(q=>q.st!=='no');if(l.length)T(['Suplemento','Estado','Dose','Quando','Atenção'],l.map(q=>[q.nome,STAG[q.st],q.dose,q.quando||'–',q.cuidado||'–']),{0:{cellWidth:28},1:{cellWidth:25},2:{cellWidth:38}});else P('Sem necessidade de suplementos nesta avaliação.');
      const rf=[...new Set(l.flatMap(q=>q.refs))].map(k=>SREF[k]&&SREF[k][0]).filter(Boolean);if(rf.length)P('Fontes: '+rf.join('; ')+'.',{fs:8})}
    P(SNOTA,{fs:8,c:[90,90,90]});y+=2}
  H('Conclusões e prioridades de intervenção');
  (x.prio&&x.prio.length?x.prio:['Sem prioridades registadas nesta avaliação.']).forEach((t,i)=>P(`${i+1}. ${t}`));
  y+=2;
  // 6 metodologia
  if(x.vida){H('Estilo de vida (IPAQ versão curta e sono)');const v=x.vida,rows=[];
    if(v.cat)rows.push(['Atividade física (IPAQ)',`${v.cat} · ${f0(v.met)} MET-min/semana`,'IPAQ: Baixo / Moderado / Elevado'],['Equivalente moderado',`${f0(v.oms)} min/semana`,'OMS: 150–300 min/semana']);
    if(v.sit!=null)rows.push(['Tempo sentado',`${f1(v.sit)} h/dia`,'OMS: reduzir e interromper']);
    if(v.sono!=null)rows.push(['Sono habitual',`${f1(v.sono)} h/noite`,`Recomendado ${v.sonoRec[0]}–${v.sonoRec[1]} h (NSF)`]);
    T(['Parâmetro','Resultado','Referência'],rows)}
  H('Metodologia e referências');
  ['Triagem: Physical Activity Readiness Questionnaire for Everyone (PAR-Q+), versão 2025 (PAR-Q+ Collaboration, 01-11-2024), com perguntas de seguimento; com Sim no seguimento, ePARmed-X+.',
   'Treino de força: ACSM Position Stand (2026), Resistance Training Prescription for Muscle Function, Hypertrophy, and Physical Performance in Healthy Adults, Med Sci Sports Exerc 58(4):851–872, doi:10.1249/MSS.0000000000003897. Atividade física: OMS (2020).',
   'Atividade física: IPAQ versão curta (Craig et al., 2003; protocolo de pontuação IPAQ, 2005). Sono: National Sleep Foundation (Hirshkowitz et al., 2015).',
   'IMC e relação cintura/anca: Organização Mundial da Saúde. Perímetro da cintura: pontos de corte OMS/IDF para populações europeias, medido no ponto médio entre a última costela e a crista ilíaca.',
   'Relação cintura/altura: Ashwell, Gunn & Gibson (2012), Obesity Reviews. Classificação de %MG: American Council on Exercise (ACE).',
   'Composição corporal: Jackson & Pollock (1978, 1980); Siri (1961). Metabolismo basal: Mifflin-St Jeor (1990) ou Katch-McArdle (com massa magra conhecida).',
   'VO2máx estimado: teste de Cooper (1968) ou caminhada de Rockport, Kline et al. (1987); classificação pelos percentis do Cooper Institute.',
   'Tensão arterial: classificação da European Society of Hypertension (ESH, 2023); medição sentado após 5 min de repouso, média de 2 leituras. Critério de encaminhamento PAR-Q+: >=160/90 mmHg em repouso.',
   'FC máxima: Tanaka, Monahan & Seals (2001), 208 - 0,7 × idade. Zonas pela reserva de FC (Karvonen) quando a FC de repouso é conhecida.',
   'Força de preensão: Dodds et al. (2014), PLoS ONE (centis por idade e sexo); força baixa pelo critério EWGSOP2 (<27 kg homens, <16 kg mulheres). Mobilidade: Functional Movement Screen (Cook et al.), agachamento profundo e mobilidade do ombro, e mapa articular por articulação.',
   'Flexões e sit-and-reach: normas CSEP (Canadian Physical Activity, Fitness & Lifestyle Approach). Senior Fitness Test: Rikli & Jones (1999, 2013). Apoio unipodal: Springer et al. (2007). 1RM estimado: Brzycki (1993).'
  ].forEach(t=>P('• '+t,{fs:8}));
  y+=2;
  P('Nota: este relatório resulta de uma avaliação da aptidão física feita por um técnico de exercício físico, com métodos de campo validados. Os valores são estimativas e não constituem diagnóstico médico. Qualquer decisão clínica cabe ao médico assistente.',{fs:8,c:[90,90,90]});
  H('Consentimento informado (RGPD)');
  const c=x.cons||{};
  T(['Declaração do cliente','Resposta'],[['Autoriza o tratamento dos seus dados pessoais e de saúde para prescrição e acompanhamento do treino (RGPD, art. 9.º, n.º 2, al. a)).',c.dados?'Autorizado':'Não registado'],
    ['Declara que as respostas são verdadeiras e que participa nos testes de forma voluntária.',c.verdade?'Confirmado':'Não registado'],
    ...(c.sup?[['Autoriza o uso das respostas de saúde e alimentação para orientação de suplementação.','Autorizado']]:[]),
    ['Autoriza a partilha deste relatório com o seu médico ou outro profissional de saúde.',c.partilha?'Autorizado':'Não autorizado']],{1:{cellWidth:30,halign:'center'}});
  room(34);y+=4;
  if(x.assin){try{doc.addImage(x.assin,'PNG',PW-M-70,y,70,70*170/600,undefined,'FAST')}catch(e){}}
  y+=22;doc.setDrawColor(120,120,120);doc.setLineWidth(.3);doc.line(M,y,M+75,y);doc.line(PW-M-70,y,PW-M,y);
  doc.setFont('helvetica','normal');doc.setFontSize(8.5);doc.setTextColor(60,60,60);doc.text('Luís Pereira, Técnico de Exercício Físico',M,y+4.5);doc.text('TPTEF n.º 142569 (IPDJ)',M,y+8.5);
  doc.text(W('Cliente: '+x.nome),PW-M-70,y+4.5);doc.text('Data: '+dPT(x.data),PW-M-70,y+8.5);
  // rodapé
  const n=doc.getNumberOfPages(),hoje=new Date().toLocaleDateString('pt-PT');
  for(let i=1;i<=n;i++){doc.setPage(i);doc.setFont('helvetica','normal');doc.setDrawColor(...G);doc.setLineWidth(.3);doc.line(M,287,PW-M,287);doc.setFontSize(7.5);doc.setTextColor(120,120,120);
    doc.text(W(`Relatório de avaliação física · ${x.nome} · ${dPT(x.data)} · Gerado em ${hoje}`),M,291);doc.text(`Página ${i} de ${n}`,PW-M,291,{align:'right'})}
  if(ret)return doc;
  await guardarPDF(dl,doc,nomeF('Avaliacao',x));

}
async function prepPDF(){
  const dl=await window.claude?.use?.('downloads');
  if(!dl){say('Neste ecrã não é possível descarregar ficheiros. Abre a app no claude.ai.');return null}
  try{await getLibs()}catch(e){say('Sem ligação para gerar o PDF. Verifica a internet e tenta de novo.');return null}
  return dl}
const nomeF=(pre,x)=>`${pre} ${x.nome} ${x.data}`.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z0-9 _.-]/g,'').trim().replace(/\s+/g,'_')+'.pdf';
async function guardarPDF(dl,doc,nome){
  try{await dl.save({filename:nome,data:doc.output('blob')});say('PDF guardado.')}
  catch(e){say(e&&e.code==='declined'?'Descarga cancelada.':e&&e.code==='rate_limited'?'Já há uma descarga a decorrer. Tenta daqui a pouco.':e&&e.code==='host_unavailable'?'Esta app não guarda ficheiros. Abre no navegador ou no computador.':'Não foi possível guardar o PDF.')}}
const AMIG={ok:['Dentro do recomendado',[63,166,107]],warn:['A melhorar',[217,166,46]],bad:['Prioridade',[217,83,79]]};
async function gerarPDFCliente(x,ret){
  if(!ret)say('A preparar o PDF do cliente…');
  const dl=ret?1:await prepPDF();if(!dl)return;
  const {jsPDF}=window.jspdf,doc=new jsPDF({unit:'mm',format:'a4'});
  const G=[184,149,94],K=[20,20,20],M=15,PW=210,CW=PW-2*M;let y=0;const fem=x.sexo==='f',nome1=String(x.nome).split(' ')[0];
  {// capa
   doc.setFillColor(11,11,12);doc.rect(0,0,PW,297,'F');const lg=LOGOPDF();
   if(lg){try{doc.addImage(lg,'PNG',PW/2-27,62,54,54,undefined,'FAST')}catch(e){}}
   doc.setDrawColor(...G);doc.setLineWidth(.25);doc.line(PW/2-30,132,PW/2+30,132);
   doc.setFont('times','normal');doc.setFontSize(30);doc.setTextColor(242,238,230);doc.text(W('Relatório de'),PW/2,152,{align:'center'});
   doc.setFont('times','italic');doc.setFontSize(30);doc.setTextColor(227,203,147);doc.text(W('Avaliação Física'),PW/2,166,{align:'center'});
   doc.setFont('helvetica','normal');doc.setFontSize(8.5);doc.setTextColor(157,151,139);doc.setCharSpace(1.2);doc.text(W('PREPARADO PARA'),PW/2,188,{align:'center'});doc.setCharSpace(0);
   doc.setFont('times','normal');doc.setFontSize(20);doc.setTextColor(242,238,230);doc.text(W(String(x.nome)),PW/2,198,{align:'center'});
   doc.setFont('helvetica','normal');doc.setFontSize(10);doc.setTextColor(...G);doc.text(W(dPT(x.data)),PW/2,206,{align:'center'});
   doc.setDrawColor(...G);doc.line(PW/2-30,250,PW/2+30,250);doc.setFontSize(8);doc.setTextColor(157,151,139);doc.setCharSpace(.8);
   doc.text(W('LUÍS PEREIRA · PERSONAL TRAINER'),PW/2,258,{align:'center'});doc.setCharSpace(0);doc.text(W('Torres Vedras'),PW/2,263,{align:'center'});
   doc.addPage()}
  doc.setFillColor(...K);doc.rect(0,0,PW,44,'F');
  {const lg=LOGOPDF();if(lg){try{doc.addImage(lg,'PNG',M,9,14,14,undefined,'FAST')}catch(e){}}else{doc.setDrawColor(...G);doc.setLineWidth(.6);doc.rect(M,9,14,14);doc.setFont('helvetica','bold');doc.setFontSize(13);doc.setTextColor(...G);doc.text('LP',M+7,18.3,{align:'center'})}}
  doc.setDrawColor(...G);doc.setLineWidth(.3);doc.line(0,44,PW,44);doc.setFont('helvetica','bold');
  doc.setTextColor(255,255,255);doc.setFontSize(11);doc.text('LUÍS',M+19,14.5);doc.setTextColor(...G);doc.text('PEREIRA',M+19+doc.getTextWidth('LUÍS '),14.5);
  doc.setFont('helvetica','normal');doc.setFontSize(7.5);doc.setTextColor(220,214,200);doc.text('PERSONAL TRAINER',M+19,19.5);
  doc.setFont('times','normal');doc.setFontSize(24);doc.setTextColor(255,255,255);doc.text(W(`Olá, ${nome1}!`),M,36);
  doc.setFont('helvetica','normal');doc.setFontSize(10);doc.setTextColor(...G);doc.text(W('O teu relatório de avaliação · '+dPT(x.data)),PW-M,36,{align:'right'});
  y=54;
  if(x.obj){doc.setFont('helvetica','normal');doc.setFontSize(10);doc.setTextColor(90,90,90);doc.text(W('O teu objetivo: '+x.obj),M,y-2);y+=4}
  const room=h=>{if(y+h>280){doc.addPage();y=18}};
  const H=t=>{y+=5;room(16);doc.setFont('times','bold');doc.setFontSize(16);doc.setTextColor(...K);doc.text(W(t),M,y);doc.setDrawColor(...G);doc.setLineWidth(.3);doc.line(M,y+2,M+18,y+2);y+=7};
  const P=(t,o={})=>{doc.setFont('helvetica',o.b?'bold':'normal');doc.setFontSize(o.fs||10);doc.setTextColor(...(o.c||[50,50,50]));const L=doc.splitTextToSize(W(t),o.w||CW);room(L.length*4.8+1);doc.text(L,o.x||M,y+3.5);y+=L.length*4.8+1.5};
  if(x.pqL===3&&!x.pqAuth){doc.setFillColor(253,236,234);doc.setDrawColor(217,83,79);doc.roundedRect(M,y,CW,16,2,2,'FD');doc.setFont('helvetica','bold');doc.setFontSize(10);doc.setTextColor(176,48,44);
    doc.text(doc.splitTextToSize(W('Antes de começarmos os testes de esforço e o treino, precisas da autorização do teu médico. Assim que a tiveres, avançamos com toda a segurança.'),CW-8),M+4,y+6);y+=22}
  // cartões
  H('Onde estás hoje');
  const cards=[['Peso',x.peso!=null?f1(x.peso)+' kg':'–',null],['% massa gorda',x.mg!=null?f1(x.mg)+'%':'–',x.mg!=null?cls.mg(x.mg,x.sexo)[0]:null],['Cintura',x.cintura?f1(x.cintura)+' cm':'–',x.cintura?cls.cin(x.cintura,x.sexo)[0]:null],['Aptidão física',x.testes&&x.testes.avg!=null?f1(x.testes.avg)+' / 5':'–',x.testes&&x.testes.avg!=null?dotC(Math.round(x.testes.avg)):null]];
  const cw=(CW-9)/4;cards.forEach(([l,v,k],i)=>{const cx0=M+i*(cw+3);doc.setFillColor(248,245,239);doc.roundedRect(cx0,y,cw,26,2,2,'F');
    if(k){doc.setFillColor(...AMIG[k][1]);doc.rect(cx0,y+23,cw,3,'F')}
    doc.setFont('helvetica','normal');doc.setFontSize(8.5);doc.setTextColor(100,100,100);doc.text(W(l),cx0+4,y+6);
    doc.setFont('helvetica','bold');doc.setFontSize(15);doc.setTextColor(...K);doc.text(W(v),cx0+4,y+15);
    if(k){doc.setFont('helvetica','normal');doc.setFontSize(7.5);doc.setTextColor(...AMIG[k][1]);doc.text(W(AMIG[k][0]),cx0+4,y+20.5)}});
  y+=32;
  
  if(x.vida&&(x.vida.cat||x.vida.sono!=null)){const v=x.vida;P([v.cat&&`Atividade semanal: ${f0(v.oms)} min (meta da OMS: 150–300)`,v.sono!=null&&`sono: ${f1(v.sono)} h (recomendado ${v.sonoRec[0]}–${v.sonoRec[1]} h)`].filter(Boolean).join(' · ')+'.',{fs:9.5,c:[90,90,90]});y+=2}
  // resultados simples
  const lin=[];
  if(x.imc!=null)lin.push(['Índice de massa corporal',f1(x.imc),cls.imc(x.imc)[0],cls.imc(x.imc)[1]]);
  if(x.mg!=null&&(x.mm==null||x.mgKg==null))lin.push(['Massa gorda / massa magra',`${f1(x.mgKg)} kg / ${f1(x.mm)} kg`,cls.mg(x.mg,x.sexo)[0],cls.mg(x.mg,x.sexo)[1]]);
  if(x.rca)lin.push(['Cintura em relação à altura',x.rca.toFixed(2).replace('.',','),cls.rca(x.rca)[0],x.rca<.5?'A cintura está abaixo de metade da altura':'A cintura está acima de metade da altura']);
  if(x.bp)lin.push(['Tensão arterial',`${x.pas??'–'}/${x.pad??'–'} mmHg`,x.bp.dot,x.bp.lab]);
  (x.testes&&x.testes.all||[]).filter(t=>t.score!=null).forEach(t=>lin.push([t.nome,t.val,dotC(t.score),t.lab]));
  if(x.dist&&(x.dist.ids||[]).length)lin.push(['Como foi medido','Em casa',null,'Medidas e testes feitos por ti. Comparamos só com avaliações feitas da mesma forma']);
  if(lin.length){H('Os teus resultados');
    doc.autoTable({startY:y,head:[['Medida','Hoje','Como está','Detalhe']],body:lin.map(([a,b,k,d])=>[W(a),W(b),k?AMIG[k][0]:'',W(d)]),theme:'plain',margin:{left:M,right:M},
      styles:{font:'helvetica',fontSize:9,cellPadding:2.2,textColor:[40,40,40]},headStyles:{textColor:[154,122,63],fontStyle:'bold',lineWidth:{bottom:.4},lineColor:G},
      bodyStyles:{lineWidth:{bottom:.1},lineColor:[230,224,212]},columnStyles:{0:{cellWidth:58},1:{cellWidth:32},2:{cellWidth:38,fontStyle:'bold'}},
      didParseCell:d=>{if(d.section==='body'&&d.column.index===2){const k=lin[d.row.index][2];if(k)d.cell.styles.textColor=AMIG[k][1]}}});
    y=doc.lastAutoTable.finalY+6}
  try{compPDFCli(x,{doc,H,P,room,M,CW,get y(){return y},set y(v){y=v}})}catch(e){}
  // radar
  {const cs=x.testes&&x.testes.cats||[];if(cs.length>=3){H('O teu perfil de aptidão');room(70);const cx=M+38,cy=y+32,R0=26,nn=cs.length;
    const pt=(i,v)=>{const a=-Math.PI/2+2*Math.PI*i/nn,rr=R0*v/5;return[cx+rr*Math.cos(a),cy+rr*Math.sin(a)]};
    for(let k=1;k<=5;k++){doc.setDrawColor(...(k===3?[200,185,150]:[228,222,210]));doc.setLineWidth(k===3?.35:.2);const ps=cs.map((_,i)=>pt(i,k));ps.forEach((q,i)=>{const w=ps[(i+1)%nn];doc.line(q[0],q[1],w[0],w[1])})}
    const pp=cs.map((q,i)=>pt(i,Math.max(0,Math.min(5,q.avg))));doc.setFillColor(240,229,205);doc.setDrawColor(...G);doc.setLineWidth(.7);
    doc.lines(pp.slice(1).map((q,i)=>[q[0]-pp[i][0],q[1]-pp[i][1]]),pp[0][0],pp[0][1],[1,1],'FD',true);
    doc.setFillColor(...G);pp.forEach(q=>doc.circle(q[0],q[1],.8,'F'));
    doc.setFont('helvetica','normal');doc.setFontSize(7.5);doc.setTextColor(90,90,90);cs.forEach((q,i)=>{const [lx,ly]=pt(i,6.3);doc.text(W(CATN[q.id]||q.nome),lx,ly+1,{align:Math.abs(lx-cx)<3?'center':lx>cx?'left':'right'})});
    let ty=y+8;cs.forEach(q=>{doc.setFont('helvetica','bold');doc.setFontSize(9.5);doc.setTextColor(...K);doc.text(W(CATN[q.id]||q.nome),M+90,ty);doc.setFont('helvetica','normal');doc.setTextColor(...AMIG[dotC(Math.round(q.avg))][1]);doc.text(W(`${f1(q.avg)} / 5 · ${LBL[Math.round(q.avg)]}`),M+128,ty);ty+=7});
    doc.setFontSize(7.5);doc.setTextColor(120,120,120);doc.text(W('A linha mais escura marca o nível "Bom" (3) para a tua idade e sexo.'),M+90,ty+1);y+=66}}
  // evolução
  const S=(()=>{const k=String(x.nome).toLowerCase(),m=new Map();LIST.filter(z=>String(z.nome).toLowerCase()===k&&z.data<=x.data).forEach(z=>m.set(z.data,z));m.set(x.data,x);return [...m.values()].sort((a,b)=>a.data<b.data?-1:1).slice(-8)})();
  if(S.length>=2){H('A tua evolução');room(48);const gw=(CW-6)/2,gh=34;let i=0;
    EVO.forEach(([l,k,u,inv])=>{const pts=S.map(z=>({d:z.data,v:typeof k==='function'?k(z):z[k]})).filter(q=>q.v!=null&&isFinite(q.v));if(pts.length<2)return;
      if(i&&i%2===0){y+=gh+8;room(gh+8)}const x0=M+(i%2)*(gw+6);i++;
      doc.setFillColor(248,245,239);doc.roundedRect(x0,y,gw,gh,2,2,'F');doc.setFont('helvetica','bold');doc.setFontSize(9);doc.setTextColor(...K);doc.text(W(l),x0+4,y+6);
      const dv=pts.at(-1).v-pts[0].v,good=inv?dv<0:dv>0;doc.setTextColor(...(Math.abs(dv)<1e-9?[120,120,120]:good?[63,166,107]:[217,83,79]));doc.text(W(`${dv>0?'+':''}${f1(dv)}${u}`),x0+gw-4,y+6,{align:'right'});
      const vs=pts.map(q=>q.v),mn=Math.min(...vs),mx=Math.max(...vs),rg=mx-mn||1,px=x0+8,pw=gw-16,py=y+11,ph=gh-19;
      const X=j=>px+pw*j/(pts.length-1),Yv=v=>py+ph-ph*(v-mn)/rg;
      doc.setDrawColor(...G);doc.setLineWidth(.7);for(let j=1;j<pts.length;j++)doc.line(X(j-1),Yv(pts[j-1].v),X(j),Yv(pts[j].v));
      doc.setFillColor(...G);pts.forEach((q,j)=>doc.circle(X(j),Yv(q.v),.9,'F'));
      doc.setFont('helvetica','normal');doc.setFontSize(7);doc.setTextColor(110,110,110);
      doc.text(W(`${f1(pts[0].v)}${u}`),px,y+gh-2.5);doc.text(W(`${f1(pts.at(-1).v)}${u}`),px+pw,y+gh-2.5,{align:'right'});
      doc.text(dPT(pts[0].d),px+pw/2,y+gh-2.5,{align:'center'});});
    y+=gh+8}
  // fotos
  if(x.fotos&&Object.keys(x.fotos).length&&x.cons&&x.cons.fotos){
    const antF=LIST.filter(z=>String(z.nome).toLowerCase()===String(x.nome).toLowerCase()&&z.data<x.data&&z.fotos&&Object.keys(z.fotos).length).sort((u,v)=>u.data<v.data?1:-1)[0];
    const poses=POSES.filter(([k])=>x.fotos[k]);const imgs=[];
    for(const [k,l] of poses){imgs.push([l,antF&&antF.fotos[k]?await fotoData(antF.fotos[k]):null,await fotoData(x.fotos[k])])}
    if(imgs.some(q=>q[2])){{const c0=imgs.length,w0=(CW-(c0-1)*4)/c0;room((antF?w0*4/3/2+2:w0*4/3)+26)}H(antF?`As tuas fotos: ${dPT(antF.data)} e hoje`:'As tuas fotos de hoje');const cols=imgs.length,cw2=(CW-(cols-1)*4)/cols;const ih=antF?cw2*4/3/2+2:cw2*4/3;room(ih+12);
      imgs.forEach(([l,a,b],q)=>{const x0=M+q*(cw2+4);doc.setFont('helvetica','bold');doc.setFontSize(9);doc.setTextColor(...K);doc.text(W(l),x0,y+3);
        try{if(antF){const w2=(cw2-2)/2,h2=w2*4/3;if(a)doc.addImage(a,'JPEG',x0,y+5,w2,h2);if(b)doc.addImage(b,'JPEG',x0+w2+2,y+5,w2,h2)}else if(b)doc.addImage(b,'JPEG',x0,y+5,cw2,cw2*4/3)}catch(e){}});
      y+=ih+10}}
  try{await posPDFCli(x,{doc,H,P,room,M,CW,get y(){return y},set y(v){y=v}})}catch(e){}
  try{ohsPDFCli(x,{doc,H,P,room,M,CW,get y(){return y},set y(v){y=v}})}catch(e){}
  try{cmPDFCli(x,{doc,H,P,room,M,CW,get y(){return y},set y(v){y=v}})}catch(e){}
  try{sarcPDFCli(x,{doc,H,P,room,M,CW,get y(){return y},set y(v){y=v}})}catch(e){}
  // metas
  if(x.meta&&(x.meta.txt||x.meta.pct!=null||x.meta.hab)){const m=x.meta,fm=v=>Number(v).toLocaleString('pt-PT',{maximumFractionDigits:m.dec,minimumFractionDigits:m.dec});H('A tua meta pessoal');if(m.txt)P(`"${m.txt}"`);
    if(m.pct!=null)P(`${m.lab}: início ${fm(m.ini.v)} ${m.un} (${dPT(m.ini.d)}) · hoje ${fm(m.cur)} ${m.un} · meta ${fm(m.alvo)} ${m.un}${m.data?' até '+dPT(m.data):''}. Progresso: ${Math.max(0,m.pct)}%${m.estado?' · '+m.estado:''}.`);
    if(m.prevista&&m.cls!=='down')P(`Ao ritmo atual, a meta chega por volta de ${dPT(m.prevista)}.`);if(m.hab)P(`Hábito combinado: ${m.hab}${m.ades!=null?' · cumprido: '+ADES[m.ades].toLowerCase():''}.`);if(m.msg)P(m.msg)}
  H(`As tuas metas até ${dPT(x.reav||addDays(x.data,56))}`);
  (x.metas&&x.metas.length?x.metas:metas(x)).forEach(t=>P('•  '+t));
  if(x.previsao){y+=1;P('Previsão: '+x.previsao,{fs:9.5,c:[154,122,63]})}
  y+=2;
  H('O que vamos trabalhar');
  (x.prio||[]).filter(t=>!/^PARAR|^Pedir autoriza|^Autorização médica/.test(t)).map(t=>t.replace(/^Referência OMS:/,'Recomendação da OMS:')).forEach(t=>P('•  '+t));
  if(x.zonas&&x.zonas.length){H('As tuas zonas de treino (frequência cardíaca)');
    doc.autoTable({startY:y,head:[['Zona','Para quê','Batimentos']],body:x.zonas.map(z=>[z.id+' · '+W(z.nome),W(z.uso),`${z.lo}–${z.hi} bpm`]),theme:'plain',margin:{left:M,right:M},
      styles:{font:'helvetica',fontSize:9,cellPadding:2},headStyles:{textColor:[154,122,63],fontStyle:'bold'},bodyStyles:{lineWidth:{bottom:.1},lineColor:[230,224,212]},columnStyles:{0:{cellWidth:48,fontStyle:'bold'},2:{cellWidth:30}}});
    y=doc.lastAutoTable.finalY+6}
  const sp=supPDF(x);if(sp){H('Suplementação');
    if(sp.estado==='bloq')P(SMSG);
    else{const l=sp.itens.filter(q=>q.st!=='no');if(!l.length)P('Neste momento não precisas de suplementos. Alimentação, sono e treino chegam.');
      else{room(30);doc.autoTable({startY:y,head:[['Suplemento','Dose','Quando']],body:l.map(q=>[W(q.nome+(q.st==='opt'?' (opcional)':q.st==='val'?' (falar com o médico)':'')),W(q.dose),W(q.quando||'–')]),theme:'plain',margin:{left:M,right:M},styles:{font:'helvetica',fontSize:9,cellPadding:2,textColor:[40,40,40]},headStyles:{textColor:[154,122,63],fontStyle:'bold'},bodyStyles:{lineWidth:{bottom:.1},lineColor:[230,224,212]},columnStyles:{0:{cellWidth:48,fontStyle:'bold'},1:{cellWidth:62}}});y=doc.lastAutoTable.finalY+3;
        l.filter(q=>q.cuidado).forEach(q=>P(`${q.nome}: ${q.cuidado}`,{fs:9}))}
      if(sp.i.s_comp)P('Como competes, usa só produtos testados por lote (ex.: Informed Sport) e confirma a lista da Agência Mundial Antidopagem.',{fs:9})}
    P(SNOTA,{fs:8.5,c:[100,100,100]})}
  room(26);y+=4;doc.setFillColor(...K);doc.roundedRect(M,y,CW,20,2,2,'F');doc.setFont('helvetica','bold');doc.setFontSize(11);doc.setTextColor(...G);
  doc.text(W('Consistência e estrutura: o próximo passo é contigo.'),M+6,y+8.5);doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(230,226,218);
  doc.text(W(`Próxima reavaliação: ${dPT(x.reav||addDays(x.data,56))} · Luís Pereira · @luis_pereira.pt`),M+6,y+14.5);
  const np=doc.getNumberOfPages();for(let i=2;i<=np;i++){doc.setPage(i);doc.setFont('helvetica','normal');doc.setFontSize(7.5);doc.setTextColor(130,130,130);
    doc.setDrawColor(221,214,200);doc.setLineWidth(.2);doc.line(M,286,PW-M,286);doc.text(W('Valores estimados por métodos de campo, para orientar o teu treino. Não substituem uma avaliação médica.'),M,291);doc.text(`${i-1}/${np-1}`,PW-M,291,{align:'right'})}
  if(ret)return doc;
  await guardarPDF(dl,doc,nomeF('Relatorio',x));
}
/* ---------- Google Drive (ligação do profissional) ---------- */
const DRIVE_PASTA='1Rj3I-wwBvFdhYqzMAl-1w_jQVyiPsj6X';
const pl=r=>{let v=r&&r.payload;if(typeof v==='string'){try{v=JSON.parse(v)}catch(e){}}if(!v&&r&&r.content){for(const c of r.content){if(c.type==='text'){try{v=JSON.parse(c.text);break}catch(e){}}}}return v||{}};
async function paraDrive(x,btn){
  const mcp=await window.claude?.use?.('mcp');
  if(!mcp){say('Ligação ao Google Drive indisponível aqui. Abre a app no claude.ai com o Google Drive ligado.');return}
  try{await getLibs()}catch(e){say('Sem ligação à internet para gerar os PDFs.');return}
  const old=btn.textContent;btn.disabled=true;btn.textContent='A enviar…';
  try{
    const nomeP=String(x.nome).replace(/'/g,"\\'");
    let pasta=(pl(await mcp.callTool('Google Drive','search_files',{query:`parentId = '${DRIVE_PASTA}' and title = '${nomeP}' and mimeType = 'application/vnd.google-apps.folder'`,excludeContentSnippets:true})).files||[])[0];
    if(!pasta)pasta=pl(await mcp.callTool('Google Drive','create_file',{title:String(x.nome),contentMimeType:'application/vnd.google-apps.folder',parentId:DRIVE_PASTA}));
    if(!pasta||!pasta.id)throw new Error('pasta');
    const up=async(doc,nome)=>pl(await mcp.callTool('Google Drive','create_file',{title:nome,parentId:pasta.id,contentMimeType:'application/pdf',disableConversionToGoogleType:true,base64Content:doc.output('datauristring').split(',')[1]}));
    await up(await gerarPDF(x,true),nomeF('Avaliacao',x));
    await up(await gerarPDFCliente(x,true),nomeF('Relatorio',x));
    say(`Os 2 PDFs foram guardados na Drive, na pasta "${x.nome}".`);
  }catch(e){say(e&&e.code==='tool_error'?'O Google Drive recusou o envio. Verifica a ligação ao Google Drive no claude.ai.':'Não foi possível guardar na Drive. Tenta de novo.')}
  finally{btn.disabled=false;btn.textContent=old}
}
$('bPdf').addEventListener('click',()=>gerarPDF(registo()));
$('bPdfC').addEventListener('click',()=>gerarPDFCliente(registo()));
$('bCopy').addEventListener('click',async()=>{
  const t=[`AVALIAÇÃO FÍSICA — ${R.nome} (${R.data})`,`${R.sexo==='m'?'Masculino':'Feminino'}, ${R.idade??'–'} anos | ${f1(R.peso)} kg | ${f0(R.altura)} cm`,
    `IMC: ${f1(R.imc)}${R.imc!=null?' ('+cls.imc(R.imc)[1]+')':''}`,
    `% massa gorda: ${f1(R.mg)}%${R.mg!=null?' ('+cls.mg(R.mg,R.sexo)[1]+')':''} | Massa gorda ${f1(R.mgKg)} kg | Massa magra ${f1(R.mm)} kg`,
    `Cintura: ${f1(R.cintura)} cm | Cintura/altura ${R.rca?R.rca.toFixed(2):'–'} | Cintura/anca ${R.rcq?R.rcq.toFixed(2):'–'}`,
    `Metabolismo basal: ${f0(R.tmb)} kcal (${R.eq||'–'}) | Gasto diário estimado: ${f0(R.get)} kcal`,
    `Tensão arterial: ${R.pas??'–'}/${R.pad??'–'} mmHg${R.bp?' ('+R.bp.lab+')':''} | FC repouso: ${R.fcr??'–'} bpm`,
    ...(R.zonas?[`Zonas FC (máx. ${R.fcmax} bpm): `+R.zonas.map(z=>`${z.id} ${z.lo}–${z.hi}`).join(' · ')]:[]),
    ...(R.testes&&R.testes.all.length?[`Aptidão física: ${R.testes.avg!=null?f1(R.testes.avg)+'/5 ('+R.testes.lab+')':'–'}`,...R.testes.all.map(x=>`- ${x.nome}: ${x.val} · ${x.lab}`)]:[]),
    ...(R.obj?[`Objetivo: ${R.obj}`]:[]),...(R.obs?[`Observações: ${R.obs}`]:[]),...(R.sup&&R.sup.estado==='ok'?['Suplementação (orientação geral):',...R.sup.itens.filter(q=>q.st!=='no').map(q=>`- ${q.nome} (${STAG[q.st].toLowerCase()}): ${q.dose}${q.quando?'. '+q.quando:''}`)]:R.sup&&R.sup.estado==='bloq'?['Suplementação: falar primeiro com médico ou nutricionista.']:[]),
    `PAR-Q+: ${R.pqInc?'incompleto, por confirmar':!R.pqL?'sem restrições':R.pqAuth?'respostas Sim, com autorização médica apresentada':R.pqL===3?'PARAR, encaminhar para o médico antes de testes de esforço':'pedir autorização médica antes de esforço intenso'}`,'Prioridades:',
    ...[...$('prio').children].map((li,i)=>`${i+1}. ${li.textContent}`)].join('\n');
  try{await navigator.clipboard.writeText(t);say('Resumo copiado. Cola na Premium Coach ou no WhatsApp.')}catch(e){say('Não foi possível copiar neste navegador.')}
});
function limparTudo(){
  document.querySelectorAll('main input[type=number],#nome,#email,#bio,#nasc').forEach(i=>i.value='');
  $('nome').value='';$('data').value=today();$('sx_m').checked=$('sx_f').checked=false;DEMO=false;PQR=PARQ.map(()=>null);$('m_jp3').checked=true;$('ativ').value='1.375';TIDS.forEach(i=>{if($(i).tagName==='SELECT')$(i).selectedIndex=0});
  PARQ.forEach((_,i)=>$('q'+(i+1)).checked=false);$('pq_auth').checked=false;FUIDS.forEach(k=>$('fu_'+k).checked=false);['fu_ok','fu_doente','fu_grav'].forEach(k=>$(k).checked=false);fuCount();bpWas=false;
  ['cs_dados','cs_verdade','cs_partilha','cs_fotos','cs_sup'].forEach(i=>$(i).checked=false);sigAntiga=false;supSet();limparSig();
  $('obj').value='';$('obs').value='';FOTOS={};DIST=null;AD_IDS.forEach(k=>$(k).value='');
  apagarRascunho();sujo=false;calc();
}
$('bNew').addEventListener('click',()=>{limparTudo();$('nome').focus();say('Nova avaliação pronta.')});
let sujo=false;
const DKEY='lp-rascunho-v1';
const dSet=o=>{if(DEMO&&o)return;const V=window.__lpV;if(V&&V.temCofre()){V.gravar('rascunho',o);try{localStorage.removeItem(DKEY)}catch(e){}}else try{o==null?localStorage.removeItem(DKEY):localStorage.setItem(DKEY,JSON.stringify(o))}catch(e){}};
const apagarRascunho=()=>{dSet(null);$('draft').classList.remove('on')};
const guardarRascunho=()=>{clearTimeout(guardarRascunho.t);guardarRascunho.t=setTimeout(()=>{if(!sujo)return;dSet({ts:Date.now(),x:registo()})},800)};
const onEdit=e=>{if(e.isTrusted||e.target.id==='sig')sujo=true;calc();guardarRascunho()};
addEventListener('lp-lock',()=>{if(sujo)dSet({ts:Date.now(),x:registo()})});
document.querySelector('main').addEventListener('input',onEdit);
document.querySelector('main').addEventListener('change',onEdit);
cv.addEventListener('pointerup',()=>{sujo=true;guardarRascunho()});
$('hq').addEventListener('input',hist);
function mostrarRascunho(d){if(!d||!d.x)return;const t=new Date(d.ts);
  $('draftTxt').textContent=`Há uma avaliação por guardar de ${d.x.nome||'sem nome'} (${t.toLocaleDateString('pt-PT')} às ${t.toLocaleTimeString('pt-PT',{hour:'2-digit',minute:'2-digit'})}).`;
  $('draft').classList.add('on');
  $('dRec').onclick=()=>{abrirRegisto(d.x);sujo=true;$('draft').classList.remove('on');say('Rascunho recuperado. Não te esqueças de guardar.')};
  $('dDel').onclick=()=>{apagarRascunho();say('Rascunho descartado.')};
}
if(!(window.__lpV&&__lpV.temCofre())){let d=null;try{d=JSON.parse(localStorage.getItem(DKEY))}catch(e){}mostrarRascunho(d)}
