"""Fabrique des exercices corrigés à partir de donnes jouées par l'IA contre elle-même.

    python exercices.py fins  dossier --donnes 100000 --plis 6   # fins de donne, corrigées par l'alpha-bêta
    python exercices.py mains dossier --donnes 40000             # qui tient quoi, à chaque décision

Le corrigé vient de la vraie donne, cartes ouvertes ; l'élève ne voit que sa propre vue.
Apprendre la moyenne du corrigé revient donc à jouer au mieux compte tenu de l'inconnu.
"""
import argparse
import pathlib
import time

import numpy as np
import torch

import arene
import moteur as M

D_STATIQUE = 3 * 78 + 4 + 5 + 24 + 4


@torch.no_grad()
def tirer_coups(acteur, v, l, temp, hasard):
    """Coup du réseau, à température `temp[i]` (0 = coup préféré), au hasard avec probabilité `hasard[i]`."""
    with arene.autocast():
        lo = acteur(torch.from_numpy(v).float(), torch.from_numpy(l).bool()).float().numpy()
    bruit = -np.log(-np.log(np.random.rand(*lo.shape).clip(1e-12, 1 - 1e-12)))
    au_hasard = np.random.rand(len(lo)) < hasard
    s = np.where(au_hasard[:, None], np.where(l > 0, 0, -1e9) + bruit, lo + bruit * temp[:, None])
    return s.argmax(1)


Q = 4 * M.D_COULEUR


def statique(v):
    """Ce que le joueur savait au début du jeu, relu dans ses vues (0/1) : sa main, le chien
    s'il l'a vu, son écart, le preneur, le contrat, les enchères et qui entame."""
    c, a = v[:, :Q].reshape(-1, 4, M.D_COULEUR), v[:, Q:Q + M.D_ATOUT]
    g = v[:, Q + M.D_ATOUT:]
    plan = lambda k: np.concatenate([c[:, :, 14 * k:14 * k + 14].reshape(-1, 56), a[:, 22 * k:22 * k + 22]], 1)
    o = np.concatenate([plan(0) | plan(1), plan(8), plan(9) * g[:, 10:11], g[:, 10:14], g[:, 5:10],
                        g[:, 19:43], np.roll(g[:, 15:19], 1, 1)], 1)
    assert o.shape[1] == D_STATIQUE
    return o


def jouer(acteur, graines, force, jusqu_a=18, noter=None, temp=None):
    """Joue le lot jusqu'au pli `jusqu_a` ; `noter(t, idx, vue, legales, infos)` à chaque décision de jeu."""
    t = M.Tables(graines, force)
    # Une donne sur deux au coup préféré, l'autre selon les probabilités, pour varier les parties.
    temp = (np.random.rand(t.n) < 0.5).astype(np.float32) if temp is None else np.full(t.n, temp, np.float32)
    actifs = np.arange(t.n)
    while len(actifs):
        v, _, l, inf = t.voir(actifs)
        jeu = inf[:, M.PHASE] == M.JEU
        assez = jeu & (inf[:, M.PLI] >= jusqu_a)
        if assez.any():
            actifs, v, l, inf, jeu = actifs[~assez], v[~assez], l[~assez], inf[~assez], jeu[~assez]
            if not len(actifs):
                break
        if noter and jeu.any():
            noter(t, actifs[jeu], v[jeu], l[jeu], inf[jeu])
        actifs = actifs[~t.agir(actifs, tirer_coups(acteur, v, l, temp[actifs], np.zeros(len(actifs))))]
    return t, temp


def fins(acteur, graines, plis, copies):
    """Positions des derniers plis, atteintes par le réseau puis explorées avec un peu de hasard."""
    t0, temp = jouer(acteur, graines, 0.2, 18 - plis)
    vivantes = np.array([i for i in range(t0.n) if t0.brut(i)[0][159] == M.JEU])
    t = t0.copier(np.repeat(vivantes, copies))
    n = np.tile(np.arange(copies), len(vivantes))
    temp, hasard = np.where(n == 0, 0, 1.0), np.where(n == 0, 0.03, 0.15)
    actifs, r = np.arange(t.n), []
    while len(actifs):
        v, _, l, inf = t.voir(actifs)
        g = t.corriger(actifs)
        ok = ~np.isnan(g).all(1)
        _, w, o, q = t.deviner(actifs[ok])
        # Gains ramenés à une unité commune : la marque, vue de l'attaque ou de la défense.
        role = np.where(inf[:, M.JOUEUR] == inf[:, M.PRENEUR], 3, 1) * M.MULT[inf[:, M.CONTRAT]]
        r.append((np.packbits(v[ok], 1), np.nan_to_num(g[ok], nan=-32768).astype(np.int16), role[ok].astype(np.uint8),
                  inf[ok, M.PLI], w, o, q, np.repeat(vivantes, copies)[actifs[ok]].astype(np.int32)))
        actifs = actifs[~t.agir(actifs, tirer_coups(acteur, v, l, temp[actifs], hasard[actifs]))]
    return dict(zip(("vue", "gains", "role", "pli", "verite", "ordre", "qui", "donne"), map(np.concatenate, zip(*r))))


def mains(acteur, graines):
    """Toutes les décisions, avec qui peut tenir et qui tient vraiment chaque carte cachée."""
    r = []

    def noter(t, idx, v, l, inf):
        r.append((np.packbits(v, 1), *t.deviner(idx), inf[:, M.PLI], idx.astype(np.int32), inf[:, M.JOUEUR]))

    jouer(acteur, graines, 0.2, noter=noter)
    return dict(zip(("vue", "permis", "verite", "ordre", "qui", "pli", "donne", "siege"), map(np.concatenate, zip(*r))))


def mains_variees(pop, graines, rng):
    """Comme `mains`, dans des parties jouées par une population : décisions de tous les sièges."""
    t = M.Tables(graines, 0.2)
    qui, a, r = pop.asseoir(t.n, rng, 0.5), np.arange(t.n), []
    while len(a):
        v, _, l, inf = t.voir(a)
        k = (inf[:, M.PHASE] == M.JEU) & (l.sum(1) > 1)
        if k.any():
            r.append((np.packbits(v[k], 1), *t.deviner(a[k]), inf[k, M.PLI], a[k].astype(np.int32), inf[k, M.JOUEUR]))
        a = a[~t.agir(a, pop.coups([t], [a], [qui]))]
    return dict(zip(("vue", "permis", "verite", "ordre", "qui", "pli", "donne", "siege"), map(np.concatenate, zip(*r))))


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("sorte", choices=["fins", "mains"])
    p.add_argument("dossier", type=pathlib.Path)
    p.add_argument("--modele", default="modeles/final.pt")
    p.add_argument("--donnes", type=int, default=4096)
    p.add_argument("--lot", type=int, default=2048)
    p.add_argument("--plis", type=int, default=6)
    p.add_argument("--copies", type=int, default=3)
    p.add_argument("--graine", type=int, default=5 * 10**10)
    p.add_argument("--fils", type=int, default=4)
    p.add_argument("--population", action="store_true", help="mains : adversaires variés (`population.py`)")
    x = p.parse_args()
    torch.set_num_threads(x.fils)
    np.random.seed(x.graine % 2**32)
    if x.population:
        from boucle import Rapide
        from population import Population
        pop, rng = Population(Rapide("modeles/eleve18.pt", 18)), np.random.default_rng(x.graine)
    else:
        a = arene.charger_acteur(x.modele)
    x.dossier.mkdir(parents=True, exist_ok=True)
    debut, n = time.time(), 0
    for k in range(0, x.donnes, x.lot):
        g = (np.arange(x.lot) + x.graine + k).astype(np.uint64)
        if x.population:
            d = mains_variees(pop, g, rng)
        else:
            d = fins(a, g, x.plis, x.copies) if x.sorte == "fins" else mains(a, g)
        np.savez(x.dossier / f"{x.graine + k}.npz", **d)
        n += len(d["pli"])
    print(f"{n} positions, {x.donnes} donnes, {time.time() - debut:.0f} s", flush=True)
