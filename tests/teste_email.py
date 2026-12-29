"""v67: email que abre sempre — tocar num email (ficha, lembretes, links) mostra Gmail / Outlook / app / copiar;
a última escolha fica em primeiro; "Enviar por email" fora do claude.ai descarrega o PDF e abre o email escrito."""
from playwright.sync_api import sync_playwright
import os,subprocess,time,urllib.parse as up
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
srv=subprocess.Popen(["python3","-m","http.server","8834"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
INI="try{sessionStorage.setItem('lp-unlocked','1');localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-fs','0');localStorage.setItem('lp-modo','full')}catch(e){}"
DADOS="""()=>{const r=registo();const L=__lpList();L.push(Object.assign(JSON.parse(JSON.stringify(r)),{nome:'Ana Mail',sexo:'f',email:'ana@exemplo.pt',tel:'912345678',data:'2026-12-20'}));view('cli')}"""
try:
 with sync_playwright() as p:
  b=p.chromium.launch();errs=[];c=b.new_context(viewport={"width":1366,"height":860},permissions=["clipboard-read","clipboard-write"],accept_downloads=True);c.add_init_script(INI)
  for h in ["https://mail.google.com/**","https://outlook.live.com/**"]:c.route(h,lambda r:r.fulfill(status=200,body="ok"))
  A=c.new_page();A.on("pageerror",lambda e:errs.append(str(e)));A.goto("http://localhost:8834/index.html");A.wait_for_timeout(2500);A.click("#bDemo");A.wait_for_timeout(500);A.evaluate(DADOS);A.wait_for_timeout(600)
  A.locator("#hist [data-ficha='Ana Mail']").first.click();A.wait_for_timeout(1200)
  A.click(".fiCt a[href^='mailto:']");A.wait_for_timeout(300);assert A.is_visible("#emSel") and "ana@exemplo.pt" in A.inner_text("#emSel"),"escolha visível"
  with c.expect_page() as np_:A.click("[data-em=gmail]")
  u=np_.value.url;assert u.startswith("https://mail.google.com/mail/") and "to=ana%40exemplo.pt" in u,u;np_.value.close()
  assert not A.query_selector("#emSel")
  A.click(".fiCt a[href^='mailto:']");A.wait_for_timeout(200);assert A.get_attribute("#emSel .emOp button:first-child","data-em")=="gmail","última escolha em primeiro"
  A.click("[data-em=copiar]");A.wait_for_timeout(300);assert A.evaluate("navigator.clipboard.readText()")=="ana@exemplo.pt"
  A.click(".fiCt a[href^='mailto:']");A.wait_for_timeout(200);A.keyboard.press("Escape");A.wait_for_timeout(150);assert not A.query_selector("#emSel") and A.is_visible("#ficha"),"Esc fecha só a escolha"
  # Enviar por email (sem ligação ao Gmail): PDF descarregado + email escrito
  A.click("[data-fi-a=menu]");A.wait_for_timeout(300)
  with A.expect_download(timeout=20000) as dl:A.click("[data-fm=email]")
  assert dl.value.suggested_filename.lower().endswith(".pdf");A.wait_for_timeout(500)
  assert A.is_visible("#emSel");A.locator("#emSel").screenshot(path="/tmp/email_sel.png")
  with c.expect_page() as np_:A.click("[data-em=outlook]")
  u=up.unquote(np_.value.url);assert "outlook.live.com" in u and "relatório da tua avaliação" in u and "Olá Ana" in u,u[:300];np_.value.close()
  print("ERRS",errs);assert not errs;print("ok")
finally: srv.kill()
