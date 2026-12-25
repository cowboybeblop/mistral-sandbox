//! Pont vers la page web : une partie, quatre réseaux, des échanges en JSON.

use crate::bots;
use crate::cartes::*;
use crate::jeu::*;
use crate::recherche::*;
use crate::reseau::Reseau;
use crate::solveur::Solveur;
use std::cell::RefCell;
use std::fmt::Write;

struct Etat {
    jeu: Jeu,
    rng: Rng,
    acteur: Option<Reseau>,
    critique: Option<Reseau>,
    eleve: Option<Reseau>,
    devin: Option<Reseau>,
    solveur: Solveur,
    texte: String,
}
thread_local! {
    static E: RefCell<Etat> = RefCell::new(Etat {
        jeu: Jeu::depuis([0; 4], 0, 0),
        rng: Rng::new(1),
        acteur: None,
        critique: None,
        eleve: None,
        devin: None,
        solveur: Solveur::new(18),
        texte: String::new(),
    });
}

#[no_mangle]
pub extern "C" fn reserver(n: usize) -> *mut u8 {
    let mut v = Vec::<u8>::with_capacity(n);
    let p = v.as_mut_ptr();
    std::mem::forget(v);
    p
}

/// Charge des poids déposés par `reserver` (et libère le tampon) :
/// 0 acteur, 1 critique, 2 élève, 3 devin.
#[no_mangle]
pub unsafe extern "C" fn charger(p: *mut u8, n: usize, quoi: i32) {
    let v = Vec::from_raw_parts(p, n, n);
    let r = Some(Reseau::lire(&v));
    E.with_borrow_mut(|e| match quoi {
        0 => e.acteur = r,
        1 => e.critique = r,
        2 => e.eleve = r,
        _ => e.devin = r,
    });
}

#[no_mangle]
pub extern "C" fn nouvelle(graine_h: u32, graine_b: u32, donneur: u32) {
    E.with_borrow_mut(|e| {
        e.rng = Rng::new((graine_h as u64) << 32 | graine_b as u64);
        e.jeu = Jeu::donner(&mut e.rng, donneur as u8 % 4);
    });
}

/// 1 si l'action est légale et jouée, 0 sinon.
#[no_mangle]
pub extern "C" fn agir(action: u32) -> u32 {
    E.with_borrow_mut(|e| {
        if action >= N_ACTIONS as u32 || !a(e.jeu.legales(), action as u8) {
            return 0;
        }
        e.jeu.agir(action as u8);
        1
    })
}

fn rendre(e: &Etat) -> u64 {
    (e.texte.as_ptr() as u64) << 32 | e.texte.len() as u64
}
fn liste(o: &mut String, e: Ens) {
    o.push('[');
    for (i, c) in Iter(e).enumerate() {
        let _ = write!(o, "{}{}", if i > 0 { "," } else { "" }, c);
    }
    o.push(']');
}

/// État complet en JSON ; c'est la page qui choisit ce qu'elle montre.
#[no_mangle]
pub extern "C" fn etat() -> u64 {
    E.with_borrow_mut(|e| {
        let g = &e.jeu;
        let mut o = String::with_capacity(2048);
        let _ = write!(
            o,
            "{{\"phase\":{},\"tour\":{},\"donneur\":{},\"preneur\":{},\"contrat\":{},\"encheres\":{:?},\"entameur\":{},\"no_pli\":{},\"plis\":{:?},\"poignee\":{:?},\"petit_bout\":{},\"points\":{},\"bouts\":{},\"marque\":{},\"scores\":{:?},\"pli\":{:?},\"ordre\":{:?}",
            g.phase as u8, g.tour, g.donneur, g.preneur, g.contrat, g.encheres, g.entameur, g.no_pli, g.plis,
            g.poignee, g.petit_bout, g.points_att, g.bouts_att, g.marque,
            [g.score(0), g.score(1), g.score(2), g.score(3)],
            &g.pli[..g.n_pli as usize], &g.ordre[..g.n_ordre as usize],
        );
        for (nom, v) in [("mains", &g.main), ("montre", &g.montre)] {
            let _ = write!(o, ",\"{nom}\":[");
            for p in 0..4 {
                if p > 0 {
                    o.push(',');
                }
                liste(&mut o, v[p]);
            }
            o.push(']');
        }
        for (nom, v) in [("chien", g.chien), ("ecart", g.ecart), ("legales", g.legales()), ("pile_att", g.pile[1])] {
            let _ = write!(o, ",\"{nom}\":");
            liste(&mut o, v);
        }
        o.push('}');
        e.texte = o;
        rendre(e)
    })
}

/// Plis de la fin où l'élève remplace l'acteur : ceux sur lesquels il a été formé.
const PLIS_ELEVE: u8 = 9;

/// Avis de l'IA pour le joueur au trait, du meilleur coup au moins bon. S'il reste au plus
/// `plis` plis : simulation sur `simules` mondes, ou alpha-bêta si `simules` vaut 0.
/// Sinon réseau (et critique si `mondes` > 0).
/// Elle ne reçoit que les informations de ce joueur : `tirer` efface les mains cachées.
#[no_mangle]
pub extern "C" fn avis(plis: u32, simules: u32, mondes: u32, reserve: u32, a_priori: f32, seuil: f32) -> u64 {
    E.with_borrow_mut(|e| {
        let r = Reglages { mondes: mondes as usize, reserve: reserve.max(1) as usize, seuil, a_priori };
        let mut rng = e.rng.clone();
        let acteur = e.acteur.as_ref().unwrap();
        let proche = e.jeu.phase == Phase::Jeu && 18 - e.jeu.no_pli as u32 <= plis;
        let tete = Tete { acteur, eleve: e.eleve.as_ref(), plis: PLIS_ELEVE, devin: e.devin.as_ref() };
        let l = match (proche, simules) {
            (false, _) => None,
            (_, 0) => finale(acteur, &mut e.solveur, &e.jeu, 20, 1_000_000, &mut rng),
            (_, n) => simuler(&tete, &e.jeu, n as usize, 1.0, 0.5, &mut rng),
        }
            .unwrap_or_else(|| analyser(acteur, e.critique.as_ref().unwrap(), &e.jeu, &r, &mut rng));
        e.rng = rng;
        let mut o = String::from("[");
        for (i, x) in l.iter().enumerate() {
            let _ = write!(o, "{}{{\"action\":{},\"instinct\":{:.4},\"gain\":", if i > 0 { "," } else { "" }, x.action, x.instinct);
            if x.gain.is_nan() {
                o.push_str("null}");
            } else {
                let _ = write!(o, "{:.2}}}", x.gain);
            }
        }
        o.push(']');
        e.texte = o;
        rendre(e)
    })
}

/// Coup d'un bot sans apprentissage : 1 = règles, 2 = Monte-Carlo à `mondes` mondes.
#[no_mangle]
pub extern "C" fn bot(quoi: u32, mondes: u32) -> u32 {
    E.with_borrow_mut(|e| {
        let mut rng = e.rng.clone();
        let c = if quoi == 2 { bots::monte_carlo(&e.jeu, mondes, &mut rng) } else { bots::regles(&e.jeu) };
        e.rng = rng;
        c as u32
    })
}
