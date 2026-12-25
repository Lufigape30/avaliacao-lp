from playwright.sync_api import sync_playwright
import subprocess,time,os
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs");FICH=os.path.join(os.path.dirname(os.path.abspath(__file__)),"ficheiros")
srv=subprocess.Popen(["python3","-m","http.server","8795"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
try:
 with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":1440,"height":900});errs=[];pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.add_init_script("sessionStorage.setItem('lp-unlocked','1');localStorage.setItem('lp-cockpit','0');localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-modo','full')")
  pg.goto("http://localhost:8795/index.html");pg.wait_for_timeout(2000)
  pg.fill("#nome","Ana Silva");pg.check("#sx_f",force=True);pg.fill("#altura","165");pg.fill("#peso","70");pg.wait_for_timeout(300)
  # PDF
  pg.set_input_files("#fImp",FICH+"/inbody.pdf");pg.wait_for_timeout(4000)
  vals=pg.evaluate("['data','aparelho','peso','mg','mgKg','mm','smm','aguaL','visc','tmb'].map(k=>k+'='+(document.getElementById('ex_'+k)||{}).value).join(' ')");print("PDF:",vals)
  pg.locator("#setBox").screenshot(path="/tmp/exconf.png")
  pg.check("#exc_jejum");pg.check("#exc_treino");pg.check("#exc_bexiga");pg.check("#ex_usar");pg.click("#exOk");pg.wait_for_timeout(800)
  print("form:",pg.evaluate("({peso:peso.value,bio:bio.value,met:m_bio.checked})"))
  print("análise:",pg.inner_text("#extRes").replace("\n"," | ")[:700]);pg.locator("#extRes").screenshot(path="/tmp/exres.png");pg.locator(".mpBox").screenshot(path="/tmp/mpboxL.png")
  # CSV
  pg.set_input_files("#fImp",FICH+"/tanita.csv");pg.wait_for_timeout(1500)
  print("CSV:",pg.evaluate("['data','aparelho','peso','mg','musc','agua','visc','osso','tmb','idMet'].map(k=>k+'='+(document.getElementById('ex_'+k)||{}).value).join(' ')"))
  print(errs);assert not errs
finally: srv.kill()
