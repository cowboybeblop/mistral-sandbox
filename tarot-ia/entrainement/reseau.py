"""Réseaux symétriques par couleur.

Chaque couleur est un jeton traité avec les mêmes poids ; un jeton général porte
les atouts et l'état de la partie. Les blocs les font dialoguer. Permuter deux
couleurs en entrée permute exactement les sorties : rien à apprendre quatre fois.
"""
import torch
from torch import nn

import moteur as M

C4 = 4 * M.D_COULEUR


class Bloc(nn.Module):
    def __init__(self, dc, dg):
        super().__init__()
        self.ng, self.nc = nn.LayerNorm(dg), nn.LayerNorm(dc)
        self.g1, self.g2 = nn.Linear(dg + dc, dg), nn.Linear(dg, dg)
        self.c1, self.c2 = nn.Linear(dc + dg, dc), nn.Linear(dc, dc)

    def forward(self, c, g):
        nc = self.nc(c)
        g = g + self.g2(torch.relu(self.g1(torch.cat([self.ng(g), nc.sum(1) * 0.5], 1))))
        gg = self.ng(g).unsqueeze(1).expand(-1, 4, -1)
        c = c + self.c2(torch.relu(self.c1(torch.cat([nc, gg], 2))))
        return c, g


class Tronc(nn.Module):
    def __init__(self, dc, dg, blocs, secret):
        super().__init__()
        self.secret = secret
        ec = M.D_COULEUR + (M.D_SEC_COULEUR if secret else 0)
        eg = M.D_ATOUT + M.D_GENERAL + (M.D_SEC_ATOUT if secret else 0)
        self.ec, self.eg = nn.Linear(ec, dc), nn.Linear(eg, dg)
        self.blocs = nn.ModuleList(Bloc(dc, dg) for _ in range(blocs))
        self.nc, self.ng = nn.LayerNorm(dc), nn.LayerNorm(dg)

    def forward(self, vue, secret=None):
        n = len(vue)
        c = vue[:, :C4].reshape(n, 4, -1)
        g = vue[:, C4:]
        if self.secret:
            s4 = 4 * M.D_SEC_COULEUR
            c = torch.cat([c, secret[:, :s4].reshape(n, 4, -1)], 2)
            g = torch.cat([g, secret[:, s4:]], 1)
        c, g = self.ec(c), self.eg(g)
        for b in self.blocs:
            c, g = b(c, g)
        return self.nc(c), self.ng(g)


class Acteur(nn.Module):
    """Vue du joueur -> logits des 85 actions."""

    def __init__(self, dc=128, dg=256, blocs=3):
        super().__init__()
        self.cfg = dict(dc=dc, dg=dg, blocs=blocs)
        self.t = Tronc(dc, dg, blocs, False)
        self.sc, self.sg = nn.Linear(dc, 14), nn.Linear(dg, 22 + 5 + 2)
        for m in (self.sc, self.sg):
            nn.init.normal_(m.weight, std=0.01)
            nn.init.zeros_(m.bias)

    def forward(self, vue, legales):
        c, g = self.t(vue)
        l = torch.cat([self.sc(c).flatten(1), self.sg(g)], 1).float()
        return l.masked_fill(~legales, -1e9)


class Critique(nn.Module):
    """Toutes les cartes -> valeurs. Ne sert qu'à l'entraînement.

    Sortie 0 : marque / (50 × multiplicateur) vue de l'attaque, une fois le contrat fixé.
    Sorties 1 à 4 : score / 100 des sièges relatifs, pendant les enchères.
    """

    def __init__(self, dc=128, dg=256, blocs=3):
        super().__init__()
        self.cfg = dict(dc=dc, dg=dg, blocs=blocs)
        self.t = Tronc(dc, dg, blocs, True)
        self.s = nn.Linear(dg + dc, 5)
        nn.init.normal_(self.s.weight, std=0.01)
        nn.init.zeros_(self.s.bias)

    def forward(self, vue, secret):
        c, g = self.t(vue, secret)
        return self.s(torch.cat([g, c.sum(1) * 0.5], 1)).float()


def n_params(m):
    return sum(p.numel() for p in m.parameters())
