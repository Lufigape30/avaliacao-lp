"""Agenda LP: frases com vários dias, séries e períodos, parte do dia, faltas, lembrete por WhatsApp, pack de sessões, avisos a mais,
fim de série sem apagar o passado. Dados inventados."""
import os,re,datetime as dtm
_s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'teste_agenda_hoje.py'),encoding='utf-8').read().split("\ntry:\n with sync")[0].replace("'8873'","'8879'")
_f=os.path.abspath(__file__);exec(_s)
def abre2(b,w,h,tel):
  """como abre(), com um cliente da app de avaliação que tem telemóvel"""
  return abre(b,w,h,tel)
_gc=gc
def gc(r):
  q=r.request;u=urllib.parse.urlparse(q.url);P=u.path.split('/calendars/')[-1].split('/')
  if q.method=='GET' and len(P)==3 and P[1]=='events' and st['rede']:return J(r,EV[P[2]]) if P[2] in EV else J(r,{'error':{'errors':[{'reason':'notFound'}]}},404)
  if q.method=='PATCH' and st['rede'] and 'start' not in json.loads(q.post_data):EV[P[2]].update(json.loads(q.post_data));return J(r,EV[P[2]])
  return _gc(r)
EV['dom']={'id':'dom','status':'confirmed','summary':'PT – Bruno Sá','start':{'dateTime':'2026-12-29T10:00:00Z'},'end':{'dateTime':'2026-12-29T11:00:00Z'},'organizer':{'self':True}}
nomes=lambda:sorted((e['summary'],(e['start'].get('dateTime') or e['start'].get('date'))[:16],(e.get('recurrence') or [''])[0]) for e in EV.values())
try:
 with sync_playwright() as p:
  b=p.chromium.launch()
  for w,h,tel in((1366,800,False),(390,844,True)):
   ant=json.loads(json.dumps(EV));A=abre2(b,w,h,tel);R=lambda:A.inner_text('#dkR')
   assert A.locator('#dkM').count()==0 and 'Fitness' not in A.evaluate('document.body.innerText')
   def diz(q,t=900):
     if not A.locator('#dk.on').count():A.click('#tb-mais') if tel else A.keyboard.press('/')
     A.fill('#dkI',q);A.wait_for_timeout(t);return R()
   def marca(q):
     n=nomes();t=diz(q);assert nomes()==n,'só grava depois de confirmar';A.click('#dkB');A.wait_for_timeout(1500)
     if A.locator('#dkB').count() and A.is_visible('#dkB') and 'na mesma' in A.inner_text('#dkB'):t+=' ## '+R();A.click('#dkB');A.wait_for_timeout(1800)
     return t,[x for x in nomes() if x not in n]
   def anula():
     A.click('#msg button');A.wait_for_timeout(1800)
   N0=nomes()
   # nome limpo, sem o verbo
   for q in('marca o Nuno quinta às 14h','marcar pt Nuno quinta 14h','pt nuno quinta às duas da tarde','agenda pt com o Nuno para quinta às 14h'):
     t=diz(q);assert ('Nuno' in t) and not re.search('marc[ao]r? o|Marcar n|Agenda',t.split('\n')[0]) and 'quinta, 7/1 · 14:00' in t,(q,t)
   t=diz('pt casal reis quinta nove e meia');assert 'Casal reis' in t and '09:30' in t,t
   t=diz('pt nuno sexta às 9 da manhã');assert '09:00' in t and 'manh' not in t,t
   t=diz('PT Domingos Silva quinta 14h');assert 'Domingos Silva' in t and 'semanas' not in t,t
   # repetição
   t,m=marca('pt nuno quinta 14h todas as semanas');assert 'sem data de fim' in t and m==[('PT – Nuno','2027-01-07T14:00','RRULE:FREQ=WEEKLY')],(t,m);anula();assert nomes()==N0
   t,m=marca('pt nuno segunda, quarta e sexta às 7h');assert [x[1] for x in m]==['2027-01-11T07:00','2027-01-13T07:00','2027-01-15T07:00'] and not any(x[2] for x in m),(t,m);anula();assert nomes()==N0
   t,m=marca('nuno às terças e quintas 7h30 durante 8 semanas');assert [(x[1],x[2]) for x in m]==[('2027-01-07T07:30','RRULE:FREQ=WEEKLY;COUNT=8'),('2027-01-12T07:30','RRULE:FREQ=WEEKLY;COUNT=8')] or [x[1] for x in m]==['2027-01-12T07:30','2027-01-14T07:30'],(t,m);anula();assert nomes()==N0
   t,m=marca('aula circuito terças 18h até março');assert all('COUNT=' in x[2] for x in m) and any(x[0]=='Aula: Circuito' and x[1]=='2027-01-05T18:00' and x[2].endswith('COUNT=13') for x in m),(t,m);assert 'sobrep' in t,t;anula();assert nomes()==N0
   t,m=marca('sala segunda a sexta 21h-22h');assert [x[1] for x in m]==[f'2027-01-{d}T21:00' for d in(11,12,13,14,15)] and m[0][0]=='Sala – Torres Vedras',(t,m);anula();assert nomes()==N0
   # férias e folga
   t,m=marca('férias de 1 a 7 de fevereiro');assert m==[('Bloqueado – Férias','2027-02-01','')] and [e for e in EV.values() if 'Férias' in e['summary']][0]['end']['date']=='2027-02-08',(t,m);anula();assert nomes()==N0
   t,m=marca('folga dia 12');assert m==[('Bloqueado – Folga','2027-01-12','')],m;anula()
   # o que não percebe, diz
   t=diz('pt nuno depois do cycling de sábado às 15h');assert 'Não percebi a frase toda' in t and A.inner_text('#dkB')=='Confirmar',t
   t=diz('pt nuno de 15 em 15 dias segunda 7h');assert 'Não percebi a frase toda' in t,t
   t=diz('marca o Vasco quinta às 14h');assert 'escreve PT' in t,t;t=diz('marca o nuno quinta às 14h');assert 'PT – Nuno' in t,t
   # parte do dia
   diz('tenho vaga quinta à tarde?');h=[x.split('· ')[1] for x in A.locator('#dkR [data-dkv]').all_inner_texts()];assert h and all('12:00'<=x<'19:00' for x in h),h
   diz('tenho vaga sábado de manhã?');h=[x.split('· ')[1] for x in A.locator('#dkR [data-dkv]').all_inner_texts()];assert h and all(x<'12:00' for x in h),h
   # faltas: passada, por vir, desconhecida
   t=diz('o bruno faltou',1200);assert 'Registo falta' in t and '29/12' in t,t
   t=diz('a ana faltou',1200);assert 'Registo falta' in t and '5/1' in t,t
   t=diz('o joão faltou hoje',1200);assert 'ainda não começou' in t and '18:00' in t,t
   A.keyboard.press('Escape');A.wait_for_timeout(200)
   if A.locator('#dk.on').count():A.click('#dkX')
   # formulário: a mesma frase não perde dias
   if not tel:
     A.click('#tb-agenda');A.click('#bNovo');A.fill('#fZ','pt nuno quinta 14h todas as semanas');A.wait_for_timeout(200);assert A.input_value('#fR')=='-1' and A.input_value('#fN')=='Nuno'
     A.fill('#fZ','pt nuno segunda e quarta 7h');A.wait_for_timeout(200);assert 'vários dias' in A.inner_text('#fA');A.click('#fS');A.wait_for_timeout(700);assert 'seg 11/1, qua 13/1' in R(),R();A.click('#dkX')
   # lembretes de amanhã
   A.click('#tb-hoje');A.wait_for_timeout(1200);a=A.locator('.lbs a');assert a.count()==1,a.count();u=urllib.parse.unquote(a.first.get_attribute('href'));assert u.startswith('https://wa.me/?text=Olá aos dois!') and 'amanhã, quarta, 6/1, às 11:30' in u,u
   A.evaluate("document.querySelector('.lbs a').addEventListener('click',e=>e.preventDefault())");a.first.click();A.wait_for_timeout(900);assert 'Aberto' in A.locator('.lbs a').first.inner_text()
   # pack: conta pela agenda
   A.click('#tb-clientes');A.wait_for_timeout(500);A.click('[data-ac=novocli][data-id="Ana Duarte"]');A.fill('#cP','10');A.fill('#cJ','7');A.fill('#cT','912 345 678');A.click('#cS');A.wait_for_timeout(1500);c=lambda:A.locator('.cl:has-text("Ana Duarte")').inner_text()
   assert '7 de 10' in c() and 'Restam 3' in c(),c()
   A.clock.set_fixed_time('2027-01-08T11:05:00');A.click('#sync');A.wait_for_timeout(1500);assert '8 de 10' in c() and 'Restam 2' in c() and 'Falar da renovação' in c(),c()
   u=A.locator('.cl:has-text("Ana Duarte") a[href*="wa.me"]').get_attribute('href');assert 'wa.me/351912345678' in u,u
   A.click('.cl:has-text("Ana Duarte") [data-ac=edcli]');assert A.input_value('#cJ')=='8';A.fill('#cP','8');A.click('#cS');A.wait_for_timeout(900);assert 'Terminou' in c();A.click('.cl:has-text("Ana Duarte") [data-ac=pack]');A.wait_for_timeout(900);assert '0 de 8' in c(),c()
   A.screenshot(path=f'/tmp/fr_cli{w}.png');assert A.evaluate('document.documentElement.scrollWidth<=innerWidth')
   # acabar uma série a partir de um dia
   EV['ser']={'id':'ser','status':'confirmed','summary':'PT – Tiago Melo','start':{'dateTime':'2026-11-07T12:00:00Z'},'end':{'dateTime':'2026-11-07T13:00:00Z'},'recurrence':['RRULE:FREQ=WEEKLY;COUNT=20'],'organizer':{'self':True}}
   EV['ser_9']={'id':'ser_9','status':'confirmed','summary':'PT – Tiago Melo','start':{'dateTime':'2027-01-09T12:00:00Z'},'end':{'dateTime':'2027-01-09T13:00:00Z'},'recurringEventId':'ser','organizer':{'self':True}}
   A.click('#sync');A.wait_for_timeout(1200);A.click('#tb-agenda');A.wait_for_timeout(300)
   if tel:A.click('#dias button:has-text("9")') if A.locator('#dias button').count() else A.evaluate("document.querySelector('[data-dia=\"2027-01-09\"]').click()");A.wait_for_timeout(900)
   A.locator('#cal [data-ev=ser_9]').first.click();A.click('#fX');assert A.locator('#box button:has-text("Esta e as seguintes")').count()==1;A.click('#box button:has-text("Esta e as seguintes")');A.wait_for_timeout(1500)
   assert EV['ser']['recurrence']==['RRULE:FREQ=WEEKLY;UNTIL=20270108T235959Z'],EV['ser'];A.click('#msg button');A.wait_for_timeout(1200);assert EV['ser']['recurrence']==['RRULE:FREQ=WEEKLY;COUNT=20']
   # avisos: cliente avisa sempre; a aula logo a seguir à preparação não avisa outra vez; arruma os antigos
   n=set(EV);marca('aula cycling sábado 18h');X={e['summary']:e for k,e in EV.items() if k not in n};assert X['Preparar: Cycling']['reminders']['overrides'] and not X['Aula: Cycling']['reminders']['overrides'],X
   for e in X.values():e['reminders']={'useDefault':False,'overrides':[{'method':'popup','minutes':30}]}
   EV['x1']={'id':'x1','status':'confirmed','summary':'Sala – Torres Vedras','description':'Agenda LP · sala','start':{'dateTime':'2027-01-09T19:00:00Z'},'end':{'dateTime':'2027-01-09T20:00:00Z'},'reminders':{'useDefault':False,'overrides':[{'method':'popup','minutes':30}]},'organizer':{'self':True}}
   A.click('#sync');A.wait_for_timeout(1500);A.evaluate("document.querySelector('#tb-semana')&&document.querySelector('#tb-semana').click()");A.wait_for_timeout(500);b2=A.locator('[data-ac=avisos]')
   if not b2.count():A.evaluate("document.querySelector('[data-ac=mais]').click()");A.wait_for_timeout(500)
   assert '2 a mais' in A.locator('.al:has([data-ac=avisos])').first.inner_text();A.evaluate("document.querySelector('[data-ac=avisos]').click()");A.wait_for_timeout(1800);assert not EV['x1']['reminders']['overrides'] and not X['Aula: Cycling']['reminders']['overrides'] and X['Preparar: Cycling']['reminders']['overrides']
   # sem internet: o aviso diz que fica à espera e o botão cabe
   st['rede']=False;diz('pt nuno sábado 21h');A.click('#dkB');A.wait_for_timeout(1500);t=A.inner_text('#msg');assert 'Sem internet' in t,t
   z=A.evaluate("(()=>{const b=document.querySelector('#msg button'),q=b.getBoundingClientRect(),m=document.querySelector('#msg').getBoundingClientRect();return b.scrollWidth<=b.clientWidth+1&&q.right<=m.right&&m.right<=innerWidth&&m.left>=0})()");assert z;A.screenshot(path=f'/tmp/fr_off{w}.png');st['rede']=True
   assert not A.er,A.er;A.context.close();EV.clear();EV.update(ant)
  for q in b.contexts:q.unroute_all(behavior="ignoreErrors")
  b.close();print('ok')
finally:srv.terminate()
