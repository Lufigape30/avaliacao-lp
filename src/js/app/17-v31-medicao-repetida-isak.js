/* v31: medição repetida ISAK */
const isakLs=()=>[...document.querySelectorAll('#pregas label[data-p]')].filter(l=>l.dataset.p!=='bio');
function isakBuild(){isakLs().forEach(l=>{if(l.querySelector('.rep'))return;const m=$('p_'+l.dataset.p),d=document.createElement('span');d.className='rep';
  d.innerHTML=[1,2,3].map(k=>`<input type="number" inputmode="decimal" step="0.5" data-r="${k}" aria-label="${k}.ª medição" placeholder="${k}.ª">`).join('')+'<em></em>';
  l.appendChild(d);d.querySelector('[data-r="1"]').value=m.value;m.readOnly=true;m.classList.add('isakV');
  d.addEventListener('input',e=>{e.stopPropagation();isakCalc(l)});isakCalc(l,true)})}
function isakCalc(l,silent){const ins=[...l.querySelectorAll('.rep input')],[a,b,c]=ins.map(i=>parseFloat(i.value)),em=l.querySelector('.rep em'),m=$('p_'+l.dataset.p),i3=ins[2];
  let v=null,t='',st='';i3.classList.remove('need');
  if(isFinite(a)&&isFinite(b)){const mean=(a+b)/2,df=mean?Math.abs(a-b)/mean*100:0;l.dataset.d=Math.abs(a-b);l.dataset.mean=mean;
    if(df<=5){v=mean;t=`Δ ${f1(df)}% · média`;st='ok'}
    else if(isFinite(c)){v=[a,b,c].sort((x,y)=>x-y)[1];t=`Δ ${f1(df)}% · mediana de 3`;st='ok';i3.classList.add('need')}
    else{t=`Δ ${f1(df)}% · faz a 3.ª`;st='warn';i3.classList.add('need')}}
  else{delete l.dataset.d;if(isFinite(a)){v=a;t='falta a 2.ª';st='warn'}}
  em.textContent=t;em.className=st;
  if(v!=null&&!silent){m.value=Math.round(v*10)/10;m.dispatchEvent(new Event('input',{bubbles:true}))}
  isakSum()}
/* v40: o TEM de cada sessão fica guardado com a avaliação */
let TEMS=null;
function temHist(){const L=LIST.filter(y=>y.tem&&y.tem.pc!=null).map(y=>y.tem.pc).sort((a,b)=>a-b);return L.length>=3?` O teu valor típico: <b>${f1(L[L.length>>1])}%</b> em ${L.length} sessões.`:''}
function isakSum(){TEMS=null;const el=$('isakSum'),L=isakLs().filter(l=>!l.hidden&&l.dataset.d!=null);if(!$('isakOn').checked||!L.length){el.hidden=true;return}
  const d2=L.reduce((s,l)=>s+(+l.dataset.d)**2,0),mean=L.reduce((s,l)=>s+(+l.dataset.mean),0)/L.length,tem=Math.sqrt(d2/(2*L.length)),pc=mean?tem/mean*100:0,ok=pc<=5;
  TEMS={mm:Math.round(tem*100)/100,pc:Math.round(pc*10)/10,n:L.length};el.hidden=false;el.className=ok?'ok':'warn';el.innerHTML=`Erro técnico de medição (TEM) desta sessão: <b>${f1(tem)} mm · ${f1(pc)}%</b> em ${L.length} local(is). ${ok?'✓ Dentro do alvo ISAK (≤5% nas pregas).':'⚠ Acima de 5%: repete os locais com maior diferença.'}${temHist()}`}
function isakOff(){document.querySelectorAll('#pregas .rep').forEach(d=>d.remove());isakLs().forEach(l=>{const m=$('p_'+l.dataset.p);m.readOnly=false;m.classList.remove('isakV');delete l.dataset.d});$('isakSum').hidden=true}
function isakReset(){if(!$('isakOn').checked)return;isakOff();isakBuild()}
$('isakOn').checked=PREF('lp-isak','0')==='1';if($('isakOn').checked)isakBuild();
$('isakOn').addEventListener('change',e=>{try{localStorage.setItem('lp-isak',e.target.checked?'1':'0')}catch(_){}e.target.checked?isakBuild():isakOff()});
{const _ar=abrirRegisto;abrirRegisto=function(){const x=_ar.apply(this,arguments);setTimeout(isakReset,0);return x};
 const _lt=limparTudo;limparTudo=function(){const x=_lt.apply(this,arguments);setTimeout(isakReset,0);return x}}

