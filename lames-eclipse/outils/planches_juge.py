import json,random,sys
from PIL import Image,ImageDraw
from concurrent.futures import ProcessPoolExecutor
CACHE=['PainC','Tiger_F','Eagle_C','Dark_Blade_Z','Leopard_F','Diamond_X','Midnight_Blade_X','Rocket_C','Creation_Z','Mammoth_V','Sharkman_Karate_X','Electric_Claw_C','Dragonstorm_X','Tushita_X','Leopard_C']
FAIBLE=[f'{n}_M1' for n in ('Buddy_Sword','Canvander','Cursed_Dual_Katana','Dark_Blade','Gravity_Blade','Koko','Midnight_Blade','Rengoku','Saber','Shark_Anchor','Spikey_Trident','Tushita','Yama','Dragon_Talon','Death_Step','Superhuman')]+['Buddy_Sword_X','Buddy_Sword_Z','OGcombo-ezgif.com-speed','Creation_F','Control_ZB']
def carre(im,w):
    f=im.convert('RGB'); s=min(f.size); x=(f.width-s)//2; y=(f.height-s)//2; return f.crop((x,y,x+s,y+s)).resize((w,w),Image.LANCZOS)
def cases(f,fr,w):
    im=Image.open(f); N=im.n_frames; L=[]
    for q in fr: im.seek(min(N-1,int(q*N))); L.append(carre(im,w))
    return L
def bande(a):  # 6 images dans l'ordre, prises pendant la partie active
    n,N,ch=a; d,f=max(0,min(ch)/N-.12),min(.97,max(ch)/N+.06); return cases(f'img/{n}.gif',[d+(f-d)*k/5 for k in range(6)],256)
def grande(a): n,N,ch=a; return cases(f'img/{n}.gif',[c/N for c in ch[:3]],512)
if __name__=='__main__':
    I=json.load(open('index.json')); T=[(r[0],r[2],r[5]) for r in I if r[0] not in CACHE+FAIBLE]; random.Random(4).shuffle(T); print(len(T),'attaques pour apprendre')
    with ProcessPoolExecutor(4) as ex:
        B=list(ex.map(bande,T,chunksize=4)); GR=[t for t in T if t[0] in ('Dragon_M1','PainV','Kitsune_F','T-Rex_F','Sanguine_Art_M1','Tiger_C_(Blazing_Form)','Pole_(2nd_Form)_X','Mammoth_X','Diamond_C','Sound_C','Shark_Anchor_Z','Rocket_X','Creation_X','True_Triple_Katana_Z')]; G=list(ex.map(grande,GR))
    k=0
    for p in range(0,len(T),4):
        k+=1; W=Image.new('RGB',(1536+0,4*272),(15,15,15)); D=ImageDraw.Draw(W)
        for j,(t,b) in enumerate(zip(T[p:p+4],B[p:p+4])):
            D.text((4,j*272+2),t[0].replace('_',' '),fill=(255,255,0))
            for i,q in enumerate(b): W.paste(q,(i*256,j*272+16))
        W.save(f'../juge/entrainement/{k:02d}.jpg',quality=88)
    for p in range(0,len(GR),2):
        k+=1; W=Image.new('RGB',(1536,1024))
        for j,g in enumerate(G[p:p+2]):
            for i,q in enumerate(g): W.paste(q,(i*512,j*512))
        W.save(f'../juge/entrainement/{k:02d}.jpg',quality=90)
    print(k,'planches')
