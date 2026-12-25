# Terres Pliées — atelier de papier : couche de base pour peindre des matières raccordables en 128 x 128.
# Chaque matière porte une couleur, un relief (pentes), une brillance et une zone lumineuse.
import numpy as np
from PIL import Image, ImageDraw
S = 128; K = 4; W = S * K
yy, xx = np.mgrid[0:S, 0:S].astype(np.float32)
fx = np.fft.fftfreq(S)[None, :]; fy = np.fft.fftfreq(S)[:, None]

def hexa(c):
    if isinstance(c, str): return np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
    return np.array(c, np.float32)
def blur(a, s, sy=None):
    sy = s if sy is None else sy; k = np.exp(-2 * np.pi ** 2 * (fx ** 2 * s * s + fy ** 2 * sy * sy)); return np.fft.ifft2(np.fft.fft2(a) * k).real.astype(np.float32)
def shift(a, dx, dy):
    ix, iy = int(np.floor(dx)), int(np.floor(dy)); u, v = dx - ix, dy - iy; r = lambda i, j: np.roll(np.roll(a, iy + j, 0), ix + i, 1)
    return (r(0, 0) * (1 - u) + r(1, 0) * u) * (1 - v) + (r(0, 1) * (1 - u) + r(1, 1) * u) * v
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

class Tex:
    def __init__(s, name, base='#ffffff', clear=False):
        h = 7
        for c in name: h = (h * 16777619 ^ ord(c)) & 0xffffffff
        s.name = name; s.r = np.random.default_rng(h); s.col = np.ones((S, S, 3), np.float32) * hexa(base); s.h = np.zeros((S, S), np.float32); s.gx = np.zeros((S, S), np.float32); s.gy = np.zeros((S, S), np.float32)
        s.a = np.zeros((S, S), np.float32) if clear else np.ones((S, S), np.float32); s.gl = np.full((S, S), .10, np.float32); s.em = np.zeros((S, S), np.float32); s.wrap = not clear; s.avg = None; s.keep = .85; s.relief = 1.
    def u(s, a=0., b=1.): return float(s.r.uniform(a, b))
    def pick(s, l): return l[int(s.r.integers(len(l)))]
    # bruit raccordable : filtre d'un bruit blanc dans le domaine des fréquences
    def noise(s, lo=2, hi=40, beta=1., ax=1., ay=1.):
        f = np.sqrt((fx * S / ax) ** 2 + (fy * S / ay) ** 2); k = np.where((f >= lo) & (f <= hi), 1 / np.maximum(f, 1e-6) ** beta, 0); n = np.fft.ifft2(np.fft.fft2(s.r.normal(size=(S, S))) * k).real; return (n / (n.std() + 1e-9)).astype(np.float32)
    # masque de polygones (unités : pixels de la matière), avec raccord sur les bords
    def poly(s, *ps, wrap=None):
        im = Image.new('L', (W, W), 0); d = ImageDraw.Draw(im); wr = s.wrap if wrap is None else wrap
        for p in ps:
            p = np.asarray(p, np.float32); x0, y0 = p.min(0); x1, y1 = p.max(0)
            for ox in ((-S, 0, S) if wr else (0,)):
                if x1 + ox < 0 or x0 + ox > S: continue
                for oy in ((-S, 0, S) if wr else (0,)):
                    if y1 + oy < 0 or y0 + oy > S: continue
                    d.polygon([((x + ox) * K, (y + oy) * K) for x, y in p], fill=255)
        return np.asarray(im.resize((S, S), Image.BOX), np.float32) / 255
    def rect(s, x0, y0, x1, y1, **k): return s.poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], **k)
    def disc(s, x, y, r, ry=None, n=40, **k): ry = r if ry is None else ry; t = np.linspace(0, 6.2832, n, endpoint=False); return s.poly(np.stack([x + np.cos(t) * r, y + np.sin(t) * ry], 1), **k)
    def line(s, pts, w=1., wrap=None):
        ps = []
        for (x0, y0), (x1, y1) in zip(pts[:-1], pts[1:]):
            l = np.hypot(x1 - x0, y1 - y0) or 1; nx, ny = -(y1 - y0) / l * w / 2, (x1 - x0) / l * w / 2; ps.append([(x0 + nx, y0 + ny), (x1 + nx, y1 + ny), (x1 - nx, y1 - ny), (x0 - nx, y0 - ny)])
        return s.poly(*ps, wrap=wrap)
    def ring(s, x, y, r, w=1., n=48): t = np.linspace(0, 6.2832, n + 1); return s.line(np.stack([x + np.cos(t) * r, y + np.sin(t) * r], 1), w)
    # une feuille posée : ombre portée, bord éclairé, épaisseur
    def sheet(s, m, c, lift=1., sh=.42, sr=1.7, so=(.7, 1.6), gl=None, em=None, rim=14, k=1.):
        if sh:
            q = blur(shift(m, *so), sr) * (1 - m) * sh * k; q = np.clip(q, 0, 1)[..., None]; s.col *= 1 - q * np.array([.92, .96, .84], np.float32)
        c = c if isinstance(c, np.ndarray) and c.ndim == 3 else hexa(c); mm = np.clip(m * k, 0, 1); s.col += (c - s.col) * mm[..., None]; s.a = np.maximum(s.a, mm)
        if rim: e = np.clip(m - shift(m, .4, 1), 0, 1); f = np.clip(m - shift(m, -.4, -1), 0, 1); s.col += ((e - f * .8) * rim * k)[..., None]
        if m.max() > .5: s.gx *= 1 - mm; s.gy *= 1 - mm; r = (s.h * mm).sum() / max(mm.sum(), 1); s.h = s.h * (1 - mm) + mm * (r + (s.h - r) * .18 + lift)
        if gl is not None: s.gl += (gl - s.gl) * mm
        if em is not None: s.em += (em - s.em) * mm
        else: s.em *= 1 - mm
        return s
    def ink(s, m, c, k=1., h=0.): s.col += (hexa(c) - s.col) * np.clip(m * k, 0, 1)[..., None]; s.h += m * h; return s
    def add(s, v, h=0.): s.col += (v if v.ndim == 3 else v[..., None]); s.h += h * v; return s
    # fibres et pulpe
    def paper(s, amt=5., fib=60, w=.5, hk=.10):
        n = s.noise(3, 14, 1.2) * .55 + s.noise(20, 60, .3) * .55; s.col += (n * amt)[..., None]; s.h += n * hk; L, D = [], []
        for _ in range(fib):
            x, y, a = s.u(0, S), s.u(0, S), s.u(0, 6.28); pts = [(x, y)]
            for _ in range(int(s.u(4, 10))): x += np.cos(a) * 2.2; y += np.sin(a) * 2.2; a += s.u(-.45, .45); pts.append((x, y))
            (L if s.u() < .62 else D).append(pts)
        for P, v in ((L, 1), (D, -1)):
            if not P: continue
            m = np.zeros((S, S), np.float32)
            for p in P: m = np.maximum(m, s.line(p, w)) if len(P) < 12 else m
            if len(P) >= 12: m = s.lines(P, w)
            s.col += (m * v * amt * 2.6)[..., None]; s.h += m * .22
        return s
    def lines(s, P, w=1.):
        ps = []
        for pts in P:
            for (x0, y0), (x1, y1) in zip(pts[:-1], pts[1:]):
                l = np.hypot(x1 - x0, y1 - y0) or 1; nx, ny = -(y1 - y0) / l * w / 2, (x1 - x0) / l * w / 2; ps.append([(x0 + nx, y0 + ny), (x1 + nx, y1 + ny), (x1 - nx, y1 - ny), (x0 - nx, y0 - ny)])
        return s.poly(*ps)
    # cellules : renvoie numéro, distance au bord, centre
    def cells(s, n, sx=1., sy=1., jit=.8, warp=0.):
        c = int(round(np.sqrt(n * sy / sx))) or 1; l = max(1, int(round(n / c))); P = []
        for j in range(l):
            for i in range(c): P.append(((i + .5 + (j % 2) * .5 * (jit < .7) + s.u(-.5, .5) * jit) * S / c, (j + .5 + s.u(-.5, .5) * jit) * S / l))
        P = np.array(P, np.float32); X, Y = xx + .5, yy + .5
        if warp: X = X + s.noise(2, 8) * warp; Y = Y + s.noise(2, 8) * warp
        dx = (X[..., None] - P[:, 0] + S / 2) % S - S / 2; dy = (Y[..., None] - P[:, 1] + S / 2) % S - S / 2; d = np.sqrt((dx / sx) ** 2 + (dy / sy) ** 2); o = np.argsort(d, 2)[..., :2]; d1 = np.take_along_axis(d, o[..., :1], 2)[..., 0]; d2 = np.take_along_axis(d, o[..., 1:2], 2)[..., 0]
        i = o[..., 0]; return i, (d2 - d1) * .5, np.take_along_axis(dx, o[..., :1], 2)[..., 0], np.take_along_axis(dy, o[..., :1], 2)[..., 0], len(P)
    # papier froissé : chaque facette a sa pente ; les arêtes accrochent la lumière
    def crumple(s, n=10, slope=.5, tone=16, edge=14, m=None, jit=.95, sx=1., sy=1.):
        i, e, _, _, c = s.cells(n, sx, sy, jit); a = s.r.uniform(0, 6.2832, c); k = s.r.uniform(.35, 1., c) * slope; gx = (np.cos(a) * k)[i].astype(np.float32); gy = (np.sin(a) * k)[i].astype(np.float32); q = np.ones((S, S), np.float32) if m is None else m
        s.gx += gx * q; s.gy += gy * q; v = (-gx * .55 - gy * .85) / max(slope, 1e-3) * tone; l = smooth(1.2, 0, e) * edge * (.4 + .6 * (s.noise(2, 8) > -.3)); s.col += ((v + l) * q)[..., None]; s.h += l * .02 * q; return i, e
    def corrugate(s, y0, y1, c0, c1, p=8., dark='#6b4a2c'):  # tranche de carton ondulé
        m = s.rect(0, y0, S, y1); s.ink(m, dark); t = np.sin((xx + .5) / p * 2 * np.pi) * .5 + .5; c = (y0 + y1) / 2; A = (y1 - y0) / 2 - 1.6; w = smooth(2.1, .9, np.abs(yy + .5 - (c + (t * 2 - 1) * A)) / np.sqrt(1 + (np.cos((xx + .5) / p * 2 * np.pi) * A * 2 * np.pi / p) ** 2) * 1.15); s.sheet(w * m, c0, 1.2, sh=.3); 
        for y in (y0, y1 - 1.6): s.sheet(s.rect(0, y, S, y + 1.6), c1, 1., sh=.35)
        return s
    def tint(s, c, k): s.col += (hexa(c) - s.col) * k; return s
    def bake(s, k=.5, ao=.05, rel=None):  # lumière douce dans la couleur : reste lisible sans relief calculé
        h = blur(s.h, .55); gx = s.gx + (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * .5; gy = s.gy + (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * .5
        if not s.wrap: gx *= s.a; gy *= s.a
        s.nx = gx * s.relief; s.ny = gy * s.relief; v = np.clip(-gx * .35 - gy * .65, -1.2, 1.2) * -26 * k * -1; oc = np.clip(blur(s.h, 3.2) - s.h, 0, 4) * ao; s.col += v[..., None]; s.col *= (1 - np.clip(oc, 0, .35))[..., None]; return s
    def finish(s, avg):
        s.bake(.30); t = s.avg if s.avg is not None else avg
        if t is not None and s.keep:
            w = (s.a > .35); c = s.col[w].mean(0); s.col = s.col + np.clip((hexa(t) - c) * s.keep, -11, 11)
        if not s.wrap or s.a.min() < .02:  # couleur prolongée sous les découpes : pas de liseré
            m = (s.a > .5).astype(np.float32); c = s.col * m[..., None]; q = m.copy(); out = s.col.copy(); k = m.copy()
            for r in (1, 2, 4, 9, 20):
                b = blur(q, r); f = np.stack([blur(c[..., i], r) for i in range(3)], 2) / np.maximum(b, 1e-4)[..., None]; z = (k < .5) & (b > .02); out[z] = f[z]; k[z] = 1
            out[k < .5] = s.col[s.a > .35].mean(0) if (s.a > .35).any() else 128; s.col = np.where((s.a > .5)[..., None], s.col, out)
        n = np.sqrt(s.nx ** 2 + s.ny ** 2 + 1); g = lambda v: np.clip(v / n * .5 + .5, 0, 1) * 255
        c = np.clip(s.col, 0, 255); return dict(col=c.astype(np.uint8), a=(np.clip(s.a, 0, 1) * 255).astype(np.uint8), nx=g(-s.nx).round().astype(np.uint8), ny=g(-s.ny).round().astype(np.uint8), gl=(np.clip(s.gl, 0, 1) * 255).astype(np.uint8), em=(np.clip(s.em, 0, 1) * 255).astype(np.uint8))
