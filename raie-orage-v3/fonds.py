# ciel, beton et herbe : seulement pour l'apercu (dans Roblox : ciel et materiaux du moteur)
import numpy as np
from PIL import Image
from planches import bruit,ss,lire
r=np.random.default_rng(1)
def tex(n,amp,gros,nom):
    v=bruit(n,2,9,3)*gros+bruit(n,40,200,4)*amp; Image.fromarray(np.uint8(np.clip(238+v,120,255))).convert('RGB').save(nom)
tex(512,9,3.5,'planches/beton.png'); tex(512,26,8,'planches/herbe.png')
W,H=2048,1024; y=np.linspace(1,0,H)[:,None]; x=np.linspace(-1,1,W)[None,:]*np.ones((H,1)); Y=y*np.ones((1,W))
c=np.array((196,224,250.))*(1-ss(0,.55,Y))[...,None]+np.array((52,128,226.))*ss(0,.55,Y)[...,None]
b1,b2=bruit(512,3,7,8),bruit(512,9,40,9); n=lire(b1,x*2,Y*4.5)+.28*lire(b2,x*2,Y*3.2)
m=ss(.75,1.6,n)*ss(.05,.16,Y)*ss(.9,.45,Y)*.9; omb=ss(.4,1.9,lire(b1,x*2,Y*3.2+.05)+.45*lire(b2,x*2,Y*3.2+.05))
nu=np.array((255,255,255.))*omb[...,None]+np.array((206,222,244.))*(1-omb)[...,None]
Image.fromarray(np.uint8(np.clip(c*(1-m[...,None])+nu*m[...,None],0,255))).save('planches/ciel.png')
