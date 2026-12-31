/* v30: paleta de comandos, atalhos, definições, estado de gravação */
const PREF=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}},SETP=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const norm=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function irSec(id){view('av');if(cockPref()){cockpit();secAtiva(id)}else{ATIVA=id;navUI();$(id).classList.remove('fold');$(id).scrollIntoView({behavior:'smooth',block:'start'})}}
function cmdItens(){const I=[];
  const A=[['Nova avaliação','Limpa o formulário e começa do zero','N',()=>{limparTudo();view('av');setTimeout(()=>$('nome').focus(),80)}],
   ['Guardar avaliação','Ctrl+S','S',()=>$('bSave').click()],['PDF médico','Relatório técnico','',()=>$('bPdf').click()],['PDF do cliente','Relatório com capa','',()=>$('bPdfC').click()],
   ['Hoje','Agenda do dia e quem precisa de ti','',()=>view('hoje')],['Pessoas','Clientes, histórico e reavaliações','',()=>view('cli')],['Sala PT','Sessões, pacotes e agenda da semana','',()=>view('pt')],['Estúdio','A avaliação aberta','',()=>view('av')],
   ['Apresentar ao cliente','Modo apresentação em ecrã inteiro','P',()=>aprAbrir()],
   ['Rascunho do plano inicial','ACSM 2026 · Premium Coach','',()=>$('bPlano').click()],
   ['Ecrã inteiro','Entrar ou sair','',()=>$('bFS').click()],['Definições','Vista, bloqueio, intro, PIN','',()=>abrirDef()],
   ['Atalhos de teclado','','?',()=>abrirAtalhos()],['Nuvem LP','Sincronização encriptada entre aparelhos','',()=>abrirNuvem()],['Importar documento médico','Relatório, análises ou declaração de aptidão → ficha de saúde','',()=>$('fMed').click()],['Importar pesagem de outro profissional','PDF, foto, CSV ou Excel (InBody, Tanita…)','',()=>$('fImp').click()],['Enviar pré-avaliação','Link e QR para o cliente responder no telemóvel','',()=>abrirPreNovo()],['Partilhar relatório com o cliente','Link privado e encriptado, 30 dias','',()=>partilhar(LIST.find(y=>docId(y)===docId(R)))],['Registo de acessos','RGPD: quem abriu, exportou ou apagou','',()=>abrirAcessos()],['Terminar sessão','Volta à página inicial','',()=>window.lpLock&&lpLock()]];
  A.forEach(([t,d,k,f])=>I.push({g:'Ações',t,d,k,f}));
  SECS.forEach((id,i)=>{const h=$(id).querySelector('h2'),t=[...h.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim()||id;I.push({g:'Secções',t:`${i+1}. ${t}`,d:'',f:()=>irSec(id)})});
  const cl=new Map();LIST.forEach(x=>{const k=norm(x.nome);if(!cl.has(k)||x.data>cl.get(k).data)cl.set(k,x)});
  [...cl.values()].sort((a,b)=>a.data<b.data?1:-1).forEach(x=>I.push({g:'Clientes',t:x.nome,d:`última ${dPT(x.data)}${x.reav?' · reavaliação '+dPT(x.reav):''}`,f:()=>{abrirRegisto(x);say('Avaliação de '+x.nome+' aberta.')}}));
  return I}
let CI=[],CS=0;
function cmdRender(){const q=norm($('cmdQ').value).trim(),all=cmdItens();
  CI=q?all.map(it=>{const t=norm(it.t);const kw=norm(it.d+' '+(it.kw||''));let sc=t.startsWith(q)?3:t.includes(q)?2:kw.includes(q)?1:0;if(!sc){const w=q.split(/\s+/);if(w.every(x=>t.includes(x)||kw.includes(x)))sc=1}return[sc,it]}).filter(z=>z[0]).sort((a,b)=>b[0]-a[0]).map(z=>z[1]).slice(0,40):all.filter(it=>it.g!=='Clientes').concat(all.filter(it=>it.g==='Clientes').slice(0,6));
  CS=Math.min(CS,Math.max(0,CI.length-1));let g='';
  $('cmdL').innerHTML=CI.length?CI.map((it,i)=>{const hd=it.g!==g?`<div class="cmdG">${it.g}</div>`:'';g=it.g;return hd+`<button type="button" role="option" data-i="${i}" class="${i===CS?'on':''}" aria-selected="${i===CS}"><b>${esc(it.t)}</b>${it.d?`<small>${esc(it.d)}</small>`:''}${it.k?`<kbd>${it.k}</kbd>`:''}</button>`}).join(''):'<p class="cmdE">Sem resultados.</p>';
  const on=$('cmdL').querySelector('.on');on&&on.scrollIntoView({block:'nearest'})}
function abrirCmd(){$('cmdk').hidden=false;$('cmdQ').value='';CS=0;cmdRender();$('cmdQ').focus()}
function fecharCmd(){$('cmdk').hidden=true}
function cmdRun(i){const it=CI[i];if(!it)return;fecharCmd();setTimeout(()=>it.f(),30)}
$('bCmd').onclick=abrirCmd;$('cmdQ').addEventListener('input',()=>{CS=0;cmdRender()});
$('cmdQ').addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();CS=Math.min(CI.length-1,CS+1);cmdRender()}else if(e.key==='ArrowUp'){e.preventDefault();CS=Math.max(0,CS-1);cmdRender()}else if(e.key==='Enter'){e.preventDefault();cmdRun(CS)}else if(e.key==='Escape'){fecharCmd()}});
$('cmdL').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b)cmdRun(+b.dataset.i)});
$('cmdk').addEventListener('click',e=>{if(e.target.id==='cmdk')fecharCmd()});
function abrirAtalhos(){$('setBox').innerHTML=`<span class="lvl">ATALHOS</span><h3 id="setT">Teclado</h3><table class="kbt">${[['Ctrl + K','Procurar cliente, secção ou ação'],['Ctrl + S','Guardar a avaliação'],['Alt + → / ←','Passo seguinte / anterior'],['P','Apresentar resultados ao cliente'],['?','Esta lista'],['Esc','Fechar janelas · sair do ecrã inteiro']].map(([k,t])=>`<tr><td><kbd>${k}</kbd></td><td>${t}</td></tr>`).join('')}</table><div class="mbtns"><button class="pri" data-x>Fechar</button></div>`;$('setModal').classList.add('on')}
function abrirDef(){const op=(k,v,t)=>`<option value="${v}"${PREF(k,'')===String(v)?' selected':''}>${t}</option>`;
  $('setBox').innerHTML=`<span class="lvl">DEFINIÇÕES</span><h3 id="setT">A tua app</h3>
  <div class="setG"><label><span>Campos<small>Essencial: só o indispensável; o resto fica em “Mais opções”</small></span><select data-k="lp-modo">${op('lp-modo','ess','Essencial')}${op('lp-modo','full','Completo')}</select></label>
  <label><span>Ajuda em cada etapa<small>“Como fazer esta etapa”</small></span><select data-k="lp-ajuda">${op('lp-ajuda','1','Mostrar')}${op('lp-ajuda','0','Esconder')}</select></label>
  <label><span>Vista<small>Um passo de cada vez, em qualquer aparelho</small></span><select data-k="lp-cockpit"><option value="1"${PREF('lp-cockpit','1')!=='0'?' selected':''}>Um passo de cada vez</option><option value="0"${PREF('lp-cockpit','1')==='0'?' selected':''}>Tudo seguido</option></select></label>
  <label><span>Tema<small>Escuro: preto e dourado em todo o lado</small></span><select data-k="lp-tema"><option value="escuro"${PREF('lp-tema','escuro')!=='auto'?' selected':''}>Escuro</option><option value="auto"${PREF('lp-tema','escuro')==='auto'?' selected':''}>Seguir o aparelho</option></select></label>
  <label><span>Ecrã inteiro ao entrar<small>Precisa de um toque teu (o PIN serve)</small></span><select data-k="lp-fs"><option value="1"${PREF('lp-fs','1')!=='0'?' selected':''}>Sim</option><option value="0"${PREF('lp-fs','1')==='0'?' selected':''}>Não</option></select></label>
  <label><span>Apresentação de entrada<small>A versão completa com a mensagem animada</small></span><select data-k="lp-intro-modo">${op('lp-intro-modo','dia','Uma vez por dia').replace('value="dia"','value="dia"'+(PREF('lp-intro-modo','dia')==='dia'?' selected':''))}${op('lp-intro-modo','sempre','Sempre')}${op('lp-intro-modo','nunca','Sempre rápida')}</select></label>
  <label><span>Bloqueio automático<small>Volta ao PIN sem atividade</small></span><select data-k="lp-idle">${[5,15,30,60,0].map(m=>`<option value="${m}"${String(PREF('lp-idle','15'))===String(m)?' selected':''}>${m?m+' minutos':'Nunca'}</option>`).join('')}</select></label>
  <label><span>Prazo de conservação dos dados<small>RGPD: tempo depois da última avaliação</small></span><select data-k="lp-prazo">${[['0','Por definir'],['2','2 anos'],['3','3 anos'],['5','5 anos'],['10','10 anos']].map(([v,t])=>`<option value="${v}"${PREF('lp-prazo','0')===v?' selected':''}>${t}</option>`).join('')}</select></label>
  <label><span>Sinais sonoros nos cronómetros<small>Bipes do modo pista</small></span><select data-k="lp-voz"><option value="1"${PREF('lp-voz','1')!=='0'?' selected':''}>Ligados</option><option value="0"${PREF('lp-voz','1')==='0'?' selected':''}>Desligados</option></select></label></div>
  <div class="mbtns"><button data-nuvem>Nuvem LP</button><button data-acessos>Registo de acessos</button><button data-diag>Diagnóstico</button><button data-pin>Alterar PIN</button><button class="pri" data-x>Fechar</button></div>`;$('setModal').classList.add('on')}
$('bSet').onclick=abrirDef;
$('setModal').addEventListener('change',e=>{const k=e.target.dataset.k;if(!k)return;SETP(k,e.target.value);if(k==='lp-modo'||k==='lp-ajuda')aplicaModo();if(k==='lp-cockpit'){cockpit();scrollTo(0,0)}say('Definição guardada.')});
$('setModal').addEventListener('click',e=>{if(e.target.id==='setModal'||e.target.hasAttribute('data-x'))$('setModal').classList.remove('on');if(e.target.hasAttribute('data-pin')){$('setModal').classList.remove('on');window.lpChangePin&&lpChangePin()}});
addEventListener('keydown',e=>{const g=document.getElementById('lpGate');if(g&&!g.hidden)return;const tag=(document.activeElement||{}).tagName,typing=tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT';
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('cmdk').hidden?abrirCmd():fecharCmd();return}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();$('bSave').click();return}
  if(e.key==='?'&&!typing&&$('cmdk').hidden){e.preventDefault();abrirAtalhos();return}
  if(e.key==='Escape'){if(!$('cmdk').hidden)fecharCmd();document.querySelectorAll('.modal.on').forEach(m=>{if(m.id!=='modal')m.classList.remove('on')})}});
// estado de gravação
const hmS=()=>new Date().toLocaleTimeString('pt-PT',{hour:'2-digit',minute:'2-digit'});
function saveSt(t,c){const el=$('saveSt');el.className='saveSt '+(c||'');el.textContent=t}
window.__sayHook=t=>{if(/^Guardada na nuvem/.test(t))saveSt('☁ Guardada na nuvem · '+hmS(),'ok');else if(/^Guardada neste aparelho/.test(t))saveSt('● Guardada neste aparelho · '+hmS(),'ok');else if(/nuvem falhou|Nuvem cheia/.test(t))saveSt('● Guardada só no aparelho · '+hmS(),'warn')};
addEventListener('input',e=>{if(e.target.closest&&e.target.closest('main'))saveSt('● Alterações por guardar','dirty')},true);

