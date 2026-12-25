"""Analyse les sorties du banc natif (`moteur/src/bin/banc.rs`).

    python mesurer_banc.py poids  final.pt eleve.pt devin.pt v4.pt fr2.bin annonces.pt DOSSIER   # prépare les poids
    python mesurer_banc.py lire   sortie.txt [sortie2.txt ...]                       # classement et marges
    python mesurer_banc.py tablees sortie.txt                                        # par groupe de quatre bots
    python mesurer_banc.py page   sortie.txt "texte"                                 # écrit page/reference.json

Une donne est rejouée quatre fois, les bots tournant d'une place : le score d'un bot pour une
donne est sa moyenne sur ces quatre parties. La marge (95 %) est calculée de donne en donne.
"""
import json
import pathlib
import re
import sys

import numpy as np

NOMS = ["Notre IA", "FR 2", "V4", "Le Prof", "Règles"]


def lire(chemins, repos=None):
    """Par donne et par bot : score moyen (vide si le bot se repose), prises, prises réussies."""
    points, prises, faites = [], np.zeros(5, int), np.zeros(5, int)
    for c in chemins:
        for ligne in open(c):
            t = [json.loads("[" + re.sub(r"\] ", "],", x) + "]") for x in ligne.split("|")[1:]]
            if repos is not None and any(repos in x[0] for x in t):
                continue
            s, n = np.zeros(5), np.zeros(5)
            for bots, scores, preneur in t:
                np.add.at(s, bots, scores)
                np.add.at(n, bots, 1)
                if preneur >= 0:
                    prises[bots[preneur]] += 1
                    faites[bots[preneur]] += scores[preneur] > 0
            points.append(np.divide(s, n, out=np.full(5, np.nan), where=n > 0))
    return np.array(points), prises, faites


def moyenne(x):
    x = x[~np.isnan(x)]
    return x.mean(), 1.96 * x.std(ddof=1) / len(x) ** 0.5, len(x)


def classer(chemins, repos=None):
    """Classement ; avec `repos`, seulement les tables où ce bot ne joue pas."""
    p, prises, faites = lire(chemins, repos)
    l = []
    for b in range(5):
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
        d = pathlib.Path(a[6])
        d.mkdir(parents=True, exist_ok=True)
        for nom, f, sorte in (("acteur", a[0], ACTEUR), ("v4", a[3], V4), ("annonces", a[5], ACTEUR)):
            c = torch.load(f, map_location="cpu", weights_only=True)
            (d / f"{nom}.bin").write_bytes(octets(c["cfg_acteur"], c["acteur"], sorte))
        (d / "eleve.bin").write_bytes(octets_eleve(a[1]))
        (d / "devin.bin").write_bytes(octets_eleve(a[2]))
        shutil.copy(a[4], d / "fr2.bin")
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
        t = [classer(a[:1], b)[1] for b in range(5)]
        f.write_text(json.dumps(dict(texte=a[1], lignes=l, tablees=t), ensure_ascii=False))
    elif quoi == "tablees":
        for b in range(5):
            print("sans", NOMS[b], ":", ", ".join(f"{NOMS[x['bot']]} {x['points']:+.1f} ± {x['marge']:.1f}" for x in classer(a, b)[1]))
