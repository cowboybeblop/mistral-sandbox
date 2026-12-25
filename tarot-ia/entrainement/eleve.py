"""L'élève : apprendre les fins de donne avec l'alpha-bêta pour professeur.

    python eleve.py dossier_train dossier_test sortie.pt [--depart modeles/final.pt] [--devin devin.pt]

La sortie apprend l'avantage de chaque coup (en points, à l'unité du contrat), et non une
probabilité : une politique déjà sûre d'elle à 99,97 % ne se corrige presque plus, une
prédiction de points, si. Un logit vaut `UNITE` points.
"""
import argparse
import pathlib
import time

import numpy as np
import torch
from torch import nn

import moteur as M
import reseau as R
from arene import autocast
from devin import charger as charger_devin
from exercices import statique

UNITE = 5.0
Q = 4 * M.D_COULEUR


class Eleve(nn.Module):
    """L'acteur, avec en option le résumé de l'histoire ajouté à l'entrée du tronc."""

    def __init__(self, dc=128, dg=256, blocs=3, dh=0):
        super().__init__()
        self.cfg = dict(dc=dc, dg=dg, blocs=blocs, dh=dh)
        self.a = R.Acteur(dc, dg, blocs)
        self.dc = dc
        if dh:
            self.pc, self.pg = nn.Linear(dh, 4 * dc), nn.Linear(dh, dg)
            for m in (self.pc, self.pg):
                nn.init.zeros_(m.weight)
                nn.init.zeros_(m.bias)

    def forward(self, vue, h=None):
        n, t = len(vue), self.a.t
        c, g = t.ec(vue[:, :Q].reshape(n, 4, -1)), t.eg(vue[:, Q:])
        if h is not None:
            c, g = c + self.pc(h).reshape(n, 4, self.dc), g + self.pg(h)
        for b in t.blocs:
            c, g = b(c, g)
        return torch.cat([self.a.sc(t.nc(c)).flatten(1), self.a.sg(t.ng(g))[:, :22]], 1).float()


def lire(dossier, champs, limite=None):
    fs = sorted(pathlib.Path(dossier).glob("*.npz"))[:limite]
    return {k: np.concatenate([np.load(f)[k] for f in fs]) for k in champs}


@torch.no_grad()
def resumer(devin, d, lot=1024):
    """Résumé (figé) de l'histoire pour chaque position."""
    o = np.empty((len(d["pli"]), devin.cfg["d"]), np.float16)
    for k in range(0, len(o), lot):
        s = slice(k, k + lot)
        n = (d["ordre"][s] != 255).sum(1)
        l = n.max()
        v = np.unpackbits(d["vue"][s], 1, count=M.D_VUE)
        with autocast():
            h = devin.h(torch.from_numpy(np.minimum(d["ordre"][s, :l], 78).astype(np.int64)),
                        torch.from_numpy(np.minimum(d["qui"][s, :l], 4).astype(np.int64)),
                        torch.from_numpy(statique(v)).float())
        o[s] = h[torch.arange(len(n)), torch.from_numpy(n)].float().numpy()
    return o


def lot(d, i):
    v = torch.from_numpy(np.unpackbits(d["vue"][i], 1, count=M.D_VUE)).float()
    g = torch.from_numpy(d["gains"][i].astype(np.float32))
    h = torch.from_numpy(d["h"][i]).float() if "h" in d else None
    return v, h, g, g > -32000


def perte(m, d, i):
    v, h, g, ok = lot(d, i)
    with autocast():
        o = m(v, h)
    y = g / torch.from_numpy(d["role"][i].astype(np.float32))[:, None] / UNITE
    n = ok.sum(1, keepdim=True)
    centre = lambda x: torch.where(ok, x, 0.0) - torch.where(ok, x, 0.0).sum(1, keepdim=True) / n
    return ((centre(o) - centre(y)).square() * ok).sum(1).mean()


@torch.no_grad()
def regret(m, d, taille=8192):
    """Points perdus par décision par rapport au meilleur coup à cartes ouvertes, par pli."""
    m.eval()
    r = []
    for k in range(0, len(d["pli"]), taille):
        v, h, g, ok = lot(d, slice(k, k + taille))
        with autocast():
            c = m(v, h).masked_fill(~ok, -1e9).argmax(1)
        r.append((g.max(1).values - g[torch.arange(len(g)), c]).numpy())
    m.train()
    return np.concatenate(r)


def par_pli(r, pli):
    return " ".join(f"{r[pli == q].mean():.2f}" for q in np.unique(pli))


def charger(chemin):
    d = torch.load(chemin, map_location="cpu", weights_only=True)
    m = Eleve(**d["cfg"])
    m.load_state_dict(d["eleve"])
    return m.eval()


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("train")
    p.add_argument("test")
    p.add_argument("sortie")
    p.add_argument("--depart")
    p.add_argument("--devin")
    p.add_argument("--dc", type=int, default=128)
    p.add_argument("--dg", type=int, default=256)
    p.add_argument("--epoques", type=float, default=3)
    p.add_argument("--lot", type=int, default=2048)
    p.add_argument("--lr", type=float, default=1e-3)
    p.add_argument("--fils", type=int, default=1)
    x = p.parse_args()
    torch.set_num_threads(x.fils)
    torch.manual_seed(0)
    champs = ["vue", "gains", "role", "pli"]
    d, te = lire(x.train, champs), lire(x.test, champs)
    dh = 0
    if x.devin:
        for e, dos in ((d, x.train), (te, x.test)):
            e["h"] = np.load(pathlib.Path(dos) / "histoire.npy")
        dh = d["h"].shape[1]
    m = Eleve(x.dc, x.dg, dh=dh)
    if x.depart:
        m.a.load_state_dict(torch.load(x.depart, weights_only=True)["acteur"])
        # Ses logits sont ceux d'une politique très tranchée : on les ramène à l'échelle des points.
        with torch.no_grad():
            for q in (m.a.sc, m.a.sg):
                q.weight *= 0.15
                q.bias *= 0.15
    n, r = len(d["pli"]), regret(m, te)
    print(f"{R.n_params(m)} poids, {n} exercices ; avant : {r.mean():.3f} points perdus par décision", flush=True)
    opt = torch.optim.AdamW(m.parameters(), lr=x.lr, weight_decay=0.01)
    pas, rng, debut, cumul = int(x.epoques * n / x.lot), np.random.default_rng(0), time.time(), []
    ordre = rng.permutation(n)
    for k in range(pas):
        for q in opt.param_groups:
            q["lr"] = x.lr * min(1, (k + 1) / 200) * (0.5 + 0.5 * np.cos(np.pi * k / pas))
        j = k * x.lot % (n - x.lot)
        l = perte(m, d, np.sort(ordre[j:j + x.lot]))
        opt.zero_grad()
        l.backward()
        nn.utils.clip_grad_norm_(m.parameters(), 1.0)
        opt.step()
        cumul.append(l.item())
        if (k + 1) % max(pas // 8, 1) == 0:
            r = regret(m, te)
            print(f"{(k + 1) / pas:4.0%} {time.time() - debut:4.0f} s  erreur {np.mean(cumul):.3f}  points perdus {r.mean():.3f}", flush=True)
            cumul = []
    print(f"fini : {r.mean():.3f} ± {1.96 * r.std() / len(r) ** .5:.3f} ; par pli {par_pli(r, te['pli'])}", flush=True)
    torch.save(dict(cfg=m.cfg, eleve=m.state_dict()), x.sortie)
