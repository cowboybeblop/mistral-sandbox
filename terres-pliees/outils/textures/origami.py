# Terres Pliées — la charte « papier » : les matières les plus vues sont repeintes en aplats, plis nets et feuilles découpées.
# Plus de bois veiné, de terre granuleuse ni de feuillage peint : du carton ondulé, du kraft empilé, des pans pliés.
import numpy as np
import matieres as M
from matieres import P, mat, mul, mix, scatter, leafs, corolla, wobble, gems
from papier import *
CRAFT = '#fff3dc'

def pli(t, n=2, pente=.3, ton=11, jit=.32, trait=.45, m=None):  # la feuille repliée en triangles, puis rouverte
    q = S / n; V = [[((i + t.u(-jit, jit)) * q, (j + t.u(-jit, jit)) * q) for i in range(n)] for j in range(n)]; v = lambda i, j: (V[j % n][i % n][0] + (i // n) * S, V[j % n][i % n][1] + (j // n) * S); L = []; gx = np.zeros((S, S), np.float32); gy = gx.copy(); w = gx.copy(); T = gx.copy()
    for j in range(n):
        for i in range(n):
            a, b, c, d = v(i, j), v(i + 1, j), v(i + 1, j + 1), v(i, j + 1); L += [[a, b], [a, d]]
            for tri in (((a, b, c), (a, c, d)) if t.u() < .5 else ((a, b, d), (b, c, d))):
                k = t.poly(tri); r, g = t.u(0, 6.283), t.u(.35, 1) * pente; gx += k * np.cos(r) * g; gy += k * np.sin(r) * g; T += k * (-np.sin(r) * .8 - np.cos(r) * .5) * (g / pente) * ton; w += k
            L.append([a, c] if tri == (a, c, d) else [b, d])
    w = np.maximum(w, 1e-3); q = 1 if m is None else m; t.gx += gx / w * q; t.gy += gy / w * q; l = t.lines(L, 1.); t.col += ((T / w) * q)[..., None]; t.col += (hexa('#ffffff') - t.col) * (l * trait * .5 * q)[..., None]; t.col -= (shift(l, .8, 1.) * (1 - l) * ton * .55 * q)[..., None]
def carte(t, c, amt=4., fib=50): t.col[:] = hexa(c); t.keep = 0; t.paper(amt, fib); return t
def tranche(t, m, k=.5, w=1.4, c=CRAFT):  # l'âme claire au bord du bas d'une feuille
    e = np.clip(m - shift(m, 0, -w), 0, 1) + np.clip(m - shift(m, 0, w), 0, 1) * .45; t.col += (hexa(c) - t.col) * (np.clip(e, 0, 1) * k)[..., None]
def strates(t, C, H, wob=1.2, k=.45, sh=.5):  # feuilles empilées, vues par la tranche
    y = 0; B = []
    for c, h in zip(C, H): B.append((y, h, c)); y += h
    n = t.noise(1, 5, 1.3) * wob; f = lambda y0: np.clip(yy + .5 - y0 - n * (0 if y0 in (0, S) else 1) + .5, 0, 1)
    for i, (y0, h, c) in enumerate(B): m = f(y0) * (1 - f(y0 + h)); t.col += (hexa(c) - t.col) * m[..., None]
    for y0, h, c in B[1:] + [(0, 0, None)]:
        d = yy + .5 - y0 - (n if y0 else 0); t.col *= 1 - (np.exp(-np.clip(d, 0, 99) / 3.2) * (d > 0) * sh * .5)[..., None]; e = np.clip(1.5 - np.abs(d + .8), 0, 1); t.col += (hexa(CRAFT) - t.col) * (e * k)[..., None]; t.gy += np.exp(-np.abs(d) / 2) * .35 * np.sign(d)
def onde(t, n, k=.5, ton=9, vert=True):  # carton ondulé : plis réguliers
    u = ((xx if vert else yy) + .5) / S * n; f = u % 1; s = np.where(f < .5, 1., -1.) * smooth(0, .06, np.minimum(np.abs(f - .5), np.minimum(f, 1 - f))); (t.gx if vert else t.gy)[:] += s * k; t.col += (s * -ton)[..., None]; e = np.clip(1 - np.abs(f - .5) * S / n / .9, 0, 1); t.col += (hexa('#ffffff') - t.col) * (e * .22)[..., None]
def gemmes(t, n, base, joint, amp=12, k=.45, jit=.75, pans=5, bord=2.4, sx=1.12):  # galets pliés : pans qui partent du centre
    i, e, dx, dy, c = t.cells(n, sx, 1, jit, 0.); m = smooth(1.1, bord, e); t.col[:] = hexa(joint); a0 = t.r.uniform(0, 6.28, c)[i]; a = (np.arctan2(dy, dx) - a0) % 6.2832; s = np.floor(a / 6.2832 * pans); ang = a0 + (s + .5) / pans * 6.2832; v = t.r.uniform(-1, 1, c)[i]; T = -np.sin(ang) * .8 - np.cos(ang) * .5
    t.sheet(m, np.ones((S, S, 3), np.float32) * hexa(base) + (v * amp * .5 + T * amp)[..., None], 2., sh=.5, sr=1.8); t.gx += np.cos(ang) * k * m; t.gy += np.sin(ang) * k * m; f = a / 6.2832 * pans % 1; r = np.hypot(dx, dy); l = np.clip(1 - np.minimum(f, 1 - f) * 6.2832 / pans * r, 0, 1) * m; t.col += (hexa('#ffffff') - t.col) * (l * .22)[..., None]; h = np.clip(1 - np.abs(e - bord), 0, 1); t.col += (hexa(CRAFT) - t.col) * (h * .3)[..., None]; return m

# ------------------------------------------------------------------ sols
@mat('grass_top')
def _(t): carte(t, '#e6ebdb', 5, 70); pli(t, 2, .16, 6, trait=.35); M.scraps(t, 5, ('#d3dbc2', '#f7faf0'), (2, 4.5), .5, .8)
TERRE = ['#b98455', '#9b6a42', '#c4925f', '#8d5e39', '#ad7a4d', '#a06e45', '#bd8a5a', '#93643d']
@mat('dirt', 'grass_side')
def terre(t): carte(t, '#a5744a'); strates(t, TERRE, [18, 13, 17, 14, 19, 12, 20, 15], 1.7); pli(t, 2, .16, 5, trait=.25); t.paper(5, 70)
@mat('dirt_top')
def _(t): carte(t, '#ab7a4e', 6, 90); pli(t, 2, .22, 8); M.scraps(t, 4, ('#94653e', '#c2925f'), (3, 6), .6, .85)
@mat('farmland')
def _(t): carte(t, '#8f5f3a', 5, 60); onde(t, 4, .75, 16, False)
@mat('path')
def _(t): gemmes(t, 7, '#dcc297', '#a98558', 7, .16, .8, 4, 2.8, 1.25); t.paper(5, 60); t.keep = 0
@mat('sand')
def _(t): # jardin sec : le râteau laisse des plis
    carte(t, '#ecd6a3', 4, 40); w = np.sin(xx / S * 6.2832) * 5 + np.sin(xx / S * 12.566 + 1) * 1.6; f = ((yy + .5 + w) / 16) % 1; s = np.where(f < .62, -1., 1.6) * smooth(0, .07, np.minimum(np.abs(f - .62), np.minimum(f, 1 - f))); t.gy += s * .2; t.col += (s * -4.5)[..., None]; e = np.clip(1 - np.abs(f - .62) * 16 / 1.1, 0, 1); t.col += (hexa('#fffaf0') - t.col) * (e * .5)[..., None]
@mat('sandstone')
def _(t): carte(t, '#e2c78f'); strates(t, ['#ecd5a2', '#dcbd83', '#e6cb95', '#d2ae72', '#e9d09c', '#d8b87d'], [24, 17, 26, 15, 25, 21], .9); t.paper(4, 60)
@mat('sandstone_top')
def _(t): carte(t, '#e8d09b', 4, 70); pli(t, 2, .12, 5)
@mat('clay')
def _(t): carte(t, '#93a9c2', 4, 40); onde(t, 8, .22, 5, False); pli(t, 2, .1, 4, trait=.2)
@mat('snow', 'snow_side')
def _(t): carte(t, '#f6f8fc', 2, 40); pli(t, 2, .13, 3.2, trait=.6); t.gl += (t.r.uniform(size=(S, S)) > .99) * .8
@mat('mud')
def _(t):
    carte(t, '#4d4c5b', 4, 50); pli(t, 2, .2, 7, trait=.25); n = t.noise(1, 5, 1.4); m = smooth(.72, .80, n); t.sheet(m, '#33323f', -.6, sh=0, rim=0, gl=.5); e = np.clip(1 - np.abs(n - .76) / .045, 0, 1); t.ink(e, '#6d6b80', .5)
@mat('moss')
def _(t): carte(t, '#7ba85f', 5, 60); pli(t, 3, .3, 9); M.scraps(t, 9, ('#6a9850', '#8dba70', '#a6cf88'), (3, 6.5), .8, .9)
# ------------------------------------------------------------------ pierres
def roche(t, c, n=2, k=.17, ton=6): carte(t, c, 5, 60); pli(t, n, k, ton, .14); return t
@mat('stone')
def pierre(t): roche(t, '#a2a7b9')
M.stone = pierre
@mat('redrock')
def _(t): roche(t, '#d57850', 2, .18, 7)
@mat('bedrock')
def _(t): roche(t, '#33303f', 4, .7, 13)
@mat('env_stone')
def _(t): roche(t, '#54447f', 2, .3, 12); m = t.lines([[(20, 0), (44, 38), (30, 70), (52, 128)]], 1.3); t.ink(m, '#9b7ef0', .7); t.em = np.maximum(t.em, m * .35)
@mat('redband')
def _(t): carte(t, '#e2a06c'); strates(t, ['#e8a877', '#cf6f4b', '#efbf92', '#c9633f', '#dd8d60', '#b2573b', '#e59a6b'], [18, 22, 11, 25, 17, 13, 22], 2.4, .55); pli(t, 2, .16, 5, trait=.25); t.paper(4, 50)
@mat('cobble')
def _(t): gemmes(t, 9, '#a3a7b6', '#62637a', 15, .5, .7, 5, 2.6); t.paper(4, 50); t.keep = 0
M.cobble = P['cobble']
@mat('ancient')
def ancien(t): carte(t, '#c2b594', 5, 60); pli(t, 2, .14, 6); q = t.rect(11, 11, 117, 117) - t.rect(13.5, 13.5, 114.5, 114.5); t.ink(q, '#8f8261', .6, -1.); m = smooth(1.15, 1.25, t.noise(2, 8, 1.4)); t.sheet(m, '#93a976', .7, sh=.35, sr=1.2)
M.ancient = ancien
def briques(t, a, b, joint, h, w, em=None, croix=False):  # modules pliés, glissés les uns dans les autres
    carte(t, joint, 3, 20)
    if em: t.em[:] = em
    for r in range(S // h):
        for c in range(S // w):
            x, y, g = c * w + (r % 2) * w // 2, r * h, 1.3; A, B_, C, D = (x + g, y + g), (x + w - g, y + g), (x + w - g, y + h - g), (x + g, y + h - g); k = mix(a, b, t.u()); t.sheet(t.poly([A, B_, C, D]), k, 2., sh=.5, sr=1.5, em=0 if em else None)
            if croix:
                O = ((A[0] + C[0]) / 2, (A[1] + C[1]) / 2)
                for (p, q), gx, gy, v in (((A, B_), 0, -.3, 1.07), ((B_, C), .3, 0, .97), ((C, D), 0, .3, .90), ((D, A), -.3, 0, 1.0)): m = t.poly([p, q, O]); t.ink(m, mul(k, v), 1); t.gx += m * gx; t.gy += m * gy
                t.ink(t.lines([[A, C], [B_, D]], 1.), '#ffffff', .28)
            else:
                f = 1 if t.u() < .5 else -1; T = [A, B_, D] if f > 0 else [A, B_, C]; m = t.poly(T); z = t.poly([A, B_, C, D]) - m; t.ink(m, mul(k, 1.08), 1); t.ink(z, mul(k, .93), 1); t.gy += (z - m) * .16; t.gx += (z - m) * .16 * f; t.ink(t.lines([[B_, D] if f > 0 else [A, C]], 1.), '#ffffff', .3)
    t.paper(4, 60)
@mat('bricks')
def _(t): briques(t, '#d27452', '#ba5d40', '#efdcc4', 32, 64)
@mat('stonebricks')
def _(t): briques(t, '#b6bac8', '#a3a8b8', '#777b8e', 64, 64, croix=True)
@mat('env_bricks')
def _(t): briques(t, '#6a56a4', '#54438a', '#a58cf0', 32, 64, em=.35)
# ------------------------------------------------------------------ bois : carton ondulé, kraft, rouleaux
BOIS = dict(oak=('#93683f', '#dcb47c', '#cf9f63'), cherry=('#8c4d50', '#f0c8b8', '#e0a293'), pine=('#5f6480', '#c3c6d6', '#99a5bd'), maple=('#cdb597', '#efdcb8', '#e3bb78'))
def tronc(t, k):
    c = BOIS[k][0]; carte(t, c, 4, 30); onde(t, 8, .55, 13)
    for _ in range(3): x, y, w, h = t.u(0, S), t.u(0, S), t.pick([16, 32]), t.u(16, 34); x = round(x / 16) * 16; m = t.poly([(x, y + t.u(-3, 3)), (x + w, y + t.u(-3, 3)), (x + w, y + h + t.u(-4, 4)), (x + w * .5, y + h + t.u(-5, 5)), (x, y + h)]); t.sheet(m, mul(c, 1.16 if t.u() < .6 else .84), 1.2, sh=.45, sr=1.5); tranche(t, m, .4)
def rouleau(t, a, d, tours=7.5):  # rouleau de papier vu par la tranche
    carte(t, a, 3, 20); X, Y = xx - 63.5, yy - 63.5; r = np.hypot(X, Y); th = np.arctan2(Y, X) / 6.2832; f = (r / 63.5 * tours - th) % 1; w = 63.5 / tours; l = np.clip(1.15 - np.abs(f - .5) * w, 0, 1); t.gx += X / np.maximum(r, 1) * np.where(f < .5, -.3, .3); t.gy += Y / np.maximum(r, 1) * np.where(f < .5, -.3, .3); t.col += ((.5 - np.abs(((f + .5) % 1) - .5)) * 16 - 4)[..., None]; t.ink(l, d, .75); c = smooth(63, 66, r); t.ink(c, d, .55); t.ink(np.clip(1.4 - np.abs(r - 63.5), 0, 1), CRAFT, .6)
def planches(t, a, b, rangs=4, joint=True):  # lattes de kraft posées à clin
    carte(t, b, 3, 10); h = S // rangs
    for r in range(rangs - 1, -1, -1):
        y = r * h; k = mix(a, b, t.u(.0, 1.)); m = t.rect(0, y, S, y + h - .5, wrap=False) if r else t.rect(0, 0, S, h - .5, wrap=False); t.sheet(m, k, 1.8, sh=.55, sr=2., so=(0, 2.)); tranche(t, m, .55, 1.6); t.gy += m * .10
        if joint: x = t.u(8, S - 8) if r % 2 else t.u(30, 98); t.ink(t.rect(x, y + 1.5, x + 1.3, y + h - 1.5, wrap=False), mul(b, .72), .8, -1); t.ink(t.rect(x + 1.3, y + 1.5, x + 2.4, y + h - 1.5, wrap=False), CRAFT, .4)
    t.paper(4.5, 80)
for _k in BOIS:
    P['log_' + _k] = (lambda k: lambda t: tronc(t, k))(_k); P['log_' + _k + '_top'] = (lambda k: lambda t: rouleau(t, BOIS[k][1], mul(BOIS[k][0], .8)))(_k); P['planks_' + _k] = (lambda k: lambda t: planches(t, BOIS[k][1], BOIS[k][2]))(_k)
M.planks = lambda t, k, joint=None, c=None: planches(t, BOIS[k][1] if k in BOIS else (c or '#dcb47c'), BOIS[k][2] if k in BOIS else (joint or '#cf9f63'))
@mat('env_log')
def _(t): carte(t, '#2f284c', 3, 20); onde(t, 8, .5, 9); m = t.lines([[(24, 0), (24, 40), (40, 56), (40, 128)], [(88, 0), (88, 128)]], 1.6); t.ink(m, '#54dcc4', .85); t.em = np.maximum(t.em, np.clip(m + blur(m, 2) * .7, 0, 1) * .55)
@mat('shelf_wood')
def _(t): planches(t, '#7a4e33', '#643d27', 4, False)
@mat('gold_trim')
def _(t):
    carte(t, '#8e2f2a', 4, 30)
    for y0, y1 in ((0, 14), (114, 128)): m = t.rect(0, y0, S, y1, wrap=False); t.sheet(m, '#eab64a', 1.4, sh=.45, gl=.95)
    for x in (32, 96):
        for r, c, g in ((34, '#eab64a', .95), (26, '#8e2f2a', .1), (18, '#f2c862', .95), (8, '#8e2f2a', .1)): m = t.poly([(x, 64 - r), (x + r, 64), (x, 64 + r), (x - r, 64)]); t.sheet(m, c, 1., sh=.4, gl=g)
# ------------------------------------------------------------------ cimes : pans pliés et quelques découpes
def cime(t, c, k=.36, ton=13): carte(t, c, 4, 30); pli(t, 2, k, ton, .34, .5)
@mat('leaves_oak')
def _(t): cime(t, '#83b562'); leafs(t, scatter(t, 7, (15, 21), (11, 15)), '#98c776', '#7dac5c', 1.2, .42)
@mat('leaves_cherry')
def _(t):
    cime(t, '#f6bfd0', .3, 9)
    for _ in range(6): corolla(t, t.u(0, S), t.u(0, S), 5, t.u(9, 13), 4.6, '#fde3ea', '#f8cfdb', '#f5b83e', t.u(0, 6), 1.2)
@mat('leaves_pine')
def _(t):
    cime(t, '#4f8f82', .38, 12)
    for _ in range(6):
        x, y, a = t.u(0, S), t.u(0, S), t.u(0, 6.28); leafs(t, [(x, y, a + d, 17 - abs(d) * 5, 3.6) for d in (-.9, -.45, 0, .45, .9)], '#66a798', '#478174', .9, .35, vein=False)
@mat('leaves_maple')
def _(t):
    cime(t, '#e27c45', .36, 13)
    for _ in range(6):
        x, y, a = t.u(0, S), t.u(0, S), t.u(0, 6.28); leafs(t, [(x, y, a + d, 14 - abs(d) * 2.6, 6.4) for d in (-1.9, -1., 0, 1., 1.9)], '#f3a45c', '#d56a38', 1., .4, vein=False)
@mat('env_leaves')
def _(t): cime(t, '#7d6ae0', .4, 14); m = leafs(t, scatter(t, 6, (13, 19), (9, 12)), '#a796f5', '#6f5cd0', 1.2, .42); m = leafs(t, scatter(t, 3, (9, 13), (6, 8)), '#8af0e0', '#58c9c4', 1.2, .4, em=.45)
@mat('env_grass_top')
def _(t): carte(t, '#4b3a8c', 4, 50); pli(t, 2, .24, 9, trait=.3); M.scraps(t, 4, ('#5f4ca8', '#3d2f78'), (3, 6), .6, .9); m = t.poly(*[[(x, y), (x + 4, y + 2), (x + 1, y + 5)] for x, y in [(t.u(0, S), t.u(0, S)) for _ in range(7)]]); t.sheet(m, '#74e6e0', .6, sh=.2, em=.6)
@mat('env_dirt', 'env_grass_side')
def _(t): carte(t, '#352a58'); strates(t, ['#3d3164', '#2d244c', '#463871', '#2a2147', '#3a2e5f', '#322853'], [22, 18, 24, 17, 26, 21], 1.7, .16); pli(t, 2, .18, 5, trait=.15)
# ------------------------------------------------------------------ cartons, tuiles, murs
for _n, _c in dict(white='#f8f4ea', red='#dc4b3e', blue='#3f6cc0', yellow='#f5c945', green='#62a75f', pink='#f5a6bd', black='#3a3743', orange='#ee8a3e').items():
    def _f(c):
        def g(t): # une feuille d'origami pliée en quatre, puis en deux
            carte(t, c, 4, 60); A = [(0, 0), (S, 0), (S, S), (0, S)]; O = (64, 64)
            for p, q, gx, gy, v in ((A[0], A[1], 0, -.07, 1.03), (A[1], A[2], .07, 0, .985), (A[2], A[3], 0, .07, .96), (A[3], A[0], -.07, 0, 1.01)): m = t.poly([p, q, O], wrap=False); t.gx += m * gx; t.gy += m * gy; t.col *= (1 + m * (v - 1))[..., None]
            t.ink(t.lines([[A[0], A[2]], [A[1], A[3]]], 1.), '#ffffff', .20)
        return g
    P['paper_' + _n] = _f(_c)
@mat('whitewall')
def _(t): carte(t, '#f6efe0', 4, 90); pli(t, 1, .05, 2.4, .1, .35)
def tuiles(t, a, b):  # écailles de papier, chacune bordée de clair
    carte(t, mul(b, .8), 3, 10)
    for r in range(5, -2, -1):
        y = r * 26 - 2 if False else r * 25.6
        for c in range(-1, 5):
            x = c * 32 + (r % 2) * 16 + 16; k = mix(a, b, t.u()); m = np.maximum(t.disc(x, y + 14, 16, 15, wrap=False), t.rect(x - 16, y - 14, x + 16, y + 14, wrap=False)); t.sheet(m, k, 1.6, sh=.55, sr=1.8, so=(0, 2.)); e = t.disc(x, y + 14, 16, 15, wrap=False) - t.disc(x, y + 14, 14.3, 13.3, wrap=False); e *= yy > y + 13; t.ink(np.clip(e, 0, 1), CRAFT, .62); q = t.disc(x, y + 14, 10, 9.4, wrap=False) - t.disc(x, y + 14, 8.8, 8.2, wrap=False); t.ink(np.clip(q, 0, 1) * (yy > y + 13), mul(k, 1.25), .7); l = t.rect(x - .6, y - 4, x + .6, y + 27, wrap=False); t.ink(l * m, mul(k, 1.18), .6); t.gx += np.clip((xx - x) / 16, -1, 1) * .22 * m
    t.paper(3.5, 40)
@mat('tile_red')
def _(t): tuiles(t, '#da5446', '#c04238')
@mat('tile_blue')
def _(t): tuiles(t, '#5b84bd', '#456da6')
@mat('hay')
def _(t):
    carte(t, '#e3b95f', 4, 20); onde(t, 21, .5, 13)
    for y in (26, 94): m = t.rect(0, y, S, y + 9, wrap=False); t.sheet(m, '#d8584a', 1.4, sh=.45); tranche(t, m, .5)
@mat('hay_top')
def _(t): i, e, dx, dy, c = t.cells(110, 1, 1, .5); v = t.r.uniform(-1, 1, c)[i]; r = np.hypot(dx, dy); t.col[:] = hexa('#b98a3c'); t.keep = 0; m = smooth(6, 5.2, r); t.sheet(m, np.ones((S, S, 3), np.float32) * hexa('#efcf7c') + (v * 9)[..., None], 1.4, sh=.45); t.ink(smooth(3.6, 2.9, r), '#a87a32', .8, -1); t.paper(3, 20)
def ruban(t, m, c='#e9d9b0'): t.sheet(m, c, .8, sh=.3, sr=1.2, gl=.35); tranche(t, m, .3)
@mat('crate')
def _(t): # carton d'expédition : adhésif, flèches, tampon
    carte(t, '#cfa06a', 5, 70); onde(t, 32, .05, 1.6); ruban(t, t.rect(50, 0, 78, 40, wrap=False)); t.ink(t.lines([[(0, 64), (S, 64)]], 1.), '#a87c49', .5, -.6)
    for x in (22, 38): t.ink(np.maximum(t.poly([(x, 78), (x + 7, 88), (x - 7, 88)]), t.rect(x - 2, 87, x + 2, 104)), '#7a4d2a', .85)
    t.ink(t.rect(14, 107, 46, 109), '#7a4d2a', .85); q = t.ring(92, 92, 14, 2.); t.ink(q, '#c9483b', .8); leafs(t, [(92, 100, a, 14, 6) for a in (-2.4, -1.57, -.75)], '#c9483b', '#b23c30', .1, 0, vein=False)
@mat('crate_top')
def _(t):
    carte(t, '#c08f59', 4, 20); t.ink(t.rect(8, 8, 120, 120, wrap=False), '#6d4726', .75, -3)
    for k in range(13): x, y, r = 22 + (k % 4) * 28 + t.u(-4, 4), 22 + (k // 4) * 28 + t.u(-4, 4), t.u(13, 16); c = t.pick(['#e2503f', '#f0913f', '#8bbb5a', '#f2c14e']); M.scraps and None; pts = [(x + np.cos(a) * r, y + np.sin(a) * r) for a in np.linspace(0, 6.283, 7)[:-1]]; m = t.poly(pts, wrap=False); t.sheet(m, c, 2.4, sh=.5); [t.ink(t.poly([pts[i], pts[(i + 1) % 6], (x, y)], wrap=False), mul(c, v), 1) for i, v in enumerate((.86, .94, 1.04, 1.12, 1.06, .95))]; t.sheet(t.poly([(x - 2, y - 2), (x + 5, y - 6), (x + 2, y + 2)], wrap=False), '#6da04b', .8, sh=.3)
    for r in ((0, 0, 128, 9), (0, 119, 128, 128), (0, 0, 9, 128), (119, 0, 128, 128)): m = t.rect(*r, wrap=False); t.sheet(m, '#d9ac74', 1.8, sh=.5)
def coffre(t):  # boîte laquée, cordon rouge et blanc
    carte(t, '#4a63a8', 4, 50); pli(t, 1, .08, 4, .05, .25)
    for i, (x, y) in enumerate([(0, 0), (S, 0), (0, S), (S, S)]): m = t.disc(x, y, 30, wrap=False); t.sheet(m, '#5b76bd', .8, sh=.3); [t.ink(t.ring(x, y, r, 1.4), '#dfe6f7', .55) for r in (28, 20, 12)]
@mat('chest')
def _(t):
    coffre(t); m = t.rect(0, 40, S, 47, wrap=False); t.sheet(m, '#f3ede0', 1., sh=.4); m = t.rect(0, 47, S, 54, wrap=False); t.sheet(m, '#d9483c', 1., sh=.4)
    leafs(t, [(64, 47, a, 26, 13) for a in (.35, 2.8)], '#d9483c', '#b8392f', 1.2, .4, vein=False); m = t.disc(64, 50, 13, wrap=False); t.sheet(m, '#f0bc4c', 2., sh=.5, gl=.95); t.ink(np.maximum(t.disc(64, 47.5, 3.4), t.poly([(62, 48), (66, 48), (67.5, 57), (60.5, 57)])), '#4a3320', .9, -1.4)
@mat('chest_top')
def _(t):
    coffre(t)
    for a in ((57, 0, 64, S), (0, 57, S, 64)): t.sheet(t.rect(*a, wrap=False), '#f3ede0', 1., sh=.35)
    for a in ((64, 0, 71, S), (0, 64, S, 71)): t.sheet(t.rect(*a, wrap=False), '#d9483c', 1., sh=.35)
    leafs(t, [(64, 64, a, 30, 15) for a in (.5, 2.6, 3.7, 5.7)], '#d9483c', '#b8392f', 1.4, .45, vein=False); t.sheet(t.disc(64, 64, 9, wrap=False), '#f0bc4c', 1.6, sh=.5, gl=.95)
# ------------------------------------------------------------------ minerais : les éclats se posent sur la nouvelle pierre
for _n, _cs, _gl, _em in (('ore_graphite', ('#5d5d6b', '#23232c'), .55, None), ('ore_iron', ('#f0c3a2', '#b87a55'), .6, None), ('ore_gold', ('#ffe07a', '#d9981f'), .95, .10), ('ore_jade', ('#7df0b8', '#1f9a66'), .85, .14)): M.ore(_n, _cs, _gl, _em, pierre)
