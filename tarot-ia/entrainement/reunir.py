"""Réunit les gains de plusieurs matchs lancés en parallèle : python reunir.py a.npy b.npy ..."""
import sys

import numpy as np

x = np.concatenate([np.load(f) for f in sys.argv[1:]])
print(f"{x.mean():+.2f} ± {1.96 * x.std(ddof=1) / np.sqrt(len(x)):.2f} points par donne ({len(x)} donnes × 4)")
