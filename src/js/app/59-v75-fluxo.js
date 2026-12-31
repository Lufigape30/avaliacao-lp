/* v75: o seguimento da avaliação. As cinco etapas ficam; muda a forma de passar por elas:
   · as perguntas podem ser respondidas pelo cliente (link antes, ou QR à chegada) e tu só confirmas;
   · repouso de 5 minutos com cronómetro antes da tensão, e média automática de duas medições;
   · testes um a um, por estações: primeiro o que não cansa, depois o cárdio que usa a frequência cardíaca, depois a força,
     e só no fim a corrida de 12 minutos. Fazer esforço logo antes subia a FC do degrau e da caminhada; correr antes baixava a força.
   · quem já fez testes na ordem antiga mantém-na, para a comparação ser justa (ordT no registo: 'a' antiga, 'n' nova);
   · reavaliação curta: a saúde confirma-se numa pergunta (se tudo era “Não” e há menos de 12 meses), a rotina vem preenchida,
     só aparecem os testes da última vez e cada campo mostra o valor anterior. */
const FX={cur:null,ord:null,k:'',ant:null,fila:[],pqD:'',pqC:'',pqV:false,pre:'',ini:0,q0:0,tp:null,comp:false};
const FXE=[['Sem cansar',['shm','art','bal','dsq','grip','sts5','salto','marcha','tug']],['Na cadeira',['chair','pot','arm']],['Cárdio',['step','rockport','walk']],['Força',['rm','flex','sor','mcg']],['Flexibilidade',['sr']],['Corrida final',['cooper']]];
const FXO=FXE.flatMap(e=>e[1]),FXN={shm:'Ombros',art:'Articulações',bal:'Equilíbrio',dsq:'Agachamento',grip:'Preensão',sts5:'5 levantares',salto:'Salto',marcha:'Marcha',tug:'Ir e voltar',chair:'Cadeira',pot:'Potência',arm:'Antebraço',step:'Degrau',rockport:'Caminhada',walk:'6 minutos',rm:'Cargas',flex:'Flexões',sor:'Costas',mcg:'Tronco',sr:'Alcançar',cooper:'Cooper'};
const FXM={grip:'dinamómetro',sr:'banco de Wells',step:'degrau de 30 cm',dsq:'bastão',salto:'fita no chão',chair:'cadeira de 43 cm',sts5:'cadeira de 43 cm',arm:'halter',flex:'colchão',sor:'marquesa ou banco',mcg:'colchão',tug:'cadeira e cone',marcha:'4 m marcados no chão',walk:'percurso medido',rockport:'percurso ou passadeira',cooper:'pista ou passadeira',rm:'barra e discos'};
const fxNum=v=>v===''||v==null||!isFinite(+v)?null:+v;
const fxVal=(x,id)=>{if(!x)return null;if(id.startsWith('per_'))return fxNum(x.per&&x.per[id.slice(4)]);return fxNum(x.campos&&x.campos[id]!=null&&x.campos[id]!==''?x.campos[id]:x[id])};
const fxFezT=(x,t)=>!!(x&&x.campos&&t.inp.some(i=>i[0]!=='t_rm_ex'&&x.campos[i[0]]!=null&&String(x.campos[i[0]])!==''));
const fxTem=t=>t.inp.some(i=>i[0]!=='t_rm_ex'&&$(i[0])&&$(i[0]).value!=='');
const fxT=id=>ALLT.find(t=>t.id===id);
const fxLig=()=>!window.__lpComp&&document.body.classList.contains('passo')&&essen()&&!$('testes').classList.contains('mais')&&!$('testes').classList.contains('locked')&&!pqFalta()&&!!(R&&R.idade)&&FX.fila.length>1;
/* avaliação anterior desta pessoa */
function fxAnterior(){const nm=$('nome').value.trim(),k=nm?kNome(nm)+'|'+$('data').value+'|'+LIST.length:'';if(k===FX.k)return;FX.k=k;
  FX.ant=nm&&!DEMO?LIST.filter(x=>x.origem!=='pc'&&!x.dist&&kNome(x.nome)===kNome(nm)&&x.data<$('data').value).sort((a,b)=>a.data<b.data?1:-1)[0]||null:null;fxAntes()}
const fxVelha=()=>FX.ord?FX.ord==='a':!!(FX.ant&&FX.ant.ordT!=='n'&&ALLT.some(t=>fxFezT(FX.ant,t)));
function fxOrdem(L){const o=fxVelha()?ALLT.map(t=>t.id):FXO;return [...L].sort((a,b)=>o.indexOf(a)-o.indexOf(b))}
function fxFila(){const ja=FX.ant&&ALLT.some(t=>fxFezT(FX.ant,t));
  return fxOrdem(ALLT.filter(t=>{if(!t.inp.length||SM.t.includes(t.id))return false;if(fxTem(t)||t.id===FX.cur)return true;const d=$('d_'+t.id),rec=d.classList.contains('rec'),pq=$('rw_'+t.id).textContent;
    return ja?fxFezT(FX.ant,t)&&(rec||!/^Dor \(|^Dor forte|autoriza|^Evitar/.test(pq)):rec}).map(t=>t.id))}
/* ---------- testes, um de cada vez ---------- */
$('tests').insertAdjacentHTML('beforebegin','<div id="fxT" class="fxT" hidden></div>');$('tests').insertAdjacentHTML('afterend','<div id="fxF" class="fxF" hidden></div>');
function fxUI(){const s=$('testes');FX.fila=R&&R.idade?fxFila():[];const on=fxLig();s.classList.toggle('fxOn',on);$('fxT').hidden=!on;if(!on){$('fxF').hidden=true;s.classList.remove('fxFim','fxIni');return}
  if(FX.cur!=='fim'&&!FX.fila.includes(FX.cur))FX.cur=FX.fila.find(id=>!fxTem(fxT(id)))||'fim';
  const F=FX.fila,i=F.indexOf(FX.cur),fim=FX.cur==='fim',est=id=>(FXE.find(e=>e[1].includes(id))||[''])[0],velha=fxVelha();
  ALLT.forEach(t=>{const d=$('d_'+t.id),at=t.id===FX.cur;if(at&&!d.classList.contains('fxAt'))d.open=true;d.classList.toggle('fxAt',at)});s.classList.toggle('fxFim',fim);s.classList.toggle('fxIni',i===0);
  const nota=fim||velha?'':est(FX.cur)==='Cárdio'&&(!i||est(F[i-1])!=='Cárdio')?'Aquece 5 minutos antes deste teste.':est(FX.cur)==='Força'&&i&&est(F[i-1])==='Cárdio'?'Descansa uns 3 minutos depois do cárdio.':'';
  const h=`<div class="fxC" role="group" aria-label="Testes desta avaliação">${F.map(id=>`<button type="button" data-fx="${id}" class="${id===FX.cur?'at ':''}${fxTem(fxT(id))?'ok':''}"${id===FX.cur?' aria-current="step"':''}>${fxTem(fxT(id))?'✓ ':''}${FXN[id]}</button>`).join('')}</div>${fim?'':`<p class="fxP"><b>${velha?`Teste ${i+1} de ${F.length}`:`${est(FX.cur)} · ${i+1} de ${F.length}`}</b>${nota?` ${nota}`:velha&&!i?` Mantém a ordem de ${dPT(FX.ant?FX.ant.data:$('data').value)}, para a comparação ser justa.`:''}</p>`}`;
  if(FX.h!==h){FX.h=h;$('fxT').innerHTML=h;const a=$('fxT').querySelector('.at'),c=$('fxT').firstChild;if(a)c.scrollLeft=a.offsetLeft-c.offsetLeft-40}
  $('fxF').hidden=!fim;if(fim){const P=F.filter(id=>!fxTem(fxT(id)));const g=`<h3>${P.length===F.length?'Ainda sem testes':P.length?'Testes quase feitos':'Testes feitos'}</h3><ul>${F.filter(id=>!P.includes(id)).flatMap(id=>id==='chair'&&$('o_pot').querySelector('b')?[id,'pot']:[id]).map(id=>{const b=$('o_'+id).querySelector('b'),e=$('o_'+id).querySelector('.badge');return `<li><span>${esc(fxT(id).nome.replace(/ \(.*/,''))}</span><b>${b?esc(b.textContent):'registado'}</b><i class="${e?e.className.replace('badge','').trim():''}">${e?esc(e.textContent):''}</i></li>`}).join('')}</ul>${P.length?`<p>Por fazer: ${P.map(id=>`<button type="button" data-fx="${id}">${FXN[id]}</button>`).join(' ')}</p>`:''}`;if(FX.g!==g){FX.g=g;$('fxF').innerHTML=g}}
  if(ATIVA==='testes'){const nx=fim?null:F[i+1];if(!fim){$('bSeg').hidden=false;const q=`<span>Seguinte<em>: ${nx?FXN[nx]:'Resumo'}</em></span> ›`;/* só se mudar: reescrever entre o carregar e o largar perdia o toque */if($('bSeg').innerHTML!==q)$('bSeg').innerHTML=q}$('bAnt').disabled=false;const b=$('asum').querySelector('b');if(b)b.textContent=`${F.filter(id=>fxTem(fxT(id))).length} de ${F.length}${innerWidth>640?' testes':''}`}}
function fxVai(id){FX.cur=id;pintaPasso();const c=$('testes').parentElement;c.scrollTop=0;if(!document.body.classList.contains('cockpit'))scrollTo(0,0);TPsec='testes';TPult=Date.now()}
function fxPasso(d){const F=FX.fila,i=FX.cur==='fim'?F.length:F.indexOf(FX.cur);fxVai(F[i+d]||'fim')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-fx]');if(b)fxVai(b.dataset.fx)});
{const _a=anda;anda=function(d){if(ATIVA==='testes'&&fxLig()){if(d>0&&FX.cur!=='fim')return fxPasso(1);if(d<0&&FX.cur!==FX.fila[0])return fxPasso(-1)}return _a(d)}}
{const _p=pintaPasso;pintaPasso=function(){const r=_p.apply(this,arguments);try{fxUI()}catch(e){reportError(e)}return r}}
{const _b=barraUI;barraUI=function(){const r=_b.apply(this,arguments);try{fxUI()}catch(e){reportError(e)}return r}}
$('testes').querySelector('.maisB').addEventListener('click',()=>pintaPasso());
/* o cronómetro guarda e passa sozinho, se o teste ficou completo; deixa ver o resultado antes */
{const _g=pistaGrava;pistaGrava=function(){const id=PS&&PS.id;_g();if(id&&fxLig()&&id===FX.cur&&fxT(id).inp.every(i=>$(i[0]).value!=='')){const n=FX.fila[FX.fila.indexOf(id)+1];say(`Registado.${n?` A seguir: ${FXN[n]}.`:''}`);setTimeout(()=>{if(FX.cur===id&&ATIVA==='testes'&&!PS)fxPasso(1)},2200)}}}
{const _s=smTesteSeguinte;smTesteSeguinte=function(id){if(fxLig()){FX.cur=null;return pintaPasso()}return _s(id)}}
{const _i=irPara;irPara=function(id){const t=$(id)&&$(id).closest('#tests details.test[id^="d_"]');if(t)FX.cur=t.id.slice(2);return _i(id)}}
if($('ohsAt')){const _o=$('ohsAt').onclick;$('ohsAt').onclick=()=>{if(fxLig())fxVai('dsq');_o()}}
/* no telemóvel ligado ao PC os testes seguem a mesma ordem */
function fxComp(){if(!window.__lpComp||FX.comp||!R||!R.idade)return;FX.comp=true;if(fxVelha())return;const c=document.createElement('div');c.className='cat fxCat';FXO.forEach(id=>{const d=$('d_'+id);if(d)c.appendChild(d)});$('tests').prepend(c)}
/* ---------- valor anterior ao lado de cada campo ---------- */
function fxAntes(){const ids=['peso','altura','cintura','anca','per_braco','per_torax','per_coxa','per_gemeo',...JP7.map(k=>'p_'+k),'p_bicipite','bio','pas','pad','fcr',...TIDS];
  ids.forEach(id=>{const el=$(id),l=el&&el.closest('label');if(!l||el.tagName==='SELECT')return;let s=l.querySelector('.fxA');const v=fxVal(FX.ant,id);if(v==null){if(s)s.remove();return}if(!s){s=document.createElement('small');s.className='fxA';l.appendChild(s)}s.textContent='antes '+String(v).replace('.',',');s.title='Avaliação de '+dPT(FX.ant.data)})}
/* ---------- saúde: o que mudou ---------- */
$('parq').insertAdjacentHTML('beforebegin','<div id="fxQ" class="fxB" hidden></div>');
const fxPqBase=()=>{const a=FX.ant;if(!a||FX.pqV||a.pqInc)return '';const N=Array.isArray(a.pqR)?a.pqR.length===PARQ.length&&a.pqR.every(v=>v===false):Array.isArray(a.pq)&&a.pq.length===PARQ.length&&!a.pq.some(Boolean),d=a.pqData||a.data;
  if(!N||(a.pqAdiar&&(a.pqAdiar.doente||a.pqAdiar.grav)))return '';const l=new Date(d+'T12:00');l.setFullYear(l.getFullYear()+1);return new Date($('data').value+'T12:00')<=l?d:''};
function fxPq(){const w=$('fxQ'),d=PQR.every(v=>v==null)&&!PARQ.some((_,i)=>$('q'+(i+1)).checked)?fxPqBase():'';let h='';
  if(d)h=`<h3>Mudou alguma coisa na saúde desde ${dPT(d)}?</h3><p>Nessa data respondeu “Não” às sete perguntas. Lê em voz alta: problema no coração ou tensão alta, dor no peito, tonturas ou desmaio, doença nova, medicação nova, problema em ossos, articulações ou músculos, ordem médica para só treinar com supervisão${$('sx_f').checked?', gravidez':''}.</p><div><button type="button" class="pri" data-fxq="nao">Nada mudou</button><button type="button" data-fxq="sim">Mudou, responder às sete</button></div>`;
  else if(FX.pqC)h=`<p><b>Sem alterações desde ${dPT(FX.pqC)}</b>, confirmado hoje pelo cliente. <button type="button" class="fxL" data-fxq="rever">Responder às sete</button></p>`;
  else if(FX.pre)h=`<p><b>Respondido pelo cliente no telemóvel.</b> Confirma com ele as respostas “Sim” e as dores. O resto está feito.</p>`;
  $('parq').hidden=!!d;w.hidden=!h;if(FX.hq!==h){FX.hq=h;w.innerHTML=h}}
$('fxQ').addEventListener('click',e=>{const b=e.target.closest('[data-fxq]');if(!b)return;const a=b.dataset.fxq;
  if(a==='nao'){FX.pqC=FX.pqD=fxPqBase();PQR=PARQ.map(()=>false)}else{FX.pqV=true;FX.pqC=FX.pqD='';if(a==='rever'){PQR=PARQ.map(()=>null);PARQ.forEach((_,i)=>$('q'+(i+1)).checked=false)}}
  sujo=true;calc();guardarRascunho();pintaPasso()});
$('parq').addEventListener('click',e=>{if(e.target.closest('[data-pqr]')&&FX.pqC){FX.pqC=FX.pqD='';calc()}});
{const _s=smPDFTec;smPDFTec=function(x,P){_s(x,P);if(x.pqConf)P(`PAR-Q+ respondido a ${dPT(x.pqConf)} (tudo “Não”); o cliente confirmou a ${dPT(x.data)} que nada mudou.`,{fs:8.5,c:[90,90,90]})}}
/* ---------- repouso antes da tensão ---------- */
{const g=$('pas').closest('.grid');g.insertAdjacentHTML('beforebegin','<div id="fxR" class="fxB"></div>');
 g.insertAdjacentHTML('afterend','<details class="fxM"><summary>Fiz duas medições: calcular a média</summary><div class="grid"><label class="f">1.ª sistólica<span class="u"><input type="number" inputmode="numeric" data-m="s"><span>mmHg</span></span></label><label class="f">1.ª diastólica<span class="u"><input type="number" inputmode="numeric" data-m="d"><span>mmHg</span></span></label><label class="f">2.ª sistólica<span class="u"><input type="number" inputmode="numeric" data-m="s"><span>mmHg</span></span></label><label class="f">2.ª diastólica<span class="u"><input type="number" inputmode="numeric" data-m="d"><span>mmHg</span></span></label></div></details>');
 document.querySelector('.fxM').addEventListener('input',()=>[['s','pas'],['d','pad']].forEach(([k,id])=>{const V=[...document.querySelectorAll(`.fxM [data-m=${k}]`)].map(i=>i.value);if(V.every(v=>v!=='')){$(id).value=Math.round((+V[0]+ +V[1])/2);$(id).dispatchEvent(new Event('input',{bubbles:true}));$(id).dispatchEvent(new Event('change',{bubbles:true}))}}))}
document.body.insertAdjacentHTML('beforeend','<button type="button" id="fxPill" class="pPill" hidden></button>');$('fxPill').onclick=()=>irPara('pas');
const FXREP=300;
function fxRep(){if(FX.ini&&$('pas').value!==''&&$('pad').value!=='')FX.ini=0;const w=$('fxR'),r=FX.ini?FXREP-Math.floor((Date.now()-FX.ini)/1000):null,sem=SM.g.includes('tensio');w.hidden=sem||(!FX.ini&&$('pas').value!=='');
  if(r!=null&&r<=0&&!FX.fimR){FX.fimR=1;bip(880,.3);setTimeout(()=>bip(1180,.4),350);say('5 minutos de repouso feitos: podes medir a tensão.')}
  const t=r==null?'':`${Math.floor(Math.max(0,r)/60)}:${String(Math.max(0,r)%60).padStart(2,'0')}`,sim=PARQ.map((_,i)=>i+1).filter(i=>pqVal(i-1)),dor=($('ad_dor').value||'').split(',').filter(z=>AD_ZON[z]).map(z=>AD_ZON[z].toLowerCase()),mat=[...new Set(FX.fila.map(id=>FXM[id]).filter(Boolean))];
  const h=r==null?'<button type="button" data-fxr="ini">Começar os 5 minutos de repouso</button><span>Sentado, em silêncio e sem telemóvel. A app avisa quando podes medir.</span>'
   :r>0?`<b class="fxH">${t}</b><div><p>Repouso a decorrer. Entretanto, em silêncio:</p><ul>${sim.length?`<li>Revê as respostas “Sim”: ${sim.length===1?'pergunta':'perguntas'} ${sim.join(', ')}.</li>`:''}${dor.length?`<li>Tem em conta as dores: ${dor.join(', ')}.</li>`:''}<li>${mat.length?`Prepara: ${mat.slice(0,6).join(', ')}.`:'Prepara a balança, a fita e o adipómetro.'}</li></ul></div><button type="button" class="fxL" data-fxr="fim">Parar</button>`
   :'<p><b>Repouso feito.</b> Mede agora, com o braço apoiado à altura do coração.</p>';
  if(FX.hr!==h){FX.hr=h;w.innerHTML=h}const p=$('fxPill'),v=r!=null&&(ATIVA!=='sec-pq'||!document.querySelector('main').offsetParent)&&$('pas').value==='';p.hidden=!v;if(v)p.innerHTML=`<i>●</i><b>${r>0?t:'Pronto'}</b><span>${r>0?'Repouso antes da tensão':'Medir a tensão'}</span>`;
  if(r!=null&&r>0){TPsec='sec-pq';TPult=Date.now()}}
$('fxR').addEventListener('click',e=>{const b=e.target.closest('[data-fxr]');if(!b)return;FX.ini=b.dataset.fxr==='ini'?Date.now():0;FX.fimR=0;fxRep()});
setInterval(()=>{if(FX.ini)fxRep();if(PS&&PS.run){TPsec='testes';TPult=Date.now()}},500);
/* ---------- as perguntas ficam com o cliente ---------- */
$('sec-cli').querySelector('h2').insertAdjacentHTML('afterend','<div id="fxC" class="fxB" hidden></div>');
function fxCli(){const w=$('fxC'),on=!window.__lpComp&&!DEMO&&SB.disponivel()&&!DIST&&PQR.every(v=>v==null)&&!$('cs_dados').checked&&!$('ad_exp').value;w.hidden=!on;if(!on)return;const L=(PRE||[]).map((x,i)=>[x,i]).filter(z=>z[0].tipo!=='dist');
  const h=(L.length?`<p><b>Já responderam:</b> ${L.slice(0,4).map(([x,i])=>`<button type="button" class="pri" data-fxp="${i}">${esc(x.nome||'Sem nome')}</button>`).join(' ')}</p>`:'')+'<p>O cliente pode responder às perguntas e assinar no telemóvel dele. Tu só confirmas.</p><div><button type="button" data-fxc="qr">Está aqui: mostrar QR</button><button type="button" data-fxc="link">Vem depois: enviar link</button></div>';
  if(FX.hc!==h){FX.hc=h;w.innerHTML=h}}
$('fxC').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.fxp!=null)return preAbrir(+b.dataset.fxp);b.dataset.fxc==='qr'?fxQR():abrirPreNovo($('nome').value.trim(),$('tel').value.trim())});
let FXPOLL=0;
async function fxQR(){if(precisaNuvem())return;const nome=$('nome').value.trim(),t0=Date.now()-5000;let L=null;try{L=await preCria(nome,1)}catch(e){}if(!L){say('Não foi possível criar o código. Verifica a internet.');return}
  $('setBox').innerHTML=`<span class="lvl">PERGUNTAS NO TELEMÓVEL DO CLIENTE</span><h3 id="setT">${nome?esc(nome):'Aponta a câmara para o código'}</h3><div class="compQR">${qrSVG(L)}</div><p class="rgN" style="text-align:center">Saúde, rotina, objetivo e consentimento com assinatura, em cerca de 5 minutos. Vale 1 dia e uma só utilização.</p><p class="compEst" id="fxEs"><i></i> À espera das respostas. Podes fechar e preparar o material: a app avisa quando chegarem.</p><div class="mbtns"><button class="pri" data-x>Fechar</button></div>`;$('setModal').classList.add('on');
  clearInterval(FXPOLL);const ate=Date.now()+36e5;FXPOLL=setInterval(async()=>{if(Date.now()>ate){clearInterval(FXPOLL);return}if(document.hidden||cofreBloqueado())return;try{await preReceber()}catch(e){return}
    const i=(PRE||[]).findIndex(x=>x.tipo!=='dist'&&x.recebido>=t0&&(!nome||kNome(x.nome)===kNome(nome)||kNome(x.nome).split(' ')[0]===kNome(nome).split(' ')[0]));if(i<0)return;clearInterval(FXPOLL);const x=PRE[i];
    agCaixa(`${x.nome||'O cliente'} já respondeu`,'<p>As respostas entram na avaliação. Falta só confirmares os “Sim” e as dores, e passar às medições.</p>',[['Mais tarde',()=>{fxCli()}],['Abrir e confirmar',()=>{const k=PRE.indexOf(x);if(k>=0)preAbrir(k)},1]])},4000)}
/* depois de agendar uma avaliação, oferece o envio das perguntas */
if(typeof agendar==='function'){const _g=agendar;agendar=async function(nome,d,btn){const r=await _g(nome,d,btn);if(SB.ativo()&&nome){const u=hjUlt(kNome(nome));setTimeout(()=>agCaixa('Enviar as perguntas antes?',`<p>${esc(hjPn(nome))} responde no telemóvel em cerca de 5 minutos e, no dia, só medes e testas.</p>`,[['Agora não',()=>{}],['Preparar mensagem',()=>abrirPreNovo(nome,u&&u.tel||''),1]]),900)}return r}}
{const _d=hjDestaque;hjDestaque=function(z){const h=_d(z);if(!SB.disponivel()||!/data-hj="aval"/.test(h)||(PRE||[]).some(x=>kNome(x.nome)===z.k))return h;return h.replace(/<\/div><\/article><\/div>$/,`<button type="button" data-fxh="${esc(z.k)}">Enviar perguntas</button></div></article></div>`)}}
$('vHoje').addEventListener('click',e=>{const b=e.target.closest('[data-fxh]');if(!b)return;const u=hjUlt(b.dataset.fxh),p=ENT&&ENT.pt&&ptDe(b.dataset.fxh);abrirPreNovo(u?u.nome:p?p.nome:'',u&&u.tel||p&&p.tel||'')});
/* ---------- começar no sítio certo ---------- */
function fxComeca(){setTimeout(()=>{if(!document.body.classList.contains('passo'))return;const s=['sec-cli','consent','sec-vida'].find(id=>faltaEm(id).length)||'sec-pq';if(s!==ATIVA)secAtiva(s)},90)}
{const _r=reavaliar;reavaliar=function(x){const r=_r.apply(this,arguments),c=x&&x.campos||{};if(x&&x.tel&&!$('tel').value)$('tel').value=x.tel;
   ['ad_dias','ad_min','ad_loc','ad_mat'].forEach(id=>{if(c[id]&&$(id)&&!$(id).value)$(id).value=c[id]});if(c.ad_exp&&!['nunca','parou'].includes(c.ad_exp)&&!$('ad_exp').value)$('ad_exp').value=c.ad_exp;
   calc();say(`Reavaliação de ${x.nome}: dados fixos, rotina e consentimento de ${dPT(x.data)} já preenchidos. Confirma a saúde, mede e repete os mesmos testes.`);fxComeca();return r}}
/* Enter passa ao campo seguinte; no último, ao teste seguinte. N e S respondem ao PAR-Q+ */
document.querySelectorAll('main section.card input[type=number],main section.card input[type=text]').forEach(i=>i.setAttribute('enterkeyhint','next'));
document.querySelector('main').addEventListener('keydown',e=>{if(e.key!=='Enter'||e.isComposing||e.target.tagName!=='INPUT'||!['number','text','tel','email','date',''].includes(e.target.type))return;const c=e.target.closest('section.card');if(!c)return;e.preventDefault();
  const L=[...c.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=range]),select')].filter(i=>i.offsetParent&&!i.disabled&&!i.readOnly),n=L[L.indexOf(e.target)+1];
  if(n){n.focus();if(n.select)try{n.select()}catch(x){}}else{e.target.blur();if(c.id==='testes'&&fxLig()&&FX.cur!=='fim')fxPasso(1)}});
addEventListener('keydown',e=>{if(ATIVA!=='sec-pq'||e.ctrlKey||e.metaKey||e.altKey||!/^[ns]$/i.test(e.key)||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||!$('parq').offsetParent||document.querySelector('.modal.on,.cmdk.on'))return;
  const i=PARQ.findIndex((_,k)=>pqVal(k)==null);if(i<0)return;const b=document.querySelector(`[data-pqr="${i}"][data-v="${/s/i.test(e.key)?1:0}"]`);if(b){e.preventDefault();b.click();b.scrollIntoView({block:'nearest',behavior:'smooth'})}});
/* ---------- entregar: a conversa primeiro, o resto depois ---------- */
$('fimF').insertAdjacentHTML('beforebegin','<div id="fxE" class="fxB" hidden></div>');$('fimD').insertAdjacentHTML('afterend','<p class="hint" id="fxTp" hidden></p>');
$('fimD').insertAdjacentHTML('beforebegin','<div class="fxS"><span>Depois da sessão, com calma:</span><button type="button" data-irs="sec-obs">Notas</button><button type="button" data-irs="sec-sup">Suplementação</button></div>');
const fxTot=s=>Object.values(s).reduce((a,b)=>a+b,0);
{const _f=fimUI;fimUI=function(){const r=_f.apply(this,arguments),P=(R.prio||[]).filter(t=>!/^Referência/.test(t)).slice(0,2),h=P.length&&R.nome?`<h3>Para a conversa</h3><ol>${P.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>`:'';$('fxE').hidden=!h;if(FX.he!==h){FX.he=h;$('fxE').innerHTML=h}
   const T=fxTot(TPO)>=120?TPO:FX.tp,p=$('fxTp');p.hidden=!T;if(T){const L=tpLer(),m=s=>Math.max(1,Math.round(s/60));p.innerHTML=`<b>${m(fxTot(T))} min</b> com a app em uso: ${ETAPAS.map(([n,ids])=>[n,ids.reduce((a,i)=>a+(T[i]||0),0)]).filter(z=>z[1]>=30).map(z=>`${z[0]} ${m(z[1])}`).join(' · ')}.${L.length>2?` O teu habitual é ${m(mediana(L.map(x=>fxTot(x.s))))} min.`:''}`}return r}}
{const _z=limparTudo;limparTudo=function(){Object.assign(FX,{cur:null,ord:null,k:'',ant:null,pqD:'',pqC:'',pqV:false,pre:'',ini:0,fimR:0,tp:null});document.querySelectorAll('.fxM input').forEach(i=>i.value='');const r=_z.apply(this,arguments);fxTudo();return r}}
LP.on('registo:antes',x=>{Object.assign(FX,{cur:null,k:'',pqV:false,pqC:x&&x.pqConf||'',pqD:x&&x.pqData||'',pre:x&&x.fxPre||'',ini:0,fimR:0,tp:null,ord:x&&(x.ordT||(ALLT.some(t=>fxFezT(x,t))?'a':null))})});
function fxTudo(){try{fxAnterior();fxPq();fxRep();fxCli();fxComp()}catch(e){reportError(e)}}
{const _c=calc;calc=function(){const r=_c.apply(this,arguments);if(R){fxAnterior();R.ordT=ALLT.some(fxTem)?(fxVelha()?'a':'n'):undefined;R.pqData=pqFalta()?undefined:(FX.pqD||R.data);R.pqConf=FX.pqC||undefined;R.fxPre=FX.pre||undefined}fxTudo();return r}}
LP.on('sec:ativa',id=>{fxRep();if(id==='sec-cli')preLista().then(fxCli).catch(()=>{});if(!window.__lpComp&&SECS.includes(id)){TPsec=id;TPult=Date.now()}});
window.__lpFx=FX;setTimeout(()=>{try{calc();pintaPasso();preLista().then(fxCli).catch(()=>{})}catch(e){}},0);
