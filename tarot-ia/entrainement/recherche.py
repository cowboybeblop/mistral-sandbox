"""Recherche à la décision : imaginer les mains cachées, puis juger chaque coup.

Pour une position, on tire des mondes compatibles avec ce que le joueur a vu, on
les pondère par la vraisemblance des enchères entendues (selon le réseau), et on
estime chaque coup par la moyenne, sur ces mondes, soit du critique juste après
le coup, soit de fins de partie jouées par le réseau.
"""
import numpy as np
import torch

import moteur as M
from arene import autocast
from entrainer import valeurs


@torch.no_grad()
def logits(acteur, vue, leg, lot=16384):
    s = []
    for k in range(0, len(vue), lot):
        with autocast():
            s.append(acteur(torch.from_numpy(vue[k:k + lot]).float(), torch.from_numpy(leg[k:k + lot]).bool()))
    return torch.cat(s)


@torch.no_grad()
def scores_critique(critique, t, idx, lot=16384):
    """Score / 100 attendu de chaque siège dans les parties `idx`."""
    v, s, _, inf = t.voir(idx, secret=True)
    o = []
    for k in range(0, len(v), lot):
        with autocast():
            o.append(critique(torch.from_numpy(v[k:k + lot]).float(), torch.from_numpy(s[k:k + lot]).float()))
    return valeurs(torch.cat(o).numpy(), inf)


def finir(acteur, t, idx, temp=1.0):
    """Joue les parties `idx` jusqu'au bout avec l'acteur (tirage si temp > 0)."""
    actifs = np.asarray(idx)
    while len(actifs):
        v, _, l, _ = t.voir(actifs)
        lo = logits(acteur, v, l)
        if temp > 0:
            lo = lo / temp - torch.log(-torch.log(torch.rand_like(lo).clamp_min(1e-20)))
        actifs = actifs[~t.agir(actifs, lo.argmax(1).numpy())]


class Recherche:
    def __init__(self, acteur, critique, mondes=64, reserve=4, seuil=0.01, simuler=False, a_priori=0.0,
                 phases=(M.ECART, M.POIGNEE, M.JEU)):
        self.a, self.c = acteur.eval(), critique.eval()
        self.m, self.reserve, self.seuil = mondes, reserve, seuil
        self.simuler, self.phases = simuler, phases
        self.a_priori = a_priori

    def tirer(self, t, idx):
        """`m` mondes par position, tirés parmi `reserve` fois plus selon les enchères."""
        n, k = len(idx), self.m * self.reserve
        w = t.mondes(idx, k)
        if self.reserve == 1:
            return w
        moi = np.repeat(t.voir(idx)[3][:, M.JOUEUR], k)
        e, qui = w.encheres(np.arange(w.n))
        ok = np.flatnonzero((qui[:, 0] != 255) & (qui[:, 0] != np.repeat(moi, 4)))
        lv = np.zeros(4 * w.n, np.float32)
        if len(ok):
            v, _, l, _ = e.voir(ok)
            lp = torch.log_softmax(logits(self.a, v, l), 1).numpy()
            # Plancher : personne n'enchérit exactement comme le réseau.
            lv[ok] = np.log(0.98 * np.exp(lp[np.arange(len(ok)), qui[ok, 1]]) + 0.02)
        lv = lv.reshape(n, k, 4).sum(2)
        p = np.exp(lv - lv.max(1, keepdims=True))
        p /= p.sum(1, keepdims=True)
        # Rééchantillonnage systématique : peu de bruit ajouté.
        u = (np.arange(self.m) + np.random.rand(n, 1)) / self.m
        ch = np.stack([np.searchsorted(np.cumsum(p[i]), u[i]).clip(max=k - 1) for i in range(n)])
        return w.copier((ch + np.arange(n)[:, None] * k).ravel())

    def evaluer(self, t, idx):
        """Rend (logits du réseau, gains estimés par action en points/100, infos)."""
        idx = np.asarray(idx)
        v, _, l, inf = t.voir(idx)
        lo = logits(self.a, v, l)
        pr = torch.softmax(lo, 1).numpy()
        q = np.full(lo.shape, -np.inf, np.float32)
        garde = (pr >= self.seuil) & (l > 0)
        garde[np.arange(len(idx)), pr.argmax(1)] = True
        utile = np.flatnonzero((garde.sum(1) > 1) & np.isin(inf[:, M.PHASE], self.phases))
        if len(utile):
            w = self.tirer(t, idx[utile])
            pos, act = np.nonzero(garde[utile])
            # Une copie par (position, action, monde).
            src = (pos[:, None] * self.m + np.arange(self.m)).ravel()
            c = w.copier(src)
            fin = c.agir(np.arange(c.n), np.repeat(act, self.m))
            reste = np.flatnonzero(~fin)
            s = np.empty((c.n, 4), np.float32)
            if self.simuler:
                finir(self.a, c, reste)
                s[:] = c.resultats()[:, :4] / 100
            else:
                s[fin] = c.resultats()[fin, :4] / 100
                if len(reste):
                    s[reste] = scores_critique(self.c, c, reste)
            siege = np.repeat(inf[utile[pos], M.JOUEUR], self.m)
            g = s[np.arange(c.n), siege].reshape(-1, self.m).mean(1)
            q[utile[pos], act] = g
        return lo, q, inf

    def choisir(self, t, idx, lot=512):
        r = np.empty(len(idx), np.int64)
        for k in range(0, len(idx), lot):
            lo, q, inf = self.evaluer(t, idx[k:k + lot])
            cherche = np.isfinite(q).any(1)
            if self.a_priori > 0:
                ct = np.maximum(M.MULT[inf[:, M.CONTRAT]], 1) * np.where(inf[:, M.JOUEUR] == inf[:, M.PRENEUR], 3, 1)
                q = q / ct[:, None] + self.a_priori * torch.log_softmax(lo, 1).numpy()
            r[k:k + lot] = np.where(cherche, q.argmax(1), lo.argmax(1).numpy())
        return r
