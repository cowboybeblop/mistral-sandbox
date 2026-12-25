//! αμ (Cazenave et Ventos, bridge) : le même plan pour tout ce qui se ressemble.
//!
//! `juger` choisit la suite monde par monde, comme si le joueur allait découvrir les mains
//! juste après son coup. Ici ses `profondeur` prochains coups sont communs à tous les mondes
//! qu'il ne peut pas distinguer. Une position vaut donc un *front* : plusieurs plans possibles,
//! chacun avec son résultat dans chaque monde, dont on ne garde que les non dominés. Les autres
//! joueurs restent parfaitement informés, monde par monde. `profondeur == 1` redonne `juger`.

use super::*;

/// Mondes par décision, au plus.
pub const MONDES: usize = 32;
type Plan = [f32; MONDES];

struct Etude<'a> {
    s: &'a mut Solveur,
    moi: u8,
    signe: f32,
    /// Plans gardés par position, les meilleurs en moyenne.
    largeur: usize,
}

fn moyenne(v: &Plan, m: u32) -> f32 {
    (0..MONDES).filter(|&k| m >> k & 1 != 0).map(|k| v[k]).sum::<f32>() / m.count_ones() as f32
}

/// Retire les plans dominés, puis garde les `largeur` meilleurs en moyenne sur `m`.
fn trier(f: &mut Vec<Plan>, m: u32, largeur: usize) {
    if f.len() < 2 {
        return;
    }
    let mut o: Vec<(f32, Plan)> = f.drain(..).map(|v| (moyenne(&v, m), v)).collect();
    o.sort_by(|x, y| y.0.total_cmp(&x.0));
    for (_, v) in o {
        // Seul un plan de moyenne au moins égale peut en dominer un autre.
        if f.len() < largeur && !f.iter().any(|w| (0..MONDES).all(|k| m >> k & 1 == 0 || w[k] >= v[k])) {
            f.push(v);
        }
    }
}

impl Etude<'_> {
    fn jouer(&self, p: &Pos, c: u8) -> Pos {
        let mut x = *p;
        let d = x.jouer(c, self.s.att);
        x.acquis += (d - 20 * (x.petit_bout - p.petit_bout) as i32) as i16;
        x
    }

    /// Front de la position, sur les mondes présents. `None` si la limite est atteinte.
    fn front(&mut self, mondes: &[(u8, Pos)], profondeur: u32) -> Option<Vec<Plan>> {
        let masque = mondes.iter().fold(0u32, |m, w| m | 1 << w.0);
        // Un seul monde possible : il n'y a plus rien à cacher.
        if profondeur == 0 || mondes.len() == 1 || mondes[0].1.reste == 0 {
            let mut v = [0.0; MONDES];
            for (k, p) in mondes {
                v[*k as usize] = self.signe * self.s.marque(p)? as f32;
            }
            return Some(vec![v]);
        }
        let tour = mondes[0].1.tour;
        if tour == self.moi {
            let mut f = Vec::new();
            for c in Iter(mondes.iter().fold(0, |e, w| e | w.1.distincts())) {
                let suite: Vec<_> = mondes.iter().map(|(k, p)| (*k, self.jouer(p, c))).collect();
                f.extend(self.front(&suite, profondeur - 1)?);
            }
            trier(&mut f, masque, self.largeur);
            return Some(f);
        }
        // Adversaire : il prend le pire pour moi dans chaque monde ; partenaire : le meilleur.
        let ami = (tour == self.s.att) == (self.moi == self.s.att);
        let mut f = vec![[f32::NAN; MONDES]];
        let mut vus = 0u32;
        for c in Iter(mondes.iter().fold(0, |e, w| e | w.1.distincts())) {
            let suite: Vec<_> = mondes.iter().filter(|w| a(w.1.distincts(), c)).map(|(k, p)| (*k, self.jouer(p, c))).collect();
            let g = self.front(&suite, profondeur)?;
            let mut n = Vec::with_capacity(f.len() * g.len());
            for x in &f {
                for y in &g {
                    let mut z = *x;
                    for (k, _) in &suite {
                        let k = *k as usize;
                        // `min` et `max` ignorent NaN, la valeur d'un monde pas encore vu.
                        z[k] = if ami { x[k].max(y[k]) } else { x[k].min(y[k]) };
                    }
                    n.push(z);
                }
            }
            vus |= suite.iter().fold(0, |m, w| m | 1 << w.0);
            trier(&mut n, vus, self.largeur);
            f = n;
        }
        Some(f)
    }
}

/// Comme `juger`, avec un plan commun sur `profondeur` coups. Rend 0 si la limite est atteinte.
#[allow(clippy::too_many_arguments)]
pub fn juger_alphamu(s: &mut Solveur, g: &Jeu, croyance: Option<&Croyance>, mondes: usize, profondeur: u32, largeur: usize, limite: u64, rng: &mut Rng, gains: &mut [f32; 78]) -> usize {
    gains.fill(f32::NAN);
    if Pos::depuis(g).is_none() || profondeur == 0 {
        return 0;
    }
    let mondes = mondes.clamp(1, MONDES);
    let moi = g.tour;
    s.preparer(g);
    s.limite = limite;
    let w: Vec<(u8, Pos)> = (0..mondes).map(|k| (k as u8, Pos::depuis(&tirer_selon(g, moi, croyance, rng)).unwrap())).collect();
    let signe = if g.camp(moi) == 1 { 3.0 } else { -1.0 };
    let mut e = Etude { s, moi, signe, largeur };
    let distincts = w.iter().fold(0, |e, w| e | w.1.distincts());
    let mut derniere = f32::NAN;
    for c in Iter(g.jouables()) {
        if a(distincts, c) {
            let suite: Vec<_> = w.iter().map(|(k, p)| (*k, e.jouer(p, c))).collect();
            let Some(f) = e.front(&suite, profondeur - 1) else {
                gains.fill(f32::NAN);
                return 0;
            };
            let tous = (u32::MAX) >> (32 - mondes);
            derniere = f.iter().map(|v| moyenne(v, tous)).fold(f32::NEG_INFINITY, f32::max);
        }
        gains[c as usize] = derniere;
    }
    mondes
}

#[cfg(test)]
mod tests {
    use super::*;

    fn positions(n: u32, plis: u8, mut f: impl FnMut(&Jeu, &mut Rng)) {
        let mut rng = Rng::new(77);
        let mut vus = 0;
        while vus < n {
            let d = rng.sous(4) as u8;
            let mut g = Jeu::donner(&mut rng, d);
            g.imposer(rng.sous(4) as u8, 1 + rng.sous(4) as u8);
            while !g.fini() && !(g.phase == Phase::Jeu && 18 - g.no_pli <= plis) {
                g.agir(rng.au_hasard(g.legales()));
            }
            for _ in 0..rng.sous(5) {
                if !g.fini() {
                    g.agir(rng.au_hasard(g.legales()));
                }
            }
            if !g.fini() && Pos::depuis(&g).is_some() && nb(g.jouables()) > 1 {
                f(&g, &mut rng);
                vus += 1;
            }
        }
    }

    /// À profondeur 1, mêmes gains que `juger` ; plus de profondeur ne peut que baisser
    /// l'estimation, car le joueur perd le droit d'adapter son plan à ce qu'il ne voit pas.
    #[test]
    fn profondeurs() {
        let mut s = Solveur::new(16);
        let (mut baisses, mut total) = (0, 0);
        positions(400, 4, |g, rng| {
            let graine = rng.suivant();
            let mut v = [[f32::NAN; 78]; 4];
            assert_eq!(juger(&mut s, g, None, TOUTES, 12, u64::MAX / 2, &mut Rng::new(graine), &mut v[0]), 12);
            for m in 1..4 {
                assert_eq!(juger_alphamu(&mut s, g, None, 12, m, 100_000, u64::MAX, &mut Rng::new(graine), &mut v[m as usize]), 12);
            }
            for c in Iter(g.jouables()) {
                let x = v.map(|v| v[c as usize]);
                assert!((x[0] - x[1]).abs() < 1e-3, "{x:?}");
                assert!(x[2] <= x[1] + 1e-3 && x[3] <= x[2] + 1e-3, "{x:?}");
                baisses += (x[3] < x[1] - 0.1) as u32;
                total += 1;
            }
        });
        assert!(baisses > 0, "αμ ne change jamais rien sur {total} coups");
    }

    /// Référence : essayer tous les plans possibles, sans front ni tri.
    #[test]
    fn identique_a_tous_les_plans() {
        // Un plan = le choix d'une carte pour chaque suite de cartes visible.
        fn plans(moi: u8, att: u8, signe: f32, s: &mut Solveur, w: &[(u8, Pos)]) -> Vec<Plan> {
            let jouer = |p: &Pos, c: u8| {
                let mut x = *p;
                let d = x.jouer(c, att);
                x.acquis += (d - 20 * (x.petit_bout - p.petit_bout) as i32) as i16;
                x
            };
            if w[0].1.reste == 0 {
                let mut v = [0.0; MONDES];
                for (k, p) in w {
                    v[*k as usize] = signe * s.marque(p).unwrap() as f32;
                }
                return vec![v];
            }
            let tour = w[0].1.tour;
            let cartes = Iter(w.iter().fold(0, |e, w| e | w.1.jouables()));
            if tour == moi {
                return cartes.flat_map(|c| plans(moi, att, signe, s, &w.iter().map(|(k, p)| (*k, jouer(p, c))).collect::<Vec<_>>())).collect();
            }
            let ami = (tour == att) == (moi == att);
            let mut f = vec![[f32::NAN; MONDES]];
            for c in cartes {
                let x: Vec<_> = w.iter().filter(|w| a(w.1.jouables(), c)).map(|(k, p)| (*k, jouer(p, c))).collect();
                let g = plans(moi, att, signe, s, &x);
                f = f.iter().flat_map(|u| g.iter().map(|v| {
                    let mut z = *u;
                    for (k, _) in &x {
                        let k = *k as usize;
                        z[k] = if ami { u[k].max(v[k]) } else { u[k].min(v[k]) };
                    }
                    z
                }).collect::<Vec<_>>()).collect();
                f.sort_by(|a, b| (0..MONDES).map(|k| a[k].total_cmp(&b[k])).find(|o| o.is_ne()).unwrap_or(std::cmp::Ordering::Equal));
                f.dedup_by(|a, b| (0..MONDES).all(|k| a[k].total_cmp(&b[k]).is_eq()));
            }
            f
        }
        let mut s = Solveur::new(16);
        positions(150, 2, |g, rng| {
            let graine = rng.suivant();
            let mut v = [f32::NAN; 78];
            juger_alphamu(&mut s, g, None, 4, 9, 100_000, u64::MAX, &mut Rng::new(graine), &mut v);
            let mut r = Rng::new(graine);
            let w: Vec<_> = (0..4u8).map(|k| (k, Pos::depuis(&tirer_selon(g, g.tour, None, &mut r)).unwrap())).collect();
            let signe = if g.camp(g.tour) == 1 { 3.0 } else { -1.0 };
            let att = g.preneur as u8;
            for c in Iter(g.jouables()) {
                let x: Vec<_> = w.iter().map(|(k, p)| {
                    let mut x = *p;
                    let d = x.jouer(c, att);
                    x.acquis += (d - 20 * (x.petit_bout - p.petit_bout) as i32) as i16;
                    (*k, x)
                }).collect();
                let m = plans(g.tour, att, signe, &mut s, &x).iter().map(|v| moyenne(v, 15)).fold(f32::NEG_INFINITY, f32::max);
                assert!((m - v[c as usize]).abs() < 1e-3, "{m} {}", v[c as usize]);
            }
        });
    }
}
