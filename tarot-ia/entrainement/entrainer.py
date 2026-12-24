"""Apprentissage par auto-jeu, sans aucune partie humaine (PPO, critique omniscient).

L'acteur ne voit que ce qu'un joueur verrait. Le critique, jeté après
l'entraînement, voit les quatre mains : il sait donc dire si un coup était bon
indépendamment de la chance de la donne, ce qui réduit énormément le bruit.
"""
import argparse
import json
import pathlib
import time

import numpy as np
import torch

import arene
import moteur as M
import reseau as R
from arene import autocast


def valeurs(sortie, inf):
    """Sortie du critique -> score / 100 attendu pour chaque siège absolu."""
    n = len(inf)
    v = np.empty((n, 4), np.float32)
    j, pr = inf[:, M.JOUEUR].astype(int), inf[:, M.PRENEUR].astype(int)
    ench = inf[:, M.PHASE] == M.ENCHERES
    lig = np.arange(n)
    for k in range(4):
        v[lig, (j + k) % 4] = sortie[:, 1 + k]
    s = sortie[:, 0] * M.MULT[inf[:, M.CONTRAT]] * 0.5
    jeu = ~ench
    v[jeu] = -s[jeu, None]
    v[lig[jeu], pr[jeu]] = 3 * s[jeu]
    return v


@torch.no_grad()
def recolter(acteur, critique, graines, force, lam):
    acteur.eval(), critique.eval()
    t = M.Tables(graines, force)
    actifs = np.arange(t.n)
    pas = []
    while len(actifs):
        vue, sec, leg, inf = t.voir(actifs, secret=True)
        x = torch.from_numpy(vue).float()
        with autocast():
            lo = acteur(x, torch.from_numpy(leg).bool())
            sv = critique(x, torch.from_numpy(sec).float())
        lp = torch.log_softmax(lo, 1)
        act = (lp - torch.log(-torch.log(torch.rand_like(lp).clamp_min(1e-20)))).argmax(1)
        pas.append(dict(idx=actifs, vue=vue, sec=sec, leg=leg, inf=inf, act=act.numpy(),
                        lp=lp.gather(1, act[:, None])[:, 0].numpy(), v=valeurs(sv.numpy(), inf)))
        actifs = actifs[~t.agir(actifs, act.numpy())]
    res = t.resultats()
    suite = res[:, :4].astype(np.float32) / 100
    gae = np.zeros_like(suite)
    for p in reversed(pas):
        i, inf = p["idx"], p["inf"]
        gae[i] = suite[i] - p["v"] + lam * gae[i]
        suite[i] = p["v"]
        lig = np.arange(len(i))
        j, pr = inf[:, M.JOUEUR].astype(int), inf[:, M.PRENEUR].astype(int)
        ench = inf[:, M.PHASE] == M.ENCHERES
        cible = p["v"] + gae[i]
        mult = np.maximum(M.MULT[inf[:, M.CONTRAT]] * 0.5, 0.5)
        # Avantage du joueur, ramené à l'unité du contrat une fois celui-ci fixé.
        unite = np.where(ench, 1.0, mult * np.where(j == pr, 3.0, 1.0))
        p["adv"] = (gae[i][lig, j] / unite).astype(np.float32)
        c = np.zeros((len(i), 5), np.float32)
        for k in range(4):
            c[:, 1 + k] = cible[lig, (j + k) % 4]
        c[:, 0] = cible[lig, pr % 4] / 3 / mult
        p["cible"] = c
        p["v0"] = np.where(ench, p["v"][lig, j], p["v"][lig, pr % 4] / 3 / mult)
        p["c0"] = np.where(ench, c[:, 1], c[:, 0])
        del p["v"]
    d = {k: np.concatenate([p[k] for p in pas]) for k in pas[0]}
    libres = ~t.imposees.astype(bool)
    stats = dict(contrats=(np.bincount(res[libres, 5], minlength=5) / max(libres.sum(), 1)).round(3).tolist())
    pris = libres & (res[:, 4] >= 0)
    if pris.any():
        stats["reussite"] = round(float((res[pris, res[pris, 4]] > 0).mean()), 3)
    return d, stats


def variance_expliquee(v, c):
    return float(1 - (c - v).var() / max(c.var(), 1e-9))


def apprendre(d, acteur, critique, oa, oc, a):
    n = len(d["act"])
    ench = d["inf"][:, M.PHASE] == M.ENCHERES
    adv = d["adv"].copy()
    for m in (ench, ~ench):
        if m.sum() > 1:
            adv[m] = (adv[m] - adv[m].mean()) / (adv[m].std() + 1e-6)
    acteur.train(), critique.train()
    s = dict(kl=0.0, clip=0.0)
    ent = {}
    nb = 0
    for ep in range(a.epoques):
        ordre = np.random.permutation(n)
        for k in range(0, n - a.lot // 2, a.lot):
            i = ordre[k:k + a.lot]
            x = torch.from_numpy(d["vue"][i]).float()
            leg = torch.from_numpy(d["leg"][i]).bool()
            act = torch.from_numpy(d["act"][i])[:, None]
            e = torch.from_numpy(ench[i])
            with autocast():
                lo = acteur(x, leg)
            lp = torch.log_softmax(lo, 1)
            h = -(lp.exp() * lp.masked_fill(~leg, 0)).sum(1)
            r = lp.gather(1, act)[:, 0] - torch.from_numpy(d["lp"][i])
            A = torch.from_numpy(adv[i])
            q = r.exp()
            pg = -torch.min(q * A, q.clamp(1 - a.clip, 1 + a.clip) * A)
            perte = (pg - a.ent * h).mean()
            oa.zero_grad(set_to_none=True)
            perte.backward()
            torch.nn.utils.clip_grad_norm_(acteur.parameters(), 1.0)
            oa.step()

            with autocast():
                sv = critique(x, torch.from_numpy(d["sec"][i]).float())
            c = torch.from_numpy(d["cible"][i])
            err = (sv - c).pow(2)
            pc = torch.where(e, err[:, 1:].mean(1), err[:, 0]).mean()
            oc.zero_grad(set_to_none=True)
            pc.backward()
            torch.nn.utils.clip_grad_norm_(critique.parameters(), 1.0)
            oc.step()
            if ep == a.epoques - 1:
                with torch.no_grad():
                    s["kl"] += float((q - 1 - r).mean())
                    s["clip"] += float(((q - 1).abs() > a.clip).float().mean())
                    ph = d["inf"][i, M.PHASE]
                    for f in range(4):
                        m = ph == f
                        if m.any():
                            u = ent.setdefault(f, [0.0, 0])
                            u[0] += float(h[torch.from_numpy(m)].sum())
                            u[1] += int(m.sum())
                nb += 1
    s = {k: round(v / nb, 4) for k, v in s.items()}
    s["entropie"] = [round(ent[f][0] / ent[f][1], 3) if f in ent else None for f in range(4)]
    s["ve_ench"] = round(variance_expliquee(d["v0"][ench], d["c0"][ench]), 3)
    s["ve_jeu"] = round(variance_expliquee(d["v0"][~ench], d["c0"][~ench]), 3)
    return s


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--nom", default="v1")
    p.add_argument("--minutes", type=float, default=60)
    p.add_argument("--parties", type=int, default=6144)
    p.add_argument("--lot", type=int, default=4096)
    p.add_argument("--epoques", type=int, default=2)
    p.add_argument("--lr", type=float, default=5e-4)
    p.add_argument("--lr-fin", type=float, default=5e-5)
    p.add_argument("--ent0", type=float, default=0.02)
    p.add_argument("--ent1", type=float, default=0.003)
    p.add_argument("--clip", type=float, default=0.2)
    p.add_argument("--lam", type=float, default=0.95)
    p.add_argument("--force", type=float, default=0.3, help="part des donnes au preneur imposé")
    p.add_argument("--dc", type=int, default=128)
    p.add_argument("--dg", type=int, default=256)
    p.add_argument("--blocs", type=int, default=3)
    p.add_argument("--reprise", help="point de sauvegarde dont on part")
    p.add_argument("--eval", type=int, default=20)
    a = p.parse_args()

    dossier = pathlib.Path(__file__).resolve().parent / "modeles"
    dossier.mkdir(exist_ok=True)
    journal = open(dossier / f"{a.nom}.jsonl", "a")
    torch.manual_seed(0), np.random.seed(0)
    cfg = dict(dc=a.dc, dg=a.dg, blocs=a.blocs)
    acteur, critique = R.Acteur(**cfg), R.Critique(**cfg)
    it = parties = decisions = 0
    ck = None
    if a.reprise:
        ck = torch.load(a.reprise, map_location="cpu", weights_only=True)
        acteur, critique = R.Acteur(**ck["cfg_acteur"]), R.Critique(**ck["cfg_critique"])
        acteur.load_state_dict(ck["acteur"]), critique.load_state_dict(ck["critique"])
        it, parties, decisions = ck["it"], ck["parties"], ck["decisions"]
    oa = torch.optim.Adam(acteur.parameters(), a.lr, eps=1e-5)
    oc = torch.optim.Adam(critique.parameters(), a.lr, eps=1e-5)
    if ck and "oa" in ck:
        oa.load_state_dict(ck["oa"]), oc.load_state_dict(ck["oc"])

    def sauver(nom):
        torch.save(dict(acteur=acteur.state_dict(), cfg_acteur=acteur.cfg, critique=critique.state_dict(),
                        cfg_critique=critique.cfg, oa=oa.state_dict(), oc=oc.state_dict(),
                        it=it, parties=parties, decisions=decisions), dossier / nom)

    debut = time.time()
    regles = arene.Bot(M.REGLES)
    while True:
        f = min((time.time() - debut) / 60 / a.minutes, 1.0)
        if f >= 1:
            break
        for o in (oa, oc):
            for gr in o.param_groups:
                gr["lr"] = a.lr * (a.lr_fin / a.lr) ** f
        a.ent = a.ent0 * (a.ent1 / a.ent0) ** f
        t0 = time.time()
        # Graines d'entraînement disjointes de celles de l'arène (>= 10^9).
        graines = np.random.randint(2**40, 2**62, a.parties, dtype=np.uint64)
        d, st = recolter(acteur, critique, graines, a.force, a.lam)
        t1 = time.time()
        st |= apprendre(d, acteur, critique, oa, oc, a)
        it += 1
        parties += a.parties
        decisions += len(d["act"])
        ligne = dict(it=it, min=round((time.time() - debut) / 60, 1), parties=parties, decisions=decisions,
                     s_jeu=round(t1 - t0, 1), s_app=round(time.time() - t1, 1), **st)
        del d
        if it % a.eval == 0 or it == 1:
            m, e, _ = arene.un_contre_trois(arene.Reseau(acteur), regles, 1000)
            ligne["contre_regles"] = [round(m, 2), round(1.96 * e, 2)]
            sauver(f"{a.nom}.pt")
        print(json.dumps(ligne), file=journal, flush=True)
        print(json.dumps(ligne), flush=True)
    sauver(f"{a.nom}.pt")
    print("fini", flush=True)


if __name__ == "__main__":
    main()
