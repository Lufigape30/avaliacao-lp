"""v50.1: na análise postural os achados começam por confirmar, a caixa deixa marcar e desmarcar, e "Confirmar os de certeza alta" só marca esses."""
from playwright.sync_api import sync_playwright
import os,subprocess,time
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
srv=subprocess.Popen(["python3","-m","http.server","8821"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(2)
try:
 with sync_playwright() as p:
  b=p.chromium.launch();errs=[]
  for vw in ((1366,860),(390,844)):
    c=b.new_context(viewport={"width":vw[0],"height":vw[1]})
    c.add_init_script("try{sessionStorage.setItem('lp-unlocked','1');localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-fs','0')}catch(e){}")
    A=c.new_page();A.on("pageerror",lambda e:errs.append(str(e)));A.goto("http://localhost:8821/index.html");A.wait_for_timeout(2500)
    A.click("#bDemo");A.wait_for_timeout(600)
    A.evaluate("""()=>{const x=registo();x.postura={data:'2026-12-27',fotos:{frente:{id:'f1',w:600,h:1200,lm:null,erro:''}},A:[
      {id:'omb',foto:'frente',nome:'Altura dos ombros',val:3.1,un:'°',lvl:2,dir:'ombro direito mais baixo',on:false,cert:2,var:0.4},
      {id:'bac',foto:'frente',nome:'Altura da bacia',val:1.2,un:'°',lvl:0,dir:'',on:false,cert:2,var:0.2},
      {id:'tro',foto:'frente',nome:'Desvio lateral do tronco',val:6,un:'%',lvl:1,dir:'tronco desviado',on:false,cert:0,var:7}]};abrirRegisto(x)}""")
    A.wait_for_timeout(400);A.evaluate("secAtiva('sec-fotos')");A.wait_for_timeout(400)
    st=lambda:A.evaluate("[...document.querySelectorAll('#posRes input[data-pi]')].map(i=>i.checked)")
    assert st()==[False,False],st()
    assert "por confirmar" in A.inner_text("#posRes") and not A.query_selector("#posRes .posFo")
    A.locator("#posRes label.posC").first.click();A.wait_for_timeout(250);assert st()==[True,False],st()
    assert "Simetria dos ombros" in A.inner_text("#posRes .posFo")
    A.locator("#posRes label.posC").first.click();A.wait_for_timeout(250);assert st()==[False,False],st()
    A.click("#posOkAlta");A.wait_for_timeout(250);assert st()==[True,False],st()
    assert "Alta" in A.inner_text("#posRes .posT") and "Baixa" in A.inner_text("#posRes .posT")
    c.close()
  assert not errs,errs
  print("ok")
finally:srv.terminate()
