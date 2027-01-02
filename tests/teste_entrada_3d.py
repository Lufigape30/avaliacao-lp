"""v73: entrada com o corpo 3D de referência, saudação pela hora, PIN sem cortes em qualquer ecrã; sem WebGL continua a abrir."""
from playwright.sync_api import sync_playwright
import os,subprocess,time
D=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'docs');srv=subprocess.Popen(['python3','-m','http.server','8874'],cwd=D,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
def espera(P,js,ms=30000): # sem eval: a política de segurança da app não o deixa
    for _ in range(ms//250):
        if P.evaluate("()=>!!("+js+")"):return
        P.wait_for_timeout(250)
    raise AssertionError("esperou demais: "+js[:120])
try:
 with sync_playwright() as p:
  for gl in(True,False):
   b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'] if gl else ['--disable-gpu','--disable-3d-apis'])
   for w,h in((1366,768),(390,844),(360,640),(800,1280),(844,390)):
    c=b.new_context(viewport={'width':w,'height':h},service_workers='block');A=c.new_page();er=[];A.on('pageerror',lambda e:er.append(str(e)));A.clock.set_fixed_time('2027-01-05T16:00:00');A.goto('http://localhost:8874/')
    espera(A,"document.querySelector('#lpGate').classList.contains('g3d')",30000) if gl else A.wait_for_timeout(1500)
    A.wait_for_timeout(1200);R=A.evaluate("[...document.querySelectorAll('#gPad button')].map(x=>x.getBoundingClientRect()).every(r=>r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth)");assert R,(w,h)
    if (w,h)==(1366,768):
     for n in(1,2):
      for k in '258036':A.locator('#gPad button',has_text=k).first.click()
      A.locator('#gPad button').last.click();A.wait_for_timeout(1500)
     A.locator('#gRec button').last.click();A.wait_for_timeout(2500);assert A.is_hidden('#lpGate');A.evaluate('sessionStorage.clear()');A.reload();A.wait_for_timeout(2500);assert A.inner_text('#gT1').replace('\n',' ')=='Boa tarde, Luís.',A.inner_text('#gT1')
    assert not er,er;c.close()
   b.close()
  print('ok')
finally:srv.terminate()
