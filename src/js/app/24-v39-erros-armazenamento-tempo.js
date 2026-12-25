/* v39: diagnóstico privado: tempo por secção, erros sem dados pessoais e proteção do armazenamento */
var TPO={},TPsec='',TPult=0;
const TPK='lp-tempos',tpLer=()=>{try{return JSON.parse(localStorage.getItem(TPK)||'[]')}catch(e){return []}};
['pointerdown','focusin','input'].forEach(ev=>document.querySelector('main').addEventListener(ev,e=>{const s=e.target.closest&&e.target.closest('section.card');if(s&&SECS.includes(s.id)){TPsec=s.id;TPult=Date.now()}},true));
// só conta com a app visível, desbloqueada e com atividade nos últimos 60 segundos
setInterval(()=>{const g=$('lpGate');if(!TPsec||document.hidden||(g&&!g.hidden)||Date.now()-TPult>60000)return;TPO[TPsec]=(TPO[TPsec]||0)+1},1000);
const tpZero=()=>{TPO={};TPsec='';TPult=0};
{const a=limparTudo;limparTudo=function(){const r=a();tpZero();return r}}
{const a=abrirRegisto;abrirRegisto=function(x){const r=a(x);tpZero();return r}}
addEventListener('lp-saved',()=>{const t=Object.values(TPO).reduce((a,b)=>a+b,0);if(t>=120)try{localStorage.setItem(TPK,JSON.stringify([...tpLer(),{d:today(),s:TPO}].slice(-60)))}catch(e){}tpZero()});
const persistir=async()=>{try{if(!navigator.storage||!navigator.storage.persist)return null;return await navigator.storage.persisted()||await navigator.storage.persist()}catch(e){return null}};
addEventListener('lp-desbloqueado',()=>{persistir()});
const mediana=L=>{const s=[...L].sort((a,b)=>a-b),m=s.length>>1;return s.length?s.length%2?s[m]:(s[m-1]+s[m])/2:0},minS=s=>s<60?`${Math.round(s)} s`:`${Math.floor(s/60)} min${Math.round(s%60)?` ${Math.round(s%60)} s`:''}`;
async function abrirDiag(){const L=tpLer(),E=window.__lpErr.ler(),ps=await persistir();let uso='';try{const q=await navigator.storage.estimate();uso=` Ocupa ${f1(q.usage/1048576)} MB.`}catch(e){}
  const nm=id=>{const h=$(id).querySelector('h2');return (h&&h.childNodes[1]&&h.childNodes[1].textContent||id).trim()},M=SECS.map(id=>[nm(id),mediana(L.map(x=>x.s[id]||0))]),mx=Math.max(1,...M.map(m=>m[1])),tot=mediana(L.map(x=>Object.values(x.s).reduce((a,b)=>a+b,0)));
  $('setBox').innerHTML=`<span class="lvl">SÓ PARA TI · FICA NESTE APARELHO</span><h3 id="setT">Diagnóstico</h3>
  <h4>Tempo por avaliação</h4>${L.length?`<p class="rgN">Valor típico: <b>${minS(tot)}</b> (${L.length} ${L.length===1?'avaliação':'avaliações'}). Conta só com a app em uso; pausas acima de 1 minuto não entram.</p><div class="acT usoT"><table><tbody>${M.filter(m=>m[1]).sort((a,b)=>b[1]-a[1]).map(([n,s])=>`<tr><td>${esc(n)}</td><td style="width:40%"><i style="width:${s/mx*100}%"></i></td><td>${minS(s)}</td></tr>`).join('')}</tbody></table></div>`:'<p class="rgN">Ainda sem dados. Aparece depois de guardares a primeira avaliação com 2 minutos ou mais.</p>'}
  <h4>Proteção dos dados neste aparelho</h4><p class="rgN">${ps===true?'<b>Protegidos.</b> O navegador não os apaga sozinho para libertar espaço.':ps===false?'<b>Ainda não protegidos.</b> O navegador recusou por agora: instala a app no ecrã principal e usa-a alguns dias. Mantém a nuvem ou a cópia de segurança em dia.':'Este navegador não permite pedir proteção. Mantém a nuvem ou a cópia de segurança em dia.'}${uso}</p>
  <h4>Erros da app</h4>${E.length?`<div class="acT"><table><tbody>${E.slice().reverse().map(x=>`<tr><td>${esc(new Date(x.t).toLocaleString('pt-PT',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}))}</td><td>${x.o==='cliente'?'Página do cliente: ':''}${esc(x.m)}</td><td>${esc(x.l)}${x.n>1?` · ${x.n}x`:''}</td></tr>`).join('')}</tbody></table></div><p class="rgN">Sem nomes, valores nem respostas. Se aparecer algum, copia e cola numa conversa com o Claude para o corrigir.</p>`:'<p class="rgN">Nenhum erro registado.</p>'}
  <div class="mbtns">${E.length?'<button data-dcp>Copiar erros</button><button data-dlp>Limpar erros</button>':''}<button class="pri" data-x>Fechar</button></div>`;$('setModal').classList.add('on')}
$('setModal').addEventListener('click',async e=>{const h=k=>e.target.hasAttribute(k);if(h('data-diag'))abrirDiag();if(h('data-dlp')){window.__lpErr.limpar();abrirDiag()}
  if(h('data-dcp')){try{await navigator.clipboard.writeText(window.__lpErr.ler().map(x=>[new Date(x.t).toISOString(),x.v,x.o||'app',x.m,x.l,x.n+'x'].join(' | ')).join('\n'));say('Erros copiados.')}catch(x){say('Não foi possível copiar neste navegador.')}}});
