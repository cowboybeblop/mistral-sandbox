"""python3 -m unittest tests.test_monde  (depuis sens/)"""
import unittest
import numpy as np
from monde.especes import construire, separer
from monde.memoire import MondeMemoire
from monde.monde import *

e, noms, genre = construire()


def seul(nom, stade=1, E=4):
    """Un monde où l'agent se tient sur une seule plante choisie."""
    w = Monde(e, np.arange(len(noms)), E=E, bruit=0.)
    w.esp[:] = noms.index(nom); w.age[:] = stade + .1; w.stock[:] = 3; w.pos = w.ppos[:, 0].copy(); w.t[:] = 0
    w.corps["ventre"][:] = 0; w.corps["energie"][:] = .5
    return w


agir = lambda w, a: w.pas(np.full(w.E, a))


class TestMonde(unittest.TestCase):
    def test_manger_nourrit_et_epuise(self):
        w = seul("banane"); _, _, _, i = agir(w, MANGER)
        self.assertTrue(i["mange"].all() and (w.corps["energie"] > .55).all() and (w.stock[:, 0] == 2).all())

    def test_trop_dur(self):
        w = seul("noix de coco"); _, _, _, i = agir(w, MANGER)
        self.assertTrue(i["dur"].all() and not i["mange"].any() and (w.stock[:, 0] == 3).all())
        o, _, _, i = agir(w, GOUTER)
        self.assertTrue(i["goute"].all() and not i["dur"].any())

    def test_poison_retarde_et_charbon(self):
        def pire(soin):
            w = seul("belladone"); agir(w, MANGER); debut = w.corps["sang"].max()
            if soin: w.esp[:] = noms.index("charbon"); agir(w, MANGER)
            haut = 0
            for _ in range(25): agir(w, DORMIR); haut = max(haut, w.corps["sang"].max())
            return debut, haut
        d, sans = pire(False); _, avec = pire(True)
        self.assertGreater(sans, 2 * d); self.assertLess(avec, .5 * sans)

    def test_sens_separes(self):
        """Loin de tout contact, toucher et goût sont muets ; la nuit, la vue faiblit, pas l'odeur."""
        w = seul("banane"); w.pos = (w.ppos[:, 0] + 1) % w.G
        libre = ~((w.ppos == w.pos[:, None]).all(-1).any(1) | (w.mare == w.pos[:, None]).all(-1).any(1))
        o = w.observer(); w.t[:] = JOUR2; n = w.observer()
        self.assertTrue(np.allclose(o["toucher"][libre], 0) and np.allclose(o["gout"], 0))
        self.assertLess(np.abs(n["vue"]).sum(), .1 * np.abs(o["vue"]).sum())
        self.assertTrue(np.allclose(n["odeur"], o["odeur"]))

    def test_direction_vue_et_odeur(self):
        w = seul("orange", E=1); w.stock[:, 1:] = 0; w.age[:, 1:] = 3.5; w.mare[:] = (w.ppos[:, :1] + 9) % w.G
        w.pos = (w.ppos[:, 0] - [0, 2]) % w.G                      # l'orange est 2 cases à droite
        o = w.observer()
        self.assertGreater(o["vue"][0, 0], .5)                      # secteur 0 = droite
        a = 1; self.assertGreater(o["odeur"][0, 2 * N_ODEUR + a], .1); self.assertAlmostEqual(o["odeur"][0, N_ODEUR + a], 0, 5)

    def test_saisons_et_bornes(self):
        w = Monde(e, separer(genre, 0)[0], E=64, graine=1); r = np.random.default_rng(0)
        for _ in range(600):
            o, rec, _, _ = w.pas(r.integers(0, 7, 64))
            self.assertTrue(np.isfinite(rec).all() and all(np.isfinite(x).all() for x in o.values()))
            self.assertTrue(all((w.corps[k] >= 0).all() and (w.corps[k] <= 1).all() for k in ("energie", "eau", "vitc", "sante", "fatigue")))
            self.assertTrue(all(o[s].shape[1] == DIMS[s] for s in o))

    def test_memoire(self):
        """Lieu du repas retrouvé en comptant ses pas ; ce qui rend malade est reconnu ensuite."""
        w = MondeMemoire(e, np.arange(len(noms)), E=2, bruit=0.)
        w.esp[:] = noms.index("belladone"); w.age[:] = 1.1; w.stock[:] = 9; w.pos = w.ppos[:, 0].copy(); w.t[:] = 0
        w.o = w._joindre(Monde.observer(w)); w.corps["energie"][:] = .5; w.corps["ventre"][:] = 0
        self.assertTrue((w.o["memoire"][:, 4] < .01).all())
        agir(w, MANGER); agir(w, MANGER)
        self.assertTrue((w.lieu[:, 0] == 0).all())
        for _ in range(8): agir(w, DORMIR)
        self.assertTrue((w.o["memoire"][:, 4] > .5).all())           # dégoût appris
        agir(w, 3); agir(w, 3)
        self.assertTrue((w.lieu[:, 0] == [0, -2]).all())             # le repas est deux cases à gauche

    def test_symetrie(self):
        """Tourner la scène puis l'observer = observer puis tourner, et les déplacements suivent."""
        import torch
        from monde.agent import actions, tourner
        G = Monde.G
        for k in range(4):
            for mi in (False, True):
                w = MondeMemoire(e, np.arange(len(noms)), E=64, bruit=0., graine=5); v = MondeMemoire(e, np.arange(len(noms)), E=64, bruit=0., graine=5)
                def f(p):
                    y, x = p[..., 0], p[..., 1]
                    if mi: x = -x
                    for _ in range(k): y, x = x, -y
                    return np.stack([y % G, x % G], -1)
                v.ppos, v.mare, v.pos = f(w.ppos), f(w.mare), f(w.pos)
                v.o = v._joindre(Monde.observer(v)); r = np.random.default_rng(0)
                for _ in range(12):
                    a = r.integers(0, 7, 64); w.pas(a); v.pas(actions(k, mi).numpy()[a])
                    self.assertTrue((v.pos == f(w.pos)).all())
                t = lambda o: {s: torch.from_numpy(x) for s, x in o.items()}
                A, B = tourner(t(w.o), k, mi), t(v.o)
                for s in ("odeur", "toucher", "gout", "corps", "memoire"):
                    # à exactement une demi-carte, gauche et droite se valent : ces vies-là sont écartées
                    d = (w.ppos - w.pos[:, None]) % G; loin = torch.from_numpy(~(d == G // 2).any((1, 2)))
                    d = w.lieu % G; loin &= torch.from_numpy(~(d == G // 2).any((1, 2)))
                    self.assertGreater(int(loin.sum()), 0)
                    self.assertTrue(torch.allclose(A[s][loin], B[s][loin], atol=1e-4), (s, k, mi))
                    self.assertLess((A[s] - B[s]).abs().mean().item(), .02)
                # vue : égalité presque partout (deux objets à égale distance peuvent s'échanger)
                self.assertGreater(((A["vue"] - B["vue"]).abs().amax(1) < 1e-4).float().mean().item(), .5, (k, mi))

    def test_separation(self):
        c, n = separer(genre, 2); ali = np.isin(genre, ("fruit", "toxique"))
        self.assertFalse(set(c[ali[c]]) & set(n[ali[n]]))


JOUR2 = Monde.JOUR // 2
if __name__ == "__main__":
    unittest.main()
