//! Banc d'essai natif : les cinq bots de la page, joués par le code de la page.
//!
//!     banc DOSSIER mixte PLIS DONNES GRAINE MINUTES
//!     banc DOSSIER A:B   PLIS DONNES GRAINE MINUTES     (un A contre trois B, à chaque place)
//!
//! DOSSIER contient acteur.bin, eleve.bin, devin.bin, v4.bin, fr2.bin,
//! et s'ils existent annonces.bin et suite.bin (voir `mesurer_banc.py`).
//! Une ligne par donne : `donne bots scores preneur | ...`, une table par rotation des places.
use std::fmt::Write;
use std::sync::atomic::{AtomicU64, Ordering};
use std::time::Instant;
use tarot::web::*;

/// Les mêmes ordres autour de la table que dans `page/banc.js`.
const TOURS: [[usize; 4]; 6] = [[0, 1, 2, 3], [0, 1, 3, 2], [0, 2, 1, 3], [0, 2, 3, 1], [0, 3, 1, 2], [0, 3, 2, 1]];

fn preparer(dossier: &str) {
    for (nom, quoi) in [("acteur", 0), ("eleve", 2), ("devin", 3), ("v4", 4), ("fr2", 5), ("annonces", 6), ("suite", 7)] {
        let v = match std::fs::read(format!("{dossier}/{nom}.bin")) {
            Err(_) if quoi >= 6 => continue,
            v => v.expect(nom).into_boxed_slice(),
        };
        let n = v.len();
        // `charger` reprend la propriété de ces octets, comme pour ceux venus de `reserver`.
        unsafe { charger(Box::into_raw(v) as *mut u8, n, quoi) };
    }
    regler_eleve(18);
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    let (dossier, mode) = (a[1].clone(), a[2].clone());
    let n = |i: usize| a[i].parse::<u64>().unwrap();
    let (plis, donnes, graine, minutes) = (n(3) as u32, n(4), n(5), n(6));
    let suivante = AtomicU64::new(0);
    let debut = Instant::now();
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
                        let presents: Vec<u32> = (0..5).filter(|&b| b != (d % 5) as u32).collect();
                        TOURS[(d / 5 % 6) as usize].iter().map(|&i| presents[i]).collect()
                    };
                    let g = graine + d;
                    let mut o = format!("{d}");
                    for t in 0..4usize {
                        let bots: Vec<u32> = (0..4).map(|p| table[(p + t) % 4]).collect();
                        banc_donner(0, (g >> 32) as u32, g as u32, (d / 30 % 4) as u32);
                        let mut j = banc_partie(0);
                        while !j.fini() {
                            banc_jouer(0, bots[j.tour as usize], plis, 30);
                            j = banc_partie(0);
                        }
                        let _ = write!(o, "|{bots:?} {:?} {}", [j.score(0), j.score(1), j.score(2), j.score(3)], j.preneur);
                    }
                    println!("{o}");
                }
            });
        }
    });
}
