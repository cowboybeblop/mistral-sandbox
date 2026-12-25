# Usage : python construire.py [clé …]   (sans argument : tout ; « manifeste » : seulement le manifeste)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from origami import *
import importlib
def tous():
    R = {}
    for n in ('animaux', 'froisses', 'habitants', 'compagnons', 'bibliotheque', 'theatre', 'dessous'):
        if os.path.exists(os.path.join(ICI, n + '.py')): R.update(importlib.import_module(n).TOUS)
    return R
def manifeste():
    M = {}; tot = 0; err = []
    for f in sorted(os.listdir(SORTIE)):
        if not f.endswith('.glb'): continue
        p = os.path.join(SORTIE, f); j, b = read_glb(p); k = f[:-4]; tot += os.path.getsize(p)
        def tb(ms):
            t = 0; lo = [9e9] * 3; hi = [-9e9] * 3
            for mi in ms:
                for pr in j['meshes'][mi]['primitives']:
                    t += j['accessors'][pr['indices']]['count'] // 3; a = j['accessors'][pr['attributes']['POSITION']]
                    lo = [min(x, y) for x, y in zip(lo, a['min'])]; hi = [max(x, y) for x, y in zip(hi, a['max'])]
                    if 'COLOR_0' not in pr['attributes']: err.append(k + ' sans COLOR_0')
                    if k != 'items' and not {'JOINTS_0', 'WEIGHTS_0'} <= set(pr['attributes']): err.append(k + ' sans poids')
            return t, [round(y - x, 2) for x, y in zip(lo, hi)]
        t, s = tb(range(len(j['meshes'])))
        if k == 'items': M[k] = dict(tris=t, nodes={n['name']: dict(tris=tb([n['mesh']])[0], size=tb([n['mesh']])[1]) for n in j['nodes'] if 'mesh' in n}); continue
        if len(j.get('skins', [])) != 1 or len(j['meshes']) != 1 or len(j['meshes'][0]['primitives']) != 1 or len(j['materials']) != 1: err.append(k + ' : maillage/skin/matériau multiple')
        M[k] = dict(tris=t, bones=len(j['skins'][0]['joints']), anims=[a['name'] for a in j['animations']], size=s)
    with open(os.path.join(SORTIE, 'manifest.json'), 'w') as f: f.write('{\n' + ',\n'.join(' ' + json.dumps(k) + ': ' + json.dumps(v, ensure_ascii=False) for k, v in M.items()) + '\n}\n')
    print('manifeste :', len(M), 'fichiers,', tot // 1024, 'Ko', '| ERREURS : ' + '; '.join(err) if err else '| tout est conforme')
if __name__ == '__main__':
    a = sys.argv[1:]; R = tous()
    if a != ['manifeste']:
        for k in [x for x in a if x != 'manifeste'] or list(R) + ['items']:
            if k == 'items': import objets; objets.build()
            else: R[k]().export()
    if not a or 'manifeste' in a: manifeste()
