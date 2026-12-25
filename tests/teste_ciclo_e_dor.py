"""v40/v41: comparações só com o mesmo método, ciclo fechado, semáforo da dor e idade cardiorrespiratória."""
from playwright.sync_api import sync_playwright
import os,subprocess,time
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
srv=subprocess.Popen(["python3","-m","http.server","8812"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
try:
 with sync_playwright() as p:
  b=p.chromium.launch();errs=[];c=b.new_context(viewport={"width":1280,"height":860},service_workers="block");c.add_init_script("try{sessionStorage.setItem('lp-unlocked','1');localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-modo','full');localStorage.setItem('lp-cockpit','0');localStorage.setItem('lp-fs','0')}catch(e){}")
  H=open(os.path.join(DOCS,"index.html"),encoding="utf-8").read().replace("const docId=x=>","window.__ev=q=>eval(q);const docId=x=>",1)
  c.route("**/index.html",lambda r:r.fulfill(body=H,content_type="text/html; charset=utf-8"))
  A=c.new_page();E=lambda f:A.evaluate("f=>window.__ev('('+f+')')()",f)   # corre dentro do âmbito da app
  A.on("pageerror",lambda e:errs.append(str(e)));A.goto("http://localhost:8812/index.html");A.wait_for_timeout(2500)
  B=dict(dias=56,met="cintura",alvo=88,a=96,b=92,metodo=False,prazo=112,mdc=3,freq=3,feitos=3,ades=None,alim=2,corpo=True,sono=4,st=4,horas=None);D=lambda **k:A.evaluate("o=>cicDecide(o).v",{**B,**k})
  for k,v in [({},"sim"),(dict(feitos=1),"simbaixa"),(dict(b=96),"plano"),(dict(b=96,feitos=1),"adesao"),(dict(b=96,ades=1),"adesao"),(dict(b=96,feitos=None),"semades"),(dict(b=96,alim=None),"semalim"),(dict(b=96,alim=0),"fora"),(dict(b=96,sono=2),"fora"),(dict(b=96,horas=5),"fora"),(dict(b=95,dias=20),"curto"),(dict(b=95,alvo=94),"curto"),(dict(b=100,dias=20),"plano"),(dict(metodo=True),"metodo"),(dict(b=None),"medir"),(dict(alvo=None),"cumpriu"),(dict(alvo=None,feitos=0),"adesao"),(dict(b=87),"sim")]:
    assert D(**k)==v,(k,D(**k),v)
  S=lambda **k:A.evaluate("o=>dorDecide(o)[0]",{**dict(urg=False,enc=False,d=1,manha="sim",tend="igual",dur=""),**k})
  for k,v in [({},"g"),(dict(d=3),"y"),(dict(d=5),"y"),(dict(d=6),"r"),(dict(manha="nao"),"y"),(dict(tend="pior"),"y"),(dict(manha="nao",tend="pior"),"r"),(dict(urg=True,d=None),"r"),(dict(enc=True),"r"),(dict(d=None),"")]:assert S(**k)==v,(k,S(**k))
  # reavaliação completa
  E("""()=>{const S=(i,v)=>{const e=$(i);if(e.type==='radio')e.checked=v;else e.value=v};S('nome','Ana Teste');S('data',addDays(today(),-56));S('nasc','1986-05-05');S('sx_f',true);S('peso',72);S('altura',165);S('cintura',96);S('anca',104);S('m_bio',true);showSites();S('bio',34);S('mp_met','cintura');S('mp_alvo',88);S('mp_data',addDays(today(),56));S('ad_dias','3');calc();LIST.unshift(registo());reavaliar(LIST[0]);S('data',today());calc()}""");A.wait_for_timeout(300)
  assert A.is_visible("#cicIn") and A.input_value("#mp_freq")=="3"      # herda os dias da Rotina
  E("()=>{$('peso').value=71;$('cintura').value=95.5;$('anca').value=103;$('bio').value=33.5;PQR=PARQ.map(()=>false);$('t_cooper').value=1900;calc()}");assert "Falta saber a adesão" in A.inner_text("#cicRes")
  A.fill("#mp_feitos","1.5");assert "Faltou adesão" in A.inner_text("#cicRes");A.fill("#mp_feitos","3");A.select_option("#mp_alim","2");assert "Ajustar o plano" in A.inner_text("#cicRes");A.select_option("#mp_dec","ajustar");t=A.inner_text("#cicRes");assert "Decidiste: Ajustar o treino" in t and "Com 3 treinos por semana, cintura de 96 cm para 88 cm" in t and "undefined" not in t
  assert "cardiorrespiratória" in A.inner_text("#faWrap").lower()
  x=E("()=>{const x=registo();LIST.unshift(x);limparTudo();const v=$('mp_feitos').value;abrirRegisto(x);return[v,$('mp_feitos').value,$('mp_alim').value,$('mp_dec').value,R.ciclo.v]}");assert x==["","3","2","ajustar","plano"],x
  m=E("()=>{const P=LIST[1];P.meta={...P.meta,met:'mg',alvo:28,lab:'% massa gorda',un:'%'};LIST=[P];P.met='jp3';reavaliar(P);$('data').value=today();$('m_bio').checked=true;$('bio').value=30;calc();return[R.ciclo.v,R.mud.find(q=>q.l==='%MG').txt,R.meta.estado]}");assert m[0]=="metodo" and m[1]=="não comparável" and "não comparável" in m[2],m
  # semáforo, na etapa Segurança
  A.click("#sec-pq .dorB");A.wait_for_timeout(200);A.select_option("#dr_d","4");A.select_option("#dr_m","sim");A.select_option("#dr_t","igual");A.fill("#dr_l","joelho direito");assert "Amarelo" in A.inner_text("#dr_o");A.screenshot(path="/tmp/c_dor.png");A.set_viewport_size({"width":390,"height":800});A.wait_for_timeout(200);assert E("()=>$('setBox').scrollWidth<=$('setBox').clientWidth+1");A.click("#dr_j");A.wait_for_timeout(200);assert "Pior dor 4/10" in A.input_value("#obs")
  print("ERRS",errs);assert not errs
finally: srv.kill()
