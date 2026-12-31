"""Gera a app do cliente em docs/cliente/ (chamado por tools/tablet.py). A figura 3D sai dos mesmos módulos da app principal."""
import os,re,hashlib,json,shutil
RAIZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def le(*p):return open(os.path.join(RAIZ,*p),encoding='utf-8').read()
def gerar(out,fontcss):
    os.makedirs(out,exist_ok=True)
    from PIL import Image
    A=os.path.join(RAIZ,'assets','');Image.open(A+'cliente512.png').resize((192,192),Image.LANCZOS).save(out+'/icone-192.png')
    for a,b in (('cliente512','icone-512'),('cliente-maskable512','icone-maskable-512'),('cliente-apple180','icone-apple-180')):shutil.copy(A+a+'.png',out+'/'+b+'.png')
    h=le('src','app-cliente','index.html').replace('/*FONTCSS*/',re.sub(r'url\(fonts/','url(../fonts/',fontcss)).replace('/*APP*/',le('src','app-cliente','app.js'))
    e=le('src','js','app','52-v64-estudio-corporal.js')
    def bloco(a,b):
        i=e.index(a);return e[i:e.index(b,i)]
    c='/* gerado por tools/cliente.py a partir de 52, 52a e 52b */\n'+bloco('function ecNormais','const ecAnel')+bloco('const EC_VS=','function ecCarregar')+le('src','js','app','52a-v65-corpo3d-dados.js')+'\n'+le('src','js','app','52b-v65-corpo3d.js')
    open(out+'/index.html','w',encoding='utf-8').write(h);open(out+'/corpo.js','w',encoding='utf-8').write(c)
    json.dump({"name":"Luís Pereira · A minha app","short_name":"Luís Pereira PT","description":"A tua evolução com o Luís Pereira, personal trainer","lang":"pt-PT","id":"./","start_url":"./","scope":"./","display":"standalone","background_color":"#f8f3eb","theme_color":"#f8f3eb","icons":[{"src":"icone-192.png","sizes":"192x192","type":"image/png"},{"src":"icone-512.png","sizes":"512x512","type":"image/png"},{"src":"icone-maskable-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]},open(out+'/manifest.webmanifest','w',encoding='utf-8'),ensure_ascii=False,indent=1)
    v=hashlib.sha256((h+c).encode()).hexdigest()[:10]
    open(out+'/sw.js','w').write("""const C='cli-lp-"""+v+"""';const F=['./','corpo.js','manifest.webmanifest','icone-192.png',"""+','.join("'../fonts/"+f+"'" for f in sorted(os.listdir(os.path.join(RAIZ,'assets','fonts'))))+"""];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('cli-lp-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;e.respondWith(fetch(new Request(e.request.url,{cache:'no-cache',credentials:'same-origin'})).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./'))))});
""")
    print('cliente ok',len(h),len(c))
