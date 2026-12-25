//! Recherche à la décision, version Rust de `recherche.py` : mondes plausibles
//! pondérés par les enchères, puis chaque coup jugé par le critique.

use crate::cartes::*;
use crate::jeu::*;
use crate::monde::tirer;
use crate::reseau::Reseau;
use crate::solveur::{juger, Solveur};

/// Joue d'office les coups forcés.
pub fn avancer(g: &mut Jeu) {
    while nb(g.legales()) == 1 {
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
        .map(|c| Avis { action: c, instinct: p[c as usize], gain: gains[c as usize] })
        .collect();
    // L'instinct ne sert qu'à départager les coups presque égaux.
    let note = |x: &Avis| x.gain + 0.5 * x.instinct.max(1e-9).ln();
    avis.sort_by(|x, y| note(y).total_cmp(&note(x)));
    Some(avis)
}

/// Avis sur les coups légaux, du meilleur au moins bon.
pub fn analyser(acteur: &Reseau, critique: &Reseau, g: &Jeu, r: &Reglages, rng: &mut Rng) -> Vec<Avis> {
    let moi = g.tour;
    let p = acteur.politique(g);
    let mut avis: Vec<Avis> = Iter(g.legales())
        .map(|c| Avis { action: c, instinct: p[c as usize], gain: f32::NAN })
        .collect();
    avis.sort_by(|x, y| y.instinct.total_cmp(&x.instinct));
    if avis.len() < 2 || r.mondes == 0 {
        return avis;
    }
    let k = avis.iter().filter(|x| x.instinct >= r.seuil).count().max(1);
    let mut mondes: Vec<Jeu> = (0..r.mondes * r.reserve).map(|_| tirer(g, moi, rng)).collect();
    if r.reserve > 1 {
        let poids: Vec<f32> = mondes.iter().map(|w| vraisemblance(acteur, w, moi)).collect();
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
