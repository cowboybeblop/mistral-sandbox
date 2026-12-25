# Terres Pliées — « Sous la Feuille » : matières naturelles peintes en gros grains (32 touches par côté), ombres bleutées, lumières chaudes.
# Le papier reste dessous : chaque touche est un petit carré collé, et la feuille garde ses plis.
import numpy as np
import matieres as M
from matieres import P, mat, mul, mix
from origami import carte, pli, onde, planches, rouleau, tranche, CRAFT
from papier import *
G = 32; Q = S // G
gros = lambda a: np.repeat(np.repeat(a, Q, 0), Q, 1)
fin = lambda a: a.reshape(G, Q, G, Q, *a.shape[2:]).mean((1, 3))
def rampe(R, v, dur=.86):  # v de 0 à 1 ; paliers francs, à peine fondus
    R = np.array([hexa(c) for c in R]); x = np.clip(v, 0, .9999) * (len(R) - 1); i = np.floor(x).astype(int); f = x - i; f = smooth(dur / 2, 1 - dur / 2, f); return R[i] * (1 - f)[..., None] + R[i + 1] * f[..., None]
def pose(t, v, R, rel=.55, fibre=3.5, dur=.86):  # v : grille 32 x 32
    c = rampe(R, v, dur); c = c * (1 + t.r.uniform(-.018, .018, (G, G)))[..., None]; t.col[:] = gros(c.astype(np.float32)); t.keep = 0; V = gros(v.astype(np.float32)); V = blur(V, 1.1); t.gx += (np.roll(V, -1, 1) - np.roll(V, 1, 1)) * -3.2 * rel; t.gy += (np.roll(V, -1, 0) - np.roll(V, 1, 0)) * -3.2 * rel
    u = (xx % Q == 0) | (yy % Q == 0); t.col += (u * 1.6)[..., None]; t.paper(fibre, 40); return t
def blocs(t, n, sx=1.2, jit=.8, warp=2.2, amp=.30, bord=.34, haut=.42, bruit=.10, base=.46, joint=2.2):  # pierres serrées : dessus clair, dessous sombre
    i, e, dx, dy, c = t.cells(n, sx, 1, jit, warp); w = t.r.uniform(-.5, .5, c)[i]; R0 = np.sqrt(S * S / n) * .5; h = np.clip((-dy * .8 - dx * .45) / R0, -1.1, 1.1); g = smooth(joint, 0, e); l = smooth(5.5, 1.5, e) * (h > .15); d = smooth(6., 1.5, e) * (h < -.15)
    v = base + w * amp + h * .13 + l * haut * .55 - d * bord * .6 - g * bord + t.noise(6, 16, .6) * bruit * .5; return fin(v)
def nuees(t, lo=2, hi=9, beta=1.1, amp=.16, base=.5, ax=1., ay=1., grain=.05): return fin(base + t.noise(lo, hi, beta, ax, ay) * amp + t.noise(10, 16, .2) * grain)
def pousse(t, n, C, rmin=.8, rmax=1.9, sh=.5):  # petites touches rondes, en grains entiers
    for _ in range(n):
        x, y, r = t.r.integers(0, G), t.r.integers(0, G), t.u(rmin, rmax); yy2, xx2 = np.mgrid[0:G, 0:G]; dx = (xx2 - x + G / 2) % G - G / 2; dy = (yy2 - y + G / 2) % G - G / 2; m = (np.hypot(dx, dy) <= r).astype(np.float32); s = np.roll(m, (1, 0), (0, 1)) * (1 - m); t.col *= 1 - gros(s)[..., None] * sh * .6; c = t.pick(C); t.ink(gros(m), c, 1., .8); hi = m * (1 - np.roll(m, 1, 0)); t.ink(gros(hi), mix(c, '#ffffff', .35), .8)

PIERRE = ['#474a68', '#5c6080', '#757a99', '#9094ae', '#a9acbf', '#c4c5cf', '#dddbd8']
def pierre(t): pose(t, blocs(t, 11, 1.5, .85, 3., base=.50), PIERRE, .5); pli(t, 2, .10, 3.2, trait=.10)
P['stone'] = pierre; M.stone = pierre
@mat('cobble')
def _(t): pose(t, blocs(t, 16, 1.05, .8, 1.5, amp=.36, bord=.62, joint=3.6, base=.54), PIERRE, .9)
M.cobble = P['cobble']
GRES = ['#8f5f3c', '#b07f4e', '#cb9d63', '#dfb87b', '#efd097', '#f9e4b8']
@mat('sandstone')
def _(t):
    v = nuees(t, 2, 7, 1.2, .10, .58, .35, 1.6); j, i = np.mgrid[0:G, 0:G]; w = np.round(1.3 * np.sin(i / G * 6.283 * 2 + 1)).astype(int); b = (j + w) % 8; v = v + np.where(b == 0, -.34, 0) + np.where(b == 1, .20, 0) + np.where(b == 7, -.12, 0); pose(t, v, GRES, .6)
@mat('sandstone_top')
def _(t): pose(t, blocs(t, 8, 1.2, .8, 3., .16, .22, .2, base=.62), GRES, .4); pli(t, 2, .08, 3, trait=.1)
@mat('sand')
def _(t):
    v = nuees(t, 2, 6, 1.2, .07, .66); j, i = np.mgrid[0:G, 0:G]; w = (j + np.round(1.6 * np.sin(i / G * 6.283) + 1.2 * np.sin(i / G * 12.566 + 1))) % 8; v = v + np.where(w == 0, -.16, 0) + np.where(w == 1, .12, 0); pose(t, v, ['#c08f56', '#d8af70', '#ebca8c', '#f6dfa9', '#fdeec6'], .45); t.gl += (t.r.uniform(size=(S, S)) > .996) * .8
TERRE = ['#4d2f33', '#694138', '#875640', '#a26b49', '#bb8357', '#d39e6b']
@mat('dirt', 'grass_side')
def terre(t): pose(t, blocs(t, 22, 1.25, .95, 2.4, .34, .30, .30, base=.50, joint=1.6), TERRE, .7); pousse(t, 5, ['#c9a27c', '#9aa0b4', '#7c5140'], .6, 1.2)
@mat('dirt_top')
def _(t): pose(t, blocs(t, 26, 1., .95, 2.4, .30, .26, .22, base=.52, joint=1.4), TERRE, .6)
@mat('grass_top')
def _(t): # teinté par le jeu : touches claires et ombres froides
    pose(t, nuees(t, 3, 12, .7, .17, .56, .8, 1.3, .07), ['#93a08e', '#b2bda4', '#cdd6b8', '#e4ead0', '#f6f7e4', '#fffde9'], .75, 3); pli(t, 2, .08, 3, trait=.12)
@mat('moss')
def _(t): pose(t, blocs(t, 24, 1.1, .95, 2., .34, .34, .4, base=.46, joint=1.6), ['#24483c', '#34634a', '#4b8252', '#6ba25a', '#92c067', '#c0dd85'], .8)
@mat('clay')
def _(t): pose(t, nuees(t, 2, 8, 1.2, .12, .55, .5, 1.4), ['#5b6f9c', '#7489b2', '#8fa4c6', '#aabdd6', '#c8d6e6'], .4)
@mat('redrock')
def _(t): pose(t, blocs(t, 10, 1.6, .85, 3., base=.50), ['#6d2c3c', '#8f3c3c', '#b45340', '#d17150', '#e6926a', '#f6b98d'], .5); pli(t, 2, .10, 3, trait=.1)
@mat('redband')
def _(t):
    v = nuees(t, 2, 7, 1.2, .09, .52, .3, 1.6); j, i = np.mgrid[0:G, 0:G]; w = np.round(1.2 * np.sin(i / G * 6.283 + 2)).astype(int); b = (j + w) % 11; v = v + np.select([b == 0, b == 1, b < 5, b == 5], [-.34, .30, .22, -.18], -.06); pose(t, v, ['#74303c', '#a04a3e', '#c96f4c', '#e39a68', '#f2bf8d', '#fbdcb1'], .5)
@mat('snow', 'snow_side')
def _(t): pose(t, nuees(t, 2, 7, 1.2, .10, .72), ['#a9bfe2', '#c8d8f0', '#e2ebf8', '#f4f7fc', '#ffffff'], .4, 2); t.gl += (t.r.uniform(size=(S, S)) > .99) * .8
@mat('mud')
def _(t): pose(t, blocs(t, 14, 1.1, .9, 3., .26, .26, .2, base=.42), ['#272439', '#36344b', '#48475d', '#5e5c70', '#7b7788'], .6); t.gl[:] = .4
@mat('bedrock')
def _(t): pose(t, blocs(t, 12, 1., .9, 2., .4, .5, .5, base=.36), ['#120f1e', '#201c30', '#322d45', '#484160', '#655c80'], 1.)

# ---------------------------------------------------------------- écorces et bois : traits verticaux peints
def ecorce(t, R):
    v = nuees(t, 2, 14, .8, .16, .48, 2.2, .35, .04); j, i = np.mgrid[0:G, 0:G]; w = (i + np.round(.8 * np.sin(j / G * 6.283 * 2 + i // 5)).astype(int)) % 5; v = v + np.where(w == 0, -.32, 0) + np.where(w == 1, .20, 0); pose(t, v, R, .8)
for _k, _R in dict(oak=['#3f2832', '#5d3b38', '#7b5342', '#9a6d4d', '#ba8a5e', '#d7ab7a'], cherry=['#43202f', '#642f3a', '#884548', '#ab5f59', '#c98274', '#e4ab98'], pine=['#2a2b41', '#3d3f58', '#555872', '#70748d', '#9094a8', '#b4b7c4'], maple=['#6d5a60', '#8f7a74', '#b09a89', '#cdb99f', '#e3d3b8', '#f5ead2']).items(): P['log_' + _k] = (lambda R: lambda t: ecorce(t, R))(_R)
def adoucir(R, k):
    q = [[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in R]; m = [sum(v[i] for v in q) / len(q) for i in range(3)]
    return ['#' + ''.join('%02x' % round(m[i] + (v[i] - m[i]) * k) for i in range(3)) for v in q]
def cime(t, R, n=26, k=.74): R = adoucir(R, k); pose(t, blocs(t, n, 1.15, .95, 1.6, .42, .52, .55, base=.44, joint=2.), R, 1.); t.keep = 0
@mat('leaves_oak')
def _(t): cime(t, ['#1f4d4a', '#2e6b4f', '#458a50', '#67a955', '#93c662', '#c6e384'])
@mat('leaves_cherry')
def _(t): cime(t, ['#a8567f', '#cc7096', '#e893ae', '#f7b4c5', '#fdd3da', '#fff0ee'], k=.52)
@mat('leaves_pine')
def _(t): cime(t, ['#15384a', '#1f5259', '#2f6f69', '#478c79', '#6cab8d', '#a0cdaa'], 30)
@mat('leaves_maple')
def _(t): cime(t, ['#7c2a3a', '#a83c35', '#d0562f', '#ec7c36', '#f9a64a', '#ffd077'])

# ---------------------------------------------------------------- les régions du dessous
CRAIE = ['#7f879c', '#a0a6b4', '#bfc0c4', '#d8d5cd', '#ebe6d9', '#fbf7ea']
@mat('chalk')
def _(t):
    v = nuees(t, 2, 8, 1.1, .08, .60, .35, 1.5); j, i = np.mgrid[0:G, 0:G]; w = np.round(1.1 * np.sin(i / G * 6.283 + .6) + .7 * np.sin(i / G * 18.85)).astype(int); b = (j + w) % 6; v = v + np.where(b == 0, -.38, 0) + np.where(b == 1, .22, 0); pose(t, v, CRAIE, .7)
@mat('carbon')
def _(t): pose(t, blocs(t, 10, 1.3, .9, 3., .30, .40, .50, base=.36), ['#0f0d1a', '#1b1829', '#29253a', '#3b364f', '#544c69', '#7b7092'], .8); t.gl[:] = .42
@mat('mycel_top')
def _(t): pose(t, nuees(t, 3, 12, .7, .18, .48, 1, 1, .07), ['#38285c', '#4d3778', '#654a94', '#8263ac', '#a585c4', '#cfb2dd'], .7); pousse(t, 7, ['#57e0d6', '#f28ac0', '#c7b2ea'], .5, 1.1, .4)
@mat('mycel')
def _(t): pose(t, blocs(t, 22, 1.25, .95, 2.4, .32, .30, .30, base=.44, joint=1.6), ['#241b38', '#352a4c', '#4a3b60', '#634f74', '#80698a', '#a58ba6'], .7)
def chapeau(t, R, pt, em):
    pose(t, nuees(t, 2, 6, 1.2, .12, .52), R, .5); n = 6
    for k in range(n): x, y, r = 4 + (k % 3) * 10 + t.r.integers(0, 4), 5 + (k // 3) * 15 + t.r.integers(0, 6), t.u(1.4, 2.9); yy2, xx2 = np.mgrid[0:G, 0:G]; d = np.hypot((xx2 - x + G / 2) % G - G / 2, (yy2 - y + G / 2) % G - G / 2); m = gros((d <= r).astype(np.float32)); t.ink(m, pt, .95, .8); t.em = np.maximum(t.em, m * em)
    t.em = np.maximum(t.em, em * .34)
@mat('cap_teal')
def _(t): chapeau(t, ['#0c4a6e', '#12708c', '#1b9ba4', '#38c4b8', '#7be6cd', '#c9fbe4'], '#d8fff2', .62)
@mat('cap_rose')
def _(t): chapeau(t, ['#6a1c5c', '#9a2b72', '#cc4486', '#ee6d98', '#fb9db0', '#ffd4cf'], '#fff0e6', .58)
@mat('cap_spring')
def _(t): chapeau(t, ['#8a3a1e', '#c05a22', '#ea8428', '#fcae3e', '#ffd36c', '#fff0b0'], '#fff7dc', .5)
@mat('cap_under')
def _(t): # lamelles
    j, i = np.mgrid[0:G, 0:G]; v = .62 + np.select([i % 4 == 0, i % 4 == 1], [-.36, .16], 0) + t.r.uniform(-.04, .04, (G, G)); pose(t, v, ['#8d7a94', '#b3a0ae', '#d3c3c4', '#ebdfd6', '#fbf4e6'], .8)
@mat('cap_stem')
def _(t): ecorce(t, ['#9b8c9f', '#bcaeb4', '#d6cac8', '#e9e0d8', '#f7f1e6', '#fffdf4'])
def taille(t, R, em):  # gros pans de cristal, arêtes blanches
    i, e, dx, dy, c = t.cells(7, .75, 1.5, .8, 0.); a = t.r.uniform(0, 6.28, c)[i]; s = np.sign(np.cos(a) * dx + np.sin(a) * dy); w = t.r.uniform(-.5, .5, c)[i]; v = .48 + w * .34 + s * .13 + smooth(3.4, .6, e) * .42; pose(t, fin(v), R, 1.1, 1.5, .5); t.gl[:] = .8; q = gros(fin(v)); t.em[:] = em * (.45 + .75 * np.clip(q, 0, 1))
@mat('crystal')
def _(t): taille(t, ['#3c1f86', '#5a31b4', '#8150dc', '#ac7cf6', '#d6b2ff', '#fff2ff'], .46)
@mat('crystal_b')
def _(t): taille(t, ['#143c8e', '#1c62bc', '#2c94de', '#5cc4f4', '#a6e8ff', '#f2ffff'], .46)
@mat('melt')
def _(t): pose(t, blocs(t, 8, 1.2, .9, 3., base=.62), ['#8e1f12', '#cf3c12', '#f56a1a', '#ff9c34', '#ffd26a', '#fff3b8'], .4); t.em[:] = .8
@mat('crust')
def _(t):
    i, e, dx, dy, c = t.cells(9, 1.1, 1, .9, 2.); v = fin(.36 + t.r.uniform(-.5, .5, c)[i] * .3 + np.clip(-dy / 20, -.2, .2)); pose(t, v, ['#1f1018', '#3a1a20', '#5a2724', '#7f3a2c', '#a3553a'], .8); m = gros((fin(smooth(4.2, 1.2, e)) > .45).astype(np.float32)); t.ink(m, '#ff8a26', .95, -1.5); h = gros((fin(smooth(2.4, .6, e)) > .5).astype(np.float32)); t.ink(h, '#ffd86e', .9); t.em = np.maximum(t.em, m * .85)
GIVRE = ['#3e62a0', '#5a86c0', '#7fabd8', '#a7cdea', '#cfe8f7', '#f6fdff']
@mat('rime')
def _(t): pose(t, blocs(t, 9, 1.2, .9, 2.4, .26, .30, .55, base=.52), GIVRE, .7); t.gl[:] = .62
@mat('rime_top')
def _(t): pose(t, nuees(t, 2, 8, 1.1, .12, .68), GIVRE, .4); t.gl[:] = .5
@mat('geode')
def _(t): pose(t, blocs(t, 11, 1.2, .9, 3., .28, .36, .4, base=.44), ['#2a2350', '#3c3269', '#544784', '#71619f', '#9583b8', '#c0add2'], .7); pousse(t, 5, ['#d6b2ff', '#a6e8ff'], .4, .9, .3); t.gl[:] = .3
@mat('bone')
def _(t): ecorce(t, ['#9c8468', '#bfa680', '#d8c49a', '#ebdcb6', '#f7eed2', '#fffbea'])
@mat('bone_top')
def _(t): j, i = np.mgrid[0:G, 0:G]; d = np.hypot(i - 15.5, j - 15.5); v = np.where(d > 14.5, .45, np.where(d > 11, .86, np.where(d > 9.5, .38, .24))) + t.r.uniform(-.05, .05, (G, G)); pose(t, v, ['#7c5c48', '#a88a68', '#d0b98e', '#ebdcb6', '#fffbea'], .7)
@mat('amber_block')
def _(t): taille(t, ['#8a3c0c', '#bf6210', '#e88c1c', '#ffb43c', '#ffd97a', '#fff6cf'], .42)
@mat('cinnabar_block')
def _(t): taille(t, ['#5c0c18', '#8f1420', '#c4242a', '#ec4a3a', '#ff8560', '#ffd8b8'], .28)
@mat('prism_lamp')
def _(t): taille(t, ['#4a50a0', '#6a74c4', '#8f9ede', '#b4c4ee', '#d4c0ee', '#f4e2f6'], .85)
@mat('pot')
def _(t): pose(t, nuees(t, 2, 7, 1.2, .1, .52, .4, 1.4), ['#7a3c2c', '#a05238', '#c66e48', '#de8f62', '#f0b488'], .5); t.sheet(gros((np.mgrid[0:G, 0:G][0] // 4 == 3).astype(np.float32)), '#f6ecd6', .4, sh=.2)
@mat('charge')
def _(t): pose(t, nuees(t, 2, 7, 1.2, .1, .55, 1.4, .4), ['#7a1c24', '#a82a28', '#d63f32', '#f0604a', '#ff9474'], .5); t.sheet(t.rect(0, 50, S, 78), '#fad678', 1., sh=.4)
@mat('vent')
def _(t):
    P['carbon'](t); j, i = np.mgrid[0:G, 0:G]; d = np.hypot(i - 15.5, j - 15.5)
    for a, b, c, e in ((0, 12, '#3a1a20', 0), (0, 10, '#c23c14', .5), (0, 7, '#ff8a26', .8), (0, 4, '#ffe08a', .95)): m = gros((d <= b).astype(np.float32)); t.ink(m, c, 1., -1.); t.em = np.maximum(t.em, m * e)
@mat('glowmoss')
def _(t):
    P['moss'](t)
    for _ in range(11): x, y = t.r.integers(0, G), t.r.integers(0, G); m = np.zeros((G, G), np.float32); m[y, x] = 1; m[(y + 1) % G, x] = 1; m[y, (x + 1) % G] = 1; m = gros(m); t.ink(m, t.pick(['#eaff8a', '#b6ff9a', '#fff6a8']), 1., .8); t.em = np.maximum(t.em, m * .85)
def briques(t, R, h=16, w=32):  # assises régulières, pierres peintes
    v = np.zeros((G, G))
    for r in range(G // (h // Q)):
        H0 = h // Q; W0 = w // Q
        for c in range(G // W0):
            x0 = (c * W0 + (r % 2) * W0 // 2); b = .54 + t.u(-.12, .12)
            for y in range(H0):
                for x in range(W0): v[(r * H0 + y) % G, (x0 + x) % G] = b + (-.40 if y == H0 - 1 or x == W0 - 1 else .20 if y == 0 else .08 if x == 0 else t.u(-.05, .05))
    pose(t, v, R, .9)
@mat('chalk_bricks')
def _(t): briques(t, CRAIE, 32, 64)
@mat('carbon_bricks')
def _(t): briques(t, ['#0f0d1a', '#1f1b2e', '#302a42', '#453d5a', '#62577a', '#8d80a6'], 32, 64); t.gl[:] = .4
def uni(c, em=0): return lambda t: (carte(t, c, 4, 40), t.em.__setitem__(slice(None), em)) and None
for _n, _c, _e in (('vine', '#4f9a58', 0), ('fruit_lamp', '#ffd668', .5), ('glowcap', '#5ee6d8', .4), ('root', '#8a6242', 0), ('shadefern', '#2f7a70', 0), ('rail', '#a08a7c', 0)): P[_n] = uni(_c, _e)
# minerais : la roche seule porte les pépites en relief ; la matière sert au butin et aux icônes
for _n, _cs, _gl, _em in (('ore_graphite', ('#6a6f8c', '#23232c'), .55, None), ('ore_iron', ('#f6c6a2', '#c07a55'), .6, None), ('ore_gold', ('#ffe07a', '#e29a1f'), .95, .10), ('ore_jade', ('#7df0b8', '#1f9a66'), .85, .14), ('ore_amber', ('#ffcf6a', '#e07a14'), .9, .22)): M.ore(_n, _cs, _gl, _em, pierre)
M.ore('ore_cinnabar', ('#ff7a58', '#b01828'), .85, .3, P['carbon'])
