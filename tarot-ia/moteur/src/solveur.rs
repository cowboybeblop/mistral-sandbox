//! Alpha-bêta à cartes ouvertes : le meilleur résultat des deux camps quand les
//! quatre mains sont connues. Le preneur maximise, les trois défenseurs minimisent.
//!
//! Pour décider sans tricher, `juger` résout plusieurs répartitions imaginées et
//! fait la moyenne. Valable après l'entame du premier pli (plus de poignée à annoncer).

use crate::cartes::*;
use crate::jeu::*;
use crate::monde::tirer;

const DAMES: Ens = ROIS >> 1;
const CAVALIERS: Ens = ROIS >> 2;
const VALETS: Ens = ROIS >> 3;
/// Cartes à un demi-point : dans une famille, seules elles sont interchangeables.
const PETITES: Ens = TOUTES & !(ROIS | DAMES | CAVALIERS | VALETS | BOUTS);

fn demi(e: Ens) -> i32 {
    (nb(e) + 8 * nb(e & (ROIS | BOUTS)) + 6 * nb(e & DAMES) + 4 * nb(e & CAVALIERS) + 2 * nb(e & VALETS)) as i32
}

#[derive(Clone, Copy)]
struct Case {
    cle: (u128, u64),
    bas: i16,
    haut: i16,
    coup: u8,
}
const VIDE: Case = Case { cle: (0, 0), bas: 0, haut: 0, coup: 255 };

pub struct Solveur {
    table: Vec<Case>,
    /// Coups qui ont souvent provoqué une coupure, par camp.
    histoire: [[u32; 78]; 2],
    pub noeuds: u64,
    pub limite: u64,
}

impl Solveur {
    pub fn new(bits: u32) -> Solveur {
        Solveur { table: vec![VIDE; 1 << bits], histoire: [[0; 78]; 2], noeuds: 0, limite: u64::MAX }
    }

    pub fn vider(&mut self) {
        self.table.fill(VIDE);
        self.histoire = [[0; 78]; 2];
    }

    /// Position entre deux plis, réduite à ce qui compte pour la suite : pour chaque
    /// carte restante dans l'ordre, qui la tient ; les petites sont anonymes.
    fn cle(g: &Jeu) -> (u128, u64) {
        let reste = g.main[0] | g.main[1] | g.main[2] | g.main[3];
        let mut k = 0u128;
        for c in Iter(reste) {
            let p = (0..4).find(|&p| a(g.main[p], c)).unwrap() as u128;
            k = k << 2 | p;
        }
        let mut m = 0u64;
        for s in 0..4u8 {
            let f = reste >> (14 * s as u32);
            m = m << 8 | ((nb(f & 0x3ff) as u64) << 4) | ((f >> 10) & 15) as u64;
        }
        m = m << 3 | (a(reste, PETIT) as u64) << 2 | (a(reste, VINGT_ET_UN) as u64) << 1 | a(reste, EXCUSE) as u64;
        // Points et bouts déjà pris, chelem encore possible, joueur à l'entame.
        let pris = (demi(g.pile[1]) + g.echange as i32 + 4) as u64;
        m = m << 8 | pris;
        m = m << 2 | nb(g.pile[1] & BOUTS) as u64;
        m = m << 2 | (g.plis[0] == 0) as u64 | ((g.plis[1] == 0) as u64) << 1;
        m = m << 2 | (g.petit_bout + 1) as u64;
        (k, m << 2 | g.tour as u64 | 1 << 63)
    }

    fn case(&self, c: &(u128, u64)) -> usize {
        let x = (c.0 as u64 ^ c.1.rotate_left(23)).wrapping_mul(0x9E37_79B9_7F4A_7C15)
            ^ ((c.0 >> 64) as u64).wrapping_mul(0xC2B2_AE3D_27D4_EB4F);
        ((x ^ x >> 31).wrapping_mul(0x1656_67B1_9E37_79F9) >> 20) as usize & (self.table.len() - 1)
    }

    /// Encadrement immédiat : un camp ramasse tout ce qui reste.
    fn bornes(g: &Jeu) -> (i32, i32) {
        let reste = g.main[0] | g.main[1] | g.main[2] | g.main[3];
        let pris = demi(g.pile[1]) + g.echange as i32;
        let b = nb(g.pile[1] & BOUTS);
        let petit = a(reste, PETIT) as i32;
        let bout = g.petit_bout as i32;
        let primes = g.poignee.iter().map(|&n| PRIME_POIGNEE[n as usize]).sum();
        // L'Excuse déjà posée peut encore bouger d'un demi-point ou deux.
        let h = marque(g.contrat, ((pris + demi(reste) + 3) / 2).min(91), (b + nb(reste & BOUTS)) as u8, bout + petit, primes,
                       (g.plis[0] == 0) as i32);
        let l = marque(g.contrat, ((pris - 2) / 2).max(0), b as u8, bout - petit, primes, -((g.plis[1] == 0) as i32));
        (l, h)
    }

    /// Coups réellement différents : une seule carte par groupe d'équivalentes.
    pub fn distincts(g: &Jeu) -> Ens {
        let l = g.jouables();
        let mut autres = 0;
        for p in 0..4 {
            if p != g.tour as usize {
                autres |= g.main[p];
            }
        }
        for &c in &g.pli[..g.n_pli as usize] {
            autres |= bit(c);
        }
        let mut r = l & !PETITES;
        for s in 0..5 {
            let mut precedente: Option<u8> = None;
            for c in Iter(l & PETITES & masque(s)) {
                let garde = match precedente {
                    None => true,
                    Some(q) => autres & (bit(c) - (bit(q) << 1)) != 0,
                };
                if garde {
                    r |= bit(c);
                }
                precedente = Some(c);
            }
        }
        r
    }

    /// Note de tri : les coups prometteurs d'abord.
    fn interet(&self, g: &Jeu, c: u8, camp: usize) -> i32 {
        let h = (self.histoire[camp][c as usize] as f32 + 1.0).log2() as i32;
        let v = demi(bit(c));
        if g.n_pli == 0 {
            return h * 3 + if c < 56 { v * 2 } else { 0 };
        }
        let gagne = match g.maitre() {
            None => c != EXCUSE,
            Some(k) => c != EXCUSE && bat(c, g.pli[k]),
        };
        let ami = g.maitre().is_some_and(|k| g.camp((g.entameur + k as u8) % 4) == camp);
        let dernier = g.n_pli == 3;
        h * 3
            + if gagne && (dernier || !ami) {
                20 + v - if c >= 56 { (c - 56) as i32 / 3 } else { 0 }
            } else if ami {
                2 * v
            } else {
                -3 * v
            }
    }

    /// Marque obtenue par l'attaque si tous jouent au mieux. `None` si la limite est atteinte.
    pub fn valeur(&mut self, g: &Jeu, mut alpha: i32, mut beta: i32) -> Option<i32> {
        if g.fini() {
            return Some(g.marque);
        }
        self.noeuds += 1;
        if self.noeuds > self.limite {
            return None;
        }
        let entre = g.n_pli == 0;
        let (mut cle, mut ou, mut dabord) = ((0, 0), 0, 255u8);
        let (a0, b0);
        if entre {
            let (l, h) = Self::bornes(g);
            if l >= beta || l == h {
                return Some(l);
            }
            if h <= alpha {
                return Some(h);
            }
            cle = Self::cle(g);
            ou = self.case(&cle);
            let t = self.table[ou];
            if t.cle == cle {
                let (l, h) = (t.bas as i32, t.haut as i32);
                if l >= beta || l == h {
                    return Some(l);
                }
                if h <= alpha {
                    return Some(h);
                }
                alpha = alpha.max(l);
                beta = beta.min(h);
                dabord = t.coup;
            }
        }
        (a0, b0) = (alpha, beta);
        let camp = g.camp(g.tour);
        let max = camp == 1;
        let mut coups = [(0i32, 0u8); 24];
        let mut n = 0;
        let distincts = Self::distincts(g);
        let seul = nb(distincts) == 1;
        for c in Iter(distincts) {
            coups[n] = (if seul { 0 } else if c == dabord { i32::MAX } else { self.interet(g, c, camp) }, c);
            n += 1;
        }
        coups[..n].sort_unstable_by(|x, y| y.cmp(x));
        let mut m = if max { i32::MIN } else { i32::MAX };
        let mut meilleur = coups[0].1;
        for (k, &(_, c)) in coups[..n].iter().enumerate() {
            let mut w = g.clone();
            w.agir(c);
            // Fenêtre nulle d'abord : il suffit souvent de prouver que le coup n'est pas meilleur.
            let v = if k == 0 {
                self.valeur(&w, alpha, beta)?
            } else if max {
                let v = self.valeur(&w, alpha, alpha + 1)?;
                if v > alpha && v < beta { self.valeur(&w, alpha, beta)? } else { v }
            } else {
                let v = self.valeur(&w, beta - 1, beta)?;
                if v < beta && v > alpha { self.valeur(&w, alpha, beta)? } else { v }
            };
            if (max && v > m) || (!max && v < m) {
                m = v;
                meilleur = c;
            }
            if max { alpha = alpha.max(m) } else { beta = beta.min(m) }
            if alpha >= beta {
                self.histoire[camp][c as usize] += 1 << (17 - g.no_pli.min(17)).min(12);
                break;
            }
        }
        if entre {
            let ancien = self.table[ou];
            let (mut l, mut h) = if ancien.cle == cle { (ancien.bas, ancien.haut) } else { (i16::MIN, i16::MAX) };
            if m > a0 {
                l = l.max(m as i16);
            }
            if m < b0 {
                h = h.min(m as i16);
            }
            self.table[ou] = Case { cle, bas: l, haut: h, coup: meilleur };
        }
        Some(m)
    }
}

/// Score moyen du joueur au trait pour chaque coup, sur `mondes` répartitions imaginées.
/// Rend le nombre de mondes entièrement résolus.
pub fn juger(s: &mut Solveur, g: &Jeu, mondes: usize, limite: u64, rng: &mut Rng, gains: &mut [f32; 78]) -> usize {
    let moi = g.tour;
    let signe = if g.camp(moi) == 1 { 3.0 } else { -1.0 };
    let mut sommes = [0f32; 78];
    let mut faits = 0;
    // La table reste valable d'un monde à l'autre : une position y est décrite en entier.
    s.vider();
    for _ in 0..mondes {
        let w = tirer(g, moi, rng);
        s.noeuds = 0;
        s.limite = limite;
        let mut v = [0f32; 78];
        let distincts = Solveur::distincts(&w);
        let mut derniere = 0;
        let mut complet = true;
        for c in Iter(g.jouables()) {
            // Une carte équivalente à la précédente vaut autant qu'elle.
            if a(distincts, c) {
                let mut x = w.clone();
                x.agir(c);
                match s.valeur(&x, -20_000, 20_000) {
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
    for c in 0..78 {
        gains[c] = if faits > 0 && a(g.jouables(), c as u8) { sommes[c] / faits as f32 } else { f32::NAN };
    }
    faits
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Référence : minimax naïf, sans aucun élagage.
    fn naif(g: &Jeu) -> i32 {
        if g.fini() {
            return g.marque;
        }
        let it = Iter(g.legales()).map(|c| {
            let mut w = g.clone();
            w.agir(c);
            naif(&w)
        });
        if g.camp(g.tour) == 1 { it.max().unwrap() } else { it.min().unwrap() }
    }

    #[test]
    fn identique_au_minimax() {
        let mut rng = Rng::new(77);
        let mut s = Solveur::new(12);
        for d in 0..1500u32 {
            let mut g = Jeu::donner(&mut rng, (d % 4) as u8);
            g.imposer(rng.sous(4) as u8, 1 + rng.sous(4) as u8);
            // De 1 à 3 plis de la fin, parfois au milieu d'un pli.
            let reste = 1 + rng.sous(3) as u8;
            while g.no_pli < 18 - reste {
                g.agir(rng.au_hasard(g.legales()));
            }
            for _ in 0..rng.sous(4) {
                g.agir(rng.au_hasard(g.legales()));
            }
            s.vider();
            s.noeuds = 0;
            assert_eq!(s.valeur(&g, -20_000, 20_000), Some(naif(&g)), "donne {d}");
        }
    }
}
