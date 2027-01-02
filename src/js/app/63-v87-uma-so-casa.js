/* v87: a Avaliação e a Agenda LP como uma só casa. Passar de uma para a outra na mesma janela, sem repetir o PIN nem perder a
   avaliação a meio; a Sala PT atualiza-se com as sessões da Agenda; a reavaliação marca-se na Agenda, com uma hora livre proposta. */
const AG_IRMA=AGENDA_URL==='agenda/';
let AGD=null,AGP=[],AGQ='';
/* ---------- passar para a Agenda ---------- */
async function agVai(o,u){const V=window.__lpV;if(V&&V.temCofre()&&V.aberto()){if(sujo&&!DEMO&&$('nome').value.trim())dSet({ts:Date.now(),x:registo()});await V.espera()}
  try{sessionStorage.setItem('lp-troca',String(Date.now()))}catch(e){}
  location.href=(u||AGENDA_URL)+(o?'#marcar='+b64u(new TextEncoder().encode(JSON.stringify(o))):'')}
if(AG_IRMA&&!window.__lpComp){const b=$('bAgenda');b.removeAttribute('target');b.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();agVai()};
  const _ag=agendar;agendar=async function(nome,d){agVai({t:LIST.some(x=>x.origem!=='pc'&&kNome(x.nome)===kNome(nome))?'reav':'aval',n:nome,d:d<today()?today():d})};
  /* de volta da Agenda: a avaliação que ficou a meio reabre sozinha */
  let veio=0;try{veio=Date.now()-(+sessionStorage.getItem('lp-troca')||0)<15e3?1:0;sessionStorage.removeItem('lp-troca')}catch(e){}
  if(veio){const _mr=mostrarRascunho;mostrarRascunho=function(d){_mr(d);let v='';try{v=sessionStorage.getItem('lp-vista')}catch(e){}if(v==='av'&&d&&d.x&&Date.now()-d.ts<36e5&&!/^#agenda=/.test(HASH0))$('dRec').click()}}}
/* ---------- receber as sessões ---------- */
const agAgora=()=>`${today()}T${new Date().toTimeString().slice(0,5)}`;
async function agIngere(){const V=window.__lpV;if(!AG_IRMA||!V||!V.aberto()||window.__lpComp||agIngere.p)return;agIngere.p=1;try{const dd=await V.ler('ag-dados'),l=dd&&dd.sessoes;if(l&&(!AGD||l.upd>AGD.upd))AGD={v:l.v,upd:l.upd};const D=AGD&&AGD.v;if(!D)return;
    await entLer();const nomes=[...new Map(LIST.filter(x=>x.origem!=='pc').map(x=>[kNome(x.nome),x.nome])).values()],ign=ENT.tag.filter(t=>/^ag-ign:/.test(t.id)&&t.v).map(t=>t.id.slice(7));
    const r=LPSES.junta(ENT.pt,D,{agora:agAgora(),nomes,ign});AGP=r.porLigar;AGQ=D.em?new Date(D.em).toLocaleString('pt-PT',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'}):'';
    /* um acerto automático nunca passa à frente do que escreveste noutro aparelho */
    if(r.mudou.length){r.mudou.forEach(p=>p.upd=(p.upd||0)+1);await entGravar();ptSyncLogo()}
    for(const x of LIST.filter(x=>x.origem!=='pc')){const u=hjUlt(kNome(x.nome));if(u!==x)continue;const k=LPSES.nk(x.nome),A=(D.A||[]).filter(z=>LPSES.nk(z[1])===k&&z[2]>x.data&&z[4]!=='desmarcou').sort((a,b)=>a[2]<b[2]?-1:1)[0];
      if(A){if(x.agendada!==A[2]||x.agG!==A[0]){x.agendada=A[2];x.agG=A[0];x.agH=A[3];x.guardado=Date.now();await gravar(x);r.mudou.push(x)}}
      else if(x.agG&&x.agendada>=D.de&&x.agendada<=D.a&&x.agendada>=today()){delete x.agendada;delete x.agG;delete x.agH;x.guardado=Date.now();await gravar(x);r.mudou.push(x)}}
    if(r.mudou.length||AGP.length!==agIngere.n){agIngere.n=AGP.length;const B=document.body.classList,m=$('setModal').classList.contains('on');if(B.contains('pt')&&!m)ptUI();if(B.contains('hoje')&&!m)hjUI();if(r.mudou.some(x=>x.agG))hist()}
  }catch(e){console.warn('agenda',e)}finally{agIngere.p=0}}
if(AG_IRMA&&!window.__lpComp){const _es=entSync;entSync=async function(){const V=window.__lpV;await _es.apply(this,arguments);try{const r=await sbReq('/rest/v1/registos?select=cifra&id=eq.agenda:sessoes');if(r.ok){const q=await r.json();if(q[0]&&q[0].cifra){const x=await V.dec(q[0].cifra);if(x&&x.v&&(!AGD||x.upd>AGD.upd))AGD=x}}}catch(e){}await agIngere()};
  Promise.resolve(window.__lpPronto).then(()=>setTimeout(agIngere,700));addEventListener('lp-desbloqueado',()=>setTimeout(agIngere,2200));
  addEventListener('lp-lock',()=>{AGD=null;AGP=[];agIngere.n=0});addEventListener('visibilitychange',()=>{if(!document.hidden)agIngere()});addEventListener('pageshow',e=>{if(e.persisted)location.reload()});setInterval(()=>{if(!document.hidden)agIngere()},6e4)}
/* ---------- Sala PT: o que falta ligar e de onde vêm as sessões ---------- */
if(AG_IRMA){const _ui=ptUI;ptUI=function(){_ui();const w=$('ptW'),h=w&&w.querySelector('.ptHd');if(!h||!AGD)return;
    h.insertAdjacentHTML('afterend',`<div class="agF${AGP.length?' at':''}"><p>${AGP.length?`<b>${AGP.length===1?'1 nome da Agenda':`${AGP.length} nomes da Agenda`}</b> sem cliente correspondente: ${esc(AGP.slice(0,3).map(z=>z.n).join(', '))}${AGP.length>3?'…':''}`:`As sessões PT vêm da Agenda${AGQ?`, lida a ${AGQ}`:''}.`}</p>${AGP.length?'<button type="button" class="pri" data-agl>Ligar</button>':'<button type="button" class="lk" data-agi0>Abrir a Agenda</button>'}</div>`)};
  document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-agl],[data-agi0],[data-agm]');if(!t)return;if(t.dataset.agm!=null){agVai({t:'pt',n:t.dataset.agm});return}t.dataset.agi0!=null?agVai():agLigar()});
  const _se=ptSessao;ptSessao=function(k,id,d){_se(k,id,d);const p=ptDe(k),s=id&&p&&(p.sessoes||[]).find(z=>z.id===id),c=$('psC'),F=$('setBox').querySelector('.ptFm');if(!F)return;
    if(s&&s.gid){['psD','psH','psU'].forEach(i=>$(i).disabled=true);if($('psX'))$('psX').remove();c.remove();F.insertAdjacentHTML('afterbegin','<p class="ptN">Esta sessão vem da Agenda: o dia, a hora e a duração mudam-se lá.</p>')}
    else if(c){c.textContent='Marcar antes na Agenda';c.onclick=()=>agVai({t:'pt',n:(p||ptDe($('psK').value)||{}).nome||'',d:$('psD').value,h:$('psH').value})}};
  /* ao renovar, as sessões dadas depois de o pacote acabar entram já no novo */
  const _pf=ptPacoteForm;ptPacoteForm=function(k,id){_pf(k,id);const p=ptDe(k),n=!id&&p?LPSES.fora(p):0;if(!n||!(p.pacotes||[]).some(z=>!z.del))return;$('pkU').value=n;$('pkU').closest('label').insertAdjacentHTML('afterend',`<p class="ptN">${n===1?'1 sessão dada':`${n} sessões dadas`} depois de o pacote anterior acabar: ${n===1?'entra':'entram'} neste.</p>`);
    const ok=$('ptOk').onclick;$('ptOk').onclick=async()=>{const A=p.sessoes.filter(s=>s.gid&&!s.pac&&['feita','falta'].includes(s.estado));A.forEach(s=>s.pac='antes');return ok()}}}
function agLigar(){const V=ptL().filter(p=>p.estado!=='terminado').map(p=>p.nome),T=[...new Set([...V,...LIST.filter(x=>x.origem!=='pc').map(x=>x.nome)])].sort((a,b)=>a.localeCompare(b,'pt'));
  ptForm('Quem são na Sala PT?',`<p class="ptN">Estes nomes estão na Agenda, mas não são iguais a nenhum cliente. Escolhe uma vez; a app lembra-se.</p>${AGP.map((z,i)=>{const o=z.perto.filter(n=>T.includes(n)),r=T.filter(n=>!o.includes(n));return `<label>${esc(z.n)} <small>(${z.q} ${z.q===1?'registo':'registos'})</small><select data-agn="${i}"><option value="">Decidir depois</option>${o.map(n=>`<option value="c:${esc(n)}">É ${esc(n)}</option>`).join('')}<option value="n">Cliente novo: ${esc(z.n)}</option><option value="i">Não é cliente da Sala PT</option>${r.length?`<optgroup label="Outro cliente">${r.map(n=>`<option value="c:${esc(n)}">${esc(n)}</option>`).join('')}</optgroup>`:''}</select></label>`}).join('')}`,async()=>{const L=AGP.slice();let n=0;
    for(const s of $('setBox').querySelectorAll('[data-agn]')){const z=L[+s.dataset.agn],v=s.value;if(!v)continue;n++;if(v==='i'){const id='ag-ign:'+LPSES.nk(z.n),t=ENT.tag.find(q=>q.id===id);if(t)Object.assign(t,{v:1,upd:Date.now()});else ENT.tag.push({id,v:1,upd:Date.now()});continue}
      const nm=v==='n'?z.n.replace(/^\s*\d+\s*[ºª°.]?\s+/,''):v.slice(2);let p=LPSES.acha(ENT.pt,nm);if(!p){p=LPSES.novo(nm,ptHoje(),'p'+rndU(6));ENT.pt.push(p)}if(LPSES.nk(p.nome)!==LPSES.nk(z.n))p.ag=[...new Set([...(p.ag||[]),z.n])];p.upd=Date.now()}
    if(n){await entGravar();ptSyncLogo();await agIngere()}$('setModal').classList.remove('on');ptUI();if(n)say(`${n} ${n===1?'nome ligado':'nomes ligados'} à Sala PT.`)})}
/* ---------- telemóvel e horário escritos na Agenda servem aqui ---------- */
const agCli=n=>AGD&&AGD.v&&(AGD.v.C||[]).find(c=>LPSES.nk(c[0])===LPSES.nk(n));
function agTel(p){const c=[p.nome,...(p.ag||[])].map(agCli).find(c=>c&&c[1]);return c?c[1]:''}
if(AG_IRMA){
  const _d=ptDetalhe;ptDetalhe=function(k){const r=_d.apply(this,arguments),p=ptDe(k),i=$('ptTe');if(!p||!i)return r;const c=[p.nome,...(p.ag||[])].map(agCli).find(Boolean);if(c){if(c[1]&&!p.tel)i.placeholder=c[1];
      const q=$('setBox').querySelector('.ptHo');if(q&&c[2]&&!(p.horario||[]).length)q.insertAdjacentHTML('beforeend',`<p class="ptN">Na Agenda: ${esc(c[2])}.</p>`)}
    const b=$('setBox').querySelector('[data-pt="ses+k"]');if(b){b.removeAttribute('data-pt');b.dataset.agm=p.nome;b.textContent='Marcar na Agenda'}return r}}
/* ---------- terminada a avaliação: propor a seguinte ---------- */
if(AG_IRMA)addEventListener('lp-saved',e=>{const x=e.detail;if(!x||x.agendada>=today()||window.__lpComp)return;const d=x.reav||addDays(x.data,56);if(d<today())return;
  clearTimeout(agProx.t);agProx.t=setTimeout(()=>agProx(x,d),900)});
function agProx(x,d){if(document.querySelector('.modal.on')||document.body.classList.contains('comp'))return;const o=$('agPx');if(o)o.remove();
  document.body.insertAdjacentHTML('beforeend',`<div id="agPx" role="status"><p><b>Avaliação guardada.</b> Próxima de ${esc(hjPn(x.nome))}: ${PTWDL[ptDia(d)]}, ${dPT(d)}.</p><button type="button" class="pri" data-s>Ver horas livres</button><button type="button" data-n aria-label="Agora não">Agora não</button></div>`);
  const b=$('agPx');b.querySelector('[data-s]').onclick=()=>agVai({t:'reav',n:x.nome,d});b.querySelector('[data-n]').onclick=()=>b.remove();setTimeout(()=>b.remove(),30000)}
/* pedidos da Agenda: abrir o pacote de um cliente ou ligar nomes */
async function agSala(n){await entLer();await agIngere();view('pt');setTimeout(()=>{if(!n){if(AGP.length)agLigar();return}const p=LPSES.acha(ptL(),n);if(p){PTF.tab='pac';ptDetalhe(p.k);return}
    if(AGP.some(z=>LPSES.nk(z.n)===LPSES.nk(n)&&z.perto.length)){agLigar();return}
    agCaixa(`${n} ainda não está na Sala PT`,'<p>Junta-o para criares o pacote. As sessões da Agenda passam a contar sozinhas.</p>',[['Fechar',()=>{}],['Juntar e criar pacote',async()=>{const q=LPSES.novo(n.replace(/^\s*\d+\s*[ºª°.]?\s+/,''),ptHoje(),'p'+rndU(6));ENT.pt.push(q);acesso('Juntou cliente à Sala PT',q.nome);await ptGrava(q);await agIngere();ptPacoteForm(q.k)},1]])},350)}
