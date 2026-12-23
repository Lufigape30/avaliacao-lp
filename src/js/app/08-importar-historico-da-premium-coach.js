/* importar histórico da Premium Coach */
const nv=(...v)=>{for(const z of v){const n=typeof z==='string'?parseFloat(z.replace(',','.')):z;if(typeof n==='number'&&isFinite(n)&&n>0)return n}return null};
function dePC(a,nome){
  const ci=a.circunferencias||(a.medidas&&a.medidas.circunferencias)||{},peso=nv(a.peso),alt=nv(a.altura),mg=nv(a.percentualGordura,a.percentual_gordura,a.composicao_corporal&&a.composicao_corporal.percentual_gordura);
  const cint=nv(ci.cintura,a.cintura),anca=nv(ci.quadril,a.quadril);
  return {nome,data:String(a.data||'').slice(0,10),origem:'pc',pcId:a.id,sexo:/^f/i.test(a.sexo||'')?'f':'m',idade:nv(a.idade),peso,altura:alt,imc:nv(a.imc)||(peso&&alt?peso/((alt/100)**2):null),
    mg,mgKg:mg!=null&&peso?peso*mg/100:null,mm:mg!=null&&peso?peso*(1-mg/100):null,cintura:cint,anca,rca:cint&&alt?cint/alt:null,rcq:cint&&anca?cint/anca:null,tmb:nv(a.taxaMetabolicaBasal),get:nv(a.gastoEnergeticoTotal),guardado:Date.now()};
}
async function importarPC(nome){
  nome=String(nome||'').trim();if(!nome||nome==='Sem nome'){say('Escreve primeiro o nome do cliente.');$('nome').focus();return}
  const mcp=await MCP();if(!mcp){say('Ligação à Premium Coach indisponível aqui. Abre a app no claude.ai.');return}
  say('A procurar o aluno na Premium Coach…');
  let al=[],aviso='';try{const r=pl(await mcp.callTool(PC,'listarAlunos',{termoBusca:nome}));al=r.alunos||[];aviso=r.aviso||''}catch(e){say('A Premium Coach não respondeu.');return}
  if(!al.length){say('Não há alunos na Premium Coach.');return}
  $('pcBox').innerHTML=`<h3 id="pcT">Importar histórico da Premium Coach</h3><p>${aviso?`Não encontrei "${esc(nome)}" pelo nome. Escolhe o aluno certo:`:'Confirma o aluno. As avaliações dele entram no histórico de '+esc(nome)+' e nos gráficos de evolução.'}</p>
   <select id="pcSel">${aviso?'<option value="">Escolher aluno…</option>':''}${al.map((a,i)=>`<option value="${esc(a.id)}" ${!aviso&&i===0?'selected':''}>${esc(a.nome)}${a.status==='inativo'?' (inativo)':''}</option>`).join('')}</select>
   <ul><li>Peso, altura, % de gordura, cintura e anca de cada avaliação</li><li>Avaliações com a mesma data de uma que já tens aqui não são importadas</li></ul>
   <div class="mbtns"><button class="pri" id="pcGo" style="--c:#b8955e">Importar</button><button id="pcNo">Cancelar</button></div><p id="pcMsg" style="margin-top:10px;color:#e2c485"></p>`;
  $('pcModal').classList.add('on');$('pcNo').onclick=()=>$('pcModal').classList.remove('on');
  $('pcGo').onclick=async()=>{const id=$('pcSel').value;if(!id){$('pcMsg').textContent='Escolhe o aluno.';return}
    $('pcGo').disabled=true;$('pcMsg').textContent='A importar…';
    try{const r=pl(await mcp.callTool(PC,'buscarAvaliacoesAluno',{alunoId:id}));const av=(r.avaliacoes||[]).map(a=>dePC(a,nome)).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x.data)&&(x.peso||x.mg||x.cintura));
      const tem=new Set(LIST.filter(y=>String(y.nome).toLowerCase()===nome.toLowerCase()).map(y=>y.data)),novas=av.filter(x=>!tem.has(x.data));
      for(const x of novas)await gravar(x);
      $('pcModal').classList.remove('on');hist();compare();
      say(!av.length?'Este aluno não tem avaliações com medidas na Premium Coach.':novas.length?`${novas.length} avaliação(ões) importada(s) da Premium Coach para ${nome}.`:'Nada de novo: essas datas já estão no histórico.')}
    catch(e){$('pcGo').disabled=false;$('pcMsg').textContent=e&&e.code==='tool_error'?'A Premium Coach recusou: '+(e.message||'').slice(0,140):'Não foi possível importar. Tenta de novo.'}};
}
$('bImpPC').addEventListener('click',()=>importarPC($('nome').value));
