"""Quels mondes imaginés font choisir les meilleures cartes ? Un banc précis et rapide.

Des positions tirées au sort dans de vraies parties ; chaque méthode y choisit une carte par
simulation, puis cette carte est jouée dans la vraie donne, finie par les vrais joueurs. Les
méthodes sont comparées position par position : seules comptent celles où elles diffèrent.

    python juger_mondes.py --positions 400 [--autres] suite1.pt suite2.pt ... --devin devin2.pt
"""
import argparse
import time

import numpy as np
import torch

import moteur as M
import suite as Q
from boucle import Rapide
from exporter import octets, octets_eleve, ACTEUR
from population import Population


def positions(pop, n, graine, part, premier, rng):
    """Une position au plus par partie, au trait de notre IA, à partir du pli `premier`."""
    t = M.Tables((np.arange(n) + graine).astype(np.uint64), 0.0)
    qui = pop.asseoir(n, rng, part)
    pli = rng.integers(premier, 17, n)
    r, pris = np.arange(n), []
    while len(r):
        _, _, l, inf = t.voir(r)
        bon = (inf[:, M.PHASE] == M.JEU) & (inf[:, M.PLI] >= pli[r]) & (l.sum(1) > 1) & (qui[r, inf[:, M.JOUEUR]] == 0)
        pris.append(r[bon])
        r = r[~bon]
        if len(r):
            r = r[~t.agir(r, pop.coups([t], [r], [qui]))]
    return t, np.concatenate(pris), qui


def qualite(verite, w, m):
    """Surprise (nats) des vraies mains selon `m` mondes : par carte, puis par nombre de cartes
    d'une même famille chez un joueur, qui dépend de toute la main à la fois."""
    n = len(verite)
    w, cachee = w.reshape(n, m, 78), verite != 255
    p = np.stack([(w == q).mean(1) for q in (1, 2, 3, 4)], -1) * m / (m + 2) + 0.5 / (m + 2)
    v = np.where(cachee, verite, 1).astype(int) - 1
    libre = cachee & (np.stack([(w == q).any(1) for q in (1, 2, 3, 4)], -1).sum(-1) > 1)
    carte = -np.log(np.take_along_axis(p, v[..., None], 2)[..., 0])
    carte = (carte * libre).sum(1) / np.maximum(libre.sum(1), 1)
    long_, k = np.zeros(n), 0
    for d, f in ((0, 14), (14, 28), (28, 42), (42, 56), (56, 77)):
        for q in (1, 2, 3):
            vraie, monde = (verite[:, d:f] == q).sum(1), (w[:, :, d:f] == q).sum(2)
            # Un soupçon de lissage vers les longueurs voisines, égal pour toutes les méthodes.
            e = np.abs(monde - vraie[:, None])
            long_ -= np.log((np.where(e == 0, 0.9, np.where(e == 1, 0.045, 0.001))).mean(1))
            k += 1
    return carte, long_ / k


def ic(d):
    return f"{d.mean():+.2f} ± {1.96 * d.std(ddof=1) / len(d) ** 0.5:.2f}"


def ic3(d):
    return f"{d.mean():+.4f} ± {1.96 * d.std(ddof=1) / len(d) ** 0.5:.4f}"


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("suites", nargs="*")
    p.add_argument("--devin", nargs="*", default=[], help="autres devins à comparer")
    p.add_argument("--annonces", default="modeles/final.pt")
    p.add_argument("--fils", type=int, default=4)
    p.add_argument("--positions", type=int, default=400)
    p.add_argument("--mondes", type=int, default=30)
    p.add_argument("--premier", type=int, default=6, help="premier pli où l'IA simule")
    p.add_argument("--graine", type=int, default=97 * 10**11)
    p.add_argument("--mains", action="store_true", help="juge les mains imaginées, sans jouer")
    p.add_argument("--part", type=float, default=1.0, help="chance que chaque place soit tenue par nous")
    x = p.parse_args()
    torch.set_num_threads(x.fils)
    rng = np.random.default_rng(x.graine % 2**32)
    pop = Population(Rapide("modeles/eleve18.pt", 18, x.annonces))
    t, i, qui = positions(pop, 2 * x.positions, x.graine, x.part, x.premier, rng)
    i = i[:x.positions]
    _, _, l, inf = t.voir(i)
    j = inf[:, M.JOUEUR]
    if x.mains:
        import devin as D
        _, verite, _, _ = t.deviner(i)
        v = t.voir(i)[0]
        r = {}
        for nom in ["hasard", "devin"] + x.devin:
            c = None if nom == "hasard" else D.Croyance(D.charger("modeles/devin.pt" if nom == "devin" else nom))(t, i, v, j)
            r[nom] = qualite(verite, t.mondes(i, x.mondes, c).deviner(np.arange(len(i) * x.mondes))[1], x.mondes)
        for s in x.suites:
            w = t.imaginer(i, M.suite(Q.octets(Q.charger(s))), x.mondes)
            r[s] = qualite(verite, w.deviner(np.arange(w.n))[1], x.mondes)
        for nom, (a, b) in r.items():
            print(f"{nom[-24:]:24} surprise par carte {a.mean():.3f} (devin {ic3(a - r['devin'][0])})   "
                  f"par longueur {b.mean():.3f} (devin {ic3(b - r['devin'][1])})", flush=True)
        raise SystemExit
    # Ce que chaque carte rapporte vraiment.
    pos, act = np.nonzero(l[:, :78])
    c = t.copier(i[pos])
    pop.finir([c], [np.flatnonzero(~c.agir(np.arange(c.n), act))], [qui[i[pos]]])
    vrai = np.full((len(i), 78), -1e9)
    vrai[pos, act] = c.resultats()[np.arange(c.n), j[pos]]
    f = torch.load("modeles/final.pt", map_location="cpu", weights_only=True)
    o = [octets(f["cfg_acteur"], f["acteur"], ACTEUR), octets_eleve("modeles/eleve18.pt"), octets_eleve("modeles/devin.pt")]
    acteur, eleve, devin = map(M.reseau, o)
    autres = {d: dict(devin=M.reseau(octets_eleve(d))) for d in x.devin}
    k = np.arange(len(i))
    # Ramené à l'unité du contrat : une garde contre ne doit pas peser six petites.
    unite = M.MULT[inf[:, M.CONTRAT]] * np.where(j == inf[:, M.PRENEUR], 3, 1)
    choix = dict(instinct=pop.bots[0].choisir(t, i))
    for nom, a in dict(hasard={}, devin=dict(devin=devin), **autres, **{s: dict(suite=M.suite(Q.octets(Q.charger(s)))) for s in x.suites}).items():
        d = time.time()
        choix[nom] = t.simuler(i, acteur, eleve, 18, mondes=x.mondes, **a)
        print(f"{nom}: {time.time() - d:.0f} s", flush=True)
    base = vrai[k, choix["devin"]]
    print(f"{len(i)} positions ; le plafond (cartes ouvertes) : {ic(vrai.max(1) - base)} par rapport au devin, "
          f"par unité {ic((vrai.max(1) - base) / unite)}")
    for nom, a in choix.items():
        print(f"{nom[-24:]:24} {ic(vrai[k, a] - base)} par décision, par unité {ic((vrai[k, a] - base) / unite)}, choix différents {np.mean(a != choix['devin']):.0%}")
