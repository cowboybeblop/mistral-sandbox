# Terres Pliées — matières du Théâtre d'Ombres : carton noir, toile éclairée, velours de papier, calques, ombre et lueur.
import numpy as np
import matieres as M
from matieres import P, mat, mul, mix, scatter, leafs, corolla
from origami import carte, pli, onde, planches, rouleau, tranche, CRAFT
from papier import *

def etoile(cx, cy, r, k=.42, n=5, a0=-1.5708): return [(cx + np.cos(a0 + i * np.pi / n) * (r if i % 2 == 0 else r * k), cy + np.sin(a0 + i * np.pi / n) * (r if i % 2 == 0 else r * k)) for i in range(2 * n)]
def bord(t, w, c, lift=1.4, gl=None):
    for r in ((0, 0, 128, w), (0, 128 - w, 128, 128), (0, 0, w, 128), (128 - w, 0, 128, 128)): t.sheet(t.rect(*r, wrap=False), c, lift, sh=.4, sr=1.4, gl=gl)

@mat('card_top')
def _(t): carte(t, '#57496a', 4, 70); pli(t, 2, .15, 5, trait=.3); M.scraps(t, 4, ('#66567c', '#4b3e5c'), (2.5, 5), .5, .8)
@mat('card_black')
def _(t): carte(t, '#352c42', 3, 60); pli(t, 2, .13, 4, trait=.18)
@mat('card_grey')
def _(t): # carton-pâte : tranches de carton gris, cannelures visibles
    carte(t, '#7b6f86', 4, 60); pli(t, 2, .16, 5, trait=.25)
    for y in (26, 90): m = t.rect(0, y, S, y + 12); t.ink(m, '#5d5268', .9, -1.); q = np.abs(((xx + (yy - y) * .0) % 16) - 8); t.ink(m * smooth(3.4, 2.2, np.abs(q - (yy - y - 1) * .72)), '#a497ae', .9)
@mat('ore_sequin')
def _(t):
    P['card_grey'](t)
    for i in range(9): x, y, r = t.u(8, 120), t.u(8, 120), t.u(7, 12); c = t.pick(['#ffd35c', '#ff8fb0', '#7fe3ea', '#ffe9a8']); t.sheet(t.disc(x, y, r), c, 1.4, sh=.5, gl=.95, em=.38); t.ink(t.disc(x - r * .28, y - r * .28, r * .34), '#ffffff', .75); t.ink(t.disc(x + r * .1, y + r * .1, 1.5), mul(c, .45), .9)
@mat('stage')
def _(t):
    planches(t, '#a56a45', '#8c5537', 4)
    for y in range(4):
        for x in (10 + (y % 2) * 40, 74 + (y % 2) * 40): t.ink(t.disc(x, y * 32 + 16, 2.), '#5f3622', .85, -.8)
@mat('trap')
def _(t): # trappe : planches cerclées, ressort dessiné, flèche
    planches(t, '#c98a4f', '#ad7140', 4, False); bord(t, 12, '#3a3043', 2.); bord(t, 4, '#eab64a', 1., gl=.9)
    z = [(34 + (i % 2) * 60, 96 - i * 9) for i in range(6)]; t.ink(t.lines([z], 7.), '#5d2f24', .5); t.ink(t.lines([z], 5.), '#f2d59a', 1.); t.sheet(t.poly([(64, 18), (88, 44), (40, 44)]), '#e2503f', 1.6, sh=.5)
@mat('curtain')
def _(t): # velours de papier : grands plis verticaux
    carte(t, '#c2363a', 3, 30); u = (xx + .5) / S * 4 % 1; w = np.sin(u * 6.2832); t.gx += w * .85; t.col *= (1 - .30 * (.5 - .5 * np.cos(u * 6.2832 + .6)) ** 1.4)[..., None]; t.col += (np.clip(np.cos(u * 6.2832 - .9), 0, 1) ** 6 * 26)[..., None]; e = t.lines([[(x, 0), (x, S)] for x in (0, 32, 64, 96)], 1.2); t.ink(e, '#7d1c28', .8, -.6)
@mat('curtain_top')
def _(t): carte(t, '#a92d34', 3, 30); onde(t, 8, .6, 14); 
@mat('screen')
def _(t): # toile tendue, éclairée par l'arrière
    carte(t, '#ffeec4', 3, 70); r = np.hypot(xx - 63.5, yy - 63.5) / 90; t.col += (hexa('#ffffff') - t.col) * (smooth(1.0, .0, r) * .55)[..., None]; t.em[:] = .34 + .10 * smooth(1.1, .1, r); g = np.minimum(np.abs((xx % 8) - 4), np.abs((yy % 8) - 4)); t.col -= (smooth(1.0, .0, g) * 7)[..., None]
    t.ink(t.lines([[(0, 0), (S, 0)], [(0, 0), (0, S)]], 2.4), '#c99a5a', .55, -.5)
@mat('proj_top')
def _(t): carte(t, '#3a3448', 3, 40); bord(t, 10, '#4d455e', 1.6); [t.ink(t.rect(28, y, 100, y + 5), '#1f1a29', .9, -1.) for y in (38, 52, 66, 80)]
def projo(t, on):
    carte(t, '#3a3448', 3, 40); bord(t, 9, '#4d455e', 1.6)
    for x, y in ((9, 9), (119, 9), (9, 119), (119, 119)): t.ink(t.disc(x, y, 2.6), '#eab64a', 1.)
    t.sheet(t.disc(64, 64, 47), '#eab64a' if on else '#8d7a5c', 2., sh=.5, gl=.9); t.sheet(t.disc(64, 64, 41), '#2a2436', -1., sh=0)
    for r, a, b in ((37, '#fff0bd', '#574e6b'), (27, '#fff8dc', '#4a425c'), (15, '#ffffff', '#6a607f')): t.sheet(t.disc(64, 64, r), a if on else b, 1., sh=.25, gl=.95, em=(.62 if on else None))
    if on: t.em = np.maximum(t.em, smooth(41, 30, np.hypot(xx - 63.5, yy - 63.5)) * .9)
    else: t.ink(t.poly([(40, 60), (60, 40), (66, 42), (42, 66)]), '#a79dbb', .7)
P['proj_on'] = lambda t: projo(t, True); P['proj_off'] = lambda t: projo(t, False)
def calque(c):
    def f(t): t.col[:] = hexa(c); pli(t, 2, .16, 9, trait=.7); t.gl[:] = .8; t.a[:] = .55; t.paper(2, 24); m = t.rect(0, 0, S, S, wrap=False) - t.rect(5, 5, S - 5, S - 5, wrap=False); t.ink(m, mul(c, .72), .8); t.keep = 0
    return f
for _n, _c in dict(red='#e2523f', blue='#3f7fd2', green='#4fb06a', gold='#f4b63a').items(): P['calque_' + _n] = calque(_c)
@mat('log_shadow')
def _(t): carte(t, '#3a2f49', 3, 30); onde(t, 8, .5, 9); t.ink(t.lines([[(28, 0), (31, 50), (27, 90), (28, S)], [(92, 0), (89, 40), (94, 80), (92, S)]], 1.4), '#5b4b70', .8)
@mat('log_shadow_top')
def _(t): rouleau(t, '#6a5980', '#3a2f49')
@mat('leaves_shadow')
def _(t): # dentelle découpée
    t.col[:] = hexa('#4a3d5e'); t.keep = 0; pli(t, 2, .3, 9, trait=.4); leafs(t, scatter(t, 9, (15, 22), (10, 14)), '#5d4e74', '#413553', 1.2, .4)
@mat('shade')
def _(t): # l'ombre : violet profond, spirales pâles
    carte(t, '#4b3a86', 3, 40); pli(t, 2, .24, 12, trait=.35); L = []
    for cx, cy, s in ((40, 44, 1), (94, 92, -1)): q = np.linspace(.6, 11, 60); L.append([(cx + np.cos(z * s) * z * 2.3, cy + np.sin(z * s) * z * 2.3) for z in q])
    m = t.lines(L, 2.); t.ink(m, '#8d77d8', .8); t.em = np.maximum(t.em, m * .16); bord(t, 4, '#6d58b4', 1.)
@mat('glow')
def _(t): # la lueur : papier de lampion
    carte(t, '#ffd98a', 3, 60); r = np.hypot(xx - 63.5, yy - 63.5); t.col += (hexa('#fff8df') - t.col) * (smooth(66, 8, r) * .85)[..., None]; t.em[:] = .40 + .16 * smooth(70, 10, r)
    for a in np.arange(0, 6.28, .7854): t.ink(t.lines([[(64 + np.cos(a) * 24, 64 + np.sin(a) * 24), (64 + np.cos(a) * 44, 64 + np.sin(a) * 44)]], 3.), '#f0a53c', .85)
    t.ink(t.ring(64, 64, 17, 3.), '#f0a53c', .9); bord(t, 4, '#f3b552', 1.)
@mat('press_top')
def _(t): planches(t, '#7a4e33', '#643d27', 4, False); t.sheet(t.disc(64, 64, 44), '#8d96a8', 2., sh=.5, gl=.9); t.sheet(t.disc(64, 64, 34), '#c9483b', 1.4, sh=.5, gl=.6); t.sheet(t.poly(etoile(64, 64, 24)), '#e88a70', 1., sh=.3, gl=.6)
@mat('press')
def _(t):
    planches(t, '#7a4e33', '#643d27', 4, False)
    for x in (10, 106): t.sheet(t.rect(x, 0, x + 12, S, wrap=False), '#8d96a8', 1.8, sh=.5, gl=.85)
    t.sheet(t.rect(58, 0, 70, 52, wrap=False), '#aab2c2', 1.8, sh=.5, gl=.9); t.sheet(t.rect(34, 48, 94, 66, wrap=False), '#eab64a', 2., sh=.5, gl=.9); m = t.disc(64, 88, 24, 15); t.sheet(m, '#c9483b', 1.8, sh=.55, gl=.6); t.sheet(t.poly(etoile(64, 88, 11)), '#f0a08a', .8, sh=.25); t.sheet(t.rect(24, 104, 104, 114, wrap=False), '#f4ead2', 1.4, sh=.4)
@mat('moon_block')
def _(t):
    carte(t, '#f7e6ae', 3, 70); pli(t, 2, .14, 5, trait=.5); t.em[:] = .30
    for x, y, r in ((36, 40, 13), (92, 30, 8), (84, 88, 16), (28, 98, 8)): t.sheet(t.disc(x, y, r), '#e6cd86', -1., sh=0, em=.22); t.ink(t.ring(x, y, r, 1.6), '#cba95c', .7)
# plantes découpées (repris en volume dans le jeu ; ces images servent aux icônes et aux secours)
@mat('cutgrass')
def _(t): M.blades(t, 26, '#6d5b86', y=S + 2, h=(40, 100), w=(6, 10), lean=(-26, 26), x=(8, 120), lift=1.3, sh=.4)
@mat('cutflower')
def _(t): M.stem(t, 50, '#55466b', '#40344f'); t.sheet(t.poly(etoile(64, 44, 34, .5, 6)), '#ffc65a', 2., sh=.3, em=.4); t.sheet(t.disc(64, 44, 9), '#fff0bf', 1., sh=.2, em=.5)
@mat('star_hang')
def _(t): t.sheet(t.rect(63, 0, 65, 34, wrap=False), '#e9d9b0', .6, sh=0); t.sheet(t.poly(etoile(64, 70, 44)), '#ffd35c', 2., sh=.3, em=.55); t.ink(t.poly(etoile(64, 70, 22)), '#fff2c4', .8)
@mat('rope')
def _(t):
    m = t.rect(54, 0, 74, S, wrap=False); t.sheet(m, '#d9bb84', 2., sh=0)
    for y in range(-20, 140, 14): t.ink(t.lines([[(54, y + 12), (74, y)]], 3.) * m, '#a07e48', .85, -.6)
