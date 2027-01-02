"""v53: Sala PT: clientes pessoais e externos, pacotes, sessões, agenda, alertas, importar e exportar Excel (servidor simulado)."""
from playwright.sync_api import sync_playwright
import os,subprocess,time,json,urllib.parse,datetime
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
srv=subprocess.Popen(["python3","-m","http.server","8826"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
BASE="http://localhost:8826/";SBU="https://muhrztjesbjvwcnhidcy.supabase.co/**";CONV={};PRE=[];DB={};clk=[0]
def J(r,o,st=200):r.fulfill(status=st,content_type='application/json',body=json.dumps(o))
def sb(route):
    q=route.request;u=urllib.parse.urlparse(q.url);P=u.path;qs=urllib.parse.parse_qs(u.query);b=json.loads(q.post_data) if q.post_data else None
    if P=='/auth/v1/user':return J(route,{'id':'u1','email':'luis.garraio@gmail.com'})
    if P.endswith('/ler_convite'):c=CONV.get(b['t']);return J(route,None if not c or c['usado'] else {'pub':c['pub'],'info':c['info'],'expira':c['expira']})
    if P.endswith('/entregar_pre'):
        c=CONV.get(b['t'])
        if not c or c['usado']:return J(route,False)
        assert len(b['c'])<4000000;c['usado']=True;PRE.append({'id':len(PRE)+1,'cifra':b['c'],'criado':datetime.datetime.now().isoformat()+'Z'});return J(route,True)
    if P=='/rest/v1/convites':
        for r in b:r['usado']=False;CONV[r['token']]=r
        return route.fulfill(status=201,body='')
    if P=='/rest/v1/pre_respostas':
        if q.method=='GET':return J(route,PRE)
        i=int(qs['id'][0][3:]);PRE[:]=[x for x in PRE if x['id']!=i];return route.fulfill(status=204,body='')
    if P=='/rest/v1/registos':
        if q.method=='GET':
            R=list(DB.values())
            if 'id' in qs:R=[r for r in R if r['id']==qs['id'][0][3:]]
            if 'tipo' in qs:R=[r for r in R if r['tipo']==qs['tipo'][0][3:]]
            if 'atualizado' in qs:R=[r for r in R if r['atualizado']>qs['atualizado'][0][3:]]
            return J(route,R)
        for r in b:clk[0]+=1;o=DB.get(r['id'],{'tipo':'avaliacao','cifra':'','apagado':False});o.update(r);o['atualizado']=f"2026-12-25T00:00:{clk[0]:02d}Z";DB[r['id']]=o
        return route.fulfill(status=201,body='')
    route.fulfill(status=404,body='{}')
M="""()=>{const v=[...document.querySelectorAll('#app *')].filter(e=>e.offsetParent&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&!e.closest('.top'));
 const a=[...document.querySelectorAll('.chips label,#app button,#app summary,#app .ck,#app input:not([type=radio]):not([type=checkbox]):not([type=hidden]):not([type=file]),#app select,.esc label,#bar button')].filter(e=>e.offsetParent&&e.id!=='sigL');
 return {font:Math.min(...v.map(e=>parseFloat(getComputedStyle(e).fontSize))),n:a.length,peq:a.filter(e=>{const r=e.getBoundingClientRect();return r.height<43.5||r.width<34}).map(e=>e.textContent.slice(0,25)||e.id),lado:document.documentElement.scrollWidth>innerWidth,ecras:+(document.documentElement.scrollHeight/innerHeight).toFixed(1)}}"""
AUD=[]
def aud(C,n):
    C.wait_for_timeout(120);m=C.evaluate(M);AUD.append((n,m));C.screenshot(path=f"/tmp/d_{n}.png",full_page=True);assert not m['lado'],n;assert m['font']>=13.9,(n,m);assert not m['peq'],(n,m)
def esc(C,n,v):C.locator(f"input[name='{n}'][value='{v}'] >> xpath=..").click()
def nxt(C):C.click("#bNext");C.wait_for_timeout(250)
def falta(C,t):nxt(C);assert t in C.inner_text("#errB"),C.inner_text("#errB")
def assina(C):
    C.locator("#sig").scroll_into_view_if_needed();C.wait_for_timeout(200);b=C.locator("#sig").bounding_box();C.mouse.move(b["x"]+30,b["y"]+60);C.mouse.down();C.mouse.move(b["x"]+200,b["y"]+90,steps=8);C.mouse.up()
import openpyxl
try:
 wb=openpyxl.Workbook();ws=wb.active;ws.append(["Nome","Ginásio","Sessões","Feitas","Validade","Telemóvel"])
 ws.append(["Joana Matos","Fitness Factory Torres Vedras",12,9,"31/01/2027","913000111"]);ws.append(["Rui Costa","Pessoal",8,2,"",""]);ws.append(["Sofia Reis","",10,0,"",""]);wb.save("/tmp/pt_import.xlsx")
 with sync_playwright() as p:
  b=p.chromium.launch();errs=[]
  def login(vw):
    cA=b.new_context(viewport={"width":vw[0],"height":vw[1]},accept_downloads=True);cA.add_init_script("try{localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-modo','full');localStorage.setItem('lp-cockpit','0')}catch(e){}");cA.route(SBU,sb)
    A=cA.new_page();A.on("pageerror",lambda e:errs.append("A:"+str(e)));A.goto(BASE+"index.html#access_token=AT&refresh_token=RT&expires_in=3600");A.wait_for_timeout(1500)
    for _ in range(2):
      for k in "258036":A.keyboard.press(k)
      A.keyboard.press("Enter");A.wait_for_timeout(400)
    A.wait_for_timeout(2500)
    if A.query_selector("#gRecOk"):A.click("#gRecOk");A.wait_for_timeout(3500)
    return cA,A
  cA,A=login((1280,860));fecha=lambda:A.evaluate("document.querySelectorAll('.modal.on').forEach(m=>m.classList.remove('on'))")
  hoje=datetime.date.today()
  A.evaluate("""(d)=>{const r=registo();const x=Object.assign(JSON.parse(JSON.stringify(r)),{nome:'Sofia Reis',sexo:'f',nasc:'1988-05-10',data:d,peso:64,altura:166,tel:'912000111',cons:{dados:true,verdade:true},consPC:true});delete x.reav;delete x.agendada;__lpList().push(x)}""",str(hoje-datetime.timedelta(days=70)))
  (A.click("#tCl"),A.click("#tPT"));A.wait_for_timeout(500);assert "Começa a tua Sala PT" in A.inner_text("#vPT");A.screenshot(path="/tmp/pt0.png")
  A.click("#vPT [data-pt=novo]");A.wait_for_timeout(300);A.fill("#pnN","Sofia Reis");A.fill("#pnS","10");A.click("#ptOk");A.wait_for_timeout(500)
  t=A.inner_text("#setBox");assert "Reavaliação em atraso" in t and "10 por usar" in t,t
  DS=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];w1=((hoje+datetime.timedelta(days=1)).weekday()+1)%7;w2=(w1+2)%7  # um dos dias é amanhã: o aviso "Amanhã" não depende do dia da semana em que o teste corre
  A.select_option("#ptHw",str(w1));A.fill("#ptHh","19:00");A.click("[data-pt='ho+']");A.wait_for_timeout(300);A.select_option("#ptHw",str(w2));A.fill("#ptHh","19:00");A.click("[data-pt='ho+']");A.wait_for_timeout(300)
  assert f"{DS[w1]} 19:00" in A.inner_text("#setBox") and f"{DS[w2]} 19:00" in A.inner_text("#setBox");A.click("#setBox [data-pt=gerar]");A.wait_for_timeout(400)
  n=A.evaluate("__lpPT.L()[0].sessoes.length");assert 7<=n<=10,n
  A.screenshot(path="/tmp/pt_det.png");A.click("#setBox [data-pt=tab][data-v=ses]");A.wait_for_timeout(300);A.screenshot(path="/tmp/pt_ses.png");A.evaluate("document.querySelector(\"#setBox [data-pt='ses+']\").click()");A.wait_for_timeout(200);A.fill("#psD",str(hoje));A.fill("#psH","07:30");A.click("#ptOk");A.wait_for_timeout(400);fecha()
  A.evaluate("view('pt')");A.wait_for_timeout(300);assert A.inner_text("#tPTN")!="",A.inner_text("#tPTN")
  A.click(".ptDy.hj [data-pt=est][data-v=feita]");A.wait_for_timeout(400);k=A.evaluate("__lpPT.pacote(__lpPT.L()[0])");assert k['usadas']==1 and k['rest']==9,k
  # externo
  A.screenshot(path="/tmp/pt_b4.png");print(A.evaluate("[...document.querySelectorAll('.modal.on,#ohsV,#ficha:not([hidden])')].map(e=>e.id)"));A.click("#vPT [data-pt=novo]");A.wait_for_timeout(300);A.fill("#pnN","Carlos Dias");A.select_option("#pnM","externo");A.fill("#pnLo","Fitness Factory Torres Vedras");A.fill("#pnS","8");A.click("#ptOk");A.wait_for_timeout(400)
  assert "SALA PT · Fitness Factory Torres Vedras" in A.inner_text("#setBox").upper().replace("SALA PT · FITNESS FACTORY TORRES VEDRAS","SALA PT · Fitness Factory Torres Vedras") or "FITNESS FACTORY" in A.inner_text("#setBox").upper();fecha()
  A.evaluate("view('pt')");A.wait_for_timeout(300);t=A.inner_text("#vPT");assert "Fitness Factory Torres Vedras" in t and "Precisa de atenção" in t,t
  A.click("#vPT [data-pt=fil][data-v='Fitness Factory Torres Vedras']");A.wait_for_timeout(200);assert "Carlos Dias" in A.inner_text(".ptLi") and "Sofia" not in A.inner_text(".ptLi")
  A.click("#vPT [data-pt=fil][data-v=todos]");A.wait_for_timeout(200)
  # importar Excel
  with A.expect_file_chooser() as fc:A.click("#vPT [data-pt=imp]")
  fc.value.set_files("/tmp/pt_import.xlsx");A.wait_for_timeout(1500);t=A.inner_text("#setBox");assert "Importar 3 clientes" in t and "já está na Sala PT" in t and "9 de 12" in t,t;A.screenshot(path="/tmp/pt_imp.png");A.click("#ptOk");A.wait_for_timeout(600)
  L=A.evaluate("__lpPT.L().map(p=>[p.nome,p.modo,p.local,(__lpPT.pacote(p)||{}).rest])");print(L);assert ["Joana Matos","externo","Fitness Factory Torres Vedras",3] in L and len(L)==4,L
  A.wait_for_timeout(300);A.screenshot(path="/tmp/pt1.png",full_page=True)
  # v53.1: KPI filtra, ações diretas na atenção, painel de pacotes
  A.click("#vPT .ptK [data-v=aval]");A.wait_for_timeout(300);assert A.locator("#vPT .ptFi button.on").inner_text()=="Avaliações";assert A.locator("#vPT .ptCa").count()==4
  A.click("#vPT .ptFi [data-v=todos]");A.wait_for_timeout(200)
  A.click("#vPT .ptAI:has-text('Carlos Dias') [data-pt='ses+k']");A.wait_for_timeout(300);assert A.locator("#psK").count()==0;A.fill("#psD",str(hoje+datetime.timedelta(days=2)));A.click("#ptOk");A.wait_for_timeout(400)
  assert not A.evaluate("document.getElementById('setModal').classList.contains('on')");c=A.evaluate("__lpPT.L().find(p=>p.nome==='Carlos Dias').sessoes.length");assert c==1,c
  A.click("#vPT .ptPR:has-text('Joana Matos')");A.wait_for_timeout(300);assert "Pacote 12 sessões" in A.inner_text("#setBox") and A.locator("#setBox .ptTb button.on").inner_text()=="Pacotes";fecha()
  # exportar
  with A.expect_download(timeout=20000) as d:A.click("#vPT [data-pt=exp]")
  d.value.save_as("/tmp/pt_exp.xlsx");x=openpyxl.load_workbook("/tmp/pt_exp.xlsx");assert x.sheetnames==["Clientes PT","Sessões","Pacotes"] and x["Clientes PT"].max_row==5,x.sheetnames
  # esforço, falta conta, carga
  A.click("#vPT .ptCa >> text=Sofia Reis");A.wait_for_timeout(300);A.click("#setBox [data-pt=tab][data-v=ses]");A.wait_for_timeout(200)
  A.select_option("#setBox select[data-pt=rpe]","7");A.wait_for_timeout(300);s=A.evaluate("__lpPT.L()[0].sessoes.find(s=>s.estado==='feita')");assert s['rpe']==7
  A.click("#setBox [data-pt=tab][data-v=evo]");A.wait_for_timeout(200);h=A.inner_html("#setBox");assert "420 UA" in h,h[h.find("ptCh"):h.find("ptCh")+900];fecha()
  # marca PT na lista de clientes
  A.click("#tCl");A.wait_for_timeout(500);assert A.locator("#hist .ptTag").count()>=1
  A.wait_for_timeout(4500);assert '__entre' in DB,"Sala PT sincronizada com a nuvem"
  B=cA.new_page();B.on("pageerror",lambda e:errs.append("B:"+str(e)));B.set_viewport_size({"width":int(os.environ.get("PTW","390")),"height":844});A.close();B.goto(BASE+"index.html");B.wait_for_timeout(1500)
  for _ in range(2):
    for k in "258036":B.keyboard.press(k)
    B.keyboard.press("Enter");B.wait_for_timeout(400)
  B.wait_for_timeout(2500);(B.click("#tCl"),B.click("#tPT"));B.wait_for_timeout(900);assert len(B.evaluate("__lpPT.L()"))==4,B.evaluate("__lpPT.L().length");B.screenshot(path="/tmp/pt_tel.png",full_page=True)
  B.click("#bNotif");B.wait_for_timeout(300);t=B.inner_text("#ntP");assert "Sala PT" in t,t;B.screenshot(path="/tmp/pt_nt.png");cA.close()
  print("ERRS",errs);assert not errs
  print("ok")
finally: srv.kill()
