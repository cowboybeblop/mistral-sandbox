//! Inférence des réseaux entraînés sous PyTorch (mêmes calculs que `reseau.py`).
//!
//! Format du fichier : 4 entiers u32 (dc, dg, blocs, sorte : 0 acteur, 1 critique, 2 devin, 3 V4), puis les tenseurs en
//! f16, dans l'ordre d'écriture de `exporter.py`. Les poids des couches linéaires y
//! sont rangés par entrée : une entrée nulle ne coûte rien, et les vues le sont à 90 %.

use crate::cartes::{a, famille, Iter};
use crate::jeu::{Jeu, Phase, A_POIGNEE, N_ACTIONS};
use crate::monde::{contraintes, Croyance};
use crate::vue::*;

pub(crate) struct Lin {
    pub(crate) w: Vec<f32>,
    pub(crate) b: Vec<f32>,
}
pub(crate) struct Norme {
    pub(crate) w: Vec<f32>,
    pub(crate) b: Vec<f32>,
}
pub(crate) struct Bloc {
    pub(crate) nc: Norme,
    pub(crate) ng: Norme,
    pub(crate) g1: Lin,
    pub(crate) g2: Lin,
    pub(crate) c1: Lin,
    pub(crate) c2: Lin,
}
pub struct Reseau {
    dc: usize,
    dg: usize,
    secret: bool,
    /// Codage et branchement de V4 : maximum des couleurs au lieu de leur somme.
    v4: bool,
    pub(crate) ec: Lin,
    pub(crate) eg: Lin,
    pub(crate) blocs: Vec<Bloc>,
    pub(crate) nc: Norme,
    pub(crate) ng: Norme,
    pub(crate) tetes: Vec<Lin>,
}

fn f16(h: u16) -> f32 {
    let (s, e, m) = ((h as u32 >> 15) << 31, (h >> 10) & 31, (h & 1023) as u32);
    if e == 0 {
        let v = m as f32 / 16_777_216.0;
        return if s != 0 { -v } else { v };
    }
    f32::from_bits(s | ((e as u32 + 112) << 23) | (m << 13))
}

pub(crate) struct Lecteur<'a>(pub(crate) &'a [u8]);
impl<'a> Lecteur<'a> {
    pub(crate) fn octets(&mut self, n: usize) -> &'a [u8] {
        let (a, b) = self.0.split_at(n);
        self.0 = b;
        a
    }
    /// Nombres et couche en f32 (fichier FR2).
    pub(crate) fn v32(&mut self, n: usize) -> Vec<f32> {
        self.octets(4 * n).chunks_exact(4).map(|x| f32::from_le_bytes(x.try_into().unwrap())).collect()
    }
    pub(crate) fn lin32(&mut self, i: usize, o: usize) -> Lin {
        Lin { w: self.v32(i * o), b: self.v32(o) }
    }
    pub(crate) fn u(&mut self) -> usize {
        let (a, b) = self.0.split_at(4);
        self.0 = b;
        u32::from_le_bytes(a.try_into().unwrap()) as usize
    }
    fn v(&mut self, n: usize) -> Vec<f32> {
        let (a, b) = self.0.split_at(2 * n);
        self.0 = b;
        a.chunks_exact(2).map(|x| f16(u16::from_le_bytes([x[0], x[1]]))).collect()
    }
    pub(crate) fn lin(&mut self, i: usize, o: usize) -> Lin {
        Lin { w: self.v(i * o), b: self.v(o) }
    }
    pub(crate) fn norme(&mut self, n: usize) -> Norme {
        Norme { w: self.v(n), b: self.v(n) }
    }
}

impl Lin {
    pub(crate) fn debut(&self, y: &mut [f32]) {
        y.copy_from_slice(&self.b);
    }
    /// y += x · W pour les entrées `x`, la première ayant le rang `d`.
    pub(crate) fn ajouter(&self, d: usize, x: &[f32], y: &mut [f32]) {
        let o = y.len();
        for (i, &v) in x.iter().enumerate() {
            if v != 0.0 {
                let l = &self.w[(d + i) * o..(d + i + 1) * o];
                for (a, b) in y.iter_mut().zip(l) {
                    *a += v * b;
                }
            }
        }
    }
    pub(crate) fn bits(&self, d: usize, x: &[u8], y: &mut [f32]) {
        let o = y.len();
        for (i, &v) in x.iter().enumerate() {
            if v != 0 {
                for (a, b) in y.iter_mut().zip(&self.w[(d + i) * o..(d + i + 1) * o]) {
                    *a += b;
                }
            }
        }
    }
}

impl Norme {
    pub(crate) fn appliquer(&self, x: &[f32], y: &mut [f32]) {
        let n = x.len() as f32;
        let m = x.iter().sum::<f32>() / n;
        let var = x.iter().map(|v| (v - m) * (v - m)).sum::<f32>() / n;
        let k = 1.0 / (var + 1e-5).sqrt();
        for i in 0..x.len() {
            y[i] = (x[i] - m) * k * self.w[i] + self.b[i];
        }
    }
}

fn relu(x: &mut [f32]) {
    for v in x {
        *v = v.max(0.0);
    }
}

impl Reseau {
    pub fn lire(o: &[u8]) -> Reseau {
        let mut l = Lecteur(o);
        let (dc, dg, nb, sorte) = (l.u(), l.u(), l.u(), l.u());
        let secret = sorte == 1;
        let (sc, sa) = if secret { (D_SECRET_COULEUR, D_SECRET_ATOUT) } else { (0, 0) };
        let ec = l.lin(D_COULEUR + sc, dc);
        let eg = l.lin(D_ATOUT + D_GENERAL + sa, dg);
        let blocs = (0..nb)
            .map(|_| Bloc {
                nc: l.norme(dc),
                ng: l.norme(dg),
                g1: l.lin(dg + dc, dg),
                g2: l.lin(dg, dg),
                c1: l.lin(dc + dg, dc),
                c2: l.lin(dc, dc),
            })
            .collect();
        let (nc, ng) = (l.norme(dc), l.norme(dg));
        let tetes = match sorte {
            0 | 3 => vec![l.lin(dc, 14), l.lin(dg, 29)],
            1 => vec![l.lin(dg + dc, 5)],
            _ => vec![l.lin(dc, 14 * 4), l.lin(dg, 22 * 4)],
        };
        assert!(l.0.is_empty(), "fichier de poids inattendu");
        Reseau { dc, dg, secret, v4: sorte == 3, ec, eg, blocs, nc, ng, tetes }
    }

    /// Jetons finals : quatre couleurs à la suite, puis le jeton général.
    fn tronc(&self, g: &Jeu) -> (Vec<f32>, Vec<f32>) {
        let (dc, dg) = (self.dc, self.dg);
        let mut v = vec![0u8; D_VUE];
        if self.v4 {
            vue_v4(g, &mut v);
        } else {
            vue(g, &mut v);
        }
        let mut s = vec![0u8; if self.secret { D_SECRET } else { 0 }];
        if self.secret {
            secret(g, &mut s);
        }
        let mut c = vec![0.0; 4 * dc];
        let mut t = vec![0.0; dg];
        for (k, y) in c.chunks_exact_mut(dc).enumerate() {
            self.ec.debut(y);
            self.ec.bits(0, &v[k * D_COULEUR..(k + 1) * D_COULEUR], y);
            if self.secret {
                self.ec.bits(D_COULEUR, &s[k * D_SECRET_COULEUR..(k + 1) * D_SECRET_COULEUR], y);
            }
        }
        self.eg.debut(&mut t);
        self.eg.bits(0, &v[4 * D_COULEUR..], &mut t);
        if self.secret {
            self.eg.bits(D_ATOUT + D_GENERAL, &s[4 * D_SECRET_COULEUR..], &mut t);
        }

        let (mut nc, mut ng) = (vec![0.0; 4 * dc], vec![0.0; dg]);
        let (mut h, mut y) = (vec![0.0; dg], vec![0.0; dg]);
        let (mut hc, mut yc) = (vec![0.0; dc], vec![0.0; dc]);
        let mut base = vec![0.0; dc];
        for b in &self.blocs {
            for k in 0..4 {
                b.nc.appliquer(&c[k * dc..(k + 1) * dc], &mut nc[k * dc..(k + 1) * dc]);
            }
            b.ng.appliquer(&t, &mut ng);
            let quatre = |i: usize| (0..4).map(move |k| k * dc + i);
            let somme: Vec<f32> = if self.v4 {
                (0..dc).map(|i| quatre(i).map(|j| nc[j]).fold(f32::MIN, f32::max)).collect()
            } else {
                (0..dc).map(|i| 0.5 * quatre(i).map(|j| nc[j]).sum::<f32>()).collect()
            };
            b.g1.debut(&mut h);
            b.g1.ajouter(0, &ng, &mut h);
            b.g1.ajouter(dg, &somme, &mut h);
            relu(&mut h);
            b.g2.debut(&mut y);
            b.g2.ajouter(0, &h, &mut y);
            t.iter_mut().zip(&y).for_each(|(a, b)| *a += b);
            b.ng.appliquer(&t, &mut ng);
            // La part du jeton général est commune aux quatre couleurs.
            b.c1.debut(&mut base);
            b.c1.ajouter(dc, &ng, &mut base);
            for k in 0..4 {
                hc.copy_from_slice(&base);
                b.c1.ajouter(0, &nc[k * dc..(k + 1) * dc], &mut hc);
                relu(&mut hc);
                b.c2.debut(&mut yc);
                b.c2.ajouter(0, &hc, &mut yc);
                c[k * dc..(k + 1) * dc].iter_mut().zip(&yc).for_each(|(a, b)| *a += b);
            }
        }
        for k in 0..4 {
            self.nc.appliquer(&c[k * dc..(k + 1) * dc], &mut nc[k * dc..(k + 1) * dc]);
        }
        self.ng.appliquer(&t, &mut ng);
        (nc, ng)
    }

    /// Acteur : probabilité de chaque action légale.
    pub fn politique(&self, g: &Jeu) -> [f32; N_ACTIONS] {
        // V4 n'a jamais appris les poignées : comme dans son moteur, il n'en annonce pas.
        if self.v4 && g.phase == Phase::Poignee {
            return std::array::from_fn(|i| (i == A_POIGNEE as usize) as u8 as f32);
        }
        let (c, t) = self.tronc(g);
        let mut o = [0.0f32; N_ACTIONS];
        for k in 0..4 {
            let y = &mut o[14 * k..14 * k + 14];
            self.tetes[0].debut(y);
            self.tetes[0].ajouter(0, &c[k * self.dc..(k + 1) * self.dc], y);
        }
        self.tetes[1].debut(&mut o[56..]);
        self.tetes[1].ajouter(0, &t, &mut o[56..]);
        let l = g.legales();
        let haut = (0..N_ACTIONS).filter(|i| (l >> i) & 1 != 0).map(|i| o[i]).fold(f32::MIN, f32::max);
        let mut z = 0.0;
        for (i, x) in o.iter_mut().enumerate() {
            *x = if (l >> i) & 1 != 0 { (*x - haut).exp() } else { 0.0 };
            z += *x;
        }
        o.iter_mut().for_each(|x| *x /= z);
        o
    }

    /// Devin : poids de chaque détenteur possible pour chaque carte cachée au joueur au trait.
    pub fn detenteurs(&self, g: &Jeu) -> Croyance {
        let (c, t) = self.tronc(g);
        let mut o = [0.0f32; 78 * 4];
        for k in 0..4 {
            let y = &mut o[56 * k..56 * (k + 1)];
            self.tetes[0].debut(y);
            self.tetes[0].ajouter(0, &c[k * self.dc..(k + 1) * self.dc], y);
        }
        self.tetes[1].debut(&mut o[56 * 4..]);
        self.tetes[1].ajouter(0, &t, &mut o[56 * 4..]);
        let j = g.tour as usize;
        let x = contraintes(g, g.tour);
        let mut b = [[0.0f32; 5]; 78];
        for c in Iter(x.inv) {
            let l = &o[4 * c as usize..4 * c as usize + 4];
            // Sorties : sièges relatifs 1, 2, 3, puis chien ou écart.
            let siege = |k: usize| if k == 3 { 4 } else { (j + 1 + k) % 4 };
            let permis = |k: usize| x.place[siege(k)] > 0 && a(x.perm[siege(k)], c);
            let haut = (0..4).filter(|&k| permis(k)).map(|k| l[k]).fold(f32::MIN, f32::max);
            let z: f32 = (0..4).filter(|&k| permis(k)).map(|k| (l[k] - haut).exp()).sum();
            for k in (0..4).filter(|&k| permis(k)) {
                b[c as usize][siege(k)] = (l[k] - haut).exp() / z;
            }
        }
        b
    }

    /// Critique : score attendu (en points) de chaque siège, toutes cartes connues.
    pub fn valeurs(&self, g: &Jeu) -> [f32; 4] {
        if g.fini() {
            return std::array::from_fn(|p| g.score(p as u8) as f32);
        }
        let (c, t) = self.tronc(g);
        let mut o = [0.0f32; 5];
        let somme: Vec<f32> = (0..self.dc).map(|i| 0.5 * (0..4).map(|k| c[k * self.dc + i]).sum::<f32>()).collect();
        self.tetes[0].debut(&mut o);
        self.tetes[0].ajouter(0, &t, &mut o);
        self.tetes[0].ajouter(self.dg, &somme, &mut o);
        let mut v = [0.0; 4];
        if g.preneur < 0 || g.phase == crate::jeu::Phase::Encheres {
            for k in 0..4 {
                v[(g.tour as usize + k) % 4] = 100.0 * o[1 + k];
            }
        } else {
            let s = 50.0 * o[0] * crate::jeu::MULT[g.contrat as usize] as f32;
            v = [-s; 4];
            v[g.preneur as usize] = 3.0 * s;
        }
        v
    }
}

/// Nom court d'une carte, pour les journaux.
pub fn nom(c: u8) -> String {
    match famille(c) {
        5 => "Excuse".into(),
        4 => format!("{}", c - 55),
        s => format!(
            "{}{}",
            match c % 14 {
                13 => "R".into(),
                12 => "D".into(),
                11 => "C".into(),
                10 => "V".into(),
                n => (n + 1).to_string(),
            },
            ["♠", "♥", "♦", "♣"][s as usize]
        ),
    }
}
