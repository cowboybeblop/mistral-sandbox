//! L'oracle de la suite : dans quel ordre les cartes vont-elles tomber ?
//!
//! Un Transformer causal suit la partie du point de vue d'un joueur `j` et prédit, à chaque
//! instant, la prochaine carte posée sur la table, par qui que ce soit. Dérouler ces prédictions
//! jusqu'au bout donne une fin de partie plausible, donc des mains : chacun tenait ce qu'il a
//! joué. Contrairement au devin, qui place chaque carte séparément, ces mains sont cohérentes
//! entre elles et avec tout ce qui a été joué. Les camps (un attaquant contre trois
//! défenseurs) font partie de ce que le réseau lit.

use crate::cartes::*;
use crate::jeu::*;
use crate::monde::{contraintes, Contraintes};
use crate::reseau::{Lecteur, Lin, Norme};

/// Avant chaque carte : 143 traits généraux, puis 9 plans de 78 cartes (voir `pas`).
pub const D_PAS: usize = 153 + 9 * 78;
/// Début du plan des cartes que le joueur au trait peut poser.
pub const PLAN_MASQUE: usize = 153;
/// Une fois par partie : main, chien vu, écart fait, atouts écartés, puis 33 traits.
pub const D_DEBUT: usize = 4 * 78 + 33;
/// Une partie terminée : donne, cartes dans l'ordre, écart, enchères… (voir `noter_partie`).
pub const D_PARTIE: usize = 176;

fn demandee(g: &Jeu) -> (u8, u8) {
    let (mut d, mut haut) = (5u8, 0u8);
    for &x in &g.pli[..g.n_pli as usize] {
        let f = famille(x);
        if d == 5 {
            d = f;
        }
        if f == 4 && x > haut {
            haut = x;
        }
    }
    (d, haut)
}

/// Reste-t-il une façon de donner à chacun ses cartes ? (Condition de Hall sur les détenteurs.)
fn possible(perm: &[Ens; 5], place: &[i32; 5], inv: Ens) -> bool {
    let h: [usize; 4] = {
        // Le joueur qui regarde n'a pas de place à pourvoir : on l'ignore.
        let mut h = [4usize; 4];
        let mut n = 0;
        for p in 0..5 {
            if place[p] > 0 && n < 4 {
                h[n] = p;
                n += 1;
            }
        }
        if n == 0 {
            return inv == 0;
        }
        for k in n..4 {
            h[k] = h[0];
        }
        h
    };
    (1u32..16).all(|s| {
        let (mut u, mut n, mut vus) = (0, 0, 0u32);
        for (k, &p) in h.iter().enumerate() {
            if s >> k & 1 != 0 && vus >> p & 1 == 0 {
                vus |= 1 << p;
                u |= perm[p];
                n += place[p];
            }
        }
        nb(u & inv) as i32 >= n
    }) && inv & !h.iter().fold(0, |u, &p| u | perm[p]) == 0
}

/// Cartes que le joueur au trait peut poser, pour ce qu'en sait `j` : aucune ne rend la suite
/// impossible (couleurs coupées, atouts pas montés, nombre de cartes de chacun).
pub fn posables(g: &Jeu, j: u8, x: &Contraintes) -> Ens {
    let p = g.tour as usize;
    if p == j as usize {
        return g.jouables();
    }
    let (dem, haut) = demandee(g);
    let libres = if x.place[p] > 0 { x.perm[p] & x.inv } else { 0 };
    let mut r = 0;
    // Deux cartes du même genre laissent les mêmes possibilités au joueur.
    for c in Iter(libres | x.lot[p]) {
        let f = famille(c);
        let mut non = 0;
        if dem != 5 && f != 5 {
            if f != dem && dem < 4 {
                non |= masque(dem);
            }
            if f != dem && f < 4 {
                non |= ATOUTS;
            }
            if f == 4 && haut > c {
                non |= ATOUTS & !((bit(haut) << 1) - 1);
            }
        }
        let (mut perm, mut place, mut inv) = (x.perm, x.place, x.inv);
        if x.lot[p] & !bit(c) & non != 0 {
            continue;
        }
        perm[p] &= !non;
        if !a(x.lot[p], c) {
            place[p] -= 1;
            inv &= !bit(c);
        }
        if possible(&perm, &place, inv) {
            r |= bit(c);
        }
    }
    r
}

fn plan(o: &mut [u8], k: usize, e: Ens) {
    Iter(e).for_each(|c| o[PLAN_MASQUE + 78 * k + c as usize] = 1);
}

/// Décrit l'instant présent, vu de `j` : que sait-il au moment où `g.tour` va jouer ?
/// Rend les cartes que ce joueur peut poser.
pub fn pas(g: &Jeu, j: u8, o: &mut [u8]) -> Ens {
    o.fill(0);
    let rel = |p: usize| (p + 4 - j as usize) % 4;
    let attaque = |p: usize| p as i8 == g.preneur;
    let ami = |p: usize| attaque(p) == attaque(j as usize);
    let x = contraintes(g, j);
    let p = g.tour as usize;
    o[rel(p)] = 1;
    o[4] = attaque(p) as u8;
    o[5] = ami(p) as u8;
    o[6] = attaque(j as usize) as u8;
    if let Some(m) = g.maitre() {
        let q = (g.entameur as usize + m) % 4;
        o[7 + rel(q)] = 1;
        o[11] = attaque(q) as u8;
        o[12] = ami(q) as u8;
        plan(o, 2, bit(g.pli[m]));
    }
    o[13 + g.no_pli as usize] = 1;
    o[31 + g.n_pli as usize] = 1;
    for r in 1..4 {
        let q = (j as usize + r) % 4;
        for s in 0..5 {
            o[35 + 5 * (r - 1) + s] = g.coupe[q] >> s & 1;
        }
        for h in 0..g.atout_max[q] as usize {
            o[50 + 21 * (r - 1) + h] = 1;
        }
        plan(o, 5 + r, x.lot[q]);
    }
    for camp in 0..2 {
        // Sans l'écart : seul le preneur le connaît.
        let pile = g.pile[camp] & !g.ecart;
        for (k, b) in [PETIT, VINGT_ET_UN, EXCUSE].into_iter().enumerate() {
            o[113 + 3 * camp + k] = a(pile, b) as u8;
        }
        if camp == 1 {
            for k in 0..(demi_points_ens(pile) / 10) as usize {
                o[119 + k] = 1;
            }
        }
    }
    for q in 0..4 {
        if g.poignee[q] > 0 {
            o[137 + 3 * rel(q) + g.poignee[q] as usize - 1] = 1;
        }
    }
    if g.n_ordre > 0 {
        let c = g.ordre[g.n_ordre as usize - 1];
        o[149 + rel((0..4).find(|&q| a(g.joue[q], c)).unwrap())] = 1;
        plan(o, 5, bit(c));
    }
    plan(o, 1, g.pli[..g.n_pli as usize].iter().fold(0, |e, &c| e | bit(c)));
    plan(o, 3, g.main[j as usize]);
    plan(o, 4, x.inv);
    let m = posables(g, j, &x);
    plan(o, 0, m);
    m
}

/// Ce que `j` savait quand le jeu a commencé.
pub fn debut(g: &Jeu, j: u8, o: &mut [u8]) {
    o.fill(0);
    let rel = |p: usize| (p + 4 - j as usize) % 4;
    let mut ecrire = |k: usize, e: Ens| Iter(e).for_each(|c| o[78 * k + c as usize] = 1);
    ecrire(0, g.main[j as usize] | g.joue[j as usize]);
    if g.chien_vu() {
        ecrire(1, g.chien);
        if j as i8 == g.preneur {
            ecrire(2, g.ecart);
        }
        ecrire(3, g.ecart_montre());
    }
    let o = &mut o[312..];
    o[rel(g.preneur as usize)] = 1;
    o[4 + g.contrat as usize] = 1;
    for q in 0..4 {
        if g.encheres[q] >= 0 {
            o[9 + 5 * rel(q) + g.encheres[q] as usize] = 1;
        }
    }
    o[29 + rel((g.donneur as usize + 1) % 4)] = 1;
}

/// Résume une partie finie : détenteur de départ des 78 cartes (4 = chien), 72 cartes dans
/// l'ordre, 6 cartes d'écart, 4 enchères (+1), donneur, preneur, contrat, 4 poignées.
pub fn noter_partie(g: &Jeu, o: &mut [u8]) -> bool {
    o.fill(255);
    if g.preneur < 0 || g.n_ordre != 72 {
        return false;
    }
    for p in 0..4 {
        let mut m = g.joue[p];
        if g.chien_vu() && p as i8 == g.preneur {
            m = (m | g.ecart) & !g.chien;
        }
        Iter(m).for_each(|c| o[c as usize] = p as u8);
        o[156 + p] = (g.encheres[p] + 1) as u8;
        o[163 + p] = g.poignee[p];
    }
    Iter(g.chien).for_each(|c| o[c as usize] = 4);
    o[78..150].copy_from_slice(&g.ordre);
    Iter(g.ecart).enumerate().for_each(|(k, c)| o[150 + k] = c);
    o[160] = g.donneur;
    o[161] = g.preneur as u8;
    o[162] = g.contrat;
    true
}

/// Rejoue une partie notée ; `voir(g, k)` avant chacune des 72 cartes. `couleurs` les renomme.
pub fn rejouer(o: &[u8], couleurs: [u8; 4], mut voir: impl FnMut(&Jeu, usize)) -> Jeu {
    let nom = |c: u8| if c < 56 { 14 * couleurs[c as usize / 14] + c % 14 } else { c };
    let mut lots = [0 as Ens; 5];
    (0..78u8).for_each(|c| lots[o[c as usize] as usize] |= bit(nom(c)));
    let mut g = Jeu::depuis([lots[0], lots[1], lots[2], lots[3]], lots[4], o[160]);
    g.imposer(o[161], o[162]);
    (0..4).for_each(|p| g.encheres[p] = o[156 + p] as i8 - 1);
    let ecart = o[150..156].iter().fold(0, |e, &c| e | bit(nom(c)));
    while g.phase == Phase::Ecart {
        g.agir(plus_basse(ecart & g.legales()));
    }
    for k in 0..72 {
        if g.phase == Phase::Poignee {
            g.agir(A_POIGNEE + (o[163 + g.tour as usize] > 0) as u8);
        }
        voir(&g, k);
        g.agir(nom(o[78 + k]));
    }
    g
}

struct Couche {
    n1: Norme,
    n2: Norme,
    qkv: Lin,
    o: Lin,
    f1: Lin,
    f2: Lin,
}

pub struct Suite {
    d: usize,
    tetes: usize,
    pas: Lin,
    debut: Lin,
    couches: Vec<Couche>,
    n: Norme,
    sortie: Lin,
}

/// Clés et valeurs des instants déjà lus, couche par couche.
#[derive(Clone, Default)]
pub struct Memoire(Vec<Vec<f32>>);

fn bits(l: &Lin, x: &[u8], y: &mut [f32]) {
    l.bits(0, x, y);
}

impl Suite {
    pub fn lire(o: &[u8]) -> Suite {
        let mut l = Lecteur(o);
        let (d, nb, tetes) = (l.u(), l.u(), l.u());
        let (pas, debut) = (l.lin(D_PAS, d), l.lin(D_DEBUT, d));
        let couches = (0..nb)
            .map(|_| Couche {
                n1: l.norme(d),
                n2: l.norme(d),
                qkv: l.lin(d, 3 * d),
                o: l.lin(d, d),
                f1: l.lin(d, 3 * d),
                f2: l.lin(3 * d, d),
            })
            .collect();
        let (n, sortie) = (l.norme(d), l.lin(d, 78));
        assert!(l.0.is_empty(), "fichier de poids inattendu");
        Suite { d, tetes, pas, debut, couches, n, sortie }
    }

    /// Résumé du début de partie, ajouté à chaque instant.
    fn preparer(&self, g: &Jeu, j: u8) -> Vec<f32> {
        let mut v = vec![0u8; D_DEBUT];
        debut(g, j, &mut v);
        let mut y = vec![0.0; self.d];
        self.debut.debut(&mut y);
        bits(&self.debut, &v, &mut y);
        y
    }

    /// Lit un instant et rend les notes des 78 cartes. `avant` est la mémoire commune déjà
    /// lue, `m` celle qui est propre à cette suite et qui s'allonge.
    fn avancer(&self, d0: &[f32], v: &[u8], avant: &Memoire, m: &mut Memoire) -> [f32; 78] {
        let d = self.d;
        let mut x = vec![0.0; d];
        self.pas.debut(&mut x);
        x.iter_mut().zip(d0).for_each(|(a, b)| *a += b);
        bits(&self.pas, v, &mut x);
        let (mut n, mut qkv, mut y, mut h) = (vec![0.0; d], vec![0.0; 3 * d], vec![0.0; d], vec![0.0; 3 * d]);
        m.0.resize(self.couches.len(), vec![]);
        let dt = d / self.tetes;
        let ech = (dt as f32).powf(-0.5);
        let mut poids = Vec::with_capacity(72);
        for (k, c) in self.couches.iter().enumerate() {
            c.n1.appliquer(&x, &mut n);
            c.qkv.debut(&mut qkv);
            c.qkv.ajouter(0, &n, &mut qkv);
            m.0[k].extend_from_slice(&qkv[d..]);
            let vide = vec![];
            let passe = avant.0.get(k).unwrap_or(&vide);
            let lus = || passe.chunks_exact(2 * d).chain(m.0[k].chunks_exact(2 * d));
            n.fill(0.0);
            for t in 0..self.tetes {
                let q = &qkv[t * dt..(t + 1) * dt];
                poids.clear();
                poids.extend(lus().map(|kv| produit(q, &kv[t * dt..(t + 1) * dt]) * ech));
                let haut = poids.iter().cloned().fold(f32::MIN, f32::max);
                poids.iter_mut().for_each(|p| *p = (*p - haut).exp());
                let total: f32 = poids.iter().sum();
                for (kv, p) in lus().zip(&poids) {
                    let p = p / total;
                    n[t * dt..(t + 1) * dt].iter_mut().zip(&kv[d + t * dt..]).for_each(|(a, b)| *a += p * b);
                }
            }
            c.o.debut(&mut y);
            c.o.ajouter(0, &n, &mut y);
            x.iter_mut().zip(&y).for_each(|(a, b)| *a += b);
            c.n2.appliquer(&x, &mut n);
            c.f1.debut(&mut h);
            c.f1.ajouter(0, &n, &mut h);
            h.iter_mut().for_each(|v| *v = v.max(0.0));
            c.f2.debut(&mut y);
            c.f2.ajouter(0, &h, &mut y);
            x.iter_mut().zip(&y).for_each(|(a, b)| *a += b);
        }
        self.n.appliquer(&x, &mut n);
        let mut s = [0.0; 78];
        self.sortie.debut(&mut s);
        self.sortie.ajouter(0, &n, &mut s);
        s
    }

    /// Notes de la prochaine carte à chaque instant d'une partie notée (pour les vérifications).
    pub fn suivre(&self, o: &[u8], j: u8, sortie: &mut [f32]) {
        let (mut m, rien, mut v) = (Memoire::default(), Memoire::default(), vec![0; D_PAS]);
        let mut d0 = vec![];
        rejouer(o, [0, 1, 2, 3], |g, k| {
            if k == 0 {
                d0 = self.preparer(g, j);
            }
            pas(g, j, &mut v);
            sortie[78 * k..78 * k + 78].copy_from_slice(&self.avancer(&d0, &v, &rien, &mut m));
        });
    }

    /// Imagine `n` suites de la partie, du point de vue du joueur au trait, et rend pour
    /// chacune le monde qui va avec : les mains que ces cartes jouées supposent.
    pub fn mondes(&self, g: &Jeu, n: usize, rng: &mut Rng) -> Vec<Jeu> {
        let j = g.tour;
        // Relit le passé pour remplir la mémoire commune.
        let mut mains = [0 as Ens; 4];
        (0..4).for_each(|p| mains[p] = g.main[p] | g.joue[p]);
        let mut b = g.clone();
        b.main = mains;
        b.joue = [0; 4];
        b.pile = [0; 2];
        b.plis = [0; 2];
        b.coupe = [0; 4];
        b.atout_max = [21; 4];
        b.n_pli = 0;
        b.no_pli = 0;
        b.n_ordre = 0;
        b.entameur = (g.donneur + 1) % 4;
        b.tour = b.entameur;
        b.phase = Phase::Jeu;
        b.poignee_vue = 15;
        let mut commun = Memoire::default();
        let rien = Memoire::default();
        let d0 = self.preparer(&b, j);
        let mut v = vec![0u8; D_PAS];
        for &c in &g.ordre[..g.n_ordre as usize] {
            // Au premier pli, une poignée n'est connue qu'au tour de son auteur.
            let (m, q) = (b.montre, b.poignee);
            if b.no_pli == 0 {
                for r in b.n_pli as usize + 1..4 {
                    let p = (b.entameur as usize + r) % 4;
                    b.montre[p] = 0;
                    b.poignee[p] = 0;
                }
            }
            pas(&b, j, &mut v);
            (b.montre, b.poignee) = (m, q);
            self.avancer(&d0, &v, &rien, &mut commun);
            b.agir(c);
        }
        (0..n).map(|_| self.imaginer(g, &b, &d0, &commun, &mut v, rng)).collect()
    }

    fn imaginer(&self, g: &Jeu, b: &Jeu, d0: &[f32], commun: &Memoire, v: &mut [u8], rng: &mut Rng) -> Jeu {
        let j = g.tour;
        let (mut b, mut m) = (b.clone(), Memoire::default());
        loop {
            let l = pas(&b, j, v);
            let c = tirer_note(&self.avancer(d0, v, commun, &mut m), l, rng);
            let p = b.tour as usize;
            if b.n_ordre == 71 {
                // Inutile de compter les points ; ce qui reste est à l'écart.
                b.joue[p] |= bit(c);
                break;
            }
            if !a(b.main[p], c) {
                // Les mains cachées ne servent ici qu'à compter : la carte change de main, une
                // autre prend sa place. L'écart caché, lui, n'est jamais compté.
                let x = bit(plus_basse(b.main[p] & !b.montre[p]));
                match (0..4).find(|&q| a(b.main[q], c)) {
                    Some(q) => b.main[q] = b.main[q] & !bit(c) | x,
                    None => b.ecart &= !bit(c),
                }
                b.main[p] = b.main[p] & !x | bit(c);
            }
            b.jouer(c);
        }
        let mut w = g.clone();
        (0..4).for_each(|p| w.main[p] = b.joue[p] & !g.joue[p]);
        if contraintes(g, j).ecart_cache {
            let ecart = TOUTES & !b.joue.iter().fold(0, |e, &x| e | x);
            let camp = (g.contrat != GARDE_CONTRE) as usize;
            w.pile[camp] = w.pile[camp] & !g.ecart | ecart;
            w.ecart = ecart;
            if !g.chien_vu() {
                w.chien = ecart;
            }
        }
        w
    }
}

fn produit(a: &[f32], b: &[f32]) -> f32 {
    // Par paquets, pour que le compilateur vectorise la somme.
    let mut s = [0f32; 16];
    let (x, y) = (a.chunks_exact(16), b.chunks_exact(16));
    let reste: f32 = x.remainder().iter().zip(y.remainder()).map(|(p, q)| p * q).sum();
    for (p, q) in x.zip(y) {
        for i in 0..16 {
            s[i] += p[i] * q[i];
        }
    }
    s.iter().sum::<f32>() + reste
}

/// Tire une carte de `l` selon les notes `s`.
fn tirer_note(s: &[f32; 78], l: Ens, rng: &mut Rng) -> u8 {
    let haut = Iter(l).map(|c| s[c as usize]).fold(f32::MIN, f32::max);
    let e = |c: u8| (s[c as usize] - haut).exp();
    let mut r = rng.reel() * Iter(l).map(e).sum::<f32>();
    let mut choix = plus_basse(l);
    for c in Iter(l) {
        choix = c;
        r -= e(c);
        if r < 0.0 {
            break;
        }
    }
    choix
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::monde::{tests::verifier, tirer};

    fn hasard(d: usize, nb: usize, rng: &mut Rng) -> Suite {
        let mut v = |n: usize| (0..n).map(|_| rng.reel() - 0.5).collect::<Vec<f32>>();
        let mut lin = |i: usize, o: usize| Lin { w: v(i * o), b: v(o) };
        let (pas, debut, sortie) = (lin(D_PAS, d), lin(D_DEBUT, d), lin(d, 78));
        let l: Vec<_> = (0..nb).map(|_| (lin(d, 3 * d), lin(d, d), lin(d, 3 * d), lin(3 * d, d))).collect();
        let norme = || Norme { w: vec![1.0; d], b: vec![0.0; d] };
        let couches = l.into_iter().map(|(qkv, o, f1, f2)| Couche { n1: norme(), n2: norme(), qkv, o, f1, f2 }).collect();
        Suite { d, tetes: 2, pas, debut, couches, n: norme(), sortie }
    }

    #[test]
    fn suites_possibles() {
        let mut rng = Rng::new(11);
        let s = hasard(16, 2, &mut rng);
        let (mut u, mut v) = (vec![0u8; D_PAS], vec![0u8; D_PAS]);
        let mut o = [0u8; D_PARTIE];
        for d in 0..1200u32 {
            let mut g = Jeu::donner(&mut rng, (d % 4) as u8);
            g.imposer(rng.sous(4) as u8, 1 + rng.sous(4) as u8);
            let mut vus = vec![];
            while !g.fini() {
                let c = rng.au_hasard(g.legales());
                if g.phase == Phase::Jeu {
                    for j in 0..4 {
                        // La vraie carte n'est jamais exclue ; rien des mains cachées ne transparaît.
                        assert!(a(pas(&g, j, &mut u), c), "carte {c} exclue, vue de {j}");
                        pas(&tirer(&g, j, &mut rng), j, &mut v);
                        assert!(u == v, "fuite, vue de {j}");
                        if rng.sous(8) == 0 {
                            vus.push((g.n_ordre as usize, j, u.clone()));
                        }
                    }
                    if d % 8 == 0 && rng.sous(6) == 0 {
                        for w in s.mondes(&g, 2, &mut rng) {
                            verifier(&g, &w, g.tour);
                        }
                    }
                }
                g.agir(c);
            }
            assert!(noter_partie(&g, &mut o));
            let fin = rejouer(&o, [0, 1, 2, 3], |b, k| {
                for (_, j, x) in vus.iter().filter(|x| x.0 == k) {
                    pas(b, *j, &mut v);
                    assert!(x == &v, "partie rejouée différente");
                }
            });
            assert_eq!((fin.marque, fin.ordre), (g.marque, g.ordre));
        }
    }
}
