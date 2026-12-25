//! Banc d'essai natif : les bots de la page, joués par le code de la page.
//!
//!     banc DOSSIER mixte PLIS DONNES GRAINE MINUTES
//!     banc DOSSIER 0125  PLIS DONNES GRAINE MINUTES     (toujours ces quatre bots)
//!     banc DOSSIER A:B   PLIS DONNES GRAINE MINUTES     (un A contre trois B, à chaque place)
//!
//! DOSSIER contient acteur.bin, eleve.bin, devin.bin, v4.bin, fr2.bin,
//! champion.bin, et s'ils existent annonces.bin et suite.bin (voir `mesurer_banc.py`).
//! Avec `JOURNAL=fichier`, chaque partie y est aussi écrite en entier, une par ligne (JSON) ;
//! `entrainement/journal.py` en fait un texte lisible.
//! Une ligne par donne : `donne bots scores preneur | ...`, une table par rotation des places.
use std::fmt::Write;
use std::io::Write as _;
use std::sync::atomic::{AtomicU64, Ordering};
use std::time::Instant;
use tarot::cartes::{Ens, Iter};
use tarot::jeu::Jeu;
use tarot::web::*;

/// Les mêmes ordres autour de la table que dans `page/banc.js`.
const TOURS: [[usize; 4]; 6] = [[0, 1, 2, 3], [0, 1, 3, 2], [0, 2, 1, 3], [0, 2, 3, 1], [0, 3, 1, 2], [0, 3, 2, 1]];

fn preparer(dossier: &str) {
    for (nom, quoi) in [("acteur", 0), ("eleve", 2), ("devin", 3), ("v4", 4), ("fr2", 5), ("champion", 8), ("annonces", 6), ("suite", 7)] {
        let v = match std::fs::read(format!("{dossier}/{nom}.bin")) {
            Err(_) if quoi == 6 || quoi == 7 => continue,
            v => v.expect(nom).into_boxed_slice(),
        };
        let n = v.len();
        // `charger` reprend la propriété de ces octets, comme pour ceux venus de `reserver`.
        unsafe { charger(Box::into_raw(v) as *mut u8, n, quoi) };
    }
    regler_eleve(18);
}

/// Une partie finie, de la donne au score. `plis` : ceux qui ont entamé et gagné, puis les cartes.
fn journal(d: u64, t: usize, bots: &[u32], debut: &Jeu, fin: &Jeu, plis: &[[u8; 2]]) -> String {
    let l = |e: Ens| Iter(e).collect::<Vec<u8>>();
    let mut o = format!("{{\"donne\":{},\"tour\":{},\"bots\":{bots:?},\"donneur\":{}", d + 1, t + 1, debut.donneur);
    let _ = write!(o, ",\"mains\":{:?},\"chien\":{:?}", debut.main.map(l), l(debut.chien));
    let _ = write!(o, ",\"encheres\":{:?},\"preneur\":{},\"contrat\":{}", fin.encheres, fin.preneur, fin.contrat);
    let _ = write!(o, ",\"ecart\":{:?},\"poignees\":{:?},\"plis\":[", l(fin.ecart), fin.poignee);
    for (i, [e, g]) in plis.iter().enumerate() {
        let c = &fin.ordre[4 * i..4 * i + 4];
        let _ = write!(o, "{}[{e},{g},{},{},{},{}]", if i > 0 { "," } else { "" }, c[0], c[1], c[2], c[3]);
    }
    let _ = write!(o, "],\"points\":{},\"bouts\":{},\"petit_au_bout\":{}", fin.points_att, fin.bouts_att, fin.petit_bout);
    let _ = write!(o, ",\"scores\":{:?}}}\n", [0, 1, 2, 3].map(|j| fin.score(j)));
    o
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    let (dossier, mode) = (a[1].clone(), a[2].clone());
    let n = |i: usize| a[i].parse::<u64>().unwrap();
    let (plis, donnes, graine, minutes) = (n(3) as u32, n(4), n(5), n(6));
    let suivante = AtomicU64::new(0);
    let debut = Instant::now();
    let cahier = std::env::var("JOURNAL").ok().map(|f| std::sync::Mutex::new(std::fs::File::create(f).unwrap()));
    let fils = std::env::var("FILS").ok().and_then(|x| x.parse().ok()).unwrap_or(4);
    std::thread::scope(|s| {
        for _ in 0..fils {
            s.spawn(|| {
                preparer(&dossier);
                loop {
                    let d = suivante.fetch_add(1, Ordering::Relaxed);
                    if d >= donnes || debut.elapsed().as_secs() >= 60 * minutes {
                        return;
                    }
                    let table: Vec<u32> = if let Some((x, y)) = mode.split_once(':') {
                        let (x, y) = (x.parse().unwrap(), y.parse().unwrap());
                        vec![x, y, y, y]
                    } else {
                        // Quatre bots donnés, ou les quinze tablées possibles à tour de rôle.
                        let tablees: Vec<Vec<u32>> = if mode == "mixte" {
                            (0..64u32).filter(|m| m.count_ones() == 4).map(|m| (0..6).filter(|b| m >> b & 1 == 1).collect()).collect()
                        } else {
                            vec![mode.bytes().map(|c| (c - b'0') as u32).collect()]
                        };
                        let k = tablees.len() as u64;
                        TOURS[(d / k % 6) as usize].iter().map(|&i| tablees[(d % k) as usize][i]).collect()
                    };
                    let g = graine + d;
                    let mut o = format!("{d}");
                    for t in 0..4usize {
                        let bots: Vec<u32> = (0..4).map(|p| table[(p + t) % 4]).collect();
                        banc_donner(0, (g >> 32) as u32, g as u32, (d / 90 % 4) as u32);
                        let mut j = banc_partie(0);
                        let (donne, mut leves) = (j.clone(), vec![]);
                        while !j.fini() {
                            banc_jouer(0, bots[j.tour as usize], plis, 30);
                            let k = banc_partie(0);
                            if k.no_pli > j.no_pli {
                                leves.push([j.entameur, k.entameur]);
                            }
                            j = k;
                        }
                        if let Some(f) = &cahier {
                            f.lock().unwrap().write_all(journal(d, t, &bots, &donne, &j, &leves).as_bytes()).unwrap();
                        }
                        let _ = write!(o, "|{bots:?} {:?} {}", [j.score(0), j.score(1), j.score(2), j.score(3)], j.preneur);
                    }
                    println!("{o}");
                }
            });
        }
    });
}
