/* v20: figura anatómica */
const HALF=[[135.5,46],[136,54],[141,59],[150,62],[160,65],[169,69],[175,76],[178,88],[178,100],[178,112],[180,126],[181,138],[182,152],[181,166],[180,172],[183,180],[184,192],[180,202],[175,204],[172,196],[172,184],[172,174],[173,160],[172,146],[170,132],[169,118],[167,105],[163,96],[162,108],[160,120],[156,134],[158,146],[163,158],[166,170],[166,184],[164,204],[160,224],[157,242],[158,252],[161,264],[160,276],[156,292],[153,308],[155,316],[159,323],[156,328],[141,328],[139,320],[140,310],[141,292],[143,272],[141,254],[139,242],[139,226],[136,206],[133,188],[130,180]];
const BK=(f,y)=>!f?1:y<104?.9:y<145?.93:y<200?1.08:1.02;
function bodyPts(f){return HALF.map(([x,y])=>[130+(x-130)*BK(f,y),y])}
function bodyPath(f){const h=bodyPts(f),L=[...h,...h.slice(0,-1).reverse().map(([x,y])=>[260-x,y])],n=L.length;
  let d=`M${L[0][0].toFixed(1)},${L[0][1]}`;for(let i=0;i<n;i++){const p0=L[(i-1+n)%n],p1=L[i],p2=L[(i+1)%n],p3=L[(i+2)%n],t=7;
    d+=`C${(p1[0]+(p2[0]-p0[0])/t).toFixed(1)},${(p1[1]+(p2[1]-p0[1])/t).toFixed(1)} ${(p2[0]-(p3[0]-p1[0])/t).toFixed(1)},${(p2[1]-(p3[1]-p1[1])/t).toFixed(1)} ${p2[0].toFixed(1)},${p2[1]}`}
  return d+'Z'}
const BODY=[['Tórax','per_torax',x=>x.per&&x.per.torax,130,94,33,'l'],['Braço','per_braco',x=>x.per&&x.per.braco,173.5,112,5.5,'r'],['Cintura','cintura',x=>x.cintura,130,134,26,'l'],['Anca','anca',x=>x.anca,130,168,36,'r'],['Coxa','per_coxa',x=>x.per&&x.per.coxa,110.5,200,15.5,'l'],['Gémeo','per_gemeo',x=>x.per&&x.per.gemeo,151.5,268,8.5,'r']];
function bodyUI(prev){const f=R.sexo==='f';
  const cur=BODY.map(([l,id,g,cx,cy,rx,sd])=>{const k=BK(f,cy);return{l,v:n(id),pv:prev?g(prev):null,cx:130+(cx-130)*k,cy,rx:rx*k,sd}}).filter(q=>q.v!=null);
  $('bodyWrap').hidden=cur.length<2;if(cur.length<2)return;
  const d=bodyPath(f);
  const m=(d)=>d+' '+d.replace(/(-?\d+\.?\d*),(-?\d+\.?\d*)/g,(_,x,y)=>(260-x)+','+y).replace(/^M/,'M');
  const X=(x,y)=>130+(x-130)*BK(f,y);
  const det=`<g class="bdet"><path d="${m(`M136,50 Q137,55 134,60`)}"/><path d="${m(`M131,63 Q146,62 ${X(166,67)},67`)}"/><path d="${m(`M${X(168,72)},72 Q${X(172,86)},86 ${X(169,100)},100`)}"/>
   ${f?`<path d="${m(`M131,92 Q${X(146,104)},104 ${X(158,94)},94`)}"/>`:`<path d="${m(`M131,96 Q${X(148,101)},101 ${X(160,90)},90`)}"/><path d="${m(`M131,72 V96`)}" />`}
   <path d="M130,100 V158"/>${f?'':`<path d="${m(`M122,110 Q126,112 130,110 M121,122 Q126,124 130,122 M122,134 Q126,136 130,134`)}"/>`}
   <path d="${m(`M${X(152,142)},142 Q${X(142,162)},162 133,174`)}"/><path d="${m(`M${X(151,190)},190 Q${X(148,214)},214 ${X(143,236)},236`)}"/><path d="${m(`M${X(140,226)},226 Q${X(146,234)},234 ${X(145,242)},242`)}"/>
   <ellipse cx="${X(148,247)}" cy="247" rx="4" ry="5"/><ellipse cx="${260-X(148,247)}" cy="247" rx="4" ry="5"/><path d="${m(`M${X(155,260)},260 Q${X(151,274)},274 ${X(153,290)},290`)}"/>
   <path d="${m(`M${X(174,150)},150 Q${X(177,140)},140 ${X(176,128)},128`)}"/></g>`;
  const L=cur.map((q,i)=>{const lx=q.sd==='r'?238:22,anc=q.sd==='r'?'start':'end',edge=q.sd==='r'?q.cx+q.rx:q.cx-q.rx,dv=q.pv!=null?q.v-q.pv:null,
    up=q.l==='Braço'||q.l==='Tórax'||q.l==='Coxa'||q.l==='Gémeo',cl=dv==null||Math.abs(dv)<.05?'':up?'n':dv<0?'g':'r';
    return `<g class="bm" style="--d:${i*90}ms"><ellipse class="rb" cx="${q.cx}" cy="${q.cy}" rx="${q.rx}" ry="${(q.rx*.16+1.6).toFixed(1)}"/><path class="rf" d="M${q.cx-q.rx},${q.cy}A${q.rx},${(q.rx*.16+1.6).toFixed(1)} 0 0 0 ${q.cx+q.rx},${q.cy}"/>
    <polyline class="bl" points="${edge},${q.cy} ${q.sd==='r'?edge+10:edge-10},${q.cy} ${q.sd==='r'?lx-8:lx+8},${q.cy}"/><circle class="bd" cx="${edge}" cy="${q.cy}" r="2.4"/>
    <text x="${lx}" y="${q.cy-5}" text-anchor="${anc}" class="bt">${q.l.toUpperCase()}</text><text x="${lx}" y="${q.cy+11}" text-anchor="${anc}" class="bv">${f1(q.v)}<tspan class="bu"> cm</tspan>${cl!==''||dv!=null&&Math.abs(dv)>=.05?` <tspan class="${cl}">${dv>0?'+':''}${f1(dv)}</tspan>`:''}</text></g>`}).join('');
  $('bodyMap').innerHTML=`<svg class="body" viewBox="-80 0 420 345" role="img" aria-label="Mapa corporal dos perímetros"><defs>
    <linearGradient id="bdg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cdb07a" stop-opacity=".05"/><stop offset=".5" stop-color="#cdb07a" stop-opacity=".2"/><stop offset="1" stop-color="#cdb07a" stop-opacity=".05"/></linearGradient>
    <linearGradient id="bdv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <radialGradient id="bfl"><stop offset="0" stop-color="#cdb07a" stop-opacity=".35"/><stop offset="1" stop-color="#cdb07a" stop-opacity="0"/></radialGradient>
    <filter id="bgl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.5"/></filter></defs>
    <ellipse cx="130" cy="333" rx="58" ry="7" fill="url(#bfl)"/>
    <g class="fig"><path d="${d}" class="glow" filter="url(#bgl)"/><ellipse cx="130" cy="28" rx="13.5" ry="19" class="glow" filter="url(#bgl)"/>
    <path d="${d}" fill="url(#bdg)"/><path d="${d}" fill="url(#bdv)" class="edge"/><path d="M130,9 C140,9 144,17 143.5,27 C143,37 138,46 130,47.5 C122,46 117,37 116.5,27 C116,17 120,9 130,9Z" fill="url(#bdg)" class="edge"/><path d="M116.8,28 q-2.5,1 -1.6,6 q0.6,2 2.4,1.6 M143.2,28 q2.5,1 1.6,6 q-0.6,2 -2.4,1.6" class="edge" fill="none"/>${det}</g>${L}</svg>
    <p class="rdL">${prev?`Diferença face a ${dPT(prev.data)} · cintura e anca: descer é bom; membros: depende do objetivo`:'Perímetros de hoje'}</p>`}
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
