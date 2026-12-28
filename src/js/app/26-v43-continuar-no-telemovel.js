/* v43: continuar no telemóvel. No PC, um código QR abre no telemóvel (ou tablet) só as secções escolhidas da avaliação em curso,
   com os mesmos cronómetros, contadores e câmara. Ao tocar em Enviar, os valores chegam ao PC encriptados e entram cada um no seu campo.
   Usa os convites de uso único: o telemóvel não precisa de PIN nem guarda nada; o link vale 3 horas e (v60) aceita vários envios, até 30: cada um junta-se ao anterior no PC. */
const COMP_SECS=[['testes','Testes físicos'],['sec-fotos','Fotos de progresso'],['sec-ant','Medidas e sinais vitais'],['sec-comp','Composição corporal']];
const appBase=()=>location.href.split('#')[0].split('?')[0];
if(/^#ses=/.test(location.hash))window.__lpComp=location.hash.slice(5);
let SES=null,SESPOLL=0;
const ubU=s=>Uint8Array.from(atob(String(s).replace(/-/g,'+').replace(/_/g,'/')),x=>x.charCodeAt(0));

/* ---------- no PC ---------- */
function sesSnapshot(){const x=registo();delete x.assin;x.fotos={};x.dist=null;if(x.saude&&x.saude.docs)x.saude={docs:x.saude.docs.map(d=>({...d,assin:''}))};return x}
function compBotoes(){const on=!window.__lpComp&&SB.disponivel();document.querySelectorAll('.compB').forEach(b=>b.hidden=!on)}
[['testes'],['sec-fotos'],['sec-ant'],['sec-comp']].forEach(([id])=>{const h=document.querySelector('#'+id+' h2');if(h)h.insertAdjacentHTML('afterend',`<button type="button" class="compB" data-comp="${id}" hidden>📱 Fazer no telemóvel</button>`)});
compBotoes();
document.querySelector('main').addEventListener('click',e=>{const b=e.target.closest('[data-comp]');if(b){e.preventDefault();abrirComp(b.dataset.comp)}});
function abrirComp(origem){if(precisaNuvem())return;if(!R.nome||R.nome==='Sem nome'||DEMO){say('Começa primeiro a avaliação do cliente (pelo menos o nome).');return}
  if(SES&&Date.now()<SES.exp&&kNome(SES.nome)===kNome(R.nome)){compEspera();return}
  const pre=new Set(['testes','sec-fotos',origem]);
  $('setBox').innerHTML=`<span class="lvl">CONTINUAR NO TELEMÓVEL</span><h3 id="setT">${esc(R.nome)}</h3>
  <p class="rgN">Lê o código com o telemóvel ou o tablet: abre só as partes que escolheres, com os cronómetros, o contador e a câmara. Tocas em <b>Enviar</b> as vezes que quiseres (por exemplo, depois de cada teste) e os valores aparecem aqui, cada um no seu sítio. O telemóvel não precisa de PIN e não guarda nada.</p>
  <div class="compSel">${COMP_SECS.map(([id,t])=>`<label class="ck"><input type="checkbox" value="${id}"${pre.has(id)?' checked':''}><span>${t}</span></label>`).join('')}</div>
  <p class="mpA" id="compAv" hidden>Para tirar fotos falta a autorização de fotografias do cliente (secção 2, Consentimento).</p>
  <div class="mbtns"><button data-x>Cancelar</button><button class="pri" id="compOk">Criar código</button></div>`;
  const av=()=>{$('compAv').hidden=!(document.querySelector('.compSel input[value="sec-fotos"]').checked&&!$('cs_fotos').checked)};av();
  $('setBox').querySelector('.compSel').onchange=av;$('setModal').classList.add('on');
  $('compOk').onclick=async()=>{const secs=[...document.querySelectorAll('.compSel input:checked')].map(i=>i.value);if(!secs.length){say('Escolhe pelo menos uma parte.');return}
    $('compOk').disabled=true;$('compOk').textContent='A criar…';
    const L=await novoConvite('ses',{nome:R.nome,snap:sesSnapshot(),secs,modo:PREF('lp-modo','ess')},3/24);if(!L){$('compOk').disabled=false;$('compOk').textContent='Criar código';return}
    SES={token:L.token,nome:R.nome,secs,exp:Date.parse(L.exp),link:appBase()+'#'+L.link.split('#')[1]};acesso('Abriu a avaliação no telemóvel',R.nome);compEspera();compPoll()}}
function compEspera(){if(!SES)return;const nomes=SES.secs.map(id=>(COMP_SECS.find(c=>c[0]===id)||[,id])[1]).join(', ');
  $('setBox').innerHTML=`<span class="lvl">CONTINUAR NO TELEMÓVEL</span><h3 id="setT">${esc(SES.nome)}</h3>
  <div class="compQR">${qrSVG(SES.link)}</div><input class="compLnk" readonly value="${esc(SES.link)}" aria-label="Link do código" onfocus="this.select()">
  <p class="rgN" style="text-align:center">Aponta a câmara do telemóvel para o código. Abre: <b>${esc(nomes)}</b>.<br>Válido até às ${new Date(SES.exp).toLocaleTimeString('pt-PT',{hour:'2-digit',minute:'2-digit'})}: podes enviar do telemóvel as vezes que precisares.</p>
  <p class="compEst" id="compEst"><i></i> ${SES.n?`${SES.n} envio${SES.n===1?'':'s'} recebido${SES.n===1?'':'s'}. O código continua aberto.`:'À espera do telemóvel… podes fechar esta janela e continuar no PC.'}</p>
  <div class="mbtns"><button id="compCancel">${SES.n?'Fechar o código':'Cancelar o código'}</button><button id="compCopy">Copiar link</button><button class="pri" data-x>Continuar no PC</button></div>`;
  $('setModal').classList.add('on');
  $('compCopy').onclick=async()=>{try{await navigator.clipboard.writeText(SES.link);say('Link copiado.')}catch(e){say('Não foi possível copiar.')}};
  $('compCancel').onclick=async()=>{const t=SES&&SES.token;SES=null;compPill();$('setModal').classList.remove('on');if(t){try{await sbReq('/rest/v1/convites?token=eq.'+t,{method:'DELETE'})}catch(e){}}say('Código cancelado: já não abre no telemóvel.')};compPill()}
function compPill(){let p=$('compPill');if(!SES||Date.now()>SES.exp){if(p)p.remove();return}
  if(!p){document.body.insertAdjacentHTML('beforeend','<button type="button" id="compPill" class="compPill"></button>');p=$('compPill');p.onclick=compEspera}
  p.innerHTML=SES.n?`<i></i>📱 Ligado ao telemóvel · ${SES.n} envio${SES.n===1?'':'s'}`:`<i></i>📱 À espera do telemóvel · ${esc(String(SES.nome).split(/\s+/)[0])}`}
function compPoll(){clearInterval(SESPOLL);SESPOLL=setInterval(async()=>{if(!SES||Date.now()>SES.exp){clearInterval(SESPOLL);SES=null;compPill();return}
  if(document.hidden)return;try{const r=await sbReq('/rest/v1/pre_respostas?select=id&limit=1');if(r.ok&&(await r.json()).length)await preReceber()}catch(e){}},4000)}
async function sesReceber(x){if(SES&&x.tok===SES.token){SES.n=(SES.n||0)+1;compPill()}
  if(kNome(x.nome)===kNome(R.nome)){const r=await sesAplicar(x);compFeito(x,r);return}
  // outra avaliação aberta: pergunta antes de escrever
  $('setBox').innerHTML=`<span class="lvl">CHEGOU DO TELEMÓVEL</span><h3 id="setT">${esc(x.nome)}</h3><p class="rgN">Chegaram valores do telemóvel para <b>${esc(x.nome)}</b>, mas a avaliação aberta é de <b>${esc(R.nome||'outro cliente')}</b>. Abre a avaliação certa antes de aplicar, ou aplica aqui se for a mesma pessoa.</p>
  <div class="mbtns"><button data-x>Descartar</button><button class="pri" id="compAp">Aplicar a esta avaliação</button></div>`;$('setModal').classList.add('on');
  $('compAp').onclick=async()=>{const r=await sesAplicar(x);compFeito(x,r)}}
async function sesAplicar(x){const F=Object.entries(x.campos||{}).filter(([id])=>{const el=$(id);return el&&el.type!=='file'&&el.closest('main')});
  const ck=([id])=>['checkbox','radio'].includes($(id).type);const ord=[...F.filter(ck),...F.filter(f=>!ck(f))],toques=[];
  for(const [id,v] of ord){const el=$(id);if(ck([id]))el.checked=!!v;else el.value=v??'';el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));toques.push(el)}
  if(x.ohs&&x.ohs.A){if(!($('cs_fotos')&&$('cs_fotos').checked))Object.values(x.ohs.imgs||{}).forEach(k=>{if(k)k.src=null});OHSR=x.ohs;toques.push($('ohsW'))}
  let nf=0;const P=Object.entries(x.fotos||{});
  if(P.length){const as=await window.claude?.use?.('assets');if(as)for(const [k,d] of P){try{const b=await (await fetch(d)).blob();const u=await as.upload(b,{type:'image/jpeg'});FOTOS[k]=u.id;nf++}catch(e){}}}
  sujo=true;fotosUI.k='';calc();guardarRascunho();
  toques.forEach(el=>{const f=el.closest('.test,label,.f')||el;f.classList.add('compNovo');setTimeout(()=>f.classList.remove('compNovo'),8000)});
  if(nf)setTimeout(()=>document.querySelectorAll('#fotos .foto').forEach((f,i)=>{if(!POSES[i]||!(x.fotos||{})[POSES[i][0]])return;f.classList.add('compNovo');setTimeout(()=>f.classList.remove('compNovo'),8000)}),300);
  acesso('Recebeu valores do telemóvel',x.nome);return {n:toques.length,nf}}
function compFeito(x,r){const t=`Do telemóvel: ${r.n} valor${r.n===1?'':'es'}${r.nf?` e ${r.nf} foto${r.nf===1?'':'s'}`:''}, já nos seus sítios (marcados a dourado).`;say(t);
  if($('setModal').classList.contains('on')&&/TELEMÓVEL/.test($('setBox').textContent))$('setModal').classList.remove('on');
  const el=document.querySelector('.compNovo');if(el)el.scrollIntoView({behavior:'smooth',block:'center'})}
addEventListener('lp-desbloqueado',()=>setTimeout(compBotoes,300));

/* nova avaliação no PC: fecha o código do telemóvel, para nada chegar à avaliação errada */
{const _lt=limparTudo;limparTudo=function(){if(SES&&!window.__lpComp){const t=SES.token;SES=null;clearInterval(SESPOLL);compPill();sbReq('/rest/v1/convites?token=eq.'+t,{method:'DELETE'}).catch(()=>{})}return _lt.apply(this,arguments)}}
/* ---------- no telemóvel (modo companheiro) ---------- */
if(window.__lpComp)(async()=>{const B=document.body;B.classList.add('comp');const strip=()=>{if(B.classList.contains('cockpit')||B.classList.contains('passo'))B.classList.remove('cockpit','passo')};strip();new MutationObserver(strip).observe(B,{attributes:true,attributeFilter:['class']});
  B.insertAdjacentHTML('afterbegin','<div id="compBar" class="compBar"><div class="compT"><span>LP · no telemóvel</span><b>A abrir…</b></div><div class="compPr" id="compPr"><i style="width:0"></i></div><p class="compNum" id="compNum"></p><nav class="compTabs" id="compTabs"></nav></div><div class="compDock"><button type="button" id="compFimB" hidden>Terminar</button><button type="button" id="compEnv" disabled>Enviar para o PC</button></div>');
  const fim=(t,p)=>{$('compBar').remove();const dk=document.querySelector('.compDock');if(dk)dk.remove();document.querySelectorAll('main section.card').forEach(s=>s.classList.remove('compOn'));
    B.insertAdjacentHTML('beforeend',`<div class="compFim"><span>Avaliação · LP</span><h2>${t}</h2>${p?`<p>${p}</p>`:''}<div class="compSair"><button type="button" class="pri" id="compX">Fechar</button><button type="button" id="compApp">Abrir a app neste telemóvel</button></div><p class="compXn" id="compXn" hidden>O navegador não deixa a página fechar-se sozinha: fecha este separador (no ✕ ou no botão dos separadores).</p></div>`);
    $('compX').onclick=()=>{try{window.close()}catch(e){}setTimeout(()=>{if(!window.closed)$('compXn').hidden=false},250)};$('compApp').onclick=()=>location.replace(location.pathname)};
  const [token,key]=String(window.__lpComp).split('.');let c=null,I=null;
  try{const r=await fetch(SB.url+'/rest/v1/rpc/ler_convite',{method:'POST',headers:{apikey:SB.key,'Content-Type':'application/json'},body:JSON.stringify({t:token})});c=r.ok?await r.json():null}catch(e){}
  if(!c){fim('Código indisponível','Este código foi cancelado, terminou ou expirou. No PC, toca outra vez em “📱 Fazer no telemóvel” para criar um novo.');return}
  try{const k=await crypto.subtle.importKey('raw',ubU(key),'AES-GCM',false,['decrypt']),[iv,ct]=String(c.info.c).split('.');I=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:ubU(iv)},k,ubU(ct))))}
  catch(e){fim('Link incompleto','Abre o código outra vez com a câmara do telemóvel.');return}
  abrirRegisto(I.snap);DEMO=false;const SECS=(I.secs||[]).filter(id=>$(id));SECS.forEach((id,i)=>{const sc=$(id);sc.classList.add('compOn');sc.style.order=i});
  $('compBar').querySelector('b').textContent=I.nome;$('compBar').querySelector('.compT span').textContent='Avaliação · LP';
  const CURTO={testes:'Testes','sec-fotos':'Fotos','sec-ant':'Medidas','sec-comp':'Composição'};
  $('compTabs').innerHTML=SECS.length>1?SECS.map(id=>`<button type="button" data-ir="${id}">${CURTO[id]||id}<small></small></button>`).join(''):'';
  $('compTabs').onclick=e=>{const b=e.target.closest('[data-ir]');if(!b)return;const sc=$(b.dataset.ir),h=$('compBar').offsetHeight+8;scrollTo({top:sc.getBoundingClientRect().top+scrollY-h,behavior:'smooth'})};
  const ativo=()=>{if(!$('compBar'))return;const h=$('compBar').offsetHeight+40;let at=SECS[0];SECS.forEach(id=>{if($(id).getBoundingClientRect().top<=h)at=id});if(innerHeight+scrollY>=document.documentElement.scrollHeight-6)at=SECS[SECS.length-1];document.querySelectorAll('#compTabs [data-ir]').forEach(b=>b.classList.toggle('on',b.dataset.ir===at))};addEventListener('scroll',ativo,{passive:true});ativo();
  const alt=()=>{if($('compBar'))document.documentElement.style.setProperty('--compH',($('compBar').offsetHeight+6)+'px')};alt();addEventListener('resize',alt);setTimeout(alt,300);
  const MEM={},SK='lp-comp-'+I.tok,ENV={n:0,v:0,f:0,o:false};
  const els=()=>(I.secs||[]).flatMap(id=>[...document.querySelectorAll(`#${id} input[id],#${id} select[id],#${id} textarea[id]`)]).filter(e=>e.type!=='file'&&e.type!=='range');
  const ler=e=>['checkbox','radio'].includes(e.type)?e.checked:e.value;
  await new Promise(r=>setTimeout(r,350));calc();const BASE={};els().forEach(e=>BASE[e.id]=ler(e));
  const diff=()=>{const D={};els().forEach(e=>{const v=ler(e);if(v!==BASE[e.id])D[e.id]=v});return D};
  // fotos ficam só em memória até ao envio
  const memImgs=()=>document.querySelectorAll('#fotos .foto').forEach((f,i)=>{const k=POSES[i]&&POSES[i][0],im=f.querySelector('.pv img');if(im&&k&&MEM[k]&&im.getAttribute('src')!==MEM[k])im.setAttribute('src',MEM[k])});
  {const _f=fotosUI;fotosUI=function(){const r=_f.apply(this,arguments);memImgs();return r}}
  new MutationObserver(memImgs).observe($('fotos'),{childList:true,subtree:true,attributes:true,attributeFilter:['src']});
  $('fotos').addEventListener('change',async e=>{const inp=e.target;if(!inp.dataset||!inp.dataset.pose||!inp.files[0])return;e.stopImmediatePropagation();
    try{const b=await reduzir(inp.files[0]);MEM[inp.dataset.pose]=await new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result);f.readAsDataURL(b)});FOTOS[inp.dataset.pose]='mem_'+inp.dataset.pose;fotosUI.k='';calc();memImgs();guardar();contar();say('Foto pronta. Segue para o PC quando tocares em Enviar.')}catch(x){say('Não foi possível usar a foto.')}},true);
  $('fotos').addEventListener('click',e=>{const k=e.target.dataset&&e.target.dataset.rm;if(k){delete MEM[k];setTimeout(()=>{guardar();contar()},0)}});
  // nada fica gravado no telemóvel: só uma cópia temporária nesta sessão do navegador, para não perder o trabalho se a página recarregar
  const guardar=()=>{clearTimeout(guardar.t);guardar.t=setTimeout(()=>{try{sessionStorage.setItem(SK,JSON.stringify({c:diff(),f:MEM,o:window.OHSR_COMP||null,env:ENV}))}catch(e){try{sessionStorage.setItem(SK,JSON.stringify({c:diff(),f:{},o:window.OHSR_COMP||null,env:ENV}))}catch(x){}}},400)};
  const mn=document.querySelector('main');['input','change'].forEach(t=>mn.addEventListener(t,()=>{sujo=false;guardar();contar()}));
  try{const S=JSON.parse(sessionStorage.getItem(SK)||'null');if(S){Object.entries(S.c||{}).forEach(([id,v])=>{const e=$(id);if(!e)return;if(['checkbox','radio'].includes(e.type))e.checked=!!v;else e.value=v});Object.assign(MEM,S.f||{});if(S.env)Object.assign(ENV,S.env);if(S.o&&S.o.A){window.OHSR_COMP=S.o;OHSR=S.o}Object.keys(MEM).forEach(k=>FOTOS[k]='mem_'+k);fotosUI.k='';calc();memImgs();sujo=false}}catch(e){}
  const cheio=t=>[...t.querySelectorAll('input[id],select[id]')].some(e=>e.type!=='file'&&e.type!=='range'&&(e.tagName==='SELECT'?e.selectedIndex>0&&e.closest('.grid')&&!/^t_rm_ex$/.test(e.id):String(e.value).trim()!==''));
  const ohsN=()=>window.OHSR_COMP?1:0;
  const contar=()=>{const n=Object.keys(diff()).length+ohsN(),f=Object.keys(MEM).length,b=$('compEnv');if(!b)return;b.disabled=!(n||f);
    b.innerHTML=n||f?`Enviar para o PC <small>${n} valor${n===1?'':'es'}${f?` · ${f} foto${f===1?'':'s'}`:''}</small>`:ENV.n?'Tudo enviado ✓ <small>muda ou acrescenta algo para enviar mais</small>':'Enviar para o PC <small>preenche um teste ou tira uma foto</small>';
    const P=[],tot=[0,0];
    if(SECS.includes('testes')){const T=[...document.querySelectorAll('#testes .test')].filter(t=>t.offsetParent),d=T.filter(cheio).length;T.forEach(t=>t.classList.toggle('compOk',cheio(t)));P.push(`${d} de ${T.length} testes`);tot[0]+=d;tot[1]+=T.length;const sm=document.querySelector('#compTabs [data-ir="testes"] small');if(sm)sm.textContent=`${d}/${T.length}`}
    if(SECS.includes('sec-fotos')){const fo=Object.keys(FOTOS).filter(k=>FOTOS[k]).length;P.push(`${fo} de 3 fotos`);tot[0]+=fo;tot[1]+=3;const sm=document.querySelector('#compTabs [data-ir="sec-fotos"] small');if(sm)sm.textContent=`${fo}/3`}
    $('compNum').textContent=P.join(' · ');$('compPr').firstElementChild.style.width=(tot[1]?Math.round(tot[0]/tot[1]*100):0)+'%'};
  if(SECS.includes('testes')){document.querySelectorAll('#testes details.test').forEach(t=>t.insertAdjacentHTML('beforeend','<div class="compFt" hidden><button type="button" data-feito>✓ Feito · próximo teste</button></div>'));
    $('testes').addEventListener('click',e=>{const b=e.target.closest('[data-feito]');if(!b)return;const t=b.closest('details.test'),T=[...document.querySelectorAll('#testes details.test')].filter(z=>z.offsetParent),i=T.indexOf(t);
      t.open=false;guardar();contar();const nx=T.slice(i+1).find(z=>!z.classList.contains('compOk')&&!z.classList.contains('smOff'))||T.find(z=>!z.classList.contains('compOk')&&!z.classList.contains('smOff'));
      if(nx){nx.open=true;setTimeout(()=>{const h=$('compBar').offsetHeight+8;scrollTo({top:nx.getBoundingClientRect().top+scrollY-h,behavior:'smooth'})},60);say('Guardado neste telemóvel. No fim, toca em Enviar para o PC.')}
      else{$('compEnv').scrollIntoView({behavior:'smooth',block:'end'});say('Testes feitos. Toca em Enviar para o PC.')}})}
  {const _ct=contar;const mostra=()=>document.querySelectorAll('#testes details.test').forEach(t=>{const f=t.querySelector('.compFt');if(f)f.hidden=!t.classList.contains('compOk')});
   const c2=()=>{_ct();mostra()};window.__compContar=c2;window.__compGuardar=guardar}
  const contar2=()=>window.__compContar&&window.__compContar();
  ['input','change'].forEach(t=>mn.addEventListener(t,()=>setTimeout(contar2,0)));
  contar2();setTimeout(contar2,600);if(ENV.n)$('compFimB').hidden=false;
  $('compFimB').onclick=()=>{const pend=Object.keys(diff()).length+Object.keys(MEM).length+(window.OHSR_COMP?1:0);if(pend&&!confirm('Há valores por enviar. Terminar sem os enviar?'))return;
    try{sessionStorage.removeItem(SK)}catch(e){}history.replaceState(null,'',location.pathname);scrollTo(0,0);
    fim('Pronto ✓',`${ENV.n} envio${ENV.n===1?'':'s'} para o PC: ${[ENV.v?`${ENV.v} valor${ENV.v===1?'':'es'}`:'',ENV.f?`${ENV.f} foto${ENV.f===1?'':'s'}`:'',ENV.o?'a análise do agachamento em vídeo':''].filter(Boolean).join(', ').replace(/, ([^,]*)$/,' e $1')||'nada novo'}. Já está tudo nos seus sítios.`)};
  $('compEnv').onclick=async()=>{const b=$('compEnv');b.disabled=true;b.textContent='A encriptar e enviar…';
    try{const rec={tipo:'ses',tok:I.tok,nome:I.nome,campos:diff(),fotos:{...MEM},ohs:window.OHSR_COMP||null,enviado:new Date().toISOString()};let txt=JSON.stringify(rec);
      if(txt.length>3.6e6){for(const k of Object.keys(rec.fotos)){const im=new Image();im.src=rec.fotos[k];await im.decode();const cv=document.createElement('canvas'),sc=Math.min(1,1000/Math.max(im.width,im.height));cv.width=im.width*sc;cv.height=im.height*sc;cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);rec.fotos[k]=cv.toDataURL('image/jpeg',.7)}}
      const pub=await crypto.subtle.importKey('jwk',c.pub,{name:'RSA-OAEP',hash:'SHA-256'},false,['encrypt']),ak=await crypto.subtle.generateKey({name:'AES-GCM',length:256},true,['encrypt']),iv=crypto.getRandomValues(new Uint8Array(12));
      const d=await crypto.subtle.encrypt({name:'AES-GCM',iv},ak,new TextEncoder().encode(JSON.stringify(rec))),kk=await crypto.subtle.encrypt({name:'RSA-OAEP'},pub,await crypto.subtle.exportKey('raw',ak));
      const r=await fetch(SB.url+'/rest/v1/rpc/entregar_pre',{method:'POST',headers:{apikey:SB.key,'Content-Type':'application/json'},body:JSON.stringify({t:token,c:JSON.stringify({v:1,k:b64u(kk),iv:b64u(iv),d:b64u(d)})})});
      if(!r.ok)throw 0;if(!(await r.json())){try{sessionStorage.removeItem(SK)}catch(e){}scrollTo(0,0);fim('Código terminado','O código expirou ou foi fechado no PC. O que já enviaste está no PC. Para continuar, cria um código novo no PC.');return}
      const n=Object.keys(rec.campos).length,f=Object.keys(rec.fotos).length,o=!!rec.ohs;ENV.n++;ENV.v+=n;ENV.f+=f;ENV.o=ENV.o||o;
      els().forEach(e=>BASE[e.id]=ler(e));Object.keys(MEM).forEach(k=>delete MEM[k]);window.OHSR_COMP=null;try{sessionStorage.setItem(SK,JSON.stringify({c:{},f:{},o:null,env:ENV}))}catch(e){}
      b.textContent='Enviar para o PC';$('compFimB').hidden=false;contar2();
      say(`Enviado ✓ ${[n?`${n} valor${n===1?'':'es'}`:'',f?`${f} foto${f===1?'':'s'}`:'',o?'o agachamento em vídeo':''].filter(Boolean).join(', ').replace(/, ([^,]*)$/,' e $1')} já no PC. Podes continuar e enviar mais.`)}
    catch(e){b.disabled=false;contar();say('Não foi possível enviar. Verifica a internet e toca outra vez em Enviar: nada se perdeu.')}};
})();
