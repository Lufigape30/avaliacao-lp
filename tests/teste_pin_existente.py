from playwright.sync_api import sync_playwright
import os
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
import subprocess,time,json,hashlib,base64,os
srv=subprocess.Popen(["python3","-m","http.server","8790"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
salt=os.urandom(16);rs=os.urandom(16)
h=lambda t,s:base64.b64encode(hashlib.pbkdf2_hmac('sha256',t.encode(),s,150000,32)).decode()
pinrec={'v':1,'len':4,'salt':base64.b64encode(salt).decode(),'hash':h('2580',salt),'rsalt':base64.b64encode(rs).decode(),'rhash':h('ABCD-EFGH',rs)}
try:
 with sync_playwright() as p:
  b=p.chromium.launch();c=b.new_context(viewport={"width":1400,"height":900});errs=[]
  c.add_init_script("try{if(!localStorage.getItem('lp-pin-v1')){localStorage.setItem('lp-pin-v1',%s);localStorage.setItem('lp-avaliacoes-v1',JSON.stringify([{nome:'Ana Silva',data:'2026-11-01',mg:28,peso:60,guardado:1}]));localStorage.setItem('lp-rascunho-v1',JSON.stringify({ts:Date.now(),x:{nome:'Rascunho Teste',data:'2026-12-23'}}))}localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-modo','full');localStorage.setItem('lp-cockpit','0')}catch(e){}"%json.dumps(json.dumps(pinrec)))
  pg=c.new_page();pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto("http://localhost:8790/index.html");pg.wait_for_timeout(1500)
  print("brief antes (texto simples ainda):",pg.inner_text("#gBrief")[:90])
  for k in "2580":pg.keyboard.press(k)
  pg.wait_for_timeout(3500);print("cartão:",pg.inner_text("#gRec")[:120]);rc=pg.inner_text("#gRec code")
  pg.screenshot(path="/tmp/upgrade.png")
  pg.click("#gRecOk");pg.wait_for_timeout(3500)
  print("lista:",pg.evaluate("__lpList().map(x=>x.nome)"),"plain:",pg.evaluate("localStorage.getItem('lp-avaliacoes-v1')"),"rascunho visível:",pg.is_visible("#draft"),pg.inner_text("#draftTxt")[:60])
  # alterar PIN
  pg.evaluate("lpChangePin()");pg.wait_for_timeout(600)
  for k in "2580":pg.keyboard.press(k)
  pg.wait_for_timeout(2500);print("msg:",pg.inner_text("#gMsg"))
  for k in "4321":pg.keyboard.press(k)
  pg.keyboard.press("Enter");pg.wait_for_timeout(300)
  for k in "4321":pg.keyboard.press(k)
  pg.keyboard.press("Enter");pg.wait_for_timeout(3000);rc2=pg.inner_text("#gRec code");pg.click("#gRecOk");pg.wait_for_timeout(3500)
  pg.evaluate("lpLock()");pg.wait_for_timeout(800)
  for k in "2580":pg.keyboard.press(k)
  pg.wait_for_timeout(2500);print("PIN antigo:",pg.inner_text("#gMsg"))
  for k in "4321":pg.keyboard.press(k)
  pg.wait_for_timeout(4000);print("com PIN novo:",pg.evaluate("__lpList().map(x=>x.nome)"))
  # código antigo já não serve; o novo sim
  pg.evaluate("lpLock()");pg.wait_for_timeout(800);pg.click("#gForgot");pg.fill("#gRecIn",rc);pg.click("#gRecGo");pg.wait_for_timeout(2500);print("código antigo:",pg.inner_text("#gMsg"))
  pg.fill("#gRecIn",rc2);pg.click("#gRecGo");pg.wait_for_timeout(2500);print("código novo:",pg.inner_text("#gMsg"))
  print("ERRS",errs);assert not errs
finally: srv.kill()
