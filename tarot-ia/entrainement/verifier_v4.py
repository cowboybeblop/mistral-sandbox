"""Le branchement Rust de V4 (codage et réseau) contre son propre moteur C++.

    python verifier_v4.py DOSSIER_V4 modeles/v4.pt [donnes]

DOSSIER_V4 contient `tarot.cpp` (branche claude/tarot-ia-instinct). Des donnes sont jouées par V4
en Rust, puis rejouées coup par coup dans son moteur, qui recalcule entrées et décisions.
"""
import ctypes as C
import pathlib
import subprocess
import sys
import tempfile

import numpy as np
import torch

import moteur as M
from exporter import V4, octets

RELAIS = r'''
#include "%s"
// Rejoue une donne ; à chaque décision libre, écrit les entrées (0/1) et le coup préféré.
extern "C" int suivre(const Net *N, const uint8_t *qui, int premier, const uint8_t *enc, int preneur, int contrat,
                      const uint8_t *ecart, const uint8_t *cartes, uint8_t *vues, int *coups) {
    Rng r(1); Partie s; s.donne(r); s.chien = 0; for (int i = 0; i < 4; i++) s.h[i] = 0;
    for (int k = 0; k < 78; k++) if (qui[k] < 4) s.h[qui[k]] |= b(k); else s.chien |= b(k);
    s.premier = s.j = premier; int n = 0, best = -1; float l[85]; int o[400];
    auto noter = [&](M leg, int c) { int m = s.coder(leg, o); memset(vues + n * NX, 0, NX); for (int i = 0; i < m; i++) vues[n * NX + o[i]] = 1; N->voir(o, m, l); coups[n++] = c; };
    for (int e = 0; e < 4; e++) { int p = s.j; noter(0, 0); int a = 0; for (int c = 1; c < 5; c++) if (c - 1 > best && l[78 + c] > l[78 + a]) a = c;
        coups[n - 1] = 78 + a; a = enc[p]; if (a) best = a - 1; s.ench[p] = a + 1; s.nench++; s.j = (p + 1) %% 4; }
    s.prendre(preneur, contrat - 1);
    auto mieux = [&](M leg) { return choisir(l, leg, 0, r, nullptr); };
    for (int i = 0; s.phase == ECART; i++) { M leg = s.ecartables(); noter(leg, 0); coups[n - 1] = mieux(leg); s.ecarter(ecart[i]); }
    for (int i = 0; i < 72; i++) { M leg = s.legales(); noter(leg, 0); coups[n - 1] = mieux(leg); if (!(leg & b(cartes[i]))) return -1 - i; s.poser(cartes[i]); }
    return n;
}
extern "C" Net *charger(const float *p) { Net *N = new Net; N->lire(p); return N; }
'''

if __name__ == "__main__":
    n = int(sys.argv[3]) if len(sys.argv) > 3 else 150
    d = tempfile.mkdtemp()
    f = pathlib.Path(d) / "relais.cpp"
    f.write_text(RELAIS % (pathlib.Path(sys.argv[1]).resolve() / "tarot.cpp"))
    subprocess.run(["g++", "-O2", "-march=native", "-shared", "-fPIC", "-w", "-std=c++17", "-pthread", str(f), "-o", d + "/relais.so"], check=True)
    L = C.CDLL(d + "/relais.so")
    ck = torch.load(sys.argv[2], map_location="cpu", weights_only=True)
    e = {k: v.float() for k, v in ck["acteur"].items()}
    noms = ["t.ec", "t.eg"] + [f"t.blocs.{i}.{x}" for i in range(3) for x in ("ng", "nc", "g1", "g2", "c1", "c2")] + ["t.nc", "t.ng", "sc", "sg"]
    plat = np.concatenate([e[f"{k}.{x}"].numpy().ravel() for k in noms for x in ("weight", "bias")]).astype(np.float32)
    L.charger.restype, L.charger.argtypes = C.c_void_p, [C.c_void_p]
    L.suivre.argtypes = [C.c_void_p, C.c_void_p, C.c_int, C.c_void_p, C.c_int, C.c_int] + [C.c_void_p] * 4
    net = L.charger(plat.ctypes.data)
    o = octets(ck["cfg_acteur"], ck["acteur"], V4)
    rust = M.reseau(o)
    I = M._l
    I.t_inferer.argtypes = [C.c_void_p, C.c_void_p, C.c_void_p, C.c_size_t, C.c_int32, C.c_void_p]
    I.t_vue_v4.argtypes = [C.c_void_p, C.c_void_p, C.c_size_t, C.c_void_p]
    t = M.Tables(np.arange(n) + 6 * 10**12)
    depart = [t.brut(i)[0] for i in range(n)]
    pas, ecarts, actifs, fin = [{} for _ in range(n)], [[] for _ in range(n)], np.arange(n), {}
    while len(actifs):
        v, p = np.empty((len(actifs), M.D_VUE), np.uint8), np.empty((len(actifs), M.N_ACTIONS), np.float32)
        I.t_vue_v4(t.ptr, actifs.ctypes.data, len(actifs), v.ctypes.data)
        I.t_inferer(rust, t.ptr, actifs.ctypes.data, len(actifs), 0, p.ctypes.data)
        a = p.argmax(1).astype(np.int64)
        for k, i in enumerate(actifs):
            b = t.brut(i)[0]
            ph, j = int(b[159]), int(b[158])
            cle = (0, j) if ph == 0 else (1, len(ecarts[i])) if ph == 1 else (3, int(b[150]))
            if ph != 2:
                pas[i][cle] = (v[k], int(a[k]))
            if ph == 1:
                ecarts[i].append(int(a[k]))
        f_ = t.agir(actifs, a)
        for i in actifs[f_]:
            fin[i] = t.brut(i)[0]
        actifs = actifs[~f_]
    vus, faux, bits, dif = np.zeros(4, int), np.zeros(4, int), np.zeros((4, M.D_VUE), int), 0
    for i in range(n):
        q = fin[i]
        if q[152] == 4:
            continue
        # Les coups forcés, joués d'office par le moteur, manquent parmi les écarts : on complète.
        ec = ecarts[i] + [c for c in np.flatnonzero(q[:78] == 5) if c not in ecarts[i]] if q[153] <= 2 else [0] * 6
        ec, cartes, enc = (np.array(x, np.uint8) for x in (ec[:6], q[78:150], np.maximum(q[154:158].astype(int) - 1, 0)))
        vues, coups = np.zeros((90, M.D_VUE), np.uint8), np.zeros(90, np.int32)
        premier = int(q[160])
        m = L.suivre(net, depart[i][:78].astype(np.uint8).ctypes.data, premier, enc.ctypes.data, int(q[152]), int(q[153]),
                     ec.ctypes.data, cartes.ctypes.data, vues.ctypes.data, coups.ctypes.data)
        assert m > 0, f"règles différentes, donne {i}, code {m}"
        ne = 6 if q[153] <= 2 else 0
        cles = [(0, (premier + k) % 4) for k in range(4)] + [(1, k) for k in range(ne)] + [(3, k) for k in range(72)]
        for k, cle in enumerate(cles):
            if cle in pas[i]:
                v, a = pas[i][cle]
                vus[cle[0]] += 1
                faux[cle[0]] += a != coups[k]
                bits[cle[0]] += v != vues[k]
                dif += (v != vues[k]).any()
    for ph, nom in ((0, "enchères"), (1, "écart"), (3, "cartes")):
        print(f"{nom} : {vus[ph]} décisions, {faux[ph]} différentes ; entrées qui diffèrent : "
              f"{ {int(b): int(bits[ph][b]) for b in np.flatnonzero(bits[ph])} }")
    print(f"positions au codage différent : {dif} sur {vus.sum()}")
