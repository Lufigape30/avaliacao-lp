"""v52: agachamento em vídeo feito em casa pelo cliente, do link até à avaliação no PC (servidor e detetor simulados)."""
from playwright.sync_api import sync_playwright
import os,subprocess,time,json,urllib.parse,datetime
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
srv=subprocess.Popen(["python3","-m","http.server","8824"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
BASE="http://localhost:8824/";SBU="https://muhrztjesbjvwcnhidcy.supabase.co/**";CONV={};PRE=[];DB={};clk=[0]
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
RAIZ=os.path.dirname(DOCS);GEN=open(os.path.join(RAIZ,"tests","js","ohs_sintetico.js"),encoding="utf-8").read()
GEN=GEN[GEN.index("const P=(x,y"):GEN.index("function correr(")]
FAKE="""(()=>{const W=720,H=1280;@@GEN@@
 window.__frente=frente;window.__lado=lado;let cb=null,t0=performance.now();window.__ohsOpt={valgoE:28,valgo:4};
 window.__ohsPose={setOptions(){},reset(){},onResults(f){cb=f},async send(){const t=(performance.now()-t0)/1000,ciclo=3.6,k=t-2,q=k<0?0:(k%ciclo)<3?Math.sin(Math.PI*(k%ciclo)/3)**2:0;
   const v=window.__vista||'frente',lm=v==='frente'?frente(q,window.__ohsOpt):lado(q,{tronco:24});await new Promise(r=>setTimeout(r,16));cb&&cb({poseLandmarks:lm});},__reset(){t0=performance.now()}}})()""".replace("@@GEN@@",GEN)
try:
 with sync_playwright() as p:
  b=p.chromium.launch(args=["--use-fake-device-for-media-stream","--use-fake-ui-for-media-stream"]);errs=[]
  cA=b.new_context(viewport={"width":1280,"height":860});cA.add_init_script("try{localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-modo','full');localStorage.setItem('lp-cockpit','0')}catch(e){}");cA.route(SBU,sb)
  A=cA.new_page();A.on("pageerror",lambda e:errs.append("A:"+str(e)));A.goto(BASE+"index.html#access_token=AT&refresh_token=RT&expires_in=3600");A.wait_for_timeout(1500)
  for _ in range(2):
    for k in "258036":A.keyboard.press(k)
    A.keyboard.press("Enter");A.wait_for_timeout(400)
  A.wait_for_timeout(2500);A.click("#gRecOk");A.wait_for_timeout(4000)
  fecha=lambda:A.evaluate("document.querySelectorAll('.modal.on').forEach(m=>m.classList.remove('on'))")
  hoje=datetime.date.today()
  A.evaluate("""(d)=>{const r=registo();const x=Object.assign(JSON.parse(JSON.stringify(r)),{nome:'Rita Gomes',sexo:'f',nasc:'1990-03-03',data:d,peso:60,altura:164,tel:'912000222',cons:{dados:true,verdade:true,fotos:true},consPC:true});__lpList().push(x);view('cli')}""",str(hoje-datetime.timedelta(days=60)))
  A.click("#tCl");A.wait_for_timeout(300);A.click("#bDist");A.fill("#dvNome","Rita Gomes");A.wait_for_timeout(150);assert A.input_value("#dvModo")=="curta"
  A.click("#dvOk");A.wait_for_timeout(1500);l=A.input_value(".lnkT");fecha()
  c=b.new_context(viewport={"width":390,"height":844},has_touch=True,is_mobile=True,permissions=["camera"]);c.route(SBU,sb);C=c.new_page();C.on("pageerror",lambda e:errs.append("C:"+str(e)));C.goto(l);C.wait_for_timeout(900)
  nxt(C)
  for i in range(7):esc(C,f'pq{i}','0')
  nxt(C);nxt(C);esc(C,'ad_dor','nada');nxt(C);C.fill("#peso","59,5");nxt(C);C.click("#okT >> xpath=..");nxt(C)
  for _ in range(4):
    h=C.inner_text("h2");
    if "Agachamento em vídeo" in h:break
    C.click("[data-salta]");C.wait_for_timeout(300)
  assert "Agachamento em vídeo" in C.inner_text("h2"),C.inner_text("#app");aud(C,'oh0');assert C.inner_text("#bNext")=="Continuar sem este teste"
  C.evaluate(FAKE);C.evaluate("window.OHS.carregarPose=async()=>window.__ohsPose");C.click("#ohsGo");C.wait_for_timeout(400);assert "3 passos" in C.inner_text("#ohsV")
  C.evaluate("window.__ohsPose.__reset()");C.click("#ohGo")
  for i in range(80):
    C.wait_for_timeout(500)
    if "De lado" in C.inner_text("#ohF"):break
  C.evaluate("window.__vista='lado';window.__ohsPose.__reset()")
  for i in range(80):
    C.wait_for_timeout(500)
    if C.query_selector("#ohOk"):break
  t=C.inner_text("#ohsV");assert "Feito, obrigado" in t and "Joelhos" not in t,t;C.screenshot(path="/tmp/oh_casa_fim.png");C.click("#ohOk");C.wait_for_timeout(400)
  assert "5 agachamentos de frente e 5 de lado" in C.inner_text("#app"),C.inner_text("#app");aud(C,'oh1')
  C.reload();C.wait_for_timeout(1200);assert "5 agachamentos de frente" in C.inner_text("#app"),"rascunho guarda o resultado"
  nxt(C);assert "Fotos" in C.inner_text("h2");nxt(C);t=C.inner_text("#app");assert "Agachamento em vídeo" in t and "5 + 5" in t,t;C.click("#bNext");C.wait_for_timeout(2000);assert "Obrigado" in C.inner_text("h1")
  A.evaluate("sincronizar()");A.wait_for_timeout(3000);A.click("#tCl");A.wait_for_timeout(500);A.click("[data-pre='0']");A.wait_for_timeout(1500)
  o=A.evaluate("registo().ohs");assert o and o['casa'] and o['reps']['frente']==5 and o['imgs']['frente']['src'] is None and o['imgs']['frente']['lm'],str(o)[:300]
  A.evaluate("secAtiva('testes')");A.wait_for_timeout(300);t=A.inner_text("#ohsW");assert "Feito em casa pelo cliente" in t and "Joelhos para dentro" in t,t
  print("ERRS",errs);assert not errs
  print("ok")
finally: srv.kill()
