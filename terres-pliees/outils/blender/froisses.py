# Terres Pliées — les Froissés, le Gommeur, le Gardien de Kirigami et le Froisseur.
from origami import *
from animaux import S, sides, wing
OEIL = '!#ff7a12'; BRAISE = '!#ff4a10'; COEUR = '!#ffc23a'

def tache(pal, ink, spots=(), k=.82):
    """Couleurs au hasard dans la palette, et taches d'encre autour de quelques directions."""
    sp = [V(p).normalized() for p in spots]
    return lambda m, r: r.choice(ink) if any(m.normalized().dot(p) > k for p in sp) else r.choice(pal)
def tors(m, pts, rad, bones, pal, n=5, j=.24, seed=1, tip=False):
    """Papier tordu : sections irrégulières le long d'une ligne."""
    r = random.Random(seed); P = [V(p) for p in pts]; R = []
    h = min((V(0, 0, 1), V(1, 0, 0), V(0, 1, 0)), key=lambda q: max(abs((b - a).normalized().dot(q)) for a, b in zip(P, P[1:])))
    for i, p in enumerate(P):
        if rad[i] == 0: R.append([p]); continue
        d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized()
        u = (h - d * h.dot(d)).normalized(); w = d.cross(u); o = r.uniform(0, TAU)
        R.append([p + (u * math.cos(TAU * q / n + o * .3) + w * math.sin(TAU * q / n + o * .3)) * rad[i] * r.uniform(1 - j, 1 + j) for q in range(n)])
    table = [[[r.choice(pal[min(i, len(pal) - 1)] if isinstance(pal[0], (list, tuple)) else pal) for _ in range(2)] for _ in range(n)] for i in range(len(P))]
    m.loft(R, bones, lambda i, q, k: table[i][q % n][k], diag=seed % 2 == 0)
def lignes(m, org, d, w, rows, bone, col='#4a4668', gap=.05, up=(0, 1, 0)):
    """Restes d'écriture : petites lignes d'encre."""
    for i in range(rows): m.paste(V(org) + V(up) * -gap * i + V(m.r.uniform(-.02, .02), 0, 0), d, w * m.r.uniform(.6, 1), col, 4, bone=bone, stretch=.16, off=.006)

def crumpler():
    m = Model('crumpler', 21, jitter=.07); P = ['#e9e2d2', '#d9d0c0', '#c9bfc0', '#f4efe2', '#b9adbd']; I = ['#1f1a33', '#2b2445', '#191428']; Q = P + ['#8f83a3']
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .74, 0)); m.bone('chest', 'body', (0, .92, 0)); m.bone('head', 'chest', (0, 1.3, .08)); m.bone('jaw', 'head', (0, 1.36, .1))
    m.wad((0, .78, -.02), (.19, .17, .15), 'body', tache(Q, I, [(.3, -1, .2)], .7), 20, .3, 2)
    m.wad((0, 1.1, -.01), (.32, .28, .24), 'chest', tache(P, I, [(-.8, .2, .7), (.9, .4, -.7)], .86), 42, .34, 5)
    m.wad((0, 1.48, .09), (.235, .21, .215), 'head', tache(P, I, [(.7, .8, .2), (0, -.5, 1.)], .84), 40, .25, 9)
    for i, (a, l, w) in enumerate(((.35, .34, .1), (1.5, .3, .11), (2.7, .36, .12), (3.7, .3, .1), (4.8, .34, .11), (5.75, .27, .09))):  # lambeaux à la taille
        d = V(math.sin(a), 0, math.cos(a)); m.kite(V(0, .9, -.01) + d * .13, V(0, .9 - l, -.01) + d * .29, d.cross(V(0, 1, 0)) * w, [P[i % 5], P[(i + 2) % 5]], I[i % 3], 'body', d + V(0, .3, 0), .55, ridge=.05)
    m.loft([[(0, 1.36, .06)], [(.13, 1.36, .16), (0, 1.29, .18), (-.13, 1.36, .16), (0, 1.37, .16)], [(.085, 1.35, .3), (0, 1.27, .33), (-.085, 1.35, .3), (0, 1.35, .32)], [(0, 1.32, .36)]], 'jaw', [[P[1], P[2], I[0], I[0]]])
    for x, h in ((-.075, .055), (-.02, .07), (.035, .05), (.08, .06)): m.kite((x, 1.345, .315 - abs(x) * .5), (x * 1.05, 1.345 + h, .335 - abs(x) * .5), (.02, 0, 0), '#fffaf0', bone='jaw', face=(0, 0, 1), t=.1)
    for x, y, r in ((.085, 1.5, .044), (-.075, 1.52, .032)):
        m.paste((x, y, 1), (0, 0, -1), r * 1.6, I[0], 6, bone='head', off=.006); m.paste((x, y, 1), (0, 0, -1), r, OEIL, 5, bone='head', off=.012, rot=.3)
    # feuille arrachée en guise de mèche, échine de plis
    m.kite((.03, 1.6, .03), (.17, 1.83, -.12), (.07, .0, .05), [P[3], P[1]], [P[4], I[1]], 'head', (.3, .4, 1), .45, ridge=.05); m.kite((-.05, 1.6, .04), (-.2, 1.74, -.1), (.04, .03, .05), [P[0], P[4]], I[1], 'head', (0, .6, 1), .4, ridge=.04)
    for i, (y, l) in enumerate(((1.34, .2), (1.18, .24), (1.0, .17))): m.kite((.03 * (-1) ** i, y - .04, -.14), (.08 * (-1) ** i, y + .08, -.16 - l), (.075, .03, 0), [P[i], P[4]], I[i % 3], 'chest', (0, 1, -.3), .4, ridge=.04)
    lignes(m, (.1, 1.2, 1), (0, 0, -1), .09, 3, 'chest', I[1]); 
    for s, q in ((1, 'L'), (-1, 'R')):
        a = m.bone('arm' + q, 'chest', (s * .26, 1.2, 0)); b = m.bone('arm' + q + '2', a, (s * .39, .86, .02)); h = -.06 if s < 0 else 0
        tors(m, [(s * .2, 1.25, 0), (s * .3, 1.16, 0), (s * .39, .86, .02), (s * .4, .62 + h, .06), (s * .4, .5 + h, .1)], [.07, .095, .058, .075, .05], [a, a, b, b, b], [P, P, Q, Q + I, I], 5, .25, 11 + s)
        for i in range(3): m.kite((s * .4 + (i - 1) * .045, .52 + h, .1), (s * .4 + (i - 1) * .1, .27 + h - .05 * (i == 1), .2), (.034, 0, .0), [I[0], I[1]], I[2], b, (0, .3, 1), .35, ridge=.03)
        m.kite((s * .27, 1.24, .0), (s * .48, 1.36, -.06), (.02, -.06, .07), [P[3], P[4]], I[1], a, (0, 1, 0), .5, ridge=.05)
        l = m.bone('leg' + q, 'body', (s * .11, .7, 0)); l2 = m.bone('leg' + q + '2', l, (s * .13, .38, .02))
        tors(m, [(s * .1, .8, 0), (s * .12, .62, .01), (s * .13, .38, .02), (s * .13, .18, -.02), (s * .13, .07, 0)], [.06, .095, .06, .07, .06], [l, l, l2, l2, l2], [P, Q, Q, I], 5, .25, 31 + s)
        m.wad((s * .135, .055, .05), (.085, .055, .13), l2, I + [P[4]], 12, .2, 40 + s)
    def idle(t): return {'body': (3 * sn(t), 0, 4 * sn(t, .1), 0, -.015 + .012 * sn(t * 2), 0), 'chest': (14 + 4 * sn(t * 2), 5 * sn(t), -5 * sn(t)), 'head': (-8 + 4 * sn(t * 2, .2), 9 * sn(t, .3), 13 * sn(t * 1, .55) + 5 * sn(t * 7) * (t > .7)), 'jaw': (8 + 7 * sn(t * 2), 0, 0),
        'armL': (-8 + 6 * sn(t), 0, 4), 'armR': (-12 - 6 * sn(t, .2), 0, -4), 'armL2': (-16 + 6 * sn(t * 2), 0, 0), 'armR2': (-26 + 6 * sn(t * 2, .4), 0, 0)}
    def walk(t):
        o = {'root': (0, 0, 7 * sn(t), 0, 0, 0), 'body': (8, 10 * sn(t), -5 * sn(t, .1), .03 * sn(t), -.03 + .035 * abs(sn(t, .02)), 0), 'chest': (16 + 5 * sn(t * 2), -14 * sn(t), 9 * sn(t, .15)), 'head': (-10 + 9 * sn(t * 2, .2), 8 * sn(t), -16 * sn(t, .2)), 'jaw': (12 + 10 * sn(t * 2), 0, 0),
             'armL': (-54 + 16 * sn(t, .5), 0, 6), 'armR': (-30 + 26 * sn(t), 0, -8), 'armL2': (-24 + 12 * sn(t * 2), 0, 0), 'armR2': (-20 + 14 * sn(t * 2, .3), 0, 0)}
        for q, ph, a in (('L', 0, 34), ('R', .5, 24)): o['leg' + q] = (a * sn(t, ph) - 10, 0, 0); o['leg' + q + '2'] = (12 + (50 if q == 'L' else 20) * max(0, -cs(t, ph)), 0, 0)
        return o
    def attack(t):
        a = keys(t, (0, -20), (.34, -165), (.5, -40), (.62, -25), (1, -20)); b = keys(t, (0, -20), (.42, -150), (.6, -30), (.7, -22), (1, -20)); c = keys(t, (0, 0), (.34, -1), (.52, 1), (.68, .9), (1, 0))
        return {'root': (0, 0, 0, 0, 0, .14 * c), 'body': (10 * c, 0, 0), 'chest': (14 + 26 * c, 0, 0), 'head': (-8 - 18 * c, 0, 0), 'jaw': (keys(t, (0, 8), (.36, 48), (.55, 4), (1, 8)), 0, 0), 'armL': (a, 0, 0), 'armR': (b, 0, 0), 'armL2': (-20 - 18 * c, 0, 0), 'armR2': (-20 - 18 * c, 0, 0), 'legL': (-20 * max(0, c), 0, 0), 'legR': (16 * max(0, c), 0, 0)}
    m.anim('idle', 3, 28, idle); m.anim('walk', 1.1, 14, walk); m.anim('attack', .75, 14, attack)
    return m

def spitter():
    m = Model('spitter', 22, jitter=.07); P = ['#8d7bb8', '#7564a3', '#a596cc', '#c9bfdf']; I = ['#17122b', '#231b40', '#0f0c1e']; W = '#f1ebdc'
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .34, -.12)); m.bone('head', 'body', (0, .5, .08))
    m.wad((0, .42, -.16), (.31, .27, .32), 'body', tache(P, I, [(.6, .6, -.5), (-.7, .2, .1), (0, -1, 0)], .8), 38, .22, 4)
    m.wad((0, .5, .06), (.2, .2, .13), 'head', I, 16, .15, 6)
    for i, (z, h) in enumerate(((-.1, .2), (-.26, .18), (-.4, .13))): m.kite((.02, .6 - i * .05, z + .05), (-.03 * (-1) ** i, .72 - i * .06 + h * .4, z - .14), (.075, 0, .02), [P[3], P[0]], I[1], 'body', (0, 1, -.4), .4, ridge=.05)
    # la cocotte : quatre pointes qui s'ouvrent et claquent
    c = V(0, .52, .1); dots = ['#d8443a', '#e8b13c', '#4f9b6a', '#4a7fc0']
    for i, (n, d, ax) in enumerate((('up', (0, 1, 0), (1, 0, 0)), ('down', (0, -1, 0), (1, 0, 0)), ('left', (1, 0, 0), (0, 1, 0)), ('right', (-1, 0, 0), (0, 1, 0)))):
        D, X, Z = V(d), V(ax), V(0, 0, 1); b = m.bone(n, 'head', c + D * .06); L = .33 if i < 2 else .3
        T = c + D * L + Z * .27; A = c + D * .235 + X * .2 + Z * .13; B = c + D * .235 - X * .2 + Z * .13; K = c + D * .16 - Z * .06
        pts = [(p, b) for p in (c + Z * .02, A, T, B, K)]
        m._closed(pts, [(0, 1, 2, I[0]), (0, 2, 3, I[1]), (1, 4, 2, P[i % 3]), (2, 4, 3, P[3]), (0, 4, 1, P[1]), (0, 3, 4, P[1])])
        nn = (T - c).cross(X); nn = nn if nn.dot(D) < 0 else -nn; mid = c + D * (L * .58) + Z * .155
        m.paste(mid + nn.normalized() * .3, -nn, .045, dots[i], 6, bone=b, off=.02)
        # liseré clair sur les arêtes
        for q in (A, B): m.limb([q, q.lerp(T, .97)], [.011, .005], b, W, n=3)
    for s, q in ((1, 'L'), (-1, 'R')):
        m.limb([(s * .1, .58, -.02), (s * .235, .79, .05)], [.075, .05], 'head', [[P[1], I[0], P[0]]], n=5); m.wad((s * .235, .79, .06), (.085, .085, .08), 'head', P, 16, .1, 50 + s); m.paste((s * .24, .8, 1), (0, 0, -1), .058, I[2], 6, bone='head', off=.012); m.paste((s * .24, .8, 1), (0, 0, -1), .043, OEIL, 6, bone='head', off=.02); m.paste((s * .24, .8, 1), (0, 0, -1), .013, I[2], 4, bone='head', off=.026, stretch=2.4)
        for z, n, k in ((.02, 'LF' + q, 1), (-.32, 'LB' + q, 1.25)):
            l = m.bone(n, 'body', (s * .24, .34, z))
            tors(m, [(s * .2, .36, z), (s * .4, .43 * k - .02, z - .02), (s * .45, .15, z + .02), (s * .46, .03, z + .04)], [.07, .075 * k, .045, .05], [l] * 4, [P, P, I], 4, .2, 60 + s)
            for a in (-.6, 0, .6): m.kite((s * .45, .02, z + .03), (s * .45 + .15 * math.sin(a + s * .3), .008, z + .03 + .16 * math.cos(a + s * .3)), (.03, 0, 0), I[1], I[0], l, (0, 1, 0), .5, ridge=.015)
    def m4(a): return {'up': (-a, 0, 0), 'down': (a, 0, 0), 'left': (0, a, 0), 'right': (0, -a, 0)}
    def idle(t):
        a = -11 + 7 * sn(t) + 16 * max(0, sn(t * 6)) * (t > .66)
        return m4(a) | {'body': (0, 0, 2 * sn(t), 0, .012 * sn(t * 2), 0), 'head': (-4 + 5 * sn(t * 2, .2), 13 * sn(t, .1), 0)}
    def walk(t):
        h = max(0, sn(t)); return m4(-6 + 16 * sn(t, .2)) | {'root': (0, 0, 0, 0, .09 * h, 0), 'body': (-9 * cs(t, .05), 0, 0, 0, -.03 * max(0, -sn(t)), 0), 'head': (8 * cs(t), 0, 0),
            'LFL': (-34 * cs(t), 0, 8 * h), 'LFR': (-34 * cs(t, .04), 0, -8 * h), 'LBL': (40 * cs(t, .1), 0, 10 * h), 'LBR': (40 * cs(t, .14), 0, -10 * h)}
    def attack(t):
        a = keys(t, (0, -11), (.35, -26), (.5, 38), (.66, 32), (.78, -27), (.88, 0), (1, -11)); b = keys(t, (0, 0), (.38, 1), (.52, -.8), (.7, -.4), (1, 0))
        return m4(a) | {'root': (0, 0, 0, 0, 0, -.12 * b), 'body': (-16 * b, 0, 0, 0, .02 * b, 0), 'head': (-16 * b, 0, 0, 0, 0, -.06 * b), 'LFL': (12 * b, 0, 0), 'LFR': (12 * b, 0, 0), 'LBL': (12 * b, 0, 0), 'LBR': (12 * b, 0, 0)}
    m.anim('idle', 3, 28, idle); m.anim('walk', .8, 12, walk); m.anim('attack', .9, 16, attack)
    return m

def scissor():
    m = Model('scissor', 23, jitter=.06); B, L, E, R, D = '#8fa0b4', '#b9c6d3', '#f3f7fa', '#c93a30', '#8e2230'; P = ['#e6dfcf', '#cfc4c6', '#b3a7ba']; I = ['#1d1830', '#2b2445']; G = '#e2ae45'
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .42, .02))
    m.wad((0, .4, .0), (.17, .13, .19), 'body', tache(P, I, [(0, -1, 0), (.7, .3, -.7)], .7), 26, .2, 3)
    for s, q in ((1, 'L'), (-1, 'R')):
        y = .53 + .028 * s; b = m.bone('blade' + q, 'body', (0, y, .1))
        # lame : arête centrale, tranchant clair vers l'intérieur
        o = [(s * .075, .1), (s * .13, .34), (s * .085, .72), (-s * .015, .98), (-s * .04, .5), (-s * .06, .1)]
        top = [V(x, y, z) for x, z in o] + [V(s * .035, y + .032, .12), V(s * .04, y + .034, .62)]
        bot = [V(p.x, 2 * y - p.y, p.z) for p in top]
        F = [(0, 1, 6, B), (1, 7, 6, B), (1, 2, 7, L), (2, 3, 7, B), (3, 4, 7, E), (4, 6, 7, E), (4, 5, 6, E), (5, 0, 6, L)]
        m._closed([(p, b) for p in top + bot], [(a, c, d, k) for a, c, d, k in F] + [(8 + a if a > 5 else a, 8 + d if d > 5 else d, 8 + c if c > 5 else c, k) for a, c, d, k in F])
        # manche et anneau plié, de l'autre côté du pivot
        m.limb([(-s * .01, y, .14), (-s * .09, y + .03, -.08), (-s * .14, y + .07, -.2)], [(.055, .03), (.045, .04), (.04, .035)], b, [[R, D, D, R]], n=4)
        cx, cz, hy = -s * .2, -.37, y + .1; rr = []
        N = 7
        for k in range(N + 1):
            a = TAU * k / N + .2 * s; e = V(math.sin(a), 0, math.cos(a)); q2 = V(cx, hy + .05 * -math.cos(a), cz) + V(e.x * .145, 0, e.z * .185)
            rr.append([q2 + e * .042, q2 + V(0, .045, 0), q2 - e * .032, q2 - V(0, .035, 0)])
        m.loft(rr, b, [[R, mix(R, '#ffffff', .15), D, D], [D, R, D, D]], None, None)
    for d in (1,): m.limb([(0, .55, .1), (0, .605, .1), (0, .63, .1)], [.055, .045, 0], 'body', [[G, mix(G, '#ffffff', .3)]], n=6)
    # yeux
    for x, y, r in ((.065, .47, .036), (-.065, .47, .036), (.125, .42, .024), (-.125, .42, .024), (.03, .4, .02), (-.03, .4, .02)):
        m.paste((x * 1.0, y, 1), (0, 0, -1), r * 1.5, I[0], 5, bone='body', off=.02); m.paste((x * 1.0, y, 1), (0, 0, -1), r, OEIL, 5, bone='body', off=.035)
    legs = []
    for s, q in ((1, 'L'), (-1, 'R')):
        for i, (a, l) in enumerate(((.55, 1.0), (.02, .96), (-.5, 1.02))):
            n = m.bone('leg%s%d' % (q, i + 1), 'body', (s * .13, .4, .1 - i * .1)); legs.append((n, s, i)); d = V(s * math.cos(a), 0, math.sin(a)); o = V(s * .12, .4, .1 - i * .1)
            k = o + d * .3 * l + V(0, .3, 0); f = o + d * .56 * l; f.y = 0; j = k.lerp(f, .55) + d * .05
            m.limb([o, k, j, f], [(.035, .03), (.028, .045), (.02, .028), 0], n, [[P[0], I[0], P[2], P[1]], [I[1], P[2], I[0], P[1]], [I[0]] * 4], hint=(0, 1, 0))
            m.kite(k - d * .1 - V(0, .04, 0), k + d * .07 + V(0, .1, 0), d.cross(V(0, 1, 0)) * .035, [P[0], P[2]], I[1], n, (0, 1, 0), .5, ridge=.02)
    def LG(t, a, up):
        o = {}
        for n, s, i in legs:
            ph = (.0 if (i + (s < 0)) % 2 == 0 else .5) + i * .05; o[n] = (0, s * a * sn(t, ph), s * up * max(0, cs(t, ph)))
        return o
    bl = lambda a: {'bladeL': (0, a, 0), 'bladeR': (0, -a, 0)}
    def idle(t):
        c = 9 + 4 * sn(t) + 30 * max(0, sn(t * 5)) * (.55 < t < .95); o = LG(t * 2 % 1, 3, 4)
        return o | bl(c) | {'body': (4 * sn(t), 6 * sn(t, .2), 0, 0, .025 * sn(t * 2), 0)}
    def walk(t): return LG(t, 24, 26) | bl(16 + 13 * sn(t * 2)) | {'body': (2 * sn(t * 2), 5 * sn(t), 3 * sn(t), 0, .02 * sn(t * 2, .1), 0)}
    def attack(t):
        c = keys(t, (0, 9), (.38, 58), (.5, 60), (.58, -2), (.7, -2), (.8, 18), (1, 9)); r = keys(t, (0, 0), (.4, -1), (.56, 1), (.72, .8), (1, 0))
        o = bl(c) | {'root': (0, 0, 0, 0, .16 * max(0, r) * 1, .28 * r), 'body': (-16 * max(0, -r) + 8 * max(0, r), 0, 0, 0, -.1 * max(0, -r), -.05 * max(0, -r))}
        for n, s, i in legs: o[n] = (0, -s * r * 16 * (i - 1.4) * -1, s * (12 * max(0, r) - 6 * max(0, -r)))
        return o
    m.anim('idle', 3, 30, idle); m.anim('walk', .6, 12, walk); m.anim('attack', .7, 14, attack)
    return m

def bat():
    m = Model('bat', 24, jitter=.08); m.vol = '*'; K, V1, V2, P = '#1c1730', '#33265a', '#5a3f94', '#8f6fd0'; W = '#d9cfe8'
    m.bone('root', None, (0, .28, 0)); m.bone('body', 'root', (0, .28, 0)); m.bone('head', 'body', (0, .32, .1)); m.bone('tail', 'body', (0, .24, -.12))
    m.loft([[(0, .24, -.2)], S(-.08, .34, (.06, .28), (.04, .2), .21), S(.05, .38, (.08, .3), (.05, .17), .19), [(0, .28, .16)]], 'body', [sides(K, V1, V2), sides(V1, K, V2), sides(K, V1, W)])
    m.wad((0, .345, .14), (.09, .08, .085), 'head', [K, V1, '#2a2148'], 18, .2, 5)
    m.limb([(0, .315, .2), (0, .285, .27)], [.03, 0], 'head', V2, n=3)
    m.paste((0, .36, 1), (0, 0, -1), .05, '#0d0a18', 6, bone='head', off=.02); m.paste((0, .36, 1), (0, 0, -1), .034, OEIL, 6, bone='head', off=.032, stretch=1.15); m.paste((0, .36, 1), (0, 0, -1), .013, '#2a0d00', 4, bone='head', off=.04, stretch=2)
    m.kite((0, .25, -.14), (0, .2, -.4), (.05, 0, 0), [V1, K], V2, 'tail', (0, 1, 0), .6, ridge=.03)
    for s, q in ((1, 'L'), (-1, 'R')):
        m.kite((s * .04, .39, .13), (s * .1, .56, .08), (.045, 0, .01), [V2, P], K, 'head', (0, 0, 1), .4, ridge=-.02)
        a = m.bone('wing' + q, 'body', (s * .05, .32, .04)); b = m.bone('wing' + q + '2', a, (s * .3, .32, .04))
        wing(m, s, a, b, (.05, .32, .04), [0, .13, .25, .38, .52, .66], [.07, .14, .19, .13, .03, -.13], [-.15, -.14, -.13, -.13, -.15, -.2], [K, V1], .055, K, [.1, .13, .15, .16, .12], split=(2, 99), under=[V2, P], band=V1)
        m.limb([(s * .3, .36, .16), (s * .32, .4, .24)], [.014, 0], b, W, n=3)
        m.limb([(s * .035, .2, .0), (s * .045, .1, .03)], [.014, 0], 'body', W, n=3)
    def fl(t, A, k=1): return {'wingL': (10 * cs(t), 0, A * sn(t) + 8), 'wingR': (10 * cs(t), 0, -A * sn(t) - 8), 'wingL2': (0, 0, k * (A * 1.3 * sn(t, -.2) - 14)), 'wingR2': (0, 0, -k * (A * 1.3 * sn(t, -.2) - 14))}
    def idle(t):  # se plie en paquet puis se déplie
        f = keys(t, (0, 0), (.55, 0), (.68, 1), (.8, 1), (.88, 0), (1, 0)); u = t * 4
        o = fl(u, 34 * (1 - f)); 
        o['wingL'] = (o['wingL'][0], 30 * f, o['wingL'][2] - 62 * f); o['wingR'] = (o['wingR'][0], -30 * f, o['wingR'][2] + 62 * f); o['wingL2'] = (0, 20 * f, o['wingL2'][2] - 86 * f); o['wingR2'] = (0, -20 * f, o['wingR2'][2] + 86 * f)
        return o | {'root': (0, 0, 0, 0, -.03 * sn(u) * (1 - f) - .07 * f, 0), 'body': (-14 + 14 * f, 0, 0), 'head': (12, 14 * sn(t), 0), 'tail': (10 * sn(u), 0, 0)}
    def fly(t): return fl(t, 48) | {'root': (0, 0, 0, 0, -.06 * sn(t, -.05), 0), 'body': (12, 0, 0), 'head': (-10, 0, 0), 'tail': (-12 * sn(t), 0, 0)}
    def attack(t):
        c = keys(t, (0, 0), (.4, -1), (.58, 1), (.7, 1), (1, 0)); w = keys(t, (0, 8), (.4, 62), (.58, -46), (.72, -36), (1, 8))
        return {'root': (0, 0, 0, 0, .1 * max(0, -c) - .1 * max(0, c), .22 * c), 'body': (22 * c, 0, 0), 'head': (-20 * c, 0, 0), 'wingL': (0, -18 * max(0, c), w), 'wingR': (0, 18 * max(0, c), -w), 'wingL2': (0, 0, -14 - 30 * c), 'wingR2': (0, 0, 14 + 30 * c), 'tail': (-26 * c, 0, 0)}
    m.anim('idle', 3.2, 48, idle); m.anim('fly', .5, 10, fly); m.anim('attack', .65, 14, attack)
    return m

def eraser():
    m = Model('eraser', 25, jitter=.05); P, P2, P3 = '#f08aa4', '#e06f8f', '#f7b3c2'; W, W2, W3 = '#fbf6ee', '#e6ddd6', '#d3c7c6'; I = ['#2a2036', '#3a2d48']; B, Y = '#3f66b5', '#f0c04a'
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .3, 0)); m.bone('top', 'body', (0, .7, 0)); m.bone('jaw', 'body', (0, .52, .1)); r = random.Random(4)
    def ring(y, w, d, sx=0., j=.03, bite=None):
        o = [(-w, -d * .55), (-w * .8, -d), (0, -d * 1.05), (w * .8, -d), (w, -d * .55), (w, d * .55), (w * .8, d), (0, d * 1.05), (-w * .8, d), (-w, d * .55)]; R = []
        for i, (x, z) in enumerate(o):
            p = V(x + sx + r.uniform(-j, j), y + r.uniform(-j, j), z + r.uniform(-j, j))
            if bite and i in bite: p += V(bite[i])
            R.append(p)
        return R
    rg = [ring(.2, .3, .15, -.05, .03), ring(.27, .4, .22, -.05), ring(.5, .41, .235, -.02, .012), ring(.55, .42, .245, -.02, .008), ring(.74, .42, .245, .0, .008), ring(.78, .4, .232, .0, .01), ring(1.02, .4, .23, .04, .02, {4: (-.12, -.07, .05), 5: (-.15, -.1, -.04), 6: (-.06, -.05, -.06)}), ring(1.17, .31, .15, .05, .03, {3: (-.12, -.14, .05), 4: (-.24, -.2, .07), 5: (-.22, -.18, -.02), 6: (-.1, -.1, -.05), 0: (.03, -.05, 0)})]
    cols = [[W2, W, W3, W, W2], [W, W2, W, W3, W, W2, W], [W3, W2], [B, mix(B, '#ffffff', .08)], [P3], [P, P2, P, P3, P2, P, P2], [P2, P, P3, P2, P, P2, P3, P]]
    m.loft(rg, ['body', 'body', 'body', 'body', 'top', 'top', 'top', 'top'], lambda i, j, k: cols[i][(j + k * (i in (1, 5, 6))) % len(cols[i])], cap0=.03, cap1=.04, cc0=W3, cc1=P3)
    # morsures : creux plus clairs
    for x, y, R in ((.2, .95, .06), (-.27, .88, .045), (.02, 1.08, .05)): m.paste((x, y, 1), (0, 0, -1), R, P3 if y < 1 else W, 5, bone='top', rot=x * 9, off=.004)
    # gueule : fente sombre et dents grignotées, sur le fourreau blanc
    m.paste((-.02, .4, 1), (0, 0, -1), .3, I[0], 8, bone='body', stretch=.4, off=.02)
    m.loft([[(-.3, .39, .2), (0, .44, .22), (.27, .39, .2)], [(-.33, .36, .3), (0, .37, .36), (.3, .36, .3)], [(-.26, .25, .24), (0, .22, .3), (.23, .25, .24)]], 'jaw', [[I[1], I[1], I[0]], [W, W2, W3]], .0, .01, I[0], W2)
    for x, h in ((-.2, .07), (-.11, .1), (0, .065), (.1, .09), (.19, .07)): m.kite((x, .365, .325 - abs(x) * .2), (x + .01, .365 + h, .33 - abs(x) * .2), (.036, 0, 0), '#fffaf0', '#fffaf0', 'jaw', (0, 0, 1), .15, ridge=.012)
    for x in (-.24, -.13, -.02, .09, .2): m.kite((x, .505, .262), (x, .42, .285), (.045, 0, 0), '#fffaf0', '#fffaf0', 'body', (0, 0, 1), .15, ridge=.012)
    for x, y, R in ((-.15, .83, .062), (.13, .81, .047)):
        m.paste((x, y, 1), (0, 0, -1), R * 1.5, I[0], 7, bone='top', off=.012); m.paste((x, y, 1), (0, 0, -1), R, OEIL, 6, bone='top', off=.024, stretch=.8); m.kite((x - R * 1.7, y + R * 1.55, .25), (x + R * 1.7, y + R * (.6 if x < 0 else 1.5), .27), (0, .025, .012), P2, P2, 'top', (0, .2, 1), .5, ridge=.03)
    for x in (-.25, .2): m.paste((x, .645, 1), (0, 0, -1), .05, Y, 4, .4, bone='body', off=.01)
    for s, q in ((1, 'L'), (-1, 'R')):
        a = m.bone('arm' + q, 'body', (s * .4, .62, .02))
        tors(m, [(s * .36, .64, .02), (s * .5, .56, .05), (s * .55, .36, .12), (s * .55, .27, .15)], [.05, .06, .045, .07], [a] * 4, [[W, W2, W3], [P, P3], [P2, P]], 5, .2, 70 + s)
        for i in (-1, 0, 1): m.kite((s * .55 + i * .035, .29, .15), (s * .55 + i * .07, .15, .22), (.028, 0, 0), [P2, P], W3, a, (0, .2, 1), .3, ridge=.02)
        l = m.bone('leg' + q, 'body', (s * .2, .26, 0)); tors(m, [(s * .19, .32, 0), (s * .21, .16, .0), (s * .21, .05, .02)], [.075, .07, .09], [l] * 3, [[W2, W3], [P2, P]], 5, .18, 80 + s); m.kite((s * .21, .03, .02), (s * .23, .01, .2), (.075, 0, 0), [P2, P], W3, l, (0, 1, 0), .5, ridge=.05)
    c1 = m.bone('miettes1', 'root', (0, .5, 0)); c2 = m.bone('miettes2', 'root', (0, .25, 0))
    for i in range(16):
        a = i * 2.4; R = r.uniform(.42, .62); y = r.uniform(.45, 1.15) if i % 2 else r.uniform(.03, .3); z = r.uniform(.022, .045)
        m.wad((R * math.cos(a), y, R * math.sin(a) * .8), (z * 1.5, z, z), c1 if i % 2 else c2, r.choice([[P, P3], [W, W2], [P2, P]]), 5, .1, 90 + i)
    mi = lambda t, k=1: {'miettes1': (0, 360 * t if False else 16 * sn(t, .1) * k, 0, 0, .05 * sn(t), 0), 'miettes2': (0, -14 * sn(t) * k, 0, 0, .02 * sn(t * 2), 0)}
    def idle(t): return mi(t) | {'body': (0, 0, 3 * sn(t), 0, .012 * sn(t * 2), 0), 'top': (3 * sn(t * 2, .1), 7 * sn(t), -5 * sn(t, .1)), 'jaw': (6 + 8 * sn(t * 2), 0, 0, .015 * sn(t * 4), 0, 0), 'armL': (6 * sn(t), 0, 6), 'armR': (-6 * sn(t), 0, -6)}
    def walk(t):
        o = mi(t, 1.4) | {'root': (0, 0, 11 * sn(t)), 'body': (6, 9 * sn(t), 0, 0, .05 * abs(cs(t)), 0), 'top': (6 + 5 * sn(t * 2), 0, -13 * sn(t, -.06)), 'jaw': (12 + 12 * sn(t * 2), 0, 0), 'armL': (-24 - 30 * sn(t), 0, 14), 'armR': (-24 + 30 * sn(t), 0, -14)}
        for q, ph in (('L', 0), ('R', .5)): o['leg' + q] = (36 * sn(t, ph), 0, 0)
        return o
    def attack(t):
        c = keys(t, (0, 0), (.36, -1), (.52, 1), (.7, .85), (1, 0)); a = keys(t, (0, 0), (.36, -150), (.54, -50), (.7, -40), (1, 0))
        return mi(t, 2) | {'root': (0, 0, 0, 0, 0, .16 * c), 'body': (12 * c, 0, 0, 0, .05 * max(0, -c), 0), 'top': (24 * c, 0, 0), 'jaw': (keys(t, (0, 6), (.38, 58), (.54, -4), (.62, 20), (.7, -2), (1, 6)), 0, 0), 'armL': (a, 0, 0), 'armR': (a * .9, 0, 0), 'legL': (-16 * c, 0, 0), 'legR': (14 * c, 0, 0)}
    m.anim('idle', 2.8, 28, idle); m.anim('walk', .9, 14, walk); m.anim('attack', .8, 14, attack)
    return m

def guardian():
    m = Model('guardian', 26, jitter=.04, ao=.5, ao_dist=.8); W, W2, W3, G, G2, J, N = '#fdf9ef', '#ece5d8', '#d9d0c4', '#e9b341', '#c78a2a', '!#38f0b0', '#39405e'
    B = m.bone; B('root', None, (0, 0, 0)); B('hips', 'root', (0, 1.55, 0)); B('torso', 'hips', (0, 1.85, 0)); B('head', 'torso', (0, 2.98, .06)); B('fan', 'torso', (0, 2.6, -.35))
    # jupe d'armure plissée
    def star(y, r, z=1., n=16, a=.12): return [(math.sin(TAU * j / n) * r * (1 + a * (1 if j % 2 else -1)), y, math.cos(TAU * j / n) * r * z * (1 + a * (1 if j % 2 else -1))) for j in range(n)]
    for s, q in ((1, 'L'), (-1, 'R')):
        l = B('leg' + q, 'hips', (s * .32, 1.42, 0)); k = B('leg' + q + '2', l, (s * .36, .78, .05))
        m.limb([(s * .3, 1.6, 0), (s * .35, 1.2, .04), (s * .36, .74, .05)], [(.2, .24), (.23, .27), (.15, .18)], l, [[W2, W, W, W3]], n=6)
        m.limb([(s * .36, .82, .05), (s * .37, .55, 0), (s * .37, .16, .02)], [(.15, .17), (.2, .25), (.14, .17)], k, [[W, W2, W3], [W2, W, G]], n=6)
        m.kite((s * .36, .56, .26), (s * .36, 1.0, .3), (.17, 0, -.05), [G, G2], W3, k, (0, 0, 1), .55, ridge=.12, edge=W, th=.03)
        m.loft([[(s * .37 + x * .17, .22, .06 + z * .2) for x, z in ((0, 1), (1, .3), (.8, -1), (-.8, -1), (-1, .3))], [(s * .37 + x * .2, .0, .14 + z * .36) for x, z in ((0, 1.1), (1, .4), (.8, -.9), (-.8, -.9), (-1, .4))]], k, [[W, W2, W3, W2, W]], .0, .0); m.kite((s * .37, .13, .3), (s * .37, .03, .6), (.16, -.02, 0), [G, G2], G2, k, (0, 1, .6), .4, ridge=.05)
    hem = lambda i, j: 'hips' if i < 2 else ('legL' if j in (1, 2, 3, 5, 6, 7) else 'legR' if j in (9, 10, 11, 13, 14, 15) else 'hips')
    m.loft([star(1.95, .42, .8, a=.03), star(1.6, .58, .85, a=.08), star(.92, .84, .85), star(.8, .88, .85)], hem, [[G, G2], [W, W2], [G, G2]], None, .25, cc1=N, diag=True)
    # torse : plastron replié
    H = lambda y, w, d, f=.0: [(0, y, d + f), (w * .55, y, d * .8), (w, y, 0), (w * .6, y, -d), (0, y, -d * 1.1), (-w * .6, y, -d), (-w, y, 0), (-w * .55, y, d * .8)]
    m.loft([H(1.85, .42, .32), H(2.15, .5, .38, .06), H(2.55, .72, .44, .12), H(2.82, .66, .36, .02), H(2.98, .24, .2)], ['hips', 'torso', 'torso', 'torso', 'torso'], [[W, W2, W3, W3, W3, W3, W2, W], [W, W, W2, W3, W3, W2, W, W], [W2, W, W3, W2, W2, W3, W, W2], [G, G2, W3, W3, W3, W3, G2, G]])
    for s in (1, -1):  # revers croisés et liserés d'or
        m.kite((s * .3, 2.86, .33), (-s * .1, 1.98, .45), (.13 * s, .05, 0), [W, G] if s > 0 else [G, W2], W3, 'torso', (0, .1, 1), .4, ridge=.1 if s > 0 else .07, edge=G2, th=.03)
    m.limb([(0, 2.47, .5), (0, 2.47, .57), (0, 2.47, .6)], [.2, .19, .13], 'torso', [[G, G2, '#ffdf8a']], n=6, hint=(0, 1, 0), cap1=-.0, cc1=G2); m.limb([(0, 2.47, .5), (0, 2.47, .61), (0, 2.47, .72)], [.1, .115, 0], 'torso', [[J, '!#8affd6', '!#22c890']], n=6, hint=(0, 1, 0))
    # tablier à trois pans, cordon tressé et bandelettes en zigzag
    for i, (y0, y1, w) in enumerate(((1.98, 1.3, .2), (1.6, .92, .24), (1.24, .58, .27))): m.kite((0, y0, .42 + i * .13), (0, y1, .7 + i * .1), (w, 0, -.03), [W, W2] if i != 1 else ['#c8402f', '#9c2a2a'], G2, 'hips', (0, 0, 1), .62, ridge=.07, edge=G, th=.03)
    for s in (1, -1):
        P = [(0, 1.9), (.11, 1.84), (.02, 1.68), (.15, 1.6), (.05, 1.42), (.19, 1.33), (.08, 1.14)]
        Z = [V(s * (.3 + x + (.05 if j else 0) * 1), y, .47 + (1.9 - y) * .42 + (.03 if j % 2 else 0)) for j, (x, y) in enumerate(P)]; Q = [p + V(s * .1, -.05, -.03) for p in Z]
        m.sheet(Z + Q, [t for j in range(6) for t in ((j, j + 1, 8 + j), (j, 8 + j, 7 + j))], [W, W, W2, W2], W3, 'hips', (0, 0, 1), .015, G)
    m.limb([(.44, 1.92, 0), (.24, 1.9, .3), (0, 1.88, .4), (-.24, 1.9, .3), (-.44, 1.92, 0), (-.24, 1.9, -.3), (0, 1.88, -.36), (.24, 1.9, -.3), (.44, 1.92, .02)], [.07, .085, .07, .085, .07, .085, .07, .085, .07], 'hips', [['#c8402f', W], [W, '#c8402f']], n=4, hint=(0, 1, 0))
    m.limb([(0, 2.9, .02), (0, 3.12, .06)], [.13, .12], 'torso', W3, n=6)
    # tête : masque et casque plié
    m.loft([[(0, 3.02, .33)], [(0, 3.12, .39), (.15, 3.13, .27), (.17, 3.13, .0), (-.17, 3.13, .0), (-.15, 3.13, .27)], [(0, 3.3, .39), (.21, 3.32, .25), (.21, 3.32, -.02), (-.21, 3.32, -.02), (-.21, 3.32, .25)], [(0, 3.5, .33), (.2, 3.5, .2), (.18, 3.5, -.05), (-.18, 3.5, -.05), (-.2, 3.5, .2)]], 'head', [[W2, W3, W3, W3, W2], [W, W2, W3, W2, W], [W2, W, W3, W, W2]])
    for s in (1, -1):
        m.paste((s * .09, 3.31, 2), (0, 0, -1), .062, N, 4, bone='head', off=.01, stretch=.6); m.paste((s * .09, 3.31, 2), (0, 0, -1), .045, J, 4, bone='head', off=.02, stretch=.5)
        m.kite((s * .05, 3.17, .385), (s * .15, 3.2, .3), (0, .012, 0), G2, G2, 'head', (0, 0, 1), .4)
        # cornes du casque
        m.kite((s * .06, 3.52, .3), (s * .62, 4.1, .1), (s * .07, -.1, .03), [G, G2], [G2, G], 'head', (0, 0, 1), .35, ridge=.07, edge=W, th=.03)
        # couvre-nuque
        for i in range(2): m.kite((s * .16, 3.44 - i * .12, .1 - i * .06), (s * (.46 - i * .03), 3.12 - i * .1, .0 - i * .1), (.0, .06, .2), [W, W2], G2, 'head', (s, .6, 0), .55, ridge=.06, edge=G, th=.02)
    m.loft([[(0, 3.44, .5), (.27, 3.42, .27), (.26, 3.42, -.1), (0, 3.4, -.24), (-.26, 3.42, -.1), (-.27, 3.42, .27)], [(0, 3.62, .34), (.2, 3.62, .2), (.18, 3.62, -.08), (0, 3.6, -.18), (-.18, 3.62, -.08), (-.2, 3.62, .2)], [(0, 3.86, .06)]], 'head', [[G, W2, W3, W3, W2, G], [W, W2, W3, W2, W3, W]], .04)
    m.kite((0, 3.45, .5), (0, 3.86, .4), (.09, 0, 0), [W, G], G2, 'head', (0, 0, 1), .45, ridge=.05)
    # éventail dorsal
    n = 17; R1, R2 = .55, 1.32; c = V(0, 2.75, -.42); A = [lerp(-1.75, 1.75, i / (n - 1)) for i in range(n)]
    a = [c + V(math.sin(t) * R1, math.cos(t) * R1 * .8, -.05 + (.07 if i % 2 else 0)) for i, t in enumerate(A)]; b = [c + V(math.sin(t) * R2 * .84, math.cos(t) * R2 * .84, -.09 + (.11 if i % 2 else 0)) for i, t in enumerate(A)]; d = [c + V(math.sin(t) * (R2 + (.06 if i % 2 else 0)), math.cos(t) * (R2 + (.06 if i % 2 else 0)), -.1 + (.12 if i % 2 else 0)) for i, t in enumerate(A)]
    T = []; C = []
    for i in range(n - 1):
        for o1, o2, cc in ((0, n, [W, W2]), (n, 2 * n, [G, G2])): T += [(o1 + i, o1 + i + 1, o2 + i + 1), (o1 + i, o2 + i + 1, o2 + i)]; C += [cc[i % 2]] * 2
    m.sheet(a + b + d, T, C, [G2, W3], 'fan', (0, 0, 1), .03)
    for s, q in ((1, 'L'), (-1, 'R')):
        u = B('arm' + q, 'torso', (s * .74, 2.7, 0)); f = B('arm' + q + '2', u, (s * .92, 2.12, .04))
        m.limb([(s * .66, 2.76, 0), (s * .84, 2.5, 0), (s * .92, 2.1, .04)], [(.17, .17), (.18, .2), (.12, .13)], u, [[W2, W, W3]], n=6)
        m.limb([(s * .92, 2.18, .04), (s * .95, 1.9, .14), (s * .95, 1.6, .28)], [(.12, .13), (.18, .19), (.12, .12)], f, [[W, W2, W3], [G, W, G2]], n=6)
        m.wad((s * .95, 1.52, .33), (.13, .13, .14), f, [W2, W3, W], 14, .1, 33)
        for i in range(3):  # épaulières superposées
            m.kite((s * (.42 + .05 * i), 3.0 - i * .1, .0), (s * (1.16 + .02 * i), 2.74 - .2 * i, .0), (0, .03, .36 - .03 * i), [W, W2], G2, u if i else u, (s * .5, 1, 0), .62, ridge=.15, edge=G, th=.03)
    # hallebarde (main droite)
    h = 'weapon'; B(h, 'armR2', (-.95, 1.52, .36)); x, z = -.95, .38
    m.limb([(x, .1, z), (x, .3, z), (x, 3.05, z)], [0, .05, .045], h, [[N, G2, N, G2]], n=4); m.limb([(x, 1.75, z), (x, 1.8, z), (x, 2.0, z), (x, 2.05, z)], [.05, .075, .075, .05], h, G, n=4); m.limb([(x, 2.95, z), (x, 3.05, z), (x, 3.18, z)], [.05, .1, .06], h, G, n=4)
    m.limb([(x, 3.1, z), (x, 3.35, z), (x, 3.95, z)], [(.03, .05), (.035, .11), 0], h, [[W, W2]], n=4)
    m._closed([(V(x + dx, y, z + dz), h) for dx, y, dz in ((0, 3.12, .04), (0, 3.02, .42), (0, 2.66, .56), (0, 3.62, .5), (0, 3.38, .06), (.05, 3.2, .26), (-.05, 3.2, .26))],
              [(a, b, 5, [G, W, W, W2, G2][a]) for a, b in ((0, 1), (1, 2), (2, 3), (3, 4), (4, 0))] + [(b, a, 6, [G, W, W, W2, G2][a]) for a, b in ((0, 1), (1, 2), (2, 3), (3, 4), (4, 0))])
    m.kite((x, 3.2, z - .04), (x, 3.36, z - .36), (0, .06, .0), [G, G2], G2, h, (1, 0, 0), .4, ridge=.03); m.limb([(x, 2.95, z - .04), (x, 2.6, z - .12), (x, 2.35, z - .08)], [.02, .07, 0], h, ['#c8402f', '#9c2a2a'], n=4)
    base = lambda: {'armL': (-10, 0, 8), 'armL2': (-30, 0, 0), 'armR': (0, 0, -4), 'armR2': (0, 0, 0)}
    def idle(t): return base() | {'hips': (0, 0, 0, 0, .015 * sn(t), 0), 'torso': (2 * sn(t), 4 * sn(t, .2), 0), 'head': (3 * sn(t, .1), 12 * sn(t, .25), 0), 'fan': (3 * sn(t), 0, 0), 'armL': (-10 + 3 * sn(t), 0, 8 + 2 * sn(t))}
    def walk(t):
        o = {'hips': (4, 7 * sn(t), 3 * sn(t), 0, .07 * abs(sn(t)) - .04, 0), 'torso': (4, -12 * sn(t), -3 * sn(t)), 'head': (-4, 6 * sn(t), 0), 'fan': (6 * sn(t * 2), 0, 0), 'armL': (-24 * sn(t) - 6, 0, 10), 'armL2': (-30, 0, 0), 'armR': (10 * sn(t) - 8, 0, -6), 'armR2': (-12, 0, 0), 'weapon': (14 - 6 * sn(t), 0, 0)}
        for q, ph in (('L', 0), ('R', .5)): o['leg' + q] = (26 * sn(t, ph) - 10 * max(0, -cs(t, ph)), 0, 0); o['leg' + q + '2'] = (6 + 40 * max(0, -cs(t, ph)), 0, 0)
        return o
    def attack(t):  # grand coup de fauche horizontal
        y = keys(t, (0, 0), (.36, -58), (.46, -60), (.62, 62), (.78, 54), (1, 0)); a = keys(t, (0, 0), (.34, 1), (.76, 1), (1, 0))
        return {'hips': (6 * a, y * .35, 0, 0, -.1 * a, .1 * a), 'torso': (10 * a, y * .8, 0), 'head': (0, -y * .6, 0), 'armR': (-58 * a, 0, -20 * a), 'armR2': (-18 * a, 0, 0), 'weapon': (150 * a, 0, 0, 0, 0, 0), 'armL': (-10 - 40 * a, 0, 8), 'armL2': (-30 - 24 * a, 0, 0), 'legL': (-22 * a, 0, 0), 'legL2': (24 * a, 0, 0), 'legR': (22 * a, 0, 0), 'legR2': (8 * a, 0, 0), 'fan': (-8 * a, 0, 0)}
    def slam(t):  # la hallebarde s'abat
        c = keys(t, (0, 0), (.42, 1), (.54, 1), (.66, -1), (.82, -.9), (1, 0)); u, d = max(0, c), max(0, -c)
        return {'root': (0, 0, 0, 0, .12 * u, .1 * d), 'hips': (-10 * u + 22 * d, 0, 0, 0, -.34 * d, 0), 'torso': (-16 * u + 26 * d, 0, 0), 'head': (12 * u - 24 * d, 0, 0), 'armR': (-168 * u - 62 * d, 0, 10 * u), 'armR2': (-20 * u - 6 * d, 0, 0), 'weapon': (30 * u + 112 * d, 0, 0),
                'armL': (-10 - 150 * u - 56 * d, 0, 8 - 16 * u), 'armL2': (-30 - 10 * d, 0, 0), 'legL': (-46 * d, 0, 0), 'legL2': (66 * d, 0, 0), 'legR': (10 * d, 0, 0), 'legR2': (42 * d, 0, 0), 'fan': (14 * u - 18 * d, 0, 0, 0, 0, 0, 1 + .12 * d)}
    def death(t):
        k = keys(t, (0, 0), (.3, 1), (1, 1)); f = keys(t, (0, 0), (.42, 0), (.74, 1), (.82, .95), (.9, 1), (1, 1)); w = keys(t, (0, 0), (.2, 0), (.6, 1), (1, 1))
        return {'root': (82 * f, 0, 0, 0, .12 * f, -.5 * f), 'hips': (6 * k, 0, 0, 0, -.62 * k * (1 - f), 0), 'torso': (18 * k * (1 - f) - 2 * f, 0, 6 * k), 'head': (26 * k - 52 * f, 14 * k, 0), 'legL': (-70 * k + 58 * f, 0, 0), 'legL2': (105 * k - 85 * f, 0, 0), 'legR': (-6 * k, 0, 0), 'legR2': (70 * k - 60 * f, 0, 0),
                'armL': (-10 + 14 * f, 0, 8 + 50 * k), 'armL2': (-30 * (1 - k), 0, 0), 'armR': (-40 * k * (1 - f) + 6 * f, 0, -46 * k), 'armR2': (-10 * k * (1 - f), 0, 0), 'weapon': (30 * w * (1 - f) + 4 * f, 0, -40 * w), 'fan': (-20 * k, 0, 0, 0, 0, 0, 1 - .5 * f)}
    m.anim('idle', 4, 20, idle); m.anim('walk', 1.5, 16, walk); m.anim('attack', 1.1, 18, attack); m.anim('slam', 1.5, 20, slam); m.anim('death', 2.4, 24, death, False)
    return m

def boss():
    m = Model('boss', 27, jitter=.08, ao=.55, ao_dist=1.0); P = ['#e4dccb', '#cfc5bd', '#b8adb6', '#f0eadb', '#a295ab']; M = ['#7d6f92', '#665882', '#8f82a3', '#54476f']; I = ['#1d1730', '#2a2145', '#140f24']; F = [BRAISE, '!#ff7a1c', COEUR]
    B = m.bone; B('root', None, (0, 0, 0)); B('body', 'root', (0, 1.6, 0)); B('chest', 'body', (0, 2.1, -.1)); B('head', 'chest', (0, 3.85, .4)); B('jaw', 'head', (0, 3.95, .55)); B('core', 'chest', (0, 2.85, .25))
    m.wad((0, 1.65, -.08), (.78, .6, .62), 'body', tache(P + M, I, [(0, -1, .1), (.8, -.3, .5)], .7), 44, .24, 3)
    # traîne de feuilles arrachées
    r = random.Random(12)
    for i in range(13):
        a = TAU * i / 13 + .2; d = V(math.sin(a), 0, math.cos(a)); b = 'legL' if (d.x > .35 and d.z > -.5) else 'legR' if (d.x < -.35 and d.z > -.5) else 'body'
        L = r.uniform(.95, 1.35) if d.z < .2 else r.uniform(.6, .95); o = V(0, 1.6, -.08) + V(d.x * .62, 0, d.z * .5)
        m.kite(o + V(0, .15, 0), o + d * r.uniform(.3, .6) - V(0, L, 0) + (V(0, 0, -.35) if d.z < -.2 else V(0, 0, 0)), d.cross(V(0, 1, 0)) * r.uniform(.24, .34), [r.choice(P), r.choice(P + M)], [I[0], M[3]], b, d + V(0, .4, 0), r.uniform(.4, .6), ridge=.14, edge='#f7f1e4' if i % 2 else None, th=.03)
    # cage : deux moitiés froissées de part et d'autre de la fente
    for s, q in ((1, 'L'), (-1, 'R')):
        c = B('chest' + q, 'chest', (s * .3, 2.4, -.45))
        def col(v, r2, s=s):
            n = v.normalized()
            if n.x * s < -.45 and n.z > -.45: return r2.choice(F)
            return r2.choice(I if n.dot(V(s * .5, -.6, .6).normalized()) > .84 or n.dot(V(s * .6, .6, -.5).normalized()) > .86 else P + M[:1])
        m.wad((s * .62, 2.9, -.05), (.66, 1.02, .82), c, col, 56, .2, 14 + s)
        for i in range(5):  # côtes de papier qui bordent la fente
            y = 3.6 - i * .32; m.kite((s * .5, y + .02, .62 - abs(i - 1.5) * .07), (s * .07, y - .18, .86 - abs(i - 1.8) * .1), (s * .03, .13, .02), [P[3], P[i % 3]], F[1], c, (0, .2, 1), .4, ridge=.07, edge=I[0] if i % 2 else None, th=.03)
        lignes(m, (s * .8, 3.25, 3), (0, 0, -1), .2, 4, c, I[1], .12)
        l = B('leg' + q, 'body', (s * .42, 1.45, 0)); l2 = B('leg' + q + '2', l, (s * .56, .8, .15))
        tors(m, [(s * .36, 1.65, 0), (s * .52, 1.25, .08), (s * .56, .8, .15), (s * .6, .4, .02), (s * .6, .14, .06)], [.28, .36, .24, .3, .22], [l, l, l2, l2, l2], [P, P + M, M, M + I], 6, .22, 31 + s)
        m.wad((s * .62, .14, .16), (.32, .16, .42), l2, I + M[:2], 18, .2, 41 + s)
        for k in (-1, 0, 1): m.kite((s * .62 + k * .16, .12, .4), (s * .62 + k * .24, .02, .84), (.09, 0, 0), [I[0], M[3]], I[2], l2, (0, 1, 0), .4, ridge=.09)
        # paire 1 : les grands bras
        a, a2 = B('armA' + q, 'chest', (s * 1.05, 3.35, 0)), None; a2 = B('armA' + q + '2', a, (s * 1.62, 2.3, .15))
        tors(m, [(s * .9, 3.45, -.05), (s * 1.25, 3.15, 0), (s * 1.62, 2.3, .15), (s * 1.66, 1.6, .5), (s * 1.62, 1.2, .72)], [.3, .36, .22, .28, .2], [a, a, a2, a2, a2], [P, P + M, M, M + I], 6, .22, 51 + s)
        for i, (p, e, w) in enumerate((((1.0, 3.62, -.02), (1.72, 3.55, -.1), .4), ((1.2, 3.3, .0), (1.98, 2.86, -.05), .36), ((1.4, 2.85, .05), (2.05, 2.25, .05), .28))):
            m.kite((s * p[0], p[1], p[2]), (s * e[0], e[1], e[2]), (0, .04, w), [P[3 - i], P[i]], [M[3], I[1]], a, (s * .5, 1, 0), .5, ridge=.18, edge='#f7f1e4', th=.03)
        for i in range(3): m.kite((s * 1.68, 2.2 - .35 * i, .22 + .16 * i), (s * 2.08, 1.95 - .35 * i, -.12 + .16 * i), (0, .2, .1), [P[i], M[0]], I[1], a2, (s, .3, .3), .45, ridge=.1)
        for k in range(4):
            x = s * 1.62 + (k - 1.5) * .15; m.kite((x, 1.3, .7), (x + (k - 1.5) * .12, .5 + abs(k - 1.4) * .1, 1.0), (.12, 0, .02), [I[1], M[3]], [M[1], I[0]], a2, (0, .3, 1), .38, ridge=.1, th=.02)
        m.kite((s * 1.46, 1.36, .72), (s * 1.12, .92, 1.0), (.07, .1, 0), [M[3], I[0]], I[2], a2, (0, .3, 1), .4, ridge=.08)
        # paire 2 : les bras-faux, dressés dans le dos
        a = B('armB' + q, 'chest', (s * .75, 3.6, -.45)); a2 = B('armB' + q + '2', a, (s * 1.5, 4.7, -.5))
        tors(m, [(s * .65, 3.4, -.4), (s * 1.05, 4.1, -.55), (s * 1.5, 4.7, -.5), (s * 1.72, 4.62, -.1)], [.2, .19, .13, .1], [a, a, a2, a2], [P + M, M, M + I], 5, .22, 61 + s)
        m.kite((s * 1.5, 4.78, -.45), (s * 1.95, 3.3, .85), (s * .12, .2, .26), [P[3], P[1]], [I[1], M[1]], a2, (s, .4, .2), .36, ridge=.16, edge='#ffffff', th=.035)
        m.kite((s * 1.45, 4.62, -.5), (s * 1.5, 5.2, -.95), (.0, .1, .14), [M[0], P[2]], I[0], a2, (s, 0, 0), .4, ridge=.08); m.kite((s * .95, 3.95, -.5), (s * 1.45, 3.75, -1.0), (.05, .24, .1), [P[0], M[0]], I[1], a, (s * .3, 1, -.6), .5, ridge=.1)
        # paire 3 : petites mains serrées sur le cœur
        a = B('armC' + q, 'chest', (s * .75, 2.3, .55))
        tors(m, [(s * .72, 2.2, .45), (s * .86, 1.95, .85), (s * .5, 2.15, 1.12), (s * .36, 2.25, 1.14)], [.13, .12, .08, .09], [a] * 4, [M, M + I, I], 5, .2, 71 + s)
        for k in range(3): m.kite((s * .36, 2.22 + k * .06, 1.14), (s * .1, 2.12 + k * .2, 1.12), (.0, .045, .03), [I[1], M[3]], I[2], a, (0, 0, 1), .4, ridge=.04)
    m.wad((0, 2.85, .22), (.24, .86, .34), 'core', F, 22, .2, 8)
    # tête et couronne déchirée
    tors(m, [(0, 3.5, .05), (0, 3.8, .3), (0, 4.0, .45)], [.36, .3, .26], ['chest', 'head', 'head'], P + M, 6, .2, 5)
    m.wad((0, 4.2, .52), (.44, .4, .44), 'head', tache(P, I, [(0, -.5, 1), (.9, .3, .2), (-.6, .8, -.4)], .84), 42, .2, 21)
    m.loft([[(0, 3.98, .5)], [(.3, 3.98, .66), (0, 3.8, .7), (-.3, 3.98, .66), (0, 3.99, .68)], [(.2, 3.95, 1.0), (0, 3.76, 1.08), (-.2, 3.95, 1.0), (0, 3.95, 1.03)], [(0, 3.87, 1.14)]], 'jaw', [[P[1], M[0], I[0], I[0]], [P[0], P[2], F[0], F[0]], [P[1], M[0], I[0], I[0]]])
    for x, h in ((-.2, .15), (-.1, .22), (0, .14), (.1, .2), (.19, .13)): m.kite((x, 3.92, 1.06 - abs(x) * .5), (x, 3.94 + h, 1.08 - abs(x) * .5), (.055, 0, 0), '#fffaf0', '#e8dfd0', 'jaw', (0, 0, 1), .12, ridge=.03)
    for x in (-.24, -.13, -.02, .09, .2): m.kite((x, 4.12, .98 - abs(x) * .5), (x * .95, 3.95, 1.05 - abs(x) * .5), (.05, 0, 0), '#fffaf0', '#e8dfd0', 'head', (0, 0, 1), .12, ridge=.03)
    for x, y, e in ((.17, 4.3, .085), (-.18, 4.28, .1), (.26, 4.42, .045), (-.28, 4.42, .045), (.0, 4.47, .06)):
        m.paste((x, y, 3), (0, 0, -1), e * 1.55, I[2], 6, bone='head', off=.04); m.paste((x, y, 3), (0, 0, -1), e, F[1], 5, bone='head', off=.07, stretch=.75, rot=x); m.paste((x, y, 3), (0, 0, -1), e * .4, COEUR, 4, bone='head', off=.085)
    for i in range(9):
        a = lerp(-2.3, 2.3, i / 8); d = V(math.sin(a), 0, math.cos(a)); h = (.95 if i in (2, 6) else .78 if i == 4 else .5 + .12 * (i % 2)); o = V(0, 4.42, .46) + V(d.x * .34, 0, d.z * .32)
        m.kite(o, o + d * .24 + V(0, h, -.08), d.cross(V(0, 1, 0)) * .15, [P[3], P[i % 3]] if i % 2 else ['#e2ae45', '#b9822e'], [I[1], M[3]], 'head', d, .3, ridge=.07, edge=I[0] if i % 2 else '#fff3cf', th=.025)
    # échine
    for i, (y, z, l) in enumerate(((3.75, -.55, .7), (3.3, -.75, .85), (2.8, -.78, .8), (2.3, -.65, .6))): m.kite((.08 * (-1) ** i, y - .1, z + .15), (.3 * (-1) ** i, y + .25, z - l), (.26, .08, 0), [P[i % 4], M[i]], [I[0], I[1]], 'chest', (0, 1, -.2), .42, ridge=.16, edge='#f7f1e4', th=.03)
    br = lambda t: {'chestL': (0, 5 + 5 * sn(t), 0), 'chestR': (0, -5 - 5 * sn(t), 0), 'core': (0, 0, 0, 0, 0, 0, 1 + .1 * sn(t))}
    def idle(t): return br(t * 2 % 1) | {'body': (0, 0, 2 * sn(t), 0, .05 * sn(t * 2), 0), 'chest': (4 + 3 * sn(t * 2), 4 * sn(t), -2 * sn(t)), 'head': (6 + 4 * sn(t * 2, .2), 12 * sn(t, .1), 8 * sn(t, .4)), 'jaw': (8 + 8 * sn(t * 2), 0, 0),
        'armAL': (-6 + 4 * sn(t), 0, 4 + 3 * sn(t * 2)), 'armAR': (-6 - 4 * sn(t), 0, -4 - 3 * sn(t * 2)), 'armAL2': (-10 + 5 * sn(t, .2), 0, 0), 'armAR2': (-10 - 5 * sn(t, .2), 0, 0), 'armBL': (6 * sn(t, .3), 6 * sn(t), 6 * sn(t)), 'armBR': (-6 * sn(t, .3), 6 * sn(t), 6 * sn(t)), 'armBL2': (9 * sn(t, .5), 0, 0), 'armBR2': (-9 * sn(t, .5), 0, 0), 'armCL': (0, 9 * sn(t * 3), 0), 'armCR': (0, -9 * sn(t * 3, .1), 0)}
    def walk(t):
        o = br(t) | {'root': (0, 0, 5 * sn(t)), 'body': (8, 9 * sn(t), 0, .08 * sn(t), .1 * abs(cs(t)) - .06, 0), 'chest': (12 + 3 * sn(t * 2), -15 * sn(t), -4 * sn(t)), 'head': (-10 + 4 * sn(t * 2), 8 * sn(t), -6 * sn(t)), 'jaw': (12 + 10 * sn(t * 2), 0, 0), 'armAL': (-14 - 34 * sn(t), 0, 6), 'armAR': (-14 + 34 * sn(t), 0, -6), 'armAL2': (-20 - 10 * sn(t, -.1), 0, 0), 'armAR2': (-20 + 10 * sn(t, -.1), 0, 0),
             'armBL': (10 * sn(t, .2), 8 * sn(t), 0), 'armBR': (-10 * sn(t, .2), 8 * sn(t), 0), 'armBL2': (12 * sn(t, .4), 0, 0), 'armBR2': (-12 * sn(t, .4), 0, 0), 'armCL': (0, 8 * sn(t * 2), 0), 'armCR': (0, -8 * sn(t * 2), 0)}
        for q, ph in (('L', 0), ('R', .5)): o['leg' + q] = (26 * sn(t, ph) - 12 * max(0, -cs(t, ph)), 0, 0); o['leg' + q + '2'] = (10 + 40 * max(0, -cs(t, ph)), 0, 0)
        return o
    def attack(t):  # balayage croisé des faux puis des grands bras
        c = keys(t, (0, 0), (.36, -1), (.54, 1), (.7, .9), (1, 0)); d = keys(t, (0, 0), (.44, -1), (.64, 1), (.76, .9), (1, 0)); u = max(0, -c); v = max(0, c)
        return {'root': (0, 0, 0, 0, 0, .3 * c), 'body': (6 * c, -14 * c, 0, 0, -.1 * v, 0), 'chest': (14 * c, -26 * c, 0), 'head': (-10 * c, 22 * c, 0), 'jaw': (34 * u + 6, 0, 0), 'armAR': (-58 * u - 66 * v, 46 * v - 20 * u, -36 * u), 'armAR2': (-30 * u - 14 * v, 0, 0), 'armAL': (-20 * u + 10 * v, 0, 14 * u), 'armAL2': (-14, 0, 0),
                'armBL': (-30 * max(0, -d) + 46 * max(0, d), 0, 0), 'armBL2': (-34 * max(0, -d) + 20 * max(0, d), 0, 0), 'armBR': (-20 * u + 52 * v, 0, 0), 'armBR2': (-30 * u + 22 * v, 0, 0), 'legL': (-18 * v, 0, 0), 'legL2': (18 * v, 0, 0), 'legR': (16 * v, 0, 0), 'chestL': (0, 10 * u, 0), 'chestR': (0, -10 * u, 0)}
    def slam(t):  # se dresse, la fente s'ouvre, les six bras s'abattent
        c = keys(t, (0, 0), (.42, 1), (.55, 1), (.66, -1), (.82, -.9), (1, 0)); u, v = max(0, c), max(0, -c); o = keys(t, (0, 0), (.3, .4), (.5, 1), (.7, .8), (1, 0))
        return {'root': (0, 0, 0, 0, .25 * u, .15 * v), 'body': (-10 * u + 20 * v, 0, 0, 0, .1 * u - .45 * v, 0), 'chest': (-18 * u + 28 * v, 0, 0), 'head': (-20 * u - 26 * v, 0, 0), 'jaw': (46 * u + 20 * v, 0, 0), 'core': (0, 0, 0, 0, 0, .1 * o, 1 + .35 * o), 'chestL': (0, 26 * o, 6 * o), 'chestR': (0, -26 * o, -6 * o),
                'armAL': (-165 * u - 58 * v, 0, 14 * u), 'armAR': (-165 * u - 58 * v, 0, -14 * u), 'armAL2': (-26 * u - 6 * v, 0, 0), 'armAR2': (-26 * u - 6 * v, 0, 0), 'armBL': (-34 * u + 44 * v, 0, -14 * u), 'armBR': (-34 * u + 44 * v, 0, 14 * u), 'armBL2': (-30 * u + 24 * v, 0, 0), 'armBR2': (-30 * u + 24 * v, 0, 0),
                'armCL': (-10 * o, 46 * o, 0), 'armCR': (-10 * o, -46 * o, 0), 'legL': (-36 * v, 0, 0), 'legR': (-24 * v, 0, 0), 'legL2': (56 * v, 0, 0), 'legR2': (46 * v, 0, 0)}
    def death(t):  # se recroqueville en boulette
        k = smooth(t * 1.25); j = sn(t * 9) * (1 - t); f = keys(t, (0, 0), (.55, 0), (.85, 1), (1, 1))
        return {'root': (0, 6 * j, 5 * j, 0, 0, 0, 1 - .38 * f), 'body': (22 * k, 0, 0, 0, -1.0 * k, -.2 * k), 'chest': (40 * k + 4 * j, 8 * j, 0), 'head': (44 * k, 12 * j, 14 * k), 'jaw': (40 * (1 - f) * k, 0, 0), 'core': (0, 0, 0, 0, 0, 0, max(.05, 1 + .5 * sn(t * 3) * (1 - t) - .95 * f)), 'chestL': (0, 24 * k * (1 - f) - 6 * f, 0), 'chestR': (0, -24 * k * (1 - f) + 6 * f, 0),
                'armAL': (-40 * k, -30 * k, -30 * k), 'armAR': (-40 * k, 30 * k, 30 * k), 'armAL2': (-96 * k, 0, 0), 'armAR2': (-96 * k, 0, 0), 'armBL': (50 * k, 0, 24 * k), 'armBR': (50 * k, 0, -24 * k), 'armBL2': (60 * k, 0, 20 * k), 'armBR2': (60 * k, 0, -20 * k), 'armCL': (0, -20 * k, 0), 'armCR': (0, 20 * k, 0),
                'legL': (-92 * k, 0, 8 * k), 'legR': (-92 * k, 0, -8 * k), 'legL2': (118 * k, 0, 0), 'legR2': (118 * k, 0, 0)}
    m.anim('idle', 4, 28, idle); m.anim('walk', 1.6, 16, walk); m.anim('attack', 1.2, 18, attack); m.anim('slam', 1.7, 20, slam); m.anim('death', 3.2, 32, death, False)
    return m
TOUS = dict(crumpler=crumpler, spitter=spitter, scissor=scissor, bat=bat, eraser=eraser, guardian=guardian, boss=boss)
