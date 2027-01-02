"""v38: avaliação à distância e perfil de adesão, do link do treinador até à avaliação guardada (servidor simulado)."""
from playwright.sync_api import sync_playwright
import os,subprocess,time,json,urllib.parse,datetime
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
srv=subprocess.Popen(["python3","-m","http.server","8803"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
BASE="http://localhost:8803/";SBU="https://muhrztjesbjvwcnhidcy.supabase.co/**";CONV={};PRE=[];DB={};clk=[0]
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
def parte1(C,nome,ano,sexo,pq5='0',a=False):
    au=(lambda n:aud(C,n)) if a else (lambda n:None)
    au('00ola');nxt(C);au('01eu');falta(C,'data de nascimento');C.fill("#nome",nome);C.fill("#nd","31");C.select_option("#nm","2");C.fill("#ny",str(ano));esc(C,'sx',sexo);falta(C,'data de nascimento');C.fill("#nd","4");C.fill("#tel","912345678");nxt(C)
    au('02obj');esc(C,'obj','Perda de gordura');C.fill("#meta","subir as escadas sem parar");nxt(C)
    au('03pq');falta(C,'7 perguntas')
    for i in range(7):esc(C,f'pq{i}',pq5 if i==5 else '0')
    nxt(C);au('04fu');nxt(C);au('04dor');falta(C,'Escolhe uma zona');esc(C,'ad_dor','nada');esc(C,'ad_dor','joe');assert C.locator('[name=ad_dor]:checked').count()==1;falta(C,'quão forte');au('04dorb');esc(C,'ad_dorN','lig');nxt(C);au('05sem');esc(C,'v_vd',0);esc(C,'v_md',2);falta(C,'Escolhe quanto tempo') if False else None;esc(C,'v_mm',30);esc(C,'v_wd',5);esc(C,'v_wm',30);nxt(C)
    au('06hab')
    for _ in range(3):C.locator("[data-st=v_sono] button").nth(1).click()
    C.locator("[data-st=v_sit] button").nth(1).click();esc(C,'ativ','1.375');nxt(C)
    au('07ade');esc(C,'ad_exp','parou');esc(C,'ad_dias',2);esc(C,'ad_min',30);nxt(C);au('07loc');falta(C,'onde vais');esc(C,'ad_loc','casa');falta(C,'o que tens');esc(C,'ad_mat','nada');esc(C,'ad_mat','halt');esc(C,'ad_mat','elas');assert C.locator('[name=ad_mat]:checked').count()==2;nxt(C);au('07bade');esc(C,'ad_bar','tempo');esc(C,'ad_bar','nada');assert C.locator("[name=ad_bar]:checked").count()==1;esc(C,'ad_bar','tempo');esc(C,'ad_bar','dores');esc(C,'ad_bar','saber');assert C.locator("[name=ad_bar]:checked").count()==2
    esc(C,'ad_conf',5);esc(C,'ad_cont','cham');nxt(C)
    au('08con');falta(C,'autorizações');C.click("[data-cs=dados] >> xpath=..");C.click("[data-cs=verdade] >> xpath=..");falta(C,'assinatura');assina(C);nxt(C)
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
  def link(nome,modo=None):
    A.click("#tCl");A.wait_for_timeout(300);A.click("#bDist");A.fill("#dvNome",nome);A.wait_for_timeout(100)
    if modo:assert A.input_value("#dvModo")==modo,A.input_value("#dvModo")
    A.wait_for_timeout(500);A.screenshot(path="/tmp/d_dlg.png");A.click("#dvOk");A.wait_for_timeout(1500);l=A.input_value(".lnkT");fecha();assert '#dist=' in l;return l
  def cliente(l,perm=False):
    c=b.new_context(viewport={"width":360,"height":640},has_touch=True,is_mobile=True,permissions=["camera"] if perm else []);c.route(SBU,sb);C=c.new_page();C.on("pageerror",lambda e:errs.append("C:"+str(e)));C.goto(l);C.wait_for_timeout(900);return c,C
  def recebe():A.evaluate("sincronizar()");A.wait_for_timeout(2500);A.click("#tCl");A.wait_for_timeout(400)

  # 1) cliente novo de 46 anos, percurso completo
  l1=link("Marta Sousa","completa");c1,C=cliente(l1,True);C.clock.install() if False else None
  parte1(C,"Marta Sousa",1980,'f',a=True)
  assert "Metade feita" in C.inner_text("h1");aud(C,'09meio')
  ls=C.evaluate("JSON.stringify(localStorage)");assert 'lp-f-' in ls and 'Marta' not in ls and 'escadas' not in ls
  C.reload();C.wait_for_timeout(900);assert "Metade feita" in C.inner_text("#app") and "de volta" in C.inner_text("#app")
  C.go_back();C.wait_for_timeout(400);assert "autorização" in C.inner_text("h2"),C.inner_text("h2");nxt(C)          # tecla voltar + assinatura recuperada
  assert "Metade feita" in C.inner_text("h1");nxt(C)
  aud(C,'10med');C.fill("#peso","72,4");C.fill("#altura","1,65");falta(C,'centímetros');C.fill("#altura","165");C.fill("#cin1","88");C.fill("#cin2","93");falta(C,'longe');C.fill("#cin2","89");nxt(C)
  aud(C,'11prep');falta(C,'Assinala');C.click("#okT >> xpath=..");nxt(C)
  aud(C,'12chair');falta(C,'Faz o teste');C.click("#cr");C.wait_for_timeout(36200);assert C.is_visible("#res")
  for _ in range(4):C.locator("[data-st=t_chair] button").nth(1).click()
  C.screenshot(path="/tmp/d_12b.png");nxt(C)
  aud(C,'13flex');assert "joelhos" in C.inner_text(".pas");C.locator("[data-st=t_flex] button").nth(0).click();nxt(C)
  aud(C,'14bal');C.click("#cr");C.wait_for_timeout(8300);C.screenshot(path="/tmp/d_14b.png");C.mouse.click(180,60);C.wait_for_timeout(300);assert "melhor" in C.inner_text("#balR"),C.inner_text("#balR");nxt(C)
  assert "Agachamento em vídeo" in C.inner_text("h2"),C.inner_text("h2");aud(C,'14ohs');nxt(C)
  aud(C,'15fot');C.click("#cF >> xpath=..");C.click("[data-ft=frente]");C.wait_for_timeout(1200);C.screenshot(path="/tmp/d_15b.png");C.click("#camG");C.wait_for_timeout(11200);assert C.locator(".ft img").count()==1;C.screenshot(path="/tmp/d_15c.png",full_page=True);nxt(C)
  aud(C,'16fim');falta(C,'dor');esc(C,'dorT','1');C.fill("#dorTxt","joelho direito");C.click("#bNext");C.wait_for_timeout(2000);assert "Obrigado, Marta" in C.inner_text("h1");C.screenshot(path="/tmp/d_17.png")
  assert 'lp-f-' not in C.evaluate("JSON.stringify(localStorage)");assert "Marta" not in json.dumps(PRE)
  recebe();assert "À distância" in A.inner_text("#preL");A.screenshot(path="/tmp/d_A0.png");A.click("[data-pre='0']");A.wait_for_timeout(1500)
  f=A.evaluate("({nome:nome.value,nasc:nasc.value,peso:peso.value,alt:altura.value,cin:cintura.value,chair:t_chair.value,flex:t_flex.value,bal:t_bal.value,conf:ad_conf.value,b1:ad_bar1.value,b2:ad_bar2.value,sono:v_sono.value,fot:Object.keys(__fotos?.()||{}).length})") if False else A.evaluate("({nome:nome.value,nasc:nasc.value,peso:peso.value,alt:altura.value,cin:cintura.value,chair:t_chair.value,flex:t_flex.value,bal:+t_bal.value,conf:ad_conf.value,b1:ad_bar1.value,b2:ad_bar2.value,sono:v_sono.value,cf:cs_fotos.checked})")
  print(f);assert f['peso']=='72.4' and f['cin']=='88.5' and f['chair']=='15' and f['flex']=='10' and 2<=f['bal']<=5 and f['b1'] and f['b2'] and f['sono']=='8' and f['cf'] and f['nasc']=='1980-02-04'
  assert "joelho direito" in A.inner_text("#distMsg");assert "Acompanhamento reforçado" in A.inner_text("#adOut"),A.inner_text("#adOut");assert "Sem norma" in A.inner_text("#o_chair");assert A.locator("#fotos img").count()==1
  A.screenshot(path="/tmp/d_A1.png");A.locator("#adOut").scroll_into_view_if_needed();A.wait_for_timeout(300);A.screenshot(path="/tmp/d_A2.png");A.click("#bSave");A.wait_for_timeout(1500);assert A.evaluate("__lpList().length")==1 and A.evaluate("__lpList()[0].dist.ids.length")==5
  # v39: o rascunho do plano parte das respostas
  assert [A.input_value('#'+k) for k in ('ad_loc','ad_mat','ad_dor','ad_dorN')]==['casa','halt,elas','joe','lig']
  A.evaluate("document.querySelector('#bPlano').click()");A.wait_for_timeout(400);t=A.inner_text("#plBox");A.locator("#plBox").screenshot(path="/tmp/d_plano.png")
  assert "foi o que disse conseguir" in t and "joelho" in t and "Treino em casa (halteres, elásticos)" in t and "Leg press" not in t and "Afundo" not in t and "superséries" in t,t
  A.select_option("[data-ov=loc]","gin");A.wait_for_timeout(200);t=A.inner_text("#plBox");assert "escolhido por ti agora" in t and "Leg press" in t,t;A.click("#plX")
  # PDFs com a nota
  with A.expect_download(timeout=30000) as d:A.evaluate("document.querySelector('#bPdf').click()")
  d.value.save_as("/tmp/d_med.pdf")
  with A.expect_download(timeout=30000) as d:A.evaluate("document.querySelector('#bPdfC').click()")
  d.value.save_as("/tmp/d_cli.pdf")
  # valor remedido pelo treinador deixa de ser "à distância"
  A.locator("#cintura").click();A.keyboard.press("End");A.keyboard.type("0");A.wait_for_timeout(300);assert "cintura" not in A.inner_text("#distMsg p");A.evaluate("document.activeElement.blur();document.querySelector('#bNew').click()");assert A.is_hidden("#distMsg") and A.input_value("#ad_conf")==''

  # 2) “Sim” na triagem: sem testes físicos
  l2=link("Rui Pinto","completa");c2,C=cliente(l2);parte1(C,"Rui Pinto",1995,'m','1');nxt(C);C.fill("#peso","80");C.fill("#altura","180");nxt(C)
  assert "sem testes físicos" in C.inner_text("h1");C.screenshot(path="/tmp/d_20.png");nxt(C);assert "Fotos" in C.inner_text("h2");nxt(C);assert not C.locator("[name=dorT]").count();C.click("#bNext");C.wait_for_timeout(1800);assert "Obrigado, Rui" in C.inner_text("h1")
  recebe();A.click("[data-pre='0']");A.wait_for_timeout(1000);print(A.inner_text('#msg'),'|',A.inner_text('#distMsg'),A.input_value('#t_chair'),A.input_value('#cintura'));assert "Não fez testes" in A.inner_text("#distMsg") and A.input_value("#t_chair")=='' and A.input_value("#cintura")=='';A.evaluate("document.activeElement.blur();document.querySelector('#bNew').click()")

  # 3) só a parte 1, e menores bloqueados
  l3=link("Ana Lopes","completa");c3,C=cliente(l3);parte1(C,"Ana Lopes",2000,'f');C.click("#soP1");C.wait_for_timeout(1800);assert "Obrigado, Ana" in C.inner_text("h1")
  recebe();A.click("[data-pre='0']");A.wait_for_timeout(900);assert "parte 1" in A.inner_text("#distMsg");A.evaluate("document.activeElement.blur();document.querySelector('#bNew').click()")
  l4=link("Tó","completa");c4,C=cliente(l4);nxt(C);C.fill("#nome","Tó");C.fill("#nd","4");C.select_option("#nm","2");C.fill("#ny","2012");esc(C,'sx','m');falta(C,'menos de 18')

  # 4) quem já é cliente: versão curta; os valores presenciais não se comparam com os de casa
  A.evaluate("""(()=>{const x=JSON.parse(JSON.stringify(__lpList()[0]));x.data='2026-10-01';x.dist=null;x.peso=75;x.cintura=93;x.campos.t_chair='11';window.__x=x})()""")
  l5=link("Marta Sousa","curta");c5,C=cliente(l5);assert "10 minutos" in C.inner_text("#app");nxt(C)
  for i in range(7):esc(C,f'pq{i}','0')
  nxt(C);nxt(C);esc(C,'ad_dor','nada');nxt(C);assert C.input_value("#altura")=="165";C.fill("#peso","70");C.fill("#cin1","86");C.fill("#cin2","86");nxt(C);C.click("#semT");C.wait_for_timeout(250);assert "Fotos" in C.inner_text("h2");nxt(C);C.click("#bNext");C.wait_for_timeout(1800);assert "Obrigado" in C.inner_text("h1")
  recebe();A.click("[data-pre='0']");A.wait_for_timeout(900);assert "Atenção" in A.inner_text("#msg") or A.evaluate("__lpList().length")==1
  assert A.input_value("#tel")=="912345678" and A.input_value("#ad_conf")=='5' and A.is_checked("#cs_dados")
  A.evaluate("(()=>{const e=document.getElementById('data');e.value='2027-02-20';e.dispatchEvent(new Event('input',{bubbles:true}))})()");A.wait_for_timeout(300);t=A.inner_text("#cmp");assert "-2,4 kg" in t.replace('−','-'),t       # casa com casa
  A.evaluate("document.activeElement.blur();document.querySelector('#bNew').click()");A.wait_for_timeout(200)
  A.evaluate("(()=>{const s=(i,v)=>{const e=document.getElementById(i);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};s('nome','Marta Sousa');s('nasc','1980-02-04');s('data','2027-03-01');s('peso','69');s('altura','165');s('cintura','84')})()");A.wait_for_timeout(300);t=A.inner_text("#cmp");assert "não comparável" in t,t;A.locator("#cmpWrap").screenshot(path="/tmp/d_A3.png")
  for n,m in AUD:print(n,m['font'],m['n'],'alvos',m['ecras'],'ecrãs')
  print("ERRS",errs);assert not errs
finally: srv.kill()
