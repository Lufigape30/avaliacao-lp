"""Acesso da outra pessoa ao "A dois": convite, limites, dados sem nomes de clientes, marcar e retirar o acesso.
Usa o código verdadeiro da função do servidor, com a base de dados e o Google simulados."""
from playwright.sync_api import sync_playwright
import os,subprocess,time,json,urllib.request,urllib.error,tempfile
RAIZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));tmp=os.path.join(tempfile.mkdtemp(),'f.mjs')
# tira os tipos do TypeScript
subprocess.run(['npx','--yes','esbuild',os.path.join(RAIZ,'supabase/functions/agenda-lp/index.ts'),'--format=esm','--outfile='+tmp],check=True,capture_output=True)
fs=subprocess.Popen(['node',os.path.join(RAIZ,'tests/js/agenda_servidor.mjs'),tmp,'8871'],stdout=subprocess.PIPE);fs.stdout.readline()
srv=subprocess.Popen(["python3","-m","http.server","8872"],cwd=os.path.join(RAIZ,'docs'),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
def pede(b,tok=None):
    q=urllib.request.Request('http://localhost:8871/',data=json.dumps(b).encode(),headers={'content-type':'application/json',**({'authorization':'Bearer '+tok} if tok else {})})
    try:
        with urllib.request.urlopen(q) as r:return r.status,json.load(r)
    except urllib.error.HTTPError as e:return e.code,json.load(e)
def x(js=''):
    with urllib.request.urlopen(urllib.request.Request('http://localhost:8871/__x',data=js.encode(),method='POST')) as r:return json.load(r)
CFG=dict(conj='fam@g',par='',soTrab=False,eu='Luís',nome='Ana',de='08:00',ate='23:00',vEu=15,vPar=10,livre={},marca='4868',cods={'4':'x'})
E=lambda i,s,a,b,d='':dict(id=i,status='confirmed',summary=s,description=d,start={'dateTime':a+'Z'},end={'dateTime':b+'Z'},location='Rua X',htmlLink='https://x')
P=[E('aaaaa','PT – Carlos Silva','2027-01-05T10:00:00','2027-01-05T11:00:00','Agenda LP · pt\njoelho'),E('b','Sala – Fitness Factory','2027-01-05T16:00:00','2027-01-05T19:00:00'),E('c','Aula: BodyCombat','2027-01-05T19:00:00','2027-01-05T19:45:00'),E('d','Reavaliação física – Maria','2027-01-06T10:00:00','2027-01-06T10:30:00'),E('e','Comprar prenda da Ana','2027-01-06T12:00:00','2027-01-06T13:00:00'),E('f','Aula: Carlos Silva','2027-01-07T09:00:00','2027-01-07T10:00:00'),E('g','PT – Rui','2027-01-07T11:00:00','2027-01-07T12:00:00','Agenda LP · pt · desmarcou'),E('h','Carlos Silva treino','2027-01-08T11:00:00','2027-01-08T12:00:00')]
try:
    x('x.EV.primary=Object.fromEntries('+json.dumps(P)+'.map(e=>[e.id,e]))')
    # portas fechadas
    assert pede({'a':'par-convite','cfg':CFG})[0]==401 and pede({'a':'par-convite','cfg':CFG},'outro')[0]==403 and pede({'a':'par-ler','t':'x'})[0]==401 and pede({'a':'par-entrar','convite':'A'*43})[0]==401 and pede({'a':'google-token'})[0]==401
    assert pede({'a':'par-convite','cfg':{**CFG,'conj':''}},'luis')[0]==400
    c1=pede({'a':'par-convite','cfg':CFG},'luis')[1]['convite'];c2=pede({'a':'par-convite','cfg':CFG},'luis')[1]['convite'];assert pede({'a':'par-entrar','convite':c1})[0]==401,'o convite anterior deixa de servir'
    d=x();assert c2 not in json.dumps(d) and all(len(t['h'])==64 for t in d['DB']['agenda_par_tok']) and 'marca' not in d['DB']['agenda_par'][0]['cfg']
    T=[pede({'a':'par-entrar','convite':c2}) for _ in range(4)];assert [t[0] for t in T]==[200,200,200,401];t=T[0][1]['t'];assert t not in json.dumps(x())
    # nada do que é privado sai do servidor
    r=pede({'a':'par-ler','t':t,'cal':'trabalho','de':'2027-01-04','ate':'2027-01-11'})[1];s=json.dumps(r,ensure_ascii=False);assert not any(z in s for z in['Carlos','Maria','Rui','joelho','prenda','Rua X','https']),s;assert [e['summary'] for e in r['events']]==['PT – ','Sala – Trabalho','Aula: BodyCombat','Reavaliação física','Compromisso','Aula: Aula de grupo','Compromisso']
    assert 'fam@g' not in json.dumps(pede({'a':'par-cfg','t':t})[1])
    for mau in[{'cal':'primary'},{'cal':'fam@g'},{'cal':'constructor'},{'cal':'conj','de':'2027-01-01','ate':'2028-01-01'},{'cal':'conj','de':"x' or 1",'ate':'2027-01-02'}]:assert pede({'a':'par-ler','t':t,'de':'2027-01-04','ate':'2027-01-11',**mau})[0]==400,mau
    B=dict(summary='x',start={'dateTime':'2027-01-05T20:00:00'},end={'dateTime':'2027-01-05T21:00:00'})
    assert pede({'a':'par-gravar','t':t,'k':'cria','id':'../primary','b':B})[0]==400 and pede({'a':'par-gravar','t':t,'k':'cria','id':'abcde1','b':{**B,'attendees':[{'email':'x@y.z'}],'recurrence':['RRULE:FREQ=DAILY']}})[0]==200
    e=x()['EV']['fam@g']['abcde1'];assert 'attendees' not in e and 'recurrence' not in e;assert pede({'a':'par-gravar','t':t,'k':'del','id':'aaaaa'})[0]==200 and 'aaaaa' in x()['EV']['primary'],'só mexe na agenda conjunta';pede({'a':'par-gravar','t':t,'k':'del','id':'abcde1'})
    with sync_playwright() as p:
        b=p.chromium.launch();errs=[]
        def abre(url,**k):
            c=b.new_context(timezone_id='Europe/Lisbon',locale='pt-PT',service_workers='block',**k)
            def f(r):
                q=r.request
                if q.method=='OPTIONS':return r.fulfill(status=200,headers={'access-control-allow-origin':'*','access-control-allow-headers':'*'})
                s,j=pede(json.loads(q.post_data));r.fulfill(status=s,headers={'access-control-allow-origin':'*','content-type':'application/json'},body=json.dumps(j))
            c.route('https://muhrztjesbjvwcnhidcy.supabase.co/**',f);g=c.new_page();g.clock.set_fixed_time('2027-01-04T10:20:00');g.on('pageerror',lambda e:errs.append(str(e)));g.on('console',lambda m:m.type=='error' and 'Content Security' in m.text and errs.append(m.text));g.goto(url);g.wait_for_timeout(1500);return g
        U='http://localhost:8872/agenda/dois/'
        A=abre(U);assert 'Abre o convite' in A.inner_text('#dPs');A=abre(U+'#convite='+c2);assert 'já não serve' in A.inner_text('#dPt')
        c3=pede({'a':'par-convite','cfg':CFG},'luis')[1]['convite']
        A=abre(U+'#convite='+c3,viewport={'width':390,'height':844},has_touch=True,is_mobile=True);assert A.is_hidden('#dPorta') and 'convite' not in A.url
        A.click('#tb-semana');A.wait_for_timeout(500);t0=A.inner_text('body');assert 'Trabalho' in t0 and not any(z in t0 for z in['Carlos','Maria','prenda']);assert A.is_hidden('#mPro') and A.is_hidden('#bDef') and A.is_hidden('#lkAval') and A.is_hidden('#tb-clientes') and A.is_hidden('#dLer');assert A.evaluate('document.documentElement.scrollWidth<=innerWidth');A.screenshot(path='/tmp/par_m.png')
        A.click('#tb-mais');A.click('#dkF');A.fill('#gZ','jantar sexta às 20h');A.click('#gS');A.wait_for_timeout(1500);F=list(x()['EV']['fam@g'].values());assert F[0]['summary']=='Jantar' and F[0]['start']['dateTime'][:16]=='2027-01-08T20:00',F
        A.click('.dv.t-junto');A.fill('#gI','21:00');A.click('#gS');A.wait_for_timeout(1500);assert list(x()['EV']['fam@g'].values())[0]['start']['dateTime'][11:16]=='21:00'
        A.click('.dv.t-junto');A.click('#gX');A.wait_for_timeout(1500);assert not x()['EV']['fam@g'];A.click('#msg button');A.wait_for_timeout(1500);assert len(x()['EV']['fam@g'])==1
        A.click('.dv.ro');A.wait_for_timeout(200);assert 'Só Luís muda' in A.inner_text('#box');A.keyboard.press('Escape');A.click('#bAj');assert 'Regras' not in A.inner_text('#box');A.keyboard.press('Escape');A.click('#tb-equilibrio');A.wait_for_timeout(300);A.click('#tb-agenda');A.click('#tb-dia');A.click('#dVagas');A.wait_for_timeout(900);A.keyboard.press('Escape')
        A.reload();A.wait_for_timeout(1500);assert A.is_hidden('#dPorta'),'fica ligado sem o convite'
        # retirar o acesso
        assert len(pede({'a':'par-estado'},'luis')[1]['aparelhos'])==4 and pede({'a':'par-retira'},'luis')[0]==200;A.reload();A.wait_for_timeout(1500);assert 'retirado' in A.inner_text('#dPt') and pede({'a':'par-cfg','t':t})[0]==401
        assert not errs,errs
    print('ok')
finally:srv.terminate();fs.terminate()
