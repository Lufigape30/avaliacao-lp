"""v39: motor do plano (todas as combinações), registo de erros sem dados pessoais e tempo por secção."""
from playwright.sync_api import sync_playwright
import os,subprocess,time,json,re
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
srv=subprocess.Popen(["python3","-m","http.server","8804"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
SET="(o)=>{for(const k in o){const e=document.getElementById(k);if(e.type==='checkbox'||e.type==='radio')e.checked=o[k];else e.value=o[k]}document.getElementById('nome').dispatchEvent(new Event('input',{bubbles:true}))}"
BASE={"nome":"Teste Plano","nasc":"1985-05-05","peso":"70","altura":"170","ativ":"1.375","obj":"Saúde e bem-estar","ad_exp":"","ad_dias":"","ad_min":"","ad_loc":"","ad_mat":"","ad_dor":"","ad_dorN":"","ad_bar1":"","ad_conf":"","t_dsq":"","t_shm":"","t_flex":"","t_bal":"","t_chair":"","q1":False,"q6":False}
try:
 with sync_playwright() as p:
  b=p.chromium.launch();errs=[];c=b.new_context(viewport={"width":1280,"height":860});c.add_init_script("try{localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-modo','full');localStorage.setItem('lp-cockpit','0');localStorage.setItem('lp-fs','0')}catch(e){}")
  A=c.new_page();A.on("pageerror",lambda e:errs.append(str(e)));A.goto("http://localhost:8804/index.html");A.wait_for_timeout(1500)
  for _ in range(2):
    for k in "258036":A.keyboard.press(k)
    A.keyboard.press("Enter");A.wait_for_timeout(400)
  A.wait_for_timeout(2500);A.click("#gRecOk");A.wait_for_timeout(3500)
  def pl(**k):A.evaluate(SET,{**BASE,**k});return A.evaluate("()=>{const p=planoGerar();return{...p,VOL:p.VOL,S:p.S.map(s=>({...s,E:s.E.map(i=>({p:i.p,k:i.k,id:i.id,ns:i.ns,rep:i.rep,alt:i.alt,pausa:i.pausa,par:i.parN,ev:i.e.ev||[],g:!!i.e.g,m:i.e.m||[]}))})),pay:planoPayload(p,'x')}}")
  # matriz completa
  t=A.evaluate("""(BASE)=>{const S=(o)=>{for(const k in o){const e=document.getElementById(k);if(e.type==='checkbox')e.checked=o[k];else e.value=o[k]}};S(BASE);document.getElementById('nome').dispatchEvent(new Event('input',{bubbles:true}));const F=[];let N=0,vz=0;
   for(const obj of ['Força','Hipertrofia','Perda de gordura','Mobilidade e postura','Regresso ao treino / pós-lesão','Saúde e bem-estar']){document.getElementById('obj').value=obj;document.getElementById('nome').dispatchEvent(new Event('input',{bubbles:true}));for(const ex of ['nunca','treina'])for(const d of [1,2,3,4,5,6])for(const m of [20,30,45,60])for(const [l,mt] of [['gin',''],['amb','elas'],['casa','halt,elas,banco'],['casa','elas'],['casa','halt'],['casa','nada']])for(const z of ['','joe','lom','omb','cer,pun','anc,tor'])for(const n of z?['lig','for']:['']){
    S({ad_exp:ex,ad_dias:''+d,ad_min:''+m,ad_loc:l,ad_mat:mt,ad_dor:z,ad_dorN:n});const id=[obj,ex,d,m,l,mt,z,n].join('|');N++;let p;p=planoGerar();if(p.obj!==obj)F.push('obj');if(p.S.some(s=>s.E.length<3)!==p.cuid.some(q=>q.includes('menos de 3')))F.push('aviso '+id);
    if(p.forca+p.cd!==d)F.push('dias '+id);if(ex==='nunca'&&p.forca>3)F.push('ini '+id);const mus={};
    p.S.forEach(s=>{if(s.E.length<2)vz++;if(s.min>m)F.push('tempo '+s.min+' '+id);if(new Set(s.E.map(i=>i.k)).size!==s.E.length)F.push('repetido '+id);
     s.E.forEach(i=>{if((i.e.ev||[]).some(q=>z.split(',').includes(q)))F.push('dor '+i.k+' '+id);if(l==='casa'&&(i.e.g||(i.e.m||[]).some(q=>!mt.includes(q))))F.push('material '+i.k+' '+id);if(l==='casa'&&i.alt&&(PX[i.alt].g||(PX[i.alt].m||[]).some(q=>!mt.includes(q))))F.push('alt '+id);
      if(i.ns<1||i.ns>4)F.push('series '+id);i.e.mu.forEach(q=>(mus[q]=mus[q]||new Set()).add(i.k))})});
    for(const q in mus)if(mus[q].size>4)F.push('>4 '+q+' '+id);
    const h=planoHTML(p);if(/undefined|NaN|\\[object/.test(h))F.push('html '+id);const y=JSON.stringify(planoPayload(p,'x'));if(/null|undefined|NaN/.test(y))F.push('payload '+id);
    const dias=planoPayload(p,'x').sessoes.flatMap(s=>s.diasAtribuidos||[]);if(new Set(dias).size!==dias.length||dias.length!==p.forca)F.push('grelha '+id)}}
   return{N,vz,F:F.slice(0,20),n:F.length}}""",BASE);print(t);assert not t['n'] and t['N']>4000
  # casos concretos
  x=pl(ad_exp="nunca",ad_dias="2",ad_min="30",ad_loc="casa",ad_mat="elas",ad_dor="joe",ad_dorN="lig");print([(s['nome'],s['min'],[(e['k'],e['ns'],e['rep']) for e in s['E']]) for s in x['S']],[(v['nome'],v['ex'],v['d'],v['t']) for v in x['VOL']],x['cuid']);assert x['forca']==2 and all('joe' not in e['ev'] and not e['g'] for s in x['S'] for e in s['E'])
  x=pl(ad_exp="treina",ad_dias="4",ad_min="60",ad_loc="gin",obj="Hipertrofia",ativ="1.55");print([(s['nome'],s['min'],[(e['k'],e['ns'],e['pausa']) for e in s['E']]) for s in x['S']],[(v['nome'],v['ex'],v['d'],v['t']) for v in x['VOL']],x['cuid']);assert x['split'].startswith('Superior') and all(v['ex']>=2 for v in x['VOL'][:6]) and min(v['t'] for v in x['VOL'][:5])>=8
  x=pl(ad_exp="treina",ad_dias="3",ad_min="60",ad_loc="gin");print([(s['nome'],s['min'],[e['k'] for e in s['E']]) for s in x['S']],x['cuid']);assert len(x['S'])==3
  x=pl(t_dsq="0");assert all(e['p']!='sq' for s in x['S'] for e in s['E']) and any('FMS 0' in q for q in x['cuid'])
  x=pl(t_flex="1");assert any('flexões abaixo' in w[1] for w in x['W']) and x['S'][0]['E'][0]['p']=='ph'
  x=pl(nasc="1950-01-01",t_bal="2");assert all(any(e['p']=='eq' for e in s['E']) for s in x['S'])
  x=pl(q1=True);assert any('PAR-Q+' in q for q in x['cuid']) and x['P'][4]=='4–5' and not x['par']
  x=pl(ad_bar1="turnos",ad_dias="2");assert 'diasAtribuidos' not in x['pay']['sessoes'][0]
  # campos no formulário do treinador
  A.click("#tAv")
  A.evaluate(SET,BASE);A.select_option("#ad_loc","casa");A.click("[data-ch=ad_mat] [data-v=halt]");A.click("[data-ch=ad_dor] [data-v=joe]");assert A.is_visible("#ad_dorN") and A.input_value("#ad_dor")=="joe";A.select_option("#ad_dorN","for");A.click("[data-ch=ad_dor] [data-v=nada]");assert A.input_value("#ad_dor")=="nada" and A.input_value("#ad_dorN")=="" and not A.is_visible("#ad_dorN")
  A.locator("#adG").screenshot(path="/tmp/p_campos.png");A.evaluate("document.querySelector('#bPlano').click()");A.wait_for_timeout(300);A.evaluate("document.getElementById('plBox').scrollTop=0");A.wait_for_timeout(300);A.screenshot(path="/tmp/p_plano.png")
  A.set_viewport_size({"width":390,"height":800});A.wait_for_timeout(300);A.screenshot(path="/tmp/p_plano_tel.png");assert A.evaluate("(()=>{const b=document.getElementById('plBox');return b.scrollWidth<=b.clientWidth+1})()");A.set_viewport_size({"width":1280,"height":860});A.evaluate("document.getElementById('plBox').scrollTop=700");A.wait_for_timeout(200);A.screenshot(path="/tmp/p_plano2.png");c.grant_permissions(["clipboard-read","clipboard-write"]);A.click("#plCopy");A.wait_for_timeout(300);t=A.evaluate("navigator.clipboard.readText()");print(t[:1500]);assert "por semana: " in t and "| 2 ×" in t.replace("\u2060","");A.click("#plX")
  # erros: nada pessoal
  A.evaluate("()=>{setTimeout(()=>{JSON.parse('Marta Sousa 912345678')},0);Promise.reject(new Error('falhou luis@x.pt 912345678 \"Ana Dias\" https://a.pt/#pre=XYZ'))}");A.wait_for_timeout(300)
  l=A.evaluate("localStorage.getItem('lp-erros')");print(l);assert len(json.loads(l))==2 and not re.search('Marta|Sousa|912|luis|Ana|XYZ',l);errs=[e for e in errs if 'Marta' not in e and 'falhou' not in e]
  # tempo por secção
  A.evaluate("localStorage.setItem('lp-tempos',JSON.stringify([{d:'2026-12-01',s:{'sec-cli':95,testes:600}},{d:'2026-12-02',s:{'sec-cli':125,testes:700}}]))");A.locator("#nome").click();A.wait_for_timeout(2300);assert A.evaluate("TPO['sec-cli']")>=1
  A.click("#bSet");A.click("[data-diag]");A.wait_for_timeout(500);d=A.inner_text("#setBox");A.screenshot(path="/tmp/p_diag.png");print(d);assert "12 min 40 s" in d and "Copiar erros" in d;A.click("[data-dlp]");A.wait_for_timeout(300);assert "Nenhum erro" in A.inner_text("#setBox")
  print("ERRS",errs);assert not errs
finally: srv.kill()
