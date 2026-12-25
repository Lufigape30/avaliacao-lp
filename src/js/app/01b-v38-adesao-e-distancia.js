/* v38: perfil de adesão (campos) e avaliação à distância (o que foi medido pelo próprio cliente) */
var AD_IDS=['ad_exp','ad_dias','ad_min','ad_bar1','ad_bar2','ad_conf','ad_cont'];
var AD_BAR={tempo:'Falta de tempo',cansaco:'Cansaço',motiv:'Perder a motivação',dores:'Dores ou medo de se magoar',saber:'Não saber o que fazer',vergonha:'Sentir-se observado(a)',turnos:'Horários ou turnos',familia:'Família e filhos',dinheiro:'Dinheiro',nada:'Nada em especial'};
{const o=(id,l,ops)=>`<label class="f">${l}<select id="${id}"><option value="">Por perguntar</option>${ops.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label>`,B=Object.entries(AD_BAR);
$('adG').innerHTML=o('ad_exp','Experiência',[['treina','Está a treinar'],['parou','Já treinou, mas parou'],['nunca','Nunca treinou']])+o('ad_dias','Dias realistas por semana',[1,2,3,4,5,6].map(i=>[i,i]))+o('ad_min','Tempo por treino',[[20,'20 min'],[30,'30 min'],[45,'45 min'],[60,'1 h ou mais']])
 +o('ad_bar1','O que o faz falhar',B)+o('ad_bar2','Segundo motivo (opcional)',B)+o('ad_conf','Confiança em cumprir 8 semanas (0–10)',[0,1,2,3,4,5,6,7,8,9,10].map(i=>[i,i]))+o('ad_cont','Como prefere ser acompanhado',[['msg','Mensagens curtas'],['cham','Uma chamada de vez em quando'],['auto','À vontade']])}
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
function adUI(){const el=$('adOut'),A=adesao();R.adesao=A?{nivel:A.nivel,M:A.M}:null;if(!A){el.innerHTML='';return}
  const at=+$('ativ').value,pd=at<=1.375?3:4,C={msg:'por mensagem curta',cham:'com uma chamada',auto:'com uma mensagem, sem insistir'}[A.ct]||'';
  el.innerHTML=`<div class="adO ${A.cls}"><p><b>Acompanhamento ${A.nivel.toLowerCase()}</b>${A.M.length?': '+esc(A.M.join(', '))+'.':': sem sinais de dificuldade.'}</p><ul>
   <li>Primeiro contacto ${A.dias} dias depois de começar${C?', '+C:''}.</li>
   ${A.di?`<li>Começa com ${A.di} ${+A.di===1?'treino':'treinos'} por semana${A.mi?` de ${+A.mi===60?'1 hora':A.mi+' min'}`:''}${+A.di<pd?`. O rascunho do plano parte de ${pd}: ajusta-o antes de enviar`:''}.</li>`:''}
   ${A.B.map(b=>`<li><b>${esc(AD_BAR[b])}:</b> ${AD_EST[b]}</li>`).join('')}
   ${A.cf!==''&&+A.cf<=6?'<li>Pergunta: “O que faria essa confiança subir um ponto?” e reduz a meta até chegar pelo menos a 7.</li>':''}</ul>
   <p class="hint">Regras simples para te orientar. Não é uma escala validada nem prevê quem desiste.</p></div>`}
