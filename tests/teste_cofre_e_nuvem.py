from playwright.sync_api import sync_playwright
import os
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
import subprocess,time,json,hashlib,base64,os,urllib.parse,datetime
srv=subprocess.Popen(["python3","-m","http.server","8789"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
URL="http://localhost:8789/index.html"
DB={}  # (id)->row
clock=[0]
def now():
    clock[0]+=1;return (datetime.datetime(2026,12,23,12,0,0)+datetime.timedelta(seconds=clock[0])).isoformat()+"Z"
def sb(route):
    req=route.request;u=urllib.parse.urlparse(req.url);q=urllib.parse.parse_qs(u.query)
    if u.path=='/auth/v1/user':return route.fulfill(status=200,content_type='application/json',body=json.dumps({'id':'u1','email':'luis.garraio@gmail.com'}))
    if u.path=='/auth/v1/token':return route.fulfill(status=200,content_type='application/json',body=json.dumps({'access_token':'AT2','refresh_token':'RT2','expires_in':3600,'user':{'id':'u1','email':'luis.garraio@gmail.com'}}))
    if u.path=='/rest/v1/registos':
        if req.method=='GET':
            rows=list(DB.values())
            if 'id' in q:rows=[r for r in rows if r['id']==q['id'][0][3:]]
            if 'tipo' in q:rows=[r for r in rows if r['tipo']==q['tipo'][0][3:]]
            if 'atualizado' in q:rows=[r for r in rows if r['atualizado']>q['atualizado'][0][3:]]
            rows.sort(key=lambda r:r['atualizado'])
            return route.fulfill(status=200,content_type='application/json',body=json.dumps(rows))
        if req.method=='POST':
            for r in json.loads(req.post_data):
                o=DB.get(r['id'],{'tipo':'avaliacao','cifra':'','apagado':False});o.update(r);o['atualizado']=now();DB[r['id']]=o
            return route.fulfill(status=201,body='')
    route.fulfill(status=404,body='{}')
NO=("agent-proxy","jsdelivr")
def ctx(b,extra=""):
    c=b.new_context(viewport={"width":1400,"height":900})
    c.add_init_script("try{window.__lpSBForcar=true;localStorage.setItem('lp-cockpit','0');localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-modo','full');"+extra+"}catch(e){}")
    c.route("https://muhrztjesbjvwcnhidcy.supabase.co/**",sb)
    return c
def pin(pg,code,enter=True):
    for k in code:pg.keyboard.press(k)
    if enter:pg.keyboard.press("Enter")
def novo_pin(pg,code):
    pin(pg,code);pg.wait_for_timeout(300);pin(pg,code);pg.wait_for_timeout(2500)
    rc=pg.inner_text("#gRec code");pg.click("#gRecOk");pg.wait_for_timeout(3200);return rc
def L(pg):return pg.evaluate("window.__lpList().map(x=>x.nome+'|'+x.data)")
try:
 with sync_playwright() as p:
  b=p.chromium.launch();errs=[]
  # ---------- A: aparelho com dados antigos em texto simples ----------
  cA=ctx(b,"if(!localStorage.getItem('lp-pin-v1')&&!localStorage.getItem('lp-cofre-v1'))localStorage.setItem('lp-avaliacoes-v1',JSON.stringify([{nome:'Ana Silva',data:'2026-11-01',reav:'2026-12-01',mg:28,peso:60,guardado:1},{nome:'Rui Costa',data:'2026-12-10',reav:'2026-12-28',mg:20,peso:80,guardado:2}]))")
  A=cA.new_page();A.on("pageerror",lambda e:errs.append("A:"+str(e)))
  A.goto(URL);A.wait_for_timeout(1500)
  rcA=novo_pin(A,"2580");print("A rec:",rcA)
  print("A lista:",L(A))
  st=A.evaluate("({plain:localStorage.getItem('lp-avaliacoes-v1'),cofre:!!localStorage.getItem('lp-cofre-v1'),res:localStorage.getItem('lp-resumo')})");print("A storage:",st)
  raw=A.evaluate("new Promise(r=>{const q=indexedDB.open('lp-cofre');q.onsuccess=()=>{const g=q.result.transaction('kv').objectStore('kv').get('lista');g.onsuccess=()=>r(String(g.result).slice(0,40))}})");assert "Ana" not in raw
  print("A IDB lista:",raw)
  # reload na mesma sessão
  A.reload();A.wait_for_timeout(2000);print("A após reload:",L(A))
  # bloquear e ver o ecrã de entrada
  A.evaluate("lpLock()");A.wait_for_timeout(1200);brief=A.inner_text("#gBrief");print("A brief bloqueado:",brief);print("nomes visíveis no bloqueio?", 'Ana' in brief or 'Rui' in brief, "| lista exposta:",L(A))
  pin(A,"2580",False);A.wait_for_timeout(3500);print("A após PIN:",L(A))
  # RGPD: exportar e apagar Ana
  A.click("#tCl");A.wait_for_timeout(400)
  A.click("[data-rgpd='Ana Silva']");A.wait_for_timeout(300);print("RGPD modal:",A.inner_text("#setBox .rgN")[:120])
  with A.expect_download() as dl:A.click("[data-rg=exp]")
  d=dl.value;pth=d.path();print("export:",d.suggested_filename,json.load(open(pth))['avaliacoes'][0]['nome'])
  A.click("[data-rg=del]");A.fill("#rgIn","ana");A.click("[data-rg=ok]");A.wait_for_timeout(600);print("A depois de apagar:",L(A))
  # nuvem: link mágico simulado
  A.goto("about:blank");A.goto(URL+"#access_token=AT1&refresh_token=RT1&expires_in=3600&token_type=bearer");A.wait_for_timeout(1500)
  print("hash limpo:",A.evaluate("location.hash"))
  A.wait_for_timeout(3000);print("DB após sync A:",sorted(DB.keys()),"| cifra legível?",any('Rui' in (r.get('cifra') or '') for r in DB.values()))
  # ---------- B: segundo aparelho ----------
  cB=ctx(b,"if(!localStorage.getItem('lp-pin-v1')&&!localStorage.getItem('lp-cofre-v1'))localStorage.setItem('lp-avaliacoes-v1',JSON.stringify([{nome:'Zé Gomes',data:'2026-10-10',reav:'2027-03-01',mg:18,peso:75,guardado:3}]))")
  B=cB.new_page();B.on("pageerror",lambda e:errs.append("B:"+str(e)))
  B.goto("about:blank");B.goto(URL+"#access_token=AT1&refresh_token=RT1&expires_in=3600");B.wait_for_timeout(1500)
  novo_pin(B,"1357");B.wait_for_timeout(2500)
  B.click("#bSet");B.click("[data-nuvem]");B.wait_for_timeout(400);print("B nuvem:",B.inner_text("#setBox")[:260].replace("\n"," "))
  B.fill("#sbRec","XXXX-0000");B.click("[data-sb=juntar]");B.wait_for_timeout(2500);print("B código errado ->",B.inner_text("#msg"))
  B.fill("#sbRec",rcA);B.click("[data-sb=juntar]");B.wait_for_timeout(5000)
  print("B lista após juntar:",sorted(L(B)))
  # A recebe o Zé
  A.evaluate("sincronizar()");A.wait_for_timeout(3000);print("A lista após sync:",sorted(L(A)))
  # B esquece PIN: recuperação com código do A
  B.evaluate("lpLock()");B.wait_for_timeout(800);B.click("#gForgot");B.fill("#gRecIn",rcA);B.click("#gRecGo");B.wait_for_timeout(2500)
  pin(B,"9999");B.wait_for_timeout(300);pin(B,"9999");B.wait_for_timeout(2500);B.click("#gRecOk");B.wait_for_timeout(3500);print("B após recuperar PIN:",sorted(L(B)))
  # apagar no B propaga ao A
  B.evaluate("document.querySelectorAll('.modal.on').forEach(m=>m.classList.remove('on'))");B.click("#tCl");B.wait_for_timeout(400);B.click("[data-rgpd='Zé Gomes']");B.click("[data-rg=del]");B.fill("#rgIn","zé");B.click("[data-rg=ok]");B.wait_for_timeout(5000);print("B após apagar:",sorted(L(B)))
  A.evaluate("sincronizar()");A.wait_for_timeout(2500);assert sorted(L(A))==["Rui Costa|2026-12-10"]
  print("A após apagar no B:",sorted(L(A)))
  # registo de acessos
  A.evaluate("document.querySelectorAll('.modal.on').forEach(m=>m.classList.remove('on'))");A.click("#bSet");A.click("[data-acessos]");A.wait_for_timeout(500);print("acessos:",A.inner_text(".acT")[:300].replace("\n"," | "))
  A.screenshot(path="/tmp/acessos.png")
  print("ERRS",errs);assert not errs
finally: srv.kill()
