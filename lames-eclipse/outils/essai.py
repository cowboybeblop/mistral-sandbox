# essai.py nom A=fichier.gif B=fichier.gif : meme traitement pour tous (GIF -> 400x400 -> 12 images + 4 grandes au plus fort)
import sys,os
from PIL import Image,ImageChops,ImageStat
from planches_juge import carre
def un(f,o):
    im=Image.open(f); N=im.n_frames; P=[]
    for k in range(48): im.seek(int(N*(k+.5)/48)); P.append(carre(im,400))
    p=[q.resize((80,80)) for q in P]; d=[sum(ImageStat.Stat(ImageChops.difference(x,p[0])).mean) for x in p]; m=max(d)
    act=[k for k in range(48) if d[k]>.10*m]; a,b=max(0,min(act)-2),min(47,max(act)+1)
    W=Image.new('RGB',(1600,1200))
    for i in range(12): W.paste(P[round(a+(b-a)*i/11)],((i%4)*400,(i//4)*400))
    W.save(o+'_suite.jpg',quality=92); ch=[]
    for k in sorted(range(48),key=lambda k:-d[k]):
        if all(abs(k-c)>=3 for c in ch): ch.append(k)
        if len(ch)==4: break
    W=Image.new('RGB',(1280,1280))
    for i,k in enumerate(sorted(ch)): W.paste(P[k].resize((640,640),Image.LANCZOS),((i%2)*640,(i//2)*640))
    W.save(o+'_gros.jpg',quality=92)
d='../juge/essais/'+sys.argv[1]; os.makedirs(d,exist_ok=True)
for a in sys.argv[2:]: l,f=a.split('=',1); un(f,f'{d}/{l}')
