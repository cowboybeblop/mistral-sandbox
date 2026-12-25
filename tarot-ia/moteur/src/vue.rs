//! Traduction d'une position en entrées binaires pour les réseaux.
//!
//! `vue` : ce que sait le joueur au trait. `secret` : ce qu'il ne voit pas,
//! réservé au critique pendant l'entraînement.
//! Les sièges sont relatifs : 0 = moi, 1 = le suivant, etc.
//! Disposition : 4 blocs couleur identiques, un bloc atout, un bloc général.

use crate::cartes::*;
use crate::jeu::*;

const PLANS: usize = 16;
pub const D_COULEUR: usize = PLANS * 14 + 24;
pub const D_ATOUT: usize = (PLANS + 4) * 22 + 3 + 66 + 19 + 23;
pub const D_GENERAL: usize = 5 + 5 + 5 + 4 + 24 + 4 + 5 + 4 + 18 + 19 + 19 + 9 + 6 + 3 + 16 + 7 + 1 + 8;
pub const D_VUE: usize = 4 * D_COULEUR + D_ATOUT + D_GENERAL;
pub const D_SECRET_COULEUR: usize = 5 * 14;
pub const D_SECRET_ATOUT: usize = 5 * 22;
pub const D_SECRET: usize = 4 * D_SECRET_COULEUR + D_SECRET_ATOUT;

struct Plume<'a> {
    o: &'a mut [u8],
    i: usize,
}
impl Plume<'_> {
    #[inline(always)]
    fn bits(&mut self, mut m: u32, n: usize) {
        while m != 0 {
            let k = m.trailing_zeros() as usize;
            self.o[self.i + k] = 1;
            m &= m - 1;
        }
        self.i += n;
    }
    #[inline(always)]
    fn un(&mut self, k: usize, n: usize) {
        debug_assert!(k < n);
        self.o[self.i + k] = 1;
        self.i += n;
    }
    #[inline(always)]
    fn si(&mut self, b: bool) {
        self.o[self.i] = b as u8;
        self.i += 1;
    }
}

/// Les cartes de la famille `s`, ramenées au bit 0 (atouts : 22 bits, Excuse comprise).
#[inline(always)]
fn tranche(e: Ens, s: usize) -> u32 {
    if s < 4 {
        ((e >> (14 * s)) & COULEUR) as u32
    } else {
        ((e >> 56) & ((1 << 22) - 1)) as u32
    }
}

pub fn vue(g: &Jeu, o: &mut [u8]) {
    debug_assert_eq!(o.len(), D_VUE);
    o.fill(0);
    let moi = g.tour;
    let r = |k: u8| ((moi + k) % 4) as usize;
    let rel = |p: u8| ((p + 4 - moi) % 4) as usize;
    let main = g.main[moi as usize];
    let inv = g.invisibles(moi);
    let preneur = g.preneur == moi as i8;

    let mut au_pli = [0u128; 4];
    for i in 0..g.n_pli {
        au_pli[rel((g.entameur + i) % 4)] |= bit(g.pli[i as usize]);
    }
    let montre_ecart = g.ecart_montre();
    let legales = match g.phase {
        Phase::Jeu => g.jouables(),
        Phase::Ecart => g.ecartables(),
        _ => 0,
    };
    let plans: [Ens; PLANS] = [
        main,
        g.joue[r(0)],
        g.joue[r(1)],
        g.joue[r(2)],
        g.joue[r(3)],
        au_pli[1],
        au_pli[2],
        au_pli[3],
        if g.chien_vu() { g.chien } else { 0 },
        if preneur && g.chien_vu() { g.ecart } else { montre_ecart },
        inv,
        g.entame[r(0)],
        g.entame[r(1)],
        g.entame[r(2)],
        g.entame[r(3)],
        legales,
    ];
    let demandee = g.pli[..g.n_pli as usize].iter().find(|&&c| c != EXCUSE).map(|&c| famille(c));
    let entames = g.entame.iter().fold(0, |x, y| x | y);

    let mut w = Plume { o, i: 0 };
    for s in 0..4usize {
        for p in plans {
            w.bits(tranche(p, s), 14);
        }
        for k in 1..4 {
            w.si(g.coupe[r(k)] & (1 << s) != 0);
        }
        w.si(demandee == Some(s as u8));
        let m = tranche(main, s);
        let h = tranche(inv, s);
        w.un((m.count_ones() as usize).min(7), 8);
        w.un((h.count_ones() as usize).div_ceil(2).min(6), 7);
        w.si(m > h); // je tiens la carte maîtresse
        w.un((tranche(entames, s).count_ones() as usize).min(3), 4);
    }
    debug_assert_eq!(w.i, 4 * D_COULEUR);

    for p in plans {
        w.bits(tranche(p, 4), 22);
    }
    for k in 0..4 {
        w.bits(tranche(g.montre[r(k)], 4), 22);
    }
    for k in 1..4 {
        w.si(g.atout_max[r(k)] == 0);
    }
    for k in 1..4 {
        w.un(g.atout_max[r(k)] as usize, 22);
    }
    w.un((tranche(main, 4).count_ones() as usize).min(18), 19);
    w.un(tranche(inv, 4).count_ones() as usize, 23);
    debug_assert_eq!(w.i, 4 * D_COULEUR + D_ATOUT);

    w.un(g.phase as usize, 5);
    w.un(g.contrat as usize, 5);
    w.un(if g.preneur < 0 { 4 } else { rel(g.preneur as u8) }, 5);
    w.un(rel(g.donneur), 4);
    for k in 0..4 {
        w.un((g.encheres[r(k)] + 1) as usize, 6);
    }
    w.un((g.n_pli as usize).min(3), 4);
    let maitre = g.maitre().map(|k| (g.entameur + k as u8) % 4);
    w.un(maitre.map_or(4, rel), 5);
    w.un(rel(g.entameur), 4);
    w.un((g.no_pli as usize).min(17), 18);
    w.un(g.plis[1] as usize, 19);
    // Points d'attaque ramassés aux plis, connus de tous.
    let caches = if g.phase as u8 >= Phase::Poignee as u8 { g.ecart } else { 0 };
    let demi = demi_points_ens(g.pile[1] & !caches) + g.echange;
    w.un((demi.max(0) as usize / 10).min(18), 19);
    for b in [PETIT, VINGT_ET_UN, EXCUSE] {
        w.si(a(g.pile[1] & !caches, b));
        w.si(a(g.pile[0] & !caches, b));
        w.si(a(g.pli[..g.n_pli as usize].iter().fold(0, |e, &c| e | bit(c)), b));
    }
    let table: i32 = g.pli[..g.n_pli as usize].iter().map(|&c| demi_points(c)).sum();
    w.un((table as usize / 4).min(5), 6);
    w.un(if g.preneur < 0 { 2 } else { preneur as usize }, 3);
    for k in 0..4 {
        w.un(g.poignee[r(k)] as usize, 4);
    }
    w.un(nb(g.ecart).min(6) as usize * (g.phase == Phase::Ecart) as usize, 7);
    w.si(maitre.is_some_and(|p| g.camp(p) == g.camp(moi)));
    let ec = if preneur && g.chien_vu() { demi_points_ens(g.ecart) as usize } else { 0 };
    w.un((ec / 5).min(7), 8);
    debug_assert_eq!(w.i, D_VUE);
}

/// La même position dans le codage de V4. Ce bot part de notre premier instinct, mais il a été
/// réentraîné ailleurs, avec un codage reconstitué : mêmes tailles, un sens parfois différent
/// (qui a entamé, plis et points de *mon* camp, joueurs ayant parlé...).
pub fn vue_v4(g: &Jeu, o: &mut [u8]) {
    debug_assert_eq!(o.len(), D_VUE);
    o.fill(0);
    let moi = g.tour;
    let r = |k: usize| (moi as usize + k) % 4;
    let rel = |p: u8| ((p + 4 - moi) % 4) as usize;
    let main = g.main[moi as usize];
    let encheres = g.phase == Phase::Encheres;
    let att = g.preneur == moi as i8 && !encheres;
    let montre = !encheres && g.contrat <= 2;
    let mut inc = TOUTES & !(main | g.joue.iter().fold(0, |x, y| x | y));
    let (mut chien, mut ecart) = (0, 0);
    if montre {
        chien = g.chien;
        if att {
            ecart = g.ecart;
            inc &= !ecart;
        }
    }
    let mut au_pli = [0u128; 4];
    for i in 0..g.n_pli {
        au_pli[rel((g.entameur + i) % 4)] |= bit(g.pli[i as usize]);
    }
    let legales = match g.phase {
        Phase::Jeu => g.jouables(),
        Phase::Ecart => g.ecartables(),
        _ => 0,
    };
    let plans: [Ens; PLANS] = [
        main, g.joue[r(0)], g.joue[r(1)], g.joue[r(2)], g.joue[r(3)], au_pli[1], au_pli[2], au_pli[3], chien, ecart, inc,
        g.entame[r(0)], g.entame[r(1)], g.entame[r(2)], g.entame[r(3)], legales,
    ];
    let demandee = g.pli[..g.n_pli as usize].iter().find(|&&c| c != EXCUSE).map(|&c| famille(c));
    let entames = g.entame.iter().fold(0, |x, y| x | y);
    for s in 0..4usize {
        let mut w = Plume { o: &mut o[s * D_COULEUR..(s + 1) * D_COULEUR], i: 0 };
        for p in plans {
            w.bits(tranche(p, s), 14);
        }
        let (m, h) = (tranche(main, s), tranche(inc, s));
        for k in 1..4 {
            w.si(g.coupe[r(k)] & (1 << s) != 0 || h == 0);
        }
        w.si(demandee == Some(s as u8));
        w.un((m.count_ones() as usize).min(7), 8);
        w.un((h.count_ones() as usize).div_ceil(2).min(6), 7);
        w.si(m >> 13 != 0); // le roi
        w.un((tranche(entames, s).count_ones() as usize).min(3), 4);
    }
    let mut w = Plume { o: &mut o[4 * D_COULEUR..], i: 0 };
    for p in plans {
        w.bits(tranche(p, 4), 22);
    }
    w.i = 440;
    let sec = |k: usize| g.coupe[r(k)] & 16 != 0 || inc & ATOUTS == 0;
    for k in 1..4 {
        w.si(sec(k));
    }
    for k in 1..4 {
        w.un(if sec(k) { 0 } else { g.atout_max[r(k)] as usize }, 22);
    }
    w.un((tranche(main, 4).count_ones() as usize).min(18), 19);
    w.un(tranche(inc, 4).count_ones() as usize, 23);
    w.un(g.phase as usize, 5);
    w.un(if encheres { 0 } else { g.contrat as usize }, 5);
    if !encheres {
        w.o[w.i + rel(g.preneur as u8)] = 1;
    }
    w.i += 4;
    w.un(if encheres { g.encheres.iter().filter(|&&e| e >= 0).count() } else { 4 }, 5);
    for k in 0..4 {
        let e = g.encheres[r(k)];
        w.un((if encheres { e } else { e.max(0) } + 1) as usize, 6);
    }
    let en_jeu = g.phase == Phase::Jeu;
    w.un(if en_jeu { rel(g.entameur) } else { rel((g.donneur + 1) % 4) }, 4);
    let maitre = if en_jeu { g.maitre().map(|k| (g.entameur + k as u8) % 4) } else { None };
    w.un(maitre.map_or(4, rel), 5);
    w.un(g.n_pli as usize, 4);
    w.un((g.no_pli as usize).min(17), 18);
    // Plis et points de mon camp ; jamais ce qu'il ne verrait pas (chien de garde sans ou contre).
    let mien = att as usize;
    w.un(if en_jeu { g.plis[mien] as usize } else { 0 }, 19);
    let demi = match (en_jeu, att) {
        (true, true) if g.contrat <= 2 => demi_points_ens(g.pile[1]) + g.echange,
        (true, false) => demi_points_ens(g.pile[0] & !g.ecart & !(if montre { 0 } else { g.chien })) - g.echange,
        _ => 0,
    };
    w.un((demi.max(0) as usize / 10).min(18), 19);
    for b in [PETIT, VINGT_ET_UN, EXCUSE] {
        let joue_par = (0..4u8).find(|&p| a(g.joue[p as usize], b));
        let e = match joue_par {
            _ if a(main, b) => 0,
            None => 2,
            Some(p) => {
                let camp = if a(g.pile[1], b) { true } else if a(g.pile[0], b) { false } else { g.preneur == p as i8 };
                (camp != att) as usize
            }
        };
        w.un(e, 3);
    }
    w.o[w.i] = 1;
    w.i += 6;
    w.un(if encheres { 2 } else { att as usize }, 3);
    for k in [0, 4, 8, 12, 16, 25] {
        w.o[w.i + k] = 1;
    }
}

pub fn secret(g: &Jeu, o: &mut [u8]) {
    debug_assert_eq!(o.len(), D_SECRET);
    o.fill(0);
    let r = |k: u8| ((g.tour + k) % 4) as usize;
    let plans = [g.main[r(1)], g.main[r(2)], g.main[r(3)], g.ecart, g.chien];
    let mut w = Plume { o, i: 0 };
    for s in 0..4 {
        for p in plans {
            w.bits(tranche(p, s), 14);
        }
    }
    for p in plans {
        w.bits(tranche(p, 4), 22);
    }
    debug_assert_eq!(w.i, D_SECRET);
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::monde::tirer;

    /// La vue ne doit rien laisser filtrer des mains cachées.
    #[test]
    fn vue_sans_fuite() {
        let mut rng = Rng::new(11);
        let (mut u, mut v) = (vec![0u8; D_VUE], vec![0u8; D_VUE]);
        for d in 0..4_000u32 {
            let mut g = Jeu::donner(&mut rng, (d % 4) as u8);
            if d % 3 != 0 {
                g.imposer(rng.sous(4) as u8, 1 + rng.sous(4) as u8);
            }
            while !g.fini() {
                if rng.sous(5) == 0 {
                    let w = tirer(&g, g.tour, &mut rng);
                    for (nom, f) in [("vue", vue as fn(&Jeu, &mut [u8])), ("vue_v4", vue_v4)] {
                        f(&g, &mut u);
                        f(&w, &mut v);
                        let i = (0..D_VUE).find(|&i| u[i] != v[i]);
                        assert!(i.is_none(), "{nom} : fuite à l'entrée {i:?}, phase {:?}, contrat {}, pli {}", g.phase, g.contrat, g.no_pli);
                    }
                }
                g.agir(rng.au_hasard(g.legales()));
            }
        }
    }
}
