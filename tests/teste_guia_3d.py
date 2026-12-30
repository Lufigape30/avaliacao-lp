"""v71: o guia "Como medir" mostra o local no corpo 3D (o mesmo da ficha e do mapa): fita à volta do perímetro, pinça no local
da prega (de frente ou de costas) e estadiómetro na altura. Sem altura/peso usa proporções de referência e di-lo."""
from playwright.sync_api import sync_playwright
import os,subprocess,time,base64
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
srv=subprocess.Popen(["python3","-m","http.server","8837"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
INI="try{sessionStorage.setItem('lp-unlocked','1');localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-fs','0');localStorage.setItem('lp-modo','full')}catch(e){}"
SHOT=os.environ.get("GM3_SHOT")
try:
 with sync_playwright() as p:
  b=p.chromium.launch(args=["--use-gl=swiftshader","--enable-webgl","--ignore-gpu-blocklist"]);errs=[]
  c=b.new_context(viewport={"width":1366,"height":900});c.add_init_script(INI);A=c.new_page();A.on("pageerror",lambda e:errs.append(str(e)))
  A.goto("http://localhost:8837/index.html");A.wait_for_timeout(2500);A.click("#bDemo");A.wait_for_timeout(800)
  ids=A.evaluate("Object.keys(__lpGM.GM)");assert len(ids)>=12,ids
  # sem altura nem peso: proporções de referência
  A.evaluate("""()=>{for(const k of ['altura','peso']){const e=document.getElementById(k);e.value='';e.dispatchEvent(new Event('input',{bubbles:true}))}}""")
  A.evaluate("__lpGM.abrir('cintura')");A.wait_for_selector("#setBox img.gmF3",timeout=15000)
  assert "proporções de referência" in A.inner_text("#setBox .gmV small")
  A.evaluate("""()=>{for(const [k,v] of [['altura',170],['peso',68]]){const e=document.getElementById(k);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}}""")
  imgs={}
  for i in ids:
    A.evaluate(f"__lpGM.abrir('{i}')");A.wait_for_selector("#setBox img.gmF3",timeout=15000)
    assert not A.query_selector("#setBox svg.gmF"),i
    assert "referência" not in A.inner_text("#setBox .gmV small"),i
    imgs[i]=A.get_attribute("#setBox img.gmF3","src")
  # o "seguinte" também mostra 3D
  A.click("#setBox [data-gmv]:last-of-type");A.wait_for_selector("#setBox img.gmF3",timeout=15000)
  assert len(set(imgs.values()))==len(ids),"cada local tem a sua imagem"
  if SHOT:
    os.makedirs(SHOT,exist_ok=True)
    for k,v in imgs.items():open(f"{SHOT}/{k}.png","wb").write(base64.b64decode(v.split(",")[1]))
  print("ERRS",errs);assert not errs;print("ok",len(ids))
finally: srv.kill()
