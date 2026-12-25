"""Écrit le bot FR2 (dossier décompressé) au format lu par `moteur/src/fr2.rs`.

    python exporter_fr2.py dossier modeles/fr2.bin
"""
import pathlib
import sys

import numpy as np
import torch

from exporter import ACTEUR, octets


def ecrire(dossier):
    dossier, s = pathlib.Path(dossier), []
    for nom in ("Instinct_V3", "Instinct_FR"):
        z = np.load(dossier / f"{nom}.zip", allow_pickle=False)
        o = octets(dict(dc=128, dg=256, blocs=3), {k: torch.from_numpy(z[k]) for k in z.files}, ACTEUR)
        s += [np.uint32(len(o)).tobytes(), o]
    d = np.load(dossier / "Decisions_FR2.npz", allow_pickle=False)
    c = np.load(dossier / "Cartes_FR2.npz", allow_pickle=False)
    s += [d[k].astype("<f4").tobytes() for k in ["moy", "et", "scales"] + [f"net{i}_{j}" for i in range(3) for j in range(6)] + ["discard"]]
    s += [c[k].astype("<f4").tobytes() for k in ("moy", "et", "a", "b", "c", "d", "e")]
    s.append(np.zeros(1, "<f4").tobytes())  # la dernière couche des cartes n'a pas de biais
    return b"".join(s)


if __name__ == "__main__":
    o = ecrire(sys.argv[1])
    pathlib.Path(sys.argv[2]).write_bytes(o)
    print(len(o), "octets")
