from playwright.sync_api import sync_playwright
import subprocess,time,os
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs");FICH=os.path.join(os.path.dirname(os.path.abspath(__file__)),"ficheiros")
srv=subprocess.Popen(["python3","-m","http.server","8795"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
def espera(P,js,ms=30000): # sem eval: a política de segurança da app não o deixa
    for _ in range(ms//250):
        if P.evaluate("()=>!!("+js+")"):return
        P.wait_for_timeout(250)
    raise AssertionError("esperou demais: "+js[:120])
try:
 with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":1440,"height":900});errs=[];pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.add_init_script("sessionStorage.setItem('lp-unlocked','1');localStorage.setItem('lp-cockpit','0');localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-modo','full')")
  pg.goto("http://localhost:8795/index.html");pg.wait_for_timeout(2000)
  pg.fill("#nome","Ana Silva");pg.click("label:has(#sx_f)");assert pg.is_checked("#sx_f");pg.fill("#altura","165");pg.fill("#peso","70");pg.wait_for_timeout(300)
  # PDF
  pg.set_input_files("#fImp",FICH+"/inbody.pdf");espera(pg,"setModal.classList.contains('on')&&(document.getElementById('ex_peso')||{}).value&&(document.querySelector('.exV img')||{}).naturalWidth>100",60000);pg.wait_for_timeout(700)
  vals=pg.evaluate("['data','aparelho','peso','mg','mgKg','mm','smm','aguaL','visc','tmb'].map(k=>k+'='+(document.getElementById('ex_'+k)||{}).value).join(' ')");print("PDF:",vals)
  pg.locator("#setBox").screenshot(path="/tmp/exconf.png")
  # v61: visor com zoom, ecrã inteiro e a imagem a ocupar a coluna maior
  w0=pg.evaluate("document.querySelector('.exV img').getBoundingClientRect().width");wf=pg.evaluate("document.querySelector('.exF').getBoundingClientRect().width");assert w0>wf and w0>560,(w0,wf)
  assert pg.evaluate("document.querySelector('.exV img').naturalWidth")>=1700,"pré-visualização do PDF em boa resolução"
  pg.click(".exVb [data-vz='+']");pg.click(".exVb [data-vz='+']");pg.wait_for_timeout(200);assert pg.inner_text(".exVz")=="2×" and pg.evaluate("document.querySelector('.exV').scrollWidth>document.querySelector('.exV').clientWidth*1.9")
  pg.locator(".exV").screenshot(path="/tmp/exconf_zoom.png")
  pg.click(".exVb [data-vz='0']");pg.wait_for_timeout(100);assert pg.inner_text(".exVz")=="1×"
  pg.locator(".exV").dblclick(position={"x":200,"y":150});pg.wait_for_timeout(100);assert pg.inner_text(".exVz")=="2,5×"
  pg.click(".exVb [data-vz='f']");pg.wait_for_timeout(200);r=pg.evaluate("document.querySelector('.exP').getBoundingClientRect().width");assert r>1350,r
  pg.keyboard.press("Escape");pg.wait_for_timeout(200);assert not pg.evaluate("document.querySelector('.exP').classList.contains('exFull')") and pg.evaluate("setModal.classList.contains('on')"),"Esc sai do ecrã inteiro sem fechar a janela"
  pg.check("#exc_jejum");pg.check("#exc_treino");pg.check("#exc_bexiga");pg.check("#ex_usar");pg.click("#exOk");pg.wait_for_timeout(800)
  print("form:",pg.evaluate("({peso:peso.value,bio:bio.value,met:m_bio.checked})"))
  print("análise:",pg.inner_text("#extRes").replace("\n"," | ")[:700]);pg.locator("#extRes").screenshot(path="/tmp/exres.png");pg.locator(".mpBox").screenshot(path="/tmp/mpboxL.png")
  # CSV
  pg.set_input_files("#fImp",FICH+"/tanita.csv");pg.wait_for_timeout(1500)
  print("CSV:",pg.evaluate("['data','aparelho','peso','mg','musc','agua','visc','osso','tmb','idMet'].map(k=>k+'='+(document.getElementById('ex_'+k)||{}).value).join(' ')"))
  # telemóvel: o relatório fica preso em cima enquanto se desliza pelos campos
  pg.evaluate("setModal.classList.remove('on')");pg.set_viewport_size({"width":390,"height":844});pg.set_input_files("#fImp",FICH+"/inbody.pdf");espera(pg,"setModal.classList.contains('on')&&(document.getElementById('ex_peso')||{}).value&&(document.querySelector('.exV img')||{}).naturalWidth>100",60000);pg.wait_for_timeout(700)
  h=pg.evaluate("document.querySelector('.exP').getBoundingClientRect().height");assert 300<h<400,h
  pg.evaluate("document.querySelector('.exG').scrollTop=600");pg.wait_for_timeout(200);top=pg.evaluate("document.querySelector('.exP').getBoundingClientRect().top-document.querySelector('.exG').getBoundingClientRect().top");assert abs(top)<3,top
  pg.locator("#setBox").screenshot(path="/tmp/exconf_tel.png");pg.evaluate("setModal.classList.remove('on')")
  print(errs);assert not errs
finally: srv.kill()
