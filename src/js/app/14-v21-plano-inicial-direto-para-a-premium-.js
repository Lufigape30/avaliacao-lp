/* v21: plano inicial direto para a Premium Coach */
function planoPayload(p,alunoId){const nums=t=>t.split('–').map(Number),rir=Math.round(nums(p.P[4]).reduce((x,y)=>x+y)/nums(p.P[4]).length)||2;
  const sessoes=p.S.map(s=>({nome:/^[ABC]$/.test(s.nome)?`Treino ${s.nome} — corpo inteiro`:`Treino ${s.nome}`,...(p.semDias?{}:{diasAtribuidos:s.dias.map(String)}),
    exercicios:s.E.filter(it=>it.id).map(it=>{const o=it.parN&&s.E.find(q=>q!==it&&q.parN===it.parN),sub=it.alt&&PX[it.alt].id;
      return{exercicioId:it.id,observacao:`${it.e.s}${it.lado?' Fazer dos dois lados.':''}${o?` Em par com: ${o.nome}.`:''}`,
       series:Array.from({length:it.ns},()=>it.e.dur?{reps:1,duracao:it.e.dur,pausa:it.pausa}:{reps:it.rep.replace('–','-'),rir:it.e.iso?Math.min(rir,3):rir,pausa:it.pausa}),...(sub?{substitutos:[{exercicioId:sub}]}:{})}})}));
  return{alunoId,destino:'aluno',nome:`Plano inicial — ${p.obj}`,divisao:p.split.replace(/ \(.*/,''),nivel:p.ini?'Iniciante':'Intermediário',duracaoValor:8,duracaoUnidade:'semanas',
    descricao:`Criado a partir da avaliação física de ${dPT(p.data)}. Aquecimento de ${p.aq} minutos antes de cada treino. Progressão: no topo das repetições com a reserva pretendida, +2,5–5% de carga. Semana 6 mais leve; reavaliação em ${dPT(p.reav)}. Cárdio: ${p.cTxt}.`,sessoes}}
async function planoPC(){const box=$('plPCbox');if(DEMO){box.innerHTML='<p class="plm">Isto é um exemplo: não é enviado.</p>';return}const p=planoGerar(PLOV),mao=[...new Set(p.S.flatMap(s=>s.E.filter(i=>!i.id).map(i=>i.nome)))];
  if(p.cuid.some(t=>t.startsWith('NÃO iniciar'))){box.innerHTML='<p class="plm">Falta completar o PAR-Q+ ou a avaliação médica: o plano não é criado.</p>';return}
  const mcp=await window.claude?.use?.('mcp');if(!mcp){box.innerHTML='<p class="plm">Ligação à Premium Coach indisponível aqui. Abre a app no claude.ai.</p>';return}
  box.innerHTML='<p class="plm">A procurar o aluno…</p>';let al=[],aviso='';
  try{const r=pl(await mcp.callTool(PC,'listarAlunos',{termoBusca:p.nome}));al=r.alunos||[];aviso=r.aviso||''}catch(e){box.innerHTML='<p class="plm">A Premium Coach não respondeu.</p>';return}
  if(!al.length){box.innerHTML='<p class="plm">Não há alunos na Premium Coach.</p>';return}
  box.innerHTML=`<div class="plpc"><label>Aluno<select id="plSel">${aviso?'<option value="">Escolher aluno…</option>':''}${al.map(a=>`<option value="${esc(a.id)}">${esc(a.nome)}${a.status==='inativo'?' (inativo)':''}</option>`).join('')}</select></label>
   <p class="plm">Primeiro verifico o programa sem gravar. O cárdio não segue: acrescenta-o na Premium Coach como sessão ao ar livre ou exercício na passadeira/bicicleta.</p><button type="button" class="pri" id="plVal">Verificar o programa</button><div id="plRes"></div></div>`;if(mao.length)$('plRes').insertAdjacentHTML('beforebegin',`<p class="plm">Não existem no catálogo da Premium Coach e tens de os juntar à mão: ${esc(mao.join(', '))}.</p>`);
  $('plVal').onclick=async()=>{const id=$('plSel').value;if(!id){$('plRes').innerHTML='<p class="plm">Escolhe o aluno.</p>';return}
    $('plVal').disabled=true;$('plRes').innerHTML='<p class="plm">A verificar…</p>';const pay=planoPayload(p,id);
    try{const r=pl(await mcp.callTool(PC,'criarProgramaTreino',{...pay,apenasValidar:true}));const nr=r.naoResolvidos||[];
      $('plRes').innerHTML=`<p class="plm">Programa válido: ${pay.sessoes.length} sessões, ${pay.sessoes.reduce((a,s)=>a+s.exercicios.length,0)} exercícios, 8 semanas, a começar a seguir ao programa atual do aluno.${nr.length?` ${nr.length} exercício(s) não reconhecido(s).`:''}</p>${r.volume&&r.volume.seriesPorGrupoMuscularSemana?`<p class="plm">Volume semanal calculado pela Premium Coach (${r.volume.seriesTotaisSemana} séries): ${r.volume.seriesPorGrupoMuscularSemana.slice(0,8).map(g=>`${esc(g.nome)} ${g.series}`).join(' · ')}.</p>`:''}<button type="button" class="pri" id="plGo">Gravar na Premium Coach para ${esc($('plSel').selectedOptions[0].textContent)}</button>`;
      $('plGo').onclick=async()=>{$('plGo').disabled=true;$('plGo').textContent='A gravar…';
        try{const g=pl(await mcp.callTool(PC,'criarProgramaTreino',{...pay,...(r.hashConfirmacao?{hashConfirmacao:r.hashConfirmacao}:{})}));
          $('plRes').innerHTML=`<p class="plm ok">Programa criado na Premium Coach${g.nome?`: ${esc(g.nome)}`:''}. Revê-o lá e ajusta as cargas na primeira sessão.</p>`;say('Plano inicial criado na Premium Coach.')}
        catch(e){$('plGo').disabled=false;$('plGo').textContent='Tentar de novo';$('plRes').insertAdjacentHTML('beforeend',`<p class="plm">A Premium Coach recusou: ${esc((e&&e.message||'').slice(0,160))}</p>`)}}}
    catch(e){$('plVal').disabled=false;$('plRes').innerHTML=`<p class="plm">Não foi possível verificar: ${esc((e&&e.message||'').slice(0,160))}</p>`}}}

