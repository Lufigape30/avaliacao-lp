from playwright.sync_api import sync_playwright
import os
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
import subprocess,time,json,urllib.parse,datetime
srv=subprocess.Popen(["python3","-m","http.server","8793"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
BASE="http://localhost:8793/"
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
  A.wait_for_timeout(2500);A.click("#gRecOk");A.wait_for_timeout(3000)
  # um cliente avaliado há 20 dias, com hábito combinado e PAR-Q com "Sim"
  A.evaluate("""(()=>{const D=k=>new Date(Date.now()+k*864e5).toISOString().slice(0,10),d=D(-20);__lpList().push({nome:'Rui Costa',data:d,nasc:'1975-02-10',idade:51,sexo:'m',tel:'912000111',peso:88,altura:176,pas:148,pad:94,fcr:72,ativ:'1.375',obj:'Perda de gordura',
    pq:[true,false,false,false,true,false,false],cons:{dados:true,verdade:true,partilha:true},meta:{txt:'Perder 6 kg',met:'peso',hab:'caminhar 30 min, 5 dias por semana'},reav:D(36),guardado:Date.now(),campos:{}});hist()})()""")
  A.wait_for_timeout(500)
  # ---------- ponte com o médico ----------
  A.click("#tCl");A.wait_for_timeout(400);A.click("[data-l]");A.wait_for_timeout(600)
  A.click("#bCarta");A.wait_for_timeout(400);print("motivos:",A.input_value("#ctM").replace("\n"," | ")[:200])
  A.locator("#setBox").screenshot(path="/tmp/carta_modal.png")
  with A.expect_download() as dw:A.click("#ctOk")
  pdf=dw.value.path();import shutil;shutil.copy(pdf,"/tmp/carta.pdf");A.wait_for_timeout(1500);print("pdf:",dw.value.suggested_filename,os.path.getsize(pdf))
  mlink=A.input_value(".lnkT");print("link médico:",mlink[:70])
  assert "Rui" not in json.dumps(CONV),"dados em claro no servidor"
  cM=b.new_context(viewport={"width":390,"height":844},has_touch=True);cM.route("https://muhrztjesbjvwcnhidcy.supabase.co/**",sb)
  Mp=cM.new_page();Mp.on("pageerror",lambda e:errs.append("M:"+str(e)))
  Mp.goto(mlink.replace("http://localhost:8792/",BASE));Mp.wait_for_timeout(1500);print("médico vê:",Mp.inner_text("h1"));Mp.screenshot(path="/tmp/med1.png",full_page=True)
  Mp.click("#bNext");print("valida:",Mp.inner_text("#err"))
  Mp.click("input[value=restr] >> xpath=..");Mp.fill("#rest","Evitar manobra de Valsalva\nSem esforço máximo até reavaliar a tensão");Mp.fill("#fc","até 140 bpm");Mp.fill("#valido","2027-06-30")
  Mp.fill("#medico","Ana Martins");Mp.fill("#cedula","54321");Mp.locator("#sig").scroll_into_view_if_needed();bx=Mp.locator("#sig").bounding_box()
  Mp.mouse.move(bx["x"]+30,bx["y"]+80);Mp.mouse.down();Mp.mouse.move(bx["x"]+250,bx["y"]+100,steps=8);Mp.mouse.up();Mp.click("#decl")
  Mp.click("#bNext");Mp.wait_for_timeout(2500);print("médico fim:",Mp.inner_text("h1"));assert "Obrigado" in Mp.inner_text("h1")
  A.evaluate("document.querySelectorAll('.modal.on').forEach(m=>m.classList.remove('on'))");A.evaluate("sincronizar()");A.wait_for_timeout(3500)
  print("msg:",A.inner_text("#msg"))
  st=A.evaluate("(()=>{const x=__lpList().find(x=>x.nome==='Rui Costa'),d=(x.saude||{docs:[]}).docs;return {docs:d.map(z=>[z.tipo,z.aptidao,z.autor,z.rest.length,z.rev]),auth:pq_auth.checked,xauth:!!x.pqAuth,res:saudeRes.innerText.slice(0,260)}})()")
  print("ficha:",st);assert st['auth'] and st['xauth'] and len(st['docs'])==1 and st['docs'][0][1]=='apto com restrições' and 'Valsalva' in st['res']
  A.locator("#saudeRes").screenshot(path="/tmp/med_ficha.png")
  # ---------- pulso ----------
  A.click("#tCl");A.wait_for_timeout(600);print("entre:",A.inner_text("#entWrap")[:300].replace("\n"," | "))
  A.locator("#entWrap").screenshot(path="/tmp/ent0.png")
  # v68: cliente com dados do ciclo autorizados → o pulso pergunta pelo ciclo
  A.evaluate("(()=>{const x=__lpList().filter(x=>x.nome==='Rui Costa').at(-1);x.sexo='f';x.cons=Object.assign(x.cons||{},{mul:true});x.mul={fase:'reg',lab:'Ciclos regulares',al:[],tr:[],sint:{dor:1}}})()")
  A.click("[data-ent=env]");A.wait_for_timeout(1500);plink=A.input_value(".lnkT");print("pulso link:",plink[:70],"| wa:",A.get_attribute(".lnkA a.btnL","href")[:45])
  cC=b.new_context(viewport={"width":390,"height":844},has_touch=True);cC.route("https://muhrztjesbjvwcnhidcy.supabase.co/**",sb)
  C=cC.new_page();C.on("pageerror",lambda e:errs.append("C:"+str(e)))
  C.goto(plink.replace("http://localhost:8792/",BASE));C.wait_for_timeout(1500);print("cliente vê:",C.inner_text("h1"));C.screenshot(path="/tmp/pulso1.png",full_page=True)
  C.click("#bNext");print("valida:",C.inner_text("#err"))
  for k,v in [("en",2),("so",2),("st",3),("dor",2)]:C.click(f"input[name={k}][value='{v}'] >> xpath=..")
  print("onde visível:",C.is_visible("#dorW"));C.fill("#dorTxt","joelho direito")
  assert C.is_visible("#mdum") and C.query_selector("input[name=msin]"),"pergunta do ciclo no pulso"
  C.click("input[name=msin][value='2'] >> xpath=..");C.fill("#mdum","2026-12-10")
  C.click("input[name=hab][value='0'] >> xpath=..");C.click("input[name=conf][value='4'] >> xpath=..");C.fill("#nota","Semana difícil no trabalho")
  C.screenshot(path="/tmp/pulso2.png",full_page=True);C.click("#bNext");C.wait_for_timeout(2500);print("cliente fim:",C.inner_text("#app")[-140:].replace("\n"," "))
  A.evaluate("document.querySelectorAll('.modal.on').forEach(m=>m.classList.remove('on'))");A.evaluate("sincronizar()");A.wait_for_timeout(3500)
  print("msg:",A.inner_text("#msg"));t=A.inner_text("#entWrap");print("atenção:",t[:600].replace("\n"," | "))
  assert "Confiança para continuar: 4/10" in t and "joelho direito" in t
  A.locator("#entWrap").screenshot(path="/tmp/ent1.png")
  A.locator("#hist [data-ficha='Rui Costa']").first.click();A.wait_for_timeout(1500);mc=A.inner_text(".mulC");print("ciclo na ficha:",mc[:200].replace("\n"," | "))
  assert "Ciclos regulares" in mc and "pulso" in mc.lower() and "Sintomas do ciclo" in mc,mc
  A.click("[data-fi-x]");A.wait_for_timeout(300)
  A.click("[data-ent=hist]");A.wait_for_timeout(400);print("hist:",A.inner_text("#setBox")[:200].replace("\n"," | "));A.locator("#setBox").screenshot(path="/tmp/ent_hist.png")
  A.evaluate("document.querySelectorAll('.modal.on').forEach(m=>m.classList.remove('on'))")
  print("__entre encriptado:","Rui" not in json.dumps(DB.get('__entre',{})) and bool(DB.get('__entre')))
  assert DB.get('__entre') and "Rui" not in json.dumps(DB['__entre'])
  # reavaliação usa as respostas do pulso para o hábito
  A.click("#tCl");A.wait_for_timeout(300);A.click("#hist [data-r]");A.wait_for_timeout(500);print("hábito na reavaliação:",A.input_value("#mp_ades"),"|",A.inner_text("#msg")[:140])
  # tratado
  A.click("#tCl");A.wait_for_timeout(400);A.click("[data-ent=ok]");A.wait_for_timeout(600);print("depois de tratado:",A.inner_text("#entWrap")[:160].replace("\n"," | "))
  # RGPD apaga o pulso
  A.click("[data-rgpd='Rui Costa']");A.click("[data-rg=del]");A.fill("#rgIn","Rui");A.click("[data-rg=ok]");A.wait_for_timeout(1200)
  print("após apagar: lista",len(A.evaluate("__lpList()")),"| entWrap:",A.inner_text("#entWrap")[:120].replace("\n"," | "))
  print("ERRS",errs);assert not errs
finally: srv.kill()
