"""Monde v4 : une vie continue dans un espace, avec un corps et des saisons.

Tout est vectorisé sur E vies en parallèle (numpy). Le monde ne connaît que des
tableaux d'attributs par espèce et par stade (voir especes.py) ; l'agent, lui,
ne reçoit que des signaux bruts, jamais un nom ni une étiquette.

Portée des sens, voulue différente pour que chacun ait un rôle :
    vue      loin (7 cases), directionnelle, presque nulle la nuit
    odeur    moyenne (décroît en exp(-d/2)), marche la nuit, sources mélangées
    toucher  contact seulement (la case où l'on se trouve)
    gout     seulement après avoir goûté ou mangé
    corps    toujours présent (faim, soif, nausée, fatigue...) : ce n'est pas
             un sens qu'on retire, c'est la base commune à tous les agents
"""
from __future__ import annotations

import os

import numpy as np

VERT, MUR, BLET, ABSENT = 0, 1, 2, 3
# Corrections de l'agent qui ne cherchait pas sa nourriture, testées une par une :
#   effort    mordre ou goûter dans le vide coûte de l'énergie (avant : gratuit)
#   faim      le manque se ressent plus tôt et plus fort
#   douleur   souffrir coûte À CHAQUE PAS (avant : seul le changement comptait, donc rester affamé était
#             presque gratuit), et le corps s'abîme peu à peu dès 20 % d'énergie ou d'eau, plus seulement à 0
#   etude     il révise plus : 8 leçons par pas au lieu de 3, cible qui suit en douceur, pas d'apprentissage
#             décroissant, 150 000 souvenirs au lieu de 60 000 (agent.py). Même nombre de pas vécus.
#   symetrie  l'agent apprend dans les 4 sens et en miroir à partir d'une seule expérience (agent.py)
CORR = set(filter(None, os.environ.get("SENS_CORR", "").split(",")))
HAUT, BAS, GAUCHE, DROITE, GOUTER, MANGER, DORMIR = range(7)
N_ACTIONS = 7
DEPL = np.array([[-1, 0], [1, 0], [0, -1], [0, 1], [0, 0], [0, 0], [0, 0]])

N_ODEUR = 8
N_SECT = 8
DIMS = {
    "vue": N_SECT * 5 + 5 + 1,      # 8 secteurs (proximité, RVB, taille) + pieds + lumière
    "odeur": N_ODEUR * 3,           # concentration + gradient x, y
    "toucher": 6,                   # contact, 3 points de courbe de force, rugosité, humidité
    "gout": 7,                      # sucré, acide, amer, astringent, umami, eau, "je goûte"
    "corps": 9 + N_ACTIONS,         # 7 états + horloge interne (2) + dernière action
}
SENS = ("vue", "odeur", "toucher", "gout")


class Monde:
    G = 20            # côté de la grille (tore)
    P = 36            # plantes et objets
    MARES = 2
    JOUR = 48         # pas par jour
    ANNEE = 480       # pas par année
    VIE = 480         # durée maximale d'une vie
    PORTEE = 7
    MORSURE = 60.0    # force de morsure, en newtons (choix de notre part)

    def __init__(self, esp: dict, indices, E=256, graine=0, bruit=0.05):
        """esp : tableaux d'attributs [espèce, stade, ...]. indices : espèces permises."""
        self.e, self.E, self.bruit = esp, E, bruit
        self.ind = np.asarray(indices)
        poids = np.array([esp["frequence"][i] for i in self.ind], float)
        self.proba = poids / poids.sum()
        self.r = np.random.default_rng(graine)
        E_, P = E, self.P
        self.pos = np.zeros((E_, 2), int)
        self.ppos = np.zeros((E_, P, 2), int)
        self.esp = np.zeros((E_, P), int)
        self.age = np.zeros((E_, P))
        self.stock = np.zeros((E_, P), int)
        self.mare = np.zeros((E_, self.MARES, 2), int)
        self.saison0 = np.zeros(E_, int)
        self.t = np.zeros(E_, int)
        self.corps = {k: np.zeros(E_) for k in (
            "energie", "eau", "vitc", "toxine", "fatigue", "ventre", "sante", "sang", "adsorbant")}
        self.langue = np.zeros((E_, 7))
        self.derniere = np.zeros((E_, N_ACTIONS))
        self._naitre(np.ones(E_, bool))

    # ------------------------------------------------------------ naissance
    def _naitre(self, m):
        n = int(m.sum())
        if n == 0:
            return
        r, G, P = self.r, self.G, self.P
        # Toutes les cases d'une vie sont distinctes : une plante par case.
        cases = np.argsort(r.random((n, G * G)), 1)[:, :P + self.MARES + 1]
        yx = np.stack([cases // G, cases % G], -1)
        self.ppos[m] = yx[:, :P]
        self.mare[m] = yx[:, P:P + self.MARES]
        self.pos[m] = yx[:, -1]
        self.esp[m] = self.ind[r.choice(len(self.ind), (n, P), p=self.proba)]
        self.age[m] = r.random((n, P)) * 4
        self.stock[m] = r.integers(2, 5, (n, P))
        self.saison0[m] = r.integers(0, self.ANNEE, n)
        self.t[m] = 0
        c = self.corps
        for k, a, b in (("energie", .5, .8), ("eau", .5, .8), ("vitc", .3, .7), ("fatigue", 0., .4)):
            c[k][m] = r.uniform(a, b, n)
        for k in ("toxine", "sang", "ventre", "adsorbant"):
            c[k][m] = 0.
        c["sante"][m] = 1.
        self.langue[m] = 0
        self.derniere[m] = 0

    # -------------------------------------------------------------- état
    def stade(self):
        """Stade visible. Un objet (sans cycle) est toujours 'mûr'."""
        s = np.minimum(self.age.astype(int), 3)
        s = np.where(self.stock <= 0, ABSENT, s)
        return np.where(self.e["objet"][self.esp], MUR, s)

    def lumiere(self):
        return np.clip(0.5 + 0.9 * np.cos(2 * np.pi * (self.t % self.JOUR) / self.JOUR), 0.03, 1.)

    def _delta(self):
        G = self.G
        d = self.ppos - self.pos[:, None]
        return (d + G // 2) % G - G // 2

    def _pieds(self):
        """Indice de la plante sous l'agent (-1 si rien) et présence d'une mare."""
        ici = (self.ppos == self.pos[:, None]).all(-1) & (self.stade() != ABSENT)
        p = np.where(ici.any(1), ici.argmax(1), -1)
        return p, (self.mare == self.pos[:, None]).all(-1).any(1)

    @staticmethod
    def inconfort(c):
        """Écart à l'équilibre du corps (récompense homéostatique : on cherche à le réduire)."""
        man = lambda x, seuil: np.clip(seuil - x, 0, 1) / seuil
        if "faim" in CORR:
            return (3 * man(c["energie"], .9) ** 2 + 3 * man(c["eau"], .9) ** 2 + man(c["vitc"], .5) ** 2
                    + 2. * np.clip(c["sang"], 0, 1) + .5 * np.clip(c["fatigue"] - .4, 0, 1) ** 2 + 3. * (1 - c["sante"]))
        return (man(c["energie"], .7) ** 2 + man(c["eau"], .7) ** 2 + .5 * man(c["vitc"], .4) ** 2
                + 2. * np.clip(c["sang"], 0, 1) + .5 * np.clip(c["fatigue"] - .4, 0, 1) ** 2
                + 3. * (1 - c["sante"]))

    # --------------------------------------------------------------- pas
    def pas(self, a):
        E, r, c, e = np.arange(self.E), self.r, self.corps, self.e
        avant = self.inconfort(c)
        jour = self.lumiere()
        epuise = c["fatigue"] >= 1.
        a = np.where(epuise, DORMIR, a)                  # s'effondre de fatigue
        bouge, dort = a < 4, a == DORMIR
        self.pos = (self.pos + DEPL[a]) % self.G

        p, mare = self._pieds()
        s = self.stade()[E, np.maximum(p, 0)]
        k = self.esp[E, np.maximum(p, 0)]
        essaie = (a == MANGER) | (a == GOUTER)
        touche = essaie & (p >= 0)
        s_ = np.where(touche, s, MUR)
        dure = touche & (e["fermete"][k, s_] > self.MORSURE)
        trop_dur = dure & (a == MANGER)
        plein = (a == MANGER) & (c["ventre"] > .9)
        # On peut lécher ce qui est trop dur pour être mordu : le goût reste
        # accessible, et ce n'est donc pas lui qui révèle la dureté.
        mord = touche & ~trop_dur & ~plein
        dose = np.where(a == MANGER, 1., .1) * mord * np.where(dure, .3, 1.)
        att = lambda n: e[n][k, s_] * dose

        boit = essaie & (p < 0) & mare
        c["ventre"] = np.clip(c["ventre"] + .22 * dose + .1 * boit - .035, 0, 1.2)
        c["energie"] += att("energie")
        c["eau"] += att("eau") + .35 * boit
        c["vitc"] += att("vitc")
        c["adsorbant"] += att("adsorbant")
        c["toxine"] += att("toxine")

        # Le poison attend dans le ventre avant de passer dans le sang : le
        # malaise arrive donc plusieurs pas après la bouchée.
        capte = np.minimum(c["toxine"], c["adsorbant"] * .5)
        c["toxine"] -= capte
        c["adsorbant"] = np.clip(c["adsorbant"] - capte - .02, 0, 2)
        passe = .12 * c["toxine"]
        c["toxine"] -= passe
        c["sang"] = np.clip((c["sang"] + passe) * .95, 0, 1.5)

        scorbut = c["vitc"] < .1
        c["energie"] -= .0035 + .0015 * bouge + .0015 * scorbut + .003 * trop_dur - .0015 * dort + (.003 if "effort" in CORR else 0) * (essaie & ~touche & ~boit)
        c["eau"] -= .0035 + .0015 * jour * ~dort
        c["vitc"] -= .0015
        c["fatigue"] += np.where(dort, -.03 - .04 * (jour < .3), .008 + .006 * (jour < .3))
        for n in ("energie", "eau", "vitc", "fatigue"):
            c[n] = np.clip(c[n], 0, 1)
        if "douleur" in CORR:
            privation = .02 * (np.clip(.2 - c["energie"], 0, 1) + np.clip(.2 - c["eau"], 0, 1)) / .2
        else:
            privation = .02 * (c["energie"] <= 0) + .02 * (c["eau"] <= 0)
        mal = (privation + .004 * scorbut
               + .06 * np.clip(c["sang"] - .12, 0, 1))
        c["sante"] = np.clip(c["sante"] - mal + .004 * (mal == 0), 0, 1)

        # La langue garde la dernière saveur un pas de plus, puis s'efface.
        self.langue *= .3
        g = np.concatenate([e["gout"][k, s_] * np.where(dure, .3, 1.)[:, None], np.ones((self.E, 1))], 1)
        self.langue = np.where(mord[:, None], g, self.langue)
        self.langue = np.where(boit[:, None], np.array([0, 0, 0, 0, 0, 1., 1.]), self.langue)
        self.derniere[:] = 0
        self.derniere[E, a] = 1

        # Les plantes : on épuise le stock, les saisons règlent la vitesse de maturation.
        fini = mord & (a == MANGER) & ~trop_dur & ~e["objet"][k]
        self.stock[E[fini], p[fini]] -= 1
        phase = 2 * np.pi * (self.saison0 + self.t)[:, None] / self.ANNEE
        vit = 1 + .7 * np.cos(phase - e["saison"][self.esp])
        self.age += vit * e["vitesse"][self.esp]
        neuf = self.age >= 4
        self.stock = np.where(neuf, r.integers(2, 5, self.stock.shape), self.stock)
        self.age = np.where(neuf, 0., self.age)

        self.t += 1
        mort = c["sante"] <= 0
        fin = mort | (self.t >= self.VIE)
        rec = avant - self.inconfort(c) + .02 - 1. * mort       # +0,02 par pas vécu
        if "douleur" in CORR:                                    # mourir ne doit jamais être un soulagement
            rec = rec - .05 * self.inconfort(c) - 4. * mort
        info = dict(mange=mord & (a == MANGER) & ~trop_dur, goute=mord & (a == GOUTER), dur=trop_dur, boit=boit,
                    espece=k, stade=s_, toxine=e["toxine"][k, s_], energie=e["energie"][k, s_],
                    mort=mort, fin=fin, age=self.t.copy(), sur=p >= 0,
                    ici_tox=e["toxine"][k, s_] * (p >= 0),
                    inconfort=self.inconfort(c))
        self._naitre(fin)
        return self.observer(), rec, fin, info

    # ------------------------------------------------------------- capteurs
    def observer(self):
        E, e, r = np.arange(self.E), self.e, self.r
        d = self._delta()
        dist = np.sqrt((d ** 2).sum(-1))
        s = self.stade()
        la = s != ABSENT
        s_ = np.minimum(s, 2)
        o = {}

        # Vue : dans chaque secteur, l'objet présent le plus proche.
        lum = self.lumiere()
        rvb = e["rvb"][self.esp, s_]
        tail = e["taille"][self.esp][..., None]
        vis = np.concatenate([1 - dist[..., None] / (self.PORTEE + 1), rvb, tail], -1)
        G = self.G
        dm = (self.mare - self.pos[:, None] + G // 2) % G - G // 2
        distm = np.sqrt((dm ** 2).sum(-1))
        bleu = np.broadcast_to(np.array([.2, .4, .9, 1.]), (self.E, self.MARES, 4))
        vis = np.concatenate([vis, np.concatenate([1 - distm[..., None] / (self.PORTEE + 1), bleu], -1)], 1)
        dv, distv = np.concatenate([d, dm], 1), np.concatenate([dist, distm], 1)
        lav = np.concatenate([la, np.ones((self.E, self.MARES), bool)], 1)
        sect = ((np.arctan2(dv[..., 0], dv[..., 1]) / (2 * np.pi) * N_SECT + .5) % N_SECT).astype(int)
        vu = lav & (distv > 0) & (distv <= self.PORTEE)
        dd = np.where(vu[:, None] & (sect[:, None] == np.arange(N_SECT)[None, :, None]),
                      distv[:, None], 99.)
        i = dd.argmin(-1)
        ok = dd.min(-1) < 99
        v = vis[E[:, None], i] * ok[..., None]
        p, mare = self._pieds()
        pieds = np.where((p >= 0)[:, None], vis[E, np.maximum(p, 0)], 0.)
        pieds = np.where((mare & (p < 0))[:, None], np.array([1., .2, .4, .9, 1.]), pieds)
        v = np.concatenate([v.reshape(self.E, -1), pieds], 1) * lum[:, None]
        v = v + r.normal(0, self.bruit, v.shape)
        o["vue"] = np.concatenate([v, lum[:, None]], 1)

        # Odeur : somme des sources, et son gradient (de quel côté ça sent plus).
        f = np.exp(-dist / 2.) * la
        em = e["odeur"][self.esp, s_]
        conc = (f[..., None] * em).sum(1)
        u = d / np.maximum(dist, 1)[..., None]
        gy = ((f * u[..., 0])[..., None] * em).sum(1)
        gx = ((f * u[..., 1])[..., None] * em).sum(1)
        z = np.concatenate([conc, gy, gx], 1)
        o["odeur"] = np.tanh(z) + r.normal(0, self.bruit, z.shape)

        # Toucher : courbe de force sous trois pressions (cède ou résiste).
        k, sk = self.esp[E, np.maximum(p, 0)], s_[E, np.maximum(p, 0)]
        ferm = e["fermete"][k, sk]
        pres = np.array([5., 25., 80.])
        t = np.concatenate([np.ones((self.E, 1)), ferm[:, None] / (ferm[:, None] + pres),
                            e["rugosite"][k][:, None], e["humide"][k, sk][:, None]], 1)
        t = t * (p >= 0)[:, None]
        t[:, -1] = np.where(mare & (p < 0), 1., t[:, -1])
        o["toucher"] = t + r.normal(0, self.bruit, t.shape)

        o["gout"] = self.langue + r.normal(0, self.bruit, self.langue.shape) * (self.langue[:, 6:] > .1)
        c = self.corps
        h = 2 * np.pi * self.t / self.JOUR
        o["corps"] = np.concatenate([np.stack([
            c["energie"], c["eau"], c["vitc"], np.clip(c["sang"], 0, 1), c["fatigue"], c["ventre"],
            c["sante"], .5 + .5 * np.cos(h), .5 + .5 * np.sin(h)], 1), self.derniere], 1)
        return {n: x.astype(np.float32) for n, x in o.items()}
