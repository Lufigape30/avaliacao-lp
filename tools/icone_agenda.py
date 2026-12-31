"""Desenha o ícone da Agenda LP: um só traço faz o L e o P; o aro do P é o dia, o ponto de luz é o agora.
Correr quando o desenho mudar; os PNG ficam em assets/."""
import os
import math,sys
from playwright.sync_api import sync_playwright
def mix(a,b,t):return tuple(round(a[i]+(b[i]-a[i])*t) for i in range(3))
hx=lambda h:tuple(int(h[i:i+2],16) for i in(1,3,5))
ST=[(0,'#2f8f78'),(.22,'#58b795'),(.45,'#e3c98f'),(.68,'#f0b35a'),(1,'#f0704e')]
def cor(t):
    for (a,c),(b,d) in zip(ST,ST[1:]):
        if t<=b:return '#%02x%02x%02x'%mix(hx(c),hx(d),(t-a)/(b-a))
def pontos(cx,cy,r,x,yb,xf,rc,fim):
    P=[];n=lambda a,b:max(2,int(math.hypot(b[0]-a[0],b[1]-a[1])/2))
    def l(a,b):
        k=n(a,b);P.extend((a[0]+(b[0]-a[0])*i/k,a[1]+(b[1]-a[1])*i/k) for i in range(k))
    l((xf,yb),(x+rc,yb))
    P.extend((x+rc-rc*math.sin(u),yb-rc+rc*math.cos(u)) for u in[i/40*math.pi/2 for i in range(40)])
    l((x,yb-rc),(x,cy))
    P.extend((cx-r*math.cos(u),cy-r*math.sin(u)) for u in[i/260*math.radians(fim) for i in range(261)])
    return P
def svg(tam,modo='any',w=46):
    # w: espessura; modo any (cantos redondos), cheio (sem cantos)
    P=pontos(284,204,102,182,412,350,50,284);N=len(P)
    s=''.join(f'<path d="M{P[i][0]:.2f} {P[i][1]:.2f}L{P[min(N-1,i+3)][0]:.2f} {P[min(N-1,i+3)][1]:.2f}" stroke="{cor(i/(N-1))}"/>' for i in range(0,N-1,2))
    f=P[0];h=P[-1];R=116 if modo=='any' else 0;k=1.17 if modo!="mask" else .92
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="{tam}" height="{tam}"><defs>
<linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#232a33"/><stop offset=".5" stop-color="#12141a"/><stop offset="1" stop-color="#08080b"/></linearGradient>
<radialGradient id="g1" cx="{286/512}" cy="{214/512}" r=".52"><stop offset="0" stop-color="#e9b45f" stop-opacity=".30"/><stop offset="1" stop-color="#e9b45f" stop-opacity="0"/></radialGradient>
<radialGradient id="g2" cx=".3" cy=".95" r=".55"><stop offset="0" stop-color="#3fa68a" stop-opacity=".34"/><stop offset="1" stop-color="#3fa68a" stop-opacity="0"/></radialGradient>
<filter id="bl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="20"/></filter><filter id="b2" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="16"/></filter><clipPath id="c"><rect width="512" height="512" rx="{R}"/></clipPath></defs>
<g clip-path="url(#c)"><rect width="512" height="512" fill="url(#b)"/><rect width="512" height="512" fill="url(#g1)"/><rect width="512" height="512" fill="url(#g2)"/>
<g transform="translate({256-256*k} {256-256*k}) scale({k}) translate(-15 4)"><g fill="none" stroke-width="{w}" stroke-linecap="round"><g filter="url(#bl)" opacity=".5">{s}</g><circle cx="284" cy="204" r="102" stroke="#fff" stroke-opacity=".07"/>{s}</g>
<circle cx="{h[0]}" cy="{h[1]}" r="{w*.72}" fill="#fff0c9" filter="url(#b2)" opacity=".9"/><circle cx="{h[0]}" cy="{h[1]}" r="{w*.60}" fill="#fffaf0"/></g><rect x="1.5" y="1.5" width="509" height="509" rx="{max(0,R-1.5)}" fill="none" stroke="#fff" stroke-opacity="{.13 if modo=="any" else 0}" stroke-width="3"/></g></svg>'''
def tira(L):
    with sync_playwright() as p:
        b=p.chromium.launch()
        for n,s,t in L:
            g=b.new_page(viewport={'width':t,'height':t});g.set_content(f'<style>*{{margin:0}}svg{{display:block}}</style>{s}');g.screenshot(path=n,omit_background=True);g.close()
        b.close()
if __name__=='__main__':
    A=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'assets','')
    tira([(A+'agenda512.png',svg(512),512),(A+'agenda-maskable512.png',svg(512,'mask'),512),(A+'agenda-apple180.png',svg(180,'cheio'),180)])
