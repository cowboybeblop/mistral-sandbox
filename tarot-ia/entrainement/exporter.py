"""Écrit un réseau au format lu par `moteur/src/reseau.rs` (f16, poids par entrée)."""
import sys

import numpy as np
import torch


ACTEUR, CRITIQUE, DEVIN, V4 = range(4)


def octets(cfg, etat, sorte):
    s = [np.array([cfg["dc"], cfg["dg"], cfg["blocs"], int(sorte)], np.uint32).tobytes()]

    def f(x):
        s.append(x.detach().contiguous().numpy().astype(np.float16).tobytes())

    def lin(n):
        f(etat[n + ".weight"].T), f(etat[n + ".bias"])

    def norme(n):
        f(etat[n + ".weight"]), f(etat[n + ".bias"])

    lin("t.ec"), lin("t.eg")
    for k in range(cfg["blocs"]):
        b = f"t.blocs.{k}."
        norme(b + "nc"), norme(b + "ng"), lin(b + "g1"), lin(b + "g2"), lin(b + "c1"), lin(b + "c2")
    norme("t.nc"), norme("t.ng")
    for n in ["s"] if sorte == CRITIQUE else ["sc", "sg"]:
        lin(n)
    return b"".join(s)


def octets_eleve(chemin):
    """L'élève se lit comme un acteur, le devin (sans histoire) comme un acteur aux têtes plus larges."""
    d = torch.load(chemin, map_location="cpu", weights_only=True)
    if "devin" in d:
        assert not d["cfg"]["histoire"], "l'inférence en Rust ne lit pas l'histoire"
        return octets(d["cfg"], d["devin"], DEVIN)
    assert not d["cfg"]["dh"]
    return octets(d["cfg"], {k[2:]: v for k, v in d["eleve"].items() if k.startswith("a.")}, ACTEUR)


if __name__ == "__main__":
    ck = torch.load(sys.argv[1], map_location="cpu", weights_only=True)
    for quoi, sec in (("acteur", False), ("critique", True)):
        o = octets(ck["cfg_" + quoi], ck[quoi], sec)
        open(f"{sys.argv[2]}/{quoi}.bin", "wb").write(o)
        print(quoi, len(o), "octets")
