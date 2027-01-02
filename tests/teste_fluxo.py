"""v75: seguimento da avaliação. Testes um a um por estações (Cooper no fim), Enter e N/S, repouso e média da tensão, valor anterior,
reavaliação curta (saúde numa pergunta, rotina preenchida, mesmos testes, ordem antiga para quem já a tinha), QR das perguntas."""
from playwright.sync_api import sync_playwright
import os,subprocess,time,datetime
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
srv=subprocess.Popen(["python3","-m","http.server","8875"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);SHOT=os.environ.get("FX_SHOT")
SEED="""async()=>{const L=__lpList(),r=registo(),V=__lpV,N=Array(7).fill(false),mk=(n,d,o,c)=>Object.assign(JSON.parse(JSON.stringify(r)),{nome:n,sexo:'f',nasc:'1985-05-05',data:d,peso:71.4,altura:165,cintura:82,met:'rfm',obj:'Perda de gordura',tel:'912000111',pas:122,pad:78,fcr:66,pq:N,pqR:N,pqInc:0,cons:{dados:true,verdade:true,sup:true},assin:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='},o||{},{campos:Object.assign({ad_exp:'treina',ad_dias:'3',ad_min:'45',ad_loc:'gin',ad_dor:'nada'},c)});
 L.push(mk('Marta Velha','2026-10-07',{},{t_flex:'14',t_grip:'27',t_sr:'22'}),mk('Nora Nova','2026-10-07',{ordT:'n'},{t_flex:'12',t_grip:'25',t_step:'105'}),mk('Olga Sim','2026-10-07',{pq:[true,...Array(6).fill(false)],pqR:[true,...Array(6).fill(false)]},{t_grip:'25'}),mk('Paula Antiga','2025-06-01',{},{t_grip:'25'}));
 await V.guardarLista(L);return L.length}"""
def pin(A):
  for k in "258036":A.keyboard.press(k)
  A.keyboard.press("Enter");A.wait_for_timeout(500)
F=lambda A:A.evaluate("[...document.querySelectorAll('#fxT [data-fx]')].map(b=>b.dataset.fx)")
at=lambda A:A.evaluate("document.querySelector('section.card.cpOn').id")
try:
 with sync_playwright() as p:
  b=p.chromium.launch();errs=[]
  for W,H,T in [(1366,820,False),(390,844,True)]:
    c=b.new_context(viewport={"width":W,"height":H},has_touch=T,is_mobile=T,timezone_id="Europe/Lisbon",locale="pt-PT",service_workers="block");c.add_init_script("try{localStorage.setItem('lp-fs','0');localStorage.setItem('lp-intro-modo','nunca')}catch(e){}")
    A=c.new_page();A.clock.install(time=datetime.datetime(2026,12,30,17,0,tzinfo=datetime.timezone.utc));A.on("pageerror",lambda e:errs.append(str(e)))
    S=lambda n:SHOT and A.screenshot(path=f"{SHOT}/fx_{W}_{n}.png")
    A.goto("http://localhost:8875/index.html");A.wait_for_timeout(1500);pin(A);pin(A);A.wait_for_timeout(3000)
    if A.query_selector("#gRecOk"):A.click("#gRecOk")
    A.wait_for_timeout(3000);A.evaluate(SEED);A.reload();A.wait_for_timeout(2500);pin(A);A.wait_for_timeout(4000)
    # cliente novo
    A.click("#tAv");A.wait_for_timeout(300);assert A.is_visible("#fxC [data-fxc=qr]");A.fill("#nome","Rita Sousa");A.fill("#nasc","1992-02-04");A.check("#sx_f",force=True);A.select_option("#obj","Força");A.select_option("#ativ",index=3)
    A.evaluate("secAtiva('sec-pq')");A.wait_for_timeout(300);assert A.is_hidden("#fxQ")
    A.evaluate("document.activeElement.blur()");A.keyboard.press("s");assert A.is_checked("#q1");A.wait_for_timeout(200)
    if A.is_visible("#mOk"):A.click("#mOk")
    A.click("[data-pqr='0'][data-v='0']")
    for i in range(6):A.keyboard.press("n")
    assert A.evaluate("document.querySelectorAll('.pqi:not(.feita)').length")==0
    A.click("[data-ch=ad_dor] [data-v=nada]");A.click("[data-fxr=ini]");A.clock.run_for(65000);assert A.inner_text(".fxH").startswith("3:5"),A.inner_text("#fxR");assert "dinamómetro" in A.inner_text("#fxR")
    A.evaluate("secAtiva('sec-ant')");A.clock.run_for(1000);assert A.is_visible("#fxPill");S("med");A.clock.run_for(260000);assert "Pronto" in A.inner_text("#fxPill");A.click("#fxPill");A.clock.run_for(1200);assert at(A)=="sec-pq" and "Repouso feito" in A.inner_text("#fxR")
    A.click(".fxM summary");[A.locator(".fxM input").nth(i).fill(v) for i,v in enumerate(["121","78","118","75"])];assert A.input_value("#pas")=="120" and A.input_value("#pad")=="77";A.clock.run_for(1000);assert A.is_hidden("#fxR")
    A.evaluate("secAtiva('sec-ant')");A.fill("#peso","62");A.press("#peso","Enter");assert A.evaluate("document.activeElement.id")=="altura";A.fill("#altura","168");A.fill("#cintura","70")
    A.evaluate("secAtiva('testes')");A.clock.run_for(600);f=F(A);print(f);assert f==['shm','art','dsq','grip','salto','step','rm','flex','sr'],f
    vis=lambda:A.evaluate("[...document.querySelectorAll('#tests details.test')].filter(d=>d.offsetParent).map(d=>d.id)");assert vis()==['d_shm'] and "Sem cansar" in A.inner_text("#fxT") and "0 de 9" in A.inner_text("#asum");S("t1")
    A.click("#bSeg");assert vis()==['d_art'];A.click("#bAnt");assert vis()==['d_shm'];A.click("[data-fx=dsq]");A.clock.run_for(300);assert A.is_visible("#ohsW");S("dsq")
    A.click("[data-fx=grip]");assert A.is_hidden("#ohsW");A.fill("#t_grip","30");A.click("#bSeg");assert vis()==['d_salto'],"um só toque avança";A.click("[data-fx=grip]");A.press("#t_grip","Enter");assert vis()==['d_salto']
    A.click("[data-fx=step]");assert "Aquece" in A.inner_text("#fxT");A.click("[data-fx=rm]");assert "Descansa" in A.inner_text("#fxT")
    # contador guarda e avança sozinho
    A.click("[data-fx=flex]");A.click("#d_flex .pbtn");[A.click("#pTap") for _ in range(12)];A.click("#pOk");assert A.input_value("#t_flex")=="12" and vis()==['d_flex'];A.clock.run_for(2500);assert vis()==['d_sr']
    A.click("#bSeg");A.clock.run_for(300);assert A.is_visible("#fxF") and "quase" in A.inner_text("#fxF") and vis()==[];S("resumo");A.click("#fxF [data-fx=shm]");assert vis()==['d_shm']
    A.click("#testes .maisB");assert len(vis())>12 and A.is_hidden("#fxT");A.click("#testes .maisB");assert vis()==['d_shm']
    # objetivo de resistência: o Cooper fica para o fim
    A.select_option("#obj","Resistência") if A.locator("#obj option[value='Resistência']").count() else A.evaluate("()=>{const o=[...obj.options].find(o=>/Resist|Desemp/.test(o.value));obj.value=o.value;obj.dispatchEvent(new Event('change',{bubbles:true}))}");A.clock.run_for(300);f=F(A);assert f[-1]=='cooper' and 'step' not in f,f
    A.evaluate("secAtiva('sec-fim')");A.clock.run_for(300);assert "=>" not in A.inner_text("#sec-fim");assert A.locator("#fxE li").count() in(1,2) and A.is_visible(".fxS [data-irs=sec-obs]");S("fim");assert A.evaluate("registo().ordT")=='n'
    # reavaliação: ordem antiga, mesmos testes, valor anterior, saúde numa pergunta
    A.evaluate("__lpReav(__lpList().find(x=>x.nome==='Marta Velha'))");A.clock.run_for(900);assert at(A)=="sec-pq",at(A);assert A.input_value("#ad_dias")=="3" and A.input_value("#tel")=="912000111"
    assert "Mudou alguma coisa" in A.inner_text("#fxQ") and A.is_hidden("#parq");S("saude");A.click("[data-fxq=nao]");A.clock.run_for(300);assert A.evaluate("document.querySelectorAll('.pqi:not(.feita)').length")==0 and "confirmado hoje" in A.inner_text("#fxQ") and A.is_visible("#parq")
    r=A.evaluate("registo()");assert r['pqConf']=='2026-10-07' and r['pqData']=='2026-10-07'
    assert A.inner_text("label:has(#pas) .fxA")=="antes 122" and A.evaluate("document.querySelector('label:has(#peso) .fxA').textContent")=="antes 71,4"
    A.click("[data-ch=ad_dor] [data-v=nada]");A.evaluate("secAtiva('testes')");A.clock.run_for(500);assert F(A)==['flex','grip','sr'],F(A);assert "Mantém a ordem" in A.inner_text("#fxT") and "antes 14" in A.inner_text("#d_flex");S("reav");A.fill("#t_flex","16");assert A.evaluate("registo().ordT")=='a'
    # rever: volta às sete, sem inventar datas
    A.evaluate("secAtiva('sec-pq')");A.click("[data-fxq=rever]");A.clock.run_for(200);assert A.evaluate("document.querySelectorAll('.pqi:not(.feita)').length")==7 and A.is_visible("#parq") and not A.evaluate("registo().pqConf")
    A.evaluate("__lpReav(__lpList().find(x=>x.nome==='Nora Nova'))");A.clock.run_for(900);A.click("[data-fxq=nao]");A.evaluate("secAtiva('testes')");A.clock.run_for(500);assert F(A)==['grip','step','flex'],F(A)
    # com "Sim" na anterior, ou há mais de 12 meses: respondem-se as sete
    for n in("Olga Sim","Paula Antiga"):
      A.evaluate("n=>__lpReav(__lpList().find(x=>x.nome===n))",n);A.clock.run_for(900);assert A.is_visible("#parq") and A.is_hidden("#fxQ"),n
    assert A.evaluate("document.documentElement.scrollWidth<=innerWidth");c.close()
  b.close();print("ERRS",errs);assert not errs
finally:srv.kill()
