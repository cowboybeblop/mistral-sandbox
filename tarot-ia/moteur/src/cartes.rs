//! Cartes, ensembles de cartes et hasard.
//!
//! Numérotation : 0..56 = couleurs (14 par couleur, du 1 au Roi),
//! 56..77 = atouts 1 à 21, 77 = Excuse.

pub type Ens = u128;

pub const N_CARTES: usize = 78;
pub const PETIT: u8 = 56;
pub const VINGT_ET_UN: u8 = 76;
pub const EXCUSE: u8 = 77;
pub const TOUTES: Ens = (1u128 << 78) - 1;
pub const COULEUR: Ens = (1u128 << 14) - 1;
/// Les 21 atouts numérotés, sans l'Excuse.
pub const ATOUTS: Ens = ((1u128 << 21) - 1) << 56;
pub const BOUTS: Ens = (1u128 << PETIT) | (1u128 << VINGT_ET_UN) | (1u128 << EXCUSE);
pub const ROIS: Ens = (1u128 << 13) | (1u128 << 27) | (1u128 << 41) | (1u128 << 55);

#[inline(always)]
pub fn bit(c: u8) -> Ens {
    1u128 << c
}
#[inline(always)]
pub fn a(e: Ens, c: u8) -> bool {
    (e >> c) & 1 != 0
}
#[inline(always)]
pub fn nb(e: Ens) -> u32 {
    e.count_ones()
}
/// Masque des 14 cartes de la couleur `s` (0..4), ou des 21 atouts si `s == 4`.
#[inline(always)]
pub fn masque(s: u8) -> Ens {
    if s < 4 {
        COULEUR << (14 * s as u32)
    } else {
        ATOUTS
    }
}
/// 0..4 pour une couleur, 4 pour un atout, 5 pour l'Excuse.
#[inline(always)]
pub fn famille(c: u8) -> u8 {
    if c < 56 {
        c / 14
    } else if c == EXCUSE {
        5
    } else {
        4
    }
}
/// Valeur en demi-points : le jeu entier en compte 182 (91 points).
#[inline(always)]
pub fn demi_points(c: u8) -> i32 {
    if c < 56 {
        match c % 14 {
            13 => 9,
            12 => 7,
            11 => 5,
            10 => 3,
            _ => 1,
        }
    } else if c == PETIT || c >= VINGT_ET_UN {
        9
    } else {
        1
    }
}
pub fn demi_points_ens(e: Ens) -> i32 {
    Iter(e).map(demi_points).sum()
}

/// Parcours des cartes d'un ensemble, dans l'ordre croissant.
pub struct Iter(pub Ens);
impl Iterator for Iter {
    type Item = u8;
    #[inline(always)]
    fn next(&mut self) -> Option<u8> {
        if self.0 == 0 {
            None
        } else {
            let c = self.0.trailing_zeros() as u8;
            self.0 &= self.0 - 1;
            Some(c)
        }
    }
}
#[inline(always)]
pub fn plus_basse(e: Ens) -> u8 {
    e.trailing_zeros() as u8
}
#[inline(always)]
pub fn plus_haute(e: Ens) -> u8 {
    127 - e.leading_zeros() as u8
}

/// Générateur xoshiro256++ initialisé par splitmix64.
#[derive(Clone)]
pub struct Rng([u64; 4]);
impl Rng {
    pub fn new(graine: u64) -> Rng {
        let mut x = graine;
        let mut s = [0u64; 4];
        for v in s.iter_mut() {
            x = x.wrapping_add(0x9E3779B97F4A7C15);
            let mut z = x;
            z = (z ^ (z >> 30)).wrapping_mul(0xBF58476D1CE4E5B9);
            z = (z ^ (z >> 27)).wrapping_mul(0x94D049BB133111EB);
            *v = z ^ (z >> 31);
        }
        Rng(s)
    }
    #[inline(always)]
    pub fn suivant(&mut self) -> u64 {
        let s = &mut self.0;
        let r = s[0].wrapping_add(s[3]).rotate_left(23).wrapping_add(s[0]);
        let t = s[1] << 17;
        s[2] ^= s[0];
        s[3] ^= s[1];
        s[1] ^= s[2];
        s[0] ^= s[3];
        s[2] ^= t;
        s[3] = s[3].rotate_left(45);
        r
    }
    /// Entier uniforme dans 0..n.
    #[inline(always)]
    pub fn sous(&mut self, n: u32) -> u32 {
        (((self.suivant() >> 32) * n as u64) >> 32) as u32
    }
    #[inline(always)]
    pub fn reel(&mut self) -> f32 {
        (self.suivant() >> 40) as f32 / (1u64 << 24) as f32
    }
    pub fn melanger<T>(&mut self, v: &mut [T]) {
        for i in (1..v.len()).rev() {
            let j = self.sous(i as u32 + 1) as usize;
            v.swap(i, j);
        }
    }
    pub fn au_hasard(&mut self, e: Ens) -> u8 {
        let k = self.sous(nb(e));
        Iter(e).nth(k as usize).unwrap()
    }
}
