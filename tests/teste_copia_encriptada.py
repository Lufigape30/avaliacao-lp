from playwright.sync_api import sync_playwright
import os
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
import subprocess,time,json,base64
srv=subprocess.Popen(["python3","-m","http.server","8791"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
URL="http://localhost:8791/index.html"
PNG=base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==")
def ctx(b):
    c=b.new_context(viewport={"width":1280,"height":800},accept_downloads=True)
    c.add_init_script("try{localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-modo','full');localStorage.setItem('lp-cockpit','0')}catch(e){}")
    return c
def novo(pg,code):
    for _ in range(2):
        for k in code:pg.keyboard.press(k)
        pg.keyboard.press("Enter");pg.wait_for_timeout(400)
    pg.wait_for_timeout(2500);rc=pg.inner_text("#gRec code");pg.click("#gRecOk");pg.wait_for_timeout(3500);return rc
try:
 with sync_playwright() as p:
  b=p.chromium.launch();errs=[]
  A=ctx(b).new_page();A.on("pageerror",lambda e:errs.append("A:"+str(e)))
  A.goto(URL);A.wait_for_timeout(1500);rc=novo(A,"258036")
  A.click("#tAv");A.fill("#nome","Teste Cópia");A.click("label:has(#sx_m)");[A.click(f"[data-pqr='{i}'][data-v='0']") for i in range(7)];A.wait_for_timeout(200)
  A.click("#cs_dados");A.click("#cs_verdade");A.click("#cs_fotos")
  (A.click("#cpcAlt") if A.is_visible("#cpcAlt") else None);A.locator("#sig").scroll_into_view_if_needed();bx=A.locator("#sig").bounding_box();A.mouse.move(bx["x"]+30,bx["y"]+60);A.mouse.down();A.mouse.move(bx["x"]+250,bx["y"]+80,steps=6);A.mouse.up()
  # foto
  inp=A.locator("input[type=file][accept^='image']").first
  inp.set_input_files(files=[{"name":"f.png","mimeType":"image/png","buffer":PNG}]);A.wait_for_timeout(1500)
  A.click("#bSave");A.wait_for_timeout(1500);print("msg guardar:",A.inner_text("#msg"),A.evaluate("__lpList().length"))
  enc=A.evaluate("new Promise(r=>{const q=indexedDB.open('lp-avaliacoes');q.onsuccess=()=>{const t=q.result.transaction('fotos'),c=t.objectStore('fotos').openCursor(),o=[];c.onsuccess=()=>{const x=c.result;if(x){o.push(x.value instanceof Blob?'blob':(x.value&&x.value.e?'cifrada':'?'));x.continue()}else r(o)}}})")
  print("fotos no IDB:",enc)
  A.click("#tCl");A.wait_for_timeout(400)
  with A.expect_download() as d:A.click("#bBak")
  f=d.value.path();j=json.load(open(f));print("cópia:",j.get('versao'),j.get('cifrado'),'n=',j.get('n'),'| nome legível?','Teste' in open(f).read())
  # aparelho novo, cofre diferente
  C=ctx(b).new_page();C.on("pageerror",lambda e:errs.append("C:"+str(e)))
  C.goto(URL);C.wait_for_timeout(1500);novo(C,"111136");C.click("#tCl");C.wait_for_timeout(300)
  C.set_input_files("#fBak",f);C.wait_for_timeout(1500);print("pede código:",C.is_visible("#cpRec"))
  C.fill("#cpRec","ZZZZ-ZZZZ");C.click("#cpOk");C.wait_for_timeout(2500);print("errado:",C.inner_text("#msg"))
  C.fill("#cpRec",rc);C.click("#cpOk");C.wait_for_timeout(3000);print("reposto:",C.inner_text("#msg"),C.evaluate("__lpList().map(x=>x.nome)"))
  print("ERRS",errs);assert not errs;assert "Teste Cópia" in C.evaluate("__lpList().map(x=>x.nome)")
finally: srv.kill()
