"""La boucle : jouer, corriger chaque coup, apprendre, vérifier en duel, recommencer.

    python boucle.py dossier --heures 3            # reprend où elle s'était arrêtée
    python boucle.py dossier --exercer 600 ...     # (interne) un fabricant d'exercices

Le corrigé d'une décision : chaque coup possible est joué dans la vraie donne, puis celle-ci
se termine avec l'instinct actuel, où chacun ne voit que sa main. Un seul essai est très
bruité, mais juste en moyenne : l'élève, qui ne voit pas les mains cachées, apprend cette
moyenne. Jouer ensuite le meilleur coup selon elle est un pas d'amélioration de l'instinct.
Une version n'est gardée que si elle bat la précédente sur des donnes neuves.
"""
import argparse
import json
import pathlib
import subprocess
import sys
import time

import numpy as np
import torch

import arene
import eleve
import moteur as M
from torch import nn

ACTEUR = "modeles/final.pt"


class Rapide:
    """Instinct par lots, en bf16 : l'acteur pour les annonces, l'élève pour les cartes.
    Avec `plis` < 18, l'acteur joue aussi les cartes tant qu'il reste plus de plis que cela."""

    def __init__(self, el, plis=18, acteur=ACTEUR):
        self.a = arene.charger_acteur(acteur).to(torch.bfloat16)
        self.e, self.plis = eleve.charger(el).to(torch.bfloat16), plis

    @torch.no_grad()
    def noter(self, v, l, inf, lot=4096):
        """(n, 85) notes en unités de 5 points (élève) ou logits (acteur).
        Le réseau n'est pas consulté quand un seul coup est possible."""
        l = l.astype(bool)
        o = np.where(l, np.float32(0), np.float32(-1e9))
        libre = l.sum(1) > 1
        e = (inf[:, M.PHASE] == M.JEU) & (18 - inf[:, M.PLI].astype(int) <= self.plis)
        for q, eleve_ in ((np.flatnonzero(libre & e), True), (np.flatnonzero(libre & ~e), False)):
            for k in range(0, len(q), lot):
                i = q[k:k + lot]
                x, li = torch.from_numpy(v[i]).to(torch.bfloat16), torch.from_numpy(l[i])
                r = nn.functional.pad(self.e(x), (0, 7), value=-1e9) if eleve_ else self.a(x, li).float()
                o[i] = r.masked_fill(~li, -1e9).numpy()
        return o

    def choisir(self, t, idx):
        v, _, l, inf = t.voir(idx)
        return self.noter(v, l, inf).argmax(1)

    def finir(self, tables, restes):
        """Joue jusqu'au bout les parties `restes` de chaque table, de front, pour de gros lots."""
        while any(map(len, restes)):
            vus = [t.voir(i) if len(i) else None for t, i in zip(tables, restes)]
            v, l, inf = (np.concatenate([x[c] for x in vus if x is not None]) for c in (0, 2, 3))
            a, k = self.noter(v, l, inf).argmax(1), 0
            for j, t in enumerate(tables):
                n = len(restes[j])
                if n:
                    restes[j] = restes[j][~t.agir(restes[j], a[k:k + n])]
                    k += n


def exercer(instinct, graines, part, rng):
    """Décisions tirées au sort dans des donnes jouées, chaque coup corrigé par une fin de donne."""
    t = M.Tables(graines, 0.2)
    # La moitié des donnes au mieux ; l'autre avec un peu d'audace, pour voir d'autres situations.
    temp = np.where(rng.random(t.n) < 0.5, 0.0, 0.3)
    actifs, r, restes = np.arange(t.n), [], []
    while len(actifs):
        v, _, l, inf = t.voir(actifs)
        o = instinct.noter(v, l, inf)
        jeu = inf[:, M.PHASE] == M.JEU
        # Un coup forcé n'apprend rien.
        k = np.flatnonzero(jeu & (l.sum(1) > 1) & (rng.random(len(actifs)) < part))
        if len(k):
            i = actifs[k]
            cartes, eq = l[k, :78] > 0, t.equivalents(i)
            seul = cartes & (eq == np.arange(78))
            pos, act = np.nonzero(seul)
            c = t.copier(i[pos])
            restes.append(np.flatnonzero(~c.agir(np.arange(c.n), act)))
            r.append((c, v[k], cartes, eq, pos, act, inf[k]))
        bruit = -np.log(-np.log(rng.random(o.shape).clip(1e-12, 1 - 1e-12)))
        coup = np.where((rng.random(len(o)) < 0.03 * (temp[actifs] > 0) * jeu)[:, None],
                        np.where(o > -1e8, bruit, -1e9), o + bruit * (temp[actifs] * jeu)[:, None]).argmax(1)
        actifs = actifs[~t.agir(actifs, coup)]
    instinct.finir([x[0] for x in r], restes)
    s = []
    for c, v, l, eq, pos, act, inf in r:
        j = inf[:, M.JOUEUR]
        g = np.full((len(v), 78), -32768, np.int16)
        g[pos, act] = c.resultats()[np.arange(c.n), j[pos]]
        g = np.where(l, np.take_along_axis(g, eq.astype(np.int64), 1), -32768)
        role = np.where(j == inf[:, M.PRENEUR], 3, 1) * M.MULT[inf[:, M.CONTRAT]]
        s.append((np.packbits(v, 1), g.astype(np.int16), role.astype(np.uint8), inf[:, M.PLI]))
    return dict(zip(("vue", "gains", "role", "pli"), map(np.concatenate, zip(*s))))


def fabriquer(x):
    """Un processus fabricant : des lots de donnes jusqu'à la fin du temps imparti."""
    torch.set_num_threads(1)
    rng, i, debut, n, k = np.random.default_rng(x.graine), Rapide(x.eleve, x.plis), time.time(), 0, 0
    perdus = 0
    while time.time() - debut < x.exercer:
        try:
            d = exercer(i, (np.arange(x.lot) + x.graine + k * x.lot).astype(np.uint64), x.part, rng)
        except ValueError as e:
            # Vu une fois, jamais reproduit avec les mêmes graines : le lot est jeté, et compté.
            perdus, k = perdus + 1, k + 1
            (x.dossier / f"perdu_{x.graine}_{k}").write_text(str(e))
            print(f"LOT PERDU ({e})", flush=True)
            if perdus > 2:
                raise
            continue
        tmp = x.dossier / f".{x.graine}_{k}.npz"
        np.savez(tmp, **d)
        tmp.rename(x.dossier / f"{x.graine}_{k}.npz")
        n, k = n + len(d["pli"]), k + 1
    print(f"{n} positions, {k * x.lot} donnes, {time.time() - debut:.0f} s", flush=True)


def apprendre(depart, d, te, epoques, lr, lot=4096):
    m = eleve.charger(depart).float().train()
    n = len(d["pli"])
    pas, rng, cumul = int(epoques * n / lot), np.random.default_rng(), []
    opt = torch.optim.AdamW(m.parameters(), lr=lr, weight_decay=0.01)
    ordre = rng.permutation(n)
    for k in range(pas):
        for q in opt.param_groups:
            q["lr"] = lr * min(1, (k + 1) / 100) * (0.5 + 0.5 * np.cos(np.pi * k / pas))
        j = k * lot % max(n - lot, 1)
        l = eleve.perte(m, d, np.sort(ordre[j:j + lot]))
        opt.zero_grad()
        l.backward()
        nn.utils.clip_grad_norm_(m.parameters(), 1.0)
        opt.step()
        cumul.append(l.item())
    with torch.no_grad():
        neuf = np.mean([eleve.perte(m, te, slice(k, k + lot)).item() for k in range(0, len(te["pli"]) - lot + 1, lot)])
    return m.eval(), float(np.mean(cumul[-pas // 5:])), float(neuf)


def duel(a, b, donnes, graine):
    m, e, _ = arene.un_contre_trois(a, b, donnes, graine=graine)
    return round(float(m), 2), round(1.96 * float(e), 2)


def boucler(x):
    x.dossier.mkdir(parents=True, exist_ok=True)
    f = x.dossier / "etat.json"
    etat = json.loads(f.read_text()) if f.exists() else dict(tour=0, eleve=x.eleve, plis=x.plis, lots=[])
    fin = time.time() + 3600 * x.heures
    reference = arene.Reseau(arene.charger_acteur(ACTEUR))
    while time.time() + 60 * x.minutes + 400 < fin:
        debut, tour = time.time(), etat["tour"] + 1
        lots = x.dossier / f"lots_{tour}"
        lots.mkdir(exist_ok=True)
        # Un tour interrompu après l'essentiel de la fabrication reprend à l'apprentissage.
        assez = len(list(lots.glob("[0-9]*.npz"))) >= 6 * x.minutes
        p = [] if assez else [subprocess.Popen([sys.executable, __file__, str(lots), "--exercer", str(60 * x.minutes), "--eleve", etat["eleve"],
                               "--plis", str(etat["plis"]), "--part", str(x.part), "--graine", str(10**11 * (1 + tour) + 10**9 * k)])
             for k in range(x.fils)]
        assert not any(q.wait() for q in p), "un fabricant a échoué"
        t1 = time.time()
        torch.set_num_threads(x.fils)
        etat["lots"].append(str(lots))
        champs, d = ["vue", "gains", "role", "pli"], []
        for i, q in enumerate(reversed(etat["lots"][-x.memoire:])):
            fs = sorted(pathlib.Path(q).glob("[0-9]*.npz"))
            # Un lot sur vingt du tour courant sert de contrôle, jamais d'exercice.
            if i == 0:
                h = max(1, len(fs) // 20)
                te, fs = [{c: np.load(g)[c] for c in champs} for g in fs[-h:]], fs[:-h]
                te = {c: np.concatenate([z[c] for z in te]) for c in champs}
            d += [{c: np.load(g)[c] for c in champs} for g in fs]
        d = {c: np.concatenate([z[c] for z in d]) for c in champs}
        m, ea, en = apprendre(etat["eleve"], d, te, x.epoques, x.lr)
        neuf = str(x.dossier / f"tour_{tour}.pt")
        torch.save(dict(cfg=m.cfg, eleve=m.state_dict()), neuf)
        t2 = time.time()
        a, b = Rapide(neuf), Rapide(etat["eleve"], etat["plis"])
        g = 10**13 + tour * 10**8
        contre, progres = duel(a, reference, x.duels, g), duel(a, b, x.duels, g + 10**7)
        garde = progres[0] > 0
        n = len(d["pli"])
        del d
        l = dict(tour=tour, exercices=n, erreur=round(ea, 3), erreur_neuf=round(en, 3), contre_depart=contre, contre_precedent=progres,
                 garde=garde, lots_perdus=len(list(lots.glob("perdu_*"))), secondes=[round(t1 - debut), round(t2 - t1), round(time.time() - t2)])
        etat["tour"] = tour
        if garde:
            etat.update(eleve=neuf, plis=18)
        with open(x.dossier / "journal.jsonl", "a") as o:
            o.write(json.dumps(l) + "\n")
        f.write_text(json.dumps(etat))
        print(json.dumps(l), flush=True)


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("dossier", type=pathlib.Path)
    p.add_argument("--heures", type=float, default=1)
    p.add_argument("--minutes", type=float, default=12, help="temps de fabrication d'exercices par tour")
    p.add_argument("--memoire", type=int, default=3, help="tours d'exercices gardés")
    p.add_argument("--epoques", type=float, default=3)
    p.add_argument("--lr", type=float, default=5e-4)
    p.add_argument("--duels", type=int, default=6000)
    p.add_argument("--fils", type=int, default=4)
    p.add_argument("--part", type=float, default=0.35, help="part des décisions corrigées")
    p.add_argument("--eleve", default="modeles/eleve.pt")
    p.add_argument("--plis", type=int, default=9)
    p.add_argument("--exercer", type=float)
    p.add_argument("--graine", type=int, default=0)
    p.add_argument("--lot", type=int, default=512)
    x = p.parse_args()
    fabriquer(x) if x.exercer else boucler(x)
