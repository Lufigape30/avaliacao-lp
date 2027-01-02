/* v72: Hoje e os três espaços. A app abre no dia: quem vem a seguir, o que está por registar e, no máximo, três coisas que
   precisam de ti, cada uma com o próximo passo. Os separadores passam a ser espaços: Hoje · Pessoas (Todos | Sala PT) · Estúdio
   (a avaliação). Não há dados novos: Hoje só lê o que a app já guarda (Sala PT, reavaliações, pulsos, notificações, rascunho)
   e chama as ações que já existiam. Nenhuma mensagem sai sozinha: os botões de mensagem abrem o WhatsApp para rever e enviar. */
const HJ={mais:false,t:0};
/* ---------- os três espaços ---------- */
{const av=$('tAv'),cl=$('tCl'),pt=$('tPT');
 av.insertAdjacentHTML('beforebegin','<button type="button" role="tab" id="tHj" aria-selected="false">Hoje</button>');av.before(cl);
 av.textContent='Estúdio';cl.firstChild.textContent='Pessoas';
 $('vCli').insertAdjacentHTML('beforebegin','<section id="vHoje" aria-label="Hoje"><div class="hjW" id="hjW"></div></section><div id="pesSeg" role="tablist" aria-label="Pessoas"><button type="button" role="tab" id="pTd" aria-selected="true">Todos</button></div>');
 $('pesSeg').appendChild(pt);$('pTd').onclick=()=>view('cli');
 const marca=(b,on)=>{b.classList.toggle('on',on);b.setAttribute('aria-selected',on)};
 const _v72=view;view=function(v){const hj=v==='hoje',r=hj?null:_v72.apply(this,arguments),B=document.body.classList;
   B.toggle('hoje',hj);if(hj){B.remove('cli','pt','navEsc');marca(pt,false);scrollTo({top:0})}
   marca($('tHj'),hj);marca(cl,v==='cli'||v==='pt');marca(av,!hj&&v!=='cli'&&v!=='pt');marca($('pTd'),v==='cli');
   try{sessionStorage.setItem('lp-vista',v)}catch(e){}
   if(hj){HJ.mais=false;hjUI(true)}return r};
 $('tHj').onclick=()=>view('hoje')}
/* ao desbloquear abre em Hoje; ao recarregar a página volta ao espaço onde estavas */
{const _go=window.__lpGo;window.__lpGo=d=>d==='hoje'?view('hoje'):_go(d);
 let v='',u=0;try{v=sessionStorage.getItem('lp-vista');u=+sessionStorage.getItem('lp-unlocked')}catch(e){}
 if(u&&!window.__lpComp&&['hoje','cli','pt'].includes(v))setTimeout(()=>{if(!document.body.classList.contains('comp'))view(v)},0)}

/* ---------- dados do dia ---------- */
const hjMin=h=>{const [a,b]=String(h||'0:0').split(':');return +a*60+ +b};
const hjAgora=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const hjPn=n=>String(n||'').trim().split(/\s+/)[0];
const hjUlt=k=>LIST.filter(x=>x.origem!=='pc'&&kNome(x.nome)===k).sort((a,b)=>a.data<b.data?1:-1)[0]||null;
function hjDia(){const H=today(),L=ENT&&ENT.pt?ptL().filter(p=>p.estado!=='terminado'):[],now=hjAgora();
  const S=L.flatMap(p=>(p.sessoes||[]).filter(s=>s.data===H&&s.estado!=='desmarcou').map(s=>({t:'pt',h:s.h||'',s,p,nome:p.nome,k:p.k,
    st:s.estado==='feita'?'feita':s.estado==='falta'?'falta':hjMin(s.h)+(s.dur||60)<now?'registar':'vem'})));
  const vis=new Set();LIST.filter(x=>x.origem!=='pc'&&x.data===H).forEach(x=>{const k=kNome(x.nome);if(!vis.has(k)){vis.add(k);S.push({t:'av',h:'',x,nome:x.nome,k,st:'feita'})}});
  const G=new Set(LIST.filter(x=>x.agendada===H).map(x=>kNome(x.nome)));G.forEach(k=>{const u=hjUlt(k);if(u&&u.agendada===H&&!vis.has(k))S.push({t:'av',h:u.agG&&u.agH||'',x:u,nome:u.nome,k,st:'vem'})});
  S.sort((a,b)=>(a.h||'99')<(b.h||'99')?-1:1);return {S,prox:S.find(z=>z.st==='vem'&&z.h)||S.find(z=>z.st==='vem')||null}}
/* o que precisa de ti: uma linha por pessoa, a mais importante; quanto menor o número, mais urgente */
function hjPrecisa(){const C=[],H=today(),mete=(o,k,nome,de,txt,ac,q)=>C.push({o,k:k||kNome(nome),nome,de,txt,ac,q:q||''});
  (NOTIF||[]).filter(n=>!n.lida&&n.t!=='pt'&&NTIPO[n.t]).forEach(n=>mete(n.t==='med'?0:1.5,'',n.nome||'Um cliente',NTIPO[n.t][0],n.t==='med'?'Chegou o parecer do médico':'Respondeu e está por ver',`<button type="button" data-hj="nt" data-id="${esc(n.id)}">Abrir</button>`,notifQuando(n.quando)));
  if(ENT){clientesAtivos().forEach(c=>{const s=pulsoSinais(c).S[0];if(!s)return;const a=ACAO[s.t],tel=String(c.x.tel||'').replace(/\D/g,'').replace(/^(9\d{8})$/,'351$1');if(!a||s.t==='reav')return;
      mete(s.t==='saude'?.5:s.lvl==='bad'?1:3,c.k,c.nome,'Entre avaliações',s.txt,tel?`<a target="_blank" rel="noopener" href="https://wa.me/${tel}?text=${encodeURIComponent(a[2].replace('{n}',c.pn))}">Rever mensagem</a>`:`<button type="button" data-hj="ent">Ver o que fazer</button>`)});
    ptL().filter(p=>p.estado!=='terminado').forEach(p=>{const a=ptAlertas(p).find(z=>z[0]!=='m'&&z[3]);if(a)mete(a[0]==='bad'?2:4,p.k,p.nome,'Sala PT',a[1],ptAcBtn(p,a)||`<button type="button" data-pt="ver" data-k="${esc(p.k)}">Ver</button>`)})}
  clientesAtivos().forEach(c=>{const r=c.x.reav||addDays(c.x.data,56);if(r>=H||c.x.agendada>=H||(ENT&&ENT.pt&&ptDe(c.k)))return;const d=Math.round((new Date(H+'T12:00')-new Date(r+'T12:00'))/864e5);
    mete(d>14?2.5:3.5,c.k,c.nome,'Reavaliação',`Passou a data há ${d} ${d===1?'dia':'dias'}`,`<button type="button" data-cal-nome="${esc(c.nome)}" data-cal-d="${addDays(H,3)}">Agendar</button>`)});
  const M=new Map();C.sort((a,b)=>a.o-b.o).forEach(z=>{const y=M.get(z.k);y?y.n++:M.set(z.k,{...z,n:0})});return [...M.values()]}
function hjDepois(){const H=today(),am=addDays(H,1),A=ENT&&ENT.pt?ptL().flatMap(p=>(p.sessoes||[]).filter(s=>s.data===am&&s.estado==='marcada').map(s=>({h:s.h,n:p.nome}))).sort((a,b)=>a.h<b.h?-1:1):[];
  const R=clientesAtivos().filter(c=>{const r=c.x.agendada>H?c.x.agendada:c.x.reav;return r>H&&r<=addDays(H,7)}).length,T=[];
  if(A.length)T.push(`Amanhã: ${A.length} ${A.length===1?'sessão':'sessões'}, ${A.length===1?'':'a primeira '}às ${A[0].h} com ${hjPn(A[0].n)}.`);
  if(R)T.push(`${R} ${R===1?'reavaliação':'reavaliações'} nos próximos 7 dias.`);return T.join(' ')}

/* ---------- ecrã ---------- */
function hjQuando(z){if(!z.h)return 'Hoje';const d=hjMin(z.h)-hjAgora();return d>0?(d<60?`em ${d} min`:`em ${Math.floor(d/60)} h${d%60?' '+d%60:''}`):'a decorrer'}
function hjDestaque(z){const p=z.p,av=z.t==='pt'?ptAval(p):null,dev=z.t==='av'||av.nunca||av.prox<=today(),F=[];
  if(z.t==='pt'){const k=ptPacote(p),c=clientesAtivos().find(q=>q.k===z.k),s=c&&ENT?pulsoSinais(c).S.find(q=>q.t!=='reav'):null,nt=(p.sessoes||[]).filter(q=>q.nota&&q.estado==='feita'&&q.data<today()).sort((a,b)=>a.data<b.data?1:-1)[0];
    if(s)F.push(`<b class="hjAt">${esc(s.txt)}.</b>`);if(nt)F.push(`Última nota: ${esc(nt.nota)}${/[.!?]$/.test(nt.nota)?'':'.'}`);
    if(k&&!k.exp)F.push(k.rest===1?'Última sessão do pacote.':`Faltam ${k.rest} sessões no pacote.`);
    if(dev)F.push(av.nunca?'Ainda sem avaliação física.':av.prox===today()?'Hoje é dia de reavaliação.':`A reavaliação era a ${dPT(av.prox)}.`)}
  else F.push(`Última avaliação a ${dPT(z.x.data)}. Os dados fixos já vão preenchidos.`);
  const ja=z.h&&hjMin(z.h)<=hjAgora()+5,ses=`<button type="button" data-hj="reg" data-k="${esc(z.k)}" data-id="${z.s?z.s.id:''}"`,fic=`<button type="button" data-hj="ficha" data-k="${esc(z.k)}"`,ava=`<button type="button" data-hj="aval" data-k="${esc(z.k)}"`;
  const A=z.t==='av'?[ava+' class="pri">Começar avaliação</button>',fic+'>Ver a ficha</button>']:ja?[ses+' class="pri">Registar sessão</button>',dev?ava+'>Fazer avaliação</button>':fic+'>Ver a ficha</button>']:dev?[ava+' class="pri">Começar avaliação</button>',fic+'>Ver a ficha</button>']:[fic+' class="pri">Ver a ficha</button>',ses+'>Editar sessão</button>'];
  return `<div class="hjL hjD"><div class="hjH"><b>${z.h||'Hoje'}</b>${z.h?`<small>${hjQuando(z)}</small>`:''}</div><article><span class="hjEy">${z.t==='av'?'Reavaliação':`Treino · ${ptDur(z.s.dur||60)}${z.s.tipo==='online'?' · online':p.modo==='externo'?' · '+esc(ptLocal(p)):''}`}</span><h3>${esc(z.nome)}</h3>${F.length?`<p>${F.slice(0,3).join(' ')}</p>`:''}<div class="hjB">${A.join('')}</div></article></div>`}
function hjLinha(z){const sub=z.t==='av'?(z.st==='feita'?'Avaliação guardada':'Reavaliação marcada'):`Treino · ${ptDur(z.s.dur||60)}${z.s.rpe!=null?` · esforço ${z.s.rpe} em 10`:''}`;
  const f=z.st==='feita'?`<span class="hjOk">Feito ✓</span>${z.s&&z.s.gid&&z.s.rpe==null?`<span class="hjQ"><button type="button" data-pt="est" data-v="falta" data-k="${esc(z.k)}" data-id="${z.s.id}">Faltou</button></span>`:''}`:z.st==='falta'?'<span class="hjFa">Faltou</span>':z.st==='registar'?`<span class="hjQ"><button type="button" data-pt="est" data-v="feita" data-k="${esc(z.k)}" data-id="${z.s.id}">Feita</button><button type="button" data-pt="est" data-v="falta" data-k="${esc(z.k)}" data-id="${z.s.id}">Faltou</button></span>`:'';
  return `<div class="hjL"><div class="hjH">${z.h||'—'}</div><div class="hjR ${z.st}"><button type="button" class="hjN" data-hj="ficha" data-k="${esc(z.k)}"><b>${esc(z.nome)}</b><small>${sub}</small></button>${f}</div></div>`}
function hjUI(entra){const w=$('hjW');if(!w||!document.body.classList.contains('hoje'))return;
  if(entra){w.classList.remove('ent');void w.offsetWidth;w.classList.add('ent');Promise.all([entLer().catch(()=>{}),notifLer().catch(()=>{})]).then(()=>hjUI())}
  const D=new Date(),dt=D.toLocaleDateString('pt-PT',{weekday:'long',day:'numeric',month:'long'}).replace(/^./,q=>q.toUpperCase()),{S,prox}=hjDia(),P=hjPrecisa(),N=HJ.mais?P:P.slice(0,3),dep=hjDepois(),
    vazio=!LIST.length&&!(ENT&&ENT.pt&&ptL().length),nr=$('nome').value.trim(),rasc=$('draft').classList.contains('on')||(sujo&&nr),dem=$('demoB')&&!$('demoB').hidden;
  const h=`<div class="hjT"><div><span class="hjEy">${esc(dt)}</span><h2>O teu dia</h2></div><button type="button" class="hjNv" data-hj="nova">+ Nova<i> avaliação</i></button></div>
   <button type="button" class="hjS" data-hj="proc"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg><span>Procurar uma pessoa ou uma ação</span><kbd>Ctrl K</kbd></button>
   ${rasc&&!dem?`<div class="hjRa"><p><b>Tens uma avaliação por terminar${nr?': '+esc(nr):''}</b></p><button type="button" data-hj="rasc">Continuar</button></div>`:''}
   ${vazio?`<div class="hjVz"><h3>Começa pela primeira avaliação</h3><p>A partir daí, este ecrã diz-te todos os dias quem vem a seguir e quem precisa de ti.</p><div class="hjB"><button type="button" class="pri" data-hj="nova">Fazer a primeira avaliação</button><button type="button" data-hj="demo">Ver com um exemplo</button></div></div>`
   :`<div class="hjG"><section class="hjDia" aria-label="Agenda de hoje">${S.length?S.map(z=>z===prox?hjDestaque(z):hjLinha(z)).join(''):`<div class="hjLv"><h3>Sem sessões marcadas para hoje</h3><p>${ENT&&ENT.pt&&ptL().length?'Podes marcar na Sala PT ou na Agenda.':'As sessões que marcares na Sala PT aparecem aqui.'}</p><div class="hjB"><button type="button" data-hj="pt">Abrir a Sala PT</button></div></div>`}
     ${S.length&&!prox?'<p class="hjFim">Não tens mais nada marcado para hoje.</p>':''}${dep?`<p class="hjDe">${esc(dep)}</p>`:''}</section>
    <aside class="hjP" aria-label="Precisa de ti"><h3>Precisa de ti</h3>${N.map(z=>`<article><p class="hjPt"><b>${esc(z.nome)}</b><span>${z.q||esc(z.de)}</span></p><p class="hjPx">${esc(z.txt)}${z.n?`<small> · mais ${z.n} ${z.n===1?'assunto':'assuntos'}</small>`:''}</p>${z.ac}</article>`).join('')}
     ${P.length>3?`<button type="button" class="hjMa" data-hj="mais" aria-expanded="${HJ.mais}">${HJ.mais?'Mostrar só o essencial':`Ver mais ${P.length-3}`}</button>`:P.length?'':'<p class="hjNa">Está tudo em ordem.</p>'}</aside></div>`}`;
  if(HJ.h!==h){HJ.h=h;w.innerHTML=h}}
$('vHoje').addEventListener('click',e=>{const b=e.target.closest('[data-hj]');if(!b)return;const a=b.dataset.hj,k=b.dataset.k,u=k&&hjUlt(k);
  if(a==='nova'){const vai=()=>{limparTudo();view('av');setTimeout(()=>$('nome').focus(),80)};
    if($('draft').classList.contains('on')||(sujo&&$('nome').value.trim()))return agCaixa('Tens uma avaliação por terminar','<p>Se começares outra, o que não guardaste perde-se.</p>',[['Voltar a essa',()=>hjRasc(),1],['Começar outra',vai]]);return vai()}
  if(a==='rasc')return hjRasc();if(a==='proc')return abrirCmd();if(a==='pt')return view('pt');if(a==='demo'){view('av');$('bDemo').click();return}
  if(a==='mais'){HJ.mais=!HJ.mais;return hjUI()}
  if(a==='nt'){const n=(NOTIF||[]).find(z=>z.id===b.dataset.id);return n&&notifAcao(n)}
  if(a==='ent'){view('cli');return setTimeout(()=>{const w=$('entWrap');w&&w.scrollIntoView({behavior:'smooth',block:'start'})},200)}
  if(a==='ficha'){if(u)return abrirFicha(u.nome);if(ptDe(k)){PTF.tab='res';return ptDetalhe(k)}return}
  if(a==='reg'){PTF.sel=null;ptSessao(k,b.dataset.id);const s=$('psE');if(s&&s.value==='marcada'&&hjMin($('psH').value)<=hjAgora()+5)s.value='feita';return}
  if(a==='aval'){const p=ptDe(k),nm=u?u.nome:p&&p.nome;if(nm)agPessoaHoje(nm)}});
function hjRasc(){view('av');if($('draft').classList.contains('on'))$('dRec').click()}
/* começar a avaliação de alguém sem apagar outra a meio */
function agPessoaHoje(n){const vai=()=>agAbre('aval',n),meio=sujo&&$('nome').value.trim();
  if((meio&&agNorm(meio)!==agNorm(n))||$('draft').classList.contains('on'))return agCaixa('Tens uma avaliação por terminar','<p>Se avançares para outra pessoa, o que não guardaste perde-se.</p>',[['Voltar a essa',()=>hjRasc(),1],[`Avançar para ${n}`,vai]]);
  if(meio)return view('av');vai()}
/* mantém-se atual: quando os dados mudam, a cada minuto e ao voltar à janela */
const hjLogo=()=>{clearTimeout(HJ.t);HJ.t=setTimeout(()=>hjUI(),60)};
{const _p=ptUI;ptUI=function(){const r=_p.apply(this,arguments);hjLogo();return r};const _n=notifUI;notifUI=function(){const r=_n.apply(this,arguments);hjLogo();return r};const _h=hist;hist=function(){const r=_h.apply(this,arguments);hjLogo();return r}}
setInterval(()=>{if(!document.hidden)hjUI()},30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)hjUI()});
LP.on('registo:aberto',hjLogo);
window.view=view;window.__lpHoje={dia:hjDia,precisa:hjPrecisa,ui:hjUI};
