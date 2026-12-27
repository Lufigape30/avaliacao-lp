/* v45: cópia de segurança semanal fora da nuvem. No PC (Chrome/Edge) escolhes uma pasta uma vez, por exemplo a pasta
   da Google Drive no computador, e a app grava lá a cópia encriptada todas as semanas (guarda as 8 mais recentes).
   No tablet e no telemóvel a app lembra-te uma vez por semana e a partilha deixa escolher a Google Drive. */
const BAKD=7,PODEPASTA='showDirectoryPicker' in window;
function bakIdade(){let t=0;try{t=+localStorage.getItem('lp-bak-ult')||0}catch(e){}return t?Math.floor((Date.now()-t)/864e5):null}
function bakDb(){return new Promise((ok,er)=>{const r=indexedDB.open('lp-bak',1);r.onupgradeneeded=()=>r.result.createObjectStore('h');r.onsuccess=()=>ok(r.result);r.onerror=()=>er(r.error)})}
let BAKH=null;
async function bakPasta(h){if(window.__lpBakMock)return h===undefined?(BAKH||window.__lpBakMock()):(BAKH=h);if(h!==undefined)BAKH=h;else if(BAKH)return BAKH;try{const d=await bakDb();return await new Promise(ok=>{const t=d.transaction('h',h===undefined?'readonly':'readwrite'),s=t.objectStore('h');if(h===undefined){const q=s.get('pasta');q.onsuccess=()=>ok(q.result||null);q.onerror=()=>ok(null)}else{h?s.put(h,'pasta'):s.delete('pasta');t.oncomplete=()=>ok(h)}})}catch(e){return null}}
async function bakEscrever(h){const c=await copiaBlob(),f=await h.getFileHandle(c.nome,{create:true}),w=await f.createWritable();await w.write(c.blob);await w.close();
  const L=[];for await(const [n,e] of h.entries())if(e.kind==='file'&&/^Copia_Avaliacoes_LP_\d{4}-\d{2}-\d{2}\.json$/.test(n))L.push(n);L.sort();for(const n of L.slice(0,-8))try{await h.removeEntry(n)}catch(e){}
  try{localStorage.setItem('lp-bak-ult',String(Date.now()))}catch(e){}acesso('Cópia de segurança na pasta',h.name);return c}
async function bakUI(){let w=$('bakW');if(!w){const n=$('preWrap');if(!n)return;n.insertAdjacentHTML('beforebegin','<div id="bakW" class="bakW" hidden></div>');w=$('bakW')}
  if(!LIST.length||cofreBloqueado()){w.hidden=true;return}const a=bakIdade(),h=PODEPASTA?await bakPasta():null,velha=a===null||a>=BAKD;
  w.hidden=false;w.classList.toggle('velha',velha);
  w.innerHTML=`<div><h3>Cópia de segurança fora da nuvem</h3><p>${a===null?'Ainda não fizeste nenhuma cópia.':a===0?'Última cópia: hoje.':`Última cópia: há ${a} dia${a>1?'s':''}.`} ${h?`Pasta: <b>${esc(h.name)}</b> · a app grava lá uma cópia encriptada todas as semanas.`:PODEPASTA?'Escolhe uma pasta (por exemplo, a da Google Drive no PC) e a app passa a guardar a cópia sozinha todas as semanas.':'Uma vez por semana, guarda a cópia encriptada na Google Drive (escolhe “Drive” ao partilhar).'}</p></div>
   <span class="bakB">${h?`<button type="button" class="${velha?'pri':''}" data-bak="agora">Guardar agora</button><button type="button" data-bak="pasta">Mudar pasta</button>`:PODEPASTA?`<button type="button" class="pri" data-bak="pasta">Escolher pasta</button>`:`<button type="button" class="${velha?'pri':''}" data-bak="share">Fazer cópia agora</button>`}</span>`}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-bak]');if(!b)return;const k=b.dataset.bak;
  if(k==='share'){$('bBak').click();return}
  try{let h=await bakPasta();
    if(k==='pasta'||!h){h=await window.showDirectoryPicker({id:'lp-copias',mode:'readwrite',startIn:'documents'});await bakPasta(h)}
    if(await h.queryPermission({mode:'readwrite'})!=='granted'&&await h.requestPermission({mode:'readwrite'})!=='granted'){say('Sem autorização para gravar nessa pasta.');return}
    b.disabled=true;say('A guardar a cópia…');const c=await bakEscrever(h);say(`Cópia guardada em “${h.name}”: ${c.n} avaliação(ões) e ${c.nf} foto(s).`)}
  catch(er){if(er&&er.name==='AbortError')return;say('Não foi possível guardar a cópia nessa pasta.')}finally{b.disabled=false;bakUI()}});
/* uma vez por sessão, quando o cofre está aberto: grava sozinha se a pasta já tem autorização; senão fica o aviso */
(function vigia(){if(window.__lpComp)return;let feito=false;const t=setInterval(async()=>{if(feito||!LIST.length||cofreBloqueado())return;feito=true;clearInterval(t);
  try{const a=bakIdade(),h=PODEPASTA?await bakPasta():null;if(h&&(a===null||a>=BAKD)&&await h.queryPermission({mode:'readwrite'})==='granted'){const c=await bakEscrever(h);say(`Cópia semanal guardada em “${h.name}” (${c.n} avaliações).`)}}catch(e){}bakUI()},4000)})();
$('tCl')&&$('tCl').addEventListener('click',()=>setTimeout(bakUI,50));
