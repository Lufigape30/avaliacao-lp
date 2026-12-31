"""Agenda LP: interior vivo. Fio de carga, barra de frases (perguntar, marcar, mudar, desmarcar), compor a semana, consequências
ao arrastar, dia fechado, horizonte. Nada é gravado sem confirmação e Anular desfaz."""
import os
_s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'teste_agenda_hoje.py'),encoding='utf-8').read().split("\ntry:\n with sync")[0].replace("'8873'","'8877'")
_f=os.path.abspath(__file__);exec(_s)
for k in range(1,6):
  for w in(1,3):
    d=__import__('datetime').date(2027,1,4+w)-__import__('datetime').timedelta(days=7*k);EV[f'h{k}{w}']={'id':f'h{k}{w}','status':'confirmed','summary':'PT – Joana Mota','start':{'dateTime':f'{d}T16:00:00Z'},'end':{'dateTime':f'{d}T17:00:00Z'},'organizer':{'self':True}}
nomes=lambda:sorted(e['summary']+' '+e['start'].get('dateTime','')[5:16] for e in EV.values())
try:
 with sync_playwright() as p:
  b=p.chromium.launch()
  for w,h,tel in((1366,800,False),(390,844,True)):
   ant=json.loads(json.dumps(EV));A=abre(b,w,h,tel);R=lambda:A.inner_text('#dkR')
   def diz(q,t=900):
     if not A.locator('#dk.on').count():A.click('#tb-mais') if tel else A.keyboard.press('/')
     A.fill('#dkI',q);A.wait_for_timeout(t);return R()
   assert A.locator('.hjR .fio svg').count()==1
   # perguntar não grava nada
   n=nomes();t=diz('o que tenho amanhã?');assert 'Amanhã' in t,t
   t=diz('quando vem a Rita?');assert '15:00' in t,t
   t=diz('estou livre hoje às 15h?');assert 'Não' in t and 'Rita Lopes' in t,t
   t=diz('quando posso encaixar 1 h?');assert A.locator('#dkR [data-dkv]').count()>=2,t
   t=diz('quantas horas esta semana?');assert 'de trabalho em' in t,t
   assert nomes()==n
   # marcar, com o nome completo, e anular
   t=diz('PT Ana sexta 15h');assert 'Ana Duarte' in t and '15:00–16:00' in t,t
   A.keyboard.press('Enter');A.wait_for_timeout(1500);assert 'PT – Ana Duarte 01-08T15:00' in nomes(),nomes();assert A.is_hidden('#dkR')
   A.click('#msg button');A.wait_for_timeout(1200);assert nomes()==n
   # mudar e desmarcar
   t=diz('muda a Rita para sexta às 16h');assert '→' in t,t
   A.click('#dkB');A.wait_for_timeout(1500);assert '1.ª avaliação – Rita Lopes 01-08T16:00' in nomes(),nomes();A.click('#msg button');A.wait_for_timeout(1200);assert nomes()==n
   t=diz('desmarca a Rita');assert A.inner_text('#dkB')=='Desmarcou';A.keyboard.press('Escape');assert nomes()==n
   # compor: propostas com antes e depois; só entra o que fica escolhido
   A.click('#tb-agenda');A.evaluate("document.querySelector('#tb-semana').click()");A.wait_for_timeout(700)
   assert A.locator('#cal .fio svg').count()==1
   A.evaluate("document.querySelector('#rever [data-compor]').click()");A.wait_for_timeout(1800)
   P='#box' if tel else '#cpS';t=A.inner_text(P);assert 'Compor a semana' in t and 'Joana Mota' in t and 'O meu treino' in t and 'sinais bem' in t,t
   assert nomes()==n
   for i in range(A.locator(P+' [data-cpx]').count()):
     q=A.locator(P+' [data-cpx]').nth(i)
     if q.is_checked():q.uncheck();A.wait_for_timeout(120)
   assert A.is_disabled(P+' [data-cpa]');A.locator(P+' .cpl:has-text("O meu treino") input').first.check();A.wait_for_timeout(200)
   if not tel:assert A.locator('.fan.on').count()==1
   A.click(P+' [data-cpa]');A.wait_for_timeout(2000);m=[x for x in nomes() if x not in n];assert len(m)==1 and m[0].startswith('O meu treino'),m
   A.click('#msg button');A.wait_for_timeout(1200);assert nomes()==n
   # arrastar mostra o que muda
   if not tel:
     q=A.locator('#cal .ev:has-text("Rita")').first;q.scroll_into_view_if_needed();z=q.bounding_box();A.mouse.move(z['x']+20,z['y']+8);A.mouse.down();A.mouse.move(z['x']+20,z['y']-140,steps=6);A.wait_for_timeout(150);assert A.is_visible('#hud') and len(A.inner_text('#hud').split('\n'))>1;A.mouse.move(z['x']+20,z['y']+8,steps=6);A.mouse.up();A.wait_for_timeout(500);assert A.is_hidden('#hud')
     if nomes()!=n:A.click('#msg button');A.wait_for_timeout(1200)
     assert nomes()==n
   A.click('#tb-equilibrio');A.wait_for_timeout(1500);assert A.locator('#eqH .hzl').count()==7 and A.locator('#v-eq .fio.g').count()==1
   A.click('#tb-clientes');A.wait_for_timeout(600);assert A.evaluate('document.documentElement.scrollWidth<=innerWidth')
   # fechar o dia num toque
   A.clock.set_fixed_time('2027-01-05T22:30:00');A.click('#tb-hoje');A.wait_for_timeout(700);A.click('[data-fecho]');A.wait_for_timeout(2500);assert A.locator('[data-fecho]').count()==0 and 'Dia fechado' in A.inner_text('#msg')
   assert '· feita' in json.dumps(list(EV.values()),ensure_ascii=False);assert not A.er,A.er
   A.context.close();EV.clear();EV.update(ant)
  for q in b.contexts:q.unroute_all(behavior="ignoreErrors")
  b.close();print('ok')
finally:srv.terminate()
