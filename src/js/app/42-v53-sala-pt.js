/* v53: Sala PT. Os clientes de treino personalizado num lugar próprio, separados dos clientes só de avaliação.
   Pessoais (os teus) ou externos (por ginásio, estúdio ou clínica), com pacotes de sessões, sessões feitas, faltas e reposições,
   agenda da semana com marcação num toque, horário fixo, próximas avaliações, alertas, carga de treino da sessão
   (sRPE = esforço 0–10 × minutos; Foster et al., 2001) e ligação a tudo o que a app já faz: avaliação presencial, à distância,
   acompanhamento em casa, ficha, Google Calendar e WhatsApp. Importa e exporta Excel, para deixares a folha antiga.
   Os dados ficam encriptados no cofre e sincronizam com a Nuvem LP como o resto ("Entre avaliações"). */
const PTE={marcada:['Marcada','m'],feita:['Feita','ok'],falta:['Faltou','bad'],desmarcou:['Desmarcou','w'],reposicao:['Reposição','m']};
const PTWD=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'],PTWDL=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
let PTF={f:'todos',q:'',sel:null,tab:'res'};
const ptL=()=>(ENT&&ENT.pt||[]).filter(p=>!p.del);
const ptDe=k=>ptL().find(p=>p.k===k);
const ptHoje=()=>today();
const ptDia=d=>new Date(d+'T12:00').getDay();
const ptSeg=d=>addDays(d,-((ptDia(d)+6)%7));                // segunda-feira dessa semana
const ptDur=m=>m>=60?`${Math.floor(m/60)} h${m%60?' '+m%60:''}`:`${m} min`;
const ptLocal=p=>p.modo==='externo'?(p.local||'Externo'):'Pessoal';
const ptSyncLogo=()=>{clearTimeout(ptSyncLogo.t);ptSyncLogo.t=setTimeout(()=>{try{entSync().catch(()=>{})}catch(e){}},3000)};
const ptGrava=async p=>{p.upd=Date.now();await entGravar();ptSyncLogo();ptUI()};
function ptPacote(p){const P=(p.pacotes||[]).filter(z=>!z.del).sort((a,b)=>a.inicio<b.inicio?-1:1);if(!P.length)return null;
  const uso=z=>(z.usadas0||0)+(p.sessoes||[]).filter(s=>s.pac===z.id&&(s.estado==='feita'||(s.estado==='falta'&&p.faltaConta!==false))).length;
  const A=P.map(z=>({...z,usadas:uso(z),rest:Math.max(0,z.total-uso(z)),exp:z.validade&&z.validade<ptHoje()}));
  return A.find(z=>z.rest>0&&!z.exp)||A[A.length-1]}
function ptAval(p){const R=LIST.filter(x=>kNome(x.nome)===p.k&&x.origem!=='pc').sort((a,b)=>a.data<b.data?1:-1),u=R[0];
  if(!u)return {ult:null,prox:p.inicio||ptHoje(),atraso:true,nunca:true};const prox=u.agendada||u.reav||addDays(u.data,56);return {ult:u,prox,atraso:prox<ptHoje(),R}}
function ptProx(p){return (p.sessoes||[]).filter(s=>s.estado==='marcada'&&(s.data>ptHoje()||s.data===ptHoje())).sort((a,b)=>(a.data+a.h)<(b.data+b.h)?-1:1)[0]||null}
function ptAssid(p,dias=30){const d0=addDays(ptHoje(),-dias),S=(p.sessoes||[]).filter(s=>s.data>=d0&&s.data<=ptHoje()&&['feita','falta','desmarcou'].includes(s.estado));
  return S.length?{pct:Math.round(S.filter(s=>s.estado==='feita').length/S.length*100),n:S.length,f:S.filter(s=>s.estado==='falta').length}:null}
function ptCarga(p,sem=8){const out=[];for(let i=sem-1;i>=0;i--){const a=addDays(ptSeg(ptHoje()),-7*i),b=addDays(a,6),S=(p.sessoes||[]).filter(s=>s.estado==='feita'&&s.data>=a&&s.data<=b);
  out.push({a,n:S.length,c:S.reduce((t,s)=>t+(s.rpe!=null?s.rpe*(s.dur||60):0),0),semRpe:S.some(s=>s.rpe==null)})}return out}
/* o que pede atenção: pacote a acabar, avaliação em atraso, sem sessões marcadas, faltas, salto de carga */
function ptAlertas(p){const A=[],k=ptPacote(p),v=ptAval(p),pr=ptProx(p),as=ptAssid(p),C=ptCarga(p,5);if(p.estado==='pausa')return A;
  if(!k)A.push(['w','Sem pacote ativo','Cria ou renova o pacote para contar as sessões.','pac+','Criar pacote']);
  else if(k.exp)A.push(['bad','Pacote expirado',`Terminou a ${dPT(k.validade)} com ${k.rest} sessões por usar.`,'pac+','Renovar']);
  else if(k.rest<=2)A.push(['w',k.rest?`Faltam ${k.rest} sessões no pacote`:'Pacote terminado','Fala com o cliente sobre a renovação.','pac+','Renovar']);
  else if(k.validade&&k.validade<=addDays(ptHoje(),7))A.push(['w','Pacote a expirar',`Expira a ${dPT(k.validade)} com ${k.rest} sessões por usar.`,'ses+k','Marcar sessão']);
  if(v.nunca)A.push(['w','Sem avaliação física','Faz a avaliação inicial para teres ponto de partida.','aval-cal','Agendar']);else if(v.atraso)A.push(['bad','Reavaliação em atraso',`Era a ${dPT(v.prox)}.`,'aval-cal','Agendar']);else if(v.prox<=addDays(ptHoje(),14))A.push(['m','Reavaliação a chegar',dPT(v.prox),'aval-cal','Agendar']);
  if(!pr)A.push(['w','Sem sessões marcadas',(p.horario||[]).length?'Gera as próximas a partir do horário fixo.':'Marca a próxima sessão.',(p.horario||[]).length?'gerar':'ses+k',(p.horario||[]).length?'Gerar 4 semanas':'Marcar sessão']);
  if(as&&as.f>=2)A.push(['w',`${as.f} faltas em 30 dias`,'Conversa sobre horários: o acompanhamento em casa pode ajudar.','wa','WhatsApp']);
  const ult=(p.sessoes||[]).filter(s=>s.estado==='feita').sort((a,b)=>a.data<b.data?1:-1)[0];if(ult&&ult.data<addDays(ptHoje(),-10)&&!pr)A.push(['w','Há mais de 10 dias sem treinar',`Última sessão a ${dPT(ult.data)}.`,'wa','WhatsApp']);
  const c4=C.slice(0,4).filter(z=>z.c),cA=C[4].c;if(c4.length>=3&&cA){const m=c4.reduce((s,z)=>s+z.c,0)/c4.length;if(cA>m*1.5)A.push(['w','Carga da semana muito acima do habitual',`${Math.round(cA)} UA contra ${Math.round(m)} de média: atenção à recuperação.`])}
  return A}

/* ---------- separador ---------- */
{const nav=$('tCl');nav.insertAdjacentHTML('afterend','<button type="button" role="tab" id="tPT" aria-selected="false" class="tPT"><span class="ptLg">Sala </span>PT<b id="tPTN"></b></button>');
 $('vCli').insertAdjacentHTML('afterend','<section id="vPT" aria-label="Sala PT"><div class="ptW" id="ptW"></div></section>');
 const _v=view;view=function(v){if(v==='pt'){document.body.classList.remove('cli');document.body.classList.add('pt');['tAv','tCl'].forEach(i=>{$(i).classList.remove('on');$(i).setAttribute('aria-selected','false')});$('tPT').classList.add('on');$('tPT').setAttribute('aria-selected','true');entLer().catch(()=>{}).then(ptUI);scrollTo({top:0});return}
   document.body.classList.remove('pt');$('tPT').classList.remove('on');$('tPT').setAttribute('aria-selected','false');return _v.apply(this,arguments)};
 $('tPT').onclick=()=>view('pt')}

function ptUI(){const w=$('ptW');if(!w||!ENT)return;ENT.pt=ENT.pt||[];const L=ptL(),H=ptHoje(),seg=ptSeg(H);
  const todas=L.flatMap(p=>(p.sessoes||[]).map(s=>({...s,p}))),hoje=todas.filter(s=>s.data===H&&s.estado!=='desmarcou').sort((a,b)=>a.h<b.h?-1:1);
  const sem=todas.filter(s=>s.data>=seg&&s.data<=addDays(seg,6)),feitasS=sem.filter(s=>s.estado==='feita').length,totS=sem.filter(s=>['feita','marcada','falta'].includes(s.estado)).length;
  const ativos=L.filter(p=>p.estado!=='terminado'),alert=ativos.map(p=>({p,A:ptAlertas(p)})).filter(z=>z.A.length),pacAc=ativos.filter(p=>{const k=ptPacote(p);return k&&(k.rest<=2||k.exp)}).length,
    avP=ativos.filter(p=>{const v=ptAval(p);return v.atraso||v.prox<=addDays(H,14)}).length,falt=todas.filter(s=>s.estado==='falta'&&s.data>=addDays(H,-30)).length;
  const pp=ativos.flatMap(p=>ptPorPagar(p).map(z=>({p,z})));
  $('tPTN').textContent=hoje.filter(s=>s.estado==='marcada').length||'';
  const locais=[...new Set(L.filter(p=>p.modo==='externo').map(p=>p.local||'Externo'))].sort((a,b)=>a.localeCompare(b,'pt'));
  const F=L.filter(p=>(PTF.f==='todos'?p.estado!=='terminado':PTF.f==='pessoal'?p.modo!=='externo'&&p.estado!=='terminado':PTF.f==='pausa'?p.estado==='pausa':PTF.f==='terminado'?p.estado==='terminado':PTF.f==='atencao'?ptAlertas(p).length:PTF.f==='pacote'?p.estado!=='terminado'&&(k=>k&&(k.rest<=2||k.exp))(ptPacote(p)):PTF.f==='aval'?p.estado!=='terminado'&&(v=>v.atraso||v.prox<=addDays(H,14))(ptAval(p)):PTF.f==='faltas'?(p.sessoes||[]).some(s=>s.estado==='falta'&&s.data>=addDays(H,-30)):PTF.f==='pagar'?p.estado!=='terminado'&&ptPorPagar(p).length:ptLocal(p)===PTF.f&&p.estado!=='terminado')&&(!PTF.q||kNome(p.nome).includes(kNome(PTF.q))))
    .sort((a,b)=>{const x=ptProx(a),y=ptProx(b);return (x?x.data+x.h:'9')<(y?y.data+y.h:'9')?-1:1});
  w.innerHTML=`<header class="ptHd"><div><span class="ptEy">TREINO PERSONALIZADO</span><h2>Sala PT</h2><p>${ativos.length} cliente${ativos.length===1?'':'s'} ativo${ativos.length===1?'':'s'} · ${locais.length?locais.length+1+' locais':'pessoais'}</p></div>
    <div class="ptAc"><button type="button" class="pri" data-pt="novo">+ Cliente PT</button><button type="button" data-pt="imp">Importar do Excel</button><button type="button" data-pt="exp"${L.length?'':' disabled'}>Exportar Excel</button></div></header>
   ${L.length?`<div class="ptK" style="--n:${pp.length?6:5}">
     <div><small>Hoje</small><b>${hoje.filter(s=>s.estado==='feita').length}<i>/${hoje.length}</i></b><em>sessões feitas</em></div>
     <div><small>Esta semana</small><b>${feitasS}<i>/${totS}</i></b><em>feitas de marcadas</em></div>
     <button type="button" data-pt="fil" data-v="pacote" class="${pacAc?'w':''}"><small>Pacotes a acabar</small><b>${pacAc}</b><em>2 sessões ou menos</em></button>
     <button type="button" data-pt="fil" data-v="aval" class="${avP?'w':''}"><small>Avaliações</small><b>${avP}</b><em>em atraso ou em 14 dias</em></button>
     <button type="button" data-pt="fil" data-v="faltas" class="${falt>=3?'w':''}"><small>Faltas</small><b>${falt}</b><em>últimos 30 dias</em></button>
     ${pp.length?`<button type="button" data-pt="fil" data-v="pagar" class="w"><small>Por receber</small><b>${pp.reduce((t,z)=>t+z.z.preco,0).toLocaleString('pt-PT',{maximumFractionDigits:2})}<i> €</i></b><em>${pp.length} pacote${pp.length===1?'':'s'} por pagar</em></button>`:''}</div>
   <section class="ptAg"><div class="ptSh"><h3>Agenda</h3><span><button type="button" data-pt="sem" data-d="${addDays(PTF.seg||seg,-7)}" aria-label="Semana anterior">‹</button><button type="button" data-pt="sem" data-d="${seg}">Esta semana</button><button type="button" data-pt="sem" data-d="${addDays(PTF.seg||seg,7)}" aria-label="Semana seguinte">›</button></span></div>${ptAgenda(L,PTF.seg||seg)}</section>
   <div class="ptG"><section class="ptAt"><h3>Precisa de atenção <small>${alert.length}</small></h3>${alert.length?alert.slice(0,8).map(({p,A})=>`<div class="ptAI"><button type="button" class="ptAN" data-pt="ver" data-k="${esc(p.k)}"><b>${esc(p.nome)}</b><small>${esc(ptLocal(p))}</small></button>${A.slice(0,3).map(a=>`<div class="ptAL"><span class="${a[0]}">${esc(a[1])}</span>${ptAcBtn(p,a)}</div>`).join('')}</div>`).join('')+(alert.length>8?`<button type="button" class="lk" data-pt="fil" data-v="atencao">Ver os ${alert.length}</button>`:''):'<p class="ptVz">Tudo em dia.</p>'}</section>
    ${ptPainelPac(ativos,pp)}</div>
   <section class="ptCl"><div class="ptSh"><h3>Clientes PT</h3><input type="search" id="ptQ" placeholder="Procurar" value="${esc(PTF.q)}" aria-label="Procurar cliente PT"></div>
    <div class="ptFi" role="tablist">${[['todos','Todos'],['pessoal','Pessoais'],...locais.map(l=>[l,l]),['atencao','Atenção'],['pausa','Em pausa'],['terminado','Terminados'],...({pacote:[['pacote','Pacotes a acabar']],aval:[['aval','Avaliações']],faltas:[['faltas','Com faltas']],pagar:[['pagar','Por pagar']]}[PTF.f]||[])].map(([v,t])=>`<button type="button" role="tab" data-pt="fil" data-v="${esc(v)}" class="${PTF.f===v?'on':''}">${esc(t)}</button>`).join('')}</div>
    <div class="ptLi">${F.length?F.map(ptCartao).join(''):'<p class="ptVz">Nenhum cliente neste filtro.</p>'}</div></section>`
   :`<div class="ptVazio"><b>Começa a tua Sala PT</b><p>Junta aqui os clientes de treino personalizado: os teus e os dos ginásios, estúdios ou clínicas onde trabalhas. Pacotes de sessões, agenda, faltas, próximas avaliações e evolução, tudo no mesmo sítio.</p><div class="ptAc"><button type="button" class="pri" data-pt="novo">+ Cliente PT</button><button type="button" data-pt="imp">Importar do Excel</button></div></div>`}`;
  if(PTF.sel&&ptDe(PTF.sel)&&$('ptD')&&$('setModal').classList.contains('on'))ptDetalhe(PTF.sel);
  const q=$('ptQ');if(q)q.oninput=()=>{PTF.q=q.value;const s=q.selectionStart;ptUI();const n=$('ptQ');n.focus();n.setSelectionRange(s,s)}}
function ptPainelPac(ativos,pp){const R=ativos.map(p=>({p,k:ptPacote(p)})).sort((a,b)=>(a.k?(a.k.exp?-1:a.k.rest):1e9)-(b.k?(b.k.exp?-1:b.k.rest):1e9)),tot=R.reduce((t,z)=>t+(z.k&&!z.k.exp?z.k.rest:0),0);
  return `<section class="ptPP"><div class="ptSh"><h3>Pacotes e pagamentos</h3><small>${tot} sessões por usar</small></div>
   ${R.length?R.slice(0,7).map(({p,k})=>{const pg=ptPorPagar(p).length,pc=k?Math.min(100,Math.round(k.usadas/k.total*100)):0;return `<button type="button" class="ptPR" data-pt="verpac" data-k="${esc(p.k)}"><span><b>${esc(p.nome)}</b><small>${k?`${k.exp?'expirado':k.rest+' por usar'}${k.validade&&!k.exp?' · até '+dPT(k.validade).slice(0,5):''}`:'sem pacote'}${pg?' · <em>por pagar</em>':''}</small></span><span class="ptBar${k&&(k.rest<=2||k.exp)?' w':''}"><i style="width:${pc}%"></i></span><em>${k?k.usadas+'/'+k.total:'–'}</em></button>`}).join('')+(R.length>7?`<p class="ptN">Mais ${R.length-7} na lista de clientes.</p>`:''):'<p class="ptVz">Sem clientes ativos.</p>'}
   ${pp.length?`<p class="ptPT">Por receber: <b>${pp.reduce((t,z)=>t+z.z.preco,0).toLocaleString('pt-PT',{minimumFractionDigits:2,maximumFractionDigits:2})} €</b></p>`:''}</section>`}
function ptAgenda(L,seg){const H=ptHoje();let h='<div class="ptWk">';for(let i=0;i<7;i++){const d=addDays(seg,i),S=L.flatMap(p=>(p.sessoes||[]).filter(s=>s.data===d).map(s=>({...s,p}))).sort((a,b)=>a.h<b.h?-1:1);
    h+=`<div class="ptDy${d===H?' hj':''}${d<H?' pas':''}"><div class="ptDh"><b>${PTWD[ptDia(d)]}</b><span>${+d.slice(8)}</span><button type="button" data-pt="ses+" data-d="${d}" aria-label="Marcar sessão a ${dPT(d)}">+</button></div>
     ${S.map(s=>`<div class="ptS e-${s.estado}"><button type="button" class="ptSn" data-pt="ses" data-k="${esc(s.p.k)}" data-id="${s.id}"><b>${esc(s.h||'')}</b> ${esc(s.p.nome.split(/\s+/)[0])}<small>${esc(ptLocal(s.p))}${s.tipo==='online'?' · online':''}</small></button>
       ${s.estado==='marcada'&&d<=H?`<span class="ptQk"><button type="button" data-pt="est" data-v="feita" data-k="${esc(s.p.k)}" data-id="${s.id}" title="Feita" aria-label="Marcar como feita">✓</button><button type="button" data-pt="est" data-v="falta" data-k="${esc(s.p.k)}" data-id="${s.id}" title="Faltou" aria-label="Marcar falta">✕</button></span>`:`<i class="ptE">${PTE[s.estado][0]}</i>`}</div>`).join('')}</div>`}
  return h+'</div>'}
function ptCartao(p){const k=ptPacote(p),v=ptAval(p),pr=ptProx(p),as=ptAssid(p),A=ptAlertas(p),R=(v.R||[]).slice(0,6).reverse(),pc=k?Math.round(k.usadas/k.total*100):0;
  const sp=R.length>1&&R.every(x=>x.peso!=null)?(()=>{const ys=R.map(x=>x.peso),mn=Math.min(...ys),mx=Math.max(...ys),d=mx-mn||1;return `<svg viewBox="0 0 60 20" class="ptSp" aria-hidden="true"><polyline fill="none" stroke="currentColor" stroke-width="1.6" points="${ys.map((y,i)=>`${i/(ys.length-1)*58+1},${19-(y-mn)/d*18}`).join(' ')}"/></svg>`})():'';
  return `<button type="button" class="ptCa${A.some(a=>a[0]==='bad')?' bad':A.length?' w':''}" data-pt="ver" data-k="${esc(p.k)}">
   <span class="ptAv">${esc(p.nome.split(/\s+/).map(z=>z[0]).slice(0,2).join('').toUpperCase())}</span>
   <span class="ptCn"><b>${esc(p.nome)}</b><small><i class="ptLo ${p.modo==='externo'?'ex':''}">${esc(ptLocal(p))}</i>${p.estado==='pausa'?' · em pausa':p.estado==='terminado'?' · terminado':''}</small></span>
   <span class="ptPk">${k?`<span class="ptBar"><i style="width:${pc}%"></i></span><small>${k.usadas} de ${k.total} sessões${k.exp?' · expirado':''}${ptPorPagar(p).length?' · <em class="ptPg">por pagar</em>':''}</small>`:'<small>sem pacote</small>'}</span>
   <span class="ptNx"><small>Próxima</small>${pr?`${pr.data===ptHoje()?'hoje':PTWD[ptDia(pr.data)]+' '+dPT(pr.data).slice(0,5)} ${esc(pr.h||'')}`:'–'}</span>
   <span class="ptNx"><small>Avaliação</small><em class="${v.atraso?'bad':''}">${v.nunca?'por fazer':dPT(v.prox).slice(0,5)}</em></span>
   <span class="ptNx"><small>Assiduidade</small>${as?as.pct+'%':'–'}${sp}</span></button>`}

/* ---------- detalhe do cliente PT ---------- */
function ptDetalhe(k){const p=ptDe(k);if(!p)return;PTF.sel=k;const kk=ptPacote(p),v=ptAval(p),C=ptCarga(p,10),A=ptAlertas(p),tel=ptTel(p);
  const S=[...(p.sessoes||[])].sort((a,b)=>(a.data+a.h)<(b.data+b.h)?1:-1),mx=Math.max(1,...C.map(z=>z.c)),mxN=Math.max(1,...C.map(z=>z.n));
  const T=PTF.tab;$('setBox').innerHTML=`<div id="ptD" class="ptD"><span class="lvl">SALA PT · ${esc(ptLocal(p))}</span><h3 id="setT">${esc(p.nome)}</h3>
   <p class="ptDs">${esc(p.obj||(v.ult&&v.ult.obj)||'Objetivo por definir')}${(p.horario||[]).length?' · '+p.horario.map(h=>`${PTWD[h.wd]} ${h.h}`).join(', '):''}</p>
   ${A.length?`<div class="ptDA">${A.map(a=>`<p class="${a[0]}"><b>${esc(a[1])}</b> ${esc(a[2])}</p>`).join('')}</div>`:''}
   <div class="ptTb" role="tablist">${[['res','Resumo'],['ses','Sessões'],['pac','Pacotes'],['evo','Evolução']].map(([t,n])=>`<button type="button" role="tab" data-pt="tab" data-v="${t}" class="${T===t?'on':''}">${n}</button>`).join('')}</div>
   ${T==='res'?`<div class="ptRs">
     <div><small>Pacote</small><b>${kk?`${kk.rest} por usar`:'–'}</b><em>${kk?`${esc(kk.nome)} · ${kk.usadas}/${kk.total}${kk.validade?' · até '+dPT(kk.validade):''}`:'sem pacote ativo'}</em></div>
     <div><small>Próxima sessão</small><b>${(()=>{const pr=ptProx(p);return pr?`${PTWD[ptDia(pr.data)]} ${dPT(pr.data).slice(0,5)}`:'–'})()}</b><em>${(()=>{const pr=ptProx(p);return pr?`${pr.h} · ${ptDur(pr.dur||60)} · ${pr.tipo}`:'por marcar'})()}</em></div>
     <div><small>Avaliação</small><b class="${v.atraso?'bad':''}">${v.nunca?'Por fazer':dPT(v.prox)}</b><em>${v.ult?'última a '+dPT(v.ult.data):'sem avaliações'}</em></div>
     <div><small>Assiduidade 30 dias</small><b>${(()=>{const a=ptAssid(p);return a?a.pct+'%':'–'})()}</b><em>${(()=>{const a=ptAssid(p);return a?`${a.n} sessões, ${a.f} falta${a.f===1?'':'s'}`:'ainda sem dados'})()}</em></div></div>
    <div class="ptGr"><div><h4 class="ptH4">Avaliação</h4><div class="ptBt">
     <button type="button" class="pri" data-pt="aval-cal">Agendar presencial</button><button type="button" data-pt="aval-agora">Avaliar agora</button>
     <button type="button" data-pt="dist">À distância</button><button type="button" data-pt="acomp">Acompanhamento em casa</button></div></div>
     <div><h4 class="ptH4">Sessões e contacto</h4><div class="ptBt"><button type="button" data-pt="ses+k" data-k="${esc(p.k)}">+ Sessão</button>
     ${tel?`<a class="btnL" target="_blank" rel="noopener" href="${ptWa(p)}">Lembrete por WhatsApp</a>`:''}
     ${LIST.some(x=>kNome(x.nome)===k)?'<button type="button" data-pt="ficha">Ver ficha</button>':''}</div></div></div>
    <h4 class="ptH4">Dados</h4><div class="ptFm">
     <label>Tipo<select id="ptMo"><option value="pessoal"${p.modo!=='externo'?' selected':''}>Pessoal (meu cliente)</option><option value="externo"${p.modo==='externo'?' selected':''}>Externo (ginásio, estúdio, clínica)</option></select></label>
     <label id="ptLoW"${p.modo==='externo'?'':' hidden'}>Local<input id="ptLo" list="ptLoL" value="${esc(p.local||'')}" placeholder="Ex.: Fitness Factory Torres Vedras"><datalist id="ptLoL">${[...new Set(ptL().map(z=>z.local).filter(Boolean))].map(l=>`<option value="${esc(l)}">`).join('')}</datalist></label>
     <label>Estado<select id="ptEs"><option value="ativo"${p.estado==='ativo'||!p.estado?' selected':''}>Ativo</option><option value="pausa"${p.estado==='pausa'?' selected':''}>Em pausa</option><option value="terminado"${p.estado==='terminado'?' selected':''}>Terminado</option></select></label>
     <label>Objetivo<input id="ptOb" value="${esc(p.obj||'')}" placeholder="${esc(v.ult&&v.ult.obj||'Ex.: força e perda de gordura')}"></label>
     <label>Telemóvel<input id="ptTe" inputmode="tel" value="${esc(p.tel||'')}" placeholder="${esc(v.ult&&v.ult.tel||'9xx xxx xxx')}"></label>
     <label class="ptCk"><input type="checkbox" id="ptFc"${p.faltaConta!==false?' checked':''}> Falta sem aviso conta como sessão dada</label>
     <div class="ptHo"><span>Horário fixo</span>${(p.horario||[]).map((h,i)=>`<span class="ptHc">${PTWD[h.wd]} ${esc(h.h)} · ${ptDur(h.dur||60)}<button type="button" data-pt="ho-" data-i="${i}" aria-label="Remover">×</button></span>`).join('')}
      <span class="ptHn"><select id="ptHw">${[1,2,3,4,5,6,0].map(i=>`<option value="${i}">${PTWD[i]}</option>`).join('')}</select><input id="ptHh" type="time" value="19:00"><select id="ptHd">${[30,45,60,75,90].map(m=>`<option value="${m}"${m===60?' selected':''}>${ptDur(m)}</option>`).join('')}</select><button type="button" data-pt="ho+">Acrescentar</button></span>
      ${(p.horario||[]).length?'<button type="button" class="lk" data-pt="gerar">Gerar sessões das próximas 4 semanas</button>':''}</div>
     <label class="ptNt">Notas<textarea id="ptNo" rows="2">${esc(p.notas||'')}</textarea></label></div>`
   :T==='ses'?`<div class="ptSs"><button type="button" class="pri" data-pt="ses+">+ Sessão</button>${(p.horario||[]).length?'<button type="button" data-pt="gerar">Gerar do horário (4 semanas)</button>':''}</div>
    ${S.length?[['Próximas',S.filter(s=>s.estado==='marcada'&&s.data>=ptHoje()).reverse()],['Histórico',S.filter(s=>!(s.estado==='marcada'&&s.data>=ptHoje()))]].filter(z=>z[1].length).map(([tt,Z])=>`<h4 class="ptH4">${tt} <small>(${Z.length})</small></h4><table class="ptTa"><thead><tr><th>Data</th><th>Hora</th><th>Estado</th><th>Esforço</th><th></th></tr></thead><tbody>${Z.slice(0,60).map(s=>`<tr class="e-${s.estado}"><td>${PTWD[ptDia(s.data)]} ${dPT(s.data)}<small>${ptDur(s.dur||60)} · ${s.tipo}${s.nota?' · '+esc(s.nota):''}</small></td><td>${esc(s.h||'')}</td>
      <td><select data-pt="est-s" data-id="${s.id}" aria-label="Estado">${Object.entries(PTE).map(([e,[t]])=>`<option value="${e}"${s.estado===e?' selected':''}>${t}</option>`).join('')}</select></td>
      <td>${s.estado==='feita'?`<select data-pt="rpe" data-id="${s.id}" aria-label="Esforço da sessão (0 a 10)"><option value="">–</option>${[...Array(11).keys()].map(i=>`<option${s.rpe===i?' selected':''}>${i}</option>`).join('')}</select>`:''}</td>
      <td><button type="button" class="lk" data-pt="ses" data-id="${s.id}">Editar</button></td></tr>`).join('')}</tbody></table>`).join(''):'<p class="ptVz">Ainda sem sessões. Marca a primeira ou gera a partir do horário fixo.</p>'}`
   :T==='pac'?`<div class="ptSs"><button type="button" class="pri" data-pt="pac+">${kk?'Renovar ou novo pacote':'+ Pacote'}</button></div>
    ${(p.pacotes||[]).filter(z=>!z.del).length?[...(p.pacotes||[])].filter(z=>!z.del).reverse().map(z=>{const u=(z.usadas0||0)+(p.sessoes||[]).filter(s=>s.pac===z.id&&(s.estado==='feita'||(s.estado==='falta'&&p.faltaConta!==false))).length;return `<div class="ptPc${kk&&kk.id===z.id?' at':''}"><div><b>${esc(z.nome)}</b><small>início ${dPT(z.inicio)}${z.validade?' · validade '+dPT(z.validade):''}${z.preco?' · '+String(z.preco).replace('.',',')+' €':''}${z.preco?(z.pago?' · pago':' · por pagar'):''}</small></div><span class="ptBar"><i style="width:${Math.min(100,u/z.total*100)}%"></i></span><em>${u} de ${z.total}</em><button type="button" class="lk" data-pt="pac" data-id="${z.id}">Editar</button></div>`}).join(''):'<p class="ptVz">Sem pacotes. Cria um para a app contar as sessões dadas e as que faltam.</p>'}`
   :`<h4 class="ptH4">Sessões e carga de treino por semana <small>(últimas 10)</small></h4>
    <div class="ptCh" role="img" aria-label="Gráfico de sessões e carga por semana">${C.map(z=>`<div><span class="ptCb" style="height:${z.c?Math.max(6,z.c/mx*100):Math.max(4,z.n/mxN*40)}%" title="${z.n} sessões · ${Math.round(z.c)} UA"><i>${z.n||''}</i></span><small>${dPT(z.a).slice(0,5)}</small></div>`).join('')}</div>
    <p class="ptN">Carga = esforço da sessão (0–10) × minutos (sRPE, Foster et al., 2001). Regista o esforço no fim de cada sessão: subidas acima de 1,5× a média das 4 semanas anteriores são assinaladas.</p>
    ${v.R&&v.R.length?`<h4 class="ptH4">Avaliações</h4><table class="ptTa"><thead><tr><th>Data</th><th>Peso</th><th>% MG</th><th>Cintura</th></tr></thead><tbody>${v.R.slice(0,6).map(x=>`<tr><td>${dPT(x.data)}</td><td>${x.peso!=null?f1(x.peso)+' kg':'–'}</td><td>${x.mg!=null?f1(x.mg)+' %':'–'}</td><td>${x.cintura!=null?f1(x.cintura)+' cm':'–'}</td></tr>`).join('')}</tbody></table><button type="button" class="lk" data-pt="ficha">Evolução completa na ficha</button>`:'<p class="ptVz">Sem avaliações deste cliente ainda.</p>'}`}
   <div class="mbtns"><button type="button" class="lk ptRm" data-pt="rem">Retirar da Sala PT</button><button class="pri" data-x>Fechar</button></div></div>`;
  $('setModal').classList.add('on');
  const g=id=>$(id),grav=()=>{p.modo=g('ptMo').value;p.local=p.modo==='externo'?g('ptLo').value.trim():'';p.estado=g('ptEs').value;p.obj=g('ptOb').value.trim();p.tel=g('ptTe').value.trim();p.faltaConta=g('ptFc').checked;p.notas=g('ptNo').value;ptGrava(p)};
  if(T==='res'){['ptMo','ptLo','ptEs','ptOb','ptTe','ptFc','ptNo'].forEach(i=>g(i).addEventListener('change',()=>{if(i==='ptMo')g('ptLoW').hidden=g('ptMo').value!=='externo';grav()}))}}
const ptTel=p=>{const v=ptAval(p);return String(p.tel||(v.ult&&v.ult.tel)||'').replace(/\D/g,'').replace(/^(9\d{8})$/,'351$1')};
const ptWa=(p,txt)=>{const t=ptTel(p);return t?`https://wa.me/${t}?text=${encodeURIComponent(txt||ptLembreteTxt(p))}`:''};
const ptPorPagar=p=>(p.pacotes||[]).filter(z=>!z.del&&z.preco&&!z.pago);
const ptAcBtn=(p,a)=>{if(!a[3])return '';if(a[3]==='wa'){const u=ptWa(p);return u?`<a class="ptAB" target="_blank" rel="noopener" href="${u}">${a[4]}</a>`:''}return `<button type="button" class="ptAB" data-pt="${a[3]}" data-k="${esc(p.k)}">${a[4]}</button>`};
const ptLembreteTxt=p=>{const pr=ptProx(p),pn=p.nome.split(/\s+/)[0];return pr?`Olá ${pn}! Lembrete do nosso treino ${pr.data===ptHoje()?'hoje':pr.data===addDays(ptHoje(),1)?'amanhã':PTWDL[ptDia(pr.data)]+' ('+dPT(pr.data).slice(0,5)+')'} às ${pr.h}${p.modo==='externo'&&p.local?' em '+p.local:''}. Até lá! 💪 — Luís`:`Olá ${pn}! Vamos marcar o próximo treino? Diz-me que dias e horas te dão jeito esta semana. — Luís`};

/* ---------- formulários ---------- */
function ptForm(tit,html,ok){$('setBox').innerHTML=`<span class="lvl">SALA PT</span><h3 id="setT">${tit}</h3><div class="ptFm">${html}</div><div class="mbtns"><button type="button" data-pt="volta">Cancelar</button><button type="button" class="pri" id="ptOk">Guardar</button></div>`;$('setModal').classList.add('on');$('ptOk').onclick=ok}
function ptNovo(){const C=clientesAtivos().filter(c=>!ptDe(c.k)),T=[...new Map(LIST.filter(x=>x.origem!=='pc'&&!ptDe(kNome(x.nome))).map(x=>[kNome(x.nome),x.nome])).values()].sort((a,b)=>a.localeCompare(b,'pt'));
  ptForm('Novo cliente PT',`<label>Nome<input id="pnN" list="pnL" autocomplete="off" placeholder="Escolhe da lista ou escreve um nome novo"><datalist id="pnL">${T.map(n=>`<option value="${esc(n)}">`).join('')}</datalist></label>
   <label>Tipo<select id="pnM"><option value="pessoal">Pessoal (meu cliente)</option><option value="externo">Externo (ginásio, estúdio, clínica)</option></select></label>
   <label id="pnLW" hidden>Local<input id="pnLo" list="ptLoL2" placeholder="Ex.: Fitness Factory Torres Vedras"><datalist id="ptLoL2">${[...new Set(ptL().map(z=>z.local).filter(Boolean))].map(l=>`<option value="${esc(l)}">`).join('')}</datalist></label>
   <label>Pacote (n.º de sessões)<input id="pnS" type="number" min="1" max="200" placeholder="Ex.: 12 (opcional)"></label><label>Validade do pacote<input id="pnV" type="date"></label>
   <p class="ptN">${C.length} cliente(s) com avaliação recente ainda fora da Sala PT. Podes juntar os restantes depois.</p>`,async()=>{const n=$('pnN').value.trim();if(!n){say('Escreve o nome do cliente.');return}const k=kNome(n);if(ptDe(k)){say('Esse cliente já está na Sala PT.');return}
    const p={id:'p'+rndU(6),k,nome:(LIST.find(x=>kNome(x.nome)===k)||{}).nome||n,modo:$('pnM').value,local:$('pnM').value==='externo'?$('pnLo').value.trim():'',estado:'ativo',inicio:ptHoje(),horario:[],pacotes:[],sessoes:[],faltaConta:true};
    const t=+$('pnS').value;if(t>0)p.pacotes.push({id:'k'+rndU(6),nome:`Pacote ${t} sessões`,total:t,inicio:ptHoje(),validade:$('pnV').value||'',usadas0:0});
    ENT.pt.push(p);acesso('Juntou cliente à Sala PT',p.nome);await ptGrava(p);PTF.tab='res';ptDetalhe(k)});
  $('pnM').onchange=()=>{$('pnLW').hidden=$('pnM').value!=='externo'}}
function ptSessao(k,id,d){const p=ptDe(k),s=id&&(p.sessoes||[]).find(z=>z.id===id),h0=(p&&p.horario&&p.horario.find(h=>h.wd===ptDia(d||ptHoje())))||{};
  const Ls=ptL().filter(z=>z.estado!=='terminado');
  ptForm(s?'Editar sessão':'Marcar sessão',`${p?'':`<label>Cliente<select id="psK">${Ls.map(z=>`<option value="${esc(z.k)}">${esc(z.nome)}</option>`).join('')}</select></label>`}
   <label>Data<input id="psD" type="date" value="${s?s.data:d||ptHoje()}"></label><label>Hora<input id="psH" type="time" value="${s?s.h:h0.h||'19:00'}"></label>
   <label>Duração<select id="psU">${[30,45,60,75,90].map(m=>`<option value="${m}"${(s?s.dur:h0.dur||60)===m?' selected':''}>${ptDur(m)}</option>`).join('')}</select></label>
   <label>Tipo<select id="psT"><option value="presencial">Presencial</option><option value="online"${s&&s.tipo==='online'?' selected':''}>Online</option></select></label>
   <label>Estado<select id="psE">${Object.entries(PTE).map(([e,[t]])=>`<option value="${e}"${(s?s.estado:'marcada')===e?' selected':''}>${t}</option>`).join('')}</select></label>
   <label>Esforço da sessão (0–10)<select id="psR"><option value="">–</option>${[...Array(11).keys()].map(i=>`<option${s&&s.rpe===i?' selected':''}>${i}</option>`).join('')}</select></label>
   <label class="ptNt">Nota<input id="psN" value="${esc(s&&s.nota||'')}" placeholder="Ex.: dor no joelho esquerdo no agachamento"></label>
   ${s?'<button type="button" class="lk ptRm" id="psX">Apagar sessão</button>':''}<button type="button" class="lk" id="psC">Pôr no Google Calendar</button>`,async()=>{const pp=p||ptDe($('psK').value);if(!pp){say('Junta primeiro o cliente à Sala PT.');return}
    const o=s||{id:'s'+rndU(6)};Object.assign(o,{data:$('psD').value,h:$('psH').value,dur:+$('psU').value,tipo:$('psT').value,estado:$('psE').value,rpe:$('psR').value===''?null:+$('psR').value,nota:$('psN').value.trim()});
    if(!o.pac||!(pp.pacotes||[]).some(z=>z.id===o.pac)){const kk=ptPacote(pp);if(kk)o.pac=kk.id}if(!s){pp.sessoes=pp.sessoes||[];pp.sessoes.push(o)}await ptGrava(pp);PTF.sel?ptDetalhe(pp.k):$('setModal').classList.remove('on');say(s?'Sessão atualizada.':`Sessão marcada: ${pp.nome.split(/\s+/)[0]}, ${PTWD[ptDia(o.data)]} ${dPT(o.data).slice(0,5)} às ${o.h}.`)});
  if($('psX'))$('psX').onclick=async()=>{p.sessoes=p.sessoes.filter(z=>z.id!==id);await ptGrava(p);ptDetalhe(k)};
  $('psC').onclick=()=>{const pp=p||ptDe($('psK').value);if(pp)ptCal(pp,{data:$('psD').value,h:$('psH').value,dur:+$('psU').value,tipo:$('psT').value})}}
function ptPacoteForm(k,id){const p=ptDe(k),z=id&&p.pacotes.find(q=>q.id===id),kk=ptPacote(p);
  ptForm(z?'Editar pacote':'Novo pacote',`<label>Nome<input id="pkN" value="${esc(z?z.nome:kk?kk.nome:'Pacote 12 sessões')}"></label>
   <label>N.º de sessões<input id="pkT" type="number" min="1" max="300" value="${z?z.total:kk?kk.total:12}"></label><label>Início<input id="pkI" type="date" value="${z?z.inicio:ptHoje()}"></label>
   <label>Validade <small>(opcional)</small><input id="pkV" type="date" value="${z?z.validade||'':''}"></label>
   <label>Sessões já usadas antes <small>(ao importar de outro registo)</small><input id="pkU" type="number" min="0" value="${z?z.usadas0||0:0}"></label>
   <label>Preço <small>(opcional, €)</small><input id="pkP" inputmode="decimal" value="${z&&z.preco?String(z.preco).replace('.',','):''}"></label>
   <label class="ptCk"><input type="checkbox" id="pkG"${z&&z.pago?' checked':''}> Pago</label>
   ${z?'<button type="button" class="lk ptRm" id="pkX">Apagar pacote</button>':''}${!z&&kk&&kk.rest>0?`<p class="ptN">O pacote atual ainda tem ${kk.rest} sessões: as próximas sessões continuam a contar nele até acabar.</p>`:''}`,async()=>{
    const o=z||{id:'k'+rndU(6)};Object.assign(o,{nome:$('pkN').value.trim()||'Pacote',total:Math.max(1,+$('pkT').value||1),inicio:$('pkI').value||ptHoje(),validade:$('pkV').value||'',usadas0:Math.max(0,+$('pkU').value||0),preco:parseFloat(String($('pkP').value).replace(',','.'))||null,pago:$('pkG').checked});
    if(!z){p.pacotes=p.pacotes||[];p.pacotes.push(o);(p.sessoes||[]).filter(s=>s.estado==='marcada'&&!s.pac).forEach(s=>s.pac=o.id)}await ptGrava(p);PTF.tab='pac';ptDetalhe(k)});
  if($('pkX'))$('pkX').onclick=async()=>{z.del=true;await ptGrava(p);ptDetalhe(k)}}
async function ptGerar(p,sem=4){const H=ptHoje(),fim=addDays(H,7*sem),ex=new Set((p.sessoes||[]).map(s=>s.data+' '+s.h));let n=0,kk=ptPacote(p),rest=kk?kk.rest-(p.sessoes||[]).filter(s=>s.estado==='marcada'&&s.pac===kk.id&&s.data>=H).length:Infinity;
  for(let d=H;d<=fim;d=addDays(d,1))for(const h of p.horario||[]){if(ptDia(d)!==h.wd||ex.has(d+' '+h.h)||rest<=0)continue;p.sessoes.push({id:'s'+rndU(6),data:d,h:h.h,dur:h.dur||60,tipo:'presencial',estado:'marcada',pac:kk&&kk.id});n++;rest--}
  await ptGrava(p);say(n?`${n} sessões marcadas até ${dPT(fim)}${kk&&rest<=0?' (o pacote não dá para mais)':''}.`:'Já estavam todas marcadas.');if(PTF.sel)ptDetalhe(p.k)}
async function ptCal(p,s){const ini=s.data+'T'+(s.h||'19:00')+':00',f=new Date(new Date(ini).getTime()+(s.dur||60)*6e4),pad=n=>String(n).padStart(2,'0'),fim=`${f.getFullYear()}-${pad(f.getMonth()+1)}-${pad(f.getDate())}T${pad(f.getHours())}:${pad(f.getMinutes())}:00`;
  const tit=`PT – ${p.nome}${s.tipo==='online'?' (online)':''}`,loc=p.modo==='externo'?p.local:'';const mcp=await MCP();
  if(mcp){try{await mcp.callTool('Google Calendar','create_event',{summary:tit,startTime:ini,endTime:fim,location:loc,description:'Sessão de treino personalizado (Sala PT, app Avaliação física LP).',overrideReminders:[{method:'popup',minutes:60}]});say('Sessão posta no Google Calendar, com lembrete 1 hora antes.');return}catch(e){}}
  const z=x=>x.replace(/[-:]/g,'');open(`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(tit)}&dates=${z(ini)}/${z(fim)}&ctz=Europe/Lisbon&location=${encodeURIComponent(loc)}&details=${encodeURIComponent('Sessão de treino personalizado (Sala PT).')}`,'_blank','noopener')}

/* ---------- Excel ---------- */
async function ptExportar(){const dl=await window.claude?.use?.('downloads');if(!dl){say('Neste ecrã não é possível descarregar ficheiros.');return}try{await getXlsx()}catch(e){say('Sem ligação para gerar o Excel.');return}
  const D=d=>d?new Date(d+'T12:00'):null,L=ptL();
  const c=L.map(p=>{const k=ptPacote(p),v=ptAval(p),pr=ptProx(p),a=ptAssid(p);return {'Cliente':p.nome,'Tipo':p.modo==='externo'?'Externo':'Pessoal','Local':p.modo==='externo'?p.local:'','Estado':{ativo:'Ativo',pausa:'Em pausa',terminado:'Terminado'}[p.estado||'ativo'],'Objetivo':p.obj||'',
    'Pacote':k?k.nome:'','Sessões do pacote':k?k.total:null,'Usadas':k?k.usadas:null,'Por usar':k?k.rest:null,'Validade':D(k&&k.validade),'Próxima sessão':D(pr&&pr.data),'Hora':pr?pr.h:'','Próxima avaliação':v.nunca?null:D(v.prox),'Última avaliação':D(v.ult&&v.ult.data),'Assiduidade 30 dias (%)':a?a.pct:null,'Horário fixo':(p.horario||[]).map(h=>`${PTWD[h.wd]} ${h.h}`).join(', ')}});
  const s=L.flatMap(p=>(p.sessoes||[]).map(x=>({'Cliente':p.nome,'Local':ptLocal(p),'Data':D(x.data),'Hora':x.h,'Duração (min)':x.dur||60,'Tipo':x.tipo,'Estado':PTE[x.estado][0],'Esforço (0-10)':x.rpe,'Carga (UA)':x.rpe!=null?x.rpe*(x.dur||60):null,'Pacote':((p.pacotes||[]).find(z=>z.id===x.pac)||{}).nome||'','Nota':x.nota||''}))).sort((a,b)=>a.Data-b.Data);
  const k=L.flatMap(p=>(p.pacotes||[]).filter(z=>!z.del).map(z=>({'Cliente':p.nome,'Pacote':z.nome,'Sessões':z.total,'Início':D(z.inicio),'Validade':D(z.validade),'Preço (€)':z.preco,'Pago':z.pago?'Sim':'Não'})));
  const wb=XLSX.utils.book_new(),mk=(rs,nm)=>{if(!rs.length)rs=[{'':'sem dados'}];const ws=XLSX.utils.json_to_sheet(rs,{cellDates:true});ws['!cols']=Object.keys(rs[0]).map(h=>({wch:Math.max(10,h.length+2)}));for(const q in ws){if(q[0]!=='!'&&ws[q].t==='d')ws[q].z='dd/mm/yyyy'}XLSX.utils.book_append_sheet(wb,ws,nm)};
  mk(c,'Clientes PT');mk(s,'Sessões');mk(k,'Pacotes');
  try{await dl.save({filename:`Sala_PT_${today()}.xlsx`,data:new Blob([XLSX.write(wb,{bookType:'xlsx',type:'array',cellDates:true})],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})});say(`Excel da Sala PT guardado: ${c.length} clientes, ${s.length} sessões.`)}catch(e){say(e&&e.code==='declined'?'Descarga cancelada.':'Não foi possível guardar o Excel.')}}
/* importar: reconhece colunas comuns (nome, local, sessões, usadas, início, validade, telefone, objetivo, preço, pago, horário) */
const PTCOL={nome:/^(nome|cliente|aluno)/,local:/(local|gin[aá]sio|est[uú]dio|cl[ií]nica|onde)/,total:/(sess(õ|o)es|aulas|pacote|total)(?!.*(usad|feit|dad|realiz|falt|rest))/,usadas:/(usad|feit|dad|realiz)/,rest:/(falt|rest|por usar|dispon)/,inicio:/(in[ií]cio|come[cç]o|data de compra|desde)/,validade:/(validade|fim|termina|expira|at[eé])/,tel:/(tel|telem|contacto|whats)/,obj:/(objetivo|meta)/,preco:/(pre[cç]o|valor|€|euro)/,pago:/(pago|pagamento)/,horario:/(hor[aá]rio|dias)/};
async function ptImportar(fl){try{await getXlsx()}catch(e){say('Sem ligação para ler o Excel.');return}let rows=[];
  try{const wb=XLSX.read(await fl.arrayBuffer(),{cellDates:true});const ws=wb.Sheets[wb.SheetNames[0]];rows=XLSX.utils.sheet_to_json(ws,{defval:'',raw:true})}catch(e){say('Não consegui ler esse ficheiro.');return}
  if(!rows.length){say('A folha está vazia.');return}const H=Object.keys(rows[0]),M={};Object.entries(PTCOL).forEach(([c,re])=>{const h=H.find(x=>re.test(kNome(x))&&!Object.values(M).includes(x));if(h)M[c]=h});
  if(!M.nome){M.nome=H[0]}
  const dt=v=>{if(!v)return '';if(v instanceof Date)return v.toISOString().slice(0,10);const m=String(v).match(/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/);if(m){const y=m[3].length===2?'20'+m[3]:m[3];return `${y}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`}const m2=String(v).match(/\d{4}-\d{2}-\d{2}/);return m2?m2[0]:''};
  const nb=v=>{const n=parseFloat(String(v).replace(',','.').replace(/[^\d.]/g,''));return isFinite(n)?n:null};
  const P=rows.map(r=>{const nome=String(r[M.nome]||'').trim();if(!nome)return null;const tot=nb(r[M.total]),us=nb(r[M.usadas]),re=nb(r[M.rest]);
    const total=tot||(us!=null&&re!=null?us+re:null),usadas=us!=null?us:total!=null&&re!=null?total-re:0;const loc=M.local?String(r[M.local]||'').trim():'';
    return {nome,local:loc&&!/^(pessoal|meu|pr[oó]prio)$/i.test(loc)?loc:'',total,usadas:Math.max(0,usadas||0),inicio:dt(r[M.inicio]),validade:dt(r[M.validade]),tel:M.tel?String(r[M.tel]||'').trim():'',obj:M.obj?String(r[M.obj]||'').trim():'',preco:M.preco?nb(r[M.preco]):null,pago:M.pago?/^(s|sim|y|yes|pago|true|1)/i.test(String(r[M.pago])):false,ja:!!ptDe(kNome(nome))}}).filter(Boolean);
  const map=Object.entries(M).map(([c,h])=>`<li><b>${esc(h)}</b> → ${{nome:'nome',local:'local',total:'sessões do pacote',usadas:'sessões usadas',rest:'sessões por usar',inicio:'início',validade:'validade',tel:'telemóvel',obj:'objetivo',preco:'preço',pago:'pago',horario:'horário'}[c]}</li>`).join('');
  ptForm(`Importar ${P.length} cliente${P.length===1?'':'s'}`,`<p class="ptN">Colunas reconhecidas em <b>${esc(fl.name)}</b>:</p><ul class="ptMp">${map}</ul>
   <div class="ptPv"><table class="ptTa"><thead><tr><th>Cliente</th><th>Local</th><th>Pacote</th><th>Validade</th></tr></thead><tbody>${P.slice(0,30).map(x=>`<tr class="${x.ja?'ja':''}"><td>${esc(x.nome)}${x.ja?'<small>já está na Sala PT: atualiza o pacote</small>':LIST.some(y=>kNome(y.nome)===kNome(x.nome))?'<small>com avaliações na app</small>':''}</td><td>${esc(x.local||'Pessoal')}</td><td>${x.total?`${x.usadas} de ${x.total}`:'–'}</td><td>${x.validade?dPT(x.validade):'–'}</td></tr>`).join('')}</tbody></table></div>
   ${P.length>30?`<p class="ptN">… e mais ${P.length-30}.</p>`:''}<p class="ptN">As datas de cada sessão antiga não vêm na folha: as já usadas ficam contadas no pacote, e a partir de agora registas cada sessão aqui.</p>`,async()=>{let n=0;
    for(const x of P){const k=kNome(x.nome);let p=ptDe(k);if(!p){p={id:'p'+rndU(6),k,nome:(LIST.find(y=>kNome(y.nome)===k)||{}).nome||x.nome,modo:x.local?'externo':'pessoal',local:x.local,estado:'ativo',inicio:x.inicio||ptHoje(),horario:[],pacotes:[],sessoes:[],faltaConta:true};ENT.pt.push(p)}
      if(x.tel)p.tel=x.tel;if(x.obj)p.obj=x.obj;if(x.total){const z=p.pacotes.find(q=>!q.del&&q.inicio===(x.inicio||'')&&q.total===x.total);if(z)z.usadas0=x.usadas;else p.pacotes.push({id:'k'+rndU(6),nome:`Pacote ${x.total} sessões`,total:x.total,inicio:x.inicio||ptHoje(),validade:x.validade,usadas0:x.usadas,preco:x.preco,pago:x.pago})}p.upd=Date.now();n++}
    await entGravar();ptSyncLogo();acesso('Importou clientes para a Sala PT',`${n} clientes`);$('setModal').classList.remove('on');ptUI();say(`${n} clientes importados para a Sala PT.`)})}

/* ---------- eventos ---------- */
document.addEventListener('click',async e=>{const b=e.target.closest('[data-pt]');if(!b||!b.closest('#vPT,#setModal,#vHoje'))return;const a=b.dataset.pt,k=b.dataset.k||PTF.sel,p=k&&ptDe(k);
  if(a==='novo')return ptNovo();if(a==='imp'){const i=document.createElement('input');i.type='file';i.accept='.xlsx,.xls,.csv';i.onchange=()=>i.files[0]&&ptImportar(i.files[0]);i.click();return}
  if(a==='exp')return ptExportar();if(a==='fil'){PTF.f=b.dataset.v;ptUI();if(b.closest('.ptK,.ptAt'))$('ptQ')&&document.querySelector('.ptCl').scrollIntoView({behavior:'smooth',block:'start'});return}if(a==='sem'){PTF.seg=b.dataset.d;return ptUI()}
  if(a==='ver'){PTF.tab='res';return ptDetalhe(b.dataset.k)}if(a==='verpac'){PTF.tab='pac';return ptDetalhe(b.dataset.k)}
  if(a==='ses+k'&&p){const dentro=!!b.closest('#ptD');PTF.sel=dentro?k:null;return ptSessao(k,null)}if(a==='tab'){PTF.tab=b.dataset.v;return ptDetalhe(PTF.sel)}
  if(a==='volta'){return PTF.sel&&ptDe(PTF.sel)?ptDetalhe(PTF.sel):$('setModal').classList.remove('on')}
  if(a==='ses+'){if(b.closest('#vPT'))PTF.sel=null;return ptSessao(PTF.sel,null,b.dataset.d)}
  if(a==='ses'){if(b.closest('#vPT'))PTF.sel=b.dataset.k;return ptSessao(k,b.dataset.id)}
  if(a==='est'&&p){const s=p.sessoes.find(z=>z.id===b.dataset.id);if(s){s.estado=b.dataset.v;await ptGrava(p);say(s.estado==='feita'?`${p.nome.split(/\s+/)[0]}: sessão feita.${(()=>{const kk=ptPacote(p);return kk?` Faltam ${kk.rest} no pacote.`:''})()}`:`${p.nome.split(/\s+/)[0]}: falta registada.`)}return}
  if(a==='pac+'&&p)return ptPacoteForm(k);if(a==='pac'&&p)return ptPacoteForm(k,b.dataset.id);
  if(a==='ho+'&&p){p.horario=p.horario||[];p.horario.push({wd:+$('ptHw').value,h:$('ptHh').value||'19:00',dur:+$('ptHd').value});p.horario.sort((x,y)=>((x.wd+6)%7)-((y.wd+6)%7));await ptGrava(p);return ptDetalhe(k)}
  if(a==='ho-'&&p){p.horario.splice(+b.dataset.i,1);await ptGrava(p);return ptDetalhe(k)}
  if(a==='gerar'&&p)return ptGerar(p);
  if(a==='aval-cal'&&p){const v=ptAval(p);$('setModal').classList.remove('on');return agendar(p.nome,v.atraso||v.nunca?addDays(ptHoje(),3):v.prox,b)}
  if(a==='aval-agora'&&p){$('setModal').classList.remove('on');PTF.sel=null;const v=ptAval(p);if(v.ult)reavaliar(v.ult);else{limparTudo();$('nome').value=p.nome;$('nome').dispatchEvent(new Event('input',{bubbles:true}))}view('av');return}
  if(a==='dist'&&p){$('setModal').classList.remove('on');PTF.sel=null;distNovo.modo=LIST.some(x=>kNome(x.nome)===k)?'curta':'completa';return distNovo(p.nome)}
  if(a==='acomp'&&p){if(!LIST.some(x=>kNome(x.nome)===k)){say('O acompanhamento em casa precisa de uma avaliação anterior deste cliente.');return}$('setModal').classList.remove('on');PTF.sel=null;return acompNovo(p.nome)}
  if(a==='ficha'&&p){$('setModal').classList.remove('on');PTF.sel=null;return abrirFicha((LIST.filter(x=>kNome(x.nome)===k).at(-1)||{}).nome||p.nome)}
  if(a==='rem'&&p){if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Toca outra vez para confirmar';return}p.del=true;p.upd=Date.now();await entGravar();ptSyncLogo();PTF.sel=null;$('setModal').classList.remove('on');ptUI();say(`${p.nome} saiu da Sala PT (as avaliações ficam na app).`)}});
document.addEventListener('change',async e=>{const t=e.target;if(!t.closest('#ptD'))return;const p=ptDe(PTF.sel);if(!p)return;const s=t.dataset.id&&(p.sessoes||[]).find(z=>z.id===t.dataset.id);
  if(t.dataset.pt==='est-s'&&s){s.estado=t.value;await ptGrava(p);ptDetalhe(p.k)}if(t.dataset.pt==='rpe'&&s){s.rpe=t.value===''?null:+t.value;await ptGrava(p)}});
document.getElementById('setModal').addEventListener('click',e=>{if(e.target.closest('[data-x]'))PTF.sel=null},true);

/* ---------- marca "PT" na lista de clientes e na ficha; lembretes no sino ---------- */
{const _h=hist;hist=function(){const r=_h.apply(this,arguments);try{if(ENT&&ENT.pt)document.querySelectorAll('#hist .fiNome,#hist [data-ficha]').forEach(el=>{const n=el.dataset.ficha||el.textContent,p=ptDe(kNome(n));if(p&&!el.querySelector('.ptTag'))el.insertAdjacentHTML('beforeend',` <span class="ptTag" title="Cliente da Sala PT · ${esc(ptLocal(p))}">PT</span>`)})}catch(e){}return r}}
NTIPO.pt=['Sala PT','','◆'];
async function ptLembretes(){if(!ENT||!ENT.pt||typeof notifNova!=='function')return;await notifLer();const H=ptHoje(),V=window.__lpV;let feito=(V&&V.aberto()&&await V.ler('ptAvisos'))||{};
  for(const p of ptL().filter(z=>z.estado==='ativo'))for(const a of ptAlertas(p)){if(a[0]==='m'&&!/Reavaliação/.test(a[1]))continue;const ch=p.k+'|'+a[1];if(feito[ch]&&feito[ch]>addDays(H,-7))continue;
    if(a[0]==='bad'||/Faltam|terminado|expirar|Reavaliação a chegar/.test(a[1])){const n=notifNova('pt',p.nome);n.txt=`${p.nome}: ${a[1].toLowerCase()}. ${a[2]}`;feito[ch]=H}}
  const amanha=addDays(H,1),S=ptL().flatMap(p=>(p.sessoes||[]).filter(s=>s.data===amanha&&s.estado==='marcada').map(s=>({p,s})));if(S.length&&feito['amanha']!==H){const n=notifNova('pt','');n.txt=`Amanhã: ${S.map(z=>`${z.s.h} ${z.p.nome.split(/\s+/)[0]}`).join(', ')}.`;feito['amanha']=H}
  if(V&&V.aberto())await V.gravar('ptAvisos',feito);await notifGravar()}
(function arr(){if(window.__lpV&&window.__lpV.aberto()&&ENT){ptLembretes().catch(reportError);try{$('tPTN').textContent=ptL().flatMap(p=>(p.sessoes||[]).filter(s=>s.data===ptHoje()&&s.estado==='marcada')).length||''}catch(e){}return}setTimeout(arr,2500)})();
window.__lpPT={L:ptL,pacote:ptPacote,alertas:ptAlertas,aval:ptAval,carga:ptCarga,importar:ptImportar};
