# PNG -> palette 256 (avec alpha) + LZ4 (bloc) + base64, decodable en Luau pur
import sys,base64,json
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
import numpy as np, lz4.block
def f(n):
    a=Image.open(f'planches/{n}_brut.png').convert('RGBA');x=np.array(a);x[x[...,3]<6]=0;a=Image.fromarray(x)
    q=a.quantize(256,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE);p=np.array(q.getpalette('RGBA'),dtype=np.uint8).reshape(-1,4);i=np.array(q,dtype=np.uint8)
    v=p[i];Image.fromarray(v).save(f'planches/{n}.png')
    pal=np.zeros((256,4),np.uint8);pal[:len(p)]=p
    d=base64.b64encode(pal.tobytes()+lz4.block.compress(i.tobytes(),mode='high_compression',compression=12,store_size=False)).decode()
    open(f'planches/{n}.b64','w').write(d);open(f'planches/{n}.rgba','wb').write(v.tobytes());return n,a.width,a.height,len(d)
with ProcessPoolExecutor(4) as e: L=list(e.map(f,['lameA','lameB','gerbes','eclipse','explosion','flammes','filaments','traits','points','fumee','sol','anneaux','eclairs']))
json.dump({n:[w,h] for n,w,h,_ in L},open('planches/tailles.json','w'));print(L,sum(l[3] for l in L))
