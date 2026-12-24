"""Prépare `page/poids.js` : moteur WebAssembly et réseaux, en base64."""
import base64
import json
import os
import pathlib
import subprocess
import sys

import torch

from exporter import octets

RACINE = pathlib.Path(__file__).resolve().parent.parent
env = dict(os.environ, RUSTFLAGS="-C target-feature=+simd128")
cible = pathlib.Path(env.get("CARGO_TARGET_DIR", RACINE / "moteur" / "target"))
subprocess.run(["cargo", "build", "--release", "--target", "wasm32-unknown-unknown"],
               cwd=RACINE / "moteur", env=env, check=True)
ck = torch.load(sys.argv[1], map_location="cpu", weights_only=True)
b = lambda o: base64.b64encode(o).decode()
d = dict(
    a_priori=float(sys.argv[2]) if len(sys.argv) > 2 else 0.02,
    moteur=b((cible / "wasm32-unknown-unknown/release/tarot.wasm").read_bytes()),
    acteur=b(octets(ck["cfg_acteur"], ck["acteur"], False)),
    critique=b(octets(ck["cfg_critique"], ck["critique"], True)),
)
f = RACINE / "page" / "poids.js"
f.write_text("self.POIDS=" + json.dumps(d, separators=(",", ":")) + "\n")
print(f, f.stat().st_size // 1024, "Ko")
