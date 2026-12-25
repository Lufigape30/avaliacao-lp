/* v39: registo de erros técnicos. Nunca guarda textos entre aspas, números longos, e-mails nem endereços completos. */
window.__lpErr=(()=>{const K='lp-erros',V='v42',ler=()=>{try{return JSON.parse(localStorage.getItem(K)||'[]')}catch(e){return []}};
  const limpa=m=>String(m||'erro').replace(/(["'`“‘«]).*(["'`”’»])/gs,'…').replace(/\S+@\S+/g,'…').replace(/https?:\S+/g,'…').replace(/\d{3,}/g,'#').replace(/\s+/g,' ').slice(0,120);
  const junta=x=>{try{const L=ler(),a=L.find(y=>y.m===x.m&&y.l===x.l&&y.o===x.o);if(a){a.n+=x.n||1;a.t=x.t}else L.push({n:1,...x});localStorage.setItem(K,JSON.stringify(L.slice(-40)))}catch(e){}};
  const loc=(f,l,c)=>`${String(f||'').split(/[?#]/)[0].split('/').pop().slice(0,30)||'app'}:${l||0}:${c||0}`;
  const reg=(e,f,l,c)=>{const nm=e&&e.name?e.name+': ':'',st=!l&&e&&e.stack&&String(e.stack).match(/([^\s/(]+?):(\d+):(\d+)/);junta({t:Date.now(),v:V,m:limpa(nm+(e&&e.message||e)),l:st?loc(st[1],st[2],st[3]):loc(f,l,c)})};
  addEventListener('error',e=>{if(e.message==='Script error.'||/ResizeObserver/.test(e.message||''))return;if(e.error||e.message)reg(e.error||e.message,e.filename,e.lineno,e.colno)});
  addEventListener('unhandledrejection',e=>{if(e.reason&&e.reason.name==='AbortError')return;reg(e.reason)});
  return{ler,limpar:()=>{try{localStorage.removeItem(K)}catch(e){}},deCliente:L=>(Array.isArray(L)?L:[]).slice(0,10).forEach(x=>junta({t:+x.t||Date.now(),v:String(x.v||'').slice(0,6),m:limpa(x.m),l:String(x.l||'').slice(0,40),n:+x.n||1,o:'cliente'}))}})();
