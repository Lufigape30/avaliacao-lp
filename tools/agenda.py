"""Gera a Agenda LP independente em docs/agenda/ a partir de src/agenda/. É chamado por tools/tablet.py."""
import shutil,os,re,io,base64,hashlib,json
from PIL import Image
RAIZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SRC=os.path.join(RAIZ,'src','agenda')
FONTES=['cormorant-garamond-latin-500-normal','cormorant-garamond-latin-600-normal','cormorant-garamond-latin-500-italic','cormorant-garamond-latin-600-italic']+[f'montserrat-latin-{w}-normal' for w in(300,400,500,600,700)]
PORTA='''<div id="agPorta" hidden><form id="agPf"><svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="#cdb07a" stroke-width="3.2"><path d="M14 10V90H48M28 10V76H48"/><path d="M54 50V10H72a28 28 0 0 1 0 56H66V90M66 50V24h6a13 13 0 0 1 0 26H54V90"/></g></svg></form><h1 id="agPt"></h1><p id="agPs" role="status"></p><a class="b pri" id="agPl" href="../" hidden>Abrir a app de avaliação</a></div>
<div class="modal" id="ligModal" role="dialog" aria-modal="true" aria-label="Ligações"><div class="mbox" id="ligBox"></div></div>
<style>#agPorta{position:fixed;inset:0;z-index:90;background:radial-gradient(90% 70% at 50% 0,#24201a,#0b0b0c 70%);color:#f2eee6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center}#agPorta h1{font-family:var(--serif);font-weight:500;font-size:38px}#agPorta p{color:#b9b2a5;max-width:380px;min-height:1.5em}#agPf{display:flex;flex-direction:column;align-items:center;gap:14px;order:3}#agPf input{width:210px;height:56px;border-radius:16px;border:1px solid rgba(205,176,122,.45);background:#0f0f11;color:#f2eee6;text-align:center;font-size:24px;letter-spacing:.35em}#agPf .b{width:210px}#agPorta>svg{width:76px}</style>'''
PORTA=re.sub(r'<form id="agPf">(<svg.*?</svg>)</form>',r'\1',PORTA).replace('<a class="b pri" id="agPl"','<form id="agPf"><input id="agPin" type="password" inputmode="numeric" autocomplete="off" aria-label="PIN" maxlength="12"><button class="b pri" id="agPb">Entrar</button></form><a class="b pri" id="agPl"')
PORTA2='''<div id="dPorta"><svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="#cdb07a" stroke-width="3.2"><path d="M14 10V90H48M28 10V76H48"/><path d="M54 50V10H72a28 28 0 0 1 0 56H66V90M66 50V24h6a13 13 0 0 1 0 26H54V90"/></g></svg><h1 id="dPt">A abrir…</h1><p id="dPs" role="status"></p><button class="b pri" id="dPb" hidden>Tentar outra vez</button></div><style>#dPorta[hidden]{display:none}#dPorta{position:fixed;inset:0;z-index:90;background:radial-gradient(90% 70% at 50% 0,#24201a,#0b0b0c 70%);color:#f2eee6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center}#dPorta h1{font-family:var(--serif);font-weight:500;font-size:36px}#dPorta p{color:#b9b2a5;max-width:380px}#dPorta svg{width:76px}</style>'''
CSP="default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; worker-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' https://muhrztjesbjvwcnhidcy.supabase.co https://www.googleapis.com; object-src 'none'; base-uri 'none'; form-action 'none'"
def gerar(OUT,par=False):
    if not par:gerar(os.path.join(OUT,'dois'),True)
    os.makedirs(OUT,exist_ok=True);s=open(os.path.join(SRC,'index.html'),encoding='utf-8').read()
    def r(a,b):
        nonlocal s
        assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
    im=Image.open(os.path.join(RAIZ,'assets','agenda512.png')).convert('RGB')
    for z in(192,512):im.resize((z,z),Image.LANCZOS).save(f'{OUT}/icon-{z}.png')
    s=s.replace('href="@@ICON@@"','href="icon-192.png"').replace("'@@ICON@@'","'icon-192.png'")
    s=re.sub(r'<script type="application/json" id="claude-artifacts-manifest">.*?</script>\n','',s);s=re.sub(r'<meta name="claude:search"[^>]*>\n','',s)
    s=re.sub(r'<link rel="preconnect"[^>]*>\n<link href="https://fonts.googleapis[^>]*>\n','',s)
    ff=''.join("@font-face{font-family:'%s';font-style:%s;font-weight:%s;font-display:swap;src:url(FTS/%s.woff2) format('woff2')}"%('Montserrat' if f.startswith('mont') else 'Cormorant Garamond',f.split('-')[-1],f.split('-')[-2],f) for f in FONTES)
    r('<title>Agenda LP</title>',f'<title>Agenda LP</title>\n<meta http-equiv="Content-Security-Policy" content="{CSP.replace(' https://www.googleapis.com','') if par else CSP}">\n<meta name="referrer" content="no-referrer">\n<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="#0d0d0e">\n<link rel="apple-touch-icon" href="icon-192.png">\n<style>{ff.replace('FTS','../../fonts' if par else '../fonts')}</style>')
    cof=open(os.path.join(RAIZ,'src','js','cofre.js'),encoding='utf-8').read();loc=open(os.path.join(SRC,'local.js'),encoding='utf-8').read()
    if par:s=s.replace('<title>Agenda LP</title>','<title>A dois</title>');r('<body>\n','<body class="dois so2">\n'+PORTA2+'\n<script>'+open(os.path.join(SRC,'par.js'),encoding='utf-8').read()+'</script>\n')
    else:r('<body>\n','<body>\n'+PORTA+'\n<script>'+cof+'</script>\n<script>'+loc+'</script>\n')
    r('href="https://lufigape30.github.io/avaliacao-lp/"','href="../"');s=s.replace('Instalar no PC','Instalar')
    open(OUT+'/index.html','w',encoding='utf-8').write(s)
    if not par:shutil.copytree(os.path.join(SRC,'ocr'),OUT+'/ocr',dirs_exist_ok=True)
    if not par:open(OUT+'/privacidade.html','w',encoding='utf-8').write(open(os.path.join(SRC,'privacidade.html'),encoding='utf-8').read())
    json.dump({"id":"./","name":"A dois" if par else "Agenda LP","short_name":"A dois" if par else "Agenda LP","description":"A nossa agenda" if par else "Agenda profissional – Luís Pereira","lang":"pt-PT","start_url":"./","scope":"./","display":"standalone","orientation":"any","background_color":"#0b0b0c","theme_color":"#0d0d0e","icons":[{"src":f"icon-{z}.png","sizes":f"{z}x{z}","type":"image/png","purpose":"any"} for z in(192,512)],**({} if par else {"share_target":{"action":"./partilha","method":"POST","enctype":"multipart/form-data","params":{"files":[{"name":"captura","accept":["image/*"]}]}}})},open(OUT+'/manifest.webmanifest','w',encoding='utf-8'),ensure_ascii=False,indent=1)
    v=hashlib.sha256(s.encode()).hexdigest()[:10];F=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png']+[f'{"../../fonts" if par else "../fonts"}/{f}.woff2' for f in FONTES]
    open(OUT+'/sw.js','w',encoding='utf-8').write("const C='%s-%s',FILES=%s;\n"%('agenda-dois' if par else 'agenda-lp',v,json.dumps(F))+"""self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith(C.slice(0,-10))&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=self.registration.scope;e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{for(const c of L)if(c.url.startsWith(u))return c.focus();return clients.openWindow(u)}))});
// só os ficheiros da app: rede primeiro, cópia sem internet. O endereço com o código da Google nunca fica guardado
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
  // captura partilhada pelo telemóvel: guarda-se até a app abrir, que a lê e apaga
  if(e.request.method==='POST'&&u.href===new URL('partilha',self.registration.scope).href){e.respondWith((async()=>{try{const F=(await e.request.formData()).getAll('captura').filter(f=>f.size&&f.type.startsWith('image/')).slice(0,8),c=await caches.open('ag-partilha');for(let i=0;i<F.length;i++)await c.put('captura-'+i,new Response(F[i],{headers:{'Content-Type':F[i].type}}))}catch(x){}return Response.redirect('./#ovg',303)})());return}
  if(e.request.method!=='GET'||u.origin!==location.origin)return;const K=u.origin+u.pathname;
  e.respondWith(fetch(e.request.mode==='navigate'?e.request:new Request(e.request.url,{cache:'no-cache'})).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(K,k))}return r}).catch(()=>caches.match(K).then(r=>r||caches.match('index.html'))))});
""")
if __name__=='__main__':gerar(os.path.join(RAIZ,'docs','agenda'));print('ok agenda')
