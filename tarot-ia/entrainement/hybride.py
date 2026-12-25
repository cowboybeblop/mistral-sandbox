"""Le réseau, puis l'alpha-bêta quand il reste peu de plis.

    python hybride.py modele.pt PLIS MONDES --donnes 300 --graine 7000000000 --sortie prefixe
"""
import argparse
import time

import numpy as np
import torch

import arene
import moteur as M
from recherche import logits


class Hybride:
    def __init__(self, acteur, plis, mondes, limite=3 * 10**6, a_priori=0.5, seuil=0.0, croyance=None):
        self.a, self.plis, self.mondes = acteur.eval(), plis, mondes
        # `croyance` : le devin, qui oriente le tirage des mondes (sinon, au hasard).
        self.croyance = croyance
        # `a_priori` : points par unité de log-probabilité, pour départager les coups proches.
        self.limite, self.a_priori = limite, a_priori
        # Coups sous `seuil` de probabilité ignorés. À laisser à 0 : écarter ceux que
        # le réseau croit absurdes fait perdre plus de la moitié du gain.
        self.seuil = np.log(max(seuil, 1e-30))
        self.cherches = self.changes = 0
        self.secondes = 0.0

    def choisir(self, t, idx):
        v, _, l, inf = t.voir(idx)
        lp = torch.log_softmax(logits(self.a, v, l).float(), 1).numpy()
        r = lp.argmax(1)
        d = time.time()
        voulus = np.flatnonzero((inf[:, M.PHASE] == M.JEU) & (18 - inf[:, M.PLI].astype(int) <= self.plis) & (l[:, :78].sum(1) > 1))
        poids = {}
        if self.croyance and len(voulus):
            poids = dict(zip(voulus, self.croyance(t, idx[voulus], v[voulus], inf[voulus, M.JOUEUR])))
        for k in voulus:
            i = idx[k]
            k78 = lp[k, :78] >= self.seuil
            if k78.sum() < 2:
                continue
            g, ok, _ = t.resoudre(i, self.mondes, self.limite, k78, poids.get(k))
            if not ok:
                continue
            c = int(np.nanargmax(g + self.a_priori * lp[k, :78]))
            self.cherches += 1
            self.changes += c != r[k]
            r[k] = c
        self.secondes += time.time() - d
        return r


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("modele")
    p.add_argument("plis", type=int)
    p.add_argument("mondes", type=int)
    p.add_argument("--donnes", type=int, default=300)
    p.add_argument("--graine", type=int, default=7 * 10**9)
    p.add_argument("--sortie")
    p.add_argument("--seuil", type=float, default=0.0)
    p.add_argument("--a-priori", type=float, default=0.5)
    p.add_argument("--devin")
    x = p.parse_args()
    torch.set_num_threads(1)
    a = arene.charger_acteur(x.modele)
    c = None
    if x.devin:
        from devin import Croyance, charger
        c = Croyance(charger(x.devin))
    h = Hybride(a, x.plis, x.mondes, seuil=x.seuil, a_priori=x.a_priori, croyance=c)
    d = time.time()
    m, e, r = arene.un_contre_trois(h, arene.Reseau(a), x.donnes, graine=x.graine)
    if x.sortie:
        np.save(f"{x.sortie}_{x.graine}.npy", arene.gains_par_donne(r))
    print(f"{x.plis} derniers plis, {x.mondes} mondes, tirage {x.devin or 'au hasard'} : {m:+.2f} ± {1.96 * e:.2f} points par donne ({x.donnes} donnes × 4, {time.time() - d:.0f} s) ; "
          f"{h.cherches} décisions, {h.changes / max(h.cherches, 1):.0%} changées, {1000 * h.secondes / max(h.cherches, 1):.0f} ms chacune")
