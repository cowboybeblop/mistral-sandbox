"""Fabrique `page/tarot.html`, un fichier unique et autonome.

    python publier.py modeles/final.pt modeles/eleve.pt modeles/devin.pt modeles/v4.pt modeles/fr2.bin modeles/annonces.pt modeles/champion.bin
"""
import base64
import json
import os
import pathlib
import subprocess
import sys

import torch

from exporter import ACTEUR, CRITIQUE, V4, octets, octets_eleve

RACINE = pathlib.Path(__file__).resolve().parent.parent
env = dict(os.environ, RUSTFLAGS="-C target-feature=+simd128")
cible = pathlib.Path(env.get("CARGO_TARGET_DIR", RACINE / "moteur" / "target"))
subprocess.run(["cargo", "build", "--release", "--target", "wasm32-unknown-unknown"],
               cwd=RACINE / "moteur", env=env, check=True)
ck = torch.load(sys.argv[1], map_location="cpu", weights_only=True)
v4 = torch.load(sys.argv[4], map_location="cpu", weights_only=True)
annonces = torch.load(sys.argv[6], map_location="cpu", weights_only=True)
b = lambda o: base64.b64encode(o).decode()
d = dict(
    a_priori=0.02,
    moteur=b((cible / "wasm32-unknown-unknown/release/tarot.wasm").read_bytes()),
    acteur=b(octets(ck["cfg_acteur"], ck["acteur"], ACTEUR)),
    critique=b(octets(ck["cfg_critique"], ck["critique"], CRITIQUE)),
    eleve=b(octets_eleve(sys.argv[2])),
    plis_eleve=torch.load(sys.argv[2], map_location="cpu", weights_only=True).get("plis", 9),
    devin=b(octets_eleve(sys.argv[3])),
    v4=b(octets(v4["cfg_acteur"], v4["acteur"], V4)),
    annonces=b(octets(annonces["cfg_acteur"], annonces["acteur"], ACTEUR)),
    fr2=b(pathlib.Path(sys.argv[5]).read_bytes()),
    champion=b(pathlib.Path(sys.argv[7]).read_bytes()),
)
reference = RACINE / "page" / "reference.json"
if reference.exists():
    d["reference"] = json.loads(reference.read_text())
page = (RACINE / "page" / "index.html").read_text()


def integrer(balise, contenu):
    global page
    assert page.count(balise) == 1, balise
    page = page.replace(balise, contenu)


lire = lambda n: (RACINE / "page" / n).read_text()
integrer('<link rel="stylesheet" href="banc.css">', "<style>\n" + lire("banc.css") + "</style>")
for n in ("banc.js", "atelier.js"):
    integrer(f'<script src="{n}"></script>', "<script>\n" + lire(n) + "</script>")
poids = "self.POIDS=" + json.dumps(d, separators=(",", ":"))
(RACINE / "page" / "poids.js").write_text(poids + "\n")
f = RACINE / "page" / "tarot.html"
integrer('<script src="poids.js"></script>', "<script>" + poids + "</script>")
f.write_text(page)
print(f, f.stat().st_size // 1024, "Ko")
