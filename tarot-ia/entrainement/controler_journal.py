"""Contrôle indépendant du moteur : refait les comptes de chaque partie d'un journal du banc.

    JOURNAL=p.jsonl banc POIDS 0125 12 390 7300000000000 40
    python controler_journal.py p.jsonl

Vérifie, sans rien demander au moteur : la donne, chaque carte jouée depuis la bonne main, le
gagnant de chaque pli, les points de l'attaque et la somme des scores.
"""
import json
import sys


def demi_points(c):
    if c in (56, 76, 77):
        return 9
    return {13: 9, 12: 7, 11: 5, 10: 3}.get(c % 14, 1) if c < 56 else 1


def controler(p):
    e = []
    if sorted(sum(p["mains"], []) + p["chien"]) != list(range(78)):
        e.append("donne")
    if sum(p["scores"]):
        e.append("somme des scores")
    q = p["preneur"]
    if q < 0:
        return e
    mains = [set(m) for m in p["mains"]]
    if p["contrat"] < 3:
        mains[q] = (mains[q] | set(p["chien"])) - set(p["ecart"])
    # Écart au preneur ; chien d'une garde contre à la défense.
    attaque = sum(map(demi_points, p["ecart"] if p["contrat"] < 3 else p["chien"] if p["contrat"] == 3 else []))
    entame, plis = (p["donneur"] + 1) % 4, [0, 0]
    if len(p["plis"]) != 18:
        e.append("nombre de plis")
    for i, (premier, gagnant, *cartes) in enumerate(p["plis"]):
        if premier != entame:
            e.append(f"pli {i + 1} : entame")
        for k, c in enumerate(cartes):
            if c not in mains[(premier + k) % 4]:
                e.append(f"pli {i + 1} : carte {c} jouée sans l'avoir")
            mains[(premier + k) % 4].discard(c)
        demandee = next(c for c in cartes if c != 77)
        force = lambda c: -1 if c == 77 else 100 + c if c >= 56 else c if c // 14 == demandee // 14 and demandee < 56 else -1
        vrai = (premier + max(range(4), key=lambda k: force(cartes[k]))) % 4
        for k, c in enumerate(cartes):
            if c != 77:
                continue
            j = (premier + k) % 4
            if i == 17 and plis[j == q] == 17:
                vrai = j  # chelem : l'Excuse jouée en dernier fait le pli
                attaque += 9 * (j == q)
                continue
            # L'Excuse revient à son camp, qui rend un demi-point ; au dernier pli, elle change de camp.
            camp = (j == q) != (i == 17)
            attaque += 9 * camp
            if camp != (vrai == q):
                attaque += 1 if vrai == q else -1
        attaque += sum(demi_points(c) for c in cartes if c != 77) * (vrai == q)
        plis[vrai == q] += 1
        if vrai != gagnant:
            e.append(f"pli {i + 1} : gagnant")
        entame = gagnant
    if attaque != 2 * p["points"]:
        e.append(f"{attaque / 2} points au lieu de {p['points']}")
    return e


if __name__ == "__main__":
    if len(sys.argv) != 2 or sys.argv[1].startswith("-"):
        sys.exit(__doc__)
    n = passees = faux = 0
    for ligne in open(sys.argv[1]):
        p = json.loads(ligne)
        n, passees = n + 1, passees + (p["preneur"] < 0)
        if e := controler(p):
            faux += 1
            print(f"donne {p['donne']}, partie {p['tour']} : {', '.join(e[:3])}")
    print(f"{n} parties, dont {passees} où tout le monde passe ; {faux} avec un problème")
    sys.exit(faux > 0)
