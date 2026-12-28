"""v57: ligação à Agenda LP: avaliar e ver ficha a partir da agenda, nomes parecidos pedem confirmação, avaliação por terminar
não se perde, sessões entram na Sala PT só com confirmação e sem duplicar, pedidos estragados são ignorados."""
from playwright.sync_api import sync_playwright
import os,subprocess,time,json,base64
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
srv=subprocess.Popen(["python3","-m","http.server","8857"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
INI="try{sessionStorage.setItem('lp-unlocked','1');localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-fs','0');localStorage.setItem('lp-modo','full')}catch(e){}"
H=lambda o:'#agenda='+base64.urlsafe_b64encode(json.dumps(o,ensure_ascii=False).encode()).decode().rstrip('=')
DADOS="""()=>{const r=registo(),L=__lpList();L.push(Object.assign(JSON.parse(JSON.stringify(r)),{nome:'Maria Freitas',sexo:'f',nasc:'1991-06-02',data:'2026-09-30',peso:70,mg:25,reav:'2026-11-25'}));L.push(Object.assign(JSON.parse(JSON.stringify(r)),{nome:'Carlos Antunes',sexo:'m',nasc:'1985-06-02',data:'2026-09-30',peso:80,mg:18,reav:'2026-11-25'}))}"""
try:
 with sync_playwright() as p:
  b=p.chromium.launch();errs=[]
  for W,Ht in [(1366,860),(390,844)]:
    c=b.new_context(viewport={"width":W,"height":Ht});c.add_init_script(INI);A=c.new_page();A.on("pageerror",lambda e:errs.append(str(e)))
    # cliente novo, com acentos, logo ao abrir
    A.goto("http://localhost:8857/index.html"+H({'t':'aval','n':'Inês Gonçalves'}));A.wait_for_timeout(4000)
    assert A.input_value('#nome')=='Inês Gonçalves' and 'agenda' not in A.url,(A.input_value('#nome'),A.url)
    assert A.is_visible('#bAgenda') and 'claude.ai/artifact/' in A.get_attribute('#bAgenda','href')
    vai=lambda o:(A.evaluate("h=>{location.hash=h}",H(o)),A.wait_for_timeout(2300))
    # há uma avaliação a meio: pergunta antes de trocar
    A.click('#email');A.keyboard.type('ines@exemplo.pt');A.wait_for_timeout(300)
    vai({'t':'aval','n':'Maria Freitas'});assert 'por terminar' in A.inner_text('#setBox') and A.input_value('#nome')=='Inês Gonçalves'
    A.click('#setBox [data-ag="0"]');A.evaluate("limparTudo()");A.evaluate(DADOS)
    vai({'t':'aval','n':'maria freitas'});
    if 'on' in (A.get_attribute('#setModal','class') or ''):A.click('#setBox [data-ag="1"]');A.wait_for_timeout(500)
    assert A.input_value('#nome')=='Maria Freitas' and A.input_value('#nasc')=='1991-06-02'
    A.evaluate("limparTudo()")
    # nome parecido: confirma quem é
    vai({'t':'ficha','n':'Carlos'});assert 'Quem é Carlos?' in A.inner_text('#setBox');A.click('#setBox [data-ag="0"]');A.wait_for_timeout(1200);assert A.is_visible('#ficha') and 'Carlos Antunes' in A.inner_text('#ficha')
    A.evaluate("ficha.hidden=true");vai({'t':'ficha','n':'<img src=x onerror=alert(1)>'});assert A.locator('#setBox img').count()==0 and 'ainda não está' in A.inner_text('#setBox');A.click('#setBox [data-ag="0"]')
    # pedidos estragados
    A.evaluate("location.hash='#agenda=%%%'");A.wait_for_timeout(1800);assert not A.evaluate("setModal.classList.contains('on')")
    # sessões: sem cofre não há onde guardar em segurança
    vai({'t':'sessoes','s':[['Maria Freitas','2027-01-04','15:00',60,'ok']]});assert 'Define primeiro um PIN' in A.inner_text('#setBox') and A.locator('#setBox [data-ag]').count()==1;A.click('#setBox [data-ag="0"]')
    # com cofre aberto (simulado)
    A.evaluate("()=>{const g={};const V=window.__lpV;V.aberto=()=>true;V.temCofre=()=>true;V.ler=async k=>g[k]?JSON.parse(g[k]):null;V.gravar=async(k,v)=>{g[k]=JSON.stringify(v)};V.guardarLista=()=>{};window.__g=g}")
    S=[['Maria Freitas','2027-01-04','15:00',60,'ok'],['Carlos Antunes','2027-01-05','17:00',45,'falta']]
    vai({'t':'sessoes','s':S});assert 'cliente novo' in A.inner_text('#setBox');assert not A.evaluate("__g.entre");A.click('#setBox [data-ag="1"]');A.wait_for_timeout(900)
    E=A.evaluate("JSON.parse(__g.entre).pt.map(p=>[p.nome,p.sessoes.map(s=>[s.data,s.h,s.dur,s.estado])])");assert E==[['Maria Freitas',[['2027-01-04','15:00',60,'marcada']]],['Carlos Antunes',[['2027-01-05','17:00',45,'falta']]]],E
    vai({'t':'sessoes','s':S});assert 'em dia' in A.inner_text('#setBox');A.click('#setBox [data-ag="0"]')
    vai({'t':'sessoes','s':[['Maria Freitas','2027-01-04','16:00',60,'feita']]});assert 'muda a hora' in A.inner_text('#setBox');A.click('#setBox [data-ag="1"]');A.wait_for_timeout(900)
    assert A.evaluate("JSON.parse(__g.entre).pt[0].sessoes.map(s=>[s.h,s.estado])")==[['16:00','feita']]
    assert A.evaluate("document.documentElement.scrollWidth<=innerWidth");A.screenshot(path=f"/tmp/ag_{W}.png");c.close()
  assert not errs,errs
  print("ok")
finally:srv.terminate()
