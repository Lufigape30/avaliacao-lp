"""Gera os dados do corpo 3D do estúdio corporal (src/js/app/52a-v65-corpo3d-dados.js) a partir do MakeHuman.
Fonte: malha base, alvos de género e pesos do esqueleto do MakeHuman (github.com/makehumancommunity/makehuman),
publicados em CC0 (domínio público). Só usamos dados (malha, alvos, pesos); nenhum código do MakeHuman (AGPL).
Uso: python3 tools/corpo3d.py <pasta do repositório makehuman>
O que faz:
  1. malha do corpo + olhos; homem e mulher = base + média dos alvos jovens (africano, asiático, caucasiano), como no MakeHuman
  2. braços baixados para ~17° do tronco (posição mais natural para medir), com os pesos do esqueleto
  3. pesos por parte (tronco, cabeça, braços, pernas) para deformar com transições suaves nas articulações
  4. alturas dos pontos de medida (peito, cintura, anca, coxa média, gémeo, braço) e o perímetro de fita (envolvente
     convexa) da malha base nesses pontos, para a app calcular o fator de cada zona e acertar o perímetro exato
  5. empacota em binário comprimido (gzip + base64)"""
import sys,os,json,gzip,base64,math
import numpy as np
D=sys.argv[1] if len(sys.argv)>1 else '/home/claude/ext/mh'
MH=os.path.join(D,'makehuman','data')
RAIZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# ---------- malha ----------
V=[];F=[];FG=[];g=None
for l in open(os.path.join(MH,'3dobjs','base.obj')):
    if l.startswith('v '):V.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('g '):g=l.split()[1]
    elif l.startswith('f '):F.append([int(x.split('/')[0])-1 for x in l.split()[1:]]);FG.append(g)
V=np.array(V)
QUAD=[f for f,gg in zip(F,FG) if gg in('body','helper-l-eye','helper-r-eye')]
JOINT={}
for f,gg in zip(F,FG):
    if gg.startswith('joint-'):JOINT.setdefault(gg,set()).update(f)
used=sorted(set(i for f in QUAD for i in f));remap={o:n for n,o in enumerate(used)};N=len(used)
TRI=[];[TRI.extend([[remap[f[0]],remap[f[1]],remap[f[2]]],[remap[f[0]],remap[f[2]],remap[f[3]]]]) if len(f)==4 else TRI.append([remap[i] for i in f]) for f in QUAD]
TRI=np.array(TRI,dtype=np.int64)
def alvo(nome):
    d=np.zeros_like(V)
    for l in open(os.path.join(MH,'targets','macrodetails',nome)):
        if l.startswith('#') or not l.strip():continue
        a=l.split();d[int(a[0])]=[float(x) for x in a[1:4]]
    return d
SEXO={s:V+sum(alvo(f'{r}-{s}-young.target') for r in('african','asian','caucasian'))/3 for s in('male','female')}
# ---------- pesos por parte ----------
W=json.load(open(os.path.join(MH,'rigs','default_weights.mhw')))['weights']
PARTES=['tronco','cabeca','bracoE','bracoD','pernaE','pernaD']
def parte(b):
    lado='E' if b.endswith('.L') else 'D'
    if any(b.startswith(p) for p in('upperleg','lowerleg','foot','toe')):return 'perna'+lado
    if any(b.startswith(p) for p in('upperarm','lowerarm','wrist','metacarpal','finger')):return 'braco'+lado
    if any(b.startswith(p) for p in('head','jaw','eye','oculi','oris','levator','risorius','orbicularis','special','tongue')):return 'cabeca'
    return 'tronco'
PW=np.zeros((V.shape[0],6));POSE={'E':np.zeros(V.shape[0]),'D':np.zeros(V.shape[0])}
ANTE={'E':np.zeros(V.shape[0]),'D':np.zeros(V.shape[0])}
for b,L in W.items():
    k=PARTES.index(parte(b))
    for i,w in L:
        PW[i,k]+=w
        if k in(2,3):POSE['E' if k==2 else 'D'][i]+=w
        if k in(2,3) and not b.startswith('upperarm'):ANTE['E' if k==2 else 'D'][i]+=w
        elif b.startswith('shoulder01'):POSE['E' if b.endswith('.L') else 'D'][i]+=.5*w
s=PW.sum(1);s[s==0]=1;PW=PW/s[:,None]
# olhos sem pesos -> cabeça
for i in range(V.shape[0]):
    if PW[i].sum()==0:PW[i,1]=1
def jc(P,nome):return P[sorted(JOINT[nome])].mean(0)
def prepara(P):
    P=P.copy()
    # braços: baixar para ~17° do tronco, a rodar à volta do ombro no plano frontal
    for lado,sx in(('E','l'),('D','r')):
        o=jc(P,f'joint-{sx}-shoulder');w=jc(P,f'joint-{sx}-hand')
        ang=math.atan2(abs(w[0]-o[0]),o[1]-w[1]);rot=(ang-math.radians(17))*(1 if w[0]>o[0] else -1)
        k=POSE[lado][:,None].clip(0,1);d=P-o;c,s_=math.cos(rot*1),math.sin(rot*1)
        # rotação de -rot (aproxima o braço do corpo) ponderada pelo peso do braço
        a=-rot*POSE[lado];ca=np.cos(a);sa=np.sin(a)
        nx=o[0]+d[:,0]*ca-d[:,1]*sa;ny=o[1]+d[:,0]*sa+d[:,1]*ca
        P[:,0]=nx;P[:,1]=ny
        # cotovelo: esticar o antebraço quase em linha com o braço (fica ~6° de flexão natural)
        e=jc(P,f'joint-{sx}-elbow');h=jc(P,f'joint-{sx}-hand');u1=(e-o)/np.linalg.norm(e-o);u2=(h-e)/np.linalg.norm(h-e)
        ang2=math.acos(max(-1,min(1,float(u1@u2))));ax_=np.cross(u2,u1);
        if np.linalg.norm(ax_)>1e-6 and ang2>math.radians(6):
            ax_/=np.linalg.norm(ax_);th=(ang2-math.radians(6))*ANTE[lado].clip(0,1);d=P-e;ct=np.cos(th)[:,None];st=np.sin(th)[:,None]
            P=e+d*ct+np.cross(ax_,d)*st+ax_*(d@ax_)[:,None]*(1-ct)
    return P
def hull(pts):
    pts=sorted(set(map(tuple,np.round(pts,4))))
    if len(pts)<3:return pts
    cr=lambda o,a,b:(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])
    lo=[];up=[]
    for p in pts:
        while len(lo)>=2 and cr(lo[-2],lo[-1],p)<=0:lo.pop()
        lo.append(p)
    for p in reversed(pts):
        while len(up)>=2 and cr(up[-2],up[-1],p)<=0:up.pop()
        up.append(p)
    return lo[:-1]+up[:-1]
def perim(h):return sum(math.dist(h[i],h[(i+1)%len(h)]) for i in range(len(h))) if len(h)>2 else 0
def fatia(P,tris,o,n):
    """interseção dos triângulos com o plano (ponto o, normal n): pontos 3D e índices dos triângulos que cortam"""
    d=(P-o)@n;T=[];pts=[]
    for ti in tris:
        a,b,c=TRI[ti];da,db,dc=d[a],d[b],d[c]
        if min(da,db,dc)>0 or max(da,db,dc)<0:continue
        T.append(int(ti))
        for x,y,dx,dy in((a,b,da,db),(b,c,db,dc),(c,a,dc,da)):
            if (dx<=0)!=(dy<=0):t=dx/(dx-dy);pts.append(P[x]+(P[y]-P[x])*t)
    return np.array(pts),T
def base2(n):
    n=n/np.linalg.norm(n);u=np.cross(n,[0,0,1.]);
    if np.linalg.norm(u)<1e-6:u=np.array([1.,0,0])
    u/=np.linalg.norm(u);v=np.cross(n,u);return u,v
OUT={}
for sexo,P0 in SEXO.items():
    P=prepara(P0)[used]*10  # dm -> cm
    P[:,1]-=P[:,1].min();H=float(P[:,1].max())
    pw=PW[used];dom=pw.argmax(1);tdom=np.array([np.bincount(dom[t],minlength=6).argmax() for t in TRI])
    J=lambda nome:(prepara(P0)[sorted(JOINT[nome])].mean(0)*10-[0,prepara(P0)[used][:,1].min()*10,0])
    joelho=J('joint-l-knee')[1];tornoz=J('joint-l-ankle')[1];virilha=J('joint-l-upper-leg')[1]
    semB=np.where((tdom!=2)&(tdom!=3)&(tdom!=1))[0]  # sem braços nem cabeça
    tronco=np.where(tdom==0)[0];perna=np.where(tdom==4)[0];braco=np.where(tdom==2)[0]
    def perY(tris,y):pts,T=fatia(P,tris,np.array([0,y,0.]),np.array([0,1.,0]));return perim(hull(pts[:,[0,2]])) if len(pts) else 0,T
    # virilha real: ponto mais alto entre as pernas
    inner=P[(np.abs(P[:,0])<1.2)&(P[:,1]<H*.55)&(dom!=0)];crotch=float(inner[:,1].max()) if len(inner) else virilha
    ys=np.arange(crotch+1,crotch+.16*H,.5);anca=max(ys,key=lambda y:perY(semB,y)[0])
    # peito: à altura do ponto mais à frente do tronco (mamilo / ápice do peito), como se mede com a fita
    q=P[(dom==0)&(P[:,1]>.66*H)&(P[:,1]<.76*H)&(np.abs(P[:,0])>2)];peito=float(q[q[:,2].argmax(),1])
    ys=np.arange(anca+.05*H,peito-.05*H,.5);cint=min(ys,key=lambda y:perY(tronco,y)[0])
    coxa=(crotch+joelho)/2;ys=np.arange(tornoz+3,joelho-2,.5);gem=max(ys,key=lambda y:perY(perna,y)[0])
    E={}
    for k,y,tr in(('anca',anca,semB),('cintura',cint,tronco),('peito',peito,tronco),('coxa',coxa,perna),('gemeo',gem,perna)):
        p,T=perY(tr,y);E[k]={'o':[0,round(float(y),3),0],'n':[0,1,0],'P':round(p,3),'T':T}
    # braço: a meio entre o ombro e o cotovelo, plano perpendicular ao úmero
    o=J('joint-l-shoulder');c=J('joint-l-elbow');m=(o+c)/2;n=(c-o)/np.linalg.norm(c-o)
    pts,T=fatia(P,braco,m,n);u,v=base2(n);pr=np.stack([(pts-m)@u,(pts-m)@v],1);E['braco']={'o':[round(float(x),3) for x in m],'n':[round(float(x),5) for x in n],'P':round(perim(hull(pr)),3),'T':T}
    # eixos das partes para a deformação radial
    def linha(sel,eixo,ini,fim,passo=1.):
        L=[]
        for s0 in np.arange(ini,fim+passo,passo):
            q=sel[np.abs(sel[:,eixo]-s0)<passo*.75]
            if len(q)<4:continue
            L.append([round(float(s0),2)]+[round(float((q[:,k].min()+q[:,k].max())/2),3) for k in range(3) if k!=eixo])
        return L
    PT=P[dom==0];PL=P[(dom==4)&(pw[:,4]>.8)]
    ax={'tronco':linha(PT,1,0,H),'perna':linha(PL,1,0,crotch+.08*H)}
    # braço: coordenada ao longo do eixo ombro -> pulso
    w=J('joint-l-hand');n2=(w-o)/np.linalg.norm(w-o);PA=P[(dom==2)&(pw[:,2]>.8)];t=(PA-o)@n2
    L=[]
    for s0 in np.arange(-6,float(t.max())+1,1.):
        q=PA[np.abs(t-s0)<.75]
        if len(q)<4:continue
        cc=(q.min(0)+q.max(0))/2;cc=cc-((cc-o)@n2-s0)*n2;L.append([round(float(s0),2)]+[round(float(x),3) for x in cc])
    ax['braco']=L;ax['bracoO']=[round(float(x),3) for x in o];ax['bracoN']=[round(float(x),5) for x in n2]
    ax['cotovelo']=round(float((c-o)@n2),2);ax['pulso']=round(float((w-o)@n2),2)
    # roupa de treino (calções; na mulher também top) para a figura ficar sóbria
    roupa=np.zeros(N)
    y=P[:,1];pl=(dom==4)|(dom==5)|(dom==0)
    roupa[pl&(y>crotch-.085*H)&(y<anca+.045*H)]=1
    if sexo=='female':roupa[(dom==0)&(y>peito-.055*H)&(y<peito+.05*H)]=1
    OUT[sexo]={'H':round(H,3),'E':E,'ax':ax,'y':{'virilha':round(crotch,2),'anca':round(float(anca),2),'cintura':round(float(cint),2),'peito':round(float(peito),2),'coxa':round(float(coxa),2),'gemeo':round(float(gem),2),'joelho':round(float(joelho),2),'tornozelo':round(float(tornoz),2)},
     'P':P,'roupa':roupa}
    print(sexo,'H',round(H,1),{k:(v['o'][1] if k!='braco' else 'braço',round(v['P'],1),len(v['T'])) for k,v in E.items()})
# ---------- empacotar ----------
Q=20.0  # 1/20 cm = 0,5 mm
def planos(a):v=np.ascontiguousarray(a.astype('<i2')).view(np.uint8).reshape(-1,2);return v[:,0].tobytes()+v[:,1].tobytes()
pm=np.round(OUT['male']['P']*Q).astype(np.int32);pf=np.round(OUT['female']['P']*Q).astype(np.int32)
pesos=np.round(PW[used]*255).astype(np.uint8)
roupa=np.concatenate([OUT[s]['roupa'].astype(np.uint8) for s in('male','female')])
# compacto: colunas x,y,z; mulher como diferença do homem; índices em diferenças; bytes baixos e altos separados
blob=planos(pm.T.ravel())+planos((pf-pm).T.ravel())+pesos.tobytes()+roupa.tobytes()+planos(np.diff(TRI.ravel(),prepend=0))
z=base64.b64encode(gzip.compress(blob,9,mtime=0)).decode()
meta={'N':N,'T':len(TRI),'Q':Q,'partes':PARTES,'m':{k:v for k,v in OUT['male'].items() if k not in('P','roupa')},'f':{k:v for k,v in OUT['female'].items() if k not in('P','roupa')}}
js=('/* v65: corpo 3D do estúdio corporal. Malha, alvos de género e pesos do MakeHuman (CC0, domínio público,\n'
    '   github.com/makehumancommunity/makehuman). Gerado por tools/corpo3d.py; não editar à mão. */\n'
    f'const EC3D_META={json.dumps(meta,separators=(",",":"))};\nconst EC3D_BIN="{z}";\n')
out=os.path.join(RAIZ,'src','js','app','52a-v65-corpo3d-dados.js');open(out,'w',encoding='utf-8').write(js)
print('ok',out,len(js)//1024,'KB','vértices',N,'triângulos',len(TRI))
