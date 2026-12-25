"""Boucle d'entraînement des annonces : enchères, écart et poignée.

    python annonces.py DOSSIER --heures 1 --eleve modeles/eleve18.pt

`boucle.py` ne forme que le jeu de la carte. Ici, à chaque annonce, tous les choix permis sont
essayés dans la vraie donne, finie ensuite par une population de bots variés (`population.py`).
Le réseau, qui ne voit que sa main, en apprend la moyenne : il prédit les points que
rapporte chaque enchère par rapport à une passe, et choisit la meilleure.

Une nouvelle version n'est gardée que si elle fait mieux que la précédente contre cette population,
et pas seulement contre elle-même.
"""
import argparse
import json
import pathlib
import subprocess
import sys
import time

import numpy as np
import torch
from torch import nn

import arene
import moteur as M
import reseau as R
from arene import autocast
from boucle import Rapide, duel
from eleve import UNITE
from population import AUTRES, Population, progres

VIDE = -32768
# Un gros contrat multiplie les points, donc le bruit : on ramène chacun à l'échelle d'une petite.
POIDS = torch.tensor([0.0, 1.0, 0.5, 0.25, 1 / 6])


def exercer(pop, graines, part, rng):
    t, instinct = M.Tables(graines, 0.1), pop.bots[0]
    qui = pop.asseoir(t.n, rng, part)
    # Une donne sur deux avec des enchères hésitantes, pour voir d'autres situations.
    temp = np.where(rng.random(t.n) < 0.5, 0.0, 3.0)
    rang_ecart, faits = rng.integers(0, 6, t.n), np.zeros(t.n, int)
    actifs, r, restes, quis = np.arange(t.n), [], [], []
    while len(actifs):
        v, _, l, inf = t.voir(actifs)
        ph = inf[:, M.PHASE]
        garder = ph != M.JEU
        actifs, v, l, inf, ph = actifs[garder], v[garder], l[garder], inf[garder], ph[garder]
        if not len(actifs):
            break
        nous, coup = qui[actifs, inf[:, M.JOUEUR]] == 0, np.empty(len(actifs), np.int64)
        if not nous.all():
            a = np.flatnonzero(~nous)
            coup[a] = pop.coups([t], [actifs[a]], [qui])
        ecart = ph == 1
        k = np.flatnonzero(nous & (l.sum(1) > 1) & (~ecart | (faits[actifs] == rang_ecart[actifs])))
        faits[actifs[ecart]] += 1
        if len(k):
            i, permis = actifs[k], l[k] > 0
            eq = np.tile(np.arange(M.N_ACTIONS), (len(k), 1))
            eq[:, :78] = t.equivalents(i)
            pos, act = np.nonzero(permis & (eq == np.arange(M.N_ACTIONS)))
            c = t.copier(i[pos])
            restes.append(np.flatnonzero(~c.agir(np.arange(c.n), act)))
            r.append((c, v[k], permis, eq, pos, act, inf[k]))
            quis.append(qui[i[pos]])
        a = np.flatnonzero(nous)
        if len(a):
            o = instinct.noter(v[a], l[a], inf[a])
            bruit = -np.log(-np.log(rng.random(o.shape).clip(1e-12, 1 - 1e-12)))
            coup[a] = (o + bruit * (temp[actifs[a]] * (ph[a] == M.ENCHERES))[:, None]).argmax(1)
        actifs = actifs[~t.agir(actifs, coup)]
    pop.finir([x[0] for x in r], restes, quis)
    s = []
    for c, v, permis, eq, pos, act, inf in r:
        j = inf[:, M.JOUEUR]
        g = np.full((len(v), M.N_ACTIONS), VIDE, np.int16)
        g[pos, act] = c.resultats()[np.arange(c.n), j[pos]]
        g = np.where(permis, np.take_along_axis(g, eq, 1), VIDE).astype(np.int16)
        role = np.where(j == inf[:, M.PRENEUR], 3, 1) * np.maximum(M.MULT[inf[:, M.CONTRAT]], 1)
        s.append((np.packbits(v, 1), g, role.astype(np.uint8), inf[:, M.PHASE]))
    return dict(zip(("vue", "gains", "role", "phase"), map(np.concatenate, zip(*s))))


def fabriquer(x):
    torch.set_num_threads(1)
    rng, i, debut, n, k = np.random.default_rng(x.graine), Population(Rapide(x.eleve, 18, x.annonces)), time.time(), 0, 0
    while time.time() - debut < x.exercer:
        d = exercer(i, (np.arange(x.lot) + x.graine + k * x.lot).astype(np.uint64), x.part, rng)
        tmp = x.dossier / f".{x.graine}_{k}.npz"
        np.savez(tmp, **d)
        tmp.rename(x.dossier / f"{x.graine}_{k}.npz")
        n, k = n + len(d["phase"]), k + 1
    print(f"{n} annonces, {k * x.lot} donnes, {time.time() - debut:.0f} s", flush=True)


def lot(d, i):
    v = torch.from_numpy(np.unpackbits(d["vue"][i], 1, count=M.D_VUE)).float()
    g = torch.from_numpy(d["gains"][i].astype(np.float32))
    return v, g, g > -32000, torch.from_numpy(d["phase"][i])


def perte(m, d, i):
    v, g, ok, ph = lot(d, i)
    with autocast():
        o = m(v, torch.ones_like(ok))
    e = ph == M.ENCHERES
    # Enchères : gain par rapport à passer.
    q, y, p = o[e, 78:83], g[e, 78:83] / UNITE, ok[e, 78:83]
    dif = (q - q[:, :1]) - (y - y[:, :1])
    a = ((dif.masked_fill(~p, 0) * POIDS) ** 2).sum()
    # Écart et poignée : avantage de chaque choix, à l'unité du contrat.
    o, p = o[~e], ok[~e]
    y = g[~e] / torch.from_numpy(d["role"][i].astype(np.float32))[~e][:, None] / UNITE
    n = p.sum(1, keepdim=True)
    centre = lambda x: torch.where(p, x, 0.0) - torch.where(p, x, 0.0).sum(1, keepdim=True) / n
    b = ((centre(o) - centre(y)).square() * p).sum()
    return (0.2 * a + b) / len(g)


@torch.no_grad()
def choix(m, d, taille=8192):
    """Points obtenus sur chaque annonce avec le choix de `m`."""
    r = []
    for k in range(0, len(d["phase"]), taille):
        v, g, ok, _ = lot(d, slice(k, k + taille))
        with autocast():
            c = m(v, ok).argmax(1)
        r.append(g[torch.arange(len(g)), c].numpy())
    return np.concatenate(r)


def apprendre(depart, d, te, x, premier):
    m = arene.charger_acteur(depart).float()
    avant = choix(m, te)
    if premier:
        # Ses notes de cartes sont celles d'une politique très tranchée : on les ramène à des points.
        with torch.no_grad():
            for p in (m.sc.weight, m.sc.bias, m.sg.weight[:22], m.sg.bias[:22]):
                p *= 0.15
    m.train()
    n, taille = len(d["phase"]), 2048
    pas, rng, cumul = int(x.epoques * n / taille), np.random.default_rng(), []
    opt = torch.optim.AdamW(m.parameters(), lr=x.lr, weight_decay=0.01)
    for k in range(pas):
        if k * taille % (n - taille) < taille:
            ordre = rng.permutation(n)
        for q in opt.param_groups:
            q["lr"] = x.lr * min(1, (k + 1) / 100) * (0.5 + 0.5 * np.cos(np.pi * k / pas))
        j = k * taille % (n - taille)
        l = perte(m, d, np.sort(ordre[j:j + taille]))
        opt.zero_grad()
        l.backward()
        nn.utils.clip_grad_norm_(m.parameters(), 1.0)
        opt.step()
        cumul.append(l.item())
    m.eval()
    gain, bilan = choix(m, te) - avant, {}
    for nom, ph in (("encheres", 0), ("ecart", 1), ("poignee", 2)):
        z = gain[te["phase"] == ph].astype(float)
        if len(z) > 1:
            bilan[nom] = [round(z.mean(), 2), round(1.96 * z.std() / len(z) ** 0.5, 2), len(z)]
    return m, round(float(np.mean(cumul[-pas // 5:])), 2), bilan


def boucler(x):
    x.dossier.mkdir(parents=True, exist_ok=True)
    f = x.dossier / "etat.json"
    etat = json.loads(f.read_text()) if f.exists() else dict(tour=0, annonces=x.annonces, lots=[])
    fin = time.time() + 3600 * x.heures
    depart = Rapide(x.eleve, 18, x.annonces)
    while time.time() + 60 * x.minutes + 200 < fin:
        debut, tour = time.time(), etat["tour"] + 1
        lots = x.dossier / f"lots_{tour}"
        lots.mkdir(exist_ok=True)
        p = [subprocess.Popen([sys.executable, __file__, str(lots), "--exercer", str(60 * x.minutes), "--eleve", x.eleve,
                               "--annonces", etat["annonces"], "--graine", str(2 * 10**12 + 10**11 * tour + 10**9 * k)])
             for k in range(x.fils)]
        assert not any([q.wait() for q in p]), "un fabricant a échoué"
        t1 = time.time()
        torch.set_num_threads(x.fils)
        etat["lots"].append(str(lots))
        fs = [sorted(pathlib.Path(q).glob("[0-9]*.npz")) for q in etat["lots"][-x.memoire:]]
        h = max(1, len(fs[-1]) // 10)
        # Un lot sur dix du tour courant sert de contrôle, jamais d'exercice.
        fs, controle = sum(fs[:-1], []) + fs[-1][:-h], fs[-1][-h:]
        reunir = lambda l: {c: np.concatenate([np.load(g)[c] for g in l]) for c in ("vue", "gains", "role", "phase")}
        d, te = reunir(fs), reunir(controle)
        m, erreur, bilan = apprendre(etat["annonces"], d, te, x, etat["annonces"] == x.annonces)
        neuf = str(x.dossier / f"annonces_{tour}.pt")
        torch.save(dict(cfg_acteur=m.cfg, acteur=m.state_dict()), neuf)
        t2 = time.time()
        a, b, g = Rapide(x.eleve, 18, neuf), Rapide(x.eleve, 18, etat["annonces"]), 10**13 + 10**12 + tour * 10**8
        avance = progres(a, b, AUTRES, x.duels, g)
        contre = avance if etat["annonces"] == x.annonces else progres(a, depart, AUTRES, x.duels, g + 10**7)
        garde = avance[0] > 0
        l = dict(tour=tour, exercices=len(d["phase"]), erreur=erreur, controle=bilan, mieux_que_depart=contre,
                 mieux_que_precedent=avance, duel_precedent=duel(a, b, x.duels, g + 2 * 10**7), garde=garde, secondes=[round(t1 - debut), round(t2 - t1), round(time.time() - t2)])
        etat["tour"] = tour
        if garde:
            etat["annonces"] = neuf
        with open(x.dossier / "journal.jsonl", "a") as o:
            o.write(json.dumps(l) + "\n")
        f.write_text(json.dumps(etat))
        print(json.dumps(l), flush=True)


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("dossier", type=pathlib.Path)
    p.add_argument("--heures", type=float, default=1)
    p.add_argument("--minutes", type=float, default=10, help="temps de fabrication d'exercices par tour")
    p.add_argument("--memoire", type=int, default=3, help="tours d'exercices gardés")
    p.add_argument("--epoques", type=float, default=4)
    p.add_argument("--lr", type=float, default=5e-4)
    p.add_argument("--duels", type=int, default=6000)
    p.add_argument("--fils", type=int, default=4)
    p.add_argument("--part", type=float, default=0.5, help="chance que chaque place soit tenue par nous")
    p.add_argument("--eleve", default="modeles/eleve18.pt")
    p.add_argument("--annonces", default="modeles/final.pt")
    p.add_argument("--exercer", type=float)
    p.add_argument("--graine", type=int, default=0)
    p.add_argument("--lot", type=int, default=256)
    x = p.parse_args()
    fabriquer(x) if x.exercer else boucler(x)
