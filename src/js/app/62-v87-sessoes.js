/* v87: um só registo de sessões e pacotes para as duas apps. Este ficheiro entra tal e qual na Avaliação e na Agenda, para que
   os números sejam sempre iguais. Cada app escreve só o que é seu: a Agenda publica as sessões que estão no Google
   ("sessoes", encriptado no cofre e na nuvem) e a Avaliação é a única que grava na Sala PT. A Agenda faz a mesma conta em memória.
   Regras: uma sessão PT que já passou conta como feita, salvo falta ou desmarcação; o que foi mudado à mão na Sala PT não é
   desfeito; nada anterior à ligação é importado; nomes sem correspondência exata esperam por confirmação. */
const LPSES=(()=>{
  const nk=s=>String(s||'').replace(/^\s*\d+\s*[ºª°.]?\s+/,'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/\s+/g,' ');
  const hash=s=>{let a=5381,b=52711;for(const c of s){const x=c.codePointAt(0);a=(a*33^x)>>>0;b=(b*31^x)>>>0}return a.toString(36)+b.toString(36)};
  const mais=(d,h,m)=>{const[y,mo,da]=d.split('-').map(Number),[H,M]=String(h||'0:0').split(':').map(Number),t=new Date(Date.UTC(y,mo-1,da,H,M+(+m||60)));return t.toISOString().slice(0,16)};
  const conta=(p,z)=>(z.usadas0||0)+(p.sessoes||[]).filter(s=>s.pac===z.id&&(s.estado==='feita'||s.estado==='falta'&&p.faltaConta!==false)).length;
  function pacote(p,hoje){const P=(p.pacotes||[]).filter(z=>!z.del).sort((a,b)=>a.inicio<b.inicio?-1:1);if(!P.length)return null;
    const A=P.map(z=>{const u=conta(p,z);return{...z,usadas:u,rest:Math.max(0,z.total-u),exp:!!(z.validade&&z.validade<hoje)}});return A.find(z=>z.rest>0&&!z.exp)||A[A.length-1]}
  /* sessões dadas depois de o pacote acabar: entram no seguinte */
  const fora=p=>(p.sessoes||[]).filter(s=>s.gid&&!s.pac&&(s.estado==='feita'||s.estado==='falta'&&p.faltaConta!==false)).length;
  const acha=(pt,n)=>{const k=nk(n),V=pt.filter(p=>!p.del);return V.find(p=>nk(p.nome)===k)||V.find(p=>(p.ag||[]).some(a=>nk(a)===k))||null};
  const novo=(nome,hoje,id)=>({id:id||'pa'+hash(nk(nome)),k:String(nome).toLowerCase(),nome,modo:'pessoal',local:'',estado:'ativo',inicio:hoje,horario:[],pacotes:[],sessoes:[],faltaConta:true});
  /* pt: lista da Sala PT (é alterada); D: o que a Agenda publicou; o.nomes: clientes com avaliação; o.ign: nomes a ignorar */
  function junta(pt,D,o){const mud=new Set(),lig=new Map(),H=o.agora.slice(0,10),ign=new Set((o.ign||[]).map(nk)),em=+D.em||0,toca=p=>{mud.add(p)};
    const quem=n=>{const k=nk(n);if(!k||ign.has(k))return null;let p=acha(pt,n);if(p)return p;if(pt.some(q=>q.del&&nk(q.nome)===k))return null;
      const x=(o.nomes||[]).find(m=>nk(m)===k);if(x){p=novo(x,H);if(pt.some(q=>q.id===p.id))p.id+='b';pt.push(p);toca(p);return p}
      const L=lig.get(k)||{n,q:0,perto:[]};if(!L.q)L.perto=[...new Set([...pt.filter(q=>!q.del).map(q=>q.nome),...(o.nomes||[])])].filter(m=>{const a=nk(m);return a.startsWith(k+' ')||k.startsWith(a+' ')}).slice(0,8);L.q++;lig.set(k,L);return null};
    for(const z of D.packs||[]){const p=quem(z.nome);if(!p)continue;const id='ka'+hash(nk(z.nome)+z.t0);if((p.pacotes||[]).some(q=>q.id===id||!q.del))continue;
      p.pacotes=[...(p.pacotes||[]),{id,nome:`Pacote ${z.n} sessões`,total:z.n,inicio:z.t0.slice(0,10),validade:'',usadas0:z.ja||0}];p.faltaConta=z.falta!==false;toca(p)}
    const G=new Map();for(const s of D.S||[]){const p=quem(s[1]);if(p&&p.estado!=='terminado'&&!(em<(p.gem||0))){if(!G.has(p))G.set(p,[]);G.get(p).push(s)}}
    for(const[p,L]of G){const S=p.sessoes=p.sessoes||[];for(const[gid,,d,h,m,e]of L){const fim=mais(d,h,m),E=e==='marcada'&&fim<=o.agora?'feita':e==='conf'?'marcada':e;
        let z=S.find(q=>q.gid===gid);if(!z){const liv=S.filter(q=>!q.gid&&q.data===d);z=liv.find(q=>q.h===h)||(liv.length===1&&liv[0].estado==='marcada'&&L.filter(q=>q[2]===d).length===1?liv[0]:null);
          if(!z){if(fim<=(D.lig||''))continue;z={id:'g'+gid,tipo:'presencial',estado:'marcada',rpe:null,nota:''};S.push(z)}z.gid=gid;z.g=[z.data===d?d:'',z.h===h?h:'',+z.dur===+m?m:0,z.estado==='marcada'?'marcada':E];toca(p)}
        const g=z.g||['','',0,''];if(g[0]!==d){z.data=d;toca(p)}if(g[1]!==h){z.h=h;toca(p)}if(+g[2]!==+m){z.dur=m;toca(p)}
        if(g[3]!==E){const antes=z.estado;z.estado=E;toca(p);
          /* o pacote escolhe-se quando a sessão passa a contar: o mais antigo ainda com sessões */
          if(E!=='marcada'&&antes==='marcada'){const P=(p.pacotes||[]).filter(k=>!k.del&&k.inicio<=d&&!(k.validade&&k.validade<d)).sort((a,b)=>a.inicio<b.inicio?-1:1);z.pac=null;const k=P.find(k=>conta(p,k)<k.total);z.pac=k?k.id:null}}
        z.g=[d,h,m,E]}}
    /* apagadas no Google: saem, a não ser que tenham sido mexidas à mão */
    if(D.de)for(const p of pt){if(p.del||em<(p.gem||0))continue;const vive=new Set((D.S||[]).map(s=>s[0])),n=(p.sessoes||[]).length;
      p.sessoes=(p.sessoes||[]).filter(z=>!(z.gid&&!vive.has(z.gid)&&z.data>=D.de&&z.data<=D.a&&z.g&&z.estado===z.g[3]&&z.rpe==null&&!z.nota));if(p.sessoes.length!==n)toca(p)}
    for(const p of mud)p.gem=em;
    return{mudou:[...mud],porLigar:[...lig.values()]}}
  return{nk,hash,pacote,conta,fora,acha,novo,junta,mais}})();
