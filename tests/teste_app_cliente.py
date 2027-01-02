"""v76: app do cliente: dar acesso → PIN → evolução → perguntas e remarcação → chega ao treinador; o que está desligado não sai; retirar acesso apaga; PIN errado; sem internet; teste."""
from playwright.sync_api import sync_playwright
import os,subprocess,time,json,urllib.parse,datetime,hashlib
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
srv=subprocess.Popen(["python3","-m","http.server","8876"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
import itertools;NID=itertools.count(100);BASE="http://localhost:8876/";SBU="https://muhrztjesbjvwcnhidcy.supabase.co/**";CLI={};PRE=[];DB={};clk=[0];OFF=[False];HOJE=datetime.date.today();D=lambda n:(HOJE+datetime.timedelta(days=n)).isoformat()
now=lambda:datetime.datetime.now(datetime.UTC).isoformat()[:19]+'Z'
def J(r,o,st=200):r.fulfill(status=st,content_type='application/json',body=json.dumps(o))
def sb(route):
    q=route.request;u=urllib.parse.urlparse(q.url);P=u.path;qs=urllib.parse.parse_qs(u.query);b=json.loads(q.post_data) if q.post_data else None
    H=lambda t:hashlib.sha256(t.encode()).hexdigest()
    if P=='/auth/v1/user':return J(route,{'id':'u1','email':'treinador@example.com'})
    if '/rpc/cli_' in P and OFF[0]:return route.abort()
    if P.endswith('/cli_ler'):
        c=CLI.get(H(b['t']))
        if c and b['modo']!='ver':c['visto']=now();c['aparelhos']+=b['modo']=='novo'
        return J(route,c and {'cifra':c['cifra'],'pub':c['pub'],'atualizado':c['atualizado']})
    if P.endswith('/cli_enviar'):
        if H(b['t']) not in CLI:return J(route,False)
        PRE.append({'id':next(NID),'cifra':b['c'],'criado':now()});return J(route,True)
    if P=='/rest/v1/cli_acessos':
        i=qs.get('h',['eq.'])[0][3:]
        if q.method=='POST':
            for r in b:CLI[r['h']]={'visto':None,'aparelhos':0,'criado':'2026-12-31T07:00:00Z','atualizado':'2026-12-31T07:00:00Z',**r}
            return route.fulfill(status=201,body='')
        if q.method=='PATCH':CLI[i].update(b);return route.fulfill(status=204,body='')
        if q.method=='DELETE':CLI.pop(i,None);return route.fulfill(status=204,body='')
        return J(route,list(CLI.values()))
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
        for r in b:clk[0]+=1;o=DB.get(r['id'],{'tipo':'avaliacao','cifra':'','apagado':False});o.update(r);o['atualizado']=f"2026-12-31T00:{clk[0]//60:02d}:{clk[0]%60:02d}Z";DB[r['id']]=o
        return route.fulfill(status=201,body='')
    route.fulfill(status=404,body='{}')
def pin(C,s):
    for k in s:C.click(f".kp [data-n='{k}']")
    C.wait_for_timeout(1100)
GL=["--use-gl=swiftshader","--enable-webgl","--ignore-gpu-blocklist"];NM="Cliente Exemplo"
try:
 with sync_playwright() as p:
  b=p.chromium.launch(args=GL);errs=[]
  c=b.new_context(viewport={"width":1280,"height":860});c.add_init_script("try{localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-modo','full')}catch(e){}");c.route(SBU,sb)
  A=c.new_page();A.on("pageerror",lambda e:errs.append("A:"+str(e)))
  A.goto(BASE+"index.html#access_token=AT&refresh_token=RT&expires_in=3600");A.wait_for_timeout(1500)
  for _ in range(2):
    for k in "258036":A.keyboard.press(k)
    A.keyboard.press("Enter");A.wait_for_timeout(400)
  A.wait_for_timeout(2500);A.click("#gRecOk");A.wait_for_timeout(3500)
  A.evaluate("""([a,b2,c,nm])=>{const r=registo(),L=__lpList(),mk=(d,o,q)=>Object.assign(JSON.parse(JSON.stringify(r)),{id:'x'+d,nome:nm,sexo:'f',nasc:'1990-05-04',altura:165,obj:'Perda de gordura',data:d,consPC:true,cons:{dados:true,verdade:true}},o,{campos:Object.assign({},r.campos,q)});
   L.push(mk(a,{peso:72.4,mg:34,cintura:88,anca:106,met:'jp3',mm:47.7},{peso:'72.4',alt:'165',cintura:'88',anca:'106',t_grip:'24'}));L.push(mk(b2,{peso:70.6,mg:30,cintura:82,anca:102,met:'jp3',mm:49.4,reav:c,agendada:c,meta:{hab:'Caminhar 20 minutos, 5 dias por semana'}},{peso:'70.6',alt:'165',cintura:'82',anca:'102',t_grip:'30'}))}""",[D(-86),D(-2),D(1),NM])
  A.click("#tCl");A.wait_for_timeout(700);A.locator(f"#hist [data-ficha='{NM}']").first.click();A.wait_for_timeout(1200)
  A.click(".fiTop .fiMais");A.click("[data-fm-cli]");A.wait_for_timeout(500);assert A.locator("[data-cv]").count()==6
  A.locator("[data-cv=peso]").uncheck();A.locator("#setBox").screenshot(path="/tmp/k_dar.png")
  A.click("[data-cl=dar]");A.wait_for_timeout(1800);link=A.input_value(".lnkT");A.locator("#setBox").screenshot(path="/tmp/k_link.png");assert "/cliente/#k=" in link and len(CLI)==1,link
  raw=json.dumps(CLI);assert "Exemplo" not in raw and link.split('=')[1].split('.')[0] not in raw,"o servidor não pode ver nomes nem o código"
  S=A.evaluate("__lpCli.retrato('cliente exemplo')");t=json.dumps(S);assert '"mg"' not in t and '"mm"' not in t and '70.6' not in t,"peso desligado não pode sair: "+t[:600]
  assert S['dest']=={'t':'A tua cintura','v':-6,'u':'cm'},S['dest'];assert len(S['corpo'])==2
  cC=b.new_context(viewport={"width":390,"height":844},has_touch=True,is_mobile=True,device_scale_factor=2);cC.route(SBU,sb);C=cC.new_page();C.on("pageerror",lambda e:errs.append("C:"+str(e)));C.on("console",lambda m:m.type=="error" and "ERR_FAILED" not in m.text and errs.append("C:"+m.text[:200]))
  C.goto(link);C.wait_for_timeout(1500);C.screenshot(path="/tmp/k1.png");C.click("#bC");pin(C,"1234");assert "fácil" in C.inner_text("#kS");pin(C,"2580");pin(C,"2581");assert "iguais" in C.inner_text("#kS");pin(C,"2580");pin(C,"2580")
  C.wait_for_timeout(3000);C.screenshot(path="/tmp/k2.png");T=C.inner_text("#app");assert "Olá, Cliente" in T and "−6" in T,T
  assert C.locator("#cv").count()==1,"a figura 3D do cliente desenha"
  ls=C.evaluate("localStorage.getItem('lp-cli')");assert "Exemplo" not in ls and link.split('=')[1].split('.')[1] not in ls;assert "#k=" not in C.url
  C.click(".nav [data-v=evo]");C.wait_for_timeout(1500);T=C.inner_text("#app");assert "Cintura" in T and "Peso" not in T and "Massa gorda" not in T,T
  C.fill("#rg","0");C.wait_for_timeout(300);C.click("[data-m=cintura]");C.wait_for_timeout(300);assert C.locator(".m svg").count()==1
  C.click(".nav [data-v=dados]");C.wait_for_timeout(700);C.screenshot(path="/tmp/k4.png");assert not C.evaluate("document.documentElement.scrollWidth>innerWidth")
  C.click(".nav [data-v=hoje]");C.wait_for_timeout(500)
  # preparar a avaliação e hábito com um toque
  T=C.inner_text("#app");assert "É amanhã." in T and "3 horas antes" in T.lower() or "3 HORAS" in T,T
  assert C.locator("[data-hb]").count()==7;assert "de 7" in C.inner_text("#qC"),"sem registos, a pergunta do hábito fica"
  for i in (6,5,3):C.locator("[data-hb]").nth(i).click()
  C.locator("[data-hb]").nth(3).click();C.locator("[data-hb]").nth(2).click();assert "3 dias nos últimos 7 · combinámos 5" in C.inner_text("#hbT"),C.inner_text("#hbT")
  C.screenshot(path="/tmp/k6.png",full_page=True);C.wait_for_timeout(3300);assert len(PRE)==1 and "hbP" not in C.evaluate("localStorage.getItem('lp-cli')") and "Caminhar" not in C.evaluate("localStorage.getItem('lp-cli')")
  A.keyboard.press("Escape");A.evaluate("__lpCli.receber()");A.wait_for_timeout(1500);assert not PRE;z=[q for q in A.evaluate("__lpV.ler('entre')")["cli"] if q.get("hd")][0];assert sum(z["hd"].values())==3,z["hd"]
  for n in (4,3,2,2):C.click(f"[data-q='{n}']");C.wait_for_timeout(330)
  assert "confiante" in C.inner_text("#qC"),"com registos, o hábito não se volta a perguntar"
  C.click("[data-q='8']");C.wait_for_timeout(330);C.fill("#qN","Dormi pouco");C.fill("#qD","Joelho direito");C.screenshot(path="/tmp/k5.png");C.click("#qE");C.wait_for_timeout(1000);assert "já recebeu" in C.inner_text("#app") and len(PRE)==1
  assert "Joelho" not in json.dumps(PRE)
  A.keyboard.press("Escape");cp=[dict(x) for x in PRE];A.evaluate("Promise.all([__lpCli.receber(),__lpCli.receber()])");A.wait_for_timeout(1500);assert not PRE
  PRE.extend(cp);A.evaluate("__lpCli.receber()");A.wait_for_timeout(1200);assert not PRE # apagar falhou à primeira: volta a chegar e não duplica
  R=A.evaluate("__lpV.ler('entre')")["resp"];assert len(R)==1 and R[0]["nome"]==NM and R[0]["dorTxt"]=="Joelho direito" and R[0]["conf"]==8 and R[0]["hab"]==2,R
  A.evaluate("document.getElementById('ficha')&&history.back()");A.wait_for_timeout(700);A.locator(f"#hist [data-ficha='{NM}']").first.click();A.wait_for_timeout(1200);assert "3 dias nos últimos 7" in A.inner_text(".cliHb");A.locator("#fiPul").screenshot(path="/tmp/k_fi.png")
  h=list(CLI)[0];an=CLI[h]["cifra"];A.evaluate("n=>__lpCli.abrir(n)",NM);A.wait_for_timeout(900);assert "Abriu" in A.inner_text("#cliE"),A.inner_text("#cliE");A.locator("#setBox").screenshot(path="/tmp/k_gerir.png")
  A.locator("[data-cv=peso]").check();A.wait_for_timeout(2500);assert CLI[h]["cifra"]!=an,"não republicou"
  C.reload();C.wait_for_timeout(900);assert "Cliente" not in C.inner_text("#app"),"nome antes do PIN";pin(C,"1111");assert "PIN errado" in C.inner_text("#kS");pin(C,"2580");C.wait_for_timeout(1200)
  C.click(".nav [data-v=evo]");C.wait_for_timeout(600);assert "Peso" in C.inner_text("#app")
  OFF[0]=True;C.reload();C.wait_for_timeout(600);pin(C,"2580");C.wait_for_timeout(800);assert "Sem internet" in C.inner_text("#app") and "Olá, Cliente" in C.inner_text("#app");OFF[0]=False
  ap=CLI[h]["aparelhos"];cV=b.new_context(viewport={"width":390,"height":844});cV.route(SBU,sb);V=cV.new_page();V.goto(link+".ver");V.wait_for_timeout(1500);assert "Pré-visualização" in V.inner_text("#app") and V.evaluate("localStorage.getItem('lp-cli')") is None and CLI[h]["aparelhos"]==ap==1
  A.click("[data-cl=tirar]");A.click("[data-cl=tirar]");A.wait_for_timeout(1500);assert not CLI
  C.reload();C.wait_for_timeout(600);pin(C,"2580");C.wait_for_timeout(1000);assert "terminou" in C.inner_text("#app") and C.evaluate("localStorage.getItem('lp-cli')") is None
  A.evaluate("document.getElementById('setModal').classList.remove('on')");A.evaluate("__lpCli.quem()");A.wait_for_timeout(600);A.fill("#cliTel","12");A.click("[data-cl=tel]");A.wait_for_timeout(300);A.fill("#cliTel","910 000 000");A.click("[data-cl=tel]");A.wait_for_timeout(700);A.locator("#setBox").screenshot(path="/tmp/k_lista.png");A.click("[data-cl=teste]");A.wait_for_timeout(1800);lt=A.input_value(".lnkT");assert list(CLI.values())[0]["teste"] is True
  n0=A.evaluate("__lpList().length");cT=b.new_context(viewport={"width":390,"height":844},has_touch=True,is_mobile=True,device_scale_factor=2);cT.route(SBU,sb);C=cT.new_page();C.on("pageerror",lambda e:errs.append("T:"+str(e)));C.goto(lt);C.wait_for_timeout(1200);C.click("#bC");pin(C,"2580");pin(C,"2580");C.wait_for_timeout(3000)
  C.screenshot(path="/tmp/t1.png",full_page=True);assert C.get_attribute(".wz","href")=="https://wa.me/351910000000"
  with C.expect_download() as dl:C.click("[data-cal]")
  ics=open(dl.value.path()).read();assert "BEGIN:VALARM" in ics and "SUMMARY:Treino com o Luís" in ics and "DTSTART:"+D(1).replace("-","")+"T" in ics,ics
  C.evaluate("Object.defineProperty(navigator,'userAgent',{value:'Android'});window.open=u=>{window.__u=u}");C.click("[data-cal]");assert "calendar.google.com" in C.evaluate("__u") and "Marta" not in C.evaluate("__u")
  C.click("[data-rm]");C.fill("#rN","Sábado de manhã");C.screenshot(path="/tmp/t2.png");C.click("#dg [data-i='1']");C.wait_for_timeout(900);C.click(".nav [data-v=evo]");C.wait_for_timeout(2500);C.click("[data-m=cintura]");C.wait_for_timeout(500);C.screenshot(path="/tmp/t3.png",full_page=True)
  A.evaluate("__lpCli.receber()");A.wait_for_timeout(1500);A.keyboard.press("Escape");A.go_back();A.wait_for_timeout(500);A.click("#bNotif",timeout=8000);A.wait_for_timeout(400);N=A.inner_text("#ntP");assert "remarcar" in N and "Sábado de manhã" in N,N
  assert A.evaluate("__lpList().length")==n0
  C.reload();C.wait_for_timeout(500)
  for _ in range(8):pin(C,"9090")
  assert "oito tentativas" in C.inner_text("#app") and C.evaluate("localStorage.getItem('lp-cli')") is None
  cI=b.new_context(viewport={"width":390,"height":844},user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1");cI.route(SBU,sb);I=cI.new_page();I.goto(lt);I.wait_for_timeout(1300);I.screenshot(path="/tmp/k_ios.png");assert "Adicionar ao ecrã principal" in I.inner_text("#app") and I.locator("link[rel=manifest]").count()==0 and "#k=" in I.url
  assert not errs,errs;print("app do cliente ok")
finally:srv.kill()
