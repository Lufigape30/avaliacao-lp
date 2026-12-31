"""Ícones da Avaliação física LP (escuro) e da app do cliente (claro). Mesmo traço único do L e do P da Agenda:
aqui o aro do P é a fita métrica e o ponto é a medida. Correr quando o desenho mudar; os PNG ficam em assets/."""
import math,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from icone_agenda import pontos,mix,hx,tira
T={'av':dict(st=[(0,'#7d5a22'),(.25,'#b98b43'),(.5,'#e2c27d'),(.78,'#f7e6bd'),(1,'#fff8e8')],bg=['#2a2620','#15130f','#0a0908'],luz='#e7ce97',lo=.26,tq='#3a2c12',pt='#ffffff',halo='#ffe9b8',gl=.42,ho=.75,borda='#fff',bo=.12),
   'cl':dict(st=[(0,'#5f4518'),(.3,'#8a6728'),(.6,'#b88c40'),(1,'#d9b466')],bg=['#fffdf8','#f6eee0','#e8dcc6'],luz='#ffffff',lo=.8,tq='#fff6e2',pt='#226b43',halo='#226b43',gl=.16,ho=.28,borda='#7d5f28',bo=.16)}
def svg(tam,tema,modo='any',w=48):
    t=T[tema]
    def cor(u):
        for (a,c),(b,d) in zip(t['st'],t['st'][1:]):
            if u<=b:return '#%02x%02x%02x'%mix(hx(c),hx(d),(u-a)/(b-a))
        return t['st'][-1][1]
    cx,cy,r=284,204,102;P=pontos(cx,cy,r,182,412,350,50,284);N=len(P)
    s=''.join(f'<path d="M{P[i][0]:.2f} {P[i][1]:.2f}L{P[min(N-1,i+3)][0]:.2f} {P[min(N-1,i+3)][1]:.2f}" stroke="{cor(i/(N-1))}"/>' for i in range(0,N-1,2))
    # traços da fita: um comprido em cada três, na orla de fora
    q=''
    for j in range(13):
        a=math.radians(14+j*18.5);L=(20 if j%3==0 else 12);o=r+w/2-5
        q+=f'<path d="M{cx-o*math.cos(a):.1f} {cy-o*math.sin(a):.1f}L{cx-(o-L)*math.cos(a):.1f} {cy-(o-L)*math.sin(a):.1f}"/>'
    h=P[-1];R=116 if modo=='any' else 0;k=1.17 if modo!='mask' else .92
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="{tam}" height="{tam}"><defs>
<linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{t['bg'][0]}"/><stop offset=".5" stop-color="{t['bg'][1]}"/><stop offset="1" stop-color="{t['bg'][2]}"/></linearGradient>
<radialGradient id="g" cx=".55" cy=".4" r=".55"><stop offset="0" stop-color="{t['luz']}" stop-opacity="{t['lo']}"/><stop offset="1" stop-color="{t['luz']}" stop-opacity="0"/></radialGradient>
<filter id="bl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="18"/></filter><filter id="b2" x="-300%" y="-300%" width="700%" height="700%"><feGaussianBlur stdDeviation="14"/></filter><clipPath id="c"><rect width="512" height="512" rx="{R}"/></clipPath></defs>
<g clip-path="url(#c)"><rect width="512" height="512" fill="url(#b)"/><rect width="512" height="512" fill="url(#g)"/>
<g transform="translate({256-256*k} {256-256*k}) scale({k}) translate(-15 4)" fill="none" stroke-linecap="round"><g stroke-width="{w}"><g filter="url(#bl)" opacity="{t['gl']}">{s}</g>{s}</g><g stroke="{t['tq']}" stroke-width="5.5" stroke-opacity=".8">{q}</g>
<circle cx="{h[0]}" cy="{h[1]}" r="{w*.75}" fill="{t['halo']}" filter="url(#b2)" opacity="{t['ho']}"/><circle cx="{h[0]}" cy="{h[1]}" r="{w*.6}" fill="{t['pt']}"/></g><rect x="1.5" y="1.5" width="509" height="509" rx="{max(0,R-1.5)}" fill="none" stroke="{t['borda']}" stroke-opacity="{t['bo'] if modo=='any' else 0}" stroke-width="3"/></g></svg>'''
if __name__=='__main__':
    A=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'assets','')
    tira([x for n,t in (('avaliacao','av'),('cliente','cl')) for x in ((A+n+'512.png',svg(512,t),512),(A+n+'-maskable512.png',svg(512,t,'mask'),512),(A+n+'-apple180.png',svg(180,t,'cheio'),180))])
