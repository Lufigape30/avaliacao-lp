/* cópia de segurança (compatível com a app do tablet) */
async function copiaBlob(){const fotos={};
  for(const x of LIST)for(const id of Object.values(x.fotos||{})){if(!fotos[id]){const d=await fotoData(id);if(d)fotos[id]=d}}
  const V=window.__lpV,base={app:'avaliacao-lp',versao:1,criado:new Date().toISOString(),avaliacoes:LIST,fotos};
  const blob=new Blob([JSON.stringify(V&&V.aberto()?{app:'avaliacao-lp',versao:2,cifrado:true,criado:base.criado,n:LIST.length,chave:await V.chaveNuvem(),dados:await V.enc(base)}:base)],{type:'application/json'});
  return {blob,n:LIST.length,nf:Object.keys(fotos).length,nome:`Copia_Avaliacoes_LP_${today()}.json`}}
$('bBak').addEventListener('click',async()=>{
  const dl=await window.claude?.use?.('downloads');if(!dl){say('Neste ecrã não é possível descarregar ficheiros.');return}
  say('A preparar a cópia…');const c=await copiaBlob();
  try{await dl.save({filename:c.nome,data:c.blob});try{localStorage.setItem('lp-bak-ult',String(Date.now()))}catch(e){}try{bakUI()}catch(e){}say(`Cópia com ${c.n} avaliação(ões) e ${c.nf} foto(s) guardada.`)}
  catch(e){say(e&&e.code==='declined'?'Cópia cancelada.':'Não foi possível guardar a cópia.')}});
$('fBak').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  let j;try{j=JSON.parse(await f.text());if(j.app!=='avaliacao-lp')throw 0;if(j.cifrado){j=await abrirCopia(j);if(!j)return}if(!Array.isArray(j.avaliacoes))throw 0}catch(err){say('Este ficheiro não é uma cópia de segurança da app.');return}
  acesso('Repôs cópia de segurança');
  say('A repor a cópia…');const as=await window.claude?.use?.('assets'),map={};let semFoto=0;
  for(const [id,du] of Object.entries(j.fotos||{})){if(!as){semFoto++;continue}try{const b=await (await fetch(du)).blob();map[id]=(await as.upload(b,{type:b.type||'image/jpeg'})).id}catch(err){semFoto++}}
  const m=new Map(LIST.map(x=>[docId(x),x]));let n=0,u=0;
  for(const x of j.avaliacoes){if(x.fotos)x.fotos=Object.fromEntries(Object.entries(x.fotos).filter(([,i])=>map[i]).map(([k,i])=>[k,map[i]]));
    const k=docId(x);if(m.has(k)){if((x.guardado||0)<=(m.get(k).guardado||0))continue;u++}else n++;await gravar(x);m.set(k,x)}
  hist();compare();fotosUI.k='';calc();say(`Cópia reposta: ${n} nova(s), ${u} atualizada(s)${semFoto?`, ${semFoto} foto(s) não repostas`:''}.`)});
