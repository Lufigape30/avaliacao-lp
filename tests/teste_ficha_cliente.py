"""v46: ficha do cliente — abre pelo nome, próximo passo, números com veredicto honesto (erro de medida, casa vs presencial),
gráfico por medida, linha do tempo, ações, voltar atrás; sem transbordo no telemóvel."""
from playwright.sync_api import sync_playwright
import os,subprocess,time
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
srv=subprocess.Popen(["python3","-m","http.server","8814"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
INI="try{sessionStorage.setItem('lp-unlocked','1');localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-fs','0');localStorage.setItem('lp-modo','full')}catch(e){};addEventListener('unhandledrejection',e=>console.error('UR '+(e.reason&&e.reason.stack||e.reason)))"
DADOS="""()=>{const r=registo();const L=__lpList();const mk=(d,o)=>Object.assign(JSON.parse(JSON.stringify(r)),{nome:'Maria Freitas',sexo:'f',nasc:'1991-06-02',obj:'Perda de gordura',tel:'912345678',data:d,cons:{dados:true,verdade:true,partilha:true,fotos:true,sup:false},consPC:true},o);
 L.push(mk('2026-06-10',{peso:72.4,mg:31.2,cintura:86,reav:'2026-08-05'}));L.push(mk('2026-08-04',{peso:70.9,mg:29.6,cintura:83.5,reav:'2026-09-29'}));
 L.push(mk('2026-09-30',{peso:70.3,mg:25.1,cintura:82,reav:'2026-11-25'}));L.push(mk('2026-11-20',{peso:69.8,mg:24.3,cintura:80.6,reav:'2026-12-18',dist:{ids:['peso','cintura']}}));view('cli')}"""
try:
 with sync_playwright() as p:
  b=p.chromium.launch();errs=[]
  for W,H,T in [(1366,860,False),(390,844,True)]:
    c=b.new_context(viewport={"width":W,"height":H},has_touch=T,is_mobile=T);c.add_init_script(INI)
    A=c.new_page();A.on("pageerror",lambda e:errs.append(str(e)));A.on("console",lambda m:m.type=="error" and errs.append(m.text[:200]))
    A.goto("http://localhost:8814/index.html");A.wait_for_timeout(2500);A.click("#bDemo");A.wait_for_timeout(500);A.evaluate(DADOS);A.wait_for_timeout(1000)
    A.locator("#hist [data-ficha='Maria Freitas']").first.click();A.wait_for_timeout(1200);assert A.is_visible("#ficha"),errs
    t=A.inner_text("#ficha")
    assert "Próximo passo".upper() in t.upper() and "Reavaliação em atraso" in t,t[:400]
    assert "35 anos" in t and "4 avaliações" in t and "Cliente desde" in t
    # massa gorda: −3,0 pp entre 04/08 e 30/09 seria real; última (−0,8 pp) está dentro do erro
    k=A.inner_text(".fiK[data-fi-s=mg]");assert "Dentro do erro de medida" in k,k
    # peso e cintura: a última foi em casa e não há outra em casa → não se compara com presencial
    assert "Primeira medição em casa" in A.inner_text(".fiK[data-fi-s=peso]")
    assert A.locator(".fiCh .pt").count()==4 and A.locator(".fiCh .pt.c").count()==1 and A.locator(".fiCh .fiBand").count()==1
    A.click(".fiSs [data-fi-s=cintura]");A.wait_for_timeout(300);assert "Evolução de Cintura" in A.get_attribute(".fiCh","aria-label")
    assert A.locator(".fiTl li").count()==4 and "Avaliação à distância" in A.inner_text(".fiTl")
    assert not A.evaluate("(()=>{const f=document.getElementById('ficha');return f.scrollWidth>f.clientWidth})()"),"transborda"
    # menu de mais ações abre por cima da ficha; voltar fecha o menu e depois a ficha
    A.click(".fiTop .fiMais");A.wait_for_timeout(300);assert A.evaluate("setModal.classList.contains('on')")
    A.go_back();A.wait_for_timeout(400);assert not A.evaluate("setModal.classList.contains('on')") and A.is_visible("#ficha")
    A.go_back();A.wait_for_timeout(400);assert A.is_hidden("#ficha")
    # tocar num ponto do gráfico abre essa avaliação
    A.locator("#hist [data-ficha='Maria Freitas']").first.click();A.wait_for_timeout(1000);A.locator(".fiCh .pt").nth(1).dispatch_event("click");A.wait_for_timeout(800)
    assert A.is_hidden("#ficha") and A.input_value("#nome")=="Maria Freitas" and A.input_value("#data")=="2026-08-04",A.input_value("#data")
    # reavaliar a partir da ficha
    A.evaluate("view('cli')");A.wait_for_timeout(500);A.locator("#hist [data-ficha='Maria Freitas']").first.click();A.wait_for_timeout(1000)
    A.click(".fiDock [data-fi-a=reav]");A.wait_for_timeout(800);assert A.is_hidden("#ficha") and A.input_value("#nome")=="Maria Freitas"
    c.close()
  assert not errs,errs
  print("ok")
finally:srv.terminate()
