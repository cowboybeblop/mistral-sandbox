"""Filme une vraie vie : python3 -m monde.film sortie.json  "titre|agent|graine|connues|cas|texte" ...

cas : « typique » (la vie la plus proche de la médiane) ou « poison » (une mort par poison).
L'agent n'a jamais accès aux noms : ils ne servent qu'au spectateur.
Poids lus dans logs/nets/<agent>.<graine>.pt (voir SENS_GARDER dans experience.py).
"""
import json
import os
import sys

import numpy as np
import torch

from .agent import Cerveau, tenseurs
from .especes import construire, separer
from .memoire import MondeMemoire
from .monde import Monde

e, noms, genre = construire()
NETS = os.path.join(os.path.dirname(__file__), "..", "logs", "nets")
CLES = ("energie", "eau", "vitc", "sang", "fatigue", "ventre", "sante")


def penser(net, o, moy=None):
    """Valeurs des actions, cellules actives, et poids de chaque sens dans la décision."""
    acc = {s: net.acc[s](o[s]) for s in net.sens}
    tot = sum(acc.values())
    q = net.suite(tot)
    if moy is None:
        return q, acc
    centre = lambda z: z - z.mean(1, keepdim=True)
    poids = {s: (centre(q) - centre(net.suite(tot - acc[s] + moy[s]))).abs().max(1).values for s in net.sens}
    return q, net.suite[:3](tot), poids


@torch.no_grad()
def filmer(titre, agent, graine, quoi, cas, texte="", E=256):
    c, n = separer(genre, graine)
    ind = c if quoi == "connues" else n
    sens = () if agent in ("hasard", "corps") else tuple(agent.split("+"))
    net = None
    if agent != "hasard":
        net = Cerveau(sens); net.load_state_dict(torch.load(os.path.join(NETS, f"{agent}.{graine}.pt"), weights_only=True))
    sorte = MondeMemoire if "memoire" in sens else Monde

    def tourner(suivre=None, moy=None):
        w = sorte(e, ind, E=E, graine=7000 + graine); r = np.random.default_rng(graine)
        o, vit, age, tox = w.observer(), np.ones(E, bool), np.zeros(E), np.zeros(E, bool)
        som, film, i = {}, None, suivre
        if i is not None:
            film = dict(plantes=[[int(x), int(y), int(k)] for (y, x), k in zip(w.ppos[i], w.esp[i])],
                        mares=w.mare[i][:, ::-1].tolist(), changes=[], pas=[])
            etat = np.full(w.P, -1)
        for t in range(w.VIE):
            if net:
                T = tenseurs(o, net.sens)
                if i is None:
                    q, acc = penser(net, T)
                    for s in acc: som[s] = som.get(s, 0) + acc[s].mean(0, keepdim=True) / w.VIE
                else:
                    q, cel, poids = penser(net, T, moy)
                a = q.numpy().argmax(1); h = r.random(E) < .02
                a = np.where(h, r.integers(0, 7, E), a)
            else:
                a = r.integers(0, 7, E)
            if i is not None:
                st = w.stade()[i]
                for p in np.flatnonzero(st != etat): film["changes"].append([t, int(p), int(st[p])])
                etat = st.copy()
                f = dict(x=int(w.pos[i, 1]), y=int(w.pos[i, 0]), l=round(float(w.lumiere()[i]), 2),
                         c=[int(round(100 * min(1, w.corps[k][i]))) for k in CLES])
                if net:
                    z = q[i].numpy(); f["q"] = [int(v) for v in np.round(100 * (z - z.min()) / max(z.max() - z.min(), 1e-6))]
                    f["s"] = {s: round(float(poids[s][i]), 3) for s in net.sens}
                    m = cel[i].numpy(); f["n"] = "".join(str(int(v)) for v in np.clip(9 * m / max(m.max(), 1e-6), 0, 9))
            avant = {k: v.copy() for k, v in w.corps.items()}
            o, _, fin, info = w.pas(a)
            if i is not None:
                # l'action réellement faite : épuisé, il s'endort malgré lui
                f["a"] = 6 if avant["fatigue"][i] >= 1 else int(a[i])
                k, s = int(info["espece"][i]), int(info["stade"][i])
                for cle in ("mange", "goute", "dur"):
                    if info[cle][i]: f["e"] = [cle, k, s, int(info["toxine"][i] > .2)]
                if info["boit"][i]: f["e"] = ["boit"]
                if info["mort"][i]:
                    f["fin"] = "poison" if avant["sang"][i] > .12 else "soif" if avant["eau"][i] <= .01 else "faim" if avant["energie"][i] <= .01 else "scorbut"
                film["pas"].append(f)
                if fin[i]: break
            neuf = vit & fin
            age[neuf] = info["age"][neuf]; tox[neuf] = info["mort"][neuf] & (avant["sang"][neuf] > .12); vit &= ~fin
        return film if i is not None else (age, tox, som)

    age, tox, moy = tourner()
    med = float(np.median(age))
    ok = np.flatnonzero(tox) if cas == "poison" else np.arange(E)
    i = int(ok[np.abs(age[ok] - (np.median(age[ok]) if cas == "poison" else med)).argmin()])
    film = tourner(i, moy)
    assert len(film["pas"]) == age[i]
    film.update(titre=titre, texte=texte, agent=agent, quoi=quoi, cas=cas, vie=int(age[i]), mediane=med, moyenne=round(float(age.mean()), 1),
                sens=list(net.sens) if net else [], params=net.taille if net else 0)
    return film


if __name__ == "__main__":
    films = [filmer(*(int(x) if j == 2 else x for j, x in enumerate(a.split("|")))) for a in sys.argv[2:]]
    hexa = lambda v: "".join(f"{int(round(255 * min(1, x))):02x}" for x in v)
    esp = [dict(nom=noms[k], genre=str(genre[k]), taille=round(float(e["taille"][k]), 2), rvb=[hexa(c) for c in e["rvb"][k]]) for k in range(len(noms))]
    with open(sys.argv[1], "w") as f:
        f.write("[\n" + ",\n".join(json.dumps(x, ensure_ascii=False, separators=(",", ":")) for x in [dict(especes=esp)] + films) + "\n]\n")
    for x in films: print(x["titre"], "| vie", x["vie"], "médiane", x["mediane"], "| événements", sum("e" in p for p in x["pas"]), "| fin", x["pas"][-1].get("fin", "en vie"))
