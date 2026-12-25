"""L'oracle de la suite : prédire l'ordre dans lequel les cartes vont tomber.

Le devin répond à « qui a quelle carte ? », une carte à la fois. L'oracle, lui, raconte la fin
de la partie : carte après carte, il prédit ce qui sera posé, du point de vue d'un joueur qui ne
voit que sa main. Une fin racontée jusqu'au bout donne des mains entières et cohérentes.
La partie est lue comme un camp contre l'autre : un attaquant contre trois défenseurs.

    python suite.py noter dossier --donnes 100000                    # parties d'une population variée
    python suite.py apprendre dossier essai.npz sortie.pt --minutes 20 [--chacun-pour-soi]
"""
import argparse
import pathlib
import time

import numpy as np
import torch
from torch import nn
from torch.nn import functional as F

import moteur as M
from arene import autocast
from reseau import n_params

# Traits « camp » de chaque instant ; sans eux, l'oracle voit trois adversaires séparés.
CAMPS = [4, 5, 6, 11, 12]


class Couche(nn.Module):
    def __init__(self, d, tetes):
        super().__init__()
        self.t = tetes
        self.n1, self.n2 = nn.LayerNorm(d), nn.LayerNorm(d)
        self.qkv, self.o = nn.Linear(d, 3 * d), nn.Linear(d, d)
        self.f1, self.f2 = nn.Linear(d, 3 * d), nn.Linear(3 * d, d)

    def forward(self, x):
        n, l, d = x.shape
        q, k, v = self.qkv(self.n1(x)).reshape(n, l, 3, self.t, d // self.t).permute(2, 0, 3, 1, 4)
        w = (q @ k.transpose(2, 3)).float() * (d // self.t) ** -0.5
        w = w.masked_fill(torch.ones(l, l, dtype=torch.bool).triu(1), -1e9).softmax(3)
        x = x + self.o((w.to(v.dtype) @ v).transpose(1, 2).reshape(n, l, d))
        return x + self.f2(F.relu(self.f1(self.n2(x))))


class Suite(nn.Module):
    """(début, instants) -> notes des 78 cartes avant chacune des 72 poses."""

    def __init__(self, d=128, couches=4, tetes=4, camps=True):
        super().__init__()
        self.cfg = dict(d=d, couches=couches, tetes=tetes, camps=camps)
        self.pas, self.debut = nn.Linear(M.D_PAS, d), nn.Linear(M.D_DEBUT, d)
        self.couches = nn.ModuleList(Couche(d, tetes) for _ in range(couches))
        self.n, self.sortie = nn.LayerNorm(d), nn.Linear(d, 78)
        nn.init.zeros_(self.sortie.weight)

    def forward(self, debut, pas):
        if not self.cfg["camps"]:
            pas = pas.clone()
            pas[:, :, CAMPS] = 0
        x = self.pas(pas) + self.debut(debut)[:, None]
        for c in self.couches:
            x = c(x)
        return self.sortie(self.n(x)).float()


def octets(m):
    """Format lu par `suite.rs` : mêmes conventions que `exporter.py`."""
    e = m.state_dict()
    if not m.cfg["camps"]:
        e["pas.weight"] = e["pas.weight"].clone()
        e["pas.weight"][:, CAMPS] = 0
    s = [np.array([m.cfg["d"], m.cfg["couches"], m.cfg["tetes"]], np.uint32).tobytes()]
    noms = ["pas", "debut"] + [f"couches.{k}.{c}" for k in range(m.cfg["couches"]) for c in ("n1", "n2", "qkv", "o", "f1", "f2")]
    for n in noms + ["n", "sortie"]:
        for x in (e[n + ".weight"].t(), e[n + ".bias"]):
            s.append(x.contiguous().float().numpy().astype(np.float16).tobytes())
    return b"".join(s)


def charger(chemin):
    d = torch.load(chemin, map_location="cpu", weights_only=True)
    m = Suite(**d["cfg"])
    m.load_state_dict(d["suite"])
    return m.eval()


def lire(parties, sieges, couleurs=None):
    d, p, c = M.rejouer(parties, sieges, couleurs)
    d, p, c = torch.from_numpy(d).float(), torch.from_numpy(p), torch.from_numpy(c).long()
    return d, p.float(), p[:, :, M.MASQUE:M.MASQUE + 78].bool(), c


def log_probas(m, d, p, ok):
    with autocast():
        o = m(d, p)
    return torch.log_softmax(o.masked_fill(~ok, -1e9), 2)


def perte(m, b):
    d, p, ok, c = b
    s = -log_probas(m, d, p, ok).gather(2, c[..., None])[..., 0]
    # Mes propres cartes comptent moins : les autres sont l'inconnu. Une carte forcée ne compte pas.
    w = (ok.sum(2) > 1) * torch.where(p[:, :, 0] > 0, 0.3, 1.0)
    return (s * w).sum() / w.sum()


@torch.no_grad()
def evaluer(m, parties, lot=250):
    """Cartes des autres, chaque partie vue d'un siège : (surprise, cartes trouvées, nombre) par pli."""
    m.eval()
    r = np.zeros((18, 3))
    for k in range(0, len(parties), lot):
        e = parties[k:k + lot]
        d, p, ok, c = lire(e, (np.arange(len(e)) + k) % 4)
        lp = log_probas(m, d, p, ok)
        u = (ok.sum(2) > 1) & (p[:, :, 0] == 0)
        x = torch.stack([-lp.gather(2, c[..., None])[..., 0] * u, (lp.argmax(2) == c) * u, u], 2).double()
        r += x.sum(0).reshape(18, 4, 3).sum(1).numpy()
    m.train()
    return r


def noter(x):
    from boucle import Rapide
    from population import Population
    torch.set_num_threads(1)
    rng, pop = np.random.default_rng(x.graine), Population(Rapide("modeles/eleve18.pt", 18))
    x.dossier.mkdir(parents=True, exist_ok=True)
    debut, s = time.time(), []
    for k in range(0, x.donnes, x.lot):
        t = M.Tables((np.arange(x.lot) + x.graine + k).astype(np.uint64), 0.2)
        qui, r = pop.asseoir(t.n, rng, 0.5), np.arange(t.n)
        # Une table sur trois joue parfois une carte au hasard : les humains surprennent aussi.
        audace = np.where(rng.random(t.n) < 1 / 3, 0.06, 0)
        while len(r):
            a = pop.coups([t], [r], [qui])
            h = np.flatnonzero(rng.random(len(r)) < audace[r])
            if len(h):
                _, _, l, inf = t.voir(r[h])
                b = np.where(l > 0, rng.random(l.shape), -1).argmax(1)
                a[h] = np.where(inf[:, M.PHASE] == M.JEU, b, a[h])
            r = r[~t.agir(r, a)]
        p = t.parties()
        s.append(p[p[:, 160] < 4])
    np.save(x.dossier / f"{x.graine}.npy", np.concatenate(s))
    print(f"{sum(map(len, s))} parties, {time.time() - debut:.0f} s", flush=True)


def apprendre(x):
    torch.set_num_threads(x.fils)
    torch.manual_seed(0)
    rng = np.random.default_rng(0)
    ex, te = np.concatenate([np.load(f) for f in sorted(x.dossier.glob("*.npy"))]), np.load(x.essai)[:x.neuves]
    m = Suite(x.d, x.couches, camps=not x.chacun_pour_soi)
    print(f"{n_params(m)} poids, {len(ex)} parties", flush=True)
    opt = torch.optim.AdamW(m.parameters(), lr=x.lr, weight_decay=0.01, betas=(0.9, 0.98))
    debut, dernier, vu, cumul = time.time(), 0.0, 0, []
    perm = np.stack(np.meshgrid(*[np.arange(4)] * 4, indexing="ij"), -1).reshape(-1, 4)
    perm = perm[(np.sort(perm, 1) == np.arange(4)).all(1)]
    while (part := (time.time() - debut) / 60 / x.minutes) < 1:
        for q in opt.param_groups:
            q["lr"] = x.lr * min(1, vu / 2e4 + 0.02) * (0.5 + 0.5 * np.cos(np.pi * part))
        i = rng.integers(0, len(ex), x.lot)
        l = perte(m, lire(ex[i], rng.integers(0, 4, x.lot), perm[rng.integers(0, 24, x.lot)]))
        opt.zero_grad()
        l.backward()
        nn.utils.clip_grad_norm_(m.parameters(), 1.0)
        opt.step()
        vu += x.lot
        cumul.append(l.item())
        if part - dernier > 0.1:
            dernier = part
            s = evaluer(m, te[:500])
            print(f"{part:4.0%} {vu / 1e3:.0f} k parties  entraînement {np.mean(cumul):.4f}  "
                  f"neuf {s[:, 0].sum() / s[:, 2].sum():.4f}", flush=True)
            cumul = []
    s = evaluer(m, te)
    print(f"fini : {vu / 1e3:.0f} k parties vues, surprise {s[:, 0].sum() / s[:, 2].sum():.4f}, cartes trouvées {s[:, 1].sum() / s[:, 2].sum():.2%}")
    print("par pli, surprise :", " ".join(f"{a / max(n, 1):.2f}" for a, _, n in s))
    print("par pli, trouvées :", " ".join(f"{100 * b / max(n, 1):.0f}" for _, b, n in s), flush=True)
    torch.save(dict(cfg=m.cfg, suite=m.state_dict()), x.sortie)


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    q = p.add_subparsers(dest="quoi", required=True)
    n = q.add_parser("noter")
    n.add_argument("dossier", type=pathlib.Path)
    n.add_argument("--donnes", type=int, default=20480)
    n.add_argument("--lot", type=int, default=2048)
    n.add_argument("--graine", type=int, default=9 * 10**12)
    a = q.add_parser("apprendre")
    a.add_argument("dossier", type=pathlib.Path)
    a.add_argument("essai")
    a.add_argument("sortie")
    a.add_argument("--d", type=int, default=128)
    a.add_argument("--couches", type=int, default=4)
    a.add_argument("--minutes", type=float, default=15)
    a.add_argument("--lot", type=int, default=64)
    a.add_argument("--lr", type=float, default=1e-3)
    a.add_argument("--fils", type=int, default=2)
    a.add_argument("--neuves", type=int, default=3000)
    a.add_argument("--chacun-pour-soi", action="store_true", help="cache les camps à l'oracle (témoin)")
    x = p.parse_args()
    noter(x) if x.quoi == "noter" else apprendre(x)
