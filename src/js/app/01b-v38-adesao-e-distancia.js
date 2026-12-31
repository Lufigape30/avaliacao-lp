/* v38: perfil de adesão (campos) e avaliação à distância (o que foi medido pelo próprio cliente) */
var AD_IDS=['ad_exp','ad_dias','ad_min','ad_bar1','ad_bar2','ad_conf','ad_cont','ad_loc','ad_mat','ad_dor','ad_dorN'];
var AD_ZON={cer:'Pescoço',omb:'Ombro',cot:'Cotovelo',pun:'Punho ou mão',lom:'Fundo das costas',anc:'Anca',joe:'Joelho',tor:'Tornozelo ou pé'};
var AD_MAT={halt:'Halteres ou kettlebell',elas:'Elásticos',banco:'Banco de treino',nada:'Nada'};
var AD_BAR={tempo:'Falta de tempo',cansaco:'Cansaço',motiv:'Perder a motivação',dores:'Dores ou medo de se magoar',saber:'Não saber o que fazer',vergonha:'Sentir-se observado(a)',turnos:'Horários ou turnos',familia:'Família e filhos',dinheiro:'Dinheiro',nada:'Nada em especial'};
{const o=(id,l,ops,op)=>`<label class="f${op?' op':''}">${l}<select id="${id}"><option value="">Escolher</option>${ops.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label>`,B=Object.entries(AD_BAR);
$('adG').innerHTML=o('ad_exp','Experiência',[['treina','Está a treinar'],['parou','Já treinou, mas parou'],['nunca','Nunca treinou']])+o('ad_dias','Dias realistas por semana',[1,2,3,4,5,6].map(i=>[i,i]))+o('ad_min','Tempo por treino',[[20,'20 min'],[30,'30 min'],[45,'45 min'],[60,'1 h ou mais']])
 +o('ad_loc','Onde vai treinar',[['gin','No ginásio'],['casa','Em casa'],['amb','Nos dois']])
 +o('ad_bar1','O que o faz falhar',B)+o('ad_bar2','Segundo motivo',B,1)+o('ad_conf','Confiança em cumprir 8 semanas (0–10)',[0,1,2,3,4,5,6,7,8,9,10].map(i=>[i,i]))+`<div class="f adC op"><span>Como prefere ser acompanhado</span><div class="adCh" data-ch="ad_cont" data-um>${[['msg','Mensagens curtas'],['cham','Uma chamada de vez em quando'],['auto','À vontade']].map(([v,t])=>`<button type="button" data-v="${v}" aria-pressed="false">${t}</button>`).join('')}</div><input type="hidden" id="ad_cont"></div>`
 +`<div class="f adC" id="adMatW" hidden><span>Material em casa</span><div class="adCh" data-ch="ad_mat">${Object.entries(AD_MAT).map(([v,t])=>`<button type="button" data-v="${v}" aria-pressed="false">${t}</button>`).join('')}</div><input type="hidden" id="ad_mat"></div>`;
$('dorG').innerHTML=`<div class="f adC"><span>Dores neste momento</span><div class="adCh" data-ch="ad_dor">${Object.entries(AD_ZON).concat([['nada','Sem dores']]).map(([v,t])=>`<button type="button" data-v="${v}" aria-pressed="false">${t}</button>`).join('')}</div><input type="hidden" id="ad_dor"></div>`
 +`<div id="adDorW" hidden>`+o('ad_dorN','Intensidade da dor mais forte',[['lig','Ligeira (1–3)'],['mod','Moderada (4–6)'],['for','Forte (7–10)']])+'</div>'}
document.querySelector('main').addEventListener('click',e=>{const b=e.target.closest('[data-ch] button');if(!b)return;const w=b.parentNode,h=$(w.dataset.ch),v=b.dataset.v;let L=h.value.split(',').filter(Boolean);
  L=L.includes(v)?L.filter(k=>k!==v):'um' in w.dataset?[v]:v==='nada'?['nada']:[...L.filter(k=>k!=='nada'),v];h.value=L.join(',');if(h.id==='ad_dor'&&(!L.length||L[0]==='nada'))$('ad_dorN').value='';sujo=true;h.dispatchEvent(new Event('input',{bubbles:true}))});
function adCh(){document.querySelectorAll('main [data-ch]').forEach(w=>{const L=$(w.dataset.ch).value.split(',');w.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',L.includes(b.dataset.v)))});
  $('adMatW').hidden=!['casa','amb'].includes($('ad_loc').value);$('adDorW').hidden=!$('ad_dor').value||$('ad_dor').value==='nada'}
/* o id foi medido à distância nesta avaliação? */
function distTem(id,x){const d=x?x.dist:DIST;return !!(d&&(d.ids||[]).includes(id))}
var DNOME={peso:'peso',cintura:'cintura',t_chair:'levantar e sentar',t_flex:'flexões',t_bal:'equilíbrio'};
function distNota(x){const L=(x.dist&&x.dist.ids||[]).map(i=>DNOME[i]).filter(Boolean);return L.length?`Avaliação à distância: ${L.join(', ')} registados pelo próprio cliente em casa, com instruções da app e sem supervisão. Não comparar diretamente com medições presenciais.`:'Avaliação à distância: respostas dadas pelo próprio cliente, sem medições presenciais.'}
/* regras simples e visíveis; não é uma escala validada nem uma probabilidade de desistir */
var AD_EST={tempo:'Treinos curtos já marcados na agenda. Mais vale 2 de 30 min garantidos do que 4 por fazer.',cansaco:'Começa com pouco volume e treinos fora das horas de maior cansaço. Vê também o sono e o stress.',motiv:'Meta pequena e visível para as primeiras 2 semanas, e resultados mostrados cedo.',dores:'Exercícios sem dor, progressão lenta e explicação do que é normal sentir. Se a dor persistir, encaminha.',saber:'Vídeo e uma instrução simples por exercício. Repete os mesmos exercícios nas primeiras semanas.',vergonha:'Primeiras semanas em casa, a horas calmas ou contigo ao lado.',turnos:'Plano por “treino A, B, C”, sem dias fixos, para encaixar em qualquer turno.',familia:'Opção B de 15–20 min em casa para os dias que correm mal.',dinheiro:'Mostra valor cedo e escolhe o serviço que consegue manter muitos meses.'};
function adesao(c){const g=k=>c?String(c[k]??''):$(k).value,cf=g('ad_conf'),ex=g('ad_exp'),di=g('ad_dias'),mi=g('ad_min'),B=[g('ad_bar1'),g('ad_bar2')].filter(b=>b&&b!=='nada'),ct=g('ad_cont');
  if(cf===''&&ex===''&&di==='')return null;const M=[];let p=0;
  if(cf!==''){if(+cf<=4){p+=2;M.push(`confiança baixa (${cf}/10)`)}else if(+cf<=6){p++;M.push(`confiança média (${cf}/10)`)}}
  if(ex==='nunca'){p++;M.push('nunca treinou')}else if(ex==='parou'){p++;M.push('já desistiu antes')}
  if(B.length>=2){p++;M.push('dois obstáculos')}
  const nv=p>=3?['bad','Reforçado',2]:p>=1?['warn','Próximo',4]:['ok','Normal',7];
  return{p,cls:nv[0],nivel:nv[1],dias:nv[2],M,B,di,mi,ct,cf,ex}}
function adUI(){adCh();const el=$('adOut'),A=adesao();R.adesao=A?{nivel:A.nivel,M:A.M}:null;if(!A){el.innerHTML='';return}
  const C={msg:'por mensagem curta',cham:'com uma chamada',auto:'com uma mensagem, sem insistir'}[A.ct]||'';
  el.innerHTML=`<div class="adO ${A.cls}"><p><b>Acompanhamento ${A.nivel.toLowerCase()}</b>${A.M.length?': '+esc(A.M.join(', '))+'.':': sem sinais de dificuldade.'}</p><ul>
   <li>Primeiro contacto ${A.dias} dias depois de começar${C?', '+C:''}.</li>
   ${A.di?`<li>Começa com ${A.di} ${+A.di===1?'treino':'treinos'} por semana${A.mi?` de ${+A.mi===60?'1 hora':A.mi+' min'}`:''}. O rascunho do plano já parte daqui.</li>`:''}
   ${A.B.map(b=>`<li><b>${esc(AD_BAR[b])}:</b> ${AD_EST[b]}</li>`).join('')}
   ${A.cf!==''&&+A.cf<=6?'<li>Pergunta: “O que faria essa confiança subir um ponto?” e reduz a meta até chegar pelo menos a 7.</li>':''}</ul>
   <p class="hint">Regras simples para te orientar. Não é uma escala validada nem prevê quem desiste.</p></div>`}

/* v40: as cinco etapas da avaliação. Ordem: repouso antes de esforço, segurança antes dos testes (ACSM) */
var ATIVA='sec-cli',DEMO=false;
var ETAPAS=[
 ['Conhecer',['sec-cli','consent','sec-vida'],['Conversa curta: quem é, o que quer e o que consegue cumprir.','O cliente lê e assina o consentimento antes de falares de saúde.','O cliente pode responder no telemóvel dele, por link ou QR: isto fica preenchido e só confirmas.']],
 ['Segurança',['sec-pq'],['Lê as sete perguntas em voz alta e toca na resposta. Não respondas pelo cliente.','Um “Sim” não reprova ninguém: a app diz o que fazer e o que lhe dizer.','Toca em “Começar os 5 minutos de repouso” e aproveita para rever as respostas. Com tensão muito alta ou dor no peito, não há testes.']],
 ['Medir',['sec-ant','sec-comp','sec-fotos'],['Mede antes de qualquer esforço: o exercício altera os valores.','Usa sempre o mesmo lado, a mesma fita e a mesma ordem.','Sem prática com pregas? Usa bioimpedância e repete sempre nas mesmas condições.']],
 ['Testar',['testes'],['Aquecimento de 5 a 10 minutos. Faz só os testes recomendados para esta pessoa.','A app mostra um teste de cada vez: primeiro o que não cansa, depois o cárdio e a força. A corrida de 12 minutos fica para o fim.','Para logo com dor, tonturas ou falta de ar fora do normal. Dor no peito ou desmaio: 112.']],
 ['Entregar',['sec-obs','sec-sup','sec-fim'],['Guarda primeiro. Depois mostra os resultados e combina o plano com o cliente.','Fala de uma ou duas prioridades, não de todos os números.','Sai daqui com a próxima avaliação combinada.']]];
var SECN={'sec-cli':'Cliente','consent':'Consentimento','sec-vida':'Rotina','sec-pq':'Segurança','sec-ant':'Medidas','sec-comp':'Composição','sec-fotos':'Fotos','testes':'Testes','sec-obs':'Notas','sec-sup':'Suplementos','sec-fim':'Entregar'};
var OPCS=['sec-fotos','sec-obs','sec-sup'];
function etapaDe(id){return ETAPAS.findIndex(e=>e[1].includes(id))}
