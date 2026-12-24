//! Tirage d'un « monde » : une répartition des cartes cachées compatible avec
//! tout ce que le joueur observateur a vu.

use crate::cartes::*;
use crate::jeu::*;

/// Les cinq détenteurs possibles : les quatre mains, puis le chien ou l'écart.
const CHIEN: usize = 4;

/// Ce que chaque détenteur peut avoir, vu de `j`, parmi les cartes invisibles.
pub fn possibles(g: &Jeu, j: u8) -> [Ens; 5] {
    let inv = g.invisibles(j);
    let mut perm = [0u128; 5];
    for p in 0..4usize {
        if p == j as usize {
            continue;
        }
        let mut m = inv;
        for s in 0..4 {
            if g.coupe[p] & (1 << s) != 0 {
                m &= !masque(s);
            }
        }
        let max = g.atout_max[p] as u32;
        m &= !(ATOUTS & !((1u128 << (56 + max)) - 1));
        perm[p] = m;
    }
    perm[CHIEN] = if g.chien_vu() {
        // L'écart ne contient ni roi, ni bout ; ses atouts ont été montrés.
        if g.phase == Phase::Ecart {
            0
        } else {
            inv & !ROIS & !ATOUTS & !bit(EXCUSE)
        }
    } else {
        inv
    };
    perm
}

/// Remplace les mains cachées à `j` par un tirage compatible.
/// L'état rendu ne dépend de l'état réel que par l'information de `j`.
pub fn tirer(g: &Jeu, j: u8, rng: &mut Rng) -> Jeu {
    let mut w = g.clone();
    let mut perm = possibles(g, j);
    let mut inv = g.invisibles(j);
    let mut place = [0i32; 5];
    let mut lot = [0u128; 5];
    let preneur = g.preneur;
    let ecart_cache = !(g.chien_vu() && (j as i8 == preneur || g.phase == Phase::Ecart));

    for p in 0..4usize {
        if p != j as usize {
            place[p] = nb(g.main[p]) as i32;
            // Atouts montrés à la poignée et pas encore joués.
            let vus = g.montre[p] & !g.joue[p];
            lot[p] = vus;
            place[p] -= nb(vus) as i32;
        }
    }
    if ecart_cache {
        // Avant la prise le chien est encore à part ; après, il est dans `ecart`.
        let montre = g.ecart_montre();
        place[CHIEN] = 6 - nb(montre) as i32;
        lot[CHIEN] = montre;
    }
    if g.chien_vu() && j as i8 != preneur {
        // Les cartes du chien sont chez le preneur ou à l'écart.
        let q = preneur as usize;
        let dehors = g.chien & !g.joue[q] & !g.montre[q] & !g.ecart_montre();
        inv |= dehors;
        for (p, m) in perm.iter_mut().enumerate() {
            if p == q || (p == CHIEN && ecart_cache) {
                let ok = if p == CHIEN {
                    dehors & !ROIS & !ATOUTS & !bit(EXCUSE)
                } else {
                    let mut d = dehors;
                    for s in 0..4 {
                        if g.coupe[q] & (1 << s) != 0 {
                            d &= !masque(s);
                        }
                    }
                    d & !(ATOUTS & !((1u128 << (56 + g.atout_max[q] as u32)) - 1))
                };
                *m |= ok;
            } else {
                *m &= !dehors;
            }
        }
    }

    // Les cartes les plus contraintes d'abord, au hasard entre égales.
    let mut cartes = [(0u8, 0u32, 0u8); 78];
    let mut n = 0;
    for c in Iter(inv) {
        let k = (0..5).filter(|&p| place[p] > 0 && a(perm[p], c)).count() as u8;
        cartes[n] = (k, rng.suivant() as u32, c);
        n += 1;
    }
    cartes[..n].sort_unstable();
    for &(_, _, c) in &cartes[..n] {
        let mut total = 0;
        for p in 0..5 {
            if a(perm[p], c) {
                total += place[p].max(0);
            }
        }
        if total > 0 {
            let mut r = rng.sous(total as u32) as i32;
            for p in 0..5 {
                if a(perm[p], c) {
                    r -= place[p].max(0);
                    if r < 0 {
                        lot[p] |= bit(c);
                        place[p] -= 1;
                        break;
                    }
                }
            }
        } else {
            reloger(c, &perm, &mut place, &mut lot, rng);
        }
    }

    for p in 0..4 {
        if p != j as usize {
            w.main[p] = lot[p];
        }
    }
    if ecart_cache {
        if g.phase == Phase::Encheres {
            w.chien = lot[CHIEN];
        } else {
            let camp = (g.contrat != GARDE_CONTRE) as usize;
            w.pile[camp] = (w.pile[camp] & !g.ecart) | lot[CHIEN];
            w.ecart = lot[CHIEN];
            if !g.chien_vu() {
                w.chien = lot[CHIEN];
            }
        }
    }
    w
}

/// Fait de la place à `c` par une chaîne de déplacements entre détenteurs.
fn reloger(c: u8, perm: &[Ens; 5], place: &mut [i32; 5], lot: &mut [Ens; 5], rng: &mut Rng) {
    // Parcours en largeur sur les détenteurs ; `venu[p]` = (d'où, carte déplacée).
    let mut venu = [(9usize, 0u8); 5];
    let mut file = [0usize; 5];
    let (mut tete, mut fin) = (0, 0);
    for p in 0..5 {
        if a(perm[p], c) {
            venu[p] = (8, c);
            file[fin] = p;
            fin += 1;
        }
    }
    while tete < fin {
        let p = file[tete];
        tete += 1;
        if place[p] > 0 {
            place[p] -= 1;
            let mut q = p;
            loop {
                let (d, x) = venu[q];
                lot[q] |= bit(x);
                if d == 8 {
                    return;
                }
                lot[d] &= !bit(x);
                q = d;
            }
        }
        for q in 0..5 {
            let mobiles = lot[p] & perm[p] & perm[q];
            if venu[q].0 == 9 && mobiles != 0 {
                venu[q] = (p, rng.au_hasard(mobiles));
                file[fin] = q;
                fin += 1;
            }
        }
    }
    unreachable!("aucun monde compatible");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn mondes_compatibles() {
        let mut rng = Rng::new(5);
        for d in 0..6_000u32 {
            let mut g = Jeu::donner(&mut rng, (d % 4) as u8);
            if d % 3 != 0 {
                let (p, c) = (rng.sous(4) as u8, 1 + rng.sous(4) as u8);
                g.imposer(p, c);
            }
            while !g.fini() {
                if rng.sous(6) == 0 {
                    for j in 0..4u8 {
                        // Pendant l'écart, seul le preneur a une décision à prendre.
                        if g.phase == Phase::Ecart && j as i8 != g.preneur {
                            continue;
                        }
                        let w = tirer(&g, j, &mut rng);
                        verifier(&g, &w, j);
                    }
                }
                let l = g.legales();
                g.agir(rng.au_hasard(l));
            }
        }
    }

    fn verifier(g: &Jeu, w: &Jeu, j: u8) {
        assert_eq!(w.main[j as usize], g.main[j as usize]);
        let mut tot = 0;
        let mut somme = 0;
        for p in 0..4usize {
            assert_eq!(nb(w.main[p]), nb(g.main[p]));
            tot |= w.main[p] | w.joue[p];
            somme += nb(w.main[p]) + nb(w.joue[p]);
            assert_eq!(g.montre[p] & !g.joue[p] & !w.main[p], 0);
            if p != j as usize {
                for s in 0..5 {
                    if g.coupe[p] & (1 << s) != 0 {
                        assert_eq!(w.main[p] & masque(s), 0);
                    }
                }
                assert!(Iter(w.main[p] & ATOUTS).all(|c| c - 55 <= g.atout_max[p]));
            }
        }
        let reste = if g.phase == Phase::Encheres { w.chien } else { w.ecart };
        assert_eq!(tot | reste, TOUTES);
        assert_eq!(somme + nb(reste), 78);
        if g.phase as u8 >= Phase::Poignee as u8 {
            assert_eq!(nb(w.ecart), 6);
            assert_eq!(w.pile[0] & w.pile[1], 0);
            assert_eq!(nb(w.pile[0] | w.pile[1]), nb(g.pile[0] | g.pile[1]));
            if g.chien_vu() {
                let q = g.preneur as usize;
                assert_eq!(g.chien & !(w.main[q] | w.joue[q] | w.ecart), 0);
                assert_eq!(w.ecart & (ROIS | BOUTS), 0);
            }
            if g.preneur == j as i8 && g.chien_vu() {
                assert_eq!(w.ecart, g.ecart);
            }
        }
    }

    /// Deux parties réelles indiscernables pour `j` doivent donner le même tirage.
    #[test]
    fn pas_de_triche() {
        let mut rng = Rng::new(9);
        for d in 0..20_000u64 {
            let mut g = Jeu::donner(&mut rng, (d % 4) as u8);
            if d % 3 != 0 {
                g.imposer(rng.sous(4) as u8, 1 + rng.sous(4) as u8);
            }
            for _ in 0..rng.sous(if d % 3 == 0 { 6 } else { 60 }) {
                if !g.fini() {
                    g.agir(rng.au_hasard(g.legales()));
                }
            }
            if g.fini() {
                continue;
            }
            let j = g.tour;
            let autre = tirer(&g, j, &mut rng);
            let w1 = tirer(&g, j, &mut Rng::new(d));
            let w2 = tirer(&autre, j, &mut Rng::new(d));
            assert_eq!(w1.main, w2.main);
            assert_eq!(w1.ecart, w2.ecart);
            assert_eq!(w1.chien, w2.chien);
            assert_eq!(w1.pile, w2.pile);
        }
    }
}
