/* v19: rascunho do plano inicial */
function planoGerar(){const x=R,obj=x.obj||'Saúde e bem-estar',at=+$('ativ').value,ini=at<=1.375,lv=x.pqL||0,auth=x.pqAuth,T=x.testes||{cats:[]},cat=id=>(T.cats.find(c=>c.id===id)||{}).avg;
  const dias=ini?3:4,split=ini?'Corpo inteiro A/B alternado':'Superior / Inferior (2x cada)';
  const P={Força:['3–6','80–85% de 1RM','2–3','2–3 min nos multiarticulares','1–3'],Hipertrofia:['6–12','67–80% de 1RM','2–4','1,5–2 min (multi) · 60–90 s (isolados)','1–3'],
    'Mobilidade e postura':['10–15','moderada','2–3','60 s','3–4'],'Regresso ao treino / pós-lesão':['10–15','ligeira a moderada','1–3','60–90 s','3–4']}[obj]||['8–15','60–75% de 1RM','2–3','60–90 s','2–3'];
  const ser=ini?'1–2 nas semanas 1–2, depois '+P[2]:P[2];
  const A=[['Joelho dominante','Agachamento goblet ou leg press',['01276']],['Anca dominante','Peso morto romeno com halteres ou hip thrust',['01181']],['Empurrar horizontal','Supino com halteres ou flexões',['01208']],['Puxar horizontal','Remada sentado no cabo',['01667']],['Core','Prancha frontal ou dead bug',['00336'],1]];
  const B=[['Unilateral','Afundo atrás ou step-up',['01607']],['Anca dominante','Hip thrust ou ponte de glúteos',['01175']],['Empurrar vertical','Press de ombros com halteres',['01195']],['Puxar vertical','Puxada à frente',['00126']],['Core','Pallof press ou prancha lateral',['00780']]];
  const U=[['Empurrar horizontal','Supino com halteres',['01208']],['Puxar horizontal','Remada sentado no cabo',['01667']],['Empurrar vertical','Press de ombros com halteres',['01195']],['Puxar vertical','Puxada à frente',['00126']],['Braços','Curl de bíceps + extensão de tríceps',['01363','01335']]];
  const Lw=[['Joelho dominante','Leg press 45° ou agachamento goblet',['01183']],['Anca dominante','Peso morto romeno',['01181']],['Unilateral','Afundo búlgaro',['01240']],['Posterior da coxa','Leg curl',['01182']],['Gémeos / core','Elevação de gémeos + prancha',['01170','00336']]];
  const S=ini?[['A',A],['B',B]]:[['Superior',U],['Inferior',Lw]];
  const cuid=[];
  if(lv===3&&!auth)cuid.push('NÃO iniciar o plano: o PAR-Q+ indica avaliação médica antes de qualquer treino. Este rascunho fica pendente.');
  else if(lv&&!auth)cuid.push('Até haver autorização médica: só intensidade moderada (esforço percebido ≤ 5–6 em 10), sem testes máximos nem treino intenso (PAR-Q+).');
  else if(lv&&auth)cuid.push('Respeitar os limites escritos na autorização médica.');
  if(x.bp&&x.bp.g>=2)cuid.push('Tensão acima do ótimo: medir no início das sessões, evitar apneia/Valsalva e cargas máximas.');
  const dfc=ARTIC.filter(a=>$(a[0]).value==='d').map(a=>a[1]);if(dfc.length)cuid.push(`Mobilidade dirigida no aquecimento: ${dfc.join(', ')}.`);
  if($('t_dsq').value==='0'||$('t_shm').value==='0')cuid.push('Dor num teste FMS: não carregar esse padrão até avaliação por fisioterapeuta ou médico.');
  if((x.pq||[])[5])cuid.push('Problema ósseo/articular (PAR-Q+ P6): escolher variantes sem dor e evitar carregar a zona afetada.');
  if((x.pq||[])[4])cuid.push('Medicação crónica: se afetar a FC, controlar o cárdio pela perceção de esforço.');
  const rmEx=$('t_rm_ex')&&$('t_rm_ex').value,rmKg=n('t_rm_kg'),rmR=n('t_rm_reps');let rmL='';
  if(rmKg&&rmR&&rmR<=10){const rm=rmKg*36/(37-rmR),pc=obj==='Força'?[.8,.85]:obj==='Hipertrofia'?[.67,.8]:[.6,.75];rmL=`Carga inicial em ${rmEx||'o exercício testado'}: ${f0(rm*pc[0])}–${f0(rm*pc[1])} kg (1RM estimado ${f1(rm)} kg, Brzycki).`}
  const cardio=cat('cardio'),cTxt=cardio!=null&&cardio<2.5?'3x/semana, 20–30 min em zona 2 (moderada, consegue falar), a subir 5 min por semana até 150 min/semana':obj==='Perda de gordura'?'2–3x/semana, 20–30 min moderado no fim do treino + mais passos diários':'2x/semana, 20–30 min moderado';
  const z=(()=>{try{return $('zn')&&$('zn').innerText.trim()?'Usar as zonas de FC calculadas na avaliação.':''}catch(e){return ''}})();
  return {obj,ini,dias,split,P,ser,S,cuid,rmL,cTxt,z,nome:x.nome,data:x.data,reav:x.reav||addDays(x.data,56)}}
function planoHTML(p){return `<span class="lvl">RASCUNHO · VALIDAR ANTES DE ENVIAR</span><h3 id="plT">Plano inicial: ${esc(p.nome)}</h3>
  <div class="plg"><div><small>Objetivo</small><b>${esc(p.obj)}</b></div><div><small>Frequência</small><b>${p.dias}x/semana</b></div><div><small>Divisão</small><b>${p.split}</b></div><div><small>Mesociclo</small><b>8 semanas, até ${dPT(p.reav)}</b></div></div>
  ${p.cuid.length?`<h4>Cuidados</h4><ul class="plc">${p.cuid.map(t=>`<li>${t}</li>`).join('')}</ul>`:''}
  <h4>Parâmetros</h4><p>Repetições <b>${p.P[0]}</b> · intensidade <b>${p.P[1]}</b> · séries <b>${p.ser}</b> · reserva <b>RIR ${p.P[4]}</b> · descanso <b>${p.P[3]}</b>. Objetivo semanal: cerca de 10 séries por grupo muscular e cada grupo treinado 2x/semana (ACSM, 2026).${p.rmL?' '+p.rmL:''}</p>
  ${p.S.map(([n,L])=>`<h4>Sessão ${n}</h4><table class="plt"><tr><th>Padrão</th><th>Exercício (sugestão)</th><th>Séries × reps</th></tr>${L.map(([a,b])=>`<tr><td>${a}</td><td>${b}</td><td>${p.P[2]} × ${p.P[0]}</td></tr>`).join('')}</table>`).join('')}
  <h4>Aquecimento e cárdio</h4><p>Aquecimento 5–10 min (cárdio leve + mobilidade + 1–2 séries de aproximação). Cárdio: ${p.cTxt}. ${p.z}</p>
  <h4>Progressão</h4><p>Dupla progressão: quando todas as séries chegam ao topo das repetições com a reserva pretendida, subir 2,5–5% a carga. Semanas 1–2 técnica (RIR 3); 3–6 aumentar volume e carga; semana 7 mais leve; semana 8 reavaliação.</p>
  <p class="plf">Sugestões de exercícios genéricas: ajusta à tua sala, ao histórico e às preferências do cliente. Fontes: ACSM Position Stand 2026; OMS 2020; PAR-Q+ 2025.</p>
  <div class="mbtns"><button class="pri" id="plCopy">Copiar plano</button><button id="plPC">Criar na Premium Coach</button><button id="plX">Fechar</button></div><div id="plPCbox"></div><p class="msg" id="plMsg" style="color:#e2c485;font-size:13px;margin-top:8px"></p>`}
$('bPlano').addEventListener('click',()=>{calc();$('plBox').innerHTML=planoHTML(planoGerar());$('plModal').classList.add('on');$('plCopy').focus()});
$('plModal').addEventListener('click',async e=>{if(e.target.id==='plPC'){e.target.disabled=true;planoPC();return}if(e.target.id==='plX'||e.target.id==='plModal')$('plModal').classList.remove('on');
  if(e.target.id==='plCopy'){const t=[...$('plBox').querySelectorAll('h3,h4,p:not(.msg),li,.plg div,tr')].map(el=>el.tagName==='TR'?[...el.children].map(c=>c.textContent).join(' | '):el.tagName==='H4'?'\n'+el.textContent.toUpperCase():el.tagName==='LI'?'• '+el.textContent:el.matches('.plg div')?el.children[0].textContent+': '+el.children[1].textContent:el.textContent.replace(/\s+/g,' ').trim()).join('\n');
    try{await navigator.clipboard.writeText(t);$('plMsg').textContent='Plano copiado. Cola-o na Premium Coach ou na OVG.'}catch(err){$('plMsg').textContent='Não foi possível copiar neste navegador.'}}});

