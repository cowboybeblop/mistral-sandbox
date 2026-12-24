"""Écrit un réseau au format lu par `moteur/src/reseau.rs` (f16, poids par entrée)."""
import sys

import numpy as np
import torch


def octets(cfg, etat, secret):
    s = [np.array([cfg["dc"], cfg["dg"], cfg["blocs"], int(secret)], np.uint32).tobytes()]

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
    for n in ["s"] if secret else ["sc", "sg"]:
        lin(n)
    return b"".join(s)


if __name__ == "__main__":
    ck = torch.load(sys.argv[1], map_location="cpu", weights_only=True)
    for quoi, sec in (("acteur", False), ("critique", True)):
        o = octets(ck["cfg_" + quoi], ck[quoi], sec)
        open(f"{sys.argv[2]}/{quoi}.bin", "wb").write(o)
        print(quoi, len(o), "octets")
