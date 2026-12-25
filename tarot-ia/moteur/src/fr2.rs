//! Le bot « Instinct FR 2 », porté depuis son code Python (`modele.py`, `donne.py`,
//! `decision.py`, `cartes.py`, `partie.py`) pour jouer sur nos tables.
//!
//! Il descend de notre premier instinct : même réseau, réentraîné avec un autre codage des
//! entrées. S'y ajoutent trois petits réseaux d'enchères, une note linéaire des écarts et un
//! petit réseau qui complète la note de chaque carte. Il ne reçoit que ce que voit le joueur.
//! `entrainement/verifier_fr2.py` compare chaque décision à celle du code d'origine.

use crate::cartes::*;
use crate::jeu::*;
use crate::reseau::{Lecteur, Lin, Reseau};

const DC: usize = 128;
const DG: usize = 256;
const E_COULEUR: usize = 248;
const E_GENERAL: usize = 713;
/// Poids de la note complémentaire des cartes : attaque, défense.
const COMPLEMENT: [f32; 2] = [2.0, 5.0];

/// Points retirés à l'estimation de chaque contrat, par prudence.
pub const RESERVE: [f32; 4] = [1.0, 5.0, 16.0, 25.0];

/// Deux couches cachées en tangente hyperbolique.
struct Petit {
    a: Lin,
    c: Lin,
    e: Lin,
    tailles: [usize; 3],
}
impl Petit {
    fn lire(l: &mut Lecteur, i: usize, t: [usize; 3]) -> Petit {
        Petit { a: l.lin32(i, t[0]), c: l.lin32(t[0], t[1]), e: l.lin32(t[1], t[2]), tailles: t }
    }
    fn calculer(&self, x: &[f32]) -> Vec<f32> {
        let mut u = x.to_vec();
        for (k, (l, &n)) in [&self.a, &self.c, &self.e].into_iter().zip(&self.tailles).enumerate() {
            let mut y = vec![0.0; n];
            l.debut(&mut y);
            l.ajouter(0, &u, &mut y);
            if k < 2 {
                y.iter_mut().for_each(|v| *v = v.tanh());
            }
            u = y;
        }
        u
    }
}

pub struct Fr2 {
    /// Les deux réseaux de cartes, choisis selon le contrat et le camp.
    v3: Reseau,
    fr: Reseau,
    moy: Vec<f32>,
    et: Vec<f32>,
    echelles: Vec<f32>,
    encheres: [Petit; 3],
    ecart: Vec<f32>,
    cmoy: Vec<f32>,
    cet: Vec<f32>,
    cartes: Petit,
}

/// Ce que FR2 pense d'une carte jouable.
#[derive(Clone, Copy)]
pub struct Note {
    pub carte: u8,
    pub reseau: f32,
    pub complement: f32,
}
impl Note {
    pub fn total(&self) -> f32 {
        self.reseau + self.complement
    }
}

fn rang(c: u8) -> i32 {
    if c < 56 { c as i32 % 14 + 1 } else { c as i32 - 55 }
}
/// Famille à la mode de FR2 : 0 à 3, 4 = atout, 5 = Excuse.
fn plage(s: usize) -> Ens {
    match s {
        0..=4 => masque(s as u8),
        _ => bit(EXCUSE),
    }
}
fn a_partir(c: u8) -> Ens {
    !((1u128 << c) - 1)
}
/// Cartes de `e` telles que toutes les cartes au-dessus, dans la famille `m`, sont aussi dans `e`.
fn suite_haute(e: Ens, m: Ens) -> Ens {
    let trous = m & !e;
    if trous == 0 { m } else { m & !((bit(plus_haute(trous)) << 1) - 1) }
}
fn silu(x: &mut [f32]) {
    x.iter_mut().for_each(|v| *v /= 1.0 + (-*v).exp());
}
/// Première position du plus grand élément, comme `argmax`.
fn premier_max<T: Copy + PartialOrd>(v: impl Iterator<Item = T>) -> usize {
    let mut m: Option<(usize, T)> = None;
    for (i, x) in v.enumerate() {
        if m.is_none_or(|(_, y)| x > y) {
            m = Some((i, x));
        }
    }
    m.unwrap().0
}

impl Fr2 {
    pub fn lire(o: &[u8]) -> Fr2 {
        let mut l = Lecteur(o);
        let n = l.u();
        let v3 = Reseau::lire(l.octets(n));
        let n = l.u();
        let fr = Reseau::lire(l.octets(n));
        let (moy, et, echelles) = (l.v32(85), l.v32(85), l.v32(4));
        let encheres = std::array::from_fn(|_| Petit::lire(&mut l, 85, [64, 32, 8]));
        let ecart = l.v32(101);
        let (cmoy, cet) = (l.v32(61), l.v32(61));
        let cartes = Petit::lire(&mut l, 61, [48, 32, 1]);
        assert!(l.0.is_empty(), "fichier FR2 inattendu");
        Fr2 { v3, fr, moy, et, echelles, encheres, ecart, cmoy, cet, cartes }
    }

    /// Marque estimée (unité d'un défenseur) et chances de réussite des quatre contrats.
    pub fn prevoir(&self, main: Ens, position: usize) -> ([f32; 4], [f32; 4]) {
        let x: Vec<f32> = traits_enchere(main, position)
            .iter()
            .enumerate()
            .map(|(i, v)| ((v - self.moy[i]) / self.et[i]).clamp(-6.0, 6.0))
            .collect();
        let mut s = [0f32; 8];
        for r in &self.encheres {
            s.iter_mut().zip(r.calculer(&x)).for_each(|(a, b)| *a += b / 3.0);
        }
        (std::array::from_fn(|i| s[i] * self.echelles[i]), std::array::from_fn(|i| 1.0 / (1.0 + (-s[4 + i]).exp())))
    }

    pub fn encherir(&self, g: &Jeu) -> u8 {
        let (gain, p) = self.prevoir(g.main[g.tour as usize], ((g.tour + 3 - g.donneur) % 4) as usize);
        let seuil = [0.50, 0.54, 0.58, 0.61];
        premier_max((0..5).map(|k| match k {
            0 => 0.0,
            _ if k > g.contrat as usize && p[k - 1] >= seuil[k - 1] => gain[k - 1] - RESERVE[k - 1],
            _ => -1e9,
        })) as u8
    }

    /// Les six cartes de l'écart, à partir des 24 cartes du preneur.
    pub fn ecarter(&self, main: Ens) -> Ens {
        let l = plans(main);
        let v: Vec<f32> = l.iter().map(|&e| traits_ecart(main, e).iter().zip(&self.ecart).map(|(a, b)| a * b).sum()).collect();
        let haut = v.iter().copied().fold(f32::MIN, f32::max);
        l[v.iter().position(|&x| x >= haut - 1e-6).unwrap()]
    }

    /// Notes des cartes jouables, dans l'ordre des cartes.
    pub fn noter(&self, g: &Jeu) -> Vec<Note> {
        let v = Vision::depuis(g);
        let attaque = v.preneur == 0;
        let enrichi = g.contrat == GARDE || (g.contrat == PETITE && !attaque);
        let (x, y) = v.entrees(enrichi);
        let o = passer(if enrichi { &self.fr } else { &self.v3 }, &x, &y);
        let poids = COMPLEMENT[!attaque as usize];
        let maitres = v.excuse_a_garder();
        Iter(v.legales)
            .map(|c| {
                let t: Vec<f32> = v.traits(c).iter().enumerate().map(|(i, z)| ((z - self.cmoy[i]) / self.cet[i]).clamp(-5.0, 5.0)).collect();
                let complement = if maitres == Some(c) { 1e6 } else { self.cartes.calculer(&t)[0] * poids };
                Note { carte: c, reseau: o[c as usize], complement }
            })
            .collect()
    }

    pub fn choisir(&self, g: &Jeu) -> u8 {
        let l = g.legales();
        if nb(l) == 1 {
            return plus_basse(l);
        }
        match g.phase {
            Phase::Encheres => A_ENCHERE + self.encherir(g),
            Phase::Ecart => plus_basse(self.ecarter(g.main[g.tour as usize] | g.ecart) & l),
            Phase::Poignee => A_POIGNEE + 1,
            _ => {
                let n = self.noter(g);
                n[premier_max(n.iter().map(Note::total))].carte
            }
        }
    }
}

/// Le réseau, avec les réglages supposés par FR2 : activation « silu », moyenne des couleurs,
/// et couleurs mises à jour avec l'ancien jeton général.
fn passer(r: &Reseau, x: &[f32], y: &[f32]) -> [f32; 78] {
    let mut c = vec![0f32; 4 * DC];
    let mut g = vec![0f32; DG];
    for k in 0..4 {
        r.ec.debut(&mut c[k * DC..(k + 1) * DC]);
        r.ec.ajouter(0, &x[k * E_COULEUR..(k + 1) * E_COULEUR], &mut c[k * DC..(k + 1) * DC]);
    }
    r.eg.debut(&mut g);
    r.eg.ajouter(0, y, &mut g);
    let (mut nc, mut ng) = (vec![0f32; 4 * DC], vec![0f32; DG]);
    let (mut h, mut u) = (vec![0f32; DG], vec![0f32; DG]);
    let (mut base, mut hc, mut uc) = (vec![0f32; DC], vec![0f32; DC], vec![0f32; DC]);
    for b in &r.blocs {
        for k in 0..4 {
            b.nc.appliquer(&c[k * DC..(k + 1) * DC], &mut nc[k * DC..(k + 1) * DC]);
        }
        b.ng.appliquer(&g, &mut ng);
        let m: Vec<f32> = (0..DC).map(|i| 0.25 * (0..4).map(|k| nc[k * DC + i]).sum::<f32>()).collect();
        b.g1.debut(&mut h);
        b.g1.ajouter(0, &ng, &mut h);
        b.g1.ajouter(DG, &m, &mut h);
        silu(&mut h);
        b.g2.debut(&mut u);
        b.g2.ajouter(0, &h, &mut u);
        g.iter_mut().zip(&u).for_each(|(a, b)| *a += b);
        b.c1.debut(&mut base);
        b.c1.ajouter(DC, &ng, &mut base);
        for k in 0..4 {
            hc.copy_from_slice(&base);
            b.c1.ajouter(0, &nc[k * DC..(k + 1) * DC], &mut hc);
            silu(&mut hc);
            b.c2.debut(&mut uc);
            b.c2.ajouter(0, &hc, &mut uc);
            c[k * DC..(k + 1) * DC].iter_mut().zip(&uc).for_each(|(a, b)| *a += b);
        }
    }
    let mut o = [0f32; 85];
    for k in 0..4 {
        r.nc.appliquer(&c[k * DC..(k + 1) * DC], &mut nc[k * DC..(k + 1) * DC]);
        r.tetes[0].debut(&mut o[14 * k..14 * k + 14]);
        r.tetes[0].ajouter(0, &nc[k * DC..(k + 1) * DC], &mut o[14 * k..14 * k + 14]);
    }
    r.ng.appliquer(&g, &mut ng);
    r.tetes[1].debut(&mut o[56..]);
    r.tetes[1].ajouter(0, &ng, &mut o[56..]);
    o[..78].try_into().unwrap()
}

/// La position vue par le joueur au trait, dans les termes de FR2.
struct Vision {
    main: Ens,
    legales: Ens,
    /// Cartes des plis terminés, par siège relatif.
    passe: [Ens; 4],
    pli: Vec<u8>,
    /// Chien retourné, écart connu, atouts montrés (sièges relatifs).
    plans: [Ens; 6],
    coupe: [u8; 4],
    jouees: Ens,
    /// Siège relatif du preneur.
    preneur: usize,
    contrat: u8,
    /// Famille demandée et carte maîtresse, -1 si aucune.
    demandee: i32,
    maitre: i32,
    ami: bool,
    no_pli: usize,
    plis: [u8; 2],
}

impl Vision {
    fn depuis(g: &Jeu) -> Vision {
        let j = g.tour;
        let r = |k: u8| ((j + k) % 4) as usize;
        let pli = g.pli[..g.n_pli as usize].to_vec();
        let table = pli.iter().fold(0, |e, &c| e | bit(c));
        let maitre = g.maitre();
        let ecart = if g.preneur == j as i8 && g.chien_vu() { g.ecart } else { g.ecart_montre() };
        Vision {
            main: g.main[j as usize],
            legales: g.jouables(),
            passe: std::array::from_fn(|k| g.joue[r(k as u8)] & !table),
            plans: [if g.chien_vu() { g.chien } else { 0 }, ecart, g.montre[r(0)], g.montre[r(1)], g.montre[r(2)], g.montre[r(3)]],
            coupe: std::array::from_fn(|k| g.coupe[r(k as u8)]),
            jouees: g.joue.iter().fold(0, |x, y| x | y),
            preneur: ((g.preneur as u8 + 4 - j) % 4) as usize,
            contrat: g.contrat,
            demandee: pli.iter().find(|&&c| c != EXCUSE).map_or(-1, |&c| famille(c) as i32),
            maitre: maitre.map_or(-1, |k| pli[k] as i32),
            ami: maitre.is_some_and(|k| g.camp((g.entameur + k as u8) % 4) == g.camp(j)),
            no_pli: g.no_pli as usize,
            plis: g.plis,
            pli,
        }
    }

    fn vide(&self, siege: usize, s: usize) -> bool {
        s < 5 && self.coupe[siege] & (1 << s) != 0
    }

    /// Entrées des réseaux de cartes : 4 × 248 par couleur, 713 pour le reste.
    fn entrees(&self, enrichi: bool) -> (Vec<f32>, Vec<f32>) {
        let (mut x, mut y) = (vec![0f32; 4 * E_COULEUR], vec![0f32; E_GENERAL]);
        let mut poser = |plan: usize, decalage: [usize; 2], e: Ens| {
            for c in Iter(e) {
                if c < 56 {
                    x[(c as usize / 14) * E_COULEUR + decalage[0] + 14 * plan + c as usize % 14] = 1.0;
                } else {
                    y[decalage[1] + 22 * plan + c as usize - 56] = 1.0;
                }
            }
        };
        poser(0, [0, 0], self.main);
        for k in 0..4 {
            poser(1 + k, [0, 0], self.passe[k]);
        }
        for (k, &c) in self.pli.iter().enumerate() {
            poser(5 + k, [0, 0], bit(c));
        }
        poser(8, [0, 0], self.legales);
        if enrichi {
            for (k, &e) in self.plans.iter().enumerate() {
                poser(k, [126, 198], e);
            }
            // Cartes de ma main devenues maîtresses.
            let connues = self.passe.iter().fold(self.main | self.plans[1], |e, p| e | p) | self.pli.iter().fold(0, |e, &c| e | bit(c));
            let mut maitres = 0;
            for s in 0..4 {
                maitres |= suite_haute(connues, plage(s)) & self.main;
            }
            let atouts = ATOUTS | bit(EXCUSE);
            maitres |= suite_haute(connues | bit(EXCUSE), atouts) & self.main;
            poser(0, [210, 330], maitres);
            for k in 0..4 {
                for s in 0..4 {
                    x[s * E_COULEUR + 226 + k] = self.vide(k, s) as u8 as f32;
                }
                y[352 + k] = self.vide(k, 4) as u8 as f32;
            }
            y[355 + self.contrat as usize] = 1.0;
        }
        for s in 0..4 {
            x[s * E_COULEUR + 224] = (self.demandee == s as i32) as u8 as f32;
            x[s * E_COULEUR + 225] = nb(self.main & plage(s)) as f32 / 14.0;
        }
        y[698 + self.preneur] = 1.0;
        y[702 + self.pli.len()] = 1.0;
        y[706] = self.ami as u8 as f32;
        y[707] = (self.demandee == 4) as u8 as f32;
        y[708] = (self.maitre >= 56) as u8 as f32;
        y[709] = self.no_pli as f32 / 17.0;
        y[710] = (self.preneur == 0) as u8 as f32;
        y[711] = nb(self.main & ATOUTS) as f32 / 18.0;
        y[712] = nb(self.main & BOUTS) as f32 / 3.0;
        (x, y)
    }

    fn inconnues(&self) -> Ens {
        TOUTES & !(self.jouees | self.main | self.plans[1])
    }

    /// Les 61 traits de la carte `c` : 28 pour la situation, 33 pour la carte.
    fn traits(&self, c: u8) -> [f32; 61] {
        let f = |b: bool| b as u8 as f32;
        let n = |e: Ens| nb(e) as f32;
        let (s, pos, tour) = (famille(c) as usize, self.pli.len(), self.no_pli);
        let inc = self.inconnues();
        let attaque = self.preneur == 0;
        let ouvre = self.demandee < 0;
        let avant = self.preneur > 0 && self.preneur < 4 - pos;
        let dernier = tour == 16;
        let table = self.pli.iter().fold(0, |e, &c| e | bit(c));
        let valeur = demi_points_ens(table) - 8 * a(table, EXCUSE) as i32;
        let chien_dehors = self.plans[0] & !self.jouees & !self.main;
        let chez_preneur = if attaque { 0 } else { (chien_dehors | self.plans[2 + self.preneur]) & inc };
        let (atout, excuse) = (s == 4, c == EXCUSE);
        let gagne = !excuse && (s as i32 == self.demandee || atout || ouvre) && c as i32 > self.maitre;
        let mien = self.main & plage(s);
        let reste = inc & plage(s);
        let au_dessus = n(reste & a_partir(c));
        let mieux = n(mien & a_partir(c) & !bit(c));
        let apres = 1..4 - pos;
        let coupe = |k: usize| self.vide(k, s) && !self.vide(k, 4);
        let coupeurs = apres.clone().filter(|&k| coupe(k)).count() as f32;
        let vides = apres.clone().filter(|&k| self.vide(k, s)).count() as f32;
        let sans_atout = apres.filter(|&k| self.vide(k, 4)).count() as f32;
        let (rang_maitre, sur_maitre) = if self.maitre >= 0 {
            let m = self.maitre as u8;
            (rang(m) as f32, n(inc & plage(famille(m) as usize) & a_partir(m)))
        } else {
            (0.0, 0.0)
        };
        [
            f(attaque), f(avant), f(self.ami), f(ouvre), f(self.demandee == 4), f(self.maitre >= 56), pos as f32, f(pos == 3),
            tour as f32, f(tour >= 13), f(dernier), n(self.main & ATOUTS), n(inc & ATOUTS), valeur as f32,
            f(a(table, PETIT)), f(a(table, EXCUSE)), f(a(self.main, PETIT)), f(a(self.main, EXCUSE)),
            f(a(inc, PETIT)), f(a(inc, EXCUSE)), n(self.main & BOUTS), rang_maitre, sur_maitre,
            f(self.vide(self.preneur, 4)), self.contrat as f32, f(self.contrat <= 2), n(self.legales), n(chez_preneur & ATOUTS),
            // La carte.
            rang(c) as f32, demi_points(c) as f32, f(atout), f(excuse), f(c == PETIT), f(c == VINGT_ET_UN), f(a(ROIS, c)), f(gagne),
            f(gagne && !self.ami), f(gagne && self.ami), f(atout && self.demandee != 4), f(s as i32 == self.demandee),
            n(mien), f(nb(mien) == 1), au_dessus, f(au_dessus == 0.0), f(au_dessus == 1.0), mieux, f(mieux == 0.0),
            n(reste), n(self.jouees & plage(s)), n(reste) - au_dessus, f(self.vide(self.preneur, s)), coupeurs, vides, f(coupe(self.preneur)),
            f(a(self.plans[0], c)), sans_atout, f(dernier && c == PETIT), f(dernier && excuse),
            f(s < 4 && au_dessus == 0.0 && coupeurs == 0.0), f(gagne && au_dessus == 0.0), f(gagne && pos == 3),
        ]
    }

    /// Chelem en vue, plus que des atouts maîtres et l'Excuse : l'atout à jouer pour la garder.
    fn excuse_a_garder(&self) -> Option<u8> {
        let tout = self.plis[1] as usize == if self.preneur == 0 { self.no_pli } else { 0 };
        if !self.pli.is_empty() || !tout || !a(self.main, EXCUSE) || self.main & !(ATOUTS | bit(EXCUSE)) != 0 {
            return None;
        }
        let (miens, dehors) = (self.main & ATOUTS, self.inconnues() & ATOUTS);
        let maitres = miens & if dehors == 0 { ATOUTS } else { !((bit(plus_haute(dehors)) << 1) - 1) };
        (nb(maitres) >= nb(dehors) && miens != 0).then(|| plus_haute(miens))
    }
}

/// Politique d'enchères d'origine : la force d'une main, réutilisée comme trait.
fn force(main: Ens) -> f64 {
    let s: f64 = Iter(main)
        .map(|c| {
            let atout = famille(c) == 4;
            (demi_points(c) - 1) as f64 * 0.5
                + if a(BOUTS, c) { 3.5 } else { 0.0 }
                + if atout { 1.6 } else { 0.0 }
                + if atout && rang(c) >= 16 { 1.85 } else { 0.0 }
        })
        .sum();
    s + ((nb(main & (ATOUTS | bit(EXCUSE))) as f64 - 5.0) * 0.8).clamp(-3.0, 6.0)
}

/// 46 traits des quatre couleurs : longueurs, honneurs selon la longueur, cartes maîtresses.
fn structure(h: Ens) -> Vec<f32> {
    let l: [usize; 4] = std::array::from_fn(|s| nb(h & masque(s as u8)) as usize);
    // honneurs[s][j] : valet, cavalier, dame, roi de la couleur s.
    let hon: [[bool; 4]; 4] = std::array::from_fn(|s| std::array::from_fn(|j| a(h, (s * 14 + 10 + j) as u8)));
    let maitres: [usize; 4] = std::array::from_fn(|s| nb(suite_haute(h, masque(s as u8))) as usize);
    let compte = |p: &dyn Fn(usize) -> bool| (0..4).filter(|&s| p(s)).count() as f32;
    let mut v = Vec::with_capacity(46);
    v.extend((0..7).map(|j| compte(&|s| l[s] == j)));
    for k in 1..6 {
        v.extend((0..4).map(|j| compte(&|s| l[s] == k && hon[s][j])));
    }
    for i in 0..4 {
        v.extend((0..i).map(|j| compte(&|s| hon[s][i] && hon[s][j])));
    }
    let moyenne = l.iter().sum::<usize>() as f64 / 4.0;
    v.extend([
        *l.iter().max().unwrap() as f32,
        *l.iter().min().unwrap() as f32,
        (l.iter().map(|&n| (n as f64 - moyenne).powi(2)).sum::<f64>() / 4.0).sqrt() as f32,
        maitres.iter().sum::<usize>() as f32,
        *maitres.iter().max().unwrap() as f32,
        (0..4).filter(|&s| hon[s][3]).map(|s| l[s]).sum::<usize>() as f32,
        compte(&|s| l[s] == 1 && hon[s][3]),
        compte(&|s| !hon[s].iter().any(|&x| x)),
        compte(&|s| l[s] >= 5),
    ]);
    v.extend((0..4).map(|j| compte(&|s| hon[s][j])));
    v
}

fn traits_enchere(h: Ens, position: usize) -> Vec<f32> {
    let n = nb(h & ATOUTS) as f32;
    let bouts = nb(h & BOUTS) as f32;
    let f = |b: bool| b as u8 as f32;
    let fin = [PETIT, VINGT_ET_UN, EXCUSE].map(|c| f(a(h, c)));
    let force = force(h);
    let s = structure(h);
    let mut v = vec![
        n, demi_points_ens(h) as f32, force as f32, bouts, f(n >= 10.0), (n - 6.0).max(0.0), (4.0 - n).max(0.0),
        nb(suite_haute(h, ATOUTS)) as f32, f(bouts == 2.0), f(bouts == 3.0), (n - 5.0).powi(2), ((force - 26.0).powi(2)) as f32,
        fin[0] * (n - 5.0), fin[1] * (n - 5.0), fin[2] * (n - 5.0),
    ];
    v.extend(fin);
    v.extend((71..77).map(|c| f(a(h, c))));
    v.extend((0..7).map(|k| nb(h & (7u128 << (56 + 3 * k))) as f32));
    v.extend(&s);
    v.extend((0..4).map(|k| f(k == position)));
    v.extend(s[..4].iter().map(|x| x * (n - 5.0)));
    v
}

fn traits_ecart(main: Ens, ecart: Ens) -> Vec<f32> {
    let apres = main & !ecart;
    let mut v = structure(apres);
    v.push(demi_points_ens(ecart) as f32);
    let atouts = (nb(apres & ATOUTS) as f32 - 6.0) / 3.0;
    let petit = a(apres, PETIT) as u8 as f32;
    let (fois, avec) = (v.iter().map(|x| x * atouts).collect::<Vec<_>>(), v[..7].iter().map(|x| x * petit).collect::<Vec<_>>());
    v.extend(fois);
    v.extend(avec);
    v
}

/// Les six premières cartes par note décroissante (à égalité, la plus basse d'abord).
fn six(notes: &[f64]) -> Ens {
    let mut o: Vec<usize> = (0..notes.len()).collect();
    o.sort_by(|&x, &y| notes[y].total_cmp(&notes[x]));
    o[..6].iter().fold(0, |e, &c| e | bit(c as u8))
}

/// Somme par paires de NumPy : reproduit ses arrondis, qui départagent des écarts symétriques.
fn somme(v: &[f64; 78]) -> f64 {
    let mut r: [f64; 8] = v[..8].try_into().unwrap();
    for i in 8..72 {
        r[i % 8] += v[i];
    }
    let s = ((r[0] + r[1]) + (r[2] + r[3])) + ((r[4] + r[5]) + (r[6] + r[7]));
    v[72..].iter().fold(s, |s, x| s + x)
}

const ECARTABLES: Ens = TOUTES & !(ROIS | BOUTS);

/// L'écart de la version précédente : vider des couleurs, puis mettre des points à l'abri.
fn ecart_simple(h: Ens) -> Ens {
    let l: [f64; 4] = std::array::from_fn(|s| nb(h & masque(s as u8)) as f64);
    let roi: [bool; 4] = std::array::from_fn(|s| a(h, (14 * s + 13) as u8));
    let note: [f64; 78] = std::array::from_fn(|c| {
        let k = c as u8;
        if !a(h & ECARTABLES, k) {
            -1e6
        } else if c < 56 {
            demi_points(k) as f64 * 1.35 + 0.09 * rang(k) as f64 - (l[c / 14] * 0.42 + roi[c / 14] as u8 as f64 * 1.7)
        } else {
            -100.0 - rang(k) as f64 * 0.15
        }
    });
    let (mut haut, mut choix) = (-1e8, 0);
    for vise in 0..16usize {
        let dans = |s: usize| (vise >> s) & 1 != 0;
        if (0..4).any(|s| dans(s) && roi[s]) || (0..4).filter(|&s| dans(s)).map(|s| l[s]).sum::<f64>() > 6.0 {
            continue;
        }
        let e = six(&std::array::from_fn::<f64, 78, _>(|c| note[c] + if c < 56 && dans(c / 14) { 200.0 } else { 0.0 }));
        let reste = |s: usize| nb(h & !e & masque(s as u8));
        let prime = 11 * (0..4).filter(|&s| reste(s) == 0 && l[s] > 0.0).count() + 2 * (0..4).filter(|&s| reste(s) == 1 && !roi[s]).count();
        let q = somme(&std::array::from_fn(|c| if a(e, c as u8) { note[c] } else { 0.0 * note[c] })) + prime as f64;
        if q > haut {
            (haut, choix) = (q, e);
        }
    }
    choix
}

/// Écarts candidats, sans doublon ; le premier est celui de la version précédente.
fn plans(h: Ens) -> Vec<Ens> {
    let mut v = vec![ecart_simple(h)];
    if v[0] & ATOUTS != 0 {
        return v;
    }
    for garder in [false, true] {
        let cout: [f64; 56] = std::array::from_fn(|c| {
            let (k, s) = (c as u8, (c / 14) as u8);
            if !a(h & !ROIS, k) {
                return -1e6;
            }
            let x = demi_points(k) as f64 * 1.3 + 0.06 * rang(k) as f64 - 0.52 * nb(h & masque(s)) as f64;
            if garder {
                x - 9.0 * a(suite_haute(h, masque(s)), k) as u8 as f64 - 1.6 * a(h, s * 14 + 13) as u8 as f64
            } else {
                x
            }
        });
        for vise in 0..15usize {
            let e = six(&std::array::from_fn::<f64, 56, _>(|c| cout[c] + 100.0 * ((vise >> (c / 14)) & 1) as f64));
            if !v.contains(&e) {
                v.push(e);
            }
        }
    }
    v
}
