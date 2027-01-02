
(()=>{const G=document.getElementById('lpGate'),$g=id=>document.getElementById(id);
 // v43: modo companheiro (#ses=): o telemóvel abre só as secções enviadas pelo PC, sem PIN e sem tocar nos dados deste aparelho
 if(/^#ses=/.test(location.hash)){window.__lpComp=location.hash.slice(5);G.hidden=true;return}
 const K='lp-pin-v1',S='lp-unlocked';const idleMs=()=>{let m=15;try{m=+(localStorage.getItem('lp-idle')??15)}catch(e){}return m>0?m*60e3:Infinity};let CHG=false;
 const st={get:()=>{try{return JSON.parse(localStorage.getItem(K)||'null')}catch(e){return null}},set:v=>{try{localStorage.setItem(K,JSON.stringify(v))}catch(e){}}};
 const ses=()=>{try{return +sessionStorage.getItem(S)||0}catch(e){return 0}},setSes=v=>{try{v?sessionStorage.setItem(S,String(Date.now())):sessionStorage.removeItem(S)}catch(e){}};
 const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a))),ub64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 /* v85: PIN novo com 6 a 10 números; 600 000 voltas (o PIN antigo passa a elas na primeira entrada certa) */
 const MIN=6,ITN=600000;
 async function H(txt,salt,it){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(txt),'PBKDF2',false,['deriveBits']);
   return b64(await crypto.subtle.deriveBits({name:'PBKDF2',salt:ub64(salt),iterations:it||150000,hash:'SHA-256'},k,256))}
 const salt=()=>b64(crypto.getRandomValues(new Uint8Array(16)));
 const recCode=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',r=crypto.getRandomValues(new Uint8Array(8));return [...r].map(x=>A[x%A.length]).join('').replace(/(.{4})/,'$1-')};
 let mode='enter',pin='',first='',fails=0,until=0;const MAX=10;
 /* tentativas erradas contam mesmo que a página seja recarregada; a espera cresce: 30 s, 2 min, 10 min, 30 min */
 const TK='lp-pin-f';try{const t=JSON.parse(localStorage.getItem(TK)||'null');if(t){fails=t.f||0;until=Math.min(t.u||0,Date.now()+18e5)}}catch(e){}
 const errou=()=>{fails++;const w=fails%5?0:[30,120,600,1800][Math.min(3,fails/5-1)]*1e3;if(w)until=Date.now()+w;try{localStorage.setItem(TK,JSON.stringify({f:fails,u:until}))}catch(e){}return w},certo=()=>{fails=0;until=0;try{localStorage.removeItem(TK)}catch(e){}};
 let talkId=0;
 const sauda=()=>{const h=new Date().getHours();return h<6?'Boa noite':h<13?'Bom dia':h<20?'Boa tarde':'Boa noite'};
 const titulo=()=>st.get()?`${sauda()},<br><em>Luís.</em>`:'Bem-vindo,<br><em>Luís.</em>';
 /* só números: nenhum nome de cliente aparece antes do PIN */
 function brief(){let L=[];try{L=(window.__lpList&&window.__lpList())||[]}catch(e){}const dia=n=>{const d=new Date(Date.now()+n*864e5);return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)},hj=dia(0),lm=dia(7);let R=null;
   if(L.length){const cl=new Map();L.forEach(x=>{const k=String(x.nome||'').toLowerCase();if(!cl.has(k)||x.data>cl.get(k).data)cl.set(k,x)});R=[...cl.values()].map(x=>x.reav).filter(Boolean)}
   else{const z=window.__lpV&&window.__lpV.temCofre()&&window.__lpV.resumo();if(z&&z.n)R=z.r}
   if(!R)return st.get()?'Está tudo pronto para a primeira avaliação.':'Cria o teu PIN para começares.';
   const at=R.filter(d=>d<hj).length,se=R.filter(d=>d>=hj&&d<=lm).length;
   return `O teu dia está preparado.${se?` Tens <b>${se}</b> ${se===1?'reavaliação':'reavaliações'} esta semana.`:''}${at?` <b>${at}</b> ${at===1?'passou do prazo':'passaram do prazo'}.`:''}`}
 function typeHTML(el,html,speed,id){return new Promise(res=>{const tmp=document.createElement('div');tmp.innerHTML=html;
   const seg=[...tmp.childNodes].map(c=>c.nodeType===3?{tag:null,t:c.textContent}:{tag:c.tagName.toLowerCase(),t:c.textContent});
   el.innerHTML='';const red=matchMedia('(prefers-reduced-motion: reduce)').matches;if(red){el.innerHTML=html;return res()}
   let i=0,j=0,node=null;
   (function step(){if(id!==talkId)return res();if(i>=seg.length)return res();const sg=seg[i];
     if(!node){if(sg.tag){const e=document.createElement(sg.tag);el.appendChild(e);node=document.createTextNode('');e.appendChild(node)}else{node=document.createTextNode('');el.appendChild(node)}}
     j=Math.min(sg.t.length,j+1+(Math.random()<.25?1:0));node.textContent=sg.t.slice(0,j);const ch=sg.t[j-1]||'';
     if(j>=sg.t.length){i++;j=0;node=null}
     setTimeout(step,speed*(/[.,:]/.test(ch)?7:1)*(.6+Math.random()*.8))})()})}
 function skipIntro(){if(!G.classList.contains('intro'))return;talkId++;$g('gT1').innerHTML=titulo();$g('gBrief').innerHTML=brief();G.classList.remove('intro','talk');G.classList.add('said')}
 const DEST='hoje';
 const diaHoje=()=>new Date().toISOString().slice(0,10);
 function introFeita(){try{const m=localStorage.getItem('lp-intro-modo')||'dia';if(m==='nunca')return true;if(m==='sempre')return false;return localStorage.getItem('lp-intro-dia')===diaHoje()}catch(e){return false}}
 async function hi(){const id=++talkId,first=!st.get();
   if(introFeita()&&!first){$g('gT1').innerHTML=titulo();$g('gBrief').innerHTML=brief();G.classList.remove('intro','talk');G.classList.add('said','quick');return}
   try{localStorage.setItem('lp-intro-dia',diaHoje())}catch(e){}G.classList.remove('quick','said');G.classList.add('intro','talk');$g('gBrief').innerHTML='';$g('gT1').innerHTML='';
   await new Promise(r=>setTimeout(r,700));
   await typeHTML($g('gT1'),titulo(),48,id);
   $g('gBrief').innerHTML=brief();
   if(id!==talkId)return;G.classList.remove('talk','intro');G.classList.add('said')}
 function chime(){try{const A=new (window.AudioContext||window.webkitAudioContext)(),t=A.currentTime;[[523.25,0],[783.99,.12],[1046.5,.24]].forEach(([f,d])=>{const o=A.createOscillator(),g=A.createGain();o.type='sine';o.frequency.value=f;o.connect(g);g.connect(A.destination);g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(.12,t+d+.03);g.gain.exponentialRampToValueAtTime(.001,t+d+.9);o.start(t+d);o.stop(t+d+1)})}catch(e){}}
 setInterval(()=>{const d=new Date();if($g('gClk'))$g('gClk').textContent=d.toLocaleTimeString('pt-PT',{hour:'2-digit',minute:'2-digit'});if($g('gDate'))$g('gDate').textContent=d.toLocaleDateString('pt-PT',{weekday:'long',day:'numeric',month:'long'})},1000);
 function dots(){const n=mode==='enter'?((st.get()||{}).len||4):Math.max(MIN,pin.length);$g('gDots').innerHTML=Array.from({length:n},(_,i)=>`<i class="${i<pin.length?'f':''}"></i>`).join('')}
 function msg(t,err){const m=$g('gMsg');m.textContent=t;m.classList.toggle('err',!!err)}
 function pad(){const k=[['1',''],['2','ABC'],['3','DEF'],['4','GHI'],['5','JKL'],['6','MNO'],['7','PQRS'],['8','TUV'],['9','WXYZ']];
   $g('gPad').innerHTML=k.map(([d,l])=>`<button type="button" data-k="${d}" aria-label="${d}">${d}<small>${l||'&nbsp;'}</small></button>`).join('')+
   `<button type="button" class="gK" data-k="del" aria-label="Apagar">Apagar</button><button type="button" data-k="0" aria-label="0">0<small>&nbsp;</small></button><button type="button" class="gGo" data-k="ok" aria-label="Entrar">→</button>`}
 function shake(){const d=$g('gDots');d.classList.remove('shake');void d.offsetWidth;d.classList.add('shake');try{navigator.vibrate&&navigator.vibrate([30,40,30])}catch(e){}}
 function setMode(m){mode=m;pin='';try{document.activeElement&&document.activeElement.blur()}catch(e){};const s=st.get();
   if(m==='enter'){msg('Introduz o teu PIN');$g('gForgot').hidden=false}
   if(m==='new'){msg('Cria um PIN de 6 a 10 números e toca na seta');$g('gForgot').hidden=true}
   if(m==='confirm'){msg('Confirma o PIN')}
   dots()}
 async function entrar(){G.classList.add('ok');setSes(true);try{window.dispatchEvent(new Event('lp-desbloqueado'))}catch(e){}try{window.__lpFS&&window.__lpFS()}catch(e){}msg('Bem-vindo, Luís');skipIntro();chime();
   setTimeout(async()=>{try{await window.__lpPronto}catch(e){}try{window.__lpGo&&window.__lpGo(DEST)}catch(e){}G.classList.add('out');setTimeout(()=>{G.hidden=true;G.classList.remove('out','ok');document.body.style.overflow=''},750)},700)}
 async function submit(){if(Date.now()<until){(x=>msg(`Aguarda ${x>90?Math.ceil(x/60)+' min':x+' s'}`,1))(Math.ceil((until-Date.now())/1000));return}
   const alvo=mode==='enter'?4:MIN;if(pin.length<alvo){msg(`O PIN tem pelo menos ${alvo} números`,1);shake();return}
   if(mode==='new'&&(/^(\d)\1+$/.test(pin)||'01234567890123456789'.includes(pin)||'98765432109876543210'.includes(pin))){msg('Esse é fácil de adivinhar. Escolhe outro.',1);pin='';dots();shake();return}
   if(mode==='new'){first=pin;setMode('confirm');return}
   if(mode==='confirm'){if(pin!==first){msg('Os PINs não coincidem. Começa de novo.',1);shake();setTimeout(()=>setMode('new'),900);return}
     {const V=window.__lpV,a=st.get();if(a&&V&&V.temCofre()&&V.aberto()){msg('A mudar o PIN…');const sl=salt(),h=await H(pin,sl,ITN);if(await V.trocarPin(pin)){st.set({...a,len:pin.length,salt:sl,it:ITN,hash:h});certo();entrar();return}}}
     const sl=salt(),rc=recCode(),rs=salt();msg('A proteger os dados…');st.set({v:1,len:pin.length,salt:sl,it:ITN,hash:await H(pin,sl,ITN),rsalt:rs,rhash:await H(rc,rs)});
     try{window.__lpV&&await window.__lpV.criar(pin,rc)}catch(e){}
     $g('gRec').hidden=false;$g('gRec').innerHTML=`<div>Código de recuperação. Guarda-o fora da app (por exemplo, numa nota no telemóvel): é a única forma de mudar o PIN se o esqueceres.</div><code>${rc}</code><button type="button" id="gRecOk">Já guardei, entrar</button>`;
     $g('gRecOk').onclick=()=>{$g('gRec').hidden=true;entrar()};msg('PIN criado');$g('gPad').style.display='none';return}
   const s=st.get();if(!s){setMode('new');return}
   if(await H(pin,s.salt,s.it)===s.hash){certo();const V=window.__lpV;if(s.it!==ITN){s.hash=await H(pin,s.salt,ITN);s.it=ITN;st.set(s)}
     if(V&&!V.temCofre()){msg('A ativar a encriptação…');const rc=recCode();await V.criar(pin,rc);s.rsalt=salt();s.rhash=await H(rc,s.rsalt);st.set(s);
       $g('gRec').hidden=false;$g('gRec').innerHTML=`<div><b>Os teus dados passam a estar encriptados.</b> Este é o teu novo código de recuperação (o anterior deixa de valer). Guarda-o fora da app: sem ele e sem o PIN, ninguém consegue ler os dados, nem tu.</div><code>${rc}</code><button type="button" id="gRecOk">Já guardei, entrar</button>`;
       $g('gRecOk').onclick=()=>{$g('gRec').hidden=true;if(CHG){CHG=false;$g('gPad').style.display='';setMode('new');msg('Escolhe o novo PIN: 6 a 10 números e a seta');return}entrar()};$g('gPad').style.display='none';return}
     if(V){try{msg('A abrir os dados…');await V.abrir(pin)}catch(e){msg('Não foi possível abrir os dados encriptados',1);return}}
     if(CHG){CHG=false;setMode('new');msg('Escolhe o novo PIN: 6 a 10 números e a seta');return}entrar()}
   else{const w=errou();pin='';dots();shake();msg(w?`Demasiadas tentativas. Aguarda ${w<6e4?'30 segundos':w/6e4+' minutos'}.`:'PIN incorreto',1)}}
 function key(k){try{window.__lpFS&&window.__lpFS()}catch(e){}if(G.classList.contains('intro')){skipIntro()}if(G.hidden||$g('gPad').style.display==='none')return;const b=$g('gPad').querySelector(`[data-k="${k}"]`);if(b){b.classList.add('hit');setTimeout(()=>b.classList.remove('hit'),130)}
   if(k==='del'){pin=pin.slice(0,-1);dots();return}if(k==='ok'){submit();return}
   if(/^\d$/.test(k)&&pin.length<MAX){pin+=k;dots();const s=st.get();if(mode==='enter'&&s&&pin.length===s.len)setTimeout(submit,120)}}
 $g('gPad').addEventListener('click',e=>{const b=e.target.closest('button');if(b)key(b.dataset.k)});
 addEventListener('keydown',e=>{if(G.hidden)return;if(document.activeElement&&document.activeElement.tagName==='INPUT')return;if(/^\d$/.test(e.key))key(e.key);else if(e.key==='Backspace')key('del');else if(e.key==='Enter')key('ok')});
 $g('gForgot').onclick=()=>{const r=$g('gRec');r.hidden=false;r.innerHTML=`<div>Escreve o código de recuperação que guardaste quando criaste o PIN.</div><input id="gRecIn" autocomplete="off" maxlength="9" placeholder="XXXX-XXXX" aria-label="Código de recuperação"><button type="button" id="gRecGo">Definir novo PIN</button>`;
   $g('gRecIn').focus();$g('gRecGo').onclick=async()=>{const s=st.get(),v=$g('gRecIn').value.trim().toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/(.{4})/,'$1-');
     const V=window.__lpV;if(V&&V.temCofre()){msg('A verificar…');if(await V.abrirRec(v)){r.hidden=true;setMode('new')}else{msg('Código de recuperação errado',1);shake()}return}
     if(s&&await H(v,s.rsalt)===s.rhash){r.hidden=true;setMode('new')}else{msg('Código de recuperação errado',1);shake()}}};

 // cabe sempre no ecrã: reduz à escala se for preciso, sem rolar
 // v43.2: mede o conteúdo real (não a altura mínima) e usa a altura visível do ecrã, que muda com as barras do navegador
 function fit(){const I=G.querySelector('.gIn');if(!I||G.hidden)return;I.style.transform='';I.style.margin='';I.style.minHeight='';const vh=(window.visualViewport&&visualViewport.height)||innerHeight,vw=(window.visualViewport&&visualViewport.width)||innerWidth,cs=getComputedStyle(I),grid=cs.display==='grid';
  const need=grid?I.offsetHeight:[...I.children].reduce((a,c)=>a+c.offsetHeight,0)+parseFloat(cs.paddingTop)+parseFloat(cs.paddingBottom)+24,w=I.offsetWidth,sc=Math.min(1,(vh-12)/need,(vw-12)/w);
  if(sc<1){I.style.minHeight='0';const h=I.offsetHeight;I.style.transform=`scale(${sc.toFixed(3)})`;const dy=h*(1-sc)/2;I.style.margin=`${-dy}px auto`;I.style.alignSelf='center';I.style.justifySelf='center'}}
 addEventListener('resize',fit);addEventListener('orientationchange',()=>setTimeout(fit,250));if(window.visualViewport)visualViewport.addEventListener('resize',fit);new ResizeObserver(fit).observe(G.querySelector('.gIn'));
 function lock(){try{window.dispatchEvent(new Event('lp-lock'));document.activeElement&&document.activeElement.blur()}catch(e){};try{window.__lpV&&window.__lpV.fechar()}catch(e){}scrollTo(0,0);setSes(false);pin='';G.hidden=false;document.body.style.overflow='hidden';$g('gPad').style.display='';$g('gRec').hidden=true;hi();setMode(st.get()?'enter':'new');fx()}
 window.lpLock=lock;
 // v43.4: Sair — fecha a janela da app (instalada); se o navegador não deixar, mostra a despedida
 $g('gSair').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen()}catch(e){}pin='';try{window.close()}catch(e){}
  setTimeout(()=>{if(document.visibilityState==='visible'&&!window.closed){G.classList.add('bye');$g('gBye').hidden=false;$g('gVoltar').focus()}},350)};
 $g('gVoltar').onclick=()=>{G.classList.remove('bye');$g('gBye').hidden=true};
 window.lpChangePin=()=>{lock();CHG=true;setTimeout(()=>{skipIntro();msg('Para alterar, introduz o PIN atual')},50)};
 let last=Date.now();['pointerdown','keydown','scroll','touchstart'].forEach(ev=>addEventListener(ev,()=>{if(G.hidden){if(Date.now()-last>idleMs())lock();last=Date.now()}},{passive:true,capture:true}));
 setInterval(()=>{if(G.hidden&&Date.now()-last>idleMs())lock()},30e3);
 // partículas douradas
 let raf=0;function fx(){const c=$g('gFx');if(!c||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const x=c.getContext('2d');let W,Hh,dpr=Math.min(2,devicePixelRatio||1);
   const sz=()=>{W=c.width=innerWidth*dpr;Hh=c.height=innerHeight*dpr};sz();addEventListener('resize',sz);
   const P=Array.from({length:70},()=>({x:Math.random(),y:Math.random(),r:Math.random()*1.6+.3,v:Math.random()*.00025+.00006,a:Math.random()*Math.PI*2,s:Math.random()*.6+.2}));
   cancelAnimationFrame(raf);const t0=performance.now();
   const draw=t=>{if(G.hidden){cancelAnimationFrame(raf);return}x.clearRect(0,0,W,Hh);
     for(const p of P){p.y-=p.v;p.a+=.004;if(p.y<-.02){p.y=1.02;p.x=Math.random()}const px=(p.x+Math.sin(p.a)*.01)*W,py=p.y*Hh,al=(.35+.65*Math.abs(Math.sin(t/1400+p.a)))*p.s;
       x.beginPath();x.fillStyle=`rgba(227,203,147,${al})`;x.shadowColor='rgba(227,203,147,.9)';x.shadowBlur=8*dpr;x.arc(px,py,p.r*dpr,0,7);x.fill()}
     raf=requestAnimationFrame(draw)};raf=requestAnimationFrame(draw)}
 // arranque
 (function setIcon(n){if(window.__lpIcon){$g('gImg').src=window.__lpIcon}else if(n<200)setTimeout(()=>setIcon(n+1),40)})(0)
 pad();
 if(ses()){G.hidden=true}else{document.body.style.overflow='hidden';hi();setMode(st.get()?'enter':'new');fx()}
})();
