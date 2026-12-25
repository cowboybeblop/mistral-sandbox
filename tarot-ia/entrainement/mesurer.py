"""Mesures appariées sur les mêmes décisions de fin de donne : instinct, alpha-bêta, élèves.

    python mesurer.py --donnes 400 --plis 6 --mondes 20 100 --devin devin.pt --eleves a.pt b.pt

Chaque joueur choisit sans tricher ; le corrigé à cartes ouvertes sert seulement à noter.
"""
import argparse
import time

import numpy as np
import torch

import arene
import eleve
import moteur as M
from devin import Croyance, charger as charger_devin
from exercices import jouer


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--modele", default="modeles/final.pt")
    p.add_argument("--donnes", type=int, default=400)
    p.add_argument("--graine", type=int, default=62 * 10**9)
    p.add_argument("--plis", type=int, default=6)
    p.add_argument("--mondes", type=int, nargs="*", default=[20])
    p.add_argument("--devin", nargs="*", default=[])
    p.add_argument("--eleves", nargs="*", default=[])
    p.add_argument("--sortie")
    x = p.parse_args()
    torch.set_num_threads(1)
    np.random.seed(0)
    a = arene.charger_acteur(x.modele)
    devins = {d: Croyance(charger_devin(d)) for d in x.devin}
    eleves = {f: eleve.charger(f) for f in x.eleves}
    r, temps = {}, {}

    def noter(t, idx, v, l, inf):
        s = inf[:, M.PLI] >= 18 - x.plis
        idx, v, l, inf = idx[s], v[s], l[s], inf[s]
        if not len(idx):
            return
        g = t.corriger(idx)
        s = ~np.isnan(g).all(1)  # Sans corrigé (trop long), pas de note.
        g, idx, v, l, inf = g[s], idx[s], v[s], l[s], inf[s]
        if not len(idx):
            return
        ok = ~np.isnan(g)
        with torch.no_grad(), arene.autocast():
            lp = torch.log_softmax(a(torch.from_numpy(v).float(), torch.from_numpy(l).bool()).float(), 1).numpy()[:, :78]
        choix = {"instinct": lp.argmax(1)}
        poids = {"hasard": [None] * len(idx), **{d: c(t, idx, v, inf[:, M.JOUEUR]) for d, c in devins.items()}}
        for m in x.mondes:
            for d, b in poids.items():
                e = time.time()
                z = np.stack([t.resoudre(i, m, 3 * 10**6, croyance=b[k])[0] for k, i in enumerate(idx)])
                nom = f"alpha-bêta {m} mondes, tirage {d.split('/')[-1]}"
                temps[nom] = temps.get(nom, 0) + time.time() - e
                # Rien de résolu dans la limite : on garde l'instinct, comme en partie.
                resolu = ~np.isnan(z).all(1)
                choix[nom] = np.where(resolu, np.nan_to_num(z + 0.5 * lp, nan=-1e9).argmax(1), choix["instinct"])
        for f, e in eleves.items():
            h = None
            if e.cfg["dh"]:
                _, _, o, q = t.deviner(idx)
                with torch.no_grad():
                    h = next(d for d in devins.values() if d.m.cfg["histoire"]).resume(o, q, v)
            with torch.no_grad(), arene.autocast():
                z = e(torch.from_numpy(v).float(), h).numpy()
            choix[f"élève {f.split('/')[-1]}"] = np.where(ok, z, -1e9).argmax(1)
        meilleur = np.nanmax(g, 1)
        for n, c in choix.items():
            assert ok[np.arange(len(c)), c].all()
            r.setdefault(n, []).append(meilleur - g[np.arange(len(c)), c])
        r.setdefault("pli", []).append(inf[:, M.PLI])
        r.setdefault("donne", []).append(idx + x.graine)

    # Température nulle : les positions que l'IA rencontre vraiment.
    jouer(a, (np.arange(x.donnes) + x.graine).astype(np.uint64), 0.0, noter=noter, temp=0.0)
    r = {k: np.concatenate(v) for k, v in r.items()}
    if x.sortie:
        np.savez(f"{x.sortie}_{x.graine}.npz", **r)
    for n in (k for k in r if k not in ("pli", "donne")):
        d = r["instinct"] - r[n]
        print(f"{n:55s} perd {r[n].mean():.3f} ; gagne {d.mean():+.3f} ± {1.96 * d.std() / len(d) ** .5:.3f} sur l'instinct ; {1000 * temps.get(n, 0) / len(d):.0f} ms")
