/* v20 tinha aqui a figura 2D; desde a v82 o mapa corporal é só a figura 3D (55) */
function bodyUI(){}
function previsao(){const S=serie(R).filter(y=>y.mg!=null&&mesmoMet(y,R));const el=$('prev');el.hidden=true;if(R.mg==null||S.length<2)return;
  const fem=R.sexo==='f',t=fem?[21,25,32]:[14,18,25],mg=S.at(-1).mg,alvo=mg>=t[2]?t[2]:mg>=t[1]?t[1]:null;if(alvo==null)return;
  const put=h=>{el.hidden=false;el.innerHTML=`<b>Previsão</b><span>${h}</span>`};
  if(S.length<3){put('Aparece a partir da 3.ª avaliação com o mesmo método. Com duas, a tendência ainda não é fiável.');return}
  const t0=new Date(S[0].data+'T12:00'),X=S.map(y=>(new Date(y.data+'T12:00')-t0)/6048e5),Y=S.map(y=>y.mg),mx=X.reduce((a,b)=>a+b)/X.length,my=Y.reduce((a,b)=>a+b)/Y.length;
  const den=X.reduce((a,x)=>a+(x-mx)**2,0);if(!den){el.hidden=true;return}const sl=X.reduce((a,x,i)=>a+(x-mx)*(Y[i]-my),0)/den;
  if(sl>=-0.02){put(`Ao ritmo das últimas avaliações a %MG não está a descer (${sl>0?'+':''}${f1(sl)} pp/semana). Rever treino e alimentação para chegar aos ${alvo}%.`);return}
  /* erro de uma medição = MDC95 / (1,96·√2); margem de 80% no declive */
  const m=1.28*(MDC.mg.v/(1.96*Math.SQRT2))/Math.sqrt(den),lento=sl+m,sem=v=>Math.ceil((mg-alvo)/-v),dt=w=>new Date(addDays(S.at(-1).data,w*7)+'T12:00').toLocaleDateString('pt-PT',{month:'long',year:'numeric'});
  if(lento>=-0.02){put('A %MG está a descer, mas a tendência ainda cabe no erro de medição. É cedo para dar uma data.');return}
  const w1=sem(sl-m),w2=sem(lento);
  if(w1>52){put(`Ao ritmo atual, chegar aos ${alvo}% leva mais de um ano. Vale a pena rever o plano.`);return}
  const d1=dt(w1),d2=dt(w2);
  put(`Se o ritmo se mantiver, os <em>${alvo}%</em> de massa gorda chegam ${w2>52?`a partir de <em>${d1}</em>, podendo levar mais de um ano`:d1===d2?`por volta de <em>${d1}</em>`:`entre <em>${d1}</em> e <em>${d2}</em>`}. A margem vem do erro de medição; não é uma garantia.`);R.previsao=el.textContent.replace(/^Previsão/,'').trim()}
function compare(){
  $('metas').innerHTML=metas(R).map(t=>`<li>${esc(t)}</li>`).join('');R.metas=metas(R);try{mpUI()}catch(e){}try{extUI()}catch(e){}try{saudeUI()}catch(e){}
  if(R.data){R.reav=addDays(R.data,56);$('reav').innerHTML=`Próxima reavaliação sugerida: <b>${dPT(R.reav)}</b> (8 semanas) · ${(()=>{const sv=LIST.find(y=>docId(y)===docId(R));return sv&&sv.agendada===R.reav?'<span style="color:var(--ok)">Na agenda ✓</span>':`<button type="button" class="lnk" data-cal-nome="${esc(R.nome)}" data-cal-d="${R.reav}" style="background:none;border:0;padding:0;color:#e2c485;text-decoration:underline;cursor:pointer;font:inherit">Marcar no Google Calendar</button>`})()}`}
  evo();navUI();fotosUI();
  const prev=anterior(R),pm=mesmoModo(prev,R)?prev:undefined;
  $('cmpWrap').hidden=!prev;
  R.previsao=null;faUI();vidaUI();adUI();radarUI(pm);bodyUI(pm);previsao();coerencia(prev);
  if(!prev)return;
  R.mud=mudancas(prev);
  $('cmp').innerHTML=`<span style="color:#a39d92">vs ${new Date(prev.data+'T12:00').toLocaleDateString('pt-PT')}</span>`+
    R.mud.map(m=>`<span class="mdc ${m.cls}" title="${esc(m.src||'Sem limiar publicado para este teste')}">${m.l} <b>${m.txt}</b>${m.real===true?'<i>✓ real</i>':m.real===false?'<i>≈ erro</i>':''}</span>`).join('')+
    `<details class="mdcInfo"><summary>Como sei se a mudança é real?</summary><p>Cada medição tem erro. Só marcamos <b>✓ real</b> quando a diferença ultrapassa a mudança mínima detetável publicada (MDC). Abaixo disso aparece <b>≈ erro</b>: pode ser só variação do dia ou da medição.</p><ul>${Object.values(MDC).map(z=>`<li><b>${z.l}:</b> ${String(z.v).replace('.',',')}${z.u} · ${z.src}</li>`).join('')}</ul></details>`;
}
