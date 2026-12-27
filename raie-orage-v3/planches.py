# Dessine les planches d'effets : aucune image de Blox Fruits n'est utilisee, tout est calcule ici.
import numpy as np, sys
from PIL import Image, ImageDraw, ImageFilter
from concurrent.futures import ProcessPoolExecutor
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def bruit(n,lo,hi,seed):  # bruit lisse periodique, bande de frequences lo..hi
    r=np.random.default_rng(seed); f=np.fft.fftfreq(n)*n; k=np.hypot(*np.meshgrid(f,f))
    s=np.fft.fft2(r.standard_normal((n,n)))*np.exp(-((np.log(k+1e-6)-np.log((lo*hi)**.5))/(np.log(hi/lo)/2+.15))**2)
    v=np.real(np.fft.ifft2(s)); return v/v.std()
def lire(b,x,y):  # lecture bilineaire, coordonnees -1..1 periodiques
    n=b.shape[0]; X=(x*.5+.5)*n; Y=(y*.5+.5)*n; i=np.floor(X).astype(int); j=np.floor(Y).astype(int); u=X-i; v=Y-j; i0,i1,j0,j1=i%n,(i+1)%n,j%n,(j+1)%n
    return (b[j0,i0]*(1-u)+b[j0,i1]*u)*(1-v)+(b[j1,i0]*(1-u)+b[j1,i1]*u)*v
NOIR,NUIT,BLEU,CIEL,BLANC=[np.array(c,float) for c in ((3,3,10),(14,30,130),(28,105,255),(120,214,255),(250,253,255))]
def degrade(h):  # chaleur 0..1 -> couleur, marches nettes comme un dessin
    c=np.zeros(h.shape+(3,))+NOIR
    for a,b,k in ((.20,.24,NUIT),(.33,.40,BLEU),(.52,.62,CIEL),(.70,.80,BLANC)): m=ss(a,b,h)[...,None]; c=c*(1-m)+k*m
    return c
def flou(a,s): return np.asarray(Image.fromarray(np.uint8(np.clip(a,0,1)*255)).filter(ImageFilter.GaussianBlur(s)),float)/255
def finir(rgb,al,chaud,s1,s2,force=.55):  # halo bleu autour des parties chaudes
    g=np.clip(flou(chaud*al,s1)*.6+flou(chaud*al,s2)*.7,0,1)*force
    A=al+(1-al)*g; C=(rgb*al[...,None]+np.array((60,150,255.))*((1-al)*g)[...,None])/np.maximum(A,1e-4)[...,None]
    return np.dstack([C,A*255])
def bord(n): a=np.linspace(-1,1,n); e=ss(1,.86,np.abs(a)); return e[None,:]*e[:,None]
def tourbillons(x,y,V,g):
    for cx,cy,r,s in V:
        dx,dy=x-cx,y-cy; a=s*g*np.exp(-(dx*dx+dy*dy)/(r*r)); c,q=np.cos(a),np.sin(a); x,y=cx+dx*c-dy*q,cy+dx*q+dy*c
    return x,y
def bouffee(arg):  # flamme qui gonfle, s'enroule, noircit et se dechire
    seed,f,N,n=arg; t=f/(N-1); r=np.random.default_rng(seed); M=n*2
    a=np.linspace(-1,1,M); x,y=np.meshgrid(a,-a)
    V=[(r.uniform(-.75,.75),r.uniform(-.7,.8),r.uniform(.10,.21),r.choice((-1,1))*r.uniform(1.6,3.3)) for _ in range(34)]
    b1,b2,b3=bruit(512,2,5,seed),bruit(512,5,13,seed+1),bruit(512,3,8,seed+2)
    o=1-(1-t)**2.6; x,y=tourbillons(x,y,V,.45+.60*t); e=.44+.50*o; X,Y=x/e,(y-.10*t)/e
    R=np.hypot(X,Y*(1.06)); D=.86-R+.21*lire(b1,X*.5,Y*.5-.2*t)+.17*lire(b2,X*.5,Y*.5-.35*t)-(.30+.75*np.clip(1-R,0,1))*ss(.34,1.0,t*.80)*1.25-.42*ss(.55,1.,t*.80)
    H=1.08-.92*np.hypot(X*.95,Y+.30)+.22*lire(b3,X*.5+.3,Y*.5-.4*t)+.10*lire(b2,X*.6,Y*.6)-.66*ss(.22,1.,t)
    al=ss(0,.035,D)*bord(M); H=np.where(D<.10,H*ss(-.05,.12,D)+.10*(1-ss(-.05,.12,D)),H); im=finir(degrade(H),al,ss(.33,.5,H),M*.012,M*.045)
    return Image.fromarray(np.uint8(np.clip(im,0,255)),'RGBA').resize((n,n),Image.LANCZOS)
def langue(arg):  # gerbe de pointes verticales
    seed,f,N,n=arg; t=f/(N-1); r=np.random.default_rng(seed); M=n*2
    a=np.linspace(-1,1,M); x,y=np.meshgrid(a,1-(a+1)/2)   # y : 0 en bas, 1 en haut
    b1,b2,b3=bruit(512,4,9,seed),bruit(512,10,24,seed+1),bruit(512,3,7,seed+2)
    V=[(r.uniform(-.6,.6),r.uniform(.15,.8),r.uniform(.10,.2),r.choice((-1,1))*r.uniform(1.,2.6)) for _ in range(14)]
    o=1-(1-t)**3; x2,y2=tourbillons(x,y,V,.15+.7*t); xs=x2/(1+.55*y2)/(.62+.3*o)
    env=np.clip(1-np.abs(xs)**1.7,0,1); p=.5+.30*lire(b1,xs*.55,y2*.10-.10*t)+.24*lire(b2,xs*.55,y2*.16-.16*t)
    D=env*(.30+.62*np.clip(p,0,1.5))*(.35+.75*o)-y2-.75*ss(.45,1,t)*(.4+.8*(1-y2))+.05*lire(b3,x2,y2-.6*t)
    H=.30+1.15*D+.55*(1-np.abs(xs))*(1-y2)+.12*lire(b2,xs*.55+.2,y2*.2-.5*t)-.85*ss(.2,.95,t)
    al=ss(0,.03,D)*bord(M)*1.0; al[:]=al*ss(0,.02,y+.02)
    im=finir(degrade(H),al,ss(.33,.5,H),M*.012,M*.04); return Image.fromarray(np.uint8(np.clip(im,0,255)),'RGBA').resize((n,n),Image.LANCZOS)
def grille(ims,cols,w,h,rows):
    S=Image.new('RGBA',(cols*w,rows*h))
    for k,i in enumerate(ims): S.paste(i,((k%cols)*w,(k//cols)*h))
    return S
def halo(im,s,c=(50,140,255),k=.9):  # im RGBA net -> + halo
    a=np.asarray(im,float)/255; lum=a[...,3]*np.clip(a[...,2]*1.3-.15,0,1); g=np.clip(flou(lum,s)*.9+flou(lum,s*3.2)*.8,0,1)*k
    A=a[...,3]+(1-a[...,3])*g; C=(a[...,:3]*a[...,3:]+np.array(c)/255*((1-a[...,3])*g)[...,None])/np.maximum(A,1e-4)[...,None]
    return Image.fromarray(np.uint8(np.clip(np.dstack([C,A]),0,1)*255),'RGBA')
def aiguille(d,p,ang,l,w,c,m=.3):  # losange effile
    u=np.array((np.cos(ang),np.sin(ang))); v=np.array((-u[1],u[0])); p=np.array(p,float)
    d.polygon([tuple(p),tuple(p+u*l*m+v*w),tuple(p+u*l),tuple(p+u*l*m-v*w)],fill=c)
def eclats():
    out=[]
    for f in range(4):
        r=np.random.default_rng(5); M=1024; im=Image.new('RGBA',(M,M)); d=ImageDraw.Draw(im); t=f/3
        L=[(r.uniform(0,6.283),r.uniform(.45,1),r.uniform(.5,1),r.random()) for _ in range(74)]
        for a,l,w,q in L[:30]: aiguille(d,(M/2+np.cos(a)*M*.30*t*l,M/2+np.sin(a)*M*.30*t*l),a,M*.47*l*(.6+.4*min(1,t*3))*(1-.55*t),M*.021*w*(1-.6*t)+1.5,(3,3,10,255),.35)
        for coul,e in (((28,105,255,255),1.),((120,214,255,255),.66),((255,255,255,255),.40)):
            for a,l,w,q in L[30:]: s=M*(.03+.33*t*(.5+.5*q)); aiguille(d,(M/2+np.cos(a)*s,M/2+np.sin(a)*s),a,M*.40*l*(.55+.45*min(1,t*3))*(1-.5*t)*(.8+.2*e),(M*.017*w*(1-.55*t)+1.5)*e,coul,.35)
        if f<3:
            R=M*(.15,.12,.05)[f]; P=[(M/2+np.cos(k/40*6.283)*R*(1+.55*(k%2)*r.uniform(.3,1)),M/2+np.sin(k/40*6.283)*R*(1+.55*(k%2)*r.uniform(.3,1))) for k in range(40)]; d.polygon(P,fill=(255,255,255,255))
        out.append(halo(im,9).resize((512,512),Image.LANCZOS))
    return grille(out,2,512,512,2)
def arcs():
    M=1024; a=np.linspace(-1,1,M); x,y=np.meshgrid(a,-a); R=np.hypot(x,y); th=np.arctan2(y,x); out=[]
    b=bruit(512,2,6,31); b2=bruit(512,8,22,32)
    def an(k,s): return lire(b2,np.cos(th)*.05+s+R*k,np.sin(th)*.05+R*k*.7)
    # 1 croissant blanc-bleu ; 2 croissant noir ; 3 anneau peint ; 4 bord de dome
    for k in range(4):
        if k<2:
            u=np.clip((th+2.55)/5.1,0,1); w=(.17 if k==0 else .12)*np.sin(np.pi*u)**1.3*(.55+.45*u); r0=.86-w*.5+.012*lire(b,np.cos(th)*.4,np.sin(th)*.4)
            d=1-np.abs(R-r0)/np.maximum(w*.5,1e-4); al=ss(0,.12,d)*(w>.004); f=ss(.0,.9,d+.32*an(3.2,0)-.15); 
            if k==0: c=degrade(.36+.62*f*np.sin(np.pi*u)**.5); im=finir(c,al*ss(-.35,.1,d+.45*an(5,.3)),np.ones_like(R),10,34,.6)
            else: im=np.dstack([np.zeros_like(c)+NOIR,al*ss(-.2,.15,d+.5*an(5,.6))*255])
        elif k==2:
            n1=an(4.5,.1)+.5*lire(b,x*.6,y*.6); d=1-np.abs(R-.80)/.135; st=ss(-.1,.5,d*1.1+.55*n1-.35); c=degrade(.30+.55*ss(.2,1.2,d+.4*n1)); im=finir(c,st*ss(.985,.95,R),np.ones_like(R),8,30,.5)
        else:
            d=ss(.62,.955,R)**3*ss(.985,.955,R); im=np.dstack([np.zeros((M,M,3))+np.array((225,240,255.)),np.clip(d*.85+.10*ss(.98,.95,R),0,1)*255])
        out.append(Image.fromarray(np.uint8(np.clip(im,0,255)),'RGBA').resize((512,512),Image.LANCZOS))
    return grille(out,2,512,512,2)
def eclairs():
    out=[]
    for s in range(8):
        r=np.random.default_rng(70+s); W,H=512,1024; im=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(im)
        def trace(p,q,n,amp,w,br):
            P=[np.array(p,float),np.array(q,float)]
            for k in range(n):
                Q=[P[0]]
                for A,B in zip(P,P[1:]): v=B-A; m=(A+B)/2+np.array((-v[1],v[0]))*r.uniform(-1,1)*amp; m[0]=np.clip(m[0],50,W-50); Q+=[m,B]
                P=Q
            L.append((P,w))
            if br:
                for k in r.choice(np.arange(3,len(P)-3),3,False): v=P[k+1]-P[k-1]; a=np.arctan2(v[1],v[0])+r.choice((-1,1))*r.uniform(.4,1.); l=r.uniform(130,300); e=P[k]+l*np.array((np.cos(a),np.sin(a))); e=np.clip(e,(24,24),(W-24,H-24)); trace(P[k],e,2,.3,w*.45,False)
        L=[]; trace((W/2+r.uniform(-40,40),18),(W/2+r.uniform(-30,30),H-18),4,.27,30,True)
        for coul,e in (((28,105,255,255),1.25),((120,214,255,255),.85),((255,255,255,255),.5)):
            for P,w in L:
                n=len(P)
                for k in range(n-1):
                    u=k/(n-1); ww=w*e*(1-.75*u); d.line([tuple(P[k]),tuple(P[k+1])],fill=coul,width=max(2,int(ww))); q=ww/2; d.ellipse([P[k][0]-q,P[k][1]-q,P[k][0]+q,P[k][1]+q],fill=coul)
        out.append(halo(im,9).resize((256,512),Image.LANCZOS))
    return grille(out,4,256,512,2)
def sol():
    M=1024; r=np.random.default_rng(9); L=[]
    def fiss(p,a,l,w,g):
        P=[np.array(p,float)]
        for k in range(int(l/26)): a+=r.uniform(-.42,.42); P.append(P[-1]+26*np.array((np.cos(a),np.sin(a))))
        L.append((P,w))
        if g>0:
            for k in range(3,len(P),3):
                if r.random()<.75: fiss(P[k],a+r.choice((-1,1))*r.uniform(.5,1.1),l*r.uniform(.3,.55),w*.6,g-1)
    for k in range(15): fiss((M/2,M/2),k/15*6.283+r.uniform(-.12,.12),r.uniform(300,430),15,2)
    def dess(cs,m=1):
        im=Image.new('RGBA',(M,M)); d=ImageDraw.Draw(im)
        for c,e in cs:
            for P,w in L:
                for k in range(len(P)-1): P[k+1]=np.clip(P[k+1],20,M-20); ww=max(1.5,w*e*(1-k/len(P))); v=P[k+1]-P[k]; d.line([tuple(P[k]),tuple(P[k+1])],fill=c,width=int(ww+.5)); d.ellipse([P[k][0]-ww/2,P[k][1]-ww/2,P[k][0]+ww/2,P[k][1]+ww/2],fill=c)
        return im
    noir=dess([((4,4,10,255),1.15)]); chaud=halo(dess([((28,105,255,255),1.2),((120,214,255,255),.8),((255,255,255,255),.45)]),8)
    a=np.linspace(-1,1,M); x,y=np.meshgrid(a,-a); R=np.hypot(x,y); th=np.arctan2(y,x); b=bruit(512,3,9,40); b2=bruit(512,12,34,41)
    ray=lire(b2,np.cos(th)*.35,np.sin(th)*.35)
    D=.66-R+.15*ray+.12*lire(b,x,y)+.05*lire(b2,x,y); encre=np.dstack([np.zeros((M,M,3))+np.array((9,9,16.)),ss(0,.22,D)*225*bord(M)])
    pous=np.dstack([np.zeros((M,M,3))+np.array((205,212,224.)),np.clip(ss(.25,.7,R)*ss(1,.72,R)*(.55+.25*lire(b,x*.8,y*.8)),0,1)*170])
    return grille([i.resize((512,512),Image.LANCZOS) for i in (noir,chaud,Image.fromarray(np.uint8(encre),'RGBA'),Image.fromarray(np.uint8(pous),'RGBA'))],2,512,512,2)
def petits():
    out=[]; M=512; a=np.linspace(-1,1,M); x,y=np.meshgrid(a,-a); R=np.hypot(x,y)
    for k in range(6):  # 1-4 fumee sombre, 5-6 poussiere claire
        r=np.random.default_rng(90+k); b,b2=bruit(512,2,5,90+k),bruit(512,7,20,190+k); V=[(r.uniform(-.6,.6),r.uniform(-.6,.6),r.uniform(.15,.3),r.choice((-1,1))*r.uniform(.6,1.5)) for _ in range(9)]
        X,Y=tourbillons(x,y,V,1); D=.70-np.hypot(X,Y)+.16*lire(b,X*.7,Y*.7)+.10*lire(b2,X*.8,Y*.8); c=(22,22,30.) if k<4 else (214,220,232.)
        out.append(np.dstack([np.zeros((M,M,3))+np.array(c)+(18*lire(b2,X,Y))[...,None]*(.5 if k<4 else .8),ss(0,.75,D)*(215 if k<4 else 190)*bord(M)]))
    st=np.maximum(np.exp(-np.abs(x)*34)*ss(1,.1,np.abs(y))*(1-np.abs(y))**.6,np.exp(-np.abs(y)*34)*ss(1,.1,np.abs(x))*(1-np.abs(x))**.6)+np.exp(-(R*7)**2)*1.2+.35*np.exp(-(R*3)**2)
    xs,ys=(x+y)*.707,(x-y)*.707; st=st+.5*np.exp(-np.abs(xs)*50)*ss(.5,0,np.abs(ys))+.5*np.exp(-np.abs(ys)*50)*ss(.5,0,np.abs(xs))
    s=np.clip(st,0,1); out.append(np.dstack([CIEL*(1-s**1.5)[...,None]+BLANC*(s**1.5)[...,None],np.clip(st*1.25,0,1)*255*bord(M)]))
    g=np.exp(-(R*2.1)**2); out.append(np.dstack([np.array((90,175,255.))*(1-g**1.5)[...,None]+BLANC*(g**1.5)[...,None],np.clip(g*1.1-.02,0,1)*255*bord(M)]))
    for k in range(8):  # 9-12 traits verticaux (2 bleus, 2 noirs) ; 13-16 brins de trainee (2 bleus, 2 noirs)
        r=np.random.default_rng(300+k); im=Image.new('RGBA',(M,M)); d=ImageDraw.Draw(im); noir=k%4>=2; tr=k>=4
        N=8 if not tr else 6; Q=[(np.clip(r.normal(0,.36 if not tr else .2),-.85,.85),r.uniform(.0,.45),r.uniform(.45,1),r.uniform(.4,1)) for _ in range(N)]
        for coul,e in ([((3,3,10,255),1.)] if noir else [((28,105,255,255),1.),((120,214,255,255),.62),((255,255,255,255),.33)]):
            for px,y0,l,w in Q:
                if tr: l=min(1.,l+.25); y0=y0*.4
                aiguille(d,(M/2+px*M/2,M*(1-y0*.55)-8),-np.pi/2,min(M*.95*l*(1-y0*.5),M-20),(M*(.05 if not tr else .085)*w)*e+.8,coul,.42)
        out.append(im if noir else halo(im,6,k=.7))
    ims=[(i if isinstance(i,Image.Image) else Image.fromarray(np.uint8(np.clip(i,0,255)),'RGBA')).resize((256,256),Image.LANCZOS) for i in out]
    return grille(ims,4,256,256,4)
def raie():  # vue de dessus, tete en haut, 4 bandes : bout d'aile G, aile G, aile D, bout d'aile D
    W,H=2048,1024; im=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(im); C=W/2
    def lisse(P,n=14):
        P=[np.array(p,float) for p in P]; o=[]
        for i in range(len(P)-1):
            a,b,c,e=P[max(i-1,0)],P[i],P[i+1],P[min(i+2,len(P)-1)]
            for k in range(n): t=k/n; o.append(tuple(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-e)*t*t+(3*b-a-3*c+e)*t**3)))
        return o+[tuple(P[-1])]
    G=lisse([(0,190),(60,176),(92,120),(112,40),(140,56),(150,150),(200,232),(420,250),(700,330),(900,470),(996,640),(880,612),(700,640),(520,720),(330,770),(200,850),(120,930),(0,960)])
    for coul,e in (((28,105,255,255),6),((3,3,10,255),0)):
        P=[(C+sx*x,y) for sx,S in ((1,G),(-1,G[::-1])) for x,y in S]
        if e: d.line(P+[P[0]],fill=coul,width=e*2,joint='curve')
        else: d.polygon(P,fill=coul)
    for sx in (-1,1):  # veines lumineuses et yeux
        for k in range(6): x0,y0=150+k*118,350+k*34; aiguille(d,(C+sx*x0,y0),np.arctan2(210-k*18,sx*(150-k*6)),250-k*24,13-k*1.2,(28,105,255,255),.3); aiguille(d,(C+sx*x0,y0),np.arctan2(210-k*18,sx*(150-k*6)),(250-k*24)*.8,6-k*.5,(170,232,255,255),.3)
        for k in range(5): aiguille(d,(C+sx*30,400+k*84),np.arctan2(34,sx*90),110-k*10,11,(60,150,255,255),.35)
        aiguille(d,(C+sx*62,262),np.arctan2(-58,sx*80),108,20,(120,214,255,255),.45); aiguille(d,(C+sx*68,258),np.arctan2(-58,sx*80),88,11,(255,255,255,255),.45)
    return halo(im,14,k=.8).resize((1024,512),Image.LANCZOS)
if __name__=='__main__':
    with ProcessPoolExecutor(4) as ex:
        A=ex.map(bouffee,[(11,f,16,256) for f in range(16)],chunksize=4); B=ex.map(bouffee,[(29,f,16,256) for f in range(16)],chunksize=4); C=ex.map(langue,[(47,f,16,256) for f in range(16)],chunksize=4)
        F={k:ex.submit(globals()[k]) for k in ('eclats','arcs','eclairs','sol','petits','raie')}
        S={'bouffe1':grille(list(A),4,256,256,4),'bouffe2':grille(list(B),4,256,256,4),'langue':grille(list(C),4,256,256,4)}
        S.update({k:v.result() for k,v in F.items()})
    for k,i in S.items(): i.save(f'planches/{k}_brut.png')
    names=list(S); W=Image.new('RGB',(3*640,3*640),(150,160,180))
    for q,k in enumerate(names): i=S[k]; i=i.resize((640,640*i.height//i.width),Image.LANCZOS); W.paste(i,((q%3)*640,(q//3)*640),i)
    W.save('apercu.jpg',quality=88)
