/* v39: motor do plano. Regras visíveis: cada decisão guarda o motivo e de onde veio (resposta, teste ou norma).
   Base: ACSM Position Stand 2026 (≥2 sessões/semana, 2–3 séries, ≥10 séries semanais por músculo para hipertrofia); Iversen et al. 2021
   (pouco tempo: multiarticulares, ≥4 séries semanais por músculo, superséries); OMS 2020; Smith et al. 2017 (dor ligeira durante o exercício não impede bons resultados).
   Critérios do Luís: 2 a 4 exercícios por músculo, descanso conforme a exigência, periodização, aprovação final sempre dele.
   Campos: n nome · id Premium Coach (null = não existe no catálogo) · g só ginásio · m material em casa · ev zonas com dor a evitar · mu direto · se indireto · iso · uni · dur segundos · bw sem carga regulável */
var PX={
 legp:{n:'Leg press 45°',id:'01183',g:1,mu:['qua'],se:['glu'],s:'Costas e anca sempre apoiadas; não bloquear os joelhos.'},
 goblet:{n:'Agachamento goblet',id:'01276',m:['halt'],ev:['joe','tor'],mu:['qua'],se:['glu'],s:'Peso junto ao peito, joelhos na direção dos pés.'},
 caixa:{n:'Agachamento até ao banco com halteres',id:'00199',m:['halt'],ev:['lom'],mu:['qua'],se:['glu'],s:'Tocar no banco sem cair; subir com o pé todo no chão.'},
 elsq:{n:'Agachamento com elástico',id:'00660',m:['elas'],ev:['joe'],bw:1,mu:['qua'],se:['glu'],s:'Elástico bem preso debaixo dos pés, tronco direito.'},
 sqlivre:{n:'Agachamento sem carga',id:'00775',ev:['joe'],bw:1,mu:['qua'],se:['glu'],s:'Descer até onde a coluna se mantém neutra.'},
 sentar:{n:'Levantar e sentar de uma cadeira firme',id:'03886',bw:1,mu:['qua'],se:['glu'],s:'Cadeira encostada à parede; descer devagar, em 3 segundos.'},
 ext:{n:'Cadeira extensora',id:'01210',g:1,ev:['joe'],iso:1,mu:['qua'],s:'Eixo da máquina alinhado com o joelho; descer controlado.'},
 rdl:{n:'Peso morto romeno com halteres',id:'01181',m:['halt'],ev:['lom'],mu:['pos'],se:['glu'],s:'Anca para trás, coluna neutra, halteres junto às pernas.'},
 hipt:{n:'Hip thrust com barra',id:'01175',g:1,ev:['anc'],mu:['glu'],se:['pos'],s:'Queixo recolhido; terminar com a bacia nivelada, sem arquear a lombar.'},
 stiffel:{n:'Peso morto romeno com elástico',id:'03212',m:['elas'],ev:['lom'],bw:1,mu:['pos'],se:['glu'],s:'Joelhos ligeiramente fletidos, coluna neutra.'},
 ponteb:{n:'Elevação da anca com as costas apoiadas no banco ou sofá',id:'01118',bw:1,ev:['anc'],mu:['glu'],se:['pos'],s:'Apoio firme que não deslize; subir até alinhar joelho, anca e ombro.'},
 ponte:{n:'Ponte de glúteos no chão',id:'03650',bw:1,mu:['glu'],se:['pos'],s:'Pés perto dos glúteos; subir sem arquear a lombar.'},
 ponteab:{n:'Ponte de glúteos com elástico acima dos joelhos',id:'04075',m:['elas'],bw:1,mu:['glu'],se:['pos'],s:'Joelhos sempre a empurrar o elástico para fora.'},
 cflex:{n:'Cadeira flexora',id:'01211',g:1,iso:1,mu:['pos'],s:'Anca encostada; voltar devagar.'},
 mflex:{n:'Mesa flexora',id:'01182',g:1,ev:['lom'],iso:1,mu:['pos'],s:'Anca colada ao banco.'},
 stepup:{n:'Subida ao banco com halteres',id:'01180',m:['halt'],ev:['joe'],uni:1,mu:['qua'],se:['glu'],s:'Banco firme à altura do joelho ou abaixo; não impulsionar com a perna de trás.'},
 afundo:{n:'Afundo com halteres',id:'01607',m:['halt'],ev:['joe','anc','tor'],uni:1,mu:['qua'],se:['glu'],s:'Passo largo, tronco direito, joelho na direção do pé.'},
 bulg:{n:'Agachamento búlgaro com halteres',id:'01240',m:['halt'],ev:['joe','anc','tor'],uni:1,mu:['qua'],se:['glu'],s:'Começar sem carga para acertar a distância ao banco.'},
 afpc:{n:'Afundo sem carga',id:'00434',ev:['joe','anc','tor'],uni:1,bw:1,mu:['qua'],se:['glu'],s:'Mão numa parede se faltar equilíbrio.'},
 abdut:{n:'Cadeira abdutora',id:'01950',g:1,iso:1,mu:['glu'],s:'Costas apoiadas; fechar devagar.'},
 supm:{n:'Supino na máquina',id:'00406',g:1,ev:['omb'],mu:['pei'],se:['tri','omb'],s:'Pegas à altura do meio do peito, omoplatas encostadas.'},
 suph:{n:'Supino com halteres',id:'01208',m:['halt','banco'],ev:['omb'],mu:['pei'],se:['tri','omb'],s:'Omoplatas juntas; cotovelos a cerca de 45° do tronco.'},
 supn:{n:'Supino com halteres, pega neutra',id:'00762',m:['halt','banco'],mu:['pei'],se:['tri','omb'],s:'Cotovelos junto ao corpo; descer só até onde o ombro fica confortável.'},
 supi:{n:'Supino inclinado com halteres',id:'00219',m:['halt','banco'],ev:['omb'],mu:['pei'],se:['omb','tri'],s:'Banco a cerca de 30°; punhos direitos.'},
 flexb:{n:'Flexões de braços',id:'00465',ev:['omb','pun'],bw:1,mu:['pei'],se:['tri','omb'],s:'Corpo em linha; parar quando a bacia descair.'},
 flexj:{n:'Flexões com apoio nos joelhos',id:'01718',ev:['omb','pun','joe'],bw:1,mu:['pei'],se:['tri','omb'],s:'Linha direita dos joelhos aos ombros.'},
 flexi:{n:'Flexões com as mãos num apoio alto',id:'02047',ev:['omb','pun'],bw:1,mu:['pei'],se:['tri','omb'],s:'Bancada ou banco firme; quanto mais alto o apoio, mais fácil.'},
 supel:{n:'Supino de pé com elástico',id:'02046',m:['elas'],bw:1,mu:['pei'],se:['tri','omb'],s:'Elástico preso à altura do peito, num ponto seguro.'},
 press:{n:'Press de ombros sentado com halteres',id:'01195',m:['halt'],ev:['omb','cer','lom'],mu:['omb'],se:['tri'],s:'Costas apoiadas, sem arquear a lombar.'},
 pressalt:{n:'Press de ombros alternado com halteres',id:'01907',m:['halt'],ev:['omb','cer','lom'],mu:['omb'],se:['tri'],s:'Sentado; um braço de cada vez, sem inclinar o tronco.'},
 desel:{n:'Press de ombros com elástico',id:'00932',m:['elas'],ev:['omb','cer'],bw:1,mu:['omb'],se:['tri'],s:'Abdominal firme; subir ligeiramente à frente da cabeça.'},
 lat:{n:'Elevação lateral com halteres',id:'00238',m:['halt'],ev:['omb'],iso:1,mu:['omb'],s:'Até à altura do ombro, sem balanço.'},
 latel:{n:'Elevação lateral com elástico',id:'00938',m:['elas'],ev:['omb'],iso:1,bw:1,mu:['omb'],s:'Até à altura do ombro, sem encolher o pescoço.'},
 remb:{n:'Remada sentado no cabo',id:'01667',g:1,ev:['lom'],mu:['cos'],se:['bic'],s:'Tronco quieto; puxar com os cotovelos.'},
 remart:{n:'Remada na máquina, pega neutra',id:'01219',g:1,mu:['cos'],se:['bic'],s:'Peito apoiado; juntar as omoplatas no fim.'},
 serrote:{n:'Remada com halter e apoio no banco',id:'01305',m:['halt'],uni:1,mu:['cos'],se:['bic'],s:'Mão e joelho bem apoiados, coluna neutra.'},
 remcurv:{n:'Remada curvada com halteres',id:'00201',m:['halt'],ev:['lom'],mu:['cos'],se:['bic'],s:'Tronco inclinado, coluna neutra, joelhos fletidos.'},
 remel:{n:'Remada sentado com elástico',id:'02101',m:['elas'],bw:1,mu:['cos'],se:['bic'],s:'Elástico preso num ponto seguro; tronco direito.'},
 supw:{n:'Superman em W no chão',id:'02679',ev:['lom','cer','omb'],bw:1,mu:['cos'],se:['omb'],s:'Olhar para o chão; juntar as omoplatas sem forçar a lombar.'},
 pux:{n:'Puxada à frente',id:'00126',g:1,ev:['omb'],mu:['cos'],se:['bic'],s:'Puxar até ao cimo do peito, nunca atrás da cabeça.'},
 puxn:{n:'Puxada à frente, pega neutra',id:'01666',g:1,mu:['cos'],se:['bic'],s:'Palmas viradas uma para a outra; ombros longe das orelhas.'},
 puxel:{n:'Puxada com elástico',id:'00935',m:['elas'],ev:['omb'],bw:1,mu:['cos'],se:['bic'],s:'Elástico preso em cima com fixador de porta; porta trancada.'},
 post:{n:'Crucifixo inverso com halteres',id:'01367',m:['halt'],ev:['lom'],iso:1,mu:['omb'],se:['cos'],s:'Carga leve; abrir sem encolher os ombros.'},
 postel:{n:'Crucifixo inverso com elástico',id:'00655',m:['elas'],iso:1,bw:1,mu:['omb'],se:['cos'],s:'Braços à altura do peito, movimento lento.'},
 curl:{n:'Curl de bíceps com halteres',id:'01363',m:['halt'],ev:['cot','pun'],iso:1,mu:['bic'],s:'Cotovelos junto ao corpo.'},
 martelo:{n:'Curl martelo com halteres',id:'00218',m:['halt'],ev:['cot'],iso:1,mu:['bic'],s:'Polegares para cima, punhos direitos.'},
 curlel:{n:'Curl de bíceps com elástico',id:'02195',m:['elas'],ev:['cot'],iso:1,bw:1,mu:['bic'],s:'Cotovelos junto ao corpo; descer devagar.'},
 tric:{n:'Tríceps na polia com corda',id:'01335',g:1,ev:['cot'],iso:1,mu:['tri'],s:'Cotovelos fixos ao lado do tronco.'},
 testa:{n:'Extensão de tríceps deitado com halteres',id:'01429',m:['halt'],ev:['cot','omb'],iso:1,mu:['tri'],s:'Cotovelos apontados ao teto; descer devagar ao lado da cabeça.'},
 tricel:{n:'Tríceps com elástico',id:'02872',m:['elas'],ev:['cot'],iso:1,bw:1,mu:['tri'],s:'Cotovelos fixos; esticar sem bater no fim.'},
 gemm:{n:'Elevação de gémeos com carga',id:'01170',g:1,ev:['tor'],iso:1,mu:['gem'],s:'Pausa de 1 segundo em cima e em baixo.'},
 gempe:{n:'Elevação de gémeos de pé',id:'00858',ev:['tor'],iso:1,bw:1,mu:['gem'],s:'Mão na parede para equilíbrio.'},
 prancha:{n:'Prancha frontal',id:'00336',ev:['omb','lom'],dur:30,iso:1,bw:1,mu:['cor'],s:'Respirar sempre; parar quando a bacia descair.'},
 pallof:{n:'Pallof press no cabo',id:'00780',g:1,uni:1,iso:1,mu:['cor'],s:'Resistir à rotação; bacia virada para a frente.'},
 pallofel:{n:'Pallof press com elástico',id:'00648',m:['elas'],uni:1,iso:1,bw:1,mu:['cor'],s:'Resistir à rotação; expirar ao esticar.'},
 plat:{n:'Prancha lateral',id:'00504',ev:['omb'],dur:20,uni:1,iso:1,bw:1,mu:['cor'],s:'Pode começar com os joelhos apoiados.'},
 dead:{n:'Dead bug',id:null,uni:1,iso:1,bw:1,mu:['cor'],s:'Lombar sempre em contacto com o chão.'},
 bird:{n:'Bird dog (quatro apoios)',id:null,ev:['pun','joe'],uni:1,iso:1,bw:1,mu:['cor'],s:'Esticar braço e perna contrários sem rodar a bacia.'},
 equil:{n:'Equilíbrio num pé, junto a uma parede',id:null,dur:30,uni:1,iso:1,bw:1,eq:1,mu:[],s:'Sempre com um apoio ao alcance da mão.'}};
var PPAD={sq:['Joelho dominante',['legp','goblet','caixa','elsq','sqlivre','sentar'],['goblet','legp','caixa','elsq','sqlivre','sentar']],
 hg:['Anca dominante',['hipt','rdl','stiffel','ponteb','ponteab','ponte'],['rdl','hipt','stiffel','ponteb','ponteab','ponte']],
 un:['Uma perna de cada vez',['stepup','afundo','afpc','legp','caixa','sentar','abdut','ponteab'],['bulg','afundo','stepup','afpc','legp','caixa','sentar','abdut','ponteab']],
 ham:['Posterior da coxa',['cflex','mflex','rdl','stiffel','ponteb','ponte']],qd:['Quadríceps',['ext','goblet','sqlivre']],abd:['Glúteos',['abdut','ponteab']],
 ph:['Empurrar horizontal',['supm','suph','supi','supn','F','supel'],['suph','supi','supm','supn','F','supel']],
 pv:['Empurrar vertical',['press','pressalt','desel','lat','latel']],rh:['Puxar horizontal',['remb','remart','serrote','remcurv','remel','supw']],
 rv:['Puxar vertical',['pux','puxn','puxel','remcurv','serrote','remel']],dl:['Ombro lateral',['lat','latel']],po:['Postura e ombro posterior',['post','postel','supw']],
 bi:['Bíceps',['curl','martelo','curlel']],tr:['Tríceps',['tric','testa','tricel']],ge:['Gémeos',['gemm','gempe']],co:['Core',['prancha','pallof','plat','pallofel','dead']],eq:['Equilíbrio',['equil']]};
var PMU={qua:'Quadríceps',glu:'Glúteos',pos:'Posterior da coxa',pei:'Peito',cos:'Costas',omb:'Ombros',bic:'Bíceps',tri:'Tríceps',gem:'Gémeos',cor:'Core'};
/* dor forte: padrões que não se carregam até haver avaliação */
var PZF={cer:['pv'],omb:['ph','pv','rv','dl','po'],cot:['bi','tr'],pun:[],lom:['hg','sq'],anc:['hg','un','abd'],joe:['sq','un','qd'],tor:['un','ge']};
var PTPL={A:['sq','ph','rh','hg','co','pv','bi','ge'],B:['un','rv','ph','hg','co','dl','tr','po'],C:['sq','rh','pv','ham','co','abd','bi','tr'],
 Sup:['ph','rh','pv','rv','ph','dl','bi','tr'],Inf:['sq','hg','un','ham','co','ge','abd'],Emp:['ph','pv','ph','dl','tr'],Pux:['rv','rh','rh','po','bi']};
var PDN=['seg','ter','qua','qui','sex','sáb','dom'];

function planoGerar(ov){ov=ov||{};const x=R,obj=x.obj||'Saúde e bem-estar',at=+$('ativ').value,V=k=>$(k)?$(k).value:'',T=x.testes||{cats:[],all:[]},cat=id=>(T.cats.find(c=>c.id===id)||{}).avg;
  const lv=x.pqL||0,auth=x.pqAuth,ex=V('ad_exp'),lim=lv&&!auth,idd=x.idade||0,W=[],cuid=[],porque=(d,m)=>W.push([d,m]);
  const ini=ex?ex!=='treina':at<=1.375,dResp=+V('ad_dias')||0,mResp=+V('ad_min')||0,lResp=V('ad_loc');
  const D=+ov.dias||dResp||(at<=1.375?3:4),M=+ov.min||mResp||60,L=ov.loc||lResp||'gin',mat=V('ad_mat').split(',').filter(k=>AD_MAT[k]);
  const Z=V('ad_dor').split(',').filter(z=>z!=='nada'&&AD_ZON[z]),forte=V('ad_dorN')==='for',fmsS=V('t_dsq')==='0',fmsO=V('t_shm')==='0';
  /* 1. dias e divisão */
  let f=D,ses,div;const muito=!ini&&M>=45&&(obj==='Hipertrofia'||obj==='Força');
  if(ini){f=Math.min(D,3)}else if(D>=5&&!muito)f=4;
  if(f===1){ses=[['A','A',[0]]];div='Corpo inteiro'}else if(f===2){ses=[['A','A',[0]],['B','B',[3]]];div='Corpo inteiro A/B'}
  else if(f===3&&ini){ses=[['A','A',[0,4]],['B','B',[2]]];div='Corpo inteiro A/B alternado'}else if(f===3){ses=[['A','A',[0]],['B','B',[2]],['C','C',[4]]];div='Corpo inteiro A/B/C'}
  else if(f===4){ses=[['Superior','Sup',[0,3]],['Inferior','Inf',[1,4]]];div='Superior / Inferior (2x cada)'}
  else if(f===5){ses=[['Superior','Sup',[0]],['Inferior','Inf',[1]],['Empurrar','Emp',[2]],['Puxar','Pux',[3]],['Pernas','Inf',[4]]];div='Superior / Inferior + Empurrar / Puxar / Pernas'}
  else{ses=[['Empurrar','Emp',[0,3]],['Puxar','Pux',[1,4]],['Pernas','Inf',[2,5]]];div='Empurrar / Puxar / Pernas (2x cada)'}
  const cd=D-f;
  porque(`${D} ${D===1?'dia':'dias'} por semana`,ov.dias&&+ov.dias!==dResp?'escolhido por ti agora':dResp?'foi o que disse conseguir':`sem resposta: parti do nível de atividade (${at<=1.375?'baixo':'regular'})`);
  if(cd)porque(`${f} de força + ${cd} de cárdio`,ini?'está a começar: 2 a 3 dias de força chegam e deixam recuperar':'4 dias de força já treinam cada músculo 2x; os outros servem o coração');
  porque(div,f===1?'com 1 dia, o corpo todo na mesma sessão':f<=3?'com poucos dias, cada músculo é treinado mais vezes por semana':'permite treinar cada músculo 2x por semana');
  if(f===1)cuid.push('Com 1 dia por semana fica abaixo do mínimo recomendado (2 dias de força, OMS e ACSM). É um começo: combina quando passa a 2.');
  porque(M===60?'Até 1 hora por treino':`${M} minutos por treino`,ov.min&&+ov.min!==mResp?'escolhido por ti agora':mResp?'é o tempo que tem':'sem resposta: assumi 1 hora');
  /* 2. local e material */
  const casa=L==='casa',tem=e=>casa?!e.g&&(e.m||[]).every(k=>mat.includes(k)):true,temCasa=e=>!e.g&&(e.m||[]).every(k=>mat.includes(k));
  const MN={halt:'halteres',elas:'elásticos',banco:'banco'},matT=mat.filter(k=>MN[k]).map(k=>MN[k]).join(', ')||'sem material';
  porque(casa?`Treino em casa (${matT})`:L==='amb'?'Ginásio, com opção para casa':'Ginásio',ov.loc&&ov.loc!==lResp?'escolhido por ti agora':lResp?'foi o local que escolheu':'sem resposta: assumi o ginásio');
  if(casa&&!mat.includes('elas')&&!mat.includes('halt'))cuid.push('Sem material, os exercícios de puxar para as costas ficam fracos. Um elástico com fixador de porta resolve quase tudo: vale a pena sugerir.');
  /* 3. saúde, dores e movimento */
  if(x.pqInc)cuid.push(`NÃO iniciar o plano: ${x.pqInc===7?'o PAR-Q+ ainda não foi respondido':'o PAR-Q+ está incompleto'}. Completa a etapa Segurança.`);
  if(lv===3&&!auth)cuid.unshift('NÃO iniciar o plano: o PAR-Q+ indica avaliação médica antes de qualquer treino. Este rascunho fica pendente.');
  else if(lim)cuid.unshift('Até haver autorização médica: só intensidade moderada (esforço percebido ≤ 5–6 em 10), sem testes máximos nem treino intenso (PAR-Q+).');
  else if(lv&&auth)cuid.unshift('Respeitar os limites escritos na autorização médica.');
  if(x.bp&&x.bp.g>=2)cuid.push('Tensão acima do ótimo: medir no início das sessões, evitar apneia/Valsalva e cargas máximas.');
  const zN=z=>AD_ZON[z].toLowerCase(),fora=new Set();
  if(Z.length){const zt=Z.map(zN).join(', ');
    if(forte){Z.forEach(z=>PZF[z].forEach(p=>fora.add(p)));porque(`Sem carregar: ${zt}`,'disse ter dor forte');cuid.push(`Dor forte (${zt}): não carregar essa zona e encaminhar para médico ou fisioterapeuta antes de avançar.`)}
    else{porque(`Exercícios trocados por causa de: ${zt}`,'dores que indicou');cuid.push(`Dor (${zt}): escolhi variantes que costumam ser melhor toleradas. Aceita no máximo um desconforto ligeiro (até 3 em 10) que passe em 24 horas; se piorar de treino para treino, reduz e encaminha.`)}}
  if(fmsS){fora.add('sq');cuid.push('Dor no agachamento profundo (FMS 0): não carregar esse padrão até avaliação por fisioterapeuta ou médico.')}
  if(fmsO){['pv','rv','dl'].forEach(p=>fora.add(p));cuid.push('Dor na mobilidade do ombro (FMS 0): sem trabalho acima da cabeça até avaliação por fisioterapeuta ou médico.')}
  if(fmsS||fmsO)porque('Padrão com dor retirado do plano','teste FMS com pontuação 0');
  const dfc=ARTIC.filter(a=>V(a[0])==='d'),mb=dfc.map(a=>a[1]),ZD={t_ar_tor:'tor',t_ar_omb:'omb'},evitar=new Set(Z);dfc.forEach(a=>ZD[a[0]]&&evitar.add(ZD[a[0]]));
  if(mb.length){porque(`Mobilidade de ${mb.join(', ')} no aquecimento`,'défice no mapa articular');cuid.push(`Mobilidade dirigida no aquecimento: ${mb.join(', ')}.`)}
  if((x.pq||[])[5])cuid.push('Problema ósseo/articular (PAR-Q+ P6): escolher variantes sem dor e evitar carregar a zona afetada.');
  if((x.pq||[])[4])cuid.push('Medicação crónica: se afetar a FC, controlar o cárdio pela perceção de esforço.');
  /* 4. parâmetros: repetições, intensidade, séries, descanso (s), RIR */
  let P={Força:['3–6','80–85% de 1RM',3,150,'1–3'],Hipertrofia:['6–12','67–80% de 1RM',3,105,'1–3'],'Mobilidade e postura':['10–15','moderada',3,60,'3–4'],'Regresso ao treino / pós-lesão':['10–15','ligeira a moderada',2,75,'3–4']}[obj]||['8–15','60–75% de 1RM',3,75,'2–3'];P=[...P];
  if(lim||(x.bp&&x.bp.g>=3)){P=['10–15','moderada (esforço ≤ 5–6 em 10)',2,90,'4–5'];porque('Esforço moderado, 10–15 repetições',lim?'PAR-Q+ sem autorização médica':'tensão arterial elevada')}
  else if(ini){P[2]=2;if(obj==='Força'){P[0]='6–10';P[1]='70–80% de 1RM';P[4]='2–3';P[3]=120;porque('6–10 repetições em vez de 3–6','está a começar: primeiro a técnica, depois as cargas altas')}
    porque('2 séries por exercício para começar',ex==='nunca'?'nunca treinou':ex==='parou'?'esteve parado':'nível de atividade baixo')}
  else if(casa&&obj==='Força')cuid.push('Força em casa: sem cargas pesadas, o ganho máximo fica limitado. Usa variantes mais difíceis e termina perto do limite (RIR 1–2).');
  /* 5. testes fracos mudam a ordem e as séries */
  const sc=nm=>{const t=(T.all||[]).find(t=>t.nome.startsWith(nm));return t?t.score:null},sF=sc('Flexões de braços'),sC=sc('Levantar e sentar'),ext={},alt=[];
  if(sF!=null&&sF<=2){ext.ph=1;porque('Empurrar com mais uma série e uma variante mais fácil','flexões abaixo do esperado para a idade')}
  if(sC!=null&&sC<=2){ext.sq=1;porque('Pernas primeiro e com mais uma série','levantar da cadeira abaixo do esperado')}
  const cE=cat('equil'),eqW=(cE!=null&&cE<2.5)||idd>=65;if(eqW)porque('Exercício de equilíbrio em cada sessão',cE!=null&&cE<2.5?'equilíbrio abaixo da média':'65 anos ou mais (OMS)');
  const F=sF!=null&&sF<=2||sF==null&&ini?'flexi':x.sexo==='f'?'flexj':'flexb';
  /* 6. sessões: exercícios por prioridade até encher o tempo */
  const par=M<=30&&!lim&&idd<70,aq=M<=20?3:M<=30?5:8,fimT=M>=45?2:0,maxE=ini?6:obj==='Força'?6:8,usados={},porMus={},falta=new Set();
  if(par)porque('Exercícios aos pares (superséries)','poupa cerca de metade do tempo com o mesmo volume');
  const val=(k,p)=>{const e=PX[k];return e&&tem(e)&&!(e.ev||[]).some(z=>evitar.has(z))};
  const lista=p=>{let l=PPAD[p][ini?1:2]||PPAD[p][1];l=l.flatMap(k=>k==='F'?[F,F==='flexi'?'flexj':'flexi']:[k]);if(p==='co'&&Z.includes('lom'))l=['pallof','dead','bird','pallofel'];return l};
  const escolhe=(p,na)=>{const l=lista(p).filter(k=>val(k)&&!na.includes(k));if(!l.length)return null;if(p==='un'){const q=l.filter(k=>PX[k].mu[0]==='qua');if(q.length)return q.find(k=>!usados[k])||q[0]}return l.find(k=>!usados[k])||l[0]};
  const dt=e=>{const r=(P[0].match(/\d+/g)||[8,12]).map(Number),m=e.dur||(e.iso?12:e.bw?15:(r[0]+r[1])/2)*3.5;return m*(e.uni?2:1)};
  const dsc=e=>e.iso||e.eq?60:P[3],tempo=E=>{let t=0;for(let i=0;i<E.length;i++){const a=E[i],b=par&&E[i+1];if(b){const n=Math.max(a.ns,b.ns);t+=n*(dt(a.e)+dt(b.e)+15+Math.min(75,Math.max(dsc(a.e),dsc(b.e))))+60;i++}else t+=a.ns*(dt(a.e)+dsc(a.e))-dsc(a.e)+60}return t/60};
  const S=ses.map(([nome,tp,dd])=>{let tpl=[...PTPL[tp]];if(ext.ph&&tpl.includes('ph'))tpl=['ph',...tpl.filter((p,i)=>i!==tpl.indexOf('ph'))];if(ext.sq&&tpl.includes('sq'))tpl=['sq',...tpl.filter(p=>p!=='sq')];
    if(obj==='Mobilidade e postura'&&!['Inf','Emp'].includes(tp)){tpl=tpl.filter(p=>p!=='po');tpl.splice(3,0,'po')}
    if(eqW&&['A','B','C','Inf'].includes(tp))tpl.splice(3,0,'eq');
    const E=[],disp=M-aq-fimT;for(const p of tpl){if(E.length>=maxE)break;if(fora.has(p)){falta.add(p);continue}const k=escolhe(p,E.map(z=>z.k));if(!k){falta.add(p);continue}
      const e=PX[k],mu=e.mu[0];if(mu&&!usados[k]&&(porMus[mu]||0)>=4)continue;const it={p,k,e,ns:Math.min(2,P[2])};if(tempo([...E,it])>disp&&E.length>=3)continue;E.push(it);if(mu&&!usados[k])porMus[mu]=(porMus[mu]||0)+1;usados[k]=1}
    const sobe=q=>{for(const it of E){const alvo=it.e.eq?2:P[2]+(q?(ext[it.p]||0):0);while(it.ns<alvo){it.ns++;if(tempo(E)>disp){it.ns--;break}}}};sobe(1);
    E.forEach((it,i)=>{const e=it.e;it.pad=it.p==='rv'&&!/^pux/.test(it.k)?PPAD.rh[0]:it.p==='un'&&!e.uni?(e.mu[0]==='qua'?PPAD.sq[0]:'Glúteos'):PPAD[it.p][0];it.nome=e.n;it.id=e.id;it.rep=e.dur?`${e.dur} s`:e.iso?'10–15':e.bw&&!lim?'10–20':P[0];if(e.uni)it.lado=1;
      const alts=lista(it.p).filter(k=>k!==it.k&&PX[k]&&!(PX[k].ev||[]).some(z=>evitar.has(z))&&!E.some(o=>o.k===k)),c=L==='amb'?alts.find(k=>temCasa(PX[k])):alts.find(k=>tem(PX[k]));it.alt=c||null;
      it.parN=par&&(i%2?E[i-1]:E[i+1])?String.fromCharCode(65+(i>>1)):'';it.pausa=par&&it.parN?(i%2?Math.min(75,Math.max(dsc(e),dsc(E[i-1].e))):15):dsc(e)});
    return{nome,dias:dd,E,min:Math.round(tempo(E)+aq+fimT)}});
  /* 7. volume semanal: séries diretas = 1, indiretas = 0,5 */
  const vol={};S.forEach(s=>s.E.forEach(it=>{it.e.mu.forEach(m=>{(vol[m]=vol[m]||{d:0,t:0,ex:new Set()});vol[m].d+=it.ns*s.dias.length;vol[m].t+=it.ns*s.dias.length;vol[m].ex.add(it.k)});(it.e.se||[]).forEach(m=>{(vol[m]=vol[m]||{d:0,t:0,ex:new Set()});vol[m].t+=it.ns*s.dias.length*.5;vol[m].ex.add(it.k)})}));
  const VOL=Object.keys(PMU).map(m=>vol[m]?{m,nome:PMU[m],d:vol[m].d,t:vol[m].t,ex:vol[m].ex.size}:{m,nome:PMU[m],d:0,t:0,ex:0}),gr=['qua','glu','pos','pei','cos','omb'];
  const pouco=VOL.filter(v=>gr.includes(v.m)&&v.t<4),um=VOL.filter(v=>gr.includes(v.m)&&v.ex===1),nd=[...falta].filter(p=>!S.some(s=>s.E.some(i=>i.p===p)));
  if(pouco.length)cuid.push(`Volume baixo (menos de 4 séries por semana): ${pouco.map(v=>v.nome.toLowerCase()).join(', ')}. Mais um dia ou mais 10 minutos resolvia.`);
  if(um.length)cuid.push(`Só 1 exercício para: ${um.map(v=>v.nome.toLowerCase()).join(', ')}. Abaixo dos teus 2 por músculo; não coube no tempo, no material ou por causa da dor.`);
  if(nd.length)cuid.push(`Ficou de fora: ${nd.map(p=>PPAD[p][0].toLowerCase()).join(', ')} (dor, teste ou falta de material). Decide tu se há alternativa.`);
  const vazias=S.filter(s=>s.E.length<3);if(vazias.length)cuid.push(`Sessão ${vazias.map(s=>s.nome).join(' e ')} com menos de 3 exercícios: com estas limitações o plano automático não chega. Completa-o tu ou revê o local e o material.`);
  const cf=V('ad_conf');if(cf!==''&&+cf<=6)cuid.push(`Confiança ${cf}/10: nas primeiras 2 semanas conta como sucesso fazer ${Math.max(1,f-1)} ${f-1>1?'treinos':'treino'}, e só depois sobe.`);
  const semDias=[V('ad_bar1'),V('ad_bar2')].includes('turnos');if(semDias)porque('Treinos sem dia fixo','trabalha por turnos: faz o seguinte da lista quando puder');
  if([V('ad_bar1'),V('ad_bar2')].includes('saber'))cuid.push('Disse não saber o que fazer: mantém estes exercícios pelo menos 4 semanas e envia um vídeo de cada um.');
  /* 8. carga inicial e cárdio */
  const rmEx=V('t_rm_ex'),rmKg=n('t_rm_kg'),rmR=n('t_rm_reps');let rmL='';
  if(rmKg&&rmR&&rmR<=10&&!lim){const rm=rmKg*36/(37-rmR),pc=obj==='Força'?(ini?[.7,.8]:[.8,.85]):obj==='Hipertrofia'?[.67,.8]:[.6,.75];rmL=`Carga inicial em ${rmEx||'o exercício testado'}: ${f0(rm*pc[0])}–${f0(rm*pc[1])} kg (1RM estimado ${f1(rm)} kg, Brzycki).`}
  const cC=cat('cardio'),fraco=cC!=null&&cC<2.5,mC=Math.min(30,M);if(fraco)porque('Cárdio reforçado','capacidade cardiorrespiratória abaixo da média');
  const cTxt=(cd?`${cd}x por semana, ${mC} min em ritmo moderado (consegue falar), nos dias sem força`:fraco||obj==='Perda de gordura'||obj==='Resistência e condicionamento'?'nos dias sem treino, caminhar 20–30 min a bom ritmo, pelo menos 3x por semana':'nos dias sem treino, caminhar 20–30 min, 2x por semana')+'. Subir 5 min por semana até somar 150 min semanais (OMS)';
  const z=(()=>{try{return $('zn')&&$('zn').innerText.trim()?'Usar as zonas de FC calculadas na avaliação.':''}catch(e){return ''}})();
  return {obj,ini,dias:D,forca:f,cd,min:M,loc:L,split:div,P,S,cuid,W,VOL,rmL,cTxt,z,par,aq,mb,semDias,lim,nome:x.nome,data:x.data,reav:x.reav||addDays(x.data,56)}}
