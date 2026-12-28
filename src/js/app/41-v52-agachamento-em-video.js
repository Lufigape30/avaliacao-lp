/* v52: agachamento com braços em cima, em vídeo, na avaliação (motor partilhado em js/agachamento.js).
   Fica junto ao agachamento profundo (FMS). Os achados começam por confirmar, como na postura: só os confirmados vão para o plano
   e para o relatório do cliente. Guarda os números e 2 imagens-chave (só com a autorização de fotografias; sem ela, só o esqueleto). */
let OHSR=null;
const OCLS=['ok','lig','mod'],OCER=['Baixa','Média','Alta'];
const ohsAtivos=x=>{const O=x&&x.ohs;return O&&O.A?O.A.filter(a=>a.on&&a.lvl>=1).sort((a,b)=>b.lvl-a.lvl):[]};
const ohsFoco=x=>ohsAtivos(x).map(a=>({a,...OHS.ACH[a.id]}));
function ohsAnterior(x){return LIST.filter(y=>kNome(y.nome)===kNome(x.nome)&&y.data<x.data&&y.ohs&&y.ohs.A).sort((a,b)=>a.data<b.data?1:-1)[0]||null}
{const d=$('d_dsq');if(d)d.insertAdjacentHTML('afterend',`<div class="posW ohsW" id="ohsW"><div class="posH"><div><b>Agachamento em vídeo <small class="ohsNv">análise ao vivo</small></b><small>Braços em cima, 5 repetições de frente e 5 de lado. A app conta, avisa e mede as compensações.</small></div><button type="button" class="posB ohsGo" id="ohsGo">Começar análise em vídeo</button></div><div id="ohsRes"></div></div>`)}
{const h=$('testes').querySelector('h2');if(h)h.insertAdjacentHTML('afterend','<button type="button" class="ohsAt" id="ohsAt">🎥 Agachamento em vídeo</button>');
 $('ohsAt').onclick=()=>{const w=$('ohsW');if(!w.offsetParent)$('testes').classList.add('mais');const d=$('d_dsq');if(d)d.open=true;setTimeout(()=>w.scrollIntoView({behavior:'smooth',block:'center'}),60)}}
function ohsUI(){const w=$('ohsW');if(!w)return;{const rw=$('rw_dsq'),at=$('ohsAt');if(at)at.hidden=!!(rw&&/autoriza/.test(rw.textContent))}R.ohs=OHSR||null;$('ohsGo').textContent=OHSR?'Analisar de novo':'Começar análise em vídeo';
  if(!OHSR){ohsUI.h='';$('ohsRes').innerHTML='<p class="posN">Telemóvel ou tablet na vertical, à altura da anca, a cerca de 3 metros. Também podes escolher um vídeo já gravado. O vídeo não é gravado nem sai do aparelho.</p>';return}
  const O=OHSR,ant=ohsAnterior(R),va=a=>{const o=ant&&ant.ohs.A.find(z=>z.id===a.id);return o&&o.val!=null?`<small class="posAnt">antes ${String(o.val).replace('.',',')}${o.un}</small>`:''},F=ohsFoco(R);
  const html=`${O.casa?'<p class="ohsCasa">Feito em casa pelo cliente, com as instruções da app. Confirma na próxima sessão presencial.</p>':''}
   <div class="ohsK">${['frente','lado'].filter(k=>O.imgs&&O.imgs[k]).map(k=>`<figure><canvas data-ok="${k}"></canvas><figcaption>${k==='frente'?'De frente':'De lado'} · fundo da 3.ª repetição</figcaption></figure>`).join('')}</div>
   <table class="posT"><thead><tr><th>O que medimos</th><th>Medida</th><th>Nível</th><th>Certeza</th><th></th></tr></thead><tbody>${O.A.map((a,i)=>`<tr class="${a.lvl&&!a.on?'pend':''}"><td><b>${esc(a.nome)}</b><small>${a.vista==='frente'?'De frente':'De lado'} · ${a.freq} de ${a.n} repetições${a.dir?' · '+esc(a.dir):''}</small></td><td>${a.val==null?'–':String(a.val).replace('.',',')+a.un}${va(a)}</td><td><span class="posL ${OCLS[a.lvl]}">${OHS.NIV[a.lvl]}</span></td><td><span class="posK k${a.cert}" title="Quanto as repetições concordam entre si">${OCER[a.cert]}</span></td><td>${a.lvl?`<label class="posC"><input type="checkbox" data-oi="${i}"${a.on?' checked':''}> ${a.on?'confirmado':'confirmo'}</label>`:'<small class="posAnt">nada a confirmar</small>'}</td></tr>`).join('')}</tbody></table>
   ${O.A.some(a=>a.lvl&&!a.on&&a.cert===2)?`<button type="button" class="posB2" id="ohsOkAlta">Confirmar os de certeza alta (${O.A.filter(a=>a.lvl&&!a.on&&a.cert===2).length})</button>`:''}
   ${O.fms?`<p class="posN">Sugestão para o agachamento profundo (FMS): <b>${O.fms===3?'3, padrão completo':'2 ou menos'}</b>${O.fms===2?'. Repete com os calcanhares elevados para decidir entre 2 e 1':''}.${$('t_dsq')&&!$('t_dsq').value?` <button type="button" class="lk" id="ohsFms">Usar ${O.fms===3?'3':'2'}</button>`:''}</p>`:''}
   ${F.length?`<div class="posFo"><b>O que vai para o plano</b>${F.map(f=>`<p><span class="posL ${OCLS[f.a.lvl]}">${OHS.NIV[f.a.lvl]}</span> <b>${esc(f.foco)}</b>: ${f.ex.map(e=>esc(e[0])+' ('+e[1]+')').join('; ')}.<small>${esc(f.conf)}</small></p>`).join('')}</div>`:O.A.some(a=>a.lvl&&!a.on)?`<p class="posN">${O.A.filter(a=>a.lvl&&!a.on).length} achado(s) por confirmar: só entram no plano e no relatório do cliente depois de os confirmares.</p>`:'<p class="posN ok">Sem compensações relevantes.</p>'}
   <p class="posN">Medido em 2D com o detetor de pontos do corpo, na mediana das repetições; uma compensação só conta se aparecer na maioria delas. O detetor tende a subestimar os joelhos para dentro, por isso os limiares ficam acima do erro de medição. A curvatura da lombar no fundo ("butt wink") não é medida: observa-a tu. É uma triagem para orientar o treino, não um diagnóstico.</p>`;
  if(ohsUI.h===html&&$('ohsRes').firstChild)return;ohsUI.h=html;$('ohsRes').innerHTML=html;
  $('ohsRes').querySelectorAll('canvas[data-ok]').forEach(c=>OHS.desenhaKF(c,O.imgs[c.dataset.ok]))}
$('ohsGo').onclick=()=>{if(!OHS)return;OHS.abrir({carregar:()=>window.__ohsPose?Promise.resolve(window.__ohsPose):poseCarregar(),camara:'user',onFim:res=>{const ant=OHSR;
    res.A.forEach(a=>{const o=ant&&ant.A&&ant.A.find(z=>z.id===a.id);if(o&&!ant.casa&&o.lvl===a.lvl)a.on=o.on});
    if(!($('cs_fotos')&&$('cs_fotos').checked))Object.values(res.imgs||{}).forEach(k=>{if(k)k.src=null});
    OHSR=res;if(window.__lpComp){window.OHSR_COMP=res;try{window.__compContar&&window.__compContar();window.__compGuardar&&window.__compGuardar()}catch(e){}}sujo=true;calc();try{guardarRascunho()}catch(e){}acesso('Analisou o agachamento em vídeo',R.nome);
    const n=res.A.filter(a=>a.lvl).length;say(n?`Agachamento analisado: ${n} compensaç${n>1?'ões':'ão'} por confirmar.`:'Agachamento analisado: sem compensações relevantes.');setTimeout(()=>$('ohsW').scrollIntoView({behavior:'smooth',block:'start'}),100)}})};
$('ohsW').addEventListener('change',e=>{const i=e.target.dataset.oi;if(i==null||!OHSR)return;OHSR.A[+i].on=e.target.checked;sujo=true;calc();try{guardarRascunho()}catch(x){}});
$('ohsW').addEventListener('click',e=>{if(e.target.id==='ohsOkAlta'&&OHSR){OHSR.A.forEach(a=>{if(a.lvl&&a.cert===2)a.on=true});sujo=true;calc();try{guardarRascunho()}catch(x){}}
  if(e.target.id==='ohsFms'&&OHSR){const s=$('t_dsq');s.value=String(OHSR.fms);s.dispatchEvent(new Event('change',{bubbles:true}));s.dispatchEvent(new Event('input',{bubbles:true}));calc()}});
{const _c=calc;calc=function(){const r=_c.apply(this,arguments);try{ohsUI()}catch(e){}return r}}
LP.on('registo:antes',x=>{OHSR=x&&x.ohs||null});
{const _rv=reavaliar;reavaliar=function(x){const r=_rv.apply(this,arguments);OHSR=null;try{ohsUI()}catch(e){}return r}}
{const _l=limparTudo;limparTudo=function(){OHSR=null;return _l.apply(this,arguments)}}

/* ---------- plano de treino ---------- */
{const _pg=planoGerar;planoGerar=function(ov){const p=_pg.apply(this,arguments);try{const F=ohsFoco(R);p.mov=F;
  F.forEach(f=>p.W.push([`Movimento: ${f.foco.toLowerCase()}`,`agachamento em vídeo (${f.a.nome.toLowerCase()}, ${f.a.freq} de ${f.a.n} repetições)`]));
  const zz={tronco:'tornozelo',calc:'tornozelo',pes:'tornozelo',bracos:'coluna torácica',valgo:'anca',prof:'anca'};F.forEach(f=>{const z=zz[f.a.id];if(z&&p.mb&&!p.mb.includes(z))p.mb.push(z)});
  if(F.length)p.cuid.push(`Correção do movimento no aquecimento: ${F.map(f=>f.foco.toLowerCase()).join(', ')}. Reavalia o agachamento em vídeo daqui a 4 a 6 semanas.`)}catch(e){p.mov=[]}return p}}
{const _ph=planoHTML;planoHTML=function(p){let h=_ph.apply(this,arguments);if(p.mov&&p.mov.length){const sec=`<h4>Correção do movimento <i>no aquecimento, 3–4 vezes por semana</i></h4><table class="plt"><tr><th>Exercício</th><th>Séries</th></tr>${p.mov.map(f=>f.ex.map((e,i)=>`<tr><td><b>${esc(e[0])}</b>${i===0?`<small>${esc(f.foco)} · ${f.a.nome.toLowerCase()} (${OHS.NIV[f.a.lvl].toLowerCase()}). ${esc(f.ref)}</small>`:''}</td><td>${e[1]}</td></tr>`).join('')).join('')}</table>`;
  h=h.includes('<h4>Volume semanal por músculo</h4>')?h.replace('<h4>Volume semanal por músculo</h4>',sec+'<h4>Volume semanal por músculo</h4>'):h+sec}return h}}
{const _pp=planoPayload;planoPayload=function(p){const o=_pp.apply(this,arguments);if(p.mov&&p.mov.length)o.descricao+=` Correção do movimento (aquecimento, 3–4x/semana): ${p.mov.map(f=>`${f.foco}: ${f.ex.map(e=>e[0]+' '+e[1]).join('; ')}`).join(' | ')}.`;return o}}

/* ---------- relatórios ---------- */
function ohsPDFTec(x,H,P,T){const O=x.ohs;if(!O||!O.A||!O.A.length)return;const ant=ohsAnterior(x);H('Agachamento com braços em cima (vídeo)'+(O.casa?' · feito em casa':''));
  T(['Medida','Vista','Valor','Repetições','Nível','Certeza'],O.A.map(a=>{const o=ant&&ant.ohs.A.find(z=>z.id===a.id);return [a.nome+(a.dir?' ('+a.dir+')':''),a.vista==='frente'?'Frente':'Lado',a.val==null?'–':`${String(a.val).replace('.',',')}${a.un}${o&&o.val!=null?` (antes ${String(o.val).replace('.',',')})`:''}`,`${a.freq}/${a.n}`,a.on||!a.lvl?OHS.NIV[a.lvl]:'Por confirmar',OCER[a.cert]]}));
  const F=ohsFoco(x);if(F.length)P('Foco no plano: '+F.map(f=>`${f.foco} (${f.ex.map(e=>e[0].toLowerCase()).join('; ')})`).join(' · '),{fs:8.5});if(O.fms)P(`Sugestão FMS (agachamento profundo): ${O.fms===3?'3':'2 ou menos'}.`,{fs:8.5});
  P('Overhead squat (Clark & Lucett, NASM, 2010), 5 repetições por vista, mediana. Deteção 2D (MediaPipe Pose) confirmada pelo avaliador; o detetor subestima o valgo (Yue et al., 2026). Joelho: deslocamento para dentro do tornozelo em % da distância entre tornozelos. Triagem, não diagnóstico.',{fs:7.5,c:[120,120,120]})}
function ohsPDFCli(x,o){const O=x.ohs;if(!O||!O.A||!O.A.length)return;const {H,P,room}=o,A=O.A.filter(a=>a.on||!a.lvl),F=ohsFoco(x);room(36);H('O teu agachamento');
  P(F.length?'O que vamos trabalhar: '+F.map(f=>`${f.a.nome.toLowerCase()} (${f.ex.slice(0,2).map(e=>e[0].toLowerCase()).join(' e ')})`).join('; ')+'. Estes exercícios entram no aquecimento.':'Agachamento sem compensações relevantes: bom ponto de partida para carregar.');
  P('Analisámos o teu agachamento em vídeo, repetição a repetição. Serve para escolher os exercícios certos, não é um diagnóstico.',{fs:8.5,c:[120,120,120]})}
