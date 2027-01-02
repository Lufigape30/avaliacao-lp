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
  $('preL').innerHTML=L.length?L.map((x,i)=>{const pq=(x.pq||[]).filter(Boolean).length,fu=(x.pqfu||[]).length;return `<div class="preC"><p><b>${esc(x.nome||'Sem nome')}</b>${x.tipo==='dist'?' <span class="dtg">À distância</span>':''}<small>Recebida a ${esc(new Date(x.recebido||Date.now()).toLocaleDateString('pt-PT'))} · ${x.obj?esc(x.obj)+' · ':''}PAR-Q+: ${pq?`<b style="color:var(--warn)">${pq} “Sim”${fu?`, ${fu} no seguimento`:''}</b>`:'tudo “Não”'}${x.pqAdiar&&(x.pqAdiar.doente||x.pqAdiar.grav)?' · <b style="color:var(--warn)">adiar/rever</b>':''}</small></p><button type="button" data-pre="${i}" class="pri">${x.tipo==='dist'?'Ver resultados':'Começar avaliação'}</button><button type="button" data-prex="${i}">Descartar</button></div>`}).join(''):'<p class="rgN" style="margin:0">Nenhuma por abrir. Envia o link antes da sessão: o cliente responde no telemóvel e chega tudo aqui encriptado. Para clientes online, a avaliação à distância junta medidas, testes simples e fotos feitos em casa.</p>'}
async function preCria(nome,dias){const k=await preChave(true),token=rndU(24),exp=new Date(Date.now()+dias*864e5).toISOString();
  const r=await sbReq('/rest/v1/convites',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify([{owner:SB.s.uid,token,pub:k.pub,info:{nome,responsavel:'Luís Pereira',contacto:SB.email,prazo:prazoAnos()},expira:exp}])});
  if(!r.ok){say('Não foi possível criar o link ('+r.status+').');return ''}
  if(SBD.prechave)sincronizar();acesso('Criou link de pré-avaliação',nome);return baseCli()+'#pre='+token}
async function criarConvite(){if(precisaNuvem())return;const nome=($('pvNome').value||'').trim(),dias=+$('pvDias').value||7,tel=($('pvTel').value||'').trim(),link=await preCria(nome,dias);if(!link)return;
  const pn=nome.split(/\s+/)[0];painelLink('Pré-avaliação'+(nome?' · '+nome:''),`Válido ${dias} dias e só pode ser usado uma vez. As respostas são encriptadas no telemóvel do cliente: nem o servidor as consegue ler.`,link,`Olá${pn?' '+pn:''}! Antes da nossa avaliação, responde por favor a este questionário rápido (5 min): saúde, estilo de vida e consentimento. É privado e encriptado. Obrigado! — Luís`,tel)}
function abrirPreNovo(nome,tel){if(precisaNuvem())return;$('setBox').innerHTML=`<span class="lvl">PRÉ-AVALIAÇÃO</span><h3 id="setT">Enviar ao cliente</h3><p class="rgN">O cliente responde no telemóvel, quase sempre só com toques: dados pessoais, objetivo, PAR-Q+, estilo de vida, perfil de adesão e consentimento com assinatura. Pode parar a meio e continuar depois. Na sessão só tens de medir e testar.</p>
  <div class="rgA"><label class="rgL">Nome do cliente (opcional)<input id="pvNome" autocomplete="off"></label><label class="rgL">Telemóvel (para o WhatsApp, opcional)<input id="pvTel" type="tel" inputmode="tel" autocomplete="off" placeholder="912 345 678"></label>
  <label class="rgL">Validade<select id="pvDias"><option value="3">3 dias</option><option value="7" selected>7 dias</option><option value="14">14 dias</option></select></label><button type="button" id="pvOk" class="pri"><b>Criar link e QR</b></button></div><div class="mbtns"><button data-x>Cancelar</button></div>`;
  $('setModal').classList.add('on');if(typeof nome==='string'){$('pvNome').value=nome;$('pvTel').value=tel||''}$('pvNome').focus();$('pvOk').onclick=criarConvite}
/* v75: se já é cliente, os dados fixos da última avaliação completam as respostas */
async function preAbrir(i){const L=await preLista(),p=L[i];if(!p)return;const x={...p,data:today()};delete x.recebido;if(x.erros){window.__lpErr.deCliente(x.erros);delete x.erros}
  const u=LIST.filter(y=>y.origem!=='pc'&&kNome(y.nome)===kNome(x.nome)).sort((a,b)=>a.data<b.data?1:-1)[0];if(u)['nome','tel','email','nasc','altura','sexo','ativ','obj','met'].forEach(k=>{if(x[k]==null||x[k]==='')x[k]=u[k]});
  x.fxPre='1';abrirRegisto(x);sujo=true;guardarRascunho();PRE.splice(i,1);await preGuardar();view('av');scrollTo(0,0);acesso('Abriu pré-avaliação',x.nome);say('Respostas carregadas: confirma os “Sim” e as dores com o cliente e segue para as medições.');fxComeca()}
$('vCli').addEventListener('click',async e=>{if(e.target.id==='bPre'){abrirPreNovo();return}if(e.target.id==='bDist'){distNovo();return}
  const a=e.target.dataset.pre,d=e.target.dataset.prex;if(a==null&&d==null)return;const L=await preLista();
  if(a!=null&&L[+a].tipo==='dist'){await distAbrir(+a);return}
  if(a!=null)await preAbrir(+a);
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
  const prev=anterior(x);
  const cats=x.testes&&x.testes.cats||[],C=(f,...a)=>{try{return f(...a)}catch(e){return null}};
  const snap={v:1,nome:x.nome,data:x.data,sexo:x.sexo,idade:x.idade,obj:x.obj,
    comp:[['% massa gorda',x.mg,'%',x.mg!=null&&C(cls.mg,x.mg,x.sexo),1],['Massa magra',x.mm,'kg',null,1],['Peso',x.peso,'kg',null,1],['Cintura',x.cintura,'cm',x.cintura&&C(cls.cin,x.cintura,x.sexo),0],['IMC',x.imc,'',x.imc&&C(cls.imc,x.imc),1]].filter(z=>z[1]!=null),
    cats:cats.map(c=>({nome:c.nome,avg:c.avg})),radar:cats.length>=3?C(radarSVG,cats,mesmoModo(prev,x)&&prev.testes&&prev.testes.cats?Object.assign([...prev.testes.cats],{data:prev.data}):null):'',
    mud:(x.mud||[]).map(m=>({l:m.l,txt:m.txt,cls:m.cls,real:m.real})),prevData:prev&&prev.data,metas:(x.metas||[]).slice(0,6),meta:x.meta||null,previsao:x.previsao||'',reav:x.reav||'',dist:x.dist?1:0,postura:(()=>{try{return posSnap(x)}catch(e){return null}})(),
    pt:{nome:'Luís Pereira',funcao:'Personal Trainer',local:'Torres Vedras'}};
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

/* v34: meta pessoal do cliente (definição de metas + monitorização do progresso: McEwan 2016, Harkin 2016, Epton 2017) */
const MPM={peso:['Peso','kg',x=>x.peso,'peso',1],mg:['% massa gorda','%',x=>x.mg,'mg',1],cintura:['Cintura','cm',x=>x.cintura,'cintura',1],mm:['Massa magra','kg',x=>x.mm,null,1],
  t_grip:['Preensão','kg',x=>mpCampo(x,'t_grip'),'t_grip',1],t_sr:['Sentar e alcançar','cm',x=>mpCampo(x,'t_sr'),'t_sr',1],t_walk:['6 min a andar','m',x=>mpCampo(x,'t_walk'),'t_walk',0],
  t_chair:['Levantar da cadeira (30 s)','rep',x=>mpCampo(x,'t_chair'),null,0],t_cooper:['Cooper (12 min)','m',x=>mpCampo(x,'t_cooper'),null,0],livre:['Sem número (só o hábito)','',()=>null,null,0]};
const ADES=['Quase nunca','Às vezes','Na maioria das semanas','Sempre'];
function mpCampo(x,id){const v=x===R&&$(id)?$(id).value:(x.campos||{})[id];const n2=parseFloat(String(v??'').replace(',','.'));return isFinite(n2)?n2:null}
let MPINI=null;
function mpCalc(){const txt=($('mp_txt').value||'').trim(),met=$('mp_met').value,alvo=parseFloat(String($('mp_alvo').value).replace(',','.')),dataA=$('mp_data').value,hab=($('mp_hab').value||'').trim(),ades=$('mp_ades').value;
  if(!txt&&!hab&&!isFinite(alvo)){R.meta=null;return null}
  const M=MPM[met]||MPM.livre,cur=M[2](R),dec=M[4];let ini=MPINI&&MPINI.met===met&&MPINI.v!=null?{v:MPINI.v,d:MPINI.d}:(cur!=null?{v:cur,d:R.data}:null);
  const m={txt,met,lab:M[0],un:M[1],dec,alvo:isFinite(alvo)?alvo:null,data:dataA||'',hab,ades:ades===''?null:+ades,ini,cur,pct:null,esperado:null,estado:'',cls:'neu',prevista:'',msg:'',aviso:''};
  if(m.alvo!=null&&ini&&cur!=null&&met!=='livre'){const tot=m.alvo-ini.v,done=cur-ini.v,dias=(new Date(R.data)-new Date(ini.d))/864e5;
    m.pct=tot?Math.round(done/tot*100):100;
    if(m.data&&m.data>ini.d){const T=(new Date(m.data)-new Date(ini.d))/864e5;m.esperado=Math.max(0,Math.min(100,Math.round(dias/T*100)))}
    const z=M[3]&&MDC[M[3]],ruido=z&&Math.abs(done)<z.v;
    if(m.pct>=100){m.estado='Meta alcançada';m.cls='up'}
    else if(dias<1){m.estado='Ponto de partida registado';m.cls='neu'}
    else if(done*tot<0&&!ruido){m.estado='A afastar-se da meta';m.cls='down'}
    else if(ruido){m.estado='Ainda dentro do erro de medição';m.cls='neu'}
    else{if(dias>=14&&done*tot>0){const falta=(m.alvo-cur)/(done/dias);if(falta<3*365)m.prevista=addDays(R.data,Math.round(falta))}
      // ritmo: pela data prevista (tendência) quando existe; senão pela fração do tempo já passado
      const atraso=m.prevista&&m.data?(new Date(m.prevista)-new Date(m.data))/864e5:null;
      if(atraso!=null?atraso<=0:(m.esperado==null||m.pct>=m.esperado-10)){m.estado='No bom caminho';m.cls='up'}
      else if(atraso!=null?atraso<=45:m.pct>=m.esperado-30){m.estado='Um pouco atrás do ritmo';m.cls='warn'}
      else{m.estado='Atrás do ritmo';m.cls='down'}}
    if(met==='peso'&&m.data&&tot<0){const sem=Math.max(1,(new Date(m.data)-new Date(R.data))/6048e5),ritmo=(cur-m.alvo)/sem/cur*100;if(ritmo>1)m.aviso=`Meta ambiciosa: pede ${f1(ritmo)}% do peso por semana. O ritmo recomendado para perder gordura e manter músculo é 0,5–1% por semana (Helms et al., 2014).`}}
  else if(m.alvo!=null&&met!=='livre'&&cur==null)m.estado='Falta medir: '+M[0].toLowerCase();
  const a=m.ades;
  if(m.cls==='up'&&m.pct>=100)m.msg='Meta cumprida: é altura de definir a próxima, com o cliente.';
  else if(m.cls==='up')m.msg=a!=null&&a>=2?'O hábito está a funcionar: manter o plano.':'Bom progresso. Reforçar o hábito ajuda a mantê-lo.';
  else if(m.cls==='warn'||m.cls==='down')m.msg=a==null?'Rever com o cliente o que está a travar o progresso.':a<=1?'O resultado acompanha o hábito: cumprir o hábito combinado é o passo mais eficaz agora.':'O hábito está a ser cumprido mas o resultado está lento: ajustar o plano de treino e/ou alimentação.';
  else if(m.estado==='Ainda dentro do erro de medição')m.msg='A diferença ainda é menor do que o erro da medição: avaliar de novo daqui a 4–8 semanas.';
  R.meta=m;return m}
function mpBarra(m,big){if(m.pct==null||m.ini==null||m.alvo==null)return '';const p=Math.max(0,Math.min(100,m.pct)),e=m.esperado,fmt=v=>Number(v).toLocaleString('pt-PT',{maximumFractionDigits:m.dec,minimumFractionDigits:m.dec});
  return `<div class="mpBar${big?' big':''}"><div class="mpTr"><i class="${m.cls}" style="width:${p}%"></i>${e!=null?`<span class="mpExp" style="left:${e}%" title="Onde devia estar hoje para chegar a tempo"></span>`:''}</div>
   <div class="mpLg"><span>Início<b>${fmt(m.ini.v)} ${m.un}</b><small>${dPT(m.ini.d)}</small></span><span class="c">Hoje<b>${fmt(m.cur)} ${m.un}</b><small>${Math.max(0,m.pct)}% do caminho</small></span><span class="r">Meta<b>${fmt(m.alvo)} ${m.un}</b><small>${m.data?dPT(m.data):'sem data'}</small></span></div></div>`}
function mpHTML(m,big){if(!m)return '';return `${m.txt?`<p class="mpQ">“${esc(m.txt)}”</p>`:''}${m.estado?`<span class="mpS ${m.cls}">${esc(m.estado)}</span>`:''}${mpBarra(m,big)}
  ${m.prevista&&m.cls!=='down'?`<p class="mpP">Ao ritmo atual, a meta chega por volta de <b>${dPT(m.prevista)}</b>${m.data?(m.prevista<=m.data?', dentro do prazo.':`, depois da data combinada (${dPT(m.data)}).`):'.'}</p>`:''}
  ${m.hab?`<p class="mpP">Hábito combinado: <b>${esc(m.hab)}</b>${m.ades!=null?` · cumprido: <b>${ADES[m.ades].toLowerCase()}</b>`:''}</p>`:''}${m.msg?`<p class="mpM">${esc(m.msg)}</p>`:''}${m.aviso?`<p class="mpA">${esc(m.aviso)}</p>`:''}`}
function mpUI(){const m=mpCalc();$('mpEst').innerHTML=m?mpHTML(m,false):'';const w=$('mpRes');w.hidden=!m;if(m)w.innerHTML=`<h3>Meta pessoal</h3>${mpHTML(m,true)}`}
function mpCarregar(x){const m=x&&x.meta;$('mp_txt').value=m&&m.txt||'';$('mp_met').value=m&&m.met||'peso';$('mp_alvo').value=m&&m.alvo!=null?m.alvo:'';$('mp_data').value=m&&m.data||'';$('mp_hab').value=m&&m.hab||'';$('mp_ades').value='';
  MPINI=m&&m.ini?{...m.ini,met:m.met}:null;calc()}
{const _rv=reavaliar;reavaliar=function(x){const r=_rv.apply(this,arguments);mpCarregar(x);return r}}
LP.on('registo:aberto',x=>{mpCarregar(x);if(x&&x.meta&&x.meta.ades!=null)$('mp_ades').value=x.meta.ades});
{const _lt=limparTudo;limparTudo=function(){const r=_lt.apply(this,arguments);['mp_txt','mp_alvo','mp_data','mp_hab'].forEach(i=>$(i).value='');$('mp_met').value='peso';$('mp_ades').value='';MPINI=null;calc();return r}}
$('mp_met').innerHTML=Object.entries(MPM).map(([k,v])=>`<option value="${k}">${v[0]}${v[1]?` (${v[1]})`:''}</option>`).join('');
['mp_met','mp_ades','mp_data'].forEach(i=>$(i).addEventListener('change',()=>calc()));

/* v35: importar pesagem de outro profissional (PDF, foto, CSV/Excel) e analisar */
const PDFJS='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js',PDFJSW='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
let pdfP=null;const getPdf=()=>pdfP||(pdfP=(window.pdfjsLib?Promise.resolve():loadJs(PDFJS)).then(()=>{pdfjsLib.GlobalWorkerOptions.workerSrc=PDFJSW;return pdfjsLib}).catch(e=>{pdfP=null;throw e}));
// campos: chave, rótulo, unidade, expressão (pt/en/es), intervalo plausível
const EXF=[['peso','Peso','kg',/\b(peso(\s+corporal)?|weight|body\s*weight)\b/i,[20,300]],
 ['mg','% massa gorda','%',/(%\s*(de\s*)?(massa\s*)?gord|gordura\s*corporal|pbf\b|percent\s*body\s*fat|body\s*fat\s*(%|percent|\(%\))|grasa\s*corporal|%\s*fat\b|\bfat\s*%)/i,[2,70]],
 ['mgKg','Massa gorda','kg',/(massa\s*gorda|body\s*fat\s*mass|\bfat\s*mass|masa\s*grasa)(?!\s*(index|%))/i,[1,150]],
 ['mm','Massa magra (livre de gordura)','kg',/(massa\s*(magra|isenta|livre)(\s*de\s*gordura)?|fat[\s-]*free\s*mass|\bffm\b|lean\s*body\s*mass|masa\s*(libre\s*de\s*grasa|magra))/i,[15,150]],
 ['smm','Massa muscular esquelética','kg',/(m[uú]sculo\s*esquel|massa\s*muscular\s*esquel|skeletal\s*muscle\s*mass|\bsmm\b|masa\s*muscular\s*esquel)/i,[8,80]],
 ['musc','Massa muscular','kg',/(massa\s*muscular|muscle\s*mass|masa\s*muscular)(?!\s*esquel)/i,[10,120]],
 ['agua','Água corporal','%',/((água|agua)\s*(corporal)?(\s*total)?\s*(\(?%\)?)|%\s*(de\s*)?(água|agua|water)|body\s*water\s*(\(?%\)?)|\btbw\s*%)/i,[30,80]],
 ['aguaL','Água corporal total','L',/((água|agua)\s*corporal\s*total|total\s*body\s*water|\btbw\b)/i,[15,80]],
 ['visc','Gordura visceral (nível)','',/(gordura\s*visceral|visceral\s*fat(\s*(level|rating))?|grasa\s*visceral)(?!\s*area)/i,[1,59]],
 ['osso','Massa óssea','kg',/(massa\s*[óo]ssea|bone\s*mass|masa\s*[óo]sea)/i,[0.5,8]],
 ['tmb','Taxa metabólica basal','kcal',/(\btmb\b|metab[óo]lic[oa]\s*basal|\bbmr\b|basal\s*metabolic\s*rate)/i,[800,4500]],
 ['idMet','Idade metabólica','anos',/(idade\s*metab|metabolic\s*age|edad\s*metab)/i,[10,99]],
 ['fase','Ângulo de fase','°',/([âa]ngulo\s*de\s*fase|phase\s*angle)/i,[2,15]]];
const numPT=s=>{const n2=parseFloat(String(s).replace(/\s/g,'').replace(',','.'));return isFinite(n2)?n2:null};
function extTexto(txt){const out={},linhas=String(txt).split(/\n+/);
  for(const [k,,un,re,[lo,hi]] of EXF){if(out[k]!=null)continue;
    for(const l of linhas){const m=l.match(re);if(!m)continue;if(k==='musc'&&EXF[4][3].test(l))continue;if(k==='mgKg'&&/(%|percent|index)/i.test(l))continue;if(k==='agua'&&!/%/.test(l))continue;if(k==='aguaL'&&/%/.test(l.slice(m.index,m.index+40)))continue;
      const rest=l.slice(m.index+m[0].length,m.index+m[0].length+60),nums=[...rest.matchAll(/-?\d+(?:[.,]\d+)?/g)].map(z=>numPT(z[0])).filter(v=>v!=null&&v>=lo&&v<=hi);
      if(nums.length){out[k]=nums[0];break}}}
  const d=String(txt).match(/\b(\d{4})[.\-/](\d{1,2})[.\-/](\d{1,2})\b/)||String(txt).match(/\b(\d{1,2})[.\-/](\d{1,2})[.\-/](\d{4})\b/);
  if(d){const [a,b,c]=d[1].length===4?[d[1],d[2],d[3]]:[d[3],d[2],d[1]];if(+b<=12&&+c<=31)out.data=`${a}-${String(b).padStart(2,'0')}-${String(c).padStart(2,'0')}`}
  const ap=String(txt).match(/\b(InBody\s*\d{3,4}\w*|Tanita\s*[A-Z]{1,3}[\s-]?\d{2,4}\w*|Omron\s*[A-Z]{1,3}[\s-]?\d{2,4}\w*|Seca\s*\d{3}\w*|Withings\s*\w+|Xiaomi\s*\w+|Akern\s*\w+|DXA|DEXA)\b/i);if(ap)out.aparelho=ap[1];
  return out}
function extTabela(rows){// cabeçalho na 1.ª linha útil, usa a linha mais recente
  rows=rows.filter(r=>r&&r.some(c=>String(c??'').trim()));if(rows.length<2)return {};const H=rows[0].map(h=>String(h??''));let best=null,bd='';
  const di=H.findIndex(h=>/(data|date|fecha|time)/i.test(h));
  for(const r of rows.slice(1)){const dv=di>=0?String(r[di]??''):'';if(!best||dv>bd){best=r;bd=dv}}
  const out={};for(const [k,,,re,[lo,hi]] of EXF){const i=H.findIndex(h=>re.test(h)&&(k!=='agua'||/%/.test(h))&&(k!=='aguaL'||!/%/.test(h))&&(k!=='musc'||!EXF[4][3].test(h))&&(k!=='mgKg'||!/(%|percent)/i.test(h)));if(i>=0){const v=numPT(best[i]);if(v!=null&&v>=lo&&v<=hi)out[k]=v}}
  if(bd){const t=extTexto(bd);if(t.data)out.data=t.data;else if(/^\d{5}(\.\d+)?$/.test(bd)){const d=new Date(Math.round((+bd-25569)*864e5));out.data=d.toISOString().slice(0,10)}}
  const ap=extTexto(H.join(' ')+' '+best.join(' ')).aparelho;if(ap)out.aparelho=ap;return out}
async function extPdf(f){const lib=await getPdf(),doc=await lib.getDocument({isEvalSupported:false,data:await f.arrayBuffer()}).promise;let txt='';
  for(let p=1;p<=Math.min(doc.numPages,4);p++){const pg=await doc.getPage(p),tc=await pg.getTextContent(),L=new Map();
    tc.items.forEach(it=>{const y=Math.round(it.transform[5]/3);L.set(y,(L.get(y)||[]).concat([[it.transform[4],it.str]]))});
    txt+=[...L.entries()].sort((a,b)=>b[0]-a[0]).map(([,v])=>v.sort((a,b)=>a[0]-b[0]).map(z=>z[1]).join(' ')).join('\n')+'\n'}
  const pg=await doc.getPage(1),vp=pg.getViewport({scale:3}),cv=document.createElement('canvas');cv.width=vp.width;cv.height=vp.height;await pg.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;
  const blob=await new Promise(r=>cv.toBlob(r,'image/jpeg',.85));return {txt,blob,prev:cv.toDataURL('image/jpeg',.88)}}
async function extIA(blob){let s=null;try{s=await window.claude?.use?.('sample')}catch(e){}if(!s)return null;try{const lim=await s.limits();if(!lim||!lim.images)return null}catch(e){return null}
  const chaves=EXF.map(([k,l,u])=>`"${k}": ${l}${u?' em '+u:''}`).join(', ');
  const v=await s.json(`És um assistente de um personal trainer. A imagem é um relatório de composição corporal (bioimpedância, DXA ou outro) feito por outro profissional. Extrai SÓ os valores que estão escritos no relatório, sem estimar nem calcular nada. Responde apenas com um objeto JSON com estas chaves (usa null quando o valor não aparece): ${chaves}, "data": data da medição em AAAA-MM-DD, "aparelho": marca e modelo do equipamento, "nome": nome da pessoa avaliada, "outros": lista curta de outros resultados relevantes no formato "nome: valor unidade". Números com ponto decimal, sem unidades.`,{images:[blob],modelTier:'default'});
  return v&&typeof v==='object'?v:null}
let EXT=null;
async function importarPesagem(f){if(!f)return;say('A ler o ficheiro…');let found={},prev='',blob=null,via='';
  try{if(/\.(csv|txt)$/i.test(f.name)||f.type==='text/csv'){const t=await f.text(),sep=(t.split('\n')[0].match(/;/g)||[]).length>(t.split('\n')[0].match(/,/g)||[]).length?';':',';found=extTabela(t.split(/\r?\n/).map(l=>l.split(sep).map(c=>c.replace(/^"|"$/g,''))));via='tabela'}
    else if(/\.(xlsx|xls)$/i.test(f.name)){await getXlsx();const wb=XLSX.read(await f.arrayBuffer());found=extTabela(XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:false}));via='tabela'}
    else if(/pdf/i.test(f.type)||/\.pdf$/i.test(f.name)){const r=await extPdf(f);found=extTexto(r.txt);blob=r.blob;prev=r.prev;via='texto do PDF'}
    else if(/^image\//.test(f.type)){blob=f;prev=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(f)})}}
  catch(e){say('Não consegui ler este ficheiro: preenche os valores à mão.')}
  const nNum=Object.keys(found).filter(k=>EXF.some(z=>z[0]===k)).length;
  if(blob&&nNum<3){say('A ler o relatório com o Claude…');try{const v=await extIA(blob);if(v){for(const [k,,,,[lo,hi]] of EXF){const x=numPT(v[k]);if(x!=null&&x>=lo&&x<=hi&&found[k]==null)found[k]=x}['data','aparelho','nome'].forEach(k=>{if(v[k]&&!found[k])found[k]=String(v[k])});if(Array.isArray(v.outros))found.outros=v.outros.slice(0,8).map(String);via='leitura do Claude'}}catch(e){if(e&&e.code==='rate_limited')say('Limite de pedidos ao Claude: tenta daqui a pouco ou preenche à mão.')}}
  acesso('Importou pesagem externa',R.nome);extConfirmar(found,prev,f.name,via)}
function extConfirmar(F,prev,nome,via){const lidos=EXF.filter(([k])=>F[k]!=null).length,v=k=>F[k]??'';
  const nm=F.nome&&R.nome&&R.nome!=='Sem nome'&&!String(F.nome).toLowerCase().split(/\s+/).some(p=>p.length>2&&String(R.nome).toLowerCase().includes(p))?`<p class="mpA">O relatório parece ser de <b>${esc(F.nome)}</b>, não de ${esc(R.nome)}. Confirma antes de continuar.</p>`:'';
  $('setBox').innerHTML=`<span class="lvl">PESAGEM DE OUTRO PROFISSIONAL</span><h3 id="setT">Confirma os valores</h3>
  <p class="rgN">${lidos?`${lidos} valor(es) lidos ${via?'('+esc(via)+')':''} de <b>${esc(nome)}</b>. Confirma cada um com o relatório: corrige ou apaga o que estiver errado.`:`Não encontrei valores automaticamente em <b>${esc(nome)}</b>. Escreve-os a partir do relatório.`}</p>${nm}
  <div class="exG">${prev?exVisor(prev,'Relatório importado'):''}<div class="exF">
   <div class="exR"><label class="rgL">Data da pesagem<input type="date" id="ex_data" value="${esc(v('data')||today())}"></label><label class="rgL">Aparelho / método<input id="ex_aparelho" value="${esc(v('aparelho'))}" placeholder="Ex.: InBody 270, Tanita MC-780"></label></div>
   <label class="rgL">Profissional / local<input id="ex_origem" placeholder="Ex.: nutricionista, clínica, outro ginásio"></label>
   <div class="exR3">${EXF.map(([k,l,u])=>`<label class="rgL${F[k]!=null?' lido':''}">${l}${u?` (${u})`:''}<input id="ex_${k}" type="number" step="0.1" inputmode="decimal" value="${esc(v(k))}"></label>`).join('')}</div>
   ${F.outros&&F.outros.length?`<p class="rgN">Também no relatório: ${esc(F.outros.join(' · '))}</p>`:''}
   <fieldset class="exC"><legend>Condições da pesagem (se souberes)</legend>${[['jejum','Sem comer nas 2–4 h anteriores'],['treino','Sem exercício intenso nas 12 h anteriores'],['bexiga','Bexiga vazia antes da medição'],['manha','De manhã, como nas pesagens anteriores']].map(([k,t])=>`<label><input type="checkbox" id="exc_${k}"> ${t}</label>`).join('')}</fieldset>
   <label class="exU"><input type="checkbox" id="ex_usar"> Usar também o peso e a % de massa gorda nesta avaliação (método: bioimpedância)</label></div></div>
  <div class="mbtns"><button data-x>Cancelar</button><button class="pri" id="exOk">Guardar e analisar</button></div>`;
  $('setModal').classList.add('on');exVisorLiga();
  $('exOk').onclick=()=>{const g=id=>numPT($(id).value);const E={data:$('ex_data').value||today(),aparelho:$('ex_aparelho').value.trim(),origem:$('ex_origem').value.trim(),ficheiro:nome,via,cond:Object.fromEntries(['jejum','treino','bexiga','manha'].map(k=>[k,$('exc_'+k).checked]))};
    EXF.forEach(([k])=>{const x=g('ex_'+k);if(x!=null)E[k]=x});if(!EXF.some(([k])=>E[k]!=null)){say('Indica pelo menos um valor.');return}
    if(E.mg==null&&E.mgKg!=null&&E.peso)E.mg=Math.round(E.mgKg/E.peso*1000)/10;
    if($('ex_usar').checked){if(E.peso!=null){$('peso').value=E.peso}if(E.mg!=null){$('m_bio').checked=true;$('bio').value=E.mg;$('m_bio').dispatchEvent(new Event('change',{bubbles:true}))}$('peso').dispatchEvent(new Event('input',{bubbles:true}))}
    EXT=E;$('setModal').classList.remove('on');calc();$('extRes').scrollIntoView({behavior:'smooth',block:'center'});say('Pesagem externa guardada nesta avaliação e analisada.')}}
function extAnalise(E){if(!E)return [];const A=[],s=R.sexo,h=(R.altura||0)/100,ap=String(E.aparelho||'').toLowerCase(),f=v=>f1(v);
  const ok=(c,t,d)=>A.push({c,t,d});
  if(E.mg!=null){const c=cls.mg(E.mg,s);ok(c[0],`% massa gorda ${f(E.mg)}%: ${c[1]}`,'Classificação ACSM pela idade e sexo, a mesma usada nas tuas avaliações.')}
  if(E.mg!=null&&R.mg!=null&&R.met!=='bio'){const d=E.mg-R.mg;ok(Math.abs(d)>=3?'warn':'ok',`Diferença para a tua medição de hoje (pregas): ${d>0?'+':''}${f(d)} pp`,'Bioimpedância e pregas são métodos diferentes, com erros diferentes: não os uses como evolução um do outro. Acompanha cada método com o mesmo aparelho e as mesmas condições.')}
  const ffm=E.mm!=null?E.mm:(E.peso!=null&&E.mgKg!=null?E.peso-E.mgKg:null),fm=E.mgKg!=null?E.mgKg:(E.peso!=null&&E.mg!=null?E.peso*E.mg/100:null);
  if(ffm!=null&&h>1){const i=ffm/(h*h),md=s==='f'?15.4:18.9;ok(i>=md?'ok':'warn',`Índice de massa livre de gordura (FFMI): ${f(i)} kg/m²`,`${i>=md?'Acima':'Abaixo'} da mediana de adultos jovens (${String(md).replace('.',',')} kg/m², ${s==='f'?'mulheres':'homens'}; Schutz et al., 2002). Mostra quanta massa magra há para a altura, sem depender do peso.`)}
  if(fm!=null&&h>1){const i=fm/(h*h),md=s==='f'?5.5:4.0;ok(i<=md*1.5?'ok':'warn',`Índice de massa gorda (FMI): ${f(i)} kg/m²`,`Mediana de referência: ${String(md).replace('.',',')} kg/m² (Schutz et al., 2002).`)}
  if(E.visc!=null){const tan=/tanita/.test(ap),inb=/inbody/.test(ap),lim=inb?10:12;const alto=tan||!inb?E.visc>=13:E.visc>=10;
    ok(alto?'bad':'ok',`Gordura visceral: nível ${Math.round(E.visc)}`,inb?'A InBody recomenda manter o nível abaixo de 10.':tan?'Tanita: 1–12 saudável, 13–59 excesso.':'A escala depende do aparelho (Tanita: saudável até 12; InBody: abaixo de 10). Confirma a marca.')}
  if(E.agua!=null){const [lo,hi]=s==='f'?[45,60]:[50,65];ok(E.agua<lo?'warn':'ok',`Água corporal: ${f(E.agua)}%`,`Intervalo habitual (Tanita): ${lo}–${hi}% (${s==='f'?'mulheres':'homens'}). Com muita gordura corporal o valor desce sem significar desidratação.`)}
  if(E.peso!=null&&E.mgKg!=null&&E.mm!=null&&Math.abs(E.mgKg+E.mm-E.peso)>1.5)ok('warn','Os valores não batem certo','Massa gorda + massa magra deviam dar o peso. Confirma se algum valor foi mal lido.');
  if(E.peso!=null&&R.peso!=null&&E.data){const dd=Math.abs((new Date(R.data)-new Date(E.data))/864e5);if(dd<=14&&Math.abs(E.peso-R.peso)>2)ok('warn',`Peso diferente do de hoje (${f(E.peso)} vs ${f(R.peso)} kg)`,'Balanças diferentes e horas diferentes do dia explicam até 1–2 kg.')}
  const c=E.cond||{},nC=['jejum','treino','bexiga'].filter(k=>c[k]).length;
  ok(nC===3?'ok':'warn',nC===3?'Condições de medição padronizadas':'Condições da medição não confirmadas',nC===3?'Os resultados podem ser comparados com pesagens futuras no mesmo aparelho e nas mesmas condições.':'A bioimpedância muda com a comida, os líquidos, o exercício e a hora do dia. Interpreta com cautela e, nas próximas, pede as mesmas condições (Kyle et al., 2004, ESPEN).');
  return A}
function extEvol(E){if(!E)return '';const k=String(R.nome).toLowerCase(),ap=String(E.aparelho||'').toLowerCase().replace(/\s+/g,'');
  const ant=LIST.filter(x=>String(x.nome).toLowerCase()===k&&x.externa&&x.data<R.data&&(!ap||String(x.externa.aparelho||'').toLowerCase().replace(/\s+/g,'')===ap)).sort((a,b)=>a.data<b.data?1:-1)[0];if(!ant)return '';
  const P=ant.externa,d=(a,b,u,inv)=>a==null||b==null?'':(()=>{const x=a-b,g=inv?x<0:x>0;return `<span class="${Math.abs(x)<.05?'':g?'ok':'bad'}">${x>0?'+':''}${f1(x)}${u}</span>`})();
  const it=[['Peso',E.peso,P.peso,' kg',1],['%MG',E.mg,P.mg,' pp',1],['Massa magra',E.mm,P.mm,' kg',0],['Músc. esquelético',E.smm,P.smm,' kg',0],['Visceral',E.visc,P.visc,'',1]].map(([l,a,b,u,inv])=>{const z=d(a,b,u,inv);return z?`<span>${l} ${z}</span>`:''}).filter(Boolean).join('');
  return it?`<div class="exEv"><b>Desde a pesagem de ${dPT(P.data)} (${esc(P.aparelho||'mesmo aparelho')})</b><div>${it}</div></div>`:''}
function extUI(){R.externa=EXT||null;const w=$('extRes');if(!w)return;w.hidden=!EXT;if(!EXT)return;const E=EXT,A=extAnalise(E),fm=(k,u)=>E[k]!=null?`<span><small>${EXF.find(z=>z[0]===k)[1]}</small><b>${['tmb','visc','idMet'].includes(k)?Math.round(E[k]):f1(E[k])}${u}</b></span>`:'';
  w.innerHTML=`<div class="exH"><div><b>Pesagem externa · ${dPT(E.data)}</b><small>${esc([E.aparelho,E.origem].filter(Boolean).join(' · ')||'Aparelho não indicado')}</small></div><button type="button" id="exEd">Editar</button><button type="button" id="exDel">Remover</button></div>
   <div class="exV">${fm('peso',' kg')}${fm('mg','%')}${fm('mgKg',' kg')}${fm('mm',' kg')}${fm('smm',' kg')}${fm('musc',' kg')}${fm('agua','%')}${fm('visc','')}${fm('tmb',' kcal')}${fm('idMet',' anos')}${fm('osso',' kg')}${fm('fase','°')}</div>
   ${extEvol(E)}<ul class="exA">${A.map(a=>`<li class="${a.c}"><b>${esc(a.t)}</b><span>${esc(a.d)}</span></li>`).join('')}</ul>`;
  $('exDel').onclick=()=>{if($('exDel').dataset.s){EXT=null;calc();say('Pesagem externa removida desta avaliação.')}else{$('exDel').dataset.s=1;$('exDel').textContent='Confirmar'}};
  $('exEd').onclick=()=>extConfirmar(EXT,'',EXT.ficheiro||'pesagem','')}
$('bImp').onclick=()=>$('fImp').click();$('fImp').onchange=e=>{const f=e.target.files[0];e.target.value='';importarPesagem(f)};
LP.on('registo:antes',x=>{EXT=x&&x.externa||null});
{const _lt=limparTudo;limparTudo=function(){EXT=null;return _lt.apply(this,arguments)}}
// arrastar e largar o ficheiro na secção da composição corporal
$('sec-comp').addEventListener('dragover',e=>{e.preventDefault();$('sec-comp').classList.add('exDrop')});$('sec-comp').addEventListener('dragleave',()=>$('sec-comp').classList.remove('exDrop'));
$('sec-comp').addEventListener('drop',e=>{e.preventDefault();$('sec-comp').classList.remove('exDrop');const f=e.dataTransfer.files[0];if(f)importarPesagem(f)});

/* v36: documentos médicos -> ficha de saúde do cliente (extrai só o que está escrito; não interpreta diagnósticos) */
const SCOND=[['hta','Hipertensão arterial',/hipertens|tens[aã]o\s*arterial\s*elevada|\bhta\b/i],['dm2','Diabetes',/diabet|\bdm\s*(tipo\s*)?[12]\b/i],['asma','Asma / DPOC',/\basma\b|\bdpoc\b|bronquite\s*cr[oó]nica/i],
 ['card','Doença cardíaca',/(cardiopatia|enfarte|infarto|insufici[eê]ncia\s*card|arritmia|fibrilha[çc][aã]o|angina|stent|bypass|valvul)/i],['osteo','Osteoporose / osteopenia',/osteopor|osteopen/i],
 ['lomb','Problema lombar / hérnia discal',/(lombalgia|h[eé]rnia\s*discal|protus[aã]o\s*discal|lombociatalgia|ci[aá]tica|espondil)/i],['joelho','Problema no joelho',/(joelho|menisco|ligamento\s*cruzado|\blca\b|condromal[aá]cia|gonartrose)/i],
 ['ombro','Problema no ombro',/(ombro|manga\s*dos\s*rotadores|supra[- ]?espinhoso|tendinite\s*do\s*ombro|capsulite)/i],['artrose','Artrose / artrite',/(artrose|osteoartr|artrite)/i],
 ['tiroide','Doença da tiroide',/(hipotiroid|hipertiroid|tir[oó]ide)/i],['coles','Colesterol / dislipidemia',/(dislipid|hipercolesterol|colesterol\s*elevado)/i],['grav','Gravidez / pós-parto',/(gravidez|gr[aá]vida|gesta[çc][aã]o|p[oó]s-?parto|puerp[eé]rio)/i]];
const SMED=[['beta','Betabloqueador',/(\w*olol\b|betabloq)/i],['insul','Insulina / sulfonilureia',/(insulina|glicazida|gliclazida|glimepirida|glibenclamida)/i],['antic','Anticoagulante',/(varfarina|warfarina|apixabano|rivaroxabano|dabigatrano|edoxabano|acenocumarol|sintrom)/i],
 ['estat','Estatina',/(\w*statina\b)/i],['diur','Diurético',/(furosemida|hidroclorotiazida|indapamida|clortalidona|diur[eé]tico)/i],['bronco','Broncodilatador',/(salbutamol|ventilan|formoterol|salmeterol|budesonido|inalador)/i]];
// considerações de treino (orientação geral para PT, a confirmar com o médico do cliente)
const SRULE={hta:'Hipertensão: medir a tensão antes do treino; não treinar se em repouso estiver acima de 200/110 mmHg; evitar a manobra de Valsalva e pausas longas em isometria (ACSM).',
 dm2:'Diabetes: confirmar a glicemia antes do treino quando usa insulina ou sulfonilureias; ter hidratos de rápida absorção à mão; vigiar sinais de hipoglicemia (Colberg et al., 2016, ADA).',
 asma:'Asma/DPOC: aquecimento progressivo e mais longo; ter o broncodilatador na sessão; cuidado com ar frio e seco.',
 card:'Doença cardíaca: só treinar com autorização médica e dentro das indicações (intensidade, FC máxima); parar perante dor no peito, falta de ar desproporcionada, tonturas ou palpitações.',
 osteo:'Osteoporose: privilegiar força e equilíbrio; evitar flexão da coluna com carga e torções rápidas; progredir o impacto só com indicação clínica.',
 lomb:'Problema lombar: começar por exercícios que o cliente tolera sem dor irradiada; evitar carga axial pesada até haver tolerância; articular com o fisioterapeuta.',
 joelho:'Joelho: ajustar amplitude e carga ao que é tolerado sem dor; evitar impacto até haver indicação; articular com o fisioterapeuta.',
 ombro:'Ombro: evitar posições dolorosas acima da cabeça; progredir a amplitude e a carga de forma gradual.',
 artrose:'Artrose: manter atividade regular de baixo impacto; ajustar volume aos sintomas nas 24 h seguintes.',
 tiroide:'Tiroide: confirmar que está compensada; atenção a cansaço e FC anormal.',
 coles:'Dislipidemia: o exercício aeróbio e de força ajuda; sem restrições específicas além das indicadas pelo médico.',
 grav:'Gravidez/pós-parto: seguir a indicação do obstetra; evitar decúbito dorsal prolongado a partir do 2.º trimestre e desportos com risco de queda ou contacto (ACOG).',
 beta:'Betabloqueador: a frequência cardíaca fica mais baixa do que o esforço real. Usar a perceção de esforço (RPE) em vez de zonas de FC.',
 insul:'Insulina/sulfonilureia: maior risco de hipoglicemia durante e depois do treino.',
 antic:'Anticoagulante: atenção a quedas, impacto e pegas que causem hematomas.',
 diur:'Diurético: reforçar a hidratação; atenção a cãibras e tonturas.',
 bronco:'Broncodilatador: ter sempre disponível na sessão.',estat:'Estatina: se surgirem dores musculares invulgares, avisar o médico.'};
let SAUDE=null;
function saudeDetetar(txt){const t=String(txt||'');return {cond:SCOND.filter(([,,re])=>re.test(t)).map(z=>z[0]),med:SMED.filter(([,,re])=>re.test(t)).map(z=>z[0])}}
async function medIA(txt,imgs){let s=null;try{s=await window.claude?.use?.('sample')}catch(e){}if(!s)return null;
  const pedido=`És um assistente administrativo de um personal trainer. Recebes um documento médico de um cliente${txt?' (texto abaixo)':' (imagens)'}. Extrai APENAS o que está escrito, sem interpretar, sem diagnosticar e sem acrescentar nada. Responde só com um objeto JSON:
{"tipo":"relatório médico|análises clínicas|declaração de aptidão|relatório de fisioterapia|prova de esforço|outro","data":"AAAA-MM-DD ou null","autor":"médico/entidade ou null","nome":"nome do doente ou null",
"diagnosticos":["como escrito"],"medicacao":[{"nome":"","dose":""}],"alergias":[""],"cirurgias":[""],
"restricoes":["indicações explícitas sobre exercício ou esforço, como escritas"],"aptidao":"apto|apto com restrições|não apto|null (só se o documento o disser)",
"valores":[{"nome":"","valor":"","unidade":"","referencia":"intervalo de referência como escrito ou null"}],"recomendacoes":["recomendações do médico, como escritas"],"revisao":"data de reavaliação/consulta seguinte ou null"}
${txt?'TEXTO DO DOCUMENTO:\n'+txt.slice(0,24000):''}`;
  try{if(imgs&&imgs.length){const lim=await s.limits();if(!lim||!lim.images)return null}const v=await s.json(pedido,{images:imgs&&imgs.length?imgs:undefined,modelTier:'complex'});return v&&typeof v==='object'?v:null}catch(e){if(e&&e.code==='rate_limited')say('Limite de pedidos ao Claude: tenta daqui a pouco ou preenche à mão.');return null}}
async function medImportar(f){if(!f)return;say('A ler o documento…');let txt='',imgs=[],prev='';
  try{if(/pdf/i.test(f.type)||/\.pdf$/i.test(f.name)){const lib=await getPdf(),doc=await lib.getDocument({isEvalSupported:false,data:await f.arrayBuffer()}).promise;
      for(let p=1;p<=Math.min(doc.numPages,8);p++){const pg=await doc.getPage(p),tc=await pg.getTextContent();txt+=tc.items.map(i=>i.str+(i.hasEOL?'\n':' ')).join('')+'\n'}
      if(txt.replace(/\s/g,'').length<200){txt='';for(let p=1;p<=Math.min(doc.numPages,3);p++){const pg=await doc.getPage(p),vp=pg.getViewport({scale:1.8}),cv=document.createElement('canvas');cv.width=vp.width;cv.height=vp.height;await pg.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;imgs.push(await new Promise(r=>cv.toBlob(r,'image/jpeg',.85)));if(p===1)prev=cv.toDataURL('image/jpeg',.6)}}}
    else if(/^image\//.test(f.type)){imgs=[f];prev=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(f)})}
    else if(/\.(txt)$/i.test(f.name))txt=await f.text()}
  catch(e){say('Não consegui ler o ficheiro: preenche à mão.')}
  let D=null;if(txt||imgs.length){say('A extrair a informação…');D=await medIA(txt,imgs)}
  const det=saudeDetetar((txt||'')+' '+(D?JSON.stringify(D):''));
  acesso('Importou documento médico',R.nome);medConfirmar(D||{},det,f.name,prev,txt,!!D)}
const linhas=a=>(a||[]).map(x=>typeof x==='string'?x:x&&x.valor!=null&&x.valor!==''?`${x.nome}: ${x.valor}${x.unidade?' '+x.unidade:''}${x.referencia?' (ref. '+x.referencia+')':''}`:x&&x.nome?(x.nome+(x.dose?' – '+x.dose:'')):'').filter(Boolean).join('\n');
function medConfirmar(D,det,nome,prev,txt,ia){const ta=(id,l,v,ph)=>`<label class="rgL">${l}<textarea id="${id}" rows="3" placeholder="${ph||'Um por linha'}">${esc(v||'')}</textarea></label>`;
  const nm=D.nome&&R.nome&&R.nome!=='Sem nome'&&!String(D.nome).toLowerCase().split(/\s+/).some(p=>p.length>2&&String(R.nome).toLowerCase().includes(p))?`<p class="mpA">O documento parece ser de <b>${esc(D.nome)}</b>, não de ${esc(R.nome)}. Confirma antes de guardar.</p>`:'';
  $('setBox').innerHTML=`<span class="lvl">DOCUMENTO MÉDICO</span><h3 id="setT">Confirma o que fica na ficha</h3>
  <p class="rgN">${ia?'O Claude leu o documento e extraiu só o que está escrito.':txt?'Encontrei texto, mas a extração automática não está disponível aqui: confirma e completa à mão.':'Preenche a partir do documento.'} Revê tudo: nada é interpretado nem diagnosticado pela app.</p>${nm}
  <div class="exG">${prev?exVisor(prev,'Documento'):txt?`<div class="exP"><pre class="mdTxt">${esc(txt.slice(0,6000))}</pre></div>`:''}<div class="exF">
   <div class="exR"><label class="rgL">Tipo<select id="md_tipo">${['relatório médico','análises clínicas','declaração de aptidão','relatório de fisioterapia','prova de esforço','outro'].map(t=>`<option${D.tipo===t?' selected':''}>${t}</option>`).join('')}</select></label><label class="rgL">Data<input type="date" id="md_data" value="${esc(D.data||'')}"></label></div>
   <div class="exR"><label class="rgL">Médico / entidade<input id="md_autor" value="${esc(D.autor||'')}"></label><label class="rgL">Aptidão para exercício<select id="md_apt">${['','apto','apto com restrições','não apto'].map(t=>`<option value="${t}"${D.aptidao===t?' selected':''}>${t||'não indicada'}</option>`).join('')}</select></label></div>
   ${ta('md_diag','Diagnósticos / condições (como escritos)',linhas(D.diagnosticos))}${ta('md_med','Medicação (nome – dose)',linhas(D.medicacao))}
   ${ta('md_rest','Restrições ao exercício indicadas pelo médico',linhas(D.restricoes),'Ex.: evitar impacto nas próximas 6 semanas')}${ta('md_rec','Recomendações do médico',linhas(D.recomendacoes))}
   ${ta('md_val','Valores (análises, tensão…)',linhas(D.valores),'Ex.: HbA1c: 6,8 % (ref. 4,0–6,0)')}
   <div class="exR">${ta('md_alerg','Alergias',linhas(D.alergias))}${ta('md_cir','Cirurgias',linhas(D.cirurgias))}</div>
   <label class="rgL">Próxima consulta / revisão<input type="date" id="md_rev" value="${esc(/^\d{4}-\d{2}-\d{2}$/.test(D.revisao||'')?D.revisao:'')}"></label>
   <fieldset class="exC"><legend>Condições e medicação para as considerações de treino</legend><div class="mdChk">${SCOND.map(([k,l])=>`<label><input type="checkbox" data-sc="${k}"${det.cond.includes(k)?' checked':''}> ${l}</label>`).join('')}${SMED.map(([k,l])=>`<label><input type="checkbox" data-sm="${k}"${det.med.includes(k)?' checked':''}> ${l}</label>`).join('')}</div></fieldset></div></div>
  <div class="mbtns"><button data-x>Cancelar</button><button class="pri" id="mdOk">Guardar na ficha de saúde</button></div>`;
  $('setModal').classList.add('on');exVisorLiga();
  $('mdOk').onclick=()=>{const L=id=>($(id).value||'').split('\n').map(x=>x.trim()).filter(Boolean);
    const doc={id:'d'+Date.now().toString(36),tipo:$('md_tipo').value,data:$('md_data').value,autor:$('md_autor').value.trim(),aptidao:$('md_apt').value,diag:L('md_diag'),med:L('md_med'),rest:L('md_rest'),rec:L('md_rec'),val:L('md_val'),alerg:L('md_alerg'),cir:L('md_cir'),rev:$('md_rev').value,
      cond:[...document.querySelectorAll('[data-sc]:checked')].map(x=>x.dataset.sc),meds:[...document.querySelectorAll('[data-sm]:checked')].map(x=>x.dataset.sm),ficheiro:nome,importado:today()};
    if(![doc.diag,doc.med,doc.rest,doc.rec,doc.val,doc.alerg,doc.cir,doc.cond,doc.meds].some(a=>a.length)&&!doc.aptidao){say('Não há nada para guardar.');return}
    SAUDE={docs:[...(SAUDE&&SAUDE.docs||[]),doc]};$('setModal').classList.remove('on');sujo=true;calc();$('saudeRes').scrollIntoView({behavior:'smooth',block:'center'});say('Documento médico guardado na ficha de saúde do cliente.')}}
function saudeResumo(S){if(!S||!S.docs||!S.docs.length)return null;const D=S.docs.slice().sort((a,b)=>(a.data||a.importado)<(b.data||b.importado)?1:-1),u=D[0];
  const uni=(k)=>{const m=new Map();D.forEach(d=>(d[k]||[]).forEach(x=>{const kk=String(x).toLowerCase();if(!m.has(kk))m.set(kk,{t:x,d:d.data||d.importado})}));return [...m.values()]};
  const cond=[...new Set(D.flatMap(d=>d.cond||[]))],meds=[...new Set(D.flatMap(d=>d.meds||[]))];
  const apt=D.find(d=>d.aptidao);return {u,D,diag:uni('diag'),med:(u.med&&u.med.length?u.med:[]).map(t=>({t,d:u.data||u.importado})),medAnt:uni('med'),rest:uni('rest'),alerg:uni('alerg'),cir:uni('cir'),val:u.val||[],rec:u.rec||[],cond,meds,apt,rev:D.map(d=>d.rev).filter(Boolean).sort().at(-1)}}
function saudeAlertas(Z){const A=[];if(!Z)return A;const hoje=today();
  if(Z.apt&&Z.apt.aptidao==='não apto')A.push(['bad',`Indicação médica de “não apto” (${dPT(Z.apt.data||Z.apt.importado)}): não prescrever exercício sem nova autorização médica.`]);
  if(Z.apt&&Z.apt.aptidao==='apto com restrições')A.push(['warn','Apto com restrições: respeitar as restrições indicadas abaixo.']);
  const pqSim=PARQ.some((_,i)=>$('q'+(i+1)).checked);if((Z.cond.length||Z.diag.length)&&!pqSim)A.push(['warn','O documento refere condições de saúde, mas no PAR-Q+ está tudo “Não”: rever o PAR-Q+ com o cliente.']);
  const idade=(new Date(hoje)-new Date(Z.u.data||Z.u.importado))/864e5;if(idade>365)A.push(['warn',`O documento mais recente tem mais de um ano (${dPT(Z.u.data||Z.u.importado)}): pedir informação atualizada.`]);
  if(Z.rev&&Z.rev<hoje)A.push(['warn',`A revisão médica prevista para ${dPT(Z.rev)} já passou: perguntar ao cliente se houve alterações.`]);
  if(Z.meds.includes('beta'))A.push(['warn','Betabloqueador: as zonas de FC desta avaliação não são fiáveis. Usar RPE.']);
  if(Z.cond.includes('hta')&&R.pas>=160)A.push(['bad',`Tensão de hoje ${R.pas}/${R.pad} mmHg com hipertensão referida: confirmar controlo com o médico antes de esforço intenso.`]);
  return A}
function saudeHTML(Z,compacto){if(!Z)return '';const li=(a,cls)=>a.length?`<ul class="sdL ${cls||''}">${a.map(x=>`<li>${esc(x.t||x)}${x.d?`<small>${dPT(x.d)}</small>`:''}</li>`).join('')}</ul>`:'';
  const A=saudeAlertas(Z),cons=[...Z.cond,...Z.meds].map(k=>SRULE[k]).filter(Boolean);
  return `${A.map(([c,t])=>`<p class="sdA ${c}">${esc(t)}</p>`).join('')}
   <div class="sdG">${Z.diag.length?`<div><h4>Condições</h4>${li(Z.diag)}</div>`:''}${Z.med.length?`<div><h4>Medicação atual</h4>${li(Z.med)}</div>`:''}${Z.rest.length?`<div class="sdR"><h4>Restrições do médico</h4>${li(Z.rest)}</div>`:''}
   ${Z.alerg.length?`<div><h4>Alergias</h4>${li(Z.alerg)}</div>`:''}${Z.cir.length?`<div><h4>Cirurgias</h4>${li(Z.cir)}</div>`:''}${!compacto&&Z.val.length?`<div><h4>Valores (${dPT(Z.u.data||Z.u.importado)})</h4>${li(Z.val)}</div>`:''}${!compacto&&Z.rec.length?`<div><h4>Recomendações do médico</h4>${li(Z.rec)}</div>`:''}</div>
   ${cons.length?`<div class="sdC"><h4>Considerações para o treino</h4><ul>${cons.map(t=>`<li>${esc(t)}</li>`).join('')}</ul><p class="sdN">Orientação geral para o PT, baseada em recomendações publicadas. Não substitui a indicação do médico do cliente: em caso de dúvida, confirmar com ele.</p></div>`:''}`}
function saudeUI(){R.saude=SAUDE||null;const Z=saudeResumo(SAUDE),w=$('saudeRes');if(w){w.hidden=!Z;if(Z)w.innerHTML=`<div class="exH"><div><b>Ficha de saúde</b><small>${Z.D.length} documento(s) · mais recente: ${esc(Z.u.tipo)} de ${dPT(Z.u.data||Z.u.importado)}${Z.u.autor?' · '+esc(Z.u.autor):''}</small></div><button type="button" id="sdDocs">Documentos</button></div>${saudeHTML(Z,false)}`;
    if(Z)$('sdDocs').onclick=()=>saudeDocs()}
  const r=$('saudeAside');if(r){const A=Z?saudeAlertas(Z):[];r.hidden=!Z;if(Z)r.innerHTML=`<h3>Saúde</h3>${A.slice(0,3).map(([c,t])=>`<p class="sdA ${c}">${esc(t)}</p>`).join('')}${Z.rest.length?`<p class="sdA warn"><b>Restrições:</b> ${esc(Z.rest.map(x=>x.t).join('; '))}</p>`:''}${!A.length&&!Z.rest.length?'<p class="sdA ok">Sem alertas na ficha de saúde.</p>':''}`}}
function saudeDocs(){const D=(SAUDE&&SAUDE.docs||[]).slice().sort((a,b)=>(a.data||'')<(b.data||'')?1:-1);
  $('setBox').innerHTML=`<span class="lvl">FICHA DE SAÚDE</span><h3 id="setT">Documentos importados</h3><p class="rgN">Fica guardada só a informação extraída (encriptada), não o ficheiro original.</p>
  <div class="sdDocs">${D.map(d=>`<div class="preC"><p><b>${esc(d.tipo)}</b><small>${dPT(d.data||d.importado)}${d.autor?' · '+esc(d.autor):''} · ${esc(d.ficheiro||'')}</small></p><button type="button" data-sdx="${d.id}">Remover</button></div>`).join('')}</div><div class="mbtns"><button class="pri" data-x>Fechar</button></div>`;
  $('setModal').classList.add('on');$('setBox').querySelectorAll('[data-sdx]').forEach(b=>b.onclick=()=>{if(!b.dataset.s){b.dataset.s=1;b.textContent='Confirmar';return}SAUDE.docs=SAUDE.docs.filter(d=>d.id!==b.dataset.sdx);if(!SAUDE.docs.length)SAUDE=null;sujo=true;calc();acesso('Removeu documento médico',R.nome);saudeDocs()})}
$('bMed').onclick=()=>$('fMed').click();$('fMed').onchange=e=>{const f=e.target.files[0];e.target.value='';medImportar(f)};
{const _rv=reavaliar;reavaliar=function(x){const r=_rv.apply(this,arguments);SAUDE=x&&x.saude||null;calc();return r}}
LP.on('registo:antes',x=>{SAUDE=x&&x.saude||null});
{const _lt=limparTudo;limparTudo=function(){SAUDE=null;return _lt.apply(this,arguments)}}
