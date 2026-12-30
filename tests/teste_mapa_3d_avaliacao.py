"""v69: o mapa corporal da avaliação é a figura 3D da ficha, parada de frente: acompanha as medidas escritas (anéis e etiquetas
só nas medidas escritas, diferença face à anterior), não roda, e sem altura/peso volta ao mapa desenhado de sempre."""
from playwright.sync_api import sync_playwright
import os,subprocess,time
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
srv=subprocess.Popen(["python3","-m","http.server","8834"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
INI="try{sessionStorage.setItem('lp-unlocked','1');localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-fs','0');localStorage.setItem('lp-modo','full')}catch(e){}"
def pinta(A,vals):
  A.evaluate("""v=>{for(const [k,x] of Object.entries(v)){const e=document.getElementById(k);e.value=x==null?'':x;e.dispatchEvent(new Event('input',{bubbles:true}))}}""",vals)
try:
 with sync_playwright() as p:
  b=p.chromium.launch(args=["--use-gl=swiftshader","--enable-webgl","--ignore-gpu-blocklist"]);errs=[]
  for W,H,T in [(1366,900,False),(390,844,True)]:
    c=b.new_context(viewport={"width":W,"height":H},has_touch=T,is_mobile=T);c.add_init_script(INI)
    A=c.new_page();A.on("pageerror",lambda e:errs.append(str(e)));A.on("console",lambda m:m.type=="error" and errs.append(m.text[:200]))
    A.goto("http://localhost:8834/index.html");A.wait_for_timeout(2500);A.click("#bDemo");A.wait_for_timeout(800)
    pinta(A,{"altura":176,"peso":80,"cintura":88,"anca":100,"per_torax":102,"per_braco":34,"per_coxa":56,"per_gemeo":None})
    A.wait_for_timeout(1800);A.evaluate("secAtiva('sec-fim')");A.wait_for_timeout(300);A.evaluate("document.getElementById('bodyWrap').scrollIntoView()");A.wait_for_timeout(600)
    assert A.is_visible("#bodyMap .bm3C") and not A.query_selector("#bodyMap svg.body"),A.inner_html("#bodyMap")[:200]
    lab=A.get_attribute("#bodyMap .bm3C","aria-label");assert "Cintura 88,0 cm" in lab and "Tórax 102,0" in lab and "Gémeo" not in lab,lab
    px=A.evaluate("(()=>{const E=__lpBM3.E,g=E.gl,cv=__lpBM3.cv,d=new Uint8Array(4);let n=0;for(let i=0;i<9;i++){g.readPixels(Math.round(cv.width/2),Math.round(cv.height*(1-(.1+i*.05))),1,1,g.RGBA,g.UNSIGNED_BYTE,d);if(d[3]>0)n++}return n})()")
    A.locator("#bodyWrap").screenshot(path="/tmp/bm3_dbg.png");assert px>=6,f"figura desenhada ({px}/9)"
    # a figura tem os perímetros escritos (fita à volta da malha)
    med=A.evaluate("__lpBM3.M.medido");assert abs(med["cintura"]-88)<.9 and abs(med["peito"]-102)<1,med
    # parada: nenhum pedido de desenho contínuo
    n0=A.evaluate("__lpBM3.desenhado");A.wait_for_timeout(700);assert A.evaluate("__lpBM3.desenhado")==n0,"a figura não deve animar sozinha"
    # escrever acompanha: cintura muda, a figura refaz-se (uma vez por pausa, não por tecla)
    for v in ["9","95"]: pinta(A,{"cintura":v})
    A.wait_for_timeout(700);assert "Cintura 95,0 cm" in A.get_attribute("#bodyMap .bm3C","aria-label") and abs(A.evaluate("__lpBM3.M.medido.cintura")-95)<.9
    assert A.evaluate("__lpBM3.desenhado")-n0<=2
    if not T: A.locator("#bodyWrap").screenshot(path=f"/tmp/bm3_{W}.png")
    else:
      A.locator("#bodyWrap").screenshot(path=f"/tmp/bm3_{W}.png");assert A.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),"transbordo"
    # sem altura: mapa de sempre
    pinta(A,{"altura":None});A.wait_for_timeout(700);assert A.query_selector("#bodyMap .bm3C") and not A.query_selector("#bodyMap svg.body"),"sem altura continua 3D"
    assert "proporções de referência" in A.inner_text("#bm3N"),A.inner_text("#bm3N")
    pinta(A,{"altura":176});A.wait_for_timeout(900);assert A.query_selector("#bodyMap .bm3C"),"volta à figura"
    # tema claro: o palco continua escuro e legível
    A.evaluate("document.documentElement.dataset.tema='claro'");A.wait_for_timeout(200)
    bg=A.evaluate("getComputedStyle(document.querySelector('.bm3')).backgroundImage");assert "linear-gradient" in bg
    c.close()
  print("ERRS",errs);assert not errs;print("ok")
finally: srv.kill()
