"""Met en texte lisible le journal du banc natif (`JOURNAL=parties.jsonl banc ...`).

    python journal.py parties.jsonl parties.txt
"""
import json
import sys

from mesurer_banc import NOMS

CONTRATS = ["passe", "petite", "garde", "garde sans", "garde contre"]
CIBLE = [56, 51, 41, 36]
POIGNEES = ["", "poignée", "double poignée", "triple poignée"]


def rang(c):
    return str(c - 55) if c >= 56 else ("V", "C", "D", "R")[c % 14 - 10] if c % 14 > 9 else str(c % 14 + 1)


def carte(c):
    return "Excuse" if c == 77 else f"atout {rang(c)}" if c >= 56 else rang(c) + "♠♥♦♣"[c // 14]


def main(l):
    """Une main rangée : pique, cœur, trèfle, carreau, puis atouts."""
    s = ["♠♥♦♣"[f] + " " + " ".join(rang(c) for c in sorted(l, reverse=True) if c // 14 == f)
         for f in (0, 1, 3, 2) if any(c < 56 and c // 14 == f for c in l)]
    a = [rang(c) for c in sorted(l, reverse=True) if 56 <= c < 77] + ["Excuse"] * (77 in l)
    return "  ".join(s + (["atouts " + " ".join(a)] if a else []))


def texte(p):
    n = [NOMS[b] for b in p["bots"]]
    large = max(map(len, n))
    o = [f"=== Donne {p['donne']}, partie {p['tour']} sur 4 ===", f"Autour de la table : {', '.join(n)}. Donneur : {n[p['donneur']]}.", "", "Mains"]
    o += [f"  {x:{large}}  {main(m)}" for x, m in zip(n, p["mains"])]
    o.append(f"  {'Chien':{large}}  {main(p['chien'])}")
    ordre = [(p["donneur"] + 1 + k) % 4 for k in range(4)]
    o += ["", "Enchères : " + ", ".join(f"{n[s]} {CONTRATS[p['encheres'][s]]}" for s in ordre if p["encheres"][s] >= 0)]
    if p["preneur"] < 0:
        return "\n".join(o + ["Tout le monde passe : 0 point pour chacun.", ""])
    q = p["preneur"]
    o.append(f"Preneur : {n[q]}, {CONTRATS[p['contrat']]}")
    if p["contrat"] < 3:
        o.append("Écart : " + main(p["ecart"]))
    o += [f"{n[s]} montre une {POIGNEES[k]}" for s, k in enumerate(p["poignees"]) if k]
    o.append("")
    for i, (e, g, *c) in enumerate(p["plis"], 1):
        o.append(f"Pli {i:2} : " + ", ".join(f"{n[(e + k) % 4]} {carte(x)}" for k, x in enumerate(c)) + f"  -> {n[g]}")
    but = CIBLE[p["bouts"]]
    o += ["", f"Résultat : {n[q]} {'réussit' if p['points'] >= but else 'chute'}, {p['points']} points pour {but} "
          f"({p['bouts']} bout{'s' * (p['bouts'] > 1)})" + (", Petit au bout" if p["petit_au_bout"] else ""),
          "Scores : " + ", ".join(f"{x} {s:+d}" if s else f"{x} 0" for x, s in zip(n, p["scores"])), ""]
    return "\n".join(o)


if __name__ == "__main__":
    parties = sorted(map(json.loads, open(sys.argv[1])), key=lambda p: (p["donne"], p["tour"]))
    with open(sys.argv[2], "w", encoding="utf-8") as f:
        f.write("\n".join(map(texte, parties)))
    print(len(parties), "parties")
