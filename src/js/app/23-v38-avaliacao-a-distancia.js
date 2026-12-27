/* v38: avaliação à distância. O cliente mede-se e faz testes simples em casa (link de uso único, encriptado de ponta a ponta).
   Evidência: levantar e sentar 30 s autoaplicado com instruções digitais, ICC 0,87 face ao fisioterapeuta, com cerca de 1,5 repetições a mais
   (PMC12053707); cintura medida pelo próprio com instruções, quase sempre dentro dos limites de concordância (BMC Med Res Methodol 2016;16:49).
   Por isso os valores ficam marcados e nunca se comparam com os presenciais. */
document.querySelector('#sec-cli h2').insertAdjacentHTML('afterend','<div id="distMsg" class="distM" hidden></div>');
function distUI(){const w=$('distMsg');w.hidden=!DIST;if(!DIST)return;
  const L=(DIST.ids||[]).map(i=>DNOME[i]).filter(Boolean),S={saude:'Não fez testes físicos: respondeu “Sim” na triagem de saúde ou tem dor forte. Fala com o cliente antes de avançar.',saltou:'O cliente preferiu não fazer os testes físicos.',parte1:'O cliente enviou só as respostas (parte 1), sem medidas nem testes.'}[DIST.semTestes];
  w.innerHTML=`<p><b>Avaliação à distância</b> ${L.length?'Medido pelo cliente em casa: '+esc(L.join(', '))+'. Se voltares a medir um destes valores, escreve por cima e ele passa a contar como teu.':''}</p>${S?`<p class="w">${S}</p>`:''}${DIST.dor?`<p class="w">Sentiu dor ou mal-estar nos testes: ${esc(DIST.dor)}. Esclarece antes de prescrever.</p>`:''}${(DIST.ids||[]).includes('t_chair')?'<p class="hint">Em casa contam-se, em média, mais 1 a 2 levantares do que com um profissional.</p>':''}`}
// um valor reescrito por ti deixa de ser “à distância”
document.querySelector('main').addEventListener('input',e=>{if(!DIST||!e.isTrusted||!distTem(e.target.id))return;DIST={...DIST,ids:DIST.ids.filter(i=>i!==e.target.id)};calc()},true);

function distNovo(k){if(precisaNuvem())return;const C=clientesAtivos();
  $('setBox').innerHTML=`<span class="lvl">AVALIAÇÃO À DISTÂNCIA</span><h3 id="setT">Enviar ao cliente</h3><p class="rgN">Para clientes online. No telemóvel, o cliente responde às perguntas, mede peso, altura e cintura, faz 2 ou 3 testes simples com cronómetro e, se quiser, tira fotos com silhueta. Quem responder “Sim” na triagem de saúde não faz testes físicos.</p>
  <div class="rgA"><label class="rgL">Nome do cliente<input id="dvNome" list="dvL" autocomplete="off"><datalist id="dvL">${C.map(c=>`<option value="${esc(c.nome)}">`).join('')}</datalist></label>
  <label class="rgL">Tipo<select id="dvModo"><option value="completa">Cliente novo: perguntas + medidas e testes (15 min)</option><option value="curta">Já é cliente: saúde + medidas e testes (10 min)</option><option value="acomp">Já é cliente: acompanhamento em casa, só perguntas (5 min)</option></select></label><p class="rgN" id="dvAcN" hidden>Sem testes nem medidas: como correu o plano, esforço, bem-estar, rotina, horários e dias disponíveis, saúde atual, dores e motivação. Chega a “Entre avaliações” com o que ajustar.</p>
  <label class="rgL">Telemóvel (para o WhatsApp, opcional)<input id="dvTel" type="tel" inputmode="tel" autocomplete="off" placeholder="912 345 678"></label>
  <label class="rgL">Validade<select id="dvDias"><option value="7">7 dias</option><option value="14" selected>14 dias</option><option value="30">30 dias</option></select></label></div>
  <div class="mbtns"><button data-x>Cancelar</button><button class="pri" id="dvOk">Criar link e QR</button></div>`;$('setModal').classList.add('on');
  const cli=()=>C.find(c=>c.k===kNome($('dvNome').value.trim()));
  $('dvModo').onchange=()=>{$('dvAcN').hidden=$('dvModo').value!=='acomp'};
  $('dvNome').oninput=()=>{const c=cli();if(!(c&&$('dvModo').value==='acomp'))$('dvModo').value=c?'curta':'completa';$('dvModo').onchange();if(c&&c.x.tel)$('dvTel').value=c.x.tel};if(k){$('dvNome').value=k;$('dvNome').oninput();if(distNovo.modo){$('dvModo').value=distNovo.modo;$('dvModo').onchange()}}distNovo.modo=null;$('dvNome').focus();
  $('dvOk').onclick=async()=>{const nome=$('dvNome').value.trim(),c=cli();let modo=$('dvModo').value,dias=+$('dvDias').value||14,tel=$('dvTel').value.trim();
    if(!nome){say('Escreve o nome do cliente.');return}if(modo==='acomp'&&!c){say('O acompanhamento em casa é para quem já é cliente: escolhe o nome da lista.');return}
    if(modo==='curta'&&(!c||!c.x.nasc)){say(c?'Falta a data de nascimento deste cliente: usa a versão de cliente novo.':'Não encontro este cliente: usa a versão de cliente novo.');$('dvModo').value='completa';return}
    $('dvOk').disabled=true;const L=await novoConvite('dist',{modo,nome:c?c.nome:nome,k:c?c.k:'',responsavel:'Luís Pereira',contacto:SB.email,prazo:prazoAnos(),...(modo==='curta'?{nasc:c.x.nasc,sexo:c.x.sexo,altura:c.x.altura}:{}),...(modo==='acomp'?acompInfo(c):{})},dias);if(!L){$('dvOk').disabled=false;return}
    if(modo==='acomp'){await acompEnviado(c,L);return}
    acesso('Criou link de avaliação à distância',nome);const pn=nome.split(/\s+/)[0];
    painelLink('Avaliação à distância · '+nome,`Válido ${dias} dias, uso único. O cliente pode parar a meio e continuar no mesmo telemóvel. Tudo é encriptado: nem o servidor consegue ler.`,L.link,
     `Olá ${pn}! ${modo==='curta'?'Está na altura de ver o teu progresso':'Vamos começar pela tua avaliação'}. Faz tudo em casa, no telemóvel, em cerca de ${modo==='curta'?10:15} minutos. Vais precisar de balança, fita métrica e uma cadeira firme. Podes parar a meio e continuar depois. — Luís`,tel)}}

async function distAbrir(i){const L=await preLista(),x=L[i];if(!x)return;const D=x.dist||{},dt=D.data||today();if(x.erros){window.__lpErr.deCliente(x.erros);delete x.erros}
  const ant=LIST.filter(y=>kNome(y.nome)===(x.k||kNome(x.nome))&&y.origem!=='pc').sort((a,b)=>a.data<b.data?1:-1)[0];
  const rec={...x,data:dt};['recebido','fotosB64','tipo','tok','k','modo','erros'].forEach(k=>delete rec[k]);
  if(x.modo==='curta'&&ant){rec.nome=ant.nome;['email','tel','obj','ativ','sexo','nasc','meta','saude','assin','cons'].forEach(k=>{if(rec[k]==null||rec[k]==='')rec[k]=ant[k]});rec.cons={...(ant.cons||{}),...(rec.cons||{}),...(D.consF?{fotos:true}:{})};delete rec.cons.sup;
    if(rec.altura==null)rec.altura=ant.altura;const c0=ant.campos||{};rec.campos={...Object.fromEntries(AD_IDS.map(k=>[k,c0[k]||''])),...rec.campos}}
  else if(D.consF)rec.cons={...(rec.cons||{}),fotos:true};
  if(sujo&&!distAbrir.ok){distAbrir.ok=setTimeout(()=>distAbrir.ok=null,6000);say('Tens uma avaliação por guardar. Guarda-a, ou toca outra vez em “Ver resultados” para a substituir.');return}
  const F=x.fotosB64||{},fotos={},ks=Object.keys(F).filter(k=>['frente','lado','costas'].includes(k)&&/^data:image\/jpeg;base64,/.test(F[k]));
  if(ks.length){const as=await window.claude?.use?.('assets');for(const k of ks)try{const b=Uint8Array.from(atob(F[k].split(',')[1]),c=>c.charCodeAt(0)),u=await as.upload(new Blob([b],{type:'image/jpeg'}),{type:'image/jpeg'});fotos[k]=u.id}catch(e){}
    if(Object.keys(fotos).length<ks.length){say('Não consegui guardar as fotos neste aparelho. A avaliação continua na lista: tenta outra vez.');return}}
  rec.fotos=fotos;abrirRegisto(rec);sujo=true;guardarRascunho();PRE.splice(i,1);await preGuardar();view('av');scrollTo(0,0);acesso('Abriu avaliação à distância',rec.nome);
  const dup=LIST.some(y=>docId(y)===docId(rec));say(dup?`Atenção: já tens uma avaliação de ${rec.nome} nessa data. Muda a data antes de guardar, para não a substituir.`:'Avaliação à distância aberta. Confirma as respostas, revê e guarda.')}
