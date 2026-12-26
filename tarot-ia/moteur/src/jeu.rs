//! Règles du tarot à quatre joueurs (marque de la Fédération française de tarot).
//!
//! Choix assumés :
//! - une donne où tout le monde passe vaut 0 pour chacun ;
//! - le chelem n'est pas annonçable (prime de 200 s'il est réalisé) ;
//! - la poignée s'annonce au plus haut niveau possible, et l'on montre ses plus
//!   petits atouts en gardant cachés l'Excuse et le Petit quand c'est permis.

use crate::cartes::*;

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
#[repr(u8)]
pub enum Phase {
    Encheres = 0,
    Ecart = 1,
    Poignee = 2,
    Jeu = 3,
    Fin = 4,
}

/// Actions : 0..78 = carte (jouée ou écartée), 78..83 = enchère
/// (passe, petite, garde, garde sans, garde contre), 83 = pas de poignée, 84 = poignée.
pub const N_ACTIONS: usize = 85;
pub const A_ENCHERE: u8 = 78;
pub const A_POIGNEE: u8 = 83;
pub const PASSE: u8 = 0;
pub const PETITE: u8 = 1;
pub const GARDE: u8 = 2;
pub const GARDE_SANS: u8 = 3;
pub const GARDE_CONTRE: u8 = 4;
pub const MULT: [i32; 5] = [0, 1, 2, 4, 6];
/// Points à faire selon le nombre de bouts.
pub const CIBLE: [i32; 4] = [56, 51, 41, 36];
pub const PRIME_POIGNEE: [i32; 4] = [0, 20, 30, 40];
pub const TAILLE_POIGNEE: [u32; 4] = [0, 10, 13, 15];

#[derive(Clone)]
pub struct Jeu {
    pub main: [Ens; 4],
    pub chien: Ens,
    pub ecart: Ens,
    /// Cartes jouées par chacun, et celles qui ont servi à entamer.
    pub joue: [Ens; 4],
    pub entame: [Ens; 4],
    /// Atouts montrés lors d'une poignée.
    pub montre: [Ens; 4],
    /// Cartes ramassées : 0 = défense, 1 = attaque.
    pub pile: [Ens; 2],
    pub plis: [u8; 2],
    /// Demi-points dus à l'attaque par l'échange de l'Excuse.
    pub echange: i32,
    pub donneur: u8,
    pub phase: Phase,
    pub tour: u8,
    /// -1 tant que le joueur n'a pas parlé.
    pub encheres: [i8; 4],
    pub preneur: i8,
    pub contrat: u8,
    pub pli: [u8; 4],
    pub n_pli: u8,
    pub entameur: u8,
    pub no_pli: u8,
    /// Familles où le joueur est notoirement sec (bits 0..4 couleurs, 4 atout).
    pub coupe: [u8; 4],
    /// Plus haut atout que le joueur peut encore avoir (0..=21).
    pub atout_max: [u8; 4],
    pub poignee: [u8; 4],
    pub poignee_vue: u8,
    pub petit_bout: i8,
    /// Marque d'un défenseur vue de l'attaque : le preneur gagne 3 × `marque`.
    pub marque: i32,
    pub points_att: i32,
    pub bouts_att: u8,
    pub ordre: [u8; 72],
    pub n_ordre: u8,
}

impl Jeu {
    pub fn donner(rng: &mut Rng, donneur: u8) -> Jeu {
        let mut c: [u8; 78] = std::array::from_fn(|i| i as u8);
        loop {
            rng.melanger(&mut c);
            let mut main = [0u128; 4];
            for (i, m) in main.iter_mut().enumerate() {
                for &x in &c[i * 18..i * 18 + 18] {
                    *m |= bit(x);
                }
            }
            // Petit sec : le Petit seul atout, sans l'Excuse, annule la donne.
            if main.iter().any(|m| m & (ATOUTS | bit(EXCUSE)) == bit(PETIT)) {
                continue;
            }
            let mut chien = 0;
            for &x in &c[72..] {
                chien |= bit(x);
            }
            return Jeu::depuis(main, chien, donneur);
        }
    }

    pub fn depuis(main: [Ens; 4], chien: Ens, donneur: u8) -> Jeu {
        Jeu {
            main,
            chien,
            ecart: 0,
            joue: [0; 4],
            entame: [0; 4],
            montre: [0; 4],
            pile: [0; 2],
            plis: [0; 2],
            echange: 0,
            donneur,
            phase: Phase::Encheres,
            tour: (donneur + 1) % 4,
            encheres: [-1; 4],
            preneur: -1,
            contrat: 0,
            pli: [0; 4],
            n_pli: 0,
            entameur: (donneur + 1) % 4,
            no_pli: 0,
            coupe: [0; 4],
            atout_max: [21; 4],
            poignee: [0; 4],
            poignee_vue: 0,
            petit_bout: 0,
            marque: 0,
            points_att: 0,
            bouts_att: 0,
            ordre: [0; 72],
            n_ordre: 0,
        }
    }

    #[inline(always)]
    pub fn fini(&self) -> bool {
        self.phase == Phase::Fin
    }
    #[inline(always)]
    pub fn camp(&self, j: u8) -> usize {
        (j as i8 == self.preneur) as usize
    }
    /// Le chien a-t-il été retourné devant tout le monde ?
    #[inline(always)]
    pub fn chien_vu(&self) -> bool {
        self.phase != Phase::Encheres && (self.contrat == PETITE || self.contrat == GARDE)
    }
    /// Atouts mis à l'écart : le règlement oblige à les montrer.
    #[inline(always)]
    pub fn ecart_montre(&self) -> Ens {
        if self.chien_vu() {
            self.ecart & ATOUTS
        } else {
            0
        }
    }

    /// Position dans le pli de la carte maîtresse (l'Excuse ne l'est jamais).
    pub fn maitre(&self) -> Option<usize> {
        let mut m: Option<usize> = None;
        for i in 0..self.n_pli as usize {
            let c = self.pli[i];
            if c == EXCUSE {
                continue;
            }
            m = match m {
                None => Some(i),
                Some(k) if bat(c, self.pli[k]) => Some(i),
                x => x,
            };
        }
        m
    }

    /// Cartes jouables par le joueur au trait (phase de jeu).
    pub fn jouables(&self) -> Ens {
        let main = self.main[self.tour as usize];
        let mut demandee = 5u8;
        let mut haut = 0u8;
        for &c in &self.pli[..self.n_pli as usize] {
            let f = famille(c);
            if demandee == 5 {
                demandee = f;
            }
            if f == 4 && c > haut {
                haut = c;
            }
        }
        if demandee == 5 {
            return main; // entame, ou seule l'Excuse est sur la table
        }
        let excuse = main & bit(EXCUSE);
        if demandee < 4 {
            let suite = main & masque(demandee);
            if suite != 0 {
                return suite | excuse;
            }
        }
        let atouts = main & ATOUTS;
        if atouts == 0 {
            return main;
        }
        let dessus = if haut == 0 { atouts } else { atouts & !((bit(haut) << 1) - 1) };
        (if dessus != 0 { dessus } else { atouts }) | excuse
    }

    /// Cartes que le preneur peut mettre à l'écart.
    pub fn ecartables(&self) -> Ens {
        let main = self.main[self.tour as usize];
        let libres = main & !ROIS & !ATOUTS & !bit(EXCUSE);
        if libres != 0 {
            libres
        } else {
            main & ATOUTS & !BOUTS
        }
    }

    /// Masque des actions légales sur `N_ACTIONS` bits.
    pub fn legales(&self) -> u128 {
        match self.phase {
            Phase::Encheres => {
                let mut m = bit(A_ENCHERE);
                for e in self.contrat + 1..=4 {
                    m |= bit(A_ENCHERE + e);
                }
                m
            }
            Phase::Ecart => self.ecartables(),
            Phase::Poignee => bit(A_POIGNEE) | bit(A_POIGNEE + 1),
            Phase::Jeu => self.jouables(),
            Phase::Fin => 0,
        }
    }

    pub fn agir(&mut self, act: u8) {
        debug_assert!(a(self.legales(), act), "action {act} illégale");
        match self.phase {
            Phase::Encheres => self.encherir(act - A_ENCHERE),
            Phase::Ecart => {
                let p = self.tour as usize;
                self.main[p] &= !bit(act);
                self.ecart |= bit(act);
                if nb(self.ecart) == 6 {
                    self.commencer();
                }
            }
            Phase::Poignee => {
                let p = self.tour as usize;
                if act == A_POIGNEE + 1 {
                    self.montrer_poignee(p);
                }
                self.poignee_vue |= 1 << p;
                self.phase = Phase::Jeu;
            }
            Phase::Jeu => self.jouer(act),
            Phase::Fin => {}
        }
    }

    fn encherir(&mut self, e: u8) {
        let p = self.tour;
        self.encheres[p as usize] = e as i8;
        if e > 0 {
            self.contrat = e;
            self.preneur = p as i8;
        }
        if e == GARDE_CONTRE {
            for x in self.encheres.iter_mut() {
                *x = (*x).max(0);
            }
        }
        if p == self.donneur || e == GARDE_CONTRE {
            if self.preneur < 0 {
                self.phase = Phase::Fin;
                return;
            }
            self.prendre();
        } else {
            self.tour = (p + 1) % 4;
        }
    }

    /// Impose un preneur et un contrat (sert à l'entraînement).
    pub fn imposer(&mut self, preneur: u8, contrat: u8) {
        self.encheres = [0; 4];
        self.encheres[preneur as usize] = contrat as i8;
        self.preneur = preneur as i8;
        self.contrat = contrat;
        self.prendre();
    }

    fn prendre(&mut self) {
        let p = self.preneur as u8;
        if self.contrat == PETITE || self.contrat == GARDE {
            self.main[p as usize] |= self.chien;
            self.phase = Phase::Ecart;
            self.tour = p;
        } else {
            self.ecart = self.chien;
            self.commencer();
        }
    }

    fn commencer(&mut self) {
        let camp = (self.contrat != GARDE_CONTRE) as usize;
        self.pile[camp] |= self.ecart;
        self.tour = self.entameur;
        self.avant_jeu();
    }

    /// Passe par la phase « poignée » si le joueur au trait peut en annoncer une.
    fn avant_jeu(&mut self) {
        let p = self.tour as usize;
        let eligible = self.no_pli == 0
            && self.poignee_vue & (1 << p) == 0
            && nb(self.main[p] & (ATOUTS | bit(EXCUSE))) >= 10;
        self.phase = if eligible { Phase::Poignee } else { Phase::Jeu };
    }

    fn montrer_poignee(&mut self, p: usize) {
        let t = self.main[p] & (ATOUTS | bit(EXCUSE));
        let n = nb(t);
        let niveau = if n >= 15 {
            3
        } else if n >= 13 {
            2
        } else {
            1
        };
        let k = TAILLE_POIGNEE[niveau];
        // Montrer l'Excuse signifie ne pas avoir d'autre atout caché.
        let mut reste = if nb(t & ATOUTS) >= k { t & ATOUTS } else { t };
        if nb(reste & !bit(PETIT)) >= k {
            reste &= !bit(PETIT);
        }
        let mut m = 0;
        for c in Iter(reste).take(k as usize) {
            m |= bit(c);
        }
        self.poignee[p] = niveau as u8;
        self.montre[p] = m;
    }

    /// Pose une carte ; l'oracle de la suite l'appelle sans passer par les coups légaux.
    pub(crate) fn jouer(&mut self, c: u8) {
        let p = self.tour as usize;
        self.apprendre(c);
        if self.n_pli == 0 {
            self.entame[p] |= bit(c);
        }
        self.main[p] &= !bit(c);
        self.joue[p] |= bit(c);
        self.ordre[self.n_ordre as usize] = c;
        self.n_ordre += 1;
        self.pli[self.n_pli as usize] = c;
        self.n_pli += 1;
        if self.n_pli < 4 {
            self.tour = (self.tour + 1) % 4;
            self.avant_jeu();
        } else {
            self.ramasser();
        }
    }

    /// Ce que la carte `c`, posée par le joueur au trait, apprend à la table sur sa main.
    pub(crate) fn apprendre(&mut self, c: u8) {
        let p = self.tour as usize;
        let f = famille(c);
        let mut demandee = 5u8;
        let mut haut = 0u8;
        for &x in &self.pli[..self.n_pli as usize] {
            let g = famille(x);
            if demandee == 5 {
                demandee = g;
            }
            if g == 4 && x > haut {
                haut = x;
            }
        }
        if demandee != 5 && f != 5 {
            if f != demandee && demandee < 4 {
                self.coupe[p] |= 1 << demandee;
            }
            if f != demandee && f < 4 {
                self.coupe[p] |= 1 << 4;
                self.atout_max[p] = 0;
            }
            if f == 4 && haut > c {
                self.atout_max[p] = self.atout_max[p].min(haut - 55 - 1);
            }
        }
    }

    fn ramasser(&mut self) {
        let mut gagnant = (self.entameur + self.maitre().unwrap() as u8) % 4;
        let mut camp = self.camp(gagnant);
        let mut cartes = 0;
        let mut excuse: Option<u8> = None;
        for i in 0..4u8 {
            let c = self.pli[i as usize];
            if c == EXCUSE {
                excuse = Some((self.entameur + i) % 4);
            } else {
                cartes |= bit(c);
            }
        }
        if let Some(j) = excuse {
            let ce = self.camp(j);
            // L'échange se compte en demi-points crédités à l'attaque.
            let vers = |dest: usize| if dest == 1 { 1 } else { -1 };
            if self.no_pli < 17 {
                self.pile[ce] |= bit(EXCUSE);
                if camp != ce {
                    self.echange += vers(camp);
                }
            } else if self.plis[ce] == 17 {
                // Chelem : l'Excuse jouée en dernier remporte le pli.
                gagnant = j;
                camp = ce;
                self.pile[ce] |= bit(EXCUSE);
            } else {
                // Menée au bout, l'Excuse change de camp.
                self.pile[1 - ce] |= bit(EXCUSE);
                if camp == ce {
                    self.echange += vers(ce);
                }
            }
        }
        self.pile[camp] |= cartes;
        self.plis[camp] += 1;
        let signe = if camp == 1 { 1 } else { -1 };
        if cartes & bit(PETIT) != 0 {
            // Au bout : dernier pli, ou avant-dernier d'un chelem fini par l'Excuse.
            let excuse_au_bout = self.no_pli == 16
                && self.plis[camp] == 17
                && (0..4u8).any(|j| self.camp(j) == camp && self.main[j as usize] == bit(EXCUSE));
            if self.no_pli == 17 || excuse_au_bout {
                self.petit_bout = signe;
            }
        }
        self.no_pli += 1;
        self.n_pli = 0;
        self.entameur = gagnant;
        self.tour = gagnant;
        if self.no_pli == 18 {
            self.compter();
        }
    }

    fn compter(&mut self) {
        // Un camp qui n'a que l'Excuse n'a pas de carte à rendre : il la perd.
        for camp in 0..2 {
            if self.pile[camp] == bit(EXCUSE) {
                self.pile[camp] = 0;
                self.pile[1 - camp] |= bit(EXCUSE);
                self.echange = 0;
            }
        }
        let demi = demi_points_ens(self.pile[1]) + self.echange;
        debug_assert!(demi % 2 == 0);
        self.points_att = demi / 2;
        self.bouts_att = nb(self.pile[1] & BOUTS) as u8;
        self.marque = marque(
            self.contrat,
            self.points_att,
            self.bouts_att,
            self.petit_bout as i32,
            self.poignee.iter().map(|&n| PRIME_POIGNEE[n as usize]).sum(),
            if self.plis[1] == 18 {
                1
            } else if self.plis[0] == 18 {
                -1
            } else {
                0
            },
        );
        self.phase = Phase::Fin;
    }

    pub fn score(&self, j: u8) -> i32 {
        if self.preneur < 0 {
            0
        } else if j as i8 == self.preneur {
            3 * self.marque
        } else {
            -self.marque
        }
    }

    /// Cartes dont le joueur `j` ignore la place exacte.
    pub fn invisibles(&self, j: u8) -> Ens {
        let mut vues = self.main[j as usize];
        for p in 0..4 {
            vues |= self.joue[p] | self.montre[p];
        }
        if self.chien_vu() {
            vues |= self.chien | self.ecart_montre();
            if j as i8 == self.preneur {
                vues |= self.ecart;
            }
        }
        TOUTES & !vues
    }
}

/// Marque d'un défenseur, positive si l'attaque gagne.
pub fn marque(contrat: u8, points: i32, bouts: u8, petit: i32, poignees: i32, chelem: i32) -> i32 {
    let ecart = points - CIBLE[bouts as usize];
    let signe = if ecart >= 0 { 1 } else { -1 };
    (signe * (25 + ecart.abs()) + 10 * petit) * MULT[contrat as usize]
        + signe * poignees
        + 200 * chelem
}

/// `c`, jouée après `m`, prend-elle la main ?
#[inline(always)]
pub fn bat(c: u8, m: u8) -> bool {
    let (fc, fm) = (famille(c), famille(m));
    if fc == fm {
        c > m
    } else {
        fc == 4
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn atout(n: u8) -> u8 {
        55 + n
    }
    fn carte(s: u8, r: u8) -> u8 {
        s * 14 + r - 1
    }
    fn ens(v: &[u8]) -> Ens {
        v.iter().fold(0, |e, &c| e | bit(c))
    }

    #[test]
    fn total_des_points() {
        assert_eq!(demi_points_ens(TOUTES), 182);
        assert_eq!(nb(BOUTS | ROIS), 7);
    }

    #[test]
    fn exemples_de_marque() {
        // Garde gagnée de 9 avec le Petit au bout : (25 + 9 + 10) × 2.
        assert_eq!(marque(GARDE, 50, 2, 1, 0, 0), 88);
        // Petite chutée de 7 : −32 ; le Petit au bout de la défense aggrave.
        assert_eq!(marque(PETITE, 44, 1, 0, 0, 0), -32);
        assert_eq!(marque(PETITE, 44, 1, -1, 0, 0), -42);
        // Juste fait : contrat gagné.
        assert_eq!(marque(GARDE_SANS, 36, 3, 0, 0, 0), 100);
        // La poignée va au camp gagnant et n'est pas multipliée.
        assert_eq!(marque(GARDE, 40, 2, 0, 20, 0), -(26 * 2) - 20);
        assert_eq!(marque(GARDE, 87, 2, 0, 0, 1), (25 + 46) * 2 + 200);
    }

    fn position(main: Ens, pli: &[u8]) -> Jeu {
        let mut j = Jeu::depuis([main, 0, 0, 0], 0, 3);
        j.phase = Phase::Jeu;
        j.preneur = 0;
        j.contrat = GARDE;
        j.tour = 0;
        j.n_pli = pli.len() as u8;
        j.pli[..pli.len()].copy_from_slice(pli);
        j
    }

    #[test]
    fn obligations() {
        let m = ens(&[carte(0, 3), carte(0, 14), carte(1, 5), atout(4), atout(12), EXCUSE]);
        let ex = bit(EXCUSE);
        // Entame libre, y compris derrière une Excuse.
        assert_eq!(position(m, &[]).jouables(), m);
        assert_eq!(position(m & !ex, &[EXCUSE]).jouables(), m & !ex);
        // Fournir, sans obligation de monter à la couleur.
        assert_eq!(position(m, &[carte(0, 8)]).jouables(), ens(&[carte(0, 3), carte(0, 14)]) | ex);
        // Couper quand on n'a pas la couleur, en montant si l'on peut.
        assert_eq!(position(m, &[carte(2, 8)]).jouables(), ens(&[atout(4), atout(12)]) | ex);
        assert_eq!(position(m, &[carte(2, 8), atout(7)]).jouables(), ens(&[atout(12)]) | ex);
        // Pisser à l'atout quand on ne peut pas monter.
        assert_eq!(position(m, &[atout(18)]).jouables(), ens(&[atout(4), atout(12)]) | ex);
        // Après l'Excuse, c'est la carte suivante qui commande.
        assert_eq!(position(m, &[EXCUSE, carte(1, 9)]).jouables(), bit(carte(1, 5)) | ex);
        // Ni couleur ni atout : défausse libre.
        let sec = ens(&[carte(0, 3), carte(1, 5)]);
        assert_eq!(position(sec, &[carte(2, 8), atout(7)]).jouables(), sec);
    }

    #[test]
    fn ecart_legal() {
        // Rois et bouts interdits ; atouts seulement s'il n'y a plus rien d'autre.
        let m = ens(&[carte(0, 14), carte(0, 13), atout(1), atout(5), atout(21), EXCUSE]);
        let mut j = position(m, &[]);
        assert_eq!(j.ecartables(), bit(carte(0, 13)));
        j.main[0] &= !bit(carte(0, 13));
        assert_eq!(j.ecartables(), bit(atout(5)));
    }

    #[test]
    fn deductions() {
        let mut j = position(ens(&[atout(4), atout(2), carte(1, 5)]), &[carte(2, 8), atout(7)]);
        j.agir(atout(4));
        assert_eq!(j.coupe[0], 1 << 2);
        assert_eq!(j.atout_max[0], 6);
        let mut j = position(ens(&[carte(1, 5)]), &[carte(2, 8), atout(7)]);
        j.agir(carte(1, 5));
        assert_eq!(j.coupe[0], 1 << 2 | 1 << 4);
        assert_eq!(j.atout_max[0], 0);
    }

    /// Joue un dernier pli donné et rend la partie comptée.
    fn dernier_pli(cartes: [u8; 4], plis: [u8; 2], preneur: i8) -> Jeu {
        let mut j = Jeu::depuis(std::array::from_fn(|i| bit(cartes[i])), 0, 3);
        j.phase = Phase::Jeu;
        j.preneur = preneur;
        j.contrat = GARDE;
        j.no_pli = 17;
        j.plis = plis;
        j.tour = 0;
        j.entameur = 0;
        // Tout le reste du paquet est déjà ramassé par le camp qui a fait des plis.
        let reste = TOUTES & !ens(&cartes);
        if plis[1] == 17 {
            j.pile = [0, reste];
        } else {
            let bas = Iter(reste).take(4 * plis[0] as usize).fold(0, |e, c| e | bit(c));
            j.pile = [bas, reste & !bas];
        }
        for c in cartes {
            j.agir(c);
        }
        j
    }

    #[test]
    fn excuse_au_bout() {
        // Jouée au dernier pli par la défense : elle passe à l'attaque.
        let j = dernier_pli([carte(0, 5), EXCUSE, carte(0, 2), carte(0, 3)], [8, 9], 0);
        assert!(a(j.pile[1], EXCUSE));
        // Chelem de l'attaque fini par l'Excuse : elle fait le pli.
        let j = dernier_pli([EXCUSE, carte(0, 5), carte(0, 2), carte(0, 3)], [0, 17], 0);
        assert_eq!(j.plis, [0, 18]);
        assert_eq!(j.points_att, 91);
        assert_eq!(j.marque, (25 + 91 - 36) * 2 + 200);
        // Petit au bout.
        let j = dernier_pli([atout(1), carte(0, 5), carte(0, 2), carte(0, 3)], [8, 9], 0);
        assert_eq!(j.petit_bout, 1);
        let j = dernier_pli([atout(1), carte(0, 5), atout(9), carte(0, 3)], [8, 9], 0);
        assert_eq!(j.petit_bout, -1);
    }

    #[test]
    fn poignee_cachee() {
        // 11 atouts dont l'Excuse et le Petit : l'Excuse reste cachée, donc le Petit se voit.
        let mut m = bit(EXCUSE);
        for n in 1..=10 {
            m |= bit(atout(n));
        }
        let mut j = position(m, &[]);
        j.phase = Phase::Poignee;
        j.agir(A_POIGNEE + 1);
        assert_eq!(j.poignee[0], 1);
        assert_eq!(j.montre[0], m & ATOUTS);
        // Avec un atout de plus, le Petit peut rester caché.
        let mut j = position(m | bit(atout(15)), &[]);
        j.phase = Phase::Poignee;
        j.agir(A_POIGNEE + 1);
        assert!(!a(j.montre[0], PETIT) && !a(j.montre[0], EXCUSE));
        assert_eq!(nb(j.montre[0]), 10);
    }

    #[test]
    fn parties_au_hasard() {
        let mut rng = Rng::new(1);
        let mut prises = 0;
        for d in 0..20_000u32 {
            let mut j = Jeu::donner(&mut rng, (d % 4) as u8);
            if d % 2 == 0 {
                let (p, c) = (rng.sous(4) as u8, 1 + rng.sous(4) as u8);
                j.imposer(p, c);
            }
            let mut n = 0;
            while !j.fini() {
                let l = j.legales();
                assert!(l != 0);
                j.agir(rng.au_hasard(l));
                n += 1;
                assert!(n < 100);
                // Aucune carte perdue ni dédoublée.
                if j.phase == Phase::Jeu {
                    let mut tot = j.ecart;
                    let mut somme = nb(j.ecart);
                    for p in 0..4 {
                        tot |= j.main[p] | j.joue[p];
                        somme += nb(j.main[p]) + nb(j.joue[p]);
                    }
                    assert_eq!(tot, TOUTES);
                    assert_eq!(somme, 78);
                }
            }
            assert_eq!((0..4).map(|p| j.score(p)).sum::<i32>(), 0);
            if j.preneur >= 0 {
                prises += 1;
                assert_eq!(j.plis[0] + j.plis[1], 18);
                assert_eq!(j.pile[0] | j.pile[1], TOUTES);
                assert_eq!(j.pile[0] & j.pile[1], 0);
                let def = demi_points_ens(j.pile[0]) - j.echange;
                assert_eq!(def + 2 * j.points_att, 182);
            }
        }
        assert!(prises > 10_000);
    }
}
