"""Compare l'inférence Rust (celle de la page web) à PyTorch sur de vraies positions."""
import ctypes as C
import sys

import numpy as np
import torch

import moteur as M
import reseau as R
from entrainer import valeurs
from exporter import octets

L = M._l
L.t_reseau.argtypes, L.t_reseau.restype = [C.c_char_p, C.c_size_t], C.c_void_p
L.t_inferer.argtypes = [C.c_void_p, C.c_void_p, C.c_void_p, C.c_size_t, C.c_int32, C.c_void_p]


def verifier(chemin, n=400):
    ck = torch.load(chemin, map_location="cpu", weights_only=True)
    a, c = R.Acteur(**ck["cfg_acteur"]).eval(), R.Critique(**ck["cfg_critique"]).eval()
    a.load_state_dict(ck["acteur"]), c.load_state_dict(ck["critique"])
    ra, rc = (L.t_reseau(o, len(o)) for o in (octets(a.cfg, a.state_dict(), False), octets(c.cfg, c.state_dict(), True)))
    t = M.Tables(np.arange(n), 0.5)
    act = np.arange(n)
    ep = ev = 0.0
    total = 0
    rng = np.random.default_rng(0)
    while len(act):
        v, s, l, inf = t.voir(act, True)
        with torch.no_grad():
            x = torch.from_numpy(v).float()
            p = torch.softmax(a(x, torch.from_numpy(l).bool()), 1).numpy()
            q = valeurs(c(x, torch.from_numpy(s).float()).numpy(), inf) * 100
        p2, q2 = np.empty((len(act), M.N_ACTIONS), np.float32), np.empty((len(act), 4), np.float32)
        L.t_inferer(ra, t.ptr, act.ctypes.data, len(act), 0, p2.ctypes.data)
        L.t_inferer(rc, t.ptr, act.ctypes.data, len(act), 1, q2.ctypes.data)
        ep, ev = max(ep, np.abs(p - p2).max()), max(ev, np.abs(q - q2).max())
        total += len(act)
        ch = np.array([rng.choice(np.flatnonzero(y)) for y in l])
        ch = np.where(rng.random(len(act)) < 0.3, ch, t.bot(act, M.REGLES))
        act = act[~t.agir(act, ch)]
    print(f"{total} positions ; écart maximal : probabilité {ep:.1e}, valeur {ev:.2f} point(s)")


if __name__ == "__main__":
    verifier(sys.argv[1])
