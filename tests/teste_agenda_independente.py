"""Agenda LP independente: PIN do cofre comum, ligação à nuvem e ao Google (servidores simulados), marcar, mudar, apagar e anular,
sem internet com fila sem duplicados, IA pela nuvem, dados próprios encriptados, clientes vindos da app de avaliação."""
from playwright.sync_api import sync_playwright
import os,subprocess,time,json,urllib.parse
DOCS=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"docs")
srv=subprocess.Popen(["python3","-m","http.server","8861"],cwd=DOCS,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
B="http://localhost:8861/";EV={};REG={};FN=[];st={'google':False,'rede':True,'perde':False,'expira':0}
cors={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}
def J(r,o,s=200):r.fulfill(status=s,headers={**cors,'content-type':'application/json'},body=json.dumps(o))
def sb(r):
    q=r.request
    if q.method=='OPTIONS':return r.fulfill(status=204,headers=cors)
    if not st['rede']:return r.abort('internetdisconnected')
    u=urllib.parse.urlparse(q.url);b=json.loads(q.post_data) if q.post_data else None
    if u.path=='/auth/v1/otp':return J(r,{})
    if u.path.endswith('/token'):return J(r,{'access_token':'sb2','refresh_token':'rt2','expires_in':3600})
    if u.path=='/rest/v1/registos':
        qs=urllib.parse.parse_qs(u.query)
        if q.method=='GET':return J(r,[{'id':k,'cifra':v['cifra']} for k,v in REG.items() if ('id' not in qs or qs['id'][0]=='eq.'+k) and ('tipo' not in qs or qs['tipo'][0]=='eq.'+v['tipo'])])
        for x in b:REG[x['id']]=x
        return r.fulfill(status=201,headers=cors,body='')
    FN.append(b);a=b['a']
    if a=='estado':return J(r,{'google':st['google'],'temGoogle':True,'ia':True,'usadas':1,'limite':20})
    if a=='google-url':st['estado']=b['estado'];return J(r,{'url':B+'agenda/?'+urllib.parse.urlencode({'code':'cod1','state':b['estado']})})
    if a=='google-codigo':assert b['codigo']=='cod1';st['google']=True;return J(r,{'ok':True})
    if a=='google-token':return J(r,{'at':'g'+str(len(FN)),'seg':3600}) if st['google'] else J(r,{'erro':'google_desligado'},409)
    if a=='ler':return J(r,{'texto':'Aqui vai:\n[{"dia":"2027-01-09","tipo":"aula","nome":"Cycling","ini":"11:00","fim":""}]'})
def gc(r):
    q=r.request
    if q.method=='OPTIONS':return r.fulfill(status=204,headers=cors)
    if not st['rede']:return r.abort('internetdisconnected')
    if st['expira']:st['expira']-=1;return J(r,{'error':{'errors':[{'reason':'authError'}]}},401)
    u=urllib.parse.urlparse(q.url);P=u.path.split('/calendars/')[-1].split('/');b=json.loads(q.post_data) if q.post_data else None;qs=urllib.parse.parse_qs(u.query)
    if u.path.endswith('/users/me/calendarList'):return J(r,{'items':[{'id':'eu@x','summary':'eu@x','primary':True},{'id':'fam@group','summary':'Família'}]})
    cal=urllib.parse.unquote(P[0])
    if q.method=='GET':
        if 'holiday' in P[0]:return J(r,{'items':[]})
        a,z=qs['timeMin'][0][:16],qs['timeMax'][0][:16];return J(r,{'accessRole':'owner','items':sorted([e for e in EV.values() if e.get('_cal','primary')==cal and a[:10]<=(e['start'].get('dateTime') or e['start']['date'])[:10]<z[:10]],key=lambda e:str(e['start']))})
    if q.method=='POST':
        assert set(b['id'])<=set('0123456789abcdefghijklmnopqrstuv');
        if b['id'] in EV:return J(r,{'error':{'errors':[{'reason':'duplicate'}]}},409)
        EV[b['id']]={**b,'status':'confirmed','organizer':{'self':True},'_cal':cal}
        for k in('start','end'):EV[b['id']][k]={x:y for x,y in b[k].items() if y}
        if st['perde']:st['perde']=False;return r.abort('connectionreset')
        return J(r,EV[b['id']])
    i=P[2]
    if i not in EV:return J(r,{'error':{'errors':[{'reason':'notFound'}]}},404)
    if q.method=='DELETE':EV.pop(i);return r.fulfill(status=204,headers=cors)
    EV[i].update(b)
    for k in('start','end'):EV[i][k]={x:y for x,y in b[k].items() if y}
    return J(r,EV[i])
for i,(t,a,z) in enumerate([('Sala – Fitness Factory','2027-01-04T16:00:00Z','2027-01-04T19:00:00Z'),('Aula: BodyCombat','2027-01-04T19:00:00Z','2027-01-04T19:45:00Z')]):EV[f's{i}']={'id':f's{i}','status':'confirmed','summary':t,'start':{'dateTime':a},'end':{'dateTime':z},'organizer':{'self':True}}
try:
 with sync_playwright() as p:
  b=p.chromium.launch();errs=[]
  c=b.new_context(viewport={"width":1366,"height":900},timezone_id='Europe/Lisbon',locale='pt-PT',service_workers='block');c.route("https://muhrztjesbjvwcnhidcy.supabase.co/**",sb);c.route("https://www.googleapis.com/**",gc)
  A=c.new_page();A.on("pageerror",lambda e:errs.append(str(e)));A.on("console",lambda m:m.type=='error' and 'Content Security' in m.text and errs.append(m.text));A.clock.set_fixed_time('2027-01-04T10:20:00')
  A.goto(B+"agenda/");A.wait_for_timeout(700);assert 'Cria primeiro' in A.inner_text('#agPt') and A.is_hidden('#agPf')
  A.evaluate("""async()=>{const V=__lpV;await V.criar('2580','ABCD-EFGH');await V.guardarLista([{nome:'Maria Freitas',data:'2026-10-01',reav:'2026-11-26',mg:25}]);await V.espera();sessionStorage.clear()}""")
  A.reload();A.wait_for_timeout(500);assert A.is_visible('#agPf')
  A.fill('#agPin','1111');A.click('#agPb');A.wait_for_timeout(1500);assert 'PIN errado' in A.inner_text('#agPs') and A.is_visible('#agPorta')
  A.fill('#agPin','2580');A.keyboard.press('Enter');A.wait_for_timeout(2500);assert A.is_hidden('#agPorta')
  assert 'nuvem' in A.inner_text('#aviso'),A.inner_text('#aviso');A.click('#aviso button');A.wait_for_timeout(500);assert 'Enviar link' in A.inner_text('#ligBox') and 'Primeiro liga a nuvem' in A.inner_text('#ligBox')
  A.click('#ligBox [data-l=link]');A.wait_for_timeout(300);assert 'E-mail enviado' in A.inner_text('#ligM')
  # regressa do e-mail: outra vez o PIN; o acesso sai do endereço
  REG['__chave']={'id':'__chave','tipo':'chave','cifra':json.dumps(A.evaluate("__lpV.chaveNuvem()"))}
  A.evaluate("sessionStorage.removeItem('lp-sk')");A.goto('about:blank');A.goto(B+"agenda/#access_token=sb1&refresh_token=rt1&expires_in=3600");A.wait_for_timeout(500);assert 'access_token' not in A.url
  if A.is_visible('#agPorta'):A.fill('#agPin','2580');A.keyboard.press('Enter');A.wait_for_timeout(2500)
  assert 'Ligar o Google Agenda' in A.inner_text('#ligBox'),A.inner_text('#ligBox');A.click('#ligBox [data-l=google]');A.wait_for_timeout(3000)
  assert 'code=' not in A.url and st['google'] and 'Google Agenda ligado' in A.inner_text('#ligM'),(A.url,A.inner_text('#ligBox'));A.click('#ligBox [data-l=x]');A.wait_for_timeout(600)
  assert A.is_visible('#v-hoje');A.click('#tb-agenda');A.wait_for_timeout(300);assert A.locator('.ev').count()==2 and 'Ligado ao Google' in A.inner_text('#sync');assert 'Maria Freitas' in A.inner_text('#rever') and 'em atraso' in A.inner_text('#rever')
  def marca(n,h,d='2027-01-05'):
    A.click('#bNovo');A.wait_for_timeout(200);A.fill('#fN',n);A.fill('#fD',d);A.fill('#fI',h);A.click('#fS');A.wait_for_timeout(900)
  T=lambda:sorted((e['summary'],(e['start'].get('dateTime') or e['start']['date'])[:16]) for e in EV.values())
  marca('Carlos','15:00');assert ('PT – Carlos','2027-01-05T15:00') in T();k=[e for e in EV.values() if 'Carlos' in e['summary']][0];assert k['start']['timeZone']=='Europe/Lisbon' and k['reminders']['overrides'][0]['minutes']==30 and k['colorId']=='5'
  st['expira']=1;marca('Rita','09:00');assert ('PT – Rita','2027-01-05T09:00') in T(),"token expirado renova"
  # resposta perdida pelo caminho: não duplica
  st['perde']=True;marca('Nuno','11:00');A.click('#sync');A.wait_for_timeout(1200);assert len([1 for t in T() if 'Nuno' in t[0]])==1,T();assert A.locator('.ev:has-text("Nuno")').count()==1
  # sem internet: marca, muda, apaga; depois envia tudo uma vez
  st['rede']=False;marca('Olga','12:00');assert not any('Olga' in t[0] for t in T()) and A.locator('.ev:has-text("Olga")').count()==1 and 'Sem internet' in A.inner_text('#sync') and '1 por enviar' in A.inner_text('#sync'),A.inner_text('#sync')
  A.locator('.ev:has-text("Olga")').click();A.fill('#fI','12:30');A.click('#fS');A.wait_for_timeout(700);A.locator('.ev:has-text("Rita")').click();A.click('#fX');A.wait_for_timeout(700);assert A.locator('.ev:has-text("Rita")').count()==0
  A.evaluate("sessionStorage.removeItem('lp-sk')");A.goto('about:blank');A.goto(B+'agenda/');A.wait_for_timeout(500)
  if A.is_visible('#agPorta'):A.fill('#agPin','2580');A.keyboard.press('Enter');A.wait_for_timeout(2500)
  A.click('#tb-agenda');A.wait_for_timeout(300);assert A.locator('.ev:has-text("Olga")').count()==1 and '3 por enviar' in A.inner_text('#sync'),A.inner_text('#sync')
  st['rede']=True;A.click('#sync');A.wait_for_timeout(1500);assert ('PT – Olga','2027-01-05T12:30') in T() and not any('Rita' in t[0] for t in T()) and len([1 for t in T() if 'Olga' in t[0]])==1,T();assert 'Ligado ao Google' in A.inner_text('#sync')
  # dia inteiro <-> com hora
  A.click('#bNovo');A.click('#fT [data-t=bloq]');A.check('#fG');A.fill('#fD','2027-01-08');A.click('#fS');A.wait_for_timeout(800);x=[e for e in EV.values() if 'Bloqueado' in e['summary']][0];assert x['start']=={'date':'2027-01-08'} and x['end']=={'date':'2027-01-09'}
  A.click('.ad button');A.uncheck('#fG');A.fill('#fI','10:00');A.click('#fS');A.wait_for_timeout(800);assert 'dateTime' in x['start'] and 'date' not in x['start'] and '11:00' in x['end']['dateTime'],x
  # IA pela nuvem
  A.click('#mnPro summary');A.click('#bLer');A.wait_for_timeout(300);A.fill('#lT','sábado cycling às 11h');A.click('#lG');A.wait_for_timeout(900);A.click('#lS');A.wait_for_timeout(1200);assert ('Aula: Cycling','2027-01-09T11:00') in T();assert not any('imagens' in f and f['imagens'] for f in FN)
  # agenda a dois: outra agenda do Google, com internet e sem ela, sem misturar com a profissional
  A.click('#mDois');A.click('#bDef');A.wait_for_timeout(600);assert 'eu@x' not in A.inner_text('#kC');A.fill('#kN','Ana');A.click('#kG');A.wait_for_timeout(1200);D=lambda:[(e['summary'],e['start'].get('dateTime','')[:16]) for e in EV.values() if e.get('_cal')=='fam@group']
  def par(h):A.click('#dNovo');A.click('[data-gq=par]');A.fill('#gD','2027-01-05');A.fill('#gI',h);A.click('#gS');A.wait_for_timeout(1500)
  assert A.locator('.lv').count()==0;par('10:00');assert D()==[('Ana: Trabalho','2027-01-05T10:00')],D();assert A.locator('.lv').count()>0
  A.click('.dv:has-text("Trabalho"):not(.ro)');A.fill('#gI','11:00');A.click('#gS');A.wait_for_timeout(1500);assert D()[0][1]=='2027-01-05T11:00'
  st['rede']=False;A.click('.dv:has-text("Trabalho"):not(.ro)');A.fill('#gI','12:00');A.click('#gS');A.wait_for_timeout(1200);assert D()[0][1]=='2027-01-05T11:00';st['rede']=True;A.evaluate("dispatchEvent(new Event('online'))");A.wait_for_timeout(1500);assert D()[0][1]=='2027-01-05T12:00' and len(D())==1,D()
  # sem internet também se marca na semana já vista, sem repetir quando a ligação volta
  st['rede']=False;A.click('#dNovo');A.fill('#gZ','Ana trabalho sexta 9-18');A.keyboard.press('Enter');A.wait_for_timeout(1500);assert len(D())==1 and not A.is_visible('#gS'),A.inner_text('#box');st['rede']=True;A.evaluate("dispatchEvent(new Event('online'))");A.wait_for_timeout(1800);assert len(D())==2,D()
  A.click('#mPro');A.click('#tb-semana');A.wait_for_timeout(300);assert 'Ana' not in A.inner_text('#cal')
  # um evento de vários dias aparece em todos e não se encurta na app; um compromisso de dia inteiro continua a sê-lo
  EV['ferias']=dict(id='ferias',status='confirmed',summary='Férias',start={'date':'2027-01-05'},end={'date':'2027-01-08'},organizer={'self':True});EV['aniv1']=dict(id='aniv1',status='confirmed',summary='Aniversário',start={'date':'2027-01-09'},end={'date':'2027-01-10'},organizer={'self':True})
  A.click('#sync');A.wait_for_timeout(1500);assert A.locator('[data-ev=ferias]').count()==3;A.click('[data-ev=ferias] >> nth=0');assert not A.locator('#fS').count();A.keyboard.press('Escape')
  A.click('[data-ev=aniv1]');A.fill('#fO','prenda');A.click('#fS');A.wait_for_timeout(1200);assert EV['aniv1']['start'].get('date')=='2027-01-09',EV['aniv1']
  # dados próprios: só cifrados na nuvem
  A.wait_for_timeout(600);ag=[v for k,v in REG.items() if v['tipo']=='agenda'];assert ag and all(v['cifra'].startswith('v1.') and 'Carlos' not in json.dumps(v) for v in ag),REG.keys()
  assert not A.evaluate("Object.keys(localStorage).some(k=>/Carlos|Olga|rt1|rt2|sb1/.test(localStorage[k]))")
  A.click('#bDef');A.wait_for_timeout(300);A.click('#rBloq');A.wait_for_timeout(900);assert A.is_visible('#agPorta')
  A.screenshot(path='/tmp/ind_pin.png');A.fill('#agPin','2580');A.keyboard.press('Enter');A.wait_for_timeout(2500);A.screenshot(path='/tmp/ind.png');A.click('#bDef');A.click('#rLig');A.wait_for_timeout(700);A.screenshot(path='/tmp/ind_lig.png')
  M=c.new_page();M.set_viewport_size({"width":390,"height":844});M.goto(B+'agenda/');M.wait_for_timeout(500);M.screenshot(path='/tmp/ind_m.png');assert M.evaluate("document.documentElement.scrollWidth<=innerWidth")
  # abre sem internet, depois de instalada
  c2=b.new_context(viewport={"width":1000,"height":800});W=c2.new_page();W.goto(B+'agenda/');W.wait_for_timeout(2500);W.reload();W.wait_for_timeout(1200);c2.set_offline(True);W.reload();W.wait_for_timeout(1000);assert 'Cria primeiro' in W.inner_text('#agPt')
  for q in b.contexts:q.unroute_all(behavior="ignoreErrors")
  b.close();assert not errs,errs
  print("ok")
finally:srv.terminate()
