/* v28: ecrã inteiro ajustado */
const fsPref=()=>{try{return localStorage.getItem('lp-fs')!=='0'}catch(e){return true}};
const fsApp=()=>{try{return matchMedia('(display-mode: fullscreen)').matches}catch(e){return false}};
const fsOn=()=>!!(document.fullscreenElement||document.webkitFullscreenElement)||fsApp();
async function ecraInteiro(on){try{if(on&&!fsOn()){const el=document.documentElement;await (el.requestFullscreen?el.requestFullscreen({navigationUI:'hide'}):el.webkitRequestFullscreen&&el.webkitRequestFullscreen())}
  else if(!on&&fsOn()){await (document.exitFullscreen?document.exitFullscreen():document.webkitExitFullscreen())}}catch(e){}}
window.__lpFS=()=>{if(fsPref())ecraInteiro(true)};
// v42.1: ecrã inteiro logo ao primeiro toque, clique ou tecla no ecrã de entrada (o navegador não deixa entrar sozinho, sem um gesto)
{const g=e=>{if(e&&e.target&&e.target.closest&&e.target.closest('#gSair,#gBye'))return;const G=document.getElementById('lpGate'),vis=G&&G.isConnected&&getComputedStyle(G).display!=='none'&&getComputedStyle(G).visibility!=='hidden';if(vis&&fsPref())ecraInteiro(true);['pointerdown','keydown'].forEach(t=>removeEventListener(t,g,true))};['pointerdown','keydown'].forEach(t=>addEventListener(t,g,true))}
// app instalada no PC (janela própria): abre já com o tamanho todo do ecrã
try{if(matchMedia('(display-mode: standalone)').matches&&!/Android|iPad|iPhone/i.test(navigator.userAgent)){moveTo(screen.availLeft||0,screen.availTop||0);resizeTo(screen.availWidth,screen.availHeight)}}catch(e){}
$('bFS').addEventListener('click',()=>{const on=!fsOn();try{localStorage.setItem('lp-fs',on?'1':'0')}catch(e){}ecraInteiro(on)});
const fsUI=()=>{$('bFS').classList.toggle('on',fsOn());$('bFS').title=fsOn()?'Sair do ecrã inteiro (Esc)':'Ecrã inteiro'};
document.addEventListener('fullscreenchange',fsUI);document.addEventListener('webkitfullscreenchange',fsUI);
// app instalada no computador: janela do tamanho do ecrã ao abrir
(async()=>{try{const d=await window.claude?.use?.('desktop');if(!d||!d.window)return;const sc=window.screen;
  await d.window.setBounds({x:sc.availLeft||0,y:sc.availTop||0,width:sc.availWidth,height:sc.availHeight}).catch(()=>d.window.place({anchor:'center',width:sc.availWidth,height:sc.availHeight}))}catch(e){}})();
(async()=>{try{const d=await window.claude?.use?.('desktop');if(d?.app?.dock){d.app.dock.setIcon(APP_ICON).catch(()=>{});return}if(!d||!d.install||d.fs)return;const st=await d.install.state(),b=$('bInst');
  if(st==='available'){b.hidden=false;b.onclick=async()=>{try{await d.install.request()}catch(e){say('A instalação foi cancelada.')}}}
  else if(st==='installed'&&d.install.open){b.hidden=false;b.textContent='Abrir a app';b.onclick=()=>d.install.open()}}catch(e){}})();
}
