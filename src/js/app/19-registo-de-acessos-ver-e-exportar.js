/* registo de acessos: ver e exportar */
async function abrirAcessos(){const V=window.__lpV;if(!V||!V.aberto()){say('Disponível depois de criares o PIN.');return}if(!ACESSOS)ACESSOS=(await V.ler('acessos'))||[];
  const L=ACESSOS.slice(-150).reverse(),f=t=>new Date(t).toLocaleString('pt-PT',{day:'2-digit',month:'2-digit',year:'2-digit',hour:'2-digit',minute:'2-digit'});
  $('setBox').innerHTML=`<span class="lvl">RGPD · ART. 30.º E 32.º</span><h3 id="setT">Registo de acessos</h3><p class="rgN">Quem abriu, guardou, exportou ou apagou dados, e quando. Fica encriptado no cofre${SB.ativo()?' e na nuvem LP':''}.</p>
  <div class="acT">${L.length?`<table><tbody>${L.map(x=>`<tr><td>${f(x.t)}</td><td>${esc(x.a)}</td><td>${esc(x.c||'')}</td></tr>`).join('')}</tbody></table>`:'<p class="rgN">Ainda sem registos.</p>'}</div>
  <div class="mbtns"><button data-acx>Exportar (CSV)</button><button class="pri" data-x>Fechar</button></div>`;$('setModal').classList.add('on')}
$('setModal').addEventListener('click',async e=>{if(e.target.hasAttribute('data-acx')){const csv='data;ação;cliente\n'+(ACESSOS||[]).map(x=>[new Date(x.t).toISOString(),x.a,x.c].map(v=>`"${String(v||'').replace(/"/g,'""')}"`).join(';')).join('\n');await baixar(`Registo_acessos_${today()}.csv`,'\ufeff'+csv,'text/csv');acesso('Exportou registo de acessos')}
  if(e.target.hasAttribute('data-nuvem'))abrirNuvem();if(e.target.hasAttribute('data-acessos'))abrirAcessos()});

/* cópia encriptada: abre com a chave deste aparelho ou, noutro aparelho, com o código de recuperação */
async function abrirCopia(j){const V=window.__lpV;if(!V||!V.aberto()){say('Cria o PIN da app antes de repor uma cópia encriptada.');return null}
  try{return await V.dec(j.dados)}catch(e){}
  return new Promise(res=>{$('setBox').innerHTML=`<span class="lvl">CÓPIA ENCRIPTADA</span><h3 id="setT">Código de recuperação</h3><p class="rgN">Esta cópia foi feita noutro cofre. Escreve o código de recuperação que estava ativo quando a cópia foi feita (${esc(dPT(String(j.criado||'').slice(0,10)))}).</p>
    <div class="rgA"><label class="rgL">Código<input id="cpRec" autocomplete="off" maxlength="9" placeholder="XXXX-XXXX"></label><button type="button" id="cpOk"><b>Abrir a cópia</b></button></div><div class="mbtns"><button class="pri" data-x id="cpX">Cancelar</button></div>`;
    $('setModal').classList.add('on');$('cpRec').focus();$('cpX').onclick=()=>res(null);
    $('cpOk').onclick=async()=>{const c=($('cpRec').value||'').trim().toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/(.{4})/,'$1-');
      try{const k=await V.chaveDeCopia(j.chave,c);const d=await V.dec(j.dados,k);$('setModal').classList.remove('on');res(d)}catch(e){say('Código de recuperação errado para esta cópia.')}}})}

/* v33: pré-avaliação pelo telemóvel, relatório partilhado e lembretes (encriptação de ponta a ponta) */
const b64u=u=>{let s='';const a=new Uint8Array(u);for(let i=0;i<a.length;i+=0x8000)s+=String.fromCharCode.apply(null,a.subarray(i,i+0x8000));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const rndU=n=>b64u(crypto.getRandomValues(new Uint8Array(n)));
const baseCli=()=>location.origin+location.pathname.replace(/[^/]*$/,'')+'cliente.html';
const sbRPC=(f,body)=>fetch(SB.url+'/rest/v1/rpc/'+f,{method:'POST',headers:{apikey:SB.key,'Content-Type':'application/json'},body:JSON.stringify(body)});
function qrSVG(txt){try{const q=qrcode(0,'M');q.addData(txt);q.make();const n=q.getModuleCount(),c=6,m=4;let d='';for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))d+=`M${(k+m)*c} ${(r+m)*c}h${c}v${c}h-${c}z`;
  const W=(n+2*m)*c;return `<svg viewBox="0 0 ${W} ${W}" class="qr" role="img" aria-label="Código QR"><rect width="${W}" height="${W}" fill="#fff"/><path d="${d}" fill="#111"/></svg>`}catch(e){return ''}}
function precisaNuvem(){if(!SB.disponivel()){say('Disponível na versão instalada (tablet), com a Nuvem LP ligada.');return true}if(!SB.ativo()){say('Liga primeiro a Nuvem LP nas Definições.');abrirNuvem();return true}return false}
function painelLink(tit,sub,link,msgTxt,tel){const wa=`https://wa.me/${(tel||'').replace(/\D/g,'').replace(/^(9\d{8})$/,'351$1')}?text=${encodeURIComponent(msgTxt+'\n'+link)}`;
  $('setBox').innerHTML=`<span class="lvl">LINK PRIVADO · ENCRIPTADO</span><h3 id="setT">${esc(tit)}</h3><p class="rgN">${sub}</p>
  <div class="lnkB">${qrSVG(link)}<div><input class="lnkT" readonly value="${esc(link)}" aria-label="Link"><div class="lnkA"><button type="button" data-lk="copiar">Copiar link</button><a class="btnL" href="${wa}" target="_blank" rel="noopener">WhatsApp</a><a class="btnL" href="mailto:?subject=${encodeURIComponent(tit)}&body=${encodeURIComponent(msgTxt+'\n\n'+link)}">E-mail</a>${navigator.share?'<button type="button" data-lk="partilhar">Partilhar…</button>':''}</div><p class="rgN" style="margin-top:10px">Mensagem: “${esc(msgTxt)}”</p></div></div>
  <div class="mbtns"><button class="pri" data-x>Fechar</button></div>`;$('setModal').classList.add('on');$('setBox').dataset.link=link;$('setBox').dataset.msg=msgTxt}
$('setModal').addEventListener('click',async e=>{const b=e.target.closest('[data-lk]');if(!b)return;const l=$('setBox').dataset.link,m=$('setBox').dataset.msg;
  if(b.dataset.lk==='copiar'){try{await navigator.clipboard.writeText(l);say('Link copiado.')}catch(x){document.querySelector('.lnkT').select();say('Seleciona e copia o link.')}}
  if(b.dataset.lk==='partilhar')try{await navigator.share({title:'Luís Pereira · Personal Trainer',text:m,url:l})}catch(x){}});

/* chave da pré-avaliação: o cliente encripta com a chave pública; só os teus aparelhos têm a privada */
async function preChave(criar){const V=window.__lpV;let k=await V.ler('pre-chave');if(k||!criar)return k;
  const kp=await crypto.subtle.generateKey({name:'RSA-OAEP',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['encrypt','decrypt']);
  k={pub:await crypto.subtle.exportKey('jwk',kp.publicKey),priv:b64u(await crypto.subtle.exportKey('pkcs8',kp.privateKey))};await V.gravar('pre-chave',k);SBD.prechave=1;return k}
async function abrirPreCifra(c){const k=await preChave(false);if(!k)throw new Error('sem chave');const j=JSON.parse(c),ub=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),x=>x.charCodeAt(0));
  const pk=await crypto.subtle.importKey('pkcs8',ub(k.priv),{name:'RSA-OAEP',hash:'SHA-256'},false,['decrypt']);
  const raw=await crypto.subtle.decrypt({name:'RSA-OAEP'},pk,ub(j.k)),ak=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:ub(j.iv)},ak,ub(j.d))))}
let PRE=null;
async function preLista(){const V=window.__lpV;if(PRE)return PRE;PRE=V&&V.aberto()?((await V.ler('pre-recebidas'))||[]):[];return PRE}
async function preGuardar(){await window.__lpV.gravar('pre-recebidas',PRE);preUI()}
async function preUI(){const w=$('preWrap');if(!w)return;w.hidden=!SB.disponivel();if(w.hidden)return;const L=cofreBloqueado()?[]:await preLista();
  $('preL').innerHTML=L.length?L.map((x,i)=>{const pq=(x.pq||[]).filter(Boolean).length,fu=(x.pqfu||[]).length;return `<div class="preC"><p><b>${esc(x.nome||'Sem nome')}</b><small>Recebida a ${esc(new Date(x.recebido||Date.now()).toLocaleDateString('pt-PT'))} · ${x.obj?esc(x.obj)+' · ':''}PAR-Q+: ${pq?`<b style="color:var(--warn)">${pq} “Sim”${fu?`, ${fu} no seguimento`:''}</b>`:'tudo “Não”'}${x.pqAdiar&&(x.pqAdiar.doente||x.pqAdiar.grav)?' · <b style="color:var(--warn)">adiar/rever</b>':''}</small></p><button type="button" data-pre="${i}" class="pri">Começar avaliação</button><button type="button" data-prex="${i}">Descartar</button></div>`}).join(''):'<p class="rgN" style="margin:0">Nenhuma por abrir. Envia o link antes da sessão: o cliente responde ao PAR-Q+, estilo de vida e consentimento no telemóvel, e chega tudo aqui encriptado.</p>'}
async function criarConvite(){if(precisaNuvem())return;const nome=($('pvNome').value||'').trim(),dias=+$('pvDias').value||7,tel=($('pvTel').value||'').trim();
  const k=await preChave(true),token=rndU(24),exp=new Date(Date.now()+dias*864e5).toISOString();
  const r=await sbReq('/rest/v1/convites',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify([{owner:SB.s.uid,token,pub:k.pub,info:{nome,responsavel:'Luís Pereira',contacto:SB.email,prazo:prazoAnos()},expira:exp}])});
  if(!r.ok){say('Não foi possível criar o link ('+r.status+').');return}
  if(SBD.prechave)sincronizar();acesso('Criou link de pré-avaliação',nome);
  const pn=nome.split(/\s+/)[0];painelLink('Pré-avaliação'+(nome?' · '+nome:''),`Válido ${dias} dias e só pode ser usado uma vez. As respostas são encriptadas no telemóvel do cliente: nem o servidor as consegue ler.`,baseCli()+'#pre='+token,`Olá${pn?' '+pn:''}! Antes da nossa avaliação, responde por favor a este questionário rápido (5 min): saúde, estilo de vida e consentimento. É privado e encriptado. Obrigado! — Luís`,tel)}
function abrirPreNovo(){if(precisaNuvem())return;$('setBox').innerHTML=`<span class="lvl">PRÉ-AVALIAÇÃO</span><h3 id="setT">Enviar ao cliente</h3><p class="rgN">O cliente preenche no telemóvel o PAR-Q+ (com o seguimento), o estilo de vida (IPAQ curto e sono), os dados pessoais e o consentimento com assinatura. Na sessão só tens de medir e testar.</p>
  <div class="rgA"><label class="rgL">Nome do cliente (opcional)<input id="pvNome" autocomplete="off"></label><label class="rgL">Telemóvel (para o WhatsApp, opcional)<input id="pvTel" type="tel" inputmode="tel" autocomplete="off" placeholder="912 345 678"></label>
  <label class="rgL">Validade<select id="pvDias"><option value="3">3 dias</option><option value="7" selected>7 dias</option><option value="14">14 dias</option></select></label><button type="button" id="pvOk" class="pri"><b>Criar link e QR</b></button></div><div class="mbtns"><button data-x>Cancelar</button></div>`;
  $('setModal').classList.add('on');$('pvNome').focus();$('pvOk').onclick=criarConvite}
$('vCli').addEventListener('click',async e=>{if(e.target.id==='bPre'){abrirPreNovo();return}
  const a=e.target.dataset.pre,d=e.target.dataset.prex;if(a==null&&d==null)return;const L=await preLista();
  if(a!=null){const x={...L[+a],data:today()};delete x.recebido;abrirRegisto(x);sujo=true;guardarRascunho();PRE.splice(+a,1);await preGuardar();view('av');scrollTo(0,0);acesso('Abriu pré-avaliação',x.nome);say('Pré-avaliação carregada: confirma o PAR-Q+ com o cliente e segue para as medições.')}
  if(d!=null){if(e.target.dataset.sure){PRE.splice(+d,1);await preGuardar();say('Pré-avaliação descartada.')}else{e.target.dataset.sure=1;e.target.textContent='Confirmar'}}});
async function preReceber(){const V=window.__lpV;let r=await sbReq('/rest/v1/pre_respostas?select=id,cifra,criado&order=id.asc');if(!r.ok)return 0;const rows=await r.json();if(!rows.length)return 0;
  await preLista();let n=0;for(const w of rows){try{const x=await abrirPreCifra(w.cifra);x.recebido=Date.parse(w.criado)||Date.now();PRE.push(x);n++;
    await preGuardar();await sbReq('/rest/v1/pre_respostas?id=eq.'+w.id,{method:'DELETE'});acesso('Recebeu pré-avaliação',x.nome)}catch(e){}}
  if(n)say(n===1?`Nova pré-avaliação de ${PRE.at(-1).nome||'um cliente'}.`:`${n} novas pré-avaliações recebidas.`);return n}
async function preChaveSync(){const V=window.__lpV,uid=SB.s.uid;let k=await preChave(false);let r=await sbReq('/rest/v1/registos?select=cifra&id=eq.__prechave');if(!r.ok)return;const q=await r.json();
  if(q[0]&&q[0].cifra&&!k){try{k=await V.dec(q[0].cifra);await V.gravar('pre-chave',k)}catch(e){}}
  else if(k&&(!q[0]||SBD.prechave)){r=await sbReq('/rest/v1/registos?on_conflict=owner,id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify([{owner:uid,id:'__prechave',tipo:'chave',cifra:await V.enc(k)}])});if(r.ok)SBD.prechave=0}}

/* relatório partilhado: o link leva a chave depois do “#”, que nunca chega ao servidor */
const PARTN=()=>window.__lpV.ler('partilhas').then(x=>x||[]);
async function partilhar(x){if(precisaNuvem())return;if(!x){say('Guarda a avaliação antes de a partilhar.');return}
  const prev=LIST.filter(y=>String(y.nome).toLowerCase()===String(x.nome).toLowerCase()&&y.data<x.data).sort((a,b)=>a.data<b.data?1:-1)[0];
  const cats=x.testes&&x.testes.cats||[],C=(f,...a)=>{try{return f(...a)}catch(e){return null}};
  const snap={v:1,nome:x.nome,data:x.data,sexo:x.sexo,idade:x.idade,obj:x.obj,
    comp:[['% massa gorda',x.mg,'%',x.mg!=null&&C(cls.mg,x.mg,x.sexo),1],['Massa magra',x.mm,'kg',null,1],['Peso',x.peso,'kg',null,1],['Cintura',x.cintura,'cm',x.cintura&&C(cls.cin,x.cintura,x.sexo),0],['IMC',x.imc,'',x.imc&&C(cls.imc,x.imc),1]].filter(z=>z[1]!=null),
    cats:cats.map(c=>({nome:c.nome,avg:c.avg})),radar:cats.length>=3?C(radarSVG,cats,prev&&prev.testes&&prev.testes.cats?Object.assign([...prev.testes.cats],{data:prev.data}):null):'',
    fitAge:x.fitAge||null,mud:(x.mud||[]).map(m=>({l:m.l,txt:m.txt,cls:m.cls,real:m.real})),prevData:prev&&prev.data,metas:(x.metas||[]).slice(0,6),previsao:x.previsao||'',reav:x.reav||'',
    pt:{nome:'Luís Pereira',funcao:'Personal Trainer',local:'Fitness Factory Torres Vedras'}};
  const key=crypto.getRandomValues(new Uint8Array(32)),ak=await crypto.subtle.importKey('raw',key,'AES-GCM',false,['encrypt']),iv=crypto.getRandomValues(new Uint8Array(12));
  const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},ak,new TextEncoder().encode(JSON.stringify(snap))),cifra=b64u(iv)+'.'+b64u(ct),token=rndU(18),exp=new Date(Date.now()+30*864e5).toISOString();
  const r=await sbReq('/rest/v1/partilhas',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify([{owner:SB.s.uid,token,cifra,expira:exp}])});if(!r.ok){say('Não foi possível criar o link ('+r.status+').');return}
  const P=await PARTN();P.push({token,nome:x.nome,data:x.data,expira:exp});await window.__lpV.gravar('partilhas',P);acesso('Partilhou relatório com o cliente',x.nome);
  const pn=String(x.nome).split(/\s+/)[0];painelLink('Relatório · '+x.nome,'Link privado durante 30 dias. A chave vai no próprio link e nunca passa pelo servidor. Podes revogá-lo em Clientes › RGPD.',baseCli()+'#r='+token+'.'+b64u(key),`Olá ${pn}! Aqui tens os resultados da tua avaliação física, com a tua evolução e os próximos objetivos. O link é privado. — Luís`,x.tel)}
async function revogarPartilhas(nome){const P=await PARTN(),k=String(nome).toLowerCase(),mine=P.filter(p=>String(p.nome).toLowerCase()===k);if(!mine.length)return 0;
  if(SB.ativo()){const r=await sbReq('/rest/v1/partilhas?token=in.('+mine.map(p=>p.token).join(',')+')',{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify({revogado:true})});if(!r.ok){say('Não foi possível revogar os links.');return -1}}
  await window.__lpV.gravar('partilhas',P.filter(p=>String(p.nome).toLowerCase()!==k));acesso('Revogou links partilhados',nome);return mine.length}

/* lembretes de reavaliação: mensagem pronta, envias com um toque */
function lembrar(x,rv){const pn=String(x.nome).split(/\s+/)[0],atr=rv<today();
  const msgTxt=`Olá ${pn}! ${atr?'Já passou a data':'Está a chegar a altura'} da tua reavaliação (${dPT(rv)}). É o momento de confirmarmos o teu progresso com números e ajustarmos o plano. Que dia e hora te dão jeito? — Luís`;
  const tel=(x.tel||'').replace(/\D/g,''),wa=tel?`https://wa.me/${tel.length===9?'351'+tel:tel}?text=${encodeURIComponent(msgTxt)}`:`https://wa.me/?text=${encodeURIComponent(msgTxt)}`;
  $('setBox').innerHTML=`<span class="lvl">LEMBRETE DE REAVALIAÇÃO</span><h3 id="setT">${esc(x.nome)}</h3><textarea id="lbTxt" rows="5" class="lbT">${esc(msgTxt)}</textarea>
  <div class="lnkA"><a class="btnL pri" id="lbWa" href="${wa}" target="_blank" rel="noopener">WhatsApp${tel?'':' (escolher contacto)'}</a>${x.email?`<a class="btnL" id="lbMail" href="mailto:${esc(x.email)}?subject=${encodeURIComponent('Reavaliação física')}&body=${encodeURIComponent(msgTxt)}">E-mail</a>`:''}<button type="button" data-lk="copiar" id="lbCp">Copiar</button></div>
  <p class="rgN" style="margin-top:10px">${tel?'':'Sem telemóvel guardado: acrescenta-o na secção Cliente para abrir logo a conversa certa. '}A mensagem só sai quando carregares em enviar na app escolhida.</p><div class="mbtns"><button class="pri" data-x>Fechar</button></div>`;
  $('setModal').classList.add('on');$('setBox').dataset.link='';$('setBox').dataset.msg=msgTxt;
  $('lbTxt').oninput=()=>{const t=$('lbTxt').value;$('setBox').dataset.msg=t;$('lbWa').href=tel?`https://wa.me/${tel.length===9?'351'+tel:tel}?text=${encodeURIComponent(t)}`:`https://wa.me/?text=${encodeURIComponent(t)}`;if($('lbMail'))$('lbMail').href=`mailto:${x.email}?subject=${encodeURIComponent('Reavaliação física')}&body=${encodeURIComponent(t)}`};
  $('lbCp').onclick=async ev=>{ev.stopPropagation();try{await navigator.clipboard.writeText($('lbTxt').value);say('Mensagem copiada.')}catch(e){}};
  acesso('Preparou lembrete de reavaliação',x.nome)}
$('rv').addEventListener('click',e=>{const b=e.target.closest('[data-lemb]');if(!b)return;const x=LIST[+b.dataset.lemb];if(x)lembrar(x,b.dataset.rv)});
$('hist').addEventListener('click',e=>{if(e.target.dataset.sh!=null){partilhar(LIST[+e.target.dataset.sh])}});
addEventListener('lp-desbloqueado',()=>{PRE=null;setTimeout(preUI,600)});addEventListener('lp-lock',()=>{PRE=null;setTimeout(preUI,100)});setTimeout(preUI,800);

/* painel de negócio: atividade, retenção e clientes em risco (só com os teus dados, calculado no aparelho) */
function negocioUI(){const w=$('negWrap');if(!w)return;const a=cofreBloqueado()?[]:LIST;w.hidden=a.length<2;if(w.hidden)return;
  const hoje=today(),mk=d=>d.slice(0,7),addM=(m,k)=>{const [y,mm]=m.split('-').map(Number),t=new Date(y,mm-1+k,1);return `${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}`};
  const m0=mk(hoje),meses=[...Array(6)].map((_,i)=>addM(m0,i-5)),cnt=meses.map(m=>a.filter(x=>mk(x.data)===m).length),mx=Math.max(1,...cnt);
  const G=new Map();a.forEach(x=>{const k=String(x.nome).toLowerCase();if(!G.has(k))G.set(k,[]);G.get(k).push(x)});G.forEach(v=>v.sort((u,w2)=>u.data<w2.data?-1:1));
  let dev=0,cump=0,gaps=[];G.forEach(v=>v.forEach((x,i)=>{const rv=x.reav||addDays(x.data,56);if(i+1<v.length)gaps.push((new Date(v[i+1].data)-new Date(x.data))/864e5);
    if(rv<=hoje){dev++;const nx=v[i+1];if(nx&&nx.data<=addDays(rv,21))cump++}}));
  const ult=[...G.values()].map(v=>v.at(-1)),risco=ult.filter(x=>(x.reav||addDays(x.data,56))<addDays(hoje,-14)),ativos=ult.filter(x=>(x.reav||addDays(x.data,56))>=addDays(hoje,-14));
  const nm=m=>new Date(m+'-15').toLocaleDateString('pt-PT',{month:'short'}).replace('.','');const taxa=dev?Math.round(cump/dev*100):null,gm=gaps.length?Math.round(gaps.reduce((s,g)=>s+g,0)/gaps.length):null;
  w.innerHTML=`<div class="negH"><h3>Painel do negócio</h3><small>Calculado neste aparelho a partir das tuas avaliações</small></div><div class="negG">
   <div class="negK"><small>Avaliações este mês</small><b>${cnt[5]}</b><em>${cnt[4]?`${cnt[5]>=cnt[4]?'▲':'▼'} ${cnt[4]} no mês anterior`:'—'}</em></div>
   <div class="negK"><small>Clientes ativos</small><b>${ativos.length}</b><em>de ${G.size} no total</em></div>
   <div class="negK ${taxa!=null&&taxa<60?'warn':''}"><small>Reavaliações cumpridas</small><b>${taxa==null?'–':taxa+'%'}</b><em>${dev?`${cump} de ${dev} dentro do prazo (+3 sem.)`:'ainda sem reavaliações devidas'}</em></div>
   <div class="negK ${risco.length?'bad':''}"><small>Clientes em risco</small><b>${risco.length}</b><em>${risco.length?esc(risco.slice(0,3).map(x=>String(x.nome).split(' ')[0]).join(', '))+(risco.length>3?'…':''):'nenhum com +2 semanas de atraso'}</em></div>
   <div class="negK negC"><small>Avaliações por mês${gm?` · intervalo médio ${gm} dias`:''}</small><svg viewBox="0 0 240 74" class="negB" role="img" aria-label="Avaliações nos últimos 6 meses">${cnt.map((c,i)=>{const h=Math.max(2,c/mx*38);return `<rect x="${i*40+8}" y="${58-h}" width="24" height="${h}" rx="4" fill="${i===5?'#e2c485':'rgba(226,196,133,.35)'}"/><text x="${i*40+20}" y="71" text-anchor="middle">${nm(meses[i])}</text>${c?`<text x="${i*40+20}" y="${54-h}" text-anchor="middle" class="v">${c}</text>`:''}`}).join('')}</svg></div></div>`}
{const _h=hist;hist=function(){const r=_h.apply(this,arguments);try{negocioUI()}catch(e){}return r}}
