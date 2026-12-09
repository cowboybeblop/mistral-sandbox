"""Test rapide : les features elliptiques (℘ de Weierstrass sur le tore C/(Z+iZ)) aident-elles
à prédire l'éval Stockfish, par rapport à une PST one-hot et à des Fourier simples ?
Tous les modèles : régression ridge + comptes de matériel. Métrique : R² sur test."""
import sys, numpy as np, chess

D = np.load(sys.argv[1])
fens, cp = D["fen"], D["cp"]
y = np.tanh(cp / 300.0)
N = len(fens)
PT = [chess.PAWN, chess.KNIGHT, chess.BISHOP, chess.ROOK, chess.QUEEN, chess.KING]

# ---- ℘ de Weierstrass, réseau (1, tau), via la série en q (sommation sur n) ----
TAU = 1j
Q = np.exp(2j * np.pi * TAU)
def wp(z, N_=12):
    u = np.exp(2j * np.pi * z)
    s = 0
    ds = 0
    for n in range(-N_, N_ + 1):
        w = Q ** n * u
        s = s + w / (1 - w) ** 2
        ds = ds + 2j * np.pi * w * (1 + w) / (1 - w) ** 3
    c = 1 / 12 - 2 * sum(Q ** n / (1 - Q ** n) ** 2 for n in range(1, N_ + 1))
    return (2j * np.pi) ** 2 * (s + c), (2j * np.pi) ** 2 * ds

# sanity check : ℘(1/2) = e1 ≈ 6.87519 pour le réseau carré, et périodicité
z0 = 0.5 + 0j
assert abs(wp(z0)[0] - 6.875185818) < 1e-3, wp(z0)[0]
zt = 0.13 + 0.21j
assert abs(wp(zt)[0] - wp(zt + 1)[0]) < 1e-6 and abs(wp(zt)[0] - wp(zt + 1j)[0]) < 1e-6
print("℘ vérifiée (valeur e1 et double périodicité)")

OFF = 0.0371 + 0.0529j        # décalage générique pour éviter le pôle
PER = 16.0                    # période : les déplacements -7..7 tiennent sans repli
def torus_pt(df, dr):         # (df,dr) -> point du tore
    return (df + 0.5) / PER + 1j * (dr + 0.5) / PER + OFF

# tables de features par case / par déplacement
def tab_wp():
    T = {}
    for df in range(-7, 8):
        for dr in range(-7, 8):
            p, dp = wp(torus_pt(df, dr))
            T[(df, dr)] = np.array([p.real, p.imag, dp.real, dp.imag])
    # normalisation (℘ explose près des pôles) : compression log-signée
    return {k: np.sign(v) * np.log1p(np.abs(v)) for k, v in T.items()}

def tab_fourier(K=2):         # contrôle : mêmes 4 features mais Fourier simples
    T = {}
    for df in range(-7, 8):
        for dr in range(-7, 8):
            a = 2 * np.pi * df / PER; b = 2 * np.pi * dr / PER
            T[(df, dr)] = np.array([np.cos(a), np.sin(a), np.cos(b), np.sin(b)])
    return T

TW, TF = tab_wp(), tab_fourier()

def parse(f):
    b = chess.Board(f)
    pcs = [(sq, p.piece_type - 1, int(p.color)) for sq, p in b.piece_map().items()]
    return pcs

P = [parse(f) for f in fens]

def feat_material(pcs):
    m = np.zeros(12)
    for sq, t, c in pcs: m[t + 6 * c] += 1
    return m

def feat_pst(pcs):            # one-hot 768
    v = np.zeros(768)
    for sq, t, c in pcs: v[(t + 6 * c) * 64 + sq] += 1
    return v

def feat_abs(pcs, T):         # features absolues : valeur torique de la case, par type de pièce (12x4)
    v = np.zeros(12 * 4)
    for sq, t, c in pcs:
        f, r = sq % 8, sq // 8
        v[(t + 6 * c) * 4:(t + 6 * c) * 4 + 4] += T[(f - 4 + 0, r - 4 + 0)] if (f - 4, r - 4) in T else 0
    return v

def feat_pair(pcs, T):        # paires : déplacement relatif -> tore, par (type_a, type_b, même camp?)
    v = np.zeros(6 * 6 * 2 * 4)
    for i, (s1, t1, c1) in enumerate(pcs):
        for s2, t2, c2 in pcs[i + 1:]:
            a, b = (t1, t2) if t1 <= t2 else (t2, t1)
            df = (s2 % 8) - (s1 % 8); dr = (s2 // 8) - (s1 // 8)
            if t1 > t2: df, dr = -df, -dr
            same = int(c1 == c2)
            sgn = 1 if c1 == 0 else -1     # orientation couleur
            base = ((a * 6 + b) * 2 + same) * 4
            v[base:base + 4] += T[(df, dr)] * sgn
    return v

def build(fn):
    return np.array([fn(p) for p in P])

M = build(feat_material)
sets = {
    "PST one-hot (768)":      np.hstack([M, build(feat_pst)]),
    "℘ absolu (48)":          np.hstack([M, build(lambda p: feat_abs(p, TW))]),
    "Fourier absolu (48)":    np.hstack([M, build(lambda p: feat_abs(p, TF))]),
    "℘ paires (288)":         np.hstack([M, build(lambda p: feat_pair(p, TW))]),
    "Fourier paires (288)":   np.hstack([M, build(lambda p: feat_pair(p, TF))]),
    "℘ abs+paires (336)":     np.hstack([M, build(lambda p: feat_abs(p, TW)), build(lambda p: feat_pair(p, TW))]),
    "matériel seul (12)":     M,
}

rng = np.random.default_rng(0)
idx = rng.permutation(N)
te, va, tr_all = idx[:1500], idx[1500:2500], idx[2500:]

def ridge_fit(X, yv, lam):
    A = X.T @ X + lam * np.eye(X.shape[1])
    return np.linalg.solve(A, X.T @ yv)

def r2(p, t): return 1 - ((p - t) ** 2).sum() / ((t - t.mean()) ** 2).sum()

sizes = [500, 1500, 5500]
print(f"\n{'modèle':26s}" + "".join(f"  n={n:<5d}" for n in sizes) + "   (R² sur test)")
for name, X in sets.items():
    mu, sd = X[tr_all].mean(0), X[tr_all].std(0) + 1e-9
    Z = (X - mu) / sd
    Z = np.hstack([Z, np.ones((N, 1))])
    row = []
    for n in sizes:
        tr = tr_all[:n]
        best = -9
        for lam in [1e-2, 1e-1, 1, 10, 100, 1000]:
            w = ridge_fit(Z[tr], y[tr], lam)
            s = r2(Z[va] @ w, y[va])
            if s > best: best, bw = s, w
        row.append(r2(Z[te] @ bw, y[te]))
    print(f"{name:26s}" + "".join(f"  {r:7.3f}" for r in row))
