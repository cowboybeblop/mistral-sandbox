# Planches de l'attaque « Eclipse » : tout est calcule ici, aucune image de Blox Fruits n'est utilisee.
# Neutre = gris clair (coeur 1, lueur 1/3) : la couleur est donnee par le jeu, donc une planche sert a plusieurs couleurs.
import numpy as np, sys
from PIL import Image, ImageDraw, ImageFilter
from concurrent.futures import ProcessPoolExecutor
TAU=2*np.pi
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def bruit(n,lo,hi,seed):
    r=np.random.default_rng(seed); f=np.fft.fftfreq(n)*n; k=np.hypot(*np.meshgrid(f,f))
    s=np.fft.fft2(r.standard_normal((n,n)))*np.exp(-((np.log(k+1e-6)-np.log((lo*hi)**.5))/(np.log(hi/lo)/2+.15))**2)
    v=np.real(np.fft.ifft2(s)); return v/v.std()
def lire(b,x,y):
    n=b.shape[0]; X=(x*.5+.5)*n; Y=(y*.5+.5)*n; i=np.floor(X).astype(int); j=np.floor(Y).astype(int); u=X-i; v=Y-j; i0,i1,j0,j1=i%n,(i+1)%n,j%n,(j+1)%n
    return (b[j0,i0]*(1-u)+b[j0,i1]*u)*(1-v)+(b[j1,i0]*(1-u)+b[j1,i1]*u)*v
def flou(a,s): return np.asarray(Image.fromarray(np.uint8(np.clip(a,0,1)*255)).filter(ImageFilter.GaussianBlur(s)),float)/255
def grille_xy(w,h=None): h=h or w; return np.meshgrid(np.linspace(-1,1,w),np.linspace(1,-1,h))
def bord(w,h=None): x,y=grille_xy(w,h); return ss(1,.9,np.abs(x))*ss(1,.9,np.abs(y))
NOIR,NUIT,VIOLET,ROSE,PALE,BLANC=[np.array(c,float)/255 for c in ((8,2,16),(44,8,96),(132,40,255),(255,60,190),(255,170,235),(255,250,255))]
def degrade(h,pal=((.10,.18,NUIT),(.26,.36,VIOLET),(.46,.58,ROSE),(.66,.76,PALE),(.80,.90,BLANC))):
    c=np.zeros(h.shape+(3,))+NOIR
    for a,b,k in pal: m=ss(a,b,h)[...,None]; c=c*(1-m)+k*m
    return c
def neutre(m,s,force=1.,lum=None):  # m : masque net 0..1 -> gris + lueur
    g=np.clip(sum(flou(m,q) for q in s)/len(s)*force*1.5,0,.8)*bord(m.shape[1],m.shape[0]); A=m+(1-m)*g; L=(m*(1 if lum is None else lum)+(1-m)*g*.34)/np.maximum(A,1e-4)
    return np.dstack([L,L,L,A])
def teinte(rgb,m,chaud,s,force=1.,c=ROSE):  # couleurs cuites + lueur rose
    g=np.clip(sum(flou(m*chaud,q) for q in s)/len(s)*force*1.5,0,.8)*bord(m.shape[1],m.shape[0]); A=m+(1-m)*g
    return np.dstack([(rgb*m[...,None]+c*((1-m)*g)[...,None])/np.maximum(A,1e-4)[...,None],A])
def pil(a): return Image.fromarray(np.uint8(np.clip(a,0,1)*255+.5),'RGBA')
def red(a,w,h=None): i=a if isinstance(a,Image.Image) else pil(a); p=np.asarray(i,float)/255; p=p.copy(); p[...,:3]*=p[...,3:]; q=[np.asarray(Image.fromarray(np.float32(p[...,k])).resize((w,h or w),Image.LANCZOS)) for k in range(4)]; A=np.clip(q[3],0,1); return pil(np.dstack([np.clip(q[k]/np.maximum(A,1e-3),0,1) for k in range(3)]+[A]))
def assemble(ims,cols,w,h):
    S=Image.new('RGBA',(cols*w,-(-len(ims)//cols)*h))
    for k,i in enumerate(ims): S.paste(red(i,w,h),((k%cols)*w,(k//cols)*h))
    return S
def masque(M,f,H=None):  # dessin vectoriel -> masque lisse
    im=Image.new('L',(M,H or M)); f(ImageDraw.Draw(im)); return flou(np.asarray(im,float)/255,.8)
def ruban(d,P,w,c=255):  # ligne d'epaisseur variable w(u)
    P=np.array(P,float); T=np.gradient(P,axis=0); T/=np.maximum(np.linalg.norm(T,axis=1),1e-6)[:,None]; N=np.stack([-T[:,1],T[:,0]],1); u=np.linspace(0,1,len(P)); W=np.array([w(a) for a in u])[:,None]/2
    d.polygon([tuple(p) for p in np.vstack([P+N*W,(P-N*W)[::-1]])],fill=c)
def pique(d,p,a,l,w,c=255,m=.3):
    u=np.array((np.cos(a),np.sin(a))); v=np.array((-u[1],u[0])); p=np.array(p,float); d.polygon([tuple(p),tuple(p+u*l*m+v*w/2),tuple(p+u*l),tuple(p+u*l*m-v*w/2)],fill=c)
def lisse(P,n=16):
    P=[np.array(p,float) for p in P]; o=[]
    for i in range(len(P)-1):
        a,b,c,e=P[max(i-1,0)],P[i],P[i+1],P[min(i+2,len(P)-1)]
        for k in range(n): t=k/n; o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-e)*t*t+(3*b-a-3*c+e)*t**3))
    return o+[P[-1]]
M=1024
def coup(d,r,p,a,l,w,n=5):  # un coup de pinceau : plusieurs poils de longueurs inegales
    v=np.array((-np.sin(a),np.cos(a))); p=np.array(p,float)
    for i in range(n): e=(i-(n-1)/2)/max(n,1); q=1-1.1*abs(e)*r.uniform(.5,1.2); pique(d,p+v*e*w*1.1+np.array((np.cos(a),np.sin(a)))*l*r.uniform(0,.16),a+e*r.uniform(-.05,.10),l*max(q,.25)*r.uniform(.75,1.),w/n*r.uniform(1.1,2.3),m=r.uniform(.12,.4))
def zoom(m,k=.12,n=9):  # flou radial : les pointes filent vers l'exterieur
    x,y=grille_xy(m.shape[1],m.shape[0]); H=m.shape[0]; o=np.zeros_like(m)
    for i in range(n):
        q=1-k*i/(n-1); u=np.clip(((x*q+1)/2*(H-1)).round().astype(int),0,H-1); v=np.clip(((1-y*q)/2*(H-1)).round().astype(int),0,H-1); o+=m[v,u]*(1-.55*i/(n-1))
    return np.clip(o/n*1.55,0,1)
# ---------------------------------------------------------------- lames
def lameA(f):  # croissant au pinceau sec : aplats francs, poils noirs dedans, bouts et ventre dechires, noir plein deja compris
    x,y=grille_xy(M); b0=bruit(512,1.5,4,10); R,th=np.hypot(x,y)+.018*lire(b0,x*.5,y*.5),np.arctan2(y,x); u=((th+1.95)%TAU)/3.7; ok=u<1; u=np.clip(u,0,1); p=f/3; b2,b3=bruit(512,9,26,12),bruit(512,34,100,13)
    W=(.50*np.sin(np.pi*u**1.5)**1.05+.03)*(1-.12*p); ext=.945-.02*p; v=(ext-R)/W  # 0 dehors, 1 dedans
    q=v*W; st=lire(b2,q*2.1+.2,u*.075+.05*p); fin=lire(b3,q*1.9,u*.032+.03*p); g=st+.55*fin
    bout=ss(.30,1.,np.abs(2*u-1)**1.3); cr=-2.3+2.5*bout+[-.7,.05,1.15,2.2][f]*(.75+.5*u); poils=ss(cr,cr+.10,g+.5*(.5-np.abs(v-.45)))
    al=poils*ss(-.10-.10*np.clip(g,0,1.5),-.07-.10*np.clip(g,0,1.5),v)*ss(1.02+.16*g,.98+.16*g,v)*ok*(W>.034)
    prof=1.10*np.exp(-((v-.30)/(.23-.04*p))**2)*(.30+.70*np.sin(np.pi*u)**.7); h=prof+.20*st+.15*fin-.10*p; h=np.where((v<.02+.05*g)|(v>.80+.10*g),.0,h); h=np.where(g<-1.62,.05,h)
    return teinte(degrade(h,((.17,.20,NUIT),(.25,.29,VIOLET),(.43,.47,ROSE),(.66,.70,PALE),(.80,.84,BLANC))),al,ss(.34,.62,h),(7,22),.65)
def lameB(f):  # arcs de lumiere : 4 dessins (long filet, filet double, lame courte et grasse, meche qui se divise)
    r=np.random.default_rng(700+f); x,y=grille_xy(M); m=np.zeros((M,M)); th0=np.arctan2(y,x)
    L={0:[(.90,-1.9,3.9,.022,.0,1.8),(.86,-.6,1.5,.008,.05,.7)],1:[(.90,-1.5,2.9,.020,.02,.6),(.83,-1.7,2.4,.014,-.09,1.6),(.75,-.9,1.1,.006,.03,1.)],2:[(.80,-1.1,2.0,.105,.03,1.5),(.90,-.9,1.5,.010,.02,1.)],3:[(.90,-1.7,2.6,.030,.0,.5),(.88,.1,1.2,.016,-.20,.6),(.87,-.2,1.1,.010,-.34,.6),(.91,-.4,1.0,.007,.05,.7)]}[f]
    b=bruit(512,20,60,701+f)
    for r0,a0,l,w,e,k in L:
        u=((th0-a0)%TAU)/l; u1=np.clip(u,0,1); R=np.hypot(x,y); g=np.where(u<1,np.sin(np.pi*u1**k)**1.1,0)*w+1e-5; d=np.abs(R-(r0+e*u1**1.6))/g; m=np.maximum(m,ss(1.12,.86,d+.10*lire(b,R*1.5,u*.05)*(w>.05))*(g>.0008))
    return teinte(np.zeros((M,M,3))+PALE*.2+BLANC*.8,m,np.ones_like(m),(6,16,44),2.2,c=ROSE*.8+VIOLET*.2)
# ---------------------------------------------------------------- rayons
def gerbes(k):
    r=np.random.default_rng(20+k); C=M/2
    if k==0:  # coups de pinceau vers l'exterieur, vides au centre
        def f(d):
            for i in range(17): a=i/17*TAU+r.uniform(-.17,.17); q=M*r.uniform(.07,.20); coup(d,r,(C+np.cos(a)*q,C+np.sin(a)*q),a,M*r.uniform(.10,.30),r.uniform(12,50),r.integers(2,7))
        m=ss(.30,.42,zoom(masque(M,f),.10))
    elif k==1:  # eclaboussure blanche en dents
        n=30; P=[]
        for i in range(n*2): a=i/(2*n)*TAU+r.uniform(-.05,.05); q=(r.uniform(.24,.47) if i%2 else r.uniform(.13,.19))*M; P.append((C+np.cos(a)*q,C+np.sin(a)*q))
        def f(d):
            d.polygon(P,fill=255)
            for _ in range(20): a=r.uniform(0,TAU); s=M*r.uniform(.33,.42); pique(d,(C+np.cos(a)*s,C+np.sin(a)*s),a,M*r.uniform(.04,.07),r.uniform(8,20))
        m=masque(M,f)
    elif k==2:  # petales de peinture
        x,y=grille_xy(M); R,th=np.hypot(x,y),np.arctan2(y,x); b,b2=bruit(512,3,8,31),bruit(512,10,30,32); tw=th+.35*R; s=lire(b,np.cos(tw)*.75,np.sin(tw)*.75)+.45*lire(b2,np.cos(tw)*.8,np.sin(tw)*.8+R*.12)
        D=.44+.23*s-R+.10*np.abs(s); m=ss(0,.035,D)*ss(.06,.13,R+.05*s)*bord(M); lum=np.clip(.40+2.4*D+.05*lire(b,x*1.2,y*1.2),.34,1); return neutre(m,(8,30),.8,lum)
    else:  # grandes pointes inegales + gouttes
        def f(d):
            for i in range(15): a=i/15*TAU+r.uniform(-.18,.18); coup(d,r,(C+np.cos(a)*M*.02,C+np.sin(a)*M*.02),a,M*(r.uniform(.38,.47) if i%4==0 else r.uniform(.15,.34)),r.uniform(26,110),r.integers(3,8))
            for _ in range(16): a=r.uniform(0,TAU); q=M*r.uniform(.30,.44); pique(d,(C+np.cos(a)*q,C+np.sin(a)*q),a,M*r.uniform(.02,.06),r.uniform(6,16))
        m=ss(.26,.36,zoom(masque(M,f),.16)); return neutre(m,(4,12),.35)
    return neutre(m,(8,30),1.)
# ---------------------------------------------------------------- domes et eclipse
def eclipse(k):
    x,y=grille_xy(M); R,th=np.hypot(x,y),np.arctan2(y,x); b,b2=bruit(512,4,12,41),bruit(512,14,40,42); disque=ss(.965,.955,R)
    if k==0:  # dome sombre : stries qui partent du bas-centre
        cy=y+.12; R2,t2=np.hypot(x,cy),np.arctan2(cy,x); st=lire(b2,np.cos(t2)*.9,np.sin(t2)*.9+.05*R2)+.7*lire(b,np.cos(t2)*.9,np.sin(t2)*.9)
        h=.06+.20*ss(.2,1.8,st)*ss(.95,.2,R2)+.55*ss(.955,.915,R)*0+.75*ss(.86,.955,R)**2.4+.10*ss(.55,.0,R2)*st+.55*ss(.9,2.2,st)*ss(.05,.5,R2)*ss(.95,.6,R2)
        a=disque*np.clip(.60+.25*ss(.6,.95,R)+.2*np.abs(st)*.5,0,.97); return teinte(degrade(h),a,ss(.35,.6,h),(12,40),.8)
    if k==1:  # verre clair : bord, reflets en pinceau
        t=lire(b2,R*1.4,th*.10)+.6*lire(b,R*1.1+.3,th*.16); q=.5+.5*np.sin(th*2.+.9)*np.cos(th*.5+.3); a=ss(.955-.30*q-.03,.955,R)**(3+3*(1-q))*(.25+.75*q)+.40*ss(.45,1.5,t)*ss(.35,.85,R)*ss(.3,1.4,np.abs(th-1.2))+.03; L=.45+.55*ss(.85,.95,R); return np.dstack([L,L,L,np.clip(a*disque,0,1)])
    if k==2:  # eclipse : encre qui tourne, fentes de lumiere en spirale, bord mange, meches inegales
        r=np.random.default_rng(47); be=.47+.030*lire(b2,np.cos(th)*.7,np.sin(th)*.7)+.030*lire(b,np.cos(th)*.6,np.sin(th)*.6); a2=th+3.4*np.log(R+.10); fe=lire(b,np.cos(a2)*.5,np.sin(a2)*.5+R*.25)+.6*lire(b2,np.cos(a2)*.8,np.sin(a2)*.8+R*.3)
        def fl(d):
            for i in range(26): a=i/26*TAU+r.uniform(-.2,.2); co=.55+.45*np.cos(a-.6); d0=M*.20; coup(d,r,(M/2+np.cos(a)*d0,M/2-np.sin(a)*d0),-a+r.uniform(.15,.5),M*(.06+.24*r.random()**1.5*(.5+co)),r.uniform(20,64),r.integers(2,5))
        me=masque(M,fl); lu=ss(1.15,1.35,fe)*ss(.95,.75,R/be)*ss(.02,.12,R); an=ss(.90,.935,R/be)*ss(1.02,1.0,R/be); inte=ss(1.0,.985,R/be); ha=np.maximum(me,inte)
        h=np.where(R<be,np.maximum(lu*.75+.62*ss(.16,.05,R+.03*fe),an*(.62+.25*np.sin(th*1.0+.5)+.12*fe)),.30+.45*ss(1.45,1.02,R/be)+.10*fe); return teinte(degrade(h),ha,ss(.3,.6,h),(12,40),.9,c=(ROSE+VIOLET)/2)
    X=x*np.cos(3.2*(1-R))-y*np.sin(3.2*(1-R)); Y=x*np.sin(3.2*(1-R))+y*np.cos(3.2*(1-R))  # boule d'energie tourbillonnante
    n=lire(b,X*.55,Y*.55)+.45*lire(b2,X*.6,Y*.6); h=.50+.24*n+.30*ss(.7,.96,R)+.35*ss(.45,.0,R); return teinte(degrade(h),disque*np.clip(.72+.3*n+.6*ss(.8,.95,R),.25,1),np.ones_like(R),(14,46),1.)
# ---------------------------------------------------------------- explosion en petales, 16 images
def bulles(f,k):  # fumee dessinee : bulles chaudes a plat, bord rose qui brille, bulles noires pleines, trous ronds qui mangent tout
    N=512; t=f/7; x,y=grille_xy(N); x=x*1.24; y=y*1.24; r=np.random.default_rng(300+k); b=bruit(512,3,8,301+k); C=np.zeros((N,N,3)); A=np.zeros((N,N)); gl=np.zeros((N,N)); wx,wy=x+.020*lire(b,x*.6,y*.6-.2*t),y+.020*lire(b,x*.6+.5,y*.6-.2*t); Q=[]
    for i in range(21): a=r.uniform(0,TAU); q=r.random()**.6; noir=i<9; Q.append((np.cos(a)*q*(.60 if noir else .46),np.sin(a)*q*(.46 if noir else .30)-.20+(.10 if noir else 0),r.uniform(.12,.31)*(1.05 if noir else 1.),noir,r.uniform(0,.22),r.uniform(.55,1.05),r.uniform(0,TAU)))
    for cx,cy,ra,noir,t0,t1,an in Q:
        z=np.clip((t-t0+.12)/.30,0,1); g=1-(1-z)**3; mo=1+.55*(1-(1-t)**2); cx,cy=cx*mo,cy*mo+(.26*t if noir else .16*t); d=ra*(.35+.75*g)-np.hypot(wx-cx,wy-cy)
        m=ss(0,.012,d); u=ss(t1-.42,t1+.12,t); m=m*ss(0,.012,np.hypot(wx-cx-np.cos(an)*ra*(1.15-1.1*u),wy-cy-np.sin(an)*ra*(1.15-1.1*u))-ra*1.30*u)  # trou qui grandit
        if t>t1+.10: continue
        fr=ss(.25,.85,t+.25*(1-ra/.31)); e1=ra*(.16+.10*lire(b,wx,wy)); h=np.zeros_like(x) if noir else np.where(d<e1,.52,.74)+.14*(np.hypot(wx-cx+ra*.25,wy-cy-ra*.22)<ra*(.72-.9*fr)*(ra>.17))-[0,.0,.22,.40,.56,.70][int(np.clip(fr*5.99,0,5))]
        c=np.zeros((N,N,3))+NOIR if noir else degrade(h,((.10,.12,NUIT),(.26,.29,VIOLET),(.42,.45,ROSE),(.70,.72,PALE),(.84,.86,BLANC))); C=C*(1-m[...,None])+c*m[...,None]; A=np.maximum(A,m); gl=gl*(1-m)+(0 if noir else 1-.8*fr)*m
    return teinte(C,A*bord(N),gl,(6,20),.75)
def explosion(f,V=0):  # 4 dessins differents, 8 images chacun
    k,f=divmod(f,8); k+=V; t=f/7; N=512; x,y=grille_xy(N); q0=51+k*7; b,b2,b3=bruit(512,2.5,6,q0),bruit(512,8,20,q0+1),bruit(512,2,5,q0+2); R,th=np.hypot(x,y),np.arctan2(y,x); o=1-(1-t)**3
    if k in (1,3): return bulles(f,k)
    if k==0:  # eclat a plat : pointes longues et courtes, morsures rondes, deux tons francs
        r=np.random.default_rng(57); e=.62+.38*o
        def pol(sc,sd):
            q=np.random.default_rng(sd); P=[]
            for i in range(46): a=i/46*TAU+q.uniform(-.05,.05); co=.80+.20*np.cos(a-.9); l=(q.uniform(.60,1.0) if i%2 else q.uniform(.36,.52))*co; P.append((N/2+np.cos(a)*l*N/2*sc*e,N/2-np.sin(a)*l*N/2*sc*e))
            return masque(N,lambda d:d.polygon(P,fill=255))
        A0,A1,A2=pol(1.,3),pol(.84,3),pol(.62,5); tr=np.full((N,N),9.)
        for i in range(13): a,q=r.uniform(0,TAU),r.uniform(.25,.75)*(.62+.38*np.cos(r.uniform(-2,2))); ra=(r.uniform(.03,.10)+.40*ss(.28,1.0,t)*r.uniform(.5,1.)); tr=np.minimum(tr,np.hypot((x-np.cos(a)*q)/1.25,y-np.sin(a)*q+.03*lire(b2,x,y))-ra)
        ce=ss(0,.03,R-1.0*ss(.45,1.1,t)*(1+.2*lire(b,x,y))); al=A0*np.where(tr<9,ss(0,.02,tr),1)*ce; h=.30*A0+.24*A1+.34*A2-.42*ss(.35,1,t)+.10*ss(.10,.0,tr); return teinte(degrade(h),al*bord(N),ss(.3,.55,h),(6,18),.7)
    elif k==2:  # encre noire en crocs, lisere vif
        r=np.random.default_rng(77); B=np.zeros_like(R)
        for a0,l,w in [(r.uniform(0,TAU),r.uniform(.10,.50),r.uniform(.16,.42)) for _ in range(15)]+[(.9,.70,.50),(2.5,.58,.40),(-.6,.52,.36),(4.2,.46,.34)]:
            d=np.abs((th+.16*np.sin(R*5+a0)-a0+np.pi)%TAU-np.pi)/w; B=np.maximum(B,l*np.clip(1-d,0,1)**1.5)
        e=(.30+1.35*B)*(.6+.4*o); D=e-R; T=.75*ss(.25,1.05,t); D=np.minimum(D,(R-T*(1+.3*lire(b3,x,y)))*.9+.10*(1-ss(.2,.5,t))); g=ss(.075,.012,D); h=.05+.62*g*(1-.45*t)+.10*g*lire(b2,x,y)
    m=ss(0,.026,D)*bord(N); return teinte(degrade(h),m,ss(.3,.55,h),(6,20),.8)
def flammes(f): return explosion(f,2)
# ---------------------------------------------------------------- filaments
def filaments(k):  # pan de pointes verticales : noir, rose, clair, longueurs tres inegales
    r=np.random.default_rng(60+k); C=np.zeros((M,M,3)); A=np.zeros((M,M)); gl=np.zeros((M,M)); tas=[]
    for i in range(46 if k<3 else 26): n=r.random(); tas.append((r.uniform(.05,.95)*M,(.16+.80*r.random()**2.2)*M,r.uniform(9,46),NOIR if n<.44 else ROSE if n<.72 else PALE if n<.90 else VIOLET,n))
    for X,l,w,c,n in sorted(tas,key=lambda q:-q[1]*(1.2 if q[4]<.44 else 1)):
        l*=1-.55*abs(X/M-.5)*r.uniform(.4,1.6); y0=M*(.995-r.random()**4*.16)+l*.34; m=masque(M,lambda d:coup(d,r,(X,y0),-np.pi/2+r.uniform(-.07,.07),l*1.34,w,int(r.integers(1,4)))); y=np.linspace(0,1,M)[:,None]; cc=np.zeros((M,M,3))+c
        if n>=.44: q=(ss(.0,.75,(y*M-(y0-l))/l)*(m>.5))[...,None]*.75; cc=cc*(1-q)+BLANC*q
        C=C*(1-m[...,None])+cc*m[...,None]; A=np.maximum(A,m); gl=gl*(1-m)+(n>=.44)*m
    return teinte(C,A,gl,(6,20),.7)
# ---------------------------------------------------------------- traits longs 256x1024
def traits(k):
    W,H=512,2048; r=np.random.default_rng(80+k); x,y=np.meshgrid(np.linspace(-1,1,W),np.linspace(1,0,H)); b=bruit(512,16,60,81)
    if k==0:  # lame droite effilee, stries dedans
        w=.62*np.sin(np.pi*np.clip(y,0,1)**1.3)**.9+1e-3; v=np.abs(x)/w; g=lire(bruit(512,12,34,83),x*.55,y*.045)+.5*lire(bruit(512,36,90,85),x*.5,y*.03); cr=-2.2+2.6*ss(.45,1.,np.abs(2*y-1))**1.3; m=ss(1+.10*g,.95+.10*g,v)*ss(cr,cr+.10,g)*(w>.01); L=1.15-.95*v**1.6+.24*g; L=.02+.40*ss(.22,.26,L)+.30*ss(.48,.52,L)+.30*ss(.70,.74,L); return teinte(degrade(np.clip(L,0,1)*.92,((.04,.08,VIOLET),(.40,.46,ROSE),(.68,.72,PALE),(.84,.88,BLANC))),m,ss(.2,.5,L),(7,20,46),1.3)
    if k==1:  # lignes de vitesse
        return neutre(masque(W,lambda d:[pique(d,(W*(.5+.40*np.clip(r.normal(0,.45),-1,1)),H*(1-s)-10),-np.pi/2,min(H*(1-s)-20,H*r.uniform(.25,.85)),r.uniform(8,34),m=r.uniform(.3,.7)) for s in r.uniform(.0,.5,17)],H),(7,22),.9)
    if k==2:  # pilier de lumiere doux
        w=.16+.30*(1-y)**2; g=np.exp(-(x/w)**2*1.5)+.35*np.exp(-(x/(w*2.1))**2*1.5); a=g*ss(1,.45,y)*ss(0,.02,y)*(.85+.15*lire(b,x*.5,y*.02)); L=np.clip(.30+.85*np.exp(-(x/w)**2*3.5),0,1); return np.dstack([L,L,L,np.clip(a,0,1)*ss(1,.8,np.abs(x))])
    if k>3:
        b3=bruit(512,30,90,84)
        if k in (4,6):  # coups de pinceau courbes, secs
            cx=(.62 if k==4 else -.40)*np.sin(np.pi*y**(.8 if k==4 else 1.3))-(.31 if k==4 else -.20); w=(.36 if k==4 else .50)*np.sin(np.pi*np.clip(y,0,1)**1.5)**1.1+1e-3; v=(x-cx)/w; q=lire(b3,(x-cx)*.42,y*.05)+.7*lire(b,(x-cx)*.5,y*.03); fr=ss(.4,1,np.abs(2*y-1)); cr=-1.7+(2.0 if k==4 else 2.6)*fr; m=ss(1,.92,np.abs(v))*ss(cr,cr+.35,q+.8*(1-np.abs(v)))*(w>.01); return neutre(m,(7,20),.8,np.clip(1.05-.75*np.abs(v-.15)**1.5+.12*q,.25,1))
        n=9; Yy=np.linspace(.01,.99,n); lar=np.sin(np.pi*Yy**(1.6 if k==5 else 1.1))**.9; G=np.array([(.5-.44*l*r.uniform(.45,1.),1-a) for a,l in zip(Yy,lar)])*(W,H); Dr=np.array([(.5+.44*l*r.uniform(.45,1.),1-a) for a,l in zip(Yy,lar)])*(W,H); mi=np.array([(.5+r.uniform(-.10,.10)*l,1-a) for a,l in zip(Yy,lar)])*(W,H)
        m=masque(W,lambda d:d.polygon([tuple(p) for p in np.vstack([G,Dr[::-1]])],fill=255),H); cl=masque(W,lambda d:d.polygon([tuple(p) for p in np.vstack([G,mi[::-1]])],fill=255),H); return neutre(m,(7,20),.8,np.clip(.42+.58*cl+.10*lire(b,x*.4,y*.05),.3,1))
    w=.05+.42*y**1.6; v=np.abs(x+.05*np.sin(y*9))/w; tete=ss(1,.93,np.hypot(x/.5,(y-.90)/.085)); m=np.maximum(ss(1,.8,v)*ss(.02,.35,y)*(y<.92),tete); L=np.clip(.35+.75*ss(.9,.1,v)*ss(.1,.9,y)+.15*lire(b,x,y*.06),.3,1); return neutre(m*np.where(y<.9,ss(-.9,.3,lire(b,x*.8,y*.05)+2.2*y-.4),1),(9,28),1.,np.maximum(L,tete))
# ---------------------------------------------------------------- petites formes 256
def points(k):
    N=512; x,y=grille_xy(N); R,th=np.hypot(x,y),np.arctan2(y,x); C=N/2; r=np.random.default_rng(100+k)
    def fl(ax,ay,e): return np.exp(-np.abs(ay)*e)*np.clip(1-np.abs(ax),0,1)**1.6
    if k==0: s=np.clip(fl(x,y,70)*1.6+fl(y,x,70)*1.6+np.exp(-(R*9)**2)*1.5+.22*np.exp(-(R*3.2)**2),0,1); L=np.clip(.34+s*1.1,0,1); return np.dstack([L,L,L,np.clip(s*1.2,0,1)*bord(N)])
    if k==1: m=ss(0,.03,.80-(np.abs(x)**.5+np.abs(y)**.5)**2/1.12); return neutre(m,(6,18),1.)
    if k==2:
        s=np.zeros_like(x)
        for j in range(4): a=j*np.pi/4; q=1. if j%2==0 else .55; X,Y=(x*np.cos(a)+y*np.sin(a))/q,(-x*np.sin(a)+y*np.cos(a)); s+=fl(X,Y,46)*q*1.4
        s=np.clip(s+np.exp(-(R*5)**2)*1.4,0,1); L=np.clip(.34+s,0,1); return np.dstack([L,L,L,s*bord(N)])
    if k==3: g=np.exp(-(R*2.2)**2); L=.34+.66*g**3; return np.dstack([L,L,L,g*bord(N)])
    if k==4: return neutre(ss(.40,.34,R),(14,40),1.6)
    if k in (5,6,7): q=np.random.default_rng(140+k); cb=(.55,-.35,.18)[k-5]; X=x+cb*(1-y*y)-cb*.5; w=(.30,.20,.13)[k-5]*np.clip(1-y*y,0,1)**1.3*(1+.5*y)+1e-4; bb=bruit(512,10,30,141+k); mm=ss(1,.88,np.abs(X)/w+.12*lire(bb,x,y*.3))*(w>.004); return teinte(np.zeros((N,N,3))+BLANC,mm,np.ones_like(mm),(5,16,34),1.5)
    if k==8: P=([(0,.9),(.42,0),(0,-.9),(-.42,0)],)[0]; return neutre(masque(N,lambda d:d.polygon([(C+a*C*.86,C-c*C*.86) for a,c in P],fill=255)),(6,20),.8)
    if k==9: return neutre(np.maximum(ss(.05,.03,np.abs(R-.82))*ss(-.1,.1,np.sin(th*3+1)+.4),ss(.03,.015,np.abs(R-.56))*ss(-.1,.1,np.sin(th*2))),(5,16),1.)
    if k==10: u=((th+1.6)%TAU)/3.2; w=.09*np.where(u<1,np.sin(np.pi*np.clip(u,0,1)),0)+1e-4; return neutre(ss(1.1,.8,np.abs(R-.74)/w)*(w>.002),(5,18),1.1)
    if k==11: return neutre(ss(1,.86,np.hypot(x/.26,y/.88)**1.),(8,26),1.2)
    if k==12: return neutre(masque(N,lambda d:[d.ellipse([a-s,c-s,a+s,c+s],fill=255) for a,c,s in [(C+C*.75*r.uniform(-1,1),C+C*.75*r.uniform(-1,1),r.uniform(3,14)) for _ in range(16)]]),(6,16),1.4)
    if k==13: b,b2=bruit(512,3,8,113),bruit(512,8,20,114); w=.40*np.clip(1-((y+.15)/.95)**2,0,1)**.8; X=x+.22*np.sin(y*3.2+.6)+.08*lire(b,x*.5,y*.5); D=w+.10*lire(b2,X*.5,y*.4)-np.abs(X); m=ss(0,.05,D)*bord(N); return neutre(m,(6,20),1.,np.clip(.35+2.2*D,.3,1))
    if k==14: s=np.clip(np.exp(-np.abs(y)*60)*np.clip(1-np.abs(x),0,1)**1.1*1.6+np.exp(-((x*2.6)**2+(y*16)**2)),0,1); L=np.clip(.34+s,0,1); return np.dstack([L,L,L,s*bord(N)])
    P=[(-.85,-.2),(-.35,.42),(-.12,-.18),(.28,.30),(.42,-.34),(.88,.12)]; Q=np.vstack([np.linspace(P[j],P[j+1],12,endpoint=False) for j in range(5)]+[[P[-1]]]); return neutre(masque(N,lambda d:ruban(d,np.stack([C+Q[:,0]*C*.92,C-Q[:,1]*C*.92],1),lambda u:26*np.sin(np.pi*np.clip(u*.9+.05,0,1))+3)),(6,20),1.1)
# ---------------------------------------------------------------- fumee 2 x 8 images
def fumee(k):  # projections d'encre : 4 formes, 4 etats de plus en plus manges
    N=512; g,f=divmod(k,4); r=np.random.default_rng(130+g); x,y=grille_xy(N); C=N/2; n=np.linspace(0,1,30); a=r.uniform(0,TAU)+np.cumsum(np.full(30,r.choice((-1,1))*r.uniform(.03,.11))); P=np.cumsum(np.stack([np.cos(a),np.sin(a)],1)*N*.021,0); P=P-P.mean(0)+C; w=N*r.uniform(.05,.10)
    bo=[(P[j]+r.normal(0,14,2),N*r.uniform(.05,.14)) for j in (0,3,8,15,24,29)]; m=masque(N,lambda d:[ruban(d,P,lambda u:w*(.35+.65*abs(2*u-1)))]+[d.ellipse([p[0]-s,p[1]-s,p[0]+s,p[1]+s],fill=255) for p,s in bo]); m=ss(.44,.56,flou(m,13)); t=lire(bruit(512,3,8,131+g),x*.9,y*.9); c=[2.2,.75,.10,-.55][f]; return neutre(m*ss(c+.06,c,t)*bord(N),(4,12),.3)
# ---------------------------------------------------------------- sol
def encre(e,graine=9):  # griffures tournantes au pinceau sec, noires ; e = 0 fraiches, 1 mangees, 2 presque parties
    r=np.random.default_rng(graine); x,y=grille_xy(M); b=bruit(512,30,90,graine+1); b2=bruit(512,4,12,graine+2); m=np.zeros((M,M))
    for i in range(15):
        cx,cy=r.uniform(-.16,.16,2); R,th=np.hypot(x-cx,(y-cy)),np.arctan2(y-cy,x-cx); r0=r.uniform(.26,.80); a0=r.uniform(0,TAU); l=r.uniform(.8,3.4); w=(r.uniform(.028,.060) if i<5 else r.uniform(.005,.018)); u=((th-a0)%TAU)/l; g=np.where(u<1,np.sin(np.pi*np.clip(u,0,1)**r.uniform(.5,1.8))**.8,0)*w+1e-5; v=(R-r0-.07*(u-.5)*r.choice((-1,1)))/g
        st=lire(b,R*2.4,u*.06+i*.1); m=np.maximum(m,ss(1.05,.9,np.abs(v)+.25*np.abs(st)*(w>.02))*ss(-.9+.5*e,-.6+.5*e,st+1.1*(1-2*u))*(g>.0010))
    if e<2: m=np.maximum(m,ss(.35,.5,masque(M,lambda d:[coup(d,r,(M/2+np.cos(a)*M*q,M/2+np.sin(a)*M*q),a+r.uniform(-.2,.2),M*r.uniform(.05,.20),r.uniform(8,30),4) for a,q in [(r.uniform(0,TAU),r.uniform(.10,.30)) for _ in range(5)]])))
    return neutre(m*ss([-9,-.35,.55][e],[-9,-.35,.55][e]+.05,lire(b2,x*.8,y*.8))*bord(M),(3,8),.15)
def sol(k):
    if k==0: return encre(0)
    if k==3: return encre(1)
    x,y=grille_xy(M); R,th=np.hypot(x,y),np.arctan2(y,x); b,b2=bruit(512,3,9,151),bruit(512,12,36,152)
    if k==0:  # traces de pinceau en spirale, sombres
        a=th-1.9*np.log(R+.08); n=lire(b2,R*2.6+.06*np.sin(a),np.cos(a)*.06)+.55*lire(b,np.cos(a)*.5+R*.4,np.sin(a)*.5); m=ss(.15,.85,n+.35*np.cos(2*a))*ss(.95,.70,R)*ss(.10,.28,R); return np.dstack([np.zeros((M,M,3))+NOIR,m*.80])
    if k==1:  # eclaboussure : pointes tres inegales, plus longues d'un cote, bord mange
        r=np.random.default_rng(166); C=M/2
        def f(d):
            for q in range(34):
                a=r.uniform(0,TAU); co=.5+.5*np.cos(a+.9); l=M*(.03+.27*r.random()**2.4*(.35+.9*co)); q0=M*(.205+.02*r.normal()); pique(d,(C+np.cos(a)*q0,C+np.sin(a)*q0),a+r.normal(0,.12),l,r.uniform(8,20)+l*.20*r.random(),m=r.uniform(.05,.3))
            for q in range(18): a=r.uniform(0,TAU); q0=M*r.uniform(.30,.46); pique(d,(C+np.cos(a)*q0,C+np.sin(a)*q0),a,M*r.uniform(.015,.06),r.uniform(5,15))
        st=lire(b2,R*2.2,np.cos(th)*.14)+.6*lire(b,x*.7,y*.7); an=ss(.0,.05,R-.31-.035*st)*ss(.0,.05,.47+.05*st+.05*np.cos(th+.9)-R)*ss(-.8,.5,st+1.1*np.cos(th+.9)+.2); return neutre(np.maximum(zoom(masque(M,f),.10),an)*bord(M),(8,30),.9)
    if k==2:  # fissures cassees qui se divisent
        r=np.random.default_rng(161); C=M/2; L=[]
        def fiss(p,a,l,w,g):
            P=[np.array(p,float)]
            for q in range(max(2,int(l/34))): a2=a+r.choice((-1,1))*r.uniform(.15,.75); P.append(np.clip(P[-1]+r.uniform(18,46)*np.array((np.cos(a2),np.sin(a2))),30,M-30))
            L.append((np.vstack([np.linspace(P[q],P[q+1],5,endpoint=False) for q in range(len(P)-1)]+[P[-1][None]]),w))
            if g:
                for q in range(1,len(P)-1):
                    if r.random()<.42: fiss(P[q],a+r.choice((-1,1))*r.uniform(.5,1.1),l*r.uniform(.25,.6),w*.62,g-1)
        for q in range(11): fiss((C+r.uniform(-20,20),C+r.uniform(-20,20)),q/11*TAU+r.uniform(-.25,.25),M*r.uniform(.20,.46),r.uniform(13,27),2)
        return neutre(masque(M,lambda d:[ruban(d,P,lambda u:w*(1-u)**.8+2) for P,w in L]),(8,30),1.15)
    s=lire(b2,np.cos(th)*.8,np.sin(th)*.8); g=np.exp(-(R*1.9)**2)*(1+.22*s*ss(.1,.5,R)); L=np.clip(.32+.68*g**2.2,0,1); return np.dstack([L,L,L,np.clip(g,0,1)*bord(M)])
# ---------------------------------------------------------------- anneaux
def anneaux(k):
    if k==3: return encre(2)
    x,y=grille_xy(M); R,th=np.hypot(x,y),np.arctan2(y,x); b,b2=bruit(512,3,8,171),bruit(512,14,44,172)
    if k==0:  # anneau large au pinceau sec
        st=lire(b2,R*3.0,th/TAU*.0+np.cos(th)*.10)+.5*lire(b,x*.6,y*.6); v=1-np.abs(R-.76)/.18; m=ss(.0,.35,v+.35*st-.25)*ss(.98,.94,R); return neutre(m,(8,30),.7,np.clip(.45+.6*v+.15*st,.3,1))
    if k==1:  # arcs interrompus, epaisseurs inegales
        m=np.zeros((M,M))
        for r0,a0,L,w,e in ((.90,.2,2.5,.050,.03),(.88,3.1,1.7,.030,-.04),(.93,5.1,1.0,.016,.02),(.76,1.4,1.5,.020,.05),(.70,4.2,2.0,.034,-.05),(.58,.1,1.1,.014,.03)):
            u=((th-a0)%TAU)/L; g=np.where(u<1,np.sin(np.pi*np.clip(u,0,1)**1.7)**.8,0)*w+1e-5; m=np.maximum(m,ss(1.1,.85,np.abs(R-r0-e*(u-.5))/g)*(g>.0012))
        q=lire(b2,R*4.2,np.cos(th)*.08+np.sin(th)*.05)+.5*lire(bruit(512,30,90,176),R*4.,np.cos(th)*.05); return neutre(m*ss(-1.0,-.45,q),(6,24),.9,np.clip(.85+.22*q,.4,1))
    if k==2:  # disque de coups de pinceau tournants
        m=np.zeros((M,M)); lu=np.zeros((M,M)); r=np.random.default_rng(173)
        for j in range(26):
            r0=r.uniform(.22,.92); a0=r.uniform(0,TAU); L=r.uniform(.7,2.6); w=r.uniform(.006,.035); u=((th-a0)%TAU)/L; g=np.where(u<1,np.sin(np.pi*np.clip(u,0,1)**1.8)**.8,0)*w+1e-5; q=ss(1.15,.8,np.abs(R-r0-.03*(u-.5))/g)*(g>.001); m=np.maximum(m,q)
        return neutre(m,(7,26),1.)
    n=lire(b,np.cos(th)*.55+R*.10,np.sin(th)*.55)+.55*lire(b2,np.cos(th)*.6,np.sin(th)*.6+R*.10); tr=lire(bruit(512,5,16,174),x*.9,y*.9)+.4*lire(b2,x,y); D=.50+.17*n-R; m=ss(0,.02,D)*ss(1.05+.9*ss(.5,.1,R),.85+.9*ss(.5,.1,R),tr); r=np.random.default_rng(175); C=M/2
    go=masque(M,lambda d:[pique(d,(C+np.cos(a)*q,C+np.sin(a)*q),a,M*r.uniform(.03,.10),r.uniform(8,30)) for a,q in [(r.uniform(0,TAU),M*r.uniform(.28,.42)) for _ in range(22)]]); return neutre(np.maximum(m,go)*bord(M),(6,20),.4)
# ---------------------------------------------------------------- eclairs 256x512
def eclairs(s):
    r=np.random.default_rng(390+s); W,H=512,1024; Ls=[]
    def casse(p,q,amp,n):
        P=[np.array(p,float),np.array(q,float)]
        for _ in range(n):
            Q=[P[0]]
            for a,b in zip(P,P[1:]): d=b-a; Q+= [a+d*r.uniform(.3,.7)+np.array((-d[1],d[0]))*r.normal(0,amp),b]
            P=Q; amp*=.92
        return np.clip(np.array(P),20,(W-20,H-12))
    def trait(P,w,to,niv):
        z=np.interp(np.linspace(0,1,len(P)),np.linspace(0,1,9),r.uniform(.12,1.35,9)**1.5); Ls.append((P,w,z,to))
        if niv:
            for k in r.choice(np.arange(6,len(P)-6),2+niv,False): d=P[min(k+6,len(P)-1)]-P[k-6]; a=np.arctan2(d[1],d[0])+r.choice((-1,1))*r.uniform(.35,1.25); trait(casse(P[k],P[k]+r.uniform(70,300)*np.array((np.cos(a),np.sin(a))),.20,4),w*r.uniform(.25,.6),1,niv-1)
    a,b=(W/2+r.uniform(-70,70),14),(W/2+r.uniform(-120,120),H*r.uniform(.72,.98)); trait(casse(a,b,.17,6),26,0,2); trait(casse(a,b,.24,5),9,0,0)
    def ep(z,w,to): return lambda u:w*np.interp(u,np.linspace(0,1,len(z)),z)*((1-u)**.7 if to else np.clip(min(u*9,(1-u)*4),0,1))+1.4
    m=masque(W,lambda d:[ruban(d,P,ep(z,w,to)) for P,w,z,to in Ls],H); return teinte(np.zeros(m.shape+(3,))+PALE*.25+BLANC*.75,m,np.ones_like(m),(5,14,34),1.3)
P={'lameA':(lameA,4,2,512,512),'lameB':(lameB,4,2,512,512),'gerbes':(gerbes,4,2,512,512),'eclipse':(eclipse,4,2,512,512),'explosion':(explosion,16,4,256,256),'flammes':(flammes,16,4,256,256),'filaments':(filaments,4,2,512,512),
   'traits':(traits,8,4,128,512),'points':(points,16,4,256,256),'fumee':(fumee,16,4,256,256),'sol':(sol,4,2,512,512),'anneaux':(anneaux,4,2,512,512),'eclairs':(eclairs,8,4,256,512)}
def une(n): f,k,c,w,h=P[n]; assemble([f(i) for i in range(k)],c,w,h).save(f'planches/{n}_brut.png'); return n
if __name__=='__main__':
    with ProcessPoolExecutor(4) as ex: list(ex.map(une,sys.argv[1:] or P))
    W=Image.new('RGB',(4*480,4*480),(96,120,100))
    for q,k in enumerate(P): i=Image.open(f'planches/{k}_brut.png').resize((480,480),Image.LANCZOS); W.paste(i,((q%4)*480,(q//4)*480),i)
    W.save('apercu.jpg',quality=90)
