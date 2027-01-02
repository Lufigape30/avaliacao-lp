from playwright.sync_api import sync_playwright
import os
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
import subprocess,time,json,urllib.parse,datetime
srv=subprocess.Popen(["python3","-m","http.server","8792"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
BASE="http://localhost:8792/"
DB={};CONV={};PRE=[];PART={};clock=[0]
def now():
    clock[0]+=1;return (datetime.datetime(2026,12,23,12,0,0)+datetime.timedelta(seconds=clock[0])).isoformat()+"Z"
def J(route,obj,st=200):route.fulfill(status=st,content_type='application/json',body=json.dumps(obj))
def sb(route):
    req=route.request;u=urllib.parse.urlparse(req.url);q=urllib.parse.parse_qs(u.query);P=u.path
    body=json.loads(req.post_data) if req.post_data else None
    if P=='/auth/v1/user':return J(route,{'id':'u1','email':'luis.garraio@gmail.com'})
    if P=='/rest/v1/rpc/ler_convite':c=CONV.get(body['t']);return J(route,None if not c or c['usado'] else {'pub':c['pub'],'info':c['info'],'expira':c['expira']})
    if P=='/rest/v1/rpc/entregar_pre':
        c=CONV.get(body['t'])
        if not c or c['usado']:return J(route,False)
        c['usado']=True;PRE.append({'id':len(PRE)+1,'cifra':body['c'],'criado':now()});return J(route,True)
    if P=='/rest/v1/rpc/ler_partilha':p=PART.get(body['t']);return J(route,None if not p or p['revogado'] else {'cifra':p['cifra'],'expira':p['expira']})
    if P=='/rest/v1/convites' and req.method=='POST':
        for r in body:r['usado']=False;CONV[r['token']]=r
        return route.fulfill(status=201,body='')
    if P=='/rest/v1/partilhas':
        if req.method=='POST':
            for r in body:r['revogado']=False;PART[r['token']]=r
            return route.fulfill(status=201,body='')
        if req.method=='PATCH':
            toks=q['token'][0][4:-1].split(',')
            for t in toks:
                if t in PART:PART[t]['revogado']=True
            return route.fulfill(status=204,body='')
    if P=='/rest/v1/pre_respostas':
        if req.method=='GET':return J(route,PRE)
        if req.method=='DELETE':
            i=int(q['id'][0][3:]);PRE[:]=[x for x in PRE if x['id']!=i];return route.fulfill(status=204,body='')
    if P=='/rest/v1/registos':
        if req.method=='GET':
            rows=list(DB.values())
            if 'id' in q:rows=[r for r in rows if r['id']==q['id'][0][3:]]
            if 'tipo' in q:rows=[r for r in rows if r['tipo']==q['tipo'][0][3:]]
            if 'atualizado' in q:rows=[r for r in rows if r['atualizado']>q['atualizado'][0][3:]]
            return J(route,sorted(rows,key=lambda r:r['atualizado']))
        for r in body:o=DB.get(r['id'],{'tipo':'avaliacao','cifra':'','apagado':False});o.update(r);o['atualizado']=now();DB[r['id']]=o
        return route.fulfill(status=201,body='')
    route.fulfill(status=404,body='{}')
try:
 with sync_playwright() as p:
  b=p.chromium.launch();errs=[]
  cA=b.new_context(viewport={"width":1280,"height":860},accept_downloads=True)
  cA.add_init_script("try{localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-modo','full');localStorage.setItem('lp-cockpit','0')}catch(e){}")
  cA.route("https://muhrztjesbjvwcnhidcy.supabase.co/**",sb)
  A=cA.new_page();A.on("pageerror",lambda e:errs.append("A:"+str(e)))
  A.goto(BASE+"index.html#access_token=AT&refresh_token=RT&expires_in=3600");A.wait_for_timeout(1500)
  for _ in range(2):
    for k in "258036":A.keyboard.press(k)
    A.keyboard.press("Enter");A.wait_for_timeout(400)
  A.wait_for_timeout(2500);A.click("#gRecOk");A.wait_for_timeout(4000)
  print("errs0",errs);print("nuvem:",A.evaluate("typeof sincronizar"))
  A.click("#tCl");A.wait_for_timeout(500);print("preWrap visível:",A.is_visible("#preWrap"))
  A.click("#bPre");A.fill("#pvNome","Marta Sousa");A.fill("#pvTel","912345678");A.click("#pvOk");A.wait_for_timeout(1500)
  link=A.input_value(".lnkT");print("link:",link[:70],"| QR:",A.locator("#setBox svg.qr").count(),"| wa:",A.get_attribute(".lnkA a.btnL","href")[:40])
  A.locator("#setBox").screenshot(path="/tmp/prelink.png")
  # ---- cliente ----
  cC=b.new_context(viewport={"width":390,"height":844},has_touch=True);cC.route("https://muhrztjesbjvwcnhidcy.supabase.co/**",sb)
  C=cC.new_page();C.on("pageerror",lambda e:errs.append("C:"+str(e)))
  C.goto(link.replace("http://localhost:8792/",BASE));C.wait_for_timeout(1500);C.screenshot(path="/tmp/cli1.png")
  e=lambda n,v:C.locator(f"input[name='{n}'][value='{v}'] >> xpath=..").click()
  def nx():C.click("#bNext");C.wait_for_timeout(250)
  nx();C.fill("#nd","4");C.select_option("#nm","5");C.fill("#ny","1990");e("sx","f");C.fill("#tel","912345678");nx();e("obj","Perda de gordura");nx()
  nx();print("valida PAR-Q:",C.inner_text("#errB"));assert "Falta" in C.inner_text("#errB")
  for i in range(7):e(f"pq{i}",1 if i==5 else 0)
  C.screenshot(path="/tmp/cli2.png",full_page=True);nx()
  C.locator("details.fu").nth(0).locator("summary").click();C.click("[data-fu='1a'] >> xpath=..");nx();e("ad_dor","nada");nx()
  e("v_vd",2);e("v_vm",30);e("v_md",0);e("v_wd",5);e("v_wm",45);nx()
  for _ in range(2):C.locator("[data-st=v_sono] button").nth(0).click()
  C.locator("[data-st=v_sit] button").nth(1).click();e("ativ","1.375");nx()
  e("ad_exp","nunca");e("ad_dias",3);e("ad_min",45);nx();e("ad_loc","gin");nx();e("ad_bar","nada");e("ad_conf",9);e("ad_cont","msg");nx()
  nx();print("valida consent:",C.inner_text("#errB"));assert "obrigatórias" in C.inner_text("#errB")
  C.click("[data-cs=dados] >> xpath=..");C.click("[data-cs=verdade] >> xpath=..");C.locator("details.fu").nth(1).locator("summary").click();C.click("[data-cs=fotos] >> xpath=..")
  C.locator("#sig").scroll_into_view_if_needed();C.wait_for_timeout(300);bx=C.locator("#sig").bounding_box();C.mouse.move(bx["x"]+30,bx["y"]+60);C.mouse.down();C.mouse.move(bx["x"]+250,bx["y"]+90,steps=8);C.mouse.up()
  C.screenshot(path="/tmp/cli5.png",full_page=True)
  C.click("#bNext");C.wait_for_timeout(2500);print("cliente:",C.inner_text("#app")[-120:].replace("\n"," "));C.screenshot(path="/tmp/cli6.png")
  assert "Marta" not in json.dumps(PRE);CIF=PRE[-1]["cifra"]
  C.goto("about:blank");C.goto(link.replace("http://localhost:8792/",BASE));C.wait_for_timeout(1200);print("reutilizar link:",C.inner_text("h1"))
  # ---- Luís recebe ----
  A.evaluate("document.querySelectorAll('.modal.on').forEach(m=>m.classList.remove('on'))");A.evaluate("sincronizar()");A.wait_for_timeout(3000)
  print("cartão:",A.inner_text("#preL")[:160].replace("\n"," "),"| PRE no servidor:",len(PRE))
  A.click("[data-pre='0']");A.wait_for_timeout(800)
  print("form:",A.evaluate("({nome:nome.value,nasc:nasc.value,f:sx_f.checked,tel:tel.value,obj:obj.value,q6:q6.checked,q1:q1.checked,fu1a:fu_1a.checked,cs:cs_dados.checked&&cs_verdade.checked,vsono:v_sono.value})"));assert A.input_value('#v_sono')=='6.5' and A.is_checked('#fu_1a') and A.input_value('#ad_conf')=='9' and A.is_checked('#cs_fotos') and A.is_hidden('#distMsg')
  # completa e guarda, depois partilha
  A.evaluate("(()=>{const s=(i,v)=>{const e=document.getElementById(i);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};s('peso','64');s('altura','165');s('cintura','78');s('p_tricipite','18');s('p_suprailiaca','16');s('p_coxa','24')})()");A.wait_for_timeout(500)
  A.click("#bSave");A.wait_for_timeout(1500);print("guardar:",A.inner_text("#msg"))
  A.click("#tCl");A.wait_for_timeout(400);A.locator("#hist .hMais summary").first.click();A.click("[data-sh]");A.wait_for_timeout(1500);rlink=A.input_value(".lnkT");print("relatório:",rlink[:60],"…",len(rlink))
  print("servidor vê a chave?",rlink.split('.')[-1] in json.dumps(PART))
  C.goto("about:blank");C.goto(rlink.replace("http://localhost:8792/",BASE));C.wait_for_timeout(1800);rel_h1=C.inner_text("h1");print("rel:",rel_h1);C.screenshot(path="/tmp/rel1.png",full_page=True)
  # revogar
  A.evaluate("document.querySelectorAll('.modal.on').forEach(m=>m.classList.remove('on'))");A.click("[data-rgpd='Marta Sousa']");A.click("[data-rg=rev]");A.wait_for_timeout(1200);print("revogar:",A.inner_text("#msg"))
  C.goto("about:blank");C.goto(rlink.replace("http://localhost:8792/",BASE));C.wait_for_timeout(1500);rev_h1=C.inner_text("h1");print("após revogar:",rev_h1)
  # lembrete
  A.evaluate("document.querySelectorAll('.modal.on').forEach(m=>m.classList.remove('on'))");A.click("[data-lemb]");A.wait_for_timeout(400);print("lembrete wa:",A.get_attribute("#lbWa","href")[:60]);A.locator("#setBox").screenshot(path="/tmp/lembrete.png")
  # v75: QR no início da avaliação: chega, avisa e, se já é cliente, completa com os dados fixos
  A.evaluate("document.querySelectorAll('.modal.on').forEach(m=>m.classList.remove('on'))");A.click("#tHj");A.wait_for_timeout(300);A.click("[data-hj=nova]");A.wait_for_timeout(500);A.fill("#nome","Marta");A.click("[data-fxc=qr]");A.wait_for_timeout(1200);assert A.locator("#setBox svg.qr").count()==1 and "À espera" in A.inner_text("#fxEs");A.click("#setBox [data-x]")
  PRE.append({'id':99,'cifra':CIF,'criado':datetime.datetime.now(datetime.timezone.utc).isoformat()});A.wait_for_timeout(5500);assert "já respondeu" in A.inner_text("#setBox"),A.inner_text("#setBox");A.click("#setBox .pri");A.wait_for_timeout(1200)
  assert A.input_value("#nome")=="Marta Sousa" and A.input_value("#altura")=="165" and A.is_checked("#q6") and "Respondido pelo cliente" in A.inner_text("#fxQ") and not PRE
  print("ERRS",errs);assert not errs;assert "resultados" in rel_h1 and "indisponível" in rev_h1
finally: srv.kill()
