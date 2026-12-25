# Terres Pliées — la Grande Bibliothèque : ver relieur, lettre volante, encrier à pattes, le Relieur, et Hulotte.
from origami import *
from animaux import S, sides, wing
CR, CR2, CR3 = '#f6ecd4', '#e6d7b6', '#d2bf98'; INK, INK2, INK3 = '#1c1830', '#2b2546', '#3d3560'; OR, OR2 = '#e2ab3c', '#b97f22'; ROU, ROU2, ROU3 = '#a8352f', '#7f2428', '#c6503f'; BLE, BLE2 = '#2f4f86', '#223a66'; BRUN, BRUN2 = '#6b4128', '#4d2d1c'; FEU = '!#ffb03a'
def rg(y, rx, rz, n=8, z=0., x=0., rot=0., star=0.): return [(x + math.sin(TAU * (j / n + rot)) * rx * (1 + star * (1 if j % 2 else -1)), y, z + math.cos(TAU * (j / n + rot)) * rz * (1 + star * (1 if j % 2 else -1))) for j in range(n)]
def rz(z, y, rx, ry, n=8, rot=0.): return [(math.cos(TAU * (j / n + rot)) * rx, y + math.sin(TAU * (j / n + rot)) * ry, z) for j in range(n)]
def box(m, a, b, bone, cols):
    """Pavé : cols = [dessus, dessous, avant, arrière, droite, gauche] ou une couleur."""
    x0, y0, z0 = a; x1, y1, z1 = b; c = [cols] * 6 if isinstance(cols, str) else cols
    P = [V(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]
    F = [((2, 3, 7), (2, 7, 6)), ((0, 4, 5), (0, 5, 1)), ((1, 5, 7), (1, 7, 3)), ((0, 2, 6), (0, 6, 4)), ((4, 6, 7), (4, 7, 5)), ((0, 1, 3), (0, 3, 2))]
    for i, f in enumerate(F):  # sommets propres à chaque face : arêtes franches
        m._add([(P[k], bone) for k in range(8)], [(*t, c[i]) for t in f])
def lunettes(m, bone, y, z, dx, r, col=OR):
    for s in (1, -1):
        n = 8; a = [V(s * dx + math.cos(TAU * i / n) * r, y + math.sin(TAU * i / n) * r, z) for i in range(n)]; b = [V(s * dx + math.cos(TAU * i / n) * r * .72, y + math.sin(TAU * i / n) * r * .72, z) for i in range(n)]
        m.sheet(a + b, [t for i in range(n) for t in ((i, (i + 1) % n, n + i), ((i + 1) % n, n + (i + 1) % n, n + i))], [col], OR2, bone, (0, 0, 1), .018)
    m.limb([(-dx + r * .9, y, z), (0, y + r * .3, z + .012), (dx - r * .9, y, z)], [.012, .014, .012], bone, col, n=3, hint=(0, 0, 1))

def bookworm():
    m = Model('bookworm', 41, jitter=.05); B = m.bone; B('root', None, (0, 0, 0)); Z = [.42, .16, -.1, -.36, -.62]
    for i, z in enumerate(Z): B('s%d' % i, 'root', (0, .3, z))
    rings, bn, col = [], [], []; pal = [[CR, CR2, CR3], [CR2, CR, CR2], [CR, CR3, CR2]]
    N0 = 21
    for k in range(N0):  # soufflet plié en accordéon
        t = k / (N0 - 1); z = lerp(.36, -.78, t); big = k % 2 == 0; r = (.27 + .05 * math.sin(t * 9)) * (1 - max(0, t - .72) * 1.9) * (1 if big else .80); rings.append(rz(z, .30 - .05 * t, r * 1.06, r, 9, .25)); bn.append('s%d' % min(4, int(t * 4.99))); col.append([ROU, ROU2, ROU3] if k % 4 == 0 else pal[k % 3])
    m.loft(rings, bn, lambda i, j, k: col[i][(j + k) % 3], cap0=.0, cap1=.05, cc0=CR3, cc1=ROU2)
    # tête ronde, joues, mandibules en coins de métal
    m.loft([[(0, .33, .74)], rz(.70, .33, .13, .12, 8, .06), rz(.58, .35, .25, .24, 8, .06), rz(.42, .35, .29, .28, 8, .06), rz(.32, .33, .2, .2, 8, .06)], 's0', [[CR, CR2], [CR2, CR, CR, CR3], [CR, CR2, CR3, CR], [CR3, CR2]], 0., .02, CR, CR3)
    for s in (1, -1):
        m.paste((s * .115, .43, 2), (0, 0, -1), .075, '#ffffff', 8, bone='s0', off=.012); m.paste((s * .105, .425, 2), (0, 0, -1), .034, INK, 6, bone='s0', off=.022)
        m.limb([(s * .11, .2, .60), (s * .15, .15, .74), (s * .03, .15, .86)], [(.045, .035), (.04, .03), 0], 's0', [[OR, OR2]], n=4)
        m.limb([(s * .1, .58, .46), (s * .17, .76, .5), (s * .27, .84, .58)], [.022, .016, .0], 's0', INK2, n=3); m.wad((s * .27, .84, .58), .035, 's0', [ROU, ROU3], 10, .1, 3)
    lunettes(m, 's0', .43, .735, .118, .105)
    m.paste((0, .27, 2), (0, 0, -1), .05, INK, 6, bone='s0', off=.01, stretch=.5)
    for i, z in enumerate([.2, -.02, -.24, -.46]):
        for s in (1, -1): m.limb([(s * .17, .13, z), (s * .22, .0, z + .02)], [.05, .032], 's%d' % min(4, 1 + i), [[INK2, INK3]], n=4)
    m.kite((0, .52, -.5), (.02, .62, -.95), (.07, 0, 0), [ROU, ROU3], ROU2, 's4', (0, 1, 0), .8, ridge=.0)  # marque-page
    def w(t, A, dz=.05): return {'s%d' % i: (A * 60 * cs(t, -.17 * i), 0, 0, 0, max(0, A * 1.5 * sn(t, -.17 * i)), dz * cs(t, -.17 * i)) for i in range(5)}
    def idle(t): o = w(t, .02, .01); o['s0'] = (6 * sn(t) - 6, 12 * sn(t, .2), 5 * sn(t * 2), 0, .05 + .02 * sn(t), 0); return o
    def walk(t): o = w(t, .13, .07); o['s0'] = (-10 + 8 * cs(t), 6 * sn(t), 0, 0, .06 + .05 * sn(t), .05 * cs(t)); return o
    def attack(t): c = keys(t, (0, 0), (.38, -1), (.55, 1), (.7, .8), (1, 0)); u, d = max(0, -c), max(0, c); return {'s0': (-34 * u + 14 * d, 0, 0, 0, .34 * u + .02 * d, -.16 * u + .34 * d), 's1': (-24 * u, 0, 0, 0, .17 * u, -.08 * u + .2 * d), 's2': (-8 * u, 0, 0, 0, .04 * u, .1 * d), 's3': (0, 0, 0, 0, 0, .04 * d)}
    m.anim('idle', 3, 18, idle); m.anim('walk', .8, 14, walk); m.anim('attack', .7, 14, attack); return m

def glyph():
    m = Model('glyph', 42, jitter=.02); m.vol = '*'; B = m.bone; B('root', None, (0, .32, 0)); B('body', 'root', (0, .32, 0)); C = [[INK2, INK, OR, OR2]]
    # un grand A dont la barre porte un œil
    for s in (1, -1): m.limb([(s * .27, .02, 0), (s * .0, .68, 0)], [(.075, .06), (.085, .06)], 'body', [[OR, INK2, INK, INK2] if s < 0 else [INK2, INK, INK2, OR]], n=4, hint=(0, 0, 1), rot=.125, cap0=.0, cap1=.0)
    m.limb([(-.2, .24, 0), (.2, .24, 0)], [(.055, .05), (.055, .05)], 'body', [[INK2, INK3]], n=4, hint=(0, 0, 1), rot=.125)
    for s in (1, -1): box(m, (s * .27 - .11, -.02, -.07), (s * .27 + .11, .05, .07), 'body', [INK3, INK, OR, OR2, INK2, INK2])
    m.limb([(0, .41, -.03), (0, .41, .06), (0, .41, .1)], [.095, .1, .05], 'body', [['#fff6df', CR2]], n=8, hint=(0, 1, 0)); m.paste((0, .41, 2), (0, 0, -1), .055, FEU, 6, bone='body', off=.012); m.paste((0, .41, 2), (0, 0, -1), .024, INK, 5, bone='body', off=.02, stretch=1.8)
    for s, q in ((1, 'L'), (-1, 'R')):
        a = B('wing' + q, 'body', (s * .1, .5, -.04)); b = B('wing' + q + '2', a, (s * .34, .5, -.04))
        m.sheet([(s * .08, .55, .05), (s * .34, .6, .06), (s * .34, .5, -.26), (s * .08, .48, -.2)], [(0, 1, 2), (0, 2, 3)], [CR, CR2], CR3, a, (0, 1, 0), .014); m.sheet([(s * .34, .6, .06), (s * .66, .58, -.06), (s * .52, .5, -.3), (s * .34, .5, -.26)], [(0, 1, 2), (0, 2, 3)], [CR2, CR], CR3, b, (0, 1, 0), .014)
        for i in range(3): m.sheet([(s * .13, .562 - i * .02, -.01 - i * .06), (s * .3, .592 - i * .021, -.01 - i * .06), (s * .3, .588 - i * .021, -.03 - i * .06), (s * .13, .558 - i * .02, -.03 - i * .06)], [(0, 1, 2), (0, 2, 3)], [INK3], INK3, a, (0, 1, 0), .006)
    def fl(t, A): return {'wingL': (0, 0, A * sn(t) + 10), 'wingR': (0, 0, -A * sn(t) - 10), 'wingL2': (0, 0, A * .9 * sn(t, -.18)), 'wingR2': (0, 0, -A * .9 * sn(t, -.18))}
    def idle(t): return fl(t * 3, 36) | {'root': (0, 0, 0, 0, .04 * sn(t), 0), 'body': (0, 14 * sn(t), 6 * cs(t))}
    def fly(t): return fl(t, 50) | {'root': (0, 0, 0, 0, -.05 * sn(t, -.05), 0), 'body': (14, 0, 0)}
    def attack(t): c = keys(t, (0, 0), (.4, -1), (.6, 1), (.74, 1), (1, 0)); r = keys(t, (0, 0), (.4, 0), (.74, 360), (1, 360)); return {'root': (0, 0, 0, 0, .12 * max(0, -c), .3 * c), 'body': (20 * c, 0, r), 'wingL': (0, 0, 10 - 50 * c), 'wingR': (0, 0, -10 + 50 * c), 'wingL2': (0, 0, -30 * c), 'wingR2': (0, 0, 30 * c)}
    m.anim('idle', 2.4, 36, idle); m.anim('fly', .45, 10, fly); m.anim('attack', .7, 16, attack); return m

def inkpot():
    m = Model('inkpot', 43, jitter=.03); B = m.bone; B('root', None, (0, 0, 0)); B('body', 'root', (0, .3, 0)); B('lid', 'body', (0, .72, -.12)); B('quill', 'body', (.12, .7, -.06)); G, G2, G3 = '#4a5c96', '#35457a', '#6d82bd'
    m.loft([rg(.22, .26, .26, 8), rg(.27, .37, .37, 8), rg(.5, .40, .40, 8), rg(.6, .34, .34, 8), rg(.66, .2, .2, 8), rg(.76, .19, .19, 8), rg(.79, .25, .25, 8), rg(.83, .24, .24, 8)], 'body', [[INK2, INK], [INK, INK2, INK2, INK3], [G2, G, G2, G3], [G, G3, G2, G], [G2, G], [G3, G], [G, G2]], .03, .09, INK, INK)
    m.kite((0, .30, .385), (0, .53, .392), (.17, 0, -.03), [CR, CR2], CR3, 'body', (0, 0, 1), .5, ridge=.03, edge=OR)  # étiquette
    for s in (1, -1):
        m.paste((s * .155, .47, 2), (0, 0, -1), .07, '#fff6df', 6, bone='body', off=.02); m.paste((s * .15, .465, 2), (0, 0, -1), .045, FEU, 5, bone='body', off=.03); m.paste((s * .148, .46, 2), (0, 0, -1), .02, INK, 4, bone='body', off=.038)
        m.kite((s * .06, .53, .41), (s * .26, .60, .34), (0, .028, .0), INK, INK, 'body', (0, 0, 1), .5)
    m.loft([rg(.82, .16, .16, 7), rg(.86, .22, .22, 7), rg(.95, .19, .19, 7), rg(1.0, .1, .1, 7)], 'lid', [[BRUN, BRUN2], [BRUN2, BRUN, '#83553a'], [BRUN, '#83553a']], .0, .02, BRUN2, '#83553a')
    # plume plantée de travers
    m.limb([(.12, .74, -.05), (.22, 1.02, -.12), (.4, 1.42, -.2)], [.016, .014, 0], 'quill', OR, n=3)
    m.sheet([(.2, .98, -.11), (.4, 1.44, -.2), (.42, 1.12, -.12), (.33, 1.0, -.1), (.12, 1.2, -.16), (.13, 1.06, -.13)], [(0, 3, 2), (0, 2, 1), (0, 1, 4), (0, 4, 5)], ['#ffffff', CR, CR2, '#ffffff'], CR3, 'quill', (0, 0, 1), .012)
    for i, (x, z, q) in enumerate(((.27, .24, 'FL'), (-.27, .24, 'FR'), (.27, -.24, 'BL'), (-.27, -.24, 'BR'))):  # pattes en becs de plume
        a = B('leg' + q, 'body', (x * .8, .3, z * .8)); m.limb([(x * .8, .3, z * .8), (x * 1.7, .4, z * 1.5), (x * 1.95, .16, z * 1.75), (x * 2.0, 0, z * 1.8)], [.035, .042, .05, 0], a, [[INK3, INK2], [OR, OR2], [OR2, OR]], n=4)
    m.limb([(.3, .5, .24), (.335, .36, .27), (.34, .2, .27)], [.03, .045, 0], 'body', INK, n=4)  # coulure
    LG = ('FL', 'FR', 'BL', 'BR')
    def idle(t): return {'body': (2 * sn(t), 5 * sn(t, .2), 3 * cs(t), 0, .02 * sn(t * 2), 0), 'lid': (-6 - 6 * max(0, sn(t * 2)), 0, 0), 'quill': (0, 0, 5 * sn(t))}
    def walk(t):
        o = {'body': (3, 0, 5 * sn(t), 0, .035 * abs(sn(t * 2)), 0), 'lid': (-10 * abs(sn(t)), 0, 0), 'quill': (8 * sn(t * 2), 0, 6 * sn(t))}
        for q, p in zip(LG, (0, .5, .5, 0)): s = 1 if q[1] == 'L' else -1; o['leg' + q] = (22 * sn(t, p), 0, s * 20 * max(0, cs(t, p)))
        return o
    def attack(t):
        c = keys(t, (0, 0), (.42, -1), (.56, 1), (.7, .6), (1, 0)); u, d = max(0, -c), max(0, c); return {'body': (-16 * u + 40 * d, 0, 0, 0, -.1 * u + .04 * d, -.05 * u + .06 * d), 'lid': (-20 * u - 118 * d, 0, 0), 'quill': (-14 * d, 0, 12 * u)}
    m.anim('idle', 2.8, 20, idle); m.anim('walk', .8, 14, walk); m.anim('attack', .85, 16, attack); return m

def owl():
    m = Model('owl', 44, jitter=.045, ao=.5); B = m.bone; P, P2, P3, D = '#b98d5c', '#9a7044', '#d8b283', '#6d4a2b'; B('root', None, (0, 0, 0)); B('body', 'root', (0, .28, 0)); B('head', 'body', (0, .98, .02)); B('tail', 'body', (0, .34, -.3))
    m.loft([rg(.1, .2, .18, 9, .0), rg(.24, .37, .34, 9, .0), rg(.52, .45, .40, 9, .02), rg(.8, .40, .36, 9, .02), rg(1.0, .28, .26, 9, .03)], 'body', [[P2, D, P], [P, P2, P3, P2], [P2, P, P3, P], [P, P3, P2]], .04, .0, D, P)
    for r in range(4):  # plastron : écailles de pages imprimées
        for i in ((-2, -1, 0, 1, 2), (-1.5, -.5, .5, 1.5), (-2, -1, 0, 1, 2), (-1, 0, 1))[r]:
            y = .80 - r * .15; z = .405 + .035 * (1 if r in (1, 2) else 0) - abs(i) ** 1.7 * .036; m.kite((i * .115, y + .06, z - .02), (i * .12, y - .15, z + .045), (.075, 0, -.01), [CR, CR2] if int(r + abs(i) * 2) % 2 else ['#fff8e6', CR], CR3, 'body', (0, .1, 1), .45, ridge=.02)
    m.loft([rg(.95, .28, .25, 10, .02), rg(1.06, .41, .34, 10, .03), rg(1.26, .43, .35, 10, .03), rg(1.42, .33, .28, 10, .0), rg(1.5, .14, .14, 10, -.02)], 'head', [[P2, P], [P, P3, P2], [P2, P, P3], [P, P2]], .0, .03, P2, P)
    for s, q in ((1, 'L'), (-1, 'R')):
        n = 10; C = V(s * .165, 1.24, .37); m.sheet([C + V(0, 0, .03)] + [C + V(math.cos(TAU * i / n) * .185, math.sin(TAU * i / n) * .195, -.05 + (.02 if i % 2 else 0)) for i in range(n)], [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)], [CR, '#fff8e6', CR2, CR, '#fff8e6'], CR3, 'head', (0, 0, 1), .02)
        m.limb([(s * .165, 1.24, .37), (s * .165, 1.24, .425), (s * .165, 1.24, .44)], [.1, .09, .05], 'head', [['!#ffcf55', '!#f2a92e']], n=8, hint=(0, 1, 0)); m.limb([(s * .165, 1.24, .42), (s * .165, 1.24, .455)], [.05, .042], 'head', INK, n=7, hint=(0, 1, 0)); m.paste((s * .165 + .018, 1.262, 2), (0, 0, -1), .015, '#ffffff', 5, bone='head', off=.006)
        m.kite((s * .1, 1.4, .24), (s * .4, 1.74, .06), (s * .07, -.06, .03), [P, P3], D, 'head', (0, 0, 1), .4, ridge=.04)  # aigrettes
        a = B('wing' + q, 'body', (s * .37, .84, 0)); m.loft([[(s * .34, .92, .02)], [(s * .42, .86, .16), (s * .5, .82, .0), (s * .4, .86, -.18), (s * .36, .84, 0)], [(s * .47, .56, .17), (s * .58, .52, -.02), (s * .46, .56, -.24), (s * .40, .54, -.02)], [(s * .46, .22, -.02), (s * .5, .2, -.12), (s * .44, .22, -.24), (s * .41, .22, -.12)], [(s * .43, .1, -.2)]], a, [[P2, P], [P, D, P2, P2], [P2, P, D, P2], [D, P2]])
        for i in range(3): m.kite((s * (.51 + .02 * i), .74 - i * .15, .04 - i * .05), (s * (.55 - .01 * i), .5 - i * .15, -.05 - i * .07), (0, .01, .09), [P3, P], P2, a, (s, .1, 0), .5, ridge=.03)
        m.limb([(s * .15, .16, .06), (s * .16, .04, .1)], [.055, .05], 'body', OR2, n=5)
        for i in (-1, 0, 1): m.limb([(s * .16 + i * .02, .045, .1), (s * .16 + i * .06, .03, .2), (s * .16 + i * .075, .0, .26)], [.028, .028, 0], 'body', [[OR, OR2]], n=4)
    lunettes(m, 'head', 1.24, .47, .165, .135)
    m.kite((0, 1.21, .40), (0, 1.03, .5), (.055, .0, .0), [OR, OR2], OR2, 'head', (0, 0, 1), .3, ridge=.06, edge=OR2)
    m.sheet([(-.18, .34, -.27), (.18, .34, -.27), (.13, .04, -.52), (0, .0, -.56), (-.13, .04, -.52)], [(0, 1, 2), (0, 2, 3), (0, 3, 4)], [P2, P, D], D, 'tail', (0, 0, -1), .03)
    # châle bordeaux et livre sous l'aile
    m.loft([rg(1.03, .31, .29, 9, .03), rg(.93, .43, .38, 9, .02, star=.05), rg(.80, .47, .42, 9, .02, star=.09)], 'body', [[ROU, ROU3, ROU2], [ROU3, ROU, ROU2]], None, None); m.limb([(0, .95, .39), (0, .92, .45)], [.05, .035], 'body', [[OR, OR2]], n=6, hint=(0, 1, 0))
    box(m, (.36, .36, .06), (.52, .72, .36), 'wingL', [CR2, CR2, CR, CR, BLE, BLE]); box(m, (.5, .33, .03), (.545, .75, .38), 'wingL', BLE); box(m, (.345, .33, .03), (.375, .75, .38), 'wingL', BLE2)
    def idle(t): return {'body': (1.5 * sn(t), 0, 0, 0, .012 * sn(t), 0), 'head': (2 * sn(t, .3), keys(t, (0, 0), (.2, 0), (.3, 48), (.5, 48), (.6, -30), (.8, -30), (.9, 0), (1, 0)), keys(t, (0, 0), (.3, 0), (.4, 12), (.5, 0), (1, 0))), 'wingL': (0, 0, 2 * sn(t)), 'wingR': (0, 0, -3 * sn(t)), 'tail': (4 * sn(t), 0, 0)}
    def walk(t): return {'root': (0, 0, 0, 0, .07 * abs(sn(t)), 0), 'body': (4, 4 * sn(t), 8 * sn(t)), 'head': (-4, -4 * sn(t), -8 * sn(t)), 'wingR': (0, 0, -10 * abs(sn(t))), 'tail': (8 * sn(t * 2), 0, 0)}
    def talk(t): return {'body': (3 * sn(t * 2), 0, 2 * sn(t)), 'head': (6 * abs(sn(t * 3)) - 4, 10 * sn(t), 8 * sn(t, .25)), 'wingR': (-30 - 22 * sn(t * 2), 0, -34 - 12 * sn(t)), 'wingL': (0, 0, 3), 'tail': (0, 0, 0)}
    m.anim('idle', 6, 40, idle); m.anim('walk', .8, 14, walk); m.anim('talk', 2.6, 26, talk); return m

def binder():
    m = Model('binder', 45, jitter=.03, ao=.5, ao_dist=.9); B = m.bone; TAB, TAB2 = '#8a5a34', '#6b4326'
    B('root', None, (0, 0, 0)); B('hips', 'root', (0, 1.5, 0)); B('torso', 'hips', (0, 2.0, 0)); B('head', 'torso', (0, 3.72, .16)); B('coverL', 'torso', (.12, 2.6, -.5)); B('coverR', 'torso', (-.12, 2.6, -.5))
    # robe : liasses de pages en éventail, ourlet d'encre
    m.loft([rg(2.1, .46, .36, 18, 0, star=.02), rg(1.7, .62, .5, 18, 0, star=.06), rg(.9, .86, .74, 18, .02, star=.09), rg(.16, 1.04, .9, 18, .04, star=.12), rg(.0, 1.06, .92, 18, .04, star=.12)], 'hips', [[CR, CR2], [CR2, CR, CR3], [CR, CR2, CR2], [INK2, INK]], None, .3, cc1=INK)
    # torse : pile de cahiers cousus, dos arrondi
    for i in range(6): y = 1.98 + i * .26; w = .56 + .05 * math.sin(i * 1.9) + i * .025; box(m, (-w, y, -.42), (w, y + .23, .40 - .02 * (i % 2)), 'torso', [CR2, CR3, CR if i % 2 else '#fff8e6', CR3, CR2, CR2]); box(m, (-.07, y + .06, .39), (.07, y + .17, .43), 'torso', [ROU, ROU, ROU3, ROU, ROU, ROU])
    # tablier de cuir et bretelles
    m.sheet([(-.42, 2.75, .47), (.42, 2.75, .47), (.56, 1.8, .60), (.62, .62, .93), (0, .5, 1.02), (-.62, .62, .93), (-.56, 1.8, .60), (0, 1.8, .66)], [(0, 1, 7), (1, 2, 7), (2, 3, 7), (3, 4, 7), (4, 5, 7), (5, 6, 7), (6, 0, 7)], [TAB, TAB2, TAB, TAB2, TAB, TAB2, TAB], TAB2, 'hips', (0, 0, 1), .03, OR2)
    for s in (1, -1): m.sheet([(s * .24, 2.74, .48), (s * .4, 2.74, .48), (s * .56, 3.5, .36), (s * .4, 3.52, .36)], [(0, 1, 2), (0, 2, 3)], [TAB, TAB2], TAB2, 'torso', (0, 0, 1), .03)
    m.limb([(0, 2.05, .56), (0, 2.05, .66), (0, 2.05, .69)], [.16, .15, .1], 'hips', [[OR, OR2, '#f4cf74']], n=6, hint=(0, 1, 0))
    # reliure : deux plats qui battent comme des ailes, nerfs dorés, coins
    for s, q in ((1, 'L'), (-1, 'R')):
        b = 'cover' + q; X = lambda x: s * x; P = [(X(.1), 4.35, -.56), (X(1.55), 4.05, -.95), (X(1.7), 1.0, -1.02), (X(.1), .7, -.62)]; m.sheet(P, [(0, 1, 2), (0, 2, 3)], [ROU, ROU2], BLE2, b, (0, 0, -1), .1, OR2)
        PG = [(X(.14), 4.15, -.41), (X(1.4), 3.9, -.74), (X(1.52), 1.18, -.80), (X(.14), .92, -.47)]; m.sheet(PG, [(0, 1, 2), (0, 2, 3)], ['#fff8e6', CR], CR2, b, (0, 0, 1), .04, CR3)
        for i in range(9): y = 3.62 - i * .28; w = 1.0 if i % 4 != 3 else .55; m.sheet([(X(.3), y, -.435), (X(.3 + w), y - .1, -.70 if w > .9 else -.58), (X(.3 + w), y - .17, -.70 if w > .9 else -.58), (X(.3), y - .07, -.435)], [(0, 1, 2), (0, 2, 3)], [INK3], INK3, b, (0, 0, 1), .012)
        for x, y, z, dx, dy in ((1.56, 4.03, -.97, -.4, -.4), (1.7, 1.03, -1.04, -.4, .4)): m.kite((X(x), y, z), (X(x + dx), y + dy, z + .06), (X(.2), dy * -.5, 0), [OR, OR2], OR2, b, (0, 0, -1), .4, ridge=.05, edge=OR)
        m.kite((X(.85), 3.3, -.85), (X(.85), 1.8, -.88), (.36, 0, -.09 * s), [OR, OR2], OR2, b, (0, 0, -1), .5, ridge=.06)
    for i in range(4): box(m, (-.17, 1.2 + i * .85, -.74), (.17, 1.36 + i * .85, -.5), 'torso', OR if i % 2 else OR2)
    box(m, (-.13, .8, -.68), (.13, 4.3, -.52), 'torso', [ROU3, ROU2, ROU, ROU2, ROU, ROU])
    # tête : masque de parchemin sous une couverture ouverte en capuche
    m.limb([(0, 3.5, .05), (0, 3.78, .16)], [.17, .15], 'torso', CR3, n=6)
    m.loft([[(0, 3.62, .56)], rg(3.76, .2, .16, 8, .36), rg(4.0, .3, .22, 8, .34), rg(4.24, .29, .22, 8, .3), rg(4.42, .16, .14, 8, .24)], 'head', [['#fff8e6', CR], [CR, '#fff8e6', CR2], [CR, CR2], [CR2, CR3]], 0., .02, CR, CR2)
    for s in (1, -1):
        m.paste((s * .12, 4.05, 3), (0, 0, -1), .085, INK, 6, bone='head', off=.015, stretch=.75); m.paste((s * .12, 4.05, 3), (0, 0, -1), .05, FEU, 4, bone='head', off=.03, stretch=.8)
        m.sheet([(0, 4.86, .05), (s * .56, 4.38, .5), (s * .5, 3.6, .42), (s * .1, 3.55, -.18), (0, 4.5, -.25)], [(0, 1, 2), (0, 2, 3), (0, 3, 4)], [BLE, BLE2, BLE2], ROU2, 'head', (s, .2, -.1), .05, OR)
        m.kite((s * .05, 4.17, .53), (s * .27, 4.28, .45), (0, .035, 0), INK, INK, 'head', (0, 0, 1), .5, ridge=.01)
    m.limb([(0, 3.78, .52), (.04, 3.45, .62), (-.03, 3.02, .6)], [.12, .1, 0], 'head', [['#ffffff', CR]], n=5); lunettes(m, 'head', 4.05, .60, .125, .115)
    for s, q in ((1, 'L'), (-1, 'R')):
        u = B('arm' + q, 'torso', (s * .66, 3.36, .02)); f = B('arm' + q + '2', u, (s * 1.06, 2.5, .12))
        m.loft([rg(3.5, .16, .2, 7, 0, s * .58), rg(3.3, .27, .27, 7, .0, s * .74), rg(2.9, .2, .22, 7, .05, s * .94), rg(2.44, .19, .2, 7, .12, s * 1.07)], u, [[BLE, BLE2], [BLE2, BLE, '#3b61a0'], [BLE, BLE2]], .0, .02, BLE, BLE2)
        m.limb([(s * 1.06, 2.56, .11), (s * 1.12, 2.1, .3), (s * 1.12, 1.62, .55)], [(.13, .13), (.17, .18), (.27, .24)], f, [[CR, CR2, CR3], [CR2, CR, '#fff8e6']], n=7, cap1=.1, cc1=INK2)
        m.wad((s * 1.12, 1.52, .6), (.15, .16, .15), f, ['#e9d6b8', CR3, '#d9c19c'], 16, .1, 12)
        for i in range(3): m.limb([(s * 1.12 + (i - 1) * .08, 1.45, .66), (s * 1.12 + (i - 1) * .1, 1.28, .76), (s * 1.12 + (i - 1) * .08, 1.12, .72)], [.045, .04, 0], f, [['#e9d6b8', CR3]], n=4)
    # grande aiguille et son fil rouge
    W = B('weapon', 'armR2', (-1.12, 1.45, .66)); x, z = -1.12, .72
    m.limb([(x, .02, z), (x, .35, z), (x, 2.9, z), (x, 3.3, z)], [0, .05, .065, .06], W, [['#dfe6ee', '#aab6c4'], ['#c5cfda', '#f3f6fa', '#9aa7b6'], ['#dfe6ee', '#aab6c4']], n=5)
    n = 10; a = [V(x + math.cos(TAU * i / n) * .15, 3.52 + math.sin(TAU * i / n) * .28, z) for i in range(n)]; b = [V(x + math.cos(TAU * i / n) * .07, 3.52 + math.sin(TAU * i / n) * .18, z) for i in range(n)]; m.sheet(a + b, [t for i in range(n) for t in ((i, (i + 1) % n, n + i), ((i + 1) % n, n + (i + 1) % n, n + i))], ['#dfe6ee', '#b7c2cf'], '#aab6c4', W, (0, 0, 1), .06)
    m.limb([(x, 3.5, z), (x - .16, 3.2, z - .1), (x - .04, 2.8, z + .12), (x - .16, 2.3, z - .02), (x + .06, 1.9, z + .12), (x, 1.5, z + .12)], [.035, .035, .035, .035, .035, .02], W, [[ROU3, ROU]], n=4)
    base = lambda: {'armL': (-12, 0, 10), 'armL2': (-26, 0, 0), 'armR': (-6, 0, -6), 'armR2': (-8, 0, 0), 'coverL': (0, 8, 0), 'coverR': (0, -8, 0)}
    def idle(t): return base() | {'hips': (0, 0, 0, 0, .03 * sn(t), 0), 'torso': (2 * sn(t), 3 * sn(t, .2), 0), 'head': (4 * sn(t, .1), 12 * sn(t, .25), 0), 'coverL': (0, 8 + 7 * sn(t), 0), 'coverR': (0, -8 - 7 * sn(t), 0), 'armL': (-12 + 4 * sn(t), 0, 10 + 3 * sn(t))}
    def walk(t): return base() | {'hips': (6, 6 * sn(t), 4 * sn(t), 0, .09 * abs(sn(t)), 0), 'torso': (6, -10 * sn(t), -4 * sn(t)), 'head': (-8, 4 * sn(t), 0), 'coverL': (0, 16 + 10 * sn(t * 2), 0), 'coverR': (0, -16 - 10 * sn(t * 2), 0), 'armL': (-20 * sn(t) - 12, 0, 12), 'armR': (14 * sn(t) - 10, 0, -8)}
    def run(t): return base() | {'hips': (20, 0, 5 * sn(t), 0, .12 * abs(sn(t)), 0), 'torso': (18, 0, 0), 'head': (-30, 0, 0), 'coverL': (0, 34 + 12 * sn(t * 2), 0), 'coverR': (0, -34 - 12 * sn(t * 2), 0), 'armR': (-74, 0, -10), 'armR2': (-10, 0, 0), 'weapon': (176, 0, 0), 'armL': (30 + 8 * sn(t), 0, 26)}
    def attack(t):  # l'aiguille balaie large
        y = keys(t, (0, 0), (.36, -56), (.46, -60), (.62, 64), (.78, 54), (1, 0)); a = keys(t, (0, 0), (.34, 1), (.76, 1), (1, 0)); return base() | {'hips': (4 * a, y * .3, 0), 'torso': (10 * a, y * .8, 0), 'head': (0, -y * .6, 0), 'armR': (-6 - 66 * a, 0, -6 - 18 * a), 'armR2': (-8 - 10 * a, 0, 0), 'weapon': (150 * a, 0, 0), 'armL': (-12 - 34 * a, 0, 10 + 20 * a), 'coverL': (0, 8 + 30 * a, 0), 'coverR': (0, -8 - 30 * a, 0)}
    def slam(t):  # il lève l'aiguille à deux mains et pique le sol
        c = keys(t, (0, 0), (.4, 1), (.52, 1), (.64, -1), (.82, -.9), (1, 0)); u, d = max(0, c), max(0, -c); return base() | {'hips': (-8 * u + 18 * d, 0, 0, 0, .1 * u - .3 * d, .12 * d), 'torso': (-16 * u + 26 * d, 0, 0), 'head': (12 * u - 22 * d, 0, 0), 'armR': (-6 - 158 * u - 60 * d, 0, 12 * u), 'armR2': (-8 - 10 * u, 0, 0), 'weapon': (18 * u + 24 * d, 0, 0), 'armL': (-12 - 146 * u - 52 * d, 0, 10 - 24 * u), 'coverL': (0, 8 + 44 * u - 6 * d, 0), 'coverR': (0, -8 - 44 * u + 6 * d, 0)}
    def death(t):  # la couverture se referme, le livre s'affaisse
        k = keys(t, (0, 0), (.35, 1), (1, 1)); f = keys(t, (0, 0), (.3, 0), (.7, 1), (.8, .96), (.88, 1), (1, 1)); return {'root': (0, 0, 5 * sn(t * 2) * (1 - f)), 'hips': (10 * k, 0, 0, 0, -1.35 * f, 0, 1 - .1 * f), 'torso': (26 * k + 16 * f, 0, 6 * k), 'head': (34 * k + 12 * f, 10 * k, 0), 'coverL': (0, 8 + 60 * f, 0), 'coverR': (0, -8 - 60 * f, 0), 'armL': (-12 - 26 * f, 0, 10 + 14 * k), 'armL2': (-26 - 40 * f, 0, 0), 'armR': (-6 - 30 * f, 0, -6 - 34 * k), 'armR2': (-8 - 30 * f, 0, 0), 'weapon': (60 * f, 0, -50 * k)}
    m.anim('idle', 4, 20, idle); m.anim('walk', 1.5, 16, walk); m.anim('run', .8, 12, run); m.anim('attack', 1.1, 18, attack); m.anim('slam', 1.5, 20, slam); m.anim('death', 2.6, 24, death, False); return m

TOUS = dict(bookworm=bookworm, glyph=glyph, inkpot=inkpot, owl=owl, binder=binder)
