"""Table des espèces : mesures USDA + traits estimés + fruits toxiques + objets.

D'où vient chaque nombre (à garder visible) :
  MESURÉ (USDA SR28)      eau, calories, sucre, fibres, protéines, vitamine C
  TROUVÉ (recherche web)  fermeté du kiwi, de la mangue et de l'avocat
  ESTIMÉ PAR NOUS         couleur de peau, diamètre, autres fermetés, rugosité, odeur, pH,
                          effet de la maturité, saison, et TOUT pour les fruits toxiques
"""
from __future__ import annotations

import os

import numpy as np

from .fruits_reels import charger

# code : (nom, peau mûre, peau verte, diamètre cm, fermeté verte N, fermeté mûre N, rugosité, odeurs)
# odeurs : F fruité, A agrume, V vert/feuille, L lactone, S soufré tropical, M melon/concombre, T terre/bois
G, J = "6a9a3a", "8fae4a"
TRAITS = {
 "09003": ("pomme", "c0392b", "8db04a", 8, 90, 45, .1, "FV"), "09021": ("abricot", "f0a040", J, 4.5, 60, 9, .3, "FL"),
 "09037": ("avocat", "3b3a2a", "4f7a35", 8, 80, 6.5, .6, "V"), "09040": ("banane", "f2d13c", G, 4, 60, 8, .2, "F"),
 "09042": ("mûre", "2b1b2e", "b8443a", 2, 12, 2, .7, "FV"), "09050": ("myrtille", "39436e", J, 1.3, 9, 3, .1, "F"),
 "09059": ("fruit à pain", "a8b04a", G, 20, 120, 30, .8, "TF"), "09060": ("carambole", "e6c832", G, 8, 45, 18, .2, "FV"),
 "09062": ("chérimole", "8aa35a", G, 11, 90, 8, .7, "FL"), "09063": ("griotte", "b3172a", J, 1.8, 14, 3, .1, "F"),
 "09078": ("canneberge", "a3142b", "d9d6a0", 1.4, 14, 9, .1, "V"), "09084": ("groseille", "cc1f2f", J, .8, 7, 2, .1, "V"),
 "09089": ("figue", "5a3553", G, 4.5, 35, 4, .3, "LV"), "09111": ("pamplemousse", "f0b450", G, 12, 60, 35, .5, "A"),
 "09131": ("raisin", "4b2a52", J, 2, 12, 4, .1, "F"), "09139": ("goyave", "d3d65a", G, 7, 90, 14, .4, "FS"),
 "09144": ("jacquier", "a89a3c", G, 35, 200, 40, .9, "FS"), "09148": ("kiwi", "7a5c33", "7a6a3a", 6, 62, 11, .8, "FV"),
 "09149": ("kumquat", "f08a1c", G, 3, 30, 14, .3, "A"), "09159": ("citron vert", "9abf3a", G, 5, 60, 30, .4, "A"),
 "09164": ("litchi", "c2453f", J, 3.5, 30, 14, .8, "F"), "09176": ("mangue", "e8923a", G, 10, 80, 5.5, .1, "FLS"),
 "09181": ("melon", "d8b878", J, 15, 130, 25, .9, "FM"), "09190": ("mûrier", "3a1a2c", "c25a4a", 1.6, 9, 2, .6, "F"),
 "09191": ("nectarine", "d2452f", J, 6.5, 60, 9, .1, "FL"), "09200": ("orange", "f28a1a", G, 8, 55, 30, .5, "A"),
 "09218": ("mandarine", "f07c14", G, 6, 45, 18, .5, "A"), "09226": ("papaye", "eba23a", G, 13, 110, 8, .1, "FS"),
 "09231": ("fruit de la passion", "4a2740", G, 5.5, 55, 28, .6, "FS"), "09236": ("pêche", "eb8a4c", J, 7, 60, 9, .6, "FL"),
 "09252": ("poire", "b8b84a", G, 7, 65, 13, .3, "F"), "09263": ("kaki", "ec7420", J, 7, 60, 8, .1, "L"),
 "09266": ("ananas", "c99a34", G, 13, 150, 45, 1., "FS"), "09277": ("plantain", "c9b23a", G, 5, 70, 20, .3, "V"),
 "09279": ("prune", "5b2a4e", J, 4.5, 45, 7, .1, "F"), "09286": ("grenade", "b8352f", J, 9, 90, 50, .3, "V"),
 "09302": ("framboise", "cc2c48", J, 1.8, 7, 1, .7, "F"), "09314": ("sapote", "8a5a3a", "8a6a42", 12, 110, 10, .8, "LT"),
 "09315": ("corossol", "5f8a3a", G, 18, 90, 9, .9, "FL"), "09316": ("fraise", "d8202c", "c8d08a", 3.2, 16, 4, .5, "FL"),
 "09322": ("tamarin", "7a5230", "7d8a4a", 3, 60, 15, .6, "FT"), "09326": ("pastèque", "3f7a34", "5c9440", 25, 200, 55, .2, "M"),
 "09334": ("feijoa", "6f9455", G, 4, 55, 12, .3, "FS"), "09427": ("abiyuch", "d8b04a", G, 5, 60, 12, .2, "F"),
 "09428": ("rowal", "b8803c", G, 5, 60, 14, .4, "F"), "09433": ("clémentine", "f5841f", G, 5.5, 45, 17, .4, "A"),
 "11209": ("aubergine", "3a1f45", G, 8, 50, 25, .1, "V"), "11220": ("courge éponge", "6f9a40", G, 7, 60, 25, .4, "M"),
 "11278": ("gombo", "7aa544", G, 2, 25, 20, .5, "V"), "11333": ("poivron", "4f9a35", G, 8, 45, 35, .1, "V"),
 "11422": ("potiron", "e07f22", G, 25, 250, 120, .4, "MT"), "11467": ("courgette", "e6cc4a", G, 6, 50, 30, .2, "MV"),
 "11529": ("tomate", "d5301f", G, 6.5, 40, 9, .1, "VF"),
 "12087": ("cajou en coque", "8a7a5a", G, 3, 400, 400, .4, "T"), "12104": ("noix de coco", "6b4a2b", G, 18, 900, 900, 1., "LT"),
 "12131": ("macadamia", "7d5230", G, 2.6, 900, 900, .2, "T"), "12151": ("pistache en coque", "cdb68c", J, 1.6, 300, 300, .3, "T"),
}
PH = {"citron vert": 2.3, "canneberge": 2.5, "groseille": 3., "pamplemousse": 3.3, "orange": 3.7, "prune": 3.2, "abricot": 3.6,
      "ananas": 3.4, "pomme": 3.5, "pêche": 3.7, "fraise": 3.5, "framboise": 3.3, "mûre": 3.6, "griotte": 3.5, "raisin": 3.5,
      "poire": 3.9, "mangue": 4.2, "kiwi": 3.3, "banane": 4.85, "melon": 6.3, "papaye": 5.5, "avocat": 6.5, "figue": 5.3,
      "tomate": 4.4, "myrtille": 3.3, "fruit de la passion": 3., "mandarine": 4., "clémentine": 3.9, "goyave": 4.2,
      "grenade": 3., "kaki": 4.55, "litchi": 4.85, "gombo": 6., "pastèque": 5.4, "tamarin": 2.7, "potiron": 5.2,
      "courgette": 6., "poivron": 5.4, "aubergine": 5.5, "noix de coco": 6.}

# Fruits toxiques : aucune mesure. Danger et saveur sont des ordres de grandeur pour le jeu, choisis
# pour que certains ressemblent à de bons fruits et que certains soient doux en bouche.
# nom : peau mûre, peau verte, diamètre, fermetés, rugosité, odeurs, danger, sucré, amer, astringent
TOXIQUES = {
 "belladone": ("1c1622", G, 1.4, 12, 3, .1, "", .75, .80, .05, .1), "if": ("d43a2f", G, 1., 10, 2, .1, "", .80, .75, .02, .0),
 "houx": ("c81e24", G, .8, 18, 10, .1, "V", .45, .10, .80, .3), "phytolaque": ("2e1530", G, .9, 9, 2, .1, "V", .55, .60, .15, .2),
 "douce-amère": ("d8341f", G, 1., 12, 4, .1, "V", .50, .30, .65, .1), "muguet": ("e0502a", G, .8, 12, 4, .1, "", .70, .55, .20, .1),
 "arum": ("e24a1e", G, .8, 12, 4, .1, "T", .40, .15, .35, .9), "mancenille": ("b9b64a", G, 4, 50, 14, .1, "F", .80, .85, .02, .1),
 "actée": ("e8e6de", G, .9, 14, 6, .1, "", .60, .15, .70, .2), "gui": ("e6e4c4", J, .7, 10, 3, .1, "", .40, .50, .25, .2),
}
# Objets : ni cycle ni saison. nom : couleur, taille, fermeté, rugosité, odeurs, adsorbant
OBJETS = {"pierre": ("8a8a88", 8, 2000, .5, "", 0), "bois": ("6e4f33", 9, 800, .9, "T", 0), "coquille": ("d8ccb8", 4, 500, .6, "", 0),
          "feuille": ("5a8a3a", 6, 5, .4, "V", 0), "charbon": ("1e1c1c", 5, 35, .8, "T", 1.), "argile": ("a0704a", 9, 15, .3, "T", 1.)}

AMER_SAIN = {"pamplemousse": (.55, .25), "canneberge": (.30, .70), "grenade": (.20, .55), "kaki": (.15, .65),
             "citron vert": (.45, .20), "kumquat": (.40, .25), "carambole": (.20, .45), "tamarin": (.25, .50),
             "feijoa": (.25, .35), "goyave": (.15, .35), "coing": (.30, .70), "aubergine": (.35, .30),
             "fruit à pain": (.25, .25), "gombo": (.20, .30), "mûre": (.10, .35), "myrtille": (.05, .30)}

DEFENSE_STADE = np.array([1.6, 1.0, 1.0])
ORDRE = "FAVLSMXT"          # X = fermentation, produite par les fruits blets


def _rvb(h):
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)]) / 255


def _odeur(lettres, fort):
    v = np.zeros(8)
    for l in lettres:
        v[ORDRE.index(l)] = fort
    return v


def construire():
    """Tableaux [espèce, stade(3), ...] + listes de noms et de genres."""
    L = []
    for f in charger():
        nom, mure, verte, d, fv, fm, rug, od = TRAITS[f.code]
        m = f.mesures
        ph = PH.get(nom, 4.4)
        sucre, prot = m["sucre"] / 16, m["proteine"] / 8
        am, ast = AMER_SAIN.get(nom, (.03, .05))
        acide = np.clip((7 - ph) / 4.7, 0, 1)
        kcal = m["kcal"] / 100 * .14                # une bouchée = 100 g
        L.append(dict(nom=nom, genre="coque" if f.dur else "fruit", rvb=[_rvb(verte), _rvb(mure), _rvb(mure) * .45 + _rvb("4a3520") * .3],
            energie=[kcal * .5, kcal, kcal * .7], eau=[m["eau"] / 100 * .12] * 3,
            vitc=np.array([1, 1, .4]) * min(m["vitamine_c"], 100) / 100 * .5, toxine=[.05, 0, .10],
            gout=[[sucre * .35, min(1, acide * 1.25), min(1, am + .25), min(1, ast + .5), prot, m["eau"] / 100],
                  [sucre, acide, am, ast, prot, m["eau"] / 100],
                  [sucre * .7, min(1, acide + .15), min(1, am + .1), ast, prot, m["eau"] / 100]],
            fermete=[fv, fm, fm * .4 if not f.dur else fm], rugosite=rug, humide=[.05, .1, .5], taille=d,
            odeur=[_odeur("V", .35), _odeur(od, .8), _odeur(od, .5) + _odeur("X", .9)], adsorbant=[0] * 3, objet=False))
    # Depuis le contrôle K1, les toxiques sentent aussi fort que les fruits, avec les mêmes notes.
    # SENS_ODEUR=origine redonne le monde de la première série (toxiques peu odorants).
    equitable = os.environ.get("SENS_ODEUR", "equitable") != "origine"
    notes = ["F", "FL", "A", "FV", "F", "V", "FS", "F", "FL", "V"]
    for j, (nom, (mure, verte, d, fv, fm, rug, od, dang, su, am, ast)) in enumerate(TOXIQUES.items()):
        fort = .6
        if equitable:
            od, fort = notes[j], .8
        L.append(dict(nom=nom, genre="toxique", rvb=[_rvb(verte), _rvb(mure), _rvb(mure) * .45 + _rvb("4a3520") * .3],
            energie=[.02, .05, .04], eau=[.09] * 3, vitc=[.02] * 3, toxine=dang * DEFENSE_STADE,
            gout=[[su * .3, .5, min(1, am * 1.3), min(1, ast + .3), .1, .8], [su, .3, am, ast, .1, .8], [su * .8, .4, am, ast, .1, .8]],
            fermete=[fv, fm, fm * .4], rugosite=rug, humide=[.05, .1, .5], taille=d,
            odeur=[_odeur("V", .35), _odeur(od, fort), _odeur(od, .5 if equitable else .4) + _odeur("X", .9)], adsorbant=[0] * 3, objet=False))
    for nom, (coul, d, fe, rug, od, ads) in OBJETS.items():
        L.append(dict(nom=nom, genre="soin" if ads else "objet", rvb=[_rvb(coul)] * 3, energie=[0] * 3, eau=[0] * 3, vitc=[0] * 3,
            toxine=[0] * 3, gout=[[0, 0, .2, .3 if ads else .1, 0, 0]] * 3, fermete=[fe] * 3, rugosite=rug, humide=[.05] * 3,
            taille=d, odeur=[_odeur(od, .4)] * 3, adsorbant=[ads] * 3, objet=True))
    e = {k: np.array([x[k] for x in L], float) for k in
         ("rvb", "energie", "eau", "vitc", "toxine", "gout", "fermete", "rugosite", "humide", "odeur", "adsorbant")}
    e["taille"] = np.clip(np.log2(np.array([x["taille"] for x in L]) / .5) / 6.2, 0, 1)
    e["objet"] = np.array([x["objet"] for x in L])
    noms, genre = [x["nom"] for x in L], np.array([x["genre"] for x in L])
    # Part de chaque genre sur la carte (choix de jeu) : 58 % fruits, 26 % toxiques...
    part = {"fruit": .58, "toxique": .26, "coque": .04, "objet": .06, "soin": .06}
    e["frequence"] = np.array([part[g] / (genre == g).sum() for g in genre])
    r = np.random.default_rng(12345)                # saison et vitesse : tirées une fois pour toutes
    e["saison"] = r.uniform(0, 2 * np.pi, len(L))
    e["vitesse"] = r.uniform(.015, .03, len(L))
    return e, noms, genre


def separer(genre, graine):
    """Espèces connues / jamais vues (un quart des fruits et des toxiques)."""
    r, neuf = np.random.default_rng(1000 + graine), []
    for g in ("fruit", "toxique"):
        i = np.flatnonzero(genre == g)
        neuf += list(r.choice(i, round(len(i) * .25) if g == "fruit" else 3, replace=False))
    tous = np.arange(len(genre))
    connues = np.setdiff1d(tous, neuf)
    communs = tous[~np.isin(genre, ("fruit", "toxique"))]
    return connues, np.sort(np.concatenate([neuf, communs]))
