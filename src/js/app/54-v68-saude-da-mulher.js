/* v68: ciclo menstrual e fase de vida (perimenopausa e pós-menopausa). Opcional, só para mulheres e só com autorização
   própria no consentimento (dados de saúde, art. 9.º do RGPD). Serve para interpretar melhor os números e treinar melhor,
   nunca para diagnosticar.
   Base científica:
   · Fases pelo STRAW+10 (Harlow et al., Menopause 2012): transição precoce = diferença persistente ≥ 7 dias entre ciclos
     seguidos; transição tardia = ≥ 60 dias sem menstruação; pós-menopausa = 12 meses sem menstruação; pós-menopausa
     inicial dura cerca de 5 a 8 anos.
   · Desempenho ao longo do ciclo: efeito trivial, só na fase folicular inicial, e muito variável entre mulheres
     (McNulty et al., Sports Med 2020) → sem regras por fase; ajusta-se pelo que a cliente sente.
   · Peso: cerca de +0,5 kg nos dias da menstruação, sobretudo água extracelular (estudo com medições 2x/semana, 2023)
     → comparar avaliações na mesma fase do ciclo; a app sugere a janela.
   · Amenorreia ≥ 3 meses fora da gravidez, da contraceção hormonal e da transição para a menopausa: sinal de possível
     baixa disponibilidade energética (IOC, consenso REDs 2023) ou de outra causa → médico.
   · Osso na pós-menopausa: treino de força intenso e impacto, supervisionado, melhorou a densidade óssea (LIFTMOR,
     Watson et al., JBMR 2018).
   A lista de sintomas é própria e simples (0 a 3), não é uma escala validada; a MRS exige licença para uso comercial. */
const MU_F=[['reg','Ciclos regulares'],['irr','Ciclos irregulares ou com falhas'],['hc','Contraceção hormonal'],['gp','Grávida ou pós-parto'],['pos','Sem menstruação há 12 meses ou mais'],['nr','Prefere não responder']];
const MU_S=[['dor','Cólicas ou dor menstrual',['reg','irr','hc']],['fad','Cansaço',['reg','irr','hc','gp','pos']],['sono','Sono perturbado',['reg','irr','hc','gp','pos']],['hum','Humor ou concentração',['reg','irr','hc','gp','pos']],
 ['vaso','Afrontamentos ou suores noturnos',['irr40','pos']],['art','Dores articulares',['irr40','pos']],['uri','Perdas de urina no esforço (tossir, saltar)',['reg','irr','hc','gp','pos']]];
const MU_N=['Nada','Pouco','Bastante','Muito'];
const MU_IDS=['mu_fase','mu_dum','mu_dur','mu_var','mu_60','mu_flx','mu_gp','mu_anos','mu_trh','mu_dxa','mu_frat','mu_sang',...MU_S.map(s=>'mu_s_'+s[0])];
VIDA.push(...MU_IDS);
/* consentimento próprio */
$('cs_sup').closest('label').insertAdjacentHTML('afterend',`<label id="csMulL" hidden><input type="checkbox" id="cs_mul"><span>Autorizo o registo de dados sobre o meu ciclo menstrual e a menopausa, usados só para interpretar a avaliação e ajustar o treino. Não entram no meu relatório sem eu querer.<small>Opcional</small></span></label>`);
$('cs_mul').addEventListener('change',e=>{if(e.target.checked&&typeof sigAntiga!=='undefined'&&sigAntiga){sigAntiga=false;limparSig();consUI();say('Autorização nova: recolhe outra vez a assinatura da cliente.')}sujo=true;calc()});
/* bloco na etapa Rotina */
{const sel=(id,l,o)=>`<label class="f">${l}<select id="${id}"><option value="">—</option>${o.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label>`;
 $('sec-vida').insertAdjacentHTML('beforeend',`<details class="mul" id="mulW" hidden><summary><span><b>Ciclo e fase de vida</b><small>opcional · só com autorização da cliente</small></span><em id="mulSt"></em></summary>
  <div class="mulCs" id="mulCs"><p>Estes dados só se registam se a cliente autorizar em <b>Consentimento</b> (opção «ciclo menstrual e menopausa»).</p><button type="button" id="mulIrCs">Ir ao consentimento</button></div>
  <div id="mulB" hidden>
   <p class="hint">Serve para interpretar os números (o peso varia ao longo do ciclo) e ajustar o treino ao que ela sente. Não é diagnóstico.</p>
   <div class="mulQ"><span>Em que fase está?</span><div class="mulF" role="radiogroup" aria-label="Fase">${MU_F.map(([v,t])=>`<button type="button" role="radio" aria-checked="false" data-mf="${v}">${t}</button>`).join('')}</div><input type="hidden" id="mu_fase"></div>
   <div class="grid mulG" id="mulCic" hidden><label class="f">1.º dia da última menstruação<input type="date" id="mu_dum"></label><label class="f">Duração habitual do ciclo<span class="u"><input id="mu_dur" type="number" inputmode="numeric" min="18" max="60" step="1" placeholder="28"><span>dias</span></span></label>
    <span id="mulIrr" class="mulSub" hidden>${sel('mu_var','Diferença entre ciclos seguidos',[['<7','Menos de 7 dias'],['7','7 dias ou mais, de forma persistente']])}${sel('mu_60','60 dias ou mais sem menstruação no último ano',[['n','Não'],['s','Sim']])}</span>
    ${sel('mu_flx','Fluxo muito abundante',[['n','Não'],['s','Sim']])}</div>
   <div class="grid mulG" id="mulGp" hidden>${sel('mu_gp','Situação',[['g','Grávida'],['p','Pós-parto (até 12 meses)']])}</div>
   <div class="grid mulG" id="mulPos" hidden><label class="f">Anos desde a última menstruação<span class="u"><input id="mu_anos" type="number" inputmode="numeric" min="1" max="60" step="1"><span>anos</span></span></label>
    ${sel('mu_trh','Terapia hormonal',[['n','Não'],['s','Sim']])}${sel('mu_dxa','Densitometria óssea',[['nf','Nunca fez'],['n','Normal'],['opn','Osteopenia'],['op','Osteoporose']])}
    ${sel('mu_frat','Fratura por fragilidade depois dos 50 (queda da própria altura)',[['n','Não'],['s','Sim']])}${sel('mu_sang','Sangramento depois da menopausa',[['n','Não'],['s','Sim']])}</div>
   <div class="mulSi" id="mulSi" hidden><h4>Sintomas que afetam o treino <small>últimas semanas</small></h4>${MU_S.map(([k,t])=>`<div class="mulSr" data-ms="${k}"><span>${t}</span><div class="mulE" role="radiogroup" aria-label="${t}">${MU_N.map((n,i)=>`<button type="button" role="radio" aria-checked="false" data-mk="${k}" data-v="${i}">${n}</button>`).join('')}</div><input type="hidden" id="mu_s_${k}"></div>`).join('')}</div>
   <div class="mulR" id="mulR"></div>
  </div></details>`);
 $('mulW').addEventListener('click',e=>{const f=e.target.closest('[data-mf]'),s=e.target.closest('[data-mk]');
   if(f){$('mu_fase').value=$('mu_fase').value===f.dataset.mf?'':f.dataset.mf;sujo=true;calc()}
   if(s){const el=$('mu_s_'+s.dataset.mk);el.value=el.value===s.dataset.v?'':s.dataset.v;sujo=true;calc()}});
 $('mulIrCs').onclick=()=>{irSec('consent');setTimeout(()=>{$('csMulL').scrollIntoView({behavior:'smooth',block:'center'});$('csMulL').classList.add('mulFlash');setTimeout(()=>$('csMulL').classList.remove('mulFlash'),1600)},300)};}
const muD=(a,b)=>Math.round((Date.parse(a+'T12:00')-Date.parse(b+'T12:00'))/864e5);
const muEntre=(a,b)=>{const A=new Date(a+'T12:00'),B=new Date(b+'T12:00');return A.getMonth()===B.getMonth()?`${A.getDate()} e ${muDia(b)}`:`${muDia(a)} e ${muDia(b)}`};
const muDia=d=>{const t=new Date(d+'T12:00');return `${t.getDate()} de ${['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'][t.getMonth()]}`};
function muFaseCiclo(dia,dur){if(dia<1||dia>dur+5)return null;if(dia<=5)return ['men','menstruação'];if(dia<=dur-16)return ['fol','fase folicular'];if(dia<=dur-12)return ['ov','ovulação (estimada)'];if(dia>dur-5)return ['lf','fase lútea final (pré-menstrual)'];return ['lut','fase lútea']}
/* o cálculo: devolve o objeto que fica guardado na avaliação */
function mulCalcula(o){/* o: {idade,data,reav,fase,dum,dur,var60…} */const A=o.idade,fase=o.fase,S=o.sint||{},al=[],tr=[];if(!fase)return null;
  const M={fase,sint:S,al,tr};let est=fase,lab=(MU_F.find(f=>f[0]===fase)||[])[1]||'';
  if(fase==='reg'||fase==='irr'){const dur=o.dur>=18&&o.dur<=60?o.dur:28;M.dur=dur;
    if(o.dum&&o.data&&o.dum<=o.data){const ds=muD(o.data,o.dum);M.diasSem=ds;M.dia=ds+1;const fc=fase==='reg'?muFaseCiclo(M.dia,dur):null;if(fc){M.fc=fc[0];M.fcLab=fc[1];M.pesoAgua=fc[0]==='men'||fc[0]==='lf'}
      /* janela para a próxima avaliação na mesma fase do ciclo */
      if(fase==='reg'&&M.dia<=dur){const base=o.reav||addDays(o.data,56);let best=null;for(let k=-12;k<=dur+12;k++){const d=addDays(base,k),dd=muD(d,o.dum);if(((dd%dur)+dur)%dur+1===M.dia&&(!best||Math.abs(k)<Math.abs(best.k)))best={d,k}}
        if(best)M.jan=[addDays(best.d,-2),addDays(best.d,2)]}}
    if(fase==='irr'&&A>=40){if(o.v60==='s'||M.diasSem>=60){est='tt';lab='Transição tardia para a menopausa'}else if(o.var==='7'){est='tp';lab='Transição precoce para a menopausa'}}
    if(M.diasSem>=90&&!(fase==='irr'&&A>=45))al.push({lvl:'bad',t:`Sem menstruação há ${M.diasSem} dias`,x:'Pode ser pouca energia para o treino que faz (baixa disponibilidade energética) ou outra causa. Falar com o médico antes de aumentar o treino.'});
    if(o.flx==='s')al.push({lvl:'warn',t:'Fluxo muito abundante'+(S.fad>=2?', com cansaço marcado':''),x:'Pode levar a falta de ferro. Falar com o médico (análise ao ferro).'})}
  if(fase==='gp'){est=o.gp==='p'?'pp':'grav';lab=o.gp==='p'?'Pós-parto':o.gp==='g'?'Grávida':'Gravidez ou pós-parto';al.push({lvl:'info',t:lab,x:o.gp==='p'?'Seguir a indicação do médico; retomar saltos e cargas altas de forma gradual.':'Seguir a indicação do médico ou do obstetra para o exercício.'})}
  if(fase==='pos'){const an=o.anos>=1&&o.anos<=60?Math.round(o.anos):null;M.anos=an;lab='Pós-menopausa'+(an?` · ${an} ano${an>1?'s':''}`:'');M.sub=an==null?'':an<=6?'primeiros anos':'fase tardia';M.trh=o.trh||'';M.dxa=o.dxa||'';M.frat=o.frat||'';
    if(o.sang==='s')al.push({lvl:'bad',t:'Sangramento depois da menopausa',x:'Falar com o médico, sempre.'});
    if(o.dxa==='op'||o.frat==='s')al.push({lvl:'warn',t:o.dxa==='op'?'Osteoporose':'Fratura por fragilidade',x:'Força e impacto só com indicação médica e progressão supervisionada.'});
    else if(o.dxa==='opn')al.push({lvl:'info',t:'Osteopenia',x:'Força progressiva e impacto são indicados, com progressão gradual e técnica cuidada.'});
    if(an&&A&&A-an<40)al.push({lvl:'warn',t:'Menopausa antes dos 40',x:'Precisa de acompanhamento médico (proteção do osso e do coração).'})}
  if(S.uri>=1)al.push({lvl:'warn',t:'Perdas de urina no esforço',x:'Comum e tratável: fisioterapia do pavimento pélvico. Adaptar saltos e cargas máximas entretanto.'});
  const meno=est==='tp'||est==='tt'||fase==='pos';
  if(meno&&(S.vaso>=2||S.sono>=2))al.push({lvl:'info',t:'Sono e afrontamentos a pesar',x:'Treinos intensos mais cedo no dia; o médico pode falar das opções.'});
  if(fase==='reg'||fase==='irr'&&!meno||fase==='hc'){tr.push('Sem regras por fase do ciclo: o efeito no desempenho é pequeno e varia de mulher para mulher. Ajusta pelo que ela sente.');
    if(S.dor>=2||S.fad>=2)tr.push('Nos dias de mais sintomas, baixa o volume ou a intensidade e mantém o movimento.')}
  if(meno){tr.push('Prioridade à força progressiva, 2 a 3 vezes por semana, e a algum impacto para o osso, se não houver contraindicação.');tr.push('Vigia a cintura, a tensão arterial e as análises: nesta fase a gordura tende a ir para o abdómen.')}
  if(fase==='gp')tr.push('Seguir a indicação médica; no pós-parto, avaliar o pavimento pélvico antes do impacto.');
  M.est=est;M.lab=lab;M.meno=meno;return M}
function mulLe(){const v=id=>$(id).value,nn=id=>{const x=parseFloat($(id).value);return isFinite(x)?x:null},S={};MU_S.forEach(([k])=>{const x=v('mu_s_'+k);if(x!=='')S[k]=+x});
  return {idade:R.idade,data:R.data,reav:R.reav,fase:v('mu_fase'),dum:v('mu_dum'),dur:nn('mu_dur'),var:v('mu_var'),v60:v('mu_60'),flx:v('mu_flx'),gp:v('mu_gp'),anos:nn('mu_anos'),trh:v('mu_trh'),dxa:v('mu_dxa'),frat:v('mu_frat'),sang:v('mu_sang'),sint:S}}
function mulHTMLRes(M,curto){if(!M)return '';const al=M.al.map(a=>`<li class="${a.lvl}"><b>${esc(a.t)}</b><span>${esc(a.x)}</span></li>`).join('');
  return `<div class="mulTop"><span class="mulChip">${esc(M.lab)}</span>${M.dia&&M.fase==='reg'?`<span>Dia ${M.dia} do ciclo${M.fcLab?' · '+esc(M.fcLab):''}</span>`:M.dia?`<span>${M.diasSem} dias desde a última menstruação</span>`:''}</div>
   ${M.pesoAgua?'<p class="mulAg">Nesta fase o peso pode estar cerca de 0,5 kg acima, por retenção de água. Compara com avaliações na mesma fase.</p>':''}
   ${al?`<ul class="mulAl">${al}</ul>`:''}
   ${M.tr.length&&!curto?`<h4>O que muda no treino</h4><ul class="mulTr">${M.tr.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}
   ${M.jan?`<p class="mulJan"><b>Para comparar bem:</b> próxima avaliação entre ${muEntre(M.jan[0],M.jan[1])}, na mesma fase do ciclo.</p>`:''}`}
function mulUI(){const W=$('mulW');if(!W)return;const f=(R&&R.sexo||sexo())==='f'&&!(R&&R.idade<12);W.hidden=!f;$('csMulL').hidden=!f;if(!f){R.mul=null;return}
  const ok=$('cs_mul').checked;if(R.cons)R.cons.mul=ok;$('mulCs').hidden=ok;$('mulB').hidden=!ok;
  const o=mulLe(),fase=o.fase;W.querySelectorAll('[data-mf]').forEach(b=>b.setAttribute('aria-checked',b.dataset.mf===fase));
  $('mulCic').hidden=!(fase==='reg'||fase==='irr');$('mulIrr').hidden=fase!=='irr';$('mulGp').hidden=fase!=='gp';$('mulPos').hidden=fase!=='pos';$('mulSi').hidden=!fase||fase==='nr';
  const k40=fase==='irr'&&R.idade>=40;W.querySelectorAll('[data-ms]').forEach(r=>{const S=MU_S.find(s=>s[0]===r.dataset.ms);r.hidden=!(S[2].includes(fase)||k40&&S[2].includes('irr40'));const v=$('mu_s_'+r.dataset.ms).value;
    r.querySelectorAll('[data-mk]').forEach(b=>b.setAttribute('aria-checked',b.dataset.v===v))});
  const M=ok?mulCalcula(o):null;if(M)M.sint=Object.fromEntries(Object.entries(M.sint).filter(([k])=>{const r=W.querySelector(`[data-ms="${k}"]`);return r&&!r.hidden}));
  R.mul=M&&M.fase!=='nr'?M:M&&{fase:'nr',lab:'Prefere não responder',al:[],tr:[],sint:{}};
  const h=mulHTMLRes(R.mul);if($('mulR').dataset.h!==h){$('mulR').dataset.h=h;$('mulR').innerHTML=h}
  $('mulSt').textContent=!ok?'':R.mul?R.mul.lab:'';$('mulSt').className=R.mul&&R.mul.al.some(a=>a.lvl==='bad')?'bad':R.mul&&R.mul.al.length?'warn':'';
  if(R.mul&&R.mul.jan&&$('reav')&&!$('reav').querySelector('.mulRv'))$('reav').insertAdjacentHTML('beforeend',`<span class="mulRv"> · na mesma fase do ciclo: entre ${muEntre(R.mul.jan[0],R.mul.jan[1])}</span>`)}
{const _c=calc;calc=function(){const r=_c.apply(this,arguments);try{mulUI()}catch(e){if(self.reportError)reportError(e)}return r}}
LP.on('registo:aberto',x=>{$('cs_mul').checked=!!(x&&x.cons&&x.cons.mul);const W=$('mulW');if(W)W.open=!!(x&&x.mul&&x.mul.fase);try{mulUI()}catch(e){}});
{const _lt=limparTudo;limparTudo=function(){MU_IDS.forEach(i=>{if($(i))$(i).value=''});if($('cs_mul'))$('cs_mul').checked=false;const W=$('mulW');if(W)W.open=false;return _lt.apply(this,arguments)}}
/* reavaliar: traz o que é estável (fase, duração do ciclo, dados da pós-menopausa); os sintomas e a data são de hoje */
{const _rv=reavaliar;reavaliar=function(x){const r=_rv.apply(this,arguments);try{const c=x.cons||{},m=x.mul;if(c.dados&&c.verdade&&x.assin&&c.mul){$('cs_mul').checked=true;
  if(m&&m.fase){$('mu_fase').value=m.fase;if(m.dur)$('mu_dur').value=m.dur;if(m.fase==='pos'){if(m.anos)$('mu_anos').value=m.anos+Math.max(0,Math.floor(muD(today(),x.data)/365));['trh','dxa','frat'].forEach(k=>{if(m[k])$('mu_'+k).value=m[k]})}}
  $('mulW').open=!!(m&&m.fase);sujo=true;calc()}}catch(e){}return r}}
/* ---------- ficha da cliente ---------- */
const MU_PDF='lp-mul-pdf';const mulPdfL=()=>{try{return JSON.parse(localStorage.getItem(MU_PDF)||'[]')}catch(e){return[]}};
function mulPdfOn(nome){return mulPdfL().includes(kNome(nome))}
function mulFichaHTML(R0){const L=R0.filter(x=>x.sexo==='f'&&x.mul&&x.cons&&x.cons.mul);if(!L.length)return '';const u=L.at(-1),M=u.mul,nome=u.nome;
  const P=(typeof ENT!=='undefined'&&ENT.resp||[]).filter(z=>z.k===kNome(nome)&&!z.del&&(z.msin!=null||z.mvaso!=null||z.mdum)).sort((a,b)=>a.data<b.data?-1:1);
  /* colunas: avaliações + pulsos com dados do ciclo */
  const C=[...L.map(x=>({d:x.data,t:'a',s:x.mul.sint||{},lab:x.mul.lab})),...P.map(p=>({d:p.data,t:'p',s:{fad:null,ciclo:p.msin,vaso:p.mvaso}}))].sort((a,b)=>a.d<b.d?-1:1).slice(-8);
  const ks=[...MU_S.map(s=>[s[0],s[1]]),['ciclo','Sintomas do ciclo (pulso)']].filter(([k])=>C.some(c=>c.s[k]!=null));
  const mapa=ks.length&&C.length>1?`<div class="mulMap" style="--n:${C.length}"><span></span>${C.map(c=>`<b title="${c.t==='a'?'Avaliação':'Pulso'}">${dPT(c.d).slice(0,5)}${c.t==='p'?'<i>pulso</i>':''}</b>`).join('')}
    ${ks.map(([k,t])=>`<span>${esc(t)}</span>${C.map(c=>{const v=c.s[k];return `<em class="v${v==null?'x':v}" title="${v==null?'sem registo':MU_N[v]}"></em>`}).join('')}`).join('')}</div><p class="mulLeg"><em class="v0"></em>nada <em class="v1"></em>pouco <em class="v2"></em>bastante <em class="v3"></em>muito</p>`:'';
  const tl=L.length>1?`<ol class="mulTl">${L.slice(-6).map(x=>`<li><b>${esc(dPT(x.data))}</b><span>${esc(x.mul.lab)}</span></li>`).join('')}</ol>`:'';
  return `<section class="mulC" aria-label="Ciclo e fase de vida"><header><h3>Ciclo e fase de vida</h3><label class="mulPdf"><input type="checkbox" data-mul-pdf="${esc(nome)}"${mulPdfOn(nome)?' checked':''}> No PDF da cliente</label></header>
   <p class="mulDe">Na avaliação de ${esc(dPT(u.data))}</p>${mulHTMLRes(M)}${tl}${mapa}
   <p class="fiNota">Dados de saúde: só com autorização da cliente e fora do PDF dela, salvo se ativares acima. Nada aqui é diagnóstico.</p></section>`}
document.addEventListener('change',e=>{const c=e.target.closest&&e.target.closest('[data-mul-pdf]');if(!c)return;const k=kNome(c.dataset.mulPdf),L=mulPdfL().filter(z=>z!==k);if(c.checked)L.push(k);try{localStorage.setItem(MU_PDF,JSON.stringify(L))}catch(x){}
  say(c.checked?'O resumo do ciclo e da fase de vida passa a entrar no PDF desta cliente.':'O resumo do ciclo e da fase de vida fica fora do PDF desta cliente.')});
/* ---------- PDF ---------- */
function mulPDFTec(x,H,P,T){const M=x.mul;if(!M||!(x.cons&&x.cons.mul)||M.fase==='nr')return;H('Ciclo menstrual e fase de vida');
  P([M.lab,M.dia&&M.fase==='reg'?`dia ${M.dia} do ciclo${M.fcLab?' ('+M.fcLab+')':''}`:'',M.diasSem!=null?`${M.diasSem} dias desde a última menstruação`:''].filter(Boolean).join(' · ')+'.',{fs:9});
  const s=Object.entries(M.sint||{}).filter(([,v])=>v>0);if(s.length)P('Sintomas com impacto no treino: '+s.map(([k,v])=>`${(MU_S.find(z=>z[0]===k)||[k,k])[1].toLowerCase()} (${MU_N[v].toLowerCase()})`).join(', ')+'.',{fs:9});
  M.al.forEach(a=>P(`${a.lvl==='bad'?'Atenção':'Nota'}: ${a.t}. ${a.x}`,{fs:9}));if(M.jan)P(`Próxima avaliação na mesma fase do ciclo: entre ${dPT(M.jan[0])} e ${dPT(M.jan[1])}.`,{fs:9})}
function mulPDFCli(x,o){const M=x.mul;if(!M||!(x.cons&&x.cons.mul)||M.fase==='nr'||!mulPdfOn(x.nome))return;const {P,room,H}=o;room(30);H('O teu ciclo e o treino');
  P(M.lab+(M.dia&&M.fase==='reg'?` · dia ${M.dia} do ciclo na avaliação`:'')+'.');if(M.pesoAgua)P('Nesta fase o peso pode estar cerca de 0,5 kg acima por retenção de água: é normal e não é gordura.');
  M.tr.slice(0,2).forEach(t=>P(t));if(M.jan)P(`Para comparar bem, a próxima avaliação deve ser entre ${muEntre(M.jan[0],M.jan[1])}.`)}
window.__lpMul={calcula:mulCalcula,ficha:mulFichaHTML};
