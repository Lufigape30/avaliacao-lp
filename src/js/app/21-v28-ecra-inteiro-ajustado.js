/* v28: ecrã inteiro ajustado */
const fsPref=()=>{try{return localStorage.getItem('lp-fs')!=='0'}catch(e){return true}};
const fsOn=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
async function ecraInteiro(on){try{if(on&&!fsOn()){const el=document.documentElement;await (el.requestFullscreen?el.requestFullscreen({navigationUI:'hide'}):el.webkitRequestFullscreen&&el.webkitRequestFullscreen())}
  else if(!on&&fsOn()){await (document.exitFullscreen?document.exitFullscreen():document.webkitExitFullscreen())}}catch(e){}}
window.__lpFS=()=>{if(fsPref())ecraInteiro(true)};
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
