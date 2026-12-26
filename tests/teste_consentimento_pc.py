import subprocess,time
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(["python3","-m","http.server","8788","-d","docs"],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
try:
 with sync_playwright() as p:
  b=p.chromium.launch();errs=[]
  for nm,kw in (("pc",dict(viewport={"width":1280,"height":900})),("tablet",dict(viewport={"width":800,"height":1280},has_touch=True,is_mobile=True))):
    c=b.new_context(**kw);c.add_init_script("sessionStorage.setItem('lp-unlocked',String(Date.now()));localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-cockpit','0');localStorage.setItem('lp-modo','full')")
    P=c.new_page();P.on("pageerror",lambda e:errs.append(str(e)));P.goto("http://localhost:8788/index.html");P.wait_for_timeout(2500)
    print(nm,"caixa PC:",P.is_visible("#cpcW"),"| assinatura:",P.is_visible("#sig"),"|",P.inner_text("#csState"));assert P.is_visible("#cpcW")==(nm=="pc") and P.is_visible("#sig")==(nm!="pc")
    if nm=="pc":
      P.check("#cs_dados");P.check("#cs_verdade");P.check("#cpcOk");P.wait_for_timeout(600);print("  depois:",P.inner_text("#csState"));assert "completo" in P.inner_text("#csState");assert P.evaluate("__lpList&&1")
      P.click("#cpcAlt");P.wait_for_timeout(300);print("  alternativa:",P.is_visible("#sig"),P.inner_text("#csState"))
  print("errs",errs);assert not errs
finally: srv.kill()
