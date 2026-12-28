"""v56: ficha do cliente — posição para a idade só com os percentis publicados (preensão Dodds, VO₂máx Cooper, 60+ Rikli & Jones),
   mudança de faixa desde a avaliação anterior, e o SCORE2 e a sarcopenia na secção Saúde."""
from playwright.sync_api import sync_playwright
import os,subprocess,time
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
srv=subprocess.Popen(["python3","-m","http.server","8830"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
INI="try{sessionStorage.setItem('lp-unlocked','1');localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-fs','0');localStorage.setItem('lp-modo','full')}catch(e){}"
DADOS="""()=>{const r=registo();const L=__lpList();const mk=(d,o)=>Object.assign(JSON.parse(JSON.stringify(r)),{nome:'Rosa Lima',sexo:'f',nasc:'1955-03-02',idade:71,data:d,cons:{dados:true,verdade:true},consPC:true},o);
 L.push(mk('2026-06-10',{campos:{t_grip:'15',t_chair:'9',t_tug:'7.5'},testes:{vo2:null}}));
 L.push(mk('2026-11-20',{campos:{t_grip:'22',t_chair:'13',t_tug:'5.0'},testes:{vo2:null},cm:{res:{s2:null,ms:{pres:true,sim:3}}},sarc:{res:['n','Sarcopenia provável','']}}));view('cli')}"""
try:
 with sync_playwright() as p:
  b=p.chromium.launch();errs=[]
  # faixas: limites incluídos como na classificação da app
  for W,H in [(1366,860),(390,844)]:
    c=b.new_context(viewport={"width":W,"height":H});c.add_init_script(INI)
    A=c.new_page();A.on("pageerror",lambda e:errs.append(str(e)));A.goto("http://localhost:8830/index.html");A.wait_for_timeout(2500)
    f=lambda t,v,a=71,s='f',k='t_'+'x':A.evaluate("([t,v,a,s])=>{const T=__lpPI.T.find(z=>z.id===t);const x={sexo:s,idade:a,campos:{['t_'+t]:String(v)},testes:{vo2:v}};const r=__lpPI.faixa(T,x);return r&&r.lab}",[t,v,a,s])
    # Rikli & Jones, mulheres 70–74: cadeira 10–15; TUG 4,9–7,1 s (menos é melhor)
    assert [f('chair',9),f('chair',10),f('chair',15),f('chair',16)]==['abaixo do P25','entre P25 e P75','entre P25 e P75','acima do P75']
    assert [f('tug',4.8),f('tug',4.9),f('tug',7.1),f('tug',7.2)]==['acima do P75','entre P25 e P75','entre P25 e P75','abaixo do P25']
    # Dodds, mulheres 70 anos: P10 16, P25 20, P50 24, P75 27, P90 31
    assert [f('grip',15,70),f('grip',20,70),f('grip',26,70),f('grip',31,70)]==['abaixo do P10','entre P25 e P50','entre P50 e P75','acima do P90'],[f('grip',15,70),f('grip',20,70),f('grip',26,70),f('grip',31,70)]
    # Cooper, homens 40–49: P40 38,5 · P60 42,4 · P80 46,4 · P95 52,5
    assert [f('vo2',38,45,'m'),f('vo2',43,45,'m'),f('vo2',53,45,'m'),f('vo2',40,85,'m')]==['abaixo do P40','entre P60 e P80','acima do P95',None]
    A.click("#bDemo");A.wait_for_timeout(500);A.evaluate(DADOS);A.wait_for_timeout(900)
    A.locator("#hist [data-ficha='Rosa Lima']").first.click();A.wait_for_timeout(1300);assert A.is_visible("#fiPi"),errs
    t=A.inner_text("#fiPi");assert "Força de preensão" in t and "Levantar da cadeira" in t and "Sentado, 2,44 m e voltar" in t,t
    assert "↑ antes abaixo do P10" in t and A.locator("#fiPi .piL li").count()==3,t
    s=A.inner_text("#fiSau");assert "Síndrome metabólica" in s and "Sarcopenia provável" in s,s
    A.locator("#fiPi").scroll_into_view_if_needed();A.wait_for_timeout(200);A.locator("#fiPi").screenshot(path=f"/tmp/pi_{W}.png")
    assert not A.evaluate("(()=>{const f=document.getElementById('ficha');return f.scrollWidth>f.clientWidth})()"),"transborda"
    c.close()
  print("ERRS",errs);assert not errs;print("ok")
finally:srv.kill()
