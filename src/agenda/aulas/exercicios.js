/* Preparador de aulas: biblioteca de exercícios.
   id | nome | padrão | músculos (o 1.º é o principal) | material | impacto 0-2 | nível 1-3 | marcas | mais fácil | mais difícil | dica
   marcas: L = um lado de cada vez, T = no chão (tapete)
   material: pc peso do corpo, bar barra, hal halteres, dis disco, kb kettlebell, ela elástico, ste step, cor corda */
(()=>{
const B=`
ag1|Agachamento|ag|quad,glut|pc|0|1||Amplitude curta, mãos à frente|Pausa de 2 s em baixo|Joelhos na linha dos pés, peito aberto
ag2|Agachamento com barra atrás|ag|quad,glut|bar|0|2||Só com a barra|Descida em 3 s|Barra no trapézio, tronco firme
ag3|Agachamento frontal com barra|ag|quad,abd|bar|0|3||Disco ao peito em vez da barra|Pausa de 2 s em baixo|Cotovelos altos, tronco direito
ag4|Agachamento sumo com barra|ag|add,quad,glut|bar|0|2||Sem carga|Descida em 3 s|Pés largos e virados para fora, joelhos seguem os pés
ag5|Agachamento com disco ao peito|ag|quad,glut|dis|0|1||Sem disco|Estender o disco à frente em baixo|Cotovelos junto ao corpo, desce entre as ancas
ag6|Agachamento goblet|ag|quad,glut|kb|0|2||Kettlebell mais leve|Pausa de 2 s em baixo|Kettlebell junto ao peito, peso no pé todo
ag7|Agachamento isométrico|ag|quad,glut|pc|0|1||Mais alto|Pequenos pulsos em baixo|Respira, coxas o mais paralelas que conseguires
ag8|Agachamento com press|ag|quad,omb,glut|hal|0|2||Separar: agacha, sobe e só depois press|Ritmo contínuo|Sobe das pernas e aproveita o impulso
ag9|Agachamento com elástico acima dos joelhos|ag|quad,glut|ela|0|1||Sem elástico|Passo lateral em cada subida|Empurra o elástico para fora
ag10|Agachamento sumo com kettlebell|ag|add,glut,quad|kb|0|2||Sem carga|Em cima de dois discos, mais fundo|Kettlebell desce na vertical entre os pés
ag11|Agachamento com salto|ag|quad,glut,gem|pc|2|3||Subir em pontas, sem saltar|Dois saltos seguidos|Aterra suave, joelhos fletidos
ag12|Agachamento 1 e meio|ag|quad,glut|pc|0|2||Agachamento normal|Com disco ao peito|Desce, sobe metade, desce, sobe tudo
lu1|Lunge atrás alternado|lu|glut,quad|pc|0|1||Passo curto|Joelho sobe ao regressar|Joelho desce na vertical, tronco firme
lu2|Lunge atrás com barra|lu|glut,quad|bar|0|3||Sem barra|Descida em 3 s|Passo direito para trás, anca nivelada
lu3|Lunge à frente alternado|lu|quad,glut|pc|0|2||Lunge estático|Com halteres|Empurra o chão com o pé da frente para voltar
lu4|Lunge estático|lu|quad,glut|pc|0|1|L|Amplitude curta|Pulsos em baixo|Peso no pé da frente, desce na vertical
lu5|Lunge lateral|lu|add,glut,quad|pc|0|2||Menos amplitude|Com disco ao peito|Anca para trás, perna de apoio esticada
lu6|Lunge búlgaro no step|lu|quad,glut|ste|0|3|L|Lunge estático no chão|Com halteres|Pé de trás no step, tronco ligeiramente à frente
lu7|Subida ao step com joelho|lu|glut,quad|ste|0|2|L|Step mais baixo, sem joelho|Com halteres|Pé inteiro no step, sobe sem impulso de trás
lu8|Lunge atrás com halteres|lu|glut,quad|hal|0|2||Sem halteres|Joelho sobe ao regressar|Ombros para trás, halteres ao lado do corpo
lu9|Lunge cruzado atrás|lu|glut,quad|pc|0|2||Lunge atrás normal|Com disco ao peito|Cruza atrás sem rodar a anca
lu10|Lunge atrás com rotação|lu|quad,obl,glut|dis|0|2||Sem disco|Braços estendidos|Roda o tronco para a perna da frente
lu11|Lunge com salto alternado|lu|quad,glut,gem|pc|2|3||Lunge atrás alternado|Ritmo mais rápido|Troca no ar, aterra leve
hi1|Peso morto romeno com barra|hi|post,glut,lomb|bar|0|2||Só com a barra|Descida em 3 s|Anca para trás, barra junto às pernas, costas direitas
hi2|Peso morto romeno com halteres|hi|post,glut|hal|0|2||Halteres mais leves|Uma perna mais atrás|Joelhos quase fixos, sente atrás da coxa
hi3|Peso morto a uma perna|hi|post,glut,lomb|pc|0|3|L|Ponta do pé de trás apoiada|Com halter na mão contrária|Anca nivelada, tronco e perna em bloco
hi4|Swing com kettlebell|hi|glut,post,card|kb|0|3||Peso morto com kettlebell|Mais carga|A força vem da anca, braços só acompanham
hi5|Peso morto com kettlebell|hi|glut,post|kb|0|1||Kettlebell mais alto, sobre discos|Pausa de 2 s em cima|Empurra o chão, aperta os glúteos em cima
hi6|Bom dia com barra|hi|post,lomb,glut|bar|0|3||Mãos na nuca, sem barra|Descida em 3 s|Anca para trás, tronco comprido
hi7|Peso morto sumo com disco|hi|glut,add,post|dis|0|1||Sem disco|Pausa em baixo|Pés largos, disco desce entre as pernas
hi8|Puxada de anca com elástico debaixo dos pés|hi|post,glut|ela|0|1||Elástico mais solto|Pausa de 2 s em cima|Elástico curto, tronco direito em cima
gl1|Elevação da anca com barra|gl|glut,post|bar|0|2|T|Sem barra|Pausa de 2 s em cima|Barra na prega da anca, queixo ao peito
gl2|Ponte de glúteos|gl|glut,post|pc|0|1|T|Amplitude curta|Uma perna de cada vez|Empurra com os calcanhares, aperta em cima
gl3|Ponte a uma perna|gl|glut,post|pc|0|3|TL|Ponte com as duas|Pausa de 2 s em cima|Anca nivelada, joelhos à mesma altura
gl4|Ponte com disco e pulsos|gl|glut,post|dis|0|2|T|Sem disco|Três pulsos em cima|Disco na anca, movimentos curtos
gl5|Coice de glúteo em quatro apoios|gl|glut|pc|0|1|TL|Amplitude curta|Elástico acima dos joelhos|Abdominal ativo, não arqueies a lombar
gl6|Abertura lateral em quatro apoios|gl|glut,add|pc|0|1|TL|Amplitude curta|Elástico acima dos joelhos|Joelho sobe ao lado, tronco parado
gl7|Ponte com elástico e abertura|gl|glut|ela|0|2|T|Sem elástico|Abrir com a anca em cima|Abre os joelhos sem baixar a anca
gl8|Abdução deitada de lado|gl|glut|pc|0|1|TL|Joelhos fletidos|Elástico nos tornozelos|Calcanhar mais alto do que a ponta do pé
gl9|Passo lateral com elástico|gl|glut|ela|0|1||Elástico acima dos joelhos|Elástico nos tornozelos|Meio agachamento, tensão sempre no elástico
em1|Flexão|em|peito,tri,abd|pc|0|2|T|Joelhos no chão|Descida em 3 s|Corpo em bloco, cotovelos a 45 graus
em2|Flexão com mãos no step|em|peito,tri|ste|0|1||Step mais alto|Pés no step|Peito vai ao step, corpo direito
em3|Press de peito com barra no chão|em|peito,tri|bar|0|2|T|Só com a barra|Descida em 3 s|Cotovelos tocam leve no chão, punhos direitos
em4|Press de peito com halteres|em|peito,tri|hal|0|1|T|Halteres mais leves|Alternar braços com a anca em cima|Halteres por cima do peito, ombros baixos
em5|Aberturas com halteres|em|peito|hal|0|2|T|Amplitude curta|Descida em 3 s|Cotovelos ligeiramente fletidos e fixos
em6|Flexão aberta|em|peito,tri|pc|0|2|T|Joelhos no chão|Pausa em baixo|Mãos mais largas do que os ombros
em7|Flexão com toque no ombro|em|peito,abd,tri|pc|0|3|T|Joelhos no chão|Pés mais juntos|Anca parada quando tiras a mão
em8|Press de peito com elástico atrás das costas|em|peito,tri|ela|0|1||Elástico mais solto|Pausa com os braços esticados|Um pé à frente, empurra sem encolher os ombros
ho1|Press de ombros com barra|ho|omb,tri|bar|0|2||Só com a barra|Descida em 3 s|Abdominal firme, não arqueies as costas
ho2|Press de ombros com halteres|ho|omb,tri|hal|0|2||Um braço de cada vez|Descida em 3 s|Halteres à altura das orelhas
ho3|Elevação lateral|ho|omb|hal|0|1||Cotovelos fletidos|Pausa de 1 s em cima|Até à altura dos ombros, sem balanço
ho4|Elevação frontal com disco|ho|omb,abd|dis|0|1||Disco mais leve|Rodar o disco em cima|Até à altura dos olhos, joelhos soltos
ho5|Elevação lateral com elástico|ho|omb|ela|0|1||Elástico mais solto|Pausa de 1 s em cima|Pé no elástico, sobe com controlo
ho6|Remada alta com barra|ho|omb,cost|bar|0|2||Elevação lateral leve|Descida em 3 s|Pega larga, cotovelos só até aos ombros
ho7|Flexão em V|ho|omb,tri|pc|0|3|T|Amplitude curta|Pés no step|Anca alta, cabeça desce entre as mãos
ho8|Press com disco acima da cabeça|ho|omb,tri|dis|0|1||Amplitude curta|Em meio agachamento|Disco junto à cara, sobe direito
pu1|Remada inclinada com barra|pu|cost,bic|bar|0|2||Só com a barra|Pausa de 1 s em cima|Tronco inclinado e firme, puxa ao umbigo
pu2|Remada com halteres|pu|cost,bic|hal|0|1||Halteres mais leves|Pausa de 1 s em cima|Cotovelos junto ao corpo, omoplatas atrás
pu3|Remada a um braço|pu|cost,bic|hal|0|1|L|Apoio na coxa|Pausa de 1 s em cima|Puxa o cotovelo para o bolso
pu4|Aberturas inclinadas com halteres|pu|cost,omb|hal|0|2||Sem carga|Pausa de 1 s em cima|Polegares para fora, aperta as omoplatas
pu5|Remada com elástico nos pés|pu|cost,bic|ela|0|1|T|Elástico mais solto|Pausa de 2 s atrás|Sentado e direito, puxa às costelas
pu6|Abertura de elástico à frente|pu|cost,omb|ela|0|1||Mãos mais afastadas|Pausa de 2 s aberto|Braços à altura do peito, ombros baixos
pu7|Puxador com elástico acima da cabeça|pu|cost|ela|0|2||Mãos mais afastadas|Ajoelhado, pausa em baixo|Puxa os cotovelos para as costelas
pu8|Super-homem com puxada|pu|cost,lomb|pc|0|1|T|Só os braços|Pausa de 2 s em cima|Olhar no chão, puxa os cotovelos atrás
pu9|Remada em prancha|pu|cost,abd|hal|0|3|T|Joelhos no chão|Com flexão entre remadas|Pés afastados, anca parada
bi1|Curl de bíceps com barra|bi|bic|bar|0|1||Só com a barra|Descida em 3 s|Cotovelos fixos ao lado do corpo
bi2|Curl de bíceps com halteres|bi|bic|hal|0|1||Alternado|Pausa a meio|Sem balanço do tronco
bi3|Curl martelo|bi|bic|hal|0|1||Alternado|Descida em 3 s|Polegares para cima, punhos direitos
bi4|Curl com elástico|bi|bic|ela|0|1||Um pé no elástico|Dois pés no elástico|Tensão até ao fim da descida
bi5|Curl 21 com barra|bi|bic|bar|0|3||Curl normal|Mais carga|Metade de baixo, metade de cima, completo
tr1|Tríceps à testa com barra|tr|tri|bar|0|2|T|Só com a barra|Descida em 3 s|Cotovelos apontam para o teto
tr2|Tríceps à nuca com disco|tr|tri|dis|0|1||Disco mais leve|Descida em 3 s|Cotovelos junto à cabeça
tr3|Fundos no step|tr|tri,omb|ste|0|2||Joelhos fletidos|Pernas esticadas|Costas junto ao step, ombros longe das orelhas
tr4|Extensão atrás com halteres|tr|tri|hal|0|1||Um braço de cada vez|Pausa de 1 s atrás|Cotovelos altos e parados
tr5|Flexão fechada|tr|tri,peito|pc|0|3|T|Joelhos no chão|Descida em 3 s|Cotovelos junto às costelas
co1|Prancha|co|abd|pc|0|1|T|Joelhos no chão|Levantar um pé de cada vez|Cotovelos por baixo dos ombros, corpo em linha
co2|Crunch|co|abd|pc|0|1|T|Amplitude curta|Com disco ao peito|Queixo afastado do peito, sobe as costelas
co3|Dead bug|co|abd|pc|0|1|T|Só as pernas|Braços e pernas esticados|Lombar colada ao chão
co4|Crunch invertido|co|abd|pc|0|2|T|Amplitude curta|Descida lenta das pernas|Sobe a anca, sem balanço
co5|Tesouras|co|abd|pc|0|2|T|Pernas mais altas|Pernas mais baixas|Lombar colada ao chão
co6|Prancha com toque nos ombros|co|abd,omb|pc|0|2|T|Joelhos no chão|Pés juntos|Anca parada
co7|Abdominal em V alternado|co|abd|pc|0|3|T|Joelhos fletidos|As duas pernas|Mão procura o pé contrário
co8|Crunch com disco|co|abd|dis|0|2|T|Sem disco|Braços esticados|Disco sobe para o teto
co9|Prancha com subida às mãos|co|abd,tri|pc|0|3|T|Joelhos no chão|Mais ritmo|Troca o braço que começa
co10|Toques nos calcanhares|co|obl,abd|pc|0|1|T|Pés mais perto|Ombros sempre levantados|Vai de lado a lado, pescoço solto
co11|Barco|co|abd|pc|0|2|T|Pés no chão|Pernas esticadas|Peito aberto, costas direitas
ob1|Prancha lateral|ob|obl|pc|0|2|TL|Joelho apoiado|Perna de cima levantada|Anca alta, cotovelo por baixo do ombro
ob2|Rotação russa com disco|ob|obl,abd|dis|0|2|T|Pés no chão, sem disco|Pés no ar|Roda o peito, não só os braços
ob3|Bicicleta|ob|obl,abd|pc|0|2|T|Mais lento|Perna mais baixa|Cotovelo vai ao joelho contrário, sem puxar o pescoço
ob4|Prancha lateral com descida da anca|ob|obl|pc|0|3|TL|Joelho apoiado|Mais amplitude|Desce pouco, sobe com força
ob5|Lenhador com disco|ob|obl,omb|dis|0|1|L|Sem disco|Mais amplitude|Da anca ao ombro contrário, pés acompanham
ob6|Antirrotação com elástico|ob|obl,abd|ela|0|1|L|Mais perto do apoio|Pausa de 3 s à frente|Empurra à frente e não deixes rodar
ob7|Inclinação lateral com disco|ob|obl|dis|0|1|L|Sem disco|Descida em 3 s|Desce só de lado, anca parada
lo1|Super-homem alternado|lo|lomb,glut|pc|0|1|T|Só os braços|Pausa de 2 s em cima|Braço e perna contrários, olhar no chão
lo2|Quatro apoios, braço e perna|lo|lomb,glut,abd|pc|0|1|T|Só a perna|Cotovelo ao joelho em baixo|Costas planas, sem rodar a anca
lo3|Super-homem|lo|lomb,glut|pc|0|2|T|Só o tronco|Pausa de 2 s em cima|Sobe pouco e controla
lo4|Prancha invertida|lo|lomb,glut,omb|pc|0|2|T|Joelhos fletidos|Uma perna de cada vez|Peito aberto, anca alta
ca1|Polichinelos|ca|card,gem|pc|2|1||Passo ao lado|Mais ritmo|Aterra leve, joelhos soltos
ca2|Passo ao lado com braços|ca|card|pc|0|1||Só pernas|Mais amplitude|Passos largos, braços até acima
ca3|Joelhos ao peito em marcha|ca|card,abd|pc|0|1||Joelho mais baixo|Mais ritmo|Tronco direito, braços ativos
ca4|Corrida no lugar com joelhos altos|ca|card,quad|pc|2|2||Marcha rápida|Mais ritmo|Apoio na ponta do pé
ca5|Patinador|ca|card,glut|pc|1|2||Passo atrás sem salto|Mão ao chão|Salta de lado e trava
ca6|Burpee|ca|card,peito,quad|pc|2|3||Sem flexão nem salto|Com flexão|Mãos no chão, pés atrás, volta e sobe
ca7|Burpee a andar|ca|card,abd|pc|0|2||Mãos no step|Mais ritmo|Um pé de cada vez, sem saltos
ca8|Alpinista|ca|card,abd|pc|1|2|T|Mãos no step|Mais ritmo|Ombros por cima das mãos, anca baixa
ca9|Subir e descer do step|ca|card,quad|ste|0|1||Step mais baixo|Mais ritmo|Pé inteiro no step
ca10|Toques rápidos no step|ca|card,gem|ste|1|2||Mais lento|Mais ritmo|Leve, na ponta do pé
ca11|Corda|ca|card,gem|cor|2|2||Sem corda|Duplos|Saltos baixos, punhos rodam
ca12|Socos com passo|ca|card,omb|pc|0|1||Só braços|Em meio agachamento|Roda a anca em cada soco
ca13|Salto lateral sobre a linha|ca|card,gem|pc|2|2||Passo lateral|Mais ritmo|Pés juntos, joelhos soltos
ca14|Agachamento com soco|ca|card,quad|pc|0|2||Menos amplitude|Mais ritmo|Desce, sobe e solta dois socos
ca15|Balanço do disco em agachamento|ca|card,quad,omb|dis|0|2||Sem disco|Mais ritmo|Disco sobe até aos ombros com a força das pernas
aq1|Marcha no lugar com braços|aq|card|pc|0|1||||Aumenta a amplitude aos poucos
aq2|Agachamento leve|aq|quad,glut|pc|0|1||||Só até onde é confortável
aq3|Rotação de ombros e braços|aq|omb|pc|0|1||||Círculos grandes, para trás
aq4|Lunge atrás com braços acima|aq|quad,glut|pc|0|1||||Abre a anca, cresce para cima
aq5|Passo ao lado com puxada|aq|card,cost|pc|0|1||||Aperta as omoplatas em cada passo
aq6|Inclinação da anca com braços à frente|aq|post,lomb|pc|0|1||||Anca para trás, costas direitas
aq7|Joelho ao peito alternado|aq|card,glut|pc|0|1||||Abraça o joelho, alonga a perna de apoio
aq8|Minhoca com caminhada das mãos|aq|abd,post|pc|0|2||||Caminha até à prancha e volta
aq9|Rotação do tronco em pé|aq|obl|pc|0|1||||Roda também o pé de trás
aq10|Gato e vaca|aq|lomb,abd|pc|0|1|T|||Coluna comprida, ao ritmo da respiração
aq11|Polichinelos sem salto|aq|card|pc|0|1||||Um pé de cada vez, braços completos
aq12|Subida em pontas com braços|aq|gem|pc|0|1||||Sobe devagar, controla a descida
al1|Alongar o quadríceps em pé|al|quad|pc|0|1|L|||Joelhos juntos, anca à frente
al2|Alongar atrás da coxa|al|post|pc|0|1|L|||Calcanhar à frente, costas direitas
al3|Alongar o glúteo deitado|al|glut|pc|0|1|TL|||Tornozelo sobre o joelho, puxa a coxa
al4|Alongar o flexor da anca|al|quad|pc|0|1|TL|||Joelho no chão, aperta o glúteo de trás
al5|Alongar o peito|al|peito|pc|0|1||||Mãos atrás das costas, abre o peito
al6|Alongar as costas|al|cost|pc|0|1||||Mãos à frente, arredonda e afasta as omoplatas
al7|Alongar o tríceps e o lado|al|tri,cost|pc|0|1|L|||Cotovelo acima da cabeça, inclina de leve
al8|Posição da criança|al|cost,lomb|pc|0|1|T|||Anca nos calcanhares, braços compridos
al9|Rotação deitada|al|obl,lomb|pc|0|1|TL|||Ombros no chão, joelhos para um lado
al10|Alongar o interior da coxa|al|add|pc|0|1|T|||Plantas dos pés juntas, costas direitas
al11|Alongar o gémeo|al|gem|pc|0|1|L|||Calcanhar no chão, perna de trás esticada
al12|Respiração profunda|al|card|pc|0|1||||Inspira pelo nariz, expira devagar
al13|Esfinge|al|abd|pc|0|1|T|||Cotovelos por baixo dos ombros, peito à frente
al14|Alongar o ombro cruzado|al|omb|pc|0|1|L|||Braço à frente do peito, ombro baixo
bk1|Rolar fácil|bk|card|bic|0|1||Menos carga|Mais cadência|Sentado, 80 a 90 rpm, carga leve
bk2|Plano com ritmo|bk|card,quad|bic|0|1||Menos carga|Mais uma volta de carga|Sentado, 85 a 95 rpm, carga média
bk3|Subida sentada|bk|quad,glut,card|bic|0|2||Menos carga|Mais carga|60 a 70 rpm, carga alta, anca atrás
bk4|Subida em pé|bk|quad,glut,card|bic|0|2||Voltar a sentar|Mais carga|60 a 70 rpm, peso nos pedais, não nas mãos
bk5|Sprint sentado|bk|card,quad|bic|0|3||Mais carga e menos rpm|Mais carga à mesma cadência|Acima de 100 rpm, com carga suficiente para não saltar no selim
bk6|Saltos sentado e em pé|bk|card,quad|bic|0|3||Ficar sentado|Trocas mais rápidas|4 tempos em pé, 4 sentado, carga média
bk7|Força constante|bk|quad,card|bic|0|2||Menos carga|Últimos 10 s mais fortes|Acima de 80 rpm, carga alta, tronco parado
bk8|Aceleração por etapas|bk|card,quad|bic|0|2||Menos cadência|Mais carga em cada etapa|Sobe 5 rpm a cada 10 s
bk9|Recuperar a rolar|bk|card|bic|0|1||||Carga leve, solta os ombros, bebe água
`;
const X={};B.trim().split('\n').forEach(l=>{const[id,n,p,m,mt,i,v,k,f,d,c]=l.split('|');X[id]={id,n,p,m:m.split(','),mt,imp:+i,nv:+v,lado:k.includes('L'),chao:k.includes('T'),facil:f,dificil:d,dica:c}});
window.AG_EX={X,
 MUS:{quad:'Quadríceps',glut:'Glúteos',post:'Posteriores',add:'Adutores',gem:'Gémeos',peito:'Peito',cost:'Costas',omb:'Ombros',bic:'Bíceps',tri:'Tríceps',abd:'Abdominais',obl:'Oblíquos',lomb:'Lombar',card:'Cardio'},
 MAT:{bar:'Barra e discos',hal:'Halteres',dis:'Discos',kb:'Kettlebells',ela:'Elásticos',ste:'Steps',cor:'Cordas'}};
})();
