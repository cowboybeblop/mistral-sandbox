"""Agent de type NNUE : entrées creuses par tranches, un accumulateur par sens.

Comme aux échecs : chaque entrée active ajoute sa colonne dans un accumulateur,
les accumulateurs des sens présents sont additionnés, puis deux petites couches
donnent la valeur de chacune des 7 actions. Pas de transformeur, pas d'attention.

Apprentissage : Q-learning n pas, sur les vies qui tournent en parallèle.
Le signal n'est que le retour à l'équilibre du corps (voir Monde.inconfort).
"""
from __future__ import annotations

import numpy as np
import torch
import torch.nn as nn

from .memoire import N_POS
from .monde import CORR, DIMS, N_ACTIONS, N_ODEUR

TRANCHES = 8          # tranches par canal : une entrée continue devient creuse


class Tranches(nn.Module):
    """Découpe chaque canal en tranches et somme les colonnes actives (NNUE)."""

    def __init__(self, dim, large, signe_des=None):
        super().__init__()
        self.dim = dim
        # Les canaux de direction (gradients d'odeur) vont de -1 à 1, les autres de 0 à 1.
        bas = torch.zeros(dim)
        if signe_des is not None:
            bas[signe_des:] = -1.
        self.register_buffer("bas", bas)
        self.register_buffer("bords", torch.linspace(0, 1, TRANCHES + 1)[1:-1])
        self.table = nn.Embedding(dim * TRANCHES, large)
        nn.init.uniform_(self.table.weight, -.08, .08)
        self.register_buffer("decal", torch.arange(dim) * TRANCHES)

    def forward(self, x):
        i = torch.bucketize((x - self.bas) / (1 - self.bas), self.bords) + self.decal
        return self.table(i).sum(1)


class OeilCroise(nn.Module):
    """Vue croisée façon « pièce × case » : (couleur × taille) × secteur, et × distance.

    On garde aussi les entrées séparées, qui aident pour les aspects jamais vus."""

    def __init__(self, large):
        super().__init__()
        self.simple = Tranches(DIMS["vue"], large)
        self.case = nn.Embedding(9 * 256, large)          # 8 secteurs + les pieds
        self.loin = nn.Embedding(4 * 256, large)
        nn.init.uniform_(self.case.weight, -.04, .04); nn.init.uniform_(self.loin.weight, -.04, .04)
        self.register_buffer("sect", torch.arange(9) * 256)

    def forward(self, x):
        lum = x[:, -1:]
        z = x[:, :45].view(-1, 9, 5) / lum.clamp(min=.15)[..., None]
        q = lambda c, n: (c * n).long().clamp(0, n - 1)
        genre = ((q(z[..., 1], 4) * 4 + q(z[..., 2], 4)) * 4 + q(z[..., 3], 4)) * 4 + q(z[..., 4], 4)
        vu = ((z[..., 0] > .1) & (lum > .15))[..., None]
        return self.simple(x) + (vu * (self.case(genre + self.sect) + self.loin(genre + 256 * q(z[..., 0], 4)))).sum(1)


class OeilPartage(nn.Module):
    """Le même petit œil regarde chaque objet, puis chaque secteur l'ajoute à sa façon."""

    def __init__(self, large, n=24):
        super().__init__()
        self.oeil = nn.Sequential(nn.Linear(6, 48), nn.ReLU(), nn.Linear(48, n), nn.ReLU())
        self.place = nn.Linear(9 * n + 1, large)
        self.n = n

    def forward(self, x):
        lum = x[:, -1:]
        z = x[:, :45].view(-1, 9, 5) / lum.clamp(min=.15)[..., None]
        z = torch.cat([z, lum[:, None].expand(-1, 9, 1)], -1)
        return self.place(torch.cat([self.oeil(z).flatten(1), lum], 1))


def signes(s):
    """Premier canal allant de -1 à 1 (directions) ; None si tous vont de 0 à 1."""
    return {"odeur": N_ODEUR, "memoire": N_POS}.get(s)


class Cerveau(nn.Module):
    """sens : noms parmi vue / vueX (croisée) / vueP (œil partagé), odeur, toucher, gout, memoire."""

    def __init__(self, sens, large=96, cache=48):
        super().__init__()
        self.sens = tuple("vue" if s.startswith("vue") else s for s in sens) + ("corps",)
        bloc = lambda s: (OeilCroise(large) if s == "vueX" else OeilPartage(large) if s == "vueP"
                          else Tranches(DIMS[s], large, signes(s)))
        self.acc = nn.ModuleDict({k: bloc(s) for k, s in zip(self.sens, tuple(sens) + ("corps",))})
        self.suite = nn.Sequential(nn.ReLU(), nn.Linear(large, cache), nn.ReLU(),
                                   nn.Linear(cache, N_ACTIONS))

    def forward(self, o):
        return self.suite(sum(self.acc[s](o[s]) for s in self.sens))

    @property
    def taille(self):
        return sum(p.numel() for p in self.parameters())


def tenseurs(o, sens):
    return {s: torch.from_numpy(o[s]) for s in sens}


def tourner(o, quarts, miroir):
    """La même scène vue tournée de `quarts` quarts de tour (et en miroir) : le monde est symétrique."""
    n, o = N_ODEUR, dict(o)

    def vect(y, x):
        if miroir:
            x = -x
        for _ in range(quarts):
            y, x = x, -y
        return y, x

    if "vue" in o:
        s = torch.arange(8)
        vers = ((4 - s if miroir else s) + 2 * quarts) % 8          # où va chaque secteur
        v = o["vue"].clone()
        v[:, :40] = v[:, :40].view(-1, 8, 5)[:, vers.argsort()].flatten(1)
        o["vue"] = v
    if "odeur" in o:
        z = o["odeur"]
        o["odeur"] = torch.cat([z[:, :n], *vect(z[:, n:2 * n], z[:, 2 * n:])], 1)
    if "memoire" in o:
        z, k = o["memoire"].clone(), N_POS
        for i in (k, k + 2, k + 4):
            z[:, i], z[:, i + 1] = vect(z[:, i].clone(), z[:, i + 1].clone())
        o["memoire"] = z
    c = o["corps"].clone()
    c[:, 9:16] = c[:, 9:16][:, actions(quarts, miroir).argsort()]
    o["corps"] = c
    return o


def actions(quarts, miroir):
    """actions(...)[a] : ce que devient l'action a dans la scène tournée."""
    p = [0, 1, 3, 2, 4, 5, 6] if miroir else list(range(7))
    q = [3, 2, 0, 1, 4, 5, 6]                                        # haut>droite, bas>gauche, gauche>haut, droite>bas
    for _ in range(quarts):
        p = [q[i] for i in p]
    return torch.tensor(p)


class Rejeu:
    """Mémoire de rejeu en anneau, pour réapprendre sur des expériences passées."""

    def __init__(self, dims, taille, ):
        self.n, self.i, self.plein = taille, 0, False
        self.x = {s: np.zeros((taille, d), np.float32) for s, d in dims.items()}
        self.y = {s: np.zeros((taille, d), np.float32) for s, d in dims.items()}
        self.a = np.zeros(taille, np.int64)
        self.g = np.zeros(taille, np.float32)
        self.m = np.zeros(taille, np.float32)

    def ajouter(self, o, a, g, m, o2):
        k = np.arange(self.i, self.i + len(a)) % self.n
        for s in self.x:
            self.x[s][k], self.y[s][k] = o[s], o2[s]
        self.a[k], self.g[k], self.m[k] = a, g, m
        self.i += len(a)
        self.plein = self.plein or self.i >= self.n

    def tirer(self, rng, n):
        k = rng.integers(0, self.n if self.plein else self.i, n)
        f = lambda d: {s: torch.from_numpy(v[k]) for s, v in d.items()}
        return f(self.x), torch.from_numpy(self.a[k]), torch.from_numpy(self.g[k]), \
            torch.from_numpy(self.m[k]), f(self.y)


def vivre(monde, sens, pas=400_000, n_pas=3, graine=0, maj=3, lot=256,
          gamma=.97):
    """Entraîne et renvoie le réseau."""
    torch.manual_seed(graine)
    rng = np.random.default_rng(graine)
    net = Cerveau(sens)
    cible = Cerveau(sens)
    cible.load_state_dict(net.state_dict())
    noms = net.sens
    opt = torch.optim.Adam(net.parameters(), 1e-3)
    etude = "etude" in CORR
    maj = 8 if etude else maj
    mem = Rejeu({s: DIMS[s] for s in noms}, 150_000 if etude else 60_000)
    o = monde.observer()
    hist = []
    tours = pas // monde.E
    for t in range(tours):
        eps = max(.05, 1 - 2.5 * t / tours)
        with torch.no_grad():
            q = net(tenseurs(o, noms)).numpy()
        a = q.argmax(1)
        h = rng.random(monde.E) < eps
        a[h] = rng.integers(0, N_ACTIONS, h.sum())
        o2, r, fin, info = monde.pas(a)
        hist.append((o, a, r, fin, o2))
        if len(hist) == n_pas:
            g, vivant = 0., np.ones(monde.E, bool)
            for i, h_ in enumerate(hist):
                g = g + gamma ** i * h_[2] * vivant
                vivant = vivant & ~h_[3]
            mem.ajouter(hist[0][0], hist[0][1], g, vivant, hist[-1][4])
            hist.pop(0)
        if t > 60:
            if etude:
                for grp in opt.param_groups:
                    grp["lr"] = 1e-3 * (1 - .9 * t / tours)
            for _ in range(maj):
                X, A, G, M, Y = mem.tirer(rng, lot)
                if "symetrie" in CORR:
                    k, mi = int(rng.integers(4)), bool(rng.integers(2))
                    X, Y, A = tourner(X, k, mi), tourner(Y, k, mi), actions(k, mi)[A]
                with torch.no_grad():
                    b = net(Y).argmax(1, keepdim=True)      # double Q
                    y = G + gamma ** n_pas * M * cible(Y).gather(1, b)[:, 0]
                pred = net(X).gather(1, A[:, None])[:, 0]
                opt.zero_grad()
                nn.functional.smooth_l1_loss(pred, y).backward()
                nn.utils.clip_grad_norm_(net.parameters(), 5.)
                opt.step()
                if etude:
                    with torch.no_grad():
                        for p, q_ in zip(cible.parameters(), net.parameters()):
                            p.lerp_(q_, .005)
            if not etude and t % 100 == 0:
                cible.load_state_dict(net.state_dict())
        o = o2
    return net


def juger(monde, choisir):
    """Chaque agent vit UNE vie, du début à la fin : pas de biais vers les vies courtes."""
    o, vit = monde.observer(), np.ones(monde.E, bool)
    age, n = np.zeros(monde.E), dict(mange=0, poison=0, dur=0, goute=0, boit=0, dort=0, sur_poison=0, sur=0, pas=0)
    causes = dict(poison=0, faim=0, soif=0)
    for _ in range(monde.VIE):
        a = choisir(o)
        avant = {k: v.copy() for k, v in monde.corps.items()}
        o, _, fin, i = monde.pas(a)
        tox = i["toxine"] > .2
        for k, v in dict(mange=i["mange"], poison=i["mange"] & tox, dur=i["dur"], goute=i["goute"], boit=i["boit"],
                         dort=a == 6, sur=i["sur"], sur_poison=i["sur"] & tox, pas=vit).items():
            n[k] += int((v & vit).sum())
        m = vit & i["mort"]
        causes["poison"] += int((m & (avant["sang"] > .12)).sum())
        causes["faim"] += int((m & (avant["energie"] <= .01)).sum())
        causes["soif"] += int((m & (avant["eau"] <= .01)).sum())
        age[vit & fin] = i["age"][vit & fin]
        vit &= ~fin
    return dict(vie=round(float(age.mean()), 1), survie=round(100 * float((age >= monde.VIE).mean()), 1),
                poison=round(100 * n["poison"] / max(n["mange"], 1), 1),
                croise=round(100 * n["sur_poison"] / max(n["sur"], 1), 1),
                mange=round(n["mange"] / monde.E, 1), goute=round(n["goute"] / monde.E, 1),
                boit=round(n["boit"] / monde.E, 1), dur=round(n["dur"] / monde.E, 2), dort=round(100 * n["dort"] / n["pas"]),
                morts={k: round(100 * v / monde.E) for k, v in causes.items()})
