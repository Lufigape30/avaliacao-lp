from playwright.sync_api import sync_playwright
import os
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
import subprocess,time,json,urllib.parse,datetime
srv=subprocess.Popen(["python3","-m","http.server","8794"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
BASE="http://localhost:8794/"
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
        ses=(c.get('info') or {}).get('tipo')=='ses';c['ent']=c.get('ent',0)+1
        if ses and c['ent']>30:return J(route,False)
        c['usado']=not ses;PRE.append({'id':len(PRE)+1,'cifra':body['c'],'criado':now()});return J(route,True)
    if P=='/rest/v1/rpc/ler_partilha':p=PART.get(body['t']);return J(route,None if not p or p['revogado'] else {'cifra':p['cifra'],'expira':p['expira']})
    if P=='/rest/v1/convites' and req.method=='DELETE':CONV.pop(q['token'][0][3:],None);return route.fulfill(status=204,body='')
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
  cA=b.new_context(viewport={"width":1280,"height":860})
  cA.add_init_script("try{localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-cockpit','0')}catch(e){}")
  cA.route("https://muhrztjesbjvwcnhidcy.supabase.co/**",sb)
  A=cA.new_page();A.on("pageerror",lambda e:errs.append("A:"+str(e)))
  A.goto(BASE+"index.html#access_token=AT&refresh_token=RT&expires_in=3600");A.wait_for_timeout(1500)
  for _ in range(2):
    for k in "258036":A.keyboard.press(k)
    A.keyboard.press("Enter");A.wait_for_timeout(400)
  A.wait_for_timeout(2500);A.click("#gRecOk");A.wait_for_timeout(3000)
  A.evaluate("""(()=>{const D=k=>new Date(Date.now()+k*864e5).toISOString().slice(0,10);__lpList().push({nome:'Maria Freitas',data:D(0),nasc:'1990-05-10',idade:36,sexo:'f',tel:'912000222',peso:64,altura:165,ativ:'1.55',obj:'Hipertrofia',
    pq:[false,false,false,false,false,false,false],pqR:[false,false,false,false,false,false,false],cons:{dados:true,verdade:true,fotos:true},guardado:Date.now(),campos:{}});hist()})()""")
  A.click("#tCl");A.wait_for_timeout(400);A.click("[data-l]");A.wait_for_timeout(800)
  print("botões:",A.evaluate("[...document.querySelectorAll('.compB')].map(b=>b.dataset.comp+':'+!b.hidden).join(' ')"))
  A.click("[data-comp=testes]");A.wait_for_timeout(400);print("opções:",A.inner_text(".compSel").replace("\n"," | "))
  A.click("#compOk");A.wait_for_timeout(1500);print("setBox:",A.inner_text("#setBox")[:300].replace("\n"," / "),"| msg:",A.inner_text("#msg"),"| errs:",errs);link=A.input_value(".compLnk");print("link:",link[:60]);A.locator("#setBox").screenshot(path="/tmp/comp_pc.png")
  assert "Maria" not in json.dumps(CONV),"dados em claro no servidor"
  A.click("#setBox [data-x]");A.wait_for_timeout(300);print("pill:",A.inner_text("#compPill"))
  # telemóvel com dados próprios: não podem ser tocados
  cT=b.new_context(viewport={"width":390,"height":844},has_touch=True,is_mobile=True);cT.route("https://muhrztjesbjvwcnhidcy.supabase.co/**",sb)
  cT.add_init_script("if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('lp-rascunho-v1','{\"meu\":1}')}")
  T=cT.new_page();T.on("pageerror",lambda e:errs.append("T:"+str(e)))
  T.goto(link.replace("http://localhost:8794/",BASE));T.wait_for_timeout(2500);T.screenshot(path="/tmp/comp_dbg.png");print("dbg errs:",errs,T.evaluate("[window.__lpComp&&1,document.body.className,location.hash.slice(0,12)]"))
  # v61: no telemóvel o botão "Agachamento em vídeo" mostra mesmo a análise (antes ficava escondida)
  T.evaluate("document.getElementById('ohsAt').click()");T.wait_for_timeout(700);assert T.evaluate("!!document.getElementById('ohsW').offsetParent&&!!document.getElementById('ohsGo').offsetParent"),"análise em vídeo visível no telemóvel";T.locator("#ohsW").screenshot(path="/tmp/ohs_tel.png")
  assert T.evaluate("!document.getElementById('posW')||!document.getElementById('posW').offsetParent"),"a grelha postural continua só no PC"
  print("telemóvel:",T.inner_text("#compBar").replace("\n"," | "),"| secções visíveis:",T.evaluate("[...document.querySelectorAll('main section.card')].filter(s=>s.offsetParent).map(s=>s.id).join(',')"),"| gate:",T.is_visible("#lpGate"))
  T.screenshot(path="/tmp/comp_tel1.png")
  ids=T.evaluate("[...document.querySelectorAll('#testes input[type=number]')].filter(e=>e.offsetParent).map(e=>e.id)");print("campos de testes visíveis:",ids);assert ids.index("t_grip")<ids.index("t_step")<ids.index("t_flex")<ids.index("t_cooper"),"mesma ordem do PC";ids=T.evaluate("[...document.querySelectorAll('#testes details.test.rec input[type=number]')].filter(e=>e.offsetParent).map(e=>e.id)");print("recomendados:",ids)
  T.fill("#"+ids[0],"2350");T.fill("#"+ids[1],"24");T.wait_for_timeout(300)
  # v58: "Feito · próximo teste" aparece no teste preenchido, fecha-o e abre o seguinte
  t0=T.evaluate("(i=>document.getElementById(i).closest('details.test').id)",ids[0]);T.evaluate("(i=>document.getElementById(i).closest('details.test').open=true)",ids[0])
  assert T.is_visible(f"#{t0} [data-feito]"),"falta o botão Feito";T.click(f"#{t0} [data-feito]");T.wait_for_timeout(500)
  assert not T.evaluate(f"document.getElementById('{t0}').open") and T.evaluate("[...document.querySelectorAll('#testes details.test')].filter(z=>z.offsetParent&&z.open).length")>=1
  assert "Guardado neste telemóvel" in T.inner_text("#msg") or "Toca em Enviar" in T.inner_text("#msg"),T.inner_text("#msg")
  # o agachamento em vídeo feito no telemóvel também segue para o PC
  T.evaluate("window.OHSR_COMP={n:5,fms:2,imgs:{},A:[{id:'valgo',nome:'Joelhos para dentro',vista:'frente',freq:3,n:5,val:12,un:'%',lvl:1,cert:1,on:false}]};window.__compContar();window.__compGuardar()");T.wait_for_timeout(600)
  T.set_input_files("#fotos input[data-pose=frente][capture]","tests/ficheiros/pose.jpg");T.wait_for_timeout(1500);T.wait_for_timeout(800);print("img:",T.evaluate("[...document.querySelectorAll('#fotos img')].map(i=>[(i.getAttribute('src')||'').slice(0,30),i.naturalWidth])"))
  print("botão:",T.inner_text("#compEnv"));T.screenshot(path="/tmp/comp_tel2.png",full_page=True)
  T.reload();T.wait_for_timeout(2500);print("após recarregar:",T.input_value("#"+ids[0]),"|",T.inner_text("#compEnv"))
  T.click("#compEnv");T.wait_for_timeout(2500);print("1.º envio:",T.inner_text("#msg"))
  assert "Enviado ✓" in T.inner_text("#msg") and "agachamento em vídeo" in T.inner_text("#msg") and T.is_visible("#compFimB") and T.evaluate("document.getElementById('compEnv').disabled"),T.inner_text("#msg")
  print("telemóvel intacto:",T.evaluate("localStorage.getItem('lp-rascunho-v1')"))
  assert T.evaluate("localStorage.getItem('lp-rascunho-v1')")=='{"meu":1}'
  A.wait_for_timeout(6000);print("msg PC:",A.inner_text("#msg"))
  v=[A.input_value("#"+i) for i in ids[:2]];print("no PC:",v,"| foto:",A.evaluate("!!document.querySelector('#fotos .foto img')"),"| marcados:",A.evaluate("document.querySelectorAll('.compNovo').length"))
  assert v==["2350","24"] and A.evaluate("[...document.querySelectorAll('#fotos .pv img')].some(i=>i.complete)") and A.evaluate("!!document.querySelector('#fotos .foto img')")
  A.wait_for_timeout(800);print("foto PC:",A.evaluate("[...document.querySelectorAll('#fotos .pv img')].map(i=>i.naturalWidth)"));A.locator("#sec-fotos").screenshot(path="/tmp/comp_pc2.png")
  print("pill depois:",A.is_visible("#compPill"))
  assert "1 envio" in A.inner_text("#compPill"),A.inner_text("#compPill")
  # v60: o mesmo código aceita mais envios; cada um junta-se ao anterior no PC
  T.fill("#"+ids[2],"31");T.wait_for_timeout(300);assert not T.evaluate("document.getElementById('compEnv').disabled")
  T.click("#compEnv");T.wait_for_timeout(2500);A.wait_for_timeout(6000);assert A.input_value("#"+ids[2])=="31" and A.input_value("#"+ids[0])=="2350","2.º envio"
  assert "2 envios" in A.inner_text("#compPill"),A.inner_text("#compPill")
  T.click("#compFimB");T.wait_for_timeout(800);print("fim:",T.inner_text(".compFim").replace("\n"," | "));T.screenshot(path="/tmp/comp_tel3.png")
  assert "Pronto ✓" in T.inner_text(".compFim") and "2 envios" in T.inner_text(".compFim") and T.is_visible("#compX") and T.is_visible("#compApp"),T.inner_text(".compFim")
  assert A.inner_text("#ohsGo")=="Analisar de novo" and "Joelhos para dentro" in A.inner_text("#ohsRes"),A.inner_text("#ohsGo")
  T.click("#compApp");T.wait_for_timeout(1500);assert "#" not in T.url and not T.evaluate("!!document.querySelector('.compFim')"),T.url
  # código fechado no PC (nova avaliação): deixa de abrir no telemóvel
  A.evaluate("document.getElementById('bNew').click()");A.wait_for_timeout(800);assert not A.is_visible("#compPill")
  T2=cT.new_page();T2.goto(link.replace("http://localhost:8794/",BASE));T2.wait_for_timeout(2000);print("reusar:",T2.inner_text(".compFim h2"));assert T2.inner_text(".compFim h2")=="Código indisponível" and not CONV
  print("ERRS",errs);assert not errs
finally: srv.kill()
