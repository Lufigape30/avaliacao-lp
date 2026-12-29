// Corre a função supabase/functions/agenda-lp em Node, com a base de dados e o Google simulados. Usado por tests/teste_agenda_dois.py
import http from 'node:http';import fs from 'node:fs';
const js=fs.readFileSync(process.argv[2],'utf8'),porta=+process.argv[3];
const DB={agenda_google:[{owner:'u1',refresh:'rt'}],agenda_par:[],agenda_par_tok:[]},EV={primary:{},'fam@g':{}},LOG=[];globalThis.__x={DB,EV,LOG};
const J=(o,s=200)=>new Response(s===204?null:JSON.stringify(o),{status:s});
globalThis.fetch=async(u,o={})=>{u=new URL(u);const m=o.method||'GET',b=typeof o.body==='string'&&o.body.startsWith('{')||typeof o.body==='string'&&o.body.startsWith('[')?JSON.parse(o.body):null;
  if(u.pathname==='/auth/v1/user')return o.headers.Authorization==='Bearer luis'?J({id:'u1',email:'luis.garraio@gmail.com'}):o.headers.Authorization==='Bearer outro'?J({id:'u2',email:'x@y.z'}):J({},401);
  if(u.pathname==='/rest/v1/rpc/agenda_par_usa'){const t=DB.agenda_par_tok.find(t=>t.h===b.p&&t.tipo==='convite'&&t.usos<3&&Date.parse(t.expira)>Date.now());if(t)t.usos++;return J(t?t.owner:null)}
  if(u.pathname.startsWith('/rest/v1/')){const T=u.pathname.slice(9),f=r=>[...u.searchParams].every(([k,v])=>['select','order','on_conflict'].includes(k)||String(r[k])===v.replace(/^eq\./,''));if(m==='GET')return J((DB[T]||[]).filter(f));if(m==='POST'){for(const r of b){if(u.searchParams.get('on_conflict'))DB[T]=DB[T].filter(z=>z.owner!==r.owner);DB[T].push({usos:0,criado:new Date().toISOString(),...r})}return J(null,201)}if(m==='PATCH'){DB[T].filter(f).forEach(r=>Object.assign(r,b));return J(null,204)}DB[T]=DB[T].filter(r=>!f(r));return J(null,204)}
  if(u.hostname==='oauth2.googleapis.com')return J({access_token:'at',expires_in:3600});
  if(u.hostname==='www.googleapis.com'){const p=u.pathname.split('/calendars/')[1].split('/'),c=decodeURIComponent(p[0]),K=EV[c],i=p[2];LOG.push([m,c,b]);if(!K)return J({},404);const lim=e=>{for(const k of['start','end'])e[k]=Object.fromEntries(Object.entries(e[k]).filter(z=>z[1]).map(([a,v])=>[a,a==='dateTime'&&!/Z$/.test(v)?v+'Z':v]));return e};
    if(m==='GET'){const a=u.searchParams.get('timeMin').slice(0,10),z=u.searchParams.get('timeMax').slice(0,10);return J({items:Object.values(K).filter(e=>(e.start.dateTime||e.start.date).slice(0,10)<z&&(e.end.dateTime||e.end.date).slice(0,10)>=a)})}
    if(m==='POST'){if(K[b.id])return J({},409);K[b.id]=lim({status:'confirmed',...b});return J(K[b.id])}if(!K[i])return J({},404);if(m==='DELETE'){delete K[i];return J(null,204)}Object.assign(K[i],b);lim(K[i]);return J(K[i])}
  return J({},500)};
let fn;globalThis.Deno={env:{get:k=>({SUPABASE_URL:'http://sb',SUPABASE_SERVICE_ROLE_KEY:'srv',SUPABASE_ANON_KEY:'anon',GOOGLE_CLIENT_ID:'a',GOOGLE_CLIENT_SECRET:'b'})[k]},serve:f=>fn=f};
await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
http.createServer(async(q,r)=>{let c=[];for await(const x of q)c.push(x);c=Buffer.concat(c).toString();if(q.url==='/__x'){if(c)new Function('x',c)(globalThis.__x);r.setHeader('content-type','application/json');r.end(JSON.stringify(globalThis.__x));return}const s=await fn(new Request('http://f/',{method:q.method,headers:q.headers,...(q.method==='POST'?{body:c}:{})}));r.writeHead(s.status,Object.fromEntries(s.headers));r.end(await s.text())}).listen(porta,()=>console.log('pronto'));
