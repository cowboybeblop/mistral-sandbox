timeout 60 ~/.cargo/bin/lune run exporter; rm -rf g; W=1280 timeout 80 node rendre.js g ${2:-jeu} liste $1; python3 -c "
from PIL import Image
import glob
F=sorted(glob.glob('g/*.jpg')); W=Image.new('RGB',(2000,2000))
for i,f in enumerate(F): a=Image.open(f); a=a.crop((280,0,1000,720)).resize((500,500),Image.LANCZOS); W.paste(a,((i%4)*500,(i//4)*500))
W.save('g.jpg',quality=90)"
