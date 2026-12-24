"""Matchs équitables : mêmes donnes, places tournantes, erreur statistique affichée.

Exemples :
    python arene.py modeles/x.pt regles --donnes 4000
    python arene.py modeles/x.pt mc:50 --donnes 100
"""
import argparse
import pathlib

import numpy as np
import torch

import moteur as M
import reseau as R


# Le bf16 n'est rapide que sur les processeurs dotés de l'AMX ; ailleurs il est émulé.
_AMX = pathlib.Path("/proc/cpuinfo").exists() and "amx_bf16" in pathlib.Path("/proc/cpuinfo").read_text()


def autocast():
    return torch.autocast("cpu", torch.bfloat16, enabled=_AMX)


class Bot:
    def __init__(self, sorte, mondes=0):
        self.sorte, self.mondes = sorte, mondes

    def choisir(self, t, idx):
        return t.bot(idx, self.sorte, self.mondes)


class Reseau:
    """Joue le coup préféré du réseau (`temp=0`) ou tire selon ses probabilités."""

    def __init__(self, acteur, temp=0.0):
        self.a, self.temp = acteur.eval(), temp

    @torch.no_grad()
    def choisir(self, t, idx):
        v, _, l, _ = t.voir(idx)
        with autocast():
            lo = self.a(torch.from_numpy(v).float(), torch.from_numpy(l).bool())
        if self.temp > 0:
            lo = lo / self.temp - torch.log(-torch.log(torch.rand_like(lo).clamp_min(1e-20)))
        return lo.argmax(1).numpy()


def charger_acteur(chemin):
    d = torch.load(chemin, map_location="cpu", weights_only=True)
    a = R.Acteur(**d["cfg_acteur"])
    a.load_state_dict(d["acteur"])
    return a.eval()


def charger_critique(chemin):
    d = torch.load(chemin, map_location="cpu", weights_only=True)
    c = R.Critique(**d["cfg_critique"])
    c.load_state_dict(d["critique"])
    return c.eval()


def joueur(nom):
    """`hasard`, `regles`, `mc:MONDES`, `modele.pt` ou `modele.pt+PLIS` (alpha-bêta sur les derniers)."""
    if ".pt+" in nom:
        from hybride import Hybride
        f, plis = nom.split("+")
        return Hybride(charger_acteur(f), int(plis), 20)
    if nom == "hasard":
        return Bot(M.HASARD)
    if nom == "regles":
        return Bot(M.REGLES)
    if nom.startswith("mc:"):
        return Bot(M.MONTE_CARLO, int(nom[3:]))
    return Reseau(charger_acteur(nom))


def jouer(joueurs, sieges, graines):
    """`sieges[i, p]` = numéro du joueur assis en p dans la partie i."""
    t = M.Tables(graines)
    actifs = np.arange(t.n)
    tour = np.empty(t.n, np.int64)
    while len(actifs):
        inf = t.voir(actifs)[3] if len(joueurs) > 1 else None
        qui = sieges[actifs, inf[:, M.JOUEUR]] if inf is not None else np.zeros(len(actifs), int)
        act = np.empty(len(actifs), np.int64)
        for k, j in enumerate(joueurs):
            m = qui == k
            if m.any():
                act[m] = j.choisir(t, actifs[m])
        actifs = actifs[~t.agir(actifs, act)]
    return t.resultats()


def un_contre_trois(a, b, donnes, graine=10**9):
    """Gain moyen par donne de `a` assis avec trois `b`, et son erreur type.

    Chaque donne est rejouée quatre fois, `a` occupant chaque place. Si `a` et `b`
    se valent, l'espérance est exactement 0.
    """
    g = np.repeat(np.arange(donnes, dtype=np.uint64) + np.uint64(graine), 4)
    s = np.ones((4 * donnes, 4), np.int64)
    s[np.arange(4 * donnes), np.tile(np.arange(4), donnes)] = 0
    r = jouer([a, b], s, g)
    x = gains_par_donne(r)
    return x.mean(), x.std(ddof=1) / np.sqrt(donnes), r


def gains_par_donne(r):
    """Gain de `a` sur chaque donne, moyenné sur ses quatre places."""
    n = len(r)
    return r[np.arange(n), np.tile(np.arange(4), n // 4)].reshape(-1, 4).mean(1)


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("a")
    p.add_argument("b")
    p.add_argument("--donnes", type=int, default=2000)
    p.add_argument("--graine", type=int, default=3 * 10**9)
    p.add_argument("--seul", action="store_true", help="seulement `a` contre trois `b`")
    p.add_argument("--sortie", help="préfixe des fichiers de gains, à réunir avec reunir.py")
    x = p.parse_args()
    a, b = joueur(x.a), joueur(x.b)
    m, e, r = un_contre_trois(a, b, x.donnes, x.graine)
    print(f"{x.a} seul contre trois {x.b} : {m:+.2f} ± {1.96 * e:.2f} points par donne")
    if x.sortie:
        np.save(f"{x.sortie}_{x.graine}.npy", gains_par_donne(r))
    if x.seul:
        raise SystemExit
    m, e, _ = un_contre_trois(b, a, x.donnes, x.graine)
    print(f"{x.b} seul contre trois {x.a} : {m:+.2f} ± {1.96 * e:.2f} points par donne")
