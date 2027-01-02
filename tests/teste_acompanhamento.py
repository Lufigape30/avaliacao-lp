"""v51: acompanhamento em casa (só perguntas), do link do treinador até à leitura com sinais e sugestões (servidor simulado)."""
from playwright.sync_api import sync_playwright
import os,subprocess,time,json,urllib.parse,datetime
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
srv=subprocess.Popen(["python3","-m","http.server","8822"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
BASE="http://localhost:8822/";SBU="https://muhrztjesbjvwcnhidcy.supabase.co/**";CONV={};PRE=[];DB={};clk=[0]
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
try:
 with sync_playwright() as p:
  b=p.chromium.launch();errs=[]
  cA=b.new_context(viewport={"width":1280,"height":860});cA.add_init_script("try{localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-modo','full');localStorage.setItem('lp-cockpit','0')}catch(e){}");cA.route(SBU,sb)
  A=cA.new_page();A.on("pageerror",lambda e:errs.append("A:"+str(e)));A.goto(BASE+"index.html#access_token=AT&refresh_token=RT&expires_in=3600");A.wait_for_timeout(1500)
  for _ in range(2):
    for k in "258036":A.keyboard.press(k)
    A.keyboard.press("Enter");A.wait_for_timeout(400)
  A.wait_for_timeout(2500);A.click("#gRecOk");A.wait_for_timeout(4000)
  fecha=lambda:A.evaluate("document.querySelectorAll('.modal.on').forEach(m=>m.classList.remove('on'))")
  # cliente existente (presencial) com plano de 3 dias
  hoje=datetime.date.today()
  A.evaluate("""(d)=>{const r=registo();const x=Object.assign(JSON.parse(JSON.stringify(r)),{nome:'Sofia Reis',sexo:'f',nasc:'1988-05-10',data:d,peso:64,altura:166,tel:'912000111',cons:{dados:true,verdade:true},consPC:true});x.campos={...(x.campos||{}),ad_dias:'3',ad_min:'60'};__lpList().push(x);view('cli')}""",str(hoje-datetime.timedelta(days=40)))
  A.wait_for_timeout(300);assert A.evaluate("__lpList().length")==1
  A.click("#tCl");A.wait_for_timeout(300);A.click("#bDist");A.fill("#dvNome","Sofia Reis");A.wait_for_timeout(150)
  assert A.input_value("#dvModo")=="curta";A.select_option("#dvModo","acomp");assert A.is_visible("#dvAcN");A.screenshot(path="/tmp/ac_dlg.png")
  A.click("#dvOk");A.wait_for_timeout(1500);l=A.input_value(".lnkT");msg=A.inner_text("#setBox");fecha();assert '#dist=' in l and "Acompanhamento em casa" in msg,msg
  # o cliente responde no telemóvel
  c=b.new_context(viewport={"width":360,"height":640},has_touch=True,is_mobile=True);c.route(SBU,sb);C=c.new_page();C.on("pageerror",lambda e:errs.append("C:"+str(e)));C.goto(l);C.wait_for_timeout(900)
  assert "Como tens andado" in C.inner_text("h1") and "não há testes" in C.inner_text("#app");aud(C,'a0');nxt(C)
  aud(C,'a1');falta(C,'quantos treinos');assert C.is_checked("input[name=ac_prev][value='3']");esc(C,'ac_feitos',1);esc(C,'ac_corr',2);falta(C,'pelo menos uma');esc(C,'ac_bar','horario');esc(C,'ac_bar','trabalho');nxt(C)
  aud(C,'a2');esc(C,'ac_rpe',8);esc(C,'ac_dif','dificil');esc(C,'ac_prog','nao');C.fill("#ac_ex","afundos, sinto o joelho");nxt(C)
  aud(C,'a3');falta(C,'Energia');[esc(C,k,v) for k,v in (('ac_en',2),('ac_so',2),('ac_st',2),('ac_dm',3),('ac_hu',3))];C.locator("[data-st=ac_sono] button").nth(0).click();C.locator("[data-st=ac_sono] button").nth(0).click();nxt(C)
  aud(C,'a4');esc(C,'ac_mud','horario');assert C.is_visible("#ac_mudT");C.fill("#ac_mudT","saio às 19 h");esc(C,'ac_mex','menos');nxt(C)
  aud(C,'a5');assert C.is_checked("input[name=ad_dias][value='3']");esc(C,'ad_dias',2);esc(C,'ad_min',30);falta(C,'um dia');esc(C,'ac_wd','2');esc(C,'ac_wd','6');esc(C,'ac_h','cedo');esc(C,'ac_h','noite');nxt(C)
  aud(C,'a6');esc(C,'ad_loc','amb');esc(C,'ad_mat','elas');nxt(C)
  aud(C,'a7');assert "grávida" in C.inner_text("#app");esc(C,'ac_sau','medic');falta(C,'o que aconteceu');C.fill("#ac_sauT","comecei a tomar um anti-inflamatório");assert C.is_hidden("#acAl");nxt(C)
  aud(C,'a8');esc(C,'ad_dor','joe');esc(C,'ad_dorN','lig');nxt(C)
  aud(C,'a9');esc(C,'ac_ali',3);esc(C,'ac_sat',5);esc(C,'ac_conf',6);esc(C,'ac_obj','sim');nxt(C)
  aud(C,'a10');C.fill("#peso","63,2");nxt(C)
  aud(C,'a11');t=C.inner_text("#app");assert "1 de 3" in t and "8/10" in t and "2 dias" in t,t;C.fill("#nota","Obrigada!");C.click("#bNext");C.wait_for_timeout(2000);assert "Obrigado, Sofia" in C.inner_text("h1"),C.inner_text("#app")
  assert "Sofia" not in json.dumps(PRE)
  # o treinador recebe
  A.evaluate("sincronizar()");A.wait_for_timeout(3000);A.click("#tCl");A.wait_for_timeout(600)
  assert not A.locator("#preL [data-pre]").count(),"não deve ir para as pré-avaliações"
  assert A.inner_text("#bNotif b")=="1",A.inner_text("#bNotif b");A.click("#bNotif");A.wait_for_timeout(300);t=A.inner_text("#ntP");assert "Sofia Reis enviou o acompanhamento" in t and "agora mesmo" in t,t;A.locator("#ntP").screenshot(path="/tmp/nt.png")
  A.click("#ntP [data-nt-id]");A.wait_for_timeout(500);assert "ACOMPANHAMENTO EM CASA" in A.inner_text("#setBox").upper();assert A.inner_text("#bNotif b")=="";fecha()
  A.evaluate("()=>{const L=__lpList();}");
  t=A.inner_text("#acL");assert "Sofia Reis" in t and "0 por ver" in t.lower() and "fez 1 de 3" in t,t
  A.click("[data-acv]");A.wait_for_timeout(500);t=A.inner_text("#setBox");A.locator("#setBox").screenshot(path="/tmp/ac_ver.png")
  for x in ["Adesão baixa","Mudança de saúde","Medicação nova","Bem-estar","Dores: joelho","Passa o plano de 3 para 2 dias","corpo inteiro","descarga","afundos","Dorme 6,5 h","Ter, Sáb","antes das 9 h","-0,8 kg","Obrigada"]:assert x in t.replace('−','-'),(x,t)
  assert "Responder no WhatsApp" in t;fecha();A.wait_for_timeout(300);assert "0 por ver" in A.inner_text("#acL").lower()
  # sinais em "Entre avaliações" e na ficha
  assert "(acompanhamento)" in A.inner_text("#entWrap"),A.inner_text("#entWrap")
  A.click("#tCl");A.wait_for_timeout(300);A.evaluate("document.querySelector('[data-ficha]').click()");A.wait_for_timeout(800);assert "Acompanhamento em casa" in A.inner_text("#fiTl");A.click("#fiTl [data-fi-ac]");A.wait_for_timeout(400);assert "ACOMPANHAMENTO EM CASA" in A.inner_text("#setBox").upper();fecha()
  # sintomas cardiovasculares: alerta para o cliente e sinal vermelho
  A.click("[data-fi-x]");A.click("#tCl");A.wait_for_timeout(300);A.click("#bDist");A.fill("#dvNome","Sofia Reis");A.select_option("#dvModo","acomp");A.click("#dvOk");A.wait_for_timeout(1500);l2=A.input_value(".lnkT");fecha()
  c2=b.new_context(viewport={"width":390,"height":844},has_touch=True,is_mobile=True);c2.route(SBU,sb);C=c2.new_page();C.on("pageerror",lambda e:errs.append("C2:"+str(e)));C.goto(l2);C.wait_for_timeout(900);nxt(C)
  esc(C,'ac_feitos',3);esc(C,'ac_corr',4);esc(C,'ac_bar','nada');nxt(C);esc(C,'ac_rpe',6);esc(C,'ac_dif','certo');esc(C,'ac_prog','sim');nxt(C)
  [esc(C,k,4) for k in ('ac_en','ac_so','ac_st','ac_dm','ac_hu')];C.locator("[data-st=ac_sono] button").nth(1).click();nxt(C);esc(C,'ac_mud','nada');esc(C,'ac_mex','igual');nxt(C)
  esc(C,'ac_wd','1');esc(C,'ac_h','fim');nxt(C);esc(C,'ad_loc','gin');nxt(C);esc(C,'ac_sau','peito');assert C.is_visible("#acAl");C.fill("#ac_sauT","tonturas no treino");nxt(C);esc(C,'ad_dor','nada');nxt(C)
  esc(C,'ac_ali',4);esc(C,'ac_sat',8);esc(C,'ac_conf',9);esc(C,'ac_obj','sim');nxt(C);nxt(C);C.click("#bNext");C.wait_for_timeout(2000);assert "fala comigo antes do próximo treino" in C.inner_text("#app")
  A.evaluate("sincronizar()");A.wait_for_timeout(3000);A.click("#tCl");A.wait_for_timeout(500);A.locator("[data-acv]").first.click();A.wait_for_timeout(400);t=A.inner_text("#setBox")
  assert "Sintomas ou diagnóstico cardiovascular" in t and "parecer médico" in t,t;fecha()
  for n,m in AUD:print(n,m['font'],m['n'],'alvos',m['ecras'],'ecrãs')
  print("ERRS",errs);assert not errs
  print("ok")
finally: srv.kill()
