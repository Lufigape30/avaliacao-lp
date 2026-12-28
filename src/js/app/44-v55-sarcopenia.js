/* v55: sarcopenia pelo percurso do consenso europeu EWGSOP2 (Cruz-Jentoft et al., Age Ageing 2019;48:16–31), para 60+.
   Encontrar (SARC-F ≥ 4; Malmstrom & Morley, JAMDA 2013) → avaliar a força (preensão < 27/16 kg ou 5 levantamentos da cadeira > 15 s:
   sarcopenia provável) → confirmar com a massa muscular apendicular (ASM < 20/15 kg ou ASM/altura² < 7,0/5,5 kg/m²) → gravidade pelo
   desempenho (marcha ≤ 0,8 m/s). Sem DXA nem bioimpedância que dê a ASM, o perímetro do gémeo < 31 cm é só um indicador indireto
   (EWGSOP2), nunca confirmação. A força baixa já chega para começar a intervir: treino de força progressivo (ICFSR; Dent et al.,
   J Nutr Health Aging 2018). O diagnóstico formal é médico. */
const SF_Q=[['Levantar e carregar 4,5 kg (um saco de compras)',['Nenhuma','Alguma','Muita']],
 ['Atravessar uma divisão a andar',['Nenhuma','Alguma','Muita']],
 ['Passar da cadeira ou da cama para de pé',['Nenhuma','Alguma','Muita']],
 ['Subir um lanço de 10 degraus',['Nenhuma','Alguma','Muita']],
 ['Quedas no último ano',['Nenhuma','1 a 3','4 ou mais']]];
const SF_IDS=SF_Q.map((_,i)=>'sf'+(i+1));
VIDA.push(...SF_IDS,'sc_asm');

{const cat=$('cat-senior');cat.insertAdjacentHTML('beforeend',`<section class="sarc" id="sarcW" hidden aria-labelledby="sarcT">
 <div class="srH"><h4 id="sarcT">Sarcopenia</h4><small>percurso europeu EWGSOP2 · 60+</small></div>
 <ol class="srP" id="srP"></ol>
 <details class="srQ" id="srQ"><summary>Rastreio SARC-F <span id="sfS"></span></summary><p class="hint">Pergunta ao cliente que dificuldade tem em cada uma. «Muita» inclui não conseguir ou precisar de apoio ou de ajuda.</p>
  ${SF_Q.map(([q,o],i)=>`<div class="sfR"><span>${q}</span><div class="sfB" role="radiogroup" aria-label="${q}">${o.map((t,k)=>`<button type="button" role="radio" aria-checked="false" data-sf="${i}" data-v="${k}">${t}</button>`).join('')}</div><input type="hidden" id="sf${i+1}"></div>`).join('')}</details>
 <details class="srQ" id="srM"><summary>Massa muscular <span id="asS"></span></summary>
  <div class="grid"><label class="f">Massa muscular apendicular (ASM)<span class="u"><input id="sc_asm" type="number" inputmode="decimal" min="0" step="0.1"><span>kg</span></span></label></div>
  <p class="hint">Só de DXA ou de bioimpedância que indique a massa apendicular (braços e pernas). Não é a massa muscular esquelética total.</p></details>
 <div class="srC" id="srC"></div></section>`);
 $('sarcW').addEventListener('click',e=>{const b=e.target.closest('[data-sf]');if(!b)return;const i=+b.dataset.sf,el=$('sf'+(i+1));el.value=el.value===b.dataset.v?'':b.dataset.v;sujo=true;calc()})}

function sarcSF(){const v=SF_IDS.map(i=>$(i)?$(i).value:'');const r=v.filter(x=>x!=='').map(Number);return {v,n:r.length,t:r.length===5?r.reduce((a,b)=>a+b,0):null}}
/* estado do percurso: usado também para recomendar os testes */
function sarcPasso(){const s=R&&R.sexo||sexo(),h=n('altura'),g=n('t_grip'),c5=n('t_sts5'),tm=n('t_marcha'),asm=n('sc_asm'),gem=R&&R.per?R.per.gemeo:n('per_gemeo'),F=sarcSF();
  const fGrip=g>0?g<(s==='f'?16:27):null,fSts=c5>0?c5>15:null,forcaBaixa=fGrip===true||fSts===true,forcaNormal=!forcaBaixa&&(fGrip===false||fSts===false);
  const smi=asm>0&&h?asm/((h/100)**2):null,mBaixa=asm>0?(asm<(s==='f'?15:20)||(smi!=null&&smi<(s==='f'?5.5:7.0))):null,gemB=!(asm>0)&&gem>0?gem<31:null;
  const vm=tm>0?4/tm:null,dBaixo=vm!=null?vm<=0.8:null;
  return {F,rastreio:F.t!=null&&F.t>=4,fGrip,fSts,forcaBaixa,forcaNormal,provavel:forcaBaixa,asm:asm>0?asm:null,smi,mBaixa,gem,gemB,vm,dBaixo,
    confirmada:forcaBaixa&&mBaixa===true,grave:forcaBaixa&&mBaixa===true&&dBaixo===true}}
function sarcConclusao(z){
  if(z.grave)return ['r','Sarcopenia grave','Força, massa muscular e desempenho baixos. Encaminhar para o médico; treino de força supervisionado e progressivo.'];
  if(z.confirmada)return ['r','Sarcopenia confirmada','Força e massa muscular baixas. O diagnóstico formal é médico: encaminhar. O treino de força progressivo é a primeira linha de intervenção.'];
  if(z.provavel)return ['n','Sarcopenia provável','Força baixa. Pelo EWGSOP2 já justifica intervir: treino de força progressivo 2–3 vezes por semana e falar com o médico para avaliar as causas.'+(z.mBaixa==null?' Para confirmar, falta a massa muscular apendicular (DXA ou bioimpedância).':'')+(z.dBaixo==null?' A marcha de 4 m diz se é grave.':'')];
  if(z.forcaNormal&&z.rastreio)return ['n','Rastreio positivo, força normal','O cliente sente limitações, mas a força está dentro do normal: sem sarcopenia provável. Repete o rastreio na próxima avaliação.'];
  if(z.forcaNormal)return ['g','Sem sinais de sarcopenia','Força dentro do normal'+(z.F.t!=null?' e rastreio negativo':'')+'.'];
  if(z.rastreio)return ['n','Rastreio positivo','Mede a força: preensão ou 5 levantamentos da cadeira.'];
  return null}
function sarcUI(){const w=$('sarcW');if(!w)return;const sen=R&&R.idade>=60;w.hidden=!sen;if(!sen){R.sarc=null;return}
  const z=sarcPasso(),F=z.F,s=R.sexo,cc=sarcConclusao(z);
  SF_IDS.forEach((id,i)=>w.querySelectorAll(`[data-sf="${i}"]`).forEach(b=>{const on=$(id).value===b.dataset.v;b.classList.toggle('on',on);b.setAttribute('aria-checked',on)}));
  $('sfS').textContent=F.t!=null?`${F.t} de 10 · ${F.t>=4?'positivo':'negativo'}`:F.n?`${F.n} de 5 respondidas`:'por fazer';$('sfS').className=F.t!=null?(F.t>=4?'n':'g'):'';
  $('asS').textContent=z.asm!=null?`${f1(z.asm)} kg${z.smi!=null?' · '+f1(z.smi)+' kg/m²':''}`:'opcional';
  const st=(on,cl,t,d)=>`<li class="${on?cl:'na'}"><b>${t}</b><span>${d}</span></li>`;
  $('srP').innerHTML=[
    st(F.t!=null,F.t>=4?'n':'g','Rastreio',F.t!=null?`SARC-F ${F.t}/10`:'SARC-F por fazer'),
    st(z.fGrip!=null||z.fSts!=null,z.forcaBaixa?'r':'g','Força',[z.fGrip!=null?`preensão ${f1(n('t_grip'))} kg`:'',z.fSts!=null?`cadeira ${f1(n('t_sts5'))} s`:''].filter(Boolean).join(' · ')||'por medir'),
    st(z.mBaixa!=null||z.gemB!=null,z.mBaixa?'r':z.gemB?'n':'g','Músculo',z.mBaixa!=null?`ASM ${f1(z.asm)} kg${z.mBaixa?' · baixa':''}`:z.gemB!=null?`gémeo ${f1(z.gem)} cm${z.gemB?' · indicador baixo':''}`:'sem medida'),
    st(z.dBaixo!=null,z.dBaixo?'r':'g','Desempenho',z.vm!=null?`marcha ${z.vm.toFixed(2).replace('.',',')} m/s`:'por medir')].join('');
  $('srC').innerHTML=cc?`<div class="srR ${cc[0]}"><b>${cc[1]}</b><span>${cc[2]}</span>${z.gemB&&!z.confirmada?'<span class="srI">Gémeo abaixo de 31 cm: indicador indireto de massa muscular baixa, não confirma (EWGSOP2).</span>':''}</div>`:'<p class="hint">Responde ao SARC-F e mede a preensão para começar.</p>';
  if(!$('srQ').dataset.t){$('srQ').open=F.n<5;$('srQ').dataset.t=1}
  R.sarc=F.n||z.fGrip!=null||z.fSts!=null||z.asm!=null||z.vm!=null?{sf:F.v.map(x=>x===''?null:+x),sfT:F.t,asm:z.asm,smi:z.smi,vm:z.vm,gem:z.gem,gemB:z.gemB,fGrip:z.fGrip,fSts:z.fSts,mBaixa:z.mBaixa,dBaixo:z.dBaixo,res:cc}:null}
{const _c=calc;calc=function(){const r=_c.apply(this,arguments);try{sarcUI()}catch(e){if(self.reportError)reportError(e)}return r}}
LP.on('registo:aberto',()=>{$('srQ').dataset.t='';try{sarcUI()}catch(e){}});
{const _lt=limparTudo;limparTudo=function(){SF_IDS.forEach(i=>$(i).value='');$('srQ').dataset.t='';return _lt.apply(this,arguments)}}

/* ---------- relatórios ---------- */
function sarcPDFTec(x,H,P,T){const z=x.sarc;if(!z||!z.res||!(x.idade>=60))return;H('Sarcopenia (percurso EWGSOP2)');
  const ms=v=>v.toFixed(2).replace('.',','),fx=v=>v==null?'–':f1(v);
  T(['Etapa','Medida','Resultado'],[
    ['1. Rastreio','SARC-F (0–10)',z.sfT!=null?`${z.sfT} · ${z.sfT>=4?'positivo (≥ 4)':'negativo'}`:'não feito'],
    ['2. Força','Preensão / 5 levantamentos da cadeira',[z.fGrip!=null?`preensão ${z.fGrip?'baixa':'normal'}`:'',z.fSts!=null?`cadeira ${z.fSts?'> 15 s':'≤ 15 s'}`:''].filter(Boolean).join(' · ')||'não medida'],
    ['3. Massa muscular','ASM (DXA/bioimpedância)',z.asm!=null?`${fx(z.asm)} kg${z.smi!=null?' · '+fx(z.smi)+' kg/m²':''} · ${z.mBaixa?'baixa':'normal'}`:z.gemB!=null?`sem ASM; gémeo ${fx(z.gem)} cm (indicador ${z.gemB?'baixo':'normal'})`:'não medida'],
    ['4. Desempenho','Velocidade da marcha (4 m)',z.vm!=null?`${ms(z.vm)} m/s · ${z.dBaixo?'baixo (≤ 0,8)':'normal'}`:'não medida']],{0:{cellWidth:34},1:{cellWidth:62}});
  P(`${z.res[1]}. ${z.res[2]}`,{fs:9,c:z.res[0]==='r'?[150,40,30]:undefined});
  P('Pontos de corte EWGSOP2 (2019): preensão < 27 kg (H) / < 16 kg (M); cadeira > 15 s; ASM < 20 / 15 kg ou < 7,0 / 5,5 kg/m²; marcha ≤ 0,8 m/s. Não é um diagnóstico médico.',{fs:8,c:[90,90,90]})}
function sarcPDFCli(x,o){const z=x.sarc;if(!z||!z.res||!(x.idade>=60))return;const {H,P,room}=o;room(26);H('A tua força e o teu músculo');
  const t=z.res[1];P(t==='Sem sinais de sarcopenia'?'A tua força está dentro do normal para manteres a autonomia. O treino de força 2 a 3 vezes por semana é o que melhor a protege com a idade.':
    t==='Rastreio positivo, força normal'?'Sentes algumas limitações no dia a dia, mas a força está dentro do normal. Vamos repetir esta avaliação na próxima vez.':
    t==='Rastreio positivo'?'Sentes algumas limitações no dia a dia: na próxima sessão medimos a tua força para perceber o que está por trás.':
    'A tua força está abaixo do que protege a autonomia. A boa notícia: o treino de força progressivo é a forma mais eficaz de a recuperar. Fala também com o teu médico de família.');
  P('Critérios do consenso europeu de sarcopenia (EWGSOP2). Não é um diagnóstico: quem diagnostica é o médico.',{fs:8,c:[90,90,90]})}
window.__lpSarc={passo:sarcPasso,conclusao:sarcConclusao};
