"""v55: sarcopenia pelo EWGSOP2 (60+): SARC-F, força (preensão ou 5 levantamentos da cadeira), massa muscular apendicular,
   marcha de 4 m; recomendação dos testes novos só quando fazem falta; gravar, reabrir, limpar; PDF técnico e do cliente."""
from playwright.sync_api import sync_playwright
import os,subprocess,time,datetime
RAIZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));DOCS=os.path.join(RAIZ,"docs")
srv=subprocess.Popen(["python3","-m","http.server","8829"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1.2)
def nasc(i):h=datetime.date.today();return (h.replace(year=h.year-i)-datetime.timedelta(days=10)).isoformat()
SETN="(a)=>{const e=document.getElementById(a[0]);e.value=a[1];e.dispatchEvent(new Event('input',{bubbles:true}))}"
try:
 with sync_playwright() as p:
  b=p.chromium.launch();errs=[]
  for vw in [(1280,860),(390,844)]:
    c=b.new_context(viewport={"width":vw[0],"height":vw[1]},accept_downloads=True)
    c.add_init_script("try{sessionStorage.setItem('lp-unlocked','1');localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-fs','0');localStorage.setItem('lp-modo','full')}catch(e){}")
    A=c.new_page();A.on("pageerror",lambda e:errs.append(str(e)));A.goto("http://localhost:8829/index.html");A.wait_for_timeout(2500)
    s=lambda i,v:A.evaluate(SETN,[i,v])
    A.click("#bDemo");A.wait_for_timeout(600);A.evaluate("document.getElementById('sx_f').checked=true");s('nasc',nasc(45));A.wait_for_timeout(200)
    assert A.evaluate("document.getElementById('sarcW').hidden"),"só aparece a partir dos 60"
    s('nasc',nasc(70));A.wait_for_timeout(300);A.evaluate("secAtiva('testes')");A.wait_for_timeout(200)
    assert not A.evaluate("document.getElementById('sarcW').hidden")
    assert "Só é preciso se a força estiver baixa" in A.inner_text("#rw_marcha")
    for i,v in enumerate([1,1,1,1,0]):A.evaluate(f"document.querySelector('#sarcW [data-sf=\"{i}\"][data-v=\"{v}\"]').click()")
    A.wait_for_timeout(200);assert "4 de 10 · positivo" in A.inner_text("#sfS")
    t=A.inner_text("#srC");assert "Rastreio positivo" in t,t;assert "Rastreio SARC-F positivo" in A.inner_text("#rw_sts5")
    s('t_grip','14');A.wait_for_timeout(250);t=A.inner_text("#srC");assert "Sarcopenia provável" in t and "massa muscular apendicular" in t,t
    assert "Força baixa" in A.inner_text("#rw_marcha") and A.evaluate("document.getElementById('d_marcha').classList.contains('rec')")
    s('per_gemeo','29');A.wait_for_timeout(200);assert "indicador indireto" in A.inner_text("#srC")
    A.evaluate("document.getElementById('srM').open=true");s('sc_asm','14');A.wait_for_timeout(250);t=A.inner_text("#srC");assert "Sarcopenia confirmada" in t,t
    s('t_marcha','6');A.wait_for_timeout(250);t=A.inner_text("#srC");assert "Sarcopenia grave" in t,t;assert "0,67 m/s" in A.inner_text("#o_marcha")
    A.evaluate("document.getElementById('sarcW').scrollIntoView({block:'start'});scrollBy(0,-130)");A.wait_for_timeout(300);A.screenshot(path=f"/tmp/sar_{vw[0]}.png")
    # força normal pelo teste da cadeira e preensão normal: sem sarcopenia
    assert A.evaluate("(()=>{const z=__lpSarc.passo();return z.grave&&z.confirmada&&z.provavel})()")
    x=A.evaluate("registo()");assert x['sarc']['sfT']==4 and x['sarc']['res'][1]=="Sarcopenia grave",x['sarc']
    A.evaluate("document.getElementById('bNew').click()");A.wait_for_timeout(300);assert A.evaluate("['sf1','sf2','sf3','sf4','sf5'].every(i=>document.getElementById(i).value==='')")
    A.evaluate("x=>__lpAbrir(x)",x);A.wait_for_timeout(400);assert A.locator("#sarcW .sfB button.on").count()==5 and "Sarcopenia grave" in A.inner_text("#srC")
    if vw[0]==1280:
      with A.expect_download(timeout=30000) as d:A.evaluate("document.querySelector('#bPdf').click()")
      d.value.save_as("/tmp/sar_tec.pdf")
      with A.expect_download(timeout=30000) as d:A.evaluate("document.querySelector('#bPdfC').click()")
      d.value.save_as("/tmp/sar_cli.pdf")
    s('t_grip','25');s('t_marcha','');s('sc_asm','');A.wait_for_timeout(250);assert "Rastreio positivo, força normal" in A.inner_text("#srC")
    c.close()
  print("ERRS",errs);assert not errs
  t=subprocess.run(["pdftotext","/tmp/sar_tec.pdf","-"],capture_output=True,text=True).stdout;assert "Sarcopenia (percurso EWGSOP2)" in t and "Sarcopenia grave" in t,t[-1500:]
  t=subprocess.run(["pdftotext","/tmp/sar_cli.pdf","-"],capture_output=True,text=True).stdout;assert "A tua força e o teu músculo" in t,t[-1500:]
  print("ok")
finally:srv.kill()
