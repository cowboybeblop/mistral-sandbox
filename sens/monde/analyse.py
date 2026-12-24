"""Lit logs/v4 et juge les critères de CRITERES_V4.md."""
import glob, json, os
import numpy as np

D = {}
for f in glob.glob(os.path.join(os.path.dirname(__file__), "..", "logs", "v4", "*.json")):
    r = json.load(open(f)); D.setdefault(r["sens"], {})[r["graine"]] = r
S = ["vue", "odeur", "toucher", "gout"]; TOUS = "+".join(S)
G = sorted(set.intersection(*[set(v) for v in D.values()]))
v = lambda s, q="connues", k="vie": np.array([D[s][g][q][k] for g in G])
et = lambda x: x.std(ddof=1) / len(x) ** .5 if len(x) > 1 else 0
print(f"graines complètes : {G}\n\n| Sens | Vie, connues | Vie, nouvelles | Survie | Poison mangé | Poison croisé | Bouchées | Goûts | Sommeil |\n|---|---|---|---|---|---|---|---|---|")
for s in sorted(D, key=lambda s: -v(s).mean()):
    m = lambda k: v(s, k=k).mean()
    print(f"| {s} | {m('vie'):.0f} ± {et(v(s)):.0f} | {v(s,'nouvelles').mean():.0f} ± {et(v(s,'nouvelles')):.0f} | {m('survie'):.0f} % | {m('poison'):.1f} % | {m('croise'):.0f} % | {m('mange'):.0f} | {m('goute'):.0f} | {m('dort'):.0f} % |")
def ecart(a, b, q="connues"):
    d = v(a, q) - v(b, q); return f"{d.mean():+.0f} ± {et(d):.0f} ({(d>0).sum()}/{len(d)})", d
if "corps" in D and TOUS in D:
    for q in ("connues", "nouvelles"):
        print(f"\n[{q}]"); mieux = max(S, key=lambda s: v(s, q).mean())
        for s in S:
            t, d = ecart(s, "corps", q); print(f"C1 {s:8} vs corps {t} {'OUI' if d.mean()>=30 and (d>0).all() else 'non'}")
        t, d = ecart(TOUS, mieux, q); print(f"C2 tous vs {mieux} {t} {'OUI' if d.mean()>=30 else 'non'}")
        for s in S:
            t, d = ecart(TOUS, "+".join(x for x in S if x != s), q); print(f"C3 retirer {s:8} coûte {t} {'OUI' if d.mean()>=15 and (d>0).sum()>=3 else 'non'}")
    p = 100 * (1 - v(TOUS, "nouvelles").mean() / v(TOUS).mean()); print(f"\nC4 perte sur espèces nouvelles {p:.0f} % {'OUI' if p<=15 else 'non'}")
