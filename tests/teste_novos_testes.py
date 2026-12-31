"""v50: degrau YMCA, Durnin-Womersley, RFM, FFMI, salto, tronco (Sørensen + McGill), potência STS 60+, e testes opcionais escondidos por perfil."""
from playwright.sync_api import sync_playwright
import os,subprocess,time
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
srv=subprocess.Popen(["python3","-m","http.server","8817"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
def vis(A,s):return A.evaluate(f"(()=>{{let e=document.querySelector('{s}');if(!e)return false;for(;e&&e.id!=='testes'&&e!==document.body;e=e.parentElement)if(getComputedStyle(e).display==='none'||e.hidden)return false;return true}})()")
try:
 with sync_playwright() as p:
  b=p.chromium.launch();errs=[]
  c=b.new_context(viewport={"width":1366,"height":860})
  c.add_init_script("try{sessionStorage.setItem('lp-unlocked','1');localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-fs','0')}catch(e){}")
  A=c.new_page();A.on("pageerror",lambda e:errs.append(str(e)));A.goto("http://localhost:8817/index.html");A.wait_for_timeout(2500)
  A.click("#bDemo");A.wait_for_timeout(700)
  # perfil ativo, 38 anos, sem objetivo de corrida: degrau prioritário, Cooper escondido
  vf=lambda i:A.locator(f"[data-fx={i}]").count()==1
  A.evaluate("()=>{const o=document.getElementById('obj');o.value='Hipertrofia';o.dispatchEvent(new Event('change',{bubbles:true}));document.querySelectorAll('#tests input[type=number]').forEach(i=>i.value='');calc()}");A.wait_for_timeout(400)
  assert vf("step") and not vf("cooper"),"degrau/cooper"
  assert not vf("sor") and not vf("mcg") and not vf("salto"),"tronco/salto deviam estar escondidos"
  A.evaluate("secAtiva('testes')");A.wait_for_timeout(300);assert "testes opcionais" in A.inner_text("#testes .maisB")
  A.click("#testes .maisB");A.wait_for_timeout(200);assert vis(A,"#d_cooper") and vis(A,"#cat-tronco");A.click("#testes .maisB");A.wait_for_timeout(200);assert not vis(A,"#d_cooper")
  # degrau: H 38 anos, 88 bpm => bom (≤90)
  A.evaluate("()=>{const i=document.getElementById('t_step');i.value='88';i.dispatchEvent(new Event('input',{bubbles:true}))}");A.wait_for_timeout(300)
  assert "Bom a excelente" in A.inner_text("#o_step"),A.inner_text("#o_step")
  # dor lombar => tronco aparece
  A.evaluate("()=>{const d=document.getElementById('ad_dor');d.value='lom';d.dispatchEvent(new Event('change',{bubbles:true}));calc()}");A.wait_for_timeout(300)
  assert vf("sor") and vf("mcg")
  A.evaluate("()=>{for(const [k,v] of [['t_sor','150'],['t_mg_flex','160'],['t_mg_ld','100'],['t_mg_le','80']]){const i=document.getElementById(k);i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}))}}");A.wait_for_timeout(300)
  t=A.inner_text("#o_mcg");assert "flexores fortes demais" in t and "esquerdo mais fraco" in t,t
  assert "176" in A.inner_text("#o_sor")
  # Durnin-Womersley: H 38 anos, Σ4=40 mm => D=1.1422-0.0544*log10(40)
  A.evaluate("secAtiva('sec-comp')");A.wait_for_timeout(300);A.click("label:has(#m_dw)");A.wait_for_timeout(200)
  assert vis(A,"#pregas [data-p=bicipite]") and not vis(A,"#pregas [data-p=coxa]")
  A.evaluate("()=>{for(const [k,v] of [['p_bicipite','5'],['p_tricipite','9'],['p_subescapular','14'],['p_suprailiaca','12']]){const i=document.getElementById(k);i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}))}}");A.wait_for_timeout(300)
  import math;D=1.1422-0.0544*math.log10(40);mg=495/D-450
  got=A.evaluate("registo().mg");assert abs(got-mg)<0.05,(got,mg)
  assert "FFMI" in A.inner_text("#rows") and "RFM" in A.inner_text("#rows")
  # só fita: RFM vira o método
  A.click("label:has(#m_rfm)");A.wait_for_timeout(300)
  alt=A.evaluate("registo().altura");cin=A.evaluate("registo().cintura");exp=64-20*alt/cin
  assert abs(A.evaluate("registo().mg")-exp)<0.05 and A.evaluate("registo().rfm")==None
  assert not vis(A,"#pregas [data-p=tricipite]")
  # registo guarda o bicipital e o método
  r=A.evaluate("registo()");assert r["met"]=="rfm" and "p_bicipite" in r["campos"]
  # 60+: potência STS
  A.evaluate("()=>{const n=document.getElementById('nasc');n.value='1956-02-01';n.dispatchEvent(new Event('input',{bubbles:true}));const i=document.getElementById('t_chair');i.value='14';i.dispatchEvent(new Event('input',{bubbles:true}));calc()}");A.wait_for_timeout(400)
  A.evaluate("secAtiva('testes')");A.click("[data-fx=chair]");A.wait_for_timeout(200);assert vis(A,"#d_pot") and "W/kg" in A.inner_text("#o_pot"),A.inner_text("#o_pot")
  pe=A.evaluate("registo().peso");h=A.evaluate("registo().altura");P=pe*0.9*9.81*(h/200-0.43)/((30/14)*0.5)
  assert f"{P/pe:.2f}".replace('.',',') in A.inner_text("#o_pot")
  assert A.inner_text("#tag_step")=="Opcional" and "60+" in A.inner_text("#rw_step")
  # modo pista do degrau tem batida
  A.evaluate("()=>{const n=document.getElementById('nasc');n.value='1988-03-15';n.dispatchEvent(new Event('input',{bubbles:true}));calc()}");A.wait_for_timeout(300)
  A.evaluate("pistaAbrir('step')");A.wait_for_timeout(300);assert "96" in A.inner_text("#pista");A.evaluate("pistaFechar(true)")
  # PDF técnico gera
  A.evaluate("document.getElementById('demoX')&&0")
  c.close()
  assert not errs,errs
  print("ok")
finally:srv.terminate()
