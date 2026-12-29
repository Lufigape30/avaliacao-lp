"""v52: agachamento em vídeo na avaliação: ecrã ao vivo (câmara simulada e detetor simulado com movimento sintético), contagem,
   troca de vista, resultado, confirmação, plano, PDF e gravação; mais o motor com ruído (node)."""
from playwright.sync_api import sync_playwright
import os,subprocess,time,json
RAIZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));DOCS=os.path.join(RAIZ,"docs")
r=subprocess.run(["node",os.path.join(RAIZ,"tests","js","ohs_sintetico.js")],capture_output=True,text=True);print(r.stdout[-600:]);assert r.returncode==0,r.stdout+r.stderr
srv=subprocess.Popen(["python3","-m","http.server","8823"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1.5)
GEN=open(os.path.join(RAIZ,"tests","js","ohs_sintetico.js"),encoding="utf-8").read()
GEN=GEN[GEN.index("const P=(x,y"):GEN.index("function correr(")]
FAKE="""(()=>{const W=720,H=1280;@@GEN@@
 window.__frente=frente;window.__lado=lado;let cb=null,t0=performance.now();window.__ohsOpt={valgoE:28,valgo:4};
 window.__ohsPose={setOptions(){},reset(){},onResults(f){cb=f},async send(){const t=(performance.now()-t0)/1000,ciclo=3.6,k=t-2,q=k<0?0:(k%ciclo)<3?Math.sin(Math.PI*(k%ciclo)/3)**2:0;
   const v=window.__vista||'frente',lm=v==='frente'?frente(q,window.__ohsOpt):lado(q,{tronco:24});await new Promise(r=>setTimeout(r,16));cb&&cb({poseLandmarks:lm});},__reset(){t0=performance.now()}}})()""".replace("@@GEN@@",GEN)
try:
 with sync_playwright() as p:
  b=p.chromium.launch(args=["--use-fake-device-for-media-stream","--use-fake-ui-for-media-stream"]);errs=[]
  for vw in [(1280,860),(390,844)]:
    tel=vw[0]<500;c=b.new_context(viewport={"width":vw[0],"height":vw[1]},permissions=["camera"],is_mobile=tel,has_touch=tel)
    c.add_init_script("try{sessionStorage.setItem('lp-unlocked','1');localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-fs','0');localStorage.setItem('lp-modo','full')}catch(e){}")
    A=c.new_page();A.on("pageerror",lambda e:errs.append(str(e)));A.goto("http://localhost:8823/index.html");A.wait_for_timeout(2500)
    A.click("#bDemo");A.wait_for_timeout(600);A.evaluate("()=>{const c=document.getElementById('cs_fotos');if(c&&!c.checked)c.click()}")
    A.evaluate(FAKE);A.evaluate("secAtiva('testes')");A.wait_for_timeout(300)
    assert A.is_visible("#ohsW") or A.evaluate("!!document.getElementById('ohsW')")
    A.evaluate("document.getElementById('ohsGo').scrollIntoView()");A.evaluate("document.getElementById('ohsGo').click()");A.wait_for_timeout(400)
    assert "3 metros" in A.inner_text("#ohsV");A.screenshot(path=f"/tmp/oh_ins_{vw[0]}.png")
    # v63: escolher a câmara (frontal: o cliente sozinho; traseira: o instrutor filma). No PC só há a frontal.
    if tel:
      assert A.is_visible("#ohCm") and A.get_attribute("[data-cam=user]","aria-pressed")=="true"
      A.click("[data-cam=environment]");A.wait_for_timeout(150);assert "Seguras o telemóvel" in A.inner_text("#ohI") and A.evaluate("localStorage.getItem('lp-ohs-cam')")=="environment"
      A.locator("#ohBt").screenshot(path="/tmp/oh_cam.png")
    else: assert not A.query_selector("#ohCm")
    A.evaluate("window.__ohsPose.__reset()");A.click("#ohGo")
    if tel:
      A.wait_for_timeout(1200);assert A.is_visible("#ohCam") and not A.evaluate("document.querySelector('#ohsV video').classList.contains('esp')"),"traseira sem espelho"
      A.click("#ohCam");A.wait_for_timeout(1200);assert A.evaluate("document.querySelector('#ohsV video').classList.contains('esp')") and A.evaluate("localStorage.getItem('lp-ohs-cam')")=="user","trocar para a frontal, com espelho"
      A.evaluate("window.__ohsPose.__reset()")
    for i in range(80):
      A.wait_for_timeout(500)
      if A.inner_text("#ohN")=="3" and i<60:A.screenshot(path=f"/tmp/oh_live_{vw[0]}.png")
      if "De lado" in A.inner_text("#ohF"):break
    assert "De lado" in A.inner_text("#ohF"),A.inner_text("#ohsV")
    A.evaluate("window.__vista='lado';window.__ohsPose.__reset()")
    for i in range(80):
      A.wait_for_timeout(500)
      if A.query_selector("#ohOk"):break
    assert A.query_selector("#ohOk"),A.inner_text("#ohsV")
    t=A.inner_text("#ohsV");A.screenshot(path=f"/tmp/oh_res_{vw[0]}.png");assert "Joelhos para dentro" in t and "Marcada" in t and "Tronco a inclinar" in t,t
    A.click("#ohOk");A.wait_for_timeout(600);assert not A.query_selector("#ohsV")
    t=A.inner_text("#ohsW");A.locator("#ohsW").screenshot(path=f"/tmp/oh_w_{vw[0]}.png");assert "por confirmar" in t and "mais no esquerdo" in t,t
    assert A.evaluate("registo().ohs.A.length")>=6 and A.evaluate("!!registo().ohs.imgs.frente.src")
    A.locator("#ohsW label.posC").first.click();A.wait_for_timeout(300);assert "O que vai para o plano" in A.inner_text("#ohsW")
    A.evaluate("document.querySelector('#bPlano').click()");A.wait_for_timeout(500);pt=A.inner_text("#plBox");assert "Correção do movimento" in pt and "Ponte com elástico" in pt,pt[:500];A.click("#plX")
    A.evaluate("window.__vista='frente'")
    with A.expect_download(timeout=30000) as d:A.evaluate("document.querySelector('#bPdf').click()")
    d.value.save_as("/tmp/oh_med.pdf")
    c.close()
  print("ERRS",errs);assert not errs
  t=subprocess.run(["pdftotext","/tmp/oh_med.pdf","-"],capture_output=True,text=True).stdout;assert "Agachamento com braços em cima" in t,t[-800:]
  print("ok")
finally:srv.kill()
