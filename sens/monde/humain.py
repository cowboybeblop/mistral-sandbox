"""Vérification : le monde comparé à un homme réel. python3 -m monde.humain
1 pas = 30 min (48 pas par jour), 1 bouchée = 100 g (voir especes.py)."""
import sys
import numpy as np
from .especes import construire, separer
from .fruits_reels import charger
from .monde import *

e, noms, genre = construire()
J = Monde.JOUR
KCAL, EAU, VITC = 100 / .14, 100 / .12, 100 / .5      # ce que vaut une jauge pleine : kcal, g d'eau, mg


def jeune(manque):
    """Un corps au repos la moitié du temps, privé d'une seule chose ; les autres restent pleines."""
    w = Monde(e, separer(genre, 0)[0], E=1, graine=0); w.VIE = 10 ** 6
    for k in ("energie", "eau", "vitc"): w.corps[k][:] = 1.
    w.stock[:] = 0; w.mare[:] = 99; t = 0
    while t < 5000:
        w.stock[:] = 0; w.age[:] = 1.
        for k in ("energie", "eau", "vitc"):
            if k not in manque: w.corps[k][:] = 1.
        w.corps["fatigue"][:] = .3
        *_, i = w.pas(np.array([t % 2 * 3])); t += 1
        if i["mort"][0]: return t / J
    return None


def poison(nom, n):
    w = Monde(e, np.arange(len(noms)), E=1, bruit=0.); w.VIE = 10 ** 6; haut = 0
    for t in range(200):
        for k in ("energie", "eau", "vitc"): w.corps[k][:] = 1.
        w.corps["ventre"][:] = 0; w.corps["fatigue"][:] = .3
        w.esp[:] = noms.index(nom); w.age[:] = 1.1; w.stock[:] = 3; w.pos = w.ppos[:, 0].copy()
        *_, i = w.pas(np.array([MANGER if t < n else DORMIR])); haut = max(haut, w.corps["sang"][0])
        if i["mort"][0]: return f"mort en {t/2:.0f} h"
    return f"survit (poison max {haut:.2f})"


def marcheur(sorte, E=512, P=None):
    """Marche sans jamais regarder ; ne juge que ce qu'il a sous les pieds."""
    class M(Monde): pass
    if P: M.P = P
    w = M(e, separer(genre, 0)[0], E=E, graine=77); r = np.random.default_rng(0)
    vit, age, rep = np.ones(E, bool), np.zeros(E), 0
    cap = r.integers(0, 4, E); w.observer()
    for t in range(w.VIE):
        p, mare = w._pieds(); q = np.maximum(p, 0); I = np.arange(E)
        k, s = w.esp[I, q], np.minimum(w.stade()[I, q], 2); c = w.corps
        bon = (p >= 0) & (e["energie"][k, s] > .03) & (e["toxine"][k, s] < .06) & (e["fermete"][k, s] <= 60)
        cap = np.where(r.random(E) < .1, r.integers(0, 4, E), cap)
        a = cap.copy()
        if sorte == "immobile": a[:] = DORMIR
        a = np.where((c["eau"] < .6) & mare & (p < 0), MANGER, a)
        a = np.where(bon & (c["energie"] < .85) & (c["ventre"] < .85), MANGER, a)
        a = np.where((c["fatigue"] > .6) & (w.lumiere() < .3) | (c["fatigue"] > .9), DORMIR, a)
        _, _, fin, i = w.pas(a)
        rep += int((i["mange"] & vit).sum()); n = vit & fin; age[n] = i["age"][n]; vit &= ~fin
    return age.mean(), 100 * (age >= w.VIE).mean(), rep / E


if __name__ == "__main__":
    dep = lambda b: (.0035 + .0015 * b)
    print(f"jauge pleine = {KCAL:.0f} kcal, {EAU:.0f} g d'eau, {VITC:.0f} mg de vitamine C")
    print(f"dépense par jour : repos {dep(0)*J*KCAL:.0f} kcal, en marchant {dep(1)*J*KCAL:.0f} kcal ; eau ~{(.0035+.0015*.5)*J*EAU:.0f} g ; vitC {.0015*J*VITC:.0f} mg")
    print(f"estomac : plein après {.9/.22*100:.0f} g, digère {.035/.22*100*J:.0f} g par jour au maximum")
    for m in (["energie"], ["eau"], ["vitc"], ["energie", "eau", "vitc"]): print("privé de", "+".join(m), "-> mort en", jeune(m), "jours")
    for n in (1, 2, 3): print(n, "bouchée(s) :", {x: poison(x, n) for x in ("belladone", "if", "houx", "gui")})
    f = [x for x in charger() if not x.dur]; m = {k: np.array([x.mesures[k] for x in f]) for k in ("kcal", "eau", "sucre", "fibre" if "fibre" in f[0].mesures else "fibres", "proteine", "vitamine_c")}
    print("fruit moyen, 100 g :", {k: round(float(v.mean()), 1) for k, v in m.items()}, "| kcal médiane", np.median(m["kcal"]))
    kg = 2400 / np.median(m["kcal"]) / 10
    print(f"un homme à 2400 kcal/j : {kg:.1f} kg du fruit médian par jour, soit", {k: round(float(np.median(v)) * kg * 10) for k, v in m.items()})
    w = Monde(e, separer(genre, 0)[0], E=2000, graine=5); st = w.stade(); s = np.minimum(st, 2)
    ok = (st != ABSENT) & (e["energie"][w.esp, s] > .03) & (e["toxine"][w.esp, s] < .06) & (e["fermete"][w.esp, s] <= 60)
    d = np.where(ok, np.abs(w._delta()).sum(-1), 99)
    print(f"bons fruits mûrs présents : {ok.sum(1).mean():.1f} par carte, le plus proche à {d.min(1).mean():.1f} pas ; bouchées disponibles {(ok*w.stock).sum(1).mean():.0f}")
    for s in ("immobile", "marcheur"): print(s, "vie %.0f, survivent %.0f %%, repas %.1f" % marcheur(s))
    for P in (18, 9): print("marcheur, plantes", P, "vie %.0f, survivent %.0f %%, repas %.1f" % marcheur("marcheur", P=P))
