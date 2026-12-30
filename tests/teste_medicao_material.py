"""v57: guia visual de medição (figura com o local, passos, erro comum, navegação), "sem material" em medidas e testes
   (fica em branco, não conta como em falta, passa ao seguinte, lembra o material) e massa magra explicada no PDF do cliente."""
from playwright.sync_api import sync_playwright
import os,subprocess,time
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
srv=subprocess.Popen(["python3","-m","http.server","8831"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1.2)
INI="try{sessionStorage.setItem('lp-unlocked','1');localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-fs','0');localStorage.setItem('lp-modo','full')}catch(e){}"
try:
 with sync_playwright() as p:
  b=p.chromium.launch();errs=[]
  for W,H in [(1280,860),(390,844)]:
    c=b.new_context(viewport={"width":W,"height":H},accept_downloads=True);c.add_init_script(INI)
    A=c.new_page();A.on("pageerror",lambda e:errs.append(str(e)));A.goto("http://localhost:8831/index.html");A.wait_for_timeout(2500)
    A.click("#bDemo");A.wait_for_timeout(600);A.evaluate("secAtiva('sec-ant')");A.wait_for_timeout(200)
    # 1) guia: cintura → anca, com figura e passos
    A.evaluate("document.querySelector('.gmB[data-gm=cintura]').click()");A.wait_for_timeout(300)
    t=A.inner_text("#setBox");assert "COMO MEDIR" in t.upper() and "Cintura" in t and "última costela" in t and "Erro comum" in t,t
    A.wait_for_selector("#setBox img.gmF3, #setBox svg.gmF");assert A.locator("#setBox img.gmF3").count()==1 or A.locator("#setBox svg.gmF path").count()>=2;A.screenshot(path=f"/tmp/gm_{W}.png")
    A.click("#setBox [data-gmv=anca]");A.wait_for_timeout(200);assert "maior circunferência dos glúteos" in A.inner_text("#setBox")
    A.click("#setBox .gmN .pri");A.wait_for_timeout(200);assert not A.evaluate("setModal.classList.contains('on')")
    # pregas: subescapular de costas; suprailíaca com a nota de Durnin-Womersley
    A.evaluate("document.getElementById('m_jp7').click()");A.wait_for_timeout(200);A.evaluate("document.querySelector('.gmB[data-gm=p_subescapular]').click()");A.wait_for_timeout(250)
    t=A.inner_text("#setBox");assert "Vista de costas" in t and "omoplata" in t and "Técnica das pregas" in t,t;A.screenshot(path=f"/tmp/gm2_{W}.png");A.click("#setBox .gmN .pri")
    A.evaluate("document.getElementById('m_dw').click()");A.wait_for_timeout(200);A.evaluate("document.querySelector('.gmB[data-gm=p_suprailiaca]').click()");A.wait_for_timeout(250)
    assert "Durnin-Womersley" in A.inner_text("#setBox");A.click("#setBox .gmN .pri")
    # v60: nas medidas um só botão, que abre as opções
    assert A.evaluate("document.querySelector('#sec-ant .smOps').hidden");A.evaluate("document.querySelector('#sec-ant .smAbre').click()");assert A.evaluate("!document.querySelector('#sec-ant .smOps').hidden")
    # 2) sem fita métrica: cintura em branco, desativada, deixa de faltar
    A.evaluate("document.querySelector('[data-smg=fita]').click()");A.wait_for_timeout(300)
    assert A.input_value("#cintura")=="" and A.evaluate("document.getElementById('cintura').disabled")
    assert not any(f[1]=='cintura' for f in A.evaluate("__lpSM.falta('sec-ant')")),A.evaluate("__lpSM.falta('sec-ant')")
    assert A.evaluate("!document.querySelector('#sec-ant .smOps').hidden") and "1" in A.inner_text("#sec-ant .smAbre")
    A.locator("#sec-ant .smBar").screenshot(path=f"/tmp/sm_{W}.png")
    # 3) sem adipómetro com pregas e sem fita → bioimpedância; desfazer a fita
    A.evaluate("document.getElementById('m_jp3').click()");A.evaluate("document.querySelector('[data-smg=adipo]').click()");A.wait_for_timeout(300);assert A.evaluate("document.getElementById('m_bio').checked")
    A.evaluate("document.querySelector('[data-smg=adipo]').click()");A.evaluate("document.querySelector('[data-smg=fita]').click()");A.wait_for_timeout(200)
    A.evaluate("document.getElementById('m_jp3').click()");A.evaluate("document.querySelector('[data-smg=adipo]').click()");A.wait_for_timeout(300);assert A.evaluate("document.getElementById('m_rfm').checked")
    A.evaluate("document.querySelector('[data-smg=adipo]').click()");A.evaluate("document.getElementById('m_jp3').click()")
    # 4) sem tensiómetro
    A.evaluate("document.querySelector('[data-smg=tensio]').click()");A.wait_for_timeout(200);assert not any(f[1]=='tensão arterial' for f in A.evaluate("__lpSM.falta('sec-pq')"))
    # 5) teste sem material: fecha, desativa, regista
    A.evaluate("secAtiva('testes')");A.wait_for_timeout(200);A.evaluate("document.querySelector('[data-smt=grip]').click()");A.wait_for_timeout(300)
    assert A.evaluate("(()=>{const d=document.getElementById('d_grip');return d.classList.contains('smOff')&&!d.open&&document.getElementById('t_grip').disabled})()")
    assert "SEM MATERIAL" in A.inner_text("#tag_grip").upper(),(A.inner_text("#tag_grip"),A.evaluate("document.getElementById('d_grip').className"));x=A.evaluate("registo()");assert x['semMat']['t']==['grip'] and 'tensio' in x['semMat']['g'],x['semMat']
    A.evaluate("document.getElementById('d_grip').open=true");A.wait_for_timeout(200);assert A.evaluate("document.getElementById('d_grip').open") and A.is_visible("[data-smt=grip]") and A.inner_text("[data-smt=grip]")=="Desfazer" 
    # 6) PDFs: massa magra explicada; material em falta no técnico
    if W==1280:
      with A.expect_download(timeout=30000) as d:A.evaluate("document.querySelector('#bPdfC').click()")
      d.value.save_as("/tmp/mm_cli.pdf")
      with A.expect_download(timeout=30000) as d:A.evaluate("document.querySelector('#bPdf').click()")
      d.value.save_as("/tmp/mm_tec.pdf")
    # 7) nova avaliação: lembra o material
    A.evaluate("document.getElementById('bNew').click()");A.wait_for_timeout(400);assert A.evaluate("document.querySelector('[data-smg=tensio]').classList.contains('on')") and A.evaluate("document.getElementById('d_grip').classList.contains('smOff')")
    assert A.evaluate("!document.querySelector('#d_grip summary .smT')"),"o botão saiu do título do teste"
    A.evaluate("document.querySelector('[data-smt=grip]').click()");A.wait_for_timeout(200);assert not A.evaluate("document.getElementById('t_grip').disabled")
    c.close()
  print("ERRS",errs);assert not errs
  t=subprocess.run(["pdftotext","/tmp/mm_cli.pdf","-"],capture_output=True,text=True).stdout;assert "Do que é feito o teu peso" in t and "Massa magra" in t and "músculos, ossos, órgãos e água" in t,t[-2000:]
  t=subprocess.run(["pdftotext","/tmp/mm_tec.pdf","-"],capture_output=True,text=True).stdout;assert "Sem material nesta avaliação" in t and "tensiómetro" in t,t[-1500:]
  print("ok")
finally:srv.kill()
