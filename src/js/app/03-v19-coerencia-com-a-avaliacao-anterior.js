/* v19: coerência com a avaliação anterior */
var METN={jp3:'pregas (3)',jp7:'pregas (7)',dw:'pregas (4, Durnin)',rfm:'fita (RFM)',bio:'bioimpedância'};
function coerencia(prev){const el=$('cohMsg');if(!prev){el.hidden=true;return}
  const sem=Math.max(1,(new Date(R.data+'T12:00')-new Date(prev.data+'T12:00'))/6048e5),L=[];
  const d=(a,b)=>a!=null&&b!=null?a-b:null;
  const dp=d(R.peso,prev.peso);if(dp!=null&&Math.abs(dp)>Math.max(3,(prev.peso||70)*.012*sem))L.push(`Peso ${dp>0?'+':''}${f1(dp)} kg em ${f0(sem)} semana(s): variação invulgar. Confirma a balança e a hora da pesagem.`);
  const dm=d(R.mg,prev.mg);if(dm!=null&&Math.abs(dm)>Math.max(3,.7*sem))L.push(`%MG ${dm>0?'+':''}${f1(dm)} pp em ${f0(sem)} semana(s): mais do que é habitual. Repete as pregas ou verifica a hidratação (bioimpedância).`);
  const dmm=d(R.mm,prev.mm);if(dmm!=null&&dmm>Math.max(2,.5*sem))L.push(`Massa magra +${f1(dmm)} kg em ${f0(sem)} semana(s): ganho pouco provável. Confirma as medições.`);
  const dc=d(R.cintura,prev.cintura);if(dc!=null&&Math.abs(dc)>Math.max(4,1.2*sem))L.push(`Cintura ${dc>0?'+':''}${f1(dc)} cm: confirma o ponto de medição (meio entre a última costela e a crista ilíaca).`);
  const dh=d(R.altura,prev.altura);if(dh!=null&&Math.abs(dh)>1.5&&(R.idade||30)>=20)L.push(`Altura diferente da última avaliação (${dh>0?'+':''}${f1(dh)} cm). Num adulto deve manter-se.`);
  if(prev.met&&R.met&&prev.met!==R.met&&R.mg!=null&&prev.mg!=null)L.push(`Método de composição diferente (${METN[prev.met]||prev.met} antes, ${METN[R.met]||R.met} hoje): a diferença de %MG não é diretamente comparável.`);
  el.hidden=!L.length;el.innerHTML=L.length?`<b>Coerência com ${dPT(prev.data)}</b><ul>${L.map(t=>`<li>${t}</li>`).join('')}</ul>`:''}
