// Moteur de Tarot a 4 + reseau « instinct », pour generer des parties et comparer des joueurs.
// Cartes 0..55 : 4 couleurs x 14 (1..10, V, C, D, R) ; 56..76 : atouts 1..21 ; 77 : Excuse.
#include <immintrin.h>
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstring>
#include <random>
#include <thread>
#include <vector>
typedef unsigned __int128 M;
typedef std::mt19937_64 Rng;
static const int EXC = 77, NX = 1705, NC = 712, OX = 214, OC = 89;
static inline M b(int k) { return (M)1 << k; }
static inline int nb(M m) { return __builtin_popcountll((uint64_t)m) + __builtin_popcountll((uint64_t)(m >> 64)); }
static inline int bas(M m) { return (uint64_t)m ? __builtin_ctzll((uint64_t)m) : 64 + __builtin_ctzll((uint64_t)(m >> 64)); }
#define POUR(k, m) for (M _m##k = (m); _m##k; _m##k &= _m##k - 1) if (int k = bas(_m##k); true)
static const M TOUT = (((M)1) << 78) - 1, ATOUT = TOUT ^ ((((M)1) << 56) - 1), VRAI_ATOUT = ATOUT ^ b(77);
static const M ROIS = b(13) | b(27) | b(41) | b(55), BOUTS = b(56) | b(76) | b(77);
static inline M coul(int c) { return c == 4 ? ATOUT : ((M)0x3FFF) << (14 * c); }
static inline int suit(int k) { return k >= 56 ? 4 : k / 14; }
static int DEMI[78];
static struct Init { Init() { for (int k = 0; k < 78; k++) { int r = k % 14; DEMI[k] = k < 56 ? (r < 10 ? 1 : 3 + 2 * (r - 10)) : 1; } DEMI[56] = DEMI[76] = DEMI[77] = 9; } } init_;
static const int BUT[4] = {112, 102, 82, 72};  // en demi-points

// ---------------------------------------------------------------- reseau
static inline void axpy(float *y, const float *x, const float *W, int n, int m) {  // y[m] += x[n] @ W[n][m]
    int blocs = m / 16; __m512 r[16];
    for (int i = 0; i < blocs; i++) r[i] = _mm512_loadu_ps(y + 16 * i);
    if (m == 256) for (int j = 0; j < n; j++) { if (x[j] == 0) continue; __m512 a = _mm512_set1_ps(x[j]); const float *w = W + (size_t)j * 256;
#pragma GCC unroll 16
        for (int i = 0; i < 16; i++) r[i] = _mm512_fmadd_ps(a, _mm512_loadu_ps(w + 16 * i), r[i]); }
    else for (int j = 0; j < n; j++) { if (x[j] == 0) continue; __m512 a = _mm512_set1_ps(x[j]); const float *w = W + (size_t)j * 128;
#pragma GCC unroll 8
        for (int i = 0; i < 8; i++) r[i] = _mm512_fmadd_ps(a, _mm512_loadu_ps(w + 16 * i), r[i]); }
    for (int i = 0; i < blocs; i++) _mm512_storeu_ps(y + 16 * i, r[i]);
}
static inline void ln(const float *x, float *y, const float *w, const float *bi, int n) {
    float s = 0, v = 0;
#pragma GCC ivdep
    for (int i = 0; i < n; i++) s += x[i];
    s /= n;
    for (int i = 0; i < n; i++) v += (x[i] - s) * (x[i] - s);
    float f = 1.f / std::sqrt(v / n + 1e-5f);
    for (int i = 0; i < n; i++) y[i] = (x[i] - s) * f * w[i] + bi[i];
}
struct Lin { std::vector<float> W, B; int n, m; void lire(const float *&p, int m_, int n_) { n = n_; m = m_; W.resize((size_t)n * m); for (int i = 0; i < m; i++) for (int j = 0; j < n; j++) W[(size_t)j * m + i] = p[(size_t)i * n + j]; p += (size_t)n * m; B.assign(p, p + m); p += m; } };
struct Nrm { std::vector<float> W, B; void lire(const float *&p, int n) { W.assign(p, p + n); p += n; B.assign(p, p + n); p += n; } };
struct Net {
    Lin ec, eg, g1[3], g2[3], c1[3], c2[3], sc, sg; Nrm bng[3], bnc[3], nc, ng;
    void lire(const float *p) {  // meme ordre que le fichier de poids
        ec.lire(p, 128, 248); eg.lire(p, 256, 713);
        for (int i = 0; i < 3; i++) { bng[i].lire(p, 256); bnc[i].lire(p, 128); g1[i].lire(p, 256, 384); g2[i].lire(p, 256, 256); c1[i].lire(p, 128, 384); c2[i].lire(p, 128, 128); }
        nc.lire(p, 128); ng.lire(p, 256); sc.lire(p, 14, 128); sg.lire(p, 29, 256);
    }
    void voir(const int *idx, int n, float *out) const {  // idx : entrees a 1 ; out : 85 sorties
        alignas(64) float c[4][128], g[256], cn[4][128], in[384], h[256], gg[256], t[256];
        for (int s = 0; s < 4; s++) memcpy(c[s], ec.B.data(), 512);
        memcpy(g, eg.B.data(), 1024);
        for (int a = 0; a < n; a++) { int i = idx[a];
            if (i < 992) { float *y = c[i / 248]; const float *w = &ec.W[(size_t)(i % 248) * 128]; for (int k = 0; k < 128; k++) y[k] += w[k]; }
            else { const float *w = &eg.W[(size_t)(i - 992) * 256]; for (int k = 0; k < 256; k++) g[k] += w[k]; } }
        for (int l = 0; l < 3; l++) {
            for (int s = 0; s < 4; s++) ln(c[s], cn[s], bnc[l].W.data(), bnc[l].B.data(), 128);
            ln(g, in, bng[l].W.data(), bng[l].B.data(), 256);
            for (int k = 0; k < 128; k++) in[256 + k] = std::max(std::max(cn[0][k], cn[1][k]), std::max(cn[2][k], cn[3][k]));
            memcpy(h, g1[l].B.data(), 1024); axpy(h, in, g1[l].W.data(), 384, 256);
            for (int k = 0; k < 256; k++) { h[k] = h[k] > 0 ? h[k] : 0; g[k] += g2[l].B[k]; }
            axpy(g, h, g2[l].W.data(), 256, 256);
            ln(g, gg, bng[l].W.data(), bng[l].B.data(), 256);
            memcpy(t, c1[l].B.data(), 512); axpy(t, gg, &c1[l].W[128 * 128], 256, 128);
            for (int s = 0; s < 4; s++) {
                memcpy(h, t, 512); axpy(h, cn[s], c1[l].W.data(), 128, 128);
                for (int k = 0; k < 128; k++) { h[k] = h[k] > 0 ? h[k] : 0; c[s][k] += c2[l].B[k]; }
                axpy(c[s], h, c2[l].W.data(), 128, 128);
            }
        }
        for (int s = 0; s < 4; s++) { ln(c[s], cn[s], nc.W.data(), nc.B.data(), 128);
            for (int k = 0; k < 14; k++) { float v = sc.B[k]; for (int j = 0; j < 128; j++) v += cn[s][j] * sc.W[(size_t)j * 14 + k]; out[s * 14 + k] = v; } }
        ln(g, gg, ng.W.data(), ng.B.data(), 256);
        for (int k = 0; k < 29; k++) { float v = sg.B[k]; for (int j = 0; j < 256; j++) v += gg[j] * sg.W[(size_t)j * 29 + k]; out[56 + k] = v; }
    }
};

// ---------------------------------------------------------------- partie
enum { ENCH = 0, ECART = 1, JEU = 3 };
struct Opt { int bout_main = 0, bout_gagnant = 1, camp = 1; };  // variantes d'encodage
static Opt OPT;
struct Partie {
    M h[4], joue[4], men[4], chien, ecart; int t, contrat, phase, j, premier, n, np, pli[4], quiP[4], plis[4], pts[4], plaf[4], ench[4], nench; bool vide[4][5]; int bout[3], pab;
    void donne(Rng &r) {
        int p[78]; for (int i = 0; i < 78; i++) p[i] = i;
        for (int i = 77; i > 0; i--) std::swap(p[i], p[r() % (i + 1)]);
        memset(this, 0, sizeof *this);
        for (int i = 0; i < 72; i++) h[i / 18] |= b(p[i]);
        for (int i = 72; i < 78; i++) chien |= b(p[i]);
        for (int i = 0; i < 4; i++) { plaf[i] = 21; ench[i] = 0; }
        for (int i = 0; i < 3; i++) bout[i] = -1;
        t = -1; pab = -1; phase = ENCH; premier = j = r() % 4;
    }
    int force(int i) const { return nb(h[i] & ATOUT) + 2 * nb(h[i] & BOUTS) + nb(h[i] & ROIS); }
    void prendre(int p, int c) { t = p; contrat = c; for (int i = 0; i < 4; i++) if (!ench[i]) ench[i] = 1; ench[p] = c + 2; nench = 4; if (c <= 1) { h[t] |= chien; phase = ECART; j = t; } else debut(); }
    void debut() { phase = JEU; j = premier; pts[t] = 0; POUR(k, contrat <= 1 ? ecart : contrat == 2 ? chien : (M)0) pts[t] += DEMI[k]; if (contrat == 3) POUR(k, chien) pts[(t + 1) % 4] += DEMI[k]; }
    M ecartables() const { M a = h[t] & ~ATOUT & ~ROIS; return a ? a : h[t] & VRAI_ATOUT & ~BOUTS; }
    void ecarter(int k) { h[t] &= ~b(k); ecart |= b(k); if (nb(ecart) == 6) debut(); }
    void ecart_simple() { while (phase == ECART) { int best = -1; long bs = 1L << 40; POUR(k, ecartables()) { M c = h[t] & coul(suit(k)); long s = ((c & ROIS) ? 1000000 : 0) + 1000 * nb(c) - 10 * DEMI[k] ; if (s < bs) { bs = s; best = k; } } ecarter(best); } }
    int demande() const { for (int i = 0; i < np; i++) if (pli[i] != EXC) return suit(pli[i]); return -1; }
    int maitre() const { int dm = demande(), best = -1, bv = -2; for (int i = 0; i < np; i++) { int k = pli[i]; if (k == EXC) continue; int v = k >= 56 ? 1000 + k : suit(k) == dm ? k : -1; if (v > bv) { bv = v; best = i; } } return best; }
    M legales() const {
        M H = h[j]; int dm = demande(); if (dm < 0) return H;
        M ex = H & b(EXC);
        if (dm < 4 && (H & coul(dm))) return (H & coul(dm)) | ex;
        M at = H & VRAI_ATOUT; if (!at) return H;
        int m = maitre(); M sup = at; if (m >= 0 && pli[m] >= 56) sup = at & ~((b(pli[m]) << 1) - 1);
        return (sup ? sup : at) | ex;
    }
    void poser(int k) {
        int p = j, dm = demande(), m = maitre(), mk = m >= 0 ? pli[m] : -1;
        if (k != EXC && dm >= 0) {
            if (dm < 4 && suit(k) != dm) vide[p][dm] = true;
            if (suit(k) != dm || dm == 4) { if (k < 56) { vide[p][4] = true; plaf[p] = 0; } else if (mk >= 56 && k < mk) plaf[p] = std::min(plaf[p], mk - 56); }
        }
        h[p] &= ~b(k); joue[p] |= b(k); if (!np) men[p] |= b(k);
        pli[np] = k; quiP[np++] = p; j = (p + 1) % 4;
        if (np == 4) {
            int w = quiP[maitre()];
            for (int i = 0; i < 4; i++) { int c = pli[i], q = quiP[i];
                if (c == EXC && (q == t) != (w == t) && n < 17) { pts[q] += 8; pts[w] += 1; } else pts[w] += DEMI[c];
                if (c == 56) bout[0] = w; if (c == 76) bout[1] = w; if (c == EXC) bout[2] = n < 17 ? q : w;
                if (c == 56 && n == 17) pab = w; }
            plis[w]++; np = 0; j = w; n++;
        }
    }
    bool finie() const { return n == 18; }
    int nbouts() const { int s = 0; for (int i = 0; i < 3; i++) s += bout[i] >= 0 && bout[i] == t; if (contrat == 2) s += nb(chien & BOUTS); return s; }
    float ecart_but() const { return (pts[t] - BUT[nbouts()]) / 2.f; }
    float marque() const { float d = ecart_but(); float s = d >= 0 ? 25 + d : -25 + d; if (pab >= 0) s += pab == t ? 10 : -10; return s; }  // points FFT hors multiplicateur
    // ---- encodage : liste des entrees a 1
    int coder(M leg, int *o) const {
        int p = j, n0 = 0; auto G = [&](int i) { o[n0++] = 992 + i; };
        auto pl = [&](int bl, M e) { POUR(k, e) if (k < 56) o[n0++] = (k / 14) * 248 + bl * 14 + k % 14; else o[n0++] = 992 + bl * 22 + k - 56; };
        auto rel = [&](int q) { return (q - p + 4) % 4; };
        M vus = h[p]; pl(0, h[p]);
        for (int i = 0; i < 4; i++) { int q = (p + i) % 4; pl(1 + i, joue[q]); pl(11 + i, men[q]); vus |= joue[q]; }
        for (int i = 0; i < np; i++) pl(4 + rel(quiP[i]), b(pli[i]));
        bool cv = phase != ENCH && contrat <= 1; if (cv) pl(8, chien);
        if (cv && p == t) { pl(9, ecart); vus |= ecart; }
        M inc = TOUT & ~vus; pl(10, inc); if (phase != ENCH) pl(15, leg);
        int dm = demande(); M mt = men[0] | men[1] | men[2] | men[3];
        for (int k = 0; k < 4; k++) { int I = nb(inc & coul(k)), H = nb(h[p] & coul(k)); auto C = [&](int i) { o[n0++] = k * 248 + i; };
            for (int i = 1; i < 4; i++) if (vide[(p + i) % 4][k] || !I) C(223 + i);
            if (dm == k) C(227); C(228 + std::min(H, 7)); C(236 + std::min((I + 1) / 2, 6)); if (h[p] & coul(k) & ROIS) C(243); C(244 + std::min(3, nb(mt & coul(k)))); }
        for (int i = 1; i < 4; i++) { int q = (p + i) % 4; bool v = vide[q][4] || !(inc & VRAI_ATOUT); if (v) G(439 + i); G(443 + 22 * (i - 1) + (v ? 0 : plaf[q])); }
        G(509 + std::min(18, nb(h[p] & ATOUT))); G(528 + nb(inc & ATOUT));
        G(phase == ENCH ? 551 : phase == ECART ? 552 : 554); G(phase == ENCH ? 556 : 557 + contrat);
        if (phase != ENCH) G(561 + rel(t)); G(565 + nench);
        for (int i = 0; i < 4; i++) G(570 + 6 * i + ench[(p + i) % 4]);
        if (phase == JEU) { G(594 + (np ? rel(quiP[0]) : 0)); int m = maitre(); G(598 + (m >= 0 ? rel(quiP[m]) : 4)); }
        else { G(594 + rel(premier)); G(602); }
        G(603 + np); G(607 + n);
        bool att = p == t; auto mien = [&](int q) { return OPT.camp ? (q == t) == att : q == t; };
        int np_ = 0, pt = 0; for (int q = 0; q < 4; q++) if (mien(q)) { np_ += plis[q]; if (contrat <= 1 || q != t) pt += pts[q]; }
        if (phase == ENCH) np_ = pt = 0;
        G(625 + np_); G(644 + std::min(18, pt / 2 / 5));
        static const int BK[3] = {56, 76, 77};
        for (int i = 0; i < 3; i++) { int e = 2; if (h[p] & b(BK[i])) e = OPT.bout_main; else for (int q = 0; q < 4; q++) if (joue[q] & b(BK[i])) { int w = OPT.bout_gagnant && bout[i] >= 0 ? bout[i] : q; e = mien(w) ? 0 : 1; } G(663 + 3 * i + e); }
        G(672); G(phase == ENCH ? 680 : att ? 679 : 678); G(681); G(685); G(689); G(693); G(697); G(706);
        return n0;
    }
    // etat complet (cartes de tous) pour l'estimateur de score, vu depuis le preneur
    int coder_tout(int *o) const {
        int a = 0; for (int s = 0; s < 4; s++) POUR(k, h[(t + s) % 4]) o[a++] = s * 78 + k;
        for (int i = 0; i < np; i++) o[a++] = 312 + ((quiP[i] - t + 4) % 4) * 78 + pli[i];
        o[a++] = 624 + (j - t + 4) % 4; o[a++] = 628 + n;
        for (int i = 0; i < 3; i++) o[a++] = 647 + 3 * i + (bout[i] < 0 ? 2 : bout[i] == t ? 0 : 1);
        int m = maitre(); o[a++] = 656 + (m < 0 ? 4 : (quiP[m] - t + 4) % 4);
        for (int i = 0; i < 46 && pts[t] >= 4 * i; i++) o[a++] = 661 + i;
        o[a++] = 707 + contrat; if (phase == ECART) o[a++] = 711; return a;
    }
};

// ---------------------------------------------------------------- joueurs
static int simple(const Partie &s, M leg) {
    int p = s.j; auto v = [](int k) { return DEMI[k] * 100 + (k >= 56 ? k - 56 : k % 14); };
    auto mini = [&](M m) { int r = -1; POUR(k, m) if (r < 0 || v(k) < v(r)) r = k; return r; };
    auto maxi = [&](M m) { int r = -1; POUR(k, m) if (r < 0 || v(k) > v(r)) r = k; return r; };
    if ((leg & b(EXC)) && s.n >= 13 && s.n < 17) return EXC;  // perdue au dernier pli : on la sort avant
    if (!s.np) { if (leg & ROIS) return bas(leg & ROIS); return mini((leg & ~ATOUT) ? leg & ~ATOUT : leg); }
    int m = s.maitre(); if (m < 0) return mini(leg);
    int mk = s.pli[m], dm = s.demande(); bool ami = (s.quiP[m] == s.t) == (p == s.t); M g = 0;
    POUR(k, leg) if (k != EXC && ((k >= 56 && k > mk) || (k < 56 && suit(k) == dm && mk < 56 && k > mk))) g |= b(k);
    if (ami && s.np == 3) return maxi((leg & ~BOUTS) ? leg & ~BOUTS : leg);
    if (g && (s.np == 3 || bas(g) >= 56)) return s.np < 3 ? mini(g) : maxi(g);
    if (g & ROIS) return bas(g & ROIS);
    return mini(leg);
}
static int choisir(const float *l, M leg, float temp, Rng &r, float *logp) {
    float mx = -1e30f; int bk = -1; POUR(k, leg) if (l[k] > mx) { mx = l[k]; bk = k; }
    if (temp <= 0) { if (logp) *logp = 0; return bk; }
    double z = 0; POUR(k, leg) z += std::exp((l[k] - mx) / temp);
    double u = (r() >> 11) * 0x1.0p-53 * z; int c = bk; POUR(k, leg) { u -= std::exp((l[k] - mx) / temp); if (u <= 0) { c = k; break; } }
    if (logp) *logp = (l[c] - mx) / temp - std::log(z); return c;
}
static const int NP = 917419;
struct Joueur { int type; Net *net; };  // type 0 hasard, 1 simple, 2 reseau
static int jouer(const Joueur &J, const Partie &s, M leg, float temp, Rng &r) {
    if (nb(leg) == 1) return bas(leg);
    if (J.type == 0) { int i = r() % nb(leg); POUR(k, leg) if (!i--) return k; }
    if (J.type == 1) return simple(s, leg);
    int o[400]; float l[85]; int n = s.coder(leg, o); J.net->voir(o, n, l); return choisir(l, leg, temp, r, nullptr);
}
static inline void bits(const int *o, int n, uint8_t *d, int taille) { memset(d, 0, taille); for (int i = 0; i < n; i++) d[o[i] >> 3] |= 0x80 >> (o[i] & 7); }
// mode de prise : 0 = la meilleure main (force >= 11) prend une garde ; 1 = encheres et ecart par le reseau E ; 2 = encheres seules
static bool preparer(Partie &s, Rng &r, const Joueur *E, int mode_prise, uint8_t *XE = nullptr, const Joueur *Ec = nullptr) {
    if (!Ec) Ec = E;
    for (;;) {
        s.donne(r);
        if (mode_prise == 0) { int m = 0; for (int i = 1; i < 4; i++) if (s.force(i) > s.force(m)) m = i; if (s.force(m) < 11) continue; s.prendre(m, 1); break; }
        int best = -1, bp = -1;  // encheres par le reseau
        for (int i = 0; i < 4; i++) {
            int p = s.j, o[400]; float l[85]; int n = s.coder(0, o); E->net->voir(o, n, l); if (XE) bits(o, n, XE + i * 214, 214);
            int a = 0; for (int c = 1; c < 5; c++) if (c - 1 > best && l[78 + c] > l[78 + a]) a = c;
            if (a) { best = a - 1; bp = p; } s.ench[p] = a + 1; s.nench++; s.j = (p + 1) % 4;
        }
        if (bp < 0) continue;
        s.prendre(bp, best); break;
    }
    if (mode_prise == 2) return true;
    if (s.phase == ECART && Ec && Ec->type == 2) while (s.phase == ECART) { M leg = s.ecartables(); int o[400]; float l[85]; int n = s.coder(leg, o); Ec->net->voir(o, n, l); s.ecarter(choisir(l, leg, 0, r, nullptr)); }
    s.ecart_simple();
    return true;
}
template <class F> static void paralleliser(int N, int T, F f) { std::vector<std::thread> v; for (int t = 0; t < T; t++) v.emplace_back([=] { for (int i = t; i < N; i += T) f(i, t); }); for (auto &x : v) x.join(); }

extern "C" {
int nparams() { return NP; }
void options(int bm, int bg, int camp) { OPT.bout_main = bm; OPT.bout_gagnant = bg; OPT.camp = camp; }
void sorties(const float *w, const uint8_t *x, float *out) { Net N; N.lire(w); int o[1705], n = 0; for (int i = 0; i < NX; i++) if (x[i]) o[n++] = i; N.voir(o, n, out); }
// ta/td : type du preneur / de la defense ; we : reseau qui fait encheres/ecart (peut etre nul). Memes donnes pour une meme graine.
void match(int ta, const float *wa, int td, const float *wd, const float *we, int mode_prise, int N, uint64_t graine, int T, float *ecarts, float *marques, int *contrats) {
    Net A, D, E; if (wa) A.lire(wa); if (wd) D.lire(wd); if (we) E.lire(we);
    Joueur JA{ta, &A}, JD{td, &D}, JE{we ? 2 : 0, &E}; const Joueur *JEc = mode_prise == 1 && ta == 2 ? &JA : nullptr;
    paralleliser(N, T, [&](int i, int) { Rng r(graine * 1000003ULL + i); Partie s; preparer(s, r, &JE, mode_prise, nullptr, JEc);
        while (!s.finie()) { M leg = s.legales(); s.poser(jouer(s.j == s.t ? JA : JD, s, leg, 0, r)); }
        ecarts[i] = s.ecart_but(); marques[i] = s.marque(); contrats[i] = s.contrat; });
}
// Parties du reseau contre lui-meme, avec tirage au sort des ecarts et des coups (78 decisions au plus par partie).
// we : reseau qui parle aux encheres. XE recoit les 4 positions d'enchere de chaque partie. Renvoie le nombre de decisions.
int64_t generer(const float *w, const float *we, int N, uint64_t graine, int T, float temp, uint8_t *X, uint8_t *C, uint8_t *act, float *logp, int8_t *camp, int32_t *partie, float *marques, uint8_t *XE) {
    Net A, E; A.lire(w); E.lire(we); Joueur JE{2, &E}; std::vector<int> compte(N, 0); const int P = 78;
    paralleliser(N, T, [&](int i, int) { Rng r(graine * 1000003ULL + i); Partie s; preparer(s, r, &JE, 2, XE + (size_t)i * 4 * OX); int64_t q = (int64_t)i * P; int c = 0;
        while (!s.finie()) { bool ec = s.phase == ECART; M leg = ec ? s.ecartables() : s.legales();
            auto faire = [&](int k) { if (ec) s.ecarter(k); else s.poser(k); };
            if (nb(leg) == 1) { faire(bas(leg)); continue; }
            int o[400]; float l[85]; int n = s.coder(leg, o); A.voir(o, n, l); float lp; int k = choisir(l, leg, temp, r, &lp);
            bits(o, n, X + (q + c) * OX, OX); n = s.coder_tout(o); bits(o, n, C + (q + c) * OC, OC);
            act[q + c] = k; logp[q + c] = lp; camp[q + c] = s.j == s.t ? 1 : -1; c++; faire(k); }
        marques[i] = s.marque(); compte[i] = c; });
    int64_t f = 0;  // tassement
    for (int i = 0; i < N; i++) { int64_t q = (int64_t)i * P; int c = compte[i];
        if (f != q) { memmove(X + f * OX, X + q * OX, (size_t)c * OX); memmove(C + f * OC, C + q * OC, (size_t)c * OC); memmove(act + f, act + q, c); memmove(logp + f, logp + q, 4 * c); memmove(camp + f, camp + q, c); }
        for (int a = 0; a < c; a++) partie[f + a] = i; f += c; }
    return f;
}
// Pour chaque donne et chaque joueur : marque obtenue s'il prend une garde, une garde sans ou une garde contre.
void table_prises(const float *w, int N, uint64_t graine, int T, float *tab) {
    Net A; A.lire(w); Joueur J{2, &A};
    paralleliser(N, T, [&](int i, int) { Rng r(graine * 1000003ULL + i); Partie d; d.donne(r);
        for (int p = 0; p < 4; p++) for (int c = 1; c < 4; c++) { Partie s = d; s.prendre(p, c);
            while (!s.finie()) { bool ec = s.phase == ECART; int k = jouer(J, s, ec ? s.ecartables() : s.legales(), 0, r); if (ec) s.ecarter(k); else s.poser(k); }
            tab[i * 12 + p * 3 + c - 1] = s.marque(); } });
}
// K encheres tirees au sort par donne (memes donnes que table_prises). gain : 4 joueurs, multiplicateurs FFT 1/2/4/6.
// temp <= 0 : encheres sans hasard. prise : joueur * 4 + contrat, ou -1 si tout le monde passe.
void encheres(const float *w, const float *tab, int N, int K, uint64_t graine, uint64_t tirage, int T, float temp, uint8_t *X, uint8_t *act, uint8_t *plancher, float *logp, float *gain, int *prise) {
    Net A; A.lire(w); static const int MUL[4] = {1, 2, 4, 6};
    paralleliser(N, T, [&](int i, int) { Rng r(graine * 1000003ULL + i); Partie d; d.donne(r); Rng r2(tirage * 7919ULL + i);
        for (int a = 0; a < K; a++) { Partie s = d; int best = -1, bp = -1; size_t q0 = ((size_t)i * K + a) * 4; int qui[4];
            for (int e = 0; e < 4; e++) { int p = s.j, o[400]; float l[85]; int n = s.coder(0, o); A.voir(o, n, l); size_t q = q0 + e;
                bits(o, n, X + q * OX, OX); plancher[q] = best + 1; M leg = 1; for (int c = best + 1; c < 4; c++) leg |= b(c + 1);
                float lp; int k = choisir(l + 78, leg, temp, r2, &lp); act[q] = k; logp[q] = lp; qui[e] = p;
                if (k) { best = k - 1; bp = p; } s.ench[p] = k + 1; s.nench++; s.j = (p + 1) % 4; }
            prise[(size_t)i * K + a] = bp < 0 ? -1 : bp * 4 + best;
            float m = bp < 0 ? 0 : MUL[best] * tab[i * 12 + bp * 3 + std::max(best, 1) - 1];
            for (int e = 0; e < 4; e++) gain[q0 + e] = bp < 0 ? 0 : qui[e] == bp ? 3 * m : -m; } });
}
// Gain de chaque joueur p quand lui seul enchérit avec wn, les trois autres avec wo (encheres sans hasard).
void duel_encheres(const float *wn, const float *wo, const float *tab, int N, uint64_t graine, int T, float *gain, int *prise) {
    Net A, B; A.lire(wn); B.lire(wo); static const int MUL[4] = {1, 2, 4, 6};
    paralleliser(N, T, [&](int i, int) { Rng r(graine * 1000003ULL + i); Partie d; d.donne(r);
        for (int moi = 0; moi < 4; moi++) { Partie s = d; int best = -1, bp = -1;
            for (int e = 0; e < 4; e++) { int p = s.j, o[400]; float l[85]; int n = s.coder(0, o); (p == moi ? A : B).voir(o, n, l);
                M leg = 1; for (int c = best + 1; c < 4; c++) leg |= b(c + 1);
                int k = choisir(l + 78, leg, 0, r, nullptr); if (k) { best = k - 1; bp = p; } s.ench[p] = k + 1; s.nench++; s.j = (p + 1) % 4; }
            float m = bp < 0 ? 0 : MUL[best] * tab[i * 12 + bp * 3 + std::max(best, 1) - 1];
            gain[i * 4 + moi] = bp < 0 ? 0 : bp == moi ? 3 * m : -m; prise[i * 4 + moi] = bp == moi ? best : -1; } });
}
// Partie complete (encheres, ecart, cartes, multiplicateurs). A la place « moi » joue wn, aux trois autres wo.
// gain[i*4+moi] : points FFT de ce joueur ; tout le monde passe = 0.
void table_mixte(const float *wn, const float *wo, int N, uint64_t graine, int T, float *gain) {
    Net A, B; A.lire(wn); B.lire(wo); static const int MUL[4] = {1, 2, 4, 6};
    paralleliser(N, T, [&](int i, int) { Rng r(graine * 1000003ULL + i); Partie d; d.donne(r);
        for (int moi = 0; moi < 4; moi++) { Partie s = d; int best = -1, bp = -1; gain[i * 4 + moi] = 0; Joueur JA{2, &A}, JB{2, &B};
            for (int e = 0; e < 4; e++) { int p = s.j, o[400]; float l[85]; int n = s.coder(0, o); (p == moi ? A : B).voir(o, n, l);
                M leg = 1; for (int c = best + 1; c < 4; c++) leg |= b(c + 1);
                int k = choisir(l + 78, leg, 0, r, nullptr); if (k) { best = k - 1; bp = p; } s.ench[p] = k + 1; s.nench++; s.j = (p + 1) % 4; }
            if (bp < 0) continue;
            s.prendre(bp, best);
            while (!s.finie()) { bool ec = s.phase == ECART; int k = jouer(s.j == moi ? JA : JB, s, ec ? s.ecartables() : s.legales(), 0, r); if (ec) s.ecarter(k); else s.poser(k); }
            float m = MUL[best] * s.marque(); gain[i * 4 + moi] = bp == moi ? 3 * m : -m; } });
}
// Rejoue une donne imposee avec le bot simple (controle croise des regles). trace : 72 cartes jouees.
void rejouer(const int *perm, int preneur, int premier, int *trace, float *res) {
    Rng r(1); Partie s; s.donne(r); for (int i = 0; i < 4; i++) s.h[i] = 0; s.chien = 0;
    for (int i = 0; i < 72; i++) s.h[i / 18] |= b(perm[i]); for (int i = 72; i < 78; i++) s.chien |= b(perm[i]);
    s.premier = premier; s.prendre(preneur, 1); s.ecart_simple(); int a = 0;
    while (!s.finie()) { M leg = s.legales(); int k = simple(s, leg); trace[a++] = k; s.poser(k); }
    res[0] = s.ecart_but(); res[1] = s.marque();
}
// Statistiques de regles : pli ou l'Excuse est posee, Petit mene au bout, etc.
void stats(int type, const float *w, int N, uint64_t graine, int *hexc) {
    Net A; if (w) A.lire(w); Joueur J{type, &A}, E{0, &A};
    for (int i = 0; i < N; i++) { Rng r(graine * 1000003ULL + i); Partie s; preparer(s, r, &E, 0);
        while (!s.finie()) { M leg = s.legales(); int k = jouer(J, s, leg, 0, r); if (k == EXC) hexc[s.n]++; s.poser(k); } }
}
}
