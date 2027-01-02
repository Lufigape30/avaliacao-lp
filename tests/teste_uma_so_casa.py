"""v87: Avaliação e Agenda como uma só casa: regras da conta de sessões e pacotes, passagem na mesma janela sem repetir o PIN,
avaliação a meio que reabre, sessões que chegam sozinhas à Sala PT, nomes por ligar, mesmo número nas duas apps, reavaliação proposta
e de volta à ficha. Dados inventados."""
import os,re,subprocess,json as _j
AQ=os.path.dirname(os.path.abspath(__file__));RZ=os.path.dirname(AQ)
JS=open(os.path.join(RZ,'src/js/app/62-v87-sessoes.js'),encoding='utf-8').read()+r"""
const A=require('assert'),P=(x={})=>({id:'p1',k:'ana duarte',nome:'Ana Duarte',sessoes:[],pacotes:[{id:'k1',nome:'P',total:3,inicio:'2027-01-01',usadas0:0}],faltaConta:true,upd:5,...x});
const D=(S,x={})=>({de:'2026-12-01',a:'2027-02-09',lig:'2027-01-02T10:00',em:10,S,A:[],packs:[],...x}),O=(agora,x={})=>({agora,nomes:[],ign:[],...x}),s=(g,d,h,e='marcada',n='Ana Duarte')=>[g,n,d,h,60,e];
// conta sozinha; repetir não muda nada
{const pt=[P()],d=D([s('a','2027-01-04','09:00'),s('b','2027-01-05','09:00'),s('v','2026-12-30','09:00')]);LPSES.junta(pt,d,O('2027-01-04T12:00'));let k=LPSES.pacote(pt[0],'2027-01-04');A.equal(k.usadas,1);A.equal(pt[0].sessoes.length,2,'nada de antes da ligação');
 A.equal(LPSES.junta(pt,d,O('2027-01-04T12:30')).mudou.length,0);LPSES.junta(pt,d,O('2027-01-05T10:00'));A.equal(LPSES.pacote(pt[0],'2027-01-05').usadas,2)}
// à mão vence; a agenda só volta a mandar se lá mudar; RPE fica
{const pt=[P()];LPSES.junta(pt,D([s('a','2027-01-04','09:00')]),O('2027-01-04T12:00'));const z=pt[0].sessoes[0];z.estado='desmarcou';z.rpe=7;LPSES.junta(pt,D([s('a','2027-01-04','09:00')],{em:11}),O('2027-01-05T12:00'));A.equal(z.estado,'desmarcou');
 LPSES.junta(pt,D([s('a','2027-01-04','10:00','falta')],{em:12}),O('2027-01-05T12:00'));A.equal(z.estado,'falta');A.equal(z.h,'10:00');A.equal(z.rpe,7)}
// cópia antiga não desfaz; apagada no Google sai; fora da janela fica
{const pt=[P()];LPSES.junta(pt,D([s('a','2027-01-06','09:00')],{em:20}),O('2027-01-04T12:00'));LPSES.junta(pt,D([s('a','2027-01-07','09:00')],{em:30}),O('2027-01-04T12:00'));LPSES.junta(pt,D([s('a','2027-01-06','09:00')],{em:20}),O('2027-01-04T12:00'));A.equal(pt[0].sessoes[0].data,'2027-01-07');
 LPSES.junta(pt,D([],{em:40,de:'2027-01-08'}),O('2027-01-12T12:00'));A.equal(pt[0].sessoes.length,1);LPSES.junta(pt,D([],{em:41}),O('2027-01-12T12:00'));A.equal(pt[0].sessoes.length,0)}
// liga-se à sessão que já lá estava, sem duplicar nem voltar a contar
{const pt=[P({sessoes:[{id:'s1',data:'2027-01-04',h:'09:00',dur:60,estado:'feita',pac:'k1',rpe:6},{id:'s2',data:'2027-01-06',h:'18:00',dur:60,estado:'marcada',pac:'k1'}]})];LPSES.junta(pt,D([s('a','2027-01-04','09:00'),s('b','2027-01-06','19:00')]),O('2027-01-06T20:30'));A.equal(pt[0].sessoes.length,2);A.equal(pt[0].sessoes[1].h,'19:00');A.equal(pt[0].sessoes[1].estado,'feita');A.equal(LPSES.pacote(pt[0],'2027-01-06').usadas,2)}
// pacote cheio: a sessão seguinte fica à espera do próximo; validade e falta que não conta
{const pt=[P({pacotes:[{id:'k1',total:1,inicio:'2027-01-01',usadas0:0}]})];LPSES.junta(pt,D([s('a','2027-01-04','09:00'),s('b','2027-01-05','09:00')]),O('2027-01-05T12:00'));A.equal(LPSES.pacote(pt[0],'2027-01-05').usadas,1);A.equal(LPSES.fora(pt[0]),1);
 const q=[P({faltaConta:false})];LPSES.junta(q,D([s('a','2027-01-04','09:00','falta')]),O('2027-01-05T12:00'));A.equal(LPSES.pacote(q[0],'2027-01-05').usadas,0)}
// nomes: exato liga, parecido pergunta, apelido lembrado, ignorado, retirado não volta
{const pt=[P()];let r=LPSES.junta(pt,D([s('a','2027-01-04','09:00','marcada','ana')]),O('2027-01-04T08:00'));A.deepEqual(r.porLigar.map(z=>[z.n,z.perto]),[['ana',['Ana Duarte']]]);pt[0].ag=['Ana'];r=LPSES.junta(pt,D([s('a','2027-01-04','09:00','marcada','1º ANA')]),O('2027-01-04T08:00'));A.equal(r.porLigar.length,0);A.equal(pt[0].sessoes.length,1);
 r=LPSES.junta([],D([s('a','2027-01-04','09:00','marcada','Zé')]),O('2027-01-04T08:00',{ign:['zé']}));A.equal(r.porLigar.length,0);const d=[P({del:true})];LPSES.junta(d,D([s('a','2027-01-04','09:00')]),O('2027-01-04T08:00',{nomes:['Ana Duarte']}));A.equal(d.length,1);
 const n=[];LPSES.junta(n,D([s('a','2027-01-04','09:00')]),O('2027-01-04T08:00',{nomes:['Ana Duarte']}));A.equal(n[0].sessoes.length,1)}
// pacote criado na Agenda v86 passa para a Sala PT uma só vez
{const pt=[P({pacotes:[]})],d=D([s('a','2027-01-04','09:00')],{packs:[{nome:'Ana Duarte',n:10,ja:4,falta:true,t0:'2027-01-02T15:00'}]});LPSES.junta(pt,d,O('2027-01-04T12:00'));LPSES.junta(pt,d,O('2027-01-04T12:10'));A.equal(pt[0].pacotes.length,1);A.equal(LPSES.pacote(pt[0],'2027-01-04').usadas,5)}
console.log('regras ok')"""
q=subprocess.run(['node','-e',JS],capture_output=True,text=True);assert 'regras ok' in q.stdout,q.stderr[-900:]
_s=open(os.path.join(AQ,'teste_agenda_hoje.py'),encoding='utf-8').read().split("\ndef abre(")[0].replace("'8873'","'8881'");exec(_s)
TXT=lambda P,q:P.locator(q).inner_text()
try:
 with sync_playwright() as p:
  b=p.chromium.launch()
  for w,h,tel in((1366,800,False),(390,844,True)):
   ant=json.loads(json.dumps(EV));REG.clear()
   c=b.new_context(viewport={"width":w,"height":h},is_mobile=tel,has_touch=tel,timezone_id='Europe/Lisbon',locale='pt-PT',service_workers='block');c.route("https://muhrztjesbjvwcnhidcy.supabase.co/**",sb);c.route("https://www.googleapis.com/**",gc)
   A=c.new_page();A.er=[];A.on("pageerror",lambda e:A.er.append(str(e)));A.on("console",lambda m:m.type in('error','warning') and ('Content Security' in m.text or m.text.startswith('agenda')) and A.er.append(m.text));hora=lambda t:A.clock.set_fixed_time(t);hora('2027-01-05T08:20:00')
   A.goto(B);A.wait_for_timeout(600)
   for _ in range(2):
     for k in '258036':A.keyboard.press(k)
     A.keyboard.press('Enter');A.wait_for_timeout(900)
   A.click('#gRecOk');A.wait_for_timeout(2600);assert A.evaluate('lpGate.hidden')
   A.evaluate("""async()=>{const V=__lpV;await V.guardarLista([{nome:'Marta Ribeiro',data:'2026-11-12',reav:'2027-01-07',sexo:'f',peso:60,tel:'912000111'},{nome:'Tiago Melo',data:'2026-11-20',reav:'2027-01-15',sexo:'m',peso:80}]);
     await V.gravar('entre',{env:[],resp:[],med:[],tag:[],acomp:[],cli:[],pt:[{id:'p1',k:'ana duarte',nome:'Ana Duarte',modo:'pessoal',estado:'ativo',inicio:'2026-12-01',horario:[{wd:2,h:'09:00',dur:60}],pacotes:[{id:'k1',nome:'Pacote 10 sessões',total:10,inicio:'2026-12-01',usadas0:6}],sessoes:[],faltaConta:true,upd:1},{id:'p2',k:'joão faria costa',nome:'João Faria Costa',modo:'pessoal',estado:'ativo',inicio:'2026-12-01',horario:[],pacotes:[],sessoes:[],faltaConta:true,upd:1}]});await V.espera()}""")
   REG['__chave']={'id':'__chave','tipo':'chave','cifra':json.dumps(A.evaluate("__lpV.chaveNuvem()"))}
   A.goto(B+"agenda/#access_token=sb1&refresh_token=rt1&expires_in=3600");A.wait_for_timeout(5200);assert A.is_hidden('#agPorta'),'sem repetir o PIN'
   if A.locator('#ligModal.on').count():A.click('#ligBox [data-l=x]')
   # o pacote da Sala PT aparece na Agenda; o cliente só da Sala PT também
   A.click('#tb-clientes');A.wait_for_timeout(700);k=A.locator('.cl:has-text("Ana Duarte")');assert '6 de 10' in k.inner_text() and 'ter' in k.inner_text(),k.inner_text()
   assert A.is_visible('#lkSala') and 'à Sala PT' in TXT(A,'#lkSala'),'nomes por ligar'
   # passa a hora da sessão das 9: conta nas duas apps
   hora('2027-01-05T10:20:00');A.click('#sync');A.wait_for_timeout(3000);assert '7 de 10' in k.inner_text(),k.inner_text();A.screenshot(path=f'/tmp/c_ag{w}.png')
   n=len(c.pages);A.click('.cl:has-text("Ana Duarte") a:has-text("Pacote")');A.wait_for_timeout(4200);assert len(c.pages)==n and '/agenda/' not in A.url and A.evaluate('lpGate.hidden'),A.url
   assert 'Ana Duarte' in TXT(A,'#setBox') and '7 de 10' in TXT(A,'#setBox'),TXT(A,'#setBox');A.click('#ptD [data-v=ses]');assert 'Agenda' in TXT(A,'#setBox');A.click('#setBox [data-x]');A.wait_for_timeout(300)
   # nomes por ligar: o parecido vem primeiro; fica lembrado
   assert 'sem cliente correspondente' in TXT(A,'.agF');A.screenshot(path=f'/tmp/c_pt{w}.png');A.click('[data-agl]');L=lambda n:A.locator(f"xpath=//label[starts-with(normalize-space(text()),'{n}')]/select");s=L('João Faria');assert s.locator('option').nth(1).inner_text()=='É João Faria Costa';A.screenshot(path=f'/tmp/c_lig{w}.png')
   s.select_option('c:João Faria Costa');L('Casal Duarte').select_option('i');A.click('#ptOk');A.wait_for_timeout(900)
   E=A.evaluate("__lpV.ler('entre')");JF=[q for q in E['pt'] if q['id']=='p2'][0];assert JF['ag']==['João Faria'] and len(JF['sessoes'])==1 and JF['sessoes'][0]['h']=='18:00',JF
   assert 'As sessões PT vêm da Agenda' in TXT(A,'.agF'),TXT(A,'.agF')
   T=[q for q in E['pt'] if q['nome']=='Tiago Melo'];assert len(T)==1,'com avaliação e nome exato entra sozinho'
   # a reavaliação que está na Agenda fica na ficha
   assert [x for x in A.evaluate("__lpV.lerLista()") if x['nome']=='Marta Ribeiro'][0]['agendada']=='2027-01-07'
   # avaliação a meio: vai à Agenda e volta ao mesmo sítio
   A.click('#tAv');A.fill('#nome','Cliente Exemplo');A.locator('#nome').press('Tab');A.wait_for_timeout(300);A.click('#bAgenda');A.wait_for_timeout(2600);assert '/agenda/' in A.url and A.is_hidden('#agPorta')
   A.click('#lkAval');A.wait_for_timeout(3600);assert A.input_value('#nome')=='Cliente Exemplo' and A.is_visible('#nome'),A.input_value('#nome')
   # reavaliação proposta a partir da avaliação guardada, numa hora livre
   A.evaluate("dispatchEvent(new CustomEvent('lp-saved',{detail:{nome:'Tiago Melo',data:'2027-01-05',reav:'2027-01-12'}}))");A.wait_for_timeout(1200);assert 'terça, 12/01/2027' in TXT(A,'#agPx'),TXT(A,'#agPx');A.screenshot(path=f'/tmp/c_px{w}.png')
   A.click('#agPx [data-s]');A.wait_for_timeout(4500);t=TXT(A,'#dkR');assert 'Reavaliação física – Tiago Melo' in t and 'terça, 12/1' in t,t;A.screenshot(path=f'/tmp/c_prop{w}.png')
   A.locator('#dkR [data-prop]').nth(1).click();A.wait_for_timeout(200);A.click('#dkB');A.wait_for_timeout(4200);R=[e for e in EV.values() if 'Tiago Melo' in e['summary'] and 'Reav' in e['summary']];assert len(R)==1 and R[0]['start']['dateTime'][:10]=='2027-01-12',R
   A.click('#lkAval');A.wait_for_timeout(3600);assert [x for x in A.evaluate("__lpV.lerLista()") if x['nome']=='Tiago Melo'][0]['agendada']=='2027-01-12'
   # sair numa fecha as duas
   A.evaluate('lpLock()');A.wait_for_timeout(300);A.goto(B+'agenda/');A.wait_for_timeout(700);assert A.is_visible('#agPorta')
   assert A.evaluate('document.documentElement.scrollWidth<=innerWidth') and not A.er,A.er
   c.close();EV.clear();EV.update(ant)
  # dois aparelhos: a Agenda no telemóvel, a Avaliação no tablet, só com a nuvem pelo meio
  def sb2(r):
    q=r.request;P=urllib.parse.urlparse(q.url);qs=urllib.parse.parse_qs(P.query)
    if q.method!='OPTIONS':
      if P.path=='/auth/v1/user':return J(r,{'id':'u1','email':'treinador@example.com'})
      if P.path in('/rest/v1/pre_respostas','/rest/v1/convites','/rest/v1/cli_acessos'):return J(r,[])
      if P.path=='/rest/v1/registos' and q.method=='GET':return J(r,[{'id':k,'apagado':False,'atualizado':'2027-01-05T00:00:00Z','tipo':v['tipo'],**v} for k,v in REG.items() if ('id' not in qs or qs['id'][0]=='eq.'+k) and ('tipo' not in qs or qs['tipo'][0]=='eq.'+v['tipo'])])
    return sb(r)
  REG.clear();X=[]
  for w,h in((390,844),(1180,820)):
    c=b.new_context(viewport={"width":w,"height":h},has_touch=True,timezone_id='Europe/Lisbon',locale='pt-PT',service_workers='block');c.route("https://muhrztjesbjvwcnhidcy.supabase.co/**",sb2);c.route("https://www.googleapis.com/**",gc);P=c.new_page();P.er=[];P.on("pageerror",lambda e,P=P:P.er.append(str(e)));P.clock.set_fixed_time('2027-01-05T08:20:00');X.append(P)
  tl,tb=X;tl.goto(B);tl.wait_for_timeout(500)
  for _ in range(2):
    for k in '258036':tl.keyboard.press(k)
    tl.keyboard.press('Enter');tl.wait_for_timeout(900)
  tl.click('#gRecOk');tl.wait_for_timeout(2500);REG['__chave']={'id':'__chave','tipo':'chave','cifra':json.dumps(tl.evaluate("__lpV.chaveNuvem()"))}
  # a Sala PT nasce no tablet e chega à Agenda do telemóvel
  tl.evaluate("localStorage.setItem('lp-idle','0')") # o relógio do teste salta 2 h: sem bloqueio por inatividade
  LS=tl.evaluate("JSON.stringify(localStorage)");tb.goto(B+'agenda/privacidade.html');tb.evaluate("s=>{const o=JSON.parse(s);for(const k in o)localStorage.setItem(k,o[k])}",LS);tb.goto(B+"#access_token=AT&refresh_token=RT&expires_in=3600");tb.wait_for_timeout(900)
  for k in '258036':tb.keyboard.press(k)
  tb.wait_for_timeout(4500);assert tb.evaluate('lpGate.hidden')
  tb.evaluate("view('pt')");tb.wait_for_timeout(400);tb.click('button:has-text("+ Cliente PT")');tb.fill('#pnN','Ana Duarte');tb.fill('#pnS','10');tb.click('#ptOk');tb.wait_for_timeout(5500);assert '__entre' in REG,list(REG)
  tl.goto(B+"agenda/#access_token=sb1&refresh_token=rt1&expires_in=3600");tl.wait_for_timeout(5500)
  if tl.locator('#ligModal.on').count():tl.click('#ligBox [data-l=x]')
  tl.click('#tb-clientes');tl.wait_for_timeout(500);assert '0 de 10' in tl.locator('.cl:has-text("Ana Duarte")').inner_text();assert 'agenda:sessoes' in REG and 'Ana Duarte' not in json.dumps(REG),'na nuvem vai tudo encriptado'
  # a sessão das 9 passa: o tablet, que nunca viu a agenda, conta-a e não duplica
  for P in X:P.clock.set_fixed_time('2027-01-05T10:20:00')
  for _ in range(2):tb.evaluate("sincronizar()");tb.wait_for_timeout(3500)
  tb.click('#setBox [data-x]') if tb.locator('#setModal.on [data-x]').count() else None
  S=[q for q in tb.evaluate("__lpV.ler('entre')")['pt'] if q['nome']=='Ana Duarte'];assert len(S)==1 and [z['estado'] for z in S[0]['sessoes']]==['feita','marcada'],S
  tl.click('#sync');tl.wait_for_timeout(1500);assert '1 de 10' in tl.locator('.cl:has-text("Ana Duarte")').inner_text();assert not tl.er+tb.er,tl.er+tb.er
  b.close();print('ok')
finally:srv.terminate()
