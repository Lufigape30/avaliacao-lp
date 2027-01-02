"""v45: reavaliações à distância — etiqueta Online/Presencial, botão no painel e links para todos os online na altura (servidor simulado)."""
from playwright.sync_api import sync_playwright
import os,subprocess,time,json,urllib.parse,datetime
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
srv=subprocess.Popen(["python3","-m","http.server","8811"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
BASE="http://localhost:8811/";SBU="https://muhrztjesbjvwcnhidcy.supabase.co/**";CONV={};PRE=[];DB={};clk=[0]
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
try:
 with sync_playwright() as p:
  b=p.chromium.launch();errs=[]
  cA=b.new_context(viewport={"width":1280,"height":860});cA.add_init_script("try{localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-modo','full');localStorage.setItem('lp-cockpit','0')}catch(e){}");cA.route(SBU,sb)
  A=cA.new_page();A.on("pageerror",lambda e:errs.append("A:"+str(e)));A.goto(BASE+"index.html#access_token=AT&refresh_token=RT&expires_in=3600");A.wait_for_timeout(1500)
  for _ in range(2):
    for k in "258036":A.keyboard.press(k)
    A.keyboard.press("Enter");A.wait_for_timeout(400)
  A.wait_for_timeout(2500);A.click("#gRecOk");A.wait_for_timeout(4000)
  d=lambda n:(datetime.date.today()-datetime.timedelta(days=n)).isoformat()
  A.evaluate(f"""()=>{{const L=__lpList();L.push({{nome:'Ana Costa',data:'{d(70)}',nasc:'1990-01-01',sexo:'F',altura:165,tel:'912345678',dist:{{ids:['peso']}},campos:{{}}}},{{nome:'Bruno Lima',data:'{d(65)}',nasc:'1985-05-05',sexo:'M',altura:180,campos:{{}}}},{{nome:'Carla Reis',data:'{d(5)}',nasc:'1992-02-02',sexo:'F',altura:160,campos:{{}}}});view('cli')}}""");A.wait_for_timeout(1200)
  tag=lambda n:A.inner_text(f"#rv>div:has-text('{n}') .rvTag")
  assert tag('Ana Costa')=='Online' and tag('Bruno Lima')=='Presencial' and tag('Carla Reis')=='Presencial'
  # online: À distância vem primeiro e é o botão principal; presencial: Reavaliar continua principal
  bt=lambda n:A.evaluate(f"[...document.querySelectorAll('#rv>div')].find(d=>d.textContent.includes('{n}')).querySelectorAll('button:not(.rvTag)')").__len__()
  ordem=lambda n:A.evaluate(f"[...[...document.querySelectorAll('#rv>div')].find(d=>d.textContent.includes('{n}')).querySelectorAll('button:not(.rvTag)')].map(b=>b.textContent+(b.classList.contains('rvSec')?'(s)':''))")
  oa=ordem('Ana Costa');ob=ordem('Bruno Lima');assert oa.index('À distância')<oa.index('Reavaliar(s)'),oa;assert 'À distância(s)' in ob and 'Reavaliar' in ob,ob
  assert A.is_visible("#rvLote") and '1 cliente online' in A.inner_text("#rvLote"),A.inner_text("#rvLote")
  # muda o Bruno para online: fica guardado e entra no lote
  A.click("#rv>div:has-text('Bruno Lima') .rvTag");A.wait_for_timeout(800);assert tag('Bruno Lima')=='Online' and '2 clientes online' in A.inner_text("#rvLote")
  A.wait_for_timeout(4000);assert "__entre" in DB,list(DB)
  # botão À distância de um cliente abre o envio já com o nome e a versão curta
  A.click("#rv>div:has-text('Ana Costa') [data-dist-nome]");A.wait_for_timeout(300);assert A.input_value("#dvNome")=="Ana Costa" and A.input_value("#dvModo")=="curta";A.evaluate("document.querySelectorAll('.modal.on').forEach(m=>m.classList.remove('on'))")
  # lote: 2 clientes, 2 links curtos, WhatsApp com o número
  A.locator("#reavWrap").screenshot(path="/tmp/rl0.png");A.click("#rvLoteB");A.wait_for_timeout(400);assert A.locator(".rvLi input:checked").count()==2;A.screenshot(path="/tmp/rl1.png")
  n0=len(CONV);A.click("#rlOk");A.wait_for_timeout(2500);assert len(CONV)==n0+2,len(CONV);assert all(c['info']['tipo']=='dist' for c in list(CONV.values())[-2:])
  h=A.get_attribute(".rvLi:has-text('Ana Costa') [data-wa]","href");assert h.startswith("https://wa.me/351912345678?text=") and "%23dist%3D" in h,h
  assert "Sem telemóvel" in A.inner_text(".rvLi:has-text('Bruno Lima')");A.screenshot(path="/tmp/rl2.png")
  assert not errs,errs
  print("ok")
finally:srv.terminate()
