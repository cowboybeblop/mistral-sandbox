"""Fabrique `page/tarot.html`, un fichier unique et autonome : python publier.py modele.pt eleve.pt devin.pt"""
import base64
import json
import os
import pathlib
import subprocess
import sys

import torch

from exporter import ACTEUR, CRITIQUE, octets, octets_eleve

RACINE = pathlib.Path(__file__).resolve().parent.parent
env = dict(os.environ, RUSTFLAGS="-C target-feature=+simd128")
cible = pathlib.Path(env.get("CARGO_TARGET_DIR", RACINE / "moteur" / "target"))
subprocess.run(["cargo", "build", "--release", "--target", "wasm32-unknown-unknown"],
               cwd=RACINE / "moteur", env=env, check=True)
ck = torch.load(sys.argv[1], map_location="cpu", weights_only=True)
b = lambda o: base64.b64encode(o).decode()
d = dict(
    a_priori=0.02,
    moteur=b((cible / "wasm32-unknown-unknown/release/tarot.wasm").read_bytes()),
    acteur=b(octets(ck["cfg_acteur"], ck["acteur"], ACTEUR)),
    critique=b(octets(ck["cfg_critique"], ck["critique"], CRITIQUE)),
    eleve=b(octets_eleve(sys.argv[2])),
    devin=b(octets_eleve(sys.argv[3])),
)
page = (RACINE / "page" / "index.html").read_text()
balise = '<script src="poids.js"></script>'
assert balise in page
poids = "self.POIDS=" + json.dumps(d, separators=(",", ":"))
(RACINE / "page" / "poids.js").write_text(poids + "\n")
f = RACINE / "page" / "tarot.html"
f.write_text(page.replace(balise, "<script>" + poids + "</script>"))
print(f, f.stat().st_size // 1024, "Ko")
