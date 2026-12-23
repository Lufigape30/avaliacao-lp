/* v19: radar, mapa corporal, previsão */
var CATN={cardio:'Cárdio',forca:'Força',flexib:'Flexibilidade',equil:'Equilíbrio',mobil:'Movimento',senior:'Funcional'};
function radarSVG(cur,ant){const ids=cur.map(c=>c.id),n=ids.length,S=260,c=S/2,R0=92;
  const pt=(i,v)=>{const a=-Math.PI/2+2*Math.PI*i/n,r=R0*Math.max(0,Math.min(5,v))/5;return[c+r*Math.cos(a),c+r*Math.sin(a)]};
  const poly=vs=>vs.map((v,i)=>pt(i,v).map(z=>z.toFixed(1)).join(',')).join(' ');
  let g='';for(let k=1;k<=5;k++)g+=`<polygon points="${poly(ids.map(()=>k))}" fill="none" stroke="rgba(255,255,255,${k===3?.22:.08})" ${k===3?'stroke-dasharray="3 4"':''}/>`;
  ids.forEach((_,i)=>{const [x,y]=pt(i,5);g+=`<line x1="${c}" y1="${c}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(255,255,255,.08)"/>`});
  const av=ant?ids.map(id=>{const z=ant.find(q=>q.id===id);return z?z.avg:null}):null;
  if(av&&av.every(v=>v!=null))g+=`<polygon points="${poly(av)}" fill="none" stroke="#8f897e" stroke-width="1.2" stroke-dasharray="4 4"/>`;
  g+=`<polygon class="rdP" points="${poly(cur.map(q=>q.avg))}" fill="url(#rdg)" stroke="#d9bf86" stroke-width="1.8" stroke-linejoin="round"/>`;
  cur.forEach((q,i)=>{const [x,y]=pt(i,q.avg);g+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" fill="#e3cb93"/>`;
    const [lx,ly]=pt(i,6.15);g+=`<text x="${lx.toFixed(1)}" y="${(ly+4).toFixed(1)}" text-anchor="${Math.abs(lx-c)<8?'middle':lx>c?'start':'end'}">${CATN[q.id]||q.nome}</text>`});
  return `<svg class="radar" viewBox="-40 -14 ${S+80} ${S+28}" role="img" aria-label="Radar de aptidão física"><defs><radialGradient id="rdg"><stop offset="0" stop-color="#cdb07a" stop-opacity=".12"/><stop offset="1" stop-color="#cdb07a" stop-opacity=".38"/></radialGradient></defs>${g}</svg>`+
   `<p class="rdL"><span><i></i>Hoje</span>${av&&av.every(v=>v!=null)?`<span><i class="d"></i>${dPT(ant.data)}</span>`:''}<span><i class="b"></i>Linha do "Bom" (3)</span></p>`}
function radarUI(prev){const cats=R.testes&&R.testes.cats||[];const ok=cats.length>=3;$('radarWrap').hidden=!ok;if(!ok)return;
  const pc=prev&&prev.testes&&prev.testes.cats;const a=pc?Object.assign([...pc],{data:prev.data}):null;$('radar').innerHTML=radarSVG(cats,a)}
