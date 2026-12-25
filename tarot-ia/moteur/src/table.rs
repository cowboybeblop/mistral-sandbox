//! Beaucoup de parties menées de front, et l'interface C utilisée par Python.
//! Les tableaux appartiennent à l'appelant, qui garantit leurs tailles.

use crate::bots;
use crate::cartes::*;
use crate::jeu::*;
use crate::monde;
use crate::suite;
use crate::vue::*;

pub struct Tables {
    jeux: Vec<Jeu>,
    rng: Vec<Rng>,
}

#[derive(Clone, Copy)]
struct P<T>(*mut T);
unsafe impl<T> Send for P<T> {}
unsafe impl<T> Sync for P<T> {}
impl<T> P<T> {
    /// Tranche `i` de longueur `n`. Sûr tant que les tranches sont disjointes.
    #[allow(clippy::mut_from_ref)]
    unsafe fn t(&self, i: usize, n: usize) -> &mut [T] {
        std::slice::from_raw_parts_mut(self.0.add(i * n), n)
    }
}

/// Répartit 0..n sur les cœurs, par petits paquets.
fn par(n: usize, paquet: usize, f: impl Fn(usize) + Sync) {
    let fils = std::thread::available_parallelism().map_or(1, |x| x.get()).min(n.div_ceil(paquet));
    if fils <= 1 {
        (0..n).for_each(f);
        return;
    }
    let suivant = std::sync::atomic::AtomicUsize::new(0);
    std::thread::scope(|s| {
        for _ in 0..fils {
            s.spawn(|| loop {
                let d = suivant.fetch_add(paquet, std::sync::atomic::Ordering::Relaxed);
                if d >= n {
                    break;
                }
                (d..(d + paquet).min(n)).for_each(&f);
            });
        }
    });
}

#[no_mangle]
pub extern "C" fn t_dims(o: *mut i64) {
    let v = [D_COULEUR, D_ATOUT, D_GENERAL, D_VUE, D_SECRET_COULEUR, D_SECRET_ATOUT, D_SECRET, N_ACTIONS];
    for (i, x) in v.iter().enumerate() {
        unsafe { *o.add(i) = *x as i64 };
    }
}

/// Donne `n` parties. La donne `i` ne dépend que de `graines[i]`, le donneur aussi.
/// `force` : part des donnes où preneur et contrat sont imposés.
/// `imposees[i]` reçoit 1 dans ce cas.
#[no_mangle]
pub unsafe extern "C" fn t_nouvelles(n: usize, graines: *const u64, force: f32, imposees: *mut u8) -> *mut Tables {
    let mut t = Tables { jeux: Vec::with_capacity(n), rng: Vec::with_capacity(n) };
    for i in 0..n {
        let mut rng = Rng::new(*graines.add(i));
        let donneur = rng.sous(4) as u8;
        let mut g = Jeu::donner(&mut rng, donneur);
        let oui = rng.reel() < force;
        if oui {
            // Preneur tiré selon la force des mains, pour rester vraisemblable.
            let poids: [f32; 4] = std::array::from_fn(|p| (bots::force(g.main[p]) as f32 / 9.0).exp());
            let mut x = rng.reel() * poids.iter().sum::<f32>();
            let mut p = 0;
            while p < 3 && x >= poids[p] {
                x -= poids[p];
                p += 1;
            }
            let c = [1, 1, 1, 2, 2, 2, 2, 2, 3, 4][rng.sous(10) as usize];
            g.imposer(p as u8, c);
        }
        *imposees.add(i) = oui as u8;
        t.jeux.push(g);
        t.rng.push(rng);
    }
    Box::into_raw(Box::new(t))
}

#[no_mangle]
pub unsafe extern "C" fn t_liberer(t: *mut Tables) {
    drop(Box::from_raw(t));
}

/// Décrit les parties `idx[0..n]`. `infos` reçoit 6 octets par partie :
/// joueur, phase, contrat, preneur (4 = aucun), pli, nombre d'actions légales.
/// `secrets` peut être nul.
#[no_mangle]
pub unsafe extern "C" fn t_voir(
    t: *const Tables,
    idx: *const i64,
    n: usize,
    vues: *mut u8,
    secrets: *mut u8,
    legales: *mut u8,
    infos: *mut u8,
) {
    let t = &*t;
    let idx = std::slice::from_raw_parts(idx, n);
    let (v, s, l, f) = (P(vues), P(secrets), P(legales), P(infos));
    par(n, 128, |k| {
        let (v, s, l, f) = (&v, &s, &l, &f);
        let g = &t.jeux[idx[k] as usize];
        vue(g, v.t(k, D_VUE));
        if !s.0.is_null() {
            secret(g, s.t(k, D_SECRET));
        }
        let m = g.legales();
        for (i, x) in l.t(k, N_ACTIONS).iter_mut().enumerate() {
            *x = ((m >> i) & 1) as u8;
        }
        f.t(k, 6).copy_from_slice(&[
            g.tour,
            g.phase as u8,
            g.contrat,
            if g.preneur < 0 { 4 } else { g.preneur as u8 },
            g.no_pli,
            nb(m) as u8,
        ]);
    });
}

/// Joue `actions[k]` dans la partie `idx[k]` ; `finies[k]` vaut 1 si elle est terminée.
/// Les coups forcés qui suivent sont joués d'office : ils n'apprennent rien.
/// Une action illégale est signalée par un retour non nul, sans être jouée.
#[no_mangle]
pub unsafe extern "C" fn t_agir(t: *mut Tables, idx: *const i64, n: usize, actions: *const i64, finies: *mut u8) -> i64 {
    let t = &mut *t;
    let mut fautes = 0;
    for k in 0..n {
        let g = &mut t.jeux[*idx.add(k) as usize];
        let x = *actions.add(k);
        if !(0..N_ACTIONS as i64).contains(&x) || !a(g.legales(), x as u8) {
            fautes += 1;
            continue;
        }
        g.agir(x as u8);
        loop {
            let l = g.legales();
            if nb(l) != 1 {
                break;
            }
            g.agir(plus_basse(l));
        }
        *finies.add(k) = g.fini() as u8;
    }
    fautes
}

/// Actions des bots : 0 = hasard, 1 = règles, 2 = Monte-Carlo à `mondes` mondes.
#[no_mangle]
pub unsafe extern "C" fn t_bot(t: *mut Tables, idx: *const i64, n: usize, bot: i32, mondes: u32, actions: *mut i64) {
    let tables = &mut *t;
    let idx = std::slice::from_raw_parts(idx, n);
    let (jeux, rng, o) = (&tables.jeux, P(tables.rng.as_mut_ptr()), P(actions));
    par(n, if bot == 2 { 1 } else { 256 }, |k| {
        let (rng, o) = (&rng, &o);
        let i = idx[k] as usize;
        let g = &jeux[i];
        let r = &mut rng.t(i, 1)[0];
        o.t(k, 1)[0] = match bot {
            0 => bots::hasard(g, r),
            1 => bots::regles(g),
            _ => bots::monte_carlo(g, mondes, r),
        } as i64;
    });
}

/// Pour chaque partie : 4 scores, puis preneur (-1), contrat, points d'attaque, bouts.
#[no_mangle]
pub unsafe extern "C" fn t_resultats(t: *const Tables, o: *mut i32) {
    for (i, g) in (*t).jeux.iter().enumerate() {
        let r = std::slice::from_raw_parts_mut(o.add(8 * i), 8);
        for p in 0..4 {
            r[p] = g.score(p as u8);
        }
        r[4] = g.preneur as i32;
        r[5] = g.contrat as i32;
        r[6] = g.points_att;
        r[7] = g.bouts_att as i32;
    }
}

/// Crée `mondes` copies de chaque partie `idx[k]`, mains cachées retirées au sort
/// du point de vue du joueur au trait. La copie `m` de `k` a le numéro `k * mondes + m`.
///
/// `croyance` : 78 × 5 poids par partie, ou un pointeur nul pour un tirage au hasard.
#[no_mangle]
pub unsafe extern "C" fn t_mondes(t: *mut Tables, idx: *const i64, n: usize, mondes: usize, croyance: *const f32) -> *mut Tables {
    let t = &mut *t;
    let mut r = Tables { jeux: Vec::with_capacity(n * mondes), rng: Vec::with_capacity(n * mondes) };
    for k in 0..n {
        let i = *idx.add(k) as usize;
        let b = (!croyance.is_null()).then(|| &*(croyance.add(390 * k) as *const monde::Croyance));
        for _ in 0..mondes {
            r.jeux.push(monde::tirer_selon(&t.jeux[i], t.jeux[i].tour, b, &mut t.rng[i]));
            r.rng.push(Rng::new(t.rng[i].suivant()));
        }
    }
    Box::into_raw(Box::new(r))
}

/// Copie les parties `idx[0..n]` (avec répétitions possibles) dans de nouvelles tables.
#[no_mangle]
pub unsafe extern "C" fn t_copier(t: *mut Tables, idx: *const i64, n: usize) -> *mut Tables {
    let t = &mut *t;
    let mut r = Tables { jeux: Vec::with_capacity(n), rng: Vec::with_capacity(n) };
    for k in 0..n {
        let i = *idx.add(k) as usize;
        r.jeux.push(t.jeux[i].clone());
        r.rng.push(Rng::new(t.rng[i].suivant()));
    }
    Box::into_raw(Box::new(r))
}

/// Rejoue les enchères de chaque monde `idx[k]` : la table `4k + e` est l'état où
/// le `e`-ième à parler allait enchérir. `parole` reçoit (joueur, action), ou
/// (255, 0) si personne n'a parlé à ce rang.
#[no_mangle]
pub unsafe extern "C" fn t_encheres(t: *const Tables, idx: *const i64, n: usize, parole: *mut u8) -> *mut Tables {
    let t = &*t;
    let mut r = Tables { jeux: Vec::with_capacity(4 * n), rng: Vec::with_capacity(4 * n) };
    for k in 0..n {
        let g = &t.jeux[*idx.add(k) as usize];
        let mut mains: [Ens; 4] = std::array::from_fn(|p| g.main[p] | g.joue[p]);
        if g.chien_vu() {
            let q = g.preneur as usize;
            mains[q] = (mains[q] | g.ecart) & !g.chien;
        }
        let mut b = Jeu::depuis(mains, g.chien, g.donneur);
        for e in 0..4 {
            let o = std::slice::from_raw_parts_mut(parole.add(2 * (4 * k + e)), 2);
            let dit = g.encheres[b.tour as usize];
            if b.phase == Phase::Encheres && dit >= 0 && a(b.legales(), A_ENCHERE + dit as u8) {
                o.copy_from_slice(&[b.tour, A_ENCHERE + dit as u8]);
                r.jeux.push(b.clone());
                b.agir(A_ENCHERE + dit as u8);
            } else {
                o.copy_from_slice(&[255, 0]);
                r.jeux.push(b.clone());
            }
            r.rng.push(Rng::new(0));
        }
    }
    Box::into_raw(Box::new(r))
}

/// Réseau au format de `exporter.py`. Sert à vérifier l'inférence contre PyTorch.
#[no_mangle]
pub unsafe extern "C" fn t_reseau(o: *const u8, n: usize) -> *mut crate::reseau::Reseau {
    Box::into_raw(Box::new(crate::reseau::Reseau::lire(std::slice::from_raw_parts(o, n))))
}

/// `critique` = 0 : probabilités (85 par partie) ; 1 : valeurs des sièges (4 par partie).
#[no_mangle]
pub unsafe extern "C" fn t_inferer(
    r: *const crate::reseau::Reseau,
    t: *const Tables,
    idx: *const i64,
    n: usize,
    critique: i32,
    o: *mut f32,
) {
    let (r, t) = (&*r, &*t);
    for k in 0..n {
        let g = &t.jeux[*idx.add(k) as usize];
        if critique == 1 {
            std::slice::from_raw_parts_mut(o.add(4 * k), 4).copy_from_slice(&r.valeurs(g));
        } else {
            std::slice::from_raw_parts_mut(o.add(N_ACTIONS * k), N_ACTIONS).copy_from_slice(&r.politique(g));
        }
    }
}

/// Entrées de V4 (`D_VUE` octets par partie), pour les comparer à celles de son moteur.
#[no_mangle]
pub unsafe extern "C" fn t_vue_v4(t: *const Tables, idx: *const i64, n: usize, o: *mut u8) {
    for k in 0..n {
        crate::vue::vue_v4(&(&(*t).jeux)[*idx.add(k) as usize], std::slice::from_raw_parts_mut(o.add(k * crate::vue::D_VUE), crate::vue::D_VUE));
    }
}

/// État brut d'une partie, pour brancher un joueur extérieur. `o` reçoit 162 octets :
/// 0..78 détenteur de chaque carte (0-3 main, 4 chien, 5 écart, 6 jouée), 78..150 cartes
/// dans l'ordre joué, 150 leur nombre, 151 donneur, 152 preneur (4 = aucun), 153 contrat,
/// 154..158 enchères + 1, 158 joueur au trait, 159 phase, 160 premier à entamer, 161 pli.
#[no_mangle]
pub unsafe extern "C" fn t_brut(t: *const Tables, i: i64, o: *mut u8) {
    let g = &(&(*t).jeux)[i as usize];
    let o = std::slice::from_raw_parts_mut(o, 162);
    for c in 0..78u8 {
        o[c as usize] = match (0..4).find(|&p| a(g.main[p], c)) {
            Some(p) => p as u8,
            None if g.joue.iter().any(|&e| a(e, c)) => 6,
            None if g.phase as u8 >= Phase::Ecart as u8 && a(g.ecart, c) => 5,
            None => 4,
        };
    }
    o[78..150].copy_from_slice(&g.ordre);
    o[150] = g.n_ordre;
    o[151] = g.donneur;
    o[152] = if g.preneur < 0 { 4 } else { g.preneur as u8 };
    o[153] = g.contrat;
    for p in 0..4 {
        o[154 + p] = (g.encheres[p] + 1) as u8;
    }
    o[158] = g.tour;
    o[159] = g.phase as u8;
    o[160] = (g.donneur + 1) % 4;
    o[161] = g.no_pli;
}

/// Cartes du chien d'origine (6 octets).
#[no_mangle]
pub unsafe extern "C" fn t_chien(t: *const Tables, i: i64, o: *mut u8) {
    let g = &(&(*t).jeux)[i as usize];
    for (k, c) in Iter(g.chien).enumerate() {
        *o.add(k) = c;
    }
}

/// Alpha-bêta sur `mondes` répartitions imaginées pour la partie `i`. Rend les mondes
/// résolus dans la limite de nœuds par monde ; `noeuds` reçoit le total examiné.
#[no_mangle]
pub unsafe extern "C" fn t_resoudre(t: *mut Tables, i: i64, croyance: *const f32, candidats: *const u8, mondes: usize, limite: u64, gains: *mut f32, noeuds: *mut u64) -> usize {
    thread_local!(static S: std::cell::RefCell<crate::solveur::Solveur> = std::cell::RefCell::new(crate::solveur::Solveur::new(18)));
    let t = &mut *t;
    let g = &t.jeux[i as usize];
    // 78 × 5 poids, ou un pointeur nul pour un tirage sans a priori.
    let croyance = (croyance as *const crate::monde::Croyance).as_ref();
    let candidats = (0..78).filter(|&c| *candidats.add(c) != 0).fold(0, |e, c| e | bit(c as u8));
    let gains = &mut *(gains as *mut [f32; 78]);
    S.with_borrow_mut(|s| {
        let n = crate::solveur::juger(s, g, croyance, candidats, mondes, limite, &mut t.rng[i as usize], gains);
        *noeuds = s.noeuds;
        n
    })
}

/// αμ sur la partie `i` : comme `t_resoudre`, avec un plan commun aux mondes sur `profondeur` coups.
#[no_mangle]
pub unsafe extern "C" fn t_alphamu(t: *mut Tables, i: i64, croyance: *const f32, mondes: usize, profondeur: u32, largeur: usize, limite: u64, gains: *mut f32) -> usize {
    thread_local!(static S: std::cell::RefCell<crate::solveur::Solveur> = std::cell::RefCell::new(crate::solveur::Solveur::new(18)));
    let t = &mut *t;
    let croyance = (croyance as *const crate::monde::Croyance).as_ref();
    S.with_borrow_mut(|s| crate::solveur::alphamu::juger_alphamu(s, &t.jeux[i as usize], croyance, mondes, profondeur, largeur, limite, &mut t.rng[i as usize], &mut *(gains as *mut [f32; 78])))
}

/// Résout à cartes ouvertes les vraies donnes `idx[0..n]`, sur tous les cœurs : 78 gains
/// par partie pour le joueur au trait (NaN si la carte n'est pas jouable ou pas résolue).
/// C'est un corrigé pour l'entraînement, jamais une aide permise en partie.
#[no_mangle]
pub unsafe extern "C" fn t_corriger(t: *const Tables, idx: *const i64, n: usize, limite: u64, gains: *mut f32) {
    let jeux = &(*t).jeux;
    let idx = std::slice::from_raw_parts(idx, n);
    let o = P(gains);
    thread_local!(static S: std::cell::RefCell<crate::solveur::Solveur> = std::cell::RefCell::new(crate::solveur::Solveur::new(18)));
    par(n, 32, |k| {
        let o = &o;
        let g = &mut *(o.t(k, 78).as_mut_ptr() as *mut [f32; 78]);
        S.with_borrow_mut(|s| {
            if crate::solveur::juger(s, &jeux[idx[k] as usize], None, TOUTES, 0, limite, &mut Rng::new(0), g) == 0 {
                g.fill(f32::NAN);
            }
        });
    });
}

/// De quoi apprendre à deviner les mains, vu du joueur au trait. Sièges relatifs à lui,
/// 4 = chien ou écart. Par partie : `permis` 78 octets (bit p = p peut tenir la carte ;
/// 0 si elle est connue), `verite` 78 (détenteur réel, 255 si connue), `ordre` 72 (cartes
/// dans l'ordre joué, 255 ensuite), `qui` 72 (leur joueur).
#[no_mangle]
pub unsafe extern "C" fn t_deviner(t: *const Tables, idx: *const i64, n: usize, permis: *mut u8, verite: *mut u8, ordre: *mut u8, qui: *mut u8) {
    let jeux = &(*t).jeux;
    let idx = std::slice::from_raw_parts(idx, n);
    let (pe, ve, or, qu) = (P(permis), P(verite), P(ordre), P(qui));
    par(n, 128, |k| {
        let (pe, ve, or, qu) = (&pe, &ve, &or, &qu);
        let (pe, ve, or, qu) = (pe.t(k, 78), ve.t(k, 78), or.t(k, 72), qu.t(k, 72));
        let g = &jeux[idx[k] as usize];
        let j = g.tour;
        let rel = |p: usize| if p == 4 { 4 } else { (p + 4 - j as usize) % 4 };
        let x = monde::contraintes(g, j);
        pe.fill(0);
        ve.fill(255);
        or.fill(255);
        qu.fill(255);
        for c in Iter(x.inv) {
            pe[c as usize] = (0..5).filter(|&p| x.place[p] > 0 && a(x.perm[p], c)).fold(0, |m, p| m | 1 << rel(p));
            ve[c as usize] = rel((0..4).find(|&p| a(g.main[p], c)).unwrap_or(4)) as u8;
        }
        for i in 0..g.n_ordre as usize {
            let c = g.ordre[i];
            or[i] = c;
            qu[i] = rel((0..4).find(|&p| a(g.joue[p], c)).unwrap()) as u8;
        }
    });
}

/// Coup choisi par simulation dans les parties `idx[0..n]`, sur tous les cœurs. `eleve` et
/// `devin` peuvent être nuls. Même code que la page web ;
/// `actions[k]` reste inchangé hors du jeu de la carte.
#[no_mangle]
#[allow(clippy::too_many_arguments)]
pub unsafe extern "C" fn t_simuler(
    t: *mut Tables,
    idx: *const i64,
    n: usize,
    acteur: *const crate::reseau::Reseau,
    eleve: *const crate::reseau::Reseau,
    plis: u8,
    devin: *const crate::reseau::Reseau,
    suite: *const crate::suite::Suite,
    mondes: usize,
    prudence: f32,
    a_priori: f32,
    actions: *mut i64,
) {
    let t = &mut *t;
    let idx = std::slice::from_raw_parts(idx, n);
    let tete = crate::recherche::Tete { acteur: &*acteur, annonces: None, eleve: eleve.as_ref(), plis, devin: devin.as_ref(), suite: suite.as_ref() };
    let (jeux, rng, o) = (&t.jeux, P(t.rng.as_mut_ptr()), P(actions));
    par(n, 1, |k| {
        let (rng, o) = (&rng, &o);
        let i = idx[k] as usize;
        if let Some(l) = crate::recherche::simuler(&tete, &jeux[i], mondes, prudence, a_priori, &mut rng.t(i, 1)[0]) {
            o.t(k, 1)[0] = l[0].action as i64;
        }
    });
}

/// Résume les parties finies en `D_PARTIE` octets (255 partout si tout le monde a passé).
#[no_mangle]
pub unsafe extern "C" fn t_parties(t: *const Tables, o: *mut u8) {
    let (jeux, o) = (&(*t).jeux, P(o));
    (0..jeux.len()).for_each(|k| {
        suite::noter_partie(&jeux[k], o.t(k, suite::D_PARTIE));
    });
}

/// Rejoue `n` parties notées, chacune vue par le joueur `sieges[k]`, couleurs renommées :
/// ce qu'il sait au début (`D_DEBUT`) et avant chaque carte (72 × `D_PAS`), et les cartes posées.
#[no_mangle]
pub unsafe extern "C" fn t_rejouer(n: usize, parties: *const u8, sieges: *const u8, couleurs: *const u8, debut: *mut u8, pas: *mut u8, cartes: *mut u8) {
    let (e, d, p, c) = (std::slice::from_raw_parts(parties, n * suite::D_PARTIE), P(debut), P(pas), P(cartes));
    let (s, q) = (std::slice::from_raw_parts(sieges, n), std::slice::from_raw_parts(couleurs, 4 * n));
    par(n, 4, |k| {
        let (d, p, c) = (&d, &p, &c);
        let (d, p, c) = (d.t(k, suite::D_DEBUT), p.t(k, 72 * suite::D_PAS), c.t(k, 72));
        let g = suite::rejouer(&e[k * suite::D_PARTIE..(k + 1) * suite::D_PARTIE], q[4 * k..4 * k + 4].try_into().unwrap(), |g, i| {
            if i == 0 {
                suite::debut(g, s[k], d);
            }
            suite::pas(g, s[k], &mut p[i * suite::D_PAS..(i + 1) * suite::D_PAS]);
        });
        c.copy_from_slice(&g.ordre);
    });
}

#[no_mangle]
pub unsafe extern "C" fn t_suite(o: *const u8, n: usize) -> *mut suite::Suite {
    Box::into_raw(Box::new(suite::Suite::lire(std::slice::from_raw_parts(o, n))))
}

/// Notes de la prochaine carte à chaque instant (72 × 78), pour vérifier contre PyTorch.
#[no_mangle]
pub unsafe extern "C" fn t_suivre(s: *const suite::Suite, partie: *const u8, siege: u8, o: *mut f32) {
    (*s).suivre(std::slice::from_raw_parts(partie, suite::D_PARTIE), siege, std::slice::from_raw_parts_mut(o, 72 * 78));
}

/// `mondes` copies de chaque partie, mains cachées imaginées par l'oracle de la suite.
#[no_mangle]
pub unsafe extern "C" fn t_imaginer(t: *mut Tables, idx: *const i64, n: usize, s: *const suite::Suite, mondes: usize) -> *mut Tables {
    let t = &mut *t;
    let idx = std::slice::from_raw_parts(idx, n);
    let mut r: Vec<Vec<Jeu>> = vec![vec![]; n];
    let (jeux, rng, o, s) = (&t.jeux, P(t.rng.as_mut_ptr()), P(r.as_mut_ptr()), &*s);
    par(n, 1, |k| {
        let (rng, o) = (&rng, &o);
        let i = idx[k] as usize;
        o.t(k, 1)[0] = s.mondes(&jeux[i], mondes, &mut rng.t(i, 1)[0]);
    });
    let jeux: Vec<Jeu> = r.into_iter().flatten().collect();
    let rng = (0..jeux.len()).map(|k| Rng::new(k as u64)).collect();
    Box::into_raw(Box::new(Tables { jeux, rng }))
}

/// Pour chaque partie, 78 octets : la plus basse carte équivalente à chaque carte jouable.
#[no_mangle]
pub unsafe extern "C" fn t_equivalents(t: *const Tables, idx: *const i64, n: usize, o: *mut u8) {
    let jeux = &(*t).jeux;
    for k in 0..n {
        std::slice::from_raw_parts_mut(o.add(78 * k), 78).copy_from_slice(&crate::recherche::equivalents(&jeux[*idx.add(k) as usize]));
    }
}

/// Charge le bot FR2 (voir `exporter_fr2.py`) ; il reste en mémoire jusqu'à la fin.
#[no_mangle]
pub unsafe extern "C" fn t_fr2_lire(o: *const u8, n: usize) -> *mut crate::fr2::Fr2 {
    Box::into_raw(Box::new(crate::fr2::Fr2::lire(std::slice::from_raw_parts(o, n))))
}

/// Coups de FR2. `notes`, s'il n'est pas nul, reçoit 78 notes par partie (NaN si non jouable) en
/// phase de jeu, et à l'enchère les 4 marques puis les 4 chances de réussite.
#[no_mangle]
pub unsafe extern "C" fn t_fr2(t: *const Tables, idx: *const i64, n: usize, bot: *const crate::fr2::Fr2, actions: *mut i64, notes: *mut f32) {
    let (jeux, bot) = (&(*t).jeux, &*bot);
    let idx = std::slice::from_raw_parts(idx, n);
    let (o, s) = (P(actions), P(notes));
    par(n, 4, |k| {
        let (o, s) = (&o, &s);
        let g = &jeux[idx[k] as usize];
        o.t(k, 1)[0] = bot.choisir(g) as i64;
        if !s.0.is_null() {
            let l = s.t(k, 78);
            l.fill(f32::NAN);
            if g.phase == Phase::Jeu {
                bot.noter(g).iter().for_each(|x| l[x.carte as usize] = x.total());
            } else if g.phase == Phase::Encheres {
                let (m, p) = bot.prevoir(g.main[g.tour as usize], ((g.tour + 3 - g.donneur) % 4) as usize);
                l[..4].copy_from_slice(&m);
                l[4..8].copy_from_slice(&p);
            }
        }
    });
}

/// Charge le Champion R3 (voir `exporter_champion.py`) ; il reste en mémoire jusqu'à la fin.
#[no_mangle]
pub unsafe extern "C" fn t_champion_lire(o: *const u8, n: usize) -> *mut crate::champion::Champion {
    Box::into_raw(Box::new(crate::champion::Champion::lire(std::slice::from_raw_parts(o, n))))
}

/// Avis du Champion R3 en phase de jeu : 78 probabilités par partie, en moyenne sur `mondes`
/// répartitions imaginées, ou cartes ouvertes si `mondes` vaut 0. `entrees`, s'il n'est pas nul,
/// reçoit ses 1 085 entrées cartes ouvertes.
#[no_mangle]
pub unsafe extern "C" fn t_champion(t: *mut Tables, idx: *const i64, n: usize, bot: *const crate::champion::Champion, mondes: usize, o: *mut f32, entrees: *mut f32) {
    let t = &mut *t;
    let idx = std::slice::from_raw_parts(idx, n);
    let mut rngs: Vec<Rng> = idx.iter().map(|&i| Rng::new(t.rng[i as usize].suivant())).collect();
    let (jeux, bot, o, e, r) = (&t.jeux, &*bot, P(o), P(entrees), P(rngs.as_mut_ptr()));
    par(n, 4, |k| {
        let (o, e, r) = (&o, &e, &r);
        let g = &jeux[idx[k] as usize];
        let p = if mondes == 0 { bot.ouvert(g) } else { bot.politique(g, mondes, &mut r.t(k, 1)[0]) };
        o.t(k, 78).copy_from_slice(&p[..78]);
        if !e.0.is_null() {
            crate::champion::entrees(g, e.t(k, crate::champion::D_ENTREE));
        }
    });
}
