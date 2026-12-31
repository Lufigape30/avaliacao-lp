"""Atualizar pela OVG: lê capturas de semana (PC) e de dia (telemóvel) no próprio aparelho, compara com a agenda, grava só as diferenças e não repete.
As imagens são inventadas aqui, com as cores e a disposição da OVG. Também confirma os separadores Mês e Ano."""
import os
aqui=os.path.dirname(os.path.abspath(__file__));s=open(os.path.join(aqui,'teste_agenda_independente.py'),encoding='utf-8').read().replace('8861','8866')
i=s.index("  def marca(n,h");j=s.index("finally:srv")
CORPO='''
  import tempfile;TMP=tempfile.mkdtemp()
  EV.clear()
  def poe(k,t,a,z):EV[k]={'id':k,'status':'confirmed','summary':t,'start':{'dateTime':a+':00Z'},'end':{'dateTime':z+':00Z'},'organizer':{'self':True}}
  poe('sala1','Sala – Fitness Factory','2027-01-04T18:30','2027-01-04T22:00');poe('aula1','Aula: BodyCombat','2027-01-05T19:00','2027-01-05T19:45');poe('velha','PT – Rui Antunes','2027-01-07T10:00','2027-01-07T11:00');poe('cli','PT – Marta Sequeira','2026-12-10T10:00','2026-12-10T11:00')
  I=c.new_page()
  def img(html,w,h,n):I.set_viewport_size({'width':w,'height':h});I.set_content(html);I.wait_for_timeout(150);I.screenshot(path=f'{TMP}/{n}.png');return f'{TMP}/{n}.png'
  # semana no PC: 7 colunas de 230 px, linhas cheias de 2 em 2 horas
  X=132;T0=197;ph=81.7/2;y=lambda m:T0+(m-420)/60*ph
  bl=lambda d,a,z,cor,bor,t,l=0,w=205:f'<div style="position:absolute;box-sizing:border-box;left:{X+d*231+3+l}px;top:{round(y(a))}px;width:{w}px;height:{round(y(z)-y(a))}px;background:{cor};border:1px solid {bor};border-radius:3px;color:#fff;font:14px Arial;overflow:hidden;white-space:nowrap">{t}</div>'
  sem='<body style="margin:0;background:#ebebeb;position:relative">'+''.join(f'<div style="position:absolute;left:21px;width:1727px;top:{t}px;height:1px;background:#ddd"></div>' for t in[17,43,193]+[round(T0+k*81.7) for k in range(8)])+''.join(f'<div style="position:absolute;left:{X+k*231}px;top:17px;width:1px;height:804px;background:#ddd"></div>' for k in range(8))+''.join(f'<b style="position:absolute;left:{X+k*231}px;width:231px;top:20px;text-align:center;font:bold 17px Arial;color:#333">{n} {4+k}/1</b>' for k,n in enumerate(['SEG','TER','QUA','QUI','SEX','SÁB','DOM']))+''.join(f'<span style="position:absolute;left:50px;top:{round(T0+4+k*81.7)}px;font:16px Arial;color:#333">{7+2*k}:00</span>' for k in range(8))
  sem+=bl(0,1080,1320,'#d94040','#c00','18:00 - 22:00<br>Luís Pereira - (Sem título)')+bl(0,840,1080,'#48af73','#0b9444','14:00 - 18:00<br>Luís Pereira')+bl(0,960,990,'#40a040','#008000','16:00 - 16:3',110,95)+bl(1,1140,1170,'#8d62ad','#662d91','19:00 - 19:30 - Luís Pereira - B')+bl(2,960,1020,'#80809f','#55557f','16:00 - 17:00<br>Marta Sequeira (PT)')+bl(3,600,840,'#757575','#464646','10:00 - 14:00<br>Horário Bloqueado')
  S1=img(sem,1766,821,'sem')
  def abre(*f):
    A.click('#mnPro summary');A.click('#bOvg');A.set_input_files('#ovF',list(f));A.wait_for_selector('#ovB, #ovR .av',timeout=90000);A.wait_for_timeout(200)
  nomes=lambda:[q.input_value() for q in A.locator('[data-on]').all()]
  abre(S1);t=A.inner_text('#box');assert A.input_value('[data-ow]')=='2027-01-04' and 'seg 4/1 · 16:00–16:30' in t and 'qua 6/1 · 16:00–17:00' in t and 'tinhas 18:30–22:00' in t and 'Rui Antunes' in t and '1 já estava certa' in t,t
  assert 'Marta Sequeira' in nomes(),nomes();A.click('#ovG');A.wait_for_timeout(2500)
  assert EV['sala1']['start']['dateTime'][11:16]=='18:00' and 'velha' in EV,'não apaga sem pedir';Tt=[(e['summary'],e['start']['dateTime'][5:16]) for e in EV.values()];assert ('PT – Marta Sequeira','01-06T16:00') in Tt and ('1.ª avaliação – vaga','01-04T16:00') in Tt and not any('Bloq' in z[0] for z in Tt),Tt;n=len(EV)
  # outra vez: nada de novo
  abre(S1);assert 'Tudo certo com a OVG' in A.inner_text('#mT') and A.locator('#ovB [data-o^=n]').count()==1;A.keyboard.press('Escape');assert len(EV)==n
  # dia no telemóvel, fundo escuro, com o nome cortado e telefone
  yy=lambda m:1038+(m-960)/60*169;bt=lambda a,z,cor,t,l=130,w=950:f'<div style="position:absolute;left:{l}px;top:{round(yy(a))+4}px;width:{w}px;height:{round(yy(z)-yy(a))-7}px;background:{cor};border-radius:8px;color:#fff;font:bold 33px Roboto,Arial;overflow:hidden"><div style="padding:16px 8px">{t}</div></div>'
  P=lambda d,w='Qui.':'<body style="margin:0;background:#121212;color:#fff;position:relative;font-family:Roboto,Arial"><div style="height:258px;background:#1f1f1f"></div><b style="position:absolute;left:130px;width:950px;top:440px;text-align:center;font-size:33px;line-height:52px">'+w+'<br>'+d+'</b>'+''.join(f'<span style="position:absolute;left:24px;top:{round(yy(h*60))+8}px;font-size:33px">{h}:00</span>' for h in range(14,23))
  D1=img(P('7/1')+bt(870,930,'#55557f','14:30 - 15:30 - Nuno Valente - 910000001')+bt(960,990,'#008000','16:00 - 16:30 - Marta Se…',130,472)+bt(960,1110,'#0b9444','16:00 - 18:30 - Luís Pereira - (Sem Título)',605,475)+bt(1140,1170,'#662d91','19:00 - 19:30 - Luís Pereira - BODYCOMBAT™')+bt(1200,1320,'#c00','20:00 - 22:00 - Luís Pereira - (Sem Título)'),1080,2340,'dia')
  D2=img(P('8/1','Sex.')+bt(1020,1050,'#5500ff','17:00 - 17:30 - Nuno Valente'),1080,2340,'dia2')
  abre(D1,D2);t=A.inner_text('#box');assert [q.input_value() for q in A.locator('[data-ow]').all()]==['2027-01-07','2027-01-08'],t;assert 'qui 7/1 · 14:30–15:30' in t and 'qui 7/1 · 20:00–22:00' in t and 'sex 8/1 · 17:00–17:30' in t and 'Rui Antunes' not in t,t;assert nomes()==['Nuno Valente','Marta Sequeira','BodyCombat','Nuno Valente'],nomes()
  A.click('#ovG');A.wait_for_timeout(3000);assert len(EV)==n+5 and not any('9100' in e['summary']+e.get('description','') for e in EV.values())
  # uma imagem qualquer não serve
  abre(img('<body style="background:#eee">olá',900,600,'nada'));assert 'não reconheci' in A.inner_text('#ovR').lower();A.keyboard.press('Escape');assert A.is_hidden('#modal')
  # mês e ano
  A.click('#tb-mes');A.wait_for_timeout(900);assert A.inner_text('#tit')=='Janeiro 2027' and 'Nuno' in A.inner_text('.msg [data-dia="2027-01-07"]');A.click('#tb-ano');A.wait_for_timeout(900);assert A.inner_text('#tit')=='2027' and 'em 5 dias' in A.inner_text('.an section >> nth=0'),A.inner_text('.an section >> nth=0');A.click('[data-mes="2027-02-01"]');A.wait_for_timeout(500);assert A.inner_text('#tit')=='Fevereiro 2027';A.click('#tb-semana')
  for q in b.contexts:q.unroute_all(behavior="ignoreErrors")
  b.close();assert not errs,errs
  print('ok')
'''
exec(s[:i].replace("os.path.abspath(__file__)","os.path.abspath(__file__)")+CORPO+s[j:])
