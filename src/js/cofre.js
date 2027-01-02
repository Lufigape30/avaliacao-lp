
/* v32: cofre encriptado (AES-GCM 256, chave protegida pelo PIN e pelo código de recuperação) */
(()=>{
 const VK='lp-cofre-v1',SK='lp-sk',RK='lp-resumo',IT=600000;
 const te=new TextEncoder(),td=new TextDecoder();
 const b64=a=>{const u=new Uint8Array(a);let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)};
 const ub64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 const rnd=n=>crypto.getRandomValues(new Uint8Array(n));
 const meta=()=>{try{return JSON.parse(localStorage.getItem(VK)||'null')}catch(e){return null}};
 const setMeta=m=>{try{localStorage.setItem(VK,JSON.stringify(m))}catch(e){}};
 let DEK=null,PK=null,fila=Promise.resolve(),gen=0,fechado=false;
 async function kek(txt,salt){const k=await crypto.subtle.importKey('raw',te.encode(txt),'PBKDF2',false,['deriveKey']);
   return crypto.subtle.deriveKey({name:'PBKDF2',salt:ub64(salt),iterations:IT,hash:'SHA-256'},k,{name:'AES-KW',length:256},false,['wrapKey','unwrapKey'])}
 const wrap=async(k,w)=>b64(await crypto.subtle.wrapKey('raw',k,w,'AES-KW'));
 const unwrap=(s,w)=>crypto.subtle.unwrapKey('raw',ub64(s),w,'AES-KW',{name:'AES-GCM'},true,['encrypt','decrypt']);
 const novaDEK=()=>crypto.subtle.generateKey({name:'AES-GCM',length:256},true,['encrypt','decrypt']);
 async function guardarSessao(){try{sessionStorage.setItem(SK,b64(await crypto.subtle.exportKey('raw',DEK)))}catch(e){}}
 // armazenamento: IndexedDB (sem o limite de 5 MB do localStorage), com recurso a localStorage
 let dbp=null;
 const idb=()=>dbp||(dbp=new Promise((res,rej)=>{try{const r=indexedDB.open('lp-cofre',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}}));
 async function kvGet(k){try{const db=await idb();return await new Promise((res,rej)=>{const q=db.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>res(q.result??null);q.onerror=()=>rej(q.error)})}catch(e){try{return localStorage.getItem('lp-kv-'+k)}catch(_){return null}}}
 async function kvSet(k,v){try{const db=await idb();await new Promise((res,rej)=>{const t=db.transaction('kv','readwrite');v==null?t.objectStore('kv').delete(k):t.objectStore('kv').put(v,k);t.oncomplete=res;t.onerror=()=>rej(t.error)})}catch(e){try{v==null?localStorage.removeItem('lp-kv-'+k):localStorage.setItem('lp-kv-'+k,v)}catch(_){}}}
 async function enc(o){if(!DEK)throw new Error('cofre fechado');const iv=rnd(12),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},DEK,te.encode(JSON.stringify(o)));const out=new Uint8Array(12+ct.byteLength);out.set(iv);out.set(new Uint8Array(ct),12);return 'v1.'+b64(out)}
 async function dec(s,key){const k=key||DEK;if(!k)throw new Error('cofre fechado');if(!s)return null;const u=ub64(String(s).replace(/^v1\./,''));return JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},k,u.slice(12))))}
 const enfila=f=>(fila=fila.then(f,f));
 function resumo(a){const cl=new Map();a.forEach(x=>{const k=String(x.nome||'').toLowerCase();if(!cl.has(k)||x.data>cl.get(k).data)cl.set(k,x)});
   try{localStorage.setItem(RK,JSON.stringify({n:a.length,c:cl.size,r:[...cl.values()].map(x=>x.reav||'').filter(Boolean)}))}catch(e){}}
 const V={
  temCofre:()=>!!meta(),aberto:()=>!!DEK&&!fechado,
  async criar(pin,rec){if(!DEK)DEK=await novaDEK();const ps=b64(rnd(16)),rs=b64(rnd(16));PK=await kek(pin,ps);
    setMeta({v:1,it:IT,ps,pw:await wrap(DEK,PK),rs,rw:await wrap(DEK,await kek(rec,rs))});await guardarSessao();gen++;fechado=false;return true},
  // v85: troca só o PIN; a chave dos dados e o código de recuperação (local e da nuvem) ficam iguais
  async trocarPin(pin){const m=meta();if(!m||!DEK||fechado)return false;const ps=b64(rnd(16)),w=await kek(pin,ps);m.pw=await wrap(DEK,w);m.ps=ps;setMeta(m);PK=w;await guardarSessao();return true},
  async abrir(pin){const m=meta();if(!m)return false;const w=await kek(pin,m.ps);DEK=await unwrap(m.pw,w);PK=w;await guardarSessao();gen++;fechado=false;return true},
  async abrirRec(rec){const m=meta();if(!m)return false;try{DEK=await unwrap(m.rw,await kek(rec,m.rs));PK=null;gen++;fechado=false;return true}catch(e){return false}},
  async retomar(){if(DEK&&!fechado)return true;let s=null;try{s=sessionStorage.getItem(SK)}catch(e){}if(!s||!meta())return false;
    try{DEK=await crypto.subtle.importKey('raw',ub64(s),{name:'AES-GCM'},true,['encrypt','decrypt']);gen++;fechado=false;return true}catch(e){return false}},
  fechar(){const g=gen;fechado=true;try{sessionStorage.removeItem(SK)}catch(e){}enfila(()=>{if(g===gen){DEK=null;PK=null}})},
  async chaveNuvem(){const m=meta();if(!m||!DEK)return null;const fp=b64(await crypto.subtle.digest('SHA-256',await crypto.subtle.exportKey('raw',DEK))).slice(0,22);return{rs:m.rs,rw:m.rw,it:m.it||IT,fp}},
  // junta este aparelho ao cofre da nuvem (outro aparelho): passa a usar a chave da nuvem
  async adotar(c,rec){if(!PK)throw new Error('Volta a entrar com o PIN e repete.');const k=await unwrap(c.rw,await kek(rec,c.rs));
    const m=meta();m.pw=await wrap(k,PK);m.rs=c.rs;m.rw=c.rw;const old=DEK;DEK=k;setMeta(m);await guardarSessao();gen++;return old},
  // v46: novo código de recuperação num aparelho já ligado (a chave dos dados não muda; só o “cadeado” do código)
  async novoRec(rec){if(!DEK)throw new Error('cofre fechado');const m=meta();if(!m)throw new Error('sem cofre');const rs=b64(rnd(16));m.rs=rs;m.rw=await wrap(DEK,await kek(rec,rs));setMeta(m);return true},
  enc,dec,kvGet,kvSet,b64,ub64,
  async chaveDeCopia(c,rec){return unwrap(c.rw,await kek(rec,c.rs))},
  async encB(buf){if(!DEK)throw new Error('cofre fechado');const iv=rnd(12),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},DEK,buf);const o=new Uint8Array(12+ct.byteLength);o.set(iv);o.set(new Uint8Array(ct),12);return o},
  async decB(u,key){const k=key||DEK;if(!k)throw new Error('cofre fechado');return crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},k,u.slice(12))},
  async lerLista(){const s=await kvGet('lista');return s?(await dec(s))||[]:[]},
  guardarLista(a){const c=JSON.parse(JSON.stringify(a));resumo(c);return enfila(async()=>{if(!DEK)return false;await kvSet('lista',await enc(c));return true})},
  async ler(k){const s=await kvGet(k);try{return s?await dec(s):null}catch(e){return null}},
  gravar(k,o){return enfila(async()=>{if(!DEK)return false;await kvSet(k,o==null?null:await enc(o));return true})},
  resumo(){try{return JSON.parse(localStorage.getItem(RK)||'null')}catch(e){return null}},
  espera:()=>fila
 };
 window.__lpV=V;
})();
