/* v45: as respostas dos clientes (pré-avaliação, à distância, pulso, médico) chegam sozinhas: a app verifica
   a cada minuto enquanto está aberta, ao voltar a ela e ao abrir Clientes. Antes só chegavam na sincronização. */
(function(){if(window.__lpComp)return;let ocup=false,ult=0;
  async function ver(forca){if(ocup||!(SB.disponivel&&SB.disponivel())||!SB.s||cofreBloqueado())return;if(document.hidden&&!ver.bg)return;if(!forca&&Date.now()-ult<20000)return;ocup=true;ult=Date.now();
    try{const r=await sbReq('/rest/v1/pre_respostas?select=id&limit=1');if(r.ok&&(await r.json()).length){await preReceber();try{preUI()}catch(e){}try{entUI()}catch(e){}}}catch(e){}finally{ocup=false}}
  setInterval(()=>ver(),60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)ver(true)});addEventListener('focus',()=>ver());
  $('tCl')&&$('tCl').addEventListener('click',()=>ver(true));ver.bg=true;window.__lpVerRespostas=ver})();
