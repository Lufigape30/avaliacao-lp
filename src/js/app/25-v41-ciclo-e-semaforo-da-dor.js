/* v41: ciclo fechado. A meta de uma avaliação é a hipótese; a reavaliação seguinte responde-lhe.
   Os cortes (70% dos treinos, 70% do ritmo, 4 semanas) são regras práticas, não valores publicados. */
var CIC_DEC={manter:'Manter o plano',simplificar:'Simplificar para cumprir',fora:'Trabalhar alimentação, sono ou stress',ajustar:'Ajustar o treino',meta:'Mudar a meta'};
var CIC_AL=['longe do combinado','em parte','como combinado'];
function cicAnterior(){const k=String(R.nome||'').toLowerCase();if(!k||!R.data)return null;
  return LIST.filter(y=>String(y.nome||'').toLowerCase()===k&&y.data<R.data&&mesmoModo(y,R)&&y.meta&&(y.meta.alvo!=null||y.meta.hab||y.meta.freq)).sort((a,b)=>a.data<b.data?1:-1)[0]||null}
function cicFmt(m,v){return v==null?'–':Number(v).toLocaleString('pt-PT',{minimumFractionDigits:0,maximumFractionDigits:1})+' '+m.un}
function cicHip(m,de){if(!m||(m.alvo==null&&!m.freq))return '';const p=[];if(m.freq)p.push(`com ${m.freq} ${+m.freq===1?'treino':'treinos'} por semana`);
  if(m.alvo!=null&&m.met!=='livre')p.push(`${String(m.lab).toLowerCase()} ${de!=null?`de ${cicFmt(m,de)} `:''}para ${cicFmt(m,m.alvo)}`+(m.data?` até ${dPT(m.data)}`:''));
  const t=p.join(', ');return t.charAt(0).toUpperCase()+t.slice(1)}
/* decisão pura, sem ler o ecrã: é isto que os testes verificam */
function cicDecide(o){const d=o.dias,cima=o.alvo!=null&&o.a!=null?Math.sign(o.alvo-o.a):0;let res,g=null,esp=null;
  if(o.alvo==null||o.met==='livre'||!cima)res='habito';
  else if(o.metodo)res='metodo';
  else if(o.b==null)res='medir';
  else{g=(o.b-o.a)*cima;const tot=Math.abs(o.alvo-o.a);esp=o.prazo>0?tot*Math.min(1,d/o.prazo):null;const real=o.mdc!=null?g>=o.mdc:g>0;
    if(real&&(g>=tot||esp==null||g>=.7*esp))res='sim';
    else if(o.mdc!=null&&g>-o.mdc&&(g>=tot||(!real&&esp!=null&&esp<o.mdc)))res='curto';
    else if(d<28&&!(o.mdc!=null&&g<=-o.mdc))res='curto';
    else res=real?'parcial':'nao'}
  const rz=o.freq&&o.feitos!=null?o.feitos/o.freq:null,sabe=rz!=null||o.ades!=null,baixa=(rz!=null&&rz<.7)||(o.ades!=null&&o.ades<=1);
  const fora=[];if(o.alim!=null&&o.alim<2&&o.corpo)fora.push('alimentação');if(o.sono!=null&&o.sono<=2.5||o.horas!=null&&o.horas<7)fora.push('sono');if(o.st!=null&&o.st<=2.5)fora.push('stress');
  let v;
  if(res==='metodo'||res==='medir'||res==='curto')v=res;
  else if(!sabe)v=res==='sim'?'sim':'semades';
  else if(baixa)v=res==='sim'?'simbaixa':'adesao';
  else if(res==='sim')v='sim';
  else if(res==='habito')v='cumpriu';
  else if(fora.length)v='fora';
  else if(o.corpo&&o.alim==null)v='semalim';
  else v='plano';
  return{res,v,g,esp,fora,baixa}}
var CIC_V={
  metodo:['neu','Não dá para comparar','A medição foi feita com métodos diferentes.','Mede hoje também com o método da última avaliação, ou começa um ciclo novo.','','Vamos medir da mesma forma para comparar com rigor.'],
  medir:['neu','Falta medir','Ainda não há valor de hoje para a meta combinada.','Faz essa medição para fechar o ciclo.','',''],
  curto:['neu','Cedo para concluir','A mudança esperada até hoje ainda se confunde com o erro da medição, ou passaram menos de 4 semanas.','Mantém o plano e volta a medir daqui a 4 a 8 semanas.','manter','Ainda é cedo para concluir. Seguimos o plano e voltamos a medir.'],
  sim:['up','Funcionou','O resultado acompanhou o que foi combinado.','Mantém o que está a resultar e combina a próxima meta.','manter','O que combinámos está a resultar. Vamos manter e definir o próximo passo.'],
  simbaixa:['up','Resultado bom, adesão baixa','A meta avançou, mas os treinos ou o hábito ficaram abaixo do combinado. O plano pode não explicar o resultado.','Pergunta o que mais mudou e combina uma frequência que seja realista.','simplificar','Bom resultado. Vamos acertar a frequência ao teu dia a dia.'],
  adesao:['warn','Faltou adesão','Os treinos ou o hábito ficaram abaixo do combinado: o plano ainda não foi posto à prova.','Não mudes já o treino. Reduz para o que o cliente consegue cumprir e resolve o obstáculo principal.','simplificar','Vamos simplificar o plano para caber melhor na tua semana.'],
  semades:['warn','Falta saber a adesão','Sem saber quantos treinos foram feitos, não dá para separar “plano errado” de “plano não cumprido”.','Preenche os treinos feitos por semana, junto à meta pessoal.','',''],
  semalim:['warn','Falta confirmar a alimentação','Os treinos foram cumpridos, mas esta meta depende muito da alimentação.','Pergunta pela alimentação antes de mexer no treino.','','Treinaste como combinado. Vamos olhar também para a alimentação.'],
  fora:['warn','Rever fatores fora do treino','Os treinos foram cumpridos. O que ficou aquém foi: {f}.','Trabalha primeiro esse ponto e mantém o treino estável, para saberes o que fez efeito.','fora','Treinaste como combinado. O próximo passo está fora do treino: {f}.'],
  plano:['down','Ajustar o plano','A adesão foi boa, sem sinais de outro travão, e o resultado ficou aquém.','Muda uma coisa de cada vez (séries por músculo, carga ou frequência) e volta a medir em 4 a 8 semanas.','ajustar','Cumpriste a tua parte. Agora cabe-nos ajustar o treino.'],
  cumpriu:['up','Combinado cumprido','A meta não tinha número, por isso só dá para avaliar o que foi cumprido.','Junta um número à próxima meta, para veres também o resultado.','manter','Cumpriste o que combinámos. Vamos dar o próximo passo.']};
function cicloCalc(){const P=cicAnterior();if(!P){R.ciclo=null;return null}
  const m=P.meta,M=MPM[m.met]||MPM.livre,num=i=>{const v=parseFloat(String($(i).value).replace(',','.'));return isFinite(v)?v:null},dias=Math.round((new Date(R.data)-new Date(P.data))/864e5);
  const a=M[2](P),b=M[2](R),comp=m.met==='mg'||m.met==='mm',z=M[3]&&MDC[M[3]];
  const pu=(ENT&&ENT.resp||[]).filter(q=>q.k===kNome(R.nome)&&!q.del&&q.data>=P.data&&q.data<=R.data);
  const o={dias,met:m.met,alvo:m.alvo,a,b,metodo:comp&&!mesmoMet(P,R),prazo:m.data?(new Date(m.data)-new Date(P.data))/864e5:null,mdc:z?z.v:null,freq:+m.freq||null,feitos:num('mp_feitos'),ades:num('mp_ades'),alim:num('mp_alim'),
    corpo:['peso','mg','cintura','mm'].includes(m.met),sono:mediaN(pu.map(q=>q.so)),st:mediaN(pu.map(q=>q.st)),horas:n('v_sono')};
  const D=cicDecide(o),V=CIC_V[D.v],f=D.fora.join(', ').replace(/, ([^,]*)$/,' e $1'),t=s=>s.replace('{f}',f);
  return R.ciclo={de:P.data,dias,met:m.met,lab:M[0],un:M[1],a,b,alvo:m.alvo,freq:o.freq,feitos:o.feitos,ades:o.ades,alim:o.alim,hip:cicHip(m,a),pulsos:pu.length,sono:o.sono,st:o.st,horas:o.horas,semMdc:!z&&m.met!=='livre'&&m.alvo!=null,v:D.v,cls:V[0],tit:V[1],porque:t(V[2]),fazer:V[3],sug:V[4],cl:t(V[5]),dec:$('mp_dec').value||''}}
function cicUI(){const c=R.ciclo,w=$('cicRes'),P=cicAnterior();$('cicIn').hidden=!P;w.hidden=!c;if(!c)return;$('cicT').textContent='O que aconteceu desde '+dPT(c.de);
  const L=[];if(c.hip)L.push(['Combinado',esc(c.hip)]);
  if(c.a!=null&&c.b!=null&&c.alvo!=null&&c.v!=='metodo')L.push(['Resultado',`${cicFmt(c,c.a)} → ${cicFmt(c,c.b)}, em ${Math.round(c.dias/7)} semanas`]);
  L.push(['Treinos',c.feitos!=null?`${String(c.feitos).replace('.',',')} por semana${c.freq?`, de ${c.freq} combinados`:''}`:'por preencher']);
  if(c.ades!=null)L.push(['Hábito',ADES[c.ades].toLowerCase()]);if(c.alim!=null)L.push(['Alimentação',CIC_AL[c.alim]]);
  if(c.pulsos)L.push(['Pulsos',`${c.pulsos} ${c.pulsos===1?'resposta':'respostas'}; sono ${c.sono==null?'–':f1(c.sono)} e stress ${c.st==null?'–':f1(c.st)} (5 é o melhor)`]);
  const H=LIST.filter(y=>String(y.nome||'').toLowerCase()===String(R.nome).toLowerCase()&&y.data<R.data&&y.ciclo).sort((a,b)=>a.data<b.data?1:-1).slice(0,5);
  w.innerHTML=`<h3>Resposta ao último ciclo</h3><span class="mpS ${c.cls}">${esc(c.tit)}</span><dl>${L.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>
   <p class="cicA">${esc(c.porque)}</p><p class="cicA"><b>${c.dec?'Decidiste: '+esc(CIC_DEC[c.dec]||'')+'.':c.sug?'Sugestão: '+esc(CIC_DEC[c.sug])+'.':'O que fazer:'}</b> ${esc(c.fazer)}</p>
   ${H.length?`<details><summary>Ciclos anteriores (${H.length})</summary><ul>${H.map(y=>`<li>${dPT(y.data)}: ${esc(y.ciclo.lab)}, ${esc(String(y.ciclo.tit).toLowerCase())}${y.ciclo.dec?'. Decisão: '+esc((CIC_DEC[y.ciclo.dec]||'').toLowerCase()):''}</li>`).join('')}</ul></details>`:''}
   <p class="hint">Mostra o que aconteceu ao mesmo tempo, não prova a causa. ${c.semMdc?'Esta medida não tem erro de medição publicado na app: lê com cautela. ':''}Os cortes usados são regras práticas; a decisão é tua.</p>`}
{const _m=mpCalc;mpCalc=function(){const m=_m.apply(this,arguments);let c=null;try{c=cicloCalc()}catch(e){R.ciclo=null}
  const fq=$('mp_freq').value||'';
  if(m){m.freq=+(fq||$('ad_dias').value)||null;
    if((m.met==='mg'||m.met==='mm')&&m.ini&&m.ini.d!==R.data){const q=LIST.find(y=>String(y.nome||'').toLowerCase()===String(R.nome||'').toLowerCase()&&y.data===m.ini.d);
      if(q&&!mesmoMet(q,R))Object.assign(m,{pct:null,esperado:null,prevista:'',estado:'Método diferente do inicial: não comparável',cls:'neu',msg:'Repete com o mesmo método, ou define um novo ponto de partida.'})}
    m.hip=cicHip(m,m.ini&&m.ini.v);const z=(MPM[m.met]||[])[3]&&MDC[MPM[m.met][3]];
    if(!m.aviso&&z&&m.alvo!=null&&m.ini&&m.pct!=null&&m.pct<100&&Math.abs(m.alvo-m.ini.v)<z.v)m.aviso=`Esta meta pede menos do que o erro da medição (${String(z.v).replace('.',',')}${z.u}): mesmo cumprida, não vai dar para a confirmar. Escolhe um alvo maior ou outra medida.`;
    if(c&&c.cl)m.msg=c.cl}
  else if(fq){R.meta={txt:'',met:'livre',lab:MPM.livre[0],un:'',dec:0,alvo:null,data:'',hab:'',ades:null,ini:null,cur:null,pct:null,esperado:null,estado:'',cls:'neu',prevista:'',msg:c&&c.cl||'',aviso:'',freq:+fq,hip:''};R.meta.hip=cicHip(R.meta);return R.meta}
  return m}}
{const _h=mpHTML;mpHTML=function(m){const t=_h.apply(this,arguments);return m&&m.hip?`<p class="mpP">Combinado: <b>${esc(m.hip)}</b></p>`+t:t}}
{const _u=mpUI;mpUI=function(){const r=_u.apply(this,arguments);try{cicUI()}catch(e){$('cicRes').hidden=true}return r}}
{const _c=mpCarregar;mpCarregar=function(x){$('mp_freq').value=x&&x.meta&&x.meta.freq||'';['mp_feitos','mp_alim','mp_dec'].forEach(i=>$(i).value='');return _c.apply(this,arguments)}}
{const _a=abrirRegisto;abrirRegisto=function(x){const r=_a.apply(this,arguments),c=x&&x.ciclo;if(c){$('mp_feitos').value=c.feitos??'';$('mp_alim').value=c.alim??'';$('mp_dec').value=c.dec||'';calc()}return r}}
{const _l=limparTudo;limparTudo=function(){['mp_freq','mp_feitos','mp_alim','mp_dec'].forEach(i=>$(i).value='');return _l.apply(this,arguments)}}

/* v41: semáforo da dor. Orienta a carga e o encaminhamento; não diagnostica.
   Limite de 5/10 e regresso ao normal na manhã seguinte: Silbernagel et al., 2007 (tendinopatia de Aquiles). */
var DOR_URG=[['u1','Dificuldade nova em urinar ou evacuar, ou dormência entre as pernas'],['u2','Dor no peito, falta de ar fora do normal ou desmaio'],['u3','Trauma recente com deformidade, ou não consegue apoiar ou mexer']];
var DOR_ENC=[['e1','Fraqueza ou dormência num braço ou perna, sobretudo se estiver a piorar'],['e2','Dor que não alivia em nenhuma posição ou que acorda à noite'],['e3','Febre, perda de peso sem explicação ou história de cancro'],['e4','Queda ou pancada em pessoa idosa, com osteoporose ou a tomar corticoides'],['e5','Articulação quente, vermelha e inchada']];
function dorDecide(o){if(o.urg)return['r','Parar e pedir ajuda médica já',['Não treina hoje.','Liga 112 ou encaminha para a urgência.']];
  if(o.enc)return['r','Encaminhar para o médico antes de treinar',['Suspende o treino da zona até haver indicação médica.','Regista o que o cliente disse.']];
  if(o.d==null||!o.manha||!o.tend)return['','Responde às três perguntas',[]];
  const x=o.dur==='2'?['Dura há mais de 2 semanas: sugere avaliação por médico ou fisioterapeuta.']:[];
  if(o.d>5||(o.manha==='nao'&&o.tend==='pior'))return['r','Vermelho: parar o que provoca a dor',['Troca ou retira o exercício que a provoca. Treina o resto sem dor.','Se não melhorar em poucos dias, encaminha.',...x]];
  if(o.d>=3||o.manha==='nao'||o.tend==='pior')return['y','Amarelo: treinar com ajuste',[o.manha==='nao'||o.tend==='pior'?'Baixa a carga, as séries ou a amplitude até a dor voltar ao normal na manhã seguinte.':'Mantém a carga; não aumentes enquanto a dor não descer.','Volta a perguntar no próximo treino.',...x]];
  return['g','Verde: treinar e progredir com calma',['Segue o plano, com atenção à técnica.','Volta a perguntar se a dor subir.',...x]]}
function abrirDor(nome){const no=nome||String($('nome').value||'').trim(),meu=no&&kNome(no)===kNome(String($('nome').value||'').trim()),cx=(L,g)=>L.map(([k,l])=>`<label><input type="checkbox" data-dg="${g}" value="${k}">${l}</label>`).join('');
  const sel=(id,l,o)=>`<label class="f">${l}<select id="${id}"><option value="">—</option>${o.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label>`;
  $('setBox').innerHTML=`<span class="lvl">SEMÁFORO DA DOR</span><h3 id="setT">${esc(no||'Cliente')}</h3>
  <fieldset class="dorF"><legend>Primeiro, algum destes sinais?</legend>${cx(DOR_URG,'urg')}${cx(DOR_ENC,'enc')}</fieldset>
  <div class="dorG"><label class="f">Onde dói<input id="dr_l" autocomplete="off" placeholder="Ex.: joelho direito, ao agachar"></label>${sel('dr_d','Pior dor no treino (0 a 10)',[...Array(11)].map((_,i)=>[i,i]))}${sel('dr_m','Na manhã seguinte, voltou ao normal?',[['sim','Sim'],['nao','Não']])}${sel('dr_t','De semana para semana',[['melhor','A melhorar'],['igual','Igual'],['pior','A piorar']])}${sel('dr_s','Há quanto tempo',[['1','Até 2 semanas'],['2','Mais de 2 semanas']])}</div>
  <div class="dorO" id="dr_o" role="status"></div>
  <p class="rgN">Orientação para o treino, não é diagnóstico. O limite de 5 em 10 foi testado em tendinopatia de Aquiles; noutras zonas usa-o como referência prudente. Se tiveres dúvidas, encaminha.</p>
  <div class="mbtns">${meu?'<button type="button" id="dr_j">Juntar às observações</button>':''}<button type="button" id="dr_c">Copiar</button><button class="pri" data-x>Fechar</button></div>`;
  let txt='';const up=()=>{const v=i=>$(i).value,mk=[...$('setBox').querySelectorAll('[data-dg]:checked')],o={urg:mk.some(c=>c.dataset.dg==='urg'),enc:mk.some(c=>c.dataset.dg==='enc'),d:v('dr_d')===''?null:+v('dr_d'),manha:v('dr_m'),tend:v('dr_t'),dur:v('dr_s')},[c,t,A]=dorDecide(o);
    $('dr_o').className='dorO '+c;$('dr_o').innerHTML=`<b>${t}</b>${A.length?`<ul>${A.map(a=>`<li>${a}</li>`).join('')}</ul>`:''}`;
    const s=mk.map(q=>[...DOR_URG,...DOR_ENC].find(z=>z[0]===q.value)[1]);txt=c?`Dor (${dPT(today())})${v('dr_l').trim()?', '+v('dr_l').trim():''}: ${t}.`+(o.d!=null?` Pior dor ${o.d}/10.`:'')+(o.manha?` Manhã seguinte: ${o.manha==='sim'?'normal':'ainda com dor'}.`:'')+(o.tend?` Tendência: ${{melhor:'a melhorar',igual:'igual',pior:'a piorar'}[o.tend]}.`:'')+(s.length?' Sinais: '+s.join('; ')+'.':''):'';
    ['dr_j','dr_c'].forEach(i=>{if($(i))$(i).disabled=!txt})};
  $('setBox').querySelectorAll('input,select').forEach(e=>e.addEventListener('input',up));up();
  $('dr_c').onclick=async()=>{try{await navigator.clipboard.writeText(txt);say('Registo da dor copiado.')}catch(e){say('Não foi possível copiar neste navegador.')}};
  if($('dr_j'))$('dr_j').onclick=()=>{const b=$('obs');b.value=(b.value.trim()?b.value.trim()+'\n':'')+txt;sujo=true;b.dispatchEvent(new Event('input',{bubbles:true}));guardarRascunho();$('setModal').classList.remove('on');say('Junto às observações. Falta guardar a avaliação.')};
  $('setModal').classList.add('on')}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-dor]');if(b)abrirDor(b.dataset.dor)});
