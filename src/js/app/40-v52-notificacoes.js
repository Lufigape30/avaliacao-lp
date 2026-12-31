/* v52: notificações das ações dos clientes. Cada resposta que chega (pré-avaliação, avaliação à distância, acompanhamento em casa,
   pulso, parecer médico) fica no sino, com o que fazer a seguir. Com autorização, o aparelho também avisa quando a app está
   aberta noutra janela ou em segundo plano. Com a app fechada não há avisos: isso exigiria um servidor de notificações. */
let NOTIF=null;
const NTIPO={pre:['Pré-avaliação recebida','respondeu à pré-avaliação','✎'],dist:['Avaliação à distância','enviou a avaliação feita em casa','⌂'],acomp:['Acompanhamento em casa','enviou o acompanhamento','☰'],pulso:['Pulso respondido','respondeu ao pulso','♥'],med:['Parecer médico',': chegou o parecer do médico','✉']};
async function notifLer(){const V=window.__lpV;if(NOTIF)return NOTIF;NOTIF=(V&&V.aberto()&&await V.ler('notif'))||[];return NOTIF}
async function notifGravar(){const V=window.__lpV;if(V&&V.aberto())await V.gravar('notif',NOTIF.slice(-80));notifUI()}
function notifNova(t,nome,ref){if(!NOTIF)NOTIF=[];const T=NTIPO[t]||['Atividade de cliente','fez uma ação','•'],txt=(nome||'Um cliente')+(T[1].startsWith(':')?T[1]:' '+T[1]);
  const n={id:'n'+rndU(6),t,nome:nome||'',ref:ref||'',txt,quando:Date.now(),lida:false};NOTIF.push(n);notifGravar();notifSistema(T[0],txt,n.id);return n}
const notifPorLer=()=>(NOTIF||[]).filter(n=>!n.lida).length;
function notifQuando(ms){const m=Math.round((Date.now()-ms)/6e4);return m<1?'agora mesmo':m<60?`há ${m} min`:m<1440?`há ${Math.round(m/60)} h`:new Date(ms).toLocaleDateString('pt-PT',{day:'numeric',month:'short'})}
/* aviso do aparelho: só quando não estás a olhar para a app (com ela à frente, chega o sino e a mensagem) */
async function notifSistema(tit,txt,tag){try{if(!('Notification' in window)||Notification.permission!=='granted'||PREF('lp-notif','1')==='0')return;if(!document.hidden&&document.hasFocus())return;
  const o={body:txt,tag,icon:'icones/icon-192.png',badge:'icones/icon-192.png',data:{url:location.href.split('#')[0]}};
  const r=navigator.serviceWorker&&await Promise.race([navigator.serviceWorker.getRegistration(),new Promise(ok=>setTimeout(()=>ok(null),800))]);
  if(r&&r.showNotification)await r.showNotification(tit,o);else new Notification(tit,o)}catch(e){}}
function notifUI(){const b=$('bNotif');if(!b)return;const n=notifPorLer();b.querySelector('b').textContent=n?(n>9?'9+':n):'';b.classList.toggle('tem',!!n);b.setAttribute('aria-label',n?`Notificações: ${n} por ler`:'Notificações');
  document.title=(n?`(${n}) `:'')+document.title.replace(/^\(\d+\+?\) /,'');if($('ntP')&&!$('ntP').hidden)notifLista()}
function notifLista(){const L=[...(NOTIF||[])].reverse().slice(0,40),pede='Notification' in window&&Notification.permission==='default',neg='Notification' in window&&Notification.permission==='denied';
  $('ntP').innerHTML=`<div class="ntH"><b>Notificações</b>${L.some(n=>!n.lida)?'<button type="button" data-nt="todas">Marcar todas como lidas</button>':''}</div>
   ${pede?'<button type="button" class="ntPerm" data-nt="perm">Ativar avisos neste aparelho<small>Avisa mesmo com a app noutra janela ou em segundo plano</small></button>':neg?'<p class="ntNeg">Os avisos do aparelho estão bloqueados no navegador. Podes ativá-los nas definições do site.</p>':''}
   ${L.length?`<ul>${L.map(n=>`<li class="${n.lida?'':'nova'}"><button type="button" data-nt-id="${n.id}"><i>${(NTIPO[n.t]||[,,'•'])[2]}</i><span><b>${esc((NTIPO[n.t]||['Atividade'])[0])}</b>${esc(n.txt)}<small>${notifQuando(n.quando)}</small></span></button></li>`).join('')}</ul>`:'<p class="ntVz">Ainda sem notificações. Quando um cliente responder a um link, aparece aqui.</p>'}`}
function notifAbrir(){const p=$('ntP');if(!p.hidden){p.hidden=true;return}notifLista();p.hidden=false;setTimeout(()=>addEventListener('click',notifFora,true),0)}
function notifFora(e){if(e.target.closest('#ntP,#bNotif'))return;$('ntP').hidden=true;removeEventListener('click',notifFora,true)}
async function notifAcao(n){n.lida=true;await notifGravar();$('ntP').hidden=true;removeEventListener('click',notifFora,true);
  if(n.t==='acomp'&&n.ref&&ENT&&ENT.acomp.some(z=>z.id===n.ref)){view('cli');acompVer(n.ref);return}
  if((n.t==='pulso'||n.t==='med')&&n.nome&&LIST.some(x=>kNome(x.nome)===kNome(n.nome))){view('cli');abrirFicha(LIST.filter(x=>kNome(x.nome)===kNome(n.nome)).at(-1).nome);return}
  view('cli');setTimeout(()=>{const w=$('preWrap');if(w)w.scrollIntoView({behavior:'smooth',block:'start'})},120)}
{const b=document.createElement('button');b.type='button';b.className='lockBtn ntB';b.id='bNotif';b.title='Notificações';b.setAttribute('aria-label','Notificações');
  b.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg><b></b>';
  const c=$('bCmd');c.before(b);document.body.insertAdjacentHTML('beforeend','<div id="ntP" class="ntP" role="dialog" aria-label="Notificações" hidden></div>');
  b.onclick=notifAbrir;
  $('ntP').addEventListener('click',async e=>{const a=e.target.closest('[data-nt]');if(a){if(a.dataset.nt==='todas'){NOTIF.forEach(n=>n.lida=true);await notifGravar()}
      if(a.dataset.nt==='perm'){try{const r=await Notification.requestPermission();if(r==='granted'){say('Avisos ativados neste aparelho.');notifSistema('Avisos ativados','Vais ser avisado quando um cliente responder.','teste')}}catch(x){}notifLista()}return}
    const i=e.target.closest('[data-nt-id]');if(i){const n=NOTIF.find(z=>z.id===i.dataset.ntId);if(n)notifAcao(n)}})}
// carrega quando o cofre abre; e marca como lidas as que já viste noutro sítio (ao abrir o acompanhamento, por exemplo)
(function arr(){if(window.__lpV&&window.__lpV.aberto()){notifLer().then(notifUI);return}setTimeout(arr,1500)})();
{const _av=acompVer;acompVer=function(id){const r=_av.apply(this,arguments);if(NOTIF){let m=false;NOTIF.forEach(n=>{if(n.t==='acomp'&&n.ref===id&&!n.lida){n.lida=true;m=true}});if(m)notifGravar()}return r}}
