"""v54: saúde cardiometabólica: SCORE2 (exemplos do artigo original ao décimo), categorias da ESC por idade, síndrome
   metabólica (5 critérios), glicemia e HbA1c (ADA), unidades, validação de valores, casos em que o SCORE2 não se aplica,
   gravar e reabrir, reavaliação, carta ao médico e os dois PDF."""
from playwright.sync_api import sync_playwright
import os,subprocess,time,datetime
RAIZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));DOCS=os.path.join(RAIZ,"docs")
srv=subprocess.Popen(["python3","-m","http.server","8828"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1.2)
def nasc(idade):
    h=datetime.date.today();return (h.replace(year=h.year-idade)-datetime.timedelta(days=10)).isoformat()
try:
 with sync_playwright() as p:
  b=p.chromium.launch();errs=[]
  for vw in [(1280,860),(390,844)]:
    c=b.new_context(viewport={"width":vw[0],"height":vw[1]},accept_downloads=True)
    c.add_init_script("try{sessionStorage.setItem('lp-unlocked','1');localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-fs','0');localStorage.setItem('lp-modo','full')}catch(e){}")
    A=c.new_page();A.on("pageerror",lambda e:errs.append(str(e)));A.goto("http://localhost:8828/index.html");A.wait_for_timeout(2500)
    # 1) o modelo reproduz os exemplos do artigo (50 anos, fumador, PAS 140, CT 5,5, HDL 1,3 mmol/L)
    ex=A.evaluate("[['m','baixo'],['m','muitoAlto'],['f','baixo'],['f','muitoAlto']].map(([s,r])=>Math.round(__lpCM.score2(s,50,1,140,5.5,1.3,r)*10)/10)")
    assert ex==[5.9,14.0,4.2,13.7],ex
    assert A.evaluate("[__lpCM.score2Cat(2.4,45)[1],__lpCM.score2Cat(2.5,45)[1],__lpCM.score2Cat(7.5,45)[1],__lpCM.score2Cat(4.9,55)[1],__lpCM.score2Cat(10,69)[1]]")==['Baixo a moderado','Alto','Muito alto','Baixo a moderado','Muito alto']
    # 2) no formulário: homem de 50 anos, região moderada
    A.click("#bDemo");A.wait_for_timeout(600)
    A.evaluate(f"()=>{{const s=(i,v)=>{{const e=document.getElementById(i);e.value=v;e.dispatchEvent(new Event('input',{{bubbles:true}}))}};document.getElementById('sx_m').checked=true;s('nasc','{nasc(50)}');s('pas','140');s('pad','82');s('cintura','100')}}")
    A.evaluate("secAtiva('sec-pq')");A.wait_for_timeout(200)
    A.select_option("#cm_u","mmol");A.fill("#cm_ct","5.5");A.fill("#cm_hdl","1.3");A.fill("#cm_tg","2.0");A.fill("#cm_gl","5.8");A.select_option("#cm_fum","sim");A.select_option("#cm_dc","nenhuma");A.wait_for_timeout(300)
    esp=A.evaluate("Math.round(__lpCM.score2('m',50,1,140,5.5,1.3,'moderado')*10)/10");t=A.inner_text("#cmRes")
    assert f"{esp:.1f}".replace(".",",") in t,(esp,t);assert ("Muito alto" if esp>=10 else "Alto" if esp>=5 else "Baixo") in t,t
    assert "4 de 5" in t and "Critérios presentes" in t,t;assert "Intervalo de pré-diabetes" in t,t;assert "Levar ao médico" in t,t;assert "sem tabaco" in t,t
    A.locator("#cmRes").scroll_into_view_if_needed();A.screenshot(path=f"/tmp/cm_{vw[0]}.png",full_page=False)
    r=A.evaluate("registo().cm");assert abs(r['ct']-5.5*38.67)<0.01 and r['res']['ms']['sim']==4 and r['res']['s2']['cat'],r
    # 3) unidades: mmol/L → mg/dL converte os valores
    A.select_option("#cm_u","mg");A.wait_for_timeout(200);assert A.input_value("#cm_ct")=="213" and A.input_value("#cm_hdl")=="50",(A.input_value("#cm_ct"),A.input_value("#cm_hdl"))
    assert f"{esp:.1f}".replace(".",",") in A.inner_text("#cmRes")
    # 4) validação: HDL maior que o total, valor em mmol com mg/dL escolhido
    A.fill("#cm_hdl","250");A.wait_for_timeout(200);t=A.inner_text("#cmRes");assert "fora do intervalo plausível" in t or "não pode ser maior" in t,t
    A.fill("#cm_hdl","5");A.wait_for_timeout(200);assert "parece estar em mmol/L" in A.inner_text("#cmRes")
    A.fill("#cm_hdl","50");A.wait_for_timeout(200)
    # 5) não se aplica: diabetes; 72 anos: HeartScore; 35 anos: só a partir dos 40
    A.select_option("#cm_dc","dm");A.wait_for_timeout(200);assert "Não se aplica" in A.inner_text("#cmRes")
    A.select_option("#cm_dc","nenhuma");A.evaluate(f"()=>{{const e=document.getElementById('nasc');e.value='{nasc(72)}';e.dispatchEvent(new Event('input',{{bubbles:true}}))}}");A.wait_for_timeout(200)
    assert "HeartScore" in A.inner_text("#cmRes")
    A.evaluate(f"()=>{{const e=document.getElementById('nasc');e.value='{nasc(35)}';e.dispatchEvent(new Event('input',{{bubbles:true}}))}}");A.wait_for_timeout(200)
    assert "a partir dos 40" in A.inner_text("#cmRes")
    A.evaluate(f"()=>{{const e=document.getElementById('nasc');e.value='{nasc(50)}';e.dispatchEvent(new Event('input',{{bubbles:true}}))}}");A.wait_for_timeout(200)
    # 6) análises antigas
    A.fill("#cm_dt",(datetime.date.today()-datetime.timedelta(days=500)).isoformat());A.wait_for_timeout(200);assert "mais de 12 meses" in A.inner_text("#cmRes")
    A.fill("#cm_dt",(datetime.date.today()-datetime.timedelta(days=20)).isoformat());A.wait_for_timeout(200)
    # 7) gravar e reabrir; limpar; reavaliar traz as análises recentes
    x=A.evaluate("registo()");A.evaluate("document.getElementById('bNew').click()");A.wait_for_timeout(300);assert A.input_value("#cm_ct")=="" and A.input_value("#cm_fum")=="",(A.input_value("#cm_ct"),A.input_value("#cm_fum"),A.evaluate("String(limparTudo).slice(0,80)"))
    A.evaluate("x=>__lpAbrir(x)",x);A.wait_for_timeout(300);assert A.input_value("#cm_ct")=="213" and A.input_value("#cm_fum")=="sim" and A.input_value("#cm_dc")=="nenhuma"
    A.evaluate("x=>__lpReav(x)",x);A.wait_for_timeout(300);assert A.input_value("#cm_ct")=="213",(A.input_value("#cm_ct"),A.input_value("#cm_dt"),A.input_value("#data"),x["cm"]["dt"],A.input_value("#cm_fum"))
    A.evaluate("x=>__lpAbrir(x)",x);A.wait_for_timeout(300)
    # 8) carta ao médico leva o SCORE2 e as análises
    cd=A.evaluate("__lpCM.carta()");assert any("SCORE2" in m for m in cd['M']) and any("síndrome metabólica" in m for m in cd['M']),cd['M'];assert any("Análises" in d[0] for d in cd['D']),cd['D']
    # 9) PDF técnico e do cliente
    if vw[0]==1280:
      with A.expect_download(timeout=30000) as d:A.evaluate("document.querySelector('#bPdf').click()")
      d.value.save_as("/tmp/cm_tec.pdf")
      with A.expect_download(timeout=30000) as d:A.evaluate("document.querySelector('#bPdfC').click()")
      d.value.save_as("/tmp/cm_cli.pdf")
    c.close()
  print("ERRS",errs);assert not errs
  t=subprocess.run(["pdftotext","/tmp/cm_tec.pdf","-"],capture_output=True,text=True).stdout;assert "Saúde cardiometabólica" in t and "SCORE2" in t and "Síndrome metabólica" in t,t[-1500:]
  t=subprocess.run(["pdftotext","/tmp/cm_cli.pdf","-"],capture_output=True,text=True).stdout;assert "O teu coração em números" in t and "médico de família" in t,t[-1500:]
  print("ok")
finally:srv.kill()
