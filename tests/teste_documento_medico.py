import sys
from playwright.sync_api import sync_playwright
import subprocess,time,os
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs");FICH=os.path.join(os.path.dirname(os.path.abspath(__file__)),"ficheiros")
IA=False
srv=subprocess.Popen(["python3","-m","http.server","8796"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
MOCK="""window.claude={use:async n=>n==='sample'?Object.assign(async()=>({text:''}),{limits:async()=>({images:true}),json:async(p,o)=>({tipo:'relatório médico',data:'2026-11-20',autor:'Dr. João Matos',nome:'Ana Silva',diagnosticos:['Hipertensão arterial essencial','Lombalgia crónica com hérnia discal L4-L5'],medicacao:[{nome:'Bisoprolol',dose:'5 mg 1x/dia'},{nome:'Amlodipina',dose:'5 mg'}],alergias:[],cirurgias:[],restricoes:['Evitar cargas axiais elevadas e saltos durante 3 meses'],aptidao:'apto com restrições',valores:[{nome:'Colesterol LDL',valor:'142',unidade:'mg/dL',referencia:'<116'}],recomendacoes:['Caminhar 30 min/dia'],revisao:'2027-02-20'})}):null};"""
try:
 with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":1440,"height":900});errs=[];pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.add_init_script("sessionStorage.setItem('lp-unlocked','1');localStorage.setItem('lp-cockpit','0');localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-modo','full');"+(MOCK if IA else ""))
  pg.goto("http://localhost:8796/index.html");pg.wait_for_timeout(2500)
  pg.fill("#nome","Ana Silva");pg.click("label:has(#sx_f)");assert pg.is_checked("#sx_f");pg.fill("#altura","165");pg.fill("#peso","70")
  pg.set_input_files("#fMed",FICH+"/medico.jpg" if IA else FICH+"/medico.pdf");pg.wait_for_timeout(4000)
  print("diag:",repr(pg.input_value("#md_diag")),"| med:",repr(pg.input_value("#md_med")),"| apt:",pg.input_value("#md_apt"))
  print("checks:",pg.evaluate("[...document.querySelectorAll('[data-sc]:checked,[data-sm]:checked')].map(x=>x.dataset.sc||x.dataset.sm)"))
  pg.locator("#setBox").screenshot(path="/tmp/mdconf.png")
  if not IA:
    pg.fill("#md_diag","Hipertensão arterial essencial\nLombalgia crónica com hérnia discal L4-L5");pg.fill("#md_med","Bisoprolol 5 mg\nAmlodipina 5 mg");pg.fill("#md_rest","Evitar cargas axiais elevadas e saltos durante 3 meses");pg.select_option("#md_apt","apto com restrições");pg.fill("#md_data","2026-11-20")
  pg.click("#mdOk");pg.wait_for_timeout(800)
  print("ficha:",pg.inner_text("#saudeRes").replace("\n"," | ")[:900])
  pg.locator("#saudeRes").screenshot(path="/tmp/sdres.png");print("aside:",pg.inner_text("#saudeAside").replace("\n"," | "))
  # reavaliar mantém ficha
  for i in range(7):pg.click(f"[data-pqr='{i}'][data-v='0']")
  pg.click("#cs_dados");pg.click("#cs_verdade");(pg.click("#cpcAlt") if pg.is_visible("#cpcAlt") else None);pg.locator("#sig").scroll_into_view_if_needed();bx=pg.locator("#sig").bounding_box();pg.mouse.move(bx["x"]+30,bx["y"]+60);pg.mouse.down();pg.mouse.move(bx["x"]+200,bx["y"]+80,steps=6);pg.mouse.up()
  pg.click("#bSave");pg.wait_for_timeout(1200);pg.click("#tCl");pg.wait_for_timeout(300);pg.click("[data-r]");pg.wait_for_timeout(800);print("após reavaliar, ficha visível:",pg.is_visible("#saudeRes"))
  print(errs);assert not errs
finally: srv.kill()
