"""Apprentissage par auto-jeu, sans aucune partie humaine (PPO, critique omniscient).

L'acteur ne voit que ce qu'un joueur verrait. Le critique, jeté après
l'entraînement, voit les quatre mains : il sait donc dire si un coup était bon
indépendamment de la chance de la donne, ce qui réduit énormément le bruit. Il
évalue tous les coups légaux, pas seulement celui qui a été joué.

Les enchères s'apprennent à part, en prédisant les points que rapporte chacune :
avec PPO, l'IA cessait de prendre au bout de quelques minutes, sans retour possible.
"""
import argparse
import json
import os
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


def politique(lo, leg, ench, temp, eps):
    """Probabilités de jeu. Les sorties d'enchère sont des gains attendus (unité :
    `U_ENCH` points / 100) : on enchérit selon leur softmax à la température `temp`."""
    f = torch.where(ench[:, None], U_ENCH / temp, 1.0)
    p = torch.softmax(lo * f, 1)
    # Un peu d'exploration aux enchères, pour que le critique connaisse tous les contrats.
    e = torch.where(ench, eps, 0.0)[:, None]
    return p * (1 - e) + e * leg / leg.sum(1, keepdim=True)


# Une unité de sortie du réseau vaut 5 points aux enchères.
U_ENCH = 0.05
# Sous cette probabilité, un coup est tenu pour abandonné.
SEUIL = 0.003


@torch.no_grad()
def tous_les_coups(critique, t, idx, garde, lot=16384):
    """Score / 100 attendu de chaque siège après chaque coup de `garde` : (n, 85, 4)."""
    pos, act = np.nonzero(garde)
    c = t.copier(idx[pos])
    fin = c.agir(np.arange(c.n), act)
    s = np.empty((c.n, 4), np.float32)
    if fin.any():
        s[fin] = c.resultats()[fin, :4] / 100
    r = np.flatnonzero(~fin)
    for k in range(0, len(r), lot):
        i = r[k:k + lot]
        v, sec, _, inf = c.voir(i, secret=True)
        with autocast():
            o = critique(torch.from_numpy(v).float(), torch.from_numpy(sec).float())
        s[i] = valeurs(o.numpy(), inf)
    q = np.zeros((len(idx), M.N_ACTIONS, 4), np.float32)
    q[pos, act] = s
    return q


@torch.no_grad()
def recolter(acteur, critique, graines, force, lam, temp, eps):
    acteur.eval(), critique.eval()
    t = M.Tables(graines, force)
    actifs = np.arange(t.n)
    pas = []
    while len(actifs):
        vue, sec, leg, inf = t.voir(actifs, secret=True)
        ench = inf[:, M.PHASE] == M.ENCHERES
        l = torch.from_numpy(leg).bool()
        with autocast():
            lo = acteur(torch.from_numpy(vue).float(), l)
        p = politique(lo, l, torch.from_numpy(ench), temp, eps).numpy()
        # Les coups que l'acteur n'envisage plus ne sont ni joués, ni évalués.
        garde = (leg > 0) & (ench[:, None] | (p >= SEUIL))
        p = np.where(garde, p, 0)
        p /= p.sum(1, keepdims=True)
        q = tous_les_coups(critique, t, actifs, garde)
        v = np.einsum("na,nas->ns", p, q)
        lig = np.arange(len(actifs))
        j, pr = inf[:, M.JOUEUR].astype(int), inf[:, M.PRENEUR].astype(int)
        mult = np.maximum(M.MULT[inf[:, M.CONTRAT]] * 0.5, 0.5)
        qj = q[lig, :, j]
        # Enchères : gain par rapport à passer. Jeu : avantage à l'unité du contrat.
        adv = np.where(ench[:, None], qj - qj[:, M.N_ACTIONS - 7, None],
                       (qj - v[lig, j][:, None]) / (mult * np.where(j == pr, 3.0, 1.0))[:, None])
        # Le seuil se rapporte au cumul lui-même : `p.sum` peut le dépasser d'un arrondi.
        cumul = np.cumsum(p, 1, dtype=np.float64)
        act = (cumul > np.random.rand(len(p), 1) * cumul[:, -1:]).argmax(1)
        pas.append(dict(idx=actifs, vue=vue, sec=sec, leg=leg, inf=inf, p=p.astype(np.float32),
                        adv=(adv * garde).astype(np.float32), v=v))
        actifs = actifs[~t.agir(actifs, act)]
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
    n = len(d["inf"])
    ench = d["inf"][:, M.PHASE] == M.ENCHERES
    # Les décisions quasi certaines n'apprennent presque rien à l'acteur : on en garde
    # une sur quatre, comptée quatre fois.
    sures = ~ench & (d["p"].max(1) > 0.97)
    ecart_type = float(np.sqrt((d["p"] * d["adv"] ** 2).sum(1)[~ench].mean()) + 1e-6)
    poids_ench = torch.tensor([0.0, 1.0, 0.5, 0.25, 1 / 6])
    acteur.train(), critique.train()
    s = dict(kl=0.0, clip=0.0)
    ent = {}
    nb = 0
    for ep in range(a.epoques):
        ordre = np.random.permutation(n)
        for k in range(0, n - a.lot // 2, a.lot):
            tout = ordre[k:k + a.lot]
            i = tout[~sures[tout] | (np.random.rand(len(tout)) < 0.25)]
            w = torch.from_numpy(np.where(sures[i], 4.0, 1.0).astype(np.float32))
            x = torch.from_numpy(d["vue"][i]).float()
            leg = torch.from_numpy(d["leg"][i]).bool()
            e = torch.from_numpy(ench[i])
            p0 = torch.from_numpy(d["p"][i])
            A = torch.from_numpy(d["adv"][i])
            with autocast():
                lo = acteur(x, leg)
            lp = torch.log_softmax(lo, 1)
            p = lp.exp()
            h = -(p * lp.masked_fill(~leg, 0)).sum(1)
            # Jeu : objectif tronqué de PPO, en espérance exacte sur tous les coups.
            r = p / p0.clamp_min(1e-8)
            An = A / ecart_type
            pg = -(p0 * torch.min(r * An, r.clamp(1 - a.clip, 1 + a.clip) * An)).sum(1)
            # Enchères : régression des gains attendus, comparés à ceux d'une passe.
            b = lo[:, 78:83]
            q = U_ENCH * (b - b[:, :1]).masked_fill(~leg[:, 78:83], 0)
            pq = ((q - A[:, 78:83]) * poids_ench).pow(2).sum(1)
            perte = (w * torch.where(e, 2 * pq, pg - a.ent * h)).sum() / len(tout)
            oa.zero_grad(set_to_none=True)
            perte.backward()
            torch.nn.utils.clip_grad_norm_(acteur.parameters(), 1.0)
            oa.step()

            ic = tout[np.random.rand(len(tout)) < a.part_critique]
            with autocast():
                sv = critique(torch.from_numpy(d["vue"][ic]).float(), torch.from_numpy(d["sec"][ic]).float())
            c = torch.from_numpy(d["cible"][ic])
            err = (sv - c).pow(2)
            pc = torch.where(torch.from_numpy(ench[ic]), err[:, 1:].mean(1), err[:, 0]).mean()
            oc.zero_grad(set_to_none=True)
            pc.backward()
            torch.nn.utils.clip_grad_norm_(critique.parameters(), 1.0)
            oc.step()
            if ep == a.epoques - 1:
                with torch.no_grad():
                    kl = (p0 * (p0.clamp_min(1e-8).log() - lp.clamp_min(-20))).sum(1)
                    s["kl"] += float((kl * w)[~e].sum() / w[~e].sum())
                    s["clip"] += float(((p0 * ((r - 1).abs() > a.clip)).sum(1) * w)[~e].sum() / w[~e].sum())
                    ph = d["inf"][i, M.PHASE]
                    for f in range(4):
                        m = ph == f
                        if m.any():
                            u = ent.setdefault(f, [0.0, 0])
                            m = torch.from_numpy(m)
                            u[0] += float((h * w)[m].sum())
                            u[1] += float(w[m].sum())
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
    p.add_argument("--parties", type=int, default=2048)
    p.add_argument("--lot", type=int, default=4096)
    p.add_argument("--epoques", type=int, default=2)
    p.add_argument("--lr", type=float, default=5e-4)
    p.add_argument("--lr-fin", type=float, default=5e-5)
    p.add_argument("--ent0", type=float, default=0.02)
    p.add_argument("--ent1", type=float, default=0.003)
    p.add_argument("--clip", type=float, default=0.2)
    p.add_argument("--lam", type=float, default=0.95)
    p.add_argument("--temp0", type=float, default=0.15, help="température des enchères (points / 100)")
    p.add_argument("--temp1", type=float, default=0.04)
    p.add_argument("--eps", type=float, default=0.03)
    p.add_argument("--force", type=float, default=0.3, help="part des donnes au preneur imposé")
    p.add_argument("--dc", type=int, default=128)
    p.add_argument("--dg", type=int, default=256)
    p.add_argument("--blocs", type=int, default=3)
    p.add_argument("--reprise", help="point de sauvegarde dont on part")
    p.add_argument("--part-critique", type=float, default=0.7, help="part des positions vues par le critique")
    p.add_argument("--rival", help="modèle figé servant de second repère")
    p.add_argument("--eval", type=int, default=25)
    a = p.parse_args()

    dossier = pathlib.Path(__file__).resolve().parent / "modeles"
    dossier.mkdir(exist_ok=True)
    journal = open(dossier / f"{a.nom}.jsonl", "a")
    torch.manual_seed(0), np.random.seed(0)
    cfg = dict(dc=a.dc, dg=a.dg, blocs=a.blocs)
    acteur, critique = R.Acteur(**cfg), R.Critique(**cfg)
    it = parties = decisions = 0
    ecoule = 0.0  # minutes déjà faites sous ce nom, avant une éventuelle coupure
    ck = None
    coupure = dossier / f"{a.nom}.pt"
    if coupure.exists() or a.reprise:
        ck = torch.load(coupure if coupure.exists() else a.reprise, map_location="cpu", weights_only=True)
        acteur, critique = R.Acteur(**ck["cfg_acteur"]), R.Critique(**ck["cfg_critique"])
        acteur.load_state_dict(ck["acteur"]), critique.load_state_dict(ck["critique"])
        it, parties, decisions = ck["it"], ck["parties"], ck["decisions"]
        if coupure.exists():
            ecoule = ck.get("minutes", 0.0)
        np.random.seed(it)  # sinon une reprise rejouerait les mêmes donnes
        torch.manual_seed(it)
    oa = torch.optim.Adam(acteur.parameters(), a.lr, eps=1e-5)
    oc = torch.optim.Adam(critique.parameters(), a.lr, eps=1e-5)
    if ck and "oa" in ck:
        oa.load_state_dict(ck["oa"]), oc.load_state_dict(ck["oc"])

    def sauver(nom):
        # Écriture à côté puis renommage : une coupure ne laisse jamais de fichier tronqué.
        torch.save(dict(acteur=acteur.state_dict(), cfg_acteur=acteur.cfg, critique=critique.state_dict(),
                        cfg_critique=critique.cfg, oa=oa.state_dict(), oc=oc.state_dict(),
                        it=it, parties=parties, decisions=decisions, minutes=minutes()), dossier / (nom + ".tmp"))
        os.replace(dossier / (nom + ".tmp"), dossier / nom)

    debut = time.time()

    def minutes():
        return ecoule + (time.time() - debut) / 60

    regles = arene.Bot(M.REGLES)
    rival = arene.Reseau(arene.charger_acteur(a.rival)) if a.rival else None
    while True:
        f = min(minutes() / a.minutes, 1.0)
        if f >= 1:
            break
        for o in (oa, oc):
            for gr in o.param_groups:
                gr["lr"] = a.lr * (a.lr_fin / a.lr) ** f
        a.ent = a.ent0 * (a.ent1 / a.ent0) ** f
        temp = a.temp0 * (a.temp1 / a.temp0) ** f
        t0 = time.time()
        # Graines d'entraînement disjointes de celles de l'arène (>= 10^9).
        graines = np.random.randint(2**40, 2**62, a.parties, dtype=np.uint64)
        d, st = recolter(acteur, critique, graines, a.force, a.lam, temp, a.eps)
        t1 = time.time()
        st |= apprendre(d, acteur, critique, oa, oc, a)
        it += 1
        parties += a.parties
        decisions += len(d["inf"])
        ligne = dict(it=it, min=round(minutes(), 1), parties=parties, decisions=decisions,
                     s_jeu=round(t1 - t0, 1), s_app=round(time.time() - t1, 1), **st)
        del d
        if it % a.eval == 0 or it == 1:
            m, e, _ = arene.un_contre_trois(arene.Reseau(acteur), regles, 1000)
            ligne["contre_regles"] = [round(m, 2), round(1.96 * e, 2)]
            if rival:
                m, e, _ = arene.un_contre_trois(arene.Reseau(acteur), rival, 1000)
                ligne["contre_rival"] = [round(m, 2), round(1.96 * e, 2)]
        if it % 10 == 0 or it % a.eval == 0:
            sauver(f"{a.nom}.pt")
        print(json.dumps(ligne), file=journal, flush=True)
        print(json.dumps(ligne), flush=True)
    sauver(f"{a.nom}.pt")
    print("fini", flush=True)


if __name__ == "__main__":
    main()
