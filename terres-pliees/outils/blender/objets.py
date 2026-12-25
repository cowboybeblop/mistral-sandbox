# Terres Pliées — les objets tenus en main et posés (models/items.glb) : un nœud par clé.
from origami import *
from froisses import tache, tors
OR, OR2, OR3, VERM, VERM2, BLANC, IVOIRE, ENCRE = '#efb93f', '#c4862a', '#ffe08a', '#d0432f', '#9c2c24', '#fffaf0', '#e9dfcf', '#262036'
BOIS, BOIS2, BOIS3 = '#a8743f', '#8a5a30', '#c99a5c'
JADE, JADE2, JADE3 = '#3fae84', '#2a8265', '#8fe0bd'
BRA = ('#3a2430', '#26161f', '!#ff7a1c', '!#ffc04a')   # carbone et braise
PAL = {'wood': ('#c79358', '#a87440', '#e6bd85', '#8a5a30'), 'stone': ('#9aa1aa', '#7c838e', '#c3c9d0', '#626874'), 'iron': ('#cfd8e0', '#a9b5c1', '#f7fafc', '#8894a2'), 'jade': (JADE, JADE2, JADE3, '#1f6650')}
O = {}
def objet(*ks):
    def d(f):
        for k in ks: O[k] = (lambda f=f, k=k: f(k)) if f.__code__.co_argcount else f
        return f
    return d
def N(seed=1, **k): return Model('x', seed, jitter=k.pop('jitter', .05), ao=.35, ao_dist=.25)

def plaque(m, out, t, cols, edge, bev=.75, z=0., back=None, c=None):
    """Feuille épaisse taillée : tranche fine, biseau, face bombée. out = contour (x, y)."""
    n = len(out); cx = c or (sum(p[0] for p in out) / n, sum(p[1] for p in out) / n)
    E = [V(x, y, z) for x, y in out]; I = [(cx[0] + (x - cx[0]) * bev, cx[1] + (y - cx[1]) * bev) for x, y in out]
    pts = E + [V(x, y, z + t) for x, y in I] + [V(x, y, z - t) for x, y in I] + [V(*cx, z + t * 1.25), V(*cx, z - t * 1.25)]; T = []
    cc = lambda i: cols[i % len(cols)] if not isinstance(cols, str) else cols
    ee = lambda i: edge[i % len(edge)] if not isinstance(edge, str) else edge
    for i in range(n):
        j = (i + 1) % n
        T += [(i, j, n + j, ee(i)), (i, n + j, n + i, ee(i)), (n + i, n + j, 3 * n, cc(i)), (j, i, 2 * n + i, ee(i)), (j, 2 * n + i, 2 * n + j, ee(i)), (2 * n + j, 2 * n + i, 3 * n + 1, cc(i + 1))]
    a = sum(E[i].x * E[(i + 1) % n].y - E[(i + 1) % n].x * E[i].y for i in range(n))
    m._add([(p, 'root') for p in pts], T, a < 0)
def lame(m, left, spine, right, t, cl, cr, bone='root'):
    """Lame à arête : contour gauche/droit et arête centrale des deux côtés (listes de (x, y), mêmes extrémités)."""
    n = len(spine); P = [V(*p, 0) for p in left] + [V(*p, 0) for p in right] + [V(*p, t) for p in spine] + [V(*p, -t) for p in spine]; T = []
    for i in range(n - 1):
        for (a, b, c, fl) in ((0, 2 * n, cl, 1), (n, 2 * n, cr, 0), (0, 3 * n, cl, 0), (n, 3 * n, cr, 1)):
            q = [(a + i, b + i, b + i + 1), (a + i, b + i + 1, a + i + 1)]
            for x, y, z in q: T.append((x, z, y, c) if fl else (x, y, z, c))
    m._closed([(p, bone) for p in P], T)
def manche(m, y0, y1, r=.032, c=(BOIS, BOIS2, BOIS3, BOIS2), wraps=(), wc=VERM, end=OR2):
    m.limb([(0, y0, 0), (0, y1, 0)], [r, r * .92], 'root', [list(c)], n=4, rot=.785)
    m.limb([(0, y0 - .012, 0), (0, y0 + .035, 0)], [r * 1.35, r * 1.2], 'root', end, n=4, rot=.785)
    for y in wraps: m.limb([(0, y, 0), (0, y + .045, 0)], [r * 1.22, r * 1.22], 'root', wc, n=4, rot=.785)

@objet(*['pick_' + t for t in PAL])
def pick(k):
    t = k[5:]; A, B, C, D = PAL[t]; m = N(3); manche(m, -.48, .42, wraps={'wood': (-.3,), 'stone': (-.3, -.22), 'iron': (-.32, -.24, -.16), 'jade': (-.34, -.26, -.18, .2)}[t], wc={'wood': BOIS3, 'stone': '#6b4a36', 'iron': VERM, 'jade': OR}[t])
    w = {'wood': .3, 'stone': .34, 'iron': .39, 'jade': .42}[t]
    for s in (1, -1): m.limb([(0, .37, 0), (s * w * .5, .345, 0), (s * w * .85, .25, 0), (s * w * 1.05, .12 if t != 'wood' else .17, 0)], [(.062, .075), (.046, .062), (.03, .042), 0], 'root', [[A, B, D, C] if s > 0 else [A, C, D, B]], n=4, hint=(0, 0, 1))
    m.limb([(0, .285, 0), (0, .3, 0), (0, .435, 0), (0, .47, 0)], [.05, .07, .07, .035], 'root', [[OR if t in ('jade', 'iron') else D, OR2 if t in ('jade', 'iron') else B]], n=4, rot=.785); return m
@objet(*['axe_' + t for t in PAL])
def axe(k):
    t = k[4:]; A, B, C, D = PAL[t]; m = N(4); manche(m, -.48, .42, wraps={'wood': (-.3,), 'stone': (-.3, -.22), 'iron': (-.32, -.24, -.16), 'jade': (-.34, -.26, -.18)}[t], wc={'wood': BOIS3, 'stone': '#6b4a36', 'iron': VERM, 'jade': OR}[t])
    g = {'wood': .85, 'stone': .92, 'iron': 1.05, 'jade': 1.15}[t]
    q = lambda x, y: V(x * g, .27 + (y - .27) * g, 0); b = [q(.0, .35), q(.13, .375), q(.31, .47), q(.36, .28), q(.31, .07), q(.13, .19), q(.0, .2)]
    i = [q(.245, .39), q(.27, .27), q(.24, .145)]; th = .055; pts = b + [V(0, .35, th), V(0, .19, th), q(.12, .355) + V(0, 0, th * .8), q(.12, .205) + V(0, 0, th * .8)] + [p + V(0, 0, .03) for p in i]
    T = [(7, 9, 10, A), (7, 10, 8, B), (9, 11, 12, C), (9, 12, 10, A), (10, 12, 13, B), (11, 2, 3, C), (11, 3, 12, BLANC if t in ('iron', 'jade') else C), (12, 3, 4, BLANC if t in ('iron', 'jade') else C), (12, 4, 13, C), (9, 1, 2, D), (9, 2, 11, D), (10, 13, 4, D), (10, 4, 5, D), (0, 1, 9, D), (0, 9, 7, D), (8, 10, 5, D), (8, 5, 6, D)]
    n = len(pts); m._add([(p, 'root') for p in pts], [(a, c, e, f) for a, c, e, f in T], True); m._add([(V(p.x, p.y, -p.z), 'root') for p in pts], T)
    m.kite((-.0, .28, 0), (-.13 * g, .28, 0), (0, .05, 0), [D, B], B, 'root', (0, 0, 1), .4, ridge=.03); m.kite((-.0, .28, 0), (-.13 * g, .28, 0), (0, .05, 0), [D, B], B, 'root', (0, 0, -1), .4, ridge=.03)
    m.limb([(0, .165, 0), (0, .2, 0), (0, .36, 0), (0, .4, 0)], [.045, .058, .058, .04], 'root', OR if t in ('jade', 'iron') else D, n=4, rot=.785); return m
@objet(*['shovel_' + t for t in PAL])
def shovel(k):
    t = k[7:]; A, B, C, D = PAL[t]; m = N(5); manche(m, -.44, .12, wraps=(-.05,) if t != 'jade' else (-.05, .02), wc={'wood': BOIS3, 'stone': '#6b4a36', 'iron': VERM, 'jade': OR}[t]); m.limb([(-.11, -.47, 0), (.11, -.47, 0)], [.032, .032], 'root', [[BOIS3, BOIS, BOIS2, BOIS]], n=4, rot=.785)
    w = {'wood': .13, 'stone': .14, 'iron': .155, 'jade': .165}[t]
    lame(m, [(0, .06), (-w, .15), (-w * 1.05, .3), (-w * .55, .43), (0, .5)], [(0, .06), (0, .16), (0, .3), (0, .42), (0, .5)], [(0, .06), (w, .15), (w * 1.05, .3), (w * .55, .43), (0, .5)], .05, A, C)
    m.limb([(0, .04, .0), (0, .2, .02), (0, .3, .04)], [.045, .04, 0], 'root', D if t != 'jade' else OR, n=4, rot=.785)
    m.limb([(0, .04, .0), (0, .2, -.02), (0, .3, -.04)], [.045, .04, 0], 'root', D if t != 'jade' else OR, n=4, rot=.785); return m
@objet(*['sword_' + t for t in PAL])
def sword(k):
    t = k[6:]; A, B, C, D = PAL[t]; m = N(6); g = OR if t in ('iron', 'jade') else D; manche(m, -.47, -.24, .03, wraps=(-.4, -.33), wc={'wood': BOIS3, 'stone': '#6b4a36', 'iron': VERM, 'jade': VERM}[t], end=g)
    w = {'wood': .062, 'stone': .068, 'iron': .07, 'jade': .078}[t]; e = {'wood': .4, 'stone': .43, 'iron': .5, 'jade': .5}[t]
    lame(m, [(0, -.25), (-w, -.22), (-w * .8, .1), (-w * 1.05, e - .17), (0, e)], [(0, -.25), (.0, -.2), (.012, .1), (.0, e - .18), (0, e)], [(0, -.25), (w, -.22), (w * .8, .1), (w * 1.05, e - .17), (0, e)], .028, C, A)
    for s in (1, -1): m.limb([(0, -.225, 0), (s * .12, -.225, 0), (s * .18, -.175, 0)], [(.035, .045), (.024, .036), 0], 'root', [[g, mix(g, '#000000', .2)] * 2], n=4, hint=(0, 0, 1))
    if t == 'jade': m.wad((0, -.222, .05), .025, 'root', VERM, 8, .1); m.wad((0, -.222, -.05), .025, 'root', VERM, 8, .1)
    return m
@objet('hoe_stone', 'hoe_iron')
def hoe(k):
    A, B, C, D = PAL[k[4:]]; m = N(7); manche(m, -.48, .42, wraps=(-.3, -.22) if k == 'hoe_stone' else (-.32, -.24, -.16), wc='#6b4a36' if k == 'hoe_stone' else VERM)
    m.limb([(-.05, .385, 0), (.12, .385, 0), (.2, .35, 0)], [(.045, .05), (.035, .035), (.03, .03)], 'root', [[D, B, D, C]], n=4, hint=(0, 0, 1))
    m._closed([(V(x, y, z), 'root') for x, y, z in ((.15, .4, .05), (.15, .4, -.05), (.25, .36, -.06), (.25, .36, .06), (.3, .12, .11), (.3, .12, -.11), (.27, .13, -.1), (.27, .13, .1))],
              [(0, 1, 2, C), (0, 2, 3, A), (3, 2, 5, A), (3, 5, 4, C), (4, 5, 6, BLANC), (4, 6, 7, BLANC), (7, 6, 1, B), (7, 1, 0, D), (0, 3, 4, B), (0, 4, 7, B), (1, 6, 5, B), (1, 5, 2, D)])
    m.limb([(0, .31, 0), (0, .33, 0), (0, .43, 0), (0, .46, 0)], [.045, .06, .06, .035], 'root', D if k == 'hoe_stone' else OR, n=4, rot=.785); return m

@objet('stick')
def _(): m = N(8); m.limb([(-.02, -.46, 0), (.03, -.1, .015), (-.02, .2, 0), (.03, .46, 0)], [.036, .042, .036, .028], 'root', [[BOIS, BOIS2, BOIS3, BOIS2], [BOIS3, BOIS, BOIS2, BOIS], [BOIS, BOIS3, BOIS2, BOIS]], n=4); m.limb([(.02, .05, 0), (.13, .2, .02)], [.022, .014], 'root', [[BOIS2, BOIS3, BOIS]], n=3); m.kite((.13, .19, .02), (.27, .3, .03), (.03, -.04, 0), ['#7fae5a', '#a5cc78'], '#5f8f44', ridge=.02); return m
def minerai(seed, base, pep, big):
    m = N(seed); m.wad((-.03, -.06, 0), (.33, .27, .25), 'root', base, 24, .16, seed); r = random.Random(seed)
    for i in range(big):
        a = i * 2.4 + .4; d = V(math.cos(a), math.sin(a) * .8, .75 if i % 2 else .35); c = V(-.03, -.06, 0) + V(d.x * .23, d.y * .2, d.z * .2); m.wad(c, r.uniform(.07, .12), 'root', pep, 9, .12, seed + i)
    return m
@objet('iron_raw')
def _(): return minerai(11, ['#8d8078', '#a5978b', '#776b66'], ['#e3cdb8', '#f2e2d2', '#cba98c'], 7)
@objet('gold_raw')
def _(): return minerai(12, ['#8f8272', '#a89884', '#776a5e'], [OR, OR3, OR2], 7)
@objet('graphite')
def _(): m = N(13, jitter=.12); m.wad((0, -.05, 0), (.34, .28, .24), 'root', ['#3a3d48', '#2b2d37', '#565b69', '#454955'], 26, .22, 3); m.wad((.16, .2, .05), (.15, .13, .12), 'root', ['#565b69', '#3a3d48', '#747a8a'], 14, .2, 5); return m
def lingot(A, B, C, D):
    m = N(14); f = lambda y, w, d: [(-w, y, -d), (w, y, -d), (w, y, d), (-w, y, d)]
    def bar(x, y, r):
        M = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(math.radians(r), 4, 'Z') @ Matrix.Rotation(math.radians(22), 4, 'X') @ Matrix.Rotation(math.radians(-24), 4, 'Y'); m.xf = M
        m.loft([f(-.1, .36, .17), f(.08, .29, .11)], 'root', [[B, C, A, D]], .0, .03, D, C, diag=True); m.xf = None
    bar(0, -.13, 0); bar(.02, .11, 7); return m
@objet('iron_ingot')
def _(): return lingot('#c3cdd6', '#98a4b0', '#f1f5f8', '#7f8b98')
@objet('gold_ingot')
def _(): return lingot(OR, OR2, OR3, '#a86e1f')
@objet('jade')
def _(): m = N(15, jitter=.09); m.limb([(0, -.44, 0), (0, -.24, 0), (0, .12, 0), (0, .44, 0)], [0, .23, .27, 0], 'root', [[JADE, JADE2, JADE3], [JADE3, JADE, JADE2, JADE], [BLANC, JADE3, JADE, JADE3]], n=6); m.limb([(.2, -.42, .1), (.24, -.25, .1), (.27, -.02, .08)], [0, .1, 0], 'root', [JADE3, JADE], n=5); return m
@objet('pigment')
def _():
    m = N(16); rg = lambda y, r: [(math.sin(TAU * j / 8) * r, y, math.cos(TAU * j / 8) * r) for j in range(8)]; m.loft([rg(-.34, .2), rg(-.12, .36), rg(-.06, .34)], 'root', [[IVOIRE, BLANC], [BLANC, IVOIRE]], .0, .06, IVOIRE, IVOIRE)
    for i, (x, y, z, c) in enumerate(((-.14, .04, .08, '#e8432f'), (.13, .02, .12, '#2f7fe0'), (.0, .06, -.12, '#f4c22e'), (.02, .22, .03, '#e04a9a'), (.17, .12, -.06, '#36b56a'), (-.15, .15, -.05, '#8a4fd8'))): m.limb([(x * .8, y - .16, z), (x, y, z), (x * 1.3, y + .19, z * 1.1)], [.05, .095, 0], 'root', [[c, mix(c, '#ffffff', .3), mix(c, '#000000', .15)]], n=5)
    return m
@objet('paper')
def _():
    m = N(17)
    for i, (r, z) in enumerate(((-9, -.06), (4, 0))):
        m.xf = Matrix.Translation((.03 * (1 - 2 * i), 0, z)) @ Matrix.Rotation(math.radians(r), 4, 'Z'); m.sheet([(-.29, -.38, .02), (.29, -.38, -.02), (.31, .2, .03), (.13, .4, 0), (-.29, .4, -.03), (0, 0, .045)], [(0, 1, 5), (1, 2, 5), (2, 3, 5), (3, 4, 5), (4, 0, 5)], [BLANC, '#f7efe0', BLANC, '#f3e9d8', '#fbf5e9'], IVOIRE, 'root', (0, 0, 1), .02, IVOIRE)
        m.sheet([(.31, .2, .035), (.13, .4, .01), (.11, .18, .07)], [(0, 1, 2)], '#e2d5bf', '#e2d5bf', 'root', (0, 0, 1), .01)
    for i in range(3): m.sheet([(-.2, .22 - i * .13, .055), (.03 + .05 * (i % 2), .22 - i * .13, .06), (.03 + .05 * (i % 2), .2 - i * .13, .06), (-.2, .2 - i * .13, .055)], [(0, 1, 2), (0, 2, 3)], '#6a6f92', '#6a6f92', 'root', (0, 0, 1), .002)
    m.xf = None; return m
@objet('string')
def _():
    m = N(18)
    for y in (-.3, .3): m.limb([(0, y - .045, 0), (0, y + .045, 0)], [.27, .27], 'root', [[BOIS3, BOIS, BOIS2, BOIS]], n=8)
    m.limb([(0, -.26, 0), (0, -.13, 0), (0, 0, 0), (0, .13, 0), (0, .26, 0)], [.17, .21, .18, .21, .17], 'root', [[VERM, '#e86a55'], [VERM2, VERM], ['#e86a55', VERM], [VERM, VERM2]], n=8); m.limb([(.17, .1, .08), (.34, -.05, .1), (.28, -.28, .12), (.42, -.42, .1)], [.014] * 4, 'root', VERM, n=3); return m
@objet('feather')
def _():
    m = N(19); m.xf = Matrix.Rotation(math.radians(-16), 4, 'Z')
    L = [(0, -.3), (-.12, -.16), (-.16, .1), (-.11, .33), (0, .5)]; S_ = [(0, -.3), (.01, -.14), (.02, .1), (.01, .33), (0, .5)]; R = [(0, -.3), (.1, -.12), (.13, .12), (.09, .34), (0, .5)]
    lame(m, L, S_, R, .03, BLANC, '#dfe3ec'); m.limb([(0, -.5, 0), (.005, -.1, .0), (.01, .3, .0)], [.012, .02, .012], 'root', [OR, OR2, OR3], n=3)
    m.sheet([(-.115, .34, .012), (0, .505, .003), (.095, .345, .012), (.01, .33, .036)], [(0, 1, 3), (1, 2, 3)], [ENCRE, '#3b3556'], ENCRE, 'root', (0, 0, 1), .001); m.sheet([(-.115, .34, -.012), (0, .505, -.003), (.095, .345, -.012), (.01, .33, -.036)], [(0, 1, 3), (1, 2, 3)], [ENCRE, '#3b3556'], ENCRE, 'root', (0, 0, -1), .001); return m
@objet('leather')
def _(): m = N(20); plaque(m, [(-.12, .42), (.12, .42), (.2, .26), (.42, .34), (.36, .1), (.3, -.1), (.42, -.34), (.18, -.26), (0, -.42), (-.18, -.26), (-.42, -.34), (-.3, -.1), (-.36, .1), (-.42, .34), (-.2, .26)], .04, ['#b57a45', '#a06a38', '#c58c55'], ['#7a4c28', '#8f5c30'], .84, c=(0, 0)); return m
@objet('ink_sac')
def _(): m = N(21, jitter=.1); m.limb([(0, -.4, 0), (0, -.27, 0), (0, -.05, 0), (0, .15, 0), (0, .24, 0)], [0, .26, .31, .17, .08], 'root', [['#2a2346', '#1b1630', '#3d3266'], ['#1b1630', '#3d3266', '#2a2346'], ['#4a3d7d', '#2a2346', '#1b1630'], ['#2a2346', '#4a3d7d']], n=7); m.limb([(0, .2, 0), (0, .26, 0)], [.1, .1], 'root', VERM, n=6); m.limb([(0, .25, 0), (0, .42, 0)], [.05, .15], 'root', [['#3d3266', '#6a59a8']], n=6, cap1=.08); m.paste((-.12, 0, 1), (0, 0, -1), .06, '#8f7fd6', 4, stretch=1.7, off=.012); return m
@objet('crumple')
def _(): m = N(22, jitter=.09); m.wad((0, 0, 0), .37, 'root', tache(['#e9e2d2', '#d3c8ca', '#c0b2c2', '#f6f0e4'], [ENCRE, '#332a4e'], [(.8, .5, .5), (-.6, -.7, .4)], .84), 46, .22, 7); m.paste((-.06, .06, 1), (0, 0, -1), .07, ENCRE, 6, off=.02); m.paste((-.06, .06, 1), (0, 0, -1), .042, '!#ff7a12', 5, off=.035); return m
@objet('wheat')
def _():
    m = N(23)
    for i, (x, a) in enumerate(((-.16, -15), (-.05, -5), (.07, 6), (.18, 16))):
        m.xf = Matrix.Translation((0, -.3, (.03, -.03)[i % 2])) @ Matrix.Rotation(math.radians(-a), 4, 'Z'); m.limb([(0, -.18, 0), (0, .42, 0)], [.014, .012], 'root', '#b9a24a', n=3); 
        m.limb([(0, .36, 0), (0, .44, 0), (0, .52, 0), (0, .6, 0), (0, .68, 0), (0, .8, 0)], [.02, .055, .035, .055, .03, 0], 'root', [[OR, OR2], [OR3, OR], [OR, OR2], [OR3, OR], [OR, OR3]], n=4)
    m.xf = None; m.limb([(0, -.27, 0), (0, -.2, 0)], [(.1, .07), (.1, .07)], 'root', VERM, n=5); return m
@objet('seeds')
def _():
    m = N(24)
    for x, y, r, c in ((-.2, -.12, 30, '#c9a95a'), (.05, -.2, -20, '#a98840'), (.24, -.06, 50, '#d9bf78'), (-.06, .1, -50, '#d9bf78'), (.16, .2, 10, '#b89648'), (-.22, .22, -10, '#c9a95a')): m.xf = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(math.radians(r), 4, 'Z'); m.limb([(0, -.14, 0), (0, -.03, 0), (0, .14, 0)], [0, (.075, .06), 0], 'root', [[c, mix(c, '#ffffff', .35), mix(c, '#000000', .2)]], n=5)
    m.xf = None; return m
@objet('berries')
def _():
    m = N(25)
    for i, (x, y, z) in enumerate(((-.17, -.16, 0), (.17, -.13, .02), (.01, -.2, .14), (.02, .04, .0))): m.wad((x, y, z), .165, 'root', ['#c92f4a', '#e0506a', '#a3203a'], 16, .06, i); m.paste((x - .05, y + .05, 1), (0, 0, -1), .03, '#ffc4cf', 4, off=.01)
    m.limb([(0, .1, 0), (.03, .3, 0), (.0, .42, 0)], [.018, .016, .012], 'root', '#6d8f3f', n=3); m.kite((.02, .26, 0), (.32, .36, .06), (-.03, .1, 0), ['#86b559', '#6a9a44'], '#557f36', ridge=.03); m.kite((.02, .28, 0), (-.28, .33, .05), (.02, .09, 0), ['#9cc86d', '#78a850'], '#557f36', ridge=.03); return m
@objet('bread')
def _():
    m = N(26); C1, C2, C3 = '#d08a42', '#b06c2e', '#f0cf96'; m.xf = Matrix.Rotation(math.radians(24), 4, 'Z') @ Matrix.Rotation(math.radians(18), 4, 'X')
    m.limb([(-.46, -.03, 0), (-.34, 0, 0), (-.12, .02, 0), (.12, .02, 0), (.34, 0, 0), (.46, -.03, 0)], [.05, (.15, .15), (.19, .18), (.19, .18), (.15, .15), .05], 'root', [[C1, C2, C3, C3, C2, C1], [C2, C1, C3, C3, C1, C2]], n=6, hint=(0, 1, 0))
    for x in (-.2, 0, .2): m.kite((x - .05, .12, .14), (x + .07, .2, -.1), (.035, -.02, 0), C3, C3, face=(0, 1, .6), ridge=.03)
    m.xf = None; return m
def viande(a, b, os_, g=None):
    m = N(27); plaque(m, [(-.3, .06), (-.2, .28), (.04, .34), (.27, .22), (.34, -.02), (.2, -.24), (-.06, -.3), (-.25, -.16)], .11, a, b, .72); m.paste((.12, .02, 1), (0, 0, -1), .09, os_, 6, off=.012); m.paste((.12, .02, 1), (0, 0, -1), .045, a[0], 6, off=.02)
    m.limb([(-.22, -.1, 0), (-.4, -.27, 0)], [.045, .04], 'root', BLANC, n=5)
    for d in ((-.4, -.32), (-.46, -.25)): m.wad((*d, 0), .055, 'root', [BLANC, IVOIRE], 8, .08)
    for i in range(3 if g else 0): m.sheet([(-.18 + i * .13, .2 - i * .03, .135), (-.13 + i * .13, .22 - i * .03, .135), (-.2 + i * .13, -.12, .14), (-.24 + i * .13, -.14, .135)], [(0, 1, 2), (0, 2, 3)], g, g, 'root', (0, 0, 1), .001)
    return m
@objet('meat_raw')
def _(): return viande(['#e06a6a', '#d25558', '#ea8484'], ['#f6ccc0', '#fbdcd0'], BLANC)
@objet('meat')
def _(): return viande(['#a85a2c', '#8f4822', '#bf7038'], ['#6e3417', '#7d3e1c'], '#f2dcb8', '#5a2a12')
def poisson(A, B, C, E):
    m = N(28); m.xf = Matrix.Rotation(math.radians(20), 4, 'Z')
    m.limb([(-.42, 0, 0), (-.28, .02, 0), (-.05, .03, 0), (.18, .01, 0), (.3, 0, 0)], [0, (.12, .07), (.17, .095), (.09, .05), (.035, .02)], 'root', [[C, B, B, C], [A, C, C, A], [B, C, C, A], [A, B, C, B]], n=4, hint=(0, 1, 0))
    for s in (1, -1): m.kite((.28, 0, 0), (.48, s * .17, 0), (.05, -s * .05, 0), [A, B], A, ridge=.02, th=.02)
    m.kite((-.12, .17, 0), (.12, .24, 0), (.02, .06, 0), [B, A], B, ridge=.015, th=.02); m.kite((-.1, -.02, .09), (.08, -.1, .13), (.02, .05, 0), [B, A], B, ridge=.02)
    for z in (1, -1): m.paste(m.xf @ V(-.29, .035, z), (0, 0, -z), .026, E, 6)
    m.xf = None; return m
@objet('fish_raw')
def _(): return poisson('#7fa6c9', '#5b83ad', '#e6eef4', ENCRE)
@objet('fish')
def _(): m = poisson('#c47a38', '#9c5a26', '#e8b36a', '#3a2010'); m.limb([(-.5, -.18, 0), (.5, .18, 0)], [.014, .014], 'root', BOIS3, n=3); return m
@objet('soup')
def _():
    m = N(29); rg = lambda y, r: [(math.sin(TAU * j / 10) * r, y, math.cos(TAU * j / 10) * r) for j in range(10)]; m.xf = Matrix.Rotation(math.radians(24), 4, 'X') @ Matrix.Translation((0, .02, 0))
    m.loft([rg(-.34, .15), rg(-.28, .16), rg(-.12, .36), rg(.06, .42), rg(.06, .37), rg(-.02, .34)], 'root', [[VERM2], [VERM, VERM2], [VERM, '#e05a45'], [OR], [VERM2]], 0, 0, VERM2, '#d99a4e')
    for x, z, c in ((-.12, .08, '#f5ecd8'), (.1, -.1, '#f5ecd8'), (.13, .12, '#8fbf5f')): m.limb([(x, -.04, z), (x, .06, z), (x, .1, z)], [.05, .1, 0], 'root', [[c], [mix(c, '#b98a5a', .4), c]], n=6)
    m.limb([(-.05, .0, .2), (.42, .36, .02)], [.012, .016], 'root', BOIS3, n=3); m.limb([(.05, .0, .22), (.47, .3, .06)], [.012, .016], 'root', BOIS3, n=3); m.xf = None; return m
@objet('mochi')
def _():
    m = N(30); m.limb([(0, -.5, 0), (0, .46, 0)], [.016, .014], 'root', BOIS3, n=3)
    for y, c in ((-.2, '#9ecb7e'), (.05, '#fdf6ea'), (.3, '#f5a9bd')): m.wad((0, y, 0), (.165, .135, .15), 'root', [c, mix(c, '#ffffff', .4), mix(c, '#a08070', .12)], 20, .05, 3); m.paste((-.05, y + .04, 1), (0, 0, -1), .025, '#ffffff', 4, off=.008)
    return m
def aiguille(A, B, C, fil, lv):
    m = N(31); m.limb([(0, .5, 0), (0, .3, 0), (0, -.12, 0)], [0, .022, .036], 'root', [[A, B, C, B]], n=4)
    # le chas : un losange plié
    for s in (1, -1): m.limb([(0, -.1, 0), (s * .062, -.2, 0), (s * .058, -.3, 0), (0, -.41, 0)], [.03, .024, .024, .026], 'root', [[A, C, B, A]], n=4)
    m.limb([(0, -.4, 0), (0, -.47, 0)], [.03, 0], 'root', A, n=4)
    m.limb([(-.16, -.02, .05), (-.1, -.2, .03), (0, -.25, 0), (.12, -.2, -.03), (.2, -.36, .02), (.14, -.46, .05)], [0, .014, .014, .014, .014, 0], 'root', fil, n=3)
    m.limb([(0, .04, 0), (0, .06, 0), (0, .1, 0), (0, .12, 0)], [.032, .05, .05, .03], 'root', VERM if lv < 2 else OR, n=6)
    if lv >= 1:
        for s in (1, -1): m.kite((s * .02, .08, 0), (s * .2, .2 + .04 * lv, 0), (.0, -.05, .0), [OR3, OR], OR2, ridge=.02, th=.03, edge=OR2 if lv > 1 else None)
    if lv >= 2:
        for s in (1, -1): m.kite((s * .02, .05, 0), (s * .25, .06, 0), (.0, -.045, .0), [VERM, VERM2], OR, ridge=.02, th=.03); m.kite((s * .02, .11, 0), (s * .12, .34, 0), (s * .03, -.03, 0), [BLANC, OR3], OR, ridge=.02, th=.03)
        m.wad((0, .085, .05), .034, 'root', '!#58e8ff', 9, .08); m.wad((0, .085, -.05), .034, 'root', '!#58e8ff', 9, .08)
    return m
@objet('needle')
def _(): return aiguille('#e9eff4', '#b4c0cb', '#8f9dab', VERM, 0)
@objet('needle_gold')
def _(): return aiguille(OR3, OR, OR2, VERM, 1)
@objet('needle_royal')
def _(): return aiguille('#d8c8ff', '#8f74e0', '#6247b8', '!#58e8ff', 2)
@objet('stakes')
def _():
    m = N(32)
    for s in (1, -1):
        m.xf = Matrix.Translation((s * .15, 0, 0)) @ Matrix.Rotation(math.radians(-s * 9), 4, 'Z'); m.limb([(0, -.48, 0), (0, -.32, 0), (0, .4, 0), (0, .47, 0)], [0, .045, .042, .03], 'root', [[BOIS2, BOIS3], [BOIS, BOIS2, BOIS3, BOIS2], OR], n=4)
        m.sheet([(0, .36, .03), (s * .24, .29, .05), (0, .16, .03)], [(0, 1, 2)], VERM, VERM2, 'root', (0, 0, 1), .02, BLANC); m.limb([(0, -.02, 0), (0, .05, 0)], [.055, .055], 'root', VERM, n=4)
    m.xf = None; m.limb([(-.15, .02, .05), (0, -.08, .07), (.15, .02, .05)], [.013] * 3, 'root', VERM, n=3); return m
def avion(A, B, C, tip, L=.5, span=.3):
    """Avion en papier, nez vers +Y local (redressé au besoin)."""
    m = N(33); n = (0, L, 0)
    for s in (1, -1):
        m.sheet([n, (s * span, -L * .82, .055), (s * span * .28, -L * .92, .05), (0, -L * .92, .02), (0, L * .5, .012), (s * span * .62, -L * .12, .05)], [(0, 5, 4), (5, 1, 2), (5, 2, 3), (5, 3, 4)], [A, B, A, C], [C, C, B, B], 'root', (0, 0, 1), .014, C)
        m.sheet([n, (0, -L * .92, .02), (0, -L * .8, -.15)], [(0, 1, 2)], B, C, 'root', (s, 0, 0), .003)
    if tip: m.limb([(0, L + .03, 0), (0, L * .7, 0), (0, L * .45, 0)], [0, (.04, .03), (.03, .02)], 'root', tip, n=4)
    return m
@objet('dart')
def _(): return avion(BLANC, '#f3ead9', VERM, None, .46, .28)
@objet('dart_iron')
def _(): return avion('#dfe6ee', '#c4cfda', '#5a6a80', ['#8b98a7', '#e9eff4'], .45, .28)
def tunique(A, B, C, tr, motif, plates):
    m = N(34); o = [(-.13, .4), (-.06, .33), (.06, .33), (.13, .4), (.32, .34), (.46, .12), (.33, .02), (.27, .12), (.28, -.4), (.0, -.44), (-.28, -.4), (-.27, .12), (-.33, .02), (-.46, .12), (-.32, .34)]
    plaque(m, o, .1, [A, B, A, C], tr, .86, c=(0, .02))
    if plates:
        for y, w in ((.17, .23), (.02, .24), (-.13, .245), (-.28, .25)):
            for s in (1, -1): m.sheet([(0, y + .09, .15), (s * w, y + .07, .1), (s * w, y - .05, .115), (0, y - .1, .165)], [(0, 1, 2), (0, 2, 3)], [A, B] if s > 0 else [C, A], tr if isinstance(tr, str) else tr[0], 'root', (0, 0, 1), .012, tr if isinstance(tr, str) else tr[0])
        for s in (1, -1):
            for i in range(2): m.kite((s * .18, .37 - i * .07, .02), (s * (.5 - i * .02), .16 - i * .08, .02), (.0, .02, .13), [C, B], A, 'root', (s * .4, 1, .3), .55, ridge=.05, edge=tr if isinstance(tr, str) else tr[0], th=.015)
    else:
        m.limb([(-.29, -.12, 0), (.29, -.12, 0)], [(.045, .125)] * 2, 'root', motif, n=4, hint=(0, 1, 0), rot=.785)
        for s in (1, -1): m.sheet([(s * .13, .4, .06), (s * .07, .36, .09), (-s * .05, -.1, .14), (s * .02, -.1, .145)], [(0, 1, 2), (0, 2, 3)], BLANC, BLANC, 'root', (0, 0, 1), .004)
    m.paste((0, .2 if plates else -.12, 2), (0, 0, -1), .06, motif if plates else OR, 4 if plates else 6, off=.02); return m
@objet('armor_kraft')
def _(): return tunique('#c08a50', '#a87340', '#d29f66', ['#7a4c28', '#8f5c30'], VERM, False)
@objet('armor_iron')
def _(): return tunique('#c5cfd8', '#a3afbb', '#e8eef3', '#6c7a8c', VERM, True)
@objet('armor_jade')
def _(): return tunique(JADE, JADE2, JADE3, OR, OR3, True)
@objet('compass')
def _():
    m = N(35); rg = lambda r, z: [(math.sin(TAU * j / 10) * r, math.cos(TAU * j / 10) * r - .03, z) for j in range(10)]
    m.loft([rg(.34, -.07), rg(.39, 0), rg(.34, .07), rg(.29, .07), rg(.28, .035)], 'root', [[OR2], [OR, OR3], [OR3, OR], [OR2]], 0, 0, OR2, BLANC)
    for i in range(4): a = TAU * i / 4; m.kite((math.sin(a) * .16, math.cos(a) * .16 - .03, .04), (math.sin(a) * .27, math.cos(a) * .27 - .03, .04), (math.cos(a) * .025, -math.sin(a) * .025, 0), '#5a6fae', bone='root', ridge=.006)
    m.xf = Matrix.Translation((0, -.03, .055)) @ Matrix.Rotation(math.radians(-32), 4, 'Z')
    for s, c in ((1, (VERM, VERM2)), (-1, ('#4a5478', ENCRE))): m.kite((0, 0, .012), (0, s * .23, 0), (.05, 0, 0), list(c), ridge=.02, t=.15)
    m.xf = None; m.limb([(0, .35, 0), (0, .43, 0)], [.035, .035], 'root', OR2, n=4); m.limb([(-.06, .43, 0), (.0, .49, 0), (.06, .43, 0)], [.016] * 3, 'root', OR, n=3); return m
@objet('sword_dawn')
def _():
    m = N(36); G1, G2, G3 = '!#fff2b8', '!#ffd45e', '!#ff9a3c'; manche(m, -.47, -.25, .03, (VERM, VERM2, VERM, VERM2), (-.42, -.35), OR, OR)
    w = .085; lame(m, [(0, -.24), (-w, -.17), (-w * .7, .02), (-w * 1.15, .22), (0, .5)], [(0, -.24), (0, -.15), (.01, .02), (-.005, .22), (0, .5)], [(0, -.24), (w, -.17), (w * .7, .02), (w * 1.15, .22), (0, .5)], .03, G1, G2)
    lame(m, [(0, -.2), (-.022, -.12), (-.02, .1), (0, .3)], [(0, -.2), (0, -.12), (0, .1), (0, .3)], [(0, -.2), (.022, -.12), (.02, .1), (0, .3)], .04, G3, '!#ffb648')
    for i in range(5):  # soleil levant plié en garde
        a = math.radians(-70 + 35 * i); d = V(math.sin(a), math.cos(a) * .8, 0)
        for z in (1, -1): m.kite(V(0, -.235, .03 * z), V(0, -.235, .02 * z) + d * (.21 if i % 2 == 0 else .16), V(d.y, -d.x, 0) * .042, [OR3, OR], OR2, face=(0, 0, z), ridge=.02, t=.45)
    m.limb([(0, -.27, 0), (0, -.24, 0), (0, -.2, 0)], [.05, .06, .04], 'root', [OR, OR3], n=6); m.wad((0, -.23, .065), .03, 'root', '!#ff5a2a', 9, .06); m.wad((0, -.23, -.065), .03, 'root', '!#ff5a2a', 9, .06); return m
@objet('pick_giant')
def _():
    m = N(37); A, B, C, D = '#5b5f74', '#444860', '#8a8fa6', '#33364a'; manche(m, -.48, .4, .045, (BOIS2, '#6e4524', BOIS, '#6e4524'), (-.36, -.27, -.18, .08), OR, OR)
    for s in (1, -1): m.limb([(0, .32, 0), (s * .2, .33, 0), (s * .36, .26, 0), (s * .47, .06, 0)], [(.1, .12), (.095, .11), (.08, .085), 0], 'root', [[A, B, D, C], [C, A, B, A], [OR, OR2, OR2, OR3]], n=4, hint=(0, 0, 1))
    m.limb([(0, .18, 0), (0, .21, 0), (0, .43, 0), (0, .48, 0)], [.1, .13, .13, .07], 'root', [[D, B], [B, A, C, A], [OR, OR2]], n=4, rot=.785)
    for z in (1, -1): m.paste((0, .32, z), (0, 0, -z), .06, OR, 4, off=.012); m.paste((0, .32, z), (0, 0, -z), .03, '!#ffcf5a', 4, off=.022)
    return m
@objet('cape_crane')
def _():
    m = N(38); n = 7; y = [.36, .0, -.4]; w = [.17, .33, .45]; R = [[V((i - 3) / 3 * w[r], y[r] - (abs(i - 3) * .03 if r == 0 else -abs(i - 3) * .02), (.05 if i % 2 else -.03) + .05 * r - abs(i - 3) * .02) for i in range(n)] for r in range(3)]
    T = [t for r in (0, n) for i in range(n - 1) for t in ((r + i, r + i + 1, r + n + i + 1), (r + i, r + n + i + 1, r + n + i))]; m.sheet(R[0] + R[1] + R[2], T, [BLANC, BLANC, '#e9ebf3', '#e9ebf3'], VERM, 'root', (0, 0, 1), .02, BLANC)
    for i in range(n - 1): a, b = R[2][i], R[2][i + 1]; m.kite(a.lerp(b, .5) + V(0, .1, .02), a.lerp(b, .5) + V(0, -.09, .02), (.065, 0, 0), [ENCRE, '#3f3a5e'], ENCRE, ridge=.02)
    for i in range(5): m.kite((((i - 2) * .11), .14, .05), ((i - 2) * .13, -.1, .09), (.055, 0, 0), ['#f3f4f9', '#dfe3ee'], BLANC, ridge=.025)
    m.limb([(-.19, .33, 0), (0, .38, .03), (.19, .33, 0)], [.04, .05, .04], 'root', [VERM, VERM2], n=4); m.wad((0, .35, .07), .045, 'root', [OR, OR3], 9, .1); return m
@objet('mask_koi')
def _():
    m = N(39); P = [(0, .4, .05), (.2, .34, .02), (.33, .12, -.02), (.26, -.14, .0), (.12, -.32, .04), (0, -.36, .08), (-.12, -.32, .04), (-.26, -.14, 0), (-.33, .12, -.02), (-.2, .34, .02), (0, .1, .17), (0, -.12, .23)]
    T = [(0, 1, 10), (1, 2, 10), (2, 3, 10), (3, 11, 10), (3, 4, 11), (4, 5, 11), (5, 6, 11), (6, 7, 11), (7, 10, 11), (7, 8, 10), (8, 9, 10), (9, 0, 10)]
    m.sheet(P, T, [VERM, OR, OR3, OR, OR3, OR, OR2, OR, OR3, OR, OR3, VERM2], OR2, 'root', (0, 0, 1), .04, OR2)
    for s in (1, -1):
        m.paste((s * .15, .08, 1), (0, 0, -1), .075, BLANC, 6, off=.012); m.paste((s * .14, .08, 1), (0, 0, -1), .042, ENCRE, 6, off=.022)
        m.kite((s * .3, .1, -.02), (s * .5, .24, -.05), (.02, -.09, 0), [VERM, OR3], OR, ridge=.03); m.kite((s * .26, -.1, -.01), (s * .46, -.14, -.05), (.0, -.07, 0), [OR3, VERM], OR, ridge=.03); m.limb([(s * .07, -.26, .13), (s * .22, -.36, .12), (s * .26, -.48, .08)], [.02, .016, 0], 'root', OR3, n=3)
    m.kite((0, .36, .05), (0, .5, -.03), (.09, 0, 0), [VERM, VERM2], OR, ridge=.03); m.paste((0, -.23, 1), (0, 0, -1), .055, VERM2, 6, stretch=.7, off=.02); return m
def sceau(A, B, C, face, glow):
    m = N(40); q = lambda y, w: [(-w, y, -w), (w, y, -w), (w, y, w), (-w, y, w)]
    m.xf = Matrix.Rotation(math.radians(16), 4, 'X') @ Matrix.Rotation(math.radians(-28), 4, 'Y')
    m.loft([q(-.44, .24), q(-.36, .27), q(-.14, .27), q(-.06, .2), q(.02, .1), q(.1, .13)], 'root', [[VERM], [A, B, A, C], [C, B, C, A], [B, A], [OR]], 0, 0, VERM, OR2, diag=True); m.limb([(0, .08, 0), (0, .2, 0), (0, .46, 0)], [.12, .17, 0], 'root', [[A, C, B], [C, A, B, C]], n=6)
    for s in (1, -1): m.kite((s * .08, .22, 0), (s * .36, .4, -.04), (0, .07, .02), [C, A], B, ridge=.03, edge=OR, th=.015)
    for d, o in (((0, 0, -1), (0, -.25, 2)), ((-1, 0, 0), (2, -.25, 0)), ((1, 0, 0), (-2, -.25, 0))): 
        M3 = m.xf.to_3x3(); m.paste(M3 @ V(o), M3 @ V(d), .1, face, 4, .4, off=.012); m.paste(M3 @ V(o), M3 @ V(d), .04, glow, 4, off=.02)
    m.xf = None; return m
@objet('seal_draft')
def _(): return sceau(BLANC, '#dcdad6', '#f1efe9', '#6b7080', '!#58b8ff')
@objet('seal_reverse')
def _(): return sceau('#4a3680', '#33255c', '#6a50ac', '!#c08cff', '!#7dffdc')
@objet('map_velin')
def _():
    m = N(41); m.xf = Matrix.Rotation(math.radians(8), 4, 'Z'); n = 5; T = []; P = []
    for r, y in enumerate((-.27, 0, .27)): P += [((i - 2) * .19, y, .05 if i % 2 else 0) for i in range(n)]
    for r in range(2):
        for i in range(n - 1): a = r * n + i; T += [(a, a + 1, a + n + 1), (a, a + n + 1, a + n)]
    m.sheet(P, T, ['#ecd9ae', '#ecd9ae', '#dfc895', '#dfc895'], '#c9ab72', 'root', (0, 0, 1), .015, '#b8955c')
    for y in (-.29, .29): m.limb([(-.44, y, .02), (.44, y, .02)], [.045, .045], 'root', [['#d9bd84', '#c4a468']], n=6, hint=(0, 1, 0))
    for x in (-.44, .44):
        for y in (-.29, .29): m.limb([(x - .03, y, .02), (x + .03, y, .02)], [.055, .055], 'root', VERM, n=6, hint=(0, 1, 0))
    m.xf = None
    for x, y, r, c in ((-.2, .06, .1, '#7fae8a'), (.1, -.1, .08, '#7fae8a'), (.2, .1, .07, '#5f93b8'), (-.06, -.13, .06, '#5f93b8')): m.paste((x, y, 1), (0, 0, -1), r, c, 5, off=.008)
    m.paste((.2, -.03, 1), (0, 0, -1), .05, VERM, 4, .35, off=.016, rot=.785); return m
@objet('first_pencil')
def _(): m = N(42); m.limb([(0, .5, 0), (0, .41, 0), (0, .24, 0)], [0, .026, .08], 'root', [[ENCRE], ['#eccb95', '#dcb67a']], n=6); m.limb([(0, .24, 0), (0, -.3, 0)], [.08, .08], 'root', [['!#58b8ff', '#2f6fc0', '#3f8fe0']], n=6); m.limb([(0, -.3, 0), (0, -.38, 0)], [.085, .085], 'root', [[OR, OR3, OR2]], n=6); m.limb([(0, -.38, 0), (0, -.46, 0), (0, -.49, 0)], [.08, .075, .04], 'root', [['#f08aa4', '#e06f8f']], n=6); m.limb([(0, .02, 0), (0, .06, 0)], [.086, .086], 'root', OR, n=6); return m
@objet('heart')
def _():
    m = N(43, jitter=.08); E = [(0, -.42), (.24, -.17), (.4, .08), (.38, .27), (.24, .38), (.09, .34), (0, .22), (-.09, .34), (-.24, .38), (-.38, .27), (-.4, .08), (-.24, -.17)]; H = [(0, -.05, .2), (.2, .16, .17), (-.2, .16, .17)]
    C = ['!#ff5a3c', '!#ff8a4a', '!#ffb35c', '!#ff6f3f', '!#ffd27a', '!#ff7a45']; n = 12; pts = [V(x, y, 0) for x, y in E]; T = []
    for z in (1, -1):
        o = len(pts); pts += [V(x, y, zz * z) for x, y, zz in H]
        L = [(0, 1, o), (1, 2, o + 1), (1, o + 1, o), (2, 3, o + 1), (3, 4, o + 1), (4, 5, o + 1), (5, 6, o + 1), (6, o, o + 1), (6, o + 2, o), (6, 7, o + 2), (7, 8, o + 2), (8, 9, o + 2), (9, 10, o + 2), (10, 11, o + 2), (11, o, o + 2), (11, 0, o)]
        T += [(a, b, c, C[i % 6]) if z > 0 else (a, c, b, C[(i + 2) % 6]) for i, (a, b, c) in enumerate(L)]
    m._closed([(p, 'root') for p in pts], T)
    for s in (1, -1): m.kite((s * .18, .02, .16), (s * .48, .26, -.02), (.06, -.12, 0), [BLANC, IVOIRE], OR, ridge=.03, edge=OR, th=.015); m.kite((s * .14, -.12, .15), (s * .4, -.16, .0), (.02, -.08, 0), [IVOIRE, BLANC], OR, ridge=.03, edge=OR, th=.015)
    return m
@objet('guard_core')
def _():
    m = N(44); h = lambda r, k=0: [(math.sin(TAU * i / 6 + k) * r, math.cos(TAU * i / 6 + k) * r) for i in range(6)]; plaque(m, h(.42), .07, [BLANC, IVOIRE], [OR, OR2, OR3], .8)
    for i in range(6):
        a = TAU * i / 6 + TAU / 12; d = V(math.sin(a), math.cos(a), 0)
        for z in (1, -1): m.kite(d * .12 + V(0, 0, .085 * z), d * .32 + V(0, 0, .075 * z), V(d.y, -d.x, 0) * .055, [OR3, OR], OR2, face=(0, 0, z), ridge=.03)
    m.limb([(0, 0, -.16), (0, 0, 0), (0, 0, .16)], [0, .13, 0], 'root', [['!#38f0b0', '!#8affd6', '!#22c890']], n=6, hint=(0, 1, 0)); return m
@objet('pearl')
def _():
    m = N(45); m.wad((0, .04, .05), .2, 'root', ['!#e9f6ff', '!#c9e6fb', '!#f7e6ff', '!#ffffff'], 30, .03, 3)
    for s in (1, -1):
        c = V(0, -.18, -.06); n = 7; A = [math.radians(-78 + 26 * i) for i in range(n)]; P = [c] + [c + V(math.sin(a) * .42, (math.cos(a) * .36 + .02) * (1 if s > 0 else -.35), (.03 if i % 2 else -.03) + (0 if s > 0 else .3 * math.cos(a) + .06)) for i, a in enumerate(A)]
        m.sheet(P, [(0, i + 1, i + 2) for i in range(n - 1)], ['#f3b7c4', '#ffdfe4'], ['#c96f8a', '#dd8fa4'], 'root', (0, .5 if s < 0 else 0, 1), .02, '#fff2ee')
    return m
@objet('night_antler')
def _():
    m = N(46); c = [[OR3, OR, OR2]]; m.limb([(.0, -.46, 0), (-.05, -.2, .03), (.06, .08, 0), (.0, .3, -.03), (.1, .48, .0)], [.075, .055, .045, .035, 0], 'root', c, n=3)
    for a, b, d, r in (((-.04, -.18, .02), (-.28, -.06, .05), (-.32, .14, .02), .038), ((.05, .06, 0), (.28, .14, .04), (.36, .36, .0), .036), ((.02, .22, -.02), (-.18, .3, .02), (-.22, .46, 0), .03)): m.limb([a, b, d], [r, r * .8, 0], 'root', c, n=3)
    m.limb([(0, -.5, 0), (0, -.41, 0)], [.1, .1], 'root', [['#2b3c8c', '#1b2560']], n=6)
    for x, y in ((-.16, .1), (.2, .36), (.18, -.1)): 
        for z in (1, -1): m.xf = Matrix.Translation((x, y, .0)); m.sheet([(0, 0, .02 * z)] + [(math.sin(TAU * i / 8) * (.06 if i % 2 == 0 else .02), math.cos(TAU * i / 8) * (.06 if i % 2 == 0 else .02), 0) for i in range(8)], [(0, i + 1, (i + 1) % 8 + 1) for i in range(8)], '!#fff2b0', None, 'root', (0, 0, z), .001)
    m.xf = None; return m

# ---- à leur taille réelle ----
@objet('hand')
def _():
    m = N(50); P, P2, P3 = '#f6d7b4', '#e6bd94', '#fde6c8'; S, S2 = '#c9402f', '#a83226'
    m.limb([(0, -.01, .5), (0, 0, .06)], [(.115, .1), (.1, .085)], 'root', [[S, S2, mix(S, '#ffffff', .12), S2, S, S2]], n=6, cap0=0); m.limb([(0, 0, .06), (0, 0, .0)], [(.108, .092), (.104, .088)], 'root', [[BLANC, IVOIRE]], n=6, cap1=.02)
    m.limb([(0, 0, .04), (0, 0, -.06), (0, .005, -.16)], [(.06, .05), (.072, .052), (.085, .05)], 'root', [[P, P2, P3, P3, P2, P2]], n=6)
    for i in range(4):  # doigts repliés
        x = (i - 1.5) * .042; l = (.0, .012, .008, -.008)[i]; m.limb([(x, .03, -.14), (x, .035, -.215 - l), (x, -.02, -.235 - l), (x, -.05, -.175)], [(.021, .023), (.021, .024), (.02, .022), (.016, .016)], 'root', [[P, P3, P, P2], [P2, P3, P, P], [P2, P, P2, P]], n=4, rot=.785)
    m.limb([(-.06, .0, -.07), (-.098, .0, -.14), (-.07, -.012, -.21), (-.03, -.02, -.235)], [.032, .03, .025, .012], 'root', [[P3, P, P2, P], [P, P3, P2, P2]], n=4); return m
@objet('boat')
def _():
    m = N(51); A, B, C = '#fbf4e6', '#e9ddc6', '#cfdff0'; Rg = VERM
    # coque : contour extérieur évasé, intérieur visible, poupe et proue relevées
    Z = [-.9, -.62, -.2, .25, .62, .9]; W = [.02, .4, .54, .55, .38, .02]; Y = [.62, .44, .38, .38, .44, .66]; WB = [.0, .22, .3, .3, .18, .0]; YB = [.2, .02, 0, 0, .02, .22]
    sec = [[(WB[i], YB[i], Z[i] * .86), (W[i], Y[i], Z[i]), (W[i] * .9, Y[i] - .015, Z[i] * .97), (WB[i] * .8, YB[i] + .06, Z[i] * .8), (-WB[i] * .8, YB[i] + .06, Z[i] * .8), (-W[i] * .9, Y[i] - .015, Z[i] * .97), (-W[i], Y[i], Z[i]), (-WB[i], YB[i], Z[i] * .86)] for i in range(6)]
    m.loft(sec, 'root', [[A, Rg, C, B, C, Rg, A, B], [B, Rg, C, B, C, Rg, B, B]], 0, 0)
    # la voile du pliage traditionnel, à l'avant
    for s in (1, -1): m.sheet([(0, .92, .3), (s * .27, .1, .14), (0, .1, .7), (0, .1, -.06), (s * .15, .36, .29)], [(0, 1, 4), (1, 2, 4), (2, 0, 4), (0, 3, 1)], [A, B, A, B], A, 'root', (s, .3, .2), .02)
    for s in (1, -1): m.paste((s * 2, .22, .1), (-s, 0, 0), .09, VERM, 6, off=.012); m.paste((s * 2, .22, .1), (-s, 0, 0), .05, BLANC, 4, .45, off=.02)
    m.sheet([(-.31, .2, -.46), (.31, .2, -.46), (.35, .2, -.24), (-.35, .2, -.24)], [(0, 1, 2), (0, 2, 3)], [BOIS3, BOIS], BOIS2, 'root', (0, 1, 0), .03, BOIS2); return m
@objet('glider')
def _():
    m = N(52); A, B, R, R2 = '#fdf6e8', '#efe3cc', VERM, VERM2; n = 7; xs = [0, .24, .5, .78, 1.02, 1.3]
    for s in (1, -1):
        L = [V(s * x, .12 * x + (.05 if i % 2 else 0), .52 - .42 * x - .06 * x * x) for i, x in enumerate(xs)]; T = [V(s * x, .12 * x + (.03 if i % 2 else 0) - .02, -.42 + .1 * x - (.12 if i % 2 else 0) + (.02 * i)) for i, x in enumerate(xs)]; M = [a.lerp(b, .3) for a, b in zip(L, T)]; k = len(xs); tr = []; c = []; d = []
        for i in range(k - 1): tr += [(i, i + 1, k + i + 1), (i, k + i + 1, k + i), (k + i, k + i + 1, 2 * k + i + 1), (k + i, 2 * k + i + 1, 2 * k + i)]; c += [R, R, [A, B][i % 2], [A, B][i % 2]]; d += [R2, R2, [B, A][i % 2], [B, A][i % 2]]
        m.sheet(L + M + T, tr, c, d, 'root', (0, 1, 0), .012, R2)
        m.limb([(0, -.03, .56), (s * .62, .03, .23), (s * 1.3, .13, -.13)], [.018, .015, .01], 'root', [[BOIS3, BOIS, BOIS2]], n=3)
        m.limb([(s * .03, -.03, .1), (s * .24, -.44, .08)], [.013, .013], 'root', [[BOIS3, BOIS, BOIS2]], n=3); m.limb([(s * .6, .06, -.02), (s * .24, -.44, .08)], [.006, .006], 'root', VERM, n=3)
        m.paste((s * .52, -2, -.12), (0, 1, 0), .13, R, 6, off=.012); m.paste((s * .52, -2, -.12), (0, 1, 0), .075, OR, 4, .4, off=.02)
    m.limb([(0, -.03, .58), (0, -.02, -.62)], [.018, .016], 'root', [[BOIS3, BOIS, BOIS2]], n=3); m.limb([(-.27, -.44, .08), (.27, -.44, .08)], [.017, .017], 'root', [[BOIS3, BOIS, BOIS2]], n=4, hint=(0, 1, 0))
    for s in (1, -1): m.limb([(s * .1, -.44, .08), (s * .2, -.44, .08)], [.024, .024], 'root', VERM, n=4, hint=(0, 1, 0))
    m.kite((0, 0, -.4), (0, .02, -.85), (.15, 0, 0), [R, R2], OR, face=(0, 1, 0), ridge=.05, t=.55); return m
@objet('dart_fly')
def _(): m = avion(BLANC, '#f3ead9', VERM, None, .3, .19); m.v = [V(v.x, v.z, v.y) for v in m.v]; m.f = [(a, c, b, k) for a, b, c, k in m.f]; return m
@objet('crane_statue')
def _():
    m = N(53, jitter=.09); G, G2, G3 = OR, OR2, OR3
    m.loft([[(x * .2, .0, z * .2) for x, z in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(x * .17, .07, z * .17) for x, z in ((-1, -1), (1, -1), (1, 1), (-1, 1))]], 'root', [[VERM, VERM2]], 0, 0, VERM2, VERM, diag=True)
    m.limb([(0, .06, 0), (0, .22, 0), (0, .4, 0)], [(.09, .13), (.12, .2), 0], 'root', [[G, G2, G3, G]], n=4)
    m.limb([(0, .2, .1), (0, .5, .33), (0, .68, .4)], [(.05, .075), (.03, .045), 0], 'root', [[G3, G, G2, G]], n=4); m.limb([(0, .67, .375), (0, .665, .43), (0, .57, .56)], [(.02, .02), (.026, .035), 0], 'root', [[G, G3], [VERM, VERM2]], n=4)
    m.limb([(0, .2, -.1), (0, .45, -.33), (0, .72, -.46)], [(.05, .08), (.03, .055), 0], 'root', [[G, G2, G3, G2]], n=4)
    for s in (1, -1): m.sheet([(s * .02, .24, .17), (s * .02, .24, -.17), (s * .22, .5, -.16), (s * .42, .8, -.08), (s * .24, .5, .1), (s * .16, .42, -.01)], [(0, 1, 5), (1, 2, 5), (2, 3, 5), (3, 4, 5), (4, 0, 5)], [G, G2, G3, G, G3], [G2, G, G2, G3, G2], 'root', (0, 1, 0), .02, G3)
    return m

# -- compagnons rangés à plat, objets du bourg et de la Bibliothèque --------------------
@objet('pal_fox')
def _():
    m = N(61); O1, O2, W, K = '#e8702a', '#c24f1c', '#fff4e0', '#3a2430'
    plaque(m, [(-.3, .5), (-.12, .28), (.12, .28), (.3, .5), (.38, .1), (0, -.5), (-.38, .1)], .035, [O1, O2, O1, O2, O1, O1, O2], '#9c3d14', .9)
    for s in (1, -1):
        m.sheet([(s * .3, .06, .05), (s * .04, -.42, .05), (s * .03, .02, .06)], [(0, 1, 2)], W, W, 'root', (0, 0, 1), .01); m.sheet([(s * .28, .42, .05), (s * .15, .27, .05), (s * .31, .22, .05)], [(0, 1, 2)], K, K, 'root', (0, 0, 1), .01)
        m.paste((s * .15, .12, 1), (0, 0, -1), .045, K, 4, stretch=1.4, rot=s * .5, off=.02)
    m.paste((0, -.42, 1), (0, 0, -1), .055, K, 4, off=.02); plaque(m, [(-.2, -.36), (.2, -.36), (.27, -.5), (0, -.56), (-.27, -.5)], .025, ['#2f4a9a', '#3f5fb8'], '#22356f', .8, z=-.05); return m
@objet('pal_turtle')
def _():
    m = N(62); G, D, L, C, Y = '#4f9468', '#2f6650', '#7cb87c', '#f4e3bd', '#e2ae45'
    for a, r in ((.8, .5), (2.35, .46), (3.95, .46), (5.5, .5)): m.kite((math.cos(a) * .22, math.sin(a) * .22, 0), (math.cos(a) * r, math.sin(a) * r, 0), (.09, 0, 0) if abs(math.sin(a)) > .8 else (.05, .08, 0), [L, G], D, face=(0, 0, 1), ridge=.02, th=.02)
    m.kite((0, .3, 0), (0, .54, 0), (.085, 0, 0), [L, G], D, face=(0, 0, 1), t=.6, ridge=.04, th=.02)
    H = lambda r, o=0: [(math.sin(TAU * i / 6 + o) * r, math.cos(TAU * i / 6 + o) * r) for i in range(6)]
    plaque(m, H(.38), .06, [G, D, L], C, .84); plaque(m, H(.17), .1, [Y, mix(Y, C, .3)], D, .8); return m
@objet('pal_deer')
def _():
    m = N(63); W, F, A, K = '#fbf3e0', '#e4d6b8', '#d8a63a', '#3a3355'
    plaque(m, [(-.16, .14), (.16, .14), (.12, -.16), (.06, -.46), (-.06, -.46), (-.12, -.16)], .04, [W, F, W, F, W, F], '#b9a67e', .86)
    for s in (1, -1):
        m.kite((s * .13, .1, 0), (s * .42, .02, 0), (0, .07, 0), [W, F], F, face=(0, 0, 1), ridge=.03, th=.015)
        m.limb([(s * .07, .12, 0), (s * .2, .28, 0), (s * .3, .5, 0)], [.03, .026, 0], 'root', [[A, OR3, A]], n=4); m.limb([(s * .17, .24, 0), (s * .1, .46, 0)], [.022, 0], 'root', A, n=4); m.limb([(s * .24, .36, 0), (s * .42, .42, 0)], [.02, 0], 'root', A, n=4)
        m.paste((s * .075, -.02, 1), (0, 0, -1), .035, K, 6, off=.02)
    m.paste((0, -.4, 1), (0, 0, -1), .05, K, 4, off=.02); m.paste((0, .06, 1), (0, 0, -1), .05, VERM, 4, off=.02); return m
@objet('pal_crane')
def _():
    m = N(64); W, C, K, R = '#fffcf2', '#dcd8e4', '#2a2f63', VERM
    m.sheet([(-.02, -.1, .03), (-.5, .34, 0), (-.2, -.28, 0), (.1, -.3, 0)], [(0, 1, 2), (0, 2, 3)], [W, C], C, face=(0, 0, 1), th=.03, edge=K); m.sheet([(.0, -.1, .03), (.34, .42, 0), (.24, -.2, 0), (.1, -.3, 0)], [(0, 1, 2), (0, 2, 3)], [C, W], C, face=(0, 0, 1), th=.03, edge=K)
    m.kite((-.1, -.24, .03), (-.46, -.4, 0), (0, .07, 0), [K, '#5a78c4'], K, face=(0, 0, 1), ridge=.03, th=.02)
    m.limb([(.12, -.2, .03), (.34, .02, .03), (.42, .26, .03), (.38, .38, .03)], [.075, .05, .04, .035], 'root', [[W, C]], n=4); m.limb([(.38, .36, .03), (.42, .44, .03), (.52, .38, .03)], [.04, .05, 0], 'root', [[R, W], [OR, OR2]], n=4); plaque(m, [(-.08, -.05), (.12, -.05), (.14, -.2), (-.1, -.2)], .05, [R, VERM2], OR, .7, z=.02); return m
@objet('sky_lantern')
def _():
    m = N(65); H = lambda y, r: [(math.sin(TAU * i / 8) * r, y, math.cos(TAU * i / 8) * r) for i in range(8)]
    m.loft([H(.46, .12), H(.36, .27), H(.05, .33), H(-.26, .26), H(-.34, .2)], 'root', [['!#ffb655', '!#ffcf7a'], ['!#ff9d3f', '!#ffb85c'], ['!#ffc46a', '!#ffdc96'], ['!#ffe3a0', '!#ffd27a']], cap0=.02, cc0='!#ffc46a', cc1='!#fff0c0'); m.loft([H(-.33, .215), H(-.38, .215)], 'root', VERM, cap0=None, cap1=None); m.limb([(0, -.36, 0), (0, -.5, 0)], [.02, 0], 'root', OR, n=4); return m
@objet('seal_library')
def _():
    m = N(66); plaque(m, [(-.16, .5), (.16, .5), (.16, -.44), (0, -.28), (-.16, -.44)], .03, [VERM, '#dd5a42', VERM, VERM2, '#dd5a42'], OR, .84); plaque(m, [(0, .36), (.1, .24), (0, .12), (-.1, .24)], .05, [OR, OR3, OR2, OR], '#a86e1f', .7)
    for y in (.02, -.08, -.18): m.sheet([(-.09, y + .015, .05), (.09, y + .015, .05), (.09, y - .015, .05), (-.09, y - .015, .05)], [(0, 1, 2), (0, 2, 3)], '!#ffd98a', None, face=(0, 0, 1), th=.01)
    m.limb([(0, .48, 0), (.04, .6, .02), (.12, .5, .04), (.15, .34, .05)], [.014, .014, .014, .03], 'root', [[INK_FIL, OR]], n=4); return m
@objet('gold_leaf')
def _(): m = N(67, jitter=.1); m.sheet([(-.4, -.3, 0), (.1, -.42, .06), (.42, -.1, 0), (.3, .36, .07), (-.12, .42, 0), (-.44, .1, .06), (0, 0, -.03)], [(i, (i + 1) % 6, 6) for i in range(6)], [OR, OR3, OR2, OR3, OR, '#ffd45e'], OR2, face=(0, 0, 1), th=.02); return m
@objet('letter')
def _():
    m = N(68); G1, G2, G3 = '#8f98a8', '#6d7686', '#c3cad6'; m.loft([[(-.24, -.42, -.16), (.24, -.42, -.16), (.24, -.42, .16), (-.24, -.42, .16)], [(-.24, .2, -.16), (.24, .2, -.16), (.24, .2, .16), (-.24, .2, .16)]], 'root', [[G1, G2, G3, G2]])
    E = [(-.15, .2), (0, .5), (.15, .2)]; m.limb([(-.16, .2, 0), (0, .48, 0), (.16, .2, 0)], [.05, .055, .05], 'root', G3, n=4); m.limb([(-.1, .3, 0), (.1, .3, 0)], [.035, .035], 'root', G1, n=4); m.limb([(-.25, -.3, .0), (.25, -.3, .0)], [.18, .18], 'root', G2, n=4); return m
@objet('binder_thread')
def _():
    m = N(69); m.limb([(0, -.4, 0), (0, -.32, 0), (0, -.3, 0), (0, .3, 0), (0, .32, 0), (0, .4, 0)], [.24, .24, .1, .1, .24, .24], 'root', [[BOIS, BOIS3], [BOIS2], [BOIS2], [BOIS2], [BOIS, BOIS3]], n=8)
    for i in range(7): y = -.25 + i * .083; m.limb([(0, y - .04, 0), (0, y, 0), (0, y + .04, 0)], [.17, .2, .17], 'root', [['!#ff5a4a', '!#e03a34'], ['!#e03a34', '!#ff7a5c']], n=8, cap0=None, cap1=None)
    m.limb([(.19, .2, .05), (.36, .04, .1), (.3, -.24, .1), (.42, -.44, .06)], [.014, .014, .014, 0], 'root', '!#ff5a4a', n=3); return m
@objet('fan_storm')
def _():
    m = N(70); n = 9
    for i in range(n):
        a0, a1 = [math.radians(lerp(-68, 68, k / n)) for k in (i, i + 1)]; am = (a0 + a1) / 2; P = lambda a, r, z: (math.sin(a) * r, math.cos(a) * r - .42, z); c = ['#2f4a9a', '#3f5fb8', '#5a78c4'][i % 3]
        m.sheet([P(a0, .36, 0), P(am, .36, .03), P(a1, .36, 0), P(a1, .92, 0), P(am, .95, .045), P(a0, .92, 0)], [(0, 1, 4), (0, 4, 5), (1, 2, 3), (1, 3, 4)], [c, c, mix(c, '#ffffff', .14), mix(c, '#ffffff', .14)], '#22356f', face=(0, 0, 1), th=.012)
        m.limb([P(a0, .04, 0), P(a0, .94, 0)], [.016, .01], 'root', OR, n=4)
    m.limb([P(math.radians(68), .04, 0), P(math.radians(68), .94, 0)], [.018, .012], 'root', OR, n=4); m.wad((0, -.42, 0), .06, 'root', [VERM, VERM2], n=10, rough=.05)
    m.paste((0, .26, 1), (0, 0, -1), .12, '!#fff6cf', 5, .5, off=.03); m.limb([(0, -.46, 0), (.03, -.6, .02), (-.02, -.74, 0)], [.02, .02, 0], 'root', VERM, n=4); return m
INK_FIL = '#fff6da'

# -- Entracte : le Théâtre d'Ombres, la pêche ----------------------------------
NUIT, NUIT2, NUIT3 = '#1d1830', '#2a2242', '#3a2f58'
@objet('theatre_ticket')
def _():
    m = N(81); den = [(x, y) for i in range(7) for x, y in ((-.46 + (.03 if i % 2 else 0), -.22 + i * .0733),)] ; out = [(-.46 + (.035 if i % 2 else 0), .22 - i * .0733) for i in range(7)] + [(.46 - (.035 if i % 2 else 0), -.22 + i * .0733) for i in range(7)]
    plaque(m, out, .022, ['#c8343f', '#b52c38'], '#fff4d8', .93); 
    for z in (1, -1):
        m.sheet([(-.3, -.13, z * .032), (.17, -.13, z * .032), (.17, .13, z * .032), (-.3, .13, z * .032)], [(0, 1, 2), (0, 2, 3)], ['#fff4d8'], '#fff4d8', face=(0, 0, z), th=.004); m.paste((z * -.07, 0, z), (0, 0, -z), .1, NUIT, 5, .45, off=.008)
        for y in (-.12, -.04, .04, .12): m.paste((.27, y, z), (0, 0, -z), .018, '#fff4d8', 5, off=.006)
    return m
@objet('lantern_show')
def _():
    m = N(82); r6 = lambda y, r, n=6: [(math.sin(TAU * j / n) * r, y, math.cos(TAU * j / n) * r) for j in range(n)]
    m.loft([r6(-.46, .2), r6(-.4, .26), r6(-.36, .22)], 'root', [[OR, OR2], [OR3, OR]], 0, 0, OR2, OR); m.loft([r6(-.36, .15), r6(-.1, .19), r6(.12, .15)], 'root', [['!#fff2c8', '!#ffe0a0'], ['!#ffe0a0', '!#fff2c8']])
    for i in range(6):  # lames de carton ajourées
        a = TAU * i / 6; d = V(math.sin(a), 0, math.cos(a)); m.limb([d * .215 + V(0, -.37, 0), d * .25 + V(0, -.1, 0), d * .2 + V(0, .14, 0)], [.022, .024, .02], 'root', [[NUIT3, NUIT]], n=4)
    for i, (out, c) in enumerate((([(-.05, -.09), (.05, -.09), (.035, .0), (.06, .05), (0, .11), (-.06, .05), (-.035, .0)], NUIT), ([(-.08, 0), (0, -.06), (.08, 0), (.03, .01), (0, .08), (-.03, .01)], NUIT), ([(-.07, -.08), (.07, -.08), (.0, .1)], NUIT))):
        a = TAU * (i * 2) / 6 + TAU / 12; R_ = Matrix.Rotation(a, 4, 'Y'); m.sheet([R_ @ V(x, y - .1, .192) for x, y in out], [(0, k, k + 1) for k in range(1, len(out) - 1)], [c], c, face=R_ @ V(0, 0, 1), th=.008)
    m.loft([r6(.12, .24), r6(.16, .26), r6(.26, .13), r6(.32, .05)], 'root', [[OR, OR3], ['#c8343f', '#9c2430'], [OR2, OR]], 0, 0, OR2, OR); m.limb([(-.1, .24, 0), (-.13, .38, 0), (0, .5, 0), (.13, .38, 0), (.1, .24, 0)], [.016] * 5, 'root', OR, n=4, hint=(0, 0, 1)); return m
@objet('sequin')
def _():
    m = N(83, jitter=.12); n = 12; plaque(m, [(math.sin(TAU * i / n) * .4, math.cos(TAU * i / n) * .4) for i in range(n)], .05, [OR3, OR, '#ffd05a', OR2], OR2, .62)
    for z in (1, -1): m.paste((0, 0, z), (0, 0, -z), .05, NUIT, 8, off=.01)
    for x, y in ((-.16, .2), (.2, -.12)): m.paste((x, y, 1), (0, 0, -1), .05, '!#fffbe8', 4, .3, off=.02)
    return m
@objet('replique')
def _():
    m = N(84); L, R_ = -.3, .3; P = [(L, .42, .0), (R_, .42, .0), (L, .14, .05), (R_, .14, .05), (L, -.14, 0), (R_, -.14, 0), (L, -.42, .06), (R_, -.42, .06)]
    m.sheet([V(*p) for p in P], [t for i in (0, 2, 4) for t in ((i, i + 2, i + 3), (i, i + 3, i + 1))], ['#fff6e0', '#f4e6c6'], '#e8d6b0', th=.014, edge='#c9a45e')
    for i in range(7): y = .33 - i * .1; m.sheet([(-.2 + .08 * (i % 3 == 0), y + .014, .062), (.2 - .1 * (i % 2), y + .014, .062), (.2 - .1 * (i % 2), y - .014, .062), (-.2 + .08 * (i % 3 == 0), y - .014, .062)], [(0, 1, 2), (0, 2, 3)], [NUIT2 if i != 3 else '#c8343f'], NUIT2, th=.004)
    for y in (.44, -.44): m.limb([(L - .05, y, .02), (R_ + .05, y, .02)], [.034, .034], 'root', [[OR, OR2, OR3, OR2]], n=6)
    m.limb([(.2, .42, .05), (.26, .16, .1), (.22, -.06, .09)], [.02, .018, 0], 'root', '#c8343f', n=3); return m
@objet('pal_shadow')
def _():
    m = N(85); m.limb([(0, -.46, 0), (0, -.3, 0), (0, .02, 0), (0, .2, 0), (0, .46, 0)], [0, (.2, .1), (.26, .13), (.15, .09), 0], 'root', [[NUIT, NUIT2], [NUIT2, NUIT3], [NUIT, NUIT2], [NUIT3, NUIT]], n=6)
    for s in (1, -1): m.sheet([(s * .03, .06, .15), (s * .13, .11, .115), (s * .11, .03, .125), (s * .05, .01, .148)], [(0, 1, 2), (0, 2, 3)], ['!#fff4d0'], '!#fff4d0', th=.004); m.kite((s * .1, .0, 0), (s * .4, .2, -.04), (.02, -.09, .05), [NUIT3, NUIT2], '#7f1f2e', ridge=.04)
    m.limb([(-.18, -.22, .03), (0, -.17, .15), (.18, -.22, .03)], [.02, .024, .02], 'root', OR, n=4); m.wad((0, -.18, .16), .045, 'root', [OR, OR3], 8, .05, 2); return m
def canne(fil=True):
    m = N(86); m.limb([(-.02, -.5, 0), (0, -.2, 0), (.02, .2, 0), (.1, .62, 0), (.26, .96, 0)], [.036, .034, .026, .018, .008], 'root', [[BOIS, BOIS2, BOIS3, BOIS2], [BOIS3, BOIS, BOIS2, BOIS], [BOIS, BOIS2, BOIS3, BOIS2], [BOIS3, BOIS, BOIS2, BOIS]], n=5)
    for y in (-.42, -.34, -.26): m.limb([(-.016 + (y + .5) * .05, y, 0), (-.014 + (y + .5) * .05, y + .05, 0)], [.045, .045], 'root', VERM, n=5)
    for a, b, r in (((.004, .0, 0), (.006, .03, 0), .036), ((.02, .22, 0), (.024, .25, 0), .032), ((.09, .58, 0), (.098, .61, 0), .024)): m.limb([a, b], [r, r], 'root', OR, n=5)
    m.limb([(-.02, -.12, .05), (-.02, -.12, .13)], [.075, .075], 'root', [[OR, OR2]], n=8); m.limb([(-.02, -.12, .13), (-.02, -.04, .17)], [.012, .02], 'root', VERM, n=4); m.limb([(-.02, -.05, .09), (.05, .58, .03), (.262, .96, 0)], [.004] * 3, 'root', BLANC, n=3)
    if not fil: return m
    m.limb([(.262, .96, 0), (.3, .6, .02), (.3, .2, .02)], [.004] * 3, 'root', BLANC, n=3); m.wad((.3, .18, .02), (.036, .05, .036), 'root', [VERM, BLANC], 10, .05, 4); return m
@objet('rod')
def _(): return canne()
@objet('rod_cast')
def _(): return canne(False)
def prise(forme, A, B, C, E=ENCRE, corps=None, aile=None, motif=None, haut=.17, long=.42, queue=.17, ep=.09):
    """Un poisson plié : corps en losange, queue en deux volets, nageoires, puis son motif."""
    m = N(28 + len(forme)); m.xf = Matrix.Rotation(math.radians(20), 4, 'Z'); D = corps or [C, B, B, C]
    m.limb([(-long, 0, 0), (-long * .66, .02, 0), (-long * .1, .03, 0), (long * .45, .01, 0), (long * .72, 0, 0)], [0, (haut * .7, ep * .75), (haut, ep), (haut * .55, ep * .55), (.035, .02)], 'root', [D, [A, C, C, A], [B, C, C, A], [A, B, C, B]], n=6 if haut > .2 else 4, hint=(0, 1, 0))
    F = aile or A
    for s in (1, -1): m.kite((long * .68, 0, 0), (long * .68 + .2, s * queue, 0), (.05, -s * .05, 0), [F, B], F, ridge=.02, th=.02)
    m.kite((-long * .3, haut * .95, 0), (long * .3, haut * 1.4, 0), (.02, .06, 0), [B, F], B, ridge=.015, th=.02); m.kite((-long * .24, -.02, ep), (long * .2, -haut * .6, ep * 1.5), (.02, .05, 0), [B, F], B, ridge=.02)
    for z in (1, -1):
        m.paste(m.xf @ V(-long * .69, .035, z), (0, 0, -z), .034, BLANC, 6, off=.008); m.paste(m.xf @ V(-long * .69, .035, z), (0, 0, -z), .02, E, 6, off=.014)
        if motif: motif(m, z)
    m.xf = None; return m
def points(col, L, r=.026, n=5, inner=1., st=1.): return lambda m, z: [m.paste(m.xf @ V(x, y, z), (0, 0, -z), r, col, n, inner, off=.007, stretch=st) for x, y in L]
def bandes(col, X, h=.12, w=.022):
    def f(m, z):
        for x in X:
            for y in (-h * .55, 0, h * .55): m.paste(m.xf @ V(x, y + .02, z), (0, 0, -z), w, col, 4, off=.007, stretch=1.6)
    return f
@objet('fish_gardon')
def _(): return prise('gardon', '#8fb3d9', '#6a92c4', '#eef3f8', motif=points('#4a6fb0', [(x, y) for x in (-.14, -.04, .06) for y in (-.05, .03, .1)], .015, 4), aile='#d0432f')
@objet('fish_carpe')
def _(): return prise('carpe', '#fff6e4', '#f0dfc0', '#fffdf6', motif=points(VERM, [(-.12, .1), (.04, .06), (.16, .03)], .055, 7), aile='#f6e6c8', haut=.2, ep=.11)
@objet('fish_truite')
def _(): return prise('truite', '#a9bfa4', '#7f9c80', '#f0e6cf', motif=points('#33506e', [(-.16, .08), (-.1, .02), (-.04, .11), (.02, .04), (.08, .09), (.13, .0), (.18, .05)], .017, 6), haut=.14, long=.46)
@objet('fish_perche')
def _(): return prise('perche', '#c9c46a', '#9aa04a', '#f4efc8', motif=bandes('#4c5a30', (-.16, -.06, .04, .14)), aile='#e07a3a')
@objet('fish_petale')
def _(): return prise('petale', '#f7b9cb', '#ee94b0', '#ffe9ef', motif=points('#ffffff', [(-.06, .04)], .07, 5, .45), aile='#ffd3de', haut=.2, long=.34, queue=.22)
@objet('fish_silure')
def _():
    m = prise('silure', '#2b2f52', '#1f2240', '#4a4f7c', corps=['#3a3f68', '#1f2240', '#1f2240', '#3a3f68'], E='#14142a', haut=.13, long=.48, ep=.12, aile='#3a3f68')
    for s in (1, -1): m.limb([(-.44, -.16, s * .03), (-.4, -.32, s * .1), (-.28, -.42, s * .12)], [.012, .01, 0], 'root', '#8a90c0', n=3); m.limb([(-.44, -.14, s * .03), (-.56, -.1, s * .1), (-.6, .04, s * .12)], [.012, .01, 0], 'root', '#8a90c0', n=3)
    return m
@objet('fish_feuille')
def _():
    m = prise('feuille', '#d9782e', '#b8541f', '#f0b04a', aile='#8c3a1c', haut=.22, long=.36, ep=.06, motif=lambda m, z: [m.paste(m.xf @ V(x, .03 + s * .06, z), (0, 0, -z), .02, '#7a2f16', 4, off=.007, stretch=.4, rot=s * .8) for x in (-.12, -.02, .08) for s in (1, -1)]); m.limb([(-.33, -.12, 0), (-.46, -.17, 0)], [.014, .01], 'root', '#7a2f16', n=3); return m
@objet('fish_sardine')
def _():
    m = N(41); m.xf = Matrix.Rotation(math.radians(20), 4, 'Z'); n = 9
    P = [(-.42, 0, 0)]; up = [(-.32 + i * .075, (.13 if i % 2 else .09) * (1 - abs(i - 3) * .1), .045 if i % 2 else .015) for i in range(n)]
    for z in (1, -1):
        A = [V(x, y, z * w) for x, y, w in up] + [V(x, -y * .8, z * w) for x, y, w in up]; T = [t for i in range(n - 1) for t in ((i, i + 1, n + i + 1), (i, n + i + 1, n + i))]; m._add([(p, 'root') for p in A], [(a, b, c, ['#a9c3dd', '#dfeaf4', '#7f9fc4'][(k // 2) % 3]) for k, (a, b, c) in enumerate(T)], z > 0)
    m.limb([(-.45, .0, 0), (-.31, .01, 0)], [0, (.075, .04)], 'root', [['#7f9fc4', '#dfeaf4']], n=4, hint=(0, 1, 0))
    for s in (1, -1): m.kite((.26, 0, 0), (.46, s * .16, 0), (.05, -s * .05, 0), ['#7f9fc4', '#a9c3dd'], '#7f9fc4', ridge=.02, th=.02)
    for z in (1, -1): m.paste(m.xf @ V(-.35, .015, z), (0, 0, -z), .02, ENCRE, 6, off=.008)
    m.xf = None; return m
@objet('fish_dorade')
def _(): return prise('dorade', OR, OR2, OR3, motif=points('!#fff0a8', [(-.1, .09), (.02, .02), (.1, .09), (-.02, .13)], .03, 4, .4), aile='#ffcf5a', haut=.24, long=.38)
@objet('fish_thon')
def _():
    m = prise('thon', '#b98552', '#8f6238', '#e0b987', motif=points('#6b4526', [(-.05, .06)], .05, 4), aile='#6b4526', haut=.2, long=.5, queue=.24, ep=.13); m.limb([(-.12, -.24, 0), (-.18, .0, .135), (-.2, .17, 0), (-.16, .0, -.135), (-.12, -.24, 0)], [.012] * 5, 'root', '#f2e6cf', n=3); return m
@objet('fish_lune')
def _():
    m = N(44, jitter=.09); m.wad((0, 0, 0), (.36, .36, .1), 'root', ['#e6ebff', '#cdd6f6', '#f8f9ff', '#b8c3ea'], 34, .05, 6)
    for s in (1, -1): m.kite((.08, s * .3, 0), (.2, s * .56, 0), (.07, 0, 0), ['#b8c3ea', '#8e9bd0'], '#8e9bd0', ridge=.02, th=.02)
    m.kite((.3, 0, 0), (.5, 0, 0), (0, .2, 0), ['#b8c3ea', '#cdd6f6'], '#8e9bd0', ridge=.02, th=.02)
    for z in (1, -1):
        m.paste((-.2, .06, z), (0, 0, -z), .05, ENCRE, 7, off=.01); m.paste((-.21, .075, z), (0, 0, -z), .018, BLANC, 5, off=.018)
        for x, y, r in ((.05, .14, .05), (.13, -.08, .07), (-.03, -.18, .04)): m.paste((x, y, z), (0, 0, -z), r, '#aab6e2', 7, off=.007)
    return m
@objet('fish_luciole')
def _():
    m = prise('luciole', '#3a4f78', '#28395c', '#6f8cc0', corps=['#6f8cc0', '#28395c', '#28395c', '#6f8cc0'], aile='#8fd0ff', haut=.19, long=.36, motif=points('!#9fe8ff', [(-.02, -.04), (.06, -.02), (.13, .0)], .018, 5)); m.limb([(-.18, .06, 0), (-.3, .3, 0), (-.48, .3, 0), (-.5, .18, 0)], [.014, .012, .01, .008], 'root', '#6f8cc0', n=3); m.wad((-.5, .13, 0), .06, 'root', ['!#fff2a8', '!#ffe070'], 10, .08, 3); return m
@objet('fish_aiguille')
def _():
    m = N(46); m.xf = Matrix.Rotation(math.radians(38), 4, 'Z'); m.limb([(-.66, 0, 0), (-.3, 0, 0), (.0, .01, 0), (.3, 0, 0), (.48, 0, 0)], [0, (.045, .035), (.075, .05), (.06, .04), (.02, .015)], 'root', [['#dfe7ee', '#b9c6d2'], ['#cfe0d8', '#8fb0a6', '#f4f8f8', '#8fb0a6'], ['#8fb0a6', '#cfe0d8', '#f4f8f8', '#cfe0d8']], n=4, hint=(0, 1, 0))
    for s in (1, -1): m.kite((.46, 0, 0), (.62, s * .12, 0), (.03, -s * .03, 0), ['#8fb0a6', '#cfe0d8'], '#8fb0a6', ridge=.015, th=.016)
    m.kite((.14, .05, 0), (.34, .14, 0), (.03, .04, 0), ['#8fb0a6', '#cfe0d8'], '#8fb0a6', ridge=.012, th=.016); m.limb([(.5, 0, 0), (.6, -.12, .02), (.5, -.26, 0), (.64, -.4, .02)], [.007] * 4, 'root', VERM, n=3)
    for z in (1, -1): m.paste(m.xf @ V(-.27, .012, z), (0, 0, -z), .018, ENCRE, 6, off=.008)
    m.xf = None; return m
@objet('fish_dragon')
def _():
    m = prise('dragon', '#d0432f', '#9c2c24', OR3, corps=[OR3, '#d0432f', '#d0432f', OR3], aile=OR, haut=.2, long=.5, queue=.3, ep=.12, motif=points(OR, [(-.12, .1), (-.02, .04), (.08, .1), (.16, .03), (-.04, .14)], .034, 6, .7))
    for s in (1, -1): m.limb([(-.46, -.13, s * .03), (-.62, -.22, s * .09), (-.56, -.38, s * .1)], [.014, .012, 0], 'root', OR, n=3); m.limb([(-.28, .02, s * .05), (-.3, .2, s * .1), (-.16, .32, s * .12)], [.022, .016, 0], 'root', OR3, n=4)
    for i in range(4): m.kite((-.14 + i * .11, .1 + i * .035, 0), (-.06 + i * .11, .27 + i * .02, 0), (.04, .01, 0), [OR, '#d0432f'], OR2, ridge=.015, th=.02)
    return m
@objet('fish_stew')
def _():
    m = N(47); rg = lambda y, r: [(math.sin(TAU * j / 10) * r, y, math.cos(TAU * j / 10) * r) for j in range(10)]; m.xf = Matrix.Rotation(math.radians(24), 4, 'X') @ Matrix.Translation((0, .02, 0))
    m.loft([rg(-.34, .15), rg(-.28, .16), rg(-.12, .36), rg(.06, .42), rg(.06, .37), rg(-.02, .34)], 'root', [['#22356f'], ['#2f4a9a', '#22356f'], ['#2f4a9a', '#3f5fb8'], [BLANC], ['#22356f']], 0, 0, '#22356f', '#e08a3a')
    for a, c in ((.4, '#d0432f'), (2.4, '#8fb3d9'), (4.4, OR)): x, z = math.sin(a) * .17, math.cos(a) * .17; m.kite((x, -.02, z), (x * 1.2, .22, z * .8), (.075, 0, .03), [c, mix(c, '#ffffff', .3)], c, ridge=.03, th=.014)
    for x, z in ((.05, .05), (-.12, .1), (.1, -.13)): m.wad((x, .0, z), .035, 'root', ['#6fae5a', '#8fcf74'], 7, .1, 3)
    m.xf = None; return m
@objet('relic_boot')
def _():
    m = N(48, jitter=.08); K, K2, K3 = '#a8794a', '#8a5f38', '#c79a68'; r = lambda y, a, b, z: [(math.cos(TAU * j / 8) * a + z, y, math.sin(TAU * j / 8) * b) for j in range(8)]
    m.loft([r(-.36, .15, .13, -.1), r(-.1, .14, .12, -.1), r(.2, .16, .13, -.1), r(.36, .19, .15, -.1), r(.36, .15, .11, -.1), r(.26, .13, .1, -.1)], 'root', [[K, K2, K3], [K2, K], [K3, K, K2], [K3], [K2]], 0, 0, K2, '#4a3220')
    m.loft([[(-.24, -.4, -.12), (.2, -.4, -.12), (.4, -.4, 0), (.2, -.4, .12), (-.24, -.4, .12)], [(-.24, -.3, -.12), (.18, -.24, -.12), (.38, -.3, 0), (.18, -.24, .12), (-.24, -.3, .12)], [(-.2, -.12, -.09), (.05, -.14, -.08), (.12, -.16, 0), (.05, -.14, .08), (-.2, -.12, .09)]], 'root', [[K2, '#6e4a2a'], [K, K3, K, K2]]); m.limb([(.14, -.26, .13), (.0, -.12, .13), (.02, .04, .13)], [.012, .012, .0], 'root', BLANC, n=3)
    m.kite((.3, -.3, .02), (.46, -.18, .1), (.03, .03, 0), ['#5a9a5a', '#7fbf74'], '#3f7a44', ridge=.02); return m
# --- « Sous la Feuille » ---
@objet('pick_ember')
def _():
    m = N(61); A, B, F, F2 = BRA; manche(m, -.48, .42, c=('#5a3a34', '#43282a', '#7a5244', '#43282a'), wraps=(-.34, -.26, -.18, .2), wc=OR)
    for s in (1, -1): m.limb([(0, .37, 0), (s * .22, .35, 0), (s * .37, .25, 0), (s * .46, .1, 0)], [(.072, .085), (.056, .07), (.036, .046), 0], 'root', [[A, B, '#5a3844', B], ['#5a3844', A, B, F], [F, F2, F, F2]], n=4, hint=(0, 0, 1)); m.kite((s * .06, .38, .088), (s * .36, .27, .05), (0, .02, 0), [F2, F], F, 'root', (0, 0, 1), .4, ridge=.01); m.kite((s * .06, .38, -.088), (s * .36, .27, -.05), (0, .02, 0), [F2, F], F, 'root', (0, 0, -1), .4, ridge=.01)
    m.limb([(0, .285, 0), (0, .3, 0), (0, .435, 0), (0, .47, 0)], [.05, .078, .078, .035], 'root', [[OR, OR2]], n=4, rot=.785); return m
@objet('sword_ember')
def _():
    m = N(62); A, B, F, F2 = BRA; manche(m, -.47, -.24, .03, c=('#5a3a34', '#43282a', '#7a5244', '#43282a'), wraps=(-.4, -.33), wc=OR, end=F)
    lame(m, [(0, -.25), (-.085, -.2), (-.06, .06), (-.1, .3), (0, .5)], [(0, -.25), (0, -.2), (.01, .06), (0, .3), (0, .5)], [(0, -.25), (.085, -.2), (.06, .06), (.1, .3), (0, .5)], .036, A, B)
    for z in (1, -1): m.kite((0, -.18, .038 * z), (0, .44, .012 * z), (.03, 0, 0), [F2, F], F, 'root', (0, 0, z), .7, ridge=.008)
    for s in (1, -1): m.limb([(0, -.225, 0), (s * .13, -.225, 0), (s * .2, -.15, 0)], [(.038, .05), (.028, .04), 0], 'root', [[OR, OR2], [F, F2]], n=4, hint=(0, 0, 1))
    return m
@objet('amber')
def _():
    m = N(63, jitter=.08); m.wad((0, 0, 0), (.34, .4, .26), 'root', ['!#ffa52e', '!#ff8a18', '!#ffc85a', '#e88a20'], 26, .14, 4); m.wad((.22, -.26, .06), (.15, .13, .13), 'root', ['!#ffc85a', '!#ffa52e'], 14, .12, 6)
    m.paste((-.05, .06, 1), (0, 0, -1), .06, '#5a2c12', 5, off=.012, stretch=1.8); m.paste((-.12, .1, 1), (0, 0, -1), .03, '#5a2c12', 4, off=.012); m.paste((.03, .13, 1), (0, 0, -1), .035, '#fff0c0', 4, off=.012); return m
@objet('prism')
def _():
    m = N(64, jitter=.07); P = ['!#b9f4ff', '!#ffc4f0', '!#d8ffc0', '!#fff0b0', '!#c4c8ff']; m.limb([(0, -.46, 0), (0, -.26, 0), (0, .16, 0), (0, .48, 0)], [0, .2, .22, 0], 'root', [P, P[2:] + P[:2], P[1:] + P[:1]], n=5); m.limb([(.2, -.4, .06), (.25, -.2, .06), (.3, .08, .05)], [0, .1, 0], 'root', [P[3:] + P[:3], P], n=5); m.limb([(-.2, -.38, -.03), (-.24, -.22, -.03), (-.29, -.02, -.03)], [0, .08, 0], 'root', [P, P[2:] + P[:2]], n=5); return m
@objet('cinnabar')
def _():
    m = N(65, jitter=.08); P = ['#d8242c', '#a8141e', '#f2504a', '#7c0e18']
    for x, z, h, r, tx in ((0, 0, .8, .17, 0), (.2, .06, .5, .12, .3), (-.2, .04, .56, .13, -.3), (.05, .18, .34, .1, .1), (-.06, -.16, .42, .1, -.1)): m.limb([(x, -.42, z), (x + tx * h * .3, -.42 + h * .65, z), (x + tx * h * .5, -.42 + h, z)], [r, r * .95, 0], 'root', [P, P[2:] + P[:2]], n=5)
    m.wad((0, -.4, 0), (.32, .1, .26), 'root', ['#4a2028', '#331520', '#5e2c30'], 18, .14, 3); return m
@objet('wax_heart')
def _():
    m = N(66, jitter=.05); P = ['#d02c34', '#a01a26', '#ee5648', '!#ff7a1c']; plaque(m, [(0, -.42), (.22, -.2), (.4, .06), (.38, .26), (.22, .36), (.08, .32), (0, .2), (-.08, .32), (-.22, .36), (-.38, .26), (-.4, .06), (-.22, -.2)], .17, P, ['#7c1424', '#a01a26'], .72, c=(0, .04))
    for z in (1, -1): m.kite((-.02, -.2, .2 * z), (.05, .2, .19 * z), (.05, .02, 0), ['!#ffd25e', '!#ff9226'], '!#ff9226', 'root', (0, 0, z), .5, ridge=.02)
    for x, L in ((-.24, .2), (.02, .13), (.27, .24)): m.limb([(x, .3, .05), (x, .3 - L * .7, .14), (x, .3 - L, .14)], [.05, .045, 0], 'root', [['#f2d9ae', '#fff0d0']], n=5)
    m.limb([(0, .24, 0), (.01, .4, 0), (.05, .5, 0)], [.03, .024, .014], 'root', ENCRE, n=5); return m
@objet('diapason')
def _():
    m = N(67); A, B, C, D = '#cfd8e0', '#a9b5c1', '#f7fafc', '#8894a2'; m.limb([(0, -.48, 0), (0, -.42, 0), (0, -.12, 0)], [.05, .035, .03], 'root', [[OR, OR2], [A, B, C, D]], n=6)
    m.limb([(0, -.14, 0), (0, -.06, 0)], [.05, .06], 'root', OR, n=6)
    for s in (1, -1): m.limb([(0, -.08, 0), (s * .13, -.02, 0), (s * .16, .12, 0), (s * .16, .5, 0)], [.045, .045, .042, .04], 'root', [[A, B, C, D], [C, A, D, B], [A, C, B, D]], n=4, rot=.785); m.limb([(s * .16, .4, 0), (s * .16, .45, 0)], [.055, .055], 'root', '!#8fe8ff', n=4, rot=.785)
    return m
@objet('armor_cinnabar')
def _(): return tunique('#c8282e', '#981a24', '#ee5648', OR, '!#ffc04a', True)
@objet('velvet_soup')
def _():
    m = N(68); rg = lambda y, r: [(math.sin(TAU * j / 10) * r, y, math.cos(TAU * j / 10) * r) for j in range(10)]; m.xf = Matrix.Rotation(math.radians(24), 4, 'X') @ Matrix.Translation((0, .02, 0))
    m.loft([rg(-.34, .15), rg(-.28, .16), rg(-.12, .36), rg(.06, .42), rg(.06, .37), rg(-.02, .34)], 'root', [['#3f4a7c'], ['#5a6aa6', '#3f4a7c'], ['#5a6aa6', '#7486c2'], [OR], ['#3f4a7c']], 0, 0, '#3f4a7c', '!#3fd8c4')
    for x, z, r in ((-.12, .08, .1), (.1, -.1, .12), (.14, .12, .08)): m.limb([(x, -.04, z), (x, .05, z), (x, .06, z), (x, .13, z)], [.035, .035, r, 0], 'root', [['#f5ecd8'], ['!#7af0dc'], ['!#46dcc8', '!#a8fff0']], n=6)
    m.limb([(.02, .0, .2), (.42, .36, .04)], [.016, .022], 'root', BOIS3, n=4); m.xf = None; return m
def verifier_cles():
    import re, subprocess, json as J
    js = "global.self=globalThis;require(process.argv[1]);const T=globalThis.TP;console.log(JSON.stringify(Object.keys(T.items).filter(k=>T.items[k].kind!=='block')))"
    ks = J.loads(subprocess.check_output(['node', '-e', js, os.path.join(ICI, '..', '..', 'js', 'data.js')])); miss = [k for k in ks if k not in O]
    print('objets de data.js :', len(ks), '| manquants :', miss or 'aucun', '| en plus :', [k for k in O if k not in ks])
def build():
    verifier_cles(); reset(); tot = 0
    for k, f in O.items():
        m = f(); m.key = k; me, used = m.mesh_object(); P = [m.v[i] for i in used]; e = max(abs(c) for p in P for c in p); tot += len(m.f)
        if k not in ('hand', 'boat', 'glider', 'dart_fly', 'crane_statue', 'rod', 'rod_cast'):
            lo = [min(p[i] for p in P) for i in range(3)]; hi = [max(p[i] for p in P) for i in range(3)]; c = [(a + b) / 2 for a, b in zip(lo, hi)]; s = min(1., .98 / max(b - a for a, b in zip(lo, hi)))
            T = Matrix.Scale(s, 4) @ Matrix.Translation(BASE @ (-V(c))); me.data.transform(T)
        if len(m.f) > 200: print('  lourd :', k, len(m.f))
    p = os.path.join(SORTIE, 'items.glb'); gltf(p); print('items.glb', len(O), 'nœuds', tot, 'tris', os.path.getsize(p) // 1024, 'Ko')
