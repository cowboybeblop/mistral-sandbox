# Contrôle du contact au sol : hauteur minimale de chaque animation (python sol.py clé …)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from construire import *
for k in sys.argv[1:] or tous():
    j, b = read_glb(os.path.join(SORTIE, k + '.glb')); nd = j['nodes']; par = {c: i for i, n in enumerate(nd) for c in n.get('children', [])}
    pr = j['meshes'][0]['primitives'][0]['attributes']; P = acc(j, b, pr['POSITION']).astype(float); J = acc(j, b, pr['JOINTS_0'])[:, 0]; w = acc(j, b, pr['WEIGHTS_0']); assert (w[:, 0] == 255).all(), k
    sk = j['skins'][0]; ib = acc(j, b, sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1); names = [nd[i]['name'] for i in sk['joints']]; P4 = np.c_[P, np.ones(len(P))]
    skip = [i for i, n in enumerate(names) if n in ('weapon',)]; keep = ~np.isin(J, skip)
    def mat(n, ov):
        t = ov.get('translation', n.get('translation', [0, 0, 0])); q = ov.get('rotation', n.get('rotation', [0, 0, 0, 1])); s = ov.get('scale', n.get('scale', [1, 1, 1])); x, y, z, W = q
        M = np.eye(4); M[:3, :3] = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * W), 2 * (x * z + y * W)], [2 * (x * y + z * W), 1 - 2 * (x * x + z * z), 2 * (y * z - x * W)], [2 * (x * z - y * W), 2 * (y * z + x * W), 1 - 2 * (x * x + y * y)]]) * np.array(s)[None]; M[:3, 3] = t; return M
    res = []
    for an in j['animations']:
        T = sorted({float(t) for s in an['samplers'] for t in acc(j, b, s['input'])[:, 0]}); lo = []; hi = []; first = last = None
        for t in T:
            ov = {}
            for c in an['channels']:
                s = an['samplers'][c['sampler']]; ti = acc(j, b, s['input'])[:, 0]; v = acc(j, b, s['output']); ov.setdefault(c['target']['node'], {})[c['target']['path']] = [float(np.interp(t, ti, v[:, q])) for q in range(v.shape[1])]
            G = {}
            def gl(i):
                if i not in G: G[i] = (gl(par[i]) if i in par else np.eye(4)) @ mat(nd[i], ov.get(i, {}))
                return G[i]
            S = np.stack([gl(i) @ m for i, m in zip(sk['joints'], ib)]); X = np.einsum('nij,nj->ni', S[J], P4)[:, :3]; lo.append(X[keep, 1].min()); hi.append(X[:, 1].max()); first = X if first is None else first; last = X
        res.append('%s %.2f…%.2f fin %.2f h%.1f%s' % (an['name'], min(lo), max(lo), lo[-1], max(hi), '' if an['name'] == 'death' or abs(first - last).max() < 1e-3 else ' BOUCLE!'))
    print('%-12s' % k, ' | '.join(res))
