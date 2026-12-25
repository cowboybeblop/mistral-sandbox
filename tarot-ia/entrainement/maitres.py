"""Mesure nos bots face à des humains : le Tournoi des Maîtres de la Fédération française de tarot.

    python maitres.py lire DOSSIER                 # télécharge les 9 feuilles, écrit DOSSIER/parties.txt
    maitres POIDS DOSSIER/parties.txt 12 11 60000000 > DOSSIER/choix.jsonl      # moteur/src/bin/maitres.rs
    python maitres.py bilan DOSSIER/choix.jsonl

La Fédération publie, pour neuf donnes, toutes les cartes jouées aux quatre tables par les seize
premiers joueurs du classement. Le preneur est imposé et le contrat est toujours la garde (les
scores le montrent). `lire` contrôle tout : 72 cartes différentes par table, mêmes mains aux quatre
tables ; le programme `maitres` rejoue ensuite chaque partie et signale tout score différent.
Il faut `pdftotext` (poppler) ; les feuilles ne sont pas copiées dans le dépôt.
"""
import html
import json
import pathlib
import re
import subprocess
import sys
import urllib.request
from collections import defaultdict

import numpy as np

from mesurer_banc import NOMS

URL = "https://www.fftarot.fr/assets/documents/DonnesCommentees/TdM{}-Donne_{}-joueries.pdf"
# Preneur, donneur, chien (dessiné sur la feuille, donc recopié ici) et tables où le preneur a
# montré sa poignée : le score y compte exactement 20 points de plus.
DONNES = {
    "2019-04": ("S", "O", "C♠ As♠ 16 7 4♦ 2♦", ()),
    "2023-15": ("O", "S", "7♠ 7♥ 4♥ As♥ 15 R♦", (1, 2, 3, 4)),
    "2024-02": ("O", "E", "3♠ As♥ 18 13 D♦ D♣", ()),
    "2024-05": ("E", "N", "10♠ 6♠ 19 3 6♦ 8♣", ()),
    "2024-11": ("N", "S", "8♠ 16 6 D♦ V♦ 10♣", ()),
    "2024-12": ("O", "O", "As♠ 17 10 2♦ 8♣ 7♣", ()),
    "2024-14": ("E", "E", "6♠ 7♥ 4 4♦ 8♣ 6♣", ()),
    "2025-02": ("O", "E", "9♠ D♥ 5♥ 16 4 As♣", (1, 3)),
    "2025-07": ("S", "S", "R♠ 10♠ 6♥ 2 C♦ As♦", ()),
}
RANGS = {"As": 1, "V": 11, "C": 12, "D": 13, "R": 14}


def carte(rang, couleur=None):
    """Pique, cœur, carreau, trèfle, puis atouts et Excuse ; sans couleur, c'est un atout."""
    if couleur is None:
        return 77 if rang == "Ex" else 55 + int(rang)
    return 14 * couleur + (RANGS.get(rang) or int(rang)) - 1


def feuille(pdf):
    """Cartes jouées (table, pli, place) et scores, lus par leur position sur la page."""
    x = subprocess.run(["pdftotext", "-bbox", pdf, "-"], capture_output=True, text=True, check=True).stdout
    mots = [(*map(float, m[:4]), html.unescape(m[4])) for m in
            re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</word>', x)]
    lignes = defaultdict(list)
    for m in mots:
        if m[4] in ("N", "O", "S", "E"):
            lignes[round(m[1])].append(m)
    tete = sorted(max(lignes.values(), key=len))
    assert "".join(m[4] for m in tete) == "NOSE" * 4
    xs = [(m[0] + m[2]) / 2 for m in tete]
    pas = xs[1] - xs[0]
    plis = sorted((m for m in mots if xs[0] - 2 * pas < m[0] < xs[0] - 0.6 * pas and m[1] > tete[0][3] - 4 and m[4].isdigit()),
                  key=lambda m: m[1])[:18]
    assert [int(m[4]) for m in plis] == list(range(1, 19))
    haut, h = plis[0][1], (plis[17][1] - plis[0][1]) / 17
    cases, scores = defaultdict(list), []
    for m in mots:
        c = (m[0] + m[2]) / 2
        if not xs[0] - 0.6 * pas < c < xs[15] + 0.6 * pas or m[1] < haut - 0.35 * h:
            continue
        r = int((m[1] - haut + 0.35 * h) // h)
        if r < 18:
            cases[r, min(range(16), key=lambda i: abs(xs[i] - c))].append((m[1], m[4]))
        elif re.fullmatch(r"-?\d+", m[4]) and len(scores) < 4:
            scores.append((m[0], int(m[4])))
    lue = lambda l: carte(l[0][1], "PCKT".index(l[1][1]) if len(l) > 1 else None)
    return [[[lue(sorted(cases[r, 4 * t + p])) for p in range(4)] for r in range(18)] for t in range(4)], [s for _, s in sorted(scores)]


def lire(dossier):
    d = pathlib.Path(dossier)
    d.mkdir(parents=True, exist_ok=True)
    o = []
    for nom, (preneur, donneur, chien, poignee) in DONNES.items():
        pdf = d / f"{nom}.pdf"
        if not pdf.exists():
            pdf.write_bytes(urllib.request.urlopen(URL.format(*nom.split("-"))).read())
        tables, scores = feuille(pdf)
        chien = {carte(c[:-1], "♠♥♦♣".index(c[-1])) if c[-1] in "♠♥♦♣" else carte(c) for c in chien.split()}
        p = "NOSE".index(preneur)
        vues = set()
        for t, plis in enumerate(tables):
            mains = [{pli[s] for pli in plis} for s in range(4)]
            assert len(set().union(*mains)) == 72
            attaque = set(range(78)) - set().union(*(m for s, m in enumerate(mains) if s != p))
            assert chien < attaque
            ecart, mains[p] = attaque - mains[p], attaque - chien
            vues.add(tuple(map(frozenset, mains)))
            o.append(" ".join(map(str, [f"{nom}/{t + 1}", "NOSE".index(donneur), p, scores[t], int(t + 1 in poignee),
                                        *(c for m in mains for c in sorted(m)), *sorted(chien), *sorted(ecart),
                                        *(c for pli in plis for c in pli)])))
        assert len(vues) == 1, nom
    (d / "parties.txt").write_text("\n".join(o) + "\n")
    print(len(o), "parties,", d / "parties.txt")


def bilan(chemin):
    choix = [json.loads(l) for l in open(chemin)]
    ecarts, choix = [d for d in choix if "ecarts" in d], [d for d in choix if "pli" in d]
    donnes = sorted({d["partie"][:7] for d in choix})
    tirages = np.random.default_rng(0).integers(0, len(donnes), (4000, len(donnes)))

    def marge(x, l):
        """Demi-intervalle à 95 % : on retire au sort les donnes, dont les quatre tables se ressemblent."""
        g = np.array([donnes.index(d["partie"][:7]) for d in l])
        s, n = (np.bincount(g, w, len(donnes))[tirages].sum(1) for w in (x, np.ones(len(x))))
        return np.subtract(*np.quantile(s / np.maximum(n, 1), [0.975, 0.025])) / 2

    joueurs = [("Les Maîtres", lambda d: d["humain"])] + [(n, lambda d, i=i: d["bots"][i]) for i, n in enumerate(NOMS)]

    def tableau(titre, l, cout, hasard=None):
        c = {n: np.array([cout(d, f(d)) for d in l], float) for n, f in joueurs}
        m = c["Les Maîtres"]
        print(f"\n{titre} : {len(l)} choix")
        for n, x in sorted(c.items(), key=lambda z: z[1].mean()):
            e = f"   écart {(x - m).mean():+.2f} ± {marge(x - m, l):.2f}" if x is not m else ""
            k = f"   {100 * (hasard - x.mean()) / (hasard - m.mean()):4.0f} % du chemin" if hasard else ""
            print(f"  {n:12} {x.mean():6.2f} points perdus par carte, {100 * (x > 0).mean():4.1f} % de fautes{k}{e}")
        if hasard:
            print(f"  {'au hasard':12} {hasard:6.2f}")

    print(len(choix), "choix de joueurs humains,", len(ecarts), "parties")
    exact = lambda d, c: max(d["exact"]) - d["exact"][d["legales"].index(c)]
    for titre, camp in (("Fin de partie, juge exact", (0, 1)), ("  en attaque", (1,)), ("  en défense", (0,))):
        l = [d for d in choix if "exact" in d and d["attaque"] in camp]
        tableau(titre, l, exact, np.mean([np.mean([exact(d, c) for c in d["legales"]]) for d in l]))
    debut = [d for d in choix if "exact" not in d]
    # La meilleure des cartes proposées, pour chaque façon de finir la donne.
    suites = lambda d, c: np.mean(np.max(d["suites"], 0) - d["suites"][d["cartes"].index(c)])
    tableau("Début de partie, donne finie de quatre façons par nos bots", debut, suites)
    print("\nMême carte que le Maître")
    for n, f in joueurs[1:]:
        x = np.array([f(d) == d["humain"] for d in choix], float)
        print(f"  {n:12} {100 * x.mean():.0f} ± {100 * marge(x, choix):.0f} %")
    print(f"  {'au hasard':12} {100 * np.mean([1 / len(d['legales']) for d in choix]):.0f} %")
    print("\nÉcart du preneur : score ensuite, par rapport à celui du Maître")
    v = np.array([np.mean(e["suites"], 1) for e in ecarts])
    for i, n in enumerate(NOMS, 1):
        print(f"  {n:12} {(v[:, i] - v[:, 0]).mean():+.1f} ± {marge(v[:, i] - v[:, 0], ecarts):.1f}")


if __name__ == "__main__":
    if len(sys.argv) != 3 or sys.argv[1] not in ("lire", "bilan"):
        sys.exit(__doc__)
    globals()[sys.argv[1]](sys.argv[2])
