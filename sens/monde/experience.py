"""Tests mono-sens puis combinés, sur cartes neuves et espèces jamais vues.

    python3 -m monde.experience <vue+odeur|corps|hasard|expert> <graine> [pas]
"""
import json
import os
import sys
import time

import numpy as np
import torch

from .agent import juger, tenseurs, vivre
from .especes import construire, separer
from .memoire import MondeMemoire
from .monde import DORMIR, MANGER, Monde

torch.set_num_threads(1)
e, noms, genre = construire()


def expert(w):
    """Repère haut : connaît la vérité et toute la carte, va au plus proche de ce qu'il lui faut."""
    G = w.G

    def vers(cible, ok):
        d = (cible - w.pos[:, None] + G // 2) % G - G // 2
        dist = np.where(ok, np.abs(d).sum(-1), 999)
        i = dist.argmin(1)
        v = d[np.arange(w.E), i]
        a = np.where(np.abs(v[:, 0]) >= np.abs(v[:, 1]), np.where(v[:, 0] < 0, 0, 1), np.where(v[:, 1] < 0, 2, 3))
        return np.where(dist.min(1) == 0, MANGER, a), dist.min(1) < 999

    def choisir(o):
        c, s = w.corps, w.stade()
        t = np.minimum(s, 2)
        la = s != 3
        sain = la & (e["toxine"][w.esp, t] < .06) & (e["fermete"][w.esp, t] <= w.MORSURE)
        nour = sain & (e["energie"][w.esp, t] > .03)
        a = np.full(w.E, DORMIR)
        for besoin, cible, ok in (
                ((c["vitc"] < .3) & (c["ventre"] < .8), w.ppos, sain & (e["vitc"][w.esp, t] > .1)),
                ((c["energie"] < .7) & (c["ventre"] < .8), w.ppos, nour),
                (c["eau"] < .45, w.mare, np.ones((w.E, w.MARES), bool)),
                (c["sang"] + c["toxine"] > .2, w.ppos, la & (e["adsorbant"][w.esp, t] > .5))):
            v, existe = vers(cible, ok)
            a = np.where(besoin & existe, v, a)
        return np.where(c["fatigue"] > .85, DORMIR, a)
    return choisir


def une(nom, graine, pas=400_000):
    t0, (c, n) = time.time(), separer(genre, graine)
    sens = () if nom in ("corps", "hasard", "expert") else tuple(nom.split("+"))
    monde = MondeMemoire if "memoire" in sens else Monde
    if nom in ("hasard", "expert"):
        net = None
    else:
        net = vivre(monde(e, c, E=128, graine=graine), sens, pas, graine=graine)
    if net and os.environ.get("SENS_GARDER"):
        torch.save(net.state_dict(), f"{os.environ['SENS_GARDER']}/{nom}.{graine}.pt")
    res = dict(sens=nom, graine=graine, pas=pas, params=net.taille if net else 0)
    for cle, ind, g in (("connues", c, 9000), ("nouvelles", n, 9500)):
        w = monde(e, ind, E=512, graine=g + graine)          # cartes neuves, les mêmes pour tous
        r = np.random.default_rng(graine)
        if nom == "hasard":
            f = lambda o: r.integers(0, 7, w.E)
        elif nom == "expert":
            f = expert(w)
        else:
            def f(o):
                with torch.no_grad():
                    a = net(tenseurs(o, net.sens)).numpy().argmax(1)
                h = r.random(w.E) < .02                      # évite de rester coincé
                return np.where(h, r.integers(0, 7, w.E), a)
        res[cle] = juger(w, f)
    if nom not in ("hasard", "expert"):
        from .diagnostic import mesurer
        res["cherche"] = mesurer(nom, graine, net=net)
    res["secondes"] = round(time.time() - t0)
    return res


if __name__ == "__main__":
    print(json.dumps(une(sys.argv[1], int(sys.argv[2]), *map(int, sys.argv[3:])), ensure_ascii=False), flush=True)
