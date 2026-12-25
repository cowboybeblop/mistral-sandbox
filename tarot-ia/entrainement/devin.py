"""Le devin : qui tient chaque carte cachée ? Lit la partie dans l'ordre où elle s'est jouée.

Un Transformer causal lit les cartes une à une (carte, joueur, rang dans le pli, pli). Son
résumé est ajouté à la vue habituelle, dans le même tronc symétrique que l'IA. Sans
`histoire`, il reste le tronc seul : c'est le témoin qui dit ce que l'ordre apporte.

    python devin.py dossier_train dossier_test sortie.pt [--sans-histoire]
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
from exercices import D_STATIQUE, statique
from reseau import Tronc, n_params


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
        # Écrit à la main : le retour arrière de la version intégrée est très lent sur processeur.
        w = (q @ k.transpose(2, 3)).float() * (d // self.t) ** -0.5
        w = w.masked_fill(torch.ones(l, l, dtype=torch.bool).triu(1), -1e9).softmax(3)
        y = w.to(v.dtype) @ v
        x = x + self.o(y.transpose(1, 2).reshape(n, l, d))
        return x + self.f2(F.gelu(self.f1(self.n2(x))))


class Histoire(nn.Module):
    """(n, 72) cartes et joueurs relatifs -> résumé après chaque carte : (n, 73, d)."""

    def __init__(self, d=128, couches=3, tetes=4):
        super().__init__()
        self.carte, self.qui = nn.Embedding(79, d), nn.Embedding(5, d)
        self.rang, self.pli = nn.Embedding(4, d), nn.Embedding(18, d)
        self.statique = nn.Linear(D_STATIQUE, d)
        self.couches = nn.ModuleList(Couche(d, tetes) for _ in range(couches))
        self.n = nn.LayerNorm(d)
        for e in (self.carte, self.qui, self.rang, self.pli):
            nn.init.normal_(e.weight, std=0.1)

    def forward(self, ordre, qui, statique):
        k = torch.arange(ordre.shape[1])
        x = self.carte(ordre) + self.qui(qui) + self.rang(k % 4) + self.pli(k // 4)
        x = torch.cat([self.statique(statique)[:, None], x], 1)
        for c in self.couches:
            x = c(x)
        return self.n(x)


class Devin(nn.Module):
    """-> logits (n, 78, 4) : la carte est chez le siège relatif 1, 2, 3, ou au chien / à l'écart."""

    def __init__(self, dc=128, dg=256, blocs=3, d=128, couches=3, histoire=True):
        super().__init__()
        self.cfg = dict(dc=dc, dg=dg, blocs=blocs, d=d, couches=couches, histoire=histoire)
        self.t = Tronc(dc, dg, blocs, False)
        self.dc = dc
        if histoire:
            self.h = Histoire(d, couches)
            self.pc, self.pg = nn.Linear(d, 4 * dc), nn.Linear(d, dg)
        self.sc, self.sg = nn.Linear(dc, 14 * 4), nn.Linear(dg, 22 * 4)

    def forward(self, vue, h=None):
        n = len(vue)
        c, g = self.t.ec(vue[:, :4 * M.D_COULEUR].reshape(n, 4, -1)), self.t.eg(vue[:, 4 * M.D_COULEUR:])
        if h is not None:
            c, g = c + self.pc(h).reshape(n, 4, self.dc), g + self.pg(h)
        for b in self.t.blocs:
            c, g = b(c, g)
        c, g = self.t.nc(c), self.t.ng(g)
        return torch.cat([self.sc(c).reshape(n, 56, 4), self.sg(g).reshape(n, 22, 4)], 1).float()


def permuter(p):
    """Ordre des 78 cartes quand la couleur `p[s]` prend la place de `s`."""
    return np.concatenate([14 * p[s] + np.arange(14) for s in range(4)] + [np.arange(56, 78)])


class Exercices:
    """Décisions regroupées par (donne, siège) : une seule lecture de l'histoire par groupe."""

    def __init__(self, dossier, limite=None):
        d = []
        for f in sorted(pathlib.Path(dossier).glob("*.npz"))[:limite]:
            z = dict(np.load(f))
            z.pop("statique", None)
            z["groupe"] = (int(f.stem) - 5 * 10**10 + z["donne"].astype(np.int64)) * 4 + z["siege"]
            d.append(z)
        self.d = {k: np.concatenate([z[k] for z in d]) for k in d[0]}
        o = np.argsort(self.d["groupe"], kind="stable")
        self.d = {k: v[o] for k, v in self.d.items()}
        _, self.debut = np.unique(self.d["groupe"], return_index=True)
        self.fin = np.append(self.debut[1:], len(o))
        self.n_jouees = (self.d["ordre"] != 255).sum(1)

    def lot(self, groupes, couleurs=(0, 1, 2, 3)):
        d = self.d
        i = np.concatenate([np.arange(self.debut[g], self.fin[g]) for g in groupes])
        qui_groupe = np.repeat(np.arange(len(groupes)), self.fin[groupes] - self.debut[groupes])
        dern = self.fin[groupes] - 1
        c = permuter(np.array(couleurs))
        inverse = np.append(np.argsort(c), 78)
        ordre = inverse[np.minimum(d["ordre"][dern], 78)]
        qui = np.minimum(d["qui"][dern], 4).astype(np.int64)
        st = statique(np.unpackbits(d["vue"][dern], 1, count=M.D_VUE))
        for k in range(3):
            st[:, 78 * k:78 * k + 78] = st[:, 78 * k + c]
        v = np.unpackbits(d["vue"][i], 1, count=M.D_VUE)
        q = 4 * M.D_COULEUR
        v[:, :q] = v[:, :q].reshape(-1, 4, M.D_COULEUR)[:, list(couleurs)].reshape(-1, q)
        t = lambda x, ty=torch.long: torch.from_numpy(np.ascontiguousarray(x)).to(ty)
        return dict(i=i, vue=t(v, torch.float32), groupe=t(qui_groupe), n=t(self.n_jouees[i]), ordre=t(ordre),
                    qui=t(qui), statique=t(st, torch.float32), permis=t(d["permis"][i][:, c]), verite=t(d["verite"][i][:, c]))


BITS = torch.tensor([2, 4, 8, 16])


def log_probas(m, b):
    """Log-probabilité de chaque détenteur, les impossibles étant écartés."""
    h = m.h(b["ordre"], b["qui"], b["statique"])[b["groupe"], b["n"]] if m.cfg["histoire"] else None
    lo = m(b["vue"], h)
    ok = (b["permis"][..., None] & BITS) != 0
    return torch.log_softmax(lo.masked_fill(~ok, -1e9), 2), ok


def perte(m, b):
    lp, ok = log_probas(m, b)
    utile = ok.sum(2) > 1  # Un seul détenteur possible : rien à deviner.
    return -lp[utile].gather(1, b["verite"][utile][:, None] - 1).mean(), lp, utile


@torch.no_grad()
def evaluer(m, ex, taille=512, maximum=6000):
    """Surprise moyenne (nats) et part de cartes bien placées, par pli."""
    m.eval()
    s = np.zeros((18, 3))
    for k in range(0, min(len(ex.debut), maximum), taille):
        b = ex.lot(np.arange(k, min(k + taille, len(ex.debut))))
        with autocast():
            _, lp, u = perte(m, b)
        v = b["verite"].clamp(1, 4) - 1
        v[b["verite"] == 255] = 0
        x = -lp.gather(2, v[..., None])[..., 0]
        juste = lp.argmax(2) == v
        pli = ex.d["pli"][b["i"]]
        for q in range(18):
            z = torch.from_numpy(pli == q)[:, None] & u
            s[q] += [x[z].sum().item(), juste[z].sum().item(), z.sum().item()]
    m.train()
    return s


def charger(chemin):
    d = torch.load(chemin, map_location="cpu", weights_only=True)
    m = Devin(**d["cfg"])
    m.load_state_dict(d["devin"])
    return m.eval()


class Croyance:
    """Traduit le devin en poids de tirage : 78 × 5, sièges absolus puis écart."""

    def __init__(self, devin):
        self.m = devin.eval()

    @torch.no_grad()
    def resume(self, o, q, v):
        n = (o != 255).sum(1)
        l = n.max()
        return self.m.h(torch.from_numpy(np.minimum(o[:, :l], 78).astype(np.int64)),
                        torch.from_numpy(np.minimum(q[:, :l], 4).astype(np.int64)),
                        torch.from_numpy(statique(v)).float())[torch.arange(len(n)), torch.from_numpy(n)]

    @torch.no_grad()
    def __call__(self, t, idx, v, joueur):
        p, _, o, q = t.deviner(idx)
        h = self.resume(o, q, v) if self.m.cfg["histoire"] else None
        ok = (torch.from_numpy(p.astype(np.int64))[..., None] & BITS) != 0
        x = torch.softmax(self.m(torch.from_numpy(v).float(), h).masked_fill(~ok, -1e9), 2).numpy() * ok.numpy()
        b = np.zeros((len(idx), 78, 5), np.float32)
        for r in range(1, 4):
            b[np.arange(len(idx)), :, (joueur.astype(int) + r) % 4] = x[:, :, r - 1]
        b[:, :, 4] = x[:, :, 3]
        return b


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("train")
    p.add_argument("test")
    p.add_argument("sortie")
    p.add_argument("--sans-histoire", action="store_true")
    p.add_argument("--dc", type=int, default=128)
    p.add_argument("--dg", type=int, default=256)
    p.add_argument("--couches", type=int, default=3)
    p.add_argument("--minutes", type=float, default=15)
    p.add_argument("--groupes", type=int, default=192)
    p.add_argument("--lr", type=float, default=1e-3)
    p.add_argument("--fils", type=int, default=2)
    x = p.parse_args()
    torch.set_num_threads(x.fils)
    torch.manual_seed(0)
    rng = np.random.default_rng(0)
    ex, te = Exercices(x.train), Exercices(x.test)
    m = Devin(x.dc, x.dg, couches=x.couches, histoire=not x.sans_histoire)
    print(f"{n_params(m)} poids, {len(ex.n_jouees)} décisions, {len(ex.debut)} lectures", flush=True)
    opt = torch.optim.AdamW(m.parameters(), lr=x.lr, weight_decay=0.01, betas=(0.9, 0.98))
    debut, dernier, vu, cumul = time.time(), 0.0, 0, []
    while (part := (time.time() - debut) / 60 / x.minutes) < 1:
        for q in opt.param_groups:
            q["lr"] = x.lr * min(1, vu / 3e5 + 0.02) * (0.5 + 0.5 * np.cos(np.pi * part))
        b = ex.lot(rng.integers(0, len(ex.debut), x.groupes), rng.permutation(4))
        with autocast():
            l, _, _ = perte(m, b)
        opt.zero_grad()
        l.backward()
        nn.utils.clip_grad_norm_(m.parameters(), 1.0)
        opt.step()
        vu += len(b["i"])
        cumul.append(l.item())
        if part - dernier > 0.1:
            dernier = part
            s = evaluer(m, te, maximum=1500)
            print(f"{part:4.0%} {vu / 1e6:.2f} M  entraînement {np.mean(cumul):.4f}  neuf {s[:, 0].sum() / s[:, 2].sum():.4f}", flush=True)
            cumul = []
    s = evaluer(m, te)
    print(f"fini : {vu / 1e6:.2f} M décisions vues, surprise {s[:, 0].sum() / s[:, 2].sum():.4f}, justes {s[:, 1].sum() / s[:, 2].sum():.2%}")
    print("par pli, surprise :", " ".join(f"{a / max(c, 1):.3f}" for a, _, c in s))
    print("par pli, justes   :", " ".join(f"{100 * b / max(c, 1):.0f}" for _, b, c in s), flush=True)
    torch.save(dict(cfg=m.cfg, devin=m.state_dict()), x.sortie)
