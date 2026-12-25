"""Compare deux reseaux sur des donnes identiques : chacun prend la place de l'autre en attaque puis en defense."""
import argparse
import numpy as np
from moteur import RESEAU, SIMPLE, lire, match, plat, table_mixte

pa = argparse.ArgumentParser()
pa.add_argument("nouveau"); pa.add_argument("--ancien", default="poids/instinct_original.npz")
pa.add_argument("-n", type=int, default=20000); pa.add_argument("--graine", type=int, default=990001)
A = pa.parse_args()
n, o = plat(lire(A.nouveau)), plat(lire(A.ancien))
ic = lambda d: f"{d.mean():+.2f} ± {1.96 * d.std() / len(d) ** 0.5:.2f}"
# Les encheres sont faites par l'ancien reseau dans tous les cas : memes preneurs, memes contrats.
J = {(a, d): match(RESEAU, wa, RESEAU, wd, A.n, A.graine, we=o, prise=1) for a, wa in (("n", n), ("o", o)) for d, wd in (("n", n), ("o", o))}
att, dfs = J["n", "o"][1] - J["o", "o"][1], J["o", "o"][1] - J["o", "n"][1]
print(f"{A.n} donnes, graine {A.graine} (points par donne, hors multiplicateur du contrat)")
print("gain en attaque  :", ic(att)); print("gain en defense  :", ic(dfs)); print("gain total       :", ic(att + dfs))
for a, d in J: print(f"preneur {'nouveau' if a == 'n' else 'ancien ':8s} / defense {'nouveau' if d == 'n' else 'ancien ':8s} : contrats reussis {(J[a, d][0] >= 0).mean():.1%}")
for nom, w in (("ancien", o), ("nouveau", n)):  # controle contre un joueur different
    b = match(SIMPLE, None, SIMPLE, None, A.n // 4, A.graine + 1)[1]
    print(f"{nom} contre bot simple : attaque", ic(match(RESEAU, w, SIMPLE, None, A.n // 4, A.graine + 1)[1] - b), "| defense", ic(b - match(SIMPLE, None, RESEAU, w, A.n // 4, A.graine + 1)[1]))
# Partie complete : encheres + ecart + cartes, multiplicateurs FFT (petite 1, garde 2, sans 4, contre 6)
m = A.n // 4
for nom, x, y in (("1 nouveau contre 3 anciens", n, o), ("1 ancien contre 3 nouveaux", o, n)):
    g, z = table_mixte(x, y, m, A.graine + 2).mean(1), table_mixte(y, y, m, A.graine + 2)
    assert abs(z.sum(1)).max() < 1e-3  # jeu a somme nulle quand les quatre joueurs sont identiques
    print(f"partie complete, {nom} ({m} donnes x 4 places) :", ic(g), "points par donne pour le joueur seul")
