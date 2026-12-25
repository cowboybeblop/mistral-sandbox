"""Compare le Champion R3 du moteur à son code d'origine (`encoder.py`) : entrées, puis décisions.

    python verifier_champion.py model.pt encoder.py modeles/champion.bin [donnes]
"""
import ctypes as C
import importlib.util
import sys

import numpy as np
import torch

import moteur as M


def etat(b):
    """Position brute (`t_brut`) -> arguments de `encode_state_bits`, le joueur au trait à la place 0."""
    b = b.astype(int)
    pli = [int(c) for c in b[78 + 4 * b[161]:78 + b[150]]]
    moi, lieu = b[158], b[:78]
    # L'écart est rangé avec les cartes jouées ; en garde sans et garde contre, le chien reste un chien.
    loc = np.where(lieu < 4, (lieu - moi) % 4, np.where((lieu == 6) | (b[153] < 3), 6, 5))
    loc[pli] = 4
    c = next((c for c in pli if c != 77), None)
    famille = None if c is None else "atout" if c >= 56 else ("pique", "coeur", "carreau", "trefle")[c // 14]
    return loc, pli, 0, -len(pli) % 4, famille, b[153], (b[152] - moi) % 4


def coder(E, loc, pli, moi, entameur, famille, contrat, preneur):
    """`encode_state_bits` de `load_model.py`."""
    x = np.zeros(E.V1_DIM, np.float32)
    x[np.arange(78) * 8 + loc] = 1
    for i, c in enumerate(pli):
        x[624 + i * 78 + c] = 1
    x[[936 + moi, 940 + entameur, 1028, 1029 + contrat, 1035 + preneur]] = 1
    if famille:
        x[944 + E.TRICK_SUITS.index(famille)] = 1
    for p in range(4):
        x[950 + 19 * p + (loc == p).sum()] = 1
    return np.r_[x, np.array(E.extras_row(loc.tolist(), pli, moi, entameur, famille), np.float32)]


if __name__ == "__main__":
    spec = importlib.util.spec_from_file_location("encoder", sys.argv[2])
    E = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(E)
    d = torch.load(sys.argv[1], map_location="cpu", weights_only=True)
    n = int(sys.argv[4]) if len(sys.argv) > 4 else 150
    bot, t, i = M.champion(open(sys.argv[3], "rb").read()), M.Tables(np.arange(n) + 3 * 10**9, 0.5), np.arange(n)
    vus = faux = autres = 0
    contrats = np.zeros(5, int)
    ecart = 0.0
    while len(i):
        _, _, l, inf = t.voir(i)
        k = np.flatnonzero(inf[:, M.PHASE] == M.JEU)
        # Enchères du bot à règles, pour voir tous les contrats.
        a = np.where(inf[:, M.PHASE] == M.JEU, t.bot(i, M.HASARD), t.bot(i, M.REGLES))
        if len(k):
            p, x = t.champion(i[k], bot, 0, entrees=True)
            b = np.empty((len(k), 162), np.uint8)
            for q, j in enumerate(i[k]):
                M._l.t_brut(t.ptr, int(j), b[q].ctypes.data)
            y = np.stack([coder(E, *etat(z)) for z in b])
            with torch.no_grad():
                h = torch.from_numpy(y)
                for c in (0, 2, 4):
                    h = h @ d[f"net.{c}.weight"].t() + d[f"net.{c}.bias"]
                    h = h.relu() if c < 4 else h
                r = h.masked_fill(torch.from_numpy(l[k, :78] == 0), -1e9).softmax(1).numpy()
            vus += len(k)
            contrats += np.bincount(b[:, 153], minlength=5)
            faux += (np.abs(x - y).max(1) > 1e-6).sum()
            autres += (p.argmax(1) != r.argmax(1)).sum()
            ecart = max(ecart, np.abs(p - r).max())
            # Une fois sur deux il joue, sinon une carte au hasard : des positions variées.
            joue = np.random.default_rng(vus).random(len(k)) < 0.5
            a[k[joue]] = p.argmax(1)[joue]
        i = i[~t.agir(i, a)]
    print(f"{vus} positions : {faux} entrées différentes, {autres} choix différents, écart maximal de probabilité {ecart:.5f}")
    print("par contrat :", dict(zip(("petite", "garde", "garde sans", "garde contre"), contrats[1:].tolist())))
