/* v46: perdi o código de recuperação.
   1) Num aparelho já ligado à nuvem: criar um novo código (o anterior deixa de valer; os dados e os outros aparelhos não mudam).
   2) Num aparelho por ligar, sem código: recomeçar a nuvem a partir deste aparelho. A nuvem só guarda cópias encriptadas:
      os outros aparelhos mantêm os seus dados e voltam a juntar-se com o código novo. */
const rcNovo=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',r=crypto.getRandomValues(new Uint8Array(8));return [...r].map(x=>A[x%A.length]).join('').replace(/(.{4})/,'$1-')};
function rcMostrar(rc,extra){$('setBox').innerHTML=`<span class="lvl">NUVEM LP · CÓDIGO DE RECUPERAÇÃO</span><h3 id="setT">O teu novo código</h3>
  <div class="rcBox"><code id="rcCod">${rc}</code><button type="button" id="rcCp">Copiar</button></div>
  <p class="rgN">${extra||''}Guarda-o <b>fora da app</b>: por exemplo, numa nota do telemóvel, no gestor de palavras-passe ou escrito num papel em casa. Serve para ligar outros aparelhos e para recuperar o acesso se esqueceres o PIN. O código anterior deixou de valer.</p>
  <label class="ck rcOk"><input type="checkbox" id="rcG"><span>Já guardei o código fora da app</span></label>
  <div class="mbtns"><button class="pri" id="rcFim" disabled>Concluir</button></div>`;$('setModal').classList.add('on');
  $('rcCp').onclick=async()=>{try{await navigator.clipboard.writeText(rc);$('rcCp').textContent='Copiado ✓'}catch(e){say('Não foi possível copiar: escreve-o à mão.')}};
  $('rcG').onchange=e=>$('rcFim').disabled=!e.target.checked;$('rcFim').onclick=()=>{$('setModal').classList.remove('on');abrirNuvem()}}
async function rcSubirChave(){const V=window.__lpV,loc=await V.chaveNuvem();
  const r=await sbReq('/rest/v1/registos?on_conflict=owner,id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify([{owner:SB.s.uid,id:'__chave',tipo:'chave',cifra:JSON.stringify(loc)}])});if(!r.ok)throw new Error('enviar chave '+r.status)}
const _abrirNuvem46=abrirNuvem;
abrirNuvem=function(){_abrirNuvem46.apply(this,arguments);if(!(SB.disponivel()&&SB.ativo&&SB.ativo()))return;const bx=$('setBox'),mb=bx.querySelector('.mbtns');if(!mb)return;
  if(SB.conflito)bx.querySelector('.rgA').insertAdjacentHTML('afterend',`<details class="rcAj"><summary>Não tenho o código de recuperação</summary>
    <p class="rgN"><b>Melhor caminho:</b> abre a app no aparelho que já está ligado à nuvem (onde as avaliações aparecem sincronizadas) › Definições › Nuvem LP › <b>Criar novo código de recuperação</b>. Depois escreve aqui o código novo.</p>
    <p class="rgN"><b>Se nenhum aparelho estiver ligado</b> (ou não te lembras de qual): podes recomeçar a nuvem a partir deste aparelho. A nuvem passa a usar a chave deste aparelho e envia já as ${LIST.length} avaliação(ões) que tem aqui. As cópias antigas na nuvem são apagadas (estão encriptadas com o código perdido e não se conseguem ler). Os outros aparelhos não perdem nada: continuam com os seus dados e voltam a juntar-se com o código novo.</p>
    <label class="rgL">Para confirmar, escreve RECOMEÇAR<input id="rcConf" autocomplete="off" autocapitalize="characters"></label>
    <button type="button" class="rcPerigo" data-rc="reset" disabled>Recomeçar a nuvem a partir deste aparelho</button></details>`);
  else mb.insertAdjacentHTML('beforebegin',`<div class="rgA"><button type="button" data-rc="novo"><b>Criar novo código de recuperação</b><small>Se perdeste o código ou queres ligar outro aparelho. Os dados não mudam; o código anterior deixa de valer.</small></button></div>`)};
document.addEventListener('input',e=>{if(e.target.id==='rcConf'){const b=document.querySelector('[data-rc=reset]');if(b)b.disabled=e.target.value.trim().toUpperCase()!=='RECOMEÇAR'}});
$('setModal').addEventListener('click',async e=>{const b=e.target.closest('[data-rc]');if(!b)return;const V=window.__lpV;b.disabled=true;
  try{if(b.dataset.rc==='novo'){const rc=rcNovo();await V.novoRec(rc);await rcSubirChave();acesso('Criou novo código de recuperação');rcMostrar(rc);return}
    if(b.dataset.rc==='reset'){if(!SB.conflito)return;say('A recomeçar a nuvem…');
      let r=await sbReq('/rest/v1/registos?owner=eq.'+encodeURIComponent(SB.s.uid),{method:'DELETE'});if(!r.ok)throw new Error('apagar '+r.status);
      const rc=rcNovo();await V.novoRec(rc);await rcSubirChave();await V.gravar('sb-meta',null);SB.conflito=null;acesso('Recomeçou a nuvem a partir deste aparelho');
      await sincronizar();rcMostrar(rc,'A nuvem recomeçou com os dados deste aparelho. Nos outros aparelhos, abre Definições › Nuvem LP e escreve este código para os voltar a juntar. ')}}
  catch(x){say('Não foi possível concluir ('+x.message+'). Verifica a internet e tenta de novo.');b.disabled=false}});
