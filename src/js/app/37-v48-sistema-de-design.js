/* v48: ajudas de cada secção numa linha; um toque mostra o texto inteiro (e fica aberto nessa sessão). */
(function(){const ab=new Set(JSON.parse(sessionStorage.getItem('lp-hint')||'[]'));
  const marca=()=>document.querySelectorAll('section.card>p.hint').forEach(p=>{const id=p.closest('section').id;p.classList.toggle('aberta',ab.has(id));
    if(!p.classList.contains('aberta')){p.classList.remove('curta');if(p.offsetParent&&p.scrollHeight<=p.clientHeight+2)p.classList.add('curta')}});
  document.addEventListener('click',e=>{const p=e.target.closest('section.card>p.hint');if(!p||p.classList.contains('curta')||e.target.closest('a,button,label,input'))return;const id=p.closest('section').id;
    if(ab.has(id))ab.delete(id);else ab.add(id);try{sessionStorage.setItem('lp-hint',JSON.stringify([...ab]))}catch(x){}marca()});
  LP.on('sec:ativa',()=>setTimeout(marca,0));addEventListener('resize',()=>setTimeout(marca,100));setTimeout(marca,600)})();
