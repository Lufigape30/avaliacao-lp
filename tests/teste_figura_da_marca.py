"""v39: a figura aparece na entrada e o logo completo no modo apresentação, na capa do PDF do cliente e nas páginas do cliente; o LP fica no ícone e no PDF médico."""
from playwright.sync_api import sync_playwright
import subprocess,time,os,base64
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
srv=subprocess.Popen(["python3","-m","http.server","8798"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
U="http://localhost:8798/"
try:
 with sync_playwright() as p:
  b=p.chromium.launch();errs=[]
  for n,(w,h) in {"pc":(1280,900),"tablet":(820,1180),"tlm":(390,700)}.items():
    g=b.new_page(viewport={"width":w,"height":h});g.on("pageerror",lambda e:errs.append(str(e)));g.goto(U+"index.html");g.wait_for_timeout(5500)
    assert g.evaluate("(i=>i.src===LP_FIG&&i.naturalWidth>200)(document.getElementById('gImg'))");g.screenshot(path=f"/tmp/fig_entrada_{n}.png")
  pg=b.new_page(viewport={"width":1280,"height":900});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.add_init_script("sessionStorage.setItem('lp-unlocked','1');localStorage.setItem('lp-cockpit','0');localStorage.setItem('lp-intro-modo','nunca')")
  pg.goto(U+"index.html");pg.wait_for_timeout(2500)
  pg.fill("#nome","Ana Silva");pg.check("#sx_f",force=True);pg.fill("#altura","165");pg.fill("#peso","70");pg.wait_for_timeout(400)
  pg.evaluate("aprAbrir()");pg.wait_for_timeout(1500);assert pg.evaluate("document.querySelector('.capa .aFig').naturalWidth>300");pg.screenshot(path="/tmp/fig_apr1.png")
  pg.evaluate("aprGo(999)");pg.wait_for_timeout(1200);assert pg.locator(".fim .aFig").is_visible();pg.screenshot(path="/tmp/fig_apr2.png")
  pg.set_viewport_size({"width":390,"height":700});pg.evaluate("aprGo(0)");pg.wait_for_timeout(1200);pg.screenshot(path="/tmp/fig_apr3.png")
  pg.set_viewport_size({"width":1280,"height":900});pg.click("#aprX");pg.wait_for_timeout(300)
  for f,bt in (("cliente","#bPdfC"),("medico","#bPdf")):
    with pg.expect_download(timeout=30000) as d:pg.evaluate("s=>document.querySelector(s).click()",bt)
    d.value.save_as(f"/tmp/fig_{f}.pdf");t=open(f"/tmp/fig_{f}.pdf","rb").read();assert t[:4]==b"%PDF";print(f,len(t)//1024,"KB")
  assert pg.evaluate("!!FIGPDF&&FIGPDF.r>1")
  c=b.new_page(viewport={"width":390,"height":780});c.on("pageerror",lambda e:errs.append(str(e)));c.goto(U+"cliente.html");c.wait_for_timeout(600)
  assert c.locator(".done .logo").is_visible() and not c.locator(".fig").count()
  c.evaluate("fim('Obrigado, Ana!','As tuas respostas chegaram ao teu treinador.',1)");c.wait_for_timeout(300);assert c.evaluate("document.querySelector('.fig').naturalWidth>300");c.screenshot(path="/tmp/fig_cli.png")
  print("ERRS",errs);assert not errs
finally: srv.kill()
