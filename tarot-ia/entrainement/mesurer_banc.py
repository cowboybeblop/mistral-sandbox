"""Analyse les sorties du banc natif (`moteur/src/bin/banc.rs`).

    python mesurer_banc.py poids  final.pt eleve.pt devin.pt v4.pt fr2.bin annonces.pt champion.bin DOSSIER   # prépare les poids
    python mesurer_banc.py lire   sortie.txt [sortie2.txt ...]                       # classement et marges
    python mesurer_banc.py tablees sortie.txt                                        # par groupe de quatre bots
    python mesurer_banc.py page   sortie.txt "texte"                                 # écrit page/reference.json

Une donne est rejouée quatre fois, les bots tournant d'une place : le score d'un bot pour une
donne est sa moyenne sur ces quatre parties. La marge (95 %) est calculée de donne en donne.
"""
import itertools
import json
import pathlib
import re
import sys

import numpy as np

NOMS = ["Notre IA", "FR 2", "V4", "Le Prof", "Règles", "Champion"]
N = len(NOMS)
TABLES = list(itertools.combinations(range(N), 4))


def lire(chemins, table=None):
    """Par donne et par bot : score moyen (vide si le bot se repose), prises, prises réussies."""
    points, prises, faites = [], np.zeros(N, int), np.zeros(N, int)
    for c in chemins:
        for ligne in open(c):
            t = [json.loads("[" + re.sub(r"\] ", "],", x) + "]") for x in ligne.split("|")[1:]]
            if table is not None and set(t[0][0]) != set(table):
                continue
            s, n = np.zeros(N), np.zeros(N)
            for bots, scores, preneur in t:
                np.add.at(s, bots, scores)
                np.add.at(n, bots, 1)
                if preneur >= 0:
                    prises[bots[preneur]] += 1
                    faites[bots[preneur]] += scores[preneur] > 0
            points.append(np.divide(s, n, out=np.full(N, np.nan), where=n > 0))
    return np.array(points).reshape(-1, N), prises, faites


def moyenne(x):
    x = x[~np.isnan(x)]
    return x.mean(), 1.96 * x.std(ddof=1) / len(x) ** 0.5, len(x)


def classer(chemins, table=None):
    """Classement ; avec `table`, seulement les donnes jouées par ces quatre bots."""
    p, prises, faites = lire(chemins, table)
    l = []
    for b in range(N):
        if (~np.isnan(p[:, b])).sum() > 1:
            m, ic, n = moyenne(p[:, b])
            l.append(dict(bot=b, points=round(m, 2), marge=round(ic, 2), donnes=n, prises=int(prises[b]),
                          reussite=round(faites[b] / max(1, prises[b]), 3)))
    return p, sorted(l, key=lambda x: -x["points"])


if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    quoi, *a = sys.argv[1:]
    if quoi == "poids":
        import shutil

        import torch

        from exporter import ACTEUR, V4, octets, octets_eleve
        d = pathlib.Path(a[7])
        d.mkdir(parents=True, exist_ok=True)
        for nom, f, sorte in (("acteur", a[0], ACTEUR), ("v4", a[3], V4), ("annonces", a[5], ACTEUR)):
            c = torch.load(f, map_location="cpu", weights_only=True)
            (d / f"{nom}.bin").write_bytes(octets(c["cfg_acteur"], c["acteur"], sorte))
        (d / "eleve.bin").write_bytes(octets_eleve(a[1]))
        (d / "devin.bin").write_bytes(octets_eleve(a[2]))
        shutil.copy(a[4], d / "fr2.bin")
        shutil.copy(a[6], d / "champion.bin")
    elif quoi == "lire":
        p, l = classer(a)
        for x in l:
            print(f"{NOMS[x['bot']]:9} {x['points']:+7.2f} ± {x['marge']:.2f}   {x['prises']:6} prises, "
                  f"{100 * x['reussite']:.0f} % réussies   ({x['donnes']} donnes)")
        # Écarts entre bots présents à la même table : plus précis que la différence des moyennes.
        for i, x in enumerate(l):
            for y in l[i + 1:]:
                m, ic, n = moyenne(p[:, x["bot"]] - p[:, y["bot"]])
                print(f"  {NOMS[x['bot']]} − {NOMS[y['bot']]} : {m:+.2f} ± {ic:.2f}  ({n} donnes communes)")
    elif quoi == "page":
        _, l = classer(a[:1])
        f = pathlib.Path(__file__).resolve().parent.parent / "page" / "reference.json"
        t = {"".join(map(str, q)): x for q in TABLES if (x := classer(a[:1], q)[1])}
        # `lignes` ne vaut que pour un tournoi où tous les bots ont joué.
        f.write_text(json.dumps(dict(texte=a[1], lignes=l if len(l) == N else None, tablees=t), ensure_ascii=False))
    elif quoi == "tablees":
        for q in TABLES:
            print(", ".join(f"{NOMS[x['bot']]} {x['points']:+.1f} ± {x['marge']:.1f}" for x in classer(a, q)[1]))
