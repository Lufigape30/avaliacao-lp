"""v60: novidades à vista (selo Novo que desaparece com o uso), paleta com palavras do dia a dia e procura no menu ⋯ do
   telemóvel, e a barra de baixo a contar só o que falta na etapa atual (o total fica em Entregar)."""
from playwright.sync_api import sync_playwright
import os,subprocess,time
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
srv=subprocess.Popen(["python3","-m","http.server","8831"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
INI="try{sessionStorage.setItem('lp-unlocked','1');localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-fs','0')}catch(e){}"
try:
 with sync_playwright() as p:
  b=p.chromium.launch();errs=[]
  # PC
  c=b.new_context(viewport={"width":1366,"height":860});c.add_init_script(INI)
  A=c.new_page();A.on("pageerror",lambda e:errs.append(str(e)));A.goto("http://localhost:8831/index.html");A.wait_for_timeout(2500)
  # 1) barra de baixo: etapa a etapa
  A.evaluate("secAtiva('sec-cli')");A.wait_for_timeout(300);t=A.inner_text("#asum");print("etapa 1:",t.replace("\n"," / "))
  tot=len(A.evaluate("['sec-cli','consent','sec-vida','sec-pq','sec-ant','sec-comp','sec-fotos','testes','sec-obs','sec-sup','sec-fim'].flatMap(id=>__lpSM.falta(id))"));loc=len(A.evaluate("['sec-cli','consent','sec-vida'].flatMap(id=>__lpSM.falta(id))"))
  assert "CONHECER" in t.upper() and (f"{loc} em falta" in t if loc else "Etapa feita" in t) and loc<tot,(t,loc,tot)
  assert str(tot) in A.get_attribute("#asum","title"),A.get_attribute("#asum","title")
  A.evaluate("secAtiva('sec-fim')");A.wait_for_timeout(300);t=A.inner_text("#asum");assert f"{tot} em falta" in t,(t,tot)
  # 2) selo Novo no agachamento em vídeo; desaparece depois de usado e não volta
  A.evaluate("secAtiva('testes')");A.wait_for_timeout(400)
  assert A.evaluate("!!document.querySelector('#ohsAt>.nvSelo')"),"falta o selo no agachamento em vídeo"
  assert A.evaluate("!!document.querySelector('#cmH>.nvSelo')"),"falta o selo nas análises"
  A.evaluate("document.getElementById('ohsAt').click()");A.wait_for_timeout(400);assert not A.evaluate("!!document.querySelector('#ohsAt>.nvSelo')") and A.evaluate("__lpNovo.estado().ohs.u===1")
  A.reload();A.wait_for_timeout(2500);A.evaluate("secAtiva('testes')");A.wait_for_timeout(400);assert not A.evaluate("!!document.querySelector('#ohsAt>.nvSelo')")
  # ao fim de 4 sessões em que apareceu, sai sozinho
  A.evaluate("(()=>{const e=__lpNovo.estado();e.cm={d:Date.now(),v:['a','b','c','d']};localStorage.setItem('lp-novo',JSON.stringify(e))})()");A.reload();A.wait_for_timeout(2500)
  assert not A.evaluate("!!document.querySelector('#cmH>.nvSelo')")
  # 3) paleta: palavras comuns levam à ferramenta
  def proc(q):
    A.keyboard.press("Control+k");A.wait_for_timeout(200);A.fill("#cmdQ",q);A.wait_for_timeout(200);r=A.evaluate("[...document.querySelectorAll('#cmdL [data-i] b')].map(b=>b.textContent)");return r
  for q,esp in [("video","Agachamento em vídeo"),("sarcopenia","Sarcopenia (60+)"),("percentis","Posição para a idade"),("como medir","Como medir"),("colesterol","Análises e risco cardiovascular"),("balança","Sem material"),("telemóvel","Fazer no telemóvel")]:
    r=proc(q);print(q,"→",r[:3]);assert r and r[0]==esp,(q,r);A.keyboard.press("Escape")
  proc("como medir");A.keyboard.press("Enter");A.wait_for_timeout(700);assert A.evaluate("setModal.classList.contains('on')") and "Cintura" in A.inner_text("#setBox"),A.inner_text("#setBox")[:200]
  A.evaluate("setModal.classList.remove('on')")
  proc("sem material");A.keyboard.press("Enter");A.wait_for_timeout(800);assert A.evaluate("!document.querySelector('#sec-ant .smOps').hidden")
  proc("video");A.keyboard.press("Enter");A.wait_for_timeout(900);assert A.evaluate("document.getElementById('d_dsq').open"),"vídeo"
  c.close()
  # telemóvel: Procurar no menu ⋯
  c=b.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True);c.add_init_script(INI)
  T=c.new_page();T.on("pageerror",lambda e:errs.append(str(e)));T.goto("http://localhost:8831/index.html");T.wait_for_timeout(2500)
  T.click(".more>summary");T.wait_for_timeout(200);assert T.is_visible("#bProc");T.click("#bProc");T.wait_for_timeout(300);assert T.is_visible("#cmdQ")
  T.fill("#cmdQ","sarcopenia");T.wait_for_timeout(200);T.keyboard.press("Enter");T.wait_for_timeout(600);print("msg:",T.inner_text("#msg"));assert "60 anos" in T.inner_text("#msg")
  T.evaluate("secAtiva('sec-ant')");T.wait_for_timeout(300);assert T.evaluate("!!document.querySelector('#sec-ant .smFold>.nvSelo')");T.locator("#sec-ant .smFold").screenshot(path="/tmp/nv_tel.png")
  c.close()
  print("ERRS",errs);assert not errs;print("ok")
finally: srv.kill()
