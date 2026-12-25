# Terres Pliées — les habitants : robes pliées teintables (alpha 0.5), chapeaux et visages à l'encre.
from origami import *
R0, R1, R2, R3 = '~0.80', '~0.70', '~0.60', '~0.42'
PEAU, PEAU2, JOUE, ENCRE, BLANC, OR, VERM = '#f6d7b4', '#e9bf98', '#ef9d86', '#231a2c', '#fff9ec', '#e5b044', '#c9402f'

def humain(key, seed, hair=ENCRE, skin=(PEAU, PEAU2), wide=1., hunch=0., sash=(VERM, '#9d2c24'), sleeve=.2, trim=BLANC, h=1.8, eyes=.024, brow=ENCRE):
    m = Model(key, seed, jitter=.045, ao=.5); B = m.bone; k = h / 1.8; m.xf = Matrix.Scale(k, 4)
    J = lambda n, p, q: B(n, p, V(q) * k)
    J('root', None, (0, 0, 0)); J('hips', 'root', (0, .82, 0)); J('torso', 'hips', (0, .92, 0)); J('head', 'torso', (0, 1.36, .02 + hunch))
    for s, q in ((1, 'L'), (-1, 'R')): J('leg' + q, 'hips', (s * .085, .8, 0)); J('arm' + q, 'torso', (s * .19, 1.24, hunch * .7)); J('arm' + q + '2', 'arm' + q, (s * .29, 1.0, .02 + hunch * .7))
    n = 12
    def ring(y, w, d, zz=0., a=.0): return [(math.sin(TAU * j / n) * w * (1 + (a if j % 2 else -a)), y, zz + math.cos(TAU * j / n) * d * (1 + (a if j % 2 else -a))) for j in range(n)]
    hem = lambda i, j: ('hips' if (i > 1 or j in (0, 6)) else ('legL' if j < 6 else 'legR'))
    col = lambda i, j, q: [[R3] * n, [[R0, R1, R0, R2, R1, R0, R0, R1, R2, R0, R1, R0], [R1, R0, R1, R0, R2, R1, R1, R2, R0, R1, R0, R1]][q], [[R1, R0, R0, R1, R0, R1, R1, R0, R1, R0, R0, R1], [R0, R1, R0, R0, R1, R0, R0, R1, R0, R0, R1, R0]][q]][i]
    m.loft([ring(.06, .27 * wide, .235, 0, .06), ring(.13, .265 * wide, .23, 0, .06), ring(.5, .215 * wide, .185, 0, .03), ring(.86, .165 * wide, .135)], hem, col, .22, None, cc0=R3, diag=True)
    m.kite((.055, .84, .15), (.12, .07, .262), (.06, 0, -.01), [R0, R1], R3, ['hips', 'hips', 'legL', 'hips', 'hips'], (0, 0, 1), .46, ridge=.02)   # pan croisé
    m.loft([ring(.84, .172 * wide, .142), ring(.965, .172 * wide, .142)], 'hips', [[sash[0], sash[0], sash[1]]], None, None)
    m.loft([ring(.95, .165 * wide, .135), ring(1.14, .2 * wide, .15, hunch * .5), ring(1.27, .2 * wide, .125, hunch * .85), ring(1.35, .085, .075, hunch)], ['hips', 'torso', 'torso', 'torso'], [[R0, R1], [R1, R0], [R0, R1, R0]], None, .02, cc1=skin[1])
    for s in (1, -1): m.kite((s * .085, 1.355, .06 + hunch), (-s * .045, .96, .15 + hunch * .1), (.036, .014, 0), [trim, mix(trim, '#c8b8a0', .35)], bone='torso', face=(0, .2, 1), t=.45, ridge=.07 + hunch * .3 + (.012 if s > 0 else 0))
    m.limb([(0, 1.29, hunch), (0, 1.42, .02 + hunch)], [.062, .058], 'head', skin[1], n=6)
    for s, q in ((1, 'L'), (-1, 'R')):
        a, a2 = 'arm' + q, 'arm' + q + '2'; z = hunch * .7
        m.limb([(s * .13, 1.27, z), (s * .22, 1.2, z), (s * .29, 1.0, .02 + z)], [(.05, .06), (.066, .075), (.058, .066)], a, [[R1, R0, R0, R1]], n=4, rot=.785)
        # manche de kimono : grand pli tombant
        m.loft([[(s * .27, 1.05, z - .05), (s * .32, 1.04, z + .02), (s * .27, 1.05, z + .08), (s * .25, 1.02, z + .02)], [(s * .31, .83 - sleeve * .35, z - .1), (s * .375, .82, .04 + z), (s * .31, .815, .13 + z), (s * .275, .8 - sleeve * .2, .03 + z)], [(s * .315, .8 - sleeve * .35, z - .1), (s * .38, .79, .04 + z), (s * .315, .785, .13 + z), (s * .27, .77 - sleeve * .2, .03 + z)]], a2, [[R0, R1, R1, R0], [trim] * 4], None, .07, cc1=R3)
        m.wad((s * .325, .75, .05 + z), (.036, .05, .042), a2, list(skin), 9, .1, 5)
        m.loft([[(s * .09 + x * .05, .055, zz) for x, zz in ((-1, -.07), (1, -.07), (1, .08), (0, .14), (-1, .08))], [(s * .09 + x * .056, .0, zz) for x, zz in ((-1, -.08), (1, -.08), (1, .1), (0, .19), (-1, .1))]], 'leg' + q, [[BLANC, BLANC, mix(BLANC, '#c8b8a0', .3)]])
    # tête : visage plié autour d'une arête centrale
    H = lambda y, w, f, b, e=.0: [(0, y, f + hunch), (w * .62, y, f - .035 - e + hunch), (w, y, .02 + hunch), (w * .7, y, -b + hunch), (0, y, -b * 1.15 + hunch), (-w * .7, y, -b + hunch), (-w, y, .02 + hunch), (-w * .62, y, f - .035 - e + hunch)]
    S0, S1_ = skin; fc = lambda c1, c2: [c1, c2, hair, hair, hair, hair, c2, c1]
    m.loft([[(0, 1.345, .1 + hunch)], H(1.40, .105, .155, .09), H(1.49, .16, .175, .13), H(1.60, .165, .165, .14), H(1.69, .12, .1, .11), [(0, 1.735, .0 + hunch)]], 'head', [[S1_, S0, S1_, hair, hair, S1_, S0, S1_], fc(S0, S0), fc(S0, S1_), [hair] * 8, [hair] * 8], diag=True)
    z = 3
    m.kite((0, 1.565, .163 + hunch), (0, 1.495, .195 + hunch), (.017, 0, -.004), [S1_, S0], bone='head', face=(0, 0, 1), t=.8, ridge=.012)
    for s in (1, -1):
        m.paste(V(s * .066, 1.535, z) * k, (0, 0, -1), eyes * k, ENCRE, 6, bone='head', stretch=1.45); m.paste(V(s * .066 + .008, 1.549, z) * k, (0, 0, -1), eyes * .33 * k, '#ffffff', 4, bone='head', off=.011)
        m.paste(V(s * .098, 1.482, z) * k, (0, 0, -1), .022 * k, JOUE, 3, bone='head', stretch=.8); m.paste(V(s * .068, 1.588, z) * k, (0, 0, -1), .03 * k, brow, 4, bone='head', stretch=.24, rot=s * -.12)
    m.paste(V(0, 1.44, z) * k, (0, 0, -1), .02 * k, VERM, 3, bone='head', stretch=.6, rot=math.pi)
    return m

def anims(m, lean=0., prop=None, staff=False):
    """prop : pose fixe du bras droit qui tient quelque chose."""
    def fix(o, w=0.):
        if prop: o['armR'] = (prop[0] + w, prop[1], prop[2]); o['armR2'] = (prop[3], 0, 0)
        return o
    def idle(t): return fix({'hips': (0, 0, 1.2 * sn(t), 0, .006 * sn(t * 2), 0), 'torso': (lean + 1.6 * sn(t * 2), 3 * sn(t), 0), 'head': (-lean + 2 * sn(t * 2, .15), 13 * sn(t, .1), 3 * sn(t * 2)), 'armL': (3 * sn(t * 2), 0, 4 + 2 * sn(t * 2)), 'armR': (3 * sn(t * 2, .2), 0, -4 - 2 * sn(t * 2)), 'armL2': (-14, 0, 0), 'armR2': (-14, 0, 0)})
    def walk(t):
        f = sn(t); return fix({'hips': (0, 5 * f, 2.5 * f, 0, .03 * abs(f), 0), 'torso': (3 + lean, -9 * f, -2 * f), 'head': (-lean + 3 * sn(t * 2), 4 * f, 0), 'armL': (-30 * f, 0, 5), 'armR': (30 * f, 0, -5), 'armL2': (-22 - 8 * f, 0, 0), 'armR2': (-22 + 8 * f, 0, 0), 'legL': (27 * f, 0, 0), 'legR': (-27 * f, 0, 0)}, 7 * f)
    def talk(t):
        g = .5 - .5 * cs(t * 2); q = sn(t * 3)
        return fix({'hips': (0, 0, 0, 0, .008 * sn(t * 2), 0), 'torso': (lean + 3 * sn(t * 2), 7 * sn(t), 0), 'head': (-lean + 6 * sn(t * 4), 6 * sn(t), 5 * sn(t * 2, .1)), 'armL': (-34 - 16 * g, 16 * sn(t), 14 + 8 * g), 'armL2': (-58 + 26 * q, 0, 0), 'armR': (-24 - 26 * (1 - g), -12 * sn(t), -12 - 8 * (1 - g)), 'armR2': (-52 - 24 * sn(t * 3, .3), 0, 0)}, 3 * sn(t * 2))
    m.anim('idle', 4, 24, idle); m.anim('walk', .95, 12, walk); m.anim('talk', 2.6, 26, talk)

def villager_a():
    m = humain('villager_a', 41, sash=('#7a5230', '#5c3b22')); K, K2, K3 = '#ddb36a', '#c4954e', '#f0d49a'
    # chapeau kasa plissé
    n = 14; rg = lambda y, r, a: [(math.sin(TAU * j / n) * r * (1 + (a if j % 2 else 0)), y + (.012 if j % 2 else -.006), .0 + math.cos(TAU * j / n) * r * (1 + (a if j % 2 else 0))) for j in range(n)]
    m.loft([rg(1.605, .335, .035), rg(1.63, .33, .035), rg(1.74, .165, .02), [(0, 1.84, 0)]], 'head', [[VERM, '#a83226'], [K, K2], [K3, K]], .06, cc0='#8a6234')
    m.kite((.02, .9, .15), (.05, .68, .21), (.03, 0, 0), ['#7a5230', '#5c3b22'], bone='hips', ridge=.01); 
    # sacoche
    m.limb([(-.11, 1.28, .11), (.0, 1.1, .165), (.15, .93, .14)], [.014, .014, .014], 'torso', '#6b4226', n=3); m.loft([[(.13, .74, .1), (.25, .74, .06), (.25, .74, -.06), (.17, .74, -.08)], [(.13, .9, .13), (.24, .9, .09), (.24, .9, -.06), (.16, .9, -.08)]], 'hips', [['#a8743f', '#8a5c32']], cap1=-.03, cc1='#c98f52')
    anims(m); return m
def villager_b():
    m = humain('villager_b', 42, wide=1.0, sash=('#f0c45a', '#d9a23a'), sleeve=.75, hair='#3b2030', eyes=.027); H, H2 = '#3b2030', '#5a3347'
    m.loft([[(0, 1.75, -.02)], [(.12, 1.7, .02), (.1, 1.68, -.12), (-.1, 1.68, -.12), (-.12, 1.7, .02), (0, 1.735, .1)], [(.185, 1.56, .04), (.13, 1.54, -.18), (-.13, 1.54, -.18), (-.185, 1.56, .04), (0, 1.64, .165)], [(.17, 1.4, .02), (.1, 1.37, -.15), (-.1, 1.37, -.15), (-.17, 1.4, .02), (0, 1.6, .1)]], 'head', [[H, H2, H, H2, H]], None, .05, cc1=H)
    m.wad((0, 1.79, -.07), (.1, .09, .095), 'head', [H, H2], 16, .14, 4)
    for s in (1, -1): m.limb([(0, 1.77, -.05), (s * .19, 1.88, -.03)], [.01, .006], 'head', OR, n=3)
    for i in range(5):  # fleur pliée
        a = TAU * i / 5; d = V(math.cos(a), math.sin(a), 0); c = V(.115, 1.7, .1); m.kite(c, c + d * .062 + V(0, 0, .012), V(-d.y, d.x, 0) * .024, ['#f2a0b2', '#ffd9e0'], VERM, 'head', (.4, .2, 1), .6, ridge=.01)
    m.paste((.115, 1.7, 3), (0, 0, -1), .014, OR, 5, bone='head', off=.014)
    # obi large et nœud dans le dos
    for s in (1, -1): m.kite((0, .93, -.15), (s * .24, 1.0, -.21), (0, .085, 0), [VERM, '#a83226'], '#f0c45a', 'hips', (0, 0, -1), .75, ridge=.05); m.kite((0, .92, -.15), (s * .1, .6, -.21), (.045, .01, 0), [VERM, '#a83226'], '#f0c45a', 'hips', (0, 0, -1), .7, ridge=.02)
    m.wad((0, .93, -.17), (.045, .05, .04), 'hips', OR, 8, .1, 3)
    anims(m); return m
def elder():
    W, W2 = '#fbf7ef', '#dcd6d2'; m = humain('elder', 43, hair='#e9e3dd', hunch=.07, sash=('#4a4e86', '#373a66'), sleeve=.6, brow=W, eyes=.018, skin=('#eec7a0', '#dcab84'))
    z = .07
    # bonnet plié et longue barbe
    m.loft([[(math.sin(TAU * j / 8) * .175, 1.64, z + .02 + math.cos(TAU * j / 8) * .165) for j in range(8)], [(math.sin(TAU * j / 8) * .185, 1.71, z + .01 + math.cos(TAU * j / 8) * .17) for j in range(8)], [(x, y, z + q) for x, y, q in ((0, 1.84, .06), (.07, 1.85, .03), (.09, 1.86, -.02), (.05, 1.87, -.08), (0, 1.88, -.1), (-.05, 1.87, -.08), (-.09, 1.86, -.02), (-.07, 1.85, .03))]], 'head', [[OR, '#c78a2a'], ['#4a4e86', '#373a66', '#5a5fa0']], .05, .03, cc0='#373a66')
    for s in (1, -1):
        m.kite((s * .03, 1.462, .2 + z), (s * .16, 1.4, .14 + z), (0, .02, .0), [W, W2], bone='head', ridge=.015)
        m.kite((s * .045, 1.6, .165 + z), (s * .16, 1.575, .11 + z), (.0, .024, 0), [W, W2], bone='head', face=(0, 0, 1), ridge=.02)
    n = 7; top = [V((i - 3) * .037, 1.43 + abs(i - 3) * .018, .185 + z - abs(i - 3) * .02 + (.02 if i % 2 else 0)) for i in range(n)]; mid = [V((i - 3) * .04, 1.22, .19 + z - abs(i - 3) * .016 + (.026 if i % 2 else 0)) for i in range(n)]; lo = [V((i - 3) * .022, 1.06 - (3 - abs(i - 3)) * .045, .2 + z + (.018 if i % 2 else 0)) for i in range(n)]
    T = [t for r in (0, n) for i in range(n - 1) for t in ((r + i, r + i + 1, r + n + i + 1), (r + i, r + n + i + 1, r + n + i))]
    m.sheet(top + mid + lo, T, [W, W, W2, W2], W2, 'head', (0, 0, 1), .02)
    # bâton et petite lanterne
    x, zz = -.325, .1 + .05; h = 'armR2'
    m.limb([(x, .02, zz), (x + .01, .7, zz), (x - .01, 1.3, zz), (x, 1.62, zz), (x, 1.72, zz + .08), (x, 1.68, zz + .16)], [.018, .022, .02, .024, .02, .012], h, [['#7a5230', '#5c3b22', '#8f6440']], n=3); m.limb([(x, 1.68, zz + .155), (x, 1.62, zz + .155)], [.005, .005], h, ENCRE, n=3)
    m.limb([(x, 1.63, zz + .155), (x, 1.6, zz + .155), (x, 1.53, zz + .155), (x, 1.46, zz + .155), (x, 1.43, zz + .155)], [.03, .055, .068, .055, .03], h, [[VERM], ['!#ffd27a', '!#ffb84a'], ['!#ffb84a', '!#ffd27a'], [VERM]], n=6)
    anims(m, 6, prop=(-6, 0, -4, -6)); return m
def guard():
    m = humain('guard', 44, h=1.86, wide=1.08, sash=('#4a3040', '#33202c'), hair='#2a2030', sleeve=.1); G, G2, S, S2, S3 = OR, '#b9822e', '#5a6478', '#434b5e', '#78849a'
    # casque plié
    n = 8; rg = lambda y, r, z=.01: [(math.sin(TAU * (j + .0) / n) * r, y, z + math.cos(TAU * (j + .0) / n) * r) for j in range(n)]
    m.loft([rg(1.62, .235, .02), rg(1.655, .235, .02), rg(1.72, .175), rg(1.8, .1), [(0, 1.88, 0)]], 'head', [[G, G2], [S, S2], [S3, S], [S, S3]], .05, cc0=S2)
    for s in (1, -1):
        m.kite((s * .03, 1.67, .235), (s * .24, 1.95, .16), (s * .035, -.045, .01), [G, G2], G2, 'head', (0, 0, 1), .35, ridge=.03, edge=BLANC, th=.012)
        for i in range(2): m.kite((s * .16, 1.63 - i * .06, -.02 - i * .03), (s * .275, 1.47 - i * .05, -.05 - i * .05), (0, .02, .1), [S, S2], S2, 'head', (s, .6, 0), .55, ridge=.03, edge=G, th=.01)
        for i in range(2): m.kite((s * .13, 1.33 - i * .045, 0), (s * (.36 + i * .015), 1.17 - i * .085, .0), (0, .01, .125), [S3, S], S2, 'arm' + 'RL'[s > 0], (s * .5, 1, 0), .6, ridge=.05, edge=G, th=.015)
    m.paste(V(0, 1.7, 3) * m.xf.to_scale().x, (0, 0, -1), .035, VERM, 6, bone='head', off=.012)
    # plastron et tassettes
    m.loft([[(-.165, .98, .1), (0, .97, .175), (.165, .98, .1), (.17, 1.0, .02), (-.17, 1.0, .02)], [(-.185, 1.13, .11), (0, 1.13, .205), (.185, 1.13, .11), (.2, 1.13, .0), (-.2, 1.13, .0)], [(-.12, 1.28, .11), (0, 1.25, .165), (.12, 1.28, .11), (.16, 1.28, .02), (-.16, 1.28, .02)]], 'torso', [[S, S3, S2, S2, S2], [S3, S, S2, S2, S2]]); m.paste(V(0, 1.14, 3) * m.xf.to_scale().x, (0, 0, -1), .05, G, 4, bone='torso', off=.03); 
    for x in (-.13, 0, .13): m.kite((x, .88, .145 - abs(x) * .3), (x * 1.25, .56, .225 - abs(x) * .3), (.066, 0, 0), [S3, S] if x else [S, S2], S2, 'legL' if x > 0 else 'legR' if x < 0 else 'hips', (0, 0, 1), .6, ridge=.025, edge=G, th=.012)
    x, z, h = -.33, .07, 'armR2'
    m.limb([(x, .02, z), (x, 1.98, z)], [.016, .015], h, [['#8f4a34', '#6e3426', '#a35a40']], n=3); m.limb([(x, 1.94, z), (x, 1.98, z), (x, 2.02, z)], [.02, .035, .02], h, G, n=4)
    m.limb([(x, 2.0, z), (x, 2.1, z), (x, 2.34, z)], [(.02, .012), (.055, .02), 0], h, [['#f2f5f8', '#c9d3dd']], n=4); m.kite((x, 1.95, z), (x - .03, 1.72, z + .03), (.025, 0, .02), [VERM, '#a83226'], VERM, h, (0, 0, 1), .5, ridge=.01)
    anims(m, prop=(-4, 0, -3, -4))
    def attack(t):
        c = keys(t, (0, 0), (.35, -1), (.52, 1), (.68, .9), (1, 0)); a = abs(c)
        return {'hips': (0, -16 * c, 0, 0, -.03 * a, .1 * c), 'torso': (8 * c, -18 * c, 0), 'head': (-4 * c, 26 * c, 0), 'armR': (-4 - 40 * a - 20 * max(0, c), 0, -3), 'armR2': (-4 + 62 * a + 34 * max(0, c) * .9, 0, 0), 'armL': (-46 * a, 0, 6), 'armL2': (-30 * a, 0, 0), 'legL': (-26 * c, 0, 0), 'legR': (22 * c, 0, 0)}
    m.anim('attack', .75, 14, attack); return m
TOUS = dict(villager_a=villager_a, villager_b=villager_b, elder=elder, guard=guard)
