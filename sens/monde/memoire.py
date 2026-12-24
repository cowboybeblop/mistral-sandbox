"""Mémoire de l'agent, bâtie UNIQUEMENT avec ses propres sensations et ses propres pas.

Trois souvenirs, comme chez un animal qui cherche sa nourriture :
  lieux      où j'ai bien mangé, où j'ai bu (estimés en comptant ses pas)
  dégoût     à quoi ressemblait ce que j'ai mangé avant d'être malade ; et ce qui m'a fait du bien
  saveurs    trace des dernières saveurs, car le malaise arrive plusieurs pas après
Ce module ne lit jamais l'état caché du monde : ni espèce, ni toxicité, ni position absolue.
"""
import numpy as np

from .monde import DEPL, DIMS, MANGER, Monde

N_POS = 2 * 2 + 2 + 6          # lieux (proximité, fraîcheur) + ressemblances + saveurs : de 0 à 1
N_SIGNE = 2 * 2 + 2            # directions des lieux + direction d'où je viens : de -1 à 1
DIMS["memoire"] = N_POS + N_SIGNE
K = 4                          # souvenirs gardés de chaque sorte


class MondeMemoire(Monde):
    def __init__(self, *a, **k):
        super().__init__(*a, **k)
        E = self.E
        self.lieu = np.zeros((E, 2, 2)); self.age_lieu = np.full((E, 2), 1e3)
        self.proto = np.full((E, 2, K, 9), 9.); self.rang = np.zeros((E, 2), int)
        self.repas = np.full((E, 6, 9), 9.); self.quand = np.full((E, 6), 1e3)
        self.saveur = np.zeros((E, 6)); self.trajet = np.zeros((E, 2)); self.malade = np.zeros(E, bool)
        self.o = self._joindre(super().observer())

    def _signature(self, o):
        """Aspect et toucher de ce qui est sous l'agent, corrigés de la lumière."""
        lum = np.maximum(o["vue"][:, -1:], .15)
        return np.concatenate([o["vue"][:, 41:45] / lum, o["toucher"][:, 1:6]], 1)

    def _joindre(self, o):
        G, d = self.G, (self.lieu + self.G / 2) % self.G - self.G / 2
        dist = np.sqrt((d ** 2).sum(-1)); su = self.age_lieu < 900
        sig, contact = self._signature(o), o["toucher"][:, 0] > .5
        ec = ((self.proto - sig[:, None, None]) ** 2).sum(-1).min(-1)
        pos = np.concatenate([(1 - dist / G) * su, np.exp(-self.age_lieu / 60), np.exp(-ec / .12) * contact[:, None], self.saveur], 1)
        sgn = np.concatenate([(d / np.maximum(dist, 1)[..., None] * su[..., None]).reshape(self.E, -1), np.tanh(self.trajet / 4)], 1)
        return {**o, "memoire": np.concatenate([pos, sgn], 1).astype(np.float32)}

    def observer(self):
        return self.o

    def pas(self, a):
        av, brut = self.o, Monde.observer
        # Monde.pas appelle self.observer() à la fin : on calcule nous-mêmes les capteurs neufs.
        self.o = None
        _, rec, fin, info = super().pas(a)
        o, E = brut(self), np.arange(self.E)
        fait = o["corps"][:, 9:16]
        v = np.where(fait.any(1)[:, None], DEPL[fait.argmax(1)], 0)      # le pas réellement fait
        self.lieu -= v[:, None]; self.age_lieu += 1; self.quand += 1
        self.trajet = .93 * self.trajet - v
        gain = o["corps"][:, :3] - av["corps"][:, :3]
        mange = fait[:, MANGER] > 0
        bon, bu = mange & (gain[:, 0] > .02), mange & (gain[:, 1] > .2)
        for j, m in enumerate((bon, bu)):
            self.lieu[m, j] = 0; self.age_lieu[m, j] = 0
        sig = self._signature(av)
        contact = mange & (av["toucher"][:, 0] > .5)
        self.repas[contact] = np.concatenate([sig[contact, None], self.repas[contact, :-1]], 1)
        self.quand[contact] = np.concatenate([np.zeros((contact.sum(), 1)), self.quand[contact, :-1]], 1)
        # Je suis malade : j'accuse, une fois par malaise, le dernier repas pris il y a 2 à 20 pas (effet Garcia).
        mal = o["corps"][:, 3] > .12
        self.malade &= mal                                 # remis : prêt à accuser de nouveau
        possible = (self.quand >= 2) & (self.quand <= 20)
        i = possible.argmax(1); acc = mal & ~self.malade & possible.any(1); self.malade |= acc
        self._retenir(0, acc, self.repas[E, i])
        self._retenir(1, bon & contact, sig)
        self.saveur = np.maximum(self.saveur * .9, np.clip(o["gout"][:, :6], 0, 1) * (o["gout"][:, 6:] > .5))
        for x, z in ((self.lieu, 0), (self.age_lieu, 1e3), (self.proto, 9), (self.rang, 0), (self.repas, 9), (self.quand, 1e3),
                     (self.saveur, 0), (self.trajet, 0), (self.malade, False)):
            x[fin] = z                                                   # une vie neuve ne se souvient de rien
        self.o = self._joindre(o)
        return self.o, rec, fin, info

    def _retenir(self, j, m, s):
        self.proto[m, j, self.rang[m, j] % K] = s[m]; self.rang[m, j] += 1
