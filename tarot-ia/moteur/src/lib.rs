//! Moteur de tarot : règles, tirage des mains cachées, bots, réseaux et recherche.
pub mod bots;
pub mod cartes;
pub mod champion;
pub mod fr2;
pub mod jeu;
pub mod libre;
pub mod monde;
pub mod recherche;
pub mod reseau;
pub mod solveur;
pub mod suite;
#[cfg(not(target_arch = "wasm32"))]
pub mod table;
pub mod vue;
pub mod web;
