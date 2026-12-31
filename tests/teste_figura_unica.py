"""v82: a figura do corpo é a mesma em todo o lado: um só acabamento e nenhum desenho 2D, nem sem 3D nem a carregar."""
from playwright.sync_api import sync_playwright
import os,re,glob,subprocess,time
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src="".join(open(f,encoding="utf-8").read() for f in glob.glob(R+"/src/js/app/*.js"))
assert "bodyPath" not in src and "svg.body" not in src and 'class="body"' not in src
assert not re.search(r"u\('claro'\),(?!EC_CLARO)",src),"todas as vistas usam EC_CLARO"
srv=subprocess.Popen(["python3","-m","http.server","8878"],cwd=R+"/docs",stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
INI="try{sessionStorage.setItem('lp-unlocked','1');localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-modo','full')}catch(e){}"
SEM=";const o=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t){return /webgl/.test(t)?null:o.apply(this,arguments)}"
try:
 with sync_playwright() as p:
  b=p.chromium.launch(args=["--use-gl=swiftshader","--enable-webgl","--ignore-gpu-blocklist"]);errs=[]
  for sem in (False,True):
    c=b.new_context(viewport={"width":1366,"height":900});c.add_init_script(INI+(SEM if sem else ""));A=c.new_page();A.on("pageerror",lambda e:errs.append(str(e)))
    A.goto("http://localhost:8878/index.html");A.wait_for_timeout(2500);A.click("#bDemo");A.wait_for_timeout(1800);A.evaluate("secAtiva('sec-fim')");A.wait_for_timeout(500)
    assert A.locator("#bodyMap svg").count()==0
    if sem:assert "92,0 cm" in A.inner_text("#bodyMap") and "não consegue mostrar" in A.inner_text("#bodyMap")
    else:
      assert A.is_visible("#bodyMap .bm3C")
      # o aparelho tira o 3D (falta de memória): a figura volta sozinha
      A.evaluate("__lpBM3.E.gl.getExtension('WEBGL_lose_context').loseContext()");A.wait_for_timeout(2000);assert A.evaluate("!!__lpBM3.E&&!__lpBM3.E.gl.isContextLost()"),"recupera"
    A.evaluate("__lpGM.abrir('cintura')");A.wait_for_timeout(1500);assert A.locator(".gmV svg").count()==0 and (A.locator(".gmF3").count()==(0 if sem else 1))
    c.close()
  assert not errs,errs;print("ok")
finally:srv.kill()
