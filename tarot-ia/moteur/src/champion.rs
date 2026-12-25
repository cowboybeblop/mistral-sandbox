//! Le bot « Champion R3 » (codage `tarot_mini_v2`), porté depuis son `encoder.py`.
//!
//! Un réseau à deux couches cachées qui ne choisit que des cartes et qui lit les quatre mains :
//! il a appris cartes ouvertes. Pour jouer sans tricher, il donne ici son avis sur des
//! répartitions imaginées, compatibles avec ce que voit le joueur, et l'on garde la moyenne.
//! `entrainement/verifier_champion.py` compare entrées et décisions à celles du code d'origine.

use crate::cartes::*;
use crate::jeu::*;
use crate::monde::tirer;
use crate::reseau::{Lecteur, Lin};

pub const D_ENTREE: usize = 1085;
const CACHE: usize = 512;
const TAILLE: [f32; 5] = [14.0, 14.0, 14.0, 14.0, 21.0];

pub struct Champion {
    a: Lin,
    c: Lin,
    e: Lin,
}

/// Couleurs 0 à 3, atout 4 (l'Excuse à part).
fn groupe(c: u8) -> usize {
    if c < 56 { c as usize / 14 } else { 4 }
}
fn rang(c: u8) -> usize {
    if c < 56 { c as usize % 14 + 1 } else { c as usize - 55 }
}

/// Entrées du réseau pour le joueur au trait, toutes mains connues. On fait tourner la table
/// pour l'asseoir à la place 0 : pendant l'entraînement, il n'était qu'aux places 0 et 2.
pub fn entrees(g: &Jeu, o: &mut [f32]) {
    debug_assert_eq!(o.len(), D_ENTREE);
    o.fill(0.0);
    let moi = g.tour;
    let place = |p: u8| ((p + 4 - moi) % 4) as usize;
    let pli = &g.pli[..g.n_pli as usize];
    let au_pli = pli.iter().fold(0, |e, &c| e | bit(c));
    // Son mode d'emploi ne dit rien de l'écart : le ranger avec les cartes jouées, plutôt qu'avec le
    // chien, rapporte 1,7 ± 0,8 point de plus par donne.
    let ecart = if g.contrat < 3 { g.ecart } else { 0 };
    let jouees = g.joue.iter().fold(ecart, |e, &j| e | j) & !au_pli;
    // Où est chaque carte : quatre mains, pli, chien non montré, déjà jouée.
    for c in 0..78u8 {
        let l = match (0..4u8).find(|&p| a(g.main[p as usize], c)) {
            Some(p) => place(p),
            None if a(au_pli, c) => 4,
            None if a(jouees, c) => 6,
            None => 5,
        };
        o[8 * c as usize + l] = 1.0;
        if c == EXCUSE {
            o[1059 + l] = 1.0;
        }
    }
    pli.iter().enumerate().for_each(|(i, &c)| o[624 + 78 * i + c as usize] = 1.0);
    o[936] = 1.0;
    o[940 + place(g.entameur)] = 1.0;
    let demandee = pli.iter().find(|&&c| c != EXCUSE).map(|&c| groupe(c));
    if let Some(s) = demandee {
        o[944 + s] = 1.0;
    }
    let mut restantes = 0;
    for p in 0..4u8 {
        let m = g.main[p as usize];
        let n = nb(m) as usize;
        restantes += n;
        o[950 + 19 * place(p) + n] = 1.0;
        o[1079 + place(p)] = n as f32 / 18.0;
        for s in 0..5 {
            o[1039 + 5 * place(p) + s] = nb(m & masque(s as u8)) as f32 / 18.0;
        }
    }
    o[1028] = 1.0;
    o[1029 + g.contrat as usize] = 1.0;
    o[1035 + place(g.preneur as u8)] = 1.0;
    for s in 0..5 {
        o[1067 + s] = nb((jouees | au_pli) & masque(s as u8)) as f32 / TAILLE[s];
    }
    let main = g.main[moi as usize];
    if let Some(s) = demandee {
        let n = nb(main & masque(s as u8));
        o[1072] = (n == 0) as u8 as f32;
        o[1073] = n as f32 / 18.0;
    }
    // Qui tient le pli : personne, ou l'une des quatre places.
    let atout = pli.iter().any(|&c| c != EXCUSE && groupe(c) == 4);
    let maitre = (0..pli.len())
        .filter(|&i| pli[i] != EXCUSE && Some(groupe(pli[i])) == if atout { Some(4) } else { demandee })
        .max_by_key(|&i| rang(pli[i]));
    o[1074 + maitre.map_or(0, |i| 1 + place((g.entameur + i as u8) % 4))] = 1.0;
    o[1083] = ((72 - restantes - pli.len()) as f32 / 4.0 / 18.0).clamp(0.0, 1.0);
    let atouts = main & masque(4);
    if atouts != 0 {
        o[1084] = rang(plus_haute(atouts)) as f32 / 21.0;
    }
}

impl Champion {
    pub fn lire(o: &[u8]) -> Champion {
        let mut l = Lecteur(o);
        let r = Champion { a: l.lin(D_ENTREE, CACHE), c: l.lin(CACHE, CACHE), e: l.lin(CACHE, 78) };
        assert!(l.0.is_empty(), "fichier du Champion inattendu");
        r
    }

    /// Probabilité de chaque carte jouable, toutes mains connues.
    pub fn ouvert(&self, g: &Jeu) -> [f32; N_ACTIONS] {
        let mut x = [0f32; D_ENTREE];
        entrees(g, &mut x);
        let (mut u, mut v, mut s) = ([0f32; CACHE], [0f32; CACHE], [0f32; 78]);
        self.a.debut(&mut u);
        self.a.ajouter(0, &x, &mut u);
        u.iter_mut().for_each(|z| *z = z.max(0.0));
        self.c.debut(&mut v);
        self.c.ajouter(0, &u, &mut v);
        v.iter_mut().for_each(|z| *z = z.max(0.0));
        self.e.debut(&mut s);
        self.e.ajouter(0, &v, &mut s);
        let leg = g.jouables();
        let haut = Iter(leg).map(|c| s[c as usize]).fold(f32::MIN, f32::max);
        let somme: f32 = Iter(leg).map(|c| (s[c as usize] - haut).exp()).sum();
        let mut p = [0f32; N_ACTIONS];
        Iter(leg).for_each(|c| p[c as usize] = (s[c as usize] - haut).exp() / somme);
        p
    }

    /// Moyenne de ses avis sur `mondes` répartitions imaginées : il ne reçoit rien de caché.
    pub fn politique(&self, g: &Jeu, mondes: usize, rng: &mut Rng) -> [f32; N_ACTIONS] {
        let mut p = [0f32; N_ACTIONS];
        for _ in 0..mondes {
            let q = self.ouvert(&tirer(g, g.tour, rng));
            p.iter_mut().zip(q).for_each(|(x, y)| *x += y / mondes as f32);
        }
        p
    }
}
