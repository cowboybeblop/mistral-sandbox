"""Match contre AlphaTarot (https://github.com/auberg33/tarot_ai), un projet indépendant.

    python -I match_alphatarot.py DOSSIER_ALPHATAROT modele.pt IA_2 --donnes 300

Notre moteur arbitre ; leurs joueurs reçoivent exactement ce que leur propre
boucle de jeu leur donne. Seul ajout : leurs coups sont restreints aux coups légaux
(leur règle n'oblige pas toujours à monter à l'atout).
"""
import argparse
import contextlib
import io
import os
import pathlib
import sys
import time

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import numpy as np
import torch

import arene
import moteur as M

NOMS = ["passe", "petite", "garde", "garde sans", "garde contre"]
COULEURS = ["pique", "coeur", "trefle", "carreau"]


class AlphaTarot:
    def __init__(self, dossier, sorte):
        sys.path.append(str(dossier))
        ici = os.getcwd()
        os.chdir(dossier)  # leurs poids sont désignés par un chemin relatif
        with contextlib.redirect_stdout(io.StringIO()):
            import engine.jeu as J
            import engine.joueurs as P
            import engine.mcts as T
        os.chdir(ici)
        self.J, self.classe = J, {"IA_2": P.IA_2, "MCTS": T.IA_MCTS}[sorte]
        self.ecarts = {}
        self.stats = dict(decisions=0, hors_regle=0, pannes=0, secondes=0.0)
        self.derniere_panne = ""

    def carte(self, c):
        c = int(c)
        if c >= 56:
            return self.J.Carte(0 if c == 77 else c - 55, "atout")
        return self.J.Carte(c % 14 + 1, COULEURS[c // 14])

    @staticmethod
    def numero(c):
        if c.couleur == "atout":
            return 77 if c.valeur == 0 else 55 + c.valeur
        return COULEURS.index(c.couleur) * 14 + c.valeur - 1

    def joueur(self, o, chien, moi):
        """Leur joueur, dans l'état où leur boucle l'aurait mis à ce moment."""
        j = self.classe([self.carte(c) for c in np.flatnonzero(o[:78] == moi)], moi)
        if o[159] == M.ENCHERES:
            return j
        j.info_preneur(int(o[152]))
        j.contrat = NOMS[o[153]]
        if o[153] in (1, 2):
            j.memoriser_chien([self.carte(c) for c in chien])
            if o[152] == moi and o[159] >= M.POIGNEE:
                j.cartes_ecartees = [self.carte(c) for c in np.flatnonzero(o[:78] == 5)]
                if getattr(j, "info_partielle", None):
                    j.info_partielle.cartes_ecartees = j.cartes_ecartees
        return j

    def decider(self, t, i, legales):
        o, chien = t.brut(i)
        moi, phase = int(o[158]), int(o[159])
        leg = set(np.flatnonzero(legales).tolist())
        if phase == M.POIGNEE:
            return 84  # ils annoncent toujours leurs poignées
        if phase == M.ENCHERES:
            ordre = [(int(o[151]) + 1 + k) % 4 for k in range(4)]
            dites = [NOMS[o[154 + p] - 1] for p in ordre if o[154 + p] > 0]
            return 78 + NOMS.index(self.joueur(o, chien, moi).encheres(dites))
        if phase == M.ECART:
            reste = self.ecarts.get(i)
            if not reste:
                main = [c for c in np.flatnonzero(o[:78] == moi) if c not in set(chien.tolist())]
                j = self.classe([self.carte(c) for c in main], moi)
                j.info_preneur(moi)
                j.contrat = NOMS[o[153]]
                e = j.choix_chien(self.J.Jeu([self.carte(c) for c in chien]))
                # Les atouts en dernier : ils ne sont permis que faute d'autre chose.
                reste = self.ecarts[i] = sorted(self.numero(c) for c in e.cartes)
            return reste.pop(0)
        h = self.J.Historique(premier_joueur=int(o[160]))
        jouees = [self.carte(c) for c in o[78:78 + int(o[150])]]
        for k in range(0, len(jouees) - 3, 4):
            h.ajout_pli(jouees[k:k + 4])
        pli = jouees[len(jouees) // 4 * 4:]
        h.pli_en_cours(pli)
        j = self.joueur(o, chien, moi)
        les_leurs = j.carte_jouable

        def jouables(cartes_jouees):
            siennes = [c for c in les_leurs(cartes_jouees) if self.numero(c) in leg]
            return siennes or [c for c in j.jeu.cartes if self.numero(c) in leg]

        j.carte_jouable = jouables
        return self.numero(j.choix_carte(pli, h))

    def choisir(self, t, idx):
        legales = t.voir(idx)[2]
        r = np.empty(len(idx), np.int64)
        d = time.time()
        for k, i in enumerate(idx):
            try:
                with contextlib.redirect_stdout(io.StringIO()):
                    c = self.decider(t, int(i), legales[k])
                if not legales[k][c]:
                    self.stats["hors_regle"] += 1
                    c = int(np.flatnonzero(legales[k])[0])
            except Exception as x:
                self.stats["pannes"] += 1
                self.derniere_panne = f"{type(x).__name__}: {x}"
                c = int(np.flatnonzero(legales[k])[0])
            r[k] = c
        self.stats["decisions"] += len(idx)
        self.stats["secondes"] += time.time() - d
        return r


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("dossier")
    p.add_argument("modele")
    p.add_argument("sorte", choices=["IA_2", "MCTS"])
    p.add_argument("--donnes", type=int, default=100)
    p.add_argument("--graine", type=int, default=3 * 10**9)
    p.add_argument("--sens", choices=["nous", "eux", "deux"], default="deux")
    p.add_argument("--fils", type=int, default=1)
    p.add_argument("--sortie", help="préfixe des fichiers de gains, à réunir avec reunir.py")
    a = p.parse_args()
    torch.set_num_threads(a.fils)
    nous = arene.joueur(str(pathlib.Path(a.modele).resolve()) if a.modele.endswith(".pt") else a.modele)
    for sens in ("nous", "eux"):
        if a.sens not in (sens, "deux"):
            continue
        eux = AlphaTarot(pathlib.Path(a.dossier).resolve(), a.sorte)
        x, y = (nous, eux) if sens == "nous" else (eux, nous)
        d = time.time()
        m, e, r = arene.un_contre_trois(x, y, a.donnes, graine=a.graine)
        if a.sortie:
            np.save(f"{a.sortie}_{sens}_{a.graine}.npy", arene.gains_par_donne(r))
        titre = f"notre IA seule contre trois {a.sorte}" if sens == "nous" else f"{a.sorte} seul contre trois notre IA"
        s = eux.stats
        print(f"{titre} : {m:+.2f} ± {1.96 * e:.2f} points par donne ({a.donnes} donnes × 4, {time.time() - d:.0f} s)")
        print(f"  leurs décisions : {s['decisions']}, {1000 * s['secondes'] / max(s['decisions'], 1):.1f} ms chacune, "
              f"hors règle {s['hors_regle']}, pannes {s['pannes']} {eux.derniere_panne}", flush=True)
