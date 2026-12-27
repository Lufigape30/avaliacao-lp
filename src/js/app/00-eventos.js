/* v45: avisos entre módulos. Em vez de cada funcionalidade “embrulhar” funções de outras, ouve um aviso:
   LP.on('registo:antes', x=>…)  antes de abrir uma avaliação no formulário (preparar estado)
   LP.on('registo:aberto', x=>…) depois de a abrir (preencher campos próprios, repor ecrãs)
   Cada ouvinte corre isolado: se um falhar, os outros e a app continuam. */
const LP={_h:{},on(n,f){(this._h[n]=this._h[n]||[]).push(f)},emit(n,...a){for(const f of this._h[n]||[])try{f(...a)}catch(e){if(self.reportError)reportError(e);else setTimeout(()=>{throw e})}}};
