"""v64: estúdio corporal na ficha do cliente — figura 3D construída a partir das medidas (cada anel com o perímetro medido),
Antes ⟷ Agora, vistas, medidas estimadas assinaladas, pontos fortes / a melhorar; sem altura cai para os números de sempre."""
from playwright.sync_api import sync_playwright
import os,subprocess,time,math
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
srv=subprocess.Popen(["python3","-m","http.server","8833"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
INI="try{sessionStorage.setItem('lp-unlocked','1');localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-fs','0');localStorage.setItem('lp-modo','full')}catch(e){}"
DADOS="""()=>{const r=registo();const L=__lpList();const mk=(n,d,o)=>Object.assign(JSON.parse(JSON.stringify(r)),{nome:n,sexo:'m',nasc:'1990-06-02',data:d},o);
 L.push(mk('Rui Teste','2026-06-10',{peso:92,altura:178,cintura:101,anca:106,per:{braco:33,torax:106,coxa:60,gemeo:39},mg:26}));
 L.push(mk('Rui Teste','2026-12-20',{peso:84,altura:178,cintura:92,anca:100,per:{braco:34,torax:102,coxa:57},mg:17.7}));
 L.push(mk('Ana Sem Altura','2026-12-20',{sexo:'f',peso:60,altura:null,cintura:70,anca:95,per:{}}));
 L.push(mk('Eva Uma','2026-12-20',{sexo:'f',peso:61,altura:166,cintura:72,anca:97,per:{braco:27,torax:88,coxa:54,gemeo:35}}));view('cli')}"""
try:
 with sync_playwright() as p:
  b=p.chromium.launch(args=["--use-gl=swiftshader","--enable-webgl","--ignore-gpu-blocklist"]);errs=[]
  for W,H,T in [(1366,860,False),(390,844,True)]:
    c=b.new_context(viewport={"width":W,"height":H},has_touch=T,is_mobile=T);c.add_init_script(INI)
    A=c.new_page();A.on("pageerror",lambda e:errs.append(str(e)));A.on("console",lambda m:m.type=="error" and errs.append(m.text[:200]))
    A.goto("http://localhost:8833/index.html");A.wait_for_timeout(2500);A.click("#bDemo");A.wait_for_timeout(500);A.evaluate(DADOS);A.wait_for_timeout(800)
    # 1) a malha respeita os perímetros: cada anel tem exatamente o perímetro medido
    if not T:
      r=A.evaluate("""(async()=>{await __lpEC3.pronto();const o={};for(const [n,d] of [['Rui Teste','2026-12-20'],['Rui Teste','2026-06-10'],['Eva Uma','2026-12-20']]){const x=__lpList().find(y=>y.nome===n&&y.data===d),M=__lpEC.ecMed(x),G=__lpEC3.corpo(M);
        o[n+d]={med:G.medido,P:M.P,est:M.est,nv:G.pos.length/3,H:Math.max(...G.pos.filter((_,i)=>i%3===1))}}return o})()""")
      for k,v in r.items():
        for m,val in v["med"].items(): assert abs(val-v["P"][m])/v["P"][m]<.01,(k,m,val,v["P"][m])
        assert v["nv"]<65000 and abs(v["H"]-(178 if "Rui" in k else 166))<1.5,(k,v["H"])
      x=r["Rui Teste2026-12-20"];assert x["P"]["cintura"]==92 and x["P"]["peito"]==102 and x["est"]=={"gemeo":1},x
      print("perímetros da figura (Rui, agora):",{k:round(v,1) for k,v in x["med"].items()})
    A.locator("#hist [data-ficha='Rui Teste']").first.click();A.wait_for_timeout(2500)
    assert A.is_visible("#ecS") and A.evaluate("!!__lpEC.EC.gl&&__lpEC.EC.on")
    px=A.evaluate("(()=>{const E=__lpEC.EC.gl,g=E.gl,cv=document.getElementById('ecCv'),d=new Uint8Array(4);let n=0;for(let i=0;i<9;i++){g.readPixels(Math.round(cv.width/2),Math.round(cv.height*(.15+i*.08)),1,1,g.RGBA,g.UNSIGNED_BYTE,d);if(d[3]>0)n++}return n})()")
    assert px>=6,f"a figura foi desenhada ({px}/9 pontos no eixo do corpo)"
    t=A.inner_text("#ecS .ecR");assert "102,0" in t and "−4,0 cm" in t and "estimada" in t,t
    assert A.evaluate("document.querySelector('[data-ec-k=gemeo]').classList.contains('est')")
    # 2) Antes ⟷ Agora
    A.evaluate("(()=>{const r=document.getElementById('ecT');r.value=0;r.dispatchEvent(new Event('input'))})()");A.wait_for_timeout(300)
    assert "106,0" in A.inner_text("[data-ec-v=peito]") and A.inner_text("[data-ec-d=peito]")==""
    A.evaluate("(()=>{const r=document.getElementById('ecT');r.value=100;r.dispatchEvent(new Event('input'))})()");A.wait_for_timeout(300);assert "102,0" in A.inner_text("[data-ec-v=peito]")
    # 3) vistas e destaque
    A.click("[data-ec-vw=l]");A.wait_for_timeout(1300);ang=A.evaluate("__lpEC.EC.ang");assert abs(math.atan2(math.sin(ang-math.pi/2),math.cos(ang-math.pi/2)))<.05,ang
    assert A.get_attribute("[data-ec-vw=r]","aria-pressed")=="false"
    A.click("[data-ec-vw=f]");A.wait_for_timeout(1300);ang=A.evaluate("__lpEC.EC.ang");assert abs(math.atan2(math.sin(ang),math.cos(ang)))<.05,ang
    A.click("[data-ec-vw=r]");A.wait_for_timeout(200);assert A.get_attribute("[data-ec-vw=r]","aria-pressed")=="true" and A.evaluate("__lpEC.EC.auto")
    A.click("[data-ec-k=cintura]");A.wait_for_timeout(150);assert A.evaluate("__lpEC.EC.hi")=="cintura" and A.evaluate("document.querySelector('[data-ec-k=cintura]').classList.contains('on')")
    # 4) os números principais continuam a escolher o gráfico de evolução
    A.click(".ecL .fiK[data-fi-s=cintura]");A.wait_for_timeout(300);assert A.evaluate("document.querySelector('#fiEvo [data-fi-s=cintura]').getAttribute('aria-selected')")=="true"
    # 5) pontos fortes e a melhorar
    fm=A.inner_text(".ecFM");assert "% de gordura" in fm and "Cintura / altura" in fm and "Nada aqui é diagnóstico" in fm,fm
    A.locator("#ficha").screenshot(path=f"/tmp/ec_teste_{W}.png") if not T else None
    # sem transbordo no telemóvel
    if T: assert A.evaluate("document.getElementById('ficha').scrollWidth<=innerWidth+1"),"transbordo"
    # 6) fechar liberta o 3D
    A.click("[data-fi-x]");A.wait_for_timeout(300);assert A.evaluate("!__lpEC.EC.on&&!__lpEC.EC.gl")
    # 7) uma só avaliação: sem comparação; sem altura: números de sempre, sem figura
    A.locator("#hist [data-ficha='Eva Uma']").first.click();A.wait_for_timeout(1500);assert A.is_visible("#ecS") and not A.query_selector("#ecT")
    A.click("[data-fi-x]");A.wait_for_timeout(300)
    A.locator("#hist [data-ficha='Ana Sem Altura']").first.click();A.wait_for_timeout(1500);assert not A.query_selector("#ecS") and A.is_visible(".fiKs") and "falta altura" in A.inner_text("#ecS0"),A.inner_text("#ficha")[:300]
    A.click("[data-fi-x]");c.close()
  print("ERRS",errs);assert not errs;print("ok")
finally: srv.kill()
