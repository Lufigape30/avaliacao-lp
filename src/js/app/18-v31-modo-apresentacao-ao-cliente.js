/* v31: modo apresentação ao cliente */
let AS=[],AI=0,AT=null;
function aprSlides(){calc();const r=R,S=[],nm=esc(String(r.nome||'').trim().split(/\s+/)[0]||''),prev=r.mud&&r.mud.length;
  const k=(lab,v,u,c,dec)=>v==null?'':`<div class="ak ${c?c[0]:''}"><small>${lab}</small><b data-n="${v}" data-d="${dec==null?1:dec}">0</b><i>${u}</i>${c?`<em>${esc(c[1])}</em>`:''}</div>`;
  S.push(`<div class="as capa"><img class="aFig" src="${LP_LOGO}" alt=""><span class="lvl">${dPT(r.data)}</span><h1>${nm&&nm!=='Sem'?nm+', ':''}${prev?'vamos ver o teu progresso.':'este é o teu ponto de partida.'}</h1><p>O teu corpo, a tua aptidão${prev?', o que mudou':''} e o caminho até ao teu objetivo.</p><div class="aLogo">LP</div></div>`);
  if(r.mg!=null||r.peso!=null)S.push(`<div class="as"><span class="lvl">COMPOSIÇÃO CORPORAL</span><h2>Do que é feito o teu peso</h2><div class="akg">${k('% massa gorda',r.mg,'%',r.mg!=null&&cls.mg(r.mg,r.sexo))}${k('Massa magra',r.mm,'kg')}${k('Peso',r.peso,'kg')}${k('Cintura',r.cintura,'cm',r.cintura&&cls.cin(r.cintura,r.sexo),0)}${k('IMC',r.imc,'',r.imc&&cls.imc(r.imc))}</div>${r.mm!=null&&r.peso?`<div class="abar2"><span style="--w:${(r.mm/r.peso*100).toFixed(1)}%"><b>Massa magra ${Math.round(r.mm/r.peso*100)}%</b></span><i>Gorda ${Math.round(100-r.mm/r.peso*100)}%</i></div>`:''}</div>`);
  const cats=r.testes&&r.testes.cats||[];
  if(cats.length)S.push(`<div class="as"><span class="lvl">APTIDÃO FÍSICA</span><h2>Como o teu corpo responde</h2><div class="acol">${cats.length>=3&&$('radar').innerHTML?`<div class="arad">${$('radar').innerHTML}</div>`:''}<div class="acats">${cats.map(c=>`<div class="acat"><span>${esc(c.nome)}</span><div><i style="--w:${Math.max(4,Math.min(100,c.avg/5*100)).toFixed(0)}%" class="${dotC(Math.round(c.avg))}"></i></div><b>${f1(c.avg)}<small>/5</small></b></div>`).join('')}${r.fitAge&&r.idade?`<div class="afa"><small>Idade de aptidão</small><b data-n="${r.fitAge}" data-d="0">0</b><i>anos</i><em>${r.fitAge<r.idade?`${r.idade-r.fitAge} anos mais jovem que a tua idade real`:r.fitAge>r.idade?`a tua idade real é ${r.idade}: há margem para recuperar`:'igual à tua idade real'}</em></div>`:''}</div></div></div>`);
  if(prev)S.push(`<div class="as"><span class="lvl">EVOLUÇÃO</span><h2>O que mudou mesmo</h2><div class="amud">${r.mud.map(m=>`<div class="am ${m.cls}"><span>${esc(m.l)}</span><b>${m.txt}</b><em>${m.real===true?'✓ mudança real':m.real===false?'≈ dentro do erro de medição':''}</em></div>`).join('')}</div><p class="anote">Só marcamos "real" quando a diferença ultrapassa o erro de medição publicado para cada medida.</p></div>`);
  if(r.meta&&(r.meta.txt||r.meta.pct!=null))S.push(`<div class="as"><span class="lvl">A TUA META</span><h2>${r.meta.pct!=null&&r.meta.ini&&r.meta.ini.d!==r.data?'Como vai a tua meta':'O teu ponto de partida'}</h2><div class="aMeta">${mpHTML(r.meta,true)}</div></div>`);
  const mt=r.metas||[];if(mt.length||r.previsao)S.push(`<div class="as"><span class="lvl">OBJETIVOS</span><h2>Para onde vamos</h2><ol class="amet">${mt.slice(0,5).map(t=>`<li>${esc(t)}</li>`).join('')}</ol>${r.previsao?`<p class="aprev">${esc(r.previsao)}</p>`:''}</div>`);
  S.push(`<div class="as fim"><img class="aFig" src="${LP_LOGO}" alt=""><span class="lvl">PRÓXIMO PASSO</span><h1>Começamos hoje.</h1>${r.reav?`<p>Voltamos a medir a <b>${dPT(r.reav)}</b>, daqui a 8 semanas, para confirmar o progresso com números.</p>`:''}<div class="aLogo">LP</div></div>`);
  return S}
function aprGo(i){AI=Math.max(0,Math.min(AS.length-1,i));const box=$('aprS');box.classList.remove('in');void box.offsetWidth;box.innerHTML=AS[AI];box.classList.add('in');
  $('aprD').innerHTML=AS.map((_,j)=>`<i class="${j===AI?'on':''}"></i>`).join('');$('aprC').textContent=`${AI+1} / ${AS.length}`;$('aprP').disabled=AI===0;$('aprF').textContent=AI===AS.length-1?'✓':'›';
  clearInterval(AT);const els=[...box.querySelectorAll('[data-n]')],t0=performance.now(),fmt=(v,d)=>v.toLocaleString('pt-PT',{minimumFractionDigits:d,maximumFractionDigits:d});
  const red=matchMedia('(prefers-reduced-motion: reduce)').matches;
  AT=setInterval(()=>{const p=red?1:Math.min(1,(performance.now()-t0)/1100),e=1-Math.pow(1-p,3);els.forEach(el=>el.textContent=fmt(+el.dataset.n*e,+el.dataset.d));if(p>=1)clearInterval(AT)},30)}
function aprAbrir(){if(R.mg==null&&R.peso==null&&!(R.testes&&R.testes.cats&&R.testes.cats.length)){say('Preenche a avaliação antes de apresentar ao cliente.');return}
  AS=aprSlides();$('apr').hidden=false;document.body.classList.add('aprOn');aprGo(0);$('aprF').focus()}
function aprFechar(){$('apr').hidden=true;document.body.classList.remove('aprOn');clearInterval(AT)}
$('bApr').addEventListener('click',aprAbrir);$('aprX').addEventListener('click',aprFechar);$('aprP').addEventListener('click',()=>aprGo(AI-1));
$('aprF').addEventListener('click',()=>AI===AS.length-1?aprFechar():aprGo(AI+1));
$('aprS').addEventListener('click',e=>{if(e.target.closest('a,button,summary'))return;const w=innerWidth;e.clientX<w*.3?aprGo(AI-1):aprGo(AI+1)});
{let x0=null;$('apr').addEventListener('pointerdown',e=>x0=e.clientX);$('apr').addEventListener('pointerup',e=>{if(x0==null)return;const dx=e.clientX-x0;x0=null;if(Math.abs(dx)>60){dx<0?aprGo(AI+1):aprGo(AI-1)}})}
addEventListener('keydown',e=>{
  if(!$('apr').hidden){if(['ArrowRight','PageDown',' ','Enter'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();AI===AS.length-1&&e.key==='Enter'?aprFechar():aprGo(AI+1)}
    else if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();aprGo(AI-1)}
    else if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();aprFechar()}return}
  const tg=e.target,typing=tg&&(tg.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName));
  if(!typing&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&(e.key==='p'||e.key==='P')&&$('cmdk').hidden&&!document.querySelector('.modal.on')&&$('lpGate').hidden){e.preventDefault();aprAbrir()}},true);

/* v32: dados encriptados, nuvem LP (Supabase), RGPD e registo de acessos */
const juntar=(...ls)=>{const m=new Map();ls.flat().forEach(x=>{if(!x)return;const k=docId(x),o=m.get(k);if(!o||(x.guardado||0)>=(o.guardado||0))m.set(k,x)});return [...m.values()]};
function cofreBloqueado(){const V=window.__lpV;return !!(V&&V.temCofre()&&!V.aberto())}
async function carregarCofre(){const V=window.__lpV;if(!V||!V.aberto())return;
  let L=[];try{L=await V.lerLista()}catch(e){say('Não foi possível abrir os dados encriptados.');return}
  let leg=[];try{leg=JSON.parse(localStorage.getItem(KEY))||[]}catch(e){}
  LIST=juntar(L,PEND||[],leg,LIST);PEND=null;putLocal();
  if(leg.length){await V.espera();try{localStorage.removeItem(KEY)}catch(e){}say(`${leg.length} avaliação(ões) passaram a estar encriptadas neste aparelho.`)}
  let d=await V.ler('rascunho'),dl=null;try{dl=JSON.parse(localStorage.getItem(DKEY))}catch(e){}
  if(dl&&(!d||dl.ts>d.ts)){d=dl;V.gravar('rascunho',dl)}try{localStorage.removeItem(DKEY)}catch(e){}
  if(d&&d.x)mostrarRascunho(d);
  try{window.__lpFotosAbrir&&await window.__lpFotosAbrir()}catch(e){}
  hist();try{compare()}catch(e){}
  acesso('Entrada na app');sbArranque();
}
window.__lpPronto=(async()=>{const V=window.__lpV;if(V&&V.temCofre()&&await V.retomar())await carregarCofre()})();
addEventListener('lp-desbloqueado',()=>{window.__lpPronto=carregarCofre()});
addEventListener('lp-lock',()=>{acesso('Sessão terminada');setTimeout(()=>{if(cofreBloqueado()){LIST=[];hist()}},50)});

/* registo de acessos (RGPD art. 30.º e 32.º): fica encriptado no cofre */
let ACESSOS=null;
async function acesso(a,cli){const V=window.__lpV;if(!V||!V.aberto())return;try{if(!ACESSOS)ACESSOS=(await V.ler('acessos'))||[];ACESSOS.push({t:Date.now(),a,c:cli||''});if(ACESSOS.length>2000)ACESSOS=ACESSOS.slice(-2000);V.gravar('acessos',ACESSOS);SBD.acessos=1}catch(e){}}
{const _ar=abrirRegisto;abrirRegisto=function(x){acesso('Abriu avaliação',x&&x.nome);return _ar.apply(this,arguments)}}
['bPdf','bPdfC','bApr'].forEach(id=>$(id)&&$(id).addEventListener('click',()=>acesso({bPdf:'PDF médico',bPdfC:'PDF do cliente',bApr:'Apresentação ao cliente'}[id],R&&R.nome)));
$('bSave').addEventListener('click',()=>setTimeout(()=>acesso('Guardou avaliação',R&&R.nome),300));

async function baixar(nome,conteudo,tipo){const dl=await window.claude?.use?.('downloads');const blob=new Blob([conteudo],{type:tipo});
  if(dl){try{await dl.save({filename:nome,data:blob});return true}catch(e){return false}}
  const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=nome;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);return true}
const slug=s=>String(s||'cliente').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z0-9]+/g,'_').replace(/^_|_$/g,'');

/* RGPD por cliente: exportar (direito de acesso/portabilidade) e apagar (direito ao apagamento) */
function prazoAnos(){try{return +localStorage.getItem('lp-prazo')||0}catch(e){return 0}}
function foraPrazo(ultData){const p=prazoAnos();if(!p||!ultData)return false;const d=new Date(ultData+'T12:00');d.setFullYear(d.getFullYear()+p);return d<new Date()}
function abrirRGPD(nome){const k=String(nome).toLowerCase(),A=LIST.filter(x=>String(x.nome).toLowerCase()===k).sort((a,b)=>a.data<b.data?1:-1);if(!A.length)return;
  const ult=A[0],p=prazoAnos(),fp=foraPrazo(ult.data);
  $('setBox').innerHTML=`<span class="lvl">PROTEÇÃO DE DADOS</span><h3 id="setT">${esc(nome)}</h3>
  <p class="rgN">${A.length} avaliação(ões) · última a ${esc(dPT(ult.data))}${ult.cons&&ult.cons.dados?' · consentimento assinado ✓':' · <b style="color:var(--warn)">sem consentimento registado</b>'}<br>${p?(fp?`<b style="color:var(--warn)">Fora do prazo de conservação (${p} anos).</b> Se a pessoa já não é cliente, os dados devem ser apagados.`:`Prazo de conservação: ${p} anos após a última avaliação.`):'Prazo de conservação ainda não definido (Definições).'}</p>
  <div class="rgA"><button type="button" data-rg="exp"><b>Exportar os dados</b><small>Direito de acesso e portabilidade (art. 15.º e 20.º RGPD): ficheiro com tudo o que está guardado sobre esta pessoa.</small></button>
  <button type="button" data-rg="rev"><b>Revogar links partilhados</b><small>Os relatórios enviados a esta pessoa deixam de abrir imediatamente.</small></button>
  <button type="button" data-rg="del" class="perigo"><b>Apagar todos os dados</b><small>Direito ao apagamento (art. 17.º RGPD): remove as avaliações deste aparelho e da nuvem. Não pode ser desfeito.</small></button></div>
  <div id="rgConf" hidden><p>Para confirmar, escreve o primeiro nome: <b>${esc(String(nome).split(/\s+/)[0])}</b></p><input id="rgIn" autocomplete="off" aria-label="Primeiro nome para confirmar"><button type="button" class="perigo" data-rg="ok">Apagar definitivamente</button></div>
  <div class="mbtns"><button class="pri" data-x>Fechar</button></div>`;
  $('setModal').classList.add('on');$('setBox').dataset.cli=nome}
$('setModal').addEventListener('click',async e=>{const b=e.target.closest('[data-rg]');if(!b)return;const nome=$('setBox').dataset.cli,k=String(nome).toLowerCase(),A=LIST.filter(x=>String(x.nome).toLowerCase()===k);
  if(b.dataset.rg==='exp'){const ok=await baixar(`RGPD_${slug(nome)}_${today()}.json`,JSON.stringify({exportado:new Date().toISOString(),responsavel:'Luís Pereira (personal trainer)',titular:nome,avaliacoes:A},null,2),'application/json');acesso('Exportou dados (RGPD)',nome);say(ok?'Dados exportados.':'Exportação cancelada.');return}
  if(b.dataset.rg==='rev'){const n=await revogarPartilhas(nome);say(n>0?`${n} link(s) revogado(s).`:n===0?'Não há links partilhados ativos para esta pessoa.':'');return}
  if(b.dataset.rg==='del'){$('rgConf').hidden=false;$('rgIn').focus();return}
  if(b.dataset.rg==='ok'){const pn=String(nome).split(/\s+/)[0].toLowerCase();if(($('rgIn').value||'').trim().toLowerCase()!==pn){say('O nome não coincide: nada foi apagado.');return}
    const ids=A.map(docId);try{await revogarPartilhas(nome)}catch(_){}LIST=LIST.filter(x=>String(x.nome).toLowerCase()!==k);putLocal();
    if(COL)ids.forEach(id=>COL.doc(id).delete().catch(()=>{}));
    try{const V=window.__lpV,d=V&&V.aberto()?await V.ler('rascunho'):null;if(d&&d.x&&String(d.x.nome).toLowerCase()===k)apagarRascunho()}catch(_){}
    acesso('Apagou todos os dados (RGPD)',nome.split(/\s+/)[0]+' (apagado)');$('setModal').classList.remove('on');hist();try{compare()}catch(_){}
    say(`Dados de ${nome} apagados${SB.ativo()?' deste aparelho e da nuvem':''}.`)}});

/* ---------- Nuvem LP (Supabase): só circula texto encriptado ---------- */
const SB={url:'https://muhrztjesbjvwcnhidcy.supabase.co',key:'sb_publishable_XMuPi1WskpCaxwmA8yJtcw_5TqwFuce',email:'luis.garraio@gmail.com',
  disponivel:()=>/(^|\.)github\.io$|^localhost$|^127\.0\.0\.1$/.test(location.hostname)||!!window.__lpSBForcar,
  s:null,ativo:()=>!!SB.s,estado:'',ultimo:0,conflito:null};
const SBD={acessos:0};
let SBRUN=null,SBT=null;
function sbEstado(t){SB.estado=t;const el=document.getElementById('sbEst');if(el)el.textContent=t;if(SB.ativo())try{setSync(t)}catch(e){}}
async function sbSessao(){const V=window.__lpV;if(SB.s)return SB.s;if(!V||!V.aberto())return null;SB.s=await V.ler('sb-sessao');return SB.s}
async function sbGuardarSessao(j){const s={at:j.access_token,rt:j.refresh_token,exp:Date.now()+(+j.expires_in||3600)*1000,uid:j.user&&j.user.id,email:j.user&&j.user.email};SB.s=s;await window.__lpV.gravar('sb-sessao',s);return s}
async function sbRefrescar(){const s=await sbSessao();if(!s)return null;
  const r=await fetch(SB.url+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:SB.key,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:s.rt})});
  if(!r.ok){if(r.status===400||r.status===401){SB.s=null;await window.__lpV.gravar('sb-sessao',null);sbEstado('A sessão da nuvem expirou: entra outra vez nas Definições.')}return null}
  return sbGuardarSessao(await r.json())}
async function sbReq(path,opt={}){let s=await sbSessao();if(!s)throw new Error('sem sessão');if(Date.now()>s.exp-60e3)s=await sbRefrescar();if(!s)throw new Error('sem sessão');
  const r=await fetch(SB.url+path,{...opt,headers:{apikey:SB.key,Authorization:'Bearer '+s.at,'Content-Type':'application/json',...(opt.headers||{})}});
  if(r.status===401){s=await sbRefrescar();if(!s)throw new Error('sem sessão');return fetch(SB.url+path,{...opt,headers:{apikey:SB.key,Authorization:'Bearer '+s.at,'Content-Type':'application/json',...(opt.headers||{})}})}
  return r}
async function sbPedirLink(email){const to=location.origin+location.pathname;
  const r=await fetch(SB.url+'/auth/v1/otp?redirect_to='+encodeURIComponent(to),{method:'POST',headers:{apikey:SB.key,'Content-Type':'application/json'},body:JSON.stringify({email,create_user:true})});
  if(!r.ok){let m='';try{m=(await r.json()).msg||''}catch(e){}throw new Error(r.status===429?'Pedidos a mais: espera um pouco e tenta de novo.':/autorizado/i.test(m)?'Este e-mail não está autorizado.':'Não foi possível enviar o e-mail.')}}
// regresso do link mágico: os tokens vêm no endereço; guardam-se só até o cofre abrir
(()=>{const h=location.hash||'';if(!/access_token=/.test(h))return;const p=new URLSearchParams(h.slice(1));
  try{sessionStorage.setItem('lp-sb-pend',JSON.stringify({access_token:p.get('access_token'),refresh_token:p.get('refresh_token'),expires_in:p.get('expires_in')}))}catch(e){}
  history.replaceState(null,'',location.pathname+location.search)})();
async function sbArranque(){const V=window.__lpV;if(!V||!V.aberto())return;let pend=null;try{pend=JSON.parse(sessionStorage.getItem('lp-sb-pend')||'null');sessionStorage.removeItem('lp-sb-pend')}catch(e){}
  if(pend&&pend.access_token){try{const r=await fetch(SB.url+'/auth/v1/user',{headers:{apikey:SB.key,Authorization:'Bearer '+pend.access_token}});const u=r.ok?await r.json():null;
    if(u){await sbGuardarSessao({...pend,user:u});acesso('Ligou a nuvem LP');say('Nuvem LP ligada. A sincronizar…')}}catch(e){}}
  if(await sbSessao()){sincronizar();clearInterval(sbArranque.i);sbArranque.i=setInterval(()=>sincronizar(),5*60e3)}}
addEventListener('online',()=>SB.ativo()&&sincronizar());
function agendarSync(){try{if(!SB.ativo())return}catch(e){return}clearTimeout(SBT);SBT=setTimeout(()=>sincronizar(),3000)}
async function sbMeta(){return (await window.__lpV.ler('sb-meta'))||{last:'1970-01-01T00:00:00Z',mapa:{},fotos:{}}}
function sincronizar(){if(SBRUN)return SBRUN;SBRUN=(async()=>{const V=window.__lpV;try{
    if(!V||!V.aberto()||!await sbSessao())return;if(!navigator.onLine){sbEstado('Sem internet: sincroniza quando voltar a ligação.');return}
    sbEstado('A sincronizar…');const uid=SB.s.uid,M=await sbMeta();
    // 1) a chave: este aparelho tem de usar o mesmo cofre que a nuvem
    let r=await sbReq('/rest/v1/registos?select=cifra&id=eq.__chave');if(!r.ok)throw new Error('ler chave '+r.status);let rows=await r.json(),loc=await V.chaveNuvem();
    if(!rows.length){r=await sbReq('/rest/v1/registos?on_conflict=owner,id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify([{owner:uid,id:'__chave',tipo:'chave',cifra:JSON.stringify(loc)}])});if(!r.ok)throw new Error('enviar chave '+r.status)}
    else{const c=JSON.parse(rows[0].cifra);if(c.fp!==loc.fp){SB.conflito=c;sbEstado('Este aparelho ainda não está ligado ao cofre da nuvem: abre Definições › Nuvem LP e introduz o código de recuperação.');return}
      if(c.rw!==loc.rw){r=await sbReq('/rest/v1/registos?on_conflict=owner,id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify([{owner:uid,id:'__chave',tipo:'chave',cifra:JSON.stringify(loc)}])});if(!r.ok)throw new Error('atualizar chave '+r.status)}}
    SB.conflito=null;
    try{await preChaveSync();await preReceber()}catch(e){}
    // 2) receber o que mudou noutros aparelhos
    let mudou=false,last=M.last;
    for(;;){r=await sbReq(`/rest/v1/registos?select=id,tipo,cifra,apagado,atualizado&tipo=eq.avaliacao&atualizado=gt.${encodeURIComponent(last)}&order=atualizado.asc&limit=200`);if(!r.ok)throw new Error('receber '+r.status);rows=await r.json();
      for(const w of rows){last=w.atualizado;const i=LIST.findIndex(x=>docId(x)===w.id);
        if(w.apagado){if(i>=0){LIST.splice(i,1);mudou=true}delete M.mapa[w.id];continue}
        let x=null;try{x=await V.dec(w.cifra)}catch(e){continue}
        if(i<0||(x.guardado||0)>(LIST[i].guardado||0)){if(i>=0)LIST[i]=x;else LIST.push(x);mudou=true}
        M.mapa[w.id]=Math.max(x.guardado||0,M.mapa[w.id]||0)}
      if(rows.length<200)break}
    M.last=last;
    // 3) enviar o que mudou aqui (cada avaliação vai encriptada)
    const loc2=new Map(LIST.map(x=>[docId(x),x]));let env=0,apg=0;
    for(const [id,x] of loc2){const g=x.guardado||1;if(M.mapa[id]===g)continue;
      r=await sbReq('/rest/v1/registos?on_conflict=owner,id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify([{owner:uid,id,tipo:'avaliacao',cifra:await V.enc(x),apagado:false}])});
      if(!r.ok)throw new Error('enviar '+r.status);M.mapa[id]=g;env++}
    for(const id of Object.keys(M.mapa))if(!loc2.has(id)){r=await sbReq('/rest/v1/registos?on_conflict=owner,id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify([{owner:uid,id,tipo:'avaliacao',cifra:'',apagado:true}])});if(!r.ok)throw new Error('apagar '+r.status);delete M.mapa[id];apg++}
    // 4) fotos (só na versão instalada, onde ficam no aparelho)
    const FS=window.__lpFotoStore;if(FS){const tem=new Set(await FS.ids());
      for(const x of LIST)for(const fid of Object.values(x.fotos||{})){if(!fid||M.fotos[fid]||!tem.has(fid))continue;const cf=await FS.cifra(fid);if(!cf)continue;
        r=await sbReq('/rest/v1/registos?on_conflict=owner,id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify([{owner:uid,id:'foto:'+fid,tipo:'foto',cifra:cf}])});if(r.ok)M.fotos[fid]=1}
      const falta=[...new Set(LIST.flatMap(x=>Object.values(x.fotos||{})))].filter(f=>f&&!tem.has(f));
      for(const fid of falta){r=await sbReq(`/rest/v1/registos?select=cifra&id=eq.${encodeURIComponent('foto:'+fid)}`);if(!r.ok)continue;const q=await r.json();if(q[0]&&q[0].cifra){await FS.deCifra(fid,q[0].cifra);M.fotos[fid]=1;mudou=true}}}
    // 5) registo de acessos (uma linha encriptada)
    if(SBD.acessos&&ACESSOS){r=await sbReq('/rest/v1/registos?on_conflict=owner,id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify([{owner:uid,id:'__acessos',tipo:'acessos',cifra:await V.enc(ACESSOS)}])});if(r.ok)SBD.acessos=0}
    await V.gravar('sb-meta',M);
    if(mudou){LIST.sort((x,y)=>x.data<y.data?1:-1);V.guardarLista(LIST);hist();try{compare()}catch(e){}}
    SB.ultimo=Date.now();sbEstado(`Nuvem LP sincronizada às ${new Date().toLocaleTimeString('pt-PT',{hour:'2-digit',minute:'2-digit'})} · tudo encriptado${env||apg?` · ${env} enviada(s)${apg?`, ${apg} apagada(s)`:''}`:''}`);
  }catch(e){sbEstado(/sem sessão/.test(e.message)?SB.estado:'Nuvem LP: falhou a sincronização ('+e.message+'). Tenta de novo mais tarde.')}finally{SBRUN=null}})();return SBRUN}

function abrirNuvem(){const ok=SB.disponivel(),V=window.__lpV;
  $('setBox').innerHTML=`<span class="lvl">NUVEM LP · ENCRIPTADA</span><h3 id="setT">Os teus dados em todos os aparelhos</h3>
  <p class="rgN">As avaliações são encriptadas neste aparelho (AES-256) antes de saírem. O servidor (Supabase, Europa) só guarda texto ilegível; a chave nunca sai dos teus aparelhos e está protegida pelo PIN e pelo código de recuperação.</p>
  ${!ok?`<p class="rgN"><b>Disponível na versão instalada</b> (tablet/telemóvel, alojada no GitHub Pages). Aqui no claude.ai, os dados continuam na nuvem privada do Claude.</p>`:
   !V||!V.temCofre()?`<p class="rgN">Cria primeiro o PIN da app.</p>`:
   SB.ativo()?`<p class="rgN" id="sbEst">${esc(SB.estado||'Ligada.')}</p><p class="rgN">Conta: ${esc(SB.s.email||'')}</p>
     ${SB.conflito?`<div class="rgA"><label class="rgL">Código de recuperação do primeiro aparelho<input id="sbRec" autocomplete="off" maxlength="9" placeholder="XXXX-XXXX"></label><button type="button" data-sb="juntar"><b>Ligar este aparelho ao cofre da nuvem</b><small>Os dados deste aparelho passam para a mesma chave e juntam-se aos da nuvem.</small></button></div>`:''}
     <div class="mbtns"><button data-sb="sync">Sincronizar agora</button><button data-sb="sair">Desligar a nuvem neste aparelho</button><button class="pri" data-x>Fechar</button></div>`:
   `<div class="rgA"><label class="rgL">E-mail autorizado<input id="sbMail" type="email" value="${esc(SB.email)}" autocomplete="email"></label><button type="button" data-sb="link"><b>Enviar link de entrada</b><small>Recebes um e-mail. Abre o link neste aparelho e volta a entrar com o PIN.</small></button></div><p class="rgN" id="sbEst"></p>`}
  ${!SB.ativo()||!ok?'<div class="mbtns"><button class="pri" data-x>Fechar</button></div>':''}`;
  $('setModal').classList.add('on')}
$('setModal').addEventListener('click',async e=>{const b=e.target.closest('[data-sb]');if(!b)return;const a=b.dataset.sb;
  if(a==='link'){const m=($('sbMail').value||'').trim();b.disabled=true;try{await sbPedirLink(m);sbEstado('E-mail enviado para '+m+'. Abre o link neste aparelho.')}catch(x){sbEstado(x.message)}b.disabled=false}
  if(a==='sync'){await sincronizar();abrirNuvem()}
  if(a==='sair'){SB.s=null;await window.__lpV.gravar('sb-sessao',null);clearInterval(sbArranque.i);acesso('Desligou a nuvem LP');say('Nuvem LP desligada neste aparelho. Os dados continuam aqui.');abrirNuvem()}
  if(a==='juntar'){const V=window.__lpV,code=($('sbRec').value||'').trim().toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/(.{4})/,'$1-');b.disabled=true;
    try{const dOld=await V.ler('rascunho').catch(()=>null);if(!ACESSOS)ACESSOS=(await V.ler('acessos'))||[];const old=await V.adotar(SB.conflito,code);await V.guardarLista(LIST);if(dOld)await V.gravar('rascunho',dOld);await V.gravar('acessos',ACESSOS);await V.gravar('sb-sessao',SB.s);
      if(window.__lpFotoStore)await window.__lpFotoStore.recifrar?.(old);
      await V.gravar('sb-meta',null);SB.conflito=null;acesso('Ligou aparelho ao cofre da nuvem');await sincronizar();say('Aparelho ligado ao cofre da nuvem. A partir de agora o código de recuperação é o do primeiro aparelho.');abrirNuvem()}
    catch(x){say(/Volta a entrar/.test(x.message)?x.message:'Código de recuperação errado.');b.disabled=false}}});

