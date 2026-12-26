//! Pont vers la page web : la partie du joueur, le banc d'essai des bots, des échanges en JSON.

use crate::bots;
use crate::champion::Champion;
use crate::cartes::*;
use crate::fr2::Fr2;
use crate::jeu::*;
use crate::libre::{self, Su};
use crate::recherche::*;
use crate::reseau::Reseau;
use crate::solveur::Solveur;
use std::cell::RefCell;
use std::fmt::Write;

struct Etat {
    jeu: Jeu,
    rng: Rng,
    acteur: Option<Reseau>,
    annonces: Option<Reseau>,
    critique: Option<Reseau>,
    eleve: Option<Reseau>,
    devin: Option<Reseau>,
    suite: Option<crate::suite::Suite>,
    v4: Option<Reseau>,
    fr2: Option<Fr2>,
    champion: Option<Champion>,
    /// Plis de la fin où l'élève remplace l'acteur : ceux sur lesquels il a été formé.
    plis_eleve: u8,
    /// Les parties du banc d'essai, chacune avec son hasard.
    banc: Vec<(Jeu, Rng)>,
    solveur: Solveur,
    texte: String,
}
thread_local! {
    static E: RefCell<Etat> = RefCell::new(Etat {
        jeu: Jeu::depuis([0; 4], 0, 0),
        rng: Rng::new(1),
        acteur: None,
        annonces: None,
        critique: None,
        eleve: None,
        devin: None,
        suite: None,
        v4: None,
        fr2: None,
        champion: None,
        plis_eleve: 9,
        banc: Vec::new(),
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
/// 0 acteur, 1 critique, 2 élève, 3 devin, 4 V4, 5 FR2, 6 annonces de notre IA,
/// 7 oracle de la suite, 8 Champion R3.
#[no_mangle]
pub unsafe extern "C" fn charger(p: *mut u8, n: usize, quoi: i32) {
    let v = Vec::from_raw_parts(p, n, n);
    if quoi == 5 {
        let r = Some(Fr2::lire(&v));
        return E.with_borrow_mut(|e| e.fr2 = r);
    }
    if quoi == 8 {
        let r = Some(Champion::lire(&v));
        return E.with_borrow_mut(|e| e.champion = r);
    }
    if quoi == 7 {
        let r = Some(crate::suite::Suite::lire(&v));
        return E.with_borrow_mut(|e| e.suite = r);
    }
    let r = Some(Reseau::lire(&v));
    E.with_borrow_mut(|e| match quoi {
        0 => e.acteur = r,
        1 => e.critique = r,
        2 => e.eleve = r,
        3 => e.devin = r,
        6 => e.annonces = r,
        _ => e.v4 = r,
    });
}

#[no_mangle]
pub extern "C" fn regler_eleve(plis: u32) {
    E.with_borrow_mut(|e| e.plis_eleve = plis as u8);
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
fn decrire(g: &Jeu) -> String {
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
        let _ = write!(o, ",\"demi\":{},\"bouts_att\":{}}}", demi_points_ens(g.pile[1]) + g.echange, nb(g.pile[1] & BOUTS));
        o
}

#[no_mangle]
pub extern "C" fn etat() -> u64 {
    E.with_borrow_mut(|e| {
        e.texte = decrire(&e.jeu);
        rendre(e)
    })
}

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
        let tete = Tete { acteur, annonces: e.annonces.as_ref(), eleve: e.eleve.as_ref(), plis: e.plis_eleve, devin: e.devin.as_ref(), suite: e.suite.as_ref() };
        let l = match (proche, simules) {
            (false, _) => None,
            (_, 0) => finale(acteur, &mut e.solveur, &e.jeu, 20, 1_000_000, &mut rng),
            (_, n) => simuler(&tete, &e.jeu, n as usize, 1.0, 0.5, &mut rng),
        }
            .or_else(|| (e.jeu.phase == Phase::Encheres).then(|| encherir(&tete.politique(&e.jeu), &e.jeu)))
            .unwrap_or_else(|| analyser(&tete, e.critique.as_ref().unwrap(), &e.jeu, &r, &mut rng));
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

/// Les bots du banc d'essai, dans l'ordre de la page.
const NOUS: u32 = 0;
const FR2: u32 = 1;
const V4: u32 = 2;
const PROF: u32 = 3;
/// Après le bot à règles (4), pour garder les numéros des parties déjà mesurées.
const CHAMPION: u32 = 5;
/// Le Prof : alpha-bêta sur les 6 derniers plis, 20 répartitions.
const PLIS_PROF: u8 = 6;

/// Donne la partie `k` du banc ; rend les quatre mains et le chien.
#[no_mangle]
pub extern "C" fn banc_donner(k: usize, graine_h: u32, graine_b: u32, donneur: u32) -> u64 {
    E.with_borrow_mut(|e| {
        let mut rng = Rng::new((graine_h as u64) << 32 | graine_b as u64);
        let g = Jeu::donner(&mut rng, donneur as u8 % 4);
        let mut o = String::from("{\"mains\":[");
        for p in 0..4 {
            if p > 0 {
                o.push(',');
            }
            liste(&mut o, g.main[p]);
        }
        o.push_str("],\"chien\":");
        liste(&mut o, g.chien);
        o.push('}');
        while e.banc.len() <= k {
            e.banc.push((g.clone(), Rng::new(0)));
        }
        e.banc[k] = (g, rng);
        e.texte = o;
        rendre(e)
    })
}

/// Pose dans la partie `k` une donne choisie : 78 octets déposés par `reserver` (et libérés ici),
/// la place de chaque carte, 0 à 3 pour les joueurs et 4 pour le chien. 0 si le compte n'y est pas.
#[no_mangle]
pub unsafe extern "C" fn banc_poser(k: usize, places: *mut u8, graine_h: u32, graine_b: u32, donneur: u32) -> u32 {
    let v = Vec::from_raw_parts(places, 78, 78);
    let mut m = [0u128; 5];
    for (c, &p) in v.iter().enumerate() {
        m[p.min(4) as usize] |= bit(c as u8);
    }
    if m[..4].iter().any(|&x| nb(x) != 18) {
        return 0;
    }
    let x = (Jeu::depuis([m[0], m[1], m[2], m[3]], m[4], donneur as u8 % 4), Rng::new((graine_h as u64) << 32 | graine_b as u64));
    E.with_borrow_mut(|e| {
        while e.banc.len() <= k {
            e.banc.push(x.clone());
        }
        e.banc[k] = x;
    });
    1
}

/// État de la partie `k` du banc, comme `etat`.
#[no_mangle]
pub extern "C" fn banc_etat(k: usize) -> u64 {
    E.with_borrow_mut(|e| {
        e.texte = decrire(&e.banc[k].0);
        rendre(e)
    })
}

/// Joue `action` dans la partie `k` sans rien calculer, pour revenir à une position connue.
/// 1 si elle est légale, 0 sinon.
#[no_mangle]
pub extern "C" fn banc_agir(k: usize, action: u32) -> u32 {
    E.with_borrow_mut(|e| {
        let g = &mut e.banc[k].0;
        if action >= N_ACTIONS as u32 || !a(g.legales(), action as u8) {
            return 0;
        }
        g.agir(action as u8);
        1
    })
}

/// Ce qu'on sait d'une partie saisie à la main : 78 octets déposés par `reserver` (et libérés
/// ici), la place de chaque carte à la donne (0 à 3, 4 pour le chien, 255 si on l'ignore), plus 16
/// si elle est montrée dans une poignée. `ecart` : l'écart du preneur est connu.
unsafe fn lire_su(places: *mut u8, ecart: u32) -> (Su, Ens) {
    let v = Vec::from_raw_parts(places, 78, 78);
    let mut s = Su { chez: [0; 5], ecart: ecart != 0 };
    let mut montre = 0;
    for (c, &p) in v.iter().enumerate().filter(|x| *x.1 != 255) {
        s.chez[(p & 15).min(4) as usize] |= bit(c as u8);
        if p & 16 != 0 {
            montre |= bit(c as u8);
        }
    }
    (s, montre)
}

/// Partie saisie à la main : `cartes` que le joueur au trait peut poser, celles qu'il peut `avoir`,
/// et, pour les quatre mains puis l'écart ou le chien, celles qui y sont à coup sûr (`sures`).
#[no_mangle]
pub unsafe extern "C" fn banc_libre(k: usize, places: *mut u8, ecart: u32) -> u64 {
    let (su, _) = lire_su(places, ecart);
    E.with_borrow_mut(|e| {
        let g = &e.banc[k].0;
        let (sures, avoir) = libre::certitudes(g, &su);
        let mut o = String::from("{\"cartes\":");
        liste(&mut o, libre::posables(g, &su));
        o.push_str(",\"avoir\":");
        liste(&mut o, avoir);
        o.push_str(",\"sures\":[");
        for (i, &x) in sures.iter().enumerate() {
            if i > 0 {
                o.push(',');
            }
            liste(&mut o, x);
        }
        o.push_str("]}");
        e.texte = o;
        rendre(e)
    })
}

/// Le joueur au trait pose `carte`, même absente de la main que le moteur lui prêtait : les mains
/// inconnues s'arrangent. 0 si c'est impossible.
#[no_mangle]
pub unsafe extern "C" fn banc_forcer(k: usize, places: *mut u8, ecart: u32, carte: u32) -> u32 {
    let (su, _) = lire_su(places, ecart);
    E.with_borrow_mut(|e| {
        let n = if carte < 78 { libre::poser(&e.banc[k].0, &su, carte as u8, &mut e.rng) } else { None };
        n.map(|n| e.banc[k].0 = n).is_some() as u32
    })
}

/// Le joueur au trait montre une poignée, avant sa première carte. 0 si c'est impossible.
#[no_mangle]
pub unsafe extern "C" fn banc_montrer(k: usize, places: *mut u8, ecart: u32) -> u32 {
    let (su, montre) = lire_su(places, ecart);
    E.with_borrow_mut(|e| libre::montrer(&e.banc[k].0, &su, montre, &mut e.rng).map(|n| e.banc[k].0 = n).is_some() as u32)
}

/// Recopie la partie `de` dans `vers` : chaque bot peut alors donner son avis sur la même position.
#[no_mangle]
pub extern "C" fn banc_copier(de: usize, vers: usize) {
    E.with_borrow_mut(|e| {
        let x = e.banc[de].clone();
        while e.banc.len() <= vers {
            e.banc.push(x.clone());
        }
        e.banc[vers] = x;
    });
}

/// La partie `k` du banc, pour le banc natif (`bin/banc.rs`), qui joue avec ce même code.
pub fn banc_partie(k: usize) -> Jeu {
    E.with_borrow(|e| e.banc[k].0.clone())
}

/// Un nombre en JSON, `null` s'il manque.
fn nombre(o: &mut String, x: f32) {
    let _ = if x.is_finite() { write!(o, "{x:.3}") } else { write!(o, "null") };
}

fn lignes(o: &mut String, l: &[Avis]) {
    for (i, x) in l.iter().enumerate() {
        let _ = write!(o, "{}[{},", if i > 0 { "," } else { "" }, x.action);
        for (k, v) in [x.gain, x.instinct, x.marge].into_iter().enumerate() {
            if k > 0 {
                o.push(',');
            }
            nombre(o, v);
        }
        o.push(']');
    }
}

/// Fait jouer une décision à `bot` dans la partie `k` et rend le coup, ses raisons et ce qu'il
/// en résulte. `avis` : une ligne par choix, du préféré au moins bon, dont le sens dépend de
/// `par` (la façon de décider) :
/// - `instinct` : [action, vide, probabilité] ;
/// - `champion` : [action, vide, probabilité moyenne sur les répartitions imaginées] ;
/// - `annonce` : [enchère, points attendus par rapport à passer, probabilité] ;
/// - `simulation`, `alphabeta` : [action, points attendus, probabilité d'instinct, marge] ;
/// - `fr2` : [action, note totale, note du réseau, complément] ;
/// - `prevision` : [enchère, points après marge de sécurité, chances de réussite, points bruts] ;
/// - `regles` : [action, note, [[principe, points], ...]] ;
/// - `force` : [enchère, force de la main, seuil] ;
/// - `seul` : un seul coup possible ; `ecart` : les six cartes choisies d'un bloc.
#[no_mangle]
pub extern "C" fn banc_jouer(k: usize, bot: u32, plis: u32, mondes: u32) -> u64 {
    E.with_borrow_mut(|e| {
        let (g, mut rng) = (e.banc[k].0.clone(), e.banc[k].1.clone());
        let leg = g.legales();
        let reste = 18 - g.no_pli;
        let acteur = e.acteur.as_ref().unwrap();
        let tete = Tete { acteur, annonces: e.annonces.as_ref(), eleve: e.eleve.as_ref(), plis: e.plis_eleve, devin: e.devin.as_ref(), suite: e.suite.as_ref() };
        let mut o = String::with_capacity(1024);
        let (mut par, action);
        o.push_str("\"avis\":[");
        if nb(leg) == 1 {
            (par, action) = ("seul", plus_basse(leg));
        } else if bot == CHAMPION && g.phase == Phase::Jeu {
            let l = instinct(&e.champion.as_ref().unwrap().politique(&g, mondes as usize, &mut rng), &g);
            lignes(&mut o, &l);
            (par, action) = ("champion", l[0].action);
        } else if bot == NOUS || bot == PROF || bot == V4 || bot == CHAMPION {
            // Le Champion ne sait que jouer : il emprunte au Prof enchères, écart et poignée.
            let jeu = g.phase == Phase::Jeu;
            let calcul = match bot {
                NOUS if jeu && reste as u32 <= plis => simuler(&tete, &g, mondes as usize, 1.0, 0.5, &mut rng),
                PROF if jeu && reste <= PLIS_PROF => finale(acteur, &mut e.solveur, &g, 20, 1_000_000, &mut rng),
                NOUS | PROF | CHAMPION if g.phase == Phase::Encheres => {
                    let p = if bot == NOUS { tete.politique(&g) } else { acteur.politique(&g) };
                    Some(encherir(&p, &g))
                }
                _ => None,
            };
            par = match (&calcul, bot) {
                (None, _) => "instinct",
                _ if g.phase == Phase::Encheres => "annonce",
                (_, NOUS) => "simulation",
                _ => "alphabeta",
            };
            let l = calcul.unwrap_or_else(|| {
                let p = match bot {
                    NOUS => tete.politique(&g),
                    V4 => e.v4.as_ref().unwrap().politique(&g),
                    _ => acteur.politique(&g),
                };
                instinct(&p, &g)
            });
            lignes(&mut o, &l);
            action = l[0].action;
        } else if bot == FR2 {
            let f = e.fr2.as_ref().unwrap();
            action = f.choisir(&g);
            par = "fr2";
            match g.phase {
                Phase::Encheres => {
                    par = "prevision";
                    let (m, p) = f.prevoir(g.main[g.tour as usize], ((g.tour + 3 - g.donneur) % 4) as usize);
                    for i in 0..4 {
                        let _ = write!(o, "{}[{},{:.1},{:.3},{:.1}]", if i > 0 { "," } else { "" }, 79 + i, m[i] - crate::fr2::RESERVE[i], p[i], m[i]);
                    }
                }
                Phase::Ecart => {
                    par = "ecart";
                    for (i, c) in Iter(f.ecarter(g.main[g.tour as usize] | g.ecart)).enumerate() {
                        let _ = write!(o, "{}[{c}]", if i > 0 { "," } else { "" });
                    }
                }
                Phase::Jeu => {
                    let mut l = f.noter(&g);
                    l.sort_by(|x, y| y.total().total_cmp(&x.total()));
                    for (i, x) in l.iter().enumerate() {
                        let _ = write!(o, "{}[{},{:.3},{:.3},{:.3}]", if i > 0 { "," } else { "" }, x.carte, x.total(), x.reseau, x.complement);
                    }
                }
                _ => {}
            }
        } else {
            let mut r: Vec<bots::Raison> = Vec::new();
            action = bots::regles_expliquees(&g, &mut |x| r.push(x));
            par = "regles";
            if g.phase == Phase::Encheres {
                par = "force";
                let (avec, sans) = bots::forces(g.main[g.tour as usize]);
                for (i, s) in bots::SEUILS.iter().enumerate() {
                    let _ = write!(o, "{}[{},{},{}]", if i > 0 { "," } else { "" }, 79 + i, if i < 2 { avec } else { sans }, s);
                }
            }
            let mut l: Vec<(u8, i32)> = Iter(leg).filter(|_| !r.is_empty()).map(|c| (c, r.iter().filter(|x| x.0 == c).map(|x| x.2).sum())).collect();
            l.sort_by_key(|x| (x.0 != action, -x.1));
            for (i, (c, v)) in l.iter().enumerate() {
                let _ = write!(o, "{}[{c},{v},[", if i > 0 { "," } else { "" });
                for (j, x) in r.iter().filter(|x| x.0 == *c).enumerate() {
                    let _ = write!(o, "{}[\"{}\",{}]", if j > 0 { "," } else { "" }, x.1, x.2);
                }
                o.push_str("]]");
            }
        }
        o.push(']');
        // Où notre IA croit que sont les bouts et les rois cachés, à côté de la vérité.
        if bot == NOUS && g.phase == Phase::Jeu && par != "seul" {
            if let Some(d) = tete.devin {
                let b = d.detenteurs(&g);
                o.push_str(",\"croit\":[");
                let mut n = 0;
                for c in Iter(g.invisibles(g.tour) & (BOUTS | ROIS)) {
                    let vrai = (0..4).find(|&p| a(g.main[p], c)).unwrap_or(4);
                    let _ = write!(o, "{}[{c},{vrai}", if n > 0 { "," } else { "" });
                    for p in 0..5 {
                        let _ = write!(o, ",{:.2}", b[c as usize][p]);
                    }
                    o.push(']');
                    n += 1;
                }
                o.push(']');
            }
        }
        let mut h = g.clone();
        h.agir(action);
        let gagnant = if g.phase == Phase::Jeu && g.n_pli == 3 { h.entameur as i8 } else { -1 };
        let demi = demi_points_ens(h.pile[1]) + h.echange;
        let _ = write!(
            o,
            ",\"s\":{},\"f\":{},\"a\":{action},\"par\":\"{par}\",\"g\":{gagnant},\"tour\":{},\"phase\":{},\"preneur\":{},\"contrat\":{},\"plis\":{:?},\"demi\":{demi},\"bouts\":{}",
            g.tour, g.phase as u8, h.tour, h.phase as u8, h.preneur, h.contrat, h.plis, nb(h.pile[1] & BOUTS),
        );
        if g.phase == Phase::Poignee {
            o.push_str(",\"montre\":");
            liste(&mut o, h.montre[g.tour as usize]);
        }
        if h.fini() {
            let _ = write!(
                o,
                ",\"fin\":{{\"scores\":{:?},\"points\":{},\"bouts\":{},\"petit\":{}}}",
                [h.score(0), h.score(1), h.score(2), h.score(3)], h.points_att, h.bouts_att, h.petit_bout,
            );
        }
        e.banc[k] = (h, rng);
        e.texte = format!("{{{o}}}");
        rendre(e)
    })
}
