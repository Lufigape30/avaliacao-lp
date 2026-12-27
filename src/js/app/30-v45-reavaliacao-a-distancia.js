/* v45: reavaliações para clientes online — etiqueta Online/Presencial por cliente, botão “À distância” no painel
   e envio dos links a todos os clientes online que estão na altura (o WhatsApp abre com a mensagem; és tu que envias). */
function modoCli(k,x){const t=((ENT&&ENT.tag)||[]).find(z=>z.id===k);return t?t.v:(x&&x.dist?'online':'pres')}
async function modoCliDef(k,v){await entLer();const L=ENT.tag,i=L.findIndex(z=>z.id===k),o={id:k,v,upd:Date.now()};if(i<0)L.push(o);else L[i]=o;await entGravar(true);reavUI()}
const _reavUI45=reavUI;
reavUI=function(){_reavUI45();if(!ENT&&window.__lpV&&window.__lpV.aberto()&&!reavUI.lendo){reavUI.lendo=1;entLer().then(()=>{reavUI.lendo=0;reavUI()}).catch(()=>reavUI.lendo=0)}
  const nuvem=SB.disponivel&&SB.disponivel();let n=0;
  document.querySelectorAll('#rv>div').forEach(d=>{const br=d.querySelector('button[data-r]');if(!br)return;const x=LIST[+br.dataset.r];if(!x)return;const k=kNome(x.nome),m=modoCli(k,x);
    const p=d.querySelector('p'),nb=p.querySelector('b');if(nb&&!nb.closest('.fiNome'))nb.outerHTML=`<button type="button" class="fiNome" data-ficha="${esc(x.nome)}">${nb.innerHTML}</button>`;p.insertAdjacentHTML('beforeend',`<button type="button" class="rvTag ${m}" data-modo-k="${esc(k)}" data-modo-v="${m==='online'?'pres':'online'}" title="Tocar para mudar">${m==='online'?'Online':'Presencial'}</button>`);
    if(nuvem){br.insertAdjacentHTML(m==='online'?'beforebegin':'afterend',`<button type="button" data-dist-nome="${esc(x.nome)}" class="${m==='online'?'':'rvSec'}">À distância</button>`);if(m!=='online')br.classList.remove('rvSec');else br.classList.add('rvSec')}
    if(m==='online'&&(d.classList.contains('bad')||d.classList.contains('warn'))&&x.nasc)n++});
  let lote=$('rvLote');if(!lote){$('rvSum').insertAdjacentHTML('afterend','<div id="rvLote" class="rvLote" hidden></div>');lote=$('rvLote')}
  lote.hidden=!(nuvem&&n);if(n)lote.innerHTML=`<p><b>${n} cliente${n>1?'s':''} online</b> na altura de reavaliar.</p><button type="button" id="rvLoteB">Preparar links para todos</button>`};
$('rv').addEventListener('click',e=>{const t=e.target.closest('[data-modo-k]');if(t){modoCliDef(t.dataset.modoK,t.dataset.modoV);return}
  const d=e.target.closest('[data-dist-nome]');if(d)distNovo(d.dataset.distNome)});
document.addEventListener('click',e=>{if(e.target.closest('#rvLoteB'))rvLote()});
async function rvLote(){if(precisaNuvem())return;await entLer();const hoje=today();
  const G=new Map();LIST.forEach(x=>{const k=kNome(x.nome),c=G.get(k);if(!c||x.data>c.data)G.set(k,x)});
  const L=[...G.entries()].map(([k,x])=>({k,x,rv:x.reav||addDays(x.data,56)})).filter(z=>modoCli(z.k,z.x)==='online'&&z.rv<=addDays(hoje,7)).sort((a,b)=>a.rv<b.rv?-1:1);
  $('setBox').innerHTML=`<span class="lvl">REAVALIAÇÃO À DISTÂNCIA</span><h3 id="setT">Links para os clientes online</h3><p class="rgN">Cada cliente recebe o seu link (uso único, 14 dias, versão curta de 10 minutos). A app prepara a mensagem; tu tocas em enviar no WhatsApp, um de cada vez.</p>
   <div class="rvLL">${L.map((z,i)=>`<label class="rvLi"><input type="checkbox" data-li="${i}" ${z.x.nasc?'checked':'disabled'}><span><b>${esc(z.x.nome)}</b><small>${z.rv<hoje?'Atrasada desde ':'Prevista '}${esc(dPT(z.rv))}${z.x.nasc?'':' · falta a data de nascimento: usa a versão de cliente novo'}${z.x.tel?'':' · sem telemóvel registado'}</small></span></label>`).join('')}</div>
   <div class="mbtns"><button data-x>Cancelar</button><button class="pri" id="rlOk">Criar links</button></div>`;$('setModal').classList.add('on');
  $('rlOk').onclick=async()=>{const sel=[...document.querySelectorAll('.rvLi input:checked')].map(i=>L[+i.dataset.li]);if(!sel.length){say('Escolhe pelo menos um cliente.');return}
    $('rlOk').disabled=true;$('rlOk').textContent='A criar…';const R=[];
    for(const z of sel){const x=z.x,L2=await novoConvite('dist',{modo:'curta',nome:x.nome,k:z.k,responsavel:'Luís Pereira',contacto:SB.email,prazo:prazoAnos(),nasc:x.nasc,sexo:x.sexo,altura:x.altura},14);
      if(!L2){R.push({z,erro:1});continue}acesso('Criou link de avaliação à distância',x.nome);const pn=String(x.nome).split(/\s+/)[0],
      txt=`Olá ${pn}! Está na altura de ver o teu progresso. Faz tudo em casa, no telemóvel, em cerca de 10 minutos. Vais precisar de balança, fita métrica e uma cadeira firme. Podes parar a meio e continuar depois. — Luís`;
      R.push({z,link:L2.link,wa:`https://wa.me/${String(x.tel||'').replace(/\D/g,'').replace(/^(9\d{8})$/,'351$1')}?text=${encodeURIComponent(txt+'\n'+L2.link)}`})}
    $('setBox').innerHTML=`<span class="lvl">REAVALIAÇÃO À DISTÂNCIA</span><h3 id="setT">${R.filter(r=>r.link).length} link(s) prontos</h3><p class="rgN">Toca em “WhatsApp” em cada cliente: abre a conversa com a mensagem e o link já escritos. Quando responderem, as avaliações aparecem em Clientes, prontas a rever.</p>
     <div class="rvLL">${R.map((r,i)=>`<div class="rvLi"><span><b>${esc(r.z.x.nome)}</b><small>${r.erro?'Não foi possível criar o link: tenta outra vez.':r.z.x.tel?'Telemóvel registado':'Sem telemóvel: escolhe o contacto no WhatsApp ou copia o link'}</small></span>${r.link?`<a class="pri" href="${r.wa}" target="_blank" rel="noopener" data-wa="${i}">WhatsApp</a><button type="button" data-cp="${i}">Copiar</button>`:''}</div>`).join('')}</div>
     <div class="mbtns"><button class="pri" data-x>Concluir</button></div>`;
    RVR=R}}
let RVR=[];$('setModal').addEventListener('click',async e=>{const a=e.target.closest('.rvLi [data-wa]');if(a){a.textContent='Aberto ✓';a.classList.remove('pri')}const c=e.target.closest('.rvLi [data-cp]');if(c){try{await navigator.clipboard.writeText(RVR[+c.dataset.cp].link);c.textContent='Copiado ✓'}catch(er){say('Não foi possível copiar.')}}});
