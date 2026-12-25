# Terres Pliées — « Sous la Feuille » : escargot-lampion, géodin, mèche folle, jarre mal lunée, Gaspard la taupe, Cœur de Cire.
from origami import *
from bibliotheque import rg, rz, box, lunettes
CR, CR2, CR3 = '#f6ead0', '#e2cfa8', '#c9b088'; OR, OR2 = '#e8b048', '#b67c26'; ENC, ENC2 = '#1d1830', '#2f2848'; ROU, ROU2 = '#c8402f', '#93282a'; BLA = '#fffaf0'
def yeux(m, x, y, z, r, bone, face=(0, 0, -1), col=ENC, eclat=True):
    for s in (1, -1):
        m.paste((s * x, y, z), face, r, col, 7, bone=bone, off=.012)
        if eclat: m.paste((s * x + r * .3, y + r * .35, z), face, r * .3, '#ffffff', 5, bone=bone, off=.02)

def snail():
    m = Model('snail', 81, jitter=.04, ao=.4); B = m.bone; C, C2, C3 = '#9fcfb4', '#7bb39c', '#c9ead0'; L, L2, L3 = '!#ffcf62', '!#ffb23c', '!#ffe9a0'
    B('root', None, (0, 0, 0)); B('body', 'root', (0, .12, 0)); B('neck', 'body', (0, .16, .3)); B('head', 'neck', (0, .42, .46)); B('shell', 'body', (0, .3, -.08)); B('tail', 'body', (0, .08, -.34))
    m.loft([[(0, .03, -.66)], rz(-.44, .08, .12, .07, 8), rz(-.12, .13, .2, .13, 8), rz(.2, .13, .2, .13, 8), rz(.36, .17, .16, .14, 8)], lambda i, j: 'tail' if i < 2 else 'body', [[C2, C], [C, C2, C3], [C3, C, C2, C], [C, C3]], 0, 0, C, C)
    m.limb([(0, .14, .28), (0, .3, .42), (0, .46, .5), (0, .5, .56)], [.14, .11, .125, .07], lambda i, j: 'neck' if i < 2 else 'head', [[C, C2, C3], [C3, C], [C, C3, C2]], n=7, cap1=.02)
    for s, q in ((1, 'L'), (-1, 'R')):
        a = B('eye' + q, 'head', (s * .06, .54, .5)); m.limb([(s * .06, .52, .5), (s * .11, .68, .54), (s * .13, .8, .56)], [.026, .02, .03], a, [C3, C2], n=5); m.wad((s * .13, .84, .565), (.055, .055, .05), a, [BLA, CR], 14, .06, 5); m.paste((s * .13, .845, 2), (0, 0, -1), .028, ENC, 6, bone=a, off=.012)
    m.kite((-.05, .43, .585), (.05, .43, .585), (0, .016, .012), ENC, ENC, 'head', (0, 0, 1), .5)
    # coquille : un lampion en spirale, baleines sombres, papier éclairé
    n = 12; T = [(0, .30, .30), (.1, .37, .36), (.2, .30, .30), (.27, .17, .17), (.32, .06, .06)]
    for s in (1, -1):
        R = []
        for x, a, b in T: R.append([(s * x, .46 + math.sin(TAU * j / n) * b, -.1 + math.cos(TAU * j / n) * a) for j in range(n)])
        m.loft(R, 'shell', lambda i, j, k: [L, L2, L3][(j + i * 2) % 3] if (j + i) % 4 else '#c8742c', None, .02, L2, '#c8742c')
    for i in range(n): a, b = TAU * i / n, TAU * (i + 1) / n; m.limb([(0, .46 + math.sin(a) * .315, -.1 + math.cos(a) * .315), (0, .46 + math.sin(b) * .315, -.1 + math.cos(b) * .315)], [.034, .034], 'shell', ['#8a4a22', '#a85e2c'], n=4)
    m.limb([(0, .76, -.1), (0, .86, -.12), (.05, .93, -.12)], [.05, .03, 0], 'shell', [['#8a4a22', '#a85e2c']], n=5)
    def idle(t): return {'neck': (-6 + 5 * sn(t), 10 * sn(t, .2), 0), 'head': (4 * sn(t, .3), 12 * sn(t, .1), 0), 'shell': (2 * sn(t), 0, 4 * sn(t, .4)), 'eyeL': (6 * sn(t * 2), 0, 8 * sn(t)), 'eyeR': (-6 * sn(t * 2), 0, 8 * sn(t, .3)), 'tail': (0, 8 * sn(t), 0)}
    def walk(t): k = .5 + .5 * sn(t); return {'body': (0, 0, 0, 0, .012 * k, 0, 1 + .05 * k), 'neck': (-10 + 12 * k, 6 * sn(t, .2), 0), 'head': (6 - 10 * k, 0, 0), 'shell': (-6 * k, 0, 5 * sn(t, .25)), 'eyeL': (10 * k, 0, 6 * sn(t)), 'eyeR': (10 * k, 0, 6 * sn(t, .5)), 'tail': (0, 12 * sn(t, .4), 0)}
    m.anim('idle', 4, 22, idle); m.anim('walk', 1.8, 16, walk); return m

def geodin():
    m = Model('geodin', 82, jitter=.05, ao=.5); B = m.bone; P, P2, P3, P4 = '#7d8096', '#5f627c', '#a3a6ba', '#484a63'; V1, V2, V3 = '!#a666ff', '!#7a3ae0', '!#dcb0ff'
    B('root', None, (0, 0, 0)); B('hips', 'root', (0, .5, 0)); B('torso', 'hips', (0, .72, 0)); B('head', 'torso', (0, 1.32, .12))
    roc = lambda f: (lambda c, r: P3 if c.y > .45 else P4 if c.y < -.5 else (P if r.random() < .6 else P2))
    m.wad((0, .98, 0), (.5, .43, .4), 'torso', roc(0), 34, .16, 3); m.wad((0, .56, 0), (.32, .2, .27), 'hips', [P2, P4, P], 20, .16, 5)
    # le cœur : une géode ouverte sur le ventre
    m.sheet([(math.sin(TAU * i / 8) * (.25 if i % 2 else .21), .98 + math.cos(TAU * i / 8) * (.26 if i % 2 else .22), .385) for i in range(8)] + [(0, .98, .27)], [(i, (i + 1) % 8, 8) for i in range(8)], [V2, V1], P4, 'torso', (0, 0, 1), .03, P3)
    for i in range(7): a = TAU * i / 7; r = .12 if i % 2 else .16; m.limb([(math.sin(a) * r, .98 + math.cos(a) * r, .29), (math.sin(a) * r * .8, .98 + math.cos(a) * r * .8, .40), (math.sin(a) * r * .6, .98 + math.cos(a) * r * .6, .47)], [.045, .042, 0], 'torso', [[V1, V2, V3]], n=5)
    m.limb([(0, .98, .28), (0, .98, .44), (0, .99, .53)], [.055, .05, 0], 'torso', [[V3, V1, V2]], n=6)
    # aiguilles sur le dos
    for x, y, z, L, r, tx, tz in ((0, 1.3, -.22, .5, .085, 0, -.45), (.2, 1.24, -.2, .36, .07, .35, -.4), (-.22, 1.26, -.18, .4, .075, -.35, -.4), (.1, 1.02, -.36, .3, .06, .1, -1), (-.14, .98, -.36, .26, .055, -.2, -1), (.34, 1.2, .02, .24, .055, .7, 0), (-.36, 1.2, .0, .28, .06, -.7, 0)):
        d = V(tx, 1 if abs(tz) < .9 else .35, tz).normalized(); A = V(x, y, z); m.limb([A - d * .06, A + d * L * .62, A + d * L], [r, r * .9, 0], 'torso', [[V1, V2, V3, V1], [V3, V1, V2]], n=6)
    m.wad((0, 1.42, .16), (.24, .2, .22), 'head', roc(1), 22, .15, 7)
    for s in (1, -1): m.paste((s * .1, 1.45, 2), (0, 0, -1), .06, ENC, 6, bone='head', off=.015, stretch=.8); m.paste((s * .1, 1.45, 2), (0, 0, -1), .036, V3, 5, bone='head', off=.03, stretch=.9)
    m.kite((-.2, 1.55, .36), (.2, 1.55, .36), (0, .035, .03), [P4, P2], P4, 'head', (0, .3, 1), .5, ridge=.03)
    for s, q in ((1, 'L'), (-1, 'R')):
        u = B('arm' + q, 'torso', (s * .5, 1.18, 0)); f = B('arm' + q + '2', u, (s * .68, .82, .04)); l = B('leg' + q, 'hips', (s * .2, .48, 0))
        m.wad((s * .58, 1.12, 0), (.18, .19, .18), u, roc(2), 18, .16, 9); m.limb([(s * .6, 1.02, 0), (s * .68, .8, .04)], [.09, .08], u, [P2, P4, P], n=5); m.wad((s * .72, .56, .08), (.2, .25, .2), f, roc(3), 22, .17, 11 if s > 0 else 12); m.limb([(s * .8, .62, .1), (s * .92, .74, .1), (s * .97, .84, .1)], [.05, .045, 0], f, [[V1, V2, V3]], n=5)
        m.limb([(s * .2, .5, 0), (s * .22, .26, .02)], [.12, .11], l, [P2, P, P4], n=6); m.wad((s * .23, .13, .05), (.17, .13, .21), l, [P, P2, P3, P4], 18, .14, 13)
    def idle(t): return {'torso': (2 * sn(t), 3 * sn(t, .2), 0, 0, .012 * sn(t), 0), 'head': (3 * sn(t, .2), 10 * sn(t, .3), 0), 'armL': (4 * sn(t), 0, 6 + 3 * sn(t)), 'armR': (4 * sn(t, .3), 0, -6 - 3 * sn(t)), 'armL2': (-10, 0, 0), 'armR2': (-10, 0, 0)}
    def walk(t): f = sn(t); return {'hips': (4, 6 * f, 7 * f, 0, .06 * abs(cs(t)), 0), 'torso': (6, -12 * f, -5 * f), 'head': (-6, 6 * f, 0), 'legL': (34 * f, 0, 0), 'legR': (-34 * f, 0, 0), 'armL': (-34 * f, 0, 10), 'armR': (34 * f, 0, -10), 'armL2': (-22, 0, 0), 'armR2': (-22, 0, 0)}
    def attack(t):
        c = keys(t, (0, 0), (.4, -1), (.56, 1), (.72, .8), (1, 0)); u, d = max(0, -c), max(0, c); return {'hips': (-6 * u + 14 * d, 0, 0, 0, .06 * u - .06 * d, 0), 'torso': (-20 * u + 30 * d, 0, 0), 'head': (12 * u - 18 * d, 0, 0), 'armL': (-150 * u - 48 * d, 0, 8), 'armR': (-150 * u - 48 * d, 0, -8), 'armL2': (-30 * u - 10 * d, 0, 0), 'armR2': (-30 * u - 10 * d, 0, 0)}
    m.anim('idle', 3.2, 18, idle); m.anim('walk', 1.1, 14, walk); m.anim('attack', 1, 16, attack); return m

def flamme(m, bone, y, r, h, z=0., x=0., seed=0):
    A, A2, A3, A4 = '!#ff7a1c', '!#ffb02e', '!#ffe27a', '!#fff6cc'
    m.loft([[(x, y, z)], rg(y + h * .16, r * .8, r * .8, 6, z, x), rg(y + h * .36, r, r, 6, z, x, .08), rg(y + h * .66, r * .55, r * .55, 6, z - r * .1, x + r * .12, .2), [(x + r * .2, y + h, z - r * .3)]], bone, [[A4, A3], [A3, A2, A4], [A2, A, A3], [A, A2]])
def wick():
    m = Model('wick', 83, jitter=.04, ao=.35); B = m.bone; W, W2, W3, W4 = '#f6e6c8', '#e2c79c', '#fff6e2', '#c79f6e'
    B('root', None, (0, .1, 0)); B('body', 'root', (0, .4, 0)); B('head', 'body', (0, .82, 0)); B('fire', 'head', (0, 1.06, 0)); B('skirt', 'body', (0, .4, 0))
    m.loft([rg(.42, .23, .22, 9), rg(.62, .22, .21, 9), rg(.86, .2, .19, 9), rg(1.0, .21, .2, 9), rg(1.03, .15, .14, 9)], lambda i, j: 'body' if i < 2 else 'head', [[W, W2], [W, W3, W2], [W3, W], [W2, W]], .04, -.05, W2, '!#ffcf7a')
    # jupe de cire qui goutte : elle ne touche jamais le sol
    for i in range(9): a = TAU * i / 9; L = .22 + .17 * ((i * 5) % 4) / 3; X, Z = math.sin(a) * .19, math.cos(a) * .18; m.limb([(X, .52, Z), (X * 1.25, .40, Z * 1.25), (X * 1.2, .42 - L * .7, Z * 1.2), (X * 1.15, .42 - L, Z * 1.15)], [.075, .08, .055, 0], 'skirt', [[W, W2, W3], [W3, W, W4], [W, W4]], n=5)
    for a, L in ((.3, .2), (1.5, .3), (2.6, .16), (3.9, .26), (5.2, .22)): X, Z = math.sin(a) * .2, math.cos(a) * .19; m.limb([(X, 1.02, Z), (X * 1.12, .94, Z * 1.12), (X * 1.1, 1.0 - L, Z * 1.1)], [.045, .05, 0], 'head', [[W3, W]], n=5)
    for s in (1, -1): m.paste((s * .085, .84, 2), (0, 0, -1), .055, ENC, 7, bone='head', off=.015, stretch=1.5); m.paste((s * .085, .83, 2), (0, 0, -1), .028, '!#ff9a2c', 5, bone='head', off=.028, stretch=1.5); m.kite((s * .03, .93, .225), (s * .15, .97, .2), (0, .016, .01), ENC, ENC, 'head', (0, 0, 1), .5)
    m.paste((0, .72, 2), (0, 0, -1), .04, ENC, 7, bone='head', off=.015, stretch=.8)
    m.limb([(0, 1.0, 0), (.01, 1.1, 0), (.03, 1.16, 0)], [.024, .022, .016], 'fire', ENC, n=5); flamme(m, 'fire', 1.08, .12, .42)
    for s, q in ((1, 'L'), (-1, 'R')):
        a = B('arm' + q, 'body', (s * .22, .74, .02)); m.limb([(s * .2, .74, .02), (s * .34, .62, .06), (s * .4, .48, .12)], [.05, .042, .05], a, [[W, W2], [W3, W]], n=5); flamme(m, a, .47, .055, .19, .13, s * .4)
    def idle(t): return {'root': (0, 0, 0, 0, .07 * sn(t), 0), 'body': (3 * sn(t), 6 * sn(t, .2), 3 * cs(t)), 'head': (4 * sn(t, .2), 9 * sn(t, .4), 0), 'fire': (12 * sn(t * 3), 40 * sn(t), 12 * cs(t * 4), 0, 0, 0, 1 + .14 * sn(t * 5)), 'skirt': (0, 9 * sn(t), 0, 0, 0, 0, 1 + .05 * sn(t * 2)), 'armL': (-12 + 8 * sn(t, .3), 0, 10 + 8 * sn(t)), 'armR': (-12 + 8 * sn(t, .6), 0, -10 - 8 * sn(t))}
    def walk(t): return idle(t) | {'root': (14, 0, 6 * sn(t), 0, .08 * sn(t * 2), 0), 'skirt': (24, 10 * sn(t), 0), 'fire': (-34 + 12 * sn(t * 3), 0, 14 * cs(t * 4), 0, 0, 0, 1.1 + .14 * sn(t * 5))}
    def attack(t):
        c = keys(t, (0, 0), (.36, -1), (.5, 1), (.7, .6), (1, 0)); u, d = max(0, -c), max(0, c); return idle(t) | {'body': (-20 * u + 24 * d, 0, 0), 'fire': (30 * u, 0, 0, 0, .05 * u, 0, 1 + .8 * u - .5 * d), 'armL': (-120 * u - 70 * d, 0, 20 * u), 'armR': (-120 * u - 70 * d, 0, -20 * u)}
    m.anim('idle', 2.6, 24, idle); m.anim('walk', 1.2, 18, walk); m.anim('attack', .8, 16, attack); return m

def jarling():
    m = Model('jarling', 84, jitter=.03, ao=.45); B = m.bone; T, T2, T3 = '#ce7046', '#a85434', '#e49468'; E, E2 = '#5e84ac', '#46688e'
    B('root', None, (0, 0, 0)); B('body', 'root', (0, .3, 0)); B('lid', 'body', (0, .82, -.16))
    m.loft([rg(.16, .16, .16, 10), rg(.24, .25, .25, 10), rg(.42, .345, .345, 10), rg(.5, .355, .355, 10), rg(.58, .345, .345, 10), rg(.72, .25, .25, 10), rg(.8, .19, .19, 10), rg(.86, .23, .23, 10)], 'body', [[T2, T], [T, T2, T3], [CR, CR2], [E, E2], [T3, T, T], [T, T2], [CR2, CR]], .02, .12, T2, ENC)
    # couvercle à charnière, sceau de cire
    m.loft([rg(.86, .25, .25, 10), rg(.93, .22, .22, 10), rg(.99, .08, .08, 10), rg(1.05, .09, .09, 10), [(0, 1.09, 0)]], 'lid', [[ROU, ROU2], [ROU2, ROU, '#dc5a44'], [OR2, OR], [OR, '#ffe08a']], .06, None, ENC2)
    for i in range(7): a = -1.1 + i * .37; m.kite((math.sin(a) * .23, .87, math.cos(a) * .23), (math.sin(a) * .22, .77, math.cos(a) * .235), (.03 * math.cos(a), 0, -.03 * math.sin(a)), BLA, CR2, 'lid', (math.sin(a), 0, math.cos(a)), .3)
    for s in (1, -1): m.paste((s * .13, .6, 2), (0, 0, -1), .075, ENC, 7, bone='body', off=.016); m.paste((s * .13, .595, 2), (0, 0, -1), .045, '!#ffd23c', 6, bone='body', off=.03); m.paste((s * .13, .595, 2), (0, 0, -1), .016, ENC, 4, bone='body', off=.042, stretch=2.2); m.kite((s * .05, .66, .345), (s * .23, .72, .29), (0, .026, .012), T2, T2, 'body', (0, 0, 1), .5)
    for s, q in ((1, 'L'), (-1, 'R')):
        l = B('leg' + q, 'body', (s * .13, .22, 0)); m.limb([(s * .13, .24, 0), (s * .15, .1, .01), (s * .15, .05, .03)], [.05, .045, .06], l, [[ENC2, ENC]], n=5); m.limb([(s * .15, .035, -.05), (s * .16, .035, .16)], [(.06, .035), (.05, .025)], l, [CR3, CR2], n=6, cap0=.01, cap1=.01)
        a = B('arm' + q, 'body', (s * .34, .52, 0)); m.limb([(s * .33, .54, 0), (s * .47, .6, 0), (s * .47, .4, .02), (s * .34, .36, 0)], [.04, .05, .05, .035], a, [[T2, T], [T, T3, T2], [T2, T]], n=5)
    def idle(t): return {'body': (0, 0, 2 * sn(t)), 'lid': (-5 - 5 * max(0, sn(t * 3)), 0, 0)}
    def walk(t): f = sn(t); return {'body': (6, 8 * f, 12 * f, 0, .09 * abs(cs(t)), 0), 'lid': (-26 * abs(f), 0, 0), 'legL': (44 * f, 0, 0), 'legR': (-44 * f, 0, 0), 'armL': (0, 0, 14 * abs(f)), 'armR': (0, 0, -14 * abs(f))}
    def attack(t): c = keys(t, (0, 0), (.3, -.5), (.5, 1), (.62, 0), (.74, .8), (.9, 0), (1, 0)); u, d = max(0, -c), max(0, c); return {'body': (-20 * u + 18 * d, 0, 0, 0, .1 * d, 0), 'lid': (-88 * d, 0, 0), 'legL': (30 * d, 0, 0), 'legR': (30 * d, 0, 0)}
    m.anim('idle', 2.6, 18, idle); m.anim('walk', .5, 12, walk); m.anim('attack', .8, 16, attack); return m

def mole():
    m = Model('mole', 85, jitter=.05, ao=.5); B = m.bone; F, F2, F3 = '#5a4a58', '#43364a', '#776271'; RO, RO2 = '#f0a59a', '#d67f7a'; J, J2, J3 = '#e8a53a', '#c47f24', '#f8cc6a'; BO, BO2 = '#4a6a86', '#365068'
    B('root', None, (0, 0, 0)); B('hips', 'root', (0, .4, 0)); B('torso', 'hips', (0, .56, 0)); B('head', 'torso', (0, .98, .06)); B('snout', 'head', (0, 1.04, .26))
    m.loft([rg(.14, .24, .22, 12), rg(.34, .37, .34, 12), rg(.6, .385, .36, 12), rg(.86, .32, .3, 12), rg(1.0, .24, .23, 12)], lambda i, j: 'hips' if i < 2 else 'torso', [[BO2, BO], [BO, BO2, '#5f82a0'], [F, F2, F3], [F3, F, F2]], .03, .02, BO2, F)
    # salopette : plastron et bretelles, boutons d'or
    m.sheet([(-.2, .86, .315), (.2, .86, .315), (.27, .58, .375), (-.27, .58, .375)], [(0, 1, 2), (0, 2, 3)], [BO, '#5f82a0'], BO2, 'torso', (0, 0, 1), .03, CR)
    for s in (1, -1): m.sheet([(s * .13, .85, .325), (s * .21, .85, .32), (s * .27, 1.02, .1), (s * .19, 1.03, .1)], [(0, 1, 2), (0, 2, 3)], BO2, BO2, 'torso', (0, .3, 1), .03); m.limb([(s * .16, .82, .34), (s * .16, .82, .37)], [.034, .028], 'torso', OR, n=6)
    m.sheet([(-.09, .74, .36), (.09, .74, .36), (.09, .62, .385), (-.09, .62, .385)], [(0, 1, 2), (0, 2, 3)], CR, CR2, 'torso', (0, 0, 1), .02)
    m.wad((0, 1.1, .08), (.26, .23, .24), 'head', lambda c, r: CR if c.z > .55 and c.y < .1 else (F3 if c.y > .3 else F if r.random() < .6 else F2), 30, .07, 3)
    m.limb([(0, 1.05, .26), (0, 1.03, .42), (0, 1.045, .53)], [(.13, .11), (.085, .075), (.06, .055)], 'snout', [[CR, CR2, F], [CR, CR2]], n=7, cap1=.01, cc1=RO); m.wad((0, 1.055, .55), (.06, .052, .045), 'snout', [RO, RO2], 14, .06, 2)
    for s in (1, -1):
        for k in range(2): m.limb([(s * .07, 1.03 - k * .025, .47), (s * .24, 1.06 - k * .07, .46)], [.007, 0], 'snout', CR, n=3)
        m.kite((s * .16, 1.27, .0), (s * .25, 1.38, -.02), (.03, .02, .03), [F, RO2], F2, 'head', (0, 0, 1), .5, ridge=.01)
    lunettes(m, 'head', 1.15, .315, .095, .085)
    # casque de mineur, lampe allumée
    m.loft([rg(1.21, .31, .33, 12, .06), rg(1.25, .255, .265, 12, .05), rg(1.36, .215, .225, 12, .04), rg(1.44, .11, .115, 12, .03)], 'head', [[J2, J], [J, J3, J2], [J3, J]], None, .02, J2, J3)
    m.limb([(0, 1.33, .27), (0, 1.33, .34)], [.075, .085], 'head', [ENC2, OR2], n=8); m.paste((0, 1.33, 3), (0, 0, -1), .066, '!#fff0b0', 8, bone='head', off=.02)
    for s, q in ((1, 'L'), (-1, 'R')):
        a = B('arm' + q, 'torso', (s * .32, .86, 0)); m.limb([(s * .3, .87, 0), (s * .43, .7, .05), (s * .46, .54, .14)], [.1, .09, .085], a, [[F, F2, F3], [F3, F]], n=6); m.wad((s * .47, .48, .17), (.11, .075, .12), a, [RO, RO2, '#f8c0b4'], 14, .08, 6)
        for k in range(4): x = s * (.41 + k * .045); m.limb([(x, .47, .25), (x, .44, .33), (x, .40, .37)], [.02, .017, 0], a, [BLA, CR2], n=4)
        l = B('leg' + q, 'hips', (s * .16, .26, 0)); m.limb([(s * .16, .28, 0), (s * .17, .1, .02)], [.12, .11], l, [BO, BO2], n=7); m.limb([(s * .17, .06, -.09), (s * .18, .06, .22)], [(.1, .06), (.09, .045)], l, ['#6b4a36', '#8a6044'], n=7, cap0=.02, cap1=.02)
    # pic en bandoulière
    m.limb([(-.3, .32, -.36), (.26, 1.12, -.36)], [.028, .026], 'torso', ['#a8743f', '#7d5230'], n=5); m.limb([(.02, 1.26, -.36), (.24, 1.1, -.36), (.42, .84, -.36)], [0, (.05, .035), 0], 'torso', [['#c3cdd6', '#98a4b0', '#f1f5f8']], n=4)
    def idle(t): return {'hips': (0, 0, 1.5 * sn(t), 0, .008 * sn(t * 2), 0), 'torso': (2 * sn(t * 2), 4 * sn(t), 0), 'head': (3 * sn(t, .2), 16 * sn(t, .1), 4 * sn(t * 2)), 'snout': (6 * sn(t * 6), 0, 0), 'armL': (-8 + 4 * sn(t), 0, 4), 'armR': (-8 + 4 * sn(t, .4), 0, -4)}
    def walk(t): f = sn(t); return {'hips': (4, 8 * f, 9 * f, 0, .05 * abs(cs(t)), 0), 'torso': (4, -12 * f, -4 * f), 'head': (-4, 4 * f, 0), 'snout': (5 * sn(t * 2), 0, 0), 'legL': (36 * f, 0, 0), 'legR': (-36 * f, 0, 0), 'armL': (-30 * f, 0, 6), 'armR': (30 * f, 0, -6)}
    def talk(t): return {'torso': (3 * sn(t * 2), 5 * sn(t), 0), 'head': (8 * sn(t * 2), 6 * sn(t), 4 * sn(t)), 'snout': (10 * sn(t * 4), 0, 0), 'armL': (-46 + 16 * sn(t * 2), 0, 14 + 8 * sn(t)), 'armR': (-30 + 14 * sn(t * 2, .3), 0, -8)}
    m.anim('idle', 3.6, 24, idle); m.anim('walk', .8, 14, walk); m.anim('talk', 2.2, 20, talk); return m

def waxheart():
    m = Model('waxheart', 86, jitter=.04, ao=.45, ao_dist=.8); B = m.bone; K, K2, K3 = '#3a1a1e', '#25101a', '#5a2a28'; W, W2, W3 = '#f2d9ae', '#d8b27c', '#fff0d0'; F, F2, F3, F4 = '!#ff5a12', '!#ff9226', '!#ffd25e', '!#fff2c0'; Z, Z2 = '#b3222e', '#7c1424'
    B('root', None, (0, 0, 0)); B('hips', 'root', (0, 1.1, 0)); B('torso', 'hips', (0, 1.6, 0)); B('head', 'torso', (0, 2.95, .12)); B('heart', 'torso', (0, 2.1, .2)); B('crown', 'head', (0, 3.5, .05))
    # socle de cire coulée : coulures épaisses, craquelures incandescentes
    m.loft([rg(1.75, .5, .42, 14), rg(1.3, .72, .62, 14, 0, star=.03), rg(.7, .98, .88, 14, 0, star=.06), rg(.2, 1.2, 1.1, 14, 0, star=.09), rg(0, 1.24, 1.14, 14, 0, star=.1)], 'hips', [[W, W2, W3], [W3, W, W2], [W, W2], [W2, '#b98c58']], None, .2, cc1=K)
    for i in range(12):
        a = TAU * i / 12 + .13; L = .5 + .45 * ((i * 7) % 5) / 4; X, Y = math.sin(a), math.cos(a); m.limb([(X * .56, 1.62, Y * .48), (X * .82, 1.2, Y * .74), (X * 1.0, 1.25 - L * .6, Y * .92), (X * 1.08, 1.2 - L, Y * 1.0)], [.12, .15, .13, .05], 'hips', [[W3, W, W2], [W, W3, W2], [W2, W]], n=5)
        if i % 2: m.kite((X * .92, .86, Y * .86), (X * 1.22, .1, Y * 1.14), (.05 * Y, 0, -.05 * X), [F2, F], F, 'hips', (X, .3, Y), .35, ridge=.03)
    # cage de carbone autour du cœur
    m.loft([rg(1.6, .46, .4, 12), rg(1.9, .68, .54, 12), rg(2.4, .8, .6, 12), rg(2.76, .66, .5, 12), rg(2.92, .3, .28, 12)], 'torso', lambda i, j, k: (F2 if i in (0, 1) else F) if j in (0, 11) and i < 3 else [K, K2, K3][(i + j) % 3], .02, .02, K2, K)
    for s in (1, -1):
        for k in range(3): y = 1.86 + k * .3; m.limb([(s * .66, y, .3), (s * .42, y - .05, .66), (s * .1, y - .12, .74)], [.09, .075, .04], 'torso', [[K3, K, K2], [K, K2]], n=5)
        m.wad((s * .78, 2.72, 0), (.36, .3, .34), 'torso', [K, K3, K2, '#6e3630'], 24, .18, 4); [flamme(m, 'torso', 2.92 + .04 * k, .1 - .02 * k, .36 - .06 * k, -.1 + .12 * k, s * (.68 + .16 * k)) for k in range(3)]
    m.wad((0, 2.16, .42), (.27, .3, .22), 'heart', [F, F2, F3, Z], 28, .12, 6); m.paste((0, 2.18, 2), (0, 0, -1), .13, F4, 7, bone='heart', off=.02)
    # masque-sceau : disque de cire rouge, face impassible
    n = 18; m.loft([[(math.cos(TAU * j / n) * r * (1.05 if j % 3 else .93), 3.14 + math.sin(TAU * j / n) * r * (1.05 if j % 3 else .93), z) for j in range(n)] for z, r in ((.02, .34), (.12, .44), (.26, .45), (.34, .38))], 'head', [[Z2, Z], [Z, '#cc3a3c', Z2], ['#cc3a3c', Z]], .02, -.03, Z2, Z)
    for s in (1, -1): m.kite((s * .07, 3.16, .44), (s * .28, 3.27, .42), (.0, .062, 0), K2, K2, 'head', (0, 0, 1), .5); m.kite((s * .1, 3.175, .465), (s * .25, 3.255, .445), (.0, .038, 0), [F3, F4], F3, 'head', (0, 0, 1), .5)
    m.kite((-.17, 2.95, .42), (.17, 2.95, .42), (0, .05, 0), K2, K2, 'head', (0, 0, 1), .5); m.kite((-.12, 2.95, .445), (.12, 2.95, .445), (0, .028, 0), [F2, F3], F2, 'head', (0, 0, 1), .5); m.kite((0, 3.3, .44), (0, 3.5, .4), (.06, 0, 0), [OR, '#ffe08a'], OR2, 'head', (0, 0, 1), .5, ridge=.03)
    m.wad((0, 3.12, -.1), (.36, .38, .26), 'head', [W, W2, W3], 24, .13, 8)
    for i, a in enumerate((-1.1, -.6, 0, .6, 1.1)): h = .42 - abs(a) * .12; X, Y = math.sin(a) * .4, 3.46 + math.cos(a) * .1 - .06; m.limb([(X * .8, Y - .1, -.02), (X, Y + h * .7, -.02), (X * 1.08, Y + h, -.02)], [.075, .06, .05], 'crown', [[W3, W, W2]], n=6, cap1=-.02, cc1=F3); flamme(m, 'crown', Y + h - .03, .085, .34, -.02, X * 1.08)
    for s, q in ((1, 'L'), (-1, 'R')):
        u = B('arm' + q, 'torso', (s * .9, 2.62, 0)); f = B('arm' + q + '2', u, (s * 1.28, 1.85, .1))
        m.limb([(s * .88, 2.62, 0), (s * 1.12, 2.24, .02), (s * 1.28, 1.84, .1)], [.2, .19, .16], u, [[W, W2, W3], [W2, W, W3]], n=7); m.limb([(s * 1.28, 1.88, .1), (s * 1.36, 1.5, .24), (s * 1.36, 1.14, .38)], [.17, .23, .2], f, [[K, K3, K2], [K3, K]], n=7)
        m.wad((s * 1.36, .96, .44), (.32, .3, .3), f, [K3, K, K2, '#6e3630'], 24, .17, 10); m.kite((s * 1.4, 1.62, .46), (s * 1.42, .98, .76), (.05, 0, .02), [F2, F3], F, f, (s * .2, .1, 1), .4, ridge=.02)
        for k in range(3): m.limb([(s * (1.22 + k * .13), .84, .64), (s * (1.22 + k * .14), .62, .72)], [.075, .05], f, [K, K3], n=5, cap1=.02)
        for y, L in ((2.3, .5), (2.05, .34)): m.limb([(s * (1.36 - (y - 1.85) * .7), y, .02), (s * (1.42 - (y - 1.85) * .7), y - L * .6, .04), (s * (1.42 - (y - 1.85) * .7), y - L, .04)], [.08, .06, 0], u, [[W3, W]], n=5)
    fl = lambda t: {'crown': (3 * sn(t * 3), 0, 3 * cs(t * 2), 0, 0, 0, 1 + .05 * sn(t * 4))}; ht = lambda t: {'heart': (0, 0, 0, 0, 0, 0, 1 + .11 * max(0, sn(t * 2)) + .07 * max(0, sn(t * 2, .16)))}
    base = lambda t: fl(t) | ht(t) | {'armL': (-8, 0, 8), 'armR': (-8, 0, -8), 'armL2': (-16, 0, 0), 'armR2': (-16, 0, 0)}
    def idle(t): return base(t) | {'hips': (0, 0, 0, 0, .04 * sn(t), 0), 'torso': (2 * sn(t), 3 * sn(t, .2), 0), 'head': (3 * sn(t, .2), 9 * sn(t, .3), 0), 'armL': (-8 + 5 * sn(t), 0, 8 + 3 * sn(t)), 'armR': (-8 + 5 * sn(t, .4), 0, -8 - 3 * sn(t))}
    def walk(t): f = sn(t); return base(t) | {'hips': (4, 9 * f, 5 * f, 0, .09 * abs(cs(t)), 0), 'torso': (5, -12 * f, -5 * f), 'head': (-6, 6 * f, 0), 'armL': (-24 * f - 8, 0, 9), 'armR': (24 * f - 8, 0, -9)}
    def attack(t): y = keys(t, (0, 0), (.38, -50), (.48, -54), (.62, 60), (.78, 50), (1, 0)); a = keys(t, (0, 0), (.36, 1), (.76, 1), (1, 0)); return base(t) | {'hips': (5 * a, y * .3, 0), 'torso': (12 * a, y * .8, 0), 'head': (0, -y * .6, 0), 'armR': (-8 - 72 * a, 0, -8 - 26 * a), 'armR2': (-16 + 6 * a, 0, 0), 'armL': (-8 - 20 * a, 0, 8 + 18 * a)}
    def slam(t): c = keys(t, (0, 0), (.4, 1), (.52, 1), (.64, -1), (.82, -.9), (1, 0)); u, d = max(0, c), max(0, -c); return base(t) | {'hips': (-8 * u + 14 * d, 0, 0, 0, .14 * u - .26 * d, .1 * d), 'torso': (-18 * u + 30 * d, 0, 0), 'head': (14 * u - 24 * d, 0, 0), 'armL': (-8 - 158 * u - 58 * d, 0, 8 - 10 * u), 'armR': (-8 - 158 * u - 58 * d, 0, -8 + 10 * u), 'armL2': (-16 - 20 * u, 0, 0), 'armR2': (-16 - 20 * u, 0, 0), 'heart': (0, 0, 0, 0, 0, 0, 1 + .4 * u)}
    def death(t): k = keys(t, (0, 0), (.35, 1), (1, 1)); f = keys(t, (0, 0), (.3, 0), (.7, 1), (.8, .96), (.88, 1), (1, 1)); return {'root': (0, 0, 4 * sn(t * 3) * (1 - f)), 'hips': (6 * k, 0, 0, 0, -.7 * f, 0, 1 - .12 * f), 'torso': (22 * k + 20 * f, 0, 6 * k), 'head': (30 * k + 14 * f, 8 * k, 0), 'crown': (0, 0, 0, 0, -.1 * f, 0, 1 - .9 * f), 'heart': (0, 0, 0, 0, 0, .1 * f, 1 + .3 * k - .8 * f), 'armL': (-8 - 20 * f, 0, 8 + 22 * k), 'armR': (-8 - 20 * f, 0, -8 - 22 * k), 'armL2': (-16 - 40 * f, 0, 0), 'armR2': (-16 - 40 * f, 0, 0)}
    m.anim('idle', 3.6, 22, idle); m.anim('walk', 1.6, 16, walk); m.anim('attack', 1.1, 18, attack); m.anim('slam', 1.5, 20, slam); m.anim('death', 2.6, 24, death, False); return m

TOUS = dict(snail=snail, geodin=geodin, wick=wick, jarling=jarling, mole=mole, waxheart=waxheart)
