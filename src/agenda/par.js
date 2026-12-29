/* "A dois" no aparelho da outra pessoa. Tudo passa pelo servidor, que só devolve a parte a dois e o trabalho sem nomes de clientes.
   Neste aparelho fica apenas o acesso, que se retira a qualquer momento na agenda principal. */
(()=>{
const U='https://muhrztjesbjvwcnhidcy.supabase.co/functions/v1/agenda-lp',K='sb_publishable_XMuPi1WskpCaxwmA8yJtcw_5TqwFuce',g=i=>document.getElementById(i),falha=c=>Object.assign(new Error(c),{code:c});
let t='',app=null,ok;const aberto=new Promise(r=>ok=r);try{t=localStorage.getItem('dois-acesso')||''}catch(e){}
async function pede(b){let r;try{r=await fetch(U,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify(b)})}catch(e){throw falha('offline')}let j={};try{j=await r.json()}catch(e){}if(!r.ok){if(j.erro==='sem_acesso'){t='';try{localStorage.removeItem('dois-acesso')}catch(e){}porta('Este acesso foi retirado','Pede um convite novo.')}throw falha(j.erro||'upstream_error')}return j}
const novoId=()=>[...crypto.getRandomValues(new Uint8Array(26))].map(x=>'0123456789abcdefghijklmnopqrstuv'[x&31]).join('');
const corpo=q=>({summary:q.summary,description:q.description,colorId:q.colorId,start:q.allDay?{date:q.startTime.slice(0,10)}:{dateTime:q.startTime},end:q.allDay?{date:q.endTime.slice(0,10)}:{dateTime:q.endTime},recurrence:q.recurrenceData});
const vig=new Set(),mcp={async callTool(s,f,q){if(f==='list_events'){if(/holiday/.test(q.calendarId||''))return{payload:{events:[]}};return{payload:await pede({a:'par-ler',t,cal:q.calendarId||'trabalho',de:q.startTime.slice(0,10),ate:q.endTime.slice(0,10),pagina:q.pageToken})}}
    if(f==='create_event')return{payload:await pede({a:'par-gravar',t,k:'cria',id:novoId(),b:corpo(q)})};if(f==='update_event')return{payload:await pede({a:'par-gravar',t,k:'muda',id:q.eventId,b:corpo(q)})};if(f==='delete_event')return{payload:await pede({a:'par-gravar',t,k:'del',id:q.eventId})};throw falha('tool_error')},
  watchTool(s,f,q,h,o){let v=true;const w=async()=>{try{const r=await mcp.callTool(s,f,q);v&&h({type:'data',result:r})}catch(e){v&&h({type:'error',error:e})}};vig.add(w);w();const i=setInterval(()=>{if(!document.hidden)w()},120000);return()=>{v=false;vig.delete(w);clearInterval(i)}},async invalidate(){}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)vig.forEach(w=>w())});addEventListener('online',()=>vig.forEach(w=>w()));
let conv=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();conv=e});const inst=matchMedia('(display-mode: standalone)').matches;
const desktop={install:{async state(){for(let i=0;i<20&&!conv&&!inst;i++)await new Promise(r=>setTimeout(r,250));return conv&&!inst?'available':'unavailable'},async request(){conv.prompt();return(await conv.userChoice).outcome==='accepted'?'installed':'cancelled'}}};
function porta(a,b){const G=g('dPorta');if(!G)return;G.hidden=false;g('dPt').textContent=a;g('dPs').textContent=b}
const PAR=window.AG_PAR={cfg:null,aberto,erros:{offline:'Sem internet.',google_desligado:'A agenda principal perdeu a ligação ao Google. Tem de ser ligada outra vez por quem te convidou.',sem_acesso:'Este acesso foi retirado.',upstream_error:'Não consegui ligar à agenda. Tenta de novo.'}};
window.claude={use:async n=>({mcp,desktop})[n]||null};
document.addEventListener('DOMContentLoaded',async()=>{const h=new URLSearchParams(location.hash.slice(1)),c=h.get('convite');if(c)history.replaceState(null,'',location.pathname);
  if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js',{scope:'./'}).catch(()=>{});
  const entra=async()=>{try{if(c&&!t){t=(await pede({a:'par-entrar',convite:c})).t;try{localStorage.setItem('dois-acesso',t)}catch(e){}}if(!t){porta('A nossa agenda','Abre o convite que recebeste para entrares neste aparelho.');return}
      PAR.cfg=(await pede({a:'par-cfg',t})).cfg;g('dPorta').hidden=true;ok()}catch(e){if(e.code==='convite')porta('Este convite já não serve','Passou o prazo ou já foi usado em 3 aparelhos. Pede outro.');else if(e.code!=='sem_acesso'){porta('Sem ligação',e.code==='offline'?'Confirma a internet.':'Não consegui abrir a agenda.');g('dPb').hidden=false}}};
  g('dPb').onclick=()=>{g('dPb').hidden=true;porta('A abrir…','');entra()};porta('A abrir…','');entra()});
})();
