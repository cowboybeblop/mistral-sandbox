"""Pont Python vers le moteur C++ (tarot.cpp) et lecture/ecriture des poids."""
import ctypes as ct, os, subprocess
import numpy as np

ICI = os.path.dirname(os.path.abspath(__file__))
SO = os.path.join(os.environ.get("TAROT_BUILD", ICI), "libtarot.so")
SRC = os.path.join(ICI, "tarot.cpp")
if not os.path.exists(SO) or os.path.getmtime(SO) < os.path.getmtime(SRC):
    subprocess.check_call(["g++", "-O3", "-march=native", "-ffast-math", "-std=c++17", "-shared", "-fPIC", "-pthread", "-o", SO, SRC])
L = ct.CDLL(SO)
FP, U8 = ct.POINTER(ct.c_float), ct.POINTER(ct.c_uint8)
fp = lambda a: None if a is None else a.ctypes.data_as(FP)
u8 = lambda a: a.ctypes.data_as(U8)
L.generer.restype = ct.c_int64
HASARD, SIMPLE, RESEAU = 0, 1, 2
CLES = ["t.ec", "t.eg"] + [f"t.blocs.{i}.{n}" for i in range(3) for n in ("ng", "nc", "g1", "g2", "c1", "c2")] + ["t.nc", "t.ng", "sc", "sg"]


def lire(chemin):
    d = np.load(chemin, allow_pickle=False)
    return {f"{k}.{s}": d[f"{k}.{s}"].astype(np.float32) for k in CLES for s in ("weight", "bias")}


def plat(p):
    return np.ascontiguousarray(np.concatenate([np.asarray(p[f"{k}.{s}"], np.float32).ravel() for k in CLES for s in ("weight", "bias")]))


def match(ta, wa, td, wd, N, graine, we=None, prise=0, T=4):
    """Rejoue N donnes fixees par la graine ; renvoie (ecart au contrat, marque, contrat) vus du preneur."""
    e, m, c = np.zeros(N, np.float32), np.zeros(N, np.float32), np.zeros(N, np.int32)
    L.match(ta, fp(wa), td, fp(wd), fp(we), prise, N, ct.c_uint64(graine), T, fp(e), fp(m), c.ctypes.data_as(ct.POINTER(ct.c_int)))
    return e, m, c


def generer(w, we, N, graine, temp=1.0, T=4):
    """Le reseau w joue contre lui-meme (ecart + cartes) ; we parle aux encheres."""
    n = N * 78
    X, C, a, XE = np.empty((n, 214), np.uint8), np.empty((n, 89), np.uint8), np.empty(n, np.uint8), np.empty((4 * N, 214), np.uint8)
    lp, camp, g, m = np.empty(n, np.float32), np.empty(n, np.int8), np.empty(n, np.int32), np.empty(N, np.float32)
    k = L.generer(fp(w), fp(we), N, ct.c_uint64(graine), T, ct.c_float(temp), u8(X), u8(C), u8(a), fp(lp),
                  camp.ctypes.data_as(ct.POINTER(ct.c_int8)), g.ctypes.data_as(ct.POINTER(ct.c_int32)), fp(m), u8(XE))
    return X[:k], C[:k], a[:k], lp[:k], camp[:k], g[:k], m, XE


def table_prises(w, N, graine, T=4):
    """Marque si chaque joueur prenait (garde, garde sans, garde contre) : tableau (N, 4, 3)."""
    t = np.zeros((N, 4, 3), np.float32); L.table_prises(fp(w), N, ct.c_uint64(graine), T, fp(t)); return t


def encheres(w, tab, K, graine, tirage, temp=1.0, T=4):
    N = len(tab); n = N * K * 4
    X, a, pl = np.empty((n, 214), np.uint8), np.empty(n, np.uint8), np.empty(n, np.uint8)
    lp, g, pr = np.empty(n, np.float32), np.empty(n, np.float32), np.empty(N * K, np.int32)
    L.encheres(fp(w), fp(tab), N, K, ct.c_uint64(graine), ct.c_uint64(tirage), T, ct.c_float(temp), u8(X), u8(a), u8(pl), fp(lp), fp(g), pr.ctypes.data_as(ct.POINTER(ct.c_int)))
    return X, a, pl, lp, g, pr


def duel_encheres(wn, wo, tab, graine, T=4):
    """Gain de chaque joueur quand lui seul enchérit avec wn (les autres avec wo), et le contrat qu'il prend (-1 : aucun)."""
    N = len(tab); g, p = np.zeros((N, 4), np.float32), np.zeros((N, 4), np.int32)
    L.duel_encheres(fp(wn), fp(wo), fp(tab), N, ct.c_uint64(graine), T, fp(g), p.ctypes.data_as(ct.POINTER(ct.c_int))); return g, p


def table_mixte(wn, wo, N, graine, T=4):
    """Partie complete : gain du joueur de chaque place quand il utilise wn et les trois autres wo."""
    g = np.zeros((N, 4), np.float32); L.table_mixte(fp(wn), fp(wo), N, ct.c_uint64(graine), T, fp(g)); return g


def sorties(w, x):
    o = np.zeros(85, np.float32); x = np.ascontiguousarray(x, np.uint8); L.sorties(fp(w), u8(x), fp(o)); return o
