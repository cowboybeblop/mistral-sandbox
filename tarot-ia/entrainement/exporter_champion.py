"""Écrit le Champion R3 (`model.pt`) au format lu par `moteur/src/champion.rs`.

    python exporter_champion.py model.pt modeles/champion.bin
"""
import pathlib
import sys

import numpy as np
import torch


def octets(chemin):
    d = torch.load(chemin, map_location="cpu", weights_only=True)
    # Les poids sont rangés par entrée, comme ceux des autres réseaux.
    return b"".join(x.numpy().astype("<f2").tobytes() for k in (0, 2, 4)
                    for x in (d[f"net.{k}.weight"].t().contiguous(), d[f"net.{k}.bias"]))


if __name__ == "__main__":
    o = octets(sys.argv[1])
    pathlib.Path(sys.argv[2]).write_bytes(o)
    print(len(o), "octets")
