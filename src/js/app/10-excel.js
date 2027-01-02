/* Excel */
/* v85: um ficheiro Excel preparado para atacar mexe nas propriedades de base do JavaScript (CVE-2023-30533): se acontecer, desfaz e recusa o ficheiro */
function xlsxSeguro(){if(XLSX.__seg)return;const P=[Object.prototype,Array.prototype,String.prototype],ler=XLSX.read,foto=()=>P.map(p=>new Map(Reflect.ownKeys(p).map(k=>[k,Object.getOwnPropertyDescriptor(p,k)])));
  XLSX.read=function(){const a=foto();let r,e0=null;try{r=ler.apply(this,arguments)}catch(e){e0=e}let mau=false;P.forEach((p,i)=>{for(const k of Reflect.ownKeys(p)){const d=a[i].get(k),n=Object.getOwnPropertyDescriptor(p,k);if(!d){delete p[k];mau=true}else if('value' in d&&d.value!==n.value&&k!=='length'){Object.defineProperty(p,k,d);mau=true}}});
    if(mau)throw new Error('Ficheiro recusado por segurança');if(e0)throw e0;return r};XLSX.__seg=1}
let xlsxP=null;const getXlsx=()=>xlsxP||(xlsxP=loadJs('https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js').then(xlsxSeguro).catch(e=>{xlsxP=null;throw e}));
$('bXls').addEventListener('click',async()=>{
  if(!LIST.length){say('Ainda não há avaliações para exportar.');return}
  const dl=await window.claude?.use?.('downloads');if(!dl){say('Neste ecrã não é possível descarregar ficheiros.');return}
  try{await getXlsx()}catch(e){say('Sem ligação para gerar o Excel.');return}
  const r1=v=>v==null||!isFinite(v)?null:Math.round(v*10)/10,r2=v=>v==null||!isFinite(v)?null:Math.round(v*100)/100;
  const L=[...LIST].sort((a,b)=>String(a.nome).localeCompare(String(b.nome),'pt')||(a.data<b.data?-1:1));
  const rows=L.map(x=>({'Cliente':x.nome,'Data':x.data?new Date(x.data+'T12:00'):null,'Origem':x.origem==='pc'?'Premium Coach':'App','Sexo':x.sexo==='f'?'F':'M','Idade':x.idade??null,'Objetivo':x.obj||'',
    'Peso (kg)':r1(x.peso),'Altura (cm)':r1(x.altura),'IMC':r1(x.imc),'% MG':r1(x.mg),'Massa gorda (kg)':r1(x.mgKg),'Massa magra (kg)':r1(x.mm),'Cintura (cm)':r1(x.cintura),'Anca (cm)':r1(x.anca),'Cintura/altura':r2(x.rca),'Cintura/anca':r2(x.rcq),
    'Braço (cm)':r1(x.per&&x.per.braco),'Tórax (cm)':r1(x.per&&x.per.torax),'Coxa (cm)':r1(x.per&&x.per.coxa),'Gémeo (cm)':r1(x.per&&x.per.gemeo),'TA sistólica':x.pas??null,'TA diastólica':x.pad??null,'FC repouso':x.fcr??null,
    'TMB (kcal)':x.tmb?Math.round(x.tmb):null,'Gasto diário (kcal)':x.get?Math.round(x.get):null,'Índice aptidão (0-5)':r1(x.testes&&x.testes.avg),'PAR-Q+':x.origem==='pc'?'':x.pqInc?'Incompleto':x.pqL?(x.pqAuth?'Sim, com autorização médica':'Sim, requer autorização'):'Sem restrições','Próxima reavaliação':x.reav?new Date(x.reav+'T12:00'):null}));
  const ev=[];const G=new Map();L.forEach(x=>{const k=String(x.nome).toLowerCase();if(!G.has(k))G.set(k,[]);G.get(k).push(x)});
  G.forEach(a=>{const p=a[0],u=a[a.length-1],d=(k)=>p[k]!=null&&u[k]!=null&&a.length>1?r1(u[k]-p[k]):null;
    ev.push({'Cliente':u.nome,'Avaliações':a.length,'Primeira':new Date(p.data+'T12:00'),'Última':new Date(u.data+'T12:00'),'Peso inicial':r1(p.peso),'Peso atual':r1(u.peso),'Δ peso (kg)':d('peso'),'% MG inicial':r1(p.mg),'% MG atual':r1(u.mg),'Δ % MG':d('mg'),'Δ massa magra (kg)':d('mm'),'Cintura inicial':r1(p.cintura),'Cintura atual':r1(u.cintura),'Δ cintura (cm)':d('cintura')})});
  const wb=XLSX.utils.book_new(),mk=(rs,nm)=>{const ws=XLSX.utils.json_to_sheet(rs,{cellDates:true});const ks=Object.keys(rs[0]||{});ws['!cols']=ks.map(k=>({wch:Math.max(10,k.length+2,...rs.map(r=>r[k] instanceof Date?11:String(r[k]??'').length+1).slice(0,200))}));ws['!autofilter']={ref:ws['!ref']};
    for(const c in ws){if(c[0]!=='!'&&ws[c].t==='d')ws[c].z='dd/mm/yyyy'}XLSX.utils.book_append_sheet(wb,ws,nm)};
  mk(rows,'Avaliações');mk(ev,'Evolução por cliente');
  const out=XLSX.write(wb,{bookType:'xlsx',type:'array',cellDates:true});
  try{await dl.save({filename:`Avaliacoes_LP_${today()}.xlsx`,data:new Blob([out],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})});say(`Excel com ${rows.length} avaliação(ões) de ${G.size} cliente(s) guardado.`)}
  catch(e){say(e&&e.code==='declined'?'Descarga cancelada.':'Não foi possível guardar o Excel.')}});

/* ---------- v17: separadores, barra de ações, modo sessão ---------- */
const SECS=ETAPAS.flatMap(e=>e[1]);
function view(v){const c=v==='cli';document.body.classList.toggle('cli',c);$('tAv').classList.toggle('on',!c);$('tCl').classList.toggle('on',c);$('tAv').setAttribute('aria-selected',!c);$('tCl').setAttribute('aria-selected',c);
  if(c){$('cliEmpty').hidden=LIST.length>0;hist()}scrollTo({top:0})}
$('tAv').onclick=()=>view('av');$('tCl').onclick=()=>view('cli');
const abrirTudo=()=>SECS.forEach(id=>$(id).classList.remove('fold'));
SECS.forEach((id,k)=>{const sec=$(id),h=sec.querySelector('h2');sec.dataset.fold='';h.insertAdjacentHTML('beforeend','<span class="fs"></span>');
  h.addEventListener('click',()=>{if(!document.body.classList.contains('passo'))sec.classList.toggle('fold')});
  if(k<SECS.length-1){const d=document.createElement('div');d.className='nxt';d.innerHTML=`<button type="button">Concluído · seguinte ›</button>`;sec.appendChild(d);
    d.firstChild.onclick=()=>{if(document.body.classList.contains('passo')){secAtiva(SECS[k+1]);return}sec.classList.add('fold');const nx=$(SECS[k+1]);nx.classList.remove('fold');requestAnimationFrame(()=>nx.scrollIntoView({behavior:'smooth',block:'start'}))}}});
$('secnav').addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;const id=a.getAttribute('href').slice(1);$(id)?.classList.remove('fold');if(document.body.classList.contains('passo')&&SECS.includes(id)){e.preventDefault();e.stopImmediatePropagation();secAtiva(id)}},true);
LP.on('registo:antes',()=>{view('av');abrirTudo()});
const _reav=reavaliar;reavaliar=function(x){view('av');abrirTudo();return _reav(x)};
const _limpar=limparTudo;limparTudo=function(){abrirTudo();return _limpar()};
window.__lpGo=d=>{try{if(d==='nova'){limparTudo();view('av');scrollTo(0,0);setTimeout(()=>$('nome').focus(),950)}
  else if(d==='reav'){view('cli');setTimeout(()=>{const w=$('reavWrap');w&&w.scrollIntoView({behavior:'smooth',block:'start'})},950)}
  else if(d==='ult'){const x=LIST.slice().sort((a,b)=>a.data<b.data?1:-1)[0];if(x){abrirRegisto(x);scrollTo(0,0)}}}catch(e){}};
$('asum').onclick=()=>irSec('sec-fim');
document.addEventListener('click',e=>{const m=document.querySelector('.more');if(m.open&&!m.contains(e.target))m.open=false;if(e.target.closest('.more>div button'))m.open=false});

