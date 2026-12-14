# À contre-courant du ratio long/short (repêchage annoncé) — validation 2024-2025

Protocole : `DERIVES_PROTOCOLE.md`, ajout (2) du 14/12/2026, figé avant tout jugement. Script : `study/derives_ls.js`. Achat quand le ratio long/short de tous les comptes a baissé de 6 % ou plus en 24 h (la foule est devenue plus vendeuse), vente dans le cas inverse ; stop 3 ATR ; sortie après 16 bougies 4h. Frais OKX. Unité R = 3 ATR.

## En bref

- **Échec.** Transformé en règle de trading (entrée au franchissement du seuil, stop 3 ATR, sortie après 2,7 jours), le signal « à contre-courant du ratio long/short » ne gagne rien :
  - **même sur 2022-2023**, d'où il vient : −0,02 R par trade (avant frais +0,02 R), sur 5 800 trades ;
  - **en validation 2024-2025** : 0,00 R par trade, portefeuille **−25 %** (pire baisse 26 %), 2025 négatif.
- **Pourquoi** : l'écart de la phase 1 (0,23 ATR entre les deux extrêmes) venait surtout du côté « foule dans le sens du trade », qui faisait **moins bien** (−0,11 ATR). Le côté qu'on voulait jouer ne gagnait qu'environ +0,12 ATR sur 2,7 jours, à peine plus que les frais (0,08 ATR). Une fois le stop ajouté et les entrées limitées au franchissement du seuil, il ne reste rien.
- **Le test final n'est pas lancé** ; 2026 et les n° 31-100 restent intacts pour ce signal.
- **Leçon** : un écart entre le tiers haut et le tiers bas peut venir d'un seul côté. Avant d'en faire une règle, il faut regarder la moyenne absolue, frais compris, du côté qu'on va trader.

| Ensemble | Trades | Gagnants | R net | R brut | t hebdo | Témoin au hasard | Achats | Ventes | Portefeuille | Pire baisse | MAR | R par année | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2022-2023, top 30 (information : la règle en vient) | 5800 | 46 % | **-0.02** | +0.02 | -1.2 | -0.04 | -0.01 | -0.03 | +34 % | 12 % | 1.26 | 2022 +0.02 · 2023 -0.05 | information |
| Validation 2024-2025, top 30 | 6732 | 48 % | **+0.00** | +0.03 | 0.3 | -0.03 | -0.00 | +0.01 | -25 % | 26 % | -0.52 | 2024 +0.02 · 2025 -0.01 | échoue |