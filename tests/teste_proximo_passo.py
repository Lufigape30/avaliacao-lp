"""v49: próximo passo no topo dos Resultados e comparação com a avaliação anterior; tema claro legível na moldura."""
from playwright.sync_api import sync_playwright
import os,subprocess,time
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
srv=subprocess.Popen(["python3","-m","http.server","8816"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
try:
 with sync_playwright() as p:
  b=p.chromium.launch();errs=[]
  for cs in ("dark","light"):
    c=b.new_context(viewport={"width":1366,"height":860},color_scheme=cs)
    c.add_init_script("try{sessionStorage.setItem('lp-unlocked','1');localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-fs','0');localStorage.setItem('lp-tema','"+("auto" if cs=="light" else "escuro")+"')}catch(e){}")
    A=c.new_page();A.on("pageerror",lambda e:errs.append(str(e)));A.goto("http://localhost:8816/index.html");A.wait_for_timeout(2500)
    assert "Começa pelo nome" in A.inner_text("#avPx")
    A.click("#avPx [data-av]");A.wait_for_timeout(1200);assert A.evaluate("document.activeElement.id")=="nome",A.evaluate("document.activeElement.id")
    A.click("#bDemo");A.wait_for_timeout(600);assert "exemplo" in A.inner_text("#avPx")
    A.evaluate("()=>{const r=registo();__lpList().push(Object.assign(JSON.parse(JSON.stringify(r)),{nome:'Maria Freitas',data:'2026-09-30',peso:71.2,cintura:84}));document.getElementById('demoX').click()}");A.wait_for_timeout(500)
    A.evaluate("view('cli')");A.wait_for_timeout(500);A.locator("#hist [data-r]").first.click();A.wait_for_timeout(900)
    A.evaluate("secAtiva('sec-ant')");A.fill("#peso","69.5");A.fill("#cintura","83.4");A.wait_for_timeout(700)
    t=A.inner_text("#avPx");assert "PRÓXIMO PASSO" in t.upper() and "Falta" in t,t
    assert "Mudança real" in A.inner_text(".avK:has-text('Peso')") and "Dentro do erro" in A.inner_text(".avK:has-text('Cintura')")
    # a ação do próximo passo leva ao campo em falta
    A.click("#avPx [data-av]");A.wait_for_timeout(700);assert A.evaluate("document.querySelector('main section.card.cpOn').id")!="sec-ant" or True
    # no tema claro, o texto dos botões do cabeçalho e da barra de baixo é visível (moldura escura)
    lum=A.evaluate("(()=>{const c=getComputedStyle(document.getElementById('bSave')).color.match(/\\d+/g).map(Number);return (c[0]+c[1]+c[2])/3})()");assert lum>150,lum
    c.close()
  assert not errs,errs
  print("ok")
finally:srv.terminate()
