"""v46.1: código de recuperação perdido — criar código novo num aparelho ligado; recomeçar a nuvem a partir de um aparelho por ligar; os outros voltam a juntar-se sem perder nada."""
from playwright.sync_api import sync_playwright
import os
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
import subprocess,time,json,hashlib,base64,os,urllib.parse,datetime
srv=subprocess.Popen(["python3","-m","http.server","8815"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
URL="http://localhost:8815/index.html"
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
        if req.method=='DELETE' and q.get('owner',[''])[0]=='eq.u1':DB.clear();return route.fulfill(status=204,body='')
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
def nuvem(pg):
    pg.evaluate("document.querySelectorAll('.modal.on').forEach(m=>m.classList.remove('on'))");pg.click("#bSet");pg.click("[data-nuvem]");pg.wait_for_timeout(500)
def entra(pg,code,extra=""):
    pg.goto("about:blank");pg.goto(URL+"#access_token=AT1&refresh_token=RT1&expires_in=3600");pg.wait_for_timeout(1500);rc=novo_pin(pg,code);pg.wait_for_timeout(3000);return rc
try:
 with sync_playwright() as p:
  b=p.chromium.launch();errs=[]
  cA=ctx(b,"if(!localStorage.getItem('lp-pin-v1')&&!localStorage.getItem('lp-cofre-v1'))localStorage.setItem('lp-avaliacoes-v1',JSON.stringify([{nome:'Rui Costa',data:'2026-12-10',reav:'2026-12-28',mg:20,peso:80,guardado:2}]))")
  A=cA.new_page();A.on("pageerror",lambda e:errs.append("A:"+str(e)));rcA=entra(A,"258036");assert "__chave" in DB
  fp=json.loads(DB['__chave']['cifra'])['fp']
  # 1) A (ligado) cria código novo: o antigo deixa de valer, a chave dos dados é a mesma
  nuvem(A);A.click("[data-rc=novo]");A.wait_for_timeout(2500);rc2=A.inner_text("#rcCod");assert rc2!=rcA and len(rc2)==9
  assert A.is_disabled("#rcFim");A.check("#rcG");A.click("#rcFim");A.wait_for_timeout(400)
  c=json.loads(DB['__chave']['cifra']);assert c['fp']==fp
  # 2) B junta-se com o código novo; com o antigo já não
  cB=ctx(b,"if(!localStorage.getItem('lp-pin-v1')&&!localStorage.getItem('lp-cofre-v1'))localStorage.setItem('lp-avaliacoes-v1',JSON.stringify([{nome:'Zé Gomes',data:'2026-10-10',mg:18,peso:75,guardado:3}]))")
  B=cB.new_page();B.on("pageerror",lambda e:errs.append("B:"+str(e)));entra(B,"135736");nuvem(B)
  assert "Não tenho o código" in B.inner_text("#setBox")
  B.fill("#sbRec",rcA);B.click("[data-sb=juntar]");B.wait_for_timeout(2500);assert "errado" in B.inner_text("#msg")
  B.fill("#sbRec",rc2);B.click("[data-sb=juntar]");B.wait_for_timeout(5000);assert sorted(L(B))==["Rui Costa|2026-12-10","Zé Gomes|2026-10-10"],L(B)
  # 3) C, sem código, recomeça a nuvem a partir dele
  cC=ctx(b,"if(!localStorage.getItem('lp-pin-v1')&&!localStorage.getItem('lp-cofre-v1'))localStorage.setItem('lp-avaliacoes-v1',JSON.stringify([{nome:'Ana Silva',data:'2026-11-01',mg:28,peso:60,guardado:1}]))")
  C=cC.new_page();C.on("pageerror",lambda e:errs.append("C:"+str(e)));entra(C,"444436");nuvem(C)
  C.click(".rcAj summary");assert C.is_disabled("[data-rc=reset]");C.fill("#rcConf","recomeçar");assert not C.is_disabled("[data-rc=reset]")
  C.click("[data-rc=reset]");C.wait_for_timeout(5000);rc3=C.inner_text("#rcCod");assert len(rc3)==9
  fp3=json.loads(DB['__chave']['cifra'])['fp'];assert fp3!=fp;assert len([k for k in DB if not k.startswith('__')])==1,list(DB)
  # 4) A fica por ligar, junta-se com o código do C e não perde nada; C recebe os dados de A e B
  A.evaluate("sincronizar()");A.wait_for_timeout(2500);nuvem(A);assert A.locator("#sbRec").count()==1
  A.fill("#sbRec",rc3);A.click("[data-sb=juntar]");A.wait_for_timeout(5000);assert sorted(L(A))==["Ana Silva|2026-11-01","Rui Costa|2026-12-10"],L(A)
  B.evaluate("document.querySelectorAll('.modal.on').forEach(m=>m.classList.remove('on'));sincronizar()");B.wait_for_timeout(2500);nuvem(B);B.fill("#sbRec",rc3);B.click("[data-sb=juntar]");B.wait_for_timeout(5000)
  assert sorted(L(B))==["Ana Silva|2026-11-01","Rui Costa|2026-12-10","Zé Gomes|2026-10-10"],L(B)
  C.evaluate("document.querySelectorAll('.modal.on').forEach(m=>m.classList.remove('on'));sincronizar()");C.wait_for_timeout(3000);assert sorted(L(C))==["Ana Silva|2026-11-01","Rui Costa|2026-12-10","Zé Gomes|2026-10-10"],L(C)
  assert not any(n in (r.get('cifra') or '') for r in DB.values() for n in ('Ana','Rui','Zé'))
  assert not errs,errs
  print("ok")
finally: srv.kill()
