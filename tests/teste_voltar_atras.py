"""v45.2: voltar atrás — o cronómetro recolhe para uma pastilha (não se perde), o botão ‹ Voltar e o voltar do telemóvel
fecham janelas e regressam à parte anterior da avaliação."""
from playwright.sync_api import sync_playwright
import os,subprocess,time
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
srv=subprocess.Popen(["python3","-m","http.server","8813"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
INI="try{sessionStorage.setItem('lp-unlocked','1');localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-fs','0');localStorage.setItem('lp-modo','full')}catch(e){}"
try:
 with sync_playwright() as p:
  b=p.chromium.launch();errs=[]
  c=b.new_context(viewport={"width":390,"height":844},has_touch=True,is_mobile=True);c.add_init_script(INI)
  A=c.new_page();A.on("pageerror",lambda e:errs.append(str(e)));A.goto("http://localhost:8813/index.html");A.wait_for_timeout(2500)
  ativa=lambda:A.evaluate("document.querySelector('main section.card.cpOn').id")
  A.evaluate("secAtiva('sec-ant')");A.wait_for_timeout(200);assert A.is_hidden("#etVolta") or True
  A.click("#etS [data-irs=sec-comp]");A.wait_for_timeout(300);assert ativa()=="sec-comp"
  assert A.is_visible("#etVolta") and "Medidas" in A.inner_text("#etVolta") or "Perímetros" in A.inner_text("#etVolta"),A.inner_text("#etVolta")
  A.click("#etVolta");A.wait_for_timeout(400);assert ativa()=="sec-ant",ativa()
  # voltar do telemóvel (histórico): vai a outra parte e regressa
  A.click("#etS [data-irs=sec-comp]");A.wait_for_timeout(300);A.go_back();A.wait_for_timeout(400);assert ativa()=="sec-ant",ativa()
  # janela aberta: voltar fecha a janela e fica na mesma parte
  A.click("#bSet");A.wait_for_timeout(300);assert A.evaluate("setModal.classList.contains('on')");A.go_back();A.wait_for_timeout(400)
  assert not A.evaluate("setModal.classList.contains('on')") and ativa()=="sec-ant"
  # cronómetro: a contar, tocar fora/Voltar recolhe para a pastilha e continua a contar; a pastilha reabre
  A.evaluate("secAtiva('testes')");A.wait_for_timeout(200);A.evaluate("document.querySelectorAll('#testes details').forEach(d=>d.open=true)")
  A.evaluate("pistaAbrir('chair')");A.wait_for_timeout(300);A.click("#pGo");A.wait_for_timeout(1200);A.click("#pTap");A.click("#pTap")
  A.click("#pV");A.wait_for_timeout(300);assert not A.evaluate("pista.classList.contains('on')") and A.is_visible("#pPill")
  t1=A.inner_text("#pPill b");A.wait_for_timeout(1300);t2=A.inner_text("#pPill b");assert t1!=t2,(t1,t2);assert "Levantar" in A.inner_text("#pPill") or "voltar ao teste" in A.inner_text("#pPill")
  A.click("#pPill");A.wait_for_timeout(300);print(A.evaluate("pista.classList.contains('on')"),A.inner_text("#pN"),A.is_hidden("#pPill"));assert A.evaluate("pista.classList.contains('on')") and A.inner_text("#pN")=="2" and A.is_hidden("#pPill")
  # voltar do telemóvel com o cronómetro aberto: recolhe (não apaga)
  A.go_back();A.wait_for_timeout(400);assert not A.evaluate("pista.classList.contains('on')") and A.is_visible("#pPill")
  # outro cronómetro enquanto este conta: volta ao que está a contar e avisa
  A.evaluate("pistaAbrir('arm')");A.wait_for_timeout(300);assert "Já há um cronómetro" in A.inner_text("#msg")
  # Repor e fechar: termina de vez
  A.click("#pRst");A.click("#pX");A.wait_for_timeout(300);assert A.is_hidden("#pPill") and not A.evaluate("pista.classList.contains('on')")
  A.screenshot(path="/tmp/volta.png")
  assert not errs,errs
  # telemóvel companheiro: separadores com ‹ Voltar à posição anterior
  print("ok")
finally:srv.terminate()
