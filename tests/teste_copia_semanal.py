"""v45: cópia de segurança semanal — pasta no PC (gravação automática, guarda só as 8 mais recentes) e aviso com partilha no tablet."""
from playwright.sync_api import sync_playwright
import os,subprocess,time
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
srv=subprocess.Popen(["python3","-m","http.server","8812"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
PASTA="""window.__F={};const mk=()=>({name:'Google Drive',kind:'directory',async queryPermission(){return window.__perm||'granted'},async requestPermission(){window.__perm='granted';return 'granted'},
 async getFileHandle(n){return{async createWritable(){let b;return{async write(x){b=x},async close(){window.__F[n]=await b.text()}}}}},
 async *entries(){for(const n of Object.keys(window.__F))yield [n,{kind:'file'}]},async removeEntry(n){delete window.__F[n]}});
 window.showDirectoryPicker=async()=>mk();window.__mk=mk;if(sessionStorage.getItem('mock'))window.__lpBakMock=mk;"""
INI="try{sessionStorage.setItem('lp-unlocked','1');localStorage.setItem('lp-intro-modo','nunca');localStorage.setItem('lp-fs','0')}catch(e){}"
try:
 with sync_playwright() as p:
  b=p.chromium.launch();errs=[]
  # PC: escolher pasta, gravar, e na sessão seguinte grava sozinha passados 7 dias
  c=b.new_context(viewport={"width":1366,"height":800});c.add_init_script(INI);c.add_init_script(PASTA)
  A=c.new_page();A.on("pageerror",lambda e:errs.append(str(e)));A.goto("http://localhost:8812/index.html");A.wait_for_timeout(2000)
  A.evaluate("()=>{__lpList().push({nome:'Ana Costa',data:'2026-10-01',campos:{}});view('cli')}");A.wait_for_timeout(5000)
  assert A.is_visible("#bakW") and "Ainda não fizeste" in A.inner_text("#bakW") and A.evaluate("document.getElementById('bakW').classList.contains('velha')")
  A.click("#bakW [data-bak=pasta]");A.wait_for_timeout(1500);F=A.evaluate("Object.keys(__F)");assert len(F)==1 and F[0].startswith("Copia_Avaliacoes_LP_"),F
  assert '"app":"avaliacao-lp"' in A.evaluate("Object.values(__F)[0]");assert "hoje" in A.inner_text("#bakW") and "Google Drive" in A.inner_text("#bakW") and not A.evaluate("bakW.classList.contains('velha')")
  # 10 cópias antigas: ficam só as 8 mais recentes
  A.evaluate("()=>{for(let i=1;i<=10;i++)__F['Copia_Avaliacoes_LP_2026-01-'+String(i).padStart(2,'0')+'.json']='x'}");A.click("#bakW [data-bak=agora]");A.wait_for_timeout(1500)
  F=sorted(A.evaluate("Object.keys(__F)"));assert len(F)==8 and F[0]=='Copia_Avaliacoes_LP_2026-01-04.json',F
  # passados 8 dias, ao abrir a app grava sozinha (pasta já autorizada)
  A.evaluate("()=>{localStorage.setItem('lp-bak-ult',String(Date.now()-8*864e5));for(const k of Object.keys(__F))delete __F[k]}")
  A.evaluate("sessionStorage.setItem('mock','1')");A.reload();A.wait_for_timeout(1500);A.evaluate("()=>{__lpList().push({nome:'Ana Costa',data:'2026-10-01',campos:{}})}");A.wait_for_timeout(6000)
  assert len(A.evaluate("Object.keys(__F)"))==1,"não gravou sozinha";assert "semanal" in A.inner_text("#msg") or "Cópia" in A.inner_text("#msg")
  c.close()
  # tablet (sem escolha de pasta): aviso e botão que usa a partilha
  c=b.new_context(viewport={"width":800,"height":1280},has_touch=True);c.add_init_script(INI);c.add_init_script("delete window.showDirectoryPicker")
  T=c.new_page();T.on("pageerror",lambda e:errs.append(str(e)));T.goto("http://localhost:8812/index.html");T.wait_for_timeout(2000)
  T.evaluate("()=>{__lpList().push({nome:'Ana Costa',data:'2026-10-01',campos:{}});view('cli')}");T.wait_for_timeout(5000)
  assert "Google Drive" in T.inner_text("#bakW") and T.is_visible("#bakW [data-bak=share]")
  with T.expect_download() as d:T.click("#bakW [data-bak=share]")
  assert d.value.suggested_filename.startswith("Copia_Avaliacoes_LP_");T.wait_for_timeout(500);assert "hoje" in T.inner_text("#bakW")
  assert not T.evaluate("document.documentElement.scrollWidth>innerWidth")
  assert not errs,errs
  print("ok")
finally:srv.terminate()
