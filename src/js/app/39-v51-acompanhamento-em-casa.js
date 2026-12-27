/* v51: acompanhamento em casa. Para clientes que já treinam contigo e, por horários, não conseguem vir à sessão:
   um questionário no telemóvel, sem testes físicos (plano e adesão, esforço da sessão, bem-estar, rotina, horários, saúde, dores e motivação).
   Bases: esforço da sessão na escala CR-10 (Foster et al., 2001); bem-estar ao estilo do índice de Hooper (Hooper & Mackinnon, 1995; Saw et al., 2016);
   nova triagem sempre que a saúde muda (PAR-Q+); autoeficácia como preditor de adesão (McAuley & Blissmer, 2000); sono ≥ 7 h em adultos (Watson et al., 2015). */
const ACBAR={tempo:'falta de tempo',trabalho:'trabalho ou turnos',horario:'horários do ginásio',cansaco:'cansaço',doenca:'doença',dores:'dores',motiv:'motivação',familia:'família',ferias:'férias ou viagens'};
const ACROT={horario:'novo horário de trabalho',turnos:'turnos',mais:'mais trabalho ou stress',familia:'família ou filhos',casa:'mudou de casa',ferias:'férias',estudo:'estudos ou exames'};
const ACSAU={peito:'dor no peito, tonturas, desmaio ou falta de ar fora do normal',coracao:'problema de coração ou tensão alta (diagnóstico)',nova:'nova doença ou diagnóstico',medic:'medicação nova ou alterada',lesao:'lesão, cirurgia, internamento ou urgências',grav:'gravidez ou pós-parto'};
const ACWD={1:'Seg',2:'Ter',3:'Qua',4:'Qui',5:'Sex',6:'Sáb',0:'Dom'},ACHOR={cedo:'antes das 9 h',manha:'manhã',almoco:'hora de almoço',tarde:'tarde',fim:'fim do dia',noite:'depois das 20 h'};
const ACLOC={gin:'no ginásio',casa:'em casa',amb:'ginásio e casa'},ACDOR={cer:'pescoço',omb:'ombro',cot:'cotovelo',pun:'punho ou mão',lom:'fundo das costas',anc:'anca',joe:'joelho',tor:'tornozelo ou pé'};

function acompInfo(c){const x=c.x||{},cp=x.campos||{};return {nome:c.nome,k:c.k,sexo:x.sexo||'',dias:cp.ad_dias||'',min:cp.ad_min||'',hab:x.meta&&x.meta.hab||''}}
async function acompEnviado(c,L){acesso('Criou link de acompanhamento em casa',c.nome);
  painelLink('Acompanhamento em casa · '+c.nome,'Só perguntas, cerca de 5 minutos, sem testes. Uso único e encriptado. As respostas chegam a “Entre avaliações”, com o que ajustar no plano.',L.link,
    `Olá ${c.pn}! Como tem corrido o treino? Responde a este acompanhamento rápido (5 min, só perguntas, sem testes) para eu ajustar o teu plano aos teus horários e a como te sentes. — Luís`,c.x.tel)}
function acompReceber(x,q){const C=clientesAtivos(),c=C.find(z=>z.k===(x.k||kNome(x.nome)));const k=c?c.k:(x.k||kNome(x.nome));if(!k||!x.ac)return null;
  if(ENT.acomp.some(z=>z.tok&&z.tok===x.tok))return null;
  ENT.acomp.push({id:'a'+rndU(6),k,nome:(c&&c.nome)||x.nome,data:x.data||new Date(q).toISOString().slice(0,10),ac:x.ac,tok:x.tok,visto:false,upd:Date.now()});
  acesso('Recebeu acompanhamento em casa',(c&&c.nome)||x.nome);return (c&&c.nome)||x.nome}

/* análise: sinais (o que pede atenção) e sugestões para o plano, com regras simples e explicáveis */
function acompAnalise(a,c){const A=a.ac||{},pl=A.pl||{},es=A.esf||{},b=A.bem||{},h=A.hor||{},sa=A.sau||{},d=A.dor||{},m=A.mot||{},S=[],D=[];
  const bem=mediaN([b.en,b.so,b.st,b.dm,b.hu]),ade=pl.prev>0&&pl.feitos!=null?pl.feitos/pl.prev:null,L=sa.L||[];
  if(L.includes('peito')||L.includes('coracao'))S.push({t:'saude',lvl:'bad',txt:'Sintomas ou diagnóstico cardiovascular: '+L.filter(k=>k==='peito'||k==='coracao').map(k=>ACSAU[k]).join('; ')});
  const out=L.filter(k=>ACSAU[k]&&k!=='peito'&&k!=='coracao');if(out.length){const t=out.map(k=>ACSAU[k]).join('; ');S.push({t:'saude',lvl:'warn',txt:t[0].toUpperCase()+t.slice(1)})}
  if(sa.doente)S.push({t:'saude',lvl:'warn',txt:'Está doente agora'});
  if(ade!=null&&ade<.8)S.push({t:'ade',lvl:ade<.5?'bad':'warn',txt:`Fez ${pl.feitos} de ${pl.prev} treinos por semana (${Math.round(ade*100)}%)`});
  if(bem!=null&&bem<=3)S.push({t:'bem',lvl:bem<=2.4?'bad':'warn',txt:`Bem-estar ${f1(bem)} em 5`});
  if((d.z||[]).length)S.push({t:'dor',lvl:d.n==='for'?'bad':'warn',txt:'Dores: '+d.z.map(z=>ACDOR[z]||z).join(', ')+(d.n?` (${({lig:'ligeira',mod:'moderada',for:'forte'})[d.n]})`:'')});
  if(m.conf!=null&&m.conf<=6)S.push({t:'conf',lvl:m.conf<=4?'bad':'warn',txt:`Confiança para as próximas 4 semanas: ${m.conf}/10`});
  if(m.hab===0)S.push({t:'hab',lvl:'warn',txt:'Hábito combinado: quase nunca'});
  // sugestões para o plano
  if(L.includes('peito')||L.includes('coracao'))D.push(['bad','Não aumentes a intensidade até haver parecer médico. Usa a ponte com o médico na ficha do cliente.']);
  else if(out.length||sa.doente)D.push(['warn',(sa.doente?'Com febre ou sintomas fortes, pausa até melhorar e retoma mais leve. ':'')+(out.length?'Repete o PAR-Q+ completo na próxima sessão e adapta os exercícios.':'')]);
  if(h.dias){const sp=h.dias<=3?'corpo inteiro em cada sessão (cada músculo ≥ 2×/semana; Schoenfeld et al., 2016)':h.dias===4?'divisão superior/inferior':'superior/inferior com 1 a 2 sessões extra, ou empurrar/puxar/pernas';
    if(pl.prev&&h.dias!==pl.prev)D.push(['warn',`Passa o plano de ${pl.prev} para ${h.dias} dias por semana: ${sp}.`]);else if(ade!=null&&ade<.8)D.push(['warn',`Mantém ${h.dias} dias, mas trata a barreira principal${(pl.bar||[]).filter(z=>z!=='nada').length?': '+pl.bar.filter(z=>z!=='nada').map(z=>ACBAR[z]||z).join(', '):''}.`])}
  if(h.min&&h.min<=30)D.push(['','Sessões de até 30 min: prioriza multiarticulares, 2 a 3 séries e superséries de músculos opostos para poupar tempo.']);
  const pesado=es.rpe>=8||es.dif==='dificil';
  if(pesado&&(bem!=null&&bem<=3||(b.sono!=null&&b.sono<6)))D.push(['warn','Esforço alto com recuperação fraca: semana de descarga (menos 30 a 50% de séries, mesma técnica) antes de voltar a progredir.']);
  else if(pesado)D.push(['','Treinos sentidos como muito duros: baixa 1 a 2 séries por exercício ou deixa 2 a 3 repetições na reserva (RIR).']);
  else if(es.dif==='facil'||(es.rpe!=null&&es.rpe<=4))D.push(['ok','Treinos fáceis demais: sobe a carga 2 a 10% quando chega ao topo das repetições com boa técnica (ACSM, 2009).']);
  else if(es.prog==='nao')D.push(['','Não progrediu: confirma se regista as cargas e se o RIR alvo está claro. Dupla progressão (primeiro repetições, depois carga) simplifica.']);
  if(es.ex)D.push(['warn',`Exercício referido pelo cliente: “${es.ex}”. Troca ou adapta.`]);
  if(b.sono!=null&&b.sono<7)D.push(['',`Dorme ${String(b.sono).replace('.',',')} h: a recomendação para adultos é 7 h ou mais (Watson et al., 2015). Evita subir o volume enquanto o sono estiver curto.`]);
  if((A.rot||{}).mex==='menos')D.push(['','Mexe-se menos fora do treino: combina uma meta de passos ou caminhadas curtas.']);
  if(m.ali!=null&&m.ali<=2)D.push(['','Alimentação a correr mal: combina um passo pequeno e concreto (por exemplo, proteína em todas as refeições).']);
  if(m.obj==='mudar')D.push(['warn',`Quer mudar o objetivo: “${m.objT}”. Revê o plano e a próxima reavaliação.`]);
  if(m.sat!=null&&m.sat<=5)D.push(['warn',`Satisfação com o progresso ${m.sat}/10: mostra-lhe a evolução da ficha e combina uma meta curta e mensurável.`]);
  if(m.plano)D.push(['',`Pedido do cliente para o plano: “${m.plano}”.`]);
  return {S,D,bem,ade}}
function acompSinais(c,S){const Z=(ENT&&ENT.acomp||[]).filter(z=>z.k===c.k&&!z.del).sort((a,b)=>a.data<b.data?-1:1).at(-1);if(!Z||Z.data<addDays(today(),-30))return;
  const T=new Set(S.map(s=>s.t));acompAnalise(Z,c).S.forEach(s=>{if(!T.has(s.t)||s.lvl==='bad'){S.push({...s,txt:s.txt+' (acompanhamento)'});T.add(s.t)}})}
const acDisp=h=>[h.dias?`${h.dias} ${h.dias===1?'dia':'dias'} × ${h.min===60?'1 h ou +':(h.min||'?')+' min'}`:'',(h.wd||[]).length?h.wd.map(w=>ACWD[w]).join(', '):'',(h.h||[]).length?h.h.map(z=>ACHOR[z]).join(', '):'',ACLOC[h.loc]||''].filter(Boolean).join(' · ');

function acompVer(id){const a=(ENT.acomp||[]).find(z=>z.id===id);if(!a)return;const c=clientesAtivos().find(z=>z.k===a.k)||{k:a.k,nome:a.nome,pn:String(a.nome).split(/\s+/)[0],x:{}};
  const A=a.ac||{},pl=A.pl||{},es=A.esf||{},b=A.bem||{},h=A.hor||{},sa=A.sau||{},m=A.mot||{},r=A.rot||{},{S,D,bem,ade}=acompAnalise(a,c);
  const ult=LIST.filter(y=>kNome(y.nome)===a.k&&y.peso!=null).sort((x,y)=>x.data<y.data?1:-1)[0],dp=A.peso!=null&&ult?A.peso-ult.peso:null;
  const cl=(v,lo,hi)=>v==null?'':v<=lo?'bad':v>=hi?'ok':'',K=[['Treinos/semana',pl.prev?`${pl.feitos??'–'} de ${pl.prev}`:'–',ade==null?'':ade<.5?'bad':ade<.8?'':'ok'],['Esforço (0–10)',es.rpe??'–',es.rpe>=8?'bad':''],['Bem-estar',bem!=null?f1(bem)+'/5':'–',cl(bem,2.4,4)],['Sono',b.sono!=null?String(b.sono).replace('.',',')+' h':'–',b.sono!=null&&b.sono<7?'bad':''],['Confiança',m.conf!=null?m.conf+'/10':'–',cl(m.conf,6,8)],['Satisfação',m.sat!=null?m.sat+'/10':'–',cl(m.sat,5,8)]];
  if(A.peso!=null)K.push(['Peso (casa)',f1(A.peso)+' kg',dp!=null?'':'',dp!=null?`${dp>0?'+':''}${f1(dp)} kg desde ${dPT(ult.data)}`:'']);
  const B=(t,v)=>v?`<li><span>${t}</span><b>${v}</b></li>`:'';const W=['Quase nunca','Às vezes','Na maioria','Sempre'],F=['','Esgotado','Cansado','Normal','Bem','Cheio'];
  const tel=String(c.x&&c.x.tel||'').replace(/\D/g,'').replace(/^(9\d{8})$/,'351$1'),top=S[0]&&ACAO[S[0].t]?ACAO[S[0].t][2]:`Olá {n}! Obrigado pelo acompanhamento. Vou ajustar o teu plano ao que me disseste e envio-te as alterações.`;
  $('setBox').innerHTML=`<span class="lvl">ACOMPANHAMENTO EM CASA · ${esc(dPT(a.data))}</span><h3 id="setT">${esc(a.nome)}</h3>
   ${S.length?`<div class="acS">${S.map(s=>`<p class="${s.lvl}"><b>${esc((ACAO[s.t]||[s.t])[0])}</b> ${esc(s.txt)}</p>`).join('')}</div>`:'<p class="acOk">Sem sinais de alerta: está a correr bem.</p>'}
   <div class="acK">${K.map(([t,v,k,s])=>`<div class="${k}"><small>${t}</small><b>${esc(String(v))}</b>${s?`<em>${esc(s)}</em>`:''}</div>`).join('')}</div>
   ${D.length?`<h4 class="acH">O que ajustar no plano</h4><ul class="acD">${D.map(([l,t])=>`<li class="${l}">${esc(t)}</li>`).join('')}</ul>`:''}
   <h4 class="acH">Disponibilidade daqui para a frente</h4><p class="acDisp">${esc(acDisp(h))||'–'}${(h.mat||[]).length&&h.loc!=='gin'?`<small>Em casa tem: ${esc(h.mat.map(z=>({halt:'halteres ou kettlebell',elas:'elásticos',banco:'banco',nada:'nada'})[z]||z).join(', '))}</small>`:''}</p>
   <details class="acR"><summary>Todas as respostas</summary><ul class="rsm">
    ${B('Correu no geral',['','Mal','Mais ou menos','Bem','Muito bem'][pl.corr]||'')}${B('O que fez falhar',(pl.bar||[]).filter(z=>z!=='nada').map(z=>ACBAR[z]).join(', ')||((pl.bar||[]).includes('nada')?'não falhou':''))}
    ${B('Exercícios',({facil:'fáceis demais',certo:'na medida certa',dificil:'difíceis demais'})[es.dif])}${B('Subiu cargas ou repetições',({sim:'sim, na maioria',alguns:'em alguns',nao:'não'})[es.prog])}
    ${B('Energia · sono · stress',[b.en,b.so,b.st].map(v=>v??'–').join(' · ')+' (5 = melhor)')}${B('Dores musculares · humor',[b.dm,b.hu].map(v=>v??'–').join(' · '))}
    ${B('Rotina',(r.mud||[]).filter(z=>z!=='nada').map(z=>ACROT[z]).join(', ')||'sem mudanças')}${B('Detalhe',esc(r.txt||''))}${B('Fora do treino mexe-se',({menos:'menos',igual:'o mesmo',mais:'mais'})[r.mex])}
    ${B('Saúde',(sa.L||[]).filter(z=>ACSAU[z]).map(z=>ACSAU[z]).join('; ')||'sem alterações')}${B('O que aconteceu',esc(sa.txt||''))}
    ${B('Alimentação',m.ali!=null?m.ali+'/5':'')}${B('Hábito combinado',m.hab!=null?W[m.hab]:'')}${B('Objetivo',m.obj==='mudar'?'quer mudar: '+esc(m.objT):m.obj==='sim'?'mantém':'')}
   </ul></details>
   ${A.nota?`<blockquote class="acN">“${esc(A.nota)}”</blockquote>`:''}
   <p class="rgN">Respostas do cliente, sem testes físicos: servem para ajustar o plano, não substituem a reavaliação. Bem-estar ao estilo do índice de Hooper (1 a 5, 5 = melhor); esforço na escala CR-10 (Foster et al., 2001).</p>
   <div class="mbtns">${tel?`<a class="btnL" target="_blank" rel="noopener" href="https://wa.me/${tel}?text=${encodeURIComponent(top.replace('{n}',c.pn||''))}">Responder no WhatsApp</a>`:''}<button type="button" data-acfi="${esc(a.nome)}">Ver ficha</button><button class="pri" data-x>Fechar</button></div>`;
  $('setModal').classList.add('on');if(!a.visto){a.visto=true;a.upd=Date.now();entGravar(true)}
  $('setBox').querySelector('[data-acfi]').onclick=e=>{$('setModal').classList.remove('on');abrirFicha(e.target.dataset.acfi)}}

/* lista em “Entre avaliações” */
function acompLista(){const w=$('entWrap');if(!w||w.hidden||!ENT)return;const L=(ENT.acomp||[]).filter(z=>!z.del&&(!z.visto||z.data>=addDays(today(),-14))).sort((a,b)=>a.data<b.data?1:-1).slice(0,8);
  let box=$('acL');if(!L.length){if(box)box.remove();return}if(!box){const h=w.querySelector('.preH');(h||w.firstChild)?(h||w.firstElementChild).insertAdjacentHTML('afterend','<div id="acL" class="acL"></div>'):w.insertAdjacentHTML('afterbegin','<div id="acL" class="acL"></div>');box=$('acL')}
  box.innerHTML=`<h4 class="entT">Acompanhamentos em casa <small>(${L.filter(z=>!z.visto).length} por ver)</small></h4>${L.map(a=>{const Z=acompAnalise(a,{}),s=Z.S[0];return `<div class="acI${a.visto?'':' novo'}"><p><b>${esc(a.nome)}</b><small>${esc(dPT(a.data))} · ${Z.ade!=null?`fez ${a.ac.pl.feitos} de ${a.ac.pl.prev} treinos/semana`:'sem plano previsto'}${s?` · <span class="${s.lvl}">${esc((ACAO[s.t]||[s.t])[0])}</span>`:' · tudo bem'}</small></p><button type="button" class="${a.visto?'':'pri'}" data-acv="${a.id}">${a.visto?'Rever':'Ver'}</button></div>`}).join('')}`}
{const _eu=entUI;entUI=async function(){await _eu();try{acompLista()}catch(e){reportError(e)}}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-acv],[data-fi-ac]');if(!b)return;acompVer(b.dataset.acv||b.dataset.fiAc)});

/* botão rápido na lista de reavaliações e na ficha: “Acompanhamento” abre o envio já com o tipo certo */
function acompNovo(nome){distNovo.modo='acomp';distNovo(nome)}
