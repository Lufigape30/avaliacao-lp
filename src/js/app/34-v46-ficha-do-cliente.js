/* v46: Ficha do cliente — tudo sobre uma pessoa numa só página.
   Topo: quem é e o “próximo passo” (uma ação, a mais importante). Depois: números com veredicto honesto
   (mudança real ou dentro do erro de medida), evolução em gráfico, fotos lado a lado, saúde, bem-estar (pulso),
   plano e postura, linha do tempo e dados/consentimento. Em baixo, as ações de sempre à mão.
   Tudo calculado no aparelho a partir das avaliações guardadas; nada sai daqui. */
const FI={k:null,ser:'peso'};
const fiDias=(a,b)=>Math.round((new Date(a+'T12:00')-new Date(b+'T12:00'))/864e5);
const fiIdade=n=>{if(!n)return null;const d=new Date(n+'T12:00'),h=new Date();let a=h.getFullYear()-d.getFullYear();if(h<new Date(h.getFullYear(),d.getMonth(),d.getDate()))a--;return a};
const fiIni=n=>String(n||'?').trim().split(/\s+/).filter(Boolean).map((w,i,a)=>i===0||i===a.length-1?w[0]:'').join('').toUpperCase().slice(0,2);
const fiMes=d=>d?new Date(d+'T12:00').toLocaleDateString('pt-PT',{month:'short',year:'numeric'}).replace('.',''):'–';
const FIS=[['peso','Peso','kg',x=>x.peso,1,'peso'],['mg','Massa gorda','%',x=>x.mg,1,'mg'],['cintura','Cintura','cm',x=>x.cintura,1,'cintura'],['mm','Massa magra','kg',x=>x.mm,0,null],
  ['apt','Aptidão','/4',x=>x.testes&&x.testes.avg,0,null],['vo2','VO₂máx','ml/kg/min',x=>x.testes&&x.testes.vo2,0,null],['pas','Tensão sistólica','mmHg',x=>x.pas,1,null],['fcr','FC de repouso','bpm',x=>x.fcr,1,null]];
const fiCasa=(id,x)=>!!(x&&x.dist)&&(id==='peso'||id==='cintura'?distTem(id,x):id==='apt'||id==='vo2');
function fiRegs(k){return LIST.filter(x=>kNome(x.nome)===k).sort((a,b)=>a.data<b.data?-1:a.data>b.data?1:0)}
/* comparação honesta entre duas avaliações: mudança real, dentro do erro ou métodos diferentes */
function fiComp(s,a,b){const [id,,,g,inv,mk]=s,va=g(a),vb=g(b);if(va==null||vb==null)return null;
  if(fiCasa(id,a)!==fiCasa(id,b))return {d:va-vb,v:'nc',t:'Casa vs presencial: não se comparam'};
  if(id==='mg'&&!mesmoMet(a,b))return {d:va-vb,v:'nc',t:'Métodos diferentes'};
  const d=va-vb,z=mk&&MDC[mk];if(Math.abs(d)<.05)return {d,v:'eq',t:'Igual'};
  if(z&&Math.abs(d)<z.v)return {d,v:'erro',t:'Dentro do erro de medida'};
  return z?{d,v:(inv?d<0:d>0)?'bom':'mau',t:'Mudança real'}:{d,v:'var',t:d>0?'Subiu':'Desceu'}}
function fiSpark(s,R){const P=R.map(x=>({y:s[3](x),c:fiCasa(s[0],x)})).filter(p=>p.y!=null);if(P.length<2)return '';
  const v=P.map(p=>p.y),mn=Math.min(...v),mx=Math.max(...v),rg=mx-mn||1,W=96,H=28;
  const pt=(p,i)=>[(i/(P.length-1)*W).toFixed(1),(H-3-(p.y-mn)/rg*(H-6)).toFixed(1)];
  return `<svg class="fiSp" viewBox="0 0 ${W} ${H}" aria-hidden="true"><polyline points="${P.map((p,i)=>pt(p,i).join(',')).join(' ')}"/>${P.map((p,i)=>{const [x,y]=pt(p,i);return `<circle cx="${x}" cy="${y}" r="${i===P.length-1?2.6:1.6}" class="${p.c?'c':''}"/>`}).join('')}</svg>`}
/* o próximo passo: uma só ação, a mais importante, e até três avisos secundários */
function fiPassos(c,R){const u=R.at(-1),h=today(),L=[];const on=typeof modoCli==='function'&&modoCli(c.k,u)==='online';
  const Z=saudeResumo(R.map(x=>x.saude).filter(Boolean).reduce((a,s)=>({docs:[...a.docs,...(s.docs||[]).filter(d=>!a.docs.some(e=>e.id===d.id))]}),{docs:[]}));
  if(Z&&Z.apt&&Z.apt.aptidao==='não apto')L.push({lvl:'bad',t:'Indicação médica de “não apto”',x:`Desde ${dPT(Z.apt.data||Z.apt.importado)}. Não prescrever exercício sem nova autorização médica.`,a:['abrir','Abrir avaliação']});
  if(u.pq&&u.pq.some(Boolean)&&!u.pqAuth)L.push({lvl:'bad',t:'Triagem com respostas “Sim”',x:'O PAR-Q+ tem respostas “Sim” sem autorização médica registada. Pedir parecer antes de testes ou treino intenso.',a:['carta','Pedir parecer ao médico']});
  if(u.bp&&u.bp.urg)L.push({lvl:'bad',t:`Tensão ${u.pas}/${u.pad} mmHg na última avaliação`,x:'Valor que pede confirmação médica antes de esforço intenso.',a:['carta','Pedir parecer ao médico']});
  if(u.reav&&u.reav<h){const n=fiDias(h,u.reav);L.push({lvl:n>21?'bad':'warn',t:`Reavaliação em atraso há ${n} dia${n>1?'s':''}`,x:`Estava prevista para ${dPT(u.reav)}.${on?' Cliente online: envia o link para fazer em casa.':''}`,a:on?['dist','Enviar à distância']:['reav','Reavaliar agora']})}
  let sin=[];try{sin=pulsoSinais(c).S||[]}catch(e){}
  const acao=t=>{const a=ACAO&&ACAO[t];return a?String(a[1]||a).replace(/\s*\([^)]*\d{4}[^)]*\)/g,''):''};
  sin.filter(s=>s.lvl==='bad').forEach(s=>L.push({lvl:'warn',t:s.txt,x:acao(s.t)||'Vale a pena uma conversa curta esta semana.',a:['pulso','Enviar pulso']}));
  if(Z&&Z.rev&&Z.rev<h)L.push({lvl:'warn',t:'Revisão médica já passou',x:`Estava prevista para ${dPT(Z.rev)}. Perguntar se houve alterações.`,a:['abrir','Abrir avaliação']});
  if(u.reav&&u.reav>=h&&fiDias(u.reav,h)<=7){const n=fiDias(u.reav,h);L.push({lvl:'info',t:n?`Reavaliação daqui a ${n} dia${n>1?'s':''}`:'Reavaliação hoje',x:`${dPT(u.reav)}. ${on?'Podes enviar já o link à distância.':'Combina a hora com o cliente.'}`,a:on?['dist','Enviar à distância']:['reav','Reavaliar']})}
  sin.filter(s=>s.lvl!=='bad').forEach(s=>L.push({lvl:'info',t:s.txt,x:acao(s.t),a:['pulso','Enviar pulso']}));
  if(!u.reav)L.push({lvl:'info',t:'Sem reavaliação marcada',x:'Marca a próxima: 6 a 8 semanas costuma chegar para ver mudanças reais.',a:['reav','Reavaliar']});
  const ultP=(ENT&&ENT.env||[]).filter(z=>z.k===c.k&&!z.del).map(z=>z.enviado).sort().at(-1),dP=+PREF('lp-pulso','14');
  if(!L.length&&dP&&(!ultP||Date.now()-ultP>dP*864e5))L.push({lvl:'info',t:'Hora de um pulso',x:'Seis perguntas rápidas no telemóvel do cliente mostram como estão a correr as semanas entre avaliações.',a:['pulso','Enviar pulso']});
  if(!L.length)L.push({lvl:'ok',t:'Tudo em dia',x:u.reav?`Próxima reavaliação a ${dPT(u.reav)}.`:'Sem pendentes.',a:null});
  return {L,Z}}
function fiGrafico(s,R){const P=R.map(x=>({x,y:s[3](x),c:fiCasa(s[0],x)})).filter(p=>p.y!=null);
  if(!P.length)return '<p class="fiVz">Ainda não há valores desta medida.</p>';
  const W=Math.round(Math.max(320,Math.min(900,(innerWidth||900)-(innerWidth<600?66:120)))),H=W<520?220:250,L=44,Rr=16,T=18,B=34,t0=+new Date(P[0].x.data+'T12:00'),t1=+new Date(P.at(-1).x.data+'T12:00'),tr=t1-t0||1;
  const z=s[5]&&MDC[s[5]],v=P.map(p=>p.y),lo=Math.min(...v,z?P.at(-1).y-z.v:Infinity),hi=Math.max(...v,z?P.at(-1).y+z.v:-Infinity),pad=(hi-lo||1)*.12,y0=lo-pad,y1=hi+pad;
  const X=p=>P.length<2?L+(W-L-Rr)/2:L+(+new Date(p.x.data+'T12:00')-t0)/tr*(W-L-Rr),Y=y=>T+(1-(y-y0)/(y1-y0))*(H-T-B);
  const tk=[0,1,2,3].map(i=>y0+(y1-y0)*i/3),dec=s[0]==='apt'?1:Math.abs(y1-y0)<6?1:0;
  const linha=g=>{const Q=P.filter(p=>p.c===g);return Q.length>1?`<polyline class="${g?'lc':'lp'}" points="${Q.map(p=>X(p).toFixed(1)+','+Y(p.y).toFixed(1)).join(' ')}"/>`:''};
  const u=P.at(-1),band=z?`<rect class="fiBand" x="${L}" width="${W-L-Rr}" y="${Y(u.y+z.v).toFixed(1)}" height="${(Y(u.y-z.v)-Y(u.y+z.v)).toFixed(1)}"/>`:'';
  const lab=P.length<=8?P:P.filter((p,i)=>i===0||i===P.length-1||i%Math.ceil(P.length/6)===0);
  return `<svg class="fiCh" viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolução de ${esc(s[1])}">${band}
   ${tk.map(t=>`<line class="g" x1="${L}" x2="${W-Rr}" y1="${Y(t).toFixed(1)}" y2="${Y(t).toFixed(1)}"/><text class="ty" x="${L-8}" y="${(Y(t)+4).toFixed(1)}">${f1(t).replace(/,0$/,'')}</text>`).join('')}
   ${linha(false)}${linha(true)}
   ${P.map(p=>`<g class="pt${p.c?' c':''}" data-fi-l="${LIST.indexOf(p.x)}" tabindex="0"><circle cx="${X(p).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="5.5"/><title>${dPT(p.x.data)}: ${f1(p.y)} ${s[2]}${p.c?' (em casa)':''}</title></g>`).join('')}
   <text class="tv" x="${X(u).toFixed(1)}" y="${(Y(u.y)-12).toFixed(1)}">${f1(u.y)}</text>
   ${lab.map(p=>`<text class="tx" x="${X(p).toFixed(1)}" y="${H-10}">${new Date(p.x.data+'T12:00').toLocaleDateString('pt-PT',{day:'2-digit',month:'short'}).replace('.','')}</text>`).join('')}</svg>
   <p class="fiLeg">${z?`<span><i class="b"></i>Faixa do erro de medida (±${f1(z.v).replace(/,0$/,'')}${z.u}): dentro dela não é possível dizer que mudou.</span>`:''}${P.some(p=>p.c)?'<span><i class="c"></i>Medido pelo cliente em casa (só se compara com casa)</span>':''}<span>Toca num ponto para abrir essa avaliação.</span></p>`}
function fiFotos(R){const F=R.filter(x=>x.fotos&&Object.keys(x.fotos).length);if(!F.length)return '';const a=F[0],b=F.at(-1);
  const cards=POSES.map(([k,l])=>{const ia=a.fotos[k],ib=b.fotos[k];if(!ia&&!ib)return '';
    return `<div class="fiFo"><b>${l}</b>${ia&&ib&&a!==b?`<div class="sld" style="--p:50%"><img src="${blobURL(ia)}" alt="${l} em ${esc(dPT(a.data))}"><img class="sldB" src="${blobURL(ib)}" alt="${l} em ${esc(dPT(b.data))}"><span class="sldL">${esc(dPT(a.data))}</span><span class="sldR">${esc(dPT(b.data))}</span><i class="sldH"></i><input type="range" min="0" max="100" value="50" aria-label="Comparar ${l}"></div>`:`<div class="sld"><img src="${blobURL(ib||ia)}" alt="${l}"><span class="sldR">${esc(dPT((ib?b:a).data))}</span></div>`}</div>`}).join('');
  return cards?`<section class="fiC fiW" id="fiFotos"><h3>Fotos <small>${F.length>1?`primeira (${esc(dPT(a.data))}) e última (${esc(dPT(b.data))}): arrasta para comparar`:esc(dPT(a.data))}</small></h3><div class="fiFos">${cards}</div></section>`:''}
function fiTempo(c,R){const E=[];R.forEach(x=>E.push({d:x.data,ic:x.dist?'⌂':'◆',t:x.dist?'Avaliação à distância':x.origem==='pc'?'Avaliação na Premium Coach':'Avaliação presencial',s:[x.peso!=null?f1(x.peso)+' kg':'',x.mg!=null?f1(x.mg)+'% MG':'',x.testes&&x.testes.lab?'aptidão '+x.testes.lab.toLowerCase():''].filter(Boolean).join(' · '),l:LIST.indexOf(x)}));
  const docs=new Map();R.forEach(x=>(x.saude&&x.saude.docs||[]).forEach(d=>docs.set(d.id,d)));docs.forEach(d=>E.push({d:d.data||d.importado,ic:'✚',t:'Documento de saúde: '+(d.tipo||'documento'),s:d.autor||''}));
  if(ENT){(ENT.env||[]).filter(z=>z.k===c.k&&!z.del).forEach(z=>E.push({d:new Date(z.enviado).toISOString().slice(0,10),ic:'↗',t:'Pulso enviado',s:z.resp?'respondido':Date.parse(z.expira)<Date.now()?'sem resposta':'à espera'}));
    (ENT.resp||[]).filter(z=>z.k===c.k&&!z.del).forEach(z=>{const b=bemEstar(z);E.push({d:z.data,ic:'♥',t:'Respondeu ao pulso',s:[b!=null?'bem-estar '+f1(b)+'/5':'',z.conf!=null?'confiança '+z.conf+'/10':'',z.dor>=4?'':z.dorTxt?'dor: '+z.dorTxt:''].filter(Boolean).join(' · '),n:z.nota})});
    (ENT.acomp||[]).filter(z=>z.k===c.k&&!z.del).forEach(z=>{const Z=acompAnalise(z,c),p=z.ac&&z.ac.pl||{};E.push({d:z.data,ic:'☰',t:'Acompanhamento em casa',s:[p.prev?`${p.feitos} de ${p.prev} treinos/semana`:'',Z.bem!=null?'bem-estar '+f1(Z.bem)+'/5':'',Z.S.length?Z.S.length+' a rever':'tudo bem'].filter(Boolean).join(' · '),n:z.ac&&z.ac.nota,a:z.id})});
    (ENT.med||[]).filter(z=>z.k===c.k&&!z.del).forEach(z=>E.push({d:new Date(z.resp||z.enviado).toISOString().slice(0,10),ic:'✉',t:z.parecer?'Parecer médico recebido':'Pedido de parecer ao médico',s:z.parecer?({apto:'Apto',restr:'Apto com restrições',nao:'Não apto',consulta:'Pede consulta'}[z.parecer]||z.parecer):''}))}
  E.sort((a,b)=>a.d<b.d?1:-1);
  return `<ol class="fiTl">${E.slice(0,40).map(e=>`<li${e.l!=null?` data-fi-l="${e.l}" tabindex="0"`:e.a?` data-fi-ac="${e.a}" tabindex="0"`:''}><i>${e.ic}</i><div><b>${esc(e.t)}</b>${e.s?`<span>${esc(e.s)}</span>`:''}${e.n?`<q>${esc(e.n)}</q>`:''}</div><time>${esc(dPT(e.d))}</time></li>`).join('')}</ol>`}
async function abrirFicha(nome){if(cofreBloqueado())return;const k=kNome(nome),R=fiRegs(k);if(!R.length)return;try{await entLer()}catch(e){}
  FI.k=k;const u=R.at(-1),p0=R[0],c={k,x:u,nome:u.nome,pn:String(u.nome).split(/\s+/)[0]},id=fiIdade(u.nasc),{L,Z}=fiPassos(c,R),on=typeof modoCli==='function'?modoCli(k,u):'pres';
  const est=!u.reav?'sem':u.reav<today()?'atr':fiDias(u.reav,today())<=7?'sem7':'ok',ESTT={atr:'Reavaliação em atraso',sem7:'Reavaliação esta semana',ok:'Em dia',sem:'Sem data'};
  const tel=String(u.tel||'').replace(/\D/g,'').replace(/^(9\d{8})$/,'351$1'),cA=u.campos||{};
  const kpi=FIS.slice(0,4).concat([FIS[5]]).filter(s=>R.some(x=>s[3](x)!=null)).slice(0,4).map(s=>{const V=R.filter(x=>s[3](x)!=null),a=V.at(-1),M=V.filter(x=>fiCasa(s[0],x)===fiCasa(s[0],a)),b=M.at(-2),cmp=b?fiComp(s,a,b):null,tot=M.length>2?fiComp(s,a,M[0]):null,val=s[3](a),un=s[0]==='mg'?'pp':s[2],casa=fiCasa(s[0],a);
    return `<button type="button" class="fiK ${FI.ser===s[0]?'on':''}" data-fi-s="${s[0]}"><small>${esc(s[1])}</small><b>${s[0]==='apt'?f1(val):f1(val)}<em>${s[2]}</em></b>
     ${cmp?`<span class="fiD ${cmp.v}">${cmp.d>0?'+':''}${f1(cmp.d)} ${un} <u>${esc(cmp.t)}${casa?' · em casa':''}</u></span>`:`<span class="fiD eq"><u>${casa?'Primeira medição em casa':'Primeira medição'}</u></span>`}${tot?`<span class="fiT">Desde ${esc(dPT(M[0].data))}: ${tot.d>0?'+':''}${f1(tot.d)} ${un}</span>`:''}${fiSpark(s,R)}</button>`}).join('');
  const p1=L[0],resto=L.slice(1,4);
  const pq=u.pq&&u.pq.some(Boolean),dor=cA.ad_dor,DORT={nada:'Sem dores',leve:'Dor leve',mod:'Dor moderada',forte:'Dor forte'};
  let sin=[],P=[];try{sin=pulsoSinais(c).S||[];P=(ENT.resp||[]).filter(z=>z.k===k&&!z.del).sort((a,b)=>a.data<b.data?-1:1)}catch(e){}
  const up=P.at(-1),barra=(l,v,m)=>v==null?'':`<div class="fiBar"><span>${l}</span><i style="--v:${Math.max(0,Math.min(1,v/m))}"></i><b>${v}/${m}</b></div>`;
  let ps=null;try{ps=posSnap(u)}catch(e){}
  const cons=u.cons||{},CONS=[['dados','Tratamento de dados de saúde'],['verdade','Declaração de veracidade'],['partilha','Partilha com profissionais de saúde'],['fotos','Fotografias de progresso'],['sup','Sugestões de suplementação']];
  const html=`<div class="fiTop"><button type="button" class="fiX" data-fi-x>‹ Clientes</button><span class="fiTn">${esc(u.nome)}</span><button type="button" class="fiMais" data-fi-a="menu" aria-label="Mais ações">⋯</button></div>
  <div class="fiIn">
   <header class="fiHero"><div class="fiAv st-${est}"><span>${esc(fiIni(u.nome))}</span></div>
    <div class="fiId"><h2 id="fiN">${esc(u.nome)}</h2><p>${[id!=null?id+' anos':'',u.sexo==='f'?'Mulher':u.sexo==='m'?'Homem':'',u.obj||''].filter(Boolean).map(esc).join(' · ')}</p>
     <div class="fiChips"><button type="button" class="fiChip ${on}" data-fi-a="modo" title="Tocar para mudar">${on==='online'?'Online':'Presencial'}</button><span class="fiChip">Cliente desde ${esc(fiMes(p0.data))}</span><span class="fiChip">${R.length} avaliaç${R.length>1?'ões':'ão'}</span><span class="fiChip st-${est}">${ESTT[est]}${u.reav?' · '+esc(dPT(u.reav)):''}</span></div></div>
    <div class="fiCt">${tel?`<a href="https://wa.me/${tel}" target="_blank" rel="noopener" class="fiWa">WhatsApp</a>`:''}${u.email?`<a href="mailto:${esc(u.email)}">Email</a>`:''}</div></header>
   ${(()=>{try{return ecHTML(R,kpi)}catch(e){console.warn('estúdio corporal',e);return ''}})()||(kpi?`<section class="fiKs" aria-label="Números principais">${kpi}</section>`:'')}${(()=>{try{return ecFortesHTML(u)}catch(e){console.warn('pontos fortes',e);return ''}})()}${(()=>{try{return mulFichaHTML(R)}catch(e){console.warn('ciclo',e);return ''}})()}
   <section class="fiNext ${p1.lvl}"><div><small>Próximo passo</small><h3>${esc(p1.t)}</h3><p>${esc(p1.x)}</p></div>${p1.a?`<button type="button" class="pri" data-fi-a="${p1.a[0]}">${esc(p1.a[1])}</button>`:''}</section>
   ${resto.length?`<ul class="fiAt">${resto.map(a=>`<li class="${a.lvl}"><span><b>${esc(a.t)}</b>${a.x?' '+esc(a.x):''}</span>${a.a?`<button type="button" data-fi-a="${a.a[0]}">${esc(a.a[1])}</button>`:''}</li>`).join('')}</ul>`:''}
   <div class="fiG">
    <section class="fiC fiW" id="fiEvo"><h3>Evolução</h3><div class="fiSs" role="tablist">${FIS.filter(s=>R.some(x=>s[3](x)!=null)).map(s=>`<button type="button" role="tab" data-fi-s="${s[0]}" aria-selected="${FI.ser===s[0]}">${esc(s[1])}</button>`).join('')}</div><div id="fiChW">${fiGrafico(FIS.find(s=>s[0]===FI.ser)||FIS[0],R)}</div></section>
    ${fiFotos(R)}
    <section class="fiC" id="fiSau"><h3>Saúde</h3>
     <dl class="fiDl"><div><dt>PAR-Q+</dt><dd class="${pq?u.pqAuth?'warn':'bad':'ok'}">${pq?u.pqAuth?'“Sim” com autorização médica':'“Sim” sem autorização médica':'Tudo “Não”'}</dd></div>
      ${u.pas?`<div><dt>Tensão arterial</dt><dd class="${u.bp&&u.bp.dot||''}">${u.pas}/${u.pad} mmHg${u.bp&&u.bp.lab?' · '+esc(u.bp.lab):''}</dd></div>`:''}${u.fcr?`<div><dt>FC de repouso</dt><dd>${u.fcr} bpm</dd></div>`:''}
      ${dor?`<div><dt>Dores</dt><dd class="${dor==='nada'?'ok':dor==='forte'?'bad':'warn'}">${esc(DORT[dor]||dor)}${cA.ad_dorN?' · '+esc(cA.ad_dorN):''}</dd></div>`:''}
      ${Z&&Z.apt?`<div><dt>Parecer médico</dt><dd class="${Z.apt.aptidao==='apto'?'ok':Z.apt.aptidao==='não apto'?'bad':'warn'}">${esc(Z.apt.aptidao)} · ${esc(dPT(Z.apt.data||Z.apt.importado))}</dd></div>`:''}
      ${Z&&Z.diag.length?`<div><dt>Condições</dt><dd>${Z.diag.map(d=>esc(d.t)).join(', ')}</dd></div>`:''}${Z&&Z.med.length?`<div><dt>Medicação</dt><dd>${Z.med.map(d=>esc(d.t)).join(', ')}</dd></div>`:''}
      ${Z&&Z.rest.length?`<div><dt>Restrições</dt><dd>${Z.rest.map(d=>esc(d.t)).join(', ')}</dd></div>`:''}${Z&&Z.alerg.length?`<div><dt>Alergias</dt><dd>${Z.alerg.map(d=>esc(d.t)).join(', ')}</dd></div>`:''}</dl>
     <p class="fiNota">Só o que foi respondido ou está escrito nos documentos. Nada aqui é diagnóstico.</p></section>
    <section class="fiC" id="fiPul"><h3>Entre avaliações <small>pulso</small></h3>
     ${up?`<p class="fiSub">Última resposta: ${esc(dPT(up.data))}</p>${barra('Energia',up.en,5)}${barra('Sono',up.so,5)}${barra('Stress (5 = calmo)',up.st,5)}${barra('Sem dores',up.dor,5)}${up.hab!=null?barra('Hábito combinado',up.hab,3):''}${barra('Confiança',up.conf,10)}${up.nota?`<q class="fiQ">${esc(up.nota)}</q>`:''}`:'<p class="fiVz">Ainda sem respostas ao pulso. Seis perguntas no telemóvel, cerca de 20 segundos.</p>'}
     ${sin.length?`<ul class="fiSin">${sin.map(s=>`<li class="${s.lvl}">${esc(s.txt)}</li>`).join('')}</ul>`:''}
     ${cliHabFi(FI.k)}
     ${u.adesao&&u.adesao.nivel?`<p class="fiSub">Perfil de adesão: <b>${esc(u.adesao.nivel)}</b>${u.adesao.M&&u.adesao.M.length?' · '+u.adesao.M.map(esc).join(', '):''}</p>`:''}
     ${(()=>{const z=(ENT&&ENT.acomp||[]).filter(q=>q.k===FI.k&&!q.del).sort((a,b)=>a.data<b.data?1:-1)[0];return z?`<p class="fiSub">Último acompanhamento em casa: <button type="button" class="fiLnk" data-fi-ac="${z.id}">${esc(dPT(z.data))}</button></p>`:''})()}
     <button type="button" class="fiLnk" data-fi-a="pulso">Enviar pulso agora</button><button type="button" class="fiLnk" data-fi-a="acomp">Enviar acompanhamento em casa (5 min)</button></section>
    <section class="fiC" id="fiPla"><h3>Plano e metas</h3>
     ${(u.metas||[]).length?`<h4>Metas</h4><ul class="fiUl">${u.metas.map(m=>`<li>${esc(m)}</li>`).join('')}</ul>`:''}
     ${(u.prio||[]).length?`<h4>Prioridades do treino</h4><ul class="fiUl">${u.prio.slice(0,4).map(m=>`<li>${esc(m)}</li>`).join('')}</ul>`:''}
     ${ps&&ps.A.length?`<h4>Postura (confirmada por ti)</h4><ul class="fiUl">${ps.A.map(a=>`<li><b>${esc(a.nome)}</b>${a.dir?' '+esc(a.dir):''}: ${esc(a.txt.toLowerCase())}</li>`).join('')}</ul>${ps.foco.length?`<p class="fiSub">Correção: ${ps.foco.map(f=>esc(f.foco)+' ('+f.ex.map(esc).join(', ')+')').join(' · ')}</p>`:''}`:ps&&ps.ok?'<p class="fiSub">Postura: sem assimetrias relevantes.</p>':''}
     ${!(u.metas||[]).length&&!(u.prio||[]).length&&!ps?'<p class="fiVz">Ainda sem plano nesta avaliação.</p>':''}
     <button type="button" class="fiLnk" data-fi-a="plano">Abrir o plano de treino</button></section>
    <section class="fiC" id="fiRg"><h3>Dados e consentimento</h3><ul class="fiCs">${CONS.map(([k,l])=>`<li class="${cons[k]?'ok':''}"><i>${cons[k]?'✓':'–'}</i>${l}</li>`).join('')}</ul>
     <p class="fiSub">${u.assin?'Assinatura recolhida':u.consPC?'Confirmado presencialmente por ti':'Sem assinatura'} · última avaliação ${esc(dPT(u.data))}${foraPrazo(u.data)?' · <b class="bad">fora do prazo de conservação</b>':''}</p>
     <button type="button" class="fiLnk" data-fi-a="rgpd">Exportar ou apagar os dados (RGPD)</button></section>
    <section class="fiC fiW" id="fiTl"><h3>Linha do tempo</h3>${fiTempo(c,R)}</section>
   </div></div>
  <nav class="fiDock" aria-label="Ações"><button type="button" class="pri" data-fi-a="${on==='online'?'dist':'reav'}">${on==='online'?'À distância':'Reavaliar'}</button><button type="button" data-fi-a="${on==='online'?'reav':'dist'}">${on==='online'?'Reavaliar':'À distância'}</button><button type="button" data-fi-a="pdf">PDF cliente</button><button type="button" data-fi-a="link" class="fiDx">Link cliente</button><button type="button" data-fi-a="abrir" class="fiDx">Abrir</button><button type="button" data-fi-a="menu" class="fiDm" aria-label="Mais ações">⋯</button></nav>`;
  let w=$('ficha');if(!w){w=document.createElement('div');w.id='ficha';w.className='fi';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-labelledby','fiN');w.hidden=true;document.body.appendChild(w);fiEventos(w)}
  const novo=w.hidden;w.innerHTML=html;w.hidden=false;document.body.classList.add('fiOn');if(novo)w.scrollTop=0;try{ecMontar(R)}catch(e){console.warn(e)}acesso('Abriu a ficha do cliente',u.nome);
  if(novo)setTimeout(()=>{const b=w.querySelector('.fiX');b&&b.focus({preventScroll:true})},50)}
function fecharFicha(){const w=$('ficha');if(w){w.hidden=true;w.innerHTML=''}document.body.classList.remove('fiOn');FI.k=null}
function fiEventos(w){w.addEventListener('input',e=>{if(e.target.type==='range'&&e.target.closest('.sld')){e.target.closest('.sld').style.setProperty('--p',e.target.value+'%')}});
  w.addEventListener('scroll',()=>w.classList.toggle('rol',w.scrollTop>90),{passive:true});
  w.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-fi-l]')){e.preventDefault();e.target.click()}});
  w.addEventListener('click',async e=>{if(e.target.closest('[data-fi-x]')){fecharFicha();return}
    const R=fiRegs(FI.k),u=R.at(-1);if(!u)return;
    const s=e.target.closest('[data-fi-s]');if(s){FI.ser=s.dataset.fiS;$('fiChW').innerHTML=fiGrafico(FIS.find(z=>z[0]===FI.ser),R);w.querySelectorAll('[data-fi-s]').forEach(b=>{b.classList.toggle('on',b.dataset.fiS===FI.ser);if(b.hasAttribute('aria-selected'))b.setAttribute('aria-selected',b.dataset.fiS===FI.ser)});if(s.classList.contains('fiK'))$('fiEvo').scrollIntoView({behavior:'smooth',block:'start'});return}
    const l=e.target.closest('[data-fi-l]');if(l&&+l.dataset.fiL>=0){const x=LIST[+l.dataset.fiL];fecharFicha();abrirRegisto(x);say('Avaliação aberta.');scrollTo({top:0});return}
    const a=e.target.closest('[data-fi-a]');if(!a)return;const c={k:FI.k,x:u,nome:u.nome,pn:String(u.nome).split(/\s+/)[0]};
    switch(a.dataset.fiA){
      case 'reav':fecharFicha();reavaliar(u);break;
      case 'dist':distNovo(u.nome);break;
      case 'pulso':pulsoEnviar(c);break;
      case 'acomp':acompNovo(u.nome);break;
      case 'pdf':gerarPDFCliente(u);break;
      case 'link':partilhar(u);break;
      case 'rgpd':abrirRGPD(u.nome);break;
      case 'abrir':fecharFicha();abrirRegisto(u);say('Avaliação aberta.');scrollTo({top:0});break;
      case 'plano':fecharFicha();abrirRegisto(u);setTimeout(()=>{try{$('bPlano').click()}catch(er){}},150);break;
      case 'carta':fecharFicha();abrirRegisto(u);setTimeout(()=>{try{abrirCarta()}catch(er){say('Abre a avaliação e usa “Pedir parecer ao médico”.')}},150);break;
      case 'modo':await modoCliDef(FI.k,modoCli(FI.k,u)==='online'?'pres':'online');abrirFicha(u.nome);break;
      case 'menu':fiMenu(u);break}})}
function fiMenu(u){$('setBox').innerHTML=`<span class="lvl">FICHA DO CLIENTE</span><h3 id="setT">${esc(u.nome)}</h3><div class="fiMn">
  <button type="button" data-fm="abrir">Abrir a última avaliação</button><button type="button" data-fm="link">Link privado para o cliente</button><button type="button" data-fm="pdfm">PDF médico (técnico)</button><button type="button" data-fm="drive">Guardar na Drive</button><button type="button" data-fm="email">Enviar por email</button><button type="button" data-fm="pc">Enviar para a Premium Coach</button><button type="button" data-fm="carta">Pedir parecer ao médico</button></div><div class="mbtns"><button class="pri" data-x>Fechar</button></div>`;$('setModal').classList.add('on');
  $('setBox').querySelector('.fiMn').onclick=e=>{const b=e.target.closest('[data-fm]');if(!b)return;$('setModal').classList.remove('on');
    ({abrir:()=>{fecharFicha();abrirRegisto(u);say('Avaliação aberta.');scrollTo({top:0})},link:()=>partilhar(u),pdfm:()=>gerarPDF(u),drive:()=>paraDrive(u,b),email:()=>porEmail(u),pc:()=>paraPC(u),carta:()=>{fecharFicha();abrirRegisto(u);setTimeout(()=>{try{abrirCarta()}catch(er){}},150)}})[b.dataset.fm]()}}
/* entradas: o nome do cliente em Clientes e nas reavaliações, e o botão “Ficha” em cada cartão */
const _hist46=hist;hist=function(){_hist46.apply(this,arguments);document.querySelectorAll('#hist section.hc>header').forEach(h=>{if(h.querySelector('.fiAbre'))return;const b=h.querySelector('b'),r=h.querySelector('[data-r]');if(!b||!r)return;const x=LIST[+r.dataset.r];if(!x)return;
  b.outerHTML=`<button type="button" class="fiNome" data-ficha="${esc(x.nome)}">${esc(x.nome)}</button>`;r.insertAdjacentHTML('beforebegin',`<button type="button" class="fiAbre" data-ficha="${esc(x.nome)}">Ficha</button>`)})};
document.addEventListener('click',e=>{const b=e.target.closest('[data-ficha]');if(b){e.preventDefault();abrirFicha(b.dataset.ficha)}});
addEventListener('lp-lock',fecharFicha);
addEventListener('resize',()=>{clearTimeout(FI.rt);FI.rt=setTimeout(()=>{const w=$('fiChW');if(w&&FI.k){const R=fiRegs(FI.k);w.innerHTML=fiGrafico(FIS.find(z=>z[0]===FI.ser)||FIS[0],R)}},200)});
