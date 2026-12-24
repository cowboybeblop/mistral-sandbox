//! Moteur de tarot : règles, tirage des mains cachées, bots, réseaux et recherche.
pub mod bots;
pub mod cartes;
pub mod jeu;
pub mod monde;
pub mod recherche;
pub mod reseau;
pub mod solveur;
#[cfg(not(target_arch = "wasm32"))]
pub mod table;
pub mod vue;
#[cfg(target_arch = "wasm32")]
pub mod web;
