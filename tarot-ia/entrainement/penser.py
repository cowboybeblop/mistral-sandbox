"""Les trois façons de penser en fin de donne, à comparer en duel.

    python penser.py --methode ab     # alpha-bêta : tout le monde voit tout
    python penser.py --methode mu     # αμ : je garde le même plan tant que je vois la même chose
    python penser.py --methode simu   # les autres jouent avec leur instinct, sans voir ma main

Dans `simu`, chaque coup est joué dans chaque monde imaginé, puis la donne se termine avec
l'instinct pour tous : chacun ne voit que sa propre main, moi compris. Avec `--profondeur 2`,
mon coup suivant est lui aussi choisi par la moyenne, commun aux mondes que je ne distingue pas.
"""
import argparse
import time

import numpy as np
import torch

import arene
import eleve
import moteur as M
from devin import Croyance, charger as charger_devin


class Instinct:
    """L'acteur, remplacé par l'élève quand il reste au plus `plis` plis."""

    def __init__(self, acteur, el=None, plis=6):
        self.a, self.e, self.plis = acteur.eval(), el, plis

    @torch.no_grad()
    def logits(self, t, idx, lot=8192):
        o = []
        for k in range(0, len(idx), lot):
            v, _, l, inf = t.voir(idx[k:k + lot])
            x, l = torch.from_numpy(v).float(), torch.from_numpy(l).bool()
            fin = (inf[:, M.PHASE] == M.JEU) & (18 - inf[:, M.PLI].astype(int) <= self.plis) if self.e else np.zeros(len(v), bool)
            r = torch.full(l.shape, -1e9)
            with arene.autocast():
                for q, f in ((~fin, self.a), (fin, None)):
                    q = torch.from_numpy(np.flatnonzero(q))
                    if len(q):
                        r[q] = f(x[q], l[q]).float() if f else torch.nn.functional.pad(self.e(x[q]).float(), (0, 7), value=-1e9)
            o.append(r.masked_fill(~l, -1e9))
        return torch.cat(o)

    def choisir(self, t, idx):
        return self.logits(t, idx).argmax(1).numpy()


def scores(t, siege):
    return t.resultats()[np.arange(t.n), siege].astype(np.float32)


class Penseur:
    def __init__(self, instinct, methode, plis=6, mondes=20, profondeur=1, croyance=None, a_priori=0.5, modele=None, largeur=8, prudence=0.0):
        self.i, self.methode, self.plis, self.m, self.prof = instinct, methode, plis, mondes, profondeur
        self.croyance, self.a_priori, self.largeur = croyance, a_priori, largeur
        # Erreurs types retirées à l'avance d'un coup sur celui de l'instinct (`simu` seulement).
        self.prudence = prudence
        # L'instinct prêté aux autres joueurs, et à moi pour finir la donne.
        self.modele = modele or instinct
        self.cherches = self.changes = self.rates = 0
        self.secondes = 0.0

    def simuler(self, t, idx, joueur, permis, poids, prefere):
        """(n, 78) gains moyens : chaque coup, dans chaque monde, puis la fin à l'instinct."""
        w = t.mondes(idx, self.m, poids)
        pos, act = np.nonzero(permis)
        c = w.copier((pos[:, None] * self.m + np.arange(self.m)).ravel())
        actes = np.repeat(act, self.m)
        siege = np.repeat(joueur[pos], self.m).astype(int)
        gain = np.zeros(c.n, np.float32)
        fini = c.agir(np.arange(c.n), actes)
        if self.prof == 1:
            self.finir(c, np.flatnonzero(~fini))
            gain[:] = scores(c, siege)
        else:
            # Avancer jusqu'à mon prochain choix, puis décider par groupe de mondes indiscernables.
            attente, actifs = [], np.flatnonzero(~fini)
            while len(actifs):
                moi = c.voir(actifs)[3][:, M.JOUEUR] == siege[actifs]
                attente.append(actifs[moi])
                actifs = actifs[~moi]
                if len(actifs):
                    actifs = actifs[~c.agir(actifs, self.modele.choisir(c, actifs))]
            gain[:] = scores(c, siege)
            q = np.sort(np.concatenate(attente)) if attente else np.zeros(0, int)
            if len(q):
                gain[q] = self.second(c, q, siege[q], q // self.m)
        g = np.full(permis.shape, np.nan, np.float32)
        x = gain.reshape(-1, self.m)
        g[pos, act] = x.mean(1)
        if self.prudence:
            # Même monde, deux coups : l'écart est bien moins bruité que chaque gain.
            ref = np.zeros(len(idx), int)
            k = np.flatnonzero(act == prefere[pos])
            ref[pos[k]] = k
            g[pos, act] -= self.prudence * (x - x[ref[pos]]).std(1) / self.m ** 0.5
        return g

    def second(self, c, q, siege, coup):
        """Mon coup suivant : le meilleur en moyenne sur chaque groupe de mondes qui se ressemblent."""
        lo = self.i.logits(c, q)
        lp = torch.log_softmax(lo, 1).numpy()[:, :78]
        k, act = np.nonzero(lp > -1e8)
        d = c.copier(q[k])
        fini = d.agir(np.arange(d.n), act)
        self.finir(d, np.flatnonzero(~fini))
        g = np.zeros((len(q), 78), np.float32)
        g[k, act] = scores(d, siege[k])
        _, _, o, _ = c.deviner(q)
        _, groupe = np.unique(np.concatenate([coup[:, None].astype(np.int64), o], 1), axis=0, return_inverse=True)
        groupe = groupe.ravel()
        n = np.bincount(groupe)
        somme = np.zeros((len(n), 78), np.float32)
        np.add.at(somme, groupe, g)
        prem = np.unique(groupe, return_index=True)[1]
        # Peu de mondes dans le groupe : on se fie davantage à l'instinct.
        choix = (somme / n[:, None] + 8.0 / n[:, None] ** 0.5 * lp[prem].clip(-1e3)).argmax(1)
        return g[np.arange(len(q)), choix[groupe]]

    def finir(self, c, actifs):
        while len(actifs):
            actifs = actifs[~c.agir(actifs, self.modele.choisir(c, actifs))]

    def choisir(self, t, idx, lot=256):
        v, _, l, inf = t.voir(idx)
        lp = torch.log_softmax(self.i.logits(t, idx), 1).numpy()[:, :]
        r = lp.argmax(1)
        q = np.flatnonzero((inf[:, M.PHASE] == M.JEU) & (18 - inf[:, M.PLI].astype(int) <= self.plis) & (l[:, :78].sum(1) > 1))
        d = time.time()
        for s in range(0, len(q), lot):
            k = q[s:s + lot]
            b = self.croyance(t, idx[k], v[k], inf[k, M.JOUEUR]) if self.croyance else None
            if self.methode == "simu":
                g = self.simuler(t, idx[k], inf[k, M.JOUEUR], l[k, :78] > 0, b, r[k])
            elif self.methode == "mu":
                g = np.stack([t.alphamu(idx[x], self.m, self.prof, self.largeur, croyance=None if b is None else b[y])[0] for y, x in enumerate(k)])
            else:
                g = np.stack([t.resoudre(idx[x], self.m, 3 * 10**6, croyance=None if b is None else b[y])[0] for y, x in enumerate(k)])
            ok = ~np.isnan(g).all(1)
            c = np.nan_to_num(g + self.a_priori * lp[k, :78], nan=-1e9).argmax(1)
            self.rates += (~ok).sum()
            self.cherches += len(k)
            self.changes += (ok & (c != r[k])).sum()
            r[k] = np.where(ok, c, r[k])
        self.secondes += time.time() - d
        return r


def instinct(modele, el=None, plis=6):
    return Instinct(arene.charger_acteur(modele), eleve.charger(el) if el else None, plis)


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--modele", default="modeles/final.pt")
    p.add_argument("--eleve", help="instinct des derniers plis, pour le penseur")
    p.add_argument("--plis-eleve", type=int, default=6)
    p.add_argument("--devin")
    p.add_argument("--methode", choices=["rien", "ab", "mu", "simu"], default="ab")
    p.add_argument("--plis", type=int, default=6)
    p.add_argument("--mondes", type=int, default=20)
    p.add_argument("--profondeur", type=int, default=1)
    p.add_argument("--largeur", type=int, default=8)
    p.add_argument("--a-priori", type=float, default=0.5)
    p.add_argument("--prudence", type=float, default=0.0)
    p.add_argument("--contre", default="instinct", help="`instinct` (final.pt), ou `ab` (final.pt + alpha-bêta)")
    p.add_argument("--donnes", type=int, default=300)
    p.add_argument("--graine", type=int, default=33 * 10**9)
    p.add_argument("--sortie")
    p.add_argument("--fils", type=int, default=1)
    x = p.parse_args()
    torch.set_num_threads(x.fils)
    i = instinct(x.modele, x.eleve, x.plis_eleve)
    c = Croyance(charger_devin(x.devin)) if x.devin else None
    j = i if x.methode == "rien" else Penseur(i, x.methode, x.plis, x.mondes, x.profondeur, c, x.a_priori, largeur=x.largeur, prudence=x.prudence)
    base = instinct(x.modele)
    adv = base if x.contre == "instinct" else Penseur(base, "ab", 6, 20)
    d = time.time()
    m, e, r = arene.un_contre_trois(j, adv, x.donnes, graine=x.graine)
    if x.sortie:
        np.save(f"{x.sortie}_{x.graine}.npy", arene.gains_par_donne(r))
    s = f"{x.methode} {x.plis} plis, {x.mondes} mondes, prof {x.profondeur}, élève {bool(x.eleve)}, devin {bool(x.devin)}, contre {x.contre} : {m:+.2f} ± {1.96 * e:.2f} ({x.donnes} donnes, {time.time() - d:.0f} s)"
    if x.methode != "rien":
        s += f" ; {j.cherches} décisions, {j.changes / max(j.cherches, 1):.0%} changées, {j.rates} ratées, {1000 * j.secondes / max(j.cherches, 1):.0f} ms"
    print(s, flush=True)
