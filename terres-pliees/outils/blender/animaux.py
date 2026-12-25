# Terres Pliées — la faune : lièvre, cerfs, sanglier, grues, carpe, tortue, renard.
from origami import *

def S(z, top, sh, bo, belly):
    """Section de corps plié : arête dorsale, deux flancs, ventre creux."""
    return [(0, top, z), (sh[0], sh[1], z), (bo[0], bo[1], z), (0, belly, z), (-bo[0], bo[1], z), (-sh[0], sh[1], z)]
def sides(back, flank, belly): return [back, flank, belly, belly, flank, back]
def trot(t, a, k=1.):
    """Quatre pattes en diagonale ; os LFL LFR LBL LBR."""
    return {'LFL': (sn(t) * a, 0, 0), 'LBR': (sn(t) * a * k, 0, 0), 'LFR': (-sn(t) * a, 0, 0), 'LBL': (-sn(t) * a * k, 0, 0)}

def hare():
    m = Model('hare', 3)
    F, D, W, P, R = '#dba868', '#b87d43', '#fff1d8', '#f2a49a', '#c8452f'
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .2, -.14)); m.bone('chest', 'body', (0, .24, .02)); m.bone('head', 'chest', (0, .38, .12))
    m.bone('tail', 'body', (0, .24, -.25))
    m.loft([[(0, .22, -.29)], S(-.22, .34, (.1, .25), (.07, .11), .14), S(-.09, .41, (.14, .28), (.11, .09), .14), S(.05, .38, (.11, .28), (.08, .12), .17),
            S(.13, .36, (.075, .29), (.05, .17), .2), [(0, .3, .2)]], ['body', 'body', 'body', 'chest', 'chest', 'chest'], [sides(D, F, W), sides(F, F, W), sides(D, F, W), sides(F, W, W), sides(F, W, W)])
    m.loft([[(0, .43, .04)], S(.1, .515, (.078, .435), (.05, .35), .37), S(.18, .48, (.062, .41), (.04, .35), .36), [(0, .385, .275)]], 'head',
           [sides(D, F, W), sides(F, F, W), sides(F, W, W)])
    m.kite((0, .39, .268), (0, .372, .277), (.014, 0, 0), P, bone='head', ridge=.004)
    m.wad((0, .27, -.3), .05, 'tail', [W, '#ffffff'], n=10, rough=.15)
    for s, q in ((1, 'L'), (-1, 'R')):
        e = m.bone('ear' + q, 'head', (s * .03, .48, .09))
        m.kite((s * .03, .475, .1), (s * .075, .76, .0), (.042, 0, .012 * s), [P, mix(P, W, .35)], [D, F], e, (s * .25, .2, 1), .5, ridge=-.02, th=.012)
        m.kite((s * .07, .695, .022), (s * .076, .765, -.002), (.016, 0, .004 * s), D, D, e, (s * .25, .2, 1), .3, ridge=.004, th=.02)
        m.paste((s * .4, .44, .175), (-s, 0, 0), .017, '#2a1a18', 6, bone='head')
        f = m.bone('LF' + q, 'chest', (s * .055, .2, .09))
        m.limb([(s * .055, .26, .08), (s * .062, .13, .1), (s * .06, .02, .11), (s * .06, .0, .15)], [(.03, .045), (.02, .024), (.018, .02), 0], f, [[F, F, W, F], [F, W, W, F], [W] * 4])
        b = m.bone('LB' + q, 'body', (s * .1, .2, -.12))
        m.limb([(s * .1, .33, -.1), (s * .125, .2, -.13), (s * .12, .05, -.2)], [0, (.035, .11), (.02, .03)], b, [[D, F, F, D], [F, D, W, F]])
        m.limb([(s * .12, .03, -.22), (s * .12, .025, -.1), (s * .12, .008, .02)], [(.024, .022), (.03, .024), 0], b, [[F, W, W, F], [W, F, F, W]])
    def idle(t):
        n = max(0, sn(t * 4)) * .5 if t < .5 else 0
        return {'body': (0, 0, 0, 0, .004 * sn(t), 0), 'chest': (-2 + 2 * sn(t), 0, 0), 'head': (4 * sn(t, .2) + 3 * n, 14 * sn(t, .1) * (t > .45), 0),
                'earL': (6 * sn(t), 0, keys(t, (0, 0), (.55, 0), (.62, -26), (.7, 4), (.78, 0), (1, 0))), 'earR': (-10 * sn(t, .3), 0, keys(t, (0, 0), (.2, 0), (.27, 24), (.36, 0), (1, 0))), 'tail': (10 * sn(t * 3), 0, 0)}
    def hop(t):
        air = max(0, math.sin(math.pi * min(1, max(0, (t - .15) / .6))))
        g = keys(t, (0, 0), (.15, 1), (.35, -1), (.7, .5), (.85, .9), (1, 0))
        return {'root': (0, 0, 0, 0, .17 * air, 0), 'body': (keys(t, (0, 0), (.15, 6), (.32, -20), (.62, 16), (.8, 8), (1, 0)), 0, 0, 0, -.03 * max(0, g), 0),
                'chest': (keys(t, (0, 0), (.15, 10), (.35, -10), (.7, 14), (1, 0)), 0, 0), 'head': (keys(t, (0, 0), (.15, -12), (.35, 20), (.7, -22), (1, 0)), 0, 0),
                'LBL': (keys(t, (0, 0), (.15, -14), (.35, 75), (.55, 30), (.78, -48), (1, 0)), 0, 0), 'LBR': (keys(t, (0, 0), (.15, -10), (.37, 75), (.57, 34), (.8, -44), (1, 0)), 0, 0),
                'LFL': (keys(t, (0, 0), (.15, 20), (.35, -70), (.7, -40), (.82, 0), (1, 0)), 0, 0), 'LFR': (keys(t, (0, 0), (.15, 28), (.35, -62), (.7, -30), (.86, 6), (1, 0)), 0, 0),
                'earL': (keys(t, (0, 0), (.3, -38), (.65, 12), (1, 0)), 0, 0), 'earR': (keys(t, (0, 0), (.33, -44), (.7, 14), (1, 0)), 0, 0)}
    m.anim('idle', 3, 24, idle); m.anim('walk', .5, 12, hop)
    return m

def cervid(key, seed, k, C, stars=False):
    """Cerf ; k = échelle, C = palette (dos, flanc, ventre, patte, bois, liseré, motif)"""
    m = Model(key, seed, ao_dist=.5 * k); B, F, W, L, A, E, M = C
    m.xf = Matrix.Scale(k, 4)
    J = lambda n, p, h: m.bone(n, p, V(h) * k)
    J('root', None, (0, 0, 0)); J('body', 'root', (0, .95, -.05)); J('neck', 'body', (0, 1.02, .3)); J('head', 'neck', (0, 1.4, .47)); J('tail', 'body', (0, 1.02, -.48))
    m.loft([[(0, .98, -.52)], S(-.43, 1.07, (.13, .97), (.09, .82), .87), S(-.27, 1.12, (.2, 1.0), (.14, .76), .83), S(0, 1.08, (.185, .98), (.14, .74), .8),
            S(.24, 1.17, (.185, 1.0), (.12, .72), .78), S(.38, 1.13, (.11, 1.02), (.06, .84), .88), [(0, 1.0, .47)]], 'body',
           [sides(W, W, W), sides(B, F, W), sides(B, F, W), sides(B, F, W), sides(B, F, W), sides(F, W, W)])
    m.limb([(0, .98, .26), (0, 1.16, .4), (0, 1.36, .47), (0, 1.47, .47)], [(.13, .2), (.085, .13), (.065, .09), 0], ['neck', 'neck', 'neck', 'head'], [[F, B, B, F], [F, B, B, F], [F, B, B, F]] if not stars else [[F, B, B, F]] * 3)
    m.kite((0, 1.34, .565), (0, .9, .5), (.055, 0, 0), [W, mix(W, F, .25)], bone='neck', face=(0, .1, 1), t=.35, ridge=.05)
    m.loft([[(0, 1.44, .38)], S(.46, 1.525, (.09, 1.45), (.055, 1.34), 1.36), S(.58, 1.49, (.066, 1.41), (.045, 1.32), 1.335), S(.71, 1.415, (.036, 1.375), (.028, 1.31), 1.32), [(0, 1.35, .775)]], 'head',
           [sides(B, F, W), sides(B, F, W), sides(B, F, W), sides(L, L, W)])
    m.kite((0, 1.03, -.49), (0, .84, -.6), (.055, 0, 0), [B, F], W, 'tail', (0, .3, -1), .5, ridge=.03, th=.01)
    for s, q in ((1, 'L'), (-1, 'R')):
        e = J('ear' + q, 'head', (s * .06, 1.5, .44))
        m.kite((s * .055, 1.49, .44), (s * .24, 1.57, .38), (.0, .05, .02), [W, mix(W, B, .3)], [B, F], e, (0, -.1, 1), .5, ridge=-.025, th=.012)
        m.paste((s, 1.445, .585), (-s, 0, 0), .02 * k, E if stars else '#1e1418', 6, bone='head', stretch=1.2)
        # bois
        c = lambda a: A
        m.limb([(s * .035, 1.5, .47), (s * .13, 1.66, .4), (s * .25, 1.82, .36), (s * .23, 2.0, .44)], [.022, .02, .016, 0], 'head', [[A, mix(A, W, .4), A]], n=3)
        m.limb([(s * .12, 1.64, .4), (s * .14, 1.73, .56)], [.017, 0], 'head', [[A, mix(A, W, .4), A]], n=3)
        m.limb([(s * .2, 1.75, .375), (s * .33, 1.92, .4)], [.016, 0], 'head', [[A, mix(A, W, .4), A]], n=3)
        if stars:
            m.limb([(s * .2, 1.75, .375), (s * .38, 1.76, .28), (s * .47, 1.92, .26)], [.016, .013, 0], 'head', [[A, mix(A, W, .4), A]], n=3)
            m.limb([(s * .13, 1.66, .4), (s * .16, 1.82, .27)], [.016, 0], 'head', [[A, mix(A, W, .4), A]], n=3)
        else: m.limb([(s * .2, 1.75, .375), (s * .2, 1.86, .24)], [.014, 0], 'head', [[A, mix(A, W, .4), A]], n=3)
        for z, n, zz in ((.24, 'LF' + q, .02), (-.3, 'LB' + q, -.05)):
            u = J(n, 'body', (s * .11, .86, z)); d = J(n + '2', n, (s * .115, .44, z + zz)); bk = z < 0
            m.limb([(s * .1, 1.06, z + .0), (s * .135, .84, z), (s * .115, .6, z + zz * .4), (s * .115, .43, z + zz)], [0, (.055, .13 if bk else .095), (.034, .055), (.025, .034)], u, [[B, F, F, B], [F, B, F, F], [F, B, W, F]])
            m.limb([(s * .115, .47, z + zz), (s * .115, .25, z + zz * .6), (s * .115, .09, z + zz * .4), (s * .115, .0, z + zz * .4 + .035)], [(.026, .034), (.018, .022), (.022, .028), (.03, .042)], d, [[F, B, W, F], [W, F, W, W] if stars else [F, W, W, F], [L] * 4])
    if stars:
        # crinière en éventail et poussière d'étoiles
        for i in range(6):
            t = i / 5; y, z = lerp(1.5, 1.12, t), lerp(.4, .12, t)
            m.kite((0, y - .02, z + .02), (0, y + lerp(.1, .04, t), z - lerp(.17, .24, t)), (0, .05, .05), [mix(B, M, .3), mix(F, M, .15)], [F, B], 'neck' if t < .8 else 'body', (1, 0, 0), .45, ridge=.018)
        pris = []
        for i in range(90):
            z = m.r.uniform(-.44, .34); d = V(m.r.choice((-1, 1)), m.r.uniform(-.25, .9), 0).normalized(); q = V(d.x, d.y * .3 + .0, z)
            if len(pris) > 26 or any((q - w).length < .13 for w in pris): continue
            pris.append(q); o = V(0, .95, z) + d * .9
            m.paste(o * k, -d, m.r.choice((.022, .03, .05)) * k, '!' + E if i % 3 else '!#fff6cf', 4, .32, rot=m.r.uniform(-.2, .2), bone='body')
        for s in (1, -1):
            for y, z in ((1.12, .36), (1.24, .42), (1.32, .45)): m.paste(V(s, y, z) * k, (-s, 0, 0), .026 * k, '!' + E, 4, .32, bone='neck')
        m.paste(V(0, 2.2, .52) * k, (0, -1, 0), .05 * k, '!#fff6cf', 4, .35, bone='head')
    else:
        for s in (1, -1):
            for y, z in ((1.02, -.34), (.95, -.24), (1.045, -.17), (.95, -.08), (1.03, .02), (.94, .1), (1.03, .16)):
                m.paste((s, y + .02, z), (-s, -.02, 0), .024, M, 4, rot=.0, stretch=1.3, bone='body')
    legs = ('LFL', 'LFR', 'LBL', 'LBR')
    def idle(t):
        g = keys(t, (0, 0), (.3, 0), (.42, 1), (.62, 1), (.76, 0), (1, 0))
        return {'body': (0, 0, 0, 0, .008 * k * sn(t * 2), 0), 'neck': (3 * sn(t * 2) + 34 * g, 0, 0), 'head': (-10 * g + 4 * sn(t * 2, .3), 16 * sn(t) * (1 - g), 0),
                'earL': (0, 0, 14 * max(0, sn(t * 3))), 'earR': (0, 0, -14 * max(0, sn(t * 2, .4))), 'tail': (18 * sn(t * 4), 12 * sn(t * 4, .2), 0)}
    def walk(t, a=30, up=.03):
        o = {'body': (2.2 * sn(t * 2, .1), 0, 2 * sn(t), 0, up * k * abs(sn(t)), 0), 'neck': (6 + 6 * sn(t * 2), 0, 0), 'head': (-5 - 5 * sn(t * 2, .1), 0, 0), 'tail': (20 + 10 * sn(t * 2), 0, 0)}
        for n, ph in zip(legs, (0, .5, .55, .05)):
            o[n] = (sn(t, ph) * a, 0, 0); bend = max(0, cs(t, ph + .02))
            o[n + '2'] = ((38 if n[1] == 'B' else 46) * (1 - bend) * .5 * (1 - cs(t, ph + .25) * 1) * .6 if False else 44 * max(0, -cs(t, ph)), 0, 0)
        return o
    def attack(t):
        c = keys(t, (0, 0), (.3, -1), (.5, 1), (.68, 1), (1, 0)); r = keys(t, (0, 0), (.3, 1), (.48, 0), (1, 0))
        return {'root': (0, 0, 0, 0, 0, c * .16 * k), 'body': (-14 * r + 7 * max(0, c), 0, 0, 0, .06 * r * k, 0), 'neck': (keys(t, (0, 0), (.3, -18), (.5, 48), (.64, 40), (.78, -8), (1, 0)), 0, 0),
                'head': (keys(t, (0, 0), (.3, 20), (.5, 34), (.66, 26), (.78, -30), (1, 0)), 0, 0), 'LFL': (-46 * r + 16 * max(0, c), 0, 0), 'LFL2': (80 * r, 0, 0), 'LFR': (-28 * r - 14 * max(0, c), 0, 0), 'LFR2': (54 * r, 0, 0),
                'LBL': (14 * r + 18 * max(0, c), 0, 0), 'LBR': (14 * r + 10 * max(0, c), 0, 0), 'earL': (0, 40 * abs(c), 0), 'earR': (0, -40 * abs(c), 0)}
    m.anim('idle', 4.5, 32, idle); m.anim('walk', .8, 12, walk); 
    if stars: m.anim('run', .5, 12, lambda t: gallop(t, k))
    m.anim('attack', .8, 14, attack)
    if stars:
        def slam(t):
            r = keys(t, (0, 0), (.42, 1), (.55, 1), (.68, -.25), (.84, -.1), (1, 0))
            return {'root': (0, 0, 0, 0, 0, -.1 * k * max(0, r)), 'body': (-52 * max(0, r) - 26 * min(0, r), 0, 0, 0, .28 * k * max(0, r) + .3 * k * min(0, r), 0), 'neck': (26 * r, 0, 0), 'head': (20 * r, 0, 0),
                    'LFL': (-60 * max(0, r) , 0, 0), 'LFR': (-40 * max(0, r), 0, 0), 'LFL2': (90 * max(0, r), 0, 0), 'LFR2': (70 * max(0, r), 0, 0), 'LBL': (44 * max(0, r), 0, 0), 'LBR': (38 * max(0, r), 0, 0), 'tail': (40 * r, 0, 0)}
        def death(t):
            a = keys(t, (0, 0), (.35, 1), (1, 1)); b = keys(t, (0, 0), (.3, 0), (.75, 1), (.85, .95), (1, 1))
            return {'root': (0, 0, 80 * b, -.35 * k * b, .12 * k * b, 0), 'body': (0, 0, 0, 0, -.22 * k * a * (1 - b), 0), 'neck': (-24 * a + 50 * b, 0, 0), 'head': (30 * a, 0, 0), 'LFL': (-50 * a + 20 * b, 0, 0), 'LFL2': (90 * a - 40 * b, 0, 0),
                    'LFR': (-40 * a, 0, 0), 'LFR2': (85 * a - 20 * b, 0, 0), 'LBL': (-30 * a, 0, 0), 'LBL2': (60 * a, 0, 0), 'LBR': (-40 * a + 30 * b, 0, 0), 'LBR2': (60 * a, 0, 0)}
        m.anim('slam', 1.3, 18, slam); m.anim('death', 1.8, 20, death, False)
    return m
def gallop(t, k):
    f = sn(t); return {'root': (0, 0, 0, 0, .16 * k * max(0, sn(t, .1)), 0), 'body': (-9 * sn(t, .2), 0, 0), 'neck': (22 + 10 * sn(t, .3), 0, 0), 'head': (-14 - 8 * sn(t, .3), 0, 0), 'tail': (50, 0, 0),
        'LFL': (-20 + 50 * f, 0, 0), 'LFR': (-14 + 50 * sn(t, -.08), 0, 0), 'LBL': (12 - 46 * f, 0, 0), 'LBR': (12 - 46 * sn(t, -.08), 0, 0),
        'LFL2': (60 * max(0, -cs(t)), 0, 0), 'LFR2': (60 * max(0, -cs(t, -.08)), 0, 0), 'LBL2': (50 * max(0, cs(t)), 0, 0), 'LBR2': (50 * max(0, cs(t, -.08)), 0, 0)}

def deer(): return cervid('deer', 5, 1., ('#9c4f2a', '#c9773f', '#fbe9c8', '#4a2a22', '#e3bf86', '#e8b23a', '#fff3da'))
def midnight(): return cervid('midnight', 8, 1.32, ('#1b2560', '#2b3c8c', '#5f78c9', '#e2b13c', '#f0c04a', '#ffc83a', '#8a6bd0'), True)

def boar():
    m = Model('boar', 4); D, F, W, K, T, R = '#6b4226', '#a8743f', '#e6c793', '#3a2418', '#fff6e2', '#c8452f'
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .5, -.1)); m.bone('head', 'body', (0, .56, .28)); m.bone('jaw', 'head', (0, .42, .42)); m.bone('tail', 'body', (0, .62, -.56))
    m.loft([[(0, .55, -.6)], S(-.5, .7, (.17, .6), (.12, .32), .36), S(-.25, .8, (.25, .62), (.19, .22), .27), S(.05, .92, (.3, .66), (.22, .2), .26), S(.27, .9, (.27, .64), (.17, .24), .3), [(0, .6, .42)]], 'body',
           [sides(D, D, F), sides(D, F, W), sides(D, F, W), sides(D, F, W), sides(D, F, W)])
    m.loft([[(0, .66, .18)], S(.28, .84, (.21, .62), (.15, .34), .36), S(.44, .7, (.16, .54), (.12, .33), .36), S(.6, .54, (.09, .45), (.075, .33), .35), [(0 + d[0], .42 + d[1], .7) for d in ((0, .075), (.065, .035), (.05, -.06), (0, -.075), (-.05, -.06), (-.065, .035))]], 'head',
           [sides(D, F, W), sides(D, F, W), sides(D, F, W), sides(F, W, W)], cap1=.012, cc1='#e79a86')
    for s in (1, -1): m.paste((s * .025, .425, 1), (0, 0, -1), .013, K, 4, stretch=1.5, bone='head')
    m.loft([[(0, .33, .36)], [(.08, .34, .46), (0, .28, .47), (-.08, .34, .46), (0, .35, .46)], [(.05, .345, .58), (0, .3, .59), (-.05, .345, .58), (0, .35, .58)], [(0, .335, .64)]], 'jaw', [[W, W, K, K]])
    # crête en accordéon
    for i in range(8):
        t = i / 7; z = lerp(.34, -.46, t); y = lerp(.8, .66, t) + .13 * math.sin(math.pi * min(1, t * 1.25))
        h = lerp(.17, .08, t); m.kite((0, y - .05, z + .05), (0, y + h, z - .09), (0, .02, .07), [K, R if i % 2 == 0 else D], [D, K], 'body' if t > .1 else 'head', (1, 0, 0), .4, ridge=.02)
    m.limb([(0, .62, -.56), (.03, .55, -.66), (-.02, .42, -.68)], [.025, .015, 0], 'tail', D, n=3)
    m.kite((-.02, .46, -.675), (-.02, .33, -.7), (.03, 0, 0), K, K, 'tail', (0, 0, -1), .5, ridge=.01)
    for s, q in ((1, 'L'), (-1, 'R')):
        e = m.bone('ear' + q, 'head', (s * .13, .74, .28))
        m.kite((s * .11, .74, .29), (s * .3, .92, .24), (s * .045, -.045, .02), [W, F], [D, F], e, (0, 0, 1), .45, ridge=-.03, th=.014)
        m.limb([(s * .07, .38, .57), (s * .15, .42, .62), (s * .155, .56, .64)], [.026, .022, 0], 'head', T, n=3)
        m.paste((s, .585, .455), (-s, 0, 0), .024, K, 6, bone='head'); m.paste((s, .585, .455), (-s, .0, -.02), .01, '#f7c64b', 4, bone='head', off=.012)
        m.paste((s, .52, .02), (-s, 0, 0), .07, R, 6, bone='body', rot=.3); m.paste((s, .52, .02), (-s, 0, 0), .045, W, 4, bone='body', off=.012); m.paste((s, .52, .02), (-s, 0, 0), .02, R, 4, bone='body', off=.018, rot=.785)
        for z, n in ((.2, 'LF' + q), (-.36, 'LB' + q)):
            u = m.bone(n, 'body', (s * .17, .4, z))
            m.limb([(s * .16, .62, z), (s * .2, .4, z), (s * .175, .18, z), (s * .17, .06, z + .01)], [0, (.07, .13), (.045, .055), (.04, .05)], u, [[D, F, F, D], [F, D, W, F], [K, D, D, K]])
            m.limb([(s * .17, .08, z + .01), (s * .17, .0, z + .03)], [(.045, .055), (.055, .075)], u, K)
    def idle(t): return {'body': (0, 0, 0, 0, .008 * sn(t * 2), 0), 'head': (6 + 9 * sn(t * 3) * max(0, sn(t)) + 4 * sn(t), 8 * sn(t, .2), 0), 'jaw': (6 * max(0, sn(t * 4)), 0, 0), 'earL': (0, 0, 14 * max(0, sn(t * 3))), 'earR': (0, 0, -14 * max(0, sn(t * 3, .3))), 'tail': (0, 0, 24 * sn(t * 3))}
    def walk(t): return trot(t, 34) | {'body': (3 * sn(t * 2), 0, 3 * sn(t), 0, .035 * abs(sn(t)), 0), 'head': (8 - 5 * sn(t * 2, .1), 0, -2 * sn(t)), 'tail': (0, 0, 20 * sn(t * 2)), 'earL': (0, 0, 10 * sn(t * 2)), 'earR': (0, 0, -10 * sn(t * 2))}
    def attack(t):
        c = keys(t, (0, 0), (.35, -1), (.55, 1), (.7, .9), (1, 0)); p = max(0, c)
        return {'root': (0, 0, 0, 0, 0, .22 * c), 'body': (9 * -min(0, c) - 8 * p, 0, 0, 0, -.05 * abs(c), 0), 'head': (keys(t, (0, 0), (.35, 30), (.5, 24), (.62, -40), (.75, -26), (1, 0)), 0, 0), 'jaw': (24 * p, 0, 0),
                'LFL': (26 * c, 0, 0), 'LFR': (keys(t, (0, 0), (.12, 30), (.22, -20), (.33, 30), (.55, -30), (1, 0)), 0, 0), 'LBL': (24 * c, 0, 0), 'LBR': (16 * c, 0, 0), 'earL': (0, 30 * abs(c), 0), 'earR': (0, -30 * abs(c), 0)}
    m.anim('idle', 3.5, 28, idle); m.anim('walk', .6, 12, walk); m.anim('attack', .75, 14, attack)
    return m

def wing(m, s, b1, b2, O, spans, lead, trail, cols, pleat=.02, tip=None, feather=.16, dih=0., b3=None, split=(3, 99), th=.008, under=None, band=None):
    """Aile en accordéon : stations le long de l'envergure, plumes triangulaires au bord de fuite."""
    n = len(spans); L = []; T = []; B = []; M = []
    for i, x in enumerate(spans):
        y = O[1] + dih * x + (pleat if i % 2 else 0)
        L.append((s * (O[0] + x), y, O[2] + lead[i])); T.append((s * (O[0] + x), y - pleat * .4, O[2] + trail[i]))
        M.append(tuple(V(L[-1]).lerp(V(T[-1]), .3))); B.append(b1 if i < split[0] else (b2 if i < split[1] else b3))
    pts = L + M + T; tris = []; cf = []; cb = []; un = under or cols
    for i in range(n - 1):
        for (o, c) in ((0, band or cols[(i + 1) % len(cols)]), (n, cols[i % len(cols)])):
            a, b, c2, d = o + i, o + i + 1, o + n + i + 1, o + n + i
            tris += [(a, b, c2), (a, c2, d)] if i % 2 else [(a, b, d), (b, c2, d)]; cf += [c, c]; cb += [un[i % len(un)], un[(i + 1) % len(un)]]
    m.sheet(pts, tris, cf, cb, B * 3, (0, 1, 0), th)
    for i in range(n - 1):
        a, b = V(T[i]), V(T[i + 1]); w = (b - a); f = feather[i] if isinstance(feather, (list, tuple)) else feather
        mid = a.lerp(b, .55) + V(s * .12 * abs(w.x), 0, -f); bo = B[i] if i + 1 != split[0] and i + 1 != split[1] else B[i]
        up = a.lerp(b, .5) + V(0, pleat * .5, -f * .3)
        m.sheet([a, b, mid, up], [(0, 1, 3), (1, 2, 3), (2, 0, 3)], [tip, tip, mix(tip, '#ffffff', .12)], tip, bo, (0, 1, 0), th)

def crane():
    m = Model('crane', 6); W, C, K, R, G, L = '#fffdf6', '#e4e6ee', '#23233a', '#d8352a', '#e0a43a', '#3c3a4c'
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .78, 0)); m.bone('neck1', 'body', (0, .86, .2)); m.bone('neck2', 'neck1', (0, 1.1, .33)); m.bone('head', 'neck2', (0, 1.36, .3)); m.bone('tail', 'body', (0, .82, -.24))
    m.loft([[(0, .84, -.36)], S(-.2, .92, (.1, .84), (.06, .72), .74), S(.02, .95, (.14, .83), (.08, .66), .69), S(.18, .95, (.09, .86), (.05, .74), .76), [(0, .9, .29)]], 'body', [sides(W, C, C), sides(W, W, C), sides(W, W, C), sides(W, W, W)])
    m.limb([(0, .87, .15), (0, .98, .3), (0, 1.12, .34), (0, 1.26, .29), (0, 1.38, .29), (0, 1.44, .31)], [(.075, .1), (.05, .06), (.04, .045), (.034, .038), (.034, .04), 0], ['body', 'neck1', 'neck2', 'neck2', 'head', 'head'], [[W, W, C, W], [W, W, C, W], [K, W, W, K], [K, K, K, K], [W, K, K, W]])
    m.loft([[(0, 1.39, .24)], S(.3, 1.46, (.042, 1.41), (.03, 1.36), 1.36), S(.37, 1.43, (.026, 1.405), (.02, 1.375), 1.375), [(0, 1.375, .6)]], 'head', [sides(R, W, W), sides(R, W, W), sides(G, mix(G, K, .3), G)])
    m.kite((0, 1.462, .33), (0, 1.5, .2), (.03, 0, 0), [R, mix(R, W, .2)], R, 'head', (0, 1, .2), .35, ridge=.015)
    for i, a in enumerate((-.55, 0, .55)):
        m.kite((0, .86, -.24), (math.sin(a) * .18, .7 - abs(a) * .02, -.24 - .3 * math.cos(a)), (.05, 0, 0), [K, L], K, 'tail', (0, 1, -.2), .5, ridge=.02)
    for s, q in ((1, 'L'), (-1, 'R')):
        m.paste((s, 1.415, .335), (-s, 0, 0), .011, '#1a1420', 6, bone='head')
        a = m.bone('wing' + q, 'body', (s * .08, .9, .1)); b = m.bone('wing' + q + '2', a, (s * .42, .9, .1))
        wing(m, s, a, b, (.08, .9, .1), [0, .17, .34, .52, .7, .86], [.02, .07, .08, .05, -.03, -.15], [-.24, -.24, -.23, -.22, -.24, -.27], [W, C], .035, K, [.1, .12, .14, .16, .14], split=(2, 99), under=[C, W], band=W)
        g = m.bone('leg' + q, 'body', (s * .055, .7, .0)); g2 = m.bone('leg' + q + '2', g, (s * .055, .37, -.03))
        m.limb([(s * .055, .78, .02), (s * .055, .62, .0), (s * .055, .36, -.03)], [(.04, .05), (.02, .024), .014], g, [[W, C, C, W], [L] * 3], n=3)
        m.limb([(s * .055, .38, -.03), (s * .055, .02, .0)], [.014, .011], g2, L, n=3)
        for a2 in (-.5, 0, .5): m.limb([(s * .055, .018, -.01), (s * .055 + .12 * math.sin(a2), .004, .13 * math.cos(a2))], [.013, 0], g2, L, n=3)
        m.limb([(s * .055, .018, 0), (s * .055, .004, -.06)], [.011, 0], g2, L, n=3)
    fold = lambda k=0: {'wingL': (-62 + k, 84, 0), 'wingL2': (0, 6, 0, 0, 0, 0, .62), 'wingR': (-62 + k, -84, 0), 'wingR2': (0, -6, 0, 0, 0, 0, .62)}
    def idle(t):
        g = keys(t, (0, 0), (.45, 0), (.53, 1), (.6, .8), (.66, 1), (.78, 0), (1, 0))
        return fold(2 * sn(t * 2)) | {'body': (0, 0, 0, 0, .006 * sn(t * 2), 0), 'neck1': (18 * g + 2 * sn(t * 2), 0, 0), 'neck2': (24 * g, 10 * sn(t) * (1 - g), 0), 'head': (24 * g, 16 * sn(t, .1) * (1 - g), 0), 'tail': (6 * sn(t * 3), 0, 0),
                'legL': (-52 * keys(t, (0, 0), (.1, 1), (.38, 1), (.45, 0), (1, 0)), 0, 0), 'legL2': (100 * keys(t, (0, 0), (.1, 1), (.38, 1), (.45, 0), (1, 0)), 0, 0)}
    def walk(t):
        o = fold(3 * sn(t * 2)) | {'body': (3 * sn(t * 2), 0, 2 * sn(t), 0, .015 * abs(sn(t)), 0), 'neck1': (10 * sn(t * 2, .1), 0, 0), 'neck2': (-14 * sn(t * 2, .1), 0, 0), 'head': (4 * sn(t * 2, .1), 0, 0)}
        for q, ph in (('L', 0), ('R', .5)): o['leg' + q] = (30 * sn(t, ph) - 14 * max(0, -cs(t, ph)), 0, 0); o['leg' + q + '2'] = (56 * max(0, -cs(t, ph)), 0, 0)
        return o
    def fly(t):
        a = sn(t) * 38 + 6; b = sn(t, -.17) * 34 - 6
        return {'root': (0, 0, 0, 0, -.06 * sn(t, -.05), 0), 'body': (4, 0, 0), 'wingL': (8 * cs(t), 0, a), 'wingR': (8 * cs(t), 0, -a), 'wingL2': (0, 0, b), 'wingR2': (0, 0, -b), 'neck1': (56, 0, 0), 'neck2': (-6 + 4 * sn(t), 0, 0), 'head': (-34, 0, 0),
                'legL': (80, 0, 0), 'legR': (78, 0, 0), 'legL2': (8, 0, 0), 'legR2': (4, 0, 0), 'tail': (-14 + 6 * sn(t), 0, 0)}
    m.anim('idle', 5, 36, idle); m.anim('walk', 1.1, 14, walk); m.anim('fly', .9, 14, fly)
    return m

def giant_crane():
    m = Model('giant_crane', 9, ao_dist=.9, ao=.4); W, C, K, R, G, B, L = '#fffcf2', '#e6e2ea', '#2a2f63', '#d63a2c', '#e8b03c', '#5a78c4', '#8c6a35'
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, 1.5, 0)); m.bone('neck1', 'body', (0, 1.7, 1.15)); m.bone('neck2', 'neck1', (0, 2.45, 1.85)); m.bone('head', 'neck2', (0, 3.15, 2.05)); m.bone('tail', 'body', (0, 1.75, -1.0))
    def P(z, w, top, mid, bot, bw): return [(-w * .55, top, z), (w * .55, top, z), (w, mid, z), (bw, bot, z), (0, bot + .12, z), (-bw, bot, z), (-w, mid, z)]
    cols = [W, W, C, C, C, C, W]
    m.loft([[(0, 1.75, -1.45)], P(-1.0, .36, 1.92, 1.72, 1.36, .2), P(-.4, .64, 1.96, 1.66, 1.04, .32), P(.35, .68, 1.96, 1.66, .98, .32), P(.95, .44, 1.98, 1.75, 1.2, .2), [(0, 1.92, 1.5)]], 'body', [cols, cols, [W, G, W, C, C, W, G], cols, cols])
    # tapis de selle : dos plat
    q = [(-.42, 1.985, -.62), (.42, 1.985, -.62), (.46, 1.985, .5), (-.46, 1.985, .5)]
    m.sheet(q + [(0, 1.995, -.05)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], [R, mix(R, '#000000', .12), R, mix(R, '#000000', .12)], R, 'body', (0, 1, 0), .02)
    q = [(-.3, 2.0, -.5), (.3, 2.0, -.5), (.33, 2.0, .38), (-.33, 2.0, .38)]
    for i in range(4):
        a, b = V(q[i]), V(q[(i + 1) % 4]); ia, ib = a * .86 + V(0, 2.0 * .14, -.05 * .14), b * .86 + V(0, 2.0 * .14, -.05 * .14)
        m.sheet([a, b, ib, ia], [(0, 1, 2), (0, 2, 3)], G, G, 'body', (0, 1, 0), .008)
    for s in (1, -1):  # glands
        for z in (-.6, .48): m.limb([(s * .45, 1.98, z), (s * .66, 1.72, z), (s * .7, 1.45, z)], [.03, .05, 0], 'body', [[G], [R]], n=4)
    m.limb([(0, 1.7, .95), (0, 2.02, 1.55), (0, 2.45, 1.88), (0, 2.85, 1.95), (0, 3.15, 1.98), (0, 3.4, 2.02)], [(.36, .42), (.22, .27), (.16, .2), (.14, .17), (.13, .16), 0], ['body', 'neck1', 'neck2', 'neck2', 'head', 'head'],
           [[W, W, C, W], [W, W, C, W], [B, G, G, B], [K, K, K, K], [W, K, K, W]])
    m.loft([[(0, 3.22, 1.78)], S(2.02, 3.48, (.17, 3.28), (.12, 3.08), 3.1), S(2.3, 3.36, (.11, 3.24), (.08, 3.12), 3.13), S(2.7, 3.22, (.05, 3.17), (.04, 3.11), 3.12), [(0, 3.06, 3.15)]], 'head', [sides(R, W, W), sides(R, W, W), sides(G, mix(G, K, .25), G), sides(G, mix(G, K, .25), G)])
    m.kite((0, 3.46, 2.1), (0, 3.72, 1.5), (.13, 0, 0), [R, mix(R, W, .2)], R, 'head', (0, 1, .2), .35, ridge=.07, th=.02)
    for a in (-.75, -.38, 0, .38, .75):
        m.kite((0, 1.8, -.95), (math.sin(a) * 1.5, 1.9 - abs(a) * .25, -.95 - 1.75 * math.cos(a)), (.22 * math.cos(a), .0, -.2 * math.sin(a)), [K, B] if a else [R, mix(R, W, .15)], G, 'tail', (0, 1, 0), .55, ridge=.09, th=.02)
    for s, q in ((1, 'L'), (-1, 'R')):
        m.paste((s * 2, 3.27, 2.18), (-s, 0, 0), .045, '#1a1420', 8, bone='head'); m.paste((s * 2, 3.28, 2.19), (-s, 0, 0), .016, '#ffffff', 4, bone='head', off=.02)
        a = m.bone('wing' + q, 'body', (s * .5, 1.84, .3)); b = m.bone('wing' + q + '2', a, (s * 1.86, 1.84, .3)); c = m.bone('wing' + q + '3', b, (s * 3.2, 1.84, .3))
        sp = [0, .45, .9, 1.36, 1.8, 2.25, 2.7, 3.15, 3.6, 4.0]; ld = [.45, .62, .72, .74, .68, .55, .36, .1, -.25, -.65]; tr = [-1.0, -1.05, -1.05, -1.0, -.98, -.98, -1.02, -1.08, -1.15, -1.2]
        wing(m, s, a, b, (.5, 1.84, .3), sp, ld, tr, [W, C], .14, K, [.35, .4, .45, .5, .55, .6, .62, .6, .5], b3=c, split=(3, 6), under=[C, '#f4e3c4'], band=R, th=.02)
        # sceaux et losanges d'or sur les ailes
        for x, z, r in ((1.2, -.35, .16), (1.62, -.35, .13), (2.05, -.38, .16), (2.5, -.42, .13), (2.95, -.5, .15), (3.4, -.6, .12)):
            m.paste((s * x, 4, z), (0, -1, 0), r, G if x not in (1.62, 2.5, 3.4) else B, 4, .55 if x not in (1.62, 2.5, 3.4) else 1, off=.02)
        g = m.bone('leg' + q, 'body', (s * .22, 1.15, -.15)); g2 = m.bone('leg' + q + '2', g, (s * .22, .62, -.25))
        m.limb([(s * .22, 1.4, -.1), (s * .24, 1.0, -.15), (s * .22, .6, -.25)], [(.14, .22), (.08, .1), .05], g, [[W, C, C, W], [L, G, L, L]], n=4)
        m.limb([(s * .22, .66, -.25), (s * .22, .06, -.12)], [.05, .042], g2, [[L, G, L]], n=3)
        for a2 in (-.5, 0, .5): m.limb([(s * .22, .05, -.14), (s * .22 + .42 * math.sin(a2), .01, -.12 + .46 * math.cos(a2))], [.05, 0], g2, L, n=3)
        m.limb([(s * .22, .05, -.12), (s * .22, .01, -.36)], [.045, 0], g2, L, n=3)
    fold = lambda k=0.: {'wingL': (-30 + k, 62, -8), 'wingL2': (-14, 16, 0, 0, 0, 0, .8), 'wingL3': (0, 6, 0, 0, 0, 0, .7), 'wingR': (-30 + k, -62, 8), 'wingR2': (-14, -16, 0, 0, 0, 0, .8), 'wingR3': (0, -6, 0, 0, 0, 0, .7)}
    def idle(t): return fold(3 * sn(t)) | {'body': (0, 0, 0, 0, .03 * sn(t), 0), 'neck1': (3 * sn(t), 0, 0), 'neck2': (-3 * sn(t, .1), 12 * sn(t), 0), 'head': (4 * sn(t * 2), 18 * sn(t, .05), 0), 'tail': (5 * sn(t, .2), 0, 0)}
    def walk(t):
        o = fold(3 * sn(t * 2)) | {'body': (2 * sn(t * 2), 0, 2 * sn(t), 0, .06 * abs(sn(t)), 0), 'neck1': (7 * sn(t * 2, .1), 0, 0), 'neck2': (-9 * sn(t * 2, .1), 0, 0), 'head': (3 * sn(t * 2), 0, 0)}
        for q, ph in (('L', 0), ('R', .5)): o['leg' + q] = (26 * sn(t, ph) - 12 * max(0, -cs(t, ph)), 0, 0); o['leg' + q + '2'] = (50 * max(0, -cs(t, ph)), 0, 0)
        return o
    def fly(t):
        a, b, c = 24 * sn(t) + 4, 20 * sn(t, -.13) - 3, 18 * sn(t, -.26) - 2
        return {'root': (0, 0, 0, 0, -.18 * sn(t, -.04), 0), 'wingL': (5 * cs(t), 0, a), 'wingR': (5 * cs(t), 0, -a), 'wingL2': (0, 0, b), 'wingR2': (0, 0, -b), 'wingL3': (0, 0, c), 'wingR3': (0, 0, -c), 'neck1': (40, 0, 0), 'neck2': (6 + 3 * sn(t, .1), 0, 0), 'head': (-40 - 3 * sn(t), 0, 0),
                'legL': (84, 0, 0), 'legR': (82, 0, 0), 'legL2': (4, 0, 0), 'legR2': (6, 0, 0), 'tail': (-6 + 5 * sn(t, .2), 0, 0)}
    m.anim('idle', 4, 16, idle); m.anim('walk', 1.6, 14, walk); m.anim('fly', 2.0, 16, fly)
    return m

def koi():
    m = Model('koi', 12); W, R, G, C, K = '#fff8ec', '#e2432b', '#f0a63a', '#f3dcc6', '#23233a'
    m.bone('body', None, (0, .2, .06)); m.bone('tail1', 'body', (0, .2, -.04)); m.bone('tail2', 'tail1', (0, .2, -.18)); m.bone('fin', 'tail2', (0, .2, -.29))
    def Q(z, h, w, y=.2): return [(0, y + h, z), (w * .8, y + h * .5, z), (w, y - h * .1, z), (0, y - h * .95, z), (-w, y - h * .1, z), (-w * .8, y + h * .5, z)]
    f0 = len(m.f)
    m.loft([[(0, .19, .38)], Q(.31, .055, .05), Q(.2, .1, .08), Q(.06, .125, .09), Q(-.08, .105, .072), Q(-.2, .066, .042), Q(-.3, .042, .018)], ['body', 'body', 'body', 'body', 'tail1', 'tail2', 'fin'],
           [[G, W, W, W, W, G], [R, R, W, W, W, R], [R, W, C, C, R, R], [W, R, W, W, W, R], [R, R, W, W, R, W], [G, W, C, C, W, G]])
    taches = [(V(.03, .3, .2), .1), (V(-.05, .27, .02), .1), (V(.05, .26, -.1), .075), (V(-.01, .24, -.24), .06)]
    def robe(p, k):
        if p.z > .32: return G if p.y > .19 else W
        if p.y < .15: return C if p.z % .1 < .05 else W
        return (R if (p - V(.0, .02, 0)).y > .2 and m.r.random() < .8 else mix(R, G, .45)) if any((p - q).length < r for q, r in taches) else W
    m.paint(f0, robe)
    for a, l in ((.62, .27), (.22, .2), (-.22, .19), (-.62, .25)):
        c, s2 = math.cos(a), math.sin(a)
        m.kite((0, .2 + s2 * .03, -.28), (0, .2 + s2 * l, -.28 - c * l), (0, .035 * c, .035 * s2), [R, G] if abs(a) > .5 else [W, C], [G, R] if abs(a) > .5 else [C, W], 'fin', (1, 0, 0), .62, ridge=.02, th=.008)
    # nageoire dorsale pliée en accordéon
    top = [(0, .315, .12), (0, .44, .05), (0, .40, -.02), (0, .37, -.08), (0, .33, -.12), (0, .3, -.1), (0, .318, .02)]
    top = [(x + (.014 if i % 2 else -.0), y, z) for i, (x, y, z) in enumerate(top)]
    m.sheet(top, [(0, 1, 6), (1, 2, 6), (2, 3, 6), (3, 5, 6), (3, 4, 5)], [R, G, R, G, R], [G, R, G, R, G], 'body', (1, 0, 0), .008)
    for s, q in ((1, 'L'), (-1, 'R')):
        f = m.bone('fin' + q, 'body', (s * .07, .15, .15))
        m.kite((s * .06, .155, .16), (s * .25, .1, .03), (.02, .01, .06), [W, G], [C, G], f, (0, 1, 0), .6, ridge=.02)
        m.kite((s * .045, .12, -.02), (s * .13, .06, -.13), (.015, .0, .03), [W, C], [C, W], 'body', (0, 1, 0), .6, ridge=.01)
        m.paste((s, .222, .285), (-s, 0, 0), .017, K, 6, bone='body'); m.paste((s, .226, .288), (-s, 0, 0), .006, '#ffffff', 4, bone='body', off=.012)
        m.limb([(s * .025, .175, .345), (s * .06, .13, .37)], [.007, 0], 'body', G, n=3)
    def sw(t, a, p=0.): return {'body': (0, a * .35 * sn(t), 0), 'tail1': (0, -a * .7 * sn(t, -.1), 0), 'tail2': (0, -a * sn(t, -.2), 0), 'fin': (0, -a * 1.4 * sn(t, -.32), 0), 'finL': (0, p * sn(t), 18 * sn(t, .2)), 'finR': (0, p * sn(t), -18 * sn(t, .2))}
    m.anim('idle', 2.4, 16, lambda t: sw(t, 8, 6)); m.anim('swim', .7, 12, lambda t: sw(t, 22, 10))
    return m

def turtle():
    m = Model('turtle', 13); G, D, L, C, Y, K, S1 = '#4f9468', '#2f6650', '#7cb87c', '#f4e3bd', '#e2ae45', '#1f2a2a', '#b98f56'
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .25, 0)); m.bone('head', 'body', (0, .26, .42)); m.bone('tail', 'body', (0, .2, -.46))
    def H(r, y, rot=0., sx=.92, n=12): return [(math.sin(TAU * j / n + rot) * r * sx, y, math.cos(TAU * j / n + rot) * r * 1.06) for j in range(n)]
    m.loft([H(.36, .13), H(.5, .2), H(.515, .245), H(.46, .275)], 'body', [[S1, mix(S1, C, .3)], [C], [Y, C]], cap0=.02, cc0=C, cap1=None)
    # écailles : un hexagone au sommet, six grandes plaques bombées tout autour
    A = [V(p) for p in H(.465, .27)]; U = [V(p) for p in H(.23, .5, 0, .92, 6)]
    m.sheet([V(p) * 1 for p in A] + [V(p) for p in H(.2, .505, 0, .92, 12)], [t for j in range(12) for t in ((j, (j + 1) % 12, 12 + (j + 1) % 12), (j, 12 + (j + 1) % 12, 12 + j))], C, C, 'body', (0, 1, 0), .01)
    for j in range(6):
        a, b, c, u, w = A[2 * j], A[2 * j + 1], A[(2 * j + 2) % 12], U[(j + 1) % 6], U[j]
        P = [a, b, c, u, w]; ce = sum(P, V(0, 0, 0)) / 5; n = (ce - V(0, .15, 0)).normalized()
        P = [ce + (p - ce) * .86 + n * .03 for p in P]; P.append(ce + n * .085)
        cc = [G, D, G, L, G] if j % 2 else [D, G, L, G, D]
        m.sheet(P, [(i, (i + 1) % 5, 5) for i in range(5)], cc, C, 'body', n, .015)
        for i in range(5): m.sheet([P[i], P[(i + 1) % 5], ce + (P[(i + 1) % 5] - ce) * 1.05 - n * .035, ce + (P[i] - ce) * 1.05 - n * .035], [(0, 1, 2), (0, 2, 3)], D, D, 'body', P[i] + P[(i + 1) % 5] - ce * 2 + n * .01, .002)
    P = [p * .86 + V(0, .52 * .14 + .02, 0) for p in U]
    m.sheet(P + [V(0, .6, 0)], [(i, (i + 1) % 6, 6) for i in range(6)], [Y, mix(Y, C, .3)], Y, 'body', (0, 1, 0), .06, D)
    m.limb([(0, .22, .36), (0, .27, .52), (0, .31, .6)], [(.09, .08), (.075, .07), (.085, .075)], 'head', [[S1, C, C, S1]], n=4, rot=.785)
    m.loft([[(0, .33, .52)], S(.58, .41, (.09, .33), (.07, .26), .26), S(.67, .4, (.085, .33), (.06, .25), .25), [(0, .29, .79)]], 'head', [sides(G, S1, C), sides(L, S1, C), sides(G, S1, C)])
    m.kite((0, .21, -.46), (0, .12, -.66), (.045, 0, 0), [S1, D], C, 'tail', (0, 1, 0), .4, ridge=.02)
    for s, q in ((1, 'L'), (-1, 'R')):
        m.paste((s, .345, .665), (-s, 0, 0), .021, K, 6, bone='head'); m.paste((s, .35, .67), (-s, 0, 0), .007, '#ffffff', 4, bone='head', off=.012)
        f = m.bone('LF' + q, 'body', (s * .32, .2, .27)); b = m.bone('LB' + q, 'body', (s * .28, .19, -.3))
        for bo, p0, p1, p2, w in ((f, (s * .28, .2, .25), (s * .52, .12, .4), (s * .64, .0, .3), .1), (b, (s * .26, .19, -.28), (s * .42, .1, -.44), (s * .5, .0, -.5), .075)):
            m.limb([p0, p1, p2], [(.06, .05), (w, .04), 0], bo, [[L, S1, C, G], [S1, G, C, S1]], hint=(0, 0, 1))
            m.limb([V(p1) - V(0, .02, 0), V(p1).lerp(V(p2), .55) - V(0, .06, 0)], [(w * .5, .03), (.05, .02)], bo, S1)
    def idle(t): return {'body': (0, 0, 0, 0, .006 * sn(t), 0), 'head': (6 * sn(t * 2), 22 * sn(t), 0, 0, 0, -.08 * keys(t, (0, 0), (.6, 0), (.68, 1), (.8, 1), (.92, 0), (1, 0))), 'tail': (0, 20 * sn(t * 3), 0)}
    def walk(t): return {'body': (0, 3 * sn(t), 3 * sn(t), 0, .02 * abs(sn(t)), 0), 'head': (4 * sn(t * 2), -5 * sn(t), 0, 0, 0, .02 * sn(t * 2)), 'tail': (0, 16 * sn(t), 0),
        'LFL': (0, -28 * sn(t), 16 * max(0, cs(t))), 'LBR': (0, 24 * sn(t), -14 * max(0, cs(t))), 'LFR': (0, -28 * sn(t), -16 * max(0, -cs(t))), 'LBL': (0, 24 * sn(t), 14 * max(0, -cs(t)))}
    def swim(t):
        a = sn(t); return {'root': (4 * cs(t), 0, 0, 0, .03 * sn(t, -.1), 0), 'head': (-8 + 5 * sn(t), 0, 0, 0, 0, .04), 'LFL': (0, 26 * cs(t), 44 * a + 8), 'LFR': (0, -26 * cs(t), -44 * a - 8), 'LBL': (0, 18 * sn(t, .3), 22 * sn(t, .3)), 'LBR': (0, 18 * sn(t, .3), -22 * sn(t, .3)), 'tail': (10 * a, 0, 0)}
    m.anim('idle', 4, 26, idle); m.anim('walk', 1.6, 16, walk); m.anim('swim', 1.6, 14, swim)
    return m

def fox():
    m = Model('fox', 14); O, D, W, K, C = '#e8702a', '#c24f1c', '#fff4e0', '#3a2430', '#f6a45c'
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, .36, -.05)); m.bone('head', 'body', (0, .47, .2)); m.bone('tail1', 'body', (0, .4, -.28)); m.bone('tail2', 'tail1', (0, .42, -.48)); m.bone('tail3', 'tail2', (0, .5, -.68))
    m.loft([[(0, .4, -.34)], S(-.26, .46, (.075, .4), (.05, .28), .3), S(-.1, .47, (.1, .39), (.07, .25), .28), S(.1, .5, (.11, .41), (.07, .25), .28), S(.2, .51, (.075, .43), (.045, .3), .32), [(0, .42, .28)]], 'body',
           [sides(D, O, W), sides(O, D, W), sides(D, O, W), sides(O, O, W), sides(O, W, W)])
    m.kite((0, .5, .24), (0, .25, .19), (.07, 0, 0), [W, mix(W, C, .3)], bone='body', face=(0, 0, 1), t=.3, ridge=.05)
    # tête : le triangle de renard en papier
    H = [(0, .62, .2), (.14, .585, .22), (.06, .465, .3), (0, .45, .3), (-.06, .465, .3), (-.14, .585, .22)]
    m.loft([[(0, .55, .12)], H, S(.35, .575, (.07, .53), (.045, .46), .455), [(0, .47, .5)]], 'head', [sides(D, O, W), [O, W, W, W, W, O], [C, W, W, W, W, C]])
    m.wad((0, .472, .495), .018, 'head', K, n=8, rough=.1)
    m.limb([(0, .42, -.24), (0, .39, -.4), (0, .44, -.56), (0, .56, -.7), (0, .72, -.76)], [(.03, .03), (.08, .075), (.105, .1), (.075, .075), 0], ['body', 'tail1', 'tail2', 'tail3', 'tail3'], [[O, D, D, O], [D, O, O, C], [O, C, D, O], [W, W, mix(W, C, .25), W]], n=4, cap0=None)
    for s, q in ((1, 'L'), (-1, 'R')):
        e = m.bone('ear' + q, 'head', (s * .09, .6, .2))
        m.limb([(s * .088, .585, .2), (s * .115, .775, .165)], [(.062, .035), 0], e, [[O, O, D, D] if s > 0 else [D, D, O, O]], n=4, rot=.785)
        m.sheet([(s * .058, .61, .232), (s * .122, .598, .228), (s * .113, .72, .19)], [(0, 1, 2)], K, K, e, (0, 0, 1), .004)
        m.paste((s * .062, .545, 1), (0, 0, -1), .017, K, 4, bone='head', stretch=1.5, rot=s * .5)
        for z, n in ((.11, 'LF' + q), (-.2, 'LB' + q)):
            u = m.bone(n, 'body', (s * .06, .32, z)); r = .06 if z > 0 else .085
            m.limb([(s * .055, .43, z), (s * .075, .32, z), (s * .062, .17, z + (0 if z > 0 else -.03)), (s * .06, .03, z)], [0, (.032, r), (.02, .026), (.018, .022)], u, [[O, D, O, O], [O, D, W, O], [K] * 4])
            m.limb([(s * .06, .035, z - .015), (s * .06, .0, z + .06)], [(.022, .022), (.02, .008)], u, K)
    T = lambda t, a, y: {'tail1': (y, a * sn(t), 0), 'tail2': (0, a * sn(t, -.12), 0), 'tail3': (0, a * 1.2 * sn(t, -.24), 0)}
    def idle(t):
        g = keys(t, (0, 0), (.5, 0), (.6, 1), (.8, 1), (.9, 0), (1, 0))
        return T(t * 2 % 1, 16, 4) | {'body': (0, 0, 0, 0, .004 * sn(t * 2), 0), 'head': (3 * sn(t * 2), 12 * sn(t) * (1 - g), 20 * g), 'earL': (0, 0, 18 * max(0, sn(t * 4)) * (t < .5)), 'earR': (0, 0, -18 * g)}
    def walk(t): return trot(t, 36, .95) | T(t, 12, -14 + 5 * sn(t * 2)) | {'body': (3 * sn(t * 2), 0, 0, 0, .03 * abs(sn(t)), 0), 'head': (5 - 4 * sn(t * 2, .1), 0, 0), 'earL': (-12, 0, 0), 'earR': (-12, 0, 0)}
    m.anim('idle', 4, 32, idle); m.anim('walk', .55, 12, walk)
    return m
TOUS = dict(hare=hare, deer=deer, boar=boar, crane=crane, koi=koi, turtle=turtle, fox=fox, midnight=midnight, giant_crane=giant_crane)
