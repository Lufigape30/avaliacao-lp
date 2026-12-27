/* v49: o ecrã de Avaliação ganha o padrão da Ficha. No topo dos Resultados:
   1) Próximo passo — uma só ação, a mais importante agora (segurança primeiro, depois o que falta, depois guardar/entregar);
   2) Desde a última avaliação — peso, massa gorda e cintura com veredicto honesto (mudança real, dentro do erro, métodos diferentes). */
function avPasso(){const p=$('avPx');if(!p)return;if(document.body.classList.contains('cli')){return}
  let R=null;try{R=registo()}catch(e){}if(!R){p.hidden=true;return}
  const nome=$('nome').value.trim(),F=faltas(),pq=R.pq&&R.pq.some(Boolean),L=[];
  if(DEMO)L.push({lvl:'info',t:'Estás a ver um exemplo',x:'Os dados são inventados e nada é guardado.',a:['demo','Sair do exemplo']});
  if(pq&&!R.pqAuth)L.push({lvl:'bad',t:'Triagem com respostas “Sim”',x:'Sem testes de esforço nem treino intenso até haver parecer médico.',a:['sec:sec-pq','Ver a triagem']});
  if(R.bp&&R.bp.urg)L.push({lvl:'bad',t:`Tensão ${R.pas}/${R.pad} mmHg`,x:'Confirmar com o médico antes de esforço intenso.',a:['sec:sec-ant','Ver medidas']});
  if(!nome&&!DEMO)L.push({lvl:'info',t:'Começa pelo nome do cliente',x:'A app guia-te etapa a etapa e avisa do que falta.',a:['campo:nome','Escrever o nome']});
  else if(F.length){const s=F[0][0],n=F.filter(f=>f[0]===s);L.push({lvl:'warn',t:F.length>1?`Faltam ${F.length} campos`:'Falta 1 campo',x:`${SECN[s]}: ${n.slice(0,3).map(f=>f[2]).join(', ')}${n.length>3?'…':''}.`,a:['campo:'+F[0][1],'Preencher '+SECN[s].toLowerCase()]})}
  else if(nome&&sujo)L.push({lvl:'ok',t:'Tudo o que é essencial está feito',x:'Guarda a avaliação para entrar na ficha do cliente e no histórico.',a:['guardar','Guardar avaliação']});
  else if(nome)L.push({lvl:'ok',t:'Avaliação guardada',x:'Mostra os resultados ao cliente ou prepara o plano de treino.',a:['plano','Plano de treino']});
  const u=L[0];let cmp='';
  if(nome){const k=kNome(nome),ant=LIST.filter(x=>kNome(x.nome)===k&&x.data<R.data).sort((a,b)=>a.data<b.data?1:-1)[0];
    if(ant){const T=FIS.slice(0,3).map(s=>{const c=s[3](R)!=null?fiComp(s,R,ant):null;if(!c)return '';const un=s[0]==='mg'?'pp':s[2];
      return `<div class="avK"><small>${esc(s[1])}</small><b class="fiD ${c.v}">${c.d>0?'+':''}${f1(c.d)} ${un}</b><span>${esc(c.t)}</span></div>`}).join('');
      if(T)cmp=`<div class="avC"><p>Desde ${esc(dPT(ant.data))}<button type="button" class="avF" data-ficha="${esc(ant.nome)}">Ver ficha ›</button></p><div class="avKs">${T}</div></div>`}}
  p.hidden=false;p.className='avPx '+u.lvl;
  p.innerHTML=`<div class="avN"><small>Próximo passo</small><b>${esc(u.t)}</b><span>${esc(u.x)}</span>${u.a?`<button type="button" class="pri" data-av="${esc(u.a[0])}">${esc(u.a[1])}</button>`:''}</div>${L.length>1?`<ul class="avO">${L.slice(1,3).map(z=>`<li class="${z.lvl}">${esc(z.t)}</li>`).join('')}</ul>`:''}${cmp}`}
(function(){const r=document.querySelector('aside .res');if(!r)return;const h=r.querySelector('#who');const d=document.createElement('div');d.id='avPx';d.className='avPx';d.hidden=true;(h||r.firstChild).after(d);
  let t=0;const ag=()=>{clearTimeout(t);t=setTimeout(avPasso,180)};LP.on('barra',ag);LP.on('registo:aberto',ag);document.addEventListener('input',e=>{if(e.target.closest('main'))ag()});
  d.addEventListener('click',e=>{const b=e.target.closest('[data-av]');if(!b)return;const a=b.dataset.av;
    if(a==='demo'){const x=$('demoX');x&&x.click()}else if(a==='guardar'){(document.body.classList.contains('passo')?secAtiva('sec-fim'):0);const g=$('bFimG')||$('bSave');g&&g.click()}
    else if(a==='plano')$('bPlano').click();else if(a.startsWith('sec:'))irSec(a.slice(4));else if(a.startsWith('campo:'))irPara(a.slice(6));setTimeout(avPasso,300)});ag()})();
