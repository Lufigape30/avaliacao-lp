/* v44.1: no PC (sem ecrã tátil) a assinatura com o rato dá lugar à confirmação do avaliador, com nome, data e hora.
   No tablet e no telemóvel mantém-se a assinatura com o dedo. O RGPD não exige assinatura manuscrita: exige que o
   responsável consiga demonstrar o consentimento (art. 7.º, n.º 1) e que, para dados de saúde, ele seja explícito (art. 9.º, n.º 2, al. a). */
const SEMTOQUE=()=>{try{return navigator.maxTouchPoints===0&&!matchMedia('(any-pointer: coarse)').matches}catch(e){return false}};
let CPC=false;
(()=>{const w=document.querySelector('#consent .sigw');if(!w)return;
  w.insertAdjacentHTML('beforebegin',`<div class="cpcW" id="cpcW" hidden><label class="cpcL"><input type="checkbox" id="cpcOk"><span><b>Confirmo que o cliente leu e aceitou estas autorizações à minha frente.</b><small>Fica registado o teu nome, a data e a hora em vez da assinatura (RGPD, art. 7.º, n.º 1). No tablet e no telemóvel, o cliente assina com o dedo.</small></span></label><button type="button" class="cpcAlt" id="cpcAlt">Prefiro recolher a assinatura</button></div>`);
  const sb=document.querySelector('#consent .sigbar'),mostrar=pc=>{$('cpcW').hidden=!pc;w.hidden=pc;if(sb)sb.querySelector('#sigClr').hidden=pc};
  const carimbo=()=>{const c=document.createElement('canvas');c.width=600;c.height=170;const g=c.getContext('2d'),d=new Date();g.fillStyle='#1a1a1a';g.font='600 22px Montserrat, Arial, sans-serif';g.fillText('Consentimento confirmado presencialmente',18,62);
    g.font='18px Montserrat, Arial, sans-serif';g.fillStyle='#555';g.fillText(`pelo avaliador Luís Pereira · ${d.toLocaleDateString('pt-PT')} às ${d.toLocaleTimeString('pt-PT',{hour:'2-digit',minute:'2-digit'})}`,18,98);g.strokeStyle='#b8925a';g.lineWidth=2;g.beginPath();g.moveTo(18,120);g.lineTo(300,120);g.stroke();return c.toDataURL('image/png')};
  $('cpcOk').onchange=()=>{CPC=$('cpcOk').checked;if(CPC)pintarSig(carimbo());else{limparSig();consUI();calc()}sujo=true;try{guardarRascunho()}catch(e){}};
  $('cpcAlt').onclick=()=>{CPC=false;$('cpcOk').checked=false;mostrar(false);limparSig();consUI();calc()};
  window.__lpCPC=x=>{const pc=SEMTOQUE()&&!window.__lpComp;CPC=!!(x&&x.consPC);if(!pc){mostrar(false);return}
    if(x&&x.assin&&!x.consPC){mostrar(false);return}// assinatura real já recolhida: mostra-a
    mostrar(true);$('cpcOk').checked=CPC};
  window.__lpCPC(null)})();
{const _c=calc;calc=function(){const r=_c.apply(this,arguments);R.consPC=CPC||undefined;return r}}
{const _a=abrirRegisto;abrirRegisto=function(x){const r=_a.apply(this,arguments);try{window.__lpCPC(x)}catch(e){}return r}}
{const _l=limparTudo;limparTudo=function(){const r=_l.apply(this,arguments);try{window.__lpCPC(null)}catch(e){}return r}}
{const _rv=reavaliar;reavaliar=function(x){const r=_rv.apply(this,arguments);try{window.__lpCPC(null)}catch(e){}return r}}
{const _cu=consUI;consUI=function(){const r=_cu.apply(this,arguments);const st=$('csState');if(st&&!$('cpcW').hidden)st.textContent=st.textContent.replace('assinatura','a tua confirmação');return r}}
consUI();
