"""Audit du monde AVANT tout agent : ce que chaque sens peut dire, au contact d'un objet."""
import sys, time
import numpy as np
import torch
from .especes import construire, separer
from .monde import *

torch.set_num_threads(4)
e, noms, genre = construire()


def echantillon(ind, n=24000, graine=0):
    w = Monde(e, ind, E=2000, graine=graine)
    X, Y = {s: [] for s in SENS}, []
    for _ in range(n // 2000):
        w._naitre(np.ones(w.E, bool))
        w.t[:] = 0                                   # plein jour
        st = w.stade(); i = (st != ABSENT).argmax(1); E = np.arange(w.E)
        w.pos = w.ppos[E, i].copy()
        k, s = w.esp[E, i], st[E, i]
        # Léchée : sur un objet trop dur on ne goûte que la surface (x0,3).
        att = np.where(e["fermete"][k, s] > w.MORSURE, .3, 1.)[:, None]
        w.langue = np.concatenate([e["gout"][k, s] * att, np.ones((w.E, 1))], 1)
        o = w.observer()
        for q in SENS: X[q].append(o[q])
        tox, dur = e["toxine"][k, s] > .2, e["fermete"][k, s] > w.MORSURE
        Y.append(np.where(dur, 2, np.where(tox, 1, np.where(e["energie"][k, s] > .03, 0, 3))))
    return {q: np.concatenate(v) for q, v in X.items()}, np.concatenate(Y)


def sonde(ens, Xa, ya, Xt, yt):
    f = lambda X: torch.tensor(np.concatenate([X[q] for q in ens], 1))
    A, T = f(Xa), f(Xt); mu, sd = A.mean(0), A.std(0) + 1e-3
    A, T = (A - mu) / sd, (T - mu) / sd
    torch.manual_seed(0)
    net = torch.nn.Sequential(torch.nn.Linear(A.shape[1], 64), torch.nn.ReLU(), torch.nn.Linear(64, 32), torch.nn.ReLU(), torch.nn.Linear(32, 4))
    opt, y = torch.optim.Adam(net.parameters(), 2e-3, weight_decay=1e-4), torch.tensor(ya)
    for _ in range(12):
        for b in torch.randperm(len(y)).split(256):
            opt.zero_grad(); torch.nn.functional.cross_entropy(net(A[b]), y[b]).backward(); opt.step()
    p = net(T).argmax(1).numpy()
    return [(p == yt).mean()] + [(p[yt == c] == c).mean() for c in range(4)]


if __name__ == "__main__":
    c, n = separer(genre, 0)
    print(len(noms), "espèces | jamais vues :", ", ".join(noms[i] for i in n if genre[i] in ("fruit", "toxique")))
    Xa, ya = echantillon(c); Xt, yt = echantillon(c, 8000, 1); Xn, yn = echantillon(n, 8000, 2)
    print("part [nourrit, poison, trop dur, neutre] connues", np.bincount(yt, minlength=4) / len(yt))
    print(f"{'sens':28} connues: tout  nour  pois  dur  neut | nouvelles: tout  nour  pois  dur  neut")
    for ens in [(s,) for s in SENS] + [tuple(x for x in SENS if x != s) for s in SENS] + [SENS]:
        a, b = sonde(ens, Xa, ya, Xt, yt), sonde(ens, Xa, ya, Xn, yn)
        print(f"{'+'.join(ens):28}         " + " ".join(f"{100*x:5.0f}" for x in a) + "  |           " + " ".join(f"{100*x:5.0f}" for x in b))
    w = Monde(e, c, E=256, graine=3); t = time.time()
    r = np.random.default_rng(0); ages = []; causes = []
    for _ in range(1000):
        _, _, fin, info = w.pas(r.integers(0, 7, 256)); ages += list(info["age"][fin])
    print(f"hasard : vie moyenne {np.mean(ages):.0f} pas ; {1000*256/(time.time()-t):.0f} pas/s")
