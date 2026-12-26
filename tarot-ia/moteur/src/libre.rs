//! Parties saisies à la main : on connaît quelques mains (celle du bot), et on pose pour les autres
//! la carte qu'on veut, comme dans une vraie partie qu'on recopie.
//!
//! Le moteur garde toujours quatre mains complètes. Celles qu'on ignore ne sont que prêtées : quand
//! un joueur pose une carte qu'on ne lui prêtait pas, les cartes inconnues sont redistribuées sans
//! contredire ce qui est su ni ce qui a été joué. Une carte n'est refusée que si aucune
//! répartition ne la permet.

use crate::cartes::*;
use crate::jeu::*;
use crate::monde::*;

/// Ce qu'on sait : qui a reçu chaque carte à la donne (quatre mains, puis le chien), et si l'écart
/// du preneur, celui de la partie, est le vrai.
#[derive(Clone)]
pub struct Su {
    pub chez: [Ens; 5],
    pub ecart: bool,
}

/// Cartes que le joueur `p` peut encore avoir d'après ce qu'il a joué.
fn permises(g: &Jeu, p: usize) -> Ens {
    let mut m = TOUTES & !(ATOUTS & !((1u128 << (56 + g.atout_max[p] as u32)) - 1));
    for s in (0..4).filter(|s| g.coupe[p] & (1 << s) != 0) {
        m &= !masque(s);
    }
    m
}

/// Où peut être chaque carte pas encore jouée. `None` si ce qui est su se contredit.
fn deduire(g: &Jeu, su: &Su) -> Option<Contraintes> {
    let reste = TOUTES & !(g.joue[0] | g.joue[1] | g.joue[2] | g.joue[3]);
    let vu = g.chien_vu();
    let chien = if vu { g.chien } else { su.chez[CHIEN] };
    let (mut perm, mut place, mut lot) = ([0u128; 5], [0i32; 5], [0u128; 5]);
    for p in 0..4 {
        lot[p] = (su.chez[p] | g.montre[p]) & reste;
    }
    let mut mobiles = 0;
    if !vu {
        lot[CHIEN] = chien & reste;
    } else {
        let q = g.preneur as usize;
        lot[q] |= chien & reste;
        if su.ecart {
            lot[q] &= !g.ecart;
            lot[CHIEN] = g.ecart;
        } else {
            // Ses cartes connues peuvent être à l'écart : ni roi, ni atout, ni bout.
            mobiles = lot[q] & !g.montre[q] & !(ROIS | ATOUTS | bit(EXCUSE));
            lot[q] &= !mobiles;
        }
    }
    let situees = lot.iter().fold(0, |e, x| e | x);
    let libres = reste & !situees & !mobiles;
    for p in 0..4 {
        let ok = permises(g, p);
        if lot[p] & !ok != 0 {
            return None;
        }
        perm[p] = (libres | if p as i8 == g.preneur { mobiles } else { 0 }) & ok;
        place[p] = 18 - nb(g.joue[p]) as i32 - nb(lot[p]) as i32;
    }
    place[CHIEN] = 6 - nb(lot[CHIEN]) as i32;
    if place[CHIEN] > 0 {
        perm[CHIEN] = if vu { (libres | mobiles) & !(ROIS | ATOUTS | bit(EXCUSE)) } else { libres };
    }
    (lot.iter().map(|&x| nb(x)).sum::<u32>() == nb(situees)).then_some(Contraintes { perm, place, lot, inv: libres | mobiles, ecart_cache: !(vu && su.ecart) })
}

/// Nombre de cartes pour chaque ensemble de détenteurs possibles.
fn compter(k: &Contraintes) -> [i32; 32] {
    let mut n = [0; 32];
    Iter(k.inv).for_each(|c| n[qui(k, c)] += 1);
    n
}
fn qui(k: &Contraintes, c: u8) -> usize {
    (0..5).filter(|&p| a(k.perm[p], c)).map(|p| 1 << p).sum()
}

/// Une répartition complète existe-t-elle ? (Théorème des mariages : aucun groupe de détenteurs
/// ne doit recevoir plus de cartes qu'il n'a de places.)
fn possible(n: &[i32; 32], place: &[i32; 5]) -> bool {
    (0..32usize).all(|t| {
        let cartes: i32 = (0..32).filter(|m| m & !t == 0).map(|m| n[m]).sum();
        let places: i32 = (0..5).filter(|p| t >> p & 1 != 0).map(|p| place[p]).sum();
        place.iter().all(|&x| x >= 0) && if t == 31 { cartes == places } else { cartes <= places }
    })
}

/// La partie vue juste après que le joueur au trait a posé `c`, s'il existe des mains pour ça.
fn apres(g: &Jeu, su: &Su, c: u8) -> Option<Contraintes> {
    let p = g.tour as usize;
    let mut h = g.clone();
    h.apprendre(c);
    h.joue[p] |= bit(c);
    let k = deduire(&h, su)?;
    possible(&compter(&k), &k.place).then_some(k)
}

/// Cartes sûres de chaque main et de l'écart (ou du chien), puis celles que le joueur au trait
/// peut avoir.
pub fn certitudes(g: &Jeu, su: &Su) -> ([Ens; 5], Ens) {
    let Some(k) = deduire(g, su) else { return ([0; 5], 0) };
    let (mut n, mut sures, p) = (compter(&k), k.lot, g.tour as usize);
    let mut avoir = k.lot[p];
    for c in Iter(k.inv) {
        let m = qui(&k, c);
        n[m] -= 1;
        let l: Vec<usize> = (0..5)
            .filter(|&q| m >> q & 1 != 0)
            .filter(|&q| {
                let mut place = k.place;
                place[q] -= 1;
                possible(&n, &place)
            })
            .collect();
        n[m] += 1;
        if let [q] = l[..] {
            sures[q] |= bit(c);
        }
        if l.contains(&p) {
            avoir |= bit(c);
        }
    }
    (sures, avoir)
}

/// Cartes que le joueur au trait peut poser dans au moins une répartition possible.
pub fn posables(g: &Jeu, su: &Su) -> Ens {
    if g.phase != Phase::Jeu && g.phase != Phase::Poignee {
        return 0;
    }
    Iter(certitudes(g, su).1).filter(|&c| apres(g, su, c).is_some()).fold(0, |e, c| e | bit(c))
}

fn distribuer(g: &Jeu, k: &Contraintes, rng: &mut Rng) -> Jeu {
    let lot = remplir(k, None, rng);
    let mut n = g.clone();
    n.main.copy_from_slice(&lot[..4]);
    if k.ecart_cache {
        cacher(&mut n, lot[CHIEN]);
    }
    n
}

/// Le joueur au trait pose `c` ; les mains inconnues s'arrangent.
pub fn poser(g: &Jeu, su: &Su, c: u8, rng: &mut Rng) -> Option<Jeu> {
    if !a(posables(g, su), c) {
        return None;
    }
    let mut n = distribuer(g, &apres(g, su, c)?, rng);
    n.main[g.tour as usize] |= bit(c);
    n.phase = Phase::Jeu;
    n.poignee_vue |= 1 << g.tour;
    debug_assert!(a(n.jouables(), c));
    n.agir(c);
    Some(n)
}

/// Le joueur au trait montre `cartes` (10, 13 ou 15 atouts, Excuse comprise) avant sa première carte.
pub fn montrer(g: &Jeu, su: &Su, cartes: Ens, rng: &mut Rng) -> Option<Jeu> {
    let p = g.tour as usize;
    let niveau = (1..4).find(|&i| TAILLE_POIGNEE[i] == nb(cartes))?;
    if !matches!(g.phase, Phase::Jeu | Phase::Poignee) || g.no_pli > 0 || g.poignee[p] > 0 || cartes & !(ATOUTS | bit(EXCUSE)) != 0 {
        return None;
    }
    let mut h = g.clone();
    h.montre[p] = cartes;
    h.poignee[p] = niveau as u8;
    h.poignee_vue |= 1 << p;
    h.phase = Phase::Jeu;
    let k = deduire(&h, su)?;
    possible(&compter(&k), &k.place).then(|| distribuer(&h, &k, rng))
}

#[cfg(test)]
mod tests {
    use super::*;

    /// On recopie des parties tirées au sort, en ne connaissant que la main du joueur 0 : chaque
    /// carte vraiment jouée est acceptée, et la marque finale est la bonne.
    #[test]
    fn recopier_une_partie() {
        let mut rng = Rng::new(21);
        for d in 0..1_500u32 {
            let vrai = Jeu::donner(&mut rng, (d % 4) as u8);
            let (preneur, contrat) = (rng.sous(4) as u8, 1 + rng.sous(4) as u8);
            let vu = contrat <= GARDE;
            // Une fois sur trois, on connaît aussi quelques cartes des autres.
            let mut su = Su { chez: [vrai.main[0], 0, 0, 0, if vu { vrai.chien } else { 0 }], ecart: vu && (preneur == 0 || d % 5 == 0) };
            if d % 3 == 0 {
                for p in 1..4 {
                    su.chez[p] = Iter(vrai.main[p]).filter(|_| rng.sous(4) == 0).fold(0, |e, c| e | bit(c));
                }
            }
            let mut g = vrai.clone();
            g.imposer(preneur, contrat);
            while g.phase == Phase::Ecart {
                g.agir(rng.au_hasard(g.legales()));
            }
            // Un écart d'atouts est toujours montré : il est donc connu.
            su.ecart |= vu && g.ecart & ATOUTS != 0;
            // Le même début de donne, avec d'autres cartes chez les inconnus.
            let k = deduire(&g, &su).unwrap();
            let mut h = distribuer(&g, &k, &mut rng);
            while !g.fini() {
                if g.phase == Phase::Poignee {
                    let montre = rng.sous(2) == 0;
                    g.agir(A_POIGNEE + montre as u8);
                    if montre {
                        h = montrer(&h, &su, g.montre[g.tour as usize], &mut rng).expect("poignée refusée");
                    }
                }
                let c = rng.au_hasard(g.legales());
                let p = g.tour as usize;
                let l = posables(&h, &su);
                assert!(a(l, c), "donne {d} : carte {c} refusée");
                assert_eq!(h.tour, g.tour);
                if p == 0 {
                    assert_eq!(l, g.jouables());
                }
                let (sures, avoir) = certitudes(&h, &su);
                for q in 0..4 {
                    assert_eq!(sures[q] & !g.main[q], 0, "certitude fausse");
                }
                assert_eq!(sures[4] & !g.ecart, 0);
                assert_eq!(g.main[p] & !avoir, 0);
                // Une carte impossible est refusée sans rien casser.
                let non = rng.au_hasard(TOUTES & !l);
                assert!(poser(&h, &su, non, &mut rng).is_none());
                h = poser(&h, &su, c, &mut rng).unwrap();
                g.agir(c);
                assert_eq!(h.main[0], g.main[0]);
                assert_eq!((h.n_ordre, h.plis, h.coupe, h.atout_max), (g.n_ordre, g.plis, g.coupe, g.atout_max));
            }
            assert_eq!((h.ecart, h.points_att, h.bouts_att), (g.ecart, g.points_att, g.bouts_att));
            if h.petit_bout == g.petit_bout {
                assert_eq!(h.marque, g.marque);
            }
        }
    }

    /// Toute carte proposée mène à une partie qu'on peut finir, même en jouant n'importe quoi.
    #[test]
    fn jouer_n_importe_quoi() {
        let mut rng = Rng::new(22);
        let mut choix = 0;
        for d in 0..1_500u32 {
            let mut g = Jeu::donner(&mut rng, (d % 4) as u8);
            let su = Su { chez: [g.main[0], 0, 0, 0, 0], ecart: false };
            g.imposer(1 + rng.sous(3) as u8, 1 + rng.sous(4) as u8);
            while g.phase == Phase::Ecart {
                g.agir(rng.au_hasard(g.legales()));
            }
            let su = Su { ecart: g.chien_vu() && g.ecart & ATOUTS != 0, ..su };
            while !g.fini() {
                let l = posables(&g, &su);
                assert!(l != 0);
                choix += nb(l);
                g = poser(&g, &su, rng.au_hasard(l), &mut rng).unwrap();
            }
            assert_eq!((0..4).map(|p| g.score(p)).sum::<i32>(), 0);
            assert_eq!(g.pile[0] | g.pile[1], TOUTES);
        }
        assert!(choix > 1_500 * 72 * 5, "{choix}");
    }
}
