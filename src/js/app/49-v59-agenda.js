/* v59: ligação à Agenda LP. A agenda (app irmã, ligada ao Google Agenda) abre esta app com um pedido depois do "#",
   que nunca chega a nenhum servidor e sai logo do endereço. Três pedidos: avaliar um cliente, ver a ficha, receber sessões
   de PT na Sala PT. O pedido só avança com a app desbloqueada, e nada se grava sem confirmação. */
const AGENDA_URL=/(^|\.)claude/.test(location.hostname)||!SB.disponivel()?'https://claude.ai/artifact/MDvZULce4GUoL9mZvr4a1i':'agenda/';
{const c=$('bNotif');if(c)c.insertAdjacentHTML('beforebegin',`<a class="lockBtn agB" id="bAgenda" href="${AGENDA_URL}" target="_blank" rel="noopener" title="Abrir a Agenda LP"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/></svg><span>Agenda</span></a>`)}
const HASH0=location.hash||'';
const agNorm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/\s+/g,' ');
function agLer(){const h=location.hash||'';if(!h.startsWith('#agenda='))return null;history.replaceState(history.state,'',location.pathname+location.search);
  try{const b=h.slice(8,60000).replace(/-/g,'+').replace(/_/g,'/'),o=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b),c=>c.charCodeAt(0))));
    if(!o||!['aval','ficha','sessoes','pre','pt','ligar'].includes(o.t))return null;const nome=v=>typeof v==='string'?v.trim().slice(0,80):'';
    if(o.t!=='sessoes')return nome(o.n)?{t:o.t,n:nome(o.n)}:null;
    const s=(Array.isArray(o.s)?o.s:[]).slice(0,120).filter(z=>Array.isArray(z)&&nome(z[0])&&/^\d{4}-\d\d-\d\d$/.test(z[1])&&/^([01]\d|2[0-3]):[0-5]\d$/.test(z[2])).map(z=>({n:nome(z[0]),d:z[1],h:z[2],m:Math.min(300,Math.max(10,Math.round(+z[3])||60)),e:['feita','falta','desmarcou'].includes(z[4])?z[4]:'marcada'}));
    return s.length?{t:'sessoes',s}:null}catch(e){return null}}
/* mesmo nome primeiro; se não houver, nomes que começam igual, sempre com confirmação */
function agNomes(n){const k=agNorm(n),N=[...new Map([...LIST.filter(x=>x.origem!=='pc').map(x=>x.nome),...ptL().map(p=>p.nome)].map(x=>[agNorm(x),x])).entries()],e=N.find(z=>z[0]===k);
  return{igual:e&&e[1],perto:N.filter(z=>z[0]!==k&&(z[0].startsWith(k+' ')||k.startsWith(z[0]+' '))).map(z=>z[1]).slice(0,8)}}
const agUlt=n=>LIST.filter(x=>x.origem!=='pc'&&agNorm(x.nome)===agNorm(n)).sort((a,b)=>a.data<b.data?1:-1)[0];
function agCaixa(tit,txt,bts){$('setBox').innerHTML=`<span class="lvl">AGENDA LP</span><h3 id="setT">${esc(tit)}</h3>${txt}<div class="mbtns">${bts.map((b,i)=>`<button type="button" data-ag="${i}"${b[2]?' class="pri"':''}>${esc(b[0])}</button>`).join('')}</div>`;$('setModal').classList.add('on');
  $('setBox').querySelectorAll('[data-ag]').forEach(b=>b.onclick=()=>{$('setModal').classList.remove('on');bts[+b.dataset.ag][1]()})}
function agAbre(t,n){if(t==='pt'){agSala(n);return}const u=agUlt(n);if(t==='pre'){abrirPreNovo(u?u.nome:n,u&&u.tel||'');return}if(t==='ficha'){if(u){view('cli');abrirFicha(u.nome);return}const p=ptL().find(p=>agNorm(p.nome)===agNorm(n));if(p){view('pt');setTimeout(()=>{PTF.tab='res';ptDetalhe(p.k)},300);return}
    agCaixa(`${n} ainda não está nesta app`,'<p>Não há avaliações nem Sala PT com este nome.</p>',[['Fechar',()=>{}],['Fazer a 1.ª avaliação',()=>agAbre('aval',n),1]]);return}
  if(u)reavaliar(u);else{limparTudo();view('av');$('nome').value=n;$('nome').dispatchEvent(new Event('input',{bubbles:true}));say(`Primeira avaliação de ${n}.`)}scrollTo(0,0)}
function agPessoa(t,n){const q=agNomes(n);if(q.igual||!q.perto.length)return agAbre(t,q.igual||n);
  agCaixa(`Quem é ${n}?`,'<p>Não há ninguém com este nome exato. Escolhe para não misturar dados de clientes.</p>',[...q.perto.map(x=>[x,()=>agAbre(t,x)]),[`Outra pessoa: ${n}`,()=>agAbre(t,n),1]])}
async function agSessoes(S){await entLer();const L=S.map(s=>{const p=ptL().find(p=>agNorm(p.nome)===agNorm(s.n)),D=p?(p.sessoes||[]).filter(z=>z.data===s.d):[],ig=D.find(z=>z.h===s.h),mv=!ig&&D.length===1&&D[0].estado==='marcada'&&S.filter(z=>z.d===s.d&&agNorm(z.n)===agNorm(s.n)).length===1?D[0]:null;
    const igual=ig&&(s.e==='marcada'||ig.estado===s.e);return{...s,p,x:ig||mv,ac:igual?'igual':ig?'estado':mv?'hora':p?'nova':'cliente'}}),F=L.filter(z=>z.ac!=='igual');
  const TX={estado:'atualiza o estado',hora:'muda a hora',nova:'nova sessão',cliente:'cliente novo na Sala PT',igual:'já está'};
  if(!F.length){agCaixa('Sala PT em dia',`<p>As ${L.length} sessões da agenda já cá estavam.</p>`,[['Ver Sala PT',()=>view('pt'),1]]);return}
  const cofre=window.__lpV&&window.__lpV.aberto();
  agCaixa('Receber sessões da agenda',`<div class="ptPv"><table class="ptTa"><tbody>${L.map((z,i)=>`<tr class="${z.ac==='igual'?'ja':''}"><td><label class="ptCk"><input type="checkbox" data-agi="${i}"${z.ac==='igual'?' disabled':' checked'}> ${esc(z.n)}</label></td><td>${PTWD[ptDia(z.d)]} ${dPT(z.d).slice(0,5)} ${z.h}</td><td>${TX[z.ac]}${z.e!=='marcada'?` · ${PTE[z.e][0].toLowerCase()}`:''}</td></tr>`).join('')}</tbody></table></div>${cofre?'':'<p>Define primeiro um PIN: a Sala PT só guarda dados encriptados.</p>'}`,[['Cancelar',()=>{}],...(cofre?[['Guardar na Sala PT',()=>agGrava(ESC.map(i=>L[i])),1]]:[])]);
  let ESC=F.map(z=>L.indexOf(z));$('setBox').querySelectorAll('[data-agi]').forEach(c=>c.onchange=()=>{ESC=[...$('setBox').querySelectorAll('[data-agi]:checked')].map(z=>+z.dataset.agi)})}
async function agGrava(L){if(!L.length)return;ENT.pt=ENT.pt||[];for(const z of L){let p=ptL().find(p=>agNorm(p.nome)===agNorm(z.n));
    if(!p){const u=agUlt(z.n),nm=u?u.nome:z.n;p={id:'p'+rndU(6),k:kNome(nm),nome:nm,modo:'pessoal',local:'',estado:'ativo',inicio:z.d<ptHoje()?z.d:ptHoje(),horario:[],pacotes:[],sessoes:[],faltaConta:true};ENT.pt.push(p)}
    p.sessoes=p.sessoes||[];if(z.x){z.x.h=z.h;z.x.dur=z.m;if(z.e!=='marcada')z.x.estado=z.e}else{const k=ptPacote(p);p.sessoes.push({id:'s'+rndU(6),data:z.d,h:z.h,dur:z.m,tipo:'presencial',estado:z.e,rpe:null,nota:'',pac:k&&k.id})}p.upd=Date.now()}
  await entGravar();ptSyncLogo();acesso('Recebeu sessões da Agenda LP',`${L.length} sessões`);view('pt');say(`${L.length} ${L.length===1?'sessão guardada':'sessões guardadas'} na Sala PT.`)}
(function(){let P=agLer();const corre=()=>{const o=P;if(!o)return;P=null;const vai=()=>o.t==='sessoes'?agSessoes(o.s):o.t==='ligar'||o.t==='pt'?agSala(o.t==='pt'?o.n:''):agPessoa(o.t,o.n);
    // não apaga uma avaliação por terminar: primeiro pergunta
    const meio=sujo&&$('nome').value.trim(),rasc=$('draft').classList.contains('on');
    if(o.t==='aval'&&(meio||rasc))agCaixa('Tens uma avaliação por terminar','<p>Se avançares para outro cliente, o que não guardaste perde-se.</p>',[['Voltar a essa',()=>{view('av');if(!meio)$('dRec').click()},1],[`Avançar para ${o.n}`,vai]]);else vai()};
  const espera=()=>{if(!P)return;const V=window.__lpV;if($('lpGate').hidden&&!cofreBloqueado()&&!(V&&V.temCofre()&&!V.aberto()))setTimeout(corre,1300);else setTimeout(espera,400)};
  if(P)setTimeout(espera,600);addEventListener('hashchange',()=>{const n=agLer();if(n){P=n;espera()}})})();
