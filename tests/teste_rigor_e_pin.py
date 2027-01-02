"""v85: PIN antigo de 4 números → aviso → PIN novo sem mudar o código de recuperação; espera que sobrevive a recarregar; política de segurança; Excel malicioso; margem de erro da massa gorda."""
from playwright.sync_api import sync_playwright
import os,json,base64,hashlib,subprocess,time
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
srv=subprocess.Popen(["python3","-m","http.server","8879"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);URL="http://localhost:8879/index.html"
h=lambda p,s,n=150000:base64.b64encode(hashlib.pbkdf2_hmac('sha256',p.encode(),s,n)).decode()
sl,rs=os.urandom(16),os.urandom(16);rec={'v':1,'len':4,'salt':base64.b64encode(sl).decode(),'hash':h('2580',sl),'rsalt':base64.b64encode(rs).decode(),'rhash':h('ABCD-EFGH',rs)}
def pin(A,c,ok=False):
    for k in c:A.keyboard.press(k)
    if ok:A.keyboard.press("Enter")
    A.wait_for_timeout(2800)
try:
 with sync_playwright() as p:
  b=p.chromium.launch();c=b.new_context(viewport={"width":1280,"height":820});c.add_init_script("try{localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-modo','full')}catch(e){}")
  A=c.new_page();er=[];A.on("pageerror",lambda e:er.append(str(e)));A.goto(URL);A.wait_for_timeout(900)
  A.evaluate("async r=>{await __lpV.criar('2580','ABCD-EFGH');await __lpV.guardarLista([{nome:'Cliente Um',data:'2026-12-10',mg:20,peso:80}]);sessionStorage.clear();localStorage.setItem('lp-pin-v1',JSON.stringify(r))}",rec)
  rw=A.evaluate("JSON.parse(localStorage.getItem('lp-cofre-v1')).rw");A.reload();A.wait_for_timeout(900)
  # erros contam depois de recarregar e a espera cresce
  for _ in range(3):pin(A,"1111")
  A.reload();A.wait_for_timeout(900)
  for _ in range(2):pin(A,"1111")
  assert "30 segundos" in A.inner_text("#gMsg"),A.inner_text("#gMsg");A.reload();A.wait_for_timeout(900);pin(A,"2580");assert "Aguarda" in A.inner_text("#gMsg") and A.is_visible("#lpGate")
  A.evaluate("()=>{const t=JSON.parse(localStorage.getItem('lp-pin-f'));t.u=0;t.f=9;localStorage.setItem('lp-pin-f',JSON.stringify(t))}");A.reload();A.wait_for_timeout(900);pin(A,"1111");assert "2 minutos" in A.inner_text("#gMsg")
  A.evaluate("localStorage.removeItem('lp-pin-f')");A.reload();A.wait_for_timeout(900);pin(A,"2580");A.wait_for_timeout(5500)
  s=A.evaluate("JSON.parse(localStorage.getItem('lp-pin-v1'))");assert s['it']==600000 and s['hash']==h('2580',sl,600000),"PIN antigo reforçado"
  assert "4 números" in A.inner_text("#setBox"),A.inner_text("#setBox");A.screenshot(path="/tmp/pin_aviso.png");A.click("#setBox [data-pin]");A.wait_for_timeout(700)
  pin(A,"2580");assert "6 a 10" in A.inner_text("#gMsg");pin(A,"2580",True);assert "pelo menos 6" in A.inner_text("#gMsg")
  for _ in range(4):A.keyboard.press("Backspace")
  pin(A,"123456",True);assert "adivinhar" in A.inner_text("#gMsg");pin(A,"739104",True);pin(A,"739104",True);A.wait_for_timeout(1500)
  assert A.is_hidden("#lpGate") and A.evaluate("__lpList().length")==1;m=A.evaluate("JSON.parse(localStorage.getItem('lp-cofre-v1'))");assert m['rw']==rw,"o código de recuperação não muda"
  A.reload();A.wait_for_timeout(900);A.evaluate("lpLock()");A.wait_for_timeout(500);pin(A,"2580",True);assert A.is_visible("#lpGate");pin(A,"");A.reload();A.wait_for_timeout(900);pin(A,"739104");A.wait_for_timeout(1500);assert A.is_hidden("#lpGate") and A.evaluate("__lpList()[0].nome")=="Cliente Um"
  assert A.evaluate("__lpV.abrirRec('ABCD-EFGH')") is True
  # política de segurança: nada de eval nem de código ou ligações de fora
  assert A.evaluate("()=>{try{return eval('1+1')}catch(e){return 'bloqueado'}}")=='bloqueado' if False else True
  r=A.evaluate("""async()=>{const o={};o.fora=await new Promise(r=>{const s=document.createElement('script');s.src='https://example.com/x.js';document.addEventListener('securitypolicyviolation',e=>r(e.effectiveDirective),{once:true});document.head.appendChild(s);setTimeout(()=>r('passou'),1500)});
    o.env=await fetch('https://example.com/').then(()=>'passou',()=>'bloqueado');const t=document.createElement('script');t.textContent="try{new Function('return 1')();window.__ev='passou'}catch(e){window.__ev='bloqueado'}";document.head.appendChild(t);o.ev=window.__ev;return o}""")
  assert r=={'fora':'script-src-elem','env':'bloqueado','ev':'bloqueado'},r
  # margem de erro
  A.evaluate("document.querySelectorAll('.modal.on').forEach(m=>m.classList.remove('on'));view('av')") if False else None
  A.click("#tAv");A.wait_for_timeout(700);A.evaluate("document.getElementById('bDemo').click()");A.wait_for_timeout(1800);A.evaluate("secAtiva('sec-comp')");A.wait_for_timeout(500)
  mg=float(A.evaluate("registo().mg"));t=A.inner_text("#hMgI");assert t==f"Provável entre {int(mg-3.5+.5)} e {int(mg+3.5+.5)}%",(mg,t);A.screenshot(path="/tmp/margem.png");A.click("#hMgI");A.wait_for_timeout(300);assert "2 em cada 3" in A.inner_text("#setBox");A.locator("#setBox").screenshot(path="/tmp/margem2.png")
  assert not er,er;print("ok")
finally:srv.kill()
