"""Accès au moteur Rust : des milliers de parties menées de front."""
import ctypes as C
import os
import pathlib
import subprocess
import sys

import numpy as np

ICI = pathlib.Path(__file__).resolve().parent
CRATE = ICI.parent / "moteur"
NOM = {"win32": "tarot.dll", "darwin": "libtarot.dylib"}.get(sys.platform, "libtarot.so")
LIB = pathlib.Path(os.environ.get("TAROT_LIB") or CRATE / "target" / "release" / NOM)
if not LIB.exists():
    subprocess.run(["cargo", "build", "--release"], cwd=CRATE, check=True)
_l = C.CDLL(str(LIB))

_p = C.c_void_p
_l.t_dims.argtypes = [_p]
_l.t_nouvelles.argtypes = [C.c_size_t, _p, C.c_float, _p]
_l.t_nouvelles.restype = _p
_l.t_liberer.argtypes = [_p]
_l.t_voir.argtypes = [_p, _p, C.c_size_t, _p, _p, _p, _p]
_l.t_agir.argtypes = [_p, _p, C.c_size_t, _p, _p]
_l.t_agir.restype = C.c_int64
_l.t_bot.argtypes = [_p, _p, C.c_size_t, C.c_int32, C.c_uint32, _p]
_l.t_resultats.argtypes = [_p, _p]
_l.t_mondes.argtypes = [_p, _p, C.c_size_t, C.c_size_t, _p]
_l.t_mondes.restype = _p
_l.t_copier.argtypes = [_p, _p, C.c_size_t]
_l.t_copier.restype = _p
_l.t_encheres.argtypes = [_p, _p, C.c_size_t, _p]
_l.t_encheres.restype = _p
# Absentes d'une bibliothèque compilée avant leur ajout.
if hasattr(_l, "t_brut"):
    _l.t_brut.argtypes = [_p, C.c_int64, _p]
    _l.t_chien.argtypes = [_p, C.c_int64, _p]
if hasattr(_l, "t_resoudre"):
    _l.t_resoudre.argtypes = [_p, C.c_int64, _p, _p, C.c_size_t, C.c_uint64, _p, _p]
    _l.t_resoudre.restype = C.c_size_t

if hasattr(_l, "t_corriger"):
    _l.t_alphamu.argtypes = [_p, C.c_int64, _p, C.c_size_t, C.c_uint32, C.c_size_t, C.c_uint64, _p]
    _l.t_alphamu.restype = C.c_size_t
    _l.t_reseau.argtypes, _l.t_reseau.restype = [C.c_char_p, C.c_size_t], _p
    _l.t_simuler.argtypes = [_p, _p, C.c_size_t, _p, _p, C.c_uint8, _p, _p, C.c_size_t, C.c_float, C.c_float, _p]
    _l.t_equivalents.argtypes = [_p, _p, C.c_size_t, _p]
    _l.t_fr2_lire.restype = _p
    _l.t_fr2_lire.argtypes = [C.c_char_p, C.c_size_t]
    _l.t_fr2.argtypes = [_p, _p, C.c_size_t, _p, _p, _p]
    _l.t_corriger.argtypes = [_p, _p, C.c_size_t, C.c_uint64, _p]
    _l.t_deviner.argtypes = [_p, _p, C.c_size_t, _p, _p, _p, _p]

if hasattr(_l, "t_suite"):
    _l.t_parties.argtypes = [_p, _p]
    _l.t_rejouer.argtypes = [C.c_size_t] + [_p] * 6
    _l.t_suite.argtypes, _l.t_suite.restype = [C.c_char_p, C.c_size_t], _p
    _l.t_suivre.argtypes = [_p, _p, C.c_uint8, _p]
    _l.t_imaginer.argtypes, _l.t_imaginer.restype = [_p, _p, C.c_size_t, _p, C.c_size_t], _p

if hasattr(_l, "t_champion"):
    _l.t_champion_lire.argtypes, _l.t_champion_lire.restype = [C.c_char_p, C.c_size_t], _p
    _l.t_champion.argtypes = [_p, _p, C.c_size_t, _p, C.c_size_t, _p, _p]

_d = np.zeros(8, np.int64)
_l.t_dims(_d.ctypes.data)
D_COULEUR, D_ATOUT, D_GENERAL, D_VUE, D_SEC_COULEUR, D_SEC_ATOUT, D_SECRET, N_ACTIONS = map(int, _d)

ENCHERES, ECART, POIGNEE, JEU, FIN = range(5)
MULT = np.array([0, 1, 2, 4, 6], np.float32)
HASARD, REGLES, MONTE_CARLO = range(3)
# Colonnes de `infos`
JOUEUR, PHASE, CONTRAT, PRENEUR, PLI, N_LEGALES = range(6)


class Tables:
    """Un lot de parties. Les donnes ne dépendent que des graines."""

    def __init__(self, graines=None, force=0.0, _ptr=None, _n=0):
        if _ptr is not None:
            self.ptr, self.n = _ptr, _n
            return
        g = np.ascontiguousarray(graines, np.uint64)
        self.n = len(g)
        self.imposees = np.zeros(self.n, np.uint8)
        self.ptr = _l.t_nouvelles(self.n, g.ctypes.data, force, self.imposees.ctypes.data)

    def __del__(self):
        if getattr(self, "ptr", None):
            _l.t_liberer(self.ptr)
            self.ptr = None

    def voir(self, idx, secret=False):
        idx = np.ascontiguousarray(idx, np.int64)
        n = len(idx)
        vue = np.empty((n, D_VUE), np.uint8)
        sec = np.empty((n, D_SECRET), np.uint8) if secret else None
        leg = np.empty((n, N_ACTIONS), np.uint8)
        inf = np.empty((n, 6), np.uint8)
        _l.t_voir(self.ptr, idx.ctypes.data, n, vue.ctypes.data,
                  sec.ctypes.data if secret else None, leg.ctypes.data, inf.ctypes.data)
        return vue, sec, leg, inf

    def agir(self, idx, actions):
        idx = np.ascontiguousarray(idx, np.int64)
        act = np.ascontiguousarray(actions, np.int64)
        assert len(idx) == len(act)
        fin = np.zeros(len(idx), np.uint8)
        fautes = _l.t_agir(self.ptr, idx.ctypes.data, len(idx), act.ctypes.data, fin.ctypes.data)
        if fautes:
            raise ValueError(f"{fautes} action(s) illégale(s)")
        return fin.astype(bool)

    def bot(self, idx, bot, mondes=0):
        idx = np.ascontiguousarray(idx, np.int64)
        act = np.empty(len(idx), np.int64)
        _l.t_bot(self.ptr, idx.ctypes.data, len(idx), bot, mondes, act.ctypes.data)
        return act

    def resultats(self):
        """(n, 8) : quatre scores, preneur, contrat, points d'attaque, bouts."""
        r = np.empty((self.n, 8), np.int32)
        _l.t_resultats(self.ptr, r.ctypes.data)
        return r

    def mondes(self, idx, m, croyance=None):
        idx = np.ascontiguousarray(idx, np.int64)
        b = None if croyance is None else np.ascontiguousarray(croyance, np.float32)
        return Tables(_ptr=_l.t_mondes(self.ptr, idx.ctypes.data, len(idx), m, None if b is None else b.ctypes.data),
                      _n=len(idx) * m)

    def copier(self, idx):
        idx = np.ascontiguousarray(idx, np.int64)
        return Tables(_ptr=_l.t_copier(self.ptr, idx.ctypes.data, len(idx)), _n=len(idx))

    def encheres(self, idx):
        """États où chacun a parlé, et (joueur, action) pour chacun des 4 rangs."""
        idx = np.ascontiguousarray(idx, np.int64)
        qui = np.empty((4 * len(idx), 2), np.uint8)
        t = Tables(_ptr=_l.t_encheres(self.ptr, idx.ctypes.data, len(idx), qui.ctypes.data), _n=4 * len(idx))
        return t, qui

    def brut(self, i):
        """État complet de la partie `i` (voir `t_brut`) et son chien."""
        o, c = np.empty(162, np.uint8), np.empty(6, np.uint8)
        _l.t_brut(self.ptr, int(i), o.ctypes.data)
        _l.t_chien(self.ptr, int(i), c.ctypes.data)
        return o, c

    def resoudre(self, i, mondes, limite=10**7, candidats=None, croyance=None):
        """Alpha-bêta sur des mondes imaginés : (gain moyen par carte, mondes résolus, nœuds)."""
        k = np.ones(78, np.uint8) if candidats is None else np.ascontiguousarray(candidats, np.uint8)
        # `croyance` : 78 × 5 poids (sièges 0 à 3, écart).
        b = None if croyance is None else np.ascontiguousarray(croyance, np.float32)
        b, garde = (None, None) if b is None else (b.ctypes.data, b)
        g, n = np.empty(78, np.float32), C.c_uint64()
        return g, _l.t_resoudre(self.ptr, int(i), b, k.ctypes.data, mondes, limite, g.ctypes.data, C.byref(n)), n.value

    def alphamu(self, i, mondes, profondeur, largeur=8, limite=2 * 10**7, croyance=None):
        """αμ : gain moyen par carte, sans adapter ses `profondeur` prochains coups à ce qu'on ne voit pas."""
        b = None if croyance is None else np.ascontiguousarray(croyance, np.float32)
        g = np.empty(78, np.float32)
        ok = _l.t_alphamu(self.ptr, int(i), None if b is None else b.ctypes.data, mondes, profondeur, largeur, limite, g.ctypes.data)
        return g, ok

    def equivalents(self, idx):
        """(n, 78) : la plus basse carte qui vaut chaque carte jouable (elle-même si aucune autre)."""
        idx = np.ascontiguousarray(idx, np.int64)
        o = np.empty((len(idx), 78), np.uint8)
        _l.t_equivalents(self.ptr, idx.ctypes.data, len(idx), o.ctypes.data)
        return o

    def fr2(self, idx, bot, notes=False):
        """Coups du bot FR2 (chargé par `fr2`), avec au besoin ses notes : voir `t_fr2`."""
        idx = np.ascontiguousarray(idx, np.int64)
        act = np.empty(len(idx), np.int64)
        o = np.empty((len(idx), 78), np.float32) if notes else None
        _l.t_fr2(self.ptr, idx.ctypes.data, len(idx), bot, act.ctypes.data, o.ctypes.data if notes else None)
        return (act, o) if notes else act

    def corriger(self, idx, limite=3 * 10**6):
        """Corrigé à cartes ouvertes des vraies donnes : (n, 78) gains, NaN si non jouable."""
        idx = np.ascontiguousarray(idx, np.int64)
        g = np.empty((len(idx), 78), np.float32)
        _l.t_corriger(self.ptr, idx.ctypes.data, len(idx), limite, g.ctypes.data)
        return g

    def deviner(self, idx):
        """(permis, vérité, ordre des cartes jouées, qui les a jouées) : voir `t_deviner`."""
        idx = np.ascontiguousarray(idx, np.int64)
        o = [np.empty((len(idx), k), np.uint8) for k in (78, 78, 72, 72)]
        _l.t_deviner(self.ptr, idx.ctypes.data, len(idx), *(x.ctypes.data for x in o))
        return o

    def simuler(self, idx, acteur, eleve=None, plis=0, devin=None, mondes=30, prudence=1.0, a_priori=0.5, suite=None):
        """Coup choisi par simulation, en Rust (réseaux chargés par `reseau`)."""
        idx = np.ascontiguousarray(idx, np.int64)
        act = np.full(len(idx), -1, np.int64)
        _l.t_simuler(self.ptr, idx.ctypes.data, len(idx), acteur, eleve, plis, devin, suite, mondes, prudence, a_priori, act.ctypes.data)
        return act


    def parties(self):
        """Résumé des parties finies, à relire avec `rejouer` ; 255 partout si personne n'a pris."""
        o = np.empty((self.n, D_PARTIE), np.uint8)
        _l.t_parties(self.ptr, o.ctypes.data)
        return o

    def champion(self, idx, bot, mondes=30, entrees=False):
        """(n, 78) avis du Champion R3 ; `mondes=0` : cartes ouvertes."""
        idx = np.ascontiguousarray(idx, np.int64)
        o = np.empty((len(idx), 78), np.float32)
        e = np.empty((len(idx), 1085), np.float32) if entrees else None
        _l.t_champion(self.ptr, idx.ctypes.data, len(idx), bot, mondes, o.ctypes.data, e.ctypes.data if entrees else None)
        return (o, e) if entrees else o

    def imaginer(self, idx, suite, m):
        """`m` mondes par partie, d'après l'oracle de la suite."""
        idx = np.ascontiguousarray(idx, np.int64)
        return Tables(_ptr=_l.t_imaginer(self.ptr, idx.ctypes.data, len(idx), suite, m), _n=len(idx) * m)


def champion(o):
    """Charge le Champion R3 exporté (octets)."""
    return _l.t_champion_lire(o, len(o))


# Oracle de la suite (`suite.rs`).
D_PAS, D_DEBUT, D_PARTIE, MASQUE = 153 + 9 * 78, 4 * 78 + 33, 176, 153


def rejouer(parties, sieges, couleurs=None):
    """(début, instants, cartes posées) de parties notées, vues par les joueurs `sieges`."""
    n = len(parties)
    parties, sieges = np.ascontiguousarray(parties, np.uint8), np.ascontiguousarray(sieges, np.uint8)
    q = np.ascontiguousarray(np.tile(np.arange(4), (n, 1)) if couleurs is None else couleurs, np.uint8)
    d, p, c = np.empty((n, D_DEBUT), np.uint8), np.empty((n, 72, D_PAS), np.uint8), np.empty((n, 72), np.uint8)
    _l.t_rejouer(n, *(x.ctypes.data for x in (parties, sieges, q, d, p, c)))
    return d, p, c


def suite(o):
    """Charge l'oracle de la suite exporté (octets)."""
    return _l.t_suite(o, len(o))


def suivre(s, partie, siege):
    """Notes de l'oracle (en Rust) avant chacune des 72 cartes."""
    partie, o = np.ascontiguousarray(partie, np.uint8), np.empty((72, 78), np.float32)
    _l.t_suivre(s, partie.ctypes.data, int(siege), o.ctypes.data)
    return o


def reseau(o):
    """Charge un réseau exporté (octets) dans le moteur."""
    return _l.t_reseau(o, len(o))


def fr2(o):
    """Charge le bot FR2 écrit par `exporter_fr2.py`."""
    return _l.t_fr2_lire(o, len(o))
