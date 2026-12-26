//! Tirage d'un « monde » : une répartition des cartes cachées compatible avec
//! tout ce que le joueur observateur a vu.

use crate::cartes::*;
use crate::jeu::*;

/// Les cinq détenteurs possibles : les quatre mains, puis le chien ou l'écart.
pub(crate) const CHIEN: usize = 4;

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

/// Tout ce que `j` peut déduire à coup sûr : qui peut tenir chaque carte de `inv`, combien
/// de places il reste à chacun, et les cartes déjà situées (`lot`).
pub struct Contraintes {
    pub perm: [Ens; 5],
    pub place: [i32; 5],
    pub lot: [Ens; 5],
    pub inv: Ens,
    pub ecart_cache: bool,
}

pub fn contraintes(g: &Jeu, j: u8) -> Contraintes {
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
    Contraintes { perm, place, lot, inv, ecart_cache }
}

/// Remplace les mains cachées à `j` par un tirage compatible.
/// L'état rendu ne dépend de l'état réel que par l'information de `j`.
pub fn tirer(g: &Jeu, j: u8, rng: &mut Rng) -> Jeu {
    tirer_selon(g, j, None, rng)
}

/// Poids de chaque détenteur pour chaque carte : sièges réels 0 à 3, puis chien ou écart.
pub type Croyance = [[f32; 5]; 78];

/// Comme `tirer`, en suivant une croyance sur le détenteur de chaque carte.
pub fn tirer_selon(g: &Jeu, j: u8, croyance: Option<&Croyance>, rng: &mut Rng) -> Jeu {
    let k = contraintes(g, j);
    let lot = remplir(&k, croyance, rng);
    let mut w = g.clone();
    for p in 0..4 {
        if p != j as usize {
            w.main[p] = lot[p];
        }
    }
    if k.ecart_cache {
        cacher(&mut w, lot[CHIEN]);
    }
    w
}

/// Met `cartes` au chien ou à l'écart, à la place de celles qui y étaient.
pub(crate) fn cacher(w: &mut Jeu, cartes: Ens) {
    if w.phase == Phase::Encheres {
        w.chien = cartes;
        return;
    }
    let camp = (w.contrat != GARDE_CONTRE) as usize;
    w.pile[camp] = (w.pile[camp] & !w.ecart) | cartes;
    w.ecart = cartes;
    if !w.chien_vu() {
        w.chien = cartes;
    }
}

/// Donne chaque carte de `k.inv` à un détenteur qui a le droit et la place de l'avoir.
pub(crate) fn remplir(k: &Contraintes, croyance: Option<&Croyance>, rng: &mut Rng) -> [Ens; 5] {
    let Contraintes { perm, mut place, mut lot, inv, .. } = *k;
    // Les cartes les plus contraintes d'abord, au hasard entre égales.
    let mut cartes = [(0u8, 0u32, 0u8); 78];
    let mut n = 0;
    for c in Iter(inv) {
        let k = (0..5).filter(|&p| place[p] > 0 && a(perm[p], c)).count() as u8;
        cartes[n] = (k, rng.suivant() as u32, c);
        n += 1;
    }
    cartes[..n].sort_unstable();
    // Places au départ : la croyance tient déjà compte de la taille des mains.
    let depart = place;
    for &(_, _, c) in &cartes[..n] {
        if let Some(b) = croyance {
            let poids: [f32; 5] = std::array::from_fn(|p| {
                if a(perm[p], c) && place[p] > 0 {
                    b[c as usize][p].max(1e-4) * place[p] as f32 / depart[p] as f32
                } else {
                    0.0
                }
            });
            let total: f32 = poids.iter().sum();
            if total > 0.0 {
                let mut r = rng.reel() * total;
                let mut choix = (0..5).rfind(|&p| poids[p] > 0.0).unwrap();
                for p in 0..5 {
                    r -= poids[p];
                    if poids[p] > 0.0 && r < 0.0 {
                        choix = p;
                        break;
                    }
                }
                lot[choix] |= bit(c);
                place[choix] -= 1;
            } else {
                reloger(c, &perm, &mut place, &mut lot, rng);
            }
            continue;
        }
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
    lot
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
pub(crate) mod tests {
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

    /// Un tirage orienté reste compatible, quelle que soit la croyance, et la suit quand elle
    /// désigne les vraies mains.
    #[test]
    fn mondes_orientes() {
        let mut rng = Rng::new(11);
        let (mut justes, mut total) = (0, 0);
        for d in 0..3_000u32 {
            let mut g = Jeu::donner(&mut rng, (d % 4) as u8);
            g.imposer(rng.sous(4) as u8, 1 + rng.sous(4) as u8);
            while !g.fini() {
                if g.phase == Phase::Jeu && rng.sous(6) == 0 {
                    let j = g.tour;
                    let folle: Croyance = std::array::from_fn(|_| std::array::from_fn(|_| rng.reel().powi(8)));
                    verifier(&g, &tirer_selon(&g, j, Some(&folle), &mut rng), j);
                    let chez = |x: &Jeu, c: u8| (0..4).find(|&p| a(x.main[p], c)).unwrap_or(4);
                    let vraie: Croyance = std::array::from_fn(|c| std::array::from_fn(|p| (chez(&g, c as u8) == p) as u8 as f32));
                    let w = tirer_selon(&g, j, Some(&vraie), &mut rng);
                    verifier(&g, &w, j);
                    let inv = contraintes(&g, j).inv;
                    justes += Iter(inv).filter(|&c| chez(&w, c) == chez(&g, c)).count();
                    total += nb(inv);
                }
                g.agir(rng.au_hasard(g.legales()));
            }
        }
        assert!(justes as f32 > 0.99 * total as f32, "{justes} / {total}");
    }

    pub(crate) fn verifier(g: &Jeu, w: &Jeu, j: u8) {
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
