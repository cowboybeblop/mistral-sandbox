# Terres Pliées — peint toutes les matières et les range dans textures/*.webp (python3 outils/textures/construire.py [noms…])
# couleur.webp : RVB · relief.webp : pentes X puis Y, en gris · matiere.webp : découpe, brillance, lueur (sans perte)
import json, os, re, subprocess, sys, time
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
import matieres
import origami  # la charte papier repeint par-dessus
import theatre
import sousol    # « Sous la Feuille » : gros grains peints, et les régions du dessous
from papier import S, Tex, hexa
ICI = os.path.dirname(os.path.abspath(__file__)); JEU = os.path.normpath(os.path.join(ICI, '..', '..')); C = 16
def noms(): return json.loads(subprocess.check_output(['node', '-e', "const fs=require('fs'),vm=require('vm');for(const f of['data','build','core','sous-sol'])vm.runInThisContext(fs.readFileSync(process.argv[1]+'/js/'+f+'.js','utf8'));console.log(JSON.stringify(TP.texList))", JEU]))
MOY = json.load(open(os.path.join(ICI, 'moyennes.json')))
CLAIR = set('tallgrass flower_red flower_blue flower_white mushroom reed bamboo berrybush berrybush0 wheat0 wheat1 wheat2 env_plant sk_flower coral_red coral_yellow seagrass ladder glass flame wordgrass quill banner cutgrass cutflower star_hang rope'.split())
def un(n): t = Tex(n, clear=n in CLAIR); matieres.P[n](t); return n, t.finish(MOY.get(n))
if __name__ == '__main__':
    L = noms(); manque = [n for n in L if n not in matieres.P]; print('manquantes', manque); choix = sys.argv[1:]; t0 = time.time(); R = {}
    with ProcessPoolExecutor() as ex:
        for n, r in ex.map(un, [n for n in (choix or L) if n in matieres.P]): R[n] = r
    print(len(R), 'matières', round(time.time() - t0, 1), 's')
    if choix: import pickle; pickle.dump(R, open(os.environ.get('SORTIE', '/tmp/essai.pkl'), 'wb')); sys.exit()
    H = -(-len(L) // C); D = os.path.join(JEU, 'textures'); os.makedirs(D, exist_ok=True); col = np.zeros((H * S, C * S, 3), np.uint8); rel = np.full((2 * H * S, C * S), 128, np.uint8); mat = np.zeros((H * S, C * S, 3), np.uint8)
    for k, n in enumerate(L):
        r = R[n]; y, x = k // C * S, k % C * S; q = np.s_[y:y + S, x:x + S]; col[q] = r['col']; rel[q] = r['nx']; rel[y + H * S:y + H * S + S, x:x + S] = r['ny']; mat[q] = np.stack([r['a'], r['gl'] // 6 * 6, r['em'] // 6 * 6], 2)
    Image.fromarray(col).save(D + '/couleur.webp', quality=86, method=6); Image.fromarray(rel).save(D + '/relief.webp', quality=72, method=6); Image.fromarray(mat).save(D + '/matiere.webp', lossless=True, method=6, quality=100)
    json.dump({'cote': S, 'colonnes': C, 'noms': L}, open(D + '/index.json', 'w'), separators=(',', ':'))
    for f in os.listdir(D): print(f, os.path.getsize(D + '/' + f) // 1024, 'Ko')
