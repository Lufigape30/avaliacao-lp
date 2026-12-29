/* v67: email que abre sempre. Um link "mailto:" não faz nada num PC sem programa de email configurado. Agora, em toda a
   app, tocar num email abre uma escolha: Gmail ou Outlook no navegador, a app de email do aparelho, ou copiar o endereço
   (e o texto, se houver). A última escolha aparece em primeiro. Nada é enviado sem ser pela tua mão. */
const EM_K='lp-email-via';
function emAbrir(href){let to='',su='',bo='';try{const u=new URL(href);to=decodeURIComponent(u.pathname||'');su=u.searchParams.get('subject')||'';bo=u.searchParams.get('body')||''}catch(e){to=String(href).replace(/^mailto:/,'').split('?')[0]}
  const q=encodeURIComponent,V={gmail:`https://mail.google.com/mail/?view=cm&fs=1&to=${q(to)}${su?'&su='+q(su):''}${bo?'&body='+q(bo):''}`,
    outlook:`https://outlook.live.com/mail/0/deeplink/compose?to=${q(to)}${su?'&subject='+q(su):''}${bo?'&body='+q(bo):''}`,app:href};
  let ult='';try{ult=localStorage.getItem(EM_K)||''}catch(e){}
  const OP=[['gmail','Gmail','no navegador'],['outlook','Outlook','no navegador'],['app','App de email','do aparelho'],['copiar',bo||su?'Copiar endereço e texto':'Copiar o endereço','para colar onde quiseres']].sort((a,b)=>(b[0]===ult)-(a[0]===ult));
  let d=$('emSel');if(d)d.remove();document.body.insertAdjacentHTML('beforeend',`<div id="emSel" class="emSel" role="dialog" aria-modal="true" aria-labelledby="emT"><div class="emBox"><b id="emT">Enviar email</b><p>${esc(to||'sem endereço')}</p>
    <div class="emOp">${OP.map(([k,t,s])=>`<button type="button" data-em="${k}"${k===ult?' class="ult"':''}><span>${esc(t)}</span><small>${esc(s)}</small></button>`).join('')}</div><button type="button" class="emX" data-em="x">Cancelar</button></div></div>`);
  d=$('emSel');const fecha=()=>{d.remove();removeEventListener('keydown',esc_,true)},esc_=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();fecha()}};addEventListener('keydown',esc_,true);
  d.addEventListener('click',async e=>{if(e.target===d)return fecha();const b=e.target.closest('[data-em]');if(!b)return;const k=b.dataset.em;if(k==='x')return fecha();
    try{localStorage.setItem(EM_K,k)}catch(x){}
    if(k==='copiar'){const t=[to,su&&('Assunto: '+su),bo].filter(Boolean).join('\n\n');try{await navigator.clipboard.writeText(t);say(bo||su?'Endereço e texto copiados.':'Endereço copiado.')}catch(x){say('Não foi possível copiar: '+to)}}
    else if(k==='app')location.href=V.app;else open(V[k],'_blank','noopener');fecha()});
  setTimeout(()=>{const f=d.querySelector('.emOp button');if(f)f.focus()},30)}
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href^="mailto:"]');if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey)return;e.preventDefault();emAbrir(a.getAttribute('href'))},true);
window.__lpEmail=emAbrir;
