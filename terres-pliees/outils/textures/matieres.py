# Terres Pliées — toutes les matières du jeu, découpées, pliées et froissées dans l'atelier de papier.
import numpy as np
from papier import *
P = {}
def mat(*names):
    def d(f):
        for n in names: P[n] = f
        return f
    return d
def mul(c, k): return np.clip(hexa(c) * k, 0, 255)
def mix(a, b, k): return hexa(a) * (1 - k) + hexa(b) * k

# ------------------------------------------------------------------ outils
def blade(x, y, h, lean, w, n=7, curl=1.):  # brin courbe, base en (x, y)
    q = np.linspace(0, 1, n); cx = x + lean * q ** 1.7 * curl; cy = y - h * q; ww = w * .5 * (1 - q) ** .7; L = np.stack([cx - ww, cy], 1); R = np.stack([cx + ww, cy], 1)
    return np.concatenate([L, R[::-1]]), np.concatenate([np.stack([cx, cy], 1), R[::-1]])
def blades(t, n, c, y=None, h=(10, 22), w=(2.5, 4.5), lean=(-9, 9), lift=1.4, sh=.45, x=None, **k):
    A, B = [], []
    for i in range(n):
        X = t.u(0, S) if x is None else x[0] + (i + t.u(.1, .9)) / n * (x[1] - x[0]); a, b = blade(X, t.u(0, S) if y is None else y + t.u(-1, 1), t.u(*h), t.u(*lean), t.u(*w)); A.append(a); B.append(b)
    t.sheet(t.poly(*A), c, lift, sh=sh, **k); t.ink(t.poly(*B), mul(c, .82), .7, -.5)
def leafs(t, L, a, b, lift=1.6, sh=.5, vein=True, **k):  # feuilles pliées en deux : L = (x, y, angle, longueur, largeur)
    A, B, V = [], [], []
    for x, y, r, l, w in L:
        c, s_ = np.cos(r), np.sin(r); q = lambda u, v: (x + c * u - s_ * v, y + s_ * u + c * v)
        A.append([q(0, 0), q(l * .3, w * .5), q(l * .62, w * .42), q(l, 0)]); B.append([q(0, 0), q(l * .3, -w * .5), q(l * .62, -w * .42), q(l, 0)]); V.append([q(0, 0), q(l * .97, 0)])
    ma, mb = t.poly(*A), t.poly(*B); m = np.maximum(ma, mb); t.sheet(m, a, lift, sh=sh, **k); t.ink(mb * (1 - ma * .5), b, .95); ang = np.array([v[2] for v in L]).mean()
    if vein: v = t.lines(V, 1.); t.ink(v, mul(a, 1.18), .8, .5)
    return m
def scatter(t, n, l, w, margin=None):
    r = []
    for _ in range(n): r.append((t.u(0, S), t.u(0, S), t.u(0, 6.283), t.u(*l), t.u(*w)) if margin is None else (t.u(margin, S - margin), t.u(margin, S - margin), t.u(0, 6.283), t.u(*l), t.u(*w)))
    return r
def petals(x, y, n, r, w, a0=0., inner=0.):  # corolle : moitiés gauche et droite
    A, B = [], []
    for k in range(n):
        a = a0 + k / n * 6.2832; q = lambda u, v: (x + np.cos(a) * u - np.sin(a) * v, y + np.sin(a) * u + np.cos(a) * v); A.append([q(inner, 0), q(r * .55, w), q(r * .92, w * .55), q(r, 0)]); B.append([q(inner, 0), q(r * .55, -w), q(r * .92, -w * .55), q(r, 0)])
    return A, B
def corolla(t, x, y, n, r, w, a, b, heart, a0=0., lift=2., em=None):
    A, B = petals(x, y, n, r, w, a0); t.sheet(t.poly(*A, *B), a, lift, sh=.45, em=em); t.ink(t.poly(*B), b, .95)
    A, B = petals(x, y, n, r * .62, w * .7, a0 + 3.1416 / n); t.sheet(t.poly(*A, *B), mul(a, 1.07), lift * .7, sh=.4, sr=1.2, em=em); t.ink(t.poly(*A), mul(b, 1.08), .9)
    t.sheet(t.disc(x, y, r * .2), heart, 1.4, sh=.45, sr=1., em=em)
def wobble(t, m, k=1.6, lo=3, hi=18):  # bord déchiré
    n1, n2 = t.noise(lo, hi), t.noise(lo, hi); ix = np.clip(xx + n1 * k, 0, S * 9).round().astype(int) % S; iy = np.clip(yy + n2 * k, 0, S - 1).round().astype(int); return m[iy, ix]
def scraps(t, n, cs, r=(3, 8), lift=.9, k=.95):
    for c in cs:
        ps = []
        for _ in range(n):
            x, y, q, a = t.u(0, S), t.u(0, S), t.u(*r), t.u(0, 6.28); v = int(t.u(3, 6)); ps.append([(x + np.cos(a + i / v * 6.283) * q * t.u(.6, 1), y + np.sin(a + i / v * 6.283) * q * t.u(.6, 1)) for i in range(v)])
        t.sheet(t.poly(*ps), c, lift, sh=.35, sr=1.2, k=k)
def cracks(t, n, c, w=1.1, l=(5, 11), step=5., em=None, h=-1.2):
    L = []
    for _ in range(n):
        x, y, a = t.u(0, S), t.u(0, S), t.u(0, 6.28); p = [(x, y)]
        for _ in range(int(t.u(*l))): a += t.u(-.8, .8); x += np.cos(a) * step; y += np.sin(a) * step; p.append((x, y))
        L.append(p)
    m = t.lines(L, w); t.ink(m, c, .9, h)
    if em: t.em = np.maximum(t.em, np.clip(m + blur(m, 1.6) * .6, 0, 1) * em)
    return m
def dome(t, i, e, dx, dy, r=9., k=.8):  # galets bombés
    f = smooth(0, r * .55, e); t.gx += dx / r * k * (1 - f * .6) * f ** .2; t.gy += dy / r * k * (1 - f * .6) * f ** .2
def grain(t, n=.6, amt=7., lo=6, hi=60, beta=.8, vert=False):
    g = t.noise(lo, hi, beta, *((1, 9) if vert else (9, 1))) if False else (blur(t.r.normal(size=(S, S)).astype(np.float32), .5, 14) if vert else blur(t.r.normal(size=(S, S)).astype(np.float32), 14, .5)); g /= g.std() + 1e-9; t.col += (g * amt)[..., None]; t.h += g * .10 * n; return g

# ------------------------------------------------------------------ sols
@mat('grass_top')
def _(t):
    t.col[:] = hexa('#c3cdb0'); t.paper(9, 30)
    for c, n, h in (('#b4c19e', 46, (10, 20)), ('#cdd7bc', 44, (11, 22)), ('#dfe7d1', 40, (11, 23)), ('#eef3e4', 34, (10, 21)), ('#ffffff', 16, (9, 17))): blades(t, n, c, h=h, w=(3, 5.4), lean=(-11, 11), lift=1.1, sh=.40)
    t.relief = .8
@mat('dirt')
def dirt(t):
    t.col[:] = hexa('#a5764c'); t.crumple(13, .34, 13, 9); t.crumple(60, .16, 6, 4); scraps(t, 9, ('#8d623d', '#b98a5e', '#c9a074'), (2.5, 6.5)); scraps(t, 4, ('#dcc19b', '#6f4a2d'), (1.5, 3.4)); t.paper(6, 90)
def fringe(t, h0, h1, step, y=0):  # bande frangée
    ps = [[(0, -4), (S, -4), (S, h0), (0, h0)]]; x = 0
    while x < S: w = step * t.u(.75, 1.3); ps.append([(x - .6, h0 - 1), (x + w + .6, h0 - 1), (x + w * .5 + t.u(-2, 2), h0 + t.u(h1 * .45, h1))]); x += w
    return t.poly(*ps, wrap=False) if False else np.maximum(t.poly(*[p for p in ps[1:]]), t.rect(0, 0, S, h0, wrap=False)) * (yy < 100)
@mat('grass_side')
def _(t):
    dirt(t); t.a[:] = .5
    for c, a, b in (('#a9b792', 20, 25), ('#c6d1b2', 15, 21), ('#e3ead6', 10, 17), ('#fbfdf4', 5, 11)): m = fringe(t, a, b, 9); t.sheet(m, c, 1.5, sh=.5, sr=2., so=(.6, 2.4)); t.a[m > .5] = 1.
    g = (yy < 34) * (t.a > .9); t.col += (t.noise(12, 60, .4) * 5 * g)[..., None]; t.a = np.where(t.a > .75, 1., .5).astype(np.float32); t.keep = 0
@mat('farmland')
def _(t):
    dirt(t)
    for y in range(0, S, 32): t.gy += np.where((yy >= y) & (yy < y + 32), np.cos((yy - y) / 32 * 2 * np.pi) * .95, 0); t.ink(smooth(9, 0, np.abs((yy - y - 0) % 128 - 0)) + smooth(119, 128, (yy - y) % 128), '#5d3d25', .75)
    t.paper(5, 60)
@mat('path')
def _(t):
    t.col[:] = hexa('#c9a878'); t.paper(6, 40); i, e, dx, dy, n = t.cells(15, 1.25, 1, .7, .9); v = t.r.uniform(-1, 1, n)[i]; m = smooth(1.4, 2.6, e); t.sheet(m, np.ones((S, S, 3), np.float32) * hexa('#d8bb8c') + (v * 11)[..., None], 1.6, sh=.4); t.ink(1 - m, '#a98555', .55); a = t.r.uniform(-.16, .16, (n, 2))[i]; t.gx += a[..., 0] * m; t.gy += a[..., 1] * m; t.paper(6, 80)
@mat('sand')
def _(t):
    t.col[:] = hexa('#e4cd99'); w = t.noise(1, 4, 1.4) * 2.6; ph = (yy + w + 3 * np.sin(xx / S * 6.2832)) / 16 * 2 * np.pi; s = np.sin(ph); t.gy += np.cos(ph) * .42 * (1 - s * .35); t.col += (s * 5)[..., None]; g = t.r.normal(size=(S, S)).astype(np.float32); t.col += (g * 5.5)[..., None]; t.h += g * .09; t.ink((t.r.uniform(size=(S, S)) > .986) * 1., '#fff6d6', .8); t.ink((t.r.uniform(size=(S, S)) > .988) * 1., '#b48f52', .7); t.gl += (t.r.uniform(size=(S, S)) > .99) * .6
@mat('mud')
def _(t):
    t.col[:] = hexa('#4a4a56'); n = t.noise(1, 7, 1.2); t.h += n * 1.6; p = smooth(.35, .9, -n); t.ink(p, '#33333f', .8); t.gl += p * .75; t.crumple(9, .12, 5, 5, 1 - p); t.paper(4.5, 50)
@mat('clay')
def _(t):
    t.col[:] = hexa('#8fa3b8'); w = t.noise(1, 3, 1.5) * 7; q = np.sin((yy + w) / S * 2 * np.pi * 5); t.gy += np.cos((yy + w) / S * 2 * np.pi * 5) * .2; t.col += (q * 6)[..., None]; t.gl[:] = .26; t.crumple(6, .1, 5, 8); t.paper(4, 40)
@mat('snow')
def snow(t):
    t.col[:] = hexa('#f4f7fb'); n = t.noise(1, 6, 1.5); t.h += n * 1.5; t.col += (n * 1.6)[..., None] * np.array([1.4, 1.1, .6], np.float32); g = t.r.normal(size=(S, S)).astype(np.float32); t.h += g * .07; t.col += (g * 1.6)[..., None]; t.crumple(7, .09, 2.4, 3); t.gl += (t.r.uniform(size=(S, S)) > .985) * .85
@mat('snow_side')
def _(t): snow(t)
@mat('moss')
def _(t):
    t.col[:] = hexa('#5f8848'); t.paper(9, 40)
    for k in range(9): a = mix('#5f8a46', '#a9d28c', k / 8) ; leafs(t, scatter(t, 44 - k * 3, (6, 11), (5, 8)), a, a * .87, .8, .42, vein=False)
# ------------------------------------------------------------------ pierres
def rock(t, c, big=8, s=.42, tone=15, small=46, edge=11, sx=1., sy=1.):
    t.col[:] = hexa(c); t.crumple(big, s, tone, edge, sx=sx, sy=sy); t.crumple(small, s * .33, tone * .35, edge * .45, sx=sx, sy=sy); t.paper(4.5, 50); return t
@mat('stone')
def stone(t): rock(t, '#9a9ca6'); cracks(t, 4, '#6b6d78', 1.1)
@mat('redrock')
def redrock(t): rock(t, '#c96f4b', 8, .42, 15, 40, 11, 1.7, .8); cracks(t, 3, '#8d4329', 1.1)
@mat('ancient')
def ancient(t): rock(t, '#b7ab8e', 6, .22, 9, 40, 7); m = t.rect(0, 0, S, 3) + t.rect(0, 0, 3, S); t.ink(m, '#8f8367', .7, -1.4); q = t.rect(12, 12, 116, 116) - t.rect(15, 15, 113, 113); t.ink(q, '#94886b', .55, -1.); cracks(t, 3, '#857a5e', 1.1); n = smooth(.9, 1.7, t.noise(2, 12, 1.2)); t.ink(n, '#8da070', .55, .5)
@mat('env_stone')
def _(t): rock(t, '#4b3d72', 8, .5, 15, 40, 13); cracks(t, 5, '#8b6be0', 1., em=.42)
@mat('foldstone')
def _(t):
    t.col[:] = hexa('#3a3560'); q = 32
    for j in range(4):
        for i in range(4):
            x, y = i * q, j * q; f = 1 if (i + j) % 2 else -1; A = [(x, y), (x + q, y), (x + q, y + q)] if f > 0 else [(x + q, y), (x + q, y + q), (x, y + q)]; m = t.poly(A) ; b = t.rect(x, y, x + q, y + q); a = t.u(0, 6.28); g = t.u(.2, .5); t.gx += (m * np.cos(a) - (b - m) * np.cos(a)) * g; t.gy += (m * np.sin(a) - (b - m) * np.sin(a)) * g; t.col += ((m - b * .5) * t.u(-16, 20))[..., None]
    L = [[(k * q, 0), (k * q, S)] for k in range(4)] + [[(0, k * q), (S, k * q)] for k in range(4)]; d = []
    for j in range(4):
        for i in range(4): x, y = i * q, j * q; d.append([(x, y), (x + q, y + q)] if (i + j) % 2 else [(x + q, y), (x, y + q)])
    t.ink(t.lines(L, 1.), '#241f45', .8, -1); m = t.lines(d, 1.5); t.sheet(m, '#d9a441', .9, sh=.3, sr=1.2, gl=.95, rim=10); t.em = np.maximum(t.em, m * .16); t.paper(4, 40)
@mat('redband')
def _(t):
    t.col[:] = hexa('#e2a06c'); t.paper(5, 40)
    for y, h, c in ((6, 17, '#d58b5b'), (31, 14, '#c96f4c'), (50, 8, '#eab98a'), (66, 24, '#c9643f'), (98, 9, '#a9553a'), (112, 10, '#dd9767')): m = wobble(t, t.rect(0, y, S, y + h, wrap=False), 1.5); t.sheet(m, c, 1.3, sh=.45, sr=1.6)
    t.crumple(9, .16, 7, 6, sx=2.2, sy=.7); t.paper(4, 60)
@mat('bedrock')
def _(t): rock(t, '#2d2b36', 12, .75, 15, 60, 16); cracks(t, 5, '#121118', 1.6)
def pebbles(t, n, base, joint, r=11., jit=.75, amp=16, gl=.12):
    i, e, dx, dy, c = t.cells(n, 1.15, 1, jit, .7); m = smooth(1.2, 2.8, e); v = t.r.uniform(-1, 1, c)[i]; h = t.r.uniform(-1, 1, (c, 3))[i] * 4; t.col[:] = hexa(joint); t.paper(4, 20); t.sheet(m, np.ones((S, S, 3), np.float32) * hexa(base) + (v * amp)[..., None] + h, 2.4, sh=.5, sr=2., gl=gl); dome(t, i, e, dx, dy, r, .62); return m
@mat('cobble')
def cobble(t): m = pebbles(t, 13, '#8f919b', '#55565f', 15); t.crumple(40, .12, 5, 5, m); t.paper(5, 60)
def bricks(t, a, b, joint, h, w, amp=9, cr=10, gap=2.2, em=None, lift=2.4):
    t.col[:] = hexa(joint); t.paper(5, 30)
    if em: t.em[:] = em
    for r in range(S // h):
        for c in range(S // w):
            x = c * w + (r % 2) * w // 2; y = r * h; j = [t.u(-.5, .5) for _ in range(8)]; g = gap * .5; m = t.poly([(x + g + j[0], y + g + j[1]), (x + w - g + j[2], y + g + j[3]), (x + w - g + j[4], y + h - g + j[5]), (x + g + j[6], y + h - g + j[7])]); k = t.u(); t.sheet(m, mix(a, b, k) + t.u(-amp, amp), lift, sh=.5, sr=1.5); gx, gy = t.u(-.09, .09), t.u(-.09, .09); t.gx += m * gx; t.gy += m * gy
    t.crumple(30, .10, cr * .5, cr * .45, smooth(.5, 1.5, t.h)); t.paper(5, 80)
@mat('bricks')
def _(t): bricks(t, '#c96b4d', '#b0573c', '#e3cdb6', 32, 64)
@mat('stonebricks')
def _(t): bricks(t, '#aeb0b9', '#9a9da8', '#6b6c76', 64, 64, 6, 12, 2.8)
@mat('env_bricks')
def _(t): bricks(t, '#5f4d92', '#4e3f7a', '#a58cf0', 32, 64, em=.35)
@mat('sandstone')
def _(t):
    t.col[:] = hexa('#d9ba80'); t.paper(4, 20); y = 0; H = [16, 11, 21, 9, 18, 13, 22, 18]; C = ['#ecd5a2', '#d8b87d', '#e3c78f', '#c9a568', '#e6cc96', '#d4b377', '#dfc288', '#cfac6f']
    for h, c in zip(H, C): m = wobble(t, t.rect(0, y, S, y + h, wrap=False), 1.1); t.sheet(m, c, 1.3, sh=.42, sr=1.3, so=(.3, 1.4)); y += h
    t.crumple(8, .10, 5, 6, sx=2, sy=.8); t.paper(4.5, 90)
@mat('sandstone_top')
def _(t): t.col[:] = hexa('#e7cf9b'); t.crumple(6, .12, 6, 8); scraps(t, 7, ('#dcc08a', '#f0dcb0'), (4, 10), .5); t.paper(6, 110)
@mat('ice')
def _(t): t.col[:] = hexa('#bfe3f2'); t.crumple(9, .24, 10, 26); m = cracks(t, 6, '#ffffff', 1.2, (6, 14), 6, h=-.5); t.gl[:] = .92; t.a[:] = .804; t.paper(1.5, 8)
# ------------------------------------------------------------------ bois
W = dict(oak=('#8a6440', '#4d3420', '#d9b27c', '#cb9d63'), cherry=('#8d4b4a', '#4f2428', '#eabfae', '#dd9f8e'), pine=('#5b5a68', '#33333f', '#b9b4bd', '#97a0b4'), maple=('#c9b39a', '#77603f', '#ecd6ae', '#e0b56e'))
def bark(t, k):
    c, d, _, _ = W[k]; t.col[:] = hexa(d); t.paper(5, 20)
    if k == 'cherry':
        t.col[:] = hexa(c); t.gx += np.sin(xx / S * 2 * np.pi * 4) * .16; t.crumple(9, .12, 6, 6, sx=2.4, sy=.6)
        for n, w, q in ((9, 3.2, '#5e2f33'), (11, 1.7, '#6d3839')):
            ps = []
            for _ in range(n): x, y, l = t.u(0, S), t.u(0, S), t.u(9, 26); ps.append([(x, y), (x + l * .3, y - w * .5), (x + l * .8, y - w * .4), (x + l, y + .3), (x + l * .6, y + w * .5), (x + l * .2, y + w * .4)])
            t.sheet(t.poly(*ps), q, -1.2, sh=.2); 
        t.ink(t.lines([[(t.u(0, S), y), (t.u(0, S) , y + t.u(-1, 1))] for y in [t.u(0, S) for _ in range(5)]], .8), '#b06a66', .5, .4)
    else:
        n, sx, sy, r = dict(oak=(17, .42, 2.2, 8), pine=(26, .62, 1.25, 8), maple=(11, .34, 2.8, 8))[k]; i, e, dx, dy, m_ = t.cells(n, sx, sy, .85, 1.); m = smooth(.35, 1.5, e * 1.0); v = t.r.uniform(-1, 1, m_)[i]; t.sheet(m, np.ones((S, S, 3), np.float32) * hexa(c) + (v * 11)[..., None], 2.6, sh=.55, sr=1.7); t.gx += np.clip(dx / (r * 1.2), -1, 1) * .5 * m; t.gx += (t.r.uniform(-.2, .2, m_))[i] * m; t.gy += (t.r.uniform(-.2, .2, m_))[i] * m
    grain(t, .8, 5.5, vert=True); t.paper(4, 40)
def ringtop(t, k, inner=None, dark=None, brk=None, glow=None):  # rouleau de papier vu par la tranche
    c, d, a, _ = W[k] if k else (brk, dark, inner, None); a = inner or a; d = dark or d; t.col[:] = hexa(a); t.paper(4, 20); X, Y = xx - 63.5, yy - 63.5; wob = t.noise(1, 5, 1.4) * 1.6; r = np.maximum(np.hypot(X, Y), np.maximum(np.abs(X), np.abs(Y)) * 1.0 * smooth(30, 62, np.maximum(np.abs(X), np.abs(Y))) + np.hypot(X, Y) * (1 - smooth(30, 62, np.maximum(np.abs(X), np.abs(Y))))) + wob; th = np.arctan2(Y, X) / 6.2832; pas = 6.; q = (r / pas - th) % 1; ln = smooth(.20, .04, np.abs(q - .5) * 1.0 if False else np.minimum(q, 1 - q)); t.ink(ln, d, .62, -1.1); lay = np.floor(r / pas - th); v = t.r.uniform(-1, 1, 40)[np.clip(lay.astype(int) + 4, 0, 39)]; t.col += (v * 7)[..., None]; g = (q - .5); R = np.maximum(np.hypot(X, Y), 1); t.gx += X / R * g * .55; t.gy += Y / R * g * .55
    if glow: t.em += ln * smooth(60, 10, r) * glow
    m = 1 - t.rect(7, 7, 121, 121, wrap=False); t.sheet(wobble(t, m, 1.), brk or c, 1.6, sh=.5, sr=1.8); t.ink(t.disc(63.5, 63.5, 3), d, .7, -1.4); t.paper(4, 40)
def planks(t, k, joint=None, c=None):
    p, d = (c, joint) if c else (W[k][3], W[k][1]); t.col[:] = mul(d, .8); order = t.r.permutation(4)
    for r in range(4):
        y = r * 32; cut = [18, 82, 50, 110][order[r]]
        for a, b in ((cut, cut + S),):
            v = t.u(-9, 9); m = t.rect(a + .8, y + .9, b - .8, y + 31.1); t.sheet(m, hexa(p) + v, 2.2, sh=.5, sr=1.2); t.gy += m * (t.u(-.07, .07) + (yy - y - 16) / 16 * .07)
            for x in (a + 5, b - 5): n = t.disc(x, y + 9, 1.5) + t.disc(x, y + 23, 1.5); t.ink(n, mul(d, 1.05), .85, -.9)
    g = grain(t, 1., 5.5); L = []
    for _ in range(9): x, y, l = t.u(0, S), t.u(0, S), t.u(14, 40); q = np.linspace(0, 1, 7); L.append([(x + l * i, y + np.sin(i * 3.1) * 1.4) for i in q])
    t.ink(t.lines(L, .8), d, .35, -.4)
    for _ in range(2):
        x, y = t.u(10, 118), int(t.u(0, 4)) * 32 + t.u(11, 21); 
        for r in (6.4, 4.2, 2.2): t.ink(np.clip(t.disc(x, y, r * 1.55, r * .8) - t.disc(x, y, r * 1.55 - 1.2, r * .8 - .9), 0, 1), d, .42, -.4)
        t.ink(t.disc(x, y, 2, 1.1), d, .6)
    t.paper(3, 40)
for _k in W:
    P['log_' + _k] = (lambda k: lambda t: bark(t, k))(_k); P['log_' + _k + '_top'] = (lambda k: lambda t: ringtop(t, k))(_k); P['planks_' + _k] = (lambda k: lambda t: planks(t, k))(_k)
@mat('bamboo_block')
def _(t):
    t.col[:] = hexa('#6f8040')
    for k in range(8):
        x = k * 16; m = t.rect(x + .7, 0, x + 15.3, S); t.sheet(m, hexa(('#c5cf7c', '#b8c46c', '#cfd98a')[k % 3]), 2, sh=.5, sr=1.4, gl=.38); t.gx += m * (xx - x - 7.5) / 8 * .85; y = (k * 53) % 100 + 12; n = t.rect(x + .5, y, x + 15.5, y + 3.4); t.sheet(n, '#93a352', 1.2, sh=.5, sr=1.2); 
    grain(t, .5, 4, vert=True)
    for y in (57, 66): t.sheet(t.rect(0, y, S, y + 7), '#a4744a', 2, sh=.6, sr=2.2); t.ink(t.lines([[(x, y), (x + 5, y + 7)] for x in range(0, S, 6)], 1.1), '#6e4a2c', .75, -.6)
    t.paper(3, 30)
# ------------------------------------------------------------------ feuillages
def holes(t, n, r=(2.5, 5)):
    ps = []
    for _ in range(n): x, y, q = t.u(0, S), t.u(0, S), t.u(*r); a = t.u(0, 6.28); ps.append([(x + np.cos(a + i * 1.57) * q * t.u(.6, 1.1), y + np.sin(a + i * 1.57) * q * t.u(.6, 1.1)) for i in range(4)])
    m = t.poly(*ps); t.a *= 1 - (m > .5); t.a = (t.a > .5).astype(np.float32)
@mat('leaves_oak')
def _(t):
    t.col[:] = hexa('#3f652a'); holes(t, 20, (3, 6))
    for k in range(9): a = mix('#4c7634', '#a8d67c', k / 8); leafs(t, scatter(t, 25 - k, (14, 22), (9, 14)), a, a * .85, 1.3, .5)
    t.paper(3, 20)
@mat('leaves_cherry')
def _(t):
    t.col[:] = hexa('#c9718e'); t.paper(6, 40); holes(t, 20, (3, 6))
    leafs(t, scatter(t, 24, (12, 17), (7, 11)), '#b5607c', '#a04f6b', 1.4, .4); leafs(t, scatter(t, 24, (12, 17), (7, 11)), '#d27f9a', '#bd6b87', 1.4, .4)
    for a, b, h, n, r in (('#e58fab', '#d67896', '#c94f72', 20, 12.5), ('#f3aec3', '#e796b0', '#d4587c', 20, 13), ('#fbcbd9', '#f2b3c7', '#e0688a', 16, 12.5), ('#fff0f4', '#fbd5e0', '#f0c44a', 8, 11.5)):
        for _ in range(n): corolla(t, t.u(0, S), t.u(0, S), 5, r * t.u(.85, 1.1), r * .42, a, b, h, t.u(0, 6), 1.5)
@mat('leaves_pine')
def _(t):
    t.col[:] = hexa('#234b47'); holes(t, 20, (3, 6))
    for c, n in (('#28544f', 18), ('#2f625b', 18), ('#3a726a', 18), ('#47867c', 16), ('#579a8d', 13), ('#74b3a5', 9)):
        ps = []
        for _ in range(n):
            x, y, a = t.u(0, S), t.u(0, S), t.u(.6, 2.5)
            for k in range(9): q = a + (k - 4) * .23; l = t.u(17, 23) * (1 - abs(k - 4) * .06); ps.append([(x - np.sin(q) * 1.25, y + np.cos(q) * 1.25), (x + np.cos(q) * l, y + np.sin(q) * l), (x + np.sin(q) * 1.25, y - np.cos(q) * 1.25)])
        t.sheet(t.poly(*ps), c, 1.6, sh=.5, sr=1.5)
@mat('leaves_maple')
def _(t):
    t.col[:] = hexa('#7f2e18'); t.paper(5, 30); holes(t, 20, (3, 6))
    def star(x, y, a, r):
        A, B = [], []
        for d, l in ((0, 1), (.85, .82), (-.85, .82), (1.75, .55), (-1.75, .55)): q = a + d; f = lambda u, v: (x + np.cos(q) * u - np.sin(q) * v, y + np.sin(q) * u + np.cos(q) * v); A.append([f(-1, 0), f(r * l * .45, r * .21), f(r * l, 0)]); B.append([f(-1, 0), f(r * l * .45, -r * .21), f(r * l, 0)])
        return A, B, [[(x, y), (x - np.cos(a) * r * .55, y - np.sin(a) * r * .55)]]
    for a, b, n, r in (('#93371d', '#822e17', 20, 16), ('#ad4224', '#99371d', 20, 16), ('#c9532b', '#b54622', 20, 16), ('#dd6b35', '#c85a2a', 18, 16), ('#e97f3b', '#d66d2e', 15, 16), ('#f0984a', '#df8338', 11, 15), ('#f8bb60', '#eaa148', 7, 14)):
        A, B, V = [], [], []
        for _ in range(n): x, y, z = star(t.u(0, S), t.u(0, S), t.u(0, 6.28), r * t.u(.85, 1.15)); A += x; B += y; V += z
        m = t.poly(*A, *B); v = t.lines(V, 1.2); t.sheet(np.maximum(m, v), a, 1.8, sh=.5); t.ink(t.poly(*B), b, .95)
@mat('env_leaves')
def _(t):
    t.col[:] = hexa('#2d1a68'); holes(t, 20, (3, 6))
    for a, b, n, e in (('#3f2788', '#352075', 32, .05), ('#4f32a6', '#422990', 32, .08), ('#6440c4', '#5535ac', 32, .12), ('#7d55e2', '#6a45ca', 28, .18), ('#a07aff', '#8860ea', 24, .35), ('#5cf0e0', '#3cc8c0', 9, .95)): leafs(t, scatter(t, n, (14, 24), (6, 10)), a, b, 1.9, .5, em=e)
def scribble(t, n, w, c, l=60, r=(4, 9), a=.8):
    L = []
    for _ in range(n):
        x, y, q, R, p = t.u(0, S), t.u(0, S), 0., t.u(*r), []
        for j in range(l): q += .5; p.append((x + np.cos(q) * (R + j * .10) + j * .12, y + np.sin(q) * (R * .8 + j * .08)))
        L.append(p)
    t.ink(t.lines(L, w), c, a)
@mat('sk_leaves')
def _(t):
    t.col[:] = hexa('#f7f4ec'); holes(t, 20, (3, 6)); t.paper(3, 20)
    for c, w, n in (('#c9c7c6', 1.6, 26), ('#a9a8ac', 1.2, 22), ('#83828a', 1.1, 18), ('#55555f', 1.2, 11)): scribble(t, n, w, c, 44, (5, 12), .85)
# ------------------------------------------------------------------ minerais
def gems(t, pts, cs, r=(9, 14), gl=.8, em=None):  # éclats facettés
    for x, y in pts:
        R, a0, n = t.u(*r), t.u(0, 6.28), int(t.u(5, 8)); ex = t.u(.72, 1.); q = [(x + np.cos(a0 + i / n * 6.283) * R * t.u(.75, 1.05), y + np.sin(a0 + i / n * 6.283) * R * ex * t.u(.75, 1.05)) for i in range(n)]; cx, cy = x + t.u(-2, 2), y + t.u(-3, 1); t.sheet(t.poly(q), cs[1], 2.6, sh=.65, sr=2.2, gl=gl, em=em)
        for i in range(n):
            a, b = q[i], q[(i + 1) % n]; m = t.poly([a, b, (cx, cy)]); mx, my = (a[0] + b[0]) / 2 - cx, (a[1] + b[1]) / 2 - cy; l = np.hypot(mx, my) or 1; k = (-mx / l * .5 - my / l * .85) * .5 + .5; t.ink(m, mix(cs[1], cs[0], k) if k < .8 else mix(cs[0], '#ffffff', (k - .8) * 2.4), .95); t.gx += m * mx / l * -.75 * -1; t.gy += m * my / l * .75
PT = [(32, 30), (93, 24), (62, 72), (24, 99), (101, 95)]
def ore(name, cs, gl, em=None, base=stone):
    def f(t): base(t); gems(t, [(x + t.u(-4, 4), y + t.u(-4, 4)) for x, y in PT], cs, gl=gl, em=em); gems(t, [(x + 15 * t.pick((-1, 1)), y + t.u(-6, 12)) for x, y in PT], cs, (3.5, 6), gl=gl, em=em)
    P[name] = f
ore('ore_graphite', ('#5d5d6b', '#23232c'), .55); ore('ore_iron', ('#f0c3a2', '#b87a55'), .6); ore('ore_gold', ('#ffe07a', '#d9981f'), .95, .10); ore('ore_jade', ('#7df0b8', '#1f9a66'), .85, .14)
@mat('sk_stone')
def sk_stone(t):
    t.col[:] = hexa('#e4e0d5'); t.paper(3, 30); i, e, _, _, n = t.cells(7, 1, 1, .95); a = t.r.uniform(-1, 1, n)[i]
    for k, s in ((1, 1), (2, -1)): z = (xx * s + yy) % 6.4 if k == 1 else (xx * s + yy + 200) % 6.4; ln = smooth(1.3, .5, np.abs(z - 3.2)) * (np.abs(t.noise(8, 40, .5)) * .3 + .7); t.ink(ln * (a > (-.3 if k == 1 else .35)), '#6b6a72', .5)
    t.ink(smooth(1.0, .3, e), '#55555f', .8, -.5); t.gx += t.r.uniform(-.18, .18, n)[i]; t.gy += t.r.uniform(-.18, .18, n)[i]
@mat('ore_pigment')
def _(t):
    sk_stone(t)
    for (x, y), (a, b) in zip(PT, (('#ff8a80', '#e03a3a'), ('#ffdb70', '#f0a31e'), ('#7ad0ff', '#1f94e6'), ('#90ea98', '#33b344'), ('#dca0ff', '#9d45e0'))): gems(t, [(x, y)], (a, b), (11, 15), gl=.5, em=.28); gems(t, [(x + 14, y + 10)], (a, b), (3.5, 5.5), gl=.5, em=.28)
# ------------------------------------------------------------------ plantes (fond transparent)
@mat('tallgrass')
def _(t):
    for c, n, h in (('#a9b98f', 13, (60, 112)), ('#c3d0ab', 13, (50, 104)), ('#dbe5c9', 12, (40, 92)), ('#f3f8e8', 9, (28, 70))): blades(t, n, c, y=S + 2, h=h, w=(6, 9.5), lean=(-26, 26), x=(6, 122), lift=1.3, sh=.4)
def stem(t, y, c='#5e9450', d='#4a7a3f', x=64, w=5.5, lv=True):
    t.sheet(t.poly([(x - w / 2, S + 2), (x + w / 2, S + 2), (x + w * .35, y), (x - w * .35, y)]), c, 1.4, sh=.2); t.ink(t.rect(x, y, x + w / 2, S), d, .7)
    if lv: leafs(t, [(x + 1, 116, -.75, 42, 15), (x - 1, 121, -2.45, 38, 14), (x, 96, -2.2, 24, 9)], mul(c, 1.18), d, 1.6, .35)
def flower(n, a, b, heart, y, k, r, w, em=None):
    def f(t): stem(t, y); corolla(t, 64, y, k, r, w, a, b, heart, .3, 2.2, em)
    P[n] = f
flower('flower_red', '#ef5a47', '#cb3b31', '#2f2530', 46, 6, 35, 15); flower('flower_white', '#ffffff', '#dbe1f0', '#f2c14e', 42, 6, 36, 13)
@mat('flower_blue')
def _(t):
    stem(t, 46); 
    for d, a, b, r, w in ((2.4, '#5b79e4', '#4259c0', 30, 13), (.75, '#5b79e4', '#4259c0', 30, 13), (-1.57, '#7d99f8', '#6079e0', 34, 13), (-2.5, '#93abff', '#728ced', 32, 11), (-.64, '#93abff', '#728ced', 32, 11)): leafs(t, [(64, 46, d, r + 4, w * 2)], a, b, 2, .45)
    t.sheet(t.poly([(61, 46), (67, 46), (64, 62)]), '#f7cf55', 1, sh=.3); t.sheet(t.disc(64, 45, 4), '#fbe08a', 1, sh=.3)
@mat('env_plant')
def _(t):
    stem(t, 50, '#5a4aa0', '#43367e'); corolla(t, 64, 48, 7, 36, 12, '#74f5e6', '#39b7c9', '#fff6c8', .2, 2.2, .5)
    for x, y in ((28, 74), (98, 80)): t.ink(t.line([(64, 100), ((x + 64) / 2, y + 10), (x, y)], 2.4), '#5a4aa0'); t.a = np.maximum(t.a, t.line([(64, 100), ((x + 64) / 2, y + 10), (x, y)], 2.4)); corolla(t, x, y, 5, 14, 5, '#a8fff4', '#4fd0d8', '#ffffff', .5, 1.5, .55)
@mat('sk_flower')
def _(t):
    t.keep = 0; L = [[(64, 126), (61, 100), (60, 58)], [(65, 126), (63, 100), (61, 58)], [(62, 104), (78, 90), (90, 86), (80, 98), (62, 106)], [(61, 112), (44, 100), (34, 98), (46, 108), (61, 113)]]
    for k in range(5): a = k / 5 * 6.283 - 1.57; q = np.linspace(0, 12.4, 34); L.append([(60 + np.cos(a) * 22 + np.cos(z) * (11 + z * .15), 46 + np.sin(a) * 22 + np.sin(z) * (10 + z * .12)) for z in q])
    L.append([(60 + np.cos(z) * z * .55, 46 + np.sin(z) * z * .55) for z in np.linspace(0, 16, 50)]); pap = np.zeros((S, S), np.float32)
    for k in range(5): a = k / 5 * 6.283 - 1.57; pap = np.maximum(pap, t.disc(60 + np.cos(a) * 22, 46 + np.sin(a) * 22, 14))
    t.sheet(np.maximum(np.maximum(pap, t.disc(60, 46, 14)), np.maximum(t.line(L[0], 7), t.poly(L[2], L[3]))), '#f7f4ec', 1, sh=0, rim=0); t.sheet(t.lines(L, 2.2), '#4b4b55', .3, sh=0, rim=0)
@mat('mushroom')
def _(t):
    for x, y, k in ((40, 128, .62), (74, 128, 1.)):
        t.sheet(t.poly([(x - 13 * k, y + 2), (x + 13 * k, y + 2), (x + 8 * k, y - 52 * k), (x - 8 * k, y - 52 * k)]), '#efe3cf', 1.5, sh=.3); t.ink(t.poly([(x + 1, y), (x + 13 * k, y), (x + 8 * k, y - 52 * k), (x + 1, y - 52 * k)]), '#d6c5a8', .8); C = [(x - 44 * k, y - 44 * k), (x - 34 * k, y - 66 * k), (x - 16 * k, y - 84 * k), (x, y - 92 * k), (x + 17 * k, y - 84 * k), (x + 34 * k, y - 66 * k), (x + 44 * k, y - 44 * k)]
        t.sheet(t.poly(C + [(x, y - 36 * k)]), '#c9563f', 2.6, sh=.5)
        for i, c in enumerate(('#e27358', '#d8644a', '#e98468', '#cb573f', '#b84a35', '#9f3c2b')): t.ink(t.poly([C[i], C[i + 1], (x, y - 40 * k)]), c, .95)
        for a, b, r in ((-20, 60, 5.5), (4, 74, 4.5), (22, 57, 5), (-2, 52, 3.6)): t.sheet(t.disc(x + a * k, y - b * k, r * k, r * k * .8), '#fff8ec', 1.3, sh=.35)
@mat('reed')
def _(t):
    for c, n in (('#7d9242', 7), ('#97ab50', 7), ('#b9c96f', 5)): blades(t, n, c, y=S + 2, h=(96, 126), w=(6, 9), lean=(-15, 15), x=(18, 112), lift=1.4, sh=.4)
    for x, y in ((46, 14), (82, 28), (66, 6)): m = t.line([(x, y - 6), (x, y + 60)], 2.6); t.sheet(m, '#8ea34c', 1, sh=.25); t.sheet(t.poly([(x - 5, y + 4), (x, y), (x + 5, y + 4), (x + 5, y + 30), (x, y + 34), (x - 5, y + 30)]), '#8a5a35', 2, sh=.4); t.ink(t.rect(x + 1, y + 3, x + 5, y + 31), '#6d4426', .8)
@mat('bamboo')
def _(t):
    for x, w, c in ((78, 13, '#7fae4d'), (54, 18, '#93c45e')):
        m = t.rect(x - w / 2, 0, x + w / 2, S); t.sheet(m, c, 2, sh=.4, gl=.45); t.gx += m * (xx - x) / (w * .5) * .7; t.ink(t.rect(x - w / 2, 0, x - w / 2 + 3, S), mul(c, 1.25), .8)
        for y in ((30, 94) if w > 14 else (62, 126)): t.sheet(t.poly([(x - w / 2 - 2, y), (x + w / 2 + 2, y), (x + w / 2 + 1, y + 6), (x - w / 2 - 1, y + 6)]), mul(c, .78), 1.4, sh=.45); t.ink(t.rect(x - w / 2 - 1, y + 1, x + w / 2 + 1, y + 2.6), mul(c, 1.2), .8)
    leafs(t, [(86, 60, -.5, 40, 12), (85, 62, .15, 36, 11), (45, 30, -2.6, 40, 12), (46, 32, 2.9, 38, 11), (62, 92, -.35, 42, 12)], '#8cc058', '#6d9f42', 1.8, .4)
def bush(t, b):
    m = t.lines([[(64, 130), (50, 90), (40, 66)], [(64, 130), (74, 86), (88, 60)], [(64, 130), (62, 70)]], 4); t.sheet(m, '#6b4a30', 1, sh=0)
    for a, c, n in (('#3f7035', '#35602c', 22), ('#558f45', '#477d39', 24), ('#6fae57', '#5e9a49', 22), ('#8ac56f', '#77b15d', 12)):
        L = []
        for _ in range(n): q, r = t.u(0, 6.28), np.sqrt(t.u(0, 1)); x, y = 64 + np.cos(q) * r * 46, 78 + np.sin(q) * r * 38; L.append((x, y, t.u(0, 6.28), t.u(16, 24), t.u(10, 14)))
        leafs(t, L, a, c, 1.7, .5)
    if b:
        for x, y in ((38, 66), (60, 52), (86, 64), (48, 92), (74, 88), (96, 90), (66, 110), (30, 90)): x += t.u(-3, 3); t.sheet(t.disc(x, y, 7.5), '#d92f49', 2.4, sh=.55, gl=.6); t.ink(t.poly([(x - 7, y + 2), (x + 7, y + 2), (x, y + 8)]), '#a51f38', .8); t.ink(t.poly([(x - 4, y - 5), (x + 1, y - 5), (x - 3, y)]), '#ff9aa8', .95)
P['berrybush'] = lambda t: bush(t, 1); P['berrybush0'] = lambda t: bush(t, 0)
def wheat(i):
    def f(t):
        h, c = ((44, '#8fbf5a'), (82, '#a9c25a'), (104, '#dfb550'))[i]
        for k in (.8, 1., 1.16): blades(t, 11, mul(c, k), y=S + 2, h=(h * .75, h * 1.05), w=(4, 6), lean=(-9, 9), x=(5, 123), lift=1.3, sh=.4)
        if i == 2:
            for k in range(11):
                x, y = 8 + k * 11.2 + t.u(-2, 2), t.u(14, 34); L = []
                for j in range(5): L += [(x, y + j * 6 + 7, -1.57 - .6, 11, 6), (x, y + j * 6 + 7, -1.57 + .6, 11, 6)]
                leafs(t, L, '#f8df8c', '#e3b548', 1.3, .4, vein=False); t.sheet(t.lines([[(x, y + 4), (x - 5, y - 12)], [(x, y + 4), (x, y - 14)], [(x, y + 4), (x + 5, y - 12)]], 1.2), '#f8df8c', .5, sh=0)
    return f
for _i in range(3): P['wheat%d' % _i] = wheat(_i)
def branch(t, x, y, a, l, w, d, out):
    x1, y1 = x + np.cos(a) * l, y + np.sin(a) * l; q = np.array([-np.sin(a), np.cos(a)]); out.append([(x - q[0] * w, y - q[1] * w), (x1 - q[0] * w * .7, y1 - q[1] * w * .7), (x1 + np.cos(a) * w * .8, y1 + np.sin(a) * w * .8), (x1 + q[0] * w * .7, y1 + q[1] * w * .7), (x + q[0] * w, y + q[1] * w)])
    if d: 
        for s in (-1, 1): branch(t, x1, y1, a + s * t.u(.3, .62), l * t.u(.62, .8), w * .74, d - 1, out)
@mat('coral_red')
def _(t):
    for c, x, a in (('#d94f55', 48, -1.8), ('#ff7470', 76, -1.35), ('#ff9d8e', 62, -1.57)): o = []; branch(t, x, 132, a, 38, 7, 3, o); m = t.poly(*o); t.sheet(m, c, 2, sh=.45, em=.18); 
    p = [(t.u(10, 118), t.u(10, 118)) for _ in range(70)]; m = np.maximum.reduce([t.disc(x, y, 1.5) for x, y in p]) * (t.a > .8); t.ink(m, '#ffe3da', .9, .5)
@mat('coral_yellow')
def _(t):
    n = 13
    for k in range(n): a = -1.57 + (k - 6) * .2; b = a + .2; r = 108 - abs(k - 6) * 5; f = lambda q, R: (64 + np.cos(q) * R, 130 + np.sin(q) * R); m = t.poly([(64, 132), f(a - .02, r), f((a + b) / 2, r + (7 if k % 2 else 1)), f(b, r)]); t.sheet(m, '#ffd766' if k % 2 else '#f2aa34', 1.4 if k % 2 else .4, sh=.35, em=.18); s = .55 if k % 2 else -.55; t.gx += m * s
    for R in (40, 66, 90): t.ink(np.clip(t.disc(64, 130, R) - t.disc(64, 130, R - 2), 0, 1) * (t.a > .8), '#d98d22', .5, -.6)
@mat('seagrass')
def _(t):
    for c, n, h in (('#2c7560', 6, (70, 120)), ('#3f9a7c', 6, (60, 112)), ('#63c3a0', 5, (44, 92))): blades(t, n, c, y=S + 2, h=h, w=(9, 14), lean=(-24, 24), x=(12, 116), lift=1.4, sh=.4)
@mat('cactus')
def _(t):
    t.col[:] = hexa('#5d8b4e')
    for k in range(8):
        x = k * 16; a, b = t.rect(x, 0, x + 8, S), t.rect(x + 8, 0, x + 16, S); t.ink(a, '#8fc07a'); t.ink(b, '#699a58'); t.gx += a * -.62 + b * .62
        for y in range(8 + (k % 2) * 16, S, 32): c = t.lines([[(x + 8, y), (x + 8 + dx, y + dy)] for dx, dy in ((-6, -5), (6, -5), (0, -8), (-5, 4), (5, 4))], 1.2); t.sheet(c, '#fff7dc', 1, sh=.5, sr=1.); t.sheet(t.disc(x + 8, y, 2), '#f0dfa8', .8, sh=.4)
    t.paper(4, 40)
@mat('cactus_top')
def _(t):
    t.col[:] = hexa('#79a565'); X, Y = xx - 63.5, yy - 63.5; th = np.arctan2(Y, X); q = np.cos(th * 12); t.col += (q * 11 * smooth(4, 26, np.hypot(X, Y)))[..., None]; R = np.maximum(np.hypot(X, Y), 6); t.gx += -np.sin(th) * np.sin(th * 12) * .55; t.gy += np.cos(th) * np.sin(th * 12) * .55; corolla(t, 63.5, 63.5, 7, 21, 7, '#ff9db4', '#ea7a98', '#ffe08a', 0, 1.6); t.paper(4, 30)
# ------------------------------------------------------------------ objets
@mat('torch')
def _(t):
    t.col[:] = hexa('#b98a55'); q = (xx * .55 + yy) % 13; t.ink(smooth(1.6, .4, np.abs(q - 1)), '#7d5831', .75, -.9); t.gy += np.where(q > 1.5, (q - 7) / 7 * .3, 0); t.gx += (xx - 63.5) / 8 * .5 * (np.abs(xx - 63.5) < 9); grain(t, .6, 4, vert=True); t.sheet(t.rect(0, 50, S, 57), '#d2463a', 1.2, sh=.5); t.sheet(t.rect(0, 60, S, 62), '#efd9b0', .8, sh=.3); t.paper(4, 30)
@mat('lantern')
def _(t):
    t.col[:] = hexa('#ffe2a3'); r = np.hypot((xx - 63.5) / 34, (yy - 72) / 40); t.col += (hexa('#fff8dc') - hexa('#ffe2a3')) * smooth(1.1, .1, r)[..., None]; t.paper(5, 90)
    for y in range(0, S, 10): t.gy += np.where((yy >= y) & (yy < y + 10), (yy - y - 5) / 5 * -.4, 0); t.ink(t.rect(0, y, S, y + 1.5), '#c98a3c', .8, .6)
    for x0, x1 in ((32, 36), (92, 96), (0, 3), (125, 128)): t.sheet(t.rect(x0, 0, x1, S), '#8a5a2e', 1.6, sh=.4)
@mat('lamp_red')
def _(t):
    t.col[:] = hexa('#e64c36'); r = np.hypot((xx - 63.5) / 60, (yy - 63.5) / 56); g = smooth(1.05, .05, r); t.col += (hexa('#ffab6e') - hexa('#e64c36')) * (g * .85)[..., None]; t.em += g * .3; t.paper(4, 60)
    for y in range(14, 116, 10): b = (yy >= y) & (yy < y + 10); t.gy += np.where(b, (yy - y - 5) / 5 * -.55, 0); t.ink(t.rect(0, y, S, y + 1.6), '#8f2419', .85, .7)
    for q, k in zip(CR, (1., .82, .92, 1.1, .76)): t.ink(t.poly([(64 + (x - 64) * .72, 64 + (y - 62) * .72) for x, y in q]), mul('#6a1a11', k), .92)
    for y in (0, 114): t.sheet(t.rect(0, y, S, y + 14), '#33211f', 2.2, sh=.6, sr=2.4); t.sheet(t.rect(0, y + 5, S, y + 8), '#d9a441', .8, sh=.3, gl=.95)
@mat('lamp_top')
def _(t):
    t.col[:] = hexa('#4a3634'); t.crumple(5, .14, 6, 7)
    for r in (52, 38, 24): t.ink(np.clip(t.disc(63.5, 63.5, r) - t.disc(63.5, 63.5, r - 2), 0, 1), '#2c1d1c', .8, -1)
    t.sheet(t.disc(63.5, 63.5, 11), '#d9a441', 1.5, gl=.95); t.sheet(t.disc(63.5, 63.5, 6), '#2c1d1c', -1, sh=.2); t.paper(4, 40)
def frame(t, w, c, lift=2., cut=True, gl=None):
    for q in ([(0, 0), (S, 0), (S - w, w), (w, w)], [(0, S), (S, S), (S - w, S - w), (w, S - w)], [(0, 0), (w, w), (w, S - w), (0, S)], [(S, 0), (S - w, w), (S - w, S - w), (S, S)]): m = t.poly(q, wrap=False); t.sheet(m, hexa(c) + t.u(-6, 6), lift, sh=.5, sr=1.8, gl=gl)
@mat('table_top')
def _(t):
    planks(t, 'maple'); t.sheet(t.rect(11, 11, 117, 117), '#f7f0df', 1.6, sh=.5, sr=2.6); t.paper(2, 60); a, b = 11, 117; c = 64
    m = t.lines([[(a, a), (b, b)], [(b, a), (a, b)]], 1.5); t.ink(m, '#cf4a3a', .85, -1.); z = np.arange(a, b, 8); t.ink(t.lines([[(q, c), (q + 5, c)] for q in z] + [[(c, q), (c, q + 5)] for q in z], 1.4), '#4a6cc4', .85, .8); D = [(c, a), (b, c), (c, b), (a, c), (c, a)]; t.ink(t.line(D, 1.4), '#cf4a3a', .7, -1.); D = [(c, 37), (91, c), (c, 91), (37, c), (c, 37)]; t.ink(t.line(D, 1.2), '#4a6cc4', .7, .8)
    m = t.poly([(11, 11), (64, 11), (11, 64)]); t.gx += m * .22; t.gy += m * .22; m = t.poly([(117, 117), (64, 117), (117, 64)]); t.gx -= m * .22; t.gy -= m * .22; t.sheet(t.poly([(117, 11), (96, 11), (117, 32)]), '#d2463a', 1.4, sh=.5); t.sheet(t.rect(20, 119, 80, 125), '#f0c75a', 1.4, sh=.4); t.ink(t.lines([[(x, 119), (x, 122)] for x in range(22, 80, 4)], 1.), '#6b4a22', .8)
@mat('table_side')
def _(t):
    planks(t, 'oak'); t.sheet(t.rect(14, 30, 114, 100), '#5d4128', -2., sh=.3)
    for y in (32, 68): 
        t.sheet(t.rect(14, y + 28, 114, y + 32), '#a87a4c', 1.6, sh=.6)
        for k, c in enumerate(('#f1e6cd', '#d2463a', '#f7f0df', '#3f67b5', '#efbf45', '#f1e6cd', '#5f9a58')): x = 21 + k * 14.3; r = 6.6; y0 = y + 21; t.sheet(t.disc(x, y0, r), c, 1.8, sh=.55, sr=1.6); t.ink(t.line([(x + np.cos(q) * q * .32, y0 + np.sin(q) * q * .32) for q in np.linspace(1, 18, 50)], 1.), mul(c, .6), .7, -.5)
    frame(t, 8, '#8a6440')
@mat('furnace')
def _(t):
    cobble(t); ar = [(26, 114), (26, 72)] + [(64 + np.cos(q) * 38, 72 - np.sin(q) * 30) for q in np.linspace(3.1416, 0, 14)] + [(102, 72), (102, 114)]; 
    for k in range(11):
        q = 3.1416 * (1 - (k + .5) / 11); f = lambda a, r1, r2: (64 + np.cos(a) * r1, 72 - np.sin(a) * r2); d = 3.1416 / 11 * .46; t.sheet(t.poly([f(q - d, 36, 28), f(q + d, 36, 28), f(q + d, 50, 42), f(q - d, 50, 42)]), hexa('#c1c3cb') + t.u(-14, 8), 2.4, sh=.55)
    m = t.poly(ar); t.sheet(m, '#1f1a24', -3, sh=0, rim=0); g = blur(t.poly([(34, 114), (64, 62), (94, 114)]), 7) * m; t.ink(g, '#8a2a14', .8); t.em = np.maximum(t.em, g * .5)
    for c, k, e in (('#e2521f', 1., .8), ('#ff9a3c', .74, 1.), ('#ffe08a', .42, 1.)):
        ps = [[(64 + dx * k - 13 * k, 113), (64 + dx * k + 13 * k, 113), (64 + dx * k + s, 113 - h * k)] for dx, h, s in ((-20, 28, -3), (-6, 44, 3), (9, 36, -2), (21, 26, 3))]; q = t.poly(*ps); t.sheet(q, c, .8, sh=0, em=e, rim=6)
    t.ink(t.lines([[(x, 100), (x, 114)] for x in range(34, 100, 10)], 2.4), '#100d14', .9); t.em *= 1 - t.lines([[(x, 100), (x, 114)] for x in range(34, 100, 10)], 2.4)
@mat('chest')
def _(t):
    planks(t, 'cherry'); frame(t, 9, '#7a3a3a'); t.sheet(t.rect(0, 40, S, 47), '#54211f', 1.6, sh=.6)
    for x in (22, 98): t.sheet(t.rect(x, 0, x + 8, S), '#7a3a3a', 1.4, sh=.45)
    t.sheet(t.poly([(50, 30), (78, 30), (82, 36), (82, 60), (64, 72), (46, 60), (46, 36)]), '#f0c75a', 2.4, sh=.65, gl=.95); t.ink(t.poly([(64, 30), (78, 30), (82, 36), (82, 60), (64, 72)]), '#d3a437', .8); t.ink(t.disc(64, 47, 4.5) + t.poly([(61, 48), (67, 48), (69, 60), (59, 60)]), '#46301a', .95, -2)
    for x, y in ((5, 5), (123, 5), (5, 123), (123, 123)): t.sheet(t.disc(x, y, 3.2, wrap=False), '#f0c75a', 1.2, gl=.95)
@mat('chest_top')
def _(t):
    planks(t, 'cherry'); frame(t, 9, '#7a3a3a')
    for x in (22, 98): t.sheet(t.rect(x, 0, x + 8, S), '#7a3a3a', 1.4, sh=.45)
    for x, y in ((5, 5), (123, 5), (5, 123), (123, 123)): t.sheet(t.disc(x, y, 3.2, wrap=False), '#f0c75a', 1.2, gl=.95)
@mat('bed_top')
def _(t):
    t.col[:] = hexa('#d9534a'); t.paper(5, 40); q = 32
    for j in range(4):
        for i in range(4):
            x, y = i * q + 16, j * q + 16; a, b = (xx - x) / 16, (yy - y) / 16; m = (np.abs(a) <= 1) & (np.abs(b) <= 1); t.gx += np.where(m, a * .55, 0); t.gy += np.where(m, b * .55, 0); A, B = petals(x, y, 4, 9, 3.4, .785); t.sheet(t.poly(*A, *B), '#f8d2c2', .7, sh=.3, sr=1.); t.ink(t.poly(*B), '#e9ae9c', .9)
    L = [[(k * q, 0), (k * q, S)] for k in range(4)] + [[(0, k * q), (S, k * q)] for k in range(4)]; t.ink(t.lines(L, 1.2), '#8f2d28', .8, -1.)
@mat('bed_side')
def _(t):
    t.col[:] = hexa('#f4ead8'); t.paper(4, 60); t.sheet(t.rect(0, 74, S, 98), '#d9534a', 2, sh=.45); L = [[(x, 74), (x + 3, 98)] for x in range(6, S, 14)]; t.ink(t.lines(L, 1.4), '#ae3b34', .6, -1); t.sheet(t.rect(0, 70, S, 75), '#f8d2c2', 1.4, sh=.35); t.crumple(8, .10, 4, 5, sx=1.8, sy=.7)
@mat('ladder')
def _(t):
    t.wrap = False
    for y in range(10, S, 32): m = t.rect(14, y, 114, y + 11); t.sheet(m, '#d6ab74', 2, sh=.5); t.gy += m * (yy - y - 5) / 6 * .5
    for x in (14, 96): m = t.rect(x, -4, x + 16, S + 4); t.sheet(m, '#b98a55', 2.4, sh=.5); t.gx += m * (xx - x - 8) / 8 * .45
    for y in range(10, S, 32):
        for x in (22, 104): t.sheet(t.lines([[(x - 7, y), (x + 7, y + 11)], [(x + 7, y), (x - 7, y + 11)]], 2.6), '#efe0c0', 1.2, sh=.45)
    g = grain(t, .5, 4) if False else None; t.paper(4, 30)
@mat('glass')
def _(t):
    t.wrap = False; w = 5
    for m, c in ((t.rect(0, 0, S, w), '#eefaff'), (t.rect(0, S - w, S, S), '#b4d6e2'), (t.rect(0, 0, w, S), '#dff2f9'), (t.rect(S - w, 0, S, S), '#c4e0ea')): t.sheet(m, c, 1.5, sh=0, gl=.9)
    t.sheet(t.poly([(22, 58), (58, 22), (66, 22), (22, 66)], [(22, 74), (74, 22), (77, 22), (22, 77)], [(72, 104), (104, 72), (104, 80), (80, 104)]), '#ffffff', .5, sh=0, gl=.9)
def carton(n, c):
    def f(t):
        t.col[:] = hexa(c); d = n in ('white', 'yellow', 'pink'); q = 32; h = np.zeros((S, S), np.float32)
        for r in range(9):  # vagues gaufrées
            y = r * 16 + 15; cov = np.maximum.reduce([t.disc(i * q + (r % 2) * 16, y, 16) for i in range(4)]); h *= 1 - cov
            for R in (15.4, 10.4, 5.4): h = np.maximum(h, np.maximum.reduce([np.clip(t.disc(i * q + (r % 2) * 16, y, R) - t.disc(i * q + (r % 2) * 16, y, R - 1.5), 0, 1) for i in range(4)]))
        t.h += h * .42; t.col += (h * 3.2)[..., None]; t.crumple(5, .075, 4, 5); t.paper(5.5, 130); fl = [(t.u(0, S), t.u(0, S), t.u(0, 6.28), t.u(3, 6), t.u(1.4, 2.6)) for _ in range(10)]; leafs(t, fl, mix(c, '#ffffff', .3 if not d else .0) if not d else mix(c, '#b08a4a', .28), mix(c, '#000000', .1), .3, .12, vein=False); e = np.minimum(np.minimum(xx, 127 - xx), np.minimum(yy, 127 - yy)); t.col -= (smooth(2.4, 0, e) * 15)[..., None]; t.gl[:] = .16
    return f
for _n, _c in (('white', '#f3eee2'), ('red', '#d2463a'), ('blue', '#3f67b5'), ('yellow', '#efbf45'), ('green', '#5f9a58'), ('pink', '#ee9db4'), ('black', '#34323c'), ('orange', '#e5823a')): P['paper_' + _n] = carton(_n, _c)
def tiles(t, a, b):
    t.col[:] = hexa(b); q = 32
    for r in range(4, -1, -1):
        for i in range(4):
            x, y = i * q + (r % 2) * 16, r * q; c = [(x + .8, y - 12), (x + q - .8, y - 12), (x + q - .8, y + 14)] + [(x + 16 + np.cos(k) * 15.2, y + 14 + np.sin(k) * 13) for k in np.linspace(0, 3.1416, 12)] + [(x + .8, y + 14)]; m = t.poly(c); d = hexa(a) + t.u(-11, 11); t.sheet(m, d, 2.2, sh=.65, sr=2.2, so=(.4, 2.2), gl=.34); u = ((xx - x + 64) % S - 64 - 15.5) / 16; t.gx += m * np.clip(u, -1, 1) * .5; t.ink(m * smooth(.0, .06, u) * (u < 1), mul(a, .88), .5); t.ink(t.line([(x + 16, y - 10), (x + 16, y + 26)], 1.2) * m, mix(a, '#ffffff', .35), .55, .6)
    t.paper(3.5, 50)
P['tile_red'] = lambda t: tiles(t, '#c94f3d', '#5e1f1a'); P['tile_blue'] = lambda t: tiles(t, '#4a78a8', '#1d304c')
def lattice(t, xs, ys, c='#6b4a30', w=5):
    m = np.maximum.reduce([t.rect(0, y, S, y + w, wrap=False) for y in ys]); t.sheet(m, c, 2, sh=.45, sr=1.8); m = np.maximum.reduce([t.rect(x, 0, x + w, S, wrap=False) for x in xs]); t.sheet(m, mul(c, 1.1), 2.4, sh=.45, sr=1.8)
@mat('shoji')
def shoji(t): t.col[:] = hexa('#fbf5e6'); t.paper(4.5, 130); t.em[:] = .05; leafs(t, scatter(t, 5, (10, 16), (5, 8)), '#efe0bd', '#e8d4a8', .3, .1); lattice(t, (0, 41, 82, 123), (0, 41, 82, 123))
@mat('door_top')
def _(t): t.col[:] = hexa('#fbf5e6'); t.paper(4.5, 130); lattice(t, (45, 78), (52, 90), '#7d583a', 4); frame(t, 14, '#5a3b25', 2.6)
@mat('door_bottom')
def _(t): planks(t, None, '#4f3220', '#a5714a'); frame(t, 14, '#5a3b25', 2.6); t.sheet(t.rect(26, 48, 102, 102), '#c08a5c', 2, sh=.5); t.ink(np.clip(t.rect(32, 54, 96, 96) - t.rect(34, 56, 94, 94), 0, 1), '#7a5233', .8, -1); A, B = petals(64, 75, 6, 17, 6, 0); t.sheet(t.poly(*A, *B), '#d9a873', 1.2, sh=.4); t.ink(t.poly(*B), '#b3804f', .9); t.sheet(t.disc(28, 26, 6), '#f0c75a', 2.6, sh=.6, gl=.95); t.paper(3, 30)
@mat('portal', 'water')
def _(t): t.col[:] = 255; t.keep = 0
@mat('ink')
def _(t): t.col[:] = hexa('#7a4fe0'); t.keep = 0
def rune(t, L, w=3.6, c='#ffe48a', deep='#5f5134', em=.95): m = t.lines(L, w + 2.6); t.ink(m, deep, .85, -1.8); q = t.lines(L, w); t.ink(q, c, 1.); t.em = np.maximum(t.em, np.clip(q + blur(q, 3) * .35, 0, 1) * em); t.gl = np.maximum(t.gl, q * .8)
@mat('ancient_rune')
def _(t): ancient(t); c = 64; rune(t, [[(c, 24), (104, c), (c, 104), (24, c), (c, 24)], [(c, 44), (84, c), (c, 84), (44, c), (c, 44)], [(c, 24), (c, 44)], [(104, c), (84, c)], [(c, 104), (c, 84)], [(24, c), (44, c)]]); t.sheet(t.disc(c, c, 5), '#fff3c0', 1, sh=0, em=1)
CR = [[(16, 72), (50, 58), (64, 26), (72, 60)], [(72, 60), (64, 26), (112, 74), (84, 78)], [(50, 58), (72, 60), (84, 78), (64, 96), (46, 80)], [(46, 80), (50, 58), (30, 44), (20, 50), (32, 54)], [(84, 78), (64, 96), (106, 100)]]
def crane(t, k=1., ox=0, oy=0):
    for q, c in zip(CR, ('#ffffff', '#e9e3d6', '#f7f2e6', '#fffaf0', '#dcd4c4')): t.sheet(t.poly([(64 + (x - 64) * k + ox, 64 + (y - 64) * k + oy) for x, y in q]), c, 1.6, sh=.4, sr=2.)
    x, y = 64 + (20 - 64) * k + ox, 64 + (50 - 64) * k + oy; t.sheet(t.poly([(x, y), (x + 10 * k, y - 4 * k), (x + 9 * k, y + 3 * k)]), '#d2463a', .8, sh=0)
@mat('gold_trim')
def gold(t):
    t.col[:] = hexa('#7a2f28'); t.paper(4, 40); q = 64
    for y in (0, 112): t.sheet(t.rect(0, y, S, y + 16), '#f2c14e', 2, sh=.5, gl=.95); t.gy += t.rect(0, y, S, y + 16) * np.where(yy < y + 8, -.3, .3)
    for x in (0, 64):
        for a, r, c in (((x + 32), 34, '#f2c14e'), ((x + 32), 24, '#7a2f28'), ((x + 32), 15, '#f2c14e')):
            for s, w in ((-1, 1.), (1, .84)): m = t.poly([(a, 64 - r), (a + s * r * .92, 64), (a, 64 + r)]); t.sheet(m, mul(c, w), 1.1, sh=.35, gl=.95 if c == '#f2c14e' else .2); t.gx += m * s * .25 * (c == '#f2c14e')
@mat('relay_top')
def _(t): gold(t); t.sheet(t.disc(63.5, 63.5, 54), '#d2463a', 2, sh=.5); crane(t, .82)
@mat('relay')
def _(t): t.col[:] = hexa('#d2463a'); t.paper(4, 60); t.crumple(5, .08, 4, 5); frame(t, 9, '#f2c14e', 2, gl=.95); crane(t, .9, 0, 2)
@mat('altar_top')
def _(t):
    ancient(t); t.sheet(t.rect(16, 16, 112, 112), '#f7f0df', 1.8, sh=.55, sr=2.4); c = 64; t.ink(t.lines([[(16, 16), (112, 112)], [(112, 16), (16, 112)]], 1.8), '#d2463a', .9, -1.2); t.ink(t.line([(c, 16), (112, c), (c, 112), (16, c), (c, 16)], 1.5), '#3f67b5', .7, 1.); corolla(t, 64, 64, 8, 24, 7, '#ffdf7a', '#e8b13a', '#fff6c8', 0, 1.6, .7)
@mat('altar')
def _(t): ancient(t); t.sheet(t.rect(0, 0, S, 18), '#f2c14e', 2.4, sh=.6, gl=.95); t.ink(t.lines([[(x, 2), (x + 8, 16), (x + 16, 2)] for x in range(0, S, 16)], 1.4), '#a87a22', .8, -1); c = 76; rune(t, [[(64, 38), (98, c), (64, 114), (30, c), (64, 38)], [(64, 54), (64, 98)], [(46, c), (82, c)]])
# ------------------------------------------------------------------ l'Envers
@mat('env_grass_top')
def _(t):
    t.col[:] = hexa('#2c2058'); t.paper(6, 30)
    for c, n, e in (('#35276a', 46, 0), ('#46348c', 44, 0), ('#5c45b0', 34, .05), ('#7a60d8', 20, .1), ('#5cf0e0', 8, .85)): blades(t, n, c, h=(11, 23), w=(3, 5), lean=(-12, 12), lift=1.1, sh=.45, em=e)
    t.relief = .8
@mat('env_dirt')
def env_dirt(t): t.col[:] = hexa('#2c2148'); t.crumple(13, .4, 9, 7); scraps(t, 8, ('#251b3e', '#3b2d60', '#463570'), (2.5, 6.5)); m = np.maximum.reduce([t.disc(t.u(0, S), t.u(0, S), t.u(1, 2.2)) for _ in range(12)]); t.ink(m, '#5cf0e0', .9, .4); t.em = np.maximum(t.em, m * .8); t.paper(5, 60)
@mat('env_grass_side')
def _(t):
    env_dirt(t)
    for c, a, b, e in (('#35276a', 21, 24, 0), ('#4b3896', 15, 20, 0), ('#6a50c4', 9, 16, .06), ('#8d72ee', 4, 10, .12)): t.sheet(fringe(t, a, b, 9), c, 1.5, sh=.55, sr=2., so=(.6, 2.4), em=e)
@mat('env_log')
def _(t):
    t.col[:] = hexa('#120e1f'); i, e, dx, dy, n = t.cells(15, .42, 2.4, .85, 1.); m = smooth(.35, 1.5, e); v = t.r.uniform(-1, 1, n)[i]; t.sheet(m, np.ones((S, S, 3), np.float32) * hexa('#2c2547') + (v * 9)[..., None], 2.6, sh=.5); t.gx += np.clip(dx / 9, -1, 1) * .5 * m; g = (1 - m) * smooth(-.2, .9, t.noise(1, 5, 1.2)); t.ink(g, '#4fe0d0', .85); t.em = np.maximum(t.em, g * .8); grain(t, .7, 4, vert=True)
@mat('env_log_top')
def _(t): ringtop(t, None, '#4a3c78', '#1f1a30', '#2c2547', .5)
@mat('env_crystal')
def _(t):
    t.col[:] = hexa('#3cc4cc'); i, e, dx, dy, n = t.cells(9, .8, 1.35, .95); a = t.r.uniform(0, 6.28, n); k = t.r.uniform(.4, .9, n); gx, gy = (np.cos(a) * k)[i], (np.sin(a) * k)[i]; t.gx += gx; t.gy += gy; v = -gx * .5 - gy * .8; t.col += (v * 62)[..., None] * np.array([1., .85, .8], np.float32); t.ink(smooth(1.5, .2, e), '#e8ffff', .85, .6); t.gl[:] = .95; t.em[:] = .22 + smooth(3, 0, e) * .35; t.crumple(26, .16, 9, 9)
@mat('nest')
def _(t): rock(t, '#4a4653', 14, .8, 17, 50, 16); m = np.maximum(wobble(t, t.disc(63.5, 63.5, 21), 2.4), 0); t.sheet(m, '#1c1920', -3, sh=0, rim=0); t.sheet(wobble(t, t.disc(63.5, 63.5, 16), 2.4), '#ff7a2f', .5, sh=0, em=.85); t.sheet(wobble(t, t.disc(63.5, 63.5, 9), 2), '#ffe08a', .5, sh=0, em=1); cracks(t, 6, '#ff8a3a', 1.2, em=.7)
# ------------------------------------------------------------------ le Brouillon
def pencil(t, L, w=1.6, c='#55555f', k=.8): t.ink(t.lines(L, w) * (.72 + .28 * (t.noise(10, 50, .4) > -.4)), c, k, -.25)
def hand(t, x0, y0, x1, y1, j=1.): n = max(2, int(np.hypot(x1 - x0, y1 - y0) / 14)); return [(x0 + (x1 - x0) * k / n + t.u(-j, j) * (0 < k < n), y0 + (y1 - y0) * k / n + t.u(-j, j) * (0 < k < n)) for k in range(n + 1)]
def quad(t): L = [[(k, 0), (k, S)] for k in range(0, S, 16)] + [[(0, k), (S, k)] for k in range(0, S, 16)]; t.ink(t.lines(L, 1.), '#8fb0de', .6)
@mat('sk_top')
def _(t): t.col[:] = hexa('#faf7ee'); t.paper(2.5, 50); quad(t); pencil(t, [hand(t, x, y, x + t.u(-5, 5), y - t.u(7, 13)) for x, y in [(t.u(0, S), t.u(0, S)) for _ in range(22)]], 1.2, k=.6)
@mat('sk_dirt')
def sk_dirt(t): t.col[:] = hexa('#efe9da'); t.crumple(9, .13, 4, 5); t.paper(3, 60); pencil(t, [hand(t, x, y, x + t.u(8, 18), y + t.u(-2, 2)) for x, y in [(t.u(0, S), t.u(0, S)) for _ in range(16)]], 1.2, '#8d8a86', .75); pencil(t, [[(x + np.cos(q) * 4, y + np.sin(q) * 3) for q in np.linspace(0, 6.6, 12)] for x, y in [(t.u(0, S), t.u(0, S)) for _ in range(6)]], 1.1, '#8d8a86', .75)
@mat('sk_side')
def _(t): sk_dirt(t); m = fringe(t, 14, 22, 10); t.sheet(m, '#fdfbf4', 1.4, sh=.35); z = np.arange(0, S, 9); pencil(t, [[(x, 14), (x + 4.5, 30 + (x * 7) % 5), (x + 9, 14)] for x in z] + [[(0, 6), (S, 6)]], 1.4)
@mat('sk_bricks')
def _(t):
    t.col[:] = hexa('#f3efe4'); t.paper(2.5, 50); L = []
    for r in range(4):
        y = r * 32; L += [hand(t, 0, y + 2, S, y + 2, .7), hand(t, 0, y + 30, S, y + 30, .7)]
        for c in range(2): x = c * 64 + (r % 2) * 32; L += [hand(t, x + 2, y + 1, x + 2, y + 31, .7), hand(t, x + 62, y + 1, x + 62, y + 31, .7)]; b = t.rect(x + 2, y + 2, x + 62, y + 30); t.h += b * 1.4; t.ink(b * smooth(1.1, .4, np.abs((xx + yy) % 7 - 3.5)) * (t.u() < .5), '#8d8a96', .32)
    pencil(t, L, 1.7)
@mat('sk_log')
def _(t):
    t.col[:] = hexa('#f0d6a8'); t.paper(3, 40)
    for k in range(4): x = k * 32; t.gx += np.where((xx >= x) & (xx < x + 32), np.where(xx < x + 16, -.28, .28), 0); t.ink(t.rect(x + 16, 0, x + 32, S), '#dfbf88', .6)
    pencil(t, [hand(t, k * 32, 0, k * 32, S, .8) for k in range(4)], 1.8, '#a87a45'); grain(t, .5, 3.5, vert=True)
@mat('sk_log_top')
def _(t): t.col[:] = hexa('#f0d6a8'); t.paper(3, 40); pencil(t, [[(64 + np.cos(q) * r, 64 + np.sin(q) * r) for q in np.linspace(0, 6.4, 40)] for r in (54, 44, 33)], 1.4, '#a87a45', .6); t.sheet(t.disc(64, 64, 19), '#3f3f48', 1, sh=.3, gl=.5); t.ink(t.poly([(52, 54), (64, 47), (62, 56)]), '#7d7d8c', .8)
# ------------------------------------------------------------------ métaux et marché
def metal(n, a, b):
    def f(t):
        t.col[:] = hexa(a); t.gl[:] = .97; t.crumple(16, .16, 10, 9); c, r = 63.5, 40; Q = [(c, c - r), (c + r, c), (c, c + r), (c - r, c)]; cn = [(0, 0), (S, 0), (S, S), (0, S)]
        for i in range(4):
            m = t.poly([cn[i], cn[(i + 1) % 4], (c, c)]); d = ((0, -1), (1, 0), (0, 1), (-1, 0))[i]; t.gx += m * d[0] * .30; t.gy += m * d[1] * .30; t.col += (m * (-d[0] * 10 - d[1] * 17))[..., None]; m = t.poly([Q[i], Q[(i + 1) % 4], (c, c)]); d = ((1, -1), (1, 1), (-1, 1), (-1, -1))[i]; t.sheet(m, mix(a, '#ffffff' if d[1] < 0 else b, .30 if d[1] < 0 else .35), 1, sh=.3); t.gx += m * d[0] * .3; t.gy += m * d[1] * .3
        frame(t, 6, b, 1.4, gl=.9); t.paper(2.5, 20)
    P[n] = f
metal('iron_block', '#d7d9e0', '#9da1af'); metal('gold_block', '#f7cb52', '#b98a26'); metal('jade_block', '#56cf97', '#2a8a60')
@mat('hay')
def _(t):
    t.col[:] = hexa('#b88f34')
    for c, n in (('#cfa540', 34), ('#e2bd55', 34), ('#f3da8b', 24), ('#fbeab0', 10)): L = [[(x, y), (x + t.u(-5, 5), y + l)] for x, y, l in [(t.u(0, S), t.u(0, S), t.u(40, 90)) for _ in range(n)]]; t.sheet(t.lines(L, 2.6), c, 1.1, sh=.45, sr=1.2, so=(1.2, .6))
    for y in (32, 86): t.sheet(t.rect(0, y, S, y + 10), '#c0453a', 2.6, sh=.65, sr=2.6); t.ink(t.rect(0, y + 4, S, y + 6), '#e88a78', .7)
@mat('hay_top')
def _(t):
    t.col[:] = hexa('#b88f34')
    for c, n in (('#bf9638', 60), ('#cfa540', 60), ('#dab24c', 60), ('#e6c462', 54), ('#f3da8b', 38), ('#fbeab0', 18)): L = [[(x, y), (x + np.cos(a) * l, y + np.sin(a) * l)] for x, y, a, l in [(t.u(0, S), t.u(0, S), t.u(0, 6.28), t.u(10, 30)) for _ in range(n)]]; t.sheet(t.lines(L, 2.8), c, 1.1, sh=.45, sr=1.2)
@mat('crate')
def _(t): planks(t, 'oak'); t.sheet(t.poly([(10, 14), (14, 10), (118, 114), (114, 118)]), '#8a6440', 2, sh=.55); frame(t, 13, '#8a6440', 2.4); m = np.maximum.reduce([t.disc(x, y, 2, wrap=False) for x in (6, 122) for y in (6, 40, 88, 122)]); t.sheet(m, '#d9c8a8', 1, gl=.8); t.paper(3, 30)
@mat('crate_top')
def _(t):
    t.col[:] = hexa('#3a2517'); cs = (('#ef5a47', '#c53d30'), ('#ffcf5a', '#e2a230'), ('#8fbf5a', '#6f9c42'), ('#f0813c', '#cf6222')); 
    for j in range(5):
        for i in range(5): x, y = 16 + i * 24 + (j % 2) * 8 + t.u(-3, 3), 16 + j * 24 + t.u(-3, 3); a, b = cs[int(t.u(0, 4))]; r = t.u(12, 14.5); m = t.disc(x, y, r, n=8); t.sheet(m, a, 3, sh=.6, sr=2.4, gl=.4); t.gx += m * (xx - x) / r * .7; t.gy += m * (yy - y) / r * .7; t.ink(t.poly([(x, y + 1), (x + r, y - 2), (x + r * .7, y + r * .7), (x, y + r)]), b, .7); leafs(t, [(x, y - 4, t.u(-1.4, .4), 9, 5)], '#7db04e', '#5e9450', 1, .4, vein=False)
    frame(t, 12, '#8a6440', 2.6); t.paper(2, 10)
@mat('whitewall')
def _(t): t.col[:] = hexa('#f2ead9'); n = t.noise(1, 8, 1.3); t.h += n * .9; t.col += (n * 2.2)[..., None]; t.crumple(6, .07, 3, 4); t.paper(4, 130); L = [[(x, y), (x + t.u(14, 40), y + t.u(-4, 4))] for x, y in [(t.u(0, S), t.u(0, S)) for _ in range(12)]]; t.h += t.lines(L, 3) * .5


# -- « Les Bâtisseurs » : la bannière du bourg et la Grande Bibliothèque ------------------------------
def rayon(t, y0=0, y1=S):  # bois sombre et ciré des rayonnages
    t.col[:] = hexa('#5a3420'); n = t.noise(2, 40, .9, ax=.25, ay=1.4); t.col += (n * 9)[..., None]; t.h += n * .5; t.gl[:] = .42
    for y in (0, 43, 86): t.ink(t.rect(0, y, S, y + 2), '#2c170c', .85, -1.6); t.ink(t.rect(0, y + 2, S, y + 3.4), '#96603a', .55, .5)
    for _ in range(4): x, y = t.u(8, 120), t.u(8, 120); t.ink(t.ring(x, y, t.u(3, 5), 1.2), '#3a1e10', .7, -.6)
@mat('shelf_wood')
def _(t): rayon(t); t.paper(3, 90)
@mat('bookshelf')
def _(t):
    t.col[:] = hexa('#1d100a'); t.gl[:] = .15; C = ('#9c2f2a', '#2f4f86', '#3f7350', '#c08a35', '#6b3f72', '#b8562e', '#e3d3ae', '#29525e', '#7a2540')
    for y0, y1 in ((8, 60), (70, 122)):
        x = 4.
        while x < 122:
            w = t.u(8, 16); w = min(w, 124 - x); h = t.u(36, 49); c = t.pick(C); lean = t.u(-1, 1) if t.u() > .18 else t.u(3, 7); q = [(x + .6, y1), (x + w - .6, y1), (x + w - .6 + lean, y1 - h), (x + .6 + lean, y1 - h)]
            if w > 4: t.sheet(t.poly(q, wrap=False), c, 2.2, sh=.6); g = '#f0cf7a' if c != '#e3d3ae' else '#a5762f'; b = lambda k0, k1: t.poly([(x + 1 + lean * k0, y1 - h * k0), (x + w - 1 + lean * k0, y1 - h * k0), (x + w - 1 + lean * k1, y1 - h * k1), (x + 1 + lean * k1, y1 - h * k1)], wrap=False); [t.ink(b(a, a + .05), g, .85, .5) for a in (.12, .2, .82)]; t.ink(b(.42, .62), g, .5 if t.u() > .5 else 0)
            x += w + .4 + (4 if lean > 2 else 0)
    for y in (0, 60, 122): t.sheet(t.rect(0, y, S, y + (8 if y < 100 else 6)), '#7a4a2c', 3, sh=.55, gl=.45)
    t.paper(2.5, 90)
def dos(n, a, b, g='#f0cf7a'):  # dos de livre géant, relié, nerfs et filets d'or
    def f(t):
        t.col[:] = hexa(a); n1 = t.noise(8, 60, .7); t.col += (n1 * 5)[..., None]; t.crumple(7, .07, 4, 6); x = (xx - 63.5) / 64; t.col *= (1 - .34 * np.abs(x) ** 2.6)[..., None]; t.gl[:] = .4
        for y in (14, 78): t.sheet(t.rect(0, y, S, y + 9), b, 3.4, sh=.5, gl=.45); t.ink(t.rect(0, y - 4, S, y - 2.6) + t.rect(0, y + 11.6, S, y + 13), g, .95, .7)
        c = t.poly([(64, 38), (80, 50.5), (64, 63), (48, 50.5)]); t.sheet(c, g, 1.2, sh=.4, gl=.9); t.ink(t.poly([(64, 43), (73, 50.5), (64, 58), (55, 50.5)]), a, .9)
        for x0 in (22, 106): t.ink(t.line([(x0, 34), (x0, 67)], 1.6), g, .8, .4)
        t.ink(t.lines([[(30, 104), (98, 104)], [(40, 112), (88, 112)]], 2.2), g, .75, .4); t.paper(2.5, 90)
    P['spine_' + n] = f
for _n, _a, _b in (('red', '#a3312b', '#7d211e'), ('blue', '#2f5490', '#203c6c'), ('green', '#3e7a55', '#2a573c'), ('gold', '#c58a32', '#96631d')): dos(_n, _a, _b, '#f0cf7a' if _n != 'gold' else '#fff0c4')
@mat('pages')
def _(t):
    t.col[:] = hexa('#efe4c8'); n = t.noise(1, 5, 1.2); t.col += (n * 4)[..., None]; y = 0
    while y < S: w = t.u(1.6, 3.6); m = t.rect(0, y, S, y + .9); t.ink(m, '#b79f72', t.u(.4, .85), -1); t.ink(t.rect(0, y + .9, S, y + 1.8), '#fffaf0', .5, .5); y += w
    for _ in range(3): x, z = t.u(0, S), t.u(0, S); t.ink(t.rect(x, z, x + t.u(10, 30), z + 1.6), '#c9a24a', .35)
    t.paper(3, 100)
@mat('parquet')
def _(t):
    t.col[:] = hexa('#2c1a10'); k = 32
    for j in range(4):
        for i in range(4):
            v = (i + j) % 2
            for q in range(3):
                c = mix('#a8703f', '#7c4c28', t.u()); o = q * k / 3; r = (i * k + .7, j * k + o + .5, i * k + k - .7, j * k + o + k / 3 - .5) if v else (i * k + o + .5, j * k + .7, i * k + o + k / 3 - .5, j * k + k - .7); t.sheet(t.rect(*r), c, 1.1, sh=.35, sr=1.1, gl=.62)
    n = t.noise(6, 60, .7); t.col += (n * 6)[..., None]; t.h += n * .2; t.paper(2, 100)
@mat('carpet')
def _(t):
    t.col[:] = hexa('#8e2c33'); n = t.noise(30, 64, .1); t.col += (n * 9)[..., None]; t.h += n * .8; t.gl[:] = .04
    for r, c in ((50, '#d9a848'), (44, '#33285c'), (32, '#d9a848'), (28, '#8e2c33')): t.ink(t.poly([(64, 64 - r), (64 + r, 64), (64, 64 + r), (64 - r, 64)]), c, .92)
    t.ink(t.disc(64, 64, 9), '#efd9a0', .9); t.ink(t.disc(64, 64, 4), '#33285c', .9)
    for a, b in ((0, 0), (128, 0), (0, 128), (128, 128)): t.ink(t.disc(a, b, 13), '#33285c', .9); t.ink(t.disc(a, b, 7), '#d9a848', .9)
    n = t.noise(24, 64, .2); t.col += (n * 7)[..., None]
@mat('carpet_side')
def _(t): t.col[:] = hexa('#6e2028'); n = t.noise(30, 64, .1); t.col += (n * 9)[..., None]; t.h += n; [t.ink(t.rect(x, 0, x + 3.4, 14), '#d9a848', .9) for x in range(2, S, 8)]; t.paper(3, 90)
@mat('wax')
def _(t):
    t.col[:] = hexa('#f3e2bb'); n = t.noise(1, 7, 1.4); t.col += (n * 7)[..., None]; t.h += n * 1.4; t.gl[:] = .55; t.em[:] = .16
    for _ in range(7): x, y, l = t.u(0, S), t.u(0, S), t.u(24, 70); m = np.maximum(t.line([(x, y), (x, y + l)], t.u(6, 11)), t.disc(x, y + l, t.u(5, 8))); t.sheet(blur(m, 1.2), '#fff1cf', 2.2, sh=.32, gl=.7, em=.18, rim=5)
@mat('flame')
def _(t):
    for k, c, e in ((1, '#ff7a1c', .85), (.7, '#ffb93a', 1), (.42, '#fff2b8', 1)): t.sheet(t.poly([(64, 128 - 118 * k), (64 + 34 * k, 90), (64 + 26 * k, 122), (64, 128), (64 - 26 * k, 122), (64 - 34 * k, 90), (64 - 12 * k, 128 - 74 * k)]), c, 0, sh=0, em=e, rim=0)
@mat('letter_tile')
def _(t):
    t.col[:] = hexa('#3b3340'); t.gl[:] = .3; G = {'A': [[(0, 4), (2, 0), (4, 4)], [(1, 2.6), (3, 2.6)]], 'E': [[(3.6, 0), (.4, 0), (.4, 4), (3.6, 4)], [(.4, 2), (3, 2)]], 'S': [[(3.6, .5), (2, 0), (.5, 1), (3.5, 3), (2, 4), (.4, 3.5)]], 'R': [[(.5, 4), (.5, 0), (3, 0), (3.4, 1), (3, 2), (.5, 2)], [(2, 2), (3.6, 4)]]}
    for i, k in enumerate('AESR'):
        x, y = i % 2 * 64, i // 2 * 64; t.sheet(t.rect(x + 3, y + 3, x + 61, y + 61), '#d9cbb0' if i in (0, 3) else '#c7b594', 2.4, sh=.6, gl=.35); t.ink(t.lines([[(x + 18 + a * 7, y + 17 + b * 7.4) for a, b in l] for l in G[k]], 5.4), '#4a2f24', .95, -1.8)
    t.paper(4, 70)
@mat('wordgrass')
def _(t):  # des lignes d'écriture qui poussent
    for k in range(13):
        x, h, l = t.u(12, 116), t.u(44, 100), t.u(-13, 13); c = t.pick(('#3a3350', '#5b4a7a', '#8a5a2c', '#b5832f')); L = [(x + l * (q / 6) ** 1.6, 127 - h * q / 6) for q in range(7)]; t.sheet(t.line(L, 2.6, wrap=False), c, .8, sh=0, rim=8)
        for q in range(2, 7): a, b = L[q]; s = 1 if (q + k) % 2 else -1; t.sheet(t.poly([(a, b), (a + s * 6, b - 6), (a + s * 10, b - 3), (a + s * 5, b + 2)], wrap=False), c, .8, sh=0, rim=8)
@mat('quill')
def _(t):
    L = [(64 + 26 * (q / 12) ** 2, 127 - 118 * q / 12) for q in range(13)]
    for q in range(3, 13):
        a, b = L[q]; w = 22 * np.sin((q - 2) / 10.5 * 2.6) + 4
        for s in (1, -1): t.sheet(t.poly([(a, b + 8), (a + s * w, b - 3), (a + s * w * .8, b - 12), (a, b - 4)], wrap=False), '#fbf4e2' if s > 0 else '#ddd0ee', .8, sh=0, rim=8, em=.25)
    t.sheet(t.line(L, 3.2, wrap=False), '#c9974a', 1.4, sh=0); t.sheet(t.poly([(58, 104), (70, 104), (65, 128)], wrap=False), '#3a2f58', 1, sh=0)
@mat('ore_leaf')
def _(t): P['pages'](t); [t.sheet(t.poly([(x - w, y - 3), (x + w * .8, y - 5), (x + w, y + 4), (x - w * .7, y + 5)]), '#f2bf3f', 1.6, sh=.5, gl=.95, em=.42) for x, y, w in ((30, 24, 18), (92, 46, 21), (48, 78, 24), (104, 104, 15), (16, 112, 13))]
@mat('banner')
def _(t):
    t.sheet(t.poly([(4, 0), (124, 0), (124, 112), (64, 126), (4, 112)], wrap=False), '#c43a2d', 1, sh=0); t.crumple(5, .09, 4, 6); m = t.poly([(4, 0), (124, 0), (124, 112), (64, 126), (4, 112)], wrap=False)
    for y in (10, 100): t.ink(t.rect(4, y, 124, y + 4) * m, '#f2c14e', .95, .8)
    t.sheet(t.poly([(28, 74), (64, 34), (100, 74)], wrap=False), '#fff4dc', 1.5, sh=.4); t.sheet(t.rect(38, 74, 90, 94, wrap=False), '#f0dcb4', 1.2, sh=.3); t.sheet(t.rect(57, 78, 71, 94, wrap=False), '#8a3a28', .8, sh=.3); t.sheet(t.poly([(64, 34), (100, 74), (64, 74)], wrap=False), '#ead6ae', .5, sh=0); t.a[:] = np.minimum(t.a, m); t.em[:] = .06
@mat('rack')
def _(t):
    planks(t, 'oak'); t.sheet(t.rect(6, 6, 122, 122), '#4a2c1c', -1, sh=.4)
    for y in (26, 92): t.sheet(t.rect(4, y, 124, y + 9), '#8a5a30', 3, sh=.6)
    for x, c in ((26, '#c43a2d'), (64, '#2f4a9a'), (102, '#efb93f')): t.sheet(t.rect(x - 2.4, 22, x + 2.4, 118), '#c99a5c', 4, sh=.6); t.sheet(t.poly([(x, 4), (x + 8, 20), (x, 32), (x - 8, 20)]), '#dfe6ec', 4.6, sh=.5, gl=.9); t.sheet(t.poly([(x + 2, 34), (x + 15, 39), (x + 2, 46)]), c, 4.4, sh=.4)
    frame(t, 6, '#6a4326', 3)

@mat('washi')
def _(t): t.col[:] = 246; t.paper(4, 60); t.keep = 0
