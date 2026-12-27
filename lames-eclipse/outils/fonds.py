# ciel, pierre et herbe : seulement pour l'apercu (dans Roblox : ciel et materiaux du moteur)
import numpy as np
from PIL import Image
from planches import bruit,ss,lire
def tex(v,nom): Image.fromarray(np.uint8(np.clip(v,60,255))).convert('RGB').save(nom)
n=1024
tex(206+bruit(n,2,6,3)*4+bruit(n,40,130,4)*24+np.maximum(0,bruit(n,140,400,5))*30,'planches/herbe.png')
tex(222+bruit(n,2,7,6)*2+bruit(n,14,60,7)*3+bruit(n,160,480,8)*8,'planches/beton.png')
b=bruit(n,3,9,9); tex(206+18*ss(-.2,.25,b)-22*ss(.5,.8,bruit(n,6,18,10))+bruit(n,60,260,11)*10,'planches/roche.png')
W,H=2048,1024; y=np.linspace(1,0,H)[:,None]; x=np.linspace(-1,1,W)[None,:]*np.ones((H,1)); Y=y*np.ones((1,W))
c=np.array((178,216,250.))*(1-ss(0,.5,Y))[...,None]+np.array((58,140,236.))*ss(0,.5,Y)[...,None]
b1,b2,b3=bruit(512,3,7,8),bruit(512,9,40,9),bruit(512,30,110,12)
def dens(u,v): return lire(b1,u*1.6,v*3.4)+.42*lire(b2,u*1.6,v*3.0)+.16*lire(b3,u*1.5,v*2.6)
q=dens(x,Y); m=.92*ss(1.05-.9*ss(.30,.05,Y),2.5-.9*ss(.30,.05,Y),q)*ss(.0,.05,Y)*ss(.62,.22,Y); lum=np.clip(.62+.30*(dens(x,Y)-dens(x+.006,Y+.035))+.16*q,0,1)
nu=np.array((255,255,255.))*lum[...,None]+np.array((168,192,226.))*(1-lum)[...,None]
Image.fromarray(np.uint8(np.clip(c*(1-m[...,None])+nu*m[...,None],0,255))).save('planches/ciel.png')
