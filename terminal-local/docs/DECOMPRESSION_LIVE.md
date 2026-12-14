# Décompression avec entrée en direct pendant la bougie — sélection 2020-2023

Protocole figé avant le premier lancement : `DECOMPRESSION_LIVE_PROTOCOLE.md`. Script : `study/decompression_live.js`. Règle D-tendance (décompression après ≥ 20 bougies de compression, sens de l’EMA 200, laisser courir), simulée sur bougies 5 min. **Direct** = entrée dès que la bougie en cours remplit les conditions ; **clôture** = entrée à la clôture de la bougie signal (référence). Frais OKX.


## En bref

- **Entrer pendant la bougie ne change presque rien.** Le signal de décompression se déclenche en général dès les premières minutes de la bougie (en médiane 3 h 55 avant la clôture en 4h, 55 min en 1h), mais le résultat est le même qu'à la clôture : 4h +0,27 R contre +0,30 R ; 1h 0,00 contre 0,00 ; 15 min −0,16 contre −0,15.
- La version en direct 4h est retenue d'après les critères (+0,27 R, t hebdo 2,5, pire baisse 11 %). La 1h et la 15 min ne le sont pas.

## Sélection 2020-2023, top 30

| Version | Trades | Gagnants | R net | R brut | t hebdo | Avance médiane sur la clôture | Portefeuille | Pire baisse | MAR | R par année | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|
| direct 15m | 11789 | 28 % | **-0.16** | +0.03 | -6.1 | 10 min | -74 % | 74 % | -0.38 | 20 -0.12 · 21 -0.08 · 22 -0.16 · 23 -0.29 | non |
| clôture 15m | 11314 | 28 % | **-0.15** | +0.03 | -6.0 | — | -66 % | 68 % | -0.35 | 20 -0.10 · 21 -0.09 · 22 -0.15 · 23 -0.27 | référence |
| direct 1h | 3091 | 32 % | **+0.00** | +0.10 | 0.0 | 55 min | +3 % | 34 % | 0.02 | 20 -0.07 · 21 +0.11 · 22 -0.01 · 23 -0.03 | non |
| clôture 1h | 2935 | 33 % | **-0.00** | +0.09 | -0.0 | — | -12 % | 36 % | -0.09 | 20 -0.05 · 21 +0.11 · 22 -0.02 · 23 -0.04 | référence |
| direct 4h | 706 | 42 % | **+0.27** | +0.32 | 2.5 | 235 min | +100 % | 11 % | 1.76 | 20 -0.09 · 21 +0.39 · 22 +0.33 · 23 +0.37 | **retenue** |
| clôture 4h | 644 | 42 % | **+0.30** | +0.34 | 2.6 | — | +94 % | 11 % | 1.69 | 20 +0.01 · 21 +0.33 · 22 +0.29 · 23 +0.51 | référence |
