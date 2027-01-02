/* Agenda LP independente: cumpre aqui o que o claude.ai fazia (Google Agenda, dados privados, IA, instalação).
   - Google Agenda: o navegador fala diretamente com a Google. A nuvem só guarda a autorização e entrega acessos de 1 hora.
   - Dados próprios (clientes de agenda e regras): encriptados no cofre da app de avaliação e, com a nuvem ligada, no Supabase.
   - Sem internet: mostra a última cópia e guarda as alterações numa fila encriptada. O identificador de cada marcação nasce
     aqui, por isso repetir um envio nunca cria duplicados.
   - IA: a chave está na nuvem, nunca nesta página. */
(()=>{
const V=window.__lpV,SBU='https://muhrztjesbjvwcnhidcy.supabase.co',SBK='sb_publishable_XMuPi1WskpCaxwmA8yJtcw_5TqwFuce',MAIL='luis.garraio@gmail.com',GAPI='https://www.googleapis.com/calendar/v3/calendars/';
const g=i=>document.getElementById(i),es=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),falha=(code,m)=>Object.assign(new Error(m||code),{code});
const AQUI=location.origin+location.pathname;let app=null,S=null,tok=null,fila=null,cache=null,dados=null,CL=[],abriu,snap=null,estado={google:'',nuvem:'',ia:''};
const aberto=new Promise(r=>abriu=r);
/* ---------- o que volta no endereço: sai logo dele ---------- */
const pend={};{const q=new URLSearchParams(location.search),h=new URLSearchParams((location.hash||'').slice(1));
  if(q.get('code')||q.get('error')){pend.code=q.get('code');pend.state=q.get('state');pend.erro=q.get('error')}
  if(h.get('access_token'))pend.sb={at:h.get('access_token'),rt:h.get('refresh_token'),exp:Date.now()+(+h.get('expires_in')||3600)*1000};
  if(q.toString()||h.get('access_token')||h.get('error'))history.replaceState(null,'',location.pathname);
  // o PIN pode demorar: guarda-se só nesta janela até o cofre abrir
  try{if(pend.code||pend.sb)sessionStorage.setItem('ag-pend',JSON.stringify(pend));else Object.assign(pend,JSON.parse(sessionStorage.getItem('ag-pend')||'{}'))}catch(e){}}
/* ---------- nuvem ---------- */
async function sessao(){if(!S&&V.aberto())S=await V.ler('ag-sessao');if(!S)return null;
  if(Date.now()<S.exp-60e3)return S;if(!sessao.p)sessao.p=(async()=>{try{const r=await fetch(SBU+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:SBK,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:S.rt})});
    if(r.status===400||r.status===401||r.status===403){S=null;await V.gravar('ag-sessao',null);return null}if(!r.ok)throw falha('rede');const j=await r.json();S={at:j.access_token,rt:j.refresh_token,exp:Date.now()+(+j.expires_in||3600)*1000};await V.gravar('ag-sessao',S);return S}finally{sessao.p=null}})();return sessao.p}
async function sb(p,o={}){const s=await sessao();if(!s)throw falha('sem_nuvem');return fetch(SBU+p,{...o,headers:{apikey:SBK,Authorization:'Bearer '+s.at,'Content-Type':'application/json',...(o.headers||{})}})}
async function fn(b,signal){const r=await sb('/functions/v1/agenda-lp',{method:'POST',body:JSON.stringify(b),signal});let j={};try{j=await r.json()}catch(e){}if(!r.ok)throw falha(j.erro||(r.status===404?'sem_funcao':'upstream_error'));return j}
/* ---------- Google Agenda ---------- */
async function acesso(novo){if(tok&&!novo&&Date.now()<tok.exp-60e3)return tok.at;if(!acesso.p)acesso.p=fn({a:'google-token'}).then(j=>{tok={at:j.at,exp:Date.now()+j.seg*1000};estado.google='ok';return tok.at}).finally(()=>acesso.p=null);return acesso.p}
async function goo(m,p,b,vez){const at=await acesso(vez),r=await fetch(GAPI+p,{method:m,headers:{Authorization:'Bearer '+at,...(b?{'Content-Type':'application/json'}:{})},body:b?JSON.stringify(b):undefined});
  if(r.status===401&&!vez)return goo(m,p,b,true);if(r.status===204)return {};let j={};try{j=await r.json()}catch(e){}if(r.ok)return j;
  const rz=j.error&&j.error.errors&&j.error.errors[0]&&j.error.errors[0].reason||'';if(r.status===429||/rateLimit|quota/i.test(rz))throw falha('rate_limited');if(r.status===403&&!/insufficientPermissions|authError|accessNotConfigured/i.test(rz))throw Object.assign(falha('sem_permissao'),{http:403});if(r.status===401||r.status===403)throw falha('needs_reauth');throw Object.assign(falha('tool_error'),{http:r.status})}
const TZ=()=>Intl.DateTimeFormat().resolvedOptions().timeZone||'Europe/Lisbon',novoId=()=>[...crypto.getRandomValues(new Uint8Array(26))].map(x=>'0123456789abcdefghijklmnopqrstuv'[x&31]).join('');
const semRede=e=>e instanceof TypeError||e.code==='rede'||(e.name==='TypeError');
function corpo(q){const t=q.allDay?{start:{date:q.startTime.slice(0,10),dateTime:null,timeZone:null},end:{date:q.endTime.slice(0,10),dateTime:null,timeZone:null}}:{start:{dateTime:q.startTime,timeZone:TZ(),date:null},end:{dateTime:q.endTime,timeZone:TZ(),date:null}};
  const o={summary:q.summary,description:q.description||'',colorId:q.colorId,...t};if(q.location)o.location=q.location;if(q.recurrenceData)o.recurrence=q.recurrenceData;if(q.overrideReminders)o.reminders={useDefault:false,overrides:q.overrideReminders};return o}
const limpa=e=>({id:e.id,status:e.status,summary:e.summary,description:e.description,start:e.start,end:e.end,recurringEventId:e.recurringEventId,organizer:e.organizer&&{self:!!e.organizer.self},attendees:(e.attendees||[]).map(a=>({self:!!a.self})),htmlLink:e.htmlLink,location:e.location,reminders:e.reminders});
const chave=q=>[q.calendarId||'p',q.startTime,q.endTime,q.pageToken||''].join('|');
const dentro=(e,k)=>{const[,a,b]=k.split('|'),d=String(e.start.dateTime||e.start.date).slice(0,19);return d>=a.slice(0,10)&&d<b.slice(0,19)};
/* sem internet: um dia pedido à parte sai da semana que já está guardada */
const daCopia=q=>{const k=chave(q);if(cache[k])return cache[k];if(q.pageToken)return null;const a=q.startTime.slice(0,10),b=q.endTime.slice(0,10);for(const z in cache){const[c,i,f,t]=z.split('|');if(c===(q.calendarId||'p')&&!t&&i.slice(0,10)<=a&&f.slice(0,10)>=b)return{em:cache[z].em,ev:cache[z].ev.filter(e=>dentro(e,k))}}return null};
const guarda=()=>V.aberto()&&V.gravar('ag-cache',{c:cache,f:fila});
async function memoria(){if(cache)return;const m=await V.ler('ag-cache')||{};cache=m.c||{};fila=m.f||[]}
function naCopia(o){for(const k in cache){if(k.split('|')[0]!==(o.cal||'p'))continue;let L=cache[k].ev.filter(e=>e.id!==o.id);if(o.k!=='del'){const s={id:o.id,status:'confirmed',organizer:{self:true},attendees:[],...o.b,start:o.b.start.date?{date:o.b.start.date}:{dateTime:o.b.start.dateTime},end:o.b.end.date?{date:o.b.end.date}:{dateTime:o.b.end.dateTime}};if(dentro(s,k))L=[...L,s]}cache[k].ev=L}}
const envia=async o=>{const C=encodeURIComponent(o.cal||'primary')+'/events';if(o.k==='cria'){try{return await goo('POST',C,{...o.b,id:o.id})}catch(e){if(e.http===409)return {id:o.id};throw e}}
  try{return await(o.k==='del'?goo('DELETE',C+'/'+encodeURIComponent(o.id)):goo('PATCH',C+'/'+encodeURIComponent(o.id),o.b))}catch(e){if(o.k==='del'&&(e.http===410||e.http===404))return {};throw e}};
let esv=null;function esvazia(){return esv||(esv=(async()=>{await memoria();let n=0;while(fila.length){const o=fila[0];try{await envia(o)}catch(e){if(semRede(e)||['needs_reauth','rate_limited','sem_nuvem','google_desligado','sem_funcao'].includes(e.code)||!e.http||e.http>=500)throw e;perdidas.push(o)}fila.shift();n++;await guarda()}
  if(perdidas.length)LOCAL.avisar(`${perdidas.splice(0).length} alteração feita sem internet não foi aceite pela Google. Confirma a semana.`);return n})().finally(()=>esv=null))}
const perdidas=[];
async function escreve(o){await memoria();try{await esvazia();return await envia(o)}catch(e){if(!semRede(e))throw e;fila.push(o);naCopia(o);await guarda();return {id:o.id}}}
const vig=new Set();
const mcp={async callTool(s,t,q){if(t==='create_event')return{payload:await escreve({k:'cria',cal:q.calendarId,id:novoId(),b:corpo(q)})};if(t==='update_event')return{payload:await escreve({k:'muda',cal:q.calendarId,id:q.eventId,b:corpo(q)})};if(t==='delete_event')return{payload:await escreve({k:'del',cal:q.calendarId,id:q.eventId})};
    /* acabar uma série a partir de um dia: as sessões anteriores ficam. Precisa de internet, porque muda a regra que está na Google */
    if(t==='fim_serie'||t==='repor_serie'){await memoria();try{await esvazia();const u='primary/events/'+encodeURIComponent(q.eventId);if(t==='repor_serie'){await goo('PATCH',u,{recurrence:q.recurrence});return{payload:{id:q.eventId}}}
      const ev=await goo('GET',u),ini=String(ev.start&&(ev.start.dateTime||ev.start.date)).slice(0,10);if(!ev.recurrence||ini>=q.desde){await goo('DELETE',u);return{payload:{}}}
      const z=new Date(new Date(q.desde+'T00:00:00').getTime()-1000).toISOString().replace(/[-:]|\.\d+/g,''),ate=ev.start.date?z.slice(0,8):z;await goo('PATCH',u,{recurrence:ev.recurrence.map(r=>/^RRULE/.test(r)?r.replace(/;(?:COUNT|UNTIL)=[^;]*/g,'')+';UNTIL='+ate:r)});return{payload:{antes:ev.recurrence}}}catch(e){throw semRede(e)?falha('so_rede'):e}}
    if(t==='list_calendars'){try{const j=await goo('GET','../users/me/calendarList?maxResults=250');return{payload:{calendars:(j.items||[]).map(c=>({id:c.id,summary:c.summaryOverride||c.summary,primary:!!c.primary}))}}}catch(e){throw semRede(e)?falha('offline'):e}}
    await memoria();const k=chave(q);try{await esvazia();const p=new URLSearchParams({timeMin:new Date(q.startTime).toISOString(),timeMax:new Date(q.endTime).toISOString(),singleEvents:'true',orderBy:'startTime',maxResults:String(q.pageSize||250)});if(q.pageToken)p.set('pageToken',q.pageToken);
      const j=await goo('GET',encodeURIComponent(q.calendarId||'primary')+'/events?'+p),ev=(j.items||[]).map(limpa);if(Date.parse(q.endTime)-Date.parse(q.startTime)<45*864e5)cache[k]={ev,em:Date.now()};const ks=Object.keys(cache).sort((a,b)=>cache[b].em-cache[a].em);ks.slice(40).forEach(z=>delete cache[z]);guarda();return{payload:{events:ev,nextPageToken:j.nextPageToken,accessRole:j.accessRole}}}
    catch(e){if(semRede(e)){const c=daCopia(q);if(c)return{payload:{events:c.ev,semRede:new Date(c.em).toLocaleString('pt-PT',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'}),porEnviar:fila.length}};throw falha('offline')}throw e}},
  watchTool(s,t,q,h,o){let vivo=true;const w=async()=>{try{const r=await mcp.callTool(s,t,q);vivo&&h({type:'data',result:r})}catch(e){vivo&&h({type:'error',error:e})}};vig.add(w);w();const i=setInterval(()=>{if(!document.hidden)w()},o&&o.refetchInterval||60000);return()=>{vivo=false;vig.delete(w);clearInterval(i)}},
  async invalidate(){}};
addEventListener('online',()=>{vig.forEach(w=>w());sincroniza()});document.addEventListener('visibilitychange',()=>{if(!document.hidden){vig.forEach(w=>w());lePT();sincroniza()}});
/* dois aparelhos abertos ao mesmo tempo: cada um vai buscar o que mudou no outro */
setInterval(()=>{if(!document.hidden&&V.aberto())sincroniza()},45000);
/* ---------- clientes de agenda e regras ---------- */
const emite=()=>snap&&snap({docs:Object.entries(dados).filter(([,d])=>d.v).map(([id,d])=>({id,data:()=>d.v}))});
const db={collection:()=>({onSnapshot(f){snap=f;(async()=>{dados=dados||await V.ler('ag-dados')||{};emite();sincroniza()})()},doc:id=>({async set(v){dados=dados||await V.ler('ag-dados')||{};dados[id]={v:JSON.parse(JSON.stringify(v)),upd:Date.now(),env:0};await V.gravar('ag-dados',dados);emite();sincroniza()}})})};
let sinc=null;function sincroniza(){if(sinc)return sinc;return sinc=(async()=>{try{if(!V.aberto()||!navigator.onLine||!await sessao())return;dados=dados||await V.ler('ag-dados')||{};
    let r=await sb('/rest/v1/registos?select=cifra&id=eq.__chave');if(!r.ok)throw falha('rede');const ch=await r.json(),eu=await V.chaveNuvem();if(!ch.length){estado.nuvem='Liga primeiro a Nuvem LP na app de avaliação, para os dados terem a mesma chave.';return}
    if(JSON.parse(ch[0].cifra).fp!==eu.fp){lidaN=true;estado.nuvem='Este aparelho ainda não usa o cofre da nuvem. Abre a app de avaliação, Definições, Nuvem LP, e introduz o código de recuperação.';return}
    r=await sb('/rest/v1/registos?select=id,cifra&tipo=eq.agenda');if(!r.ok)throw falha('rede');let mudou=false;for(const w of await r.json()){let x;try{x=await V.dec(w.cifra)}catch(e){continue}const id=w.id.slice(7),l=dados[id];if(!l||x.upd>l.upd){dados[id]={v:x.v,upd:x.upd,env:x.upd};mudou=true}else if(x.upd===l.upd)l.env=x.upd}lidaN=true;if(Date.now()-envT>12e4){envT=Date.now();try{const z=await sb('/rest/v1/registos?select=cifra&id=eq.__entre');if(z.ok){const q=await z.json();if(q[0]&&q[0].cifra)ENV=await V.dec(q[0].cifra)}}catch(e){}}await lePT();
    for(const[id,d]of Object.entries(dados))if(d.env!==d.upd){r=await sb('/rest/v1/registos?on_conflict=owner,id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify([{id:'agenda:'+id,tipo:'agenda',cifra:await V.enc({v:d.v,upd:d.upd}),apagado:false}])});if(!r.ok)throw falha('rede');d.env=d.upd}
    await V.gravar('ag-dados',dados);estado.nuvem='ok';if(mudou)emite()}catch(e){if(estado.nuvem!=='ok')estado.nuvem='Sem ligação à nuvem de momento.'}finally{sinc=null}})()}
/* ---------- IA ---------- */
const b64=async b=>V.b64(await b.arrayBuffer());
const menor=async b=>{const im=await createImageBitmap(b),k=Math.min(1,1500/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return new Promise(r=>c.toBlob(r,'image/png'))};
const sample=async()=>{throw falha('not_declared')};sample.limits=async()=>({images:{maxCount:3}});
sample.json=async(txt,o={})=>{const im=[];for(const b of o.images||[])im.push({t:'image/png',d:await b64(await menor(b))});let j;try{j=await fn({a:'ler',texto:txt,imagens:im},o.signal)}catch(e){if(['sem_nuvem','sem_ia','sem_funcao'].includes(e.code))throw falha('not_granted');throw semRede(e)?falha('upstream_error'):e}
  const m=String(j.texto||'').match(/\[[\s\S]*\]/);if(!m)throw falha('invalid_json');return JSON.parse(m[0])};
/* ---------- ler texto neste aparelho (Tesseract): a imagem nunca sai daqui ---------- */
async function ocr(L,passo,sinal){if(!window.Tesseract)await new Promise((ok,mal)=>{const s=document.createElement('script');s.src='ocr/tesseract.min.js';s.onload=ok;s.onerror=()=>{s.remove();mal(falha('ocr'))};document.head.append(s)});
  const b=new URL('ocr/',location.href).href;passo(0,L.length);const w=await Tesseract.createWorker('por',1,{workerPath:b+'worker.min.js',corePath:b+'core.wasm.js',langPath:b.slice(0,-1),workerBlobURL:false,gzip:true});
  try{await w.setParameters({tessedit_pageseg_mode:'6'});const o=[];for(let i=0;i<L.length;i++){if(sinal&&sinal.aborted)throw falha('parou');passo(i+1,L.length);o.push((await w.recognize(L[i])).data.text)}return o}finally{w.terminate()}}
/* ---------- instalar e avisar ---------- */
let conv=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();conv=e});const instalada=matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches;let bloqueada=false;
const desktop={install:{async state(){for(let i=0;i<20&&!conv&&!instalada;i++)await new Promise(r=>setTimeout(r,250));return conv&&!instalada?'available':'unavailable'},async request(){conv.prompt();const r=await conv.userChoice;return r.outcome==='accepted'?'installed':'cancelled'}},
  permissions:{state:async()=>!('Notification'in window)?'unavailable':Notification.permission==='default'?'prompt':Notification.permission,request:async()=>'Notification'in window&&Notification.requestPermission()},
  notification:'Notification'in window?{async show({body}){if(Notification.permission!=='granted')return;const o={body:bloqueada?'Tens um compromisso daqui a pouco.':body,icon:'icone-192.png',tag:body,data:{url:AQUI}},r=await navigator.serviceWorker?.getRegistration();if(r)await r.showNotification('Agenda LP',o);else new Notification('Agenda LP',o)}}:null};
/* ---------- janela "Ligações" ---------- */
const ERROS={needs_reauth:'Falta ligar o Google Agenda.',google_desligado:'Falta ligar o Google Agenda.',sem_nuvem:'Falta entrar na nuvem.',sem_funcao:'A nuvem ainda não tem a ligação ao Google instalada.',sem_config:'Faltam as chaves da Google na nuvem.',sem_permissao:'O Google não deixa alterar esta marcação. Confirma se tens permissão nessa agenda.',so_rede:'Para mudar uma série inteira é preciso internet. Nada foi alterado.',offline:'Sem internet, e esta semana ainda não foi vista neste aparelho.',nao_autorizado:'Esta conta não está autorizada.',ia:'A IA ainda não está ligada. Vê em Regras, Ligações.',limite:'Chegaste ao limite diário de leituras com IA.'};
const cx=()=>g('ligBox');
async function ligacoes(){g('ligModal').classList.add('on');cx().innerHTML='<h2>Ligações</h2><p class="hint">A verificar…</p>';let s=null,e={};try{s=await sessao();if(s)e=await fn({a:'estado'})}catch(x){e={erro:x.code}}
  const L=(ok,t,d,b)=>`<div class="in ${ok?'':'warn'}"><i></i><b>${t}</b><em>${ok?'Ligado':'Por ligar'}</em><p>${d}</p>${b?`<p>${b}</p>`:''}</div>`;
  cx().innerHTML=`<h2>Ligações</h2>${L(!!s,'1. Nuvem LP',s?es(estado.nuvem&&estado.nuvem!=='ok'?estado.nuvem:'Clientes e regras encriptados, iguais em todos os aparelhos.'):'Recebes um link por e-mail e abre-lo neste aparelho.',s?'<button class="b sm" data-l="sair">Sair da nuvem</button>':`<button class="b sm pri" data-l="link">Enviar link para ${es(MAIL)}</button>`)}
   ${L(!!e.google,'2. Google Agenda',e.google?'A app lê e escreve diretamente na tua agenda.':s?es(ERROS[e.erro]||(e.temGoogle===false?ERROS.sem_config:'Escolhe a tua conta e autoriza a agenda.')):'Primeiro liga a nuvem.',e.google?'<button class="b sm" data-l="gsair">Desligar o Google</button>':s&&e.temGoogle?'<button class="b sm pri" data-l="google">Ligar o Google Agenda</button>':'')}
   ${L(!!e.ia,'3. Leitura com IA',e.ia?`Hoje: ${+e.usadas||0} de ${+e.limite||0} leituras.`:'Opcional. Serve para ler o horário por imagem ou texto. O resto funciona sem ela.')}<p class="hint" id="ligM" role="status" style="margin-top:12px"></p><div class="mb"><div class="fim"><button class="b pri" data-l="x">Fechar</button></div></div>`}
async function acao(a,b){const m=t=>{const q=g('ligM');if(q)q.textContent=t};if(a==='x'){g('ligModal').classList.remove('on');return}b.disabled=true;try{
    if(a==='link'){const r=await fetch(SBU+'/auth/v1/otp?redirect_to='+encodeURIComponent(AQUI),{method:'POST',headers:{apikey:SBK,'Content-Type':'application/json'},body:JSON.stringify({email:MAIL,create_user:false})});m(r.ok?'E-mail enviado. Abre o link neste aparelho e volta a pôr o PIN.':r.status===429?'Pedidos a mais. Espera um pouco e tenta de novo.':'Não foi possível enviar o e-mail.')}
    if(a==='google'){const st=novoId(),j=await fn({a:'google-url',volta:AQUI,estado:st});sessionStorage.setItem('ag-estado',st);location.href=j.url;return}
    if(a==='gsair'){await fn({a:'google-sair'});tok=null;cache={};fila=[];await guarda();return ligacoes()}
    if(a==='sair'){S=null;tok=null;await V.gravar('ag-sessao',null);return ligacoes()}}catch(e){m(semRede(e)?'Sem internet.':ERROS[e.code]||'Não resultou. Tenta de novo.')}b.disabled=false}
/* ---------- PIN ---------- */
let erradas=0;function porta(){bloqueada=true;try{sessionStorage.removeItem('lp-unlocked')}catch(e){}const G=g('agPorta');G.hidden=false;const tem=V.temCofre();g('agPt').textContent=tem?'Introduz o teu PIN':'Cria primeiro o teu PIN';g('agPs').textContent=tem?'É o mesmo da app de avaliação.':'A agenda usa o PIN e o cofre da app de avaliação. Cria-o lá, neste aparelho, e volta aqui.';g('agPf').hidden=!tem;g('agPl').hidden=tem;g('agPin').value='';if(tem)g('agPin').focus()}
async function entra(e){e.preventDefault();const i=g('agPin'),b=g('agPb'),p=i.value.trim();if(!p||b.disabled)return;b.disabled=true;g('agPs').textContent='A abrir…';let ok=false;try{ok=await V.abrir(p)}catch(x){}i.value='';
  if(ok){erradas=0;b.disabled=false;await dentroApp();return}erradas++;const s=erradas>=5?30*Math.min(8,2**(erradas-5)):0;g('agPs').textContent=s?`PIN errado. Espera ${s} segundos.`:'PIN errado. Tenta de novo.';setTimeout(()=>{b.disabled=false;i.focus()},s*1000)}
/* Sala PT (só leitura): a cópia deste aparelho, com o que outro aparelho já enviou para a nuvem */
let PTS={pt:[],nomes:[],ign:[],v:0},nomesAv=[],ENV=null,lidaN=false,envT=0,abriuJa=false;
async function lePT(){if(!V.aberto())return;let e=null;try{e=await V.ler('entre')}catch(x){}const J=k=>{const m=new Map((e&&e[k]||[]).map(x=>[x.id,x]));(ENV&&ENV[k]||[]).forEach(x=>{const a=m.get(x.id);if(!a||(x.upd||0)>(a.upd||0))m.set(x.id,x)});return[...m.values()]},pt=J('pt'),ign=J('tag').filter(t=>/^ag-ign:/.test(t.id)&&t.v).map(t=>t.id.slice(7)),s=JSON.stringify([pt,ign,nomesAv]);if(s!==lePT.s){lePT.s=s;PTS={pt,ign,nomes:nomesAv,v:PTS.v+1};if(app&&abriuJa)app.pintar()}}
async function dentroApp(jaAberta){bloqueada=false;let p={};try{p=JSON.parse(sessionStorage.getItem('ag-pend')||'{}')}catch(e){}
  // já desbloqueada: a entrada aparece na mesma, sem pedir o PIN. Só não atrasa quem volta da Google ou traz uma captura, nem uma aula a decorrer
  let troca=false;try{troca=Date.now()-(+sessionStorage.getItem('lp-troca')||0)<15e3;sessionStorage.removeItem('lp-troca')}catch(e){}
  const anel=window.AG_ENTRADA&&!(jaAberta&&troca)&&(jaAberta&&!p.code&&!p.erro&&!p.sb&&!location.hash&&!localStorage.getItem('ag-aula-viva')?AG_ENTRADA.intro():AG_ENTRADA.abre());try{sessionStorage.removeItem('ag-pend')}catch(e){}
  try{const M=new Map();(await V.lerLista()).forEach(x=>{if(!x||!x.nome||x.origem==='pc')return;const k=x.nome.toLowerCase(),c=M.get(k);if(!c||x.data>c.data)M.set(k,x)});CL=[...M.values()].map(x=>({nome:x.nome,reav:x.agendada||x.reav||'',tel:x.tel||''}));nomesAv=[...M.values()].map(x=>x.nome);const en=await V.ler('entre');(en&&en.pt||[]).filter(z=>!z.del&&z.estado!=='terminado').forEach(z=>{if(!M.has(z.nome.toLowerCase()))CL.push({nome:z.nome,reav:'',tel:z.tel||''})})}catch(e){}
  if(p.sb&&p.sb.at){S=p.sb;await V.gravar('ag-sessao',S)}
  try{sessionStorage.setItem('lp-unlocked',String(Date.now()))}catch(e){}await lePT();let msg='';if(p.erro)msg='A autorização da Google foi cancelada.';else if(p.code){let st='';try{st=sessionStorage.getItem('ag-estado')||'';sessionStorage.removeItem('ag-estado')}catch(e){}
    if(!st||st!==p.state)msg='A autorização não corresponde a este pedido. Tenta ligar outra vez.';else try{await fn({a:'google-codigo',codigo:p.code,volta:AQUI});msg='Google Agenda ligado.'}catch(e){msg=ERROS[e.code]||'A Google não aceitou a ligação. Tenta de novo.'}}
  abriuJa=true;abriu();if(app)app.refrescar();if(anel)await anel;g('agPorta').hidden=true;if(p.sb||msg){await ligacoes();if(msg)g('ligM').textContent=msg}toca()}
function bloquear(){V.fechar();try{sessionStorage.removeItem('lp-unlocked')}catch(e){}S=null;tok=null;cache=null;fila=null;dados=null;CL=[];location.reload()}
let ult=Date.now();const toca=()=>ult=Date.now();['pointerdown','keydown','wheel'].forEach(t=>addEventListener(t,toca,{passive:true}));
setInterval(()=>{let m=15;try{m=+(localStorage.getItem('lp-idle')??15)}catch(e){}if(m>0&&!bloqueada&&V.aberto()&&Date.now()-ult>m*60e3){V.espera().then(()=>{V.fechar();porta()})}},20000);
const LOCAL=window.AG_LOCAL={ocr,toca,par:{estado:()=>fn({a:'par-estado'}),convida:cfg=>fn({a:'par-convite',cfg}),retira:()=>fn({a:'par-retira'}),atualiza:cfg=>{if(cfg.conj&&cfg.nome)fn({a:'par-atualiza',cfg}).catch(()=>{})}},ligacoes,bloquear,aberto,erros:ERROS,clientes:()=>CL,pt:()=>PTS,lida:()=>lidaN,porEnviar:()=>fila?fila.length:0,pronto:a=>app=a,avisar:t=>app&&app.aviso(t)};
window.claude={use:async n=>({mcp,db,sample,desktop,user:{id:async()=>'eu'}})[n]||null};
document.addEventListener('DOMContentLoaded',async()=>{g('agPf').onsubmit=entra;g('ligModal').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(b)acao(b.dataset.l,b);else if(e.target===g('ligModal'))acao('x')});
  if(await V.retomar().catch(()=>false))dentroApp(true);else porta();
  if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js',{scope:'./'}).catch(()=>{})});
})();
