/* v60: novidades à vista. Um selo "Novo" discreto nas funções recentes, que desaparece quando a função é usada
   (ou ao fim de 4 sessões em que apareceu, ou 45 dias). Na paleta (Ctrl+K no PC, "⋯ › Procurar" no telemóvel) cada uma
   encontra-se pelo nome comum: vídeo, sarcopenia, percentis, como medir, colesterol, material… e leva direto ao sítio. */
const NV_K='lp-novo',NV_SES=(()=>{try{let s=sessionStorage.getItem('lp-nvs');if(!s){s=Math.random().toString(36).slice(2,8);sessionStorage.setItem('lp-nvs',s)}return s}catch(e){return 'x'}})();
const NV=[
 {k:'ohs',el:()=>$('ohsAt'),onde:'in',zona:'#ohsAt,#ohsW'},
 {k:'cm',el:()=>$('cmH'),onde:'in',zona:'#cmH,[id^="cm_"],#cmImp,#cmRes'},
 {k:'sarc',el:()=>$('sarcT'),onde:'in',zona:'#sarcW'},
 {k:'pi',el:()=>document.querySelector('#fiPi h3'),onde:'in',zona:'#fiPi'},
 {k:'sm',el:()=>document.querySelector('#sec-ant .smAbre'),onde:'after',zona:'.smFold,[data-smg],[data-smt]'}];
let NVE={};try{NVE=JSON.parse(localStorage.getItem(NV_K)||'{}')||{}}catch(e){}
const nvGuardar=()=>{try{localStorage.setItem(NV_K,JSON.stringify(NVE))}catch(e){}};
const nvMostra=k=>{const s=NVE[k];return !s||!s.u&&(s.v||[]).length<4&&Date.now()-(s.d||Date.now())<45*864e5};
function nvPinta(){if(window.__lpComp)return;let mud=false;
  NV.forEach(N=>{const el=N.el();if(!el)return;const b=N.onde==='in'?el.querySelector(':scope>.nvSelo'):(el.nextElementSibling&&el.nextElementSibling.classList.contains('nvSelo')?el.nextElementSibling:null),ver=nvMostra(N.k);
    if(ver&&!b){el.insertAdjacentHTML(N.onde==='in'?'beforeend':'afterend','<span class="nvSelo" title="Função nova: desaparece depois de a usares">Novo</span>')}else if(!ver&&b)b.remove();
    if(ver&&el.offsetParent){const s=NVE[N.k]=NVE[N.k]||{d:Date.now(),v:[]};if(!s.v.includes(NV_SES)){s.v.push(NV_SES);mud=true}}});
  if(mud)nvGuardar()}
['click','input'].forEach(t=>document.addEventListener(t,e=>{const z=e.target.closest&&e.target;if(!z)return;let mud=false;
  NV.forEach(N=>{if(nvMostra(N.k)&&z.closest(N.zona)){NVE[N.k]={...(NVE[N.k]||{d:Date.now(),v:[]}),u:1};mud=true}});if(mud){nvGuardar();nvPinta()}},true));
{let f=0;new MutationObserver(()=>{if(f)return;f=requestAnimationFrame(()=>{f=0;nvPinta()})}).observe(document.body,{childList:true,subtree:true});setTimeout(nvPinta,0)}
/* paleta: atalhos para as ferramentas, com as palavras que se usam no dia a dia */
function nvIrA(sec,alvo,depois){irSec(sec);setTimeout(()=>{const a=typeof alvo==='function'?alvo():$(alvo);if(!a)return;if(!a.offsetParent)maisSec($(sec),true);if(depois)depois(a);setTimeout(()=>a.scrollIntoView({behavior:'smooth',block:'center'}),60)},260)}
{const _ci=cmdItens;cmdItens=function(){const I=_ci(),F=[
  ['Agachamento em vídeo','Análise do movimento pela câmara (FMS)','video camara agachamento ohs postura movimento filmar',()=>{irSec('testes');setTimeout(()=>$('ohsAt').onclick(),260)}],
  ['Como medir','Figura com o local exato de cada perímetro e prega','medir medicao guia ajuda perimetro prega cintura anca fita adipometro estadiometro',()=>{irSec('sec-ant');setTimeout(()=>gmAbrir('cintura'),260)}],
  ['Análises e risco cardiovascular','SCORE2, colesterol, glicemia, HbA1c, síndrome metabólica','score2 colesterol glicemia glicose hba1c analises sangue sindrome metabolica cardiovascular risco coracao',()=>{const h=$('cmH'),s=h&&h.closest('section.card');if(s)nvIrA(s.id,'cmH')}],
  ['Sarcopenia (60+)','Percurso europeu EWGSOP2: SARC-F, força e massa muscular','sarcopenia sarc-f sarcf ewgsop2 idoso senior massa muscular forca perda',()=>{if(!(R&&R.idade>=60)){say('A sarcopenia aparece nos testes, em Sénior, quando o cliente tem 60 anos ou mais.');irSec('testes');return}nvIrA('testes','sarcW')}],
  ['Posição para a idade','Percentis na ficha do cliente','percentil percentis idade normas comparar comparacao ficha',()=>{const nm=R&&String(R.nome||'').trim();if(nm&&LIST.some(y=>kNome(y.nome)===kNome(nm))){abrirFicha(nm);setTimeout(()=>{const p=$('fiPi');if(p)p.scrollIntoView({behavior:'smooth',block:'center'})},500)}else{view('cli');say('Abre a ficha de um cliente: a posição para a idade está lá.')}}],
  ['Sem material','Balança, fita, tensiómetro, adipómetro ou um teste','material sem balanca fita estadiometro tensiometro adipometro falta aparelho',()=>nvIrA('sec-ant',()=>document.querySelector('#sec-ant .smFold'),f=>{const o=f.querySelector('.smOps');o.hidden=false;f.querySelector('.smAbre').setAttribute('aria-expanded',true)})],
  ['Fazer no telemóvel','Testes, fotos ou medidas pelo telemóvel ou tablet, com código','telemovel tablet qr codigo continuar companheiro',()=>{irSec('testes');setTimeout(()=>{const b=document.querySelector('.compB[data-comp="testes"]');if(b)b.click()},260)}]
 ].map(([t,d,kw,f])=>({g:'Ferramentas',t,d,kw,f}));
 const i=I.findIndex(x=>x.g!=='Ações');I.splice(i<0?I.length:i,0,...F);return I}}
/* telemóvel: a procura também está no menu ⋯ */
{const m=document.querySelector('.more>div');if(m){m.insertAdjacentHTML('afterbegin','<button id="bProc">Procurar…</button>');$('bProc').onclick=()=>setTimeout(abrirCmd,30);
  document.querySelector('.more').addEventListener('toggle',()=>{const r=$('bCmd').getBoundingClientRect();$('bProc').hidden=r.width>0&&r.left>=0&&r.right<=innerWidth&&!!$('bCmd').offsetParent})}}
window.__lpNovo={estado:()=>NVE,pinta:nvPinta};
