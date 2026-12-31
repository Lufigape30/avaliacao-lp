"""Gera a Agenda LP independente em docs/agenda/ a partir de src/agenda/. É chamado por tools/tablet.py."""
import shutil,os,re,io,base64,hashlib,json
from PIL import Image
RAIZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SRC=os.path.join(RAIZ,'src','agenda')
FONTES=['cormorant-garamond-latin-500-normal','cormorant-garamond-latin-600-normal','cormorant-garamond-latin-500-italic','cormorant-garamond-latin-600-italic']+[f'montserrat-latin-{w}-normal' for w in(300,400,500,600,700)]
PORTA='''<div id="agPorta" hidden><canvas id="agAro" aria-hidden="true"></canvas><div class="apT"><svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="#cdb07a" stroke-width="3.2"><path d="M14 10V90H48M28 10V76H48"/><path d="M54 50V10H72a28 28 0 0 1 0 56H66V90M66 50V24h6a13 13 0 0 1 0 26H54V90"/></g></svg><span>Agenda</span></div><p class="apD" id="agDia"></p>
<div class="apE"><p class="apO" id="agOla"></p><p class="apX">Os nomes e as marcações só aparecem depois de entrares.</p></div>
<div class="apP"><h1 id="agPt"></h1><form id="agPf"><input id="agPin" type="password" inputmode="numeric" autocomplete="off" aria-label="PIN" maxlength="12"><div class="apK" id="agTec"><button type="button" data-k="1">1</button><button type="button" data-k="2">2</button><button type="button" data-k="3">3</button><button type="button" data-k="4">4</button><button type="button" data-k="5">5</button><button type="button" data-k="6">6</button><button type="button" data-k="7">7</button><button type="button" data-k="8">8</button><button type="button" data-k="9">9</button><button type="button" class="ap2" data-k="x">Apagar</button><button type="button" data-k="0">0</button><button class="apG" id="agPb" aria-label="Entrar">→</button></div></form><p id="agPs" role="status"></p><a class="b pri" id="agPl" href="../" hidden>Abrir a app de avaliação</a></div></div>
<div class="modal" id="ligModal" role="dialog" aria-modal="true" aria-label="Ligações"><div class="mbox" id="ligBox"></div></div>
<style>#agPorta{position:fixed;inset:0;z-index:90;background:radial-gradient(ellipse 60% 75% at 52% 52%,#1d1710 0,#0b0a09 60%,#08080a 100%);color:#f2eee6;color-scheme:dark;display:grid;grid-template-columns:minmax(0,1fr) 270px;gap:min(32vw,430px);align-items:center;padding:20px max(28px,5vw);overflow:auto}
#agAro{position:fixed;left:50%;top:50%;width:min(46vw,660px);height:min(86vh,660px);transform:translate(-46%,-50%);pointer-events:none}
.apT,.apD{position:fixed;top:calc(env(safe-area-inset-top) + 24px);font-size:13px;color:#b3a893;display:flex;align-items:center;gap:12px;min-height:42px}.apT{left:max(28px,5vw)}.apD{right:max(28px,5vw);white-space:pre}.apT svg{width:38px;height:38px}
.apE,.apP{position:relative;transition:opacity .4s}.apO{font-family:var(--serif);font-weight:500;font-size:clamp(56px,6.7vw,108px);line-height:.98;letter-spacing:-.01em;white-space:nowrap}.apO em{color:#e7ce97}.apX{margin-top:28px;max-width:27ch;font-size:clamp(16px,1.4vw,20px);line-height:1.5;color:#d6ccbb}
.apP{display:grid;gap:10px;justify-items:center;text-align:center}.apP h1{font:500 15px/1.4 Montserrat,sans-serif;color:#d6ccbb}#agPf{display:grid;gap:14px;justify-items:center}#agPin{width:236px;height:46px;border:0;border-bottom:1px solid rgba(231,206,151,.35);background:none;color:#e7ce97;text-align:center;font-size:26px;letter-spacing:.42em;padding:0 0 0 .42em;outline:0}#agPin:focus{border-color:#e7ce97}
.apK{display:grid;grid-template-columns:repeat(3,64px);gap:10px 22px}.apK button{width:64px;height:64px;border-radius:50%;border:1px solid rgba(255,255,255,.09);background:linear-gradient(#1d1c1b,#131314);color:#f2eee6;font-size:25px;padding:0;transition:border-color .2s,transform .1s}.apK button:hover{border-color:rgba(231,206,151,.6)}.apK button:active{transform:scale(.94)}.apK .ap2{border:0;background:none;font-size:14px;color:#b3a893}.apK .apG{background:linear-gradient(#ecd49e,#b99358);color:#0b0b0c;border:0}.apG:disabled{opacity:.45}#agPs{font-size:14px;color:#b3a893;min-height:3em;max-width:270px}
#agPorta.ok .apE,#agPorta.ok .apP,#agPorta.ok .apT,#agPorta.ok .apD{opacity:0}#agPorta.ok{animation:apS .3s .65s forwards}@keyframes apS{to{opacity:0}}
#agPorta.so{grid-template-columns:minmax(0,1fr);cursor:pointer}#agPorta.so .apP,#agPorta.so .apX{display:none}@media (min-width:980px) and (min-aspect-ratio:5/4){#agPorta.so #agAro{left:60%}}
@media not all and (min-width:980px) and (min-aspect-ratio:5/4){#agPorta{grid-template-columns:minmax(0,560px);justify-content:center;align-content:space-between;gap:18px;padding:calc(env(safe-area-inset-top) + 96px) 6vw calc(env(safe-area-inset-bottom) + 10px)}#agAro{left:auto;right:-22vw;top:6vh;width:min(94vw,640px);height:min(94vw,52vh);transform:none;opacity:.8;-webkit-mask-image:linear-gradient(90deg,transparent 18%,#000 55%);mask-image:linear-gradient(90deg,transparent 18%,#000 55%)}.apD{display:none}.apT{left:6vw}.apO{font-size:clamp(48px,14.5vw,92px)}.apX{margin-top:16px;max-width:21ch;font-size:16px}.apK{grid-template-columns:repeat(3,68px)}.apK button{width:68px;height:68px}}
@media not all and (min-width:980px) and (min-aspect-ratio:5/4){#agPorta.so{align-content:end;padding-bottom:16vh}#agPorta.so #agAro{right:auto;left:50%;top:40%;width:min(92vw,560px);height:min(92vw,52vh);transform:translate(-50%,-50%);opacity:1;-webkit-mask-image:none;mask-image:none}}
@media (max-height:720px) and (max-width:979px){.apK{gap:6px 20px;grid-template-columns:repeat(3,56px)}.apK button{width:56px;height:56px}.apO{font-size:44px}#agPs{min-height:1.5em}}
@media (orientation:landscape) and (max-height:600px){#agPorta{grid-template-columns:minmax(0,1fr) 230px;align-content:center;padding:10px 6vw}#agAro{left:50%;right:auto;top:50%;width:36vw;height:92vh;transform:translate(-50%,-50%)}.apT{display:none}.apO{font-size:40px}.apX{font-size:14px}.apK{gap:4px 16px;grid-template-columns:repeat(3,48px)}.apK button{width:48px;height:48px;font-size:20px}#agPf{gap:6px}#agPin{height:38px}}
</style>'''
PORTA2='''<div id="dPorta"><svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="#cdb07a" stroke-width="3.2"><path d="M14 10V90H48M28 10V76H48"/><path d="M54 50V10H72a28 28 0 0 1 0 56H66V90M66 50V24h6a13 13 0 0 1 0 26H54V90"/></g></svg><h1 id="dPt">A abrir…</h1><p id="dPs" role="status"></p><button class="b pri" id="dPb" hidden>Tentar outra vez</button></div><style>#dPorta[hidden]{display:none}#dPorta{position:fixed;inset:0;z-index:90;background:radial-gradient(90% 70% at 50% 0,#24201a,#0b0b0c 70%);color:#f2eee6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center}#dPorta h1{font-family:var(--serif);font-weight:500;font-size:36px}#dPorta p{color:#b9b2a5;max-width:380px}#dPorta svg{width:76px}</style>'''
CSP="default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; worker-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' https://muhrztjesbjvwcnhidcy.supabase.co https://www.googleapis.com; media-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'none'"
def AULAS():
    # preparador de aulas: só na versão instalável
    L=lambda f:open(os.path.join(SRC,'aulas',f),encoding='utf-8').read()
    return '<style>'+L('aulas.css')+'</style>\n'+''.join('<script>'+L(f)+'</script>\n' for f in('exercicios.js','motor.js','aulas.js'))
def gerar(OUT,par=False):
    if not par:gerar(os.path.join(OUT,'dois'),True)
    os.makedirs(OUT,exist_ok=True);s=open(os.path.join(SRC,'index.html'),encoding='utf-8').read()
    def r(a,b):
        nonlocal s
        assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
    im=Image.open(os.path.join(RAIZ,'assets','agenda512.png')).convert('RGBA')
    # nome novo para as apps já instaladas darem pela mudança; o desenho vem de tools/icone_agenda.py
    for z in(192,512):im.resize((z,z),Image.LANCZOS).save(f'{OUT}/icone-{z}.png',optimize=True)
    for a,b in(('agenda-maskable512.png','icone-maskable-512.png'),('agenda-apple180.png','icone-apple-180.png')):Image.open(os.path.join(RAIZ,'assets',a)).convert('RGB').save(f'{OUT}/{b}',optimize=True)
    for z in(192,512):
        if os.path.exists(f'{OUT}/icon-{z}.png'):os.remove(f'{OUT}/icon-{z}.png')
    s=s.replace('href="@@ICON@@"','href="icone-192.png"').replace("'@@ICON@@'","'icone-192.png'")
    s=re.sub(r'<script type="application/json" id="claude-artifacts-manifest">.*?</script>\n','',s);s=re.sub(r'<meta name="claude:search"[^>]*>\n','',s)
    s=re.sub(r'<link rel="preconnect"[^>]*>\n<link href="https://fonts.googleapis[^>]*>\n','',s)
    ff=''.join("@font-face{font-family:'%s';font-style:%s;font-weight:%s;font-display:swap;src:url(FTS/%s.woff2) format('woff2')}"%('Montserrat' if f.startswith('mont') else 'Cormorant Garamond',f.split('-')[-1],f.split('-')[-2],f) for f in FONTES)
    r('<title>Agenda LP</title>',f'<title>Agenda LP</title>\n<meta http-equiv="Content-Security-Policy" content="{CSP.replace(' https://www.googleapis.com','') if par else CSP}">\n<meta name="referrer" content="no-referrer">\n<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="#0d0d0e">\n<link rel="apple-touch-icon" href="icone-apple-180.png">\n<style>{ff.replace('FTS','../../fonts' if par else '../fonts')}</style>')
    cof=open(os.path.join(RAIZ,'src','js','cofre.js'),encoding='utf-8').read();loc=open(os.path.join(SRC,'local.js'),encoding='utf-8').read()+'</script>\n<script>'+open(os.path.join(SRC,'entrada.js'),encoding='utf-8').read()
    if par:s=s.replace('<title>Agenda LP</title>','<title>A dois</title>');r('<body>\n','<body class="dois so2">\n'+PORTA2+'\n<script>'+open(os.path.join(SRC,'par.js'),encoding='utf-8').read()+'</script>\n')
    else:r('<body>\n','<body>\n'+PORTA+'\n<script>'+cof+'</script>\n<script>'+loc+'</script>\n'+AULAS())
    r('href="https://lufigape30.github.io/avaliacao-lp/"','href="../"');s=s.replace('Instalar no PC','Instalar')
    open(OUT+'/index.html','w',encoding='utf-8').write(s)
    if not par:shutil.copytree(os.path.join(SRC,'ocr'),OUT+'/ocr',dirs_exist_ok=True)
    if not par:open(OUT+'/privacidade.html','w',encoding='utf-8').write(open(os.path.join(SRC,'privacidade.html'),encoding='utf-8').read())
    json.dump({"id":"./","name":"A dois" if par else "Agenda LP","short_name":"A dois" if par else "Agenda LP","description":"A nossa agenda" if par else "Agenda profissional – Luís Pereira","lang":"pt-PT","start_url":"./","scope":"./","display":"standalone" if par else "fullscreen",**({} if par else {"display_override":["fullscreen","standalone"]}),"orientation":"any","background_color":"#0b0b0c","theme_color":"#0d0d0e","icons":[{"src":f"icone-{z}.png","sizes":f"{z}x{z}","type":"image/png","purpose":"any"} for z in(192,512)]+[{"src":"icone-maskable-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}],**({} if par else {"share_target":{"action":"./partilha","method":"POST","enctype":"multipart/form-data","params":{"files":[{"name":"captura","accept":["image/*"]}]}}})},open(OUT+'/manifest.webmanifest','w',encoding='utf-8'),ensure_ascii=False,indent=1)
    v=hashlib.sha256(s.encode()).hexdigest()[:10];F=['./','index.html','manifest.webmanifest','icone-192.png','icone-512.png','icone-maskable-512.png']+[f'{"../../fonts" if par else "../fonts"}/{f}.woff2' for f in FONTES]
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
def claude(destino):
    """Versão para o Claude: o mesmo ficheiro, com a entrada (sem PIN: a conta Claude já protege) e o ícone dentro."""
    s=open(os.path.join(SRC,'index.html'),encoding='utf-8').read();P=PORTA.replace('id="agPorta" hidden','id="agPorta" class="so"')
    P=re.sub(r'<div class="apP">.*?</form>.*?</a></div></div>','</div>',P,flags=re.S);P=re.sub(r'<div class="modal" id="ligModal".*?</div></div>\n','',P,flags=re.S);assert 'agPin"' not in P and 'ligBox' not in P
    assert s.count('<body>\n')==1;s=s.replace('<body>\n','<body>\n'+P+'\n<script>'+open(os.path.join(SRC,'entrada.js'),encoding='utf-8').read()+"\nAG_ENTRADA.intro().then(()=>{document.getElementById('agPorta').hidden=true})</script>\n")
    b=io.BytesIO();Image.open(os.path.join(RAIZ,'assets','agenda256.png')).save(b,'PNG',optimize=True);s=s.replace('@@ICON@@','data:image/png;base64,'+base64.b64encode(b.getvalue()).decode());open(destino,'w',encoding='utf-8').write(s)
if __name__=='__main__':gerar(os.path.join(RAIZ,'docs','agenda'));print('ok agenda')
