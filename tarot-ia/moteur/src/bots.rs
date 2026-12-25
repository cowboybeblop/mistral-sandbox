//! Adversaires sans apprentissage : hasard, règles « humaines », et Monte-Carlo
//! (mondes tirés au sort puis parties simulées avec le bot à règles).

use crate::cartes::*;
use crate::jeu::*;
use crate::monde::tirer;

/// Force d'une main selon la méthode des points enseignée en club.
pub fn force(main: Ens) -> i32 {
    let mut f = 0;
    let atouts = main & ATOUTS;
    let n = nb(atouts) as i32;
    if a(main, VINGT_ET_UN) {
        f += 10;
    }
    if a(main, EXCUSE) {
        f += 8;
    }
    if a(main, PETIT) {
        f += match n {
            0..=4 => 0,
            5 => 5,
            6 => 7,
            _ => 9,
        };
    }
    if n > 4 {
        f += 2 * n;
    }
    let gros = nb(atouts >> (56 + 15)) as i32;
    f += 2 * gros;
    // Suites de gros atouts (deux au moins).
    let mut prec = false;
    for t in 16..=21u8 {
        let la = a(main, 55 + t);
        if la && prec {
            f += 1;
        }
        prec = la;
    }
    for s in 0..4 {
        let m = (main >> (14 * s)) & COULEUR;
        let (r, d, c, v) = (a(m, 13), a(m, 12), a(m, 11), a(m, 10));
        f += if r && d {
            10
        } else if r {
            6
        } else if d {
            3
        } else {
            0
        };
        f += 2 * c as i32 + v as i32;
        f += match nb(m) {
            5 => 5,
            6 => 7,
            n if n >= 7 => 9,
            _ => 0,
        };
    }
    f
}

/// Prime de courtes, comptée seulement pour jouer sans le chien.
fn courtes(main: Ens) -> i32 {
    (0..4)
        .map(|s| match nb(main & masque(s)) {
            0 => 6,
            1 => 3,
            _ => 0,
        })
        .sum()
}

/// Force de la main avec le chien (petite, garde), puis sans lui (garde sans, garde contre),
/// et les seuils des quatre contrats.
pub fn forces(main: Ens) -> (i32, i32) {
    let f = force(main);
    (f, f + courtes(main))
}
pub const SEUILS: [i32; 4] = [40, 56, 71, 81];

fn enchere(g: &Jeu, main: Ens) -> u8 {
    let (f, g0) = forces(main);
    let e = if g0 >= SEUILS[3] {
        GARDE_CONTRE
    } else if g0 >= SEUILS[2] {
        GARDE_SANS
    } else if f >= SEUILS[1] {
        GARDE
    } else if f >= SEUILS[0] {
        PETITE
    } else {
        PASSE
    };
    if e > g.contrat {
        e
    } else {
        PASSE
    }
}

/// Raison d'une note, pour l'affichage : (carte, principe appliqué, points).
pub type Raison = (u8, &'static str, i32);

fn ecarter(g: &Jeu, dire: &mut impl FnMut(Raison)) -> u8 {
    let main = g.main[g.tour as usize];
    let libres = g.ecartables();
    if libres & ATOUTS != 0 {
        return plus_basse(libres);
    }
    let reste = 6 - nb(g.ecart) as i32;
    let mut mieux = (i32::MIN, 0u8);
    for c in Iter(libres) {
        let s = famille(c);
        let m = main & masque(s);
        let n = nb(m) as i32;
        let roi = a(m, s * 14 + 13);
        // Faire une coupe franche si elle tient dans l'écart, mettre les points à l'abri.
        let mut v = 0;
        let mut plus = |quoi, x: i32| {
            v += x;
            dire((c, quoi, x));
        };
        plus("mettre ses points à l'abri", demi_points(c) * 4);
        if !roi && n <= reste {
            plus("se créer une coupe", 60 - 6 * n);
        } else if roi {
            plus("garder des cartes sous le roi", if n >= 5 { -24 } else { -14 });
        } else {
            plus("couleur trop longue à vider", -3 * n);
        }
        if v > mieux.0 {
            mieux = (v, c);
        }
    }
    mieux.1
}

/// Chances qu'un adversaire placé après passe au-dessus de `c`, en pour cent.
fn risque(g: &Jeu, j: u8, c: u8, demandee: u8, inv: Ens) -> i32 {
    let mut sauf = 100i32;
    let camp = g.camp(j);
    for k in g.n_pli + 1..4 {
        let p = (g.entameur + k) % 4;
        if g.camp(p) == camp {
            continue;
        }
        let coupe = demandee < 4 && g.coupe[p as usize] & (1 << demandee) != 0;
        let max = g.atout_max[p as usize];
        let r = if famille(c) == 4 {
            let sup = nb(inv & ATOUTS & !((bit(c) << 1) - 1)) as i32;
            if max as i32 <= c as i32 - 55 {
                0
            } else if demandee == 4 || coupe {
                (sup * 30).min(92)
            } else {
                (sup * 6).min(30)
            }
        } else if coupe {
            if max == 0 {
                0
            } else {
                95
            }
        } else {
            let sup = nb(inv & masque(famille(c)) & !((bit(c) << 1) - 1)) as i32;
            let vues = 14 - nb(inv & masque(famille(c))) as i32;
            let seche = if max == 0 { 0 } else { (vues * 6 - 12).clamp(4, 90) };
            (sup * 28).min(80).max(seche)
        };
        sauf = sauf * (100 - r) / 100;
    }
    100 - sauf
}

fn carte(g: &Jeu, dire: &mut impl FnMut(Raison)) -> u8 {
    let leg = g.jouables();
    if leg & (leg - 1) == 0 {
        return plus_basse(leg);
    }
    let j = g.tour;
    let main = g.main[j as usize];
    let inv = g.invisibles(j);
    let camp = g.camp(j);
    let maitre = g.maitre();
    let table: i32 = g.pli[..g.n_pli as usize].iter().map(|&c| demi_points(c)).sum();
    let demandee = maitre.map_or(5, |_| {
        famille(*g.pli[..g.n_pli as usize].iter().find(|&&c| c != EXCUSE).unwrap())
    });
    let mes_atouts = nb(main & ATOUTS) as i32;
    let dernier = g.n_pli == 3;
    let mut mieux = (i32::MIN, 0u8);
    for c in Iter(leg) {
        let f = famille(c);
        if c == EXCUSE {
            // À jouer avant le dernier pli ; utile pour sauver une grosse carte.
            let (quoi, v) = if g.no_pli >= 16 {
                ("la jouer avant de la perdre", 100_000)
            } else if maitre.is_some() {
                let ami = g.camp((g.entameur + maitre.unwrap() as u8) % 4) == camp;
                ("garder l'Excuse pour plus tard", -if ami { 260 } else { 420 } + 12 * g.no_pli as i32)
            } else {
                ("ne pas entamer de l'Excuse", -900)
            };
            dire((c, quoi, v));
            if v > mieux.0 {
                mieux = (v, c);
            }
            continue;
        }
        let d = if demandee == 5 { f } else { demandee };
        let gagne = maitre.map_or(true, |k| bat(c, g.pli[k]));
        let p_camp = if gagne {
            let r = risque(g, j, c, d, inv);
            100 - r
        } else {
            let k = maitre.unwrap();
            let q = (g.entameur + k as u8) % 4;
            if g.camp(q) == camp {
                100 - risque(g, q, g.pli[k], d, inv)
            } else if camp == 0 && !dernier {
                20 * (3 - g.n_pli as i32)
            } else {
                0
            }
        };
        let enjeu = table + demi_points(c) + 2 * (3 - g.n_pli as i32);
        let mut x = 0;
        let mut plus = |quoi, y: i32| {
            x += y;
            if y != 0 {
                dire((c, quoi, y));
            }
        };
        plus("gagner les points du pli", (2 * p_camp - 100) * enjeu);
        if f == 4 {
            // Un gros atout se garde, le Petit se protège.
            let rang = c as i32 - 55;
            plus("garder ses gros atouts", -(rang * rang / 2));
            if c == PETIT {
                plus("protéger le Petit", -(100 - p_camp) * 14 - if g.no_pli < 16 && mes_atouts > 7 { 500 } else { 0 });
            }
            if g.n_pli == 0 && camp == 1 {
                // Le preneur long à l'atout fait tomber ceux de la défense.
                plus("faire tomber les atouts adverses", (mes_atouts - 6) * 90);
            }
            if g.n_pli == 0 && camp == 0 {
                plus("la défense n'entame pas atout", -700);
            }
        } else {
            let m = main & masque(f);
            if g.n_pli == 0 {
                let n = nb(m) as i32;
                if camp == 1 {
                    plus("jouer sa couleur longue", 50 * n);
                } else {
                    let q = g.preneur as usize;
                    if g.coupe[q] & (1 << f) != 0 {
                        plus("faire couper le preneur", 450);
                    }
                    let deja = (0..4).any(|p| {
                        p as i8 != g.preneur && g.entame[p as usize] & masque(f) != 0
                    });
                    if deja {
                        plus("rejouer la couleur du partenaire", 200);
                    }
                    let pris = g.entame[q] & masque(f) != 0;
                    if pris {
                        plus("éviter la couleur du preneur", -350);
                    }
                }
            }
            if !gagne && maitre.is_some() {
                plus("donner la plus petite", -((c % 14) as i32));
            }
        }
        if x > mieux.0 {
            mieux = (x, c);
        }
    }
    mieux.1
}

pub fn regles(g: &Jeu) -> u8 {
    regles_expliquees(g, &mut |_| {})
}

/// Comme `regles`, en disant pour chaque carte les principes appliqués et leurs points.
pub fn regles_expliquees(g: &Jeu, dire: &mut impl FnMut(Raison)) -> u8 {
    match g.phase {
        Phase::Encheres => A_ENCHERE + enchere(g, g.main[g.tour as usize]),
        Phase::Ecart => ecarter(g, dire),
        Phase::Poignee => A_POIGNEE + 1,
        Phase::Jeu => carte(g, dire),
        Phase::Fin => 0,
    }
}

pub fn hasard(g: &Jeu, rng: &mut Rng) -> u8 {
    if g.phase == Phase::Encheres {
        // Enchère au hasard mais rare : sinon quelqu'un prendrait à chaque donne.
        return if g.contrat == 0 && rng.sous(8) == 0 { A_ENCHERE + PETITE } else { A_ENCHERE };
    }
    rng.au_hasard(g.legales())
}

/// Monte-Carlo à plat : chaque coup légal est essayé dans `n` mondes communs,
/// la suite étant jouée par le bot à règles. Enchères et écart restent aux règles.
pub fn monte_carlo(g: &Jeu, n: u32, rng: &mut Rng) -> u8 {
    if g.phase != Phase::Jeu {
        return regles(g);
    }
    let leg = g.jouables();
    if leg & (leg - 1) == 0 {
        return plus_basse(leg);
    }
    let signe = if g.camp(g.tour) == 1 { 1 } else { -1 };
    let mut somme = [0i64; 78];
    for _ in 0..n {
        let w = tirer(g, g.tour, rng);
        for c in Iter(leg) {
            let mut k = w.clone();
            k.agir(c);
            while !k.fini() {
                let x = regles(&k);
                k.agir(x);
            }
            somme[c as usize] += (signe * k.marque) as i64;
        }
    }
    Iter(leg).max_by_key(|&c| somme[c as usize]).unwrap()
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Duel sur les mêmes donnes : `x` prend une place, `y` les trois autres,
    /// et l'on tourne. Rend le gain moyen de `x` par donne.
    fn duel(n: u32, x: impl Fn(&Jeu, &mut Rng) -> u8, y: impl Fn(&Jeu, &mut Rng) -> u8) -> f64 {
        let mut rng = Rng::new(3);
        let mut s = 0;
        for d in 0..n {
            let g0 = Jeu::donner(&mut rng, (d % 4) as u8);
            for siege in 0..4 {
                let mut g = g0.clone();
                while !g.fini() {
                    let c = if g.tour == siege { x(&g, &mut rng) } else { y(&g, &mut rng) };
                    assert!(a(g.legales(), c));
                    g.agir(c);
                }
                s += g.score(siege);
            }
        }
        s as f64 / (4 * n) as f64
    }

    #[test]
    fn hierarchie() {
        let h = |g: &Jeu, r: &mut Rng| hasard(g, r);
        let r = |g: &Jeu, _: &mut Rng| regles(g);
        let m = |g: &Jeu, r: &mut Rng| monte_carlo(g, 20, r);
        let rh = duel(2000, r, h);
        let mr = duel(40, m, r);
        println!("règles contre hasard : {rh:+.1} ; Monte-Carlo contre règles : {mr:+.1}");
        assert!(rh > 10.0);
    }
}
