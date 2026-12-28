/* v57: massa magra e músculo explicados ao cliente. No relatório do cliente, "Do que é feito o teu peso": barra com a gordura
   e a massa magra em kg e %, o que é a massa magra (não é só músculo), o músculo esquelético quando a bioimpedância o mede, e a
   mudança desde a avaliação anterior feita pelo mesmo método. A mudança só é dada como real acima do erro da estimativa:
   o erro de ~3 pontos percentuais da % de gordura por pregas (MDC) vezes o peso, no mínimo 1 kg. */
function compPDFCli(x,o){if(x.mg==null||x.mm==null||x.mgKg==null||!x.peso)return;const {doc,H,P,room,M,CW}=o,pm=Math.round(x.mm/x.peso*100),pg=100-pm,K=[20,20,20],G=[184,149,94],GO=[214,170,74];
  room(46);H('Do que é feito o teu peso');let y=o.y;const w=CW,wm=w*x.mm/x.peso,h=11;
  doc.setFillColor(...K);doc.roundedRect(M,y,wm,h,2,2,'F');doc.setFillColor(...GO);doc.roundedRect(M+wm,y,w-wm,h,2,2,'F');if(wm>4&&w-wm>4){doc.setFillColor(...K);doc.rect(M+wm-2,y,2,h,'F');doc.setFillColor(...GO);doc.rect(M+wm,y,2,h,'F')}
  doc.setFont('helvetica','bold');doc.setFontSize(9);doc.setTextColor(255,255,255);if(wm>40)doc.text(W(`Massa magra ${f1(x.mm)} kg · ${pm}%`),M+3,y+7.2);
  doc.setTextColor(...K);if(w-wm>34){doc.text(W(`Gordura ${f1(x.mgKg)} kg · ${pg}%`),M+w-3,y+7.2,{align:'right'});o.y=y+h+5}else{doc.setFont('helvetica','normal');doc.setFontSize(8.5);doc.setTextColor(120,90,30);doc.text(W(`Gordura ${f1(x.mgKg)} kg · ${pg}%`),M+w,y+h+4.2,{align:'right'});if(wm<=40){doc.setTextColor(...K);doc.text(W(`Massa magra ${f1(x.mm)} kg · ${pm}%`),M,y+h+4.2)}o.y=y+h+8}
  P('A massa magra é tudo o que não é gordura: músculos, ossos, órgãos e água. O músculo é a maior parte, mas não é o mesmo número.',{fs:9});
  const E=x.externa;if(E&&(E.smm!=null||E.musc!=null)){const v=E.smm!=null?E.smm:E.musc;P(`${E.smm!=null?'Músculo esquelético':'Massa muscular'} medido${E.smm!=null?'':'a'} na bioimpedância${E.aparelho?' ('+E.aparelho+')':''}: ${f1(v)} kg (${Math.round(v/x.peso*100)}% do peso).`,{fs:9})}
  const ant=LIST.filter(z=>kNome(z.nome)===kNome(x.nome)&&z.data<x.data&&z.mm!=null&&z.mgKg!=null&&z.met===x.met).sort((a,b)=>a.data<b.data?1:-1)[0];
  if(ant){const dm=x.mm-ant.mm,dg=x.mgKg-ant.mgKg,lim=Math.max(1,0.03*x.peso),sg=v=>(v>0?'+':v<0?'−':'')+f1(Math.abs(v));
    const real=Math.abs(dm)>=lim||Math.abs(dg)>=lim;P(`Desde ${dPT(ant.data)}: ${sg(dm)} kg de massa magra e ${sg(dg)} kg de gordura. ${real?'É uma mudança acima do erro de medição.':'Ainda está dentro do erro de medição: confirmamos na próxima avaliação.'}`,{fs:9,c:real&&dm>0?[30,110,70]:undefined})}
  else if(ant===undefined&&LIST.some(z=>kNome(z.nome)===kNome(x.nome)&&z.data<x.data&&z.mm!=null&&z.met!==x.met))P('A avaliação anterior usou outro método de medição: a massa magra só se compara entre avaliações feitas da mesma forma.',{fs:8.5,c:[90,90,90]})}
window.__lpMassa={pdf:compPDFCli};
