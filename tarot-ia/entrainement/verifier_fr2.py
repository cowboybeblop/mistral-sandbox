"""Le portage Rust de FR2 décide-t-il comme son code Python d'origine ?

    python verifier_fr2.py dossier_fr2 modeles/fr2.bin [donnes]

Des donnes sont jouées par FR2 (Rust) aux quatre places, avec un peu de hasard pour varier les
situations. À chaque décision, la position est retraduite dans les termes du code d'origine, et
celui-ci décide de son côté. Les notes sont comparées aussi, pas seulement les coups.
"""
import sys

import numpy as np

import moteur as M

DOSSIER = sys.argv[1]
sys.path.insert(1, DOSSIER)
import cartes as C  # noqa: E402  (code de FR2)
import decision as D  # noqa: E402
import partie as P  # noqa: E402


def position(t, i):
    """Arguments de la politique de FR2 pour la partie `i`, reconstruits depuis l'état brut."""
    o, chien = t.brut(i)
    ou, ordre, n = o[:78], o[78:150], int(o[150])
    donneur, preneur, contrat, tour, no_pli = int(o[151]), int(o[152]), int(o[153]), int(o[158]), int(o[161])
    vu = contrat <= 2
    n_pli, debut = n % 4, (donneur + 1) % 4
    joue = np.zeros((4, 78), bool)
    vide = np.zeros((4, 5), bool)
    pris, meneur = 0, debut
    for k in range(0, n, 4):
        demandee, haut, gagnant = -1, -1, meneur
        for r, c in enumerate(ordre[k:min(k + 4, n)]):
            c, q = int(c), (meneur + r) % 4
            s = int(D.SUIT[c])
            if k + 4 <= n:
                joue[q, c] = True
            if c != 77:
                if demandee >= 0 and s != demandee:
                    vide[q, demandee] = True
                    if s != 4:
                        vide[q, 4] = True
                if demandee < 0:
                    demandee = s
                if s in (demandee, 4) and c > haut:
                    haut, gagnant = c, q
        if k + 4 <= n:
            pris += gagnant == preneur
            meneur = gagnant
    if n_pli == 0:
        demandee, haut, gagnant = -1, -1, tour
    table = np.zeros((1, 3, 78), bool)
    for r in range(n_pli):
        table[0, r, ordre[n - n_pli + r]] = True
    main, ecart, visible = ou == tour, ou == 5, np.zeros(78, bool)
    if vu:
        visible[chien] = True
    un = lambda x: np.array([x])
    demandee, haut = un(demandee), un(haut)
    legal = P.legal_cards(main[None], demandee, haut)
    ami = un((demandee[0] >= 0) and ((gagnant == preneur) == (tour == preneur)))
    jouees = np.zeros((1, 78), bool)
    jouees[0, ordre[:n]] = True
    connu = ecart if (tour == preneur and vu) else ecart & D.ATOUT & vu
    rel = (tour + np.arange(4)) % 4
    return dict(args=(main[None], joue[None], table, legal, un(tour), un(preneur), ami, demandee, haut, no_pli, n_pli),
                jouees=jouees, attaque=un(tour == preneur), pris=un(pris), contrat=contrat,
                fixes=(visible, connu), rel=rel, vide=vide[rel][None], main=main, ecart=ecart, donneur=donneur, tour=tour)


def montrees(t, i):
    """Atouts montrés à la poignée, par siège relatif, lus dans la vue du joueur."""
    v, _, _, _ = t.voir([i])
    d = 4 * M.D_COULEUR + 16 * 22
    m = np.zeros((4, 78), bool)
    m[:, 56:] = v[0, d:d + 88].reshape(4, 22) > 0
    return m


if __name__ == "__main__":
    bot = M.fr2(open(sys.argv[2], "rb").read())
    n = int(sys.argv[3]) if len(sys.argv) > 3 else 150
    moteur_fr2 = P.Instinct()
    rng = np.random.default_rng(0)
    t, actifs = M.Tables(np.arange(n) + 9 * 10**12, 0.4), np.arange(n)
    vus, faux, ecart_notes, exemples = np.zeros(4, int), np.zeros(4, int), [0.0, 0.0], []
    while len(actifs):
        a, notes = t.fr2(actifs, bot, notes=True)
        _, _, l, inf = t.voir(actifs)
        for k, i in enumerate(actifs):
            ph = inf[k, M.PHASE]
            if ph == 2:
                continue
            p = position(t, i)
            if ph == 0:
                rang, haut = (p["tour"] - p["donneur"] - 1) % 4, p["contrat"]
                r = 78 + int(D.learned_bid(p["main"][None], np.array([haut]), rang)[0])
                g, q = D.forecast(p["main"][None], rang)
                ecart_notes[0] = max(ecart_notes[0], np.abs(notes[k, :4] - g[0]).max(), 100 * np.abs(notes[k, 4:8] - q[0]).max())
            elif ph == 1:
                r = D.best_discard((p["main"] | p["ecart"])[None])[0]
                r = int(a[k]) if r[a[k]] else -1
            else:
                montre = montrees(t, i)
                extra = (np.concatenate([p["fixes"][0][None], p["fixes"][1][None], montre])[None], p["vide"], np.array([p["contrat"]]))
                assert (p["args"][3][0] == (l[k, :78] > 0)).all(), "règles différentes"
                choisir = C.action_fr2(moteur_fr2)
                choisir.begin_trick(p["pris"])
                r = int(choisir(p["args"], p["jouees"], np.zeros(1, int), p["attaque"], extra)[0])
                x = C.visible_vars(p["args"], p["jouees"], extra)
                ok = np.flatnonzero(l[k, :78])
                c = p["contrat"]
                x1, y1 = P.encode(*p["args"])
                riche = c == 2 or (c == 1 and not p["attaque"][0])
                w = moteur_fr2.fr if riche else moteur_fr2.v3
                if riche:
                    x1, y1 = P.extend(x1, y1, extra)
                s = P.logits(w, *P.features(w, x1, y1))[0, ok] + C.evaluate_cards(x) * (2 if p["attaque"][0] else 5)
                if np.nanmax(notes[k]) < 1e5:
                    ecart_notes[1] = max(ecart_notes[1], np.abs(notes[k, ok] - s).max())
            vus[ph] += 1
            if r != a[k]:
                faux[ph] += 1
                exemples.append((int(i), int(ph), int(a[k]), r))
        # Quelques coups au hasard, pour sortir des sentiers battus.
        h = (rng.random(len(actifs)) < 0.12) & (inf[:, M.PHASE] == M.JEU)
        a[h] = (rng.random((h.sum(), M.N_ACTIONS)) * l[h]).argmax(1)
        actifs = actifs[~t.agir(actifs, a)]
    for ph, nom in ((0, "enchères"), (1, "écart"), (3, "cartes")):
        print(f"{nom} : {vus[ph]} décisions, {faux[ph]} différentes")
    print(f"écart maximal des notes : enchères {ecart_notes[0]:.4f} point(s), cartes {ecart_notes[1]:.5f}")
    print("exemples", exemples[:8])
