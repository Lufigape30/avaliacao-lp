"""v40: cinco etapas, PAR-Q+ obrigatório, essencial/completo, exemplo à parte e registos antigos."""
from playwright.sync_api import sync_playwright
import os,subprocess,time
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
srv=subprocess.Popen(["python3","-m","http.server","8806"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
try:
 with sync_playwright() as p:
  b=p.chromium.launch();errs=[]
  for nome,w,h in [("pc",1366,768),("tab",800,1280),("tel",360,740)]:
    c=b.new_context(viewport={"width":w,"height":h},has_touch=nome!="pc",accept_downloads=True);c.add_init_script("try{sessionStorage.setItem('lp-unlocked','1');localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-fs','0')}catch(e){}")
    A=c.new_page();A.on("pageerror",lambda e:errs.append(nome+str(e)));A.goto("http://localhost:8806/index.html");A.wait_for_timeout(2500)
    at=lambda:A.evaluate("ATIVA");msg=lambda:A.inner_text("#msg")
    def seg(forca=False):
      x=at();A.click("#bSeg");A.wait_for_timeout(250)
      if forca and at()==x:A.click("#bSeg");A.wait_for_timeout(250)
    def ok():assert not A.evaluate("document.documentElement.scrollWidth>innerWidth"),(nome,at());assert A.locator("section.card.cpOn").count()==1
    # abre vazia
    assert A.input_value("#nome")=="" and A.input_value("#peso")=="" and not A.is_checked("#sx_m") and at()=="sec-cli"
    # exemplo: preenche, não guarda, sai limpo
    A.click("#bDemo");A.wait_for_timeout(300);assert A.is_visible("#demoB") and A.input_value("#peso")=="84";A.evaluate("document.querySelector('#bSave').click()");A.wait_for_timeout(200);assert "exemplo" in msg() and A.evaluate("__lpList().length")==0
    A.click("#demoX");A.wait_for_timeout(300);assert A.input_value("#nome")=="" and not A.is_visible("#demoB")
    # avisa uma vez e deixa avançar
    A.click("#bSeg");A.wait_for_timeout(250);assert at()=="sec-cli" and "nome" in msg() and "sexo" in msg()
    A.fill("#nome","Rita Sousa");A.fill("#nasc","1985-02-04");A.click("label:has(#sx_f)");A.select_option("#obj","Força");assert not A.is_visible("#email");A.click("#sec-cli .maisB");assert A.is_visible("#email");A.fill("#email","r@x.pt");A.click("#sec-cli .maisB");assert A.is_visible("#email") and not A.is_visible("#mp_txt")
    ok();seg();assert at()=="consent",msg();ok()
    # sem PAR-Q+ os testes não abrem
    A.click("#secnav a >> nth=3");A.wait_for_timeout(250);assert at()=="testes" and A.is_visible(".lmFalta") and not A.is_visible("#t_flex");ok();A.click(".lmFalta button");A.wait_for_timeout(250);assert at()=="sec-pq"
    assert A.evaluate("secEst()['sec-pq']")!="ok"
    for i in range(6):A.click(f"[data-pqr='{i}'][data-v='0']")
    ok();assert "1 resposta" in A.evaluate("faltaEm('sec-pq')[0][1]") and A.evaluate("document.querySelector('#testes').classList.contains('locked')")
    A.click("[data-pqr='6'][data-v='1']");A.wait_for_timeout(300);assert A.is_visible("#modal");A.click("#mOk");assert A.is_checked("#q7");A.click("[data-pqr='6'][data-v='0']");A.wait_for_timeout(200);assert not A.is_checked("#q7") and "tudo “Não”" in A.inner_text("#pqAlert")
    rec=lambda:A.evaluate("[...document.querySelectorAll('.test.rec')].map(e=>e.id)");assert 'd_flex' in rec() and 'd_step' in rec() and 'd_cooper' not in rec()
    A.click("[data-ch=ad_dor] [data-v=joe]");A.wait_for_timeout(150);r=rec();assert 'd_step' not in r and 'd_cooper' not in r and 'd_rockport' in r and 'd_flex' in r,r
    A.select_option("#ad_dorN","for");A.wait_for_timeout(150);r=rec();assert 'd_rockport' not in r and 'd_dsq' not in r and 'd_flex' in r,r
    A.click("[data-ch=ad_dor] [data-v=nada]");A.fill("#pas","118");A.fill("#pad","74");assert A.evaluate("faltaEm('sec-pq').length")==0
    seg();assert at()=="sec-ant";ok();A.fill("#peso","60");A.fill("#altura","165");A.fill("#cintura","70");seg();assert at()=="sec-comp";ok()
    v=A.evaluate("[...document.querySelectorAll('#pregas [data-p]')].filter(e=>e.offsetParent).map(e=>e.dataset.p)");assert v==['tricipite','suprailiaca','coxa'],v     # só as pregas do protocolo
    for k in v:A.fill("#p_"+k,"15")
    seg();assert at()=="testes";ok();assert A.locator("#tests details.test:visible").count()==1 and not A.is_visible("#t_tug");A.click("[data-fx=flex]");assert A.is_visible("#t_flex");A.click("#testes .maisB");assert A.is_visible("#d_tug");A.fill("#t_flex","12");seg();assert at()=="sec-fim",(at(),msg());ok()
    f=A.inner_text("#fimF");assert "consentimento" in f and "PAR-Q" not in f and not A.is_visible("#bSeg")
    A.click("#fimF [data-irs=consent]");A.wait_for_timeout(300);assert at()=="consent"
    A.click("label:has(#cs_dados)");A.click("label:has(#cs_verdade)");(A.click("#cpcAlt") if A.is_visible("#cpcAlt") else None);A.locator("#sig").scroll_into_view_if_needed();bx=A.locator("#sig").bounding_box();A.mouse.move(bx["x"]+30,bx["y"]+60);A.mouse.down();A.mouse.move(bx["x"]+200,bx["y"]+80,steps=6);A.mouse.up();seg();assert at()=="sec-vida",msg();ok()
    A.select_option("#ad_exp","nunca");A.select_option("#ad_dias","2");A.select_option("#ad_min","30");A.select_option("#ad_loc","gin")
    A.click("#secnav a >> nth=4");A.wait_for_timeout(200)
    if at()!="sec-fim":A.click("#etS [data-irs=sec-fim]");A.wait_for_timeout(200)
    assert "Tudo o que é essencial" in A.inner_text("#fimF"),A.inner_text("#fimF");A.click("#bFimG");A.wait_for_timeout(700);assert A.evaluate("__lpList().length")==1
    A.click("#bPlano");A.wait_for_timeout(300);assert "NÃO iniciar" not in A.inner_text("#plBox");A.click("#plX")
    # completo passa por todos
    (A.click("[data-modo=full]") if A.is_visible("[data-modo=full]") else (A.click("details.more summary"),A.click("#bModoM")));A.evaluate("secAtiva('sec-cli')");P=[at()]
    while A.is_visible("#bSeg"):seg(True);P.append(at());ok()
    assert len(P)==11,P
    # registo incompleto: segundo toque guarda e fica marcado
    A.evaluate("document.querySelector('#bNew').click()");A.wait_for_timeout(300);A.fill("#nome","Rui Pinto");A.click("label:has(#sx_m)");A.evaluate("secAtiva('sec-pq')");A.click("[data-pqr='0'][data-v='0']")
    A.evaluate("()=>{cs_dados.checked=cs_verdade.checked=true;sigDirty=true}") if False else None
    A.evaluate("secAtiva('consent')");A.click("label:has(#cs_dados)");A.click("label:has(#cs_verdade)");(A.click("#cpcAlt") if A.is_visible("#cpcAlt") else None);A.locator("#sig").scroll_into_view_if_needed();bx=A.locator("#sig").bounding_box();A.mouse.move(bx["x"]+30,bx["y"]+60);A.mouse.down();A.mouse.move(bx["x"]+200,bx["y"]+80,steps=6);A.mouse.up()
    A.evaluate("document.querySelector('#bSave').click()");A.wait_for_timeout(200);assert "incompleto" in msg() and A.evaluate("__lpList().length")==1;A.evaluate("document.querySelector('#bSave').click()");A.wait_for_timeout(600);assert A.evaluate("__lpList().length")==2
    r=A.evaluate("__lpList().find(x=>x.nome==='Rui Pinto')");assert r['pqInc']==6 and r['pqR'][0] is False and r['pqR'][1] is None;A.evaluate("document.querySelector('#bPlano').click()");A.wait_for_timeout(200);assert "NÃO iniciar" in A.inner_text("#plBox");A.click("#plX")
    # avaliação antiga (sem pqR): respostas mantêm-se
    A.evaluate("()=>{const x=JSON.parse(JSON.stringify(__lpList().find(x=>x.nome==='Rita Sousa')));delete x.pqR;delete x.pqInc;x.pq[4]=true;abrirRegisto(x)}");A.wait_for_timeout(500);assert A.evaluate("pqVal(4)===true&&pqVal(0)===false") if False else A.get_attribute("[data-pqr='4'][data-v='1']","aria-checked")=="true" and A.get_attribute("[data-pqr='0'][data-v='0']","aria-checked")=="true"
    # métodos diferentes de massa gorda não se comparam (v41)
    A.evaluate("()=>{const x=JSON.parse(JSON.stringify(__lpList().find(x=>x.nome==='Rita Sousa')));reavaliar(x)}");A.wait_for_timeout(300);A.evaluate("()=>{const s=(i,v)=>{const e=document.getElementById(i);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};s('data','2027-03-01');s('peso','59');s('cintura','69');m_bio.checked=true;s('bio','20')}");A.wait_for_timeout(300)
    assert "não comparável" in A.evaluate("document.querySelector('#cmp').textContent");A.evaluate("()=>{m_jp3.checked=true;['tricipite','suprailiaca','coxa'].forEach(k=>{const e=document.getElementById('p_'+k);e.value=12;e.dispatchEvent(new Event('input',{bubbles:true}))})}");A.wait_for_timeout(300);q=A.evaluate("document.querySelector('#cmp').textContent");assert "Soma das pregas" in q and "não comparável" not in q,q
    # tudo seguido continua disponível
    A.evaluate("document.querySelector('#bVista').click()");A.wait_for_timeout(300);assert A.is_visible("#sec-ant") and A.is_visible("#sec-cli");c.close();print("ok",nome,P)
  print("ERRS",errs);assert not errs
finally: srv.kill()
