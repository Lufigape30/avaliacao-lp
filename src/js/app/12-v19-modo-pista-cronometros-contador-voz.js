/* v19: modo pista (cronómetros, contador, voz) */
const PISTA={
 cooper:{modo:'down',seg:720,avisos:[180,360,540,660],fala:{180:'Três minutos',360:'Metade do teste, seis minutos',540:'Nove minutos, faltam três',660:'Último minuto'},fim:'Tempo! Para e marca o sítio onde estás.',nota:'No fim, mede a distância e regista-a em metros.'},
 rockport:{modo:'up',grava:t=>{$('t_rp_min').value=Math.floor(t/60);$('t_rp_s').value=Math.round(t%60)},fim:'Mede já a frequência cardíaca.',nota:'Ao parar, o tempo vai para Minutos e Segundos. Mede logo a FC final.'},
 flex:{modo:'conta',alvo:'t_flex',nota:'Toca no ecrã a cada repetição válida.'},
 bal:{modo:'up',max:45,grava:t=>{$('t_bal').value=Math.min(45,Math.round(t))},nota:'Para quando o pé toca no chão ou os braços descruzam. Pára sozinho aos 45 s.'},
 chair:{modo:'down',seg:30,conta:'t_chair',avisos:[15],fala:{15:'Quinze segundos'},fim:'Tempo!',nota:'Toca no ecrã a cada repetição completa.'},
 arm:{modo:'down',seg:30,conta:'t_arm',avisos:[15],fala:{15:'Quinze segundos'},fim:'Tempo!',nota:'Toca no ecrã a cada flexão completa.'},
 walk:{modo:'down',seg:360,avisos:[60,120,180,240,300],fala:{60:'Está a ir bem, faltam cinco minutos',120:'Continue assim, faltam quatro minutos',180:'Metade do teste, faltam três minutos',240:'Está a ir bem, faltam dois minutos',300:'Continue assim, falta um minuto'},fim:'Tempo! Pare onde está.',nota:'No fim, mede a distância total em metros.'},
 step:{modo:'down',seg:180,bate:96,avisos:[60,120],fala:{60:'Um minuto',120:'Dois minutos, falta um'},fim:'Tempo! Senta já e conta a frequência cardíaca durante um minuto.',nota:'A batida (96 por minuto) marca cada passo: sobe, sobe, desce, desce. No fim, senta e conta a FC durante 60 s completos.'},
 sor:{modo:'up',max:240,maxFala:'Quatro minutos, terminou',grava:t=>{$('t_sor').value=Math.min(240,Math.round(t))},nota:'Para quando o tronco desce da horizontal. Pára sozinho aos 240 s.'},
 tug:{modo:'up',dec:true,grava:t=>{$('t_tug').value=(Math.round(t*10)/10).toFixed(1)},nota:'Inicia ao "vai" e para quando o cliente se senta.'}};
const fmt=t=>{t=Math.max(0,t);const m=Math.floor(t/60),sg=t%60;return `${String(m).padStart(2,'0')}:${(sg<10?'0':'')+sg.toFixed(0)}`};
let AC=null;const bip=(f=880,d=.18)=>{try{if($('pVoz')&&!$('pVoz').checked)return;AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f;o.connect(g);g.connect(AC.destination);g.gain.setValueAtTime(.25,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);o.start();o.stop(AC.currentTime+d)}catch(e){}};
const falar=()=>{};

let PS=null,WL=null;
function pistaAbrir(id){if(PS){$('pista').classList.add('on');pistaPill();if(PS.id!==id)say(`Já há um cronómetro de ${PS.t.nome} a decorrer. Guarda-o ou repõe-no primeiro.`);return}const c=PISTA[id],t=ALLT.find(z=>z.id===id);PS={id,c,t,t0:0,acc:0,run:false,n:0,dados:new Set(),raf:0};
  $('pista').innerHTML=`<div class="pbox"><header><button type="button" id="pV" class="pV" aria-label="Voltar">‹ Voltar</button><div><small>Modo pista</small><h3>${t.nome}</h3></div><button type="button" id="pX" aria-label="Fechar">×</button></header>
  <div class="pclk" id="pClk" ${c.modo==='conta'?'hidden':''}>${c.modo==='down'?fmt(c.seg):c.modo==='conta'?'0':'00:00'}</div>${c.modo!=='conta'&&c.conta||c.modo==='conta'?`<button type="button" class="ptap" id="pTap"><b id="pN">0</b><span>Toca a cada repetição</span></button>`:''}
  <p class="pnota">${c.nota}</p><div class="pbtns">${c.modo==='conta'?`<button type="button" id="pMenos">−1</button><button type="button" class="pri" id="pOk">Guardar ${'repetições'}</button>`:`<button type="button" id="pRst">Repor</button><button type="button" class="pri" id="pGo">Iniciar</button>`}</div>
  <label class="pvoz"><input type="checkbox" id="pVoz" ${localStorage.getItem('lp-voz')==='0'?'':'checked'}>Sinais sonoros</label></div>`;
  $('pista').classList.add('on');$('pVoz').onchange=e=>{try{localStorage.setItem('lp-voz',e.target.checked?'1':'0')}catch(x){}};
  try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(w=>WL=w).catch(()=>{})}catch(e){}}
/* v45.2: fechar (×, Voltar, tocar fora, Esc, voltar do telemóvel) com o cronómetro a contar ou com valores não apaga nada:
   a janela recolhe para uma pastilha em baixo, que continua a contar e volta ao teste com um toque. Só “Repor” ou “Guardar” terminam. */
function pistaAtivo(){return PS&&(PS.run||PS.acc>0||PS.n>0)}
function pistaPill(){let p=$('pPill');if(!p){p=document.createElement('button');p.type='button';p.id='pPill';p.className='pPill';p.hidden=true;document.body.appendChild(p);p.onclick=()=>{$('pista').classList.add('on');pistaPill()}}
  const ab=$('pista').classList.contains('on');if(!PS||ab||!pistaAtivo()){p.hidden=true;return}const c=PS.c,fim=$('pGo')&&$('pGo').dataset.fim;
  p.hidden=false;p.innerHTML=`<i>${PS.run?'●':'❚❚'}</i><b>${c.modo==='conta'?PS.n+' rep.':$('pClk').textContent}</b><span>${esc(PS.t.nome)} · ${fim?'toca para guardar':'voltar ao teste'}</span>`}
function pistaFechar(forca){if(!forca&&pistaAtivo()){$('pista').classList.remove('on');pistaPill();return}if(PS){cancelAnimationFrame(PS.raf);PS=null}$('pista').classList.remove('on');try{WL&&WL.release();WL=null;speechSynthesis.cancel()}catch(e){}pistaPill()}
function pistaT(){return PS.acc+(PS.run?(performance.now()-PS.t0)/1000:0)}
function pistaTick(){if(!PS)return;const c=PS.c,t=pistaT();
  if(c.modo==='down'){const rest=c.seg-t,k=Math.ceil(rest);
    if(c.bate&&rest>0){const b=Math.floor(t*c.bate/60);if(b>(PS.lb??-1)){PS.lb=b;bip(b%4===0?990:700,.04)}}$('pClk').textContent=fmt(Math.ceil(Math.max(0,rest)));
    (c.avisos||[]).forEach(a=>{if(t>=a&&!PS.dados.has(a)){PS.dados.add(a);bip(660);falar((c.fala||{})[a]||'')}});
    if(rest<=3&&rest>0&&!PS.dados.has('c'+k)){PS.dados.add('c'+k);bip(520,.1)}
    if(rest<=0){PS.run=false;PS.acc=c.seg;bip(990,.6);falar(c.fim||'Tempo!');$('pClk').classList.add('end');$('pGo').textContent='Guardar';$('pGo').dataset.fim=1;pistaPill();return}}
  else{if(c.max&&t>=c.max){PS.run=false;PS.acc=c.max;bip(990,.5);falar(c.maxFala||'Quarenta e cinco segundos');$('pClk').textContent=fmt(c.max);$('pGo').textContent='Guardar';$('pGo').dataset.fim=1;return}
    $('pClk').textContent=c.dec?t.toFixed(1)+' s':fmt(Math.floor(t))}
  if(!$('pista').classList.contains('on'))pistaPill();if(PS.run)PS.raf=requestAnimationFrame(pistaTick)}
function pistaGrava(){const c=PS.c,id=PS.id;
  if(c.grava)c.grava(pistaT());if(c.conta||c.alvo)$(c.conta||c.alvo).value=PS.n;
  const el=$(c.conta||c.alvo||(PS.t.inp[0][0]));el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));
  pistaFechar(true);say(c.grava||c.conta||c.alvo?'Resultado do modo pista registado no teste.':'Teste cronometrado. Regista a distância.');
  if(!(c.grava||c.conta||c.alvo)){const f=$(ALLT.find(z=>z.id===id).inp[0][0]);f&&f.focus()}}
$('pista').addEventListener('click',e=>{if(!PS)return;const b=e.target.closest('button');if(e.target.id==='pista'){pistaFechar();return}if(!b)return;
  if(b.id==='pX'||b.id==='pV')return pistaFechar();
  if(b.id==='pTap'){PS.n++;$('pN').textContent=PS.n;if(PS.c.modo==='conta')$('pClk').textContent=PS.n;bip(1200,.05);navigator.vibrate&&navigator.vibrate(15);return}
  if(b.id==='pMenos'){PS.n=Math.max(0,PS.n-1);$('pN').textContent=PS.n;$('pClk').textContent=PS.n;return}
  if(b.id==='pOk')return pistaGrava();
  if(b.id==='pRst'){cancelAnimationFrame(PS.raf);Object.assign(PS,{acc:0,run:false,n:0,dados:new Set()});$('pClk').classList.remove('end');PS.lb=-1;$('pClk').textContent=PS.c.modo==='down'?fmt(PS.c.seg):'00:00';if($('pN'))$('pN').textContent='0';$('pGo').textContent='Iniciar';delete $('pGo').dataset.fim;return}
  if(b.id==='pGo'){if(b.dataset.fim)return pistaGrava();
    if(PS.run){PS.acc=pistaT();PS.run=false;cancelAnimationFrame(PS.raf);b.textContent=PS.c.modo==='up'?'Guardar':'Continuar';if(PS.c.modo==='up'){b.dataset.fim=1}}
    else{bip(880,.25);falar(PS.acc?'Continua':'Vai!');PS.t0=performance.now();PS.run=true;b.textContent=PS.c.modo==='up'?'Parar':'Pausa';pistaTick()}}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&PS)pistaFechar();if(PS&&(e.key===' '||e.key==='Enter')&&$('pTap')&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();$('pTap').click()}});
Object.keys(PISTA).forEach(id=>{const d=$('d_'+id);if(!d)return;const b=document.createElement('button');b.type='button';b.className='pbtn';b.dataset.pista=id;
  b.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/></svg>'+(PISTA[id].modo==='conta'?'Contador':'Cronómetro');
  const g=d.querySelector('.grid')||d.lastElementChild;g.after(b);b.addEventListener('click',()=>pistaAbrir(id))});



