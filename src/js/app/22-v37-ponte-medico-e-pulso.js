/* v37: entre avaliações — ponte com o médico e pulso do cliente.
   Tudo passa pelos convites de uso único da pré-avaliação: o que o médico e o cliente veem vai encriptado com uma chave
   que só existe no link (depois do “#”), e o que respondem é encriptado com a chave pública do treinador. */
let ENT=null;
async function entLer(){const V=window.__lpV;if(ENT)return ENT;ENT=(V&&V.aberto()?await V.ler('entre'):null)||{};['env','resp','med','tag','acomp','pt','cli'].forEach(k=>ENT[k]=ENT[k]||[]);return ENT}
async function entGravar(sync){const V=window.__lpV;if(!V||!V.aberto()||!ENT)return;ENT.pend=1;await V.gravar('entre',ENT);try{entUI()}catch(e){}if(sync)agendarSync()}
async function entSync(){const V=window.__lpV;await entLer();let r=await sbReq('/rest/v1/registos?select=cifra&id=eq.__entre');if(!r.ok)return;const q=await r.json();let mud=false;
  if(q[0]&&q[0].cifra){try{const N=await V.dec(q[0].cifra);for(const k of ['env','resp','med','tag','acomp','pt','cli']){const m=new Map(ENT[k].map(x=>[x.id,x]));
      for(const x of N[k]||[]){const a=m.get(x.id);if(!a||(x.upd||0)>(a.upd||0)){m.set(x.id,x);mud=true}}ENT[k]=[...m.values()]}}catch(e){}}
  if(mud)await V.gravar('entre',ENT);
  if(!q[0]||ENT.pend||mud){const env={...ENT};delete env.pend;r=await sbReq('/rest/v1/registos?on_conflict=owner,id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify([{owner:SB.s.uid,id:'__entre',tipo:'dados',cifra:await V.enc(env)}])});
    if(r.ok&&ENT.pend){delete ENT.pend;await V.gravar('entre',ENT)}}
  if(mud)try{entUI()}catch(e){}}
// chave simétrica que viaja no link: o servidor guarda só texto cifrado
async function linkCifra(obj){const raw=crypto.getRandomValues(new Uint8Array(32)),k=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt']),iv=crypto.getRandomValues(new Uint8Array(12));
  const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(JSON.stringify(obj)));return {chave:b64u(raw),c:b64u(iv)+'.'+b64u(ct)}}
async function novoConvite(tipo,dados,dias){const pk=await preChave(true),token=rndU(24),exp=new Date(Date.now()+dias*864e5).toISOString();
  const L=await linkCifra({...dados,tok:token});
  const r=await sbReq('/rest/v1/convites',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify([{owner:SB.s.uid,token,pub:pk.pub,info:{tipo,c:L.c},expira:exp}])});
  if(!r.ok){say('Não foi possível criar o link ('+r.status+').');return null}if(SBD.prechave)sincronizar();return {token,exp,link:baseCli()+'#'+tipo+'='+token+'.'+L.chave}}

/* ---------- clientes acompanhados ---------- */
const kNome=s=>String(s||'').toLowerCase();
function clientesAtivos(){const G=new Map();LIST.forEach(x=>{if(x.origem==='pc')return;const k=kNome(x.nome),c=G.get(k);if(!c||x.data>c.data)G.set(k,x)});
  const lim=addDays(today(),-183);return [...G.entries()].filter(([,x])=>x.data>=lim||(x.reav&&x.reav>=today())).map(([k,x])=>({k,x,nome:x.nome,pn:String(x.nome).split(/\s+/)[0]}))}
const PDIAS=()=>+PREF('lp-pulso','14');
const mediaN=a=>{const v=a.filter(z=>z!=null&&isFinite(z));return v.length?v.reduce((s,z)=>s+z,0)/v.length:null};
const bemEstar=z=>mediaN([z.en,z.so,z.st,z.dor]);

/* sinais de risco de abandono: regras simples e explicáveis, não uma “probabilidade” */
const ACAO={
  conf:['Confiança baixa','Conversa curta esta semana: pergunta o que está a tornar o treino difícil e combina uma meta pequena, quase garantida, para as próximas 2 semanas. Pequenas vitórias aumentam a autoeficácia, um dos melhores preditores de manter o exercício (Bandura, 1997; McAuley & Blissmer, 2000).','Olá {n}! Vi a tua resposta. Queres conversar 10 minutos esta semana? Quero ajustar o plano ao que te está a custar mais.'],
  hab:['Hábito falhado','Torna o hábito mais pequeno e liga-o a um momento fixo do dia: “quando [situação], faço [ação]”. Os planos “se–então” aumentam claramente a probabilidade de cumprir (meta-análise de Gollwitzer & Sheeran, 2006).','Olá {n}! O hábito que combinámos está difícil de encaixar? Vamos torná-lo mais simples. Que momento do teu dia é mais fácil?'],
  bem:['Bem-estar em baixo','Energia, sono ou stress pior do que o habitual: baixa o volume ou a intensidade esta semana e pergunta pelo sono e pelo trabalho. Questionários curtos de bem-estar detetam a fadiga antes de o desempenho cair (Hooper & Mackinnon, 1995; Saw et al., 2016).','Olá {n}! Pelas tuas respostas, esta semana está pesada. Vou ajustar o treino para te ajudar a recuperar. Como está o sono?'],
  dor:['Dor referida','Pergunta onde dói, desde quando e em que movimentos. Adapta ou troca os exercícios que provocam dor. Se durar mais de 2 semanas, piorar ou acordar o cliente à noite, encaminha para o médico ou fisioterapeuta.','Olá {n}! Disseste que tens dores. Onde é, e desde quando? Quero adaptar o próximo treino.'],
  sem:['Sem resposta','Envia uma mensagem pessoal, escrita por ti, sem pedir nada: perguntar como está a pessoa pesa mais do que um lembrete. O afastamento silencioso costuma anteceder o abandono.','Olá {n}! Há algum tempo que não falamos. Está tudo bem contigo?'],
  saude:['Mudança de saúde','Fala com o cliente antes do próximo treino. Com sintomas cardiovasculares (dor no peito, desmaio, falta de ar anormal) ou um diagnóstico novo de coração ou tensão, não aumentes a intensidade e pede parecer médico: o PAR-Q+ manda repetir a triagem sempre que a saúde muda (Warburton et al., PAR-Q+).','Olá {n}! Vi o que me contaste sobre a tua saúde. Podemos falar hoje, antes do próximo treino?'],
  ade:['Adesão baixa','Ajusta o plano aos dias e ao tempo que o cliente diz ter, e trata a principal barreira que referiu. Um plano mais curto que se cumpre vale mais do que um ideal que se falha: a dose que conta é a que é feita.','Olá {n}! Vi que as últimas semanas foram difíceis de encaixar. Vou ajustar o plano aos dias que me disseste. Pode ser?'],
  reav:['Reavaliação em atraso','Marca a reavaliação: ver progresso com números é dos reforços mais fortes para continuar.','Olá {n}! Já está na hora da tua reavaliação. Que dia te dá jeito?']};
function pulsoSinais(c){const P=ENT.resp.filter(z=>z.k===c.k&&!z.del).sort((a,b)=>a.data<b.data?-1:1),E=ENT.env.filter(z=>z.k===c.k&&!z.del).sort((a,b)=>a.enviado-b.enviado),u=P.at(-1),S=[];
  let falhas=0;for(const e of [...E].reverse()){if(e.resp)break;if(Date.parse(e.expira)<Date.now())falhas++}
  if(falhas)S.push({t:'sem',lvl:falhas>=2?'bad':'warn',txt:falhas>=2?`Não respondeu aos ${falhas} últimos pulsos`:'Não respondeu ao último pulso'});
  if(u&&u.data>=addDays(today(),-30)){
    if(u.conf!=null&&u.conf<=6)S.push({t:'conf',lvl:u.conf<=4?'bad':'warn',txt:`Confiança para continuar: ${u.conf}/10`});
    if(u.hab===0){const a=P.at(-2);S.push({t:'hab',lvl:a&&a.hab!=null&&a.hab<=1?'bad':'warn',txt:'Hábito combinado: quase nunca'})}
    const wb=bemEstar(u),base=mediaN(P.slice(-5,-1).map(bemEstar));
    if(wb!=null&&wb<=2.5)S.push({t:'bem',lvl:wb<=2?'bad':'warn',txt:`Bem-estar baixo (${f1(wb)} em 5)`});
    else if(wb!=null&&base!=null&&P.length>=3&&base-wb>=1)S.push({t:'bem',lvl:'warn',txt:`Bem-estar a descer (${f1(base)} → ${f1(wb)})`});
    if(u.dor!=null&&u.dor<=2)S.push({t:'dor',lvl:'warn',txt:'Dores'+(u.dorTxt?': '+u.dorTxt:'')})}
  if(c.x.reav&&c.x.reav<addDays(today(),-14))S.push({t:'reav',lvl:'warn',txt:`Reavaliação atrasada desde ${dPT(c.x.reav)}`});
  if(typeof acompSinais==='function')acompSinais(c,S);
  const ord={bad:0,warn:1};S.sort((a,b)=>ord[a.lvl]-ord[b.lvl]);return {P,E,u,S}}
function pulsoDevido(c,Z){const d=PDIAS();if(!d)return false;const ult=Math.max(Date.parse(c.x.data+'T12:00')||0,...Z.E.map(e=>e.enviado),...Z.P.map(p=>Date.parse(p.data+'T12:00')||0),...(ENT.acomp||[]).filter(z=>z.k===c.k&&!z.del).map(z=>Date.parse(z.data+'T12:00')||0));
  const pend=Z.E.some(e=>!e.resp&&Date.parse(e.expira)>Date.now());return !pend&&Date.now()-ult>=d*864e5}

/* ---------- painel “Entre avaliações” (Clientes) ---------- */
async function entUI(){let w=$('entWrap');if(!w){const p=$('preWrap');if(!p)return;p.insertAdjacentHTML('afterend','<div id="entWrap" class="preW entW" hidden></div>');w=$('entWrap')}
  w.hidden=!SB.disponivel()||cofreBloqueado();if(w.hidden)return;await entLer();const C=clientesAtivos(),d=PDIAS();
  const Z=C.map(c=>({c,...pulsoSinais(c)})),aten=Z.filter(z=>z.S.length).sort((a,b)=>(a.S[0].lvl==='bad'?0:1)-(b.S[0].lvl==='bad'?0:1)||b.S.length-a.S.length),dev=Z.filter(z=>pulsoDevido(z.c,z));
  const r30=ENT.resp.filter(z=>!z.del&&z.data>=addDays(today(),-30)).length,e30=ENT.env.filter(z=>!z.del&&z.enviado>=Date.now()-30*864e5).length;
  const medP=ENT.med.filter(m=>!m.del&&!m.resp&&Date.parse(m.expira)>Date.now()),medR=ENT.med.filter(m=>!m.del&&m.resp&&m.resp>=Date.now()-30*864e5);
  const PAR={apto:'apto',restr:'apto com restrições',nao:'não apto de momento',consulta:'quer ver o utente em consulta'};
  w.innerHTML=`<div class="preH"><h3>Entre avaliações</h3><span class="entCfg">${d?`Pulso a cada ${d} dias`:'Pulso desligado'}${e30?` · ${r30} de ${e30} responderam (30 dias)`:''} <button type="button" data-ent="cfg">Mudar</button></span></div>
  ${!C.length?'<p class="rgN" style="margin:0">Quando tiveres clientes avaliados nos últimos 6 meses, aparecem aqui: o pulso entre avaliações e os sinais de quem precisa de atenção.</p>':''}
  ${aten.length?`<h4 class="entT">Precisam de atenção</h4>${aten.map(z=>{const s=z.S[0],a=ACAO[s.t];return `<div class="entC ${s.lvl}"><div class="entN"><b>${esc(z.c.nome)}</b><div class="entS">${z.S.map(x=>`<span class="${x.lvl}">${esc(x.txt)}</span>`).join('')}</div><p><b>${a[0]}:</b> ${a[1]}</p></div>
    <div class="entB">${z.c.x.tel?`<a class="btnL" target="_blank" rel="noopener" href="https://wa.me/${String(z.c.x.tel).replace(/\D/g,'').replace(/^(9\d{8})$/,'351$1')}?text=${encodeURIComponent(a[2].replace('{n}',z.c.pn))}">Mensagem</a>`:''}${z.S.some(x=>x.t==='dor')?`<button type="button" data-dor="${esc(z.c.nome)}">Semáforo da dor</button>`:''}${z.P.length?`<button type="button" data-ent="hist" data-k="${esc(z.c.k)}">Pulsos</button>`:''}<button type="button" data-ent="ok" data-k="${esc(z.c.k)}" title="Já tratei: esconde até haver um sinal novo">Tratado</button></div></div>`}).join('')}`:C.length?'<p class="entOk">Sem sinais de alerta nos clientes acompanhados.</p>':''}
  ${d&&dev.length?`<h4 class="entT">Pulso a enviar <small>(${dev.length})</small></h4><div class="entD">${dev.map(z=>`<span><b>${esc(z.c.nome)}</b><button type="button" data-ent="env" data-k="${esc(z.c.k)}">Enviar pulso</button></span>`).join('')}</div>`:''}
  ${medP.length||medR.length?`<h4 class="entT">Pareceres médicos</h4>${medP.map(m=>`<div class="preC"><p><b>${esc(m.nome)}</b><small>Pedido a ${esc(dPT(new Date(m.enviado).toISOString().slice(0,10)))} · à espera do médico até ${esc(dPT(m.expira.slice(0,10)))}</small></p></div>`).join('')}${medR.map(m=>`<div class="preC"><p><b>${esc(m.nome)}</b><small>Parecer recebido a ${esc(dPT(new Date(m.resp).toISOString().slice(0,10)))}: <b class="${m.parecer==='apto'?'ok':m.parecer==='nao'?'bad':'warn'}">${esc(PAR[m.parecer]||'')}</b>. Está na ficha de saúde.</small></p></div>`).join('')}`:''}`}
$('vCli').addEventListener('click',async e=>{const b=e.target.closest('[data-ent]');if(!b)return;const a=b.dataset.ent,k=b.dataset.k;await entLer();
  if(a==='cfg'){abrirDef();setTimeout(()=>{const s=document.querySelector('[data-k="lp-pulso"]');if(s)s.focus()},50);return}
  const c=clientesAtivos().find(z=>z.k===k);if(!c)return;
  if(a==='env')pulsoEnviar(c);
  if(a==='hist')pulsoHist(c);
  if(a==='ok'){const Z=pulsoSinais(c);ENT.ok=ENT.ok||{};ENT.ok[k]=Z.S.map(s=>s.t+s.txt).join('|');await entGravar(true)}});
// “Tratado”: esconde os mesmos sinais até mudarem
{const _ps=pulsoSinais;pulsoSinais=function(c){const Z=_ps(c),h=ENT.ok&&ENT.ok[c.k];if(h&&h===Z.S.map(s=>s.t+s.txt).join('|'))Z.S=[];return Z}}

async function pulsoEnviar(c){if(precisaNuvem())return;const hab=c.x.meta&&c.x.meta.hab||'',mm=c.x.sexo==='f'&&c.x.cons&&c.x.cons.mul&&c.x.mul,mul=mm?(mm.fase==='reg'||mm.fase==='irr'&&!mm.meno?'ciclo':mm.meno?'meno':''):'';
  const L=await novoConvite('pulso',{nome:c.pn,k:c.k,hab,mul},7);if(!L)return;
  ENT.env.push({id:L.token,k:c.k,nome:c.nome,enviado:Date.now(),expira:L.exp,upd:Date.now()});await entGravar(true);acesso('Enviou pulso',c.nome);
  painelLink('Pulso · '+c.nome,'Seis perguntas rápidas no telemóvel do cliente (cerca de 20 segundos): energia, sono, stress, dores, o hábito combinado e a confiança para continuar. Válido 7 dias, uso único e encriptado.',L.link,
    `Olá ${c.pn}! Como estão a correr estas semanas? Responde a 6 perguntas rápidas (20 segundos) para eu ajustar o teu treino. — Luís`,c.x.tel)}
function pulsoHist(c){const P=ENT.resp.filter(z=>z.k===c.k&&!z.del).sort((a,b)=>a.data<b.data?1:-1),cl=v=>v==null?'':v<=2?'bad':v>=4?'ok':'',H=['Quase nunca','Às vezes','Maioria','Sempre'];
  const sp=(vals,max,cor)=>{const v=vals.filter(x=>x!=null);if(v.length<2)return '';const W=160,Hh=34,pts=v.map((y,i)=>`${(i/(v.length-1)*W).toFixed(1)},${(Hh-3-y/max*(Hh-6)).toFixed(1)}`).join(' ');return `<svg viewBox="0 0 ${W} ${Hh}" class="entSp"><polyline points="${pts}" fill="none" stroke="${cor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`};
  const cr=[...P].reverse();
  $('setBox').innerHTML=`<span class="lvl">PULSO ENTRE AVALIAÇÕES</span><h3 id="setT">${esc(c.nome)}</h3>
  <div class="entTr"><div><small>Bem-estar (0–5)</small>${sp(cr.map(bemEstar),5,'#e2c485')}</div><div><small>Confiança (0–10)</small>${sp(cr.map(z=>z.conf),10,'#4cbb7f')}</div></div>
  <div class="entTab"><table><thead><tr><th>Data</th><th>Energia</th><th>Sono</th><th>Stress</th><th>Dores</th><th>Hábito</th><th>Confiança</th></tr></thead><tbody>${P.map(z=>`<tr><td>${esc(dPT(z.data))}</td>${['en','so','st','dor'].map(q=>`<td class="${cl(z[q])}">${z[q]??'–'}</td>`).join('')}<td>${z.hab==null?'–':H[z.hab]}</td><td class="${z.conf==null?'':z.conf<=6?'bad':z.conf>=8?'ok':''}">${z.conf??'–'}</td></tr>${z.dorTxt||z.nota?`<tr class="entNt"><td colspan="7">${z.dorTxt?'Dores: '+esc(z.dorTxt)+'. ':''}${z.nota?'“'+esc(z.nota)+'”':''}</td></tr>`:''}`).join('')}</tbody></table></div>
  <p class="rgN">Escala de 1 a 5 em que 5 é sempre o melhor (mais energia, melhor sono, menos stress, menos dores). Inspirado no índice de Hooper (Hooper &amp; Mackinnon, 1995).</p><div class="mbtns"><button class="pri" data-x>Fechar</button></div>`;$('setModal').classList.add('on')}
function pulsoReceber(x,quando){const e=ENT.env.find(z=>z.id===x.tok),k=x.k||(e&&e.k);if(!k)return null;const c=clientesAtivos().find(z=>z.k===k),nome=(c&&c.nome)||(e&&e.nome)||x.nome;
  const ok=v=>{v=+v;return isFinite(v)?v:null};
  ENT.resp.push({id:rcvId('p'),k,nome,data:new Date(quando).toISOString().slice(0,10),en:ok(x.en),so:ok(x.so),st:ok(x.st),dor:ok(x.dor),dorTxt:String(x.dorTxt||'').slice(0,200),hab:x.hab==null||x.hab===''?null:ok(x.hab),conf:ok(x.conf),nota:String(x.nota||'').slice(0,500),msin:x.msin==null?null:ok(x.msin),mvaso:x.mvaso==null?null:ok(x.mvaso),mdum:/^\d{4}-\d{2}-\d{2}$/.test(x.mdum||'')?x.mdum:null,tok:x.tok,upd:Date.now()});
  if(e){e.resp=quando;e.upd=Date.now()}acesso('Recebeu pulso',nome);return nome}

/* ---------- receber tudo o que chega pelos convites ---------- */
/* v85: cada linha recebida tem um id fixo (o do servidor). Duas verificações ao mesmo tempo, dois separadores ou dois aparelhos nunca guardam a mesma resposta duas vezes */
let RCV='',RCVP=null;const rcvId=p=>RCV?p+RCV:p+rndU(6);
preReceber=function(){if(RCVP)return RCVP;const f=()=>preReceberUma();RCVP=(navigator.locks&&navigator.locks.request?navigator.locks.request('lp-receber',f):f()).finally(()=>{RCVP=null;RCV=''});return RCVP};
async function preReceberUma(){try{await entSync()}catch(e){}let r=await sbReq('/rest/v1/pre_respostas?select=id,cifra,criado&order=id.asc');if(!r.ok)return 0;const rows=await r.json();if(!rows.length)return 0;
  await preLista();await entLer();let n=0;const np=[],nm=[],nd=[],na=[];
  const V=window.__lpV,feitas=new Set(await V.ler('recebidas')||[]),apaga=w=>sbReq('/rest/v1/pre_respostas?id=eq.'+w.id,{method:'DELETE'});
  for(const w of rows){/* número e hora: um número repetido nunca faz perder uma resposta nova */RCV='r'+w.id+'-'+(Date.parse(w.criado)||0).toString(36);if(feitas.has(RCV)||['resp','acomp'].some(c=>ENT[c].some(z=>String(z.id).endsWith(RCV)&&String(z.id).length===RCV.length+1))){await apaga(w);continue}
    let x;try{x=await abrirPreCifra(w.cifra)}catch(e){continue}const q=Date.parse(w.criado)||Date.now();
    const NT=typeof notifNova==='function'?notifNova:()=>{};
    if(x.tipo==='pulso'){const nn=pulsoReceber(x,q);if(nn){np.push(nn);NT('pulso',nn)}await entGravar()}
    else if(x.tipo==='acomp'){const nn=acompReceber(x,q);if(nn){na.push(nn);NT('acomp',nn,ENT.acomp.at(-1).id)}await entGravar()}
    else if(x.tipo==='cli'){const nn=await cliReceber(x,q);if(nn)np.push(nn);await entGravar()}
    else if(x.tipo==='med'){const nn=cartaReceber(x,q);if(nn){nm.push(nn);NT('med',nn)}await entGravar()}
    else if(x.tipo==='ses'){try{await sesReceber(x,q)}catch(e){say('Não foi possível aplicar os valores do telemóvel.')}}
    else{x.recebido=q;PRE.push(x);n++;await preGuardar();acesso(x.tipo==='dist'?'Recebeu avaliação à distância':'Recebeu pré-avaliação',x.nome);if(x.tipo==='dist')nd.push(x.nome);NT(x.tipo==='dist'?'dist':'pre',x.nome||'')}
    feitas.add(RCV);await V.gravar('recebidas',[...feitas].slice(-400));await apaga(w)}RCV='';
  const m=[];if(nd.length){m.push(nd.length===1?`Avaliação à distância de ${nd[0]||'um cliente'} recebida.`:`${nd.length} avaliações à distância recebidas.`);n-=nd.length}if(n)m.push(n===1?`Nova pré-avaliação de ${PRE.at(-1).nome||'um cliente'}.`:`${n} novas pré-avaliações.`);if(np.length)m.push(np.length===1?`Nova resposta de ${np[0]}.`:`${np.length} novas respostas de clientes.`);if(na.length)m.push(na.length===1?`${na[0]} enviou o acompanhamento em casa: está em “Entre avaliações”.`:`${na.length} acompanhamentos em casa recebidos.`);if(nm.length)m.push(`Parecer médico de ${nm.join(', ')} recebido: está na ficha de saúde.`);
  if(m.length)say(m.join(' '));try{await entSync()}catch(e){}return n+nd.length+np.length+nm.length+na.length}

/* ---------- ponte com o médico ---------- */
function cartaDados(){const M=[];PARQ.forEach((q,i)=>{if($('q'+(i+1)).checked)M.push('PAR-Q+: “Sim” a “'+q+'”')});
  FU.forEach(([nn,t,qs])=>qs.forEach(([k,q])=>{const el=$('fu_'+nn+k);if(el&&el.checked)M.push(t+': '+q)}));
  if($('fu_doente').checked)M.push('Doença temporária no momento da avaliação');if($('fu_grav').checked)M.push('Gravidez');
  const pas=num('pas'),pad=num('pad'),fcr=num('fcr');if((pas||0)>=140||(pad||0)>=90)M.push(`Tensão arterial medida em repouso: ${pas??'–'}/${pad??'–'} mmHg`);
  const Z=saudeResumo(SAUDE),idade=num('idade'),pe=num('peso'),al=num('altura');
  const D=[['Idade',idade!=null?idade+' anos':'–'],['Sexo',$('sx_f').checked?'Feminino':'Masculino'],['Tensão arterial (repouso)',pas?`${pas}/${pad??'–'} mmHg`:'não medida'],['FC de repouso',fcr?fcr+' bpm':'não medida'],
    ['Peso / altura',pe&&al?`${f1(pe)} kg / ${al} cm (IMC ${f1(pe/((al/100)**2))})`:'–'],['Nível de atividade',ATIV[$('ativ').value]||'–'],['Objetivo',$('obj').value||'–']];
  return {M,D,cond:Z?Z.diag.map(x=>x.t):[],med:Z?Z.med.map(x=>x.t):[]}}
const PLANO_BASE='Treino de força 2 a 3 vezes por semana (8 a 12 repetições, intensidade moderada, esforço percebido 5–7 em 10) e exercício aeróbio progressivo até 150 minutos por semana de intensidade moderada, com progressão gradual ao longo de 8 a 12 semanas. Sem testes máximos nem treino de alta intensidade até ao seu parecer.';
const PERG_BASE='Existe alguma contraindicação ou restrição ao exercício que eu deva respeitar? Há algum limite de frequência cardíaca, tensão arterial ou tipo de esforço que recomende?';
function abrirCarta(){if(!R.nome||R.nome==='Sem nome'){say('Escreve primeiro o nome do cliente.');return}const X=cartaDados(),temNuvem=SB.disponivel()&&SB.ativo(),cons=$('cs_partilha').checked;
  $('setBox').innerHTML=`<span class="lvl">PONTE COM O MÉDICO</span><h3 id="setT">Pedido de parecer · ${esc(R.nome)}</h3>
  <p class="rgN">Gera uma carta profissional para o médico do cliente${temNuvem?', com um código QR: o médico responde em cerca de 1 minuto e o parecer chega aqui encriptado, direto para a ficha de saúde':'. Na versão instalada com a Nuvem LP, a carta leva também um código QR para o médico responder online'}. Segue a triagem PAR-Q+ 2025 e as recomendações de pré-participação do ACSM.</p>
  ${cons?'':`<p class="mpA">O cliente ainda não autorizou a partilha com o médico. Assinala essa autorização com ele no Consentimento antes de enviar dados de saúde.</p>`}
  <div class="rgA"><label class="rgL">Motivos do pedido (um por linha)<textarea id="ctM" rows="${Math.min(7,Math.max(3,X.M.length+1))}" placeholder="Ex.: dor no joelho direito ao subir escadas">${esc(X.M.join('\n'))}</textarea></label>
  <label class="rgL">Plano de exercício proposto<textarea id="ctP" rows="4">${esc(PLANO_BASE)}</textarea></label>
  <label class="rgL">Pergunta ao médico<textarea id="ctQ" rows="3">${esc(PERG_BASE)}</textarea></label>
  ${temNuvem?`<label class="rgL">Validade do link<select id="ctV"><option value="14">14 dias</option><option value="30" selected>30 dias</option><option value="60">60 dias</option></select></label>`:''}
  <p class="rgN" style="margin:0">Vão também os dados da avaliação de hoje (idade, tensão, FC de repouso, peso e altura)${X.cond.length||X.med.length?' e as condições e a medicação da ficha de saúde':''}. Só o médico consegue abrir o link.</p></div>
  <div class="mbtns"><button data-x>Cancelar</button>${cons?`<button class="pri" id="ctOk">${temNuvem?'Criar carta e link':'Criar carta (PDF)'}</button>`:`<button class="pri" id="ctCons">Ir ao consentimento</button>`}</div>`;
  $('setModal').classList.add('on');
  if($('ctCons'))$('ctCons').onclick=()=>{$('setModal').classList.remove('on');const s=$('consent');if(s)s.scrollIntoView({behavior:'smooth',block:'center'})};
  if($('ctOk'))$('ctOk').onclick=()=>cartaCriar(X,temNuvem)}
async function cartaCriar(X,temNuvem){const L=id=>($(id).value||'').split('\n').map(s=>s.trim()).filter(Boolean);
  const P={nome:R.nome,k:kNome(R.nome),nasc:$('nasc').value,data:today(),aval:$('data').value||today(),motivos:L('ctM'),plano:$('ctP').value.trim(),pergunta:$('ctQ').value.trim(),dados:X.D,cond:X.cond,med:X.med,
    pt:{nome:'Luís Pereira',titulo:'Personal Trainer · TPTEF n.º 142569 (IPDJ)',local:'Torres Vedras',email:SB.email||''}};
  if(!P.motivos.length){say('Indica pelo menos um motivo para o pedido.');return}
  $('ctOk').disabled=true;let lk=null;
  if(temNuvem){lk=await novoConvite('med',P,+$('ctV').value||30);if(!lk){$('ctOk').disabled=false;return}
    ENT=await entLer();ENT.med.push({id:lk.token,k:P.k,nome:P.nome,enviado:Date.now(),expira:lk.exp,upd:Date.now()});await entGravar(true)}
  acesso('Criou pedido de parecer médico',P.nome);await cartaPDF(P,lk&&lk.link);
  if(lk)painelLink('Parecer médico · '+P.nome,`O médico abre o link (ou lê o QR da carta), vê o pedido e responde em cerca de 1 minuto. O parecer chega encriptado e entra sozinho na ficha de saúde. Válido até ${dPT(lk.exp.slice(0,10))}, uso único.`,lk.link,
    `Olá ${String(P.nome).split(/\s+/)[0]}! Como falámos, segue o pedido de parecer para o teu médico. Podes mostrar-lhe a carta ou enviar-lhe este link: ele responde em 1 minuto e a resposta chega-me encriptada. Obrigado! — Luís`,$('tel').value);
  else $('setModal').classList.remove('on')}
async function cartaPDF(P,link){const dl=await window.claude?.use?.('downloads');if(!dl){say('Neste ecrã não é possível descarregar ficheiros.');return}
  try{await getLibs()}catch(e){say('Sem ligação para gerar o PDF. Verifica a internet e tenta de novo.');return}
  const {jsPDF}=window.jspdf,doc=new jsPDF({unit:'mm',format:'a4'}),G=[184,149,94],K=[20,20,20],M=18,PW=210,CW=PW-2*M;let y=0;
  doc.setFillColor(...K);doc.rect(0,0,PW,28,'F');const lg=LOGOPDF();if(lg){try{doc.addImage(lg,'PNG',M,6,16,16,undefined,'FAST')}catch(e){}}
  doc.setDrawColor(...G);doc.setLineWidth(.3);doc.line(0,28,PW,28);doc.setFont('helvetica','bold');doc.setFontSize(13);doc.setTextColor(255,255,255);doc.text('LUÍS',M+21,13);doc.setTextColor(...G);doc.text('PEREIRA',M+21+doc.getTextWidth('LUÍS '),13);
  doc.setFont('helvetica','normal');doc.setFontSize(8);doc.setTextColor(220,214,200);doc.text(W(P.pt.titulo),M+21,18.5);doc.text(W(P.pt.local+(P.pt.email?' · '+P.pt.email:'')),M+21,22.5);
  doc.setTextColor(255,255,255);doc.setFont('helvetica','bold');doc.setFontSize(9);doc.text('CONFIDENCIAL',PW-M,13,{align:'right'});doc.setFont('helvetica','normal');doc.setTextColor(...G);doc.text(dPT(P.data),PW-M,18.5,{align:'right'});
  y=38;const room=h=>{if(y+h>282){doc.addPage();y=18}};
  const T=(t,o={})=>{doc.setFont('helvetica',o.b?'bold':'normal');doc.setFontSize(o.fs||10);doc.setTextColor(...(o.c||[40,40,40]));const Lq=doc.splitTextToSize(W(t),o.w||CW);room(Lq.length*4.6+1);doc.text(Lq,o.x||M,y+3.5);y+=Lq.length*4.6+(o.sp??2)};
  const Hh=t=>{y+=2;room(14);doc.setFont('helvetica','bold');doc.setFontSize(10.5);doc.setTextColor(...K);doc.text(W(t),M,y+3);doc.setDrawColor(...G);doc.setLineWidth(.4);doc.line(M,y+4.8,PW-M,y+4.8);y+=8};
  doc.setFont('helvetica','bold');doc.setFontSize(15);doc.setTextColor(...K);doc.text(W('Pedido de parecer médico para a prática de exercício físico'),M,y);y+=8;
  T('Exmo.(a) Senhor(a) Doutor(a),');
  T(`Acompanho como personal trainer o(a) seu(sua) utente ${P.nome}${P.nasc?', nascido(a) a '+dPT(P.nasc):''}. Na triagem de pré-participação que fiz a ${dPT(P.aval||P.data)} (PAR-Q+ 2025), surgiram indicações para ouvir o médico antes de aumentar a atividade física. Agradeço o seu parecer.`);
  Hh('Motivos do pedido');P.motivos.forEach(m=>T('•  '+m,{sp:1}));
  Hh('Dados da avaliação');room(8*P.dados.length);doc.autoTable({startY:y,body:P.dados.map(r=>r.map(W)),theme:'plain',margin:{left:M,right:M},styles:{font:'helvetica',fontSize:9.5,cellPadding:1.3,textColor:[40,40,40]},columnStyles:{0:{fontStyle:'bold',cellWidth:55}}});y=doc.lastAutoTable.finalY+2;
  if(P.cond.length||P.med.length){Hh('Informação de saúde que o utente me deu');if(P.cond.length)T('Condições: '+P.cond.join('; '),{sp:1});if(P.med.length)T('Medicação: '+P.med.join('; '),{sp:1})}
  Hh('Plano de exercício proposto');T(P.plano);Hh('A minha pergunta');T(P.pergunta,{b:true});
  T('Até receber o seu parecer, o utente não fará testes de esforço máximo nem treino de intensidade elevada.',{fs:9,c:[90,90,90]});
  // resposta: sempre junta, para o médico poder destacar a página
  if(y>297-130){doc.addPage();y=18}Hh('Resposta do médico'+(P.nome?' · '+P.nome:''));
  if(link){room(48);const q=qrcode(0,'M');q.addData(link);q.make();const nq=q.getModuleCount(),S=38,c=S/nq;doc.setFillColor(255,255,255);doc.rect(M,y,S,S,'F');doc.setFillColor(17,17,17);
    for(let r=0;r<nq;r++)for(let k=0;k<nq;k++)if(q.isDark(r,k))doc.rect(M+k*c,y+r*c,c+.02,c+.02,'F');
    const y0=y;y+=1;T('Responda online (cerca de 1 minuto): aponte a câmara do telemóvel para o código. A resposta é encriptada e só eu a consigo ler; entra diretamente na ficha do utente.',{x:M+S+6,w:CW-S-6,sp:2});
    T('Se preferir, preencha a secção em papel abaixo e devolva-a ao utente.',{x:M+S+6,w:CW-S-6,fs:9,c:[90,90,90]});y=Math.max(y,y0+S+4)}
  else T('Por favor, preencha e devolva ao utente.',{fs:9,c:[90,90,90]});
  room(70);doc.setDrawColor(150,150,150);doc.setLineWidth(.25);doc.setFont('helvetica','normal');doc.setFontSize(10);doc.setTextColor(40,40,40);
  [['Apto(a) para exercício, sem restrições'],['Apto(a) com as restrições indicadas abaixo'],['Não apto(a) de momento'],['Preciso de observar o utente em consulta']].forEach(([t],i)=>{const xx=M+(i%2)*(CW/2),yy=y+Math.floor(i/2)*7;doc.rect(xx,yy-3.2,3.6,3.6);doc.text(W(t),xx+6,yy)});y+=16;
  const lin=(t,n)=>{for(let i=0;i<n;i++){room(9);doc.setFontSize(9);doc.setTextColor(90,90,90);if(!i)doc.text(W(t),M,y);doc.line(M+(i?0:doc.getTextWidth(W(t))+2),y+.6,PW-M,y+.6);y+=8}};
  lin('Restrições / recomendações:',3);lin('FC máxima ou intensidade recomendada:',1);lin('Válido até / próxima revisão:',1);
  room(12);doc.text('Nome do médico:',M,y);doc.line(M+28,y+.6,M+105,y+.6);doc.text('Cédula OM n.º:',M+110,y);doc.line(M+134,y+.6,PW-M,y+.6);y+=9;
  doc.text('Data:',M,y);doc.line(M+10,y+.6,M+50,y+.6);doc.text('Assinatura / vinheta:',M+60,y);doc.line(M+94,y+.6,PW-M,y+.6);y+=10;
  T('O utente autorizou a partilha destes dados com o seu médico (consentimento assinado, RGPD art. 9.º, n.º 2, al. a). Documento confidencial. A triagem segue o PAR-Q+ 2025 (Warburton et al.) e as recomendações de pré-participação do ACSM (Riebe et al., 2015).',{fs:8,c:[120,120,120]});
  const nome=`Pedido_parecer_medico_${slug(P.nome)}_${P.data}.pdf`;try{await dl.save({filename:nome,data:doc.output('blob')});say('Carta para o médico guardada.')}catch(e){say('Descarga cancelada.')}}
function cartaReceber(x,quando){const e=ENT.med.find(z=>z.id===x.tok),k=x.k||(e&&e.k);if(!k)return null;
  const PAR={apto:'apto',restr:'apto com restrições',nao:'não apto',consulta:''},apto=x.parecer==='apto'||x.parecer==='restr';
  const doc={id:'d'+rndU(6),tipo:'declaração de aptidão',data:/^\d{4}-\d{2}-\d{2}$/.test(x.data||'')?x.data:new Date(quando).toISOString().slice(0,10),autor:String(x.medico||'').slice(0,120)+(x.cedula?` (cédula OM n.º ${String(x.cedula).slice(0,20)})`:''),
    aptidao:PAR[x.parecer]||'',diag:[],med:[],rest:String(x.rest||'').split('\n').map(s=>s.trim()).filter(Boolean).slice(0,20),rec:[x.fc?'Intensidade / FC máxima recomendada: '+String(x.fc).slice(0,120):'',x.parecer==='consulta'?'O médico pediu para observar o utente em consulta antes de dar o parecer.':'',x.obs?String(x.obs).slice(0,600):''].filter(Boolean),
    val:[],alerg:[],cir:[],rev:/^\d{4}-\d{2}-\d{2}$/.test(x.valido||'')?x.valido:'',cond:[],meds:[],ficheiro:'Parecer pelo link seguro',importado:today(),viaLink:true,consulta:x.parecer==='consulta',assin:typeof x.assin==='string'&&x.assin.startsWith('data:image/')?x.assin:''};
  const recs=LIST.filter(z=>kNome(z.nome)===k).sort((a,b)=>a.data<b.data?1:-1);let nome=(e&&e.nome)||(recs[0]&&recs[0].nome)||x.nome;
  if(recs[0]){const z=recs[0];z.saude={docs:[...(z.saude&&z.saude.docs||[]),doc]};if(apto)z.pqAuth=true;z.guardado=Date.now();putLocal()}
  if(kNome(R.nome)===k){SAUDE={docs:[...(SAUDE&&SAUDE.docs||[]).filter(d=>d.id!==doc.id),doc]};if(apto)$('pq_auth').checked=true;sujo=true;try{calc()}catch(er){}}
  if(e){e.resp=quando;e.parecer=x.parecer;e.upd=Date.now()}else ENT.med.push({id:x.tok||('m'+rndU(6)),k,nome,enviado:quando,expira:new Date(quando).toISOString(),resp:quando,parecer:x.parecer,upd:Date.now()});
  acesso('Recebeu parecer médico',nome);return nome}
{const _sa=saudeAlertas;saudeAlertas=function(Z){const A=_sa(Z);if(!Z)return A;const v=Z.D.find(d=>d.viaLink);
  if(v&&v===Z.D[0]){if(v.consulta)A.unshift(['warn',`${v.autor||'O médico'} pediu para observar o utente em consulta (${dPT(v.data)}): aguardar o parecer final antes de esforço intenso.`]);
    else if(v.aptidao==='apto')A.unshift(['ok',`Parecer médico de ${dPT(v.data)}: apto para exercício${v.autor?' ('+v.autor+')':''}.`])}return A}}
$('bCarta').onclick=abrirCarta;
{const _aa=abrirAlerta;abrirAlerta=function(){const r=_aa.apply(this,arguments);const mb=document.querySelector('#mbox .mbtns');if(mb&&$('modal').classList.contains('on')&&!$('mCarta')){mb.insertAdjacentHTML('beforeend','<button id="mCarta">Pedir parecer ao médico</button>');$('mCarta').onclick=()=>{$('modal').classList.remove('on');abrirCarta()}}return r}}

/* ---------- ligações ao resto da app ---------- */
// definições: frequência do pulso
{const _ad=abrirDef;abrirDef=function(){const r=_ad.apply(this,arguments);const g=document.querySelector('#setBox .setG');if(g){const v=String(PDIAS());g.insertAdjacentHTML('beforeend',`<label><span>Pulso entre avaliações<small>Perguntas rápidas ao cliente pelo telemóvel</small></span><select data-k="lp-pulso">${[['7','A cada 7 dias'],['14','A cada 14 dias'],['30','A cada 30 dias'],['0','Desligado']].map(([k,t])=>`<option value="${k}"${v===k?' selected':''}>${t}</option>`).join('')}</select></label>`)}return r}}
$('setModal').addEventListener('change',e=>{if(e.target.dataset.k==='lp-pulso')setTimeout(()=>{try{entUI()}catch(x){}},0)});
// reavaliação: o cumprimento do hábito vem das respostas ao pulso desde a última avaliação
{const _rv=reavaliar;reavaliar=function(x){const r=_rv.apply(this,arguments);try{if(ENT&&x){const P=ENT.resp.filter(z=>z.k===kNome(x.nome)&&!z.del&&z.data>=x.data&&z.hab!=null);
  if(P.length&&$('mp_hab').value){const m=Math.round(mediaN(P.map(z=>z.hab)));$('mp_ades').value=String(m);calc();say(`Hábito: ${P.length} resposta(s) ao pulso desde ${dPT(x.data)}; cumprimento preenchido (${$('mp_ades').selectedOptions[0].text.toLowerCase()}). Confirma com o cliente.`)}}}catch(e){}return r}}
// RGPD: exportar e apagar incluem o pulso e os pareceres
{const _bx=baixar;baixar=async function(nome,txt,tipo){if(/^RGPD_/.test(nome)&&ENT){try{const o=JSON.parse(txt),k=kNome(o.titular);o.pulsos=ENT.resp.filter(z=>z.k===k&&!z.del);o.pedidosParecer=ENT.med.filter(z=>z.k===k&&!z.del);const ap=cliDe(k);if(ap)o.appDoCliente={desde:new Date(ap.criado).toISOString().slice(0,10),mostra:ap.ver,habito:ap.hdT||'',diasDoHabito:Object.keys(ap.hd||{}).filter(d=>ap.hd[d])};txt=JSON.stringify(o,null,2)}catch(e){}}return _bx.call(this,nome,txt,tipo)}}
$('setModal').addEventListener('click',async e=>{const b=e.target.closest('[data-rg="ok"]');if(!b||!ENT)return;const nome=$('setBox').dataset.cli||'',pn=String(nome).split(/\s+/)[0];
  if(($('rgIn')&&$('rgIn').value.trim().toLowerCase())!==pn.toLowerCase())return;const k=kNome(nome),apaga=z=>{if(z.k===k){for(const q of Object.keys(z))if(!['id','k'].includes(q))delete z[q];z.k=k;z.del=1;z.upd=Date.now()}};
  ['env','resp','med'].forEach(t=>ENT[t].forEach(apaga));if(ENT.ok)delete ENT.ok[k];await entGravar(true)},true);
{const _h=hist;hist=function(){const r=_h.apply(this,arguments);try{entUI()}catch(e){}return r}}
addEventListener('lp-desbloqueado',()=>{ENT=null;setTimeout(()=>{try{entUI()}catch(e){}},300)});
