# mesure_image.py : mesures objectives sur une planche d'aperçu (apercu_planche.js), vue par vue.
#   python3 mesure_image.py apercu.png [autre.png ...] [--vues 4]
# Pour chaque image : la part de pixels de l'armure qui sont brûlés (blancs), presque noirs, et le contraste moyen.
# Le fond sombre et le sol gris sont ignorés. Repères tirés de l'expérience :
#   brûlé > 3 %  : trop de Neon ou de surfaces claires face au soleil, le bloom va tout fondre dans Studio ;
#   noir  > 25 % : armure trop sombre, elle disparaîtra dans une ambiance de nuit (teinter les grandes masses) ;
#   contraste < 25 : plat, manque de liserés, de métal ou de variation entre cellules ; > 70 : criard.
# Les chiffres servent à comparer deux versions d'une même armure ; l'œil reste juge.
import sys
from PIL import Image

args = [a for a in sys.argv[1:] if not a.startswith('--')]
nv = 4
if '--vues' in sys.argv:
    nv = int(sys.argv[sys.argv.index('--vues') + 1])
    args = [a for a in args if a != str(nv)]

for chemin in args:
    im = Image.open(chemin).convert('RGB')
    w, h = im.size
    vues = []
    for k in range(nv):
        v = im.crop((k * w // nv, 60, (k + 1) * w // nv, int(h * 0.86)))
        px = list(v.get_flattened_data() if hasattr(v, "get_flattened_data") else v.getdata())
        perso = [p for p in px if not (p[0] < 40 and p[1] < 40 and p[2] < 45)
                 and not (abs(p[0] - p[1]) < 8 and abs(p[1] - p[2]) < 14 and 50 < p[0] < 110)]
        n = max(1, len(perso))
        brule = sum(1 for p in perso if min(p) > 240) / n
        noir = sum(1 for p in perso if max(p) < 45) / n
        lum = [0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2] for p in perso]
        moy = sum(lum) / n
        ecart = (sum((x - moy) ** 2 for x in lum) / n) ** 0.5
        vues.append((brule, noir, ecart))
    b = max(v[0] for v in vues)
    nz = max(v[1] for v in vues)
    c = sum(v[2] for v in vues) / nv
    alertes = []
    if b > 0.03: alertes.append('éblouit')
    if nz > 0.25: alertes.append('trop sombre')
    if c < 25: alertes.append('plat')
    if c > 70: alertes.append('criard')
    print(f"{chemin.split('/')[-1]:40s} brûlé {100*b:5.1f}%  noir {100*nz:5.1f}%  contraste {c:5.1f}  {' · '.join(alertes) or 'ok'}")
