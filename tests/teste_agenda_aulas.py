"""Preparador de aulas: gera cada formato dentro do tempo, troca exercícios, dá a aula com cronómetro certo, acerta para acabar a horas,
retoma depois de recarregar, regista o que se deu, lê um PDF de coreografia, assinala tempos errados e segue os passos ao som da música."""
import os,wave,math,subprocess as sp
A0=os.path.dirname(os.path.abspath(__file__));_s=open(os.path.join(A0,'teste_agenda_hoje.py'),encoding='utf-8').read().split('\ntry:')[0].replace('8873','8876')
exec(_s);st['google']=True
for i,(n,w) in enumerate([("Aula: B'Burnit",'01-05 20:30 21:15'),('Aula: Localizada','01-05 18:30 19:15'),('Aula: Circuito','01-06 13:15 13:45'),('Aula: Express Core','01-07 09:00 09:15')]):
  d,a,z=w.split();EV[f'au{i}']={'id':f'au{i}','status':'confirmed','summary':n,'start':{'dateTime':f'2027-{d}T{a}:00Z'},'end':{'dateTime':f'2027-{d}T{z}:00Z'},'organizer':{'self':True}}
# motor: todos os formatos, focos, esforços e materiais cabem no tempo, sem repetir nem ficar curtos
JS=r"""global.window={};const D=process.argv[1]+'/src/agenda/aulas/';require(D+'exercicios.js');require(D+'motor.js');const M=window.AG_MOTOR,X=window.AG_EX.X,MT=['bar','dis','hal','ela','ste'];let n=0;
for(const x of Object.values(X))if(!x.dica||(!['aq','al'].includes(x.p)&&x.id!=='bk9'&&(!x.facil||!x.dificil)))throw Error('ficha incompleta '+x.id);
for(const k in M.AULAS){const A=M.AULAS[k];if(A.modo==='coreo')continue;for(const modo of A.modos||[A.modo])for(const foco of A.focos)for(const dur of A.dur)for(const esf of['suave','media','forte'])for(const mat of[MT,[],['ela'],[...MT,'kb','cor']])for(const saltos of[true,false])for(let s=1;s<4;s++){const p=M.gerar({modo,foco,dur,esf,mat,saltos,sem:s*77}),t=M.total(p),e=p.blocos.flatMap(b=>b.ex);n++;const f=m=>{throw Error([m,modo,foco,dur,esf,mat,t].join(' '))};
 if(t>dur*60||t<dur*51)f('tempo');if(modo!=='bike'&&new Set(e).size!==e.length)f('repete');if(e.some(i=>!X[i]||(!saltos&&X[i].imp>1)||!['pc','bic',...mat].includes(X[i].mt)))f('exercicio');if(M.linha(p).reduce((a,x)=>a+x.s,0)!==t)f('linha');
 if(modo==='core'&&p.blocos[1].ex.some(i=>!['co','ob','lo'].includes(X[i].p)))f('core');const L=M.linha(p),q=M.encurtar(L,6,p,(t-300)*.6);if(q.falta>5&&q.S.some(z=>p.blocos[z.b].t==='forca'))f('encurtar');if(!q.S.some(z=>p.blocos[z.b].t==='calma'))f('sem calma')}}
const q=(n,k)=>{if(M.qual(n)!==k)throw Error(n)};q("B'Burnit",'burnit');q('B´race','brace');q('Express Core','core');q('BodyCombat','combat');q('Indoor Cycling','cycling');if(!M.ehCoreo('BodyPump')||M.ehCoreo('Localizada'))throw Error('coreo');
const F=M.texto('Teste 107\n\nCombat 1:\n“Direita”\n- jab cross (all x 4);\n- back kick (x16)\n\nChão:\n00:10 prancha 4x\n00:05 ponte 2x');const G=F.filter(f=>f.passos.length>1);if(G.length!==2||G[0].passos[1].r!=='x4'||!G[1].passos[0].av)throw Error(JSON.stringify(F));
/* esforço: baixa à primeira aula pesada demais, só sobe à segunda leve seguida */
const h=(d,rpe,e,a='localizada')=>({a,d,rpe,e,em:+new Date(d)}),su=L=>M.sugere(L,'localizada','2027-01-10');if(su([])||su([h('2027-01-05',7,'media')])||su([h('2027-01-05',4,'media')])||su([h('2027-01-05',4,'media'),h('2027-01-03',4,'suave')])||su([h('2026-11-01',9,'media')])||su([h('2027-01-05',9,'media','core')]))throw Error('sugere a mais');
if(su([h('2027-01-05',9,'media')]).para!=='suave'||su([h('2027-01-05',9,'suave')]).para!==''||su([h('2027-01-05',4,'media'),h('2027-01-03',4,'media')]).para!=='forte'||su([h('2027-01-05',4,'forte'),h('2027-01-03',4,'forte')]))throw Error('sugere');
require(D+'musica.js');const S=window.AG_MUSICA;for(const[u,q]of[['https://open.spotify.com/playlist/37i9dQZF1DX70RN3TfWWJh?si=abc','https://open.spotify.com/playlist/37i9dQZF1DX70RN3TfWWJh'],['https://open.spotify.com/intl-pt/album/1Je1IMUlBXcx1Fz0WE7oPT','https://open.spotify.com/album/1Je1IMUlBXcx1Fz0WE7oPT'],['spotify:playlist:37i9dQZF1DX70RN3TfWWJh','https://open.spotify.com/playlist/37i9dQZF1DX70RN3TfWWJh'],['Ouve isto https://spotify.link/aBcD12','https://spotify.link/aBcD12'],['https://exemplo.pt/playlist/37i9dQZF1DX70RN3TfWWJh',''],['javascript:alert(1)',''],['',''],['https://open.spotify.com.mau.pt/playlist/37i9dQZF1DX70RN3TfWWJh','']])if(S.spotify(u)!==q)throw Error('spotify '+u+' '+S.spotify(u));
const FF=[{db:-30},{db:-12},{db:-14},{db:-13},{}];if(S.ganho(FF,FF[0])!==1||!(S.ganho(FF,FF[1])<1)||S.ganho(FF,FF[1])<.3||S.ganho(FF,FF[4])!==1)throw Error('ganho');console.log(n)"""
o=sp.run(['node','-e',JS,os.path.dirname(A0)],capture_output=True,text=True);assert o.returncode==0 and int(o.stdout)>3000,o.stderr[-800:]+o.stdout
w=wave.open('/tmp/2 - Forca A - Cancao Azul.wav','w');w.setparams((1,1,8000,0,'NONE',''));w.writeframes(bytes(128+int(9*math.sin(i/5)) for i in range(8000*50)));w.close()
for nm,am in(('01 - Alta','100'),('02 - Baixa','25')):
  w=wave.open(f'/tmp/{nm}.wav','w');w.setparams((1,2,8000,0,'NONE',''));w.writeframes(b''.join(int(int(am)*250*math.sin(i/4)).to_bytes(2,'little',signed=True) for i in range(8000*20)));w.close()
# um lançamento inventado, com um tempo trocado e uma tabela de formato
fx=lambda n,t,m,d,P:f'<section><h1 style="font-size:26px">{t}</h1><b style="position:absolute;left:30px;top:20px;font-size:28px">{n}</b><p style="position:absolute;left:420px;top:60px;font-size:13px;margin:0">{m} {d}</p><div style="position:absolute;top:120px;left:60px">'+''.join(f'<p style="margin:0;height:20px;font-size:12px"><span style="position:absolute;left:0">{a}</span><span style="position:absolute;left:70px;white-space:nowrap">{b}</span><span style="position:absolute;left:470px;white-space:nowrap">{c}</span></p>' for a,b,c in[('TIME','EXERCISE','REPS')]+P)+'</div></section>'
PDF='<style>body{margin:0;font-family:sans-serif}section{position:relative;height:700px;page-break-after:always}h1{margin:0;padding:16px 0 0 220px}</style>'+'<section><p style="position:absolute;left:40px;top:10px">30’ FORMATOS</p><p style="position:absolute;left:60px;top:60px;margin:0">MISTURA</p>'+''.join(f'<p style="position:absolute;margin:0;left:{x}px;top:{y}px;white-space:nowrap">{t}</p>' for y,L in((90,('TRACK','TRACK TIPE','TIME')),(115,('1','Aquecer','02:00')),(140,('2','Forca','00:50')),(165,('3','Final','03:00')),(190,('4','Calma','02:00'))) for x,t in zip((60,140,400),L))+'</section>'+fx('1','Aquecer','Musica Um','02:00',[('00:00','Marcha','8x'),('00:30','Passo ao lado','4x')])+fx('2','Forca','Cancao Azul','00:50',[('00:00','Prepara',''),('00:04','Agachamento lento','4x'),('','Detalhe do agachamento','2x'),('00:20','Pulso','8x'),('00:12','Repete o bloco',''),('00:40','Press','8x')])+fx('3','Final','Musica Tres','03:00',[('00:00','Corrida','8x')])+fx('4','Calma','Musica Quatro','02:00',[('00:00','Respirar','')])
try:
 with sync_playwright() as p:
  b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);z=b.new_page();z.set_content(PDF);z.pdf(path='/tmp/Lancamento 12.pdf',width='600px',height='700px',print_background=True);z.close()
  A=abre(b,1280,752,True);cx=lambda q,t=250:(A.click(q),A.wait_for_timeout(t));T=lambda q:A.inner_text(q)
  assert A.locator('.hx:has-text("Localizada") .hxA').inner_text()=='Preparar';cx('#tb-aulas',900);assert A.is_hidden('#dk') and A.locator('.auP').count()>=4 and 'Core' in T('.auG')
  # localizada: gera, troca, muda o tempo e guarda-se sozinha
  cx('.auP:has-text("Localizada") [data-au=ev]');assert 'Cabe no tempo' in T('.auV') and '45 min' in T('.auT') and A.locator('.auBl').count()>=8
  a=T('.auBl >> nth=1');cx('.auBl >> nth=1 >> [data-au=trocar] >> nth=0');cx('.auX button >> nth=2');assert T('.auBl >> nth=1')!=a
  cx('.auBl >> nth=1 >> [data-au=tempo]');[A.click('#auTm [data-k=voltas][data-v="1"]') for _ in range(4)];A.keyboard.press('Escape');A.wait_for_timeout(200);assert 'Passa' in T('.auKt');cx('[data-au=ajustar]');assert 'Folga' in T('.auKt')
  cx('.auBl >> nth=1 >> [data-au=juntar]');A.fill('#auQ','remada');A.wait_for_timeout(100);assert 'Remada' in T('#auQL button >> nth=0');A.keyboard.press('Escape')
  A.wait_for_timeout(1200);assert any(v['tipo']=='agenda' and k.startswith('agenda:aula_') for k,v in REG.items()) and all('gachamento' not in json.dumps(v) for v in REG.values())
  # dar a aula: começa às 18:35 com 5 min de atraso; o relógio manda, não os intervalos
  A.clock.set_fixed_time('2027-01-05T18:35:00');cx('.auT [data-au=dar]');assert A.locator('.vI input').count()>=1;cx('[data-vv=comeca]',300);assert T('#vD')=='5' and T('.vF')=='Preparar'
  A.clock.set_fixed_time('2027-01-05T18:35:15');A.wait_for_timeout(300);assert T('#vD')=='20' and T('.vF')=='Aquecer',T('#vD')
  cx('[data-vv=pp]');A.clock.set_fixed_time('2027-01-05T18:36:15');A.wait_for_timeout(250);assert T('#vD')=='20';cx('[data-vv=pp]')
  A.wait_for_timeout(1200);assert A.is_visible('#vHo') and 'a mais' in T('#vHr'),T('#vHr');cx('#vHo',1300);assert A.is_hidden('#vHo') and 'a mais' not in T('#vHr') and T('#vHr').split()[-1]<='19:16',T('#vHr')
  # recarregar a meio: retoma no mesmo ponto, com as voltas já cortadas
  A.wait_for_timeout(4300);f=T('#vHr');A.reload();A.wait_for_timeout(1500)
  if A.is_visible('#agPorta'):A.fill('#agPin','2580');A.click('#agPb');A.wait_for_timeout(2500)
  cx('#tb-aulas',900);cx('[data-au=retomar]',1300);assert T('#vD')=='20' and 'Continuar' in T('.pp') and T('#vHr')==f,(T('#vD'),T('#vHr'),f)
  cx('[data-vv=seg]');A.click('[data-vv=fim]');cx('[data-vv=fim]');assert 'Aula feita' in T('.vI');cx('[data-vv=rpe][data-v="9"]');cx('[data-vv=np][data-v="1"]');cx('[data-vv=reg]',900);assert '1 de Localizada (13 pessoas)' in T('.au2') and A.locator('.auM div').count()==13
  # o esforço registado propõe baixar; aceitar muda, manter cala-se
  A.click('text=Preparar outra aula');cx('.auX [data-v=localizada]');assert 'de Moderado para Suave' in T('.auB');cx('[data-au=esOk]');assert not A.locator('.auB').count();cx('[data-au=casa]')
  A.click('text=Preparar outra aula');cx('.auX [data-v=localizada]');cx('[data-au=esMuda]');assert not A.locator('.auB').count() and A.get_attribute('[data-au=esf][data-v=suave]','aria-pressed')=='true'
  A.evaluate("(()=>{const P=HTMLMediaElement.prototype,o=P.play;let u=null;P.play=function(){u=this;return o.call(this)};window.__vol=()=>u.volume;window.__par=()=>u.paused;window.__aud=()=>u})()")
  # música da aula livre: ficheiros com volume igualado, baixa nos avisos, segue para a próxima; ligação do Spotify
  cx('[data-au=musN]');A.set_input_files('#auMF',['/tmp/01 - Alta.wav','/tmp/02 - Baixa.wav']);A.wait_for_timeout(1500);t=T('.auS');assert 'Localizada' in t and '2 músicas, 0:40' in t and 'Todas prontas' in t,t
  cx('.auT [data-au=dar]');assert 'Começam com a aula' in T('.vI');cx('[data-vv=comeca]',1600);assert T('.vMu i')=='Alta',T('.vMu i');vol=lambda:A.evaluate("window.__vol()")
  assert .1<vol()<.35,vol()  # alta: baixada para igualar
  cx('[data-vv=musg]',2500);assert T('.vMu i')=='Baixa' and .7<vol()<=.8,vol()
  tq=A.evaluate("Date.now()");A.clock.set_fixed_time(tq/1000+9.6);A.wait_for_timeout(900);assert vol()<.35,vol();cx('[data-vv=pp]',900);assert vol()<.35;A.clock.set_fixed_time(tq/1000+16);cx('[data-vv=pp]',2500);assert vol()>.6,vol()
  cx('[data-vv=muv][data-v="-1"]',1800);assert .6<vol()<.75 and T('.vMu i')=='Baixa',vol();cx('[data-vv=mupp]',1500);assert A.evaluate("window.__par()")
  A.click('[data-vv=fim]');cx('[data-vv=fim]');cx('[data-vv=sair]');cx('[data-au=musE]');A.fill('#auMn','Força janeiro');A.keyboard.press('Tab');A.wait_for_timeout(200);cx('[data-au=musT] >> nth=1');assert '1 música, 0:20' in T('#box') and 'Força janeiro' in T('#box'),T('#box');A.keyboard.press('Escape')
  cx('[data-au=musN]');A.fill('#auSp','não é');cx('[data-au=musSp]');assert 'não parece' in T('#auIm');A.fill('#auSp','https://open.spotify.com/playlist/37i9dQZF1DX70RN3TfWWJh?si=x');cx('[data-au=musSp]');A.keyboard.press('Escape');assert A.get_attribute('.auS a.b','href')=='https://open.spotify.com/playlist/37i9dQZF1DX70RN3TfWWJh'
  cx('.auT [data-au=dar]');assert 'Abrir no Spotify' in T('.vI');cx('[data-vv=comeca]',400);assert A.is_hidden('.vMu');A.click('[data-vv=fim]');cx('[data-vv=fim]');cx('[data-vv=sair]');cx('[data-au=casa]')
  # circuito com todas as estações à vista; core só com abdominais
  cx('.auP:has-text("Circuito") [data-au=ev]');cx('.auT [data-au=dar]');cx('[data-vv=comeca]');[A.click('[data-vv=seg]') for _ in range(8)];A.wait_for_timeout(200);n=A.locator('.vG div').count();assert 6<=n<=12 and A.evaluate("(()=>{const g=document.querySelector('.vG');return g.scrollHeight<=g.clientHeight+2})()");A.click('[data-vv=fim]');cx('[data-vv=fim]');cx('[data-vv=sair]');cx('[data-au=casa]')
  cx('.auP:has-text("Core") [data-au=ev]');assert '15 min' in T('.auT') and 'mais fácil e mais difícil' in T('.auV');cx('[data-au=casa]')
  # coreografia: PDF lido aqui, formato do próprio lançamento, tempo trocado assinalado
  cx('.auP:has-text("Burnit") [data-au=ev]');cx('.pn [data-au=importar]');A.set_input_files('#auPdf','/tmp/Lancamento 12.pdf');A.wait_for_selector('.auT [data-au=dar]',timeout=15000);A.wait_for_timeout(300)
  t=T('#v-aulas');assert "B'Burnit 12" in t and 'Mistura' in t and 'Aula de 7:50' in t and 'não batem certo' in t,t
  with A.expect_file_chooser() as fc:A.click('.auS [data-au=musicas]')
  fc.value.set_files(['/tmp/2 - Forca A - Cancao Azul.wav']);A.wait_for_timeout(1200);assert '1 música ligada' in T('#msg'),T('#msg')
  cx('.auS [data-au=lanc]');cx('[data-au=abreF] >> nth=1');assert A.locator('.auSt tr.av').count()==2;A.fill('.auSt tr:nth-child(3) [data-ps=t]','00:08');A.keyboard.press('Tab');A.wait_for_timeout(200);assert A.locator('.auSt tr.av').count()==0;cx('[data-au=voltaL]');assert 'não batem certo' not in T('#v-aulas')
  # sem MP3 espera pelo toque; com MP3 os passos seguem a música
  cx('.auT [data-au=dar]');cx('[data-vv=comeca]',400);assert 'Começou a música' in T('.pp');cx('[data-vv=pp]');A.clock.set_fixed_time('2027-01-05T18:36:50');A.wait_for_timeout(300);assert 'Passo ao lado' in T('.vQ.at') or 'Marcha' in T('.vQ.at')
  cx('[data-vv=seg]',5600);x=T('.vQ.at');assert 'Agachamento lento' in x and 'Detalhe' in x and 'Pausa' in T('.pp'),x;cx('[data-vv=ir][data-p="4"]',500);assert 'Press' in T('.vQ.at') and T('#vTp')=='0:40',T('#vTp')
  A.wait_for_timeout(11000);assert 'Final' in T('.vT .m'),T('.vT .m')
  A.click('[data-vv=fim]');cx('[data-vv=fim]');cx('[data-vv=reg]',600);assert not A.er,A.er
  # segundo lançamento: a faixa do mesmo tipo troca de lugar, com o tempo e a música do outro
  cx('[data-au=casa]');A.click('.tb [data-au=importar]');A.fill('#auTx','Lancamento 13\n\nForca 01:10\n00:00 remada larga 8x\n00:20 remada alta 8x\n00:30 clean 4x\n00:40 press 4x\n00:50 lunge 8x\n\nExtra 02:00\n00:00 salto 8x');cx('[data-au=itexto]',400);assert '2 faixas' in T('#v-aulas'),T('#v-aulas');cx('[data-au=voltaL]')
  cx('.auP:has-text("Burnit") [data-au=ev]');cx('[data-au=usaL]:has-text("12")');cx('[data-au=fxo]');cx('.auX [data-au=fxp] >> nth=0');t=T('.auBl >> nth=0');assert 'agora é a de' in T('#msg') and "B'Burnit 13" in t and '1:10' in t and 'Aula de 8:10' in T('.auKt'),(t,T('.auKt'))
  cx('[data-au=fxo]');cx('.auX [data-au=fxp] >> nth=0');L=A.locator('.auBl >> nth=0 >> .auR b').all_inner_texts();assert L==['Aquecer','Forca','Final','Extra','Calma'],L
  cx('.auT [data-au=dar]');cx('[data-vv=comeca]',400);cx('[data-vv=seg]',400);assert 'remada larga' in T('.vQ.at').lower() and '8:' not in T('.vT .m');A.click('[data-vv=fim]');cx('[data-vv=fim]');cx('[data-vv=sair]')
  cx('.auR:has-text("Extra") [data-au=fx]');assert 'Extra' not in T('.auBl >> nth=0')
  cx('[data-au=spL]');A.fill('#auSp','spotify:album:1Je1IMUlBXcx1Fz0WE7oPT');cx('[data-au=spLg]');assert A.get_attribute('.auS a.b','href').endswith('/album/1Je1IMUlBXcx1Fz0WE7oPT')
  # ensaio: mais lento, repete os passos, não regista nem deixa aula a meio
  cx('.auS [data-au=lanc]');cx('.auBl:has-text("Forca") [data-au=ensaia]',700);assert 'Ensaio' in T('#vHr') and 'Tocar' in T('.pp');cx('[data-vv=vel][data-v="0.7"]');cx('[data-vv=pp]',700);assert A.evaluate("__aud().playbackRate")==.7 and 'Pausa' in T('.pp')
  cx('[data-vv=ir][data-p="3"]');cx('[data-vv=rep]');n=A.locator('.vQ.rp').count();assert n==4,n;A.evaluate("__aud().currentTime=49.6");A.wait_for_timeout(1500);assert A.evaluate("__aud().currentTime")<5,A.evaluate("__aud().currentTime")
  cx('[data-vv=rep]');A.evaluate("__aud().currentTime=49.7");A.wait_for_timeout(1500);assert A.evaluate("__aud().currentTime")<5 and 'Forca' in T('.vN [aria-current]');cx('[data-vv=sair]',400);assert A.locator('[data-au=ensaia]').count()>=4 and A.evaluate("localStorage.getItem('ag-aula-viva')") is None;cx('[data-au=voltaL]');cx('[data-au=casa]')
  # atalho no ícone da app
  A.click('[data-v=hoje]');A.wait_for_timeout(300);A.evaluate("location.hash='#aulas'");A.wait_for_timeout(500);assert A.is_visible('#v-aulas') and '#' not in A.url;MF=json.load(open(os.path.join(os.path.dirname(A0),'docs/agenda/manifest.webmanifest')));assert MF['shortcuts'][0]['url']=='./#aulas'
  assert not A.er,A.er
  # outro aparelho com a mesma conta: aulas, coreografia e registo estão lá; o que ele muda chega ao primeiro, já aberto
  ch=REG['__chave'];M=b.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True,timezone_id='Europe/Lisbon',locale='pt-PT',service_workers='block');M.route("https://muhrztjesbjvwcnhidcy.supabase.co/**",sb);M.route("https://www.googleapis.com/**",gc);M=M.new_page();M.er=[];M.on("pageerror",lambda e:M.er.append(str(e)));M.clock.set_fixed_time('2027-01-05T18:40:00')
  LS=A.evaluate("Object.fromEntries(Object.entries(localStorage).filter(([k])=>!k.startsWith('ag-aula')))");M.goto(B+'agenda/privacidade.html');M.evaluate("o=>{for(const k in o)localStorage.setItem(k,o[k])}",LS);M.goto(B+"agenda/#access_token=sb1&refresh_token=rt1&expires_in=3600");M.wait_for_timeout(900);M.fill('#agPin','2580');M.click('#agPb');M.wait_for_timeout(3000)
  if M.locator('#ligModal.on').count():M.click('#ligBox [data-l=x]')
  M.click('#tb-aulas');M.wait_for_timeout(1200);t=M.inner_text('#v-aulas');assert "B'Burnit 12" in t and 'Localizada' in t and "1 de B'Burnit" in t and 'Dar aula' in t,t
  cx('[data-au=casa]') if A.locator('[data-au=casa]').count() else None;cx('.auP:has-text("Circuito") [data-au=ev]');M.click('.auP:has-text("Circuito") [data-au=ev]');M.wait_for_timeout(300);A.clock.set_fixed_time('2027-01-05T18:41:00');M.clock.set_fixed_time('2027-01-05T18:42:00')
  M.click('[data-au=pess][data-v="1"]');M.click('[data-au=foco][data-v=pernas]');M.wait_for_timeout(1500);A.evaluate("dispatchEvent(new Event('online'))");A.wait_for_timeout(1500);assert A.get_attribute('[data-au=foco][data-v=pernas]','aria-pressed')=='true' and T('.auBl >> nth=1')==M.inner_text('.auBl >> nth=1')
  M.click('[data-au=casa]');M.wait_for_timeout(300);assert M.evaluate('document.documentElement.scrollWidth<=innerWidth') and M.locator('.auP').count()>=4;assert not M.er,M.er
  for q in b.contexts:q.unroute_all(behavior="ignoreErrors")
  b.close();print('ok')
finally:srv.terminate()
