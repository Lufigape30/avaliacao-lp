"""Monta a app a partir de src/ (módulos) num único ficheiro HTML.
Uso: python3 tools/montar.py  ->  dist/avaliacao-lp.html (versão claude.ai, igual byte a byte à original)"""
import os,re,sys
RAIZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC=os.path.join(RAIZ,'src')
def inclui(m):
    rel=m.group(1);p=os.path.join(SRC,rel)
    if rel.endswith('ORDEM.txt'):
        base=os.path.dirname(p)
        return ''.join(open(os.path.join(base,f),encoding='utf-8').read() for f in open(p,encoding='utf-8').read().split() if f)
    return open(p,encoding='utf-8').read()
def montar():
    s=open(os.path.join(SRC,'index.html'),encoding='utf-8').read()
    return re.sub(r'<!--@inclui ([^>]+?)-->',inclui,s)
if __name__=='__main__':
    os.makedirs(os.path.join(RAIZ,'dist'),exist_ok=True)
    out=os.path.join(RAIZ,'dist','avaliacao-lp.html')
    open(out,'w',encoding='utf-8').write(montar());print('ok',out,os.path.getsize(out))
