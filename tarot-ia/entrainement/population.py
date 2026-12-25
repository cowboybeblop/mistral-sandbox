"""Des adversaires variés, pour ne pas apprendre à battre seulement ses propres copies.

Formé contre lui-même seul, un réseau d'annonces gagnait 2,9 points par donne contre ses copies et
en perdait 6,7 contre le bot à règles : son écart trompait sa propre défense, et elle seule.

Une population : `nous` (numéro 0), puis d'anciennes versions et le bot à règles. FR 2, V4 et le
Prof n'en font pas partie : le banc d'essai les garde comme adversaires jamais rencontrés.
"""
import pathlib

import numpy as np

import arene
import moteur as M
from boucle import Rapide

# Acteurs, du plus fort au plus faible ; `+` : avec l'élève des 9 derniers plis.
AUTRES = ["modeles/final.pt+modeles/eleve.pt", "modeles/final.pt", "modeles/version_280.pt", "modeles/v2.pt",
          "modeles/anciens/v1.pt", "regles"]


def bot(nom):
    if nom == "regles":
        return arene.Bot(M.REGLES)
    a, _, e = nom.partition("+")
    # Sans élève, l'acteur joue aussi les cartes (0 pli confié à l'élève).
    return Rapide(e or "modeles/eleve.pt", 9 if e else 0, a)


class Population:
    def __init__(self, nous, autres=AUTRES):
        manquants = [f for n in autres if n != "regles" for f in n.split("+") if not pathlib.Path(f).exists()]
        assert not manquants, f"anciennes versions absentes : {manquants}"
        self.bots = [nous] + [bot(n) for n in autres]

    def asseoir(self, n, rng, part):
        """(n, 4) numéros de bots : nous à chaque place avec la probabilité `part`, un autre sinon."""
        q = rng.integers(1, len(self.bots), (n, 4))
        return np.where(rng.random((n, 4)) < part, 0, q)

    def coups(self, tables, idx, qui):
        """Coups de plusieurs lots de parties à la fois ; `qui` : le bot au trait de chacune."""
        vus = [t.voir(i) for t, i in zip(tables, idx)]
        v, l, inf = (np.concatenate([x[c] for x in vus]) for c in (0, 2, 3))
        lots = np.repeat(np.arange(len(tables)), [len(i) for i in idx])
        rang, qui = np.concatenate(idx), np.concatenate([q[i, x[3][:, M.JOUEUR]] for q, i, x in zip(qui, idx, vus)])
        a = np.empty(len(v), np.int64)
        for b in np.unique(qui):
            k = np.flatnonzero(qui == b)
            if isinstance(self.bots[b], Rapide):
                a[k] = self.bots[b].noter(v[k], l[k], inf[k]).argmax(1)
            else:
                for j in np.unique(lots[k]):
                    m = k[lots[k] == j]
                    a[m] = self.bots[b].choisir(tables[j], rang[m])
        return a

    def finir(self, tables, restes, qui):
        """Joue jusqu'au bout les parties `restes` de chaque lot, de front."""
        while True:
            j = [k for k, r in enumerate(restes) if len(r)]
            if not j:
                return
            a, d = self.coups([tables[k] for k in j], [restes[k] for k in j], [qui[k] for k in j]), 0
            for k in j:
                n = len(restes[k])
                restes[k] = restes[k][~tables[k].agir(restes[k], a[d:d + n])]
                d += n


def gains(nous, autres, donnes, graine):
    """Points de `nous` par donne, seul contre trois bots tirés de la population.
    Les donnes et les adversaires ne dépendent que de la graine : deux versions se comparent donc
    donne par donne."""
    p = Population(nous, autres)
    r = np.random.default_rng(graine).integers(1, len(p.bots), (donnes, 4))
    q = np.repeat(r, 4, 0)
    q[np.arange(4 * donnes), np.tile(np.arange(4), donnes)] = 0
    t = M.Tables(np.repeat(np.arange(donnes, dtype=np.uint64) + np.uint64(graine), 4))
    p.finir([t], [np.arange(t.n)], [q])
    return arene.gains_par_donne(t.resultats())


def progres(a, b, autres, donnes, graine):
    d = gains(a, autres, donnes, graine) - gains(b, autres, donnes, graine)
    return [round(float(d.mean()), 2), round(1.96 * float(d.std(ddof=1)) / donnes ** 0.5, 2)]
