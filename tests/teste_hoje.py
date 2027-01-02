"""v72: Hoje e os três espaços: abre em Hoje ao desbloquear, sem nomes antes do PIN; próxima sessão em destaque, por registar,
o que precisa de ti (máx. 3, uma por pessoa), rascunho protegido, Pessoas (Todos | Sala PT), recarregar volta ao mesmo espaço."""
from playwright.sync_api import sync_playwright
import os,subprocess,time,datetime
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
srv=subprocess.Popen(["python3","-m","http.server","8838"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
SHOT=os.environ.get("HJ_SHOT");U="http://localhost:8838/index.html"
SEED="""async()=>{const L=__lpList(),r=registo(),V=__lpV,mk=(n,d,o)=>Object.assign(JSON.parse(JSON.stringify(r)),{nome:n,sexo:'f',nasc:'1992-03-01',data:d,peso:64,altura:166,tel:'912000111',cons:{dados:true,verdade:true}},o||{});
 L.push(mk('Marta Ribeiro','2026-10-07',{reav:'2026-12-30'}),mk('Sofia Lopes','2026-11-20',{reav:'2027-01-15'}),mk('Rui Santos','2026-10-20',{reav:'2026-12-21'}),mk('Tiago Melo','2026-10-01',{reav:'2026-12-01'}),mk('Eva Dias','2026-11-01',{reav:'2027-01-03'}));
 await V.guardarLista(L);
 const s=(id,d,h,e,o)=>Object.assign({id,data:d,h,dur:60,tipo:'presencial',estado:e,rpe:null,nota:'',pac:'k1'},o||{}),P=(k,n,S)=>({id:'p'+k,k,nome:n,modo:'pessoal',local:'',estado:'ativo',inicio:'2026-10-01',horario:[],pacotes:[{id:'k1',nome:'P',total:12,inicio:'2026-10-01',validade:'',usadas0:4}],sessoes:S,faltaConta:true});
 await V.gravar('entre',{env:[],med:[],tag:[],acomp:[],resp:[{id:'r1',k:'sofia lopes',data:'2026-12-28',en:2,so:1,st:2,dor:2,conf:7,hab:2}],pt:[
  P('joão faria','João Faria',[s('a1','2026-12-30','09:00','feita',{rpe:7}),s('a2','2027-01-02','09:00','marcada')]),P('ana duarte','Ana Duarte',[s('b1','2026-12-30','11:30','marcada'),s('b2','2026-12-31','10:00','marcada')]),
  P('marta ribeiro','Marta Ribeiro',[s('c0','2026-12-23','18:00','feita',{nota:'joelho esquerdo sensível'}),s('c1','2026-12-30','18:00','marcada'),s('c2','2027-01-06','18:00','marcada')])]});return L.length}"""
def pin(A):
  for k in "258036":A.keyboard.press(k)
  A.keyboard.press("Enter");A.wait_for_timeout(500)
try:
 with sync_playwright() as p:
  b=p.chromium.launch(args=["--use-gl=swiftshader","--enable-webgl","--ignore-gpu-blocklist"]);errs=[]
  for W,H,T in [(1366,860,False),(390,844,True)]:
    c=b.new_context(viewport={"width":W,"height":H},has_touch=T,is_mobile=T,timezone_id="Europe/Lisbon");c.add_init_script("try{localStorage.setItem('lp-modo','full');localStorage.setItem('lp-fs','0')}catch(e){}")
    A=c.new_page();A.clock.set_fixed_time(datetime.datetime(2026,12,30,17,42,tzinfo=datetime.timezone.utc));A.on("pageerror",lambda e:errs.append(str(e)));A.goto(U);A.wait_for_timeout(1200)
    pin(A);pin(A);A.wait_for_timeout(3500)
    if A.query_selector("#gRecOk"):A.click("#gRecOk");A.wait_for_timeout(3500)
    assert A.evaluate("document.body.classList.contains('hoje')"),"abre em Hoje"
    assert "primeira avaliação" in A.inner_text("#hjW") and not A.is_visible("main")
    assert A.evaluate("[...document.querySelectorAll('.tabs [role=tab]')].map(e=>e.firstChild.textContent)")==["Hoje","Pessoas","Estúdio"]
    A.evaluate(SEED)
    # bloquear: nenhum nome antes do PIN, nem na conversa nem nos botões
    A.evaluate("lpLock()");A.wait_for_timeout(900);g=A.inner_text("#lpGate")
    A.reload();A.wait_for_timeout(9000);g+=A.inner_text("#lpGate")
    assert not any(n in g for n in ["Marta","Sofia","Rui","Tiago","Eva"]),g
    if A.is_visible("#gVoltar"):A.click("#gVoltar");A.wait_for_timeout(500)
    pin(A);A.wait_for_timeout(4200);A.wait_for_selector(".hjD")
    t=A.inner_text("#hjW");D=A.inner_text(".hjD");print(t.replace("\n"," | ")[:900])
    assert "18:00" in D and "em 18 min" in D and "Marta Ribeiro" in D and "joelho esquerdo sensível" in D and "Faltam 7" in D and "Hoje é dia de reavaliação" in D,D
    assert A.locator(".hjD").count()==1 and "Começar avaliação" in D
    assert "Feito" in A.locator(".hjL",has_text="João Faria").inner_text()
    pr=A.locator(".hjP article");assert pr.count()==3,pr.count();assert "Sofia Lopes" in pr.nth(0).inner_text()
    assert "wa.me/351912000111" in pr.nth(0).locator("a").get_attribute("href")
    nm=A.evaluate("__lpHoje.precisa().map(z=>z.k)");assert len(nm)==len(set(nm)),nm
    assert "Amanhã: 1 sessão, às 10:00 com Ana." in t,t
    assert A.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),"transbordo"
    peq=A.evaluate("[...document.querySelectorAll('#vHoje button,#vHoje a')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<43.5).map(e=>e.textContent.slice(0,30))");assert not peq,peq
    if SHOT:A.wait_for_timeout(500);A.screenshot(path=f"{SHOT}/hoje_{W}.png",full_page=T)
    # registar a das 11:30 num toque
    r=A.locator(".hjL",has_text="Ana Duarte");r.get_by_text("Feita",exact=True).click();A.wait_for_timeout(500);assert "Feito" in A.locator(".hjL",has_text="Ana Duarte").inner_text()
    # começar a avaliação leva os dados; voltar a Hoje mostra-a por terminar e não a apaga sem perguntar
    A.click(".hjD .pri");A.wait_for_timeout(700);assert A.input_value("#nome")=="Marta Ribeiro" and A.is_visible("main") and A.get_attribute("#tAv","aria-selected")=="true"
    A.click("#tHj");A.wait_for_timeout(400);assert "por terminar: Marta Ribeiro" in A.inner_text(".hjRa")
    A.click(".hjNv");A.wait_for_timeout(300);assert "por terminar" in A.inner_text("#setBox");A.click("#setBox .pri");A.wait_for_timeout(400);assert A.input_value("#nome")=="Marta Ribeiro" and A.is_visible("main")
    # Pessoas: Todos | Sala PT
    A.click("#tCl");A.wait_for_timeout(300);assert A.is_visible("#vCli") and A.is_visible("#pesSeg") and A.get_attribute("#pTd","aria-selected")=="true"
    if SHOT:A.screenshot(path=f"{SHOT}/pessoas_{W}.png")
    A.click("#tPT");A.wait_for_timeout(500);assert A.is_visible("#vPT") and not A.is_visible("#vCli") and A.get_attribute("#tCl","aria-selected")=="true" and A.get_attribute("#pTd","aria-selected")=="false"
    if SHOT:A.screenshot(path=f"{SHOT}/pt_{W}.png")
    A.click("#pTd");A.wait_for_timeout(300);assert A.is_visible("#vCli")
    # ficha por cima de Hoje e procura
    A.click("#tHj");A.wait_for_timeout(300);A.locator(".hjN",has_text="Ana Duarte").click();A.wait_for_timeout(500);assert A.locator(".modal.on").count()==1;A.evaluate("document.querySelectorAll('.modal.on').forEach(m=>m.classList.remove('on'))")
    A.click(".hjS");A.wait_for_timeout(300);A.fill("#cmdQ","sala");A.keyboard.press("Enter");A.wait_for_timeout(500);assert A.is_visible("#vPT")
    assert A.evaluate("sessionStorage.getItem('lp-vista')")=="pt"
    c.close()
  print("ERRS",errs);assert not errs;print("ok")
finally: srv.kill()
