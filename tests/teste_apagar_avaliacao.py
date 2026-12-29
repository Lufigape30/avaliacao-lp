"""v62: em Clientes, "⋯ › Apagar" pede a confirmação no próprio menu, que fica aberto (antes fechava-se e era preciso
   voltar a abri-lo à pressa). Outras ações do menu continuam a fechá-lo."""
from playwright.sync_api import sync_playwright
import os,subprocess,time
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
srv=subprocess.Popen(["python3","-m","http.server","8832"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
try:
 with sync_playwright() as p:
  b=p.chromium.launch();errs=[]
  for vw in [(1366,860),(390,844)]:
    c=b.new_context(viewport={"width":vw[0],"height":vw[1]});c.add_init_script("try{sessionStorage.setItem('lp-unlocked','1');localStorage.setItem('lp-intro-modo','nunca')}catch(e){}")
    A=c.new_page();A.on("pageerror",lambda e:errs.append(str(e)));A.goto("http://localhost:8832/index.html");A.wait_for_timeout(2500)
    A.evaluate("document.getElementById('bDemo').click()");A.wait_for_timeout(600)
    A.evaluate("(()=>{const r=registo();for(const n of ['Ana Teste','Rui Teste']){const x=JSON.parse(JSON.stringify(r));x.nome=n;x.id='t'+n;__lpList().push(x)}})()")
    A.click("#tCl");A.wait_for_timeout(600);n0=A.evaluate("__lpList().length")
    A.locator("#hist .hMais summary").first.click();A.wait_for_timeout(200)
    A.locator("#hist .hMais[open] [data-d]").click();A.wait_for_timeout(1500)
    assert A.evaluate("!!document.querySelector('#hist .hMais[open]')"),"o menu tem de ficar aberto para confirmar"
    t=A.inner_text("#hist .hMais[open] [data-d]");assert "Confirmar" in t,t
    A.locator("#hist .hMais[open] summary").screenshot(path=f"/tmp/apagar_{vw[0]}.png")
    A.locator("#hist .hMais[open] [data-d]").click();A.wait_for_timeout(500);assert A.evaluate("__lpList().length")==n0-1
    # outra ação fecha o menu, como antes
    A.locator("#hist .hMais summary").first.click();A.wait_for_timeout(200);A.locator("#hist .hMais[open] [data-p]").click();A.wait_for_timeout(300)
    assert not A.evaluate("!!document.querySelector('#hist .hMais[open]')")
    c.close()
  print("ERRS",errs);assert not errs;print("ok")
finally: srv.kill()
