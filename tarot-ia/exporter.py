"""Convertit des poids au format du fichier d'origine : memes noms, memes formes, float16 compresse."""
import sys
import numpy as np
from moteur import lire

p = lire(sys.argv[1]); o = np.load("poids/instinct_original.npz", allow_pickle=False)
q = {k: p[k].astype(np.float16) for k in o.files if k in p}
assert all(q[k].shape == o[k].shape and np.isfinite(q[k]).all() for k in q) and len(q) == 48
np.savez_compressed(sys.argv[2], **q, **{k: o[k] for k in o.files if k not in q}); print(len(q), "tableaux ecrits dans", sys.argv[2])
