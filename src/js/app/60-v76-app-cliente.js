/* v76: app do cliente (docs/cliente/). Um acesso por cliente, com o que o Luís escolher mostrar.
   O retrato é feito aqui, cifrado com uma chave que só existe no link e no cofre, e atualiza-se sozinho quando há algo novo.
   As respostas (perguntas da semana e pedidos de remarcação) chegam cifradas com a chave pública, como as dos outros links. */
const CLIV=[['evo','Evolução','cintura e testes de aptidão'],['peso','Peso e massa gorda','desliga se o número na balança não ajudar esta pessoa'],['corpo','Figura 3D','o corpo antes e agora'],['hab','Hábito combinado','um toque por dia, se combinaram algum'],['ses','Próximas sessões','com calendário e pedido de remarcação'],['perg','Perguntas da semana','cerca de 20 segundos, de 7 em 7 dias']];
const cliL=()=>(ENT&&ENT.cli||[]).filter(z=>!z.del&&z.id!=='cfg');
const cliTel=()=>((ENT&&ENT.cli||[]).find(z=>z.id==='cfg')||{}).tel||'';/* número do treinador para o botão “Falar com o Luís” */
const cliDe=k=>cliL().find(z=>z.k===k);
const cliBase=()=>location.origin+location.pathname.replace(/[^/]*$/,'')+'cliente/';
const cliLink=z=>cliBase()+'#k='+z.tok+'.'+z.chave;
const cliHash=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');
const r1=v=>v==null||!isFinite(v)?null:Math.round(v*10)/10;
/* quantos dias por semana foram combinados; 0 = o texto mistura metas diárias e semanais, não se conclui nada sozinho */
function cliAlvo(t){const m=String(t).match(/([1-7])\s*(?:x|vezes|dias|noites|treinos|sess[õo]es)\s*(?:por|\/|na|à|a)?\s*semana/i),d=/por dia|di[áa]ri|todos os dias|\/\s*dia/i.test(t);return m?(d?0:+m[1]):7}
const cliHd=(z,t)=>z&&z.hd&&z.hdT===t?Object.fromEntries(Object.entries(z.hd).filter(([d,v])=>v&&d>addDays(today(),-28)).sort()):{};
function cliHabFi(k){const z=cliDe(k),t=z&&z.hdT;if(!t)return '';const h=cliHd(z,t),L=[6,5,4,3,2,1,0].map(i=>addDays(today(),-i)),n=L.filter(d=>h[d]).length,a=cliAlvo(t);return `<p class="fiSub cliHb">Hábito, registado na app: <b>${n} ${n===1?'dia':'dias'} nos últimos 7</b>${a&&a<7?` · combinado ${a}`:''}<span aria-hidden="true">${L.map(d=>`<i class="${h[d]?'on':''}"></i>`).join('')}</span></p>`}
/* o que mudou de verdade: só conta acima do erro de medição; sem melhoria clara, não se inventa uma */
function cliDestaque(A,v,obj){const a=A[0],b=A.at(-1);if(A.length<2)return null;const C=[],ganhar=/hipertrof|massa|força/i.test(obj||'');
  if(v.evo&&a.cintura&&b.cintura&&b.cintura-a.cintura<=-MDC.cintura.v)C.push(['A tua cintura',b.cintura-a.cintura,'cm']);
  if(v.peso&&a.mg!=null&&b.mg!=null&&a.met===b.met&&b.mg-a.mg<=-MDC.mg.v)C.push(['A tua massa gorda',b.mg-a.mg,'pontos']);
  if(v.evo&&a.grip&&b.grip&&b.grip-a.grip>=MDC.t_grip.v)C.push(['A tua força nas mãos',b.grip-a.grip,'kg']);
  if(v.evo&&a.flex>0&&b.flex-a.flex>=3)C.push(['As tuas flexões',b.flex-a.flex,'']);
  if(ganhar)C.sort((x,y)=>(y[1]>0)-(x[1]>0));return C.length?{t:C[0][0],v:r1(C[0][1]),u:C[0][2]}:null}
function cliRetrato(k){const z=cliDe(k),v=z.ver,R=LIST.filter(x=>kNome(x.nome)===k&&x.origem!=='pc').sort((a,b)=>a.data<b.data?-1:1),u=R.at(-1),p=ptDe(k),H=today(),nome=u&&u.nome||p&&p.nome||z.nome;
  const N=(x,id)=>{const q=parseFloat(x.campos&&x.campos[id]);return isFinite(q)?q:null},A=R.slice(-8).map(x=>({data:x.data,dist:x.dist?1:0,met:x.met||'',cintura:x.cintura||null,anca:x.anca||null,peso:x.peso||null,mg:x.mg==null?null:r1(x.mg),mm:x.mm==null?null:r1(x.mm),apt:x.testes&&x.testes.avg!=null?r1(x.testes.avg):null,grip:N(x,'t_grip'),flex:N(x,'t_flex'),sr:N(x,'t_sr')}));
  const S={v:1,pn:String(nome).split(/\s+/)[0],nome,desde:R[0]?R[0].data:'',ver:v,obj:u&&u.obj||'',dest:cliDestaque(A,v,u&&u.obj),aval:[],pt:{nome:'Luís Pereira',contacto:SB.email,tel:cliTel()}};
  const hb=u&&u.meta&&u.meta.hab||'';if((v.hab??1)&&hb)S.hab={t:hb,alvo:cliAlvo(hb),d:cliHd(z,hb)};
  if(v.evo||v.peso)S.aval=A.map(x=>{const o={data:x.data,dist:x.dist};if(v.evo)['cintura','anca','apt','grip','flex','sr'].forEach(q=>o[q]=x[q]);if(v.peso){['peso','mg','mm'].forEach(q=>o[q]=x[q]);o.met=x.met}return o});
  if(v.corpo){const C=R.filter(x=>ecMed(x)),f=x=>{const m=ecMed(x);return{data:x.data,s:m.s,H:m.H,P:Object.fromEntries(Object.entries(m.P).map(([q,w])=>[q,r1(w)]))}};if(C.length)S.corpo=C.length>1?[f(C[0]),f(C.at(-1))]:[f(C[0])]}
  const rv=u&&(u.agendada||u.reav)||'';if(rv>=H)S.reav={data:rv,certa:u.agendada===rv?1:0};
  if(v.evo&&u&&u.metas)S.metas=u.metas.slice(0,3).map(String);
  if(v.ses&&p){S.ses=(p.sessoes||[]).filter(s=>s.estado==='marcada'&&s.data>=H).sort((a,b)=>(a.data+a.h)<(b.data+b.h)?-1:1).slice(0,6).map(s=>({id:s.id||s.data+s.h,data:s.data,h:s.h||'',dur:s.dur||60}));const q=ptPacote(p);if(q&&!q.exp)S.pac={u:q.usadas,t:q.total}}
  if(v.perg)S.perg={hab:u&&u.meta&&u.meta.hab||''};return S}
/* cliente inventado: serve para o acesso de teste, nunca entra na tua lista */
function cliExemplo(){const H=today(),d=n=>addDays(H,n),P=(c,a,t,b,x,g)=>({cintura:c,anca:a,peito:t,braco:b,coxa:x,gemeo:g});
  return{v:1,pn:'Marta',nome:'Marta Teste',desde:d(-140),ver:{evo:1,peso:1,corpo:1,hab:1,ses:1,perg:1},obj:'Perda de gordura',dest:{t:'A tua cintura',v:-6,u:'cm'},pt:{nome:'Luís Pereira',contacto:SB.email,tel:cliTel()},hab:{t:'Caminhar 20 minutos depois do almoço, 5 dias por semana',alvo:5,d:{[d(-6)]:1,[d(-5)]:1,[d(-3)]:1,[d(-2)]:1}},
   aval:[{data:d(-140),cintura:88,anca:106,apt:2.4,grip:24,flex:6,sr:18,peso:72.4,mg:34.1,mm:47.7,met:'jp3'},{data:d(-98),cintura:85.5,anca:104,apt:2.9,grip:26,flex:10,sr:21,peso:71.2,mg:32.2,mm:48.3,met:'jp3'},{data:d(-56),cintura:82,anca:102,apt:3.4,grip:29.5,flex:14,sr:24,peso:70.6,mg:30,mm:49.4,met:'jp3'}],
   corpo:[{data:d(-140),s:'f',H:165,P:P(88,106,95,31,60,38)},{data:d(-56),s:'f',H:165,P:P(82,102,92,29.5,58,37.5)}],reav:{data:d(2),certa:1},metas:['Chegar a 16 flexões','Dormir 7 horas em 5 noites por semana'],
   ses:[{id:'t1',data:d(1),h:'09:00',dur:60},{id:'t2',data:d(4),h:'18:00',dur:60},{id:'t3',data:d(8),h:'09:00',dur:60}],pac:{u:6,t:10},perg:{hab:'Caminhar 20 minutos depois do almoço, 5 dias por semana'}}}
async function cliCifra(S,chave){const ub=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),x=>x.charCodeAt(0)),ak=await crypto.subtle.importKey('raw',ub(chave),'AES-GCM',false,['encrypt']),iv=crypto.getRandomValues(new Uint8Array(12));
  return b64u(iv)+'.'+b64u(await crypto.subtle.encrypt({name:'AES-GCM',iv},ak,new TextEncoder().encode(JSON.stringify(S))))}
async function cliCriar(k,nome,ver){if(precisaNuvem())return null;const pk=await preChave(true),z={tok:rndU(24),chave:b64u(crypto.getRandomValues(new Uint8Array(32))),k,nome,ver,criado:Date.now(),upd:Date.now()};z.id=await cliHash(z.tok);ENT.cli.push(z);
  const teste=k==='__teste',S=teste?cliExemplo():cliRetrato(k);let r;try{r=await sbReq('/rest/v1/cli_acessos',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify([{h:z.id,owner:SB.s.uid,pub:pk.pub,cifra:await cliCifra(S,z.chave),teste}])})}catch(e){}
  if(!r||!r.ok){ENT.cli.pop();say('Não foi possível criar o acesso. Verifica a internet.');return null}
  z.sig=await cliHash(JSON.stringify(S));await entGravar(true);if(SBD.prechave)sincronizar();acesso('Deu acesso à app do cliente',nome);return z}
/* atualiza sozinho: só envia o que mudou */
let CLIT=0,CLIO=false;const cliTodos=(ms=4000)=>{clearTimeout(CLIT);CLIT=setTimeout(cliEnvia,ms)};
async function cliEnvia(){if(CLIO||!SB.ativo()||cofreBloqueado()||!ENT||!cliL().length)return;CLIO=true;let m=false;try{for(const z of cliL()){const S=z.k==='__teste'?cliExemplo():cliRetrato(z.k),s=await cliHash(JSON.stringify(S));if(s===z.sig)continue;
    const r=await sbReq('/rest/v1/cli_acessos?h=eq.'+z.id,{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify({cifra:await cliCifra(S,z.chave),atualizado:new Date().toISOString()})});if(r.ok){z.sig=s;z.upd=Date.now();m=true}}if(m){ENT.pend=1;await window.__lpV.gravar('entre',ENT)}}catch(e){}finally{CLIO=false}}
async function cliTirar(z){const r=await sbReq('/rest/v1/cli_acessos?h=eq.'+z.id,{method:'DELETE',headers:{Prefer:'return=minimal'}}).catch(()=>null);if(!r||!r.ok){say('Não foi possível retirar o acesso. Verifica a internet.');return false}
  const y=ENT.cli.find(q=>q.id===z.id);if(y){const nome=y.nome;for(const q of Object.keys(y))if(!['id','k'].includes(q))delete y[q];y.del=1;y.upd=Date.now();await entGravar(true);acesso('Retirou o acesso à app do cliente',nome)}return true}
const cliEstado=async()=>{try{const r=await sbReq('/rest/v1/cli_acessos?select=h,teste,visto,aparelhos,criado&order=criado.desc');return r.ok?await r.json():[]}catch(e){return[]}};
const cliVisto=e=>!e||!e.visto?'Ainda não abriu':`Abriu ${notifQuando(Date.parse(e.visto))}${e.aparelhos>1?` · ${e.aparelhos} aparelhos`:''}`;
/* ---------- painel de um cliente ---------- */
async function cliAbrir(nome){if(precisaNuvem())return;await entLer();const k=kNome(nome),z=cliDe(k),ver=z?z.ver:Object.fromEntries(CLIV.map(c=>[c[0],1])),pn=String(nome).split(/\s+/)[0];
  $('setBox').innerHTML=`<span class="lvl">APP DO CLIENTE</span><h3 id="setT">${esc(nome)}</h3><p class="rgN">${z?`<span id="cliE">A verificar…</span>`:`${esc(pn)} vê a evolução e as próximas sessões e responde às perguntas da semana, no telemóvel, com PIN. Escolhe o que aparece:`}</p>
   <div class="cliV">${CLIV.map(c=>`<label><input type="checkbox" data-cv="${c[0]}"${(ver[c[0]]??1)?' checked':''}><span><b>${c[1]}</b><small>${c[2]}</small></span></label>`).join('')}</div>
   <div class="mbtns">${z?'<button type="button" class="perigo" data-cl="tirar">Retirar acesso</button><button type="button" data-cl="ver">Ver como o cliente</button><button type="button" class="pri" data-cl="link">Mostrar QR e link</button>':'<button type="button" data-x>Cancelar</button><button type="button" class="pri" data-cl="dar">Dar acesso</button>'}</div>`;$('setModal').classList.add('on');$('setBox').dataset.cli=nome;
  if(z){const E=(await cliEstado()).find(e=>e.h===z.id);if($('cliE'))$('cliE').textContent=E?cliVisto(E)+'. As mudanças aqui chegam-lhe na próxima vez que abrir.':'O acesso já não existe no servidor: retira-o e cria outro.'}}
function cliPainel(z){const pn=String(z.nome).split(/\s+/)[0],x=LIST.filter(y=>kNome(y.nome)===z.k).at(-1),p=ENT.pt&&ptDe(z.k);painelLink('App do cliente · '+z.nome,'O link dá acesso até o retirares. É só para esta pessoa: não o ponhas em grupos. No telemóvel, escolhe um PIN e adiciona a app ao ecrã principal.',cliLink(z),`Olá ${pn}! Já tens a tua app: a tua evolução, as próximas sessões e as perguntas da semana. Abre este link no telemóvel, escolhe um PIN e adiciona ao ecrã principal. O link é só teu, não o partilhes. — Luís`,x&&x.tel||p&&p.tel)}
/* ---------- todos os acessos e o de teste ---------- */
async function cliLista(){if(precisaNuvem())return;await entLer();$('setBox').innerHTML='<span class="lvl">APP DO CLIENTE</span><h3 id="setT">Quem tem acesso</h3><div id="cliLs"><p class="rgN">A carregar…</p></div><div class="cliT"><label>O teu WhatsApp<input id="cliTel" type="tel" inputmode="tel" autocomplete="tel" placeholder="Ex.: 912 345 678" value="'+esc(cliTel().replace(/^351(\d{3})(\d{3})(\d{3})$/,'$1 $2 $3'))+'"></label><button type="button" data-cl="tel">Guardar</button><small>Dá aos clientes o botão “Falar com o Luís”. Vazio, o botão não aparece.</small></div><div class="mbtns"><button type="button" data-cl="teste">Criar acesso de teste</button><button type="button" class="pri" data-x>Fechar</button></div>';$('setModal').classList.add('on');
  const E=await cliEstado(),w=$('cliLs');if(!w)return;w.innerHTML=E.length?E.map(e=>{const z=cliL().find(q=>q.id===e.h);return`<div class="cliI"><p><b>${esc(e.teste?'Marta Teste':z?z.nome:'Cliente')}</b>${e.teste?' <span class="dtg">Dados inventados</span>':''}<small>${cliVisto(e)}</small></p>${z?`<button type="button" data-cl="abre" data-h="${e.h}">Abrir</button>`:''}<button type="button" data-cl="fora" data-h="${e.h}">Retirar</button></div>`}).join(''):'<p class="rgN">Ainda ninguém. Dá acesso a partir da ficha de cada cliente, ou cria um de teste para experimentares no teu telemóvel.</p>'}
$('setModal').addEventListener('change',async e=>{const c=e.target.closest('[data-cv]');if(!c)return;const z=cliDe(kNome($('setBox').dataset.cli||''));if(!z)return;z.ver[c.dataset.cv]=c.checked?1:0;z.upd=Date.now();await entGravar(true);cliTodos(300)});
$('setModal').addEventListener('click',async e=>{const b=e.target.closest('[data-cl]');if(!b)return;const a=b.dataset.cl,nome=$('setBox').dataset.cli||'',z=b.dataset.h?cliL().find(q=>q.id===b.dataset.h)||{id:b.dataset.h}:cliDe(kNome(nome));
  if(a==='dar'){const ver=Object.fromEntries([...document.querySelectorAll('[data-cv]')].map(i=>[i.dataset.cv,i.checked?1:0]));b.disabled=true;const n=await cliCriar(kNome(nome),nome,ver);b.disabled=false;if(n)cliPainel(n)}
  if(a==='tel'){let n=$('cliTel').value.replace(/[^\d+]/g,'').replace(/^(\+|00)/,'');if(/^9\d{8}$/.test(n))n='351'+n;if(n&&!/^[1-9]\d{10,14}$/.test(n)){say('Confirma o número: 9 algarismos, ou com o indicativo do país.');return}
    let c=ENT.cli.find(q=>q.id==='cfg');if(!c)ENT.cli.push(c={id:'cfg',k:'__cfg'});c.tel=n;c.upd=Date.now();await entGravar(true);cliTodos(300);say(n?'Número guardado. O botão aparece aos clientes na próxima vez que abrirem.':'Número retirado: o botão deixa de aparecer.')}
  if(a==='link'&&z)cliPainel(z);if(a==='ver'&&z){await cliEnvia();window.open(cliLink(z)+'.ver','_blank','noopener')}
  if(a==='abre')z.k==='__teste'?cliPainel(z):cliAbrir(z.nome);
  if(a==='teste'){b.disabled=true;const v=cliDe('__teste');if(v)await cliTirar(v);const n=await cliCriar('__teste','Marta Teste',{evo:1,peso:1,corpo:1,hab:1,ses:1,perg:1});b.disabled=false;if(n)cliPainel(n)}
  if(a==='tirar'||a==='fora'){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Confirmar';return}b.disabled=true;if(await cliTirar(z)){say('Acesso retirado: a app deixa de abrir e apaga os dados do telemóvel.');if(a==='fora')cliLista();else $('setModal').classList.remove('on')}else b.disabled=false}});
/* ---------- respostas ---------- */
NTIPO.cli=['App do cliente','respondeu às perguntas da semana','♥'];NTIPO.remarcar=['Pedido de remarcação','pediu para remarcar','↻'];
async function cliReceber(x,q){const z=cliL().find(y=>y.id===x.h),teste=!z||z.k==='__teste',nome=teste?'Marta Teste':z.nome,d=x.d||{},t=s=>String(s||'').slice(0,300);
  if(x.sub==='pulso'){if(!teste)pulsoReceber({...d,k:z.k,tok:x.h,nome},q);notifNova('cli',nome)}
  else if(x.sub==='remarcar'){const n=notifNova('remarcar',nome);n.txt=`${nome} pediu para remarcar ${/^\d{4}-\d\d-\d\d$/.test(d.data||'')?`a sessão de ${dPT(d.data)}${/^\d\d:\d\d$/.test(d.h||'')?' às '+d.h:''}`:'uma sessão'}${d.nota?`: “${t(d.nota)}”`:''}`;n.k=teste?'':z.k;notifGravar();notifUI()}
  else if(x.sub==='hab'){if(teste)return '';const u=LIST.filter(y=>kNome(y.nome)===z.k&&y.origem!=='pc').sort((a,b)=>a.data<b.data?-1:1).at(-1),h=u&&u.meta&&u.meta.hab||'';if(!h||h!==d.t)return '';if(z.hdT!==h){z.hdT=h;z.hd={}}
    const H=addDays(today(),1),m=addDays(today(),-120);for(const [k,v] of Object.entries(d.dias||{}).slice(0,40))if(/^\d{4}-\d\d-\d\d$/.test(k)&&k<=H&&k>m)z.hd[k]=v?1:0;for(const k of Object.keys(z.hd))if(k<=m)delete z.hd[k];z.upd=Date.now();return ''}/* sem aviso: vê-se na ficha */
  else return '';return nome}
{const _n=notifAcao;notifAcao=async function(n){if(n.t==='cli'&&LIST.some(x=>kNome(x.nome)===kNome(n.nome)))n={...n,t:'pulso',_o:n};if(n._o){n._o.lida=true;return _n(n)}
  if(n.t==='remarcar'){n.lida=true;await notifGravar();$('ntP').hidden=true;removeEventListener('click',notifFora,true);const p=n.k&&ptDe(n.k);if(p){view('pt');PTF.sel=p.k;PTF.tab='res';ptUI();const v=document.querySelector(`[data-pt="ver"][data-k="${CSS.escape(p.k)}"]`);if(v)v.click()}agCaixa('Pedido de remarcação',`<p>${esc(n.txt)}.</p>`,[['Fechar',()=>{},1]]);return}
  if(n.t==='cli'){n.lida=true;await notifGravar();$('ntP').hidden=true;removeEventListener('click',notifFora,true);say('Resposta do acesso de teste: chegou bem. Não fica guardada em nenhum cliente.');return}return _n(n)}}
/* ---------- ligações ao resto da app ---------- */
{const _p=pulsoDevido;pulsoDevido=function(c,Z){const z=cliDe(c.k);return z&&z.ver&&z.ver.perg?false:_p(c,Z)}}
{const _g=entGravar;entGravar=async function(){const r=await _g.apply(this,arguments);cliTodos();return r}}
addEventListener('lp-saved',()=>cliTodos());addEventListener('lp-desbloqueado',()=>setTimeout(()=>{entLer().then(()=>cliTodos(500)).catch(()=>{})},9000));
{const _m=fiMenu;fiMenu=function(u){_m(u);const m=$('setBox').querySelector('.fiMn');m.insertAdjacentHTML('afterbegin','<button type="button" data-fm-cli>App do cliente</button>');m.querySelector('[data-fm-cli]').onclick=e=>{e.stopPropagation();cliAbrir(u.nome)}}}
{const _u=ptUI;ptUI=function(){const r=_u.apply(this,arguments);document.querySelectorAll('.ptBt [data-pt="ses+k"]').forEach(b=>{if(!b.parentElement.querySelector('[data-cl-pt]'))b.insertAdjacentHTML('afterend',`<button type="button" data-cl-pt="${esc(b.dataset.k)}">App do cliente</button>`)});return r}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-cl-pt]');if(b){const p=ptDe(b.dataset.clPt);if(p)cliAbrir(p.nome)}});
{const _d=abrirDef;abrirDef=function(){const r=_d.apply(this,arguments);const n=$('setBox').querySelector('[data-nuvem]');if(n&&SB.disponivel()){n.insertAdjacentHTML('afterend','<button type="button" data-cli-ls>App do cliente</button>');$('setBox').querySelector('[data-cli-ls]').onclick=e=>{e.stopPropagation();cliLista()}}return r};$('bSet').onclick=()=>abrirDef()}
{const _r=revogarPartilhas;revogarPartilhas=async function(nome){const n=await _r(nome);if(n<0)return n;const z=ENT&&cliDe(kNome(nome));if(!z)return n;return await cliTirar(z)?n+1:-1}}
window.__lpCli={receber:()=>preReceber(),abrir:cliAbrir,quem:cliLista,exemplo:cliExemplo,cifra:cliCifra,retrato:cliRetrato,envia:cliEnvia,lista:()=>cliL()};
