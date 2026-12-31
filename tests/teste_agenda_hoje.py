"""Agenda LP: entrada com teclado e anéis do tempo (sem nomes antes do PIN), ecrã Hoje, menu de horários, semana em lista no telemóvel."""
import os
_s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'teste_agenda_independente.py'),encoding='utf-8').read().split("\nfor i,(t,a,z) in enumerate")[0].replace('8861','8873')
exec(_s);st['google']=True
D=[('Sala – Torres Vedras','01-04 09:00 12:00'),('PT – João Faria','01-04 12:00 13:00'),('Aula: BodyCombat','01-04 19:15 20:00'),('PT – Ana Duarte','01-05 09:00 10:00'),('Sala – Torres Vedras','01-05 10:00 13:00'),('1.ª avaliação – Rita Lopes','01-05 15:00 16:00'),('PT – João Faria','01-05 18:00 19:00'),('Aula: BodyPump','01-05 19:15 20:15'),('PT – Casal Duarte','01-06 11:30 12:30'),('Sala – Torres Vedras','01-06 16:00 20:00'),('Treino – pernas','01-06 14:00 15:00'),('Reavaliação – Marta Ribeiro','01-07 18:00 19:00'),('Sala – Torres Vedras','01-07 09:00 13:00'),('Aula: Cycling','01-08 18:30 19:15'),('PT – Ana Duarte','01-08 10:00 11:00'),('Sala – Torres Vedras','01-08 14:00 18:00'),('Dentista','01-08 12:00 12:45'),('PT – Tiago Melo','01-09 10:00 11:00')]
for i,(n,w) in enumerate(D):
  d,a,z=w.split();EV[f's{i}']={'id':f's{i}','status':'confirmed','summary':n,'start':{'dateTime':f'2027-{d}T{a}:00Z'},'end':{'dateTime':f'2027-{d}T{z}:00Z'},'organizer':{'self':True}}

def abre(b,w,h,tel):
  c=b.new_context(viewport={"width":w,"height":h},is_mobile=tel,has_touch=tel,timezone_id='Europe/Lisbon',locale='pt-PT',service_workers='block');c.route("https://muhrztjesbjvwcnhidcy.supabase.co/**",sb);c.route("https://www.googleapis.com/**",gc)
  A=c.new_page();A.er=[];A.on("pageerror",lambda e:A.er.append(str(e)));A.clock.set_fixed_time('2027-01-05T10:20:00');A.goto(B+"agenda/");A.wait_for_timeout(600)
  A.evaluate("""async()=>{const V=__lpV;await V.criar('2580','ABCD-EFGH');await V.guardarLista([{nome:'Maria Freitas',data:'2026-10-01',reav:'2026-11-26',mg:25}]);await V.espera()}""")
  REG['__chave']={'id':'__chave','tipo':'chave','cifra':json.dumps(A.evaluate("__lpV.chaveNuvem()"))}
  A.evaluate("sessionStorage.clear()");A.goto('about:blank');A.goto(B+"agenda/#access_token=sb1&refresh_token=rt1&expires_in=3600");A.wait_for_timeout(900)
  # antes do PIN não há nomes; o teclado do ecrã escreve o PIN
  assert A.is_visible('#agPorta') and not any(n in A.evaluate("document.body.textContent.replace(/<script[\\s\\S]*/,'')+document.getElementById('agPorta').innerText") for n in('Maria Freitas','João Faria'))
  for k in '2589':A.click(f'#agTec [data-k="{k}"]')
  A.click('#agTec [data-k=x]');A.click('#agTec [data-k="0"]');assert A.input_value('#agPin')=='2580';A.click('#agPb');A.wait_for_timeout(3000);assert A.is_hidden('#agPorta')
  if A.locator('#ligModal.on').count():A.click('#ligBox [data-l=x]');A.wait_for_timeout(300)
  return A
try:
 with sync_playwright() as p:
  b=p.chromium.launch()
  for w,h,tel in((1366,800,False),(390,844,True)):
   A=abre(b,w,h,tel);assert A.is_visible('#v-hoje') and A.inner_text('#hjT')=='Agora, Sala' and '13:00' in A.inner_text('#hjS') and 'Rita Lopes' in A.inner_text('#hjS'),A.inner_text('#v-hoje')
   assert A.locator('.hjR .ac').count()==5 and A.text_content('.hjR .gd')=='2 h 40' and A.locator('#hjP .al').count()<=3 and '3 marcações' in A.inner_text('#hjM')
   assert '#agenda=' in A.locator('.hx:has-text("Rita") a').get_attribute('href')
   A.locator('.lv3').first.click();A.wait_for_timeout(200);assert A.input_value('#fI')=='13:00' and A.input_value('#fF')=='14:00' and 'Livre' in A.inner_text('#fA');A.keyboard.press('Escape')
   assert A.evaluate('document.documentElement.scrollWidth<=innerWidth')
   A.click('#tb-agenda');A.click('#tb-semana');A.wait_for_timeout(300);assert A.locator('.sl').count()==(7 if tel else 0) and A.locator('#cal .ev').count()==18,A.locator('#cal .ev').count()
   A.click('#mnPro summary');assert A.is_visible('#bOvg') and A.is_visible('#bCop');A.click('#tit');assert A.is_hidden('#bOvg')
   if tel:A.click('#tb-mais');assert A.is_visible('#dkR');A.click('#dkF');assert A.is_visible('#fZ');A.keyboard.press('Escape')
   # ao reabrir já desbloqueada, a entrada passa sozinha, sem pedir o PIN; e uma tecla salta-a
   A.goto('about:blank');A.goto(B+"agenda/");A.wait_for_timeout(700);assert A.is_visible('#agPorta') and A.is_hidden('#agPin') and A.is_visible('#agOla');A.wait_for_timeout(4000);assert A.is_hidden('#agPorta') and A.is_visible('#hjT')
   A.goto('about:blank');A.goto(B+"agenda/");A.wait_for_timeout(700);A.keyboard.press('Enter');A.wait_for_timeout(1700);assert A.is_hidden('#agPorta')
   # ecrã inteiro ao primeiro toque ou tecla; quem o desliga no botão fica sem ele também ao reabrir
   fs=lambda:A.evaluate('!!document.fullscreenElement');assert fs()
   if not tel:
    A.click('#bFs');A.wait_for_timeout(400);assert not fs();A.click('#tb-agenda');A.wait_for_timeout(200);assert not fs()
    A.goto('about:blank');A.goto(B+"agenda/");A.wait_for_timeout(600);A.keyboard.press('Enter');A.wait_for_timeout(1700);assert not fs();A.click('#bFs');A.wait_for_timeout(400);assert fs()
   A.click('#tb-clientes');A.locator('#clN button').first.click();assert A.input_value('#cN');A.keyboard.press('Escape');assert A.evaluate('document.documentElement.scrollWidth<=innerWidth')
   for q,t in(('2027-01-05T16:40:00','A seguir, João Faria'),('2027-01-05T21:30:00','O dia está feito'),('2027-01-10T09:00:00','Hoje, nada marcado')):
    A.clock.set_fixed_time(q);A.click('#tb-clientes');A.click('#tb-hoje');A.wait_for_timeout(900);assert A.inner_text('#hjT')==t,A.inner_text('#hjT')
   assert not A.er,A.er
  for q in b.contexts:q.unroute_all(behavior="ignoreErrors")
  b.close();print('ok')
finally:srv.terminate()
