set -e; timeout 60 node planches.js >/dev/null; python3 encoder.py >/dev/null
python3 -c "
from PIL import Image
for n in ['raie1','raie2','explosion','colonne','sol','petits','ecran']: open(f'planches/{n}.rgba','wb').write(Image.open(f'planches/{n}.png').tobytes())"
L=~/.cargo/bin/lune; (timeout 90 $L run tester > d/t.log 2>&1 & timeout 90 $L run exporter > d/e.log 2>&1 & timeout 90 $L run assembler Raie_dOrage.rbxl > d/a.log 2>&1 & wait)
for f in t e a; do tail -n 3 d/$f.log; done
