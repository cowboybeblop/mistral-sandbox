#!/usr/bin/env python3
"""Calculs statistiques d'un programme de recherche (bibliothèque standard seulement).

  stats.py taille --effet 10                          parties pour voir 10 Elo (matchs A contre B)
  stats.py taille --effet 0.02 --ecart-type 0.15      mesures pour voir un écart de moyenne
  stats.py taille --effet 0.03 --base 0.40            cas par groupe pour voir un écart de proportion
  stats.py match 96 46 50 [--penta 7 12 31 20 26]     score, Elo et intervalle à 95 %
  stats.py apparie f.csv --a x --b y [--groupe g]     écart apparié b - a, rééchantillonnage par groupe
  stats.py combine 8.7:7.0 21.2:9.8                   estimations indépendantes, « valeur:erreur type »
  stats.py hasard --essais 7 --erreur 7.0             meilleur résultat attendu si AUCUN essai ne vaut rien
  stats.py regards --nombre 5                         fausses alarmes si on regarde plusieurs fois en route
  stats.py plan                                       7 réglages en 8 essais, chacun contre son opposé
  stats.py effets y1 ... y8 --erreur 22               effets des 7 réglages à partir des 8 résultats
"""
import argparse
import csv
import math
import random
from statistics import NormalDist

Z95 = NormalDist().inv_cdf(0.975)
Z80 = NormalDist().inv_cdf(0.80)
# Lignes : essais ; colonnes : réglages. +1 : le premier camp a le réglage ; -1 : c'est l'autre camp. Colonnes orthogonales.
PLAN = [[1, 1, 1, 1, 1, 1, 1], [-1, 1, -1, 1, -1, 1, -1], [1, -1, -1, 1, 1, -1, -1], [-1, -1, 1, 1, -1, -1, 1],
        [1, 1, 1, -1, -1, -1, -1], [-1, 1, -1, -1, 1, -1, 1], [1, -1, -1, -1, -1, 1, 1], [-1, -1, 1, -1, 1, 1, -1]]


def elo(s):
    s = min(max(s, 1e-6), 1 - 1e-6)
    return 400 * math.log10(s / (1 - s))


def verdict(low, high):
    return "séparé de zéro" if low > 0 or high < 0 else "INDÉCIS (zéro est dans l'intervalle)"


def taille(a):
    k = (Z95 + Z80) ** 2
    if a.base is not None:
        p, q = a.base, a.base + a.effet
        n = k * (p * (1 - p) + q * (1 - q)) / a.effet ** 2
        print(f"{math.ceil(n)} cas PAR GROUPE pour voir {p:.3g} -> {q:.3g}")
    elif a.ecart_type is not None:
        n = k * (a.ecart_type / a.effet) ** 2
        print(f"{math.ceil(n)} mesures (écarts appariés d'écart type {a.ecart_type:g}) pour voir {a.effet:g}")
    else:
        sd = math.sqrt(0.25 * (1 - a.nulles)) * 1600 / math.log(10)
        n = k * (sd / a.effet) ** 2
        print(f"{math.ceil(n)} parties pour voir {a.effet:g} Elo ({a.nulles:.0%} de nulles) ; "
              f"erreur type {sd / math.sqrt(n):.1f} Elo. Avec 1000 parties, elle est de {sd / math.sqrt(1000):.1f}.")
    print("Hypothèses : 95 % de confiance, 80 % de chances de voir l'effet s'il existe. Moins de cas : résultat indécis probable.")


def match(a):
    n = a.v + a.n + a.d
    s = (a.v + a.n / 2) / n
    if a.penta:
        pairs = sum(a.penta)
        if 2 * pairs != n or abs(sum(i * x for i, x in enumerate(a.penta)) / 4 / pairs - s) > 1e-9:
            raise SystemExit("les paires ne correspondent pas aux victoires, nulles et défaites")
        se = math.sqrt(sum(x * (i / 4 - s) ** 2 for i, x in enumerate(a.penta)) / pairs / pairs)
        how = "par paires"
    else:
        se = math.sqrt((a.v * (1 - s) ** 2 + a.n * (0.5 - s) ** 2 + a.d * s ** 2) / n / n)
        how = "parties supposées indépendantes : donner --penta si elles vont par paires"
    lo, hi = elo(s - Z95 * se), elo(s + Z95 * se)
    print(f"{n} parties, score {s:.2%}, {elo(s):+.1f} Elo [{lo:+.1f} ; {hi:+.1f}] à 95 % ({how}) : {verdict(lo, hi)}")


def apparie(a):
    rows = list(csv.DictReader(open(a.fichier, encoding="utf-8")))
    groups = {}
    for i, r in enumerate(rows):
        groups.setdefault(r[a.groupe] if a.groupe else i, []).append(float(r[a.b]) - float(r[a.a]))
    sums = [(sum(g), len(g)) for g in groups.values()]
    mean = sum(x for x, _ in sums) / len(rows)
    rng = random.Random(1)
    boot = []
    for _ in range(a.tirages):
        t = rng.choices(sums, k=len(sums))
        boot.append(sum(x for x, _ in t) / sum(c for _, c in t))
    boot.sort()
    lo, hi = boot[int(0.025 * a.tirages)], boot[int(0.975 * a.tirages) - 1]
    print(f"{len(rows)} cas, {len(groups)} groupes : écart {a.b} - {a.a} = {mean:+.5g} [{lo:+.5g} ; {hi:+.5g}] à 95 % : {verdict(lo, hi)}")
    if len(groups) < 30:
        print("Moins de 30 groupes indépendants : l'intervalle est sans doute trop étroit.")


def combine(a):
    est = [tuple(float(x) for x in e.split(":")) for e in a.estimations]
    w = [1 / s ** 2 for _, s in est]
    m = sum(x * k for (x, _), k in zip(est, w)) / sum(w)
    se = 1 / math.sqrt(sum(w))
    chi = sum(((x - m) / s) ** 2 for x, s in est)
    print(f"combiné {m:+.2f}, erreur type {se:.2f}, [{m - Z95 * se:+.2f} ; {m + Z95 * se:+.2f}] : {verdict(m - Z95 * se, m + Z95 * se)}")
    print(f"désaccord entre les mesures : {chi:.1f} pour {len(est) - 1} attendu" + (" : elles se contredisent, chercher pourquoi" if chi > 4 * (len(est) - 1) else ""))
    print("Valable seulement si aucune n'a servi à CHOISIR l'essai : sinon, ne garder que le contrôle fait après le choix.")


def hasard(a):
    rng = random.Random(1)
    best = sorted(max(rng.gauss(0, a.erreur) for _ in range(a.essais)) for _ in range(40000))
    print(f"{a.essais} essais sans aucun effet, erreur type {a.erreur:g} : le meilleur affiche en moyenne {sum(best) / len(best):+.1f}, "
          f"et dépasse {best[int(0.95 * len(best))]:+.1f} une fois sur 20.")


def regards(a):
    rng = random.Random(1)
    runs, bad = 40000, 0
    for _ in range(runs):
        t = 0.0
        for k in range(1, a.nombre + 1):
            t += rng.gauss(0, 1)
            if abs(t) > Z95 * math.sqrt(k):
                bad += 1
                break
    print(f"{a.nombre} regards à intervalle de 95 %, en s'arrêtant dès que zéro en sort : {bad / runs:.0%} de fausses alarmes au lieu de 5 %.")


def plan(_):
    print("essai | réglages 1 à 7 du premier camp (A : essayé, B : base) ; l'autre camp joue exactement l'opposé")
    for i, row in enumerate(PLAN, 1):
        print(f"  {i}   | " + " ".join("A" if x > 0 else "B" for x in row))


def effets(a):
    se = a.erreur / math.sqrt(8)
    for j in range(7):
        e = sum(PLAN[i][j] * a.y[i] for i in range(8)) / 8
        print(f"réglage {j + 1} : {e:+7.1f} [{e - Z95 * se:+.1f} ; {e + Z95 * se:+.1f}] {verdict(e - Z95 * se, e + Z95 * se)}")
    print(f"témoin (moyenne des 8, doit être proche de 0) : {sum(a.y) / 8:+.1f} ± {Z95 * se:.1f} ; erreur type {se:.1f}")
    print("Le meilleur des sept est flatté par le hasard (voir « hasard ») : le confirmer par un essai neuf.")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(required=True)
    p = sub.add_parser("taille"); p.set_defaults(f=taille)
    p.add_argument("--effet", type=float, required=True); p.add_argument("--ecart-type", type=float)
    p.add_argument("--base", type=float); p.add_argument("--nulles", type=float, default=0.15)
    p = sub.add_parser("match"); p.set_defaults(f=match)
    for x in "vnd":
        p.add_argument(x, type=int)
    p.add_argument("--penta", type=int, nargs=5, help="paires à 0, 0,5, 1, 1,5 et 2 points")
    p = sub.add_parser("apparie"); p.set_defaults(f=apparie)
    p.add_argument("fichier"); p.add_argument("--a", required=True); p.add_argument("--b", required=True)
    p.add_argument("--groupe"); p.add_argument("--tirages", type=int, default=4000)
    p = sub.add_parser("combine"); p.set_defaults(f=combine); p.add_argument("estimations", nargs="+")
    p = sub.add_parser("hasard"); p.set_defaults(f=hasard)
    p.add_argument("--essais", type=int, required=True); p.add_argument("--erreur", type=float, required=True)
    p = sub.add_parser("regards"); p.set_defaults(f=regards); p.add_argument("--nombre", type=int, required=True)
    sub.add_parser("plan").set_defaults(f=plan)
    p = sub.add_parser("effets"); p.set_defaults(f=effets)
    p.add_argument("y", type=float, nargs=8); p.add_argument("--erreur", type=float, required=True, help="erreur type d'UN essai")
    a = ap.parse_args()
    a.f(a)


if __name__ == "__main__":
    main()
