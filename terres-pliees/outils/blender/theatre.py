# Terres Pliées — le Théâtre d'Ombres : figurant de carton, phalène, pantin, l'Ombre, la Souffleuse et Séraphin.
from origami import *
from bibliotheque import rg, rz, box, lunettes
import habitants as H
NOIR, NOIR2, NOIR3, NOIR4 = '#1d1830', '#2a2242', '#3a2f58', '#120f20'
OR, OR2, OR3 = '#e8b048', '#b67c26', '#ffe08a'; ROU, ROU2, ROU3 = '#b3303a', '#7f1f2e', '#d4545a'; BL, BL2 = '#fff8ea', '#e2d6c2'; JOUR, JOUR2 = '!#ffd98a', '!#fff4d0'; BOIS, BOIS2, BOIS3 = '#a8743f', '#7d5230', '#d0a066'

def carton(m, out, bone, z=0., th=.028, cols=(NOIR2, NOIR), edge=BL2, back=NOIR3):
    """Silhouette découpée dans du carton : deux faces sombres, une tranche claire. out = contour (x, y)."""
    from mathutils.geometry import tessellate_polygon
    n = len(out); P = [V(x, y, z + th) for x, y in out] + [V(x, y, z - th) for x, y in out]; T = []
    area = sum(out[i][0] * out[(i + 1) % n][1] - out[(i + 1) % n][0] * out[i][1] for i in range(n))
    for a, b, c in tessellate_polygon([[V(x, y, 0) for x, y in out]]):
        A, B, C = (V(*out[i], 0) for i in (a, b, c))
        if (B - A).cross(C - A).z < 0: b, c = c, b
        k = len(T) % len(cols); T += [(a, b, c, cols[k]), (n + a, n + c, n + b, back)]
    m._add([(p, bone) for p in P], T)
    Q = []; q = [(P[i], bone) for i in range(2 * n)]
    for i in range(n):
        j = (i + 1) % n; Q += [(i, n + i, n + j, edge), (i, n + j, j, edge)] if area > 0 else [(i, n + j, n + i, edge), (i, j, n + j, edge)]
    m._add(q, Q)
def rivet(m, x, y, z, bone, r=.032):
    for s in (1, -1): m.limb([(x, y, z + s * .02), (x, y, z + s * .055), (x, y, z + s * .07)], [r, r, r * .5], bone, [[OR, OR2, OR3]], n=6)
def trou(m, pts, bone, z, col=JOUR):
    """Fenêtre découpée : la lumière passe, des deux côtés."""
    for s in (1, -1): m.sheet([V(x, y, s * z) for x, y in pts], [(0, i, i + 1) for i in range(1, len(pts) - 1)], [col], col, bone, (0, 0, s), .004)

def cutout():
    m = Model('cutout', 61, jitter=.05, ao=.3); B = m.bone; B('root', None, (0, 0, 0)); B('body', 'root', (0, .84, 0)); B('head', 'body', (0, 1.38, 0))
    # soldat de théâtre : bicorne, épaulettes, basques, tout en à-plats
    carton(m, [(-.13, .74), (-.26, .62), (-.2, .92), (-.15, 1.0), (-.24, 1.26), (-.34, 1.3), (-.3, 1.4), (-.06, 1.42), (.06, 1.42), (.3, 1.4), (.34, 1.3), (.24, 1.26), (.15, 1.0), (.2, .92), (.26, .62), (.13, .74), (0, .82)], 'body')
    for y in (1.3, 1.18, 1.06): trou(m, [(-.035, y), (0, y - .035), (.035, y), (0, y + .035)], 'body', .034)
    for s in (1, -1): trou(m, [(s * .09, 1.33), (s * .14, 1.33), (s * .11, 1.06), (s * .085, 1.06)], 'body', .034, OR)
    carton(m, [(-.08, 1.4), (-.12, 1.5), (-.17, 1.53), (-.13, 1.58), (-.15, 1.66), (-.38, 1.6), (-.3, 1.76), (-.1, 1.88), (.03, 1.92), (.14, 1.86), (.32, 1.75), (.38, 1.6), (.15, 1.66), (.14, 1.5), (.08, 1.4)], 'head', .0, .03, (NOIR2, NOIR3))
    for s in (1, -1): trou(m, [(s * .035, 1.6), (s * .11, 1.62), (s * .1, 1.55), (s * .045, 1.55)], 'head', .037, JOUR2)
    trou(m, [(-.06, 1.47), (.07, 1.49), (.02, 1.455)], 'head', .037); trou(m, [(-.05, 1.77), (0, 1.72), (.05, 1.77), (0, 1.82)], 'head', .037, ROU3)
    m.kite((.02, 1.9, 0), (.2, 2.08, -.02), (.05, -.04, .02), [ROU, ROU3], ROU2, 'head', (0, 0, 1), .5, ridge=.03, th=.014)
    for s, q in ((1, 'L'), (-1, 'R')):
        a = B('arm' + q, 'body', (s * .28, 1.33, 0)); b = B('arm' + q + '2', a, (s * .34, 1.03, 0)); l = B('leg' + q, 'body', (s * .1, .8, 0)); l2 = B('leg' + q + '2', l, (s * .11, .42, 0)); z = s * .062
        carton(m, [(s * .22, 1.36), (s * .33, 1.38), (s * .4, 1.04), (s * .35, .97), (s * .28, 1.02)], a, z, .02); carton(m, [(s * .29, 1.07), (s * .39, 1.07), (s * .4, .8), (s * .45, .72), (s * .38, .66), (s * .3, .72), (s * .33, .8)], b, -z, .02, (NOIR3, NOIR2))
        carton(m, [(s * .03, .84), (s * .17, .84), (s * .17, .4), (s * .06, .38)], l, -z, .02); carton(m, [(s * .06, .46), (s * .17, .46), (s * .15, .08), (s * .27, .04), (s * .27, 0), (s * .05, 0)], l2, z, .02, (NOIR3, NOIR2))
        rivet(m, s * .28, 1.33, 0, a); rivet(m, s * .34, 1.03, 0, b); rivet(m, s * .1, .8, 0, l); rivet(m, s * .115, .42, 0, l2)
    # sabre de carton argenté
    carton(m, [(-.42, .68), (-.36, .72), (-.33, .67), (-.28, .7), (-.26, .66), (-.32, .62), (-.3, .2), (-.36, .0), (-.38, .22), (-.38, .62), (-.44, .63)], 'armR2', .0, .012, ('#cfd6e2', '#a9b2c6'), BL, '#8f98b0')
    def idle(t): return {'body': (0, 4 * sn(t), 2.5 * sn(t, .1), 0, .012 * sn(t * 2), 0), 'head': (0, 0, 7 * sn(t, .3)), 'armL': (0, 0, 10 + 8 * sn(t)), 'armR': (-10, 0, -8 + 8 * sn(t, .2)), 'armL2': (0, 0, 12 * sn(t, .15)), 'armR2': (-12, 0, 8 * sn(t, .4)), 'legL': (0, 0, 2 * sn(t)), 'legR': (0, 0, 2 * sn(t))}
    def walk(t):  # se dandine d'un bord sur l'autre, comme une figurine que l'on promène
        f = sn(t); return {'body': (0, 16 * f, 7 * f, 0, .05 * abs(cs(t)), 0), 'head': (0, -8 * f, -10 * sn(t, -.1)), 'legL': (32 * f, 0, 0), 'legR': (-32 * f, 0, 0), 'legL2': (24 * max(0, cs(t)), 0, 0), 'legR2': (24 * max(0, -cs(t)), 0, 0), 'armL': (-34 * f, 0, 14), 'armR': (34 * f - 20, 0, -14), 'armL2': (-18, 0, 0), 'armR2': (-26, 0, 0)}
    def attack(t):
        c = keys(t, (0, 0), (.38, -1), (.56, 1), (.72, .85), (1, 0)); u, d = max(0, -c), max(0, c); return {'body': (12 * d - 10 * u, -30 * u + 34 * d, 0, 0, 0, .14 * d), 'head': (0, 20 * u - 18 * d, 8 * c), 'armR': (-150 * u - 52 * d, 0, -10), 'armR2': (-46 * u - 16 * d, 0, 0), 'armL': (30 * u - 20 * d, 0, 26 * u), 'legL': (-24 * d, 0, 0), 'legR': (20 * d, 0, 0)}
    m.anim('idle', 2.6, 20, idle); m.anim('walk', .7, 12, walk); m.anim('attack', .72, 14, attack); return m

def moth():
    m = Model('moth', 62, jitter=.05); m.vol = '*'; B = m.bone; P, P2, P3, P4 = '#cbb48e', '#a98c63', '#e6d6b6', '#7b6246'; B('root', None, (0, .3, 0)); B('body', 'root', (0, .3, 0)); B('head', 'body', (0, .33, .15)); B('tail', 'body', (0, .28, -.08))
    m.wad((0, .33, .04), (.105, .1, .13), 'body', [P3, P, BL], 26, .2, 3); m.limb([(0, .31, -.04), (0, .28, -.2), (0, .24, -.34), (0, .21, -.44)], [.075, .085, .05, 0], 'tail', [[P, P3, P2, P3], [P4, P2, P4, P2], [P, P2, P, P3]], n=6)
    m.wad((0, .345, .18), (.075, .07, .065), 'head', [P2, P4, P], 16, .15, 4)
    for s, q in ((1, 'L'), (-1, 'R')):
        m.paste((s * .038, .36, 2), (0, 0, -1), .038, NOIR, 6, bone='head', off=.014); m.paste((s * .038, .36, 2), (0, 0, -1), .022, JOUR, 5, bone='head', off=.022)
        for i in range(5): t = i / 5; m.limb([(s * (.03 + .16 * t), .4 + .14 * t - .02 * t * t, .2 + .07 * t), (s * (.05 + .16 * t), .46 + .15 * t, .19 + .07 * t)], [.012, 0], 'head', P3, n=3)
        m.limb([(s * .03, .4, .2), (s * .12, .5, .25), (s * .21, .53, .28)], [.012, .01, 0], 'head', P4, n=3)
        a = B('wing' + q, 'body', (s * .06, .36, .03)); b = B('wing' + q + '2', a, (s * .34, .38, .02)); h = B('hind' + q, 'body', (s * .05, .33, -.05)); Z = lambda x, z, y=.36: (s * x, y, z)
        # ailes à ocelles : quatre plis chacune, ourlet sombre
        m.sheet([Z(.05, .1), Z(.2, .23, .4), Z(.34, .28, .38), Z(.34, -.12, .38), Z(.2, -.12, .41), Z(.05, -.06)], [(0, 1, 5), (1, 4, 5), (1, 2, 3), (1, 3, 4)], [P, P3, P2, P], P4, a, (0, 1, 0), .012, edge=BL)
        m.sheet([Z(.34, .28, .38), Z(.52, .3, .42), Z(.7, .2, .36), Z(.64, .02, .38), Z(.52, -.1, .42), Z(.34, -.12, .38)], [(0, 1, 5), (1, 4, 5), (1, 2, 3), (1, 3, 4)], [P3, P, P4, P2], P4, b, (0, 1, 0), .012, edge=BL)
        m.paste((s * .43, 2, .1), (0, -1, 0), .085, NOIR, 8, bone=b, off=.012); m.paste((s * .43, 2, .1), (0, -1, 0), .058, JOUR, 7, bone=b, off=.02); m.paste((s * .43, 2, .1), (0, -1, 0), .026, NOIR, 5, bone=b, off=.028)
        m.sheet([Z(.04, -.03, .33), Z(.3, -.06, .35), Z(.4, -.22, .32), Z(.3, -.42, .33), Z(.14, -.34, .35), Z(.05, -.16, .33)], [(0, 1, 5), (1, 4, 5), (1, 2, 3), (1, 3, 4)], [P2, P, P4, P], P4, h, (0, 1, 0), .012, edge=BL); m.paste((s * .27, 2, -.22), (0, -1, 0), .045, NOIR, 6, bone=h, off=.012); m.paste((s * .27, 2, -.22), (0, -1, 0), .026, ROU3, 5, bone=h, off=.02)
        for i in range(2): m.limb([(s * .04, .26, .08 - i * .08), (s * .1, .17, .1 - i * .1), (s * .07, .1, .13 - i * .12)], [.012, .012, 0], 'body', P4, n=3)
    def fl(t, A): return {'wingL': (0, 0, A * sn(t) + 6), 'wingR': (0, 0, -A * sn(t) - 6), 'wingL2': (0, 0, A * .7 * sn(t, -.16)), 'wingR2': (0, 0, -A * .7 * sn(t, -.16)), 'hindL': (0, 0, A * .8 * sn(t, -.08)), 'hindR': (0, 0, -A * .8 * sn(t, -.08))}
    def idle(t): return fl(t * 3, 34) | {'root': (0, 0, 0, 0, -.04 * sn(t * 3), 0), 'body': (-12, 8 * sn(t), 5 * cs(t)), 'head': (10, 12 * sn(t, .2), 0), 'tail': (8 * sn(t * 3, .2), 0, 0)}
    def fly(t): return fl(t, 46) | {'root': (0, 0, 0, 0, -.05 * sn(t, -.05), 0), 'body': (10, 0, 0), 'head': (-10, 0, 0), 'tail': (10 * sn(t, .2), 0, 0)}
    def attack(t): c = keys(t, (0, 0), (.4, -1), (.58, 1), (.72, 1), (1, 0)); u, d = max(0, -c), max(0, c); z = 60 * u - 40 * d; return {'root': (0, 0, 0, 0, .1 * u, .25 * c), 'body': (-34 * u + 30 * d, 0, 0), 'wingL': (0, 0, z), 'wingR': (0, 0, -z), 'wingL2': (0, 0, z * .5), 'wingR2': (0, 0, -z * .5), 'hindL': (0, 0, z * .8), 'hindR': (0, 0, -z * .8)}
    m.anim('idle', 1.8, 36, idle); m.anim('fly', .42, 10, fly); m.anim('attack', .65, 14, attack); return m

def marionette():
    m = Model('marionette', 63, jitter=.05, ao=.45); B = m.bone; B('root', None, (0, 0, 0)); B('body', 'root', (0, .78, 0)); B('head', 'body', (0, 1.2, 0)); B('croix', 'root', (0, 2.45, 0))
    # torse en losanges d'arlequin, collerette, tête de bois
    n = 8; m.loft([rg(.66, .1, .09, n), rg(.78, .16, .13, n), rg(.96, .14, .11, n), rg(1.12, .19, .13, n), rg(1.19, .07, .06, n)], 'body', lambda i, j, k: [ROU, OR, '#3a5aa0', BL][(i + j + k) % 4], .02, .02, ROU2, ROU2)
    m.loft([rg(1.17, .07, .07, 14), rg(1.15, .24, .22, 14, star=.14), rg(1.21, .22, .2, 14, star=.14), rg(1.24, .07, .07, 14)], 'body', [[BL, BL2], [BL2, BL], [BL, BL2]], None, None)
    m.loft([rg(1.22, .06, .06, 8, .01), rg(1.28, .125, .125, 8, .01), rg(1.42, .145, .14, 8, .01), rg(1.54, .12, .12, 8), rg(1.6, .05, .05, 8)], 'head', [[BOIS3, '#e2bd88'], ['#e2bd88', BOIS3], [BOIS3, '#e2bd88'], [BOIS, BOIS3]], 0, 0, BOIS2, BOIS)
    m.limb([(0, 1.42, .13), (0, 1.41, .22), (0, 1.39, .34)], [.035, .026, 0], 'head', [[ROU3, ROU]], n=4)
    for s in (1, -1):
        m.paste((s * .062, 1.47, 2), (0, 0, -1), .042, NOIR, 6, bone='head', off=.01); m.paste((s * .062, 1.47, 2), (0, 0, -1), .022, JOUR, 5, bone='head', off=.018); m.paste((s * .085, 1.37, 2), (0, 0, -1), .024, ROU3, 6, bone='head', off=.01)
        m.kite((s * .05, 1.56, 0), (s * .3, 1.74, -.03), (s * .02, -.05, .07), [ROU, '#3a5aa0'], ROU2, 'head', (0, 1, .4), .45, ridge=.05, th=.012); m.wad((s * .3, 1.74, -.03), .034, 'head', [OR, OR3], 9, .08, 3)
    m.paste((0, 1.32, 2), (0, 0, -1), .045, NOIR, 6, bone='head', off=.012, stretch=.4)
    fil = lambda a, b, bone: m.limb([a, b], [.006, .006], bone, BL, n=3)
    for s, q in ((1, 'L'), (-1, 'R')):
        a = B('arm' + q, 'body', (s * .19, 1.1, 0)); b = B('arm' + q + '2', a, (s * .33, .9, .02)); l = B('leg' + q, 'body', (s * .08, .68, 0)); l2 = B('leg' + q + '2', l, (s * .09, .38, .02))
        m.limb([(s * .19, 1.1, 0), (s * .33, .9, .02)], [.045, .036], a, [[BOIS3, BOIS]], n=5); m.wad((s * .33, .9, .02), .042, b, [OR, OR2], 9, .06, 3); m.limb([(s * .33, .9, .02), (s * .37, .66, .08)], [.036, .042], b, [[ROU, ROU3]], n=5)
        for i in range(3): m.limb([(s * .37 + (i - 1) * .026, .66, .08), (s * .38 + (i - 1) * .05, .5, .13)], [.015, 0], b, BOIS2, n=3)
        m.limb([(s * .08, .7, 0), (s * .09, .38, .02)], [.055, .042], l, [['#3a5aa0', '#2b4480']] if s > 0 else [[ROU, ROU2]], n=5); m.wad((s * .09, .38, .02), .046, l2, [OR, OR2], 9, .06, 3); m.limb([(s * .09, .38, .02), (s * .1, .06, 0)], [.04, .035], l2, [[BOIS3, BOIS]], n=5)
        m.loft([[(s * .1 + x, .06, z) for x, z in ((-.05, -.05), (.05, -.05), (.045, .1), (0, .16), (-.045, .1))], [(s * .1 + x, 0, z) for x, z in ((-.055, -.06), (.055, -.06), (.05, .11), (0, .19), (-.05, .11))]], l2, [[NOIR2, NOIR3]])
        fil((s * .37, .68, .08), (s * .34, 2.45, 0), b)
    fil((0, 1.6, 0), (0, 2.45, 0), 'head')
    m.limb([(-.38, 2.45, 0), (.38, 2.45, 0)], [.026, .026], 'croix', [[BOIS3, BOIS, BOIS2, BOIS]], n=4, rot=.785); m.limb([(0, 2.46, -.24), (0, 2.46, .28)], [.026, .026], 'croix', [[BOIS3, BOIS, BOIS2, BOIS]], n=4, rot=.785); rivet_y = m.limb([(0, 2.46, 0), (0, 2.52, 0)], [.04, .03], 'croix', OR, n=6)
    def idle(t): return {'root': (0, 0, 0), 'croix': (4 * sn(t), 0, 6 * sn(t, .2)), 'body': (5 * sn(t), 8 * sn(t, .2), 4 * sn(t), 0, .03 * sn(t * 2), 0), 'head': (8 + 6 * sn(t * 2), 10 * sn(t), 12 * sn(t, .3)), 'armL': (0, 0, 24 + 16 * sn(t, .1)), 'armR': (0, 0, -24 - 16 * sn(t, .4)), 'armL2': (-30 + 20 * sn(t, .2), 0, 0), 'armR2': (-30 - 20 * sn(t, .2), 0, 0), 'legL': (6 * sn(t, .3), 0, 4), 'legR': (-6 * sn(t, .3), 0, -4)}
    def walk(t): f = sn(t); return {'croix': (0, 0, 14 * f), 'body': (6, 8 * f, 5 * f, 0, .1 * abs(f), 0), 'head': (10 * sn(t * 2), 0, 16 * sn(t, .2)), 'legL': (-58 * max(0, f), 0, 0), 'legL2': (62 * max(0, f), 0, 0), 'legR': (-58 * max(0, -f), 0, 0), 'legR2': (62 * max(0, -f), 0, 0), 'armL': (-40 * max(0, -f), 0, 30), 'armR': (-40 * max(0, f), 0, -30), 'armL2': (-60 * max(0, -f), 0, 0), 'armR2': (-60 * max(0, f), 0, 0)}
    def attack(t): c = keys(t, (0, 0), (.3, -1), (.5, 1), (.75, 1), (1, 0)); u, d = max(0, -c), max(0, c); return {'croix': (-20 * u + 26 * d, 0, 0), 'body': (-16 * u + 26 * d, 0, 0, 0, -.12 * u + .1 * d, 0), 'head': (-14 * u - 10 * d, 0, 0), 'armL': (-60 * u - 92 * d, 0, 40 * u + 8 * d), 'armR': (-60 * u - 92 * d, 0, -40 * u - 8 * d), 'armL2': (-70 * u, 0, 0), 'armR2': (-70 * u, 0, 0), 'legL': (-40 * u + 36 * d, 0, 0), 'legR': (-40 * u + 24 * d, 0, 0), 'legL2': (70 * u, 0, 0), 'legR2': (70 * u + 30 * d, 0, 0)}
    m.anim('idle', 2.8, 22, idle); m.anim('walk', .8, 14, walk); m.anim('attack', .75, 14, attack); return m

def shadow():
    """Ton Ombre : ta silhouette étirée, une aiguille d'ombre au poing, un manteau qui coule comme de l'encre."""
    m = Model('shadow', 64, jitter=.07, ao=.3); B = m.bone; K = [NOIR, NOIR4, NOIR2]; B('root', None, (0, 0, 0)); B('body', 'root', (0, .84, 0)); B('chest', 'body', (0, 1.0, 0)); B('head', 'chest', (0, 1.42, .01))
    n = 9; m.loft([rg(.78, .11, .09, n), rg(.9, .13, .1, n), rg(1.04, .12, .09, n), rg(1.26, .21, .13, n), rg(1.37, .17, .1, n), rg(1.42, .05, .05, n)], ['body', 'body', 'chest', 'chest', 'chest', 'chest'], lambda i, j, k: [NOIR, NOIR2, NOIR4, NOIR3][(i * 2 + j + k) % 4], .03, .02, NOIR4, NOIR4)
    m.loft([[(0, 1.38, .08)], rg(1.45, .1, .11, 8, .02), rg(1.55, .15, .15, 8, .01), rg(1.68, .14, .14, 8), rg(1.78, .07, .07, 8, -.02), [(.02, 1.86, -.06)]], 'head', lambda i, j, k: [NOIR2, NOIR, NOIR4][(i + j + k) % 3])
    for s in (1, -1):
        m.sheet([(s * .03, 1.575, .175), (s * .115, 1.62, .145), (s * .1, 1.555, .155), (s * .055, 1.54, .172)], [(0, 1, 2), (0, 2, 3)], [JOUR2], JOUR2, 'head', (0, 0, 1), .006)
        for i, (x, l) in enumerate(((.05, .2), (.11, .16))): m.kite((s * x, 1.72, -.02), (s * (x + .1), 1.72 + l, -.1 - i * .05), (.04, 0, .02), [NOIR3, NOIR], NOIR4, 'head', (0, .4, 1), .4, ridge=.03)
    # larmes de lumière là où la feuille est fendue
    for a, b, bn in (((.02, 1.34), (.07, 1.12), 'chest'), ((-.09, 1.24), (-.04, 1.1), 'chest'), ((.03, .98), (-.03, .86), 'body')): m.sheet([(a[0], a[1], .15), (a[0] + .02, (a[1] + b[1]) / 2, .155), (b[0], b[1], .145), ((a[0] + b[0]) / 2 - .015, (a[1] + b[1]) / 2 + .02, .155)], [(0, 1, 2), (0, 2, 3)], ['!#b89cff'], '!#b89cff', bn, (0, 0, 1), .004)
    for s, q in ((1, 'L'), (-1, 'R')):
        a = B('arm' + q, 'chest', (s * .2, 1.32, 0)); b = B('arm' + q + '2', a, (s * .33, 1.02, 0)); l = B('leg' + q, 'body', (s * .08, .82, 0)); l2 = B('leg' + q + '2', l, (s * .1, .44, .01)); c = B('cape' + q, 'chest', (s * .08, 1.34, -.1)); c2 = B('cape' + q + '2', c, (s * .14, .86, -.18))
        m.limb([(s * .17, 1.33, 0), (s * .26, 1.22, 0), (s * .33, 1.02, 0)], [.06, .056, .04], a, [K, K[::-1]], n=5); m.limb([(s * .33, 1.02, 0), (s * .37, .84, .02), (s * .39, .68, .05)], [.04, .05, .036], b, [K, [NOIR3, NOIR]], n=5)
        for i in range(4): m.limb([(s * .39 + (i - 1.5) * .024, .69, .05), (s * .4 + (i - 1.5) * .05, .56, .1), (s * .4 + (i - 1.5) * .06, .42, .1)], [.017, .012, 0], b, NOIR3, n=3)
        m.limb([(s * .07, .86, 0), (s * .09, .66, .01), (s * .1, .44, .01)], [.07, .075, .045], l, [K, K[::-1]], n=5); m.limb([(s * .1, .44, .01), (s * .1, .24, -.02), (s * .1, .06, 0), (s * .11, 0, .13)], [.045, .055, .035, 0], l2, [K, [NOIR3, NOIR], K], n=5)
        # manteau : deux pans en lambeaux
        m.sheet([(0, 1.38, -.1), (s * .2, 1.36, -.08), (s * .3, .9, -.2), (s * .06, .88, -.2), (0, 1.1, -.17)], [(0, 1, 4), (1, 2, 4), (2, 3, 4)], [NOIR2, NOIR, NOIR3], ROU2, c, (0, 0, -1), .014)
        m.sheet([(s * .06, .9, -.2), (s * .3, .92, -.2), (s * .42, .3, -.26), (s * .3, .46, -.27), (s * .22, .14, -.3), (s * .13, .4, -.28), (s * .03, .2, -.28), (0, .9, -.19)], [(1, 2, 3), (1, 3, 0), (3, 4, 5), (3, 5, 0), (0, 5, 6), (0, 6, 7)], [NOIR, NOIR2, NOIR3, NOIR, NOIR2, NOIR3], ROU2, c2, (0, 0, -1), .014)
        m.kite((s * .12, 1.38, 0), (s * .42, 1.5, -.06), (0, -.03, .08), [NOIR3, NOIR2], NOIR4, a, (0, 1, 0), .4, ridge=.06, th=.012)
    # l'aiguille d'ombre, dans la main droite
    m.limb([(-.4, .95, .07), (-.4, .6, .07), (-.4, .1, .07), (-.4, -.35, .07)], [.02, .026, .022, 0], 'armR2', [[NOIR3, '#584a80', NOIR]], n=4); m.limb([(-.4, .95, .07), (-.36, 1.02, .07), (-.4, 1.1, .07), (-.44, 1.02, .07), (-.4, .95, .07)], [.014, .016, .014, .016, .014], 'armR2', '!#b89cff', n=3, hint=(0, 0, 1)); m.hors_sol = ('armR2',)

    cape = lambda t, A, d: {'capeL': (A + d * sn(t), 0, 3 * cs(t)), 'capeR': (A + d * sn(t, .1), 0, -3 * cs(t)), 'capeL2': (A * .6 + d * 1.4 * sn(t, -.18), 0, 5 * cs(t, -.2)), 'capeR2': (A * .6 + d * 1.4 * sn(t, -.1), 0, -5 * cs(t, -.2))}
    def idle(t): return cape(t, 5, 4) | {'body': (0, 0, 1.5 * sn(t), 0, .012 * sn(t * 2), 0), 'chest': (6 + 3 * sn(t * 2), 6 * sn(t), 0), 'head': (4, 10 * sn(t, .1), 6 * sn(t)), 'armL': (-6, 0, 12 + 4 * sn(t * 2)), 'armR': (-24, 0, -14 - 4 * sn(t * 2)), 'armL2': (-24, 0, 0), 'armR2': (-34, 0, 0)}
    def walk(t):
        f = sn(t); return cape(t * 2, 10, 6) | {'body': (8, 6 * f, 3 * f, 0, .035 * abs(f), 0), 'chest': (12, -12 * f, 0), 'head': (-14, 6 * f, 0), 'legL': (36 * f, 0, 0), 'legR': (-36 * f, 0, 0), 'legL2': (34 * max(0, cs(t)), 0, 0), 'legR2': (34 * max(0, -cs(t)), 0, 0), 'armL': (-36 * f, 0, 12), 'armR': (26 * f - 26, 0, -14), 'armL2': (-34, 0, 0), 'armR2': (-30, 0, 0)}
    def run(t):
        f = sn(t); return cape(t * 2, 8, 9) | {'body': (24, 6 * f, 0, 0, -.06 + .07 * abs(f), 0), 'chest': (20, -10 * f, 0), 'head': (-36, 0, 0), 'legL': (52 * f - 14, 0, 0), 'legR': (-52 * f - 14, 0, 0), 'legL2': (58 * max(0, cs(t)) + 10, 0, 0), 'legR2': (58 * max(0, -cs(t)) + 10, 0, 0), 'armL': (52, 0, 16), 'armR': (-86, 0, -4), 'armL2': (-10, 0, 0), 'armR2': (6, 0, 0)}
    def attack(t):
        c = keys(t, (0, 0), (.36, -1), (.52, 1), (.7, .9), (1, 0)); u, d = max(0, -c), max(0, c); return cape(t, 8 + 20 * d, 6) | {'body': (10 * d, -18 * u + 20 * d, 0, 0, -.04 * abs(c), .14 * d), 'chest': (-8 * u + 16 * d, -36 * u + 44 * d, 0), 'head': (0, 34 * u - 40 * d, 0), 'armR': (-70 * u - 78 * d - 24 * (1 - abs(c)), -20 * u, -64 * u - 10), 'armR2': (-50 * u - 34 * (1 - abs(c)), 0, 0), 'armL': (20 * d - 30 * u, 0, 26), 'armL2': (-30, 0, 0), 'legL': (-28 * d + 8 * u, 0, 0), 'legR': (26 * d - 8 * u, 0, 0), 'legL2': (18 * d, 0, 0)}
    def slam(t):  # s'étire vers les cintres puis retombe, l'aiguille plantée
        c = keys(t, (0, 0), (.44, -1), (.54, 1), (.8, .95), (1, 0)); u, d = max(0, -c), max(0, c); return cape(t, 30 * u - 8 * d + 5, 5) | {'body': (18 * d, 0, 0, 0, .1 * u - .2 * d, .1 * d), 'chest': (-22 * u + 36 * d, 0, 0), 'head': (-20 * u - 12 * d, 0, 0), 'armR': (-172 * u - 62 * d - 24 * (1 - abs(c)), 0, -8), 'armL': (-172 * u - 62 * d, 0, 8), 'armR2': (-20 * u - 14 * d - 34 * (1 - abs(c)), 0, 0), 'armL2': (-20 * u - 14 * d, 0, 0), 'legL': (-46 * d, 0, 4), 'legR': (-20 * d, 0, -4), 'legL2': (74 * d, 0, 0), 'legR2': (66 * d, 0, 0)}
    def bow(t):  # le salut
        c = keys(t, (0, 0), (.3, 1), (.68, 1), (1, 0)); return cape(t, 5 - 40 * c, 3) | {'body': (26 * c, 0, 0, 0, 0, -.06 * c), 'chest': (42 * c, 0, 0), 'head': (16 * c, 0, 0), 'armR': (-60 * c - 24 * (1 - c), 0, -14 + 30 * c), 'armR2': (-96 * c - 34 * (1 - c), 0, 0), 'armL': (30 * c, 0, 12 + 44 * c), 'legL': (-26 * c, 0, 0), 'legR': (-26 * c + 18 * c, 0, 0)}
    def death(t):  # salue, puis s'aplatit au sol comme une ombre qu'elle est
        c = keys(t, (0, 0), (.3, 1), (1, 1)); d = keys(t, (.45, 0), (.95, 1)); return cape(t, 5 - 34 * c * (1 - d), 3) | {'root': (-88 * d, 0, 0), 'body': (22 * c * (1 - d), 0, 0), 'chest': (38 * c * (1 - d), 0, 0), 'head': (14 * c * (1 - d), 0, 0), 'armR': (-50 * c * (1 - d), 0, -14 - 40 * d), 'armR2': (-80 * c * (1 - d), 0, 0), 'armL': (20 * c * (1 - d), 0, 12 + 44 * c), 'legL': (0, 0, 8 * d), 'legR': (0, 0, -8 * d)}
    m.anim('idle', 3, 20, idle); m.anim('walk', .85, 14, walk); m.anim('run', .55, 12, run); m.anim('attack', .95, 18, attack); m.anim('slam', 1.4, 22, slam); m.anim('bow', 2.6, 26, bow); m.anim('death', 2, 24, death, loop=False); return m

def prompter():
    """La Souffleuse : minuscule, un châle, des lunettes énormes, et tout le répertoire sous le bras."""
    m = H.humain('prompter', 65, hair='#d9d2dc', wide=1.12, hunch=.06, sash=(OR, OR2), sleeve=.4, trim=OR3, h=1.55, eyes=.026, brow='#b9b0c4'); k = 1.55 / 1.8
    m.wad((0, 1.79, -.06), (.12, .1, .11), 'head', ['#d9d2dc', '#efeaf2', '#b9b0c4'], 20, .16, 4); m.limb([(-.2, 1.86, -.04), (.2, 1.74, -.06)], [.012, .008], 'head', OR, n=3); m.wad((-.2, 1.86, -.04), .028, 'head', [ROU, ROU3], 8, .05, 2)
    n = 9; top = [(math.sin(a) * .19, 1.31, .05 + math.cos(a) * .15) for a in [TAU * i / n for i in range(n)]]; bas = [(math.sin(a) * (.31 + .03 * (i % 2)), 1.02 - .06 * (i % 2), .04 + math.cos(a) * (.23 + .03 * (i % 2))) for i, a in enumerate([TAU * i / n for i in range(n)])]
    m.sheet(top + bas, [t for i in range(n) for t in ((i, (i + 1) % n, n + (i + 1) % n), (i, n + (i + 1) % n, n + i))], [ROU, ROU3, ROU2, ROU], ROU2, 'torso', (0, .3, 1), .02)
    x = m.xf; m.xf = None
    for s in (1, -1):
        r = .062; N8 = 8; a = [V(s * .062 + math.cos(TAU * i / N8) * r, 1.535 * k + math.sin(TAU * i / N8) * r, .245 * k + .03) for i in range(N8)]; b = [V(s * .062 + math.cos(TAU * i / N8) * r * .76, 1.535 * k + math.sin(TAU * i / N8) * r * .76, .245 * k + .03) for i in range(N8)]
        m.sheet(a + b, [t for i in range(N8) for t in ((i, (i + 1) % N8, N8 + i), ((i + 1) % N8, N8 + (i + 1) % N8, N8 + i))], [OR], OR2, 'head', (0, 0, 1), .014)
    m.xf = x
    # le manuscrit et sa bougie
    m.loft([[(.2, .86, .2), (.42, .86, .16), (.42, .86, .24), (.2, .86, .28)], [(.2, 1.12, .2), (.42, 1.12, .16), (.42, 1.12, .24), (.2, 1.12, .28)]], 'armL2', [[ROU2, BL2, ROU, BL2]], 0, 0, BL2, BL); m.limb([(-.33, .78, .1), (-.33, .98, .1)], [.03, .028], 'armR2', [[BL, BL2]], n=6); m.limb([(-.33, .98, .1), (-.33, 1.03, .1), (-.33, 1.12, .1)], [.012, .026, 0], 'armR2', JOUR2, n=5)
    H.anims(m, 5, prop=(-30, 0, -4, -46)); return m

def showman():
    """Séraphin, montreur d'ombres : haut-de-forme, moustache cirée, et des silhouettes plein le manteau."""
    m = H.humain('showman', 66, hair='#2a1a22', h=1.92, wide=.96, sash=(ROU, ROU2), sleeve=.35, trim=OR); z = 3; k = m.xf.to_scale().x
    n = 10; m.loft([rg(1.655, .29, .27, n), rg(1.68, .29, .27, n), rg(1.69, .165, .16, n), rg(1.76, .17, .165, n), rg(2.02, .2, .19, n, -.03), rg(2.04, .18, .17, n, -.03)], 'head', [[NOIR2, NOIR3], [NOIR3, NOIR2], [ROU, ROU2], [NOIR2, NOIR, NOIR3], [NOIR3, NOIR2]], .02, .02, NOIR, NOIR3)
    m.kite((.14, 1.74, .1), (.27, 1.98, .06), (.035, -.02, .02), [OR, OR3], OR2, 'head', (.4, 0, 1), .5, ridge=.02, th=.012)
    for s in (1, -1):
        m.limb([(s * .008, 1.462, .205), (s * .075, 1.452, .2), (s * .14, 1.48, .17), (s * .155, 1.525, .165)], [(.016, .012), (.02, .014), (.012, .01), 0], 'head', '#2a1a22', n=4)
        # pans du manteau, doublés d'or, et silhouettes pendues à l'intérieur
        m.sheet([(s * .17, 1.32, -.06), (s * .26, 1.1, -.04), (s * .4, .2, -.1), (s * .16, .16, -.26), (s * .02, .2, -.27), (s * .02, 1.32, -.13)], [(0, 1, 5), (1, 4, 5), (1, 2, 3), (1, 3, 4)], [NOIR2, NOIR3, NOIR, NOIR2], OR, 'torso', (0, 0, -1), .02)
        carton(m, [(s * .3 - .04, .62), (s * .3 + .04, .62), (s * .3 + .025, .74), (s * .3 + .045, .82), (s * .3, .9), (s * .3 - .045, .82), (s * .3 - .025, .74)], 'legL' if s > 0 else 'legR', .12, .006, (NOIR, NOIR2), OR3)
    m.paste(V(0, 1.42, z) * k, (0, 0, -1), .028 * k, '#2a1a22', 3, bone='head', off=.014, rot=math.pi, stretch=1.4)
    # canne-lanterne
    x, zz, h = -.33, .08, 'armR2'; m.limb([(x, .02, zz), (x, 1.5, zz)], [.017, .015], h, [[NOIR3, NOIR]], n=4); m.limb([(x, 1.5, zz), (x, 1.54, zz), (x, 1.58, zz), (x, 1.72, zz), (x, 1.76, zz), (x, 1.84, zz)], [.03, .07, .06, .06, .08, 0], h, [[OR], [OR2, OR], [JOUR2, JOUR], [OR2, OR], [OR, OR2]], n=6)
    H.anims(m, prop=(-4, 0, -4, -6)); return m
TOUS = dict(cutout=cutout, moth=moth, marionette=marionette, shadow=shadow, prompter=prompter, showman=showman)
