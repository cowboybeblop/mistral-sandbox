//! Alpha-bêta à cartes ouvertes : le meilleur résultat des deux camps quand les
//! quatre mains sont connues. Le preneur maximise, les trois défenseurs minimisent.
//!
//! Pour décider sans tricher, `juger` résout plusieurs répartitions imaginées et
//! fait la moyenne. Valable une fois l'entame du premier pli passée, et tant qu'aucun
//! chelem n'est en vue (`Pos::depuis` rend `None` sinon).
//!
//! Deux façons de compter :
//! - additive : la suite vaut `points pris − 2 × cible + 20 × petit au bout`, en
//!   demi-points, sans dépendre du passé ; deux chemins menant aux mêmes mains
//!   partagent leur résultat ;
//! - exacte : la marque réelle, avec le saut de 25 points à la réussite du contrat.
//!   Elle ne diffère de la première que si le Petit peut faire basculer un contrat serré.

use crate::cartes::*;
use crate::jeu::*;
use crate::monde::{tirer_selon, Croyance};

pub mod alphamu;

const DAMES: Ens = ROIS >> 1;
const CAVALIERS: Ens = ROIS >> 2;
const VALETS: Ens = ROIS >> 3;
/// Cartes à un demi-point : dans une famille, seules elles sont interchangeables.
const PETITES: Ens = TOUTES & !(ROIS | DAMES | CAVALIERS | VALETS | BOUTS);
const POIDS: [i32; 19] = [6, -26, -14, -5, -5, 8, -1, 7, -87, -5, 10, 69, 26, 30, 129, 6, 10, 4, 107];
const INFINI: i32 = 30_000;

#[inline(always)]
fn demi(e: Ens) -> i32 {
    (nb(e) + 8 * nb(e & (ROIS | BOUTS)) + 6 * nb(e & DAMES) + 4 * nb(e & CAVALIERS) + 2 * nb(e & VALETS)) as i32
}

/// Le strict nécessaire pour jouer la suite d'une donne.
#[derive(Clone, Copy)]
pub struct Pos {
    main: [Ens; 4],
    pli: [u8; 4],
    n: u8,
    entameur: u8,
    tour: u8,
    /// Famille demandée (5 = aucune encore) et plus haut atout du pli (0 = aucun).
    demandee: u8,
    haut: u8,
    /// Rang dans le pli de la carte maîtresse (9 = aucune).
    maitre: u8,
    /// Plis restants, celui en cours compris.
    reste: u8,
    /// Bouts et demi-points de l'attaque.
    bouts: u8,
    acquis: i16,
    petit_bout: i8,
}

impl Pos {
    pub fn depuis(g: &Jeu) -> Option<Pos> {
        if g.phase != Phase::Jeu || g.no_pli == 0 || g.plis[0] == 0 || g.plis[1] == 0 {
            return None;
        }
        let mut p = Pos {
            main: g.main,
            pli: [0; 4],
            n: 0,
            entameur: g.entameur,
            tour: g.entameur,
            demandee: 5,
            haut: 0,
            maitre: 9,
            reste: 18 - g.no_pli,
            bouts: nb(g.pile[1] & BOUTS) as u8,
            acquis: (demi(g.pile[1]) + g.echange as i32) as i16,
            petit_bout: g.petit_bout,
        };
        for &c in &g.pli[..g.n_pli as usize] {
            p.poser(c);
        }
        Some(p)
    }

    #[inline(always)]
    fn jouables(&self) -> Ens {
        let main = self.main[self.tour as usize];
        if self.demandee == 5 {
            return main;
        }
        let excuse = main & bit(EXCUSE);
        if self.demandee < 4 {
            let suite = main & masque(self.demandee);
            if suite != 0 {
                return suite | excuse;
            }
        }
        let atouts = main & ATOUTS;
        if atouts == 0 {
            return main;
        }
        let dessus = if self.haut == 0 { atouts } else { atouts & !((bit(self.haut) << 1) - 1) };
        (if dessus != 0 { dessus } else { atouts }) | excuse
    }

    /// Coups réellement différents : la plus basse de chaque groupe de cartes équivalentes,
    /// c'est-à-dire de même valeur et sans carte adverse ou partenaire entre elles.
    #[inline(always)]
    fn distincts(&self) -> Ens {
        let l = self.jouables();
        let miennes = l & PETITES;
        let mut prises = self.main[0] | self.main[1] | self.main[2] | self.main[3] | ROIS;
        for &c in &self.pli[..self.n as usize] {
            prises |= bit(c);
        }
        // Chaque carte se propage à travers les places vides jusqu'à la suivante.
        let vides = !prises;
        let x = miennes << 1;
        let arrivee = (((x & vides).wrapping_add(vides)) ^ vides) & prises | x & prises;
        l & !(arrivee & miennes)
    }

    #[inline(always)]
    fn poser(&mut self, c: u8) {
        let f = famille(c);
        if self.demandee == 5 {
            self.demandee = f;
        }
        if f != 5 && (self.maitre == 9 || bat(c, self.pli[self.maitre as usize])) {
            self.maitre = self.n;
        }
        if f == 4 && c > self.haut {
            self.haut = c;
        }
        self.main[self.tour as usize] &= !bit(c);
        self.pli[self.n as usize] = c;
        self.n += 1;
        self.tour = (self.tour + 1) & 3;
    }

    /// Joue `c` ; rend le gain immédiat de l'attaque, en demi-points.
    #[inline(always)]
    fn jouer(&mut self, c: u8, att: u8) -> i32 {
        self.poser(c);
        if self.n < 4 {
            return 0;
        }
        let gagnant = (self.entameur + self.maitre) & 3;
        let camp = gagnant == att;
        let mut cartes = 0;
        let mut d = 0;
        for i in 0..4u8 {
            let c = self.pli[i as usize];
            if c == EXCUSE {
                // Elle reste à son camp contre un demi-point, sauf menée au bout.
                let garde = (((self.entameur + i) & 3) == att) == (self.reste > 1);
                if garde {
                    d += 9;
                    self.bouts += 1;
                }
                let sienne = ((self.entameur + i) & 3) == att;
                if self.reste > 1 {
                    if camp != sienne {
                        d += if camp { 1 } else { -1 };
                    }
                } else if camp == sienne {
                    d += if sienne { 1 } else { -1 };
                }
            } else {
                cartes |= bit(c);
            }
        }
        if camp {
            d += demi(cartes);
            self.bouts += nb(cartes & BOUTS) as u8;
        }
        if self.reste == 1 && cartes & bit(PETIT) != 0 {
            self.petit_bout = if camp { 1 } else { -1 };
            d += if camp { 20 } else { -20 };
        }
        self.reste -= 1;
        self.n = 0;
        self.demandee = 5;
        self.haut = 0;
        self.maitre = 9;
        self.entameur = gagnant;
        self.tour = gagnant;
        d
    }
}

/// Rassemble les bits de `e` retenus par `m`.
#[inline(always)]
fn tasser(e: u64, m: u64) -> u64 {
    #[cfg(target_arch = "x86_64")]
    if std::arch::is_x86_feature_detected!("bmi2") {
        return unsafe { std::arch::x86_64::_pext_u64(e, m) };
    }
    tasser_a_la_main(e, m)
}
fn tasser_a_la_main(e: u64, mut m: u64) -> u64 {
    let (mut r, mut k) = (0, 0);
    while m != 0 {
        r |= (e >> m.trailing_zeros() & 1) << k;
        k += 1;
        m &= m - 1;
    }
    r
}
#[inline(always)]
fn meler(x: u64, y: u64) -> u64 {
    let r = (x ^ 0x9E37_79B9_7F4A_7C15) as u128 * (y ^ 0xD6E8_FEB8_6659_FD93) as u128;
    r as u64 ^ (r >> 64) as u64
}

#[derive(Clone, Copy)]
struct Case {
    cle: u64,
    bas: i16,
    haut: i16,
    coup: u8,
}

pub struct Solveur {
    table: Vec<Case>,
    /// Coups qui ont souvent provoqué une coupure, par camp.
    histoire: [[u32; 78]; 2],
    pub noeuds: u64,
    pub limite: u64,
    att: u8,
    contrat: u8,
    primes: i32,
    /// Change à chaque donne : périme les anciennes cases sans avoir à les effacer.
    serie: u64,
}

impl Solveur {
    pub fn new(bits: u32) -> Solveur {
        let vide = Case { cle: 0, bas: 0, haut: 0, coup: 255 };
        Solveur { table: vec![vide; 1 << bits], histoire: [[0; 78]; 2], noeuds: 0, limite: u64::MAX, att: 0, contrat: 1, primes: 0, serie: 0 }
    }

    /// À appeler avant chaque décision ; la table reste valable d'un monde à l'autre.
    pub fn preparer(&mut self, g: &Jeu) {
        self.serie = self.serie.wrapping_add(0x9E37_79B9_7F4A_7C15);
        self.histoire = [[0; 78]; 2];
        self.noeuds = 0;
        self.att = g.preneur as u8;
        self.contrat = g.contrat;
        self.primes = g.poignee.iter().map(|&n| PRIME_POIGNEE[n as usize]).sum();
    }

    /// Position entre deux plis, réduite à ce qui compte pour la suite : pour chaque
    /// carte restante dans l'ordre, qui la tient ; les petites sont anonymes.
    #[inline(always)]
    fn cle<const EXACT: bool>(&self, p: &Pos, reste: Ens) -> u64 {
        let (x, y) = (p.main[1] | p.main[3], p.main[2] | p.main[3]);
        let (b, h) = (reste as u64, (reste >> 64) as u64);
        let k = nb(h as Ens);
        let q = |e: Ens| (tasser(e as u64, b), tasser((e >> 64) as u64, h));
        let ((x0, x1), (y0, y1)) = (q(x), q(y));
        let mut m = 0u64;
        for s in 0..4u32 {
            let f = reste >> (14 * s);
            m = m << 8 | (nb(f & 0x3ff) as u64) << 4 | (f >> 10) as u64 & 15;
        }
        m = m << 3 | (a(reste, PETIT) as u64) << 2 | (a(reste, VINGT_ET_UN) as u64) << 1 | a(reste, EXCUSE) as u64;
        m = m << 4 | (p.bouts as u64) << 2 | p.tour as u64;
        m = m << 9 | if EXACT { 256 + p.acquis as u64 } else { 0 };
        meler(meler(x0, y0) ^ self.serie, meler(m, x1 | y1 << 14 | (k as u64) << 28)) | 1
    }

    #[inline(always)]
    fn fin<const EXACT: bool>(&self, acquis: i32, bouts: u32, petit: i32) -> i32 {
        if EXACT {
            marque(self.contrat, acquis >> 1, bouts as u8, petit, self.primes, 0)
        } else {
            20 * petit - 2 * CIBLE[bouts as usize]
        }
    }

    /// Encadrement immédiat de la suite, plis imperdables déduits.
    #[inline(always)]
    fn bornes<const EXACT: bool>(&self, p: &Pos, reste: Ens) -> (i32, i32) {
        let t = self.att as usize;
        let mienne = p.main[t];
        let autres = reste & !mienne;
        let petit = a(reste, PETIT) as i32;
        // Le 21 est imprenable ; chaque autre atout maître rapporte au moins un pli.
        let (mut bas, mut haut) = (-1, demi(reste) + 1);
        let (mut b, mut h) = (p.bouts as u32, p.bouts as u32 + nb(reste & BOUTS));
        let sur = |x: Ens, y: Ens| {
            let y = y & ATOUTS;
            nb(if y == 0 { x & ATOUTS } else { x & ATOUTS & !((bit(127 - y.leading_zeros() as u8) << 1) - 1) }) as i32
        };
        let moi = sur(mienne, autres);
        let eux = (0..4).filter(|&d| d != t).map(|d| sur(p.main[d], mienne)).max().unwrap();
        bas += 4 * moi;
        haut -= 4 * eux;
        if a(mienne, VINGT_ET_UN) {
            bas += 8;
            b += 1;
        } else if a(reste, VINGT_ET_UN) {
            haut -= 8;
            h -= 1;
        }
        if EXACT {
            let q = p.acquis as i32;
            (self.fin::<true>(q + bas, b, -petit), self.fin::<true>(q + haut + 1, h, petit))
        } else {
            (bas + self.fin::<false>(0, b, -petit), haut + self.fin::<false>(0, h, petit))
        }
    }

    /// Note de tri : les coups prometteurs d'abord. Poids réglés par recherche
    /// automatique sur le nombre de positions examinées.
    #[inline(always)]
    fn interet(&self, p: &Pos, c: u8, camp: usize) -> i32 {
        let q = &POIDS;
        let h = q[0] * (self.histoire[camp][c as usize] + 1).ilog2() as i32;
        let v = demi(bit(c));
        if c == EXCUSE {
            return h + q[1];
        }
        if p.n == 0 {
            let k = 2 + 6 * camp;
            if c >= 56 {
                return h + q[k] + q[k + 1] * (c - 56) as i32 / 4;
            }
            // Le camp adverse peut-il couper, ou prendre dans la couleur ?
            let m = masque(c / 14);
            let dessus = m & !((bit(c) << 1) - 1);
            let (mut coupe, mut battue) = (false, false);
            for d in 0..4u8 {
                if (d == self.att) as usize != camp {
                    let e = p.main[d as usize];
                    coupe |= e & m == 0 && e & ATOUTS != 0;
                    battue |= e & dessus != 0;
                }
            }
            return h + if coupe { q[k + 2] * v } else if battue { q[k + 3] * v } else { q[k + 4] + q[k + 5] * v };
        }
        let gagne = p.maitre == 9 || bat(c, p.pli[p.maitre as usize]);
        let ami = p.maitre != 9 && (((p.entameur + p.maitre) & 3) == self.att) as usize == camp;
        h + if gagne && (p.n == 3 || !ami) {
            q[14] + q[15] * v - if c >= 56 { q[16] * (c - 56) as i32 / 4 } else { 0 }
        } else if ami {
            q[17] * v
        } else {
            -q[18] * v
        }
    }

    /// Valeur de la suite (additive) ou marque finale (exacte), par alpha-bêta.
    /// Sans valeur une fois `limite` dépassée : voir `noeuds`.
    fn valeur<const EXACT: bool>(&mut self, p: &Pos, mut alpha: i32, mut beta: i32) -> i32 {
        if p.reste == 0 {
            return if EXACT {
                self.fin::<true>(p.acquis as i32, p.bouts as u32, p.petit_bout as i32)
            } else {
                self.fin::<false>(0, p.bouts as u32, 0)
            };
        }
        self.noeuds += 1;
        if self.noeuds > self.limite {
            return alpha;
        }
        let entre = p.n == 0;
        let (mut cle, mut ou, mut dabord) = (0, 0, 255u8);
        if entre {
            let reste = p.main[0] | p.main[1] | p.main[2] | p.main[3];
            let (l, h) = self.bornes::<EXACT>(p, reste);
            if l >= beta || l == h {
                return l;
            }
            if h <= alpha {
                return h;
            }
            cle = self.cle::<EXACT>(p, reste);
            ou = (cle >> 20) as usize & (self.table.len() - 1);
            let t = self.table[ou];
            if t.cle == cle {
                let (l, h) = (t.bas as i32, t.haut as i32);
                if l >= beta || l == h {
                    return l;
                }
                if h <= alpha {
                    return h;
                }
                alpha = alpha.max(l);
                beta = beta.min(h);
                dabord = t.coup;
            }
        }
        let (a0, b0) = (alpha, beta);
        let max = p.tour == self.att;
        let camp = max as usize;
        let mut coups = [(0i32, 0u8); 24];
        let mut n = 0;
        let distincts = p.distincts();
        let seul = distincts & (distincts - 1) == 0;
        for c in Iter(distincts) {
            coups[n] = (if seul { 0 } else if c == dabord { i32::MAX } else { self.interet(p, c, camp) }, c);
            n += 1;
        }
        let mut m = if max { -INFINI } else { INFINI };
        let mut meilleur = coups[0].1;
        for k in 0..n {
            // Tri au fil de l'eau : une coupure évite de classer le reste.
            let i = (k..n).max_by_key(|&i| coups[i]).unwrap();
            coups.swap(k, i);
            let c = coups[k].1;
            let mut w = *p;
            let d = w.jouer(c, self.att);
            let d = if EXACT {
                // Le Petit au bout est compté à la fin, pas dans les points.
                w.acquis += (d - 20 * (w.petit_bout - p.petit_bout) as i32) as i16;
                0
            } else {
                d
            };
            // Fenêtre nulle d'abord : il suffit souvent de prouver que le coup n'est pas meilleur.
            let mut v = if k == 0 {
                d + self.valeur::<EXACT>(&w, alpha - d, beta - d)
            } else if max {
                d + self.valeur::<EXACT>(&w, alpha - d, alpha + 1 - d)
            } else {
                d + self.valeur::<EXACT>(&w, beta - 1 - d, beta - d)
            };
            if k > 0 && v > alpha && v < beta {
                v = d + self.valeur::<EXACT>(&w, alpha - d, beta - d);
            }
            if self.noeuds > self.limite {
                return alpha;
            }
            if (max && v > m) || (!max && v < m) {
                m = v;
                meilleur = c;
            }
            if max { alpha = alpha.max(m) } else { beta = beta.min(m) }
            if alpha >= beta {
                self.histoire[camp][c as usize] += 1 << p.reste.min(12);
                break;
            }
        }
        if entre {
            let t = self.table[ou];
            let (mut l, mut h) = if t.cle == cle { (t.bas, t.haut) } else { (i16::MIN, i16::MAX) };
            if m > a0 {
                l = l.max(m as i16);
            }
            if m < b0 {
                h = h.min(m as i16);
            }
            self.table[ou] = Case { cle, bas: l, haut: h, coup: meilleur };
        }
        m
    }

    /// Marque obtenue par l'attaque si tous jouent au mieux. `None` si la limite est atteinte.
    pub fn marque(&mut self, p: &Pos) -> Option<i32> {
        if p.reste == 0 {
            return Some(self.fin::<true>(p.acquis as i32, p.bouts as u32, p.petit_bout as i32));
        }
        let d = p.acquis as i32 + self.valeur::<false>(p, -INFINI, INFINI);
        let tout = p.main.iter().fold(0, |e, m| e | m) | p.pli[..p.n as usize].iter().fold(0, |e, &c| e | bit(c));
        let m = if a(tout, PETIT) && d.abs() <= 20 {
            self.valeur::<true>(p, -INFINI, INFINI)
        } else {
            marque(self.contrat, CIBLE[0] + (d >> 1), 0, 0, self.primes, 0)
        };
        (self.noeuds <= self.limite).then_some(m)
    }
}

/// Score moyen du joueur au trait pour chaque coup, sur `mondes` répartitions imaginées.
/// Seuls les coups de `candidats` sont étudiés. Rend le nombre de mondes entièrement résolus.
///
/// `mondes == 0` joue à cartes ouvertes, sur les vraies mains : c'est de la triche, utile
/// seulement pour mesurer ce que rapporterait une devinette parfaite.
#[allow(clippy::too_many_arguments)]
pub fn juger(s: &mut Solveur, g: &Jeu, croyance: Option<&Croyance>, candidats: Ens, mondes: usize, limite: u64, rng: &mut Rng, gains: &mut [f32; 78]) -> usize {
    gains.fill(f32::NAN);
    if Pos::depuis(g).is_none() {
        return 0;
    }
    let moi = g.tour;
    let signe = if g.camp(moi) == 1 { 3.0 } else { -1.0 };
    let mut sommes = [0f32; 78];
    let mut faits = 0;
    s.preparer(g);
    for _ in 0..mondes.max(1) {
        let w = if mondes == 0 { Pos::depuis(g) } else { Pos::depuis(&tirer_selon(g, moi, croyance, rng)) }.unwrap();
        s.limite = s.noeuds + limite;
        let mut v = [0f32; 78];
        let distincts = w.distincts();
        let mut derniere = usize::MAX;
        let mut complet = true;
        for c in Iter(w.jouables()) {
            if a(distincts, c) {
                derniere = usize::MAX;
            }
            if !a(candidats, c) {
                continue;
            }
            // Une carte équivalente à la précédente vaut autant qu'elle.
            if derniere == usize::MAX {
                let mut x = w;
                let d = x.jouer(c, s.att);
                x.acquis += (d - 20 * (x.petit_bout - w.petit_bout) as i32) as i16;
                match s.marque(&x) {
                    Some(m) => v[c as usize] = signe * m as f32,
                    None => {
                        complet = false;
                        break;
                    }
                }
            } else {
                v[c as usize] = v[derniere];
            }
            derniere = c as usize;
        }
        if complet {
            faits += 1;
            for c in 0..78 {
                sommes[c] += v[c];
            }
        }
    }
    if faits > 0 {
        for c in Iter(g.jouables() & candidats) {
            gains[c as usize] = sommes[c as usize] / faits as f32;
        }
    }
    faits
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Référence : alpha-bêta élémentaire sur les vraies règles, sans table ni borne.
    fn simple(g: &Jeu, mut x: i32, mut y: i32) -> i32 {
        if g.fini() {
            return g.marque;
        }
        let max = g.camp(g.tour) == 1;
        let mut m = if max { -INFINI } else { INFINI };
        let mut l: Vec<u8> = Iter(g.legales()).collect();
        l.sort_by_key(|&c| -demi_points(c));
        for c in l {
            let mut w = g.clone();
            w.agir(c);
            let v = simple(&w, x, y);
            if max {
                m = m.max(v);
                x = x.max(m);
            } else {
                m = m.min(v);
                y = y.min(m);
            }
            if x >= y {
                break;
            }
        }
        m
    }

    #[test]
    fn tasser_partout_pareil() {
        let mut rng = Rng::new(3);
        for _ in 0..10_000 {
            let (e, m) = (rng.suivant(), rng.suivant() & rng.suivant());
            assert_eq!(tasser(e, m), tasser_a_la_main(e, m));
        }
    }

    #[test]
    fn identique_a_la_reference() {
        let mut rng = Rng::new(77);
        let mut s = Solveur::new(12);
        let mut vus = 0;
        for d in 0..9000u32 {
            let mut g = Jeu::donner(&mut rng, (d % 4) as u8);
            g.imposer(rng.sous(4) as u8, 1 + rng.sous(4) as u8);
            // De 1 à 5 plis de la fin, parfois au milieu d'un pli, après un jeu
            // tantôt sensé, tantôt au hasard.
            let reste = if d % 10 == 0 { 5 } else { 1 + rng.sous(4) as u8 };
            let sense = rng.sous(3) > 0;
            while g.no_pli < 18 - reste {
                g.agir(if sense { crate::bots::regles(&g) } else { rng.au_hasard(g.legales()) });
            }
            for _ in 0..rng.sous(4) {
                g.agir(rng.au_hasard(g.legales()));
            }
            let Some(p) = Pos::depuis(&g) else { continue };
            vus += 1;
            let vrai = simple(&g, -INFINI, INFINI);
            s.preparer(&g);
            assert_eq!(s.marque(&p), Some(vrai), "donne {d}");
        }
        assert!(vus > 7000);
    }
}
