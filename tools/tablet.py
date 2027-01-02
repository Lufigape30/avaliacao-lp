"""Gera a versão instalável (PWA) em docs/ para o GitHub Pages, a partir de dist/avaliacao-lp.html.
Uso: python3 tools/montar.py && python3 tools/tablet.py"""
import os
RAIZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
import os, shutil, io, base64
from PIL import Image
SRC=os.path.join(RAIZ,'dist','avaliacao-lp.html'); OUT=os.path.join(RAIZ,'docs')
shutil.rmtree(OUT,ignore_errors=True); os.makedirs(OUT+'/lib'); os.makedirs(OUT+'/icones')
s=open(SRC).read()
def r(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:80]); s=s.replace(a,b)

# --- ícones
# desenhados por tools/icone_avaliacao.py
AS=os.path.join(RAIZ,'assets','');im=Image.open(AS+'avaliacao512.png')
for z in (192,512): im.resize((z,z),Image.LANCZOS).save(f'{OUT}/icones/icon-{z}.png')
shutil.copy(AS+'avaliacao-maskable512.png',OUT+'/icones/maskable-512.png');shutil.copy(AS+'avaliacao-apple180.png',OUT+'/icones/apple-touch-icon.png')

# --- bibliotecas PDF locais (funciona sem internet)
shutil.copy(os.path.join(RAIZ,'assets','lib','jspdf.umd.min.js'),OUT+'/lib/')
shutil.copy(os.path.join(RAIZ,'assets','lib','jspdf.plugin.autotable.min.js'),OUT+'/lib/')
r("loadJs('https://cdn.jsdelivr.net/npm/jspdf@2.5.2/dist/jspdf.umd.min.js')","loadJs('lib/jspdf.umd.min.js')")
r("loadJs('https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.4/dist/jspdf.plugin.autotable.min.js')","loadJs('lib/jspdf.plugin.autotable.min.js')")

# --- cabeçalho PWA
r('<title>Avaliação física LP</title>','''<title>Avaliação LP</title>
<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#111111">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<link rel="apple-touch-icon" href="icones/apple-touch-icon.png">''')

# --- camada local: guarda fotos no tablet (IndexedDB) e ficheiros por descarga/partilha
SHIM=r'''<script>
/* Camada local do tablet: substitui os serviços do claude.ai */
const IDB=(()=>{let p;const open=()=>p||(p=new Promise((ok,ko)=>{const q=indexedDB.open('lp-avaliacoes',1);q.onupgradeneeded=()=>q.result.createObjectStore('fotos');q.onsuccess=()=>ok(q.result);q.onerror=()=>ko(q.error)}));
  const tx=async(m,f)=>{const d=await open();return new Promise((ok,ko)=>{const t=d.transaction('fotos',m),st=t.objectStore('fotos'),q=f(st);t.oncomplete=()=>ok(q&&q.result);t.onerror=()=>ko(t.error)})};
  return{put:(k,v)=>tx('readwrite',s=>s.put(v,k)),get:k=>tx('readonly',s=>s.get(k)),all:async()=>{const d=await open();return new Promise((ok,ko)=>{const o={},t=d.transaction('fotos'),c=t.objectStore('fotos').openCursor();c.onsuccess=()=>{const x=c.result;if(x){o[x.key]=x.value;x.continue()}};t.oncomplete=()=>ok(o);t.onerror=()=>ko(t.error)})}}})();
const BLOB={};
const LOCAL={
  assets:{async upload(b){const id='f'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),V=window.__lpV;if(V&&V.aberto())await IDB.put(id,{e:await V.encB(await b.arrayBuffer()),t:b.type});else await IDB.put(id,b);BLOB[id]=URL.createObjectURL(b);return{id}}},
  downloads:{async save({filename,data}){
    const f=new File([data],filename,{type:data.type||'application/pdf'});
    if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:filename});return}catch(e){if(e&&e.name==='AbortError'){const x=new Error('declined');x.code='declined';throw x}}}
    const u=URL.createObjectURL(f),a=document.createElement('a');a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)}}
};
window.claude={use:async n=>LOCAL[n]||null};
</script>
'''
r('<header><div class="hd">',SHIM+'<header><div class="hd">')

# fotos guardadas no tablet
r("const blobURL=id=>'/_blob/'+id;","""const blobURL=id=>BLOB[id]||'';
IDB.all().then(o=>{for(const k in o)if(o[k] instanceof Blob)BLOB[k]=URL.createObjectURL(o[k]);fotosUI.k='';try{calc()}catch(e){}}).catch(()=>{});
/* v32: fotos encriptadas no tablet e sincronizadas (encriptadas) com a nuvem LP */
window.__lpFotosAbrir=async()=>{const V=window.__lpV;if(!V||!V.aberto())return;const o=await IDB.all();for(const k in o){const v=o[k];try{if(v instanceof Blob){if(!BLOB[k])BLOB[k]=URL.createObjectURL(v);await IDB.put(k,{e:await V.encB(await v.arrayBuffer()),t:v.type})}else if(v&&v.e&&!BLOB[k])BLOB[k]=URL.createObjectURL(new Blob([await V.decB(v.e)],{type:v.t||'image/jpeg'}))}catch(e){}}fotosUI.k='';try{calc()}catch(e){}};
window.__lpFotoStore={ids:async()=>Object.keys(await IDB.all()),
 cifra:async id=>{const V=window.__lpV;let v=await IDB.get(id);if(!v)return null;if(v instanceof Blob){v={e:await V.encB(await v.arrayBuffer()),t:v.type};await IDB.put(id,v)}return JSON.stringify({t:v.t,d:V.b64(v.e)})},
 deCifra:async(id,s)=>{const V=window.__lpV,j=JSON.parse(s),e=V.ub64(j.d);await IDB.put(id,{e,t:j.t});BLOB[id]=URL.createObjectURL(new Blob([await V.decB(e)],{type:j.t||'image/jpeg'}))},
 recifrar:async old=>{const V=window.__lpV,o=await IDB.all();for(const k in o){const v=o[k];if(v&&v.e){try{const raw=await V.decB(v.e,old);await IDB.put(k,{e:await V.encB(raw),t:v.t})}catch(e){}}}}};""")
r("say('Fotos indisponíveis aqui: abre a app no claude.ai.')","say('Este navegador não permite guardar fotos.')")

# texto de estado do histórico
r("return fail('Nuvem indisponível aqui: o histórico fica só neste aparelho.')","return fail('Guardado neste aparelho. Faz uma cópia de segurança para a Drive com regularidade.')")
# (botões de cópia já vêm da versão PC)

# Premium Coach e Gmail não existem fora do Claude
r('<button data-g="${i}">Drive</button><button data-em="${i}">Email</button><button data-pc="${i}">Premium Coach</button>','<button data-g="${i}">Drive</button>')
r('<div style="grid-column:1/-1;margin-top:-4px"><button type="button" id="bImpPC"','<div hidden style="grid-column:1/-1;margin-top:-4px"><button type="button" id="bImpPC"')
r('<button id="plPC">Criar na Premium Coach</button>','')
r('<small>Baseado nesta avaliação · ACSM 2026 · pronto a copiar para a Premium Coach</small>','<small>Baseado nesta avaliação · ACSM 2026 · pronto a copiar</small>')
r("Marcar no Google Calendar</button>","Adicionar ao Google Calendar</button>")
shutil.copy(os.path.join(RAIZ,'assets','lib','xlsx.full.min.js'),OUT+'/lib/')
r("loadJs('https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js')","loadJs('lib/xlsx.full.min.js')")
for f in ['pdf.min.js','pdf.worker.min.js']:shutil.copy(os.path.join(RAIZ,'assets','lib',f),OUT+'/lib/')
shutil.copytree(os.path.join(RAIZ,'assets','lib','pose'),OUT+'/lib/pose')
r("const POSEB='https://cdn.jsdelivr.net/npm/@mediapipe/pose@0.5.1675469404/';","const POSEB='lib/pose/';")
r("const PDFJS='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js',PDFJSW='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';","const PDFJS='lib/pdf.min.js',PDFJSW='lib/pdf.worker.min.js';")

# Drive: partilha dos 2 PDFs (escolhe "Drive" no menu do Android)
a=s.index('async function paraDrive(x,btn){'); b=s.index("$('bPdf').addEventListener")
s=s[:a]+r'''async function paraDrive(x,btn){
  try{await getLibs()}catch(e){say('Não foi possível preparar os PDFs.');return}
  const old=btn.textContent;btn.disabled=true;btn.textContent='A preparar…';
  try{
    const fs=[new File([(await gerarPDF(x,true)).output('blob')],nomeF('Avaliacao',x),{type:'application/pdf'}),new File([(await gerarPDFCliente(x,true)).output('blob')],nomeF('Relatorio',x),{type:'application/pdf'})];
    if(navigator.canShare&&navigator.canShare({files:fs})){
      try{await navigator.share({files:fs,title:`Avaliação ${x.nome}`});say('Escolhe "Drive" e a pasta do cliente para guardar os 2 PDFs.')}catch(e){if(!(e&&e.name==='AbortError'))say('Não foi possível partilhar.')}
    }else{const dl=await window.claude.use('downloads');for(const f of fs)await dl.save({filename:f.name,data:f});say('PDFs descarregados. Envia-os para a Drive a partir da pasta Transferências.')}
  }catch(e){say('Não foi possível preparar os PDFs.')}
  finally{btn.disabled=false;btn.textContent=old}
}
'''+s[b:]

# botão instalar: versão tablet (PWA)
a=s.index("(async()=>{try{const d=await window.claude?.use?.('desktop')"); b=s.index('}catch(e){}})();',a)+len('}catch(e){}})();')
s=s[:a]+r'''let PROMPT=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();PROMPT=e;const b=$('bInst');b.hidden=false;b.onclick=async()=>{b.hidden=true;PROMPT.prompt();await PROMPT.userChoice.catch(()=>{});PROMPT=null}});
addEventListener('appinstalled',()=>{$('bInst').hidden=true;say('App instalada. Já a encontras no ecrã principal.')});
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{}));'''+s[b:]
r("const APP_ICON='data:image/png;base64,","const APP_ICON0='data:image/png;base64,")
r("try{window.__lpIcon=APP_ICON}catch(e){}","window.__lpIcon=APP_ICON0;")
# pedir armazenamento persistente (o Android não apaga os dados)
r("setTimeout(()=>getLibs().catch(()=>{}),1500);","setTimeout(()=>getLibs().catch(()=>{}),1500);\nnavigator.storage?.persist?.().catch(()=>{});")

# --- letras locais (sem internet)
os.makedirs(OUT+'/fonts')
FF=os.path.join(RAIZ,'assets','fonts')+'/'
css=''
for f in sorted(os.listdir(FF)):
    shutil.copy(FF+f,OUT+'/fonts/')
    fam='Cormorant Garamond' if f.startswith('cormorant') else 'Montserrat'
    w=f.split('-')[-2];st=f.split('-')[-1].split('.')[0]
    css+=f"@font-face{{font-family:'{fam}';font-style:{st};font-weight:{w};font-display:swap;src:url(fonts/{f}) format('woff2')}}\n"
import re as _re
# v85: só corre código desta app; só fala com a nuvem dela. 'unsafe-eval' fica de fora de propósito
CSP="default-src 'self';script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:;style-src 'self' 'unsafe-inline';img-src 'self' data: blob:;media-src 'self' data: blob:;font-src 'self' data:;connect-src 'self' data: blob: https://muhrztjesbjvwcnhidcy.supabase.co;worker-src 'self' blob:;frame-src 'self' blob:;object-src 'none';base-uri 'none';form-action 'none'"
assert s.count('<head>')==1;s=s.replace('<head>','<head><meta http-equiv="Content-Security-Policy" content="'+CSP+'"><meta name="referrer" content="no-referrer">',1)
s,_n=_re.subn(r'<link rel="icon" type="image/png" href="data:[^"]+">','<link rel="icon" type="image/png" href="icones/icon-192.png">',s);assert _n==1
s=s.replace('<link rel="preconnect" href="https://fonts.googleapis.com">\n','')
s,n=_re.subn(r'<link href="https://fonts\.googleapis\.com/css2[^"]*" rel="stylesheet">','<style>'+css.replace('\\','\\\\')+'</style>',s);assert n==1
assert 'cdn.jsdelivr' not in s and 'googleapis' not in s and "use?.('mcp')" in s
open(OUT+'/index.html','w').write(s)


# --- página do cliente (pré-avaliação e relatório partilhado), gerada a partir das mesmas perguntas da app
src0=open(SRC).read()
i=src0.index('const PARQ=[');j=src0.index('];',i)+2;PQ=src0[i:j]
i=src0.index('const FU=[');j=src0.index("$('fuList')",i);FUs=src0[i:j]
cs=open(os.path.join(RAIZ,'src','pages','cliente.html')).read()
cs=cs.replace('/*ERROS*/',open(os.path.join(RAIZ,'src','js','erros.js'),encoding='utf-8').read())
cs=cs.replace('/*OHS*/',open(os.path.join(RAIZ,'src','js','agachamento.js'),encoding='utf-8').read())
cs=cs.replace('/*FLUXO*/',open(os.path.join(RAIZ,'src','pages','cliente-fluxo.js'),encoding='utf-8').read())
assert '/*PARQ*/' in cs and '/*FU*/' in cs and '/*FONTCSS*/' in cs
cs=cs.replace('/*PARQ*/',PQ).replace('/*FU*/',FUs).replace('/*FONTCSS*/',css)
open(OUT+'/cliente.html','w').write(cs)
open(OUT+'/manifest.webmanifest','w').write('''{
  "name": "Avaliação física LP",
  "short_name": "Avaliação LP",
  "description": "Avaliações físicas de personal trainer – Luís Pereira",
  "lang": "pt-PT",
  "start_url": "./",
  "scope": "./",
  "display": "fullscreen",
  "display_override": ["fullscreen", "standalone"],
  "orientation": "any",
  "background_color": "#111111",
  "theme_color": "#111111",
  "icons": [
    {"src": "icones/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
    {"src": "icones/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},
    {"src": "icones/maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}
  ]
}
''')
import hashlib
VERSAO_SW=hashlib.sha256(open(OUT+'/index.html','rb').read()).hexdigest()[:10]
open(OUT+'/sw.js','w').write('''const C='avaliacao-lp-'''+VERSAO_SW+'''';
const FILES=['./','index.html','manifest.webmanifest','lib/jspdf.umd.min.js','lib/jspdf.plugin.autotable.min.js','lib/xlsx.full.min.js','lib/pdf.min.js','icones/icon-192.png','icones/icon-512.png','icones/maskable-512.png','icones/apple-touch-icon.png','''+','.join("'fonts/"+f+"'" for f in sorted(os.listdir(FF)))+'''];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('avaliacao-lp-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=(e.notification.data&&e.notification.data.url)||'./';e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{for(const c of L){if(c.url.split('#')[0]===u&&'focus' in c)return c.focus()}return clients.openWindow(u)}))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  // rede primeiro, sem a cache do navegador (apanha logo cada atualização); a cópia guardada só serve sem internet
  e.respondWith(fetch(new Request(e.request.url,{cache:'no-cache',credentials:'same-origin'})).then(r=>{const k=r.clone();caches.open(C).then(c=>c.put(e.request,k));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))});
''')
print('ok',len(s))

# --- Agenda LP independente (docs/agenda/), com o mesmo cofre e PIN
import sys;sys.path.insert(0,os.path.join(RAIZ,'tools'))
import agenda;agenda.gerar(os.path.join(OUT,'agenda'))

# --- app do cliente (docs/cliente/)
import cliente;cliente.gerar(os.path.join(OUT,'cliente'),css)
