//! Compare nos bots à des joueurs humains, carte par carte, sur des parties réelles.
//!
//!     maitres DOSSIER parties.txt PLIS RESTE LIMITE
//!
//! DOSSIER : les poids, comme pour `banc`. `parties.txt` : une partie par ligne (nom, donneur,
//! preneur, score d'un défenseur, 1 si le preneur montre sa poignée, 4 × 18 cartes, chien, écart, puis 18 plis de quatre cartes par
//! place), toutes en garde ; voir `entrainement/maitres.py`. À chaque choix d'un humain, tous les
//! bots jouent la même position. Deux juges notent ensuite chaque carte retenue :
//! - `exact` : alpha-bêta à cartes ouvertes, dès qu'il reste au plus RESTE plis ;
//! - `suites` : la vraie donne finie par quatre copies d'un même bot, sans réfléchir.
//! Une ligne JSON par choix, puis une par écart.
use std::fmt::Write;
use std::sync::atomic::{AtomicUsize, Ordering};
use tarot::cartes::*;
use tarot::jeu::*;
use tarot::solveur::{juger, Solveur};
use tarot::web::*;

const BOTS: [u32; 6] = [0, 1, 2, 3, 4, 5];
/// Bots qui finissent la donne pour le deuxième juge.
const JUGES: [u32; 4] = [0, 1, 2, 4];

fn preparer(dossier: &str) {
    for (nom, quoi) in [("acteur", 0), ("eleve", 2), ("devin", 3), ("v4", 4), ("fr2", 5), ("champion", 8), ("annonces", 6)] {
        let v = std::fs::read(format!("{dossier}/{nom}.bin")).expect(nom).into_boxed_slice();
        let n = v.len();
        unsafe { charger(Box::into_raw(v) as *mut u8, n, quoi) };
    }
    regler_eleve(18);
}

struct Partie {
    nom: String,
    donneur: u8,
    preneur: u8,
    score: i32,
    poignee: bool,
    places: [u8; 78],
    ecart: Vec<u8>,
    plis: Vec<u8>,
}

fn lire(l: &str) -> Partie {
    let mut m = l.split_whitespace();
    let nom = m.next().unwrap().to_string();
    let v: Vec<i32> = m.map(|x| x.parse().unwrap()).collect();
    assert_eq!(v.len(), 4 + 72 + 6 + 6 + 72);
    let mut places = [9u8; 78];
    v[4..82].iter().enumerate().for_each(|(i, &c)| places[c as usize] = (i / 18) as u8);
    assert!(places.iter().all(|&p| p < 5));
    let u = |s: &[i32]| s.iter().map(|&x| x as u8).collect::<Vec<u8>>();
    Partie { nom, donneur: v[0] as u8, preneur: v[1] as u8, score: v[2], poignee: v[3] == 1, places, ecart: u(&v[82..88]), plis: u(&v[88..]) }
}

/// La carte (ou l'annonce) qu'un bot choisit dans la partie `k`.
fn choix(k: usize, bot: u32, plis: u32) -> u8 {
    banc_copier(k, k + 1);
    let avant = banc_partie(k + 1);
    banc_jouer(k + 1, bot, plis, 30);
    let apres = banc_partie(k + 1);
    match avant.phase {
        Phase::Jeu => apres.ordre[avant.n_ordre as usize],
        Phase::Encheres => 78 + apres.encheres[avant.tour as usize] as u8,
        _ => unreachable!(),
    }
}

/// Marque de l'attaque si, après `c`, la donne `k` est finie par quatre copies de `bot`.
fn suite(k: usize, c: Option<u8>, bot: u32, poignee: bool) -> i32 {
    banc_copier(k, k + 1);
    if let Some(c) = c {
        assert_eq!(banc_agir(k + 1, c as u32), 1);
    }
    loop {
        let g = banc_partie(k + 1);
        match g.phase {
            Phase::Fin => return g.marque,
            Phase::Poignee => {
                banc_agir(k + 1, 83 + (poignee && g.camp(g.tour) == 1) as u32);
            }
            _ => {
                banc_jouer(k + 1, bot, 0, 30);
            }
        }
    }
}

fn traiter(p: &Partie, plis: u32, reste: u8, limite: u64, s: &mut Solveur) -> String {
    let mut o = String::new();
    unsafe {
        let q = reserver(78);
        std::ptr::copy_nonoverlapping(p.places.as_ptr(), q, 78);
        assert_eq!(banc_poser(0, q, 1, p.nom.bytes().fold(7, |h: u32, b| h.wrapping_mul(31).wrapping_add(b as u32)), p.donneur as u32), 1);
    }
    // Enchères : le preneur est désigné par la feuille, tous les autres passent.
    let mut annonces = vec![];
    while banc_partie(0).phase == Phase::Encheres {
        let g = banc_partie(0);
        if g.tour == p.preneur {
            annonces = BOTS.iter().map(|&b| choix(0, b, plis) - 78).collect();
        }
        assert_eq!(banc_agir(0, if g.tour == p.preneur { 80 } else { 78 }), 1);
    }
    // Écart de chaque bot, noté par la suite de la donne, à côté de celui de l'humain.
    let mut essais: Vec<Vec<u8>> = vec![p.ecart.clone()];
    for &b in &BOTS {
        banc_copier(0, 1);
        while banc_partie(1).phase == Phase::Ecart {
            banc_jouer(1, b, plis, 30);
        }
        essais.push(Iter(banc_partie(1).ecart).collect());
    }
    let _ = write!(o, "{{\"partie\":\"{}\",\"annonces\":{annonces:?},\"ecarts\":{essais:?},\"suites\":[", p.nom);
    for (i, e) in essais.iter().enumerate() {
        let v = JUGES.map(|b| {
            banc_copier(0, 2);
            e.iter().for_each(|&c| assert_eq!(banc_agir(2, c as u32), 1));
            suite(2, None, b, p.poignee)
        });
        let _ = write!(o, "{}{v:?}", if i > 0 { "," } else { "" });
    }
    o.push_str("]}\n");
    p.ecart.iter().for_each(|&c| assert_eq!(banc_agir(0, c as u32), 1, "écart {}", p.nom));
    let mut rng = Rng::new(1);
    let mut gains = [0f32; 78];
    loop {
        let g = banc_partie(0);
        match g.phase {
            Phase::Fin => break,
            Phase::Poignee => {
                banc_agir(0, 83 + (p.poignee && g.tour == p.preneur) as u32);
                continue;
            }
            _ => {}
        }
        let humain = p.plis[4 * g.no_pli as usize + g.tour as usize];
        let l = g.jouables();
        assert!(a(l, humain), "{} pli {} : carte {humain} illégale", p.nom, g.no_pli + 1);
        if nb(l) > 1 && plis < 99 {
            let bots: Vec<u8> = BOTS.iter().map(|&b| choix(0, b, plis)).collect();
            let _ = write!(o, "{{\"partie\":\"{}\",\"pli\":{},\"rang\":{},\"place\":{},\"attaque\":{},\"legales\":{:?},\"humain\":{humain},\"bots\":{bots:?}",
                p.nom, g.no_pli + 1, g.n_pli, g.tour, g.camp(g.tour), Iter(l).collect::<Vec<u8>>());
            let signe = if g.camp(g.tour) == 1 { 1 } else { -1 };
            if 18 - g.no_pli <= reste && juger(s, &g, None, TOUTES, 0, limite, &mut rng, &mut gains) > 0 {
                // `juger` compte triple pour le preneur : on revient à la marque d'un défenseur.
                let k = if signe == 1 { 3.0 } else { 1.0 };
                let v: Vec<i32> = Iter(l).map(|c| (gains[c as usize] / k).round() as i32).collect();
                let _ = write!(o, ",\"exact\":{v:?}");
            }
            let mut c: Vec<u8> = bots.clone();
            c.push(humain);
            c.sort_unstable();
            c.dedup();
            let v: Vec<[i32; 4]> = c.iter().map(|&c| JUGES.map(|b| signe * suite(0, Some(c), b, false))).collect();
            let _ = writeln!(o, ",\"cartes\":{c:?},\"suites\":{v:?}}}");
        }
        assert_eq!(banc_agir(0, humain as u32), 1);
    }
    let g = banc_partie(0);
    if g.marque != p.score {
        eprintln!("{} : marque {} au lieu de {} ({} points, {} bouts, petit {})", p.nom, g.marque, p.score, g.points_att, g.bouts_att, g.petit_bout);
    }
    o
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    let n = |i: usize| a[i].parse::<u64>().unwrap();
    let texte = std::fs::read_to_string(&a[2]).unwrap();
    let parties: Vec<Partie> = texte.lines().map(lire).collect();
    let (plis, reste, limite) = (n(3) as u32, n(4) as u8, n(5));
    let suivante = AtomicUsize::new(0);
    std::thread::scope(|s| {
        for _ in 0..std::env::var("FILS").ok().and_then(|x| x.parse().ok()).unwrap_or(4) {
            s.spawn(|| {
                preparer(&a[1]);
                let mut solveur = Solveur::new(22);
                loop {
                    let i = suivante.fetch_add(1, Ordering::Relaxed);
                    if i >= parties.len() {
                        return;
                    }
                    print!("{}", traiter(&parties[i], plis, reste, limite, &mut solveur));
                }
            });
        }
    });
}
