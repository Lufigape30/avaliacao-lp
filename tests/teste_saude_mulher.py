"""v68: ciclo menstrual e fase de vida — só mulheres, só com autorização própria; fases STRAW+10; dia e fase do ciclo,
nota do peso, janela da próxima avaliação na mesma fase; alertas com encaminhamento; reavaliar traz o estável; ficha; PDF."""
from playwright.sync_api import sync_playwright
import os,subprocess,time,datetime as dt
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
srv=subprocess.Popen(["python3","-m","http.server","8835"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
INI="try{sessionStorage.setItem('lp-unlocked','1');localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-fs','0');localStorage.setItem('lp-modo','full')}catch(e){}"
SETN="(a)=>{const e=document.getElementById(a[0]);e.value=a[1];e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}"
def nasc(i):h=dt.date.today();return (h.replace(year=h.year-i)-dt.timedelta(days=10)).isoformat()
try:
 with sync_playwright() as p:
  b=p.chromium.launch();errs=[]
  c=b.new_context(viewport={"width":1280,"height":860},accept_downloads=True);c.add_init_script(INI)
  A=c.new_page();A.on("pageerror",lambda e:errs.append(str(e)));A.goto("http://localhost:8835/index.html");A.wait_for_timeout(2500)
  # 1) cálculo (fases STRAW+10, ciclo, alertas)
  C=lambda o:A.evaluate("o=>__lpMul.calcula(o)",o)
  m=C({"idade":30,"data":"2026-12-20","fase":"reg","dum":"2026-12-11","dur":28,"sint":{}});assert m["dia"]==10 and m["fc"]=="fol" and not m.get("pesoAgua") and m["jan"],m
  j=dt.date.fromisoformat(m["jan"][0])+dt.timedelta(days=2);assert ((j-dt.date(2026,12,11)).days%28)+1==10 and abs((j-dt.date(2027,2,14)).days)<=14,("janela",m["jan"])
  m=C({"idade":30,"data":"2026-12-20","fase":"reg","dum":"2026-12-19","dur":28,"sint":{}});assert m["fc"]=="men" and m["pesoAgua"],m
  m=C({"idade":47,"data":"2026-12-20","fase":"irr","dum":"2026-12-01","var":"7","sint":{}});assert m["est"]=="tp" and m["meno"],m
  m=C({"idade":47,"data":"2026-12-20","fase":"irr","dum":"2026-10-01","sint":{}});assert m["est"]=="tt" and not any(a["lvl"]=="bad" for a in m["al"]),m
  m=C({"idade":25,"data":"2026-12-20","fase":"irr","dum":"2026-09-01","sint":{}});assert any(a["lvl"]=="bad" and "Sem menstruação" in a["t"] for a in m["al"]),m
  m=C({"idade":56,"data":"2026-12-20","fase":"pos","anos":3,"sang":"s","dxa":"op","sint":{"vaso":2}});assert m["lab"]=="Pós-menopausa · 3 anos" and [a["lvl"] for a in m["al"]][:2]==["bad","warn"] and any("Sono" in a["t"] for a in m["al"]) and any("força" in t for t in m["tr"]),m
  m=C({"idade":45,"data":"2026-12-20","fase":"pos","anos":7,"sint":{}});assert any("antes dos 40" in a["t"] for a in m["al"]),m
  m=C({"idade":30,"data":"2026-12-20","fase":"reg","flx":"s","sint":{"fad":2,"uri":1}});t=[a["t"] for a in m["al"]];assert "Fluxo muito abundante, com cansaço marcado" in t and "Perdas de urina no esforço" in t,t
  m=C({"idade":30,"data":"2026-12-20","fase":"hc","sint":{}});assert "Sem regras" in m["tr"][0],m
  # 2) na avaliação: homem não vê; mulher vê, mas só regista com autorização
  A.click("#bDemo");A.wait_for_timeout(600);A.evaluate("document.getElementById('sx_m').checked=true;document.getElementById('sx_m').dispatchEvent(new Event('change',{bubbles:true}))");A.wait_for_timeout(300)
  A.evaluate("secAtiva('sec-vida')");A.wait_for_timeout(200);assert not A.is_visible("#mulW") and A.evaluate("document.getElementById('csMulL').hidden")
  A.evaluate("document.getElementById('sx_f').checked=true;document.getElementById('sx_f').dispatchEvent(new Event('change',{bubbles:true}))");A.evaluate(SETN,["nasc",nasc(31)]);A.wait_for_timeout(300)
  assert A.is_visible("#mulW");A.click("#mulW>summary");A.wait_for_timeout(150);assert A.is_visible("#mulCs") and not A.is_visible("#mulB")
  A.click("#mulIrCs");A.wait_for_timeout(700);assert A.is_visible("#csMulL");A.check("#cs_mul");A.wait_for_timeout(200)
  A.evaluate("secAtiva('sec-vida')");A.wait_for_timeout(200);assert A.is_visible("#mulB")
  A.click("[data-mf=reg]");A.evaluate(SETN,["data","2026-12-20"]);A.evaluate(SETN,["mu_dum","2026-12-19"]);A.evaluate(SETN,["mu_dur","28"]);A.click("[data-mk=dor][data-v='2']");A.click("[data-mk=uri][data-v='1']");A.wait_for_timeout(300)
  r=A.inner_text("#mulR");print("resultado:",r.replace("\n"," | ")[:300]);assert "Dia 2 do ciclo" in r and "0,5 kg" in r and "Perdas de urina" in r and "mesma fase" in r
  assert "mesma fase do ciclo" in A.inner_text("#reav")
  assert not A.is_visible("[data-ms=vaso]"),"afrontamentos só na transição/pós"
  A.locator("#mulW").screenshot(path="/tmp/mul_aval.png")
  x=A.evaluate("registo()");assert x["cons"]["mul"] and x["mul"]["dia"]==2 and x["mul"]["sint"]=={"dor":2,"uri":1},x["mul"]
  A.evaluate("(()=>{const c=document.getElementById('cs_mul');c.checked=false;c.dispatchEvent(new Event('change',{bubbles:true}))})()");A.wait_for_timeout(200);x=A.evaluate("registo()");assert x["mul"] is None and not x["cons"]["mul"],"sem autorização não se guarda"
  A.evaluate("(()=>{const c=document.getElementById('cs_mul');c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}))})()");A.wait_for_timeout(200)
  # 3) gravar, reabrir e reavaliar
  A.evaluate(SETN,["nome","Sofia Ciclo"]);A.wait_for_timeout(200)
  A.evaluate("(()=>{const r=registo();r.assin=r.assin||'data:image/png;base64,AA';r.cons.dados=r.cons.verdade=true;__lpList().push(JSON.parse(JSON.stringify(r)))})()")
  A.evaluate("(()=>{const x=__lpList().find(y=>y.nome==='Sofia Ciclo');__lpAbrir(x)})()");A.wait_for_timeout(500)
  assert A.evaluate("document.getElementById('cs_mul').checked") and A.input_value("#mu_dum")=="2026-12-19" and A.evaluate("document.getElementById('mulW').open")
  A.evaluate("(()=>{const x=__lpList().find(y=>y.nome==='Sofia Ciclo');__lpReav(x)})()");A.wait_for_timeout(500)
  assert A.input_value("#mu_fase")=="reg" and A.input_value("#mu_dur")=="28" and A.input_value("#mu_dum")=="" and A.input_value("#mu_s_dor")=="","reavaliar traz só o estável"
  # 4) ficha: cartão, PDF desligado por defeito
  A.evaluate("(()=>{const r=__lpList().find(y=>y.nome==='Sofia Ciclo'),z=JSON.parse(JSON.stringify(r));z.data='2027-02-15';z.mul=Object.assign({},z.mul,{sint:{dor:1,uri:0},dia:9,fc:'fol',fcLab:'fase folicular',pesoAgua:false,al:[]});__lpList().push(z);view('cli')})()");A.wait_for_timeout(500)
  A.locator("#hist [data-ficha='Sofia Ciclo']").first.click();A.wait_for_timeout(1200);t=A.inner_text(".mulC");print("ficha:",t.replace("\n"," | ")[:300])
  assert "Ciclos regulares" in t and "Dia 9 do ciclo" in t and "15/02/2027" in t and "Cólicas" in t
  assert not A.is_checked("[data-mul-pdf]");A.locator(".mulC").screenshot(path="/tmp/mul_ficha.png")
  A.check("[data-mul-pdf]");A.wait_for_timeout(200);assert "sofia ciclo" in A.evaluate("localStorage.getItem('lp-mul-pdf')")
  A.click("[data-fi-x]");A.wait_for_timeout(300)
  # 5) mobile: sem transbordo
  c2=b.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True);c2.add_init_script(INI);T=c2.new_page();T.on("pageerror",lambda e:errs.append(str(e)))
  T.goto("http://localhost:8835/index.html");T.wait_for_timeout(2500);T.click("#bDemo");T.wait_for_timeout(500);T.evaluate("document.getElementById('sx_f').checked=true;document.getElementById('sx_f').dispatchEvent(new Event('change',{bubbles:true}))");T.evaluate(SETN,["nasc",nasc(52)])
  T.evaluate("document.getElementById('cs_mul').checked=true;document.getElementById('cs_mul').dispatchEvent(new Event('change',{bubbles:true}))");T.evaluate("secAtiva('sec-vida')");T.wait_for_timeout(300);T.evaluate("document.getElementById('mulW').open=true")
  T.click("[data-mf=pos]");T.evaluate(SETN,["mu_anos","4"]);T.click("[data-mk=vaso][data-v='2']");T.wait_for_timeout(300);assert T.is_visible("[data-ms=vaso]") and "Pós-menopausa · 4 anos" in T.inner_text("#mulR")
  assert T.evaluate("document.documentElement.scrollWidth<=innerWidth+1");T.locator("#mulW").screenshot(path="/tmp/mul_tel.png");c2.close()
  print("ERRS",errs);assert not errs;print("ok")
finally: srv.kill()
