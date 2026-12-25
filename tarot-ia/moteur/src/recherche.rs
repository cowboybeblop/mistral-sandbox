//! Recherche à la décision, version Rust de `recherche.py` : mondes plausibles
//! pondérés par les enchères, puis chaque coup jugé par le critique.

use crate::cartes::*;
use crate::jeu::*;
use crate::monde::{tirer, tirer_selon};
use crate::reseau::Reseau;
use crate::solveur::{juger, Solveur};

/// Joue d'office les coups forcés.
pub fn avancer(g: &mut Jeu) {
    while !g.fini() && nb(g.legales()) == 1 {
        g.agir(plus_basse(g.legales()));
    }
}

/// Vraisemblance des enchères des autres joueurs si `w` était la vérité.
fn vraisemblance(acteur: &Reseau, w: &Jeu, moi: u8) -> f32 {
    let mut mains: [Ens; 4] = std::array::from_fn(|p| w.main[p] | w.joue[p]);
    if w.chien_vu() {
        let q = w.preneur as usize;
        mains[q] = (mains[q] | w.ecart) & !w.chien;
    }
    let mut b = Jeu::depuis(mains, w.chien, w.donneur);
    let mut p = 1.0;
    while b.phase == Phase::Encheres {
        let dit = w.encheres[b.tour as usize];
        if dit < 0 {
            break;
        }
        let act = A_ENCHERE + dit as u8;
        if !a(b.legales(), act) {
            break;
        }
        if b.tour != moi {
            p *= 0.98 * acteur.politique(&b)[act as usize] + 0.02;
        }
        b.agir(act);
    }
    p
}

pub struct Avis {
    pub action: u8,
    /// Probabilité de jouer ce coup d'instinct (réseau seul).
    pub instinct: f32,
    /// Score moyen attendu, en points, pour le joueur au trait.
    pub gain: f32,
    /// Incertitude de ce score par rapport au coup d'instinct (simulation seulement).
    pub marge: f32,
}

pub struct Reglages {
    pub mondes: usize,
    pub reserve: usize,
    pub seuil: f32,
    /// Poids de l'instinct dans la décision (0 = la recherche décide seule).
    pub a_priori: f32,
}

/// Avis par alpha-bêta sur les derniers plis ; `None` si la position ne s'y prête pas.
pub fn finale(acteur: &Reseau, s: &mut Solveur, g: &Jeu, mondes: usize, limite: u64, rng: &mut Rng) -> Option<Vec<Avis>> {
    let mut gains = [0f32; 78];
    if juger(s, g, None, TOUTES, mondes, limite, rng, &mut gains) == 0 {
        return None;
    }
    let p = acteur.politique(g);
    let mut avis: Vec<Avis> = Iter(g.legales())
        .map(|c| Avis { action: c, instinct: p[c as usize], gain: gains[c as usize], marge: f32::NAN })
        .collect();
    // L'instinct ne sert qu'à départager les coups presque égaux.
    let note = |x: &Avis| x.gain + 0.5 * x.instinct.max(1e-9).ln();
    avis.sort_by(|x, y| note(y).total_cmp(&note(x)));
    Some(avis)
}

/// Ce que l'IA sait faire sans calcul : jouer d'instinct (avec un réseau formé par
/// l'alpha-bêta pour les `plis` derniers plis) et deviner les mains.
pub struct Tete<'a> {
    pub acteur: &'a Reseau,
    /// Réseau formé pour les enchères, l'écart et la poignée ; à défaut, l'acteur s'en charge.
    pub annonces: Option<&'a Reseau>,
    pub eleve: Option<&'a Reseau>,
    pub plis: u8,
    pub devin: Option<&'a Reseau>,
    /// Oracle de la suite : s'il est là, il imagine les mondes à la place du devin.
    pub suite: Option<&'a crate::suite::Suite>,
}

impl Tete<'_> {
    pub fn politique(&self, g: &Jeu) -> [f32; N_ACTIONS] {
        match self.eleve {
            Some(e) if g.phase == Phase::Jeu && 18 - g.no_pli <= self.plis => e.politique(g),
            _ if g.phase != Phase::Jeu => self.annonces.unwrap_or(self.acteur).politique(g),
            _ => self.acteur.politique(g),
        }
    }
    fn prefere(&self, g: &Jeu) -> u8 {
        let p = self.politique(g);
        (0..N_ACTIONS).max_by(|&x, &y| p[x].total_cmp(&p[y])).unwrap() as u8
    }
}

/// Pour chaque coup légal, la plus basse carte qui le vaut : même famille, même demi-point,
/// et entre elles seulement des cartes déjà tombées.
pub fn equivalents(g: &Jeu) -> [u8; 78] {
    let pli = g.pli[..g.n_pli as usize].iter().fold(0, |e, &c| e | bit(c));
    let tombees = g.joue.iter().fold(0, |e, &j| e | j) & !pli;
    let mut r = std::array::from_fn(|c| c as u8);
    for c in Iter(g.legales()) {
        let simple = |c: u8| demi_points(c) == 1 && c != EXCUSE;
        let mut b = c;
        while b > 0 && famille(b - 1) == famille(c) && a(tombees, b - 1) {
            b -= 1;
        }
        if b > 0 && famille(b - 1) == famille(c) && a(g.legales(), b - 1) && simple(c) && simple(b - 1) {
            r[c as usize] = r[b as usize - 1];
        }
    }
    r
}

/// Avis par simulation : chaque coup est joué dans chaque monde imaginé, puis la donne se
/// termine à l'instinct. Chacun n'y voit que sa main : les autres ignorent la mienne, et je
/// n'adapte pas ma suite à ce que je ne vois pas. Un coup n'est préféré à celui de l'instinct
/// que si son avance dépasse `prudence` erreurs types. `None` hors du jeu de la carte.
pub fn simuler(t: &Tete, g: &Jeu, mondes: usize, prudence: f32, a_priori: f32, rng: &mut Rng) -> Option<Vec<Avis>> {
    if g.phase != Phase::Jeu || mondes < 2 {
        return None;
    }
    let moi = g.tour;
    let p = t.politique(g);
    let mut coups: Vec<u8> = Iter(g.legales()).collect();
    coups.sort_by(|&x, &y| p[y as usize].total_cmp(&p[x as usize]));
    let mut imagines = t.suite.map(|s| s.mondes(g, mondes, rng)).unwrap_or_default().into_iter();
    let croyance = if t.suite.is_none() { t.devin.map(|d| d.detenteurs(g)) } else { None };
    // Des cartes équivalentes partagent une même simulation, celle de la première rencontrée.
    let eq = equivalents(g);
    let double: Vec<usize> = (0..coups.len()).map(|k| coups.iter().position(|&c| eq[c as usize] == eq[coups[k] as usize]).unwrap()).collect();
    // Scores par coup et par monde : les mêmes mondes pour tous les coups.
    let mut s = vec![vec![0f32; mondes]; coups.len()];
    for m in 0..mondes {
        let w = imagines.next().unwrap_or_else(|| tirer_selon(g, moi, croyance.as_ref(), rng));
        for (k, &c) in coups.iter().enumerate() {
            if double[k] != k {
                s[k][m] = s[double[k]][m];
                continue;
            }
            let mut x = w.clone();
            x.agir(c);
            avancer(&mut x);
            while !x.fini() {
                x.agir(t.prefere(&x));
                avancer(&mut x);
            }
            s[k][m] = x.score(moi) as f32;
        }
    }
    let n = mondes as f32;
    let mut avis: Vec<(f32, Avis)> = coups.iter().zip(&s).map(|(&c, v)| {
        let gain = v.iter().sum::<f32>() / n;
        let ecart = |m: usize| v[m] - s[0][m];
        let e = (0..mondes).map(ecart).sum::<f32>() / n;
        let var = (0..mondes).map(|m| (ecart(m) - e).powi(2)).sum::<f32>() / n;
        let marge = (var / n).sqrt();
        let note = gain - prudence * marge + a_priori * p[c as usize].max(1e-30).ln();
        (note, Avis { action: c, instinct: p[c as usize], gain, marge })
    }).collect();
    avis.sort_by(|x, y| y.0.total_cmp(&x.0));
    Some(avis.into_iter().map(|x| x.1).collect())
}

/// Avis de l'instinct seul, sans calcul.
pub fn instinct(p: &[f32; N_ACTIONS], g: &Jeu) -> Vec<Avis> {
    let mut l: Vec<Avis> = Iter(g.legales())
        .map(|c| Avis { action: c, instinct: p[c as usize], gain: f32::NAN, marge: f32::NAN })
        .collect();
    l.sort_by(|x, y| y.instinct.total_cmp(&x.instinct));
    l
}

/// Points qu'une unité de sortie du réseau représente (`UNITE` dans `eleve.py`).
const UNITE: f32 = 5.0;

/// Avis sur les enchères : le réseau prédit les points que rapporte chacune par rapport à une
/// passe, et ses probabilités n'en sont que la mise en forme. On revient ici aux points.
pub fn encherir(p: &[f32; N_ACTIONS], g: &Jeu) -> Vec<Avis> {
    let ln = |c: u8| p[c as usize].max(1e-30).ln();
    let mut l = instinct(p, g);
    l.iter_mut().for_each(|x| x.gain = UNITE * (ln(x.action) - ln(A_ENCHERE)));
    l
}

/// Avis sur les coups légaux, du meilleur au moins bon.
pub fn analyser(t: &Tete, critique: &Reseau, g: &Jeu, r: &Reglages, rng: &mut Rng) -> Vec<Avis> {
    let moi = g.tour;
    let p = t.politique(g);
    let mut avis = instinct(&p, g);
    if avis.len() < 2 || r.mondes == 0 {
        return avis;
    }
    let k = avis.iter().filter(|x| x.instinct >= r.seuil).count().max(1);
    let mut mondes: Vec<Jeu> = (0..r.mondes * r.reserve).map(|_| tirer(g, moi, rng)).collect();
    if r.reserve > 1 {
        let poids: Vec<f32> = mondes.iter().map(|w| vraisemblance(t.acteur, w, moi)).collect();
        let total: f32 = poids.iter().sum();
        let u = rng.reel();
        let (mut i, mut cumul) = (0, poids[0]);
        let mut choix = Vec::with_capacity(r.mondes);
        for m in 0..r.mondes {
            let cible = (m as f32 + u) / r.mondes as f32 * total;
            while cumul < cible && i + 1 < poids.len() {
                i += 1;
                cumul += poids[i];
            }
            choix.push(mondes[i].clone());
        }
        mondes = choix;
    }
    for x in avis[..k].iter_mut() {
        let mut s = 0.0;
        for w in &mondes {
            let mut w = w.clone();
            w.agir(x.action);
            avancer(&mut w);
            s += critique.valeurs(&w)[moi as usize];
        }
        x.gain = s / mondes.len() as f32;
    }
    // Gains ramenés à l'unité du contrat, pour que l'instinct pèse pareil partout.
    let unite = 100.0 * MULT[g.contrat as usize].max(1) as f32 * if g.preneur == moi as i8 { 3.0 } else { 1.0 };
    let note = |x: &Avis| {
        if x.gain.is_nan() {
            f32::MIN
        } else {
            x.gain / unite + r.a_priori * x.instinct.max(1e-9).ln()
        }
    };
    avis.sort_by(|x, y| note(y).total_cmp(&note(x)));
    avis
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn cartes_equivalentes() {
        let mut rng = Rng::new(3);
        let mut groupes = 0;
        for d in 0..500u32 {
            let mut g = Jeu::donner(&mut rng, (d % 4) as u8);
            g.imposer(rng.sous(4) as u8, 1 + rng.sous(4) as u8);
            while !g.fini() {
                if g.phase == Phase::Jeu {
                    let r = equivalents(&g);
                    let encore = (0..4).fold(0, |e, p| e | g.main[p]) | g.pli[..g.n_pli as usize].iter().fold(0, |e, &c| e | bit(c));
                    for c in Iter(g.legales()) {
                        let b = r[c as usize];
                        assert!(b <= c && a(g.legales(), b) && famille(b) == famille(c));
                        if b < c {
                            groupes += 1;
                            assert!(demi_points(b) == 1 && demi_points(c) == 1 && b != PETIT);
                            // Rien d'encore en jeu entre les deux, sinon mes propres cartes.
                            assert!((b + 1..c).all(|x| !a(encore & !g.main[g.tour as usize], x)));
                        }
                    }
                }
                g.agir(rng.au_hasard(g.legales()));
            }
        }
        assert!(groupes > 1000);
    }
}
