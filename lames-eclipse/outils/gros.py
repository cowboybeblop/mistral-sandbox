import sys
from PIL import Image
# gros.py sortie largeurCase colonnes nom:im,im,... 
o,w,c=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); L=[]
for a in sys.argv[4:]:
    n,k=a.rsplit(':',1); im=Image.open(f'img/{n}.gif'); N=im.n_frames
    for q in k.split(','):
        im.seek(min(N-1,int(float(q)*N))); f=im.convert('RGB'); s=min(f.size); x=(f.width-s)//2; y=(f.height-s)//2; L.append(f.crop((x,y,x+s,y+s)).resize((w,w),Image.LANCZOS))
R=(len(L)+c-1)//c; W=Image.new('RGB',(c*w,R*w))
for i,f in enumerate(L): W.paste(f,((i%c)*w,(i//c)*w))
W.save(o,quality=88)
