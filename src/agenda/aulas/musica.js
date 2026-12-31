/* Preparador de aulas: música das aulas livres (sem ecrã). Toca uma lista de ficheiros do aparelho com o volume igualado
   entre faixas e baixa-a durante os avisos. Do Spotify guarda-se só a ligação à playlist, que abre na app do Spotify. */
(()=>{
/* ligação partilhada pelo Spotify, em qualquer dos formatos; devolve um endereço limpo ou '' */
const spotify=t=>{t=String(t||'').trim();let m=t.match(/spotify:(playlist|album|track):([A-Za-z0-9]{10,40})/)||t.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(playlist|album|track)\/([A-Za-z0-9]{10,40})/i);if(m)return`https://open.spotify.com/${m[1].toLowerCase()}/${m[2]}`;m=t.match(/https:\/\/spotify\.link\/([A-Za-z0-9]{4,40})/i);return m?'https://spotify.link/'+m[1]:''};
/* volume médio sentido, em dB: média dos troços que não são silêncio. Lê a 8 kHz para não encher a memória do tablet */
async function mede(blob){if(blob.size>40e6)return null;try{const C=window.OfflineAudioContext||window.webkitOfflineAudioContext,b=await new C(1,8000,8000).decodeAudioData(await blob.arrayBuffer()),d=b.getChannelData(0),B=[];for(let i=0;i+3200<=d.length;i+=3200){let s=0;for(let j=i;j<i+3200;j++)s+=d[j]*d[j];B.push(s/3200)}if(!B.length)return null;const mx=Math.max(...B),L=B.filter(x=>x>mx*1e-3);const q=L.reduce((a,x)=>a+x,0)/L.length;return q>0?Math.round(100*Math.log10(q))/10:null}catch(e){return null}}
/* só se baixa, nunca se sobe, para não distorcer; uma faixa muito baixinha não arrasta as outras */
const ganho=(F,f)=>{const D=F.map(z=>z.db).filter(z=>typeof z==='number').sort((a,b)=>a-b);if(!D.length||typeof f.db!=='number')return 1;return Math.max(.3,Math.min(1,10**((D[Math.floor(D.length*.25)]-f.db)/20)))};
/* leitor: L = faixas prontas, busca(f) = ficheiro. bate() corre a cada 100 ms e leva o volume ao sítio, sem saltos */
function leitor({L,busca,vol=1,i=0,muda=()=>{}}){let a=null,url='',tok=0,dk=0,falhas=0;const z={L,i:Math.min(i,L.length-1),on:false,vol,get t(){return a?a.currentTime:0},get nome(){return L[z.i]?L[z.i].n:''},
  async faixa(k,t=0){const q=++tok;z.i=(k+L.length)%L.length;z.para();let b=null;try{b=await busca(L[z.i])}catch(e){}if(q!==tok)return;if(!b){if(++falhas<L.length)return z.faixa(z.i+1);z.on=false;muda();return}url=URL.createObjectURL(b);a=new Audio(url);a.volume=0;if(t)a.currentTime=t;a.onended=()=>q===tok&&z.faixa(z.i+1);a.onerror=()=>{if(q===tok&&++falhas<L.length)z.faixa(z.i+1)};a.onplaying=()=>{falhas=0};if(z.on)try{await a.play()}catch(e){if(q===tok&&e.name==='NotAllowedError')z.on=false}muda()},
  para(){if(a){a.onended=a.onerror=null;a.pause();a=null}if(url){URL.revokeObjectURL(url);url=''}},
  async toca(t=0){z.on=true;if(a)try{await a.play()}catch(e){z.on=false}else await z.faixa(z.i,t);muda()},pausa(){z.on=false;muda()},
  baixa(ms){dk=Math.max(dk,Date.now()+ms)},
  bate(fundo){if(!a)return;const v=z.on?Math.min(1,z.vol*ganho(L,L[z.i])*(fundo?.35:Date.now()<dk?.3:1)):0,d=v-a.volume;a.volume=Math.max(0,Math.min(1,Math.abs(d)<.012?v:a.volume+d*(d<0?.5:.18)));if(!z.on&&a.volume<.02&&!a.paused)a.pause()},
  get som(){return a?a.volume:0},get anda(){return !!a&&!a.paused},fim(){tok++;z.on=false;z.para()}};return z}
window.AG_MUSICA={spotify,mede,ganho,leitor};
})();
