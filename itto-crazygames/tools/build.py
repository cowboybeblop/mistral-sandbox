#!/usr/bin/env python3
"""Assemble le jeu : src/ -> dist/index.html (+ dist/lang-*.js, tout à plat).

Le build ne modifie aucun code : il recopie les fichiers de src/ dans le gabarit
src/index.html, à chaque ligne « @@include chemin » (inclusions imbriquées permises),
puis injecte les données de traduction et génère un paquet par langue.
"""
import json, re, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC, DIST = ROOT / "src", ROOT / "dist"
I18N = SRC / "i18n"


def expand(path, seen=()):
    if path in seen:
        sys.exit(f"[build] inclusion circulaire : {path}")
    out = []
    for line in (SRC / path).read_text(encoding="utf-8").split("\n"):
        m = re.fullmatch(r"\s*@@include (\S+)", line)
        if m:
            inc = expand(m.group(1), seen + (path,))
            out.append(inc[:-1] if inc.endswith("\n") else inc)
        else:
            out.append(line)
    return "\n".join(out)


def read_catalogue(f):
    """Lignes « 0001|texte » ; « \\n » littéral = retour à la ligne."""
    d = {}
    for ln in f.read_text(encoding="utf-8").splitlines():
        if ln.strip() and not ln.startswith("#"):
            k, _, t = ln.partition("|")
            d[k.strip()] = t.replace("\\n", "\n")
    return d


def once(text, old, new, label):
    if text.count(old) != 1:
        sys.exit(f"[build] marqueur « {label} » trouvé {text.count(old)} fois")
    return text.replace(old, new)


# ---- traduction : l'anglais donne les clés (en.txt), les autres langues sont des paquets alignés
SOURCE = "en"
KEYS = read_catalogue(I18N / f"{SOURCE}.txt")
IDS = list(KEYS)
langs = {f.stem: read_catalogue(f) for f in sorted(I18N.glob("??.txt")) if f.stem != SOURCE}

sample = {}  # caractères hors latin-1 de chaque langue : préchargement des bonnes polices
for code, tr in langs.items():
    chars = set("".join(re.sub(r"<[^>]*>", "", t) for t in tr.values()))
    sample[code] = "".join(sorted(c for c in chars if ord(c) > 0xFF))

html = expand("index.html")
html = once(html, "/*KEYS*/[]", json.dumps([KEYS[i] for i in IDS], ensure_ascii=False), "KEYS")
html = once(html, "/*LSAMPLE*/{}", json.dumps(sample, ensure_ascii=False), "LSAMPLE")
(DIST / "index.html").write_text(html, encoding="utf-8")

lang_dir = DIST   # tout à plat : CrazyGames peut aplatir les dossiers à l'envoi
for f in lang_dir.glob("lang-*.js"):
    f.unlink()
report = []
tags = lambda s: re.findall(r"</?\w+[^>]*>", s)
for code, tr in langs.items():
    unknown = [k for k in tr if k not in KEYS]
    if unknown:
        sys.exit(f"[build] {code} : numéros inconnus {unknown[:5]}")
    for k, t in tr.items():
        refs = lambda s: set(re.findall(r"[{\[](\d+)[#}:?]", s))   # {0} {0#} [0:…] [0?…]
        have, used = refs(KEYS[k]), refs(t)
        if not used <= have:
            sys.exit(f"[build] {code} #{k} : variables {sorted(used)} absentes de la clé ({KEYS[k][:50]})")
        if tags(KEYS[k]) != tags(t):
            sys.exit(f"[build] {code} #{k} : balises HTML différentes ({KEYS[k][:50]})")
    arr = [tr.get(i, "") for i in IDS]
    (lang_dir / f"lang-{code}.js").write_text(
        "I18N.pack(%s,%s);\n" % (json.dumps(code), json.dumps(arr, ensure_ascii=False)), encoding="utf-8")
    report.append(f"{code}:{sum(1 for x in arr if x)}/{len(IDS)}")

print("[build] langues :", " ".join(report))
print(f"[build] ok → dist/index.html ({len(html) / 1024:.0f} Ko)")
