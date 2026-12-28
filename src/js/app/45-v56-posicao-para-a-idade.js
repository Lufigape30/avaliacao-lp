/* v56: posição para a idade, na ficha do cliente. Só onde a norma publicada é feita de percentis, e só com os percentis que a
   norma dá (sem inventar pontos intermédios): preensão (Dodds et al., 2014: P10, P25, P50, P75, P90 por idade e sexo),
   VO₂máx (Cooper Institute: P40, P60, P80, P95 por década) e Senior Fitness Test (Rikli & Jones: intervalo normal P25–P75).
   Mostra a faixa onde o cliente está e como mudou desde a avaliação anterior. Na secção Saúde entram o risco cardiovascular
   (SCORE2) e o percurso da sarcopenia, quando foram avaliados. */
const PI_T=[
 {id:'grip',nome:'Força de preensão',un:'kg',v:x=>pn(x,'t_grip'),c:[10,25,50,75,90],t:(x,a,s)=>{const r=NORM.grip[s][Math.max(0,Math.min(14,Math.round((a-20)/5)))];return r},min:18},
 {id:'vo2',nome:'VO₂máx',un:'ml/kg/min',v:x=>x.testes&&x.testes.vo2,c:[40,60,80,95],t:(x,a,s)=>a>=20&&a<80?NORM.vo2[s][grp(a,NORM.vo2.ag)]:null,min:20},
 ...[['chair','Levantar da cadeira (30 s)','reps'],['arm','Flexão do antebraço (30 s)','reps'],['walk','Andar 6 minutos','m'],['tug','Sentado, 2,44 m e voltar','s',1]].map(([k,nome,un,inv])=>({id:k,nome,un,inv:!!inv,v:x=>pn(x,'t_'+k),c:[25,75],t:(x,a,s)=>a>=60&&a<95?NORM.sft[k][s][grp(a,NORM.sft.ag)]:null,min:60}))];
function pn(x,id){const v=parseFloat((x.campos||{})[id]);return isFinite(v)&&v>0?v:null}
/* faixa: índice entre os percentis publicados (0 = abaixo do primeiro) */
function piFaixa(T,x){const s=x.sexo==='f'?'f':'m',a=x.idade,v=T.v(x);if(v==null||a==null||a<T.min)return null;const th=T.t(x,a,s);if(!th)return null;
  const i=th.length===2?(T.inv?(v<th[0])+(v<=th[1]):(v>=th[0])+(v>th[1])):th.filter(q=>v>=q).length;
  const C=T.c,lo=i===0?0:C[i-1],hi=i===C.length?100:C[i],lab=i===0?`abaixo do P${C[0]}`:i===C.length?`acima do P${C.at(-1)}`:`entre P${lo} e P${hi}`;return {i,lo,hi,lab,v}}
function piCartao(R){const u=R.at(-1),fx=new Set();const L=PI_T.map(T=>{const f=piFaixa(T,u);if(!f)return null;fx.add(T.id==='grip'?'preensão (Dodds, 2014)':T.id==='vo2'?'VO₂máx (Cooper Institute)':'60+ (Rikli & Jones)');const ant=R.slice(0,-1).reverse().find(x=>piFaixa(T,x)),fa=ant&&piFaixa(T,ant);
   const mud=fa?(f.i===fa.i?['eq','= igual a '+dPT(ant.data).slice(0,5)]:[f.i>fa.i?'up':'dn',(f.i>fa.i?'↑':'↓')+' antes '+fa.lab+' ('+dPT(ant.data).slice(0,5)+')']):null;
   const cl=T.c.length===2?(f.i===0?'bad':f.i===2?'ok':'mid'):(f.i===0?'bad':f.i>=T.c.length-1?'ok':'mid');
   return `<li><div class="piH"><b>${T.nome}</b><span>${(T.un==='ml/kg/min'||T.un==='kg'||T.un==='s')?f1(f.v):f0(f.v)} ${T.un}</span></div>
    <div class="piB" role="img" aria-label="${T.nome}: ${f.lab}">${T.c.map(q=>`<i style="left:${q}%"></i>`).join('')}<span class="${cl}" style="left:${f.lo}%;width:${f.hi-f.lo}%"></span></div>
    <div class="piF"><em class="${cl}">${f.lab.charAt(0).toUpperCase()+f.lab.slice(1)}</em>${mud?`<small class="${mud[0]}">${mud[1]}</small>`:''}</div></li>`}).filter(Boolean);
  if(!L.length)return '';
  return `<section class="fiC" id="fiPi"><h3>Para a idade <small>percentis</small></h3><ul class="piL">${L.join('')}</ul>
   <p class="fiNota">Faixa entre os percentis publicados para a idade e o sexo: ${[...fx].join(', ')}.</p></section>`}
function piSaude(u){const D=[];const c=u.cm&&u.cm.res;
  if(c&&c.s2&&c.s2.v!=null)D.push(`<div><dt>Risco cardiovascular</dt><dd class="${c.s2.cl==='g'?'ok':c.s2.cl==='n'?'warn':'bad'}">SCORE2 ${c.s2.v.toLocaleString('pt-PT',{maximumFractionDigits:1})} % · ${esc(c.s2.cat.toLowerCase())}</dd></div>`);
  if(c&&c.ms&&c.ms.pres)D.push(`<div><dt>Síndrome metabólica</dt><dd class="bad">${c.ms.sim} de 5 critérios</dd></div>`);
  const z=u.sarc&&u.sarc.res;if(z&&u.idade>=60)D.push(`<div><dt>Sarcopenia</dt><dd class="${z[0]==='g'?'ok':z[0]==='n'?'warn':'bad'}">${esc(z[1])}</dd></div>`);
  return D.join('')}
{const _af=abrirFicha;abrirFicha=async function(nome){const r=await _af.apply(this,arguments);try{const w=$('ficha');if(w&&!w.hidden&&FI.k){const R=fiRegs(FI.k),u=R.at(-1);
   const pc=piCartao(R),ev=w.querySelector('#fiSau');if(pc&&ev&&!w.querySelector('#fiPi'))ev.insertAdjacentHTML('beforebegin',pc);
   const dl=w.querySelector('#fiSau .fiDl'),sd=piSaude(u);if(dl&&sd&&!dl.querySelector('[data-pi]'))dl.insertAdjacentHTML('beforeend',sd.replace(/<div>/g,'<div data-pi>'))}}catch(e){if(self.reportError)reportError(e)}return r}}
window.__lpPI={faixa:piFaixa,T:PI_T};
