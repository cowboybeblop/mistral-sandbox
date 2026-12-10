#!/usr/bin/env python3
"""Génère les sous-ensembles de polices « extra » (cyrillique, latin étendu, japonais)
pour les traductions, sans toucher aux polices de base de dist/fonts/.

Les fichiers produits (dist/fonts/x-*.woff2) sont déclarés dans src/css/fonts-extra.css
avec un unicode-range qui ne liste QUE les caractères absents de la police de base :
le français et l'anglais ne déclenchent donc jamais leur téléchargement.

Sources (paquets npm « fontsource », à télécharger à part, non versionnés) :
  @fontsource/shippori-mincho, @fontsource/zen-kaku-gothic-new, @fontsource/noto-serif,
  @fontsource/noto-sans (repli latin étendu pour le pl/tr en sans-serif)
Usage :  python3 tools/fonts_extra.py <dossier contenant les 3 paquets décompressés>
         (chaque paquet : <dossier>/fontsource-*/package/files/*.woff2)
"""
import sys, glob, os, re
from fontTools.ttLib import TTFont
from fontTools import subset

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
I18N = os.path.join(ROOT, "src", "i18n")
FONTS = os.path.join(ROOT, "dist", "fonts")
src_dir = sys.argv[1]


def find(name):
    hits = glob.glob(os.path.join(src_dir, "**", name), recursive=True)
    if not hits:
        raise SystemExit("introuvable : " + name)
    return hits[0]


def cmap(path):
    f = TTFont(path)
    return set(f.getBestCmap().keys())


# caractères utilisés par chaque langue (hors balises HTML)
chars = {}
for p in sorted(glob.glob(os.path.join(I18N, "??.txt"))):
    code = os.path.basename(p)[:2]
    if code == "fr":
        continue
    s = set()
    for line in open(p, encoding="utf8"):
        t = line.rstrip("\n").split("|", 1)
        if len(t) == 2:
            s |= set(re.sub(r"<[^>]*>", "", t[1]))
    chars[code] = {ord(c) for c in s if ord(c) > 31}

# faces de base -> sources de secours dans l'ordre
FACES = [
    ("shippori-400", [("ja", "shippori-mincho-japanese-400-normal.woff2"),
                      ("cy", "noto-serif-cyrillic-400-normal.woff2"),
                      ("le", "noto-serif-latin-ext-400-normal.woff2")]),
    ("shippori-600", [("ja", "shippori-mincho-japanese-600-normal.woff2"),
                      ("cy", "noto-serif-cyrillic-600-normal.woff2"),
                      ("le", "noto-serif-latin-ext-600-normal.woff2")]),
    ("zen-400", [("ja", "zen-kaku-gothic-new-japanese-400-normal.woff2"),
                 ("cy", "zen-kaku-gothic-new-cyrillic-400-normal.woff2"),
                 ("le", "zen-kaku-gothic-new-latin-ext-400-normal.woff2"),
                 ("ls", "noto-sans-latin-ext-400-normal.woff2")]),
    ("zen-500", [("ja", "zen-kaku-gothic-new-japanese-500-normal.woff2"),
                 ("cy", "zen-kaku-gothic-new-cyrillic-500-normal.woff2"),
                 ("le", "zen-kaku-gothic-new-latin-ext-500-normal.woff2"),
                 ("ls", "noto-sans-latin-ext-500-normal.woff2")]),
]
FAMILY = {"shippori": ("Shippori Mincho", None), "zen": ("Zen Kaku Gothic New", None)}


def ranges(cps):
    cps = sorted(cps)
    out, i = [], 0
    while i < len(cps):
        j = i
        while j + 1 < len(cps) and cps[j + 1] == cps[j] + 1:
            j += 1
        out.append("U+%X" % cps[i] if i == j else "U+%X-%X" % (cps[i], cps[j]))
        i = j + 1
    return ",".join(out)


allneeded = set()
for s in chars.values():
    allneeded |= s

# caractères de l'interface anglaise et française (absents des polices de base) : petits
# fichiers « ui » à part, pour que ces deux langues ne téléchargent pas les gros fichiers
# japonais. Le moteur de traduction (noms des langues, en police système) n'en fait pas partie.
ui = set()
jeu = [p for p in glob.glob(os.path.join(ROOT, "src", "**", "*.js"), recursive=True) if os.sep + "i18n" + os.sep not in p]
for pth in [os.path.join(I18N, "fr.txt"), os.path.join(I18N, "en.txt"), os.path.join(ROOT, "src", "index.html")] + jeu:
    for ch in open(pth, encoding="utf8").read():
        if ord(ch) > 0x7F and ord(ch) not in (0xA0, 0x2019):
            ui.add(ord(ch))
allneeded |= ui

css = []
report = []
for face, sources in FACES:
    base = cmap(os.path.join(FONTS, face + ".woff2"))
    need = {c for c in allneeded if c not in base and c not in (0xA0, 0x200B)}
    covered = set()
    rest = need - ui
    cjk = {c for c in rest if c >= 0x3000}
    passes = ([("u" + t, f, need & ui) for t, f in sources]
              + [("p" + t, f, rest - cjk) for t, f in sources]   # ponctuation/symboles : petits fichiers
              + [(t, f, cjk) for t, f in sources])
    for tag, fname, pool in passes:
        path = find(fname)
        have = cmap(path)
        take = {c for c in pool if c in have and c not in covered}
        if not take:
            continue
        out = os.path.join(FONTS, "x-%s-%s.woff2" % (face, tag))
        opts = subset.Options()
        opts.flavor = "woff2"
        opts.layout_features = ["*"]
        opts.notdef_outline = False
        opts.name_IDs = [1, 2]
        font = subset.load_font(path, opts)
        sub = subset.Subsetter(opts)
        sub.populate(unicodes=sorted(take))
        sub.subset(font)
        subset.save_font(font, out, opts)
        covered |= take
        fam = FAMILY[face.split("-")[0]][0]
        wt = face.split("-")[1]
        css.append('@font-face{font-family:"%s";font-weight:%s;font-display:swap;'
                   'src:url(fonts/x-%s-%s.woff2) format("woff2");unicode-range:%s}'
                   % (fam, wt, face, tag, ranges(take)))
        report.append("%s/%s : %d car., %d Ko" % (face, tag, len(take), os.path.getsize(out) // 1024))
    miss = need - covered
    report.append("%s : %d car. sans police (%s)" % (face, len(miss), "".join(chr(c) for c in sorted(miss))[:60]))

open(os.path.join(ROOT, "src", "css", "fonts-extra.css"), "w", encoding="utf8").write("\n".join(css) + "\n")
print("\n".join(report))
