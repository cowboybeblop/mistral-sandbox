//! Moteur de tarot : règles, tirage des mains cachées, bots et entrées des réseaux.
pub mod bots;
pub mod cartes;
pub mod jeu;
pub mod monde;
#[cfg(not(target_arch = "wasm32"))]
pub mod table;
pub mod vue;
