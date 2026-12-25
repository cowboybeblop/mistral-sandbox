# Terres Pliées — les compagnons : bêtes pliées par le joueur, reconnaissables à leur harnachement.
from origami import *
import animaux as A
VERM, VERM2, OR, OR2, OR3, INDIGO, INDIGO2, BOIS, BOIS2, BOIS3, CREME = '#d0432f', '#9c2c24', '#efb93f', '#c4862a', '#ffe08a', '#2f4a9a', '#22356f', '#a8743f', '#8a5a30', '#c99a5c', '#fff4e0'

def boite(m, lo, hi, bone, col, edge=None, e=.012):
    """Petite boîte de papier, arêtes dorées en option."""
    (x0, y0, z0), (x1, y1, z1) = lo, hi
    m.loft([[(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)], [(x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1)]], bone, col)
    if edge:
        for x in (x0, x1):
            for z in (z0, z1): m.limb([(x, y0 - .002, z), (x, y1 + .002, z)], [e, e], bone, edge, n=4, rot=.785)

def pal_fox():
    m = A.fox(); m.key = 'pal_fox'
    # foulard indigo noué, bout qui flotte, grelot d'or
    R = lambda y, z, a, b, n=8: [(math.sin(TAU * j / n) * a, y + math.cos(TAU * j / n) * b * .55, z + math.cos(TAU * j / n) * -b * .3) for j in range(n)]
    m.loft([R(.455, .235, .075, .1), R(.45, .2, .112, .135), R(.43, .16, .118, .145), R(.42, .125, .085, .11)], 'body', [[INDIGO, INDIGO2], [INDIGO, '#3f5fb8'], [INDIGO2, INDIGO]], cap0=None, cap1=None)
    e = m.bone('foulard', 'body', (.05, .5, .1)); f = m.bone('foulard2', e, (.09, .5, -.06))
    m.kite((.04, .5, .14), (.11, .5, -.08), (.03, .035, 0), [INDIGO, '#3f5fb8'], INDIGO2, e, (0, 1, .2), .45, ridge=.012)
    m.kite((.1, .5, -.05), (.15, .47, -.3), (.045, .02, 0), [INDIGO, OR], INDIGO2, f, (0, 1, .2), .6, ridge=.014)
    m.wad((0, .335, .3), .028, 'body', [OR, OR3, OR2], n=12, rough=.06)
    idle, walk = m.anims['idle'][1], m.anims['walk'][1]
    for K, a, y in ((idle, 7, 0), (walk, 20, 16)):
        for i, k in enumerate(K[:-1]): t = i / (len(K) - 1); k['foulard'] = (y + a * .4 * sn(t * 2), a * sn(t * 2), 0); k['foulard2'] = (y * .4, a * sn(t * 2, -.2), 0)
    return m

def pal_turtle():
    m = A.turtle(); m.key = 'pal_turtle'
    # sangles vermillon, coffre sur la carapace, lanterne à l'avant
    for s in (1, -1): m.sheet([(s * .47, .27, .06), (s * .47, .27, -.06), (s * .2, .56, -.06), (s * .2, .56, .06)], [(0, 1, 2), (0, 2, 3)], VERM, VERM2, 'body', (s, .8, 0), .02)
    b = m.bone('coffre', 'body', (0, .56, 0)); c = m.bone('couvercle', b, (0, .83, -.17))
    d0 = len(m.v)
    boite(m, (-.24, .57, -.17), (.24, .83, .17), b, [[BOIS, BOIS3]], OR2, .02)
    m.loft([[(-.25, .83, -.18), (.25, .83, -.18), (.25, .83, .18), (-.25, .83, .18)], [(-.23, .9, -.14), (.23, .9, -.14), (.23, .9, .14), (-.23, .9, .14)], [(-.21, .93, -.06), (.21, .93, -.06), (.21, .93, .06), (-.21, .93, .06)]], c, [[BOIS2, BOIS], [BOIS3, BOIS]])
    for x in (-.15, .15): m.sheet([(x - .03, .57, .176), (x + .03, .57, .176), (x + .03, .85, .19), (x - .03, .85, .19)], [(0, 1, 2), (0, 2, 3)], VERM, VERM2, b, (0, 0, 1), .01)
    m.paste((0, .79, 1), (0, 0, -1), .05, OR, 4, bone=b, off=.02); m.paste((0, .79, 1), (0, 0, -1), .022, '#6a4418', 4, bone=b, off=.03)
    m.limb([(.2, .86, .1), (.3, 1.1, .22), (.3, 1.12, .4)], [.016, .014, .01], b, BOIS2, n=4); l = m.bone('lanterne', b, (.3, 1.11, .39))
    m.limb([(.3, 1.1, .39), (.3, 1.04, .39)], [.005, .005], l, OR2, n=3)
    m.loft([[(.3 + math.sin(TAU * j / 6) * r, y, .39 + math.cos(TAU * j / 6) * r) for j in range(6)] for y, r in ((1.05, .035), (1.01, .075), (.93, .08), (.88, .04))], l, [['!#ffb347', '!#ffd27a'], ['!#ff9a3c', '!#ffc060'], ['!#ffb347', '!#ff9a3c']], cc0=OR2, cc1=OR2)
    m.v[d0:] = [V(v.x, v.y - .075, v.z) for v in m.v[d0:]]
    for q in (b, c, l): p, h = m.bones[q]; m.bones[q] = (p, h - V(0, .075, 0))
    for n, a in (('idle', 5), ('walk', 14), ('swim', 9)):
        K = m.anims[n][1]
        for i, k in enumerate(K[:-1]): t = i / (len(K) - 1); k['lanterne'] = (a * sn(t * 2), 0, a * .7 * sn(t * 2, .25))
    m.anim('ouvre', .7, 12, lambda t: {'couvercle': (keys(t, (0, 0), (.35, -72), (.6, -66), (1, 0)), 0, 0), 'body': (0, 0, 0, 0, -.02 * keys(t, (0, 0), (.3, 1), (1, 0)), 0), 'head': (-14 * keys(t, (0, 0), (.4, 1), (1, 0)), 0, 0)})
    return m

def pal_deer():
    m = A.cervid('pal_deer', 21, 1.12, ('#e9dcc0', '#fbf3e0', '#ffffff', '#3a3355', '#d8a63a', '#e8b23a', '#2f4a9a')); k = 1.12
    T = lambda x, y, z: (x, y, z)
    # tapis, selle et étrivières ; repère local (le modèle met à l'échelle)
    q = [(-.205, 1.0, -.24), (-.1, 1.135, -.24), (0, 1.15, -.24), (.1, 1.135, -.24), (.205, 1.0, -.24)]; w = [(x, y + .02, .16) for x, y, _ in q]
    m.sheet(q + w, [t for i in range(4) for t in ((i, i + 1, 6 + i), (i, 6 + i, 5 + i))], [VERM, '#dd5a42'], VERM2, 'body', (0, 1, 0), .02, OR)
    for s in (1, -1):
        m.sheet([(s * .205, 1.0, -.24), (s * .205, 1.02, .16), (s * .222, .8, .1), (s * .222, .74, -.04), (s * .222, .8, -.18)], [(0, 1, 2), (0, 2, 3), (0, 3, 4)], [VERM, '#dd5a42', VERM], VERM2, 'body', (s, 0, 0), .014, OR)
        m.paste((s, .9, -.04), (-s, 0, 0), .05, OR3, 4, .5, bone='body', off=.02)
        m.limb([(s * .19, 1.05, -.02), (s * .235, .86, 0), (s * .235, .66, .02)], [.012, .012, .012], 'body', BOIS2, n=3); m.limb([(s * .2, .65, .02), (s * .28, .65, .02)], [.022, .022], 'body', OR2, n=4)
    m.loft([[(-.13, 1.13, -.22), (.13, 1.13, -.22), (.15, 1.25, -.25), (-.15, 1.25, -.25)], [(-.15, 1.13, -.12), (.15, 1.13, -.12), (.14, 1.18, -.12), (-.14, 1.18, -.12)], [(-.14, 1.14, .04), (.14, 1.14, .04), (.12, 1.185, .04), (-.12, 1.185, .04)], [(-.08, 1.15, .13), (.08, 1.15, .13), (.06, 1.27, .15), (-.06, 1.27, .15)]], 'body', [[BOIS, BOIS3, BOIS, BOIS3], [BOIS3, BOIS], [BOIS, BOIS2]])
    # licol, rênes, grelots
    for s in (1, -1):
        m.limb([(s * .058, 1.36, .62), (s * .1, 1.3, .3), (s * .06, 1.24, .13)], [.009, .009, .009], 'neck', VERM2, n=3)
        m.wad((s * .1, 1.03, .42), .022, 'neck', [OR, OR3], n=8, rough=.05)
    m.wad((0, .96, .5), .03, 'neck', [OR, OR3, OR2], n=10, rough=.05)
    for a, b in m.anims.items(): pass
    m.anim('run', .46, 12, lambda t: A.gallop(t, k))
    m.anim('jump', .7, 10, lambda t: {'body': (-16 * cs(t * .5), 0, 0), 'neck': (18 * cs(t * .5), 0, 0), 'LFL': (-58, 0, 0), 'LFR': (-46, 0, 0), 'LFL2': (74, 0, 0), 'LFR2': (60, 0, 0), 'LBL': (38, 0, 0), 'LBR': (46, 0, 0), 'LBL2': (20, 0, 0), 'LBR2': (12, 0, 0), 'tail': (50, 0, 0)}, False)
    return m
TOUS = dict(pal_fox=pal_fox, pal_turtle=pal_turtle, pal_deer=pal_deer)
