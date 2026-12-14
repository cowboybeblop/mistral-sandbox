# Données des contrats à terme : positions ouvertes, ratios long/short, prime — phase 1 (sélection 2022-2023)

Protocole figé avant le premier lancement : `DERIVES_PROTOCOLE.md`. Script : `study/derives.js`. Données : `DONNEES_DERIVES.md`. Top 30, 2022-2023, 38 cryptos. Mesures **orientées dans le sens du trade** sauf mention. Chaque mesure est lue dans les deux sens : un écart négatif signifie que le tiers haut fait **moins bien** (on prendrait alors la mesure à l’envers).

Contexte 1 : 34415 bougies 4h au hasard ; coût médian d’un aller-retour : 0.10 ATR 4h. Contexte 2 : 248 trades de la cassure 4h du bot et 152 trades de la 1h.

## En bref

- **Aucune mesure ne ressort** au critère fixé d'avance, dans aucun des deux contextes. La phase 2 n'est pas lancée, et la validation 2024-2025 ainsi que le test final restent intacts.
- **Le plus proche, dans le contexte « n'importe quand » : la variation sur 24 h du ratio long/short de tous les comptes, lue à l'envers.** Quand la foule s'est déplacée vers le sens du trade dans les dernières 24 h, le prix fait moins bien sur les 2,7 jours suivants (−0,11 ATR) que quand elle s'est déplacée contre lui (+0,12 ATR). L'écart vaut −0,23 ATR, avec le même signe en 2022 et 2023 et pour les achats comme pour les ventes. Seul le t hebdo (−2,9) manque le seuil de 3. C'est un effet **à contre-courant de la foule**, mais petit : le côté favorable ne gagne qu'environ +0,04 ATR par trade une fois les frais payés (0,08 ATR).
- **Aux signaux du bot 4h, la foule va dans le même sens que pour le financement (F3)**, mais il y a trop peu de trades pour conclure (environ 80 par tiers sur 2 ans) :
  - quand la prime perpétuel/spot est anormalement haute dans le sens du trade, les cassures font +0,07 R, contre +1,10 R quand elle est basse (t mensuel −1,6, même signe chaque année et dans les deux sens) ;
  - idem avec le niveau de la prime (+0,08 R contre +0,84 R) et le financement (+0,10 R contre +0,60 R).
  Ce sont trois façons de mesurer la même chose : **la foule déjà placée du côté du trade**.
- **Pour la 1h**, il y a trop peu de trades (152) pour former des tiers. **Les ratios des gros traders** ne couvrent que 59 % des cas sur 2022-2023.
- **Limite principale** : ces données ne commencent qu'en décembre 2021. La sélection ne couvre donc que 2 ans, alors qu'il avait fallu environ 7 ans de trades pour voir l'effet du financement sur le bot.

| Mesure | Couverture | **Contexte 1** : écart +16 (ATR) | t hebdo | 2022 · 2023 | achats · ventes | écart +64 (info) | **Bot 4h** : écart (R) | t mensuel | 2022 · 2023 | achats · ventes | **Bot 1h** : écart (R) | t mensuel | 2022 · 2023 | achats · ventes | Ressort ? |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Positions ouvertes : variation 24 h (%) *(non orientée)* | 99 % | +0.06 | +2.1 | + · + | − · + | +0.13 | +0.26 | -1.2 | + · − | − · − | — | — | — | — | non |
| Positions ouvertes : variation 7 jours (%) *(non orientée)* | 99 % | +0.01 | -0.0 | − · + | − · + | -0.05 | +0.29 | +1.0 | + · − | − · + | — | — | — | — | non |
| Positions ouvertes : écart à la moyenne 30 j (z) *(non orientée)* | 99 % | +0.01 | +0.1 | + · + | − · + | -0.05 | +0.82 | +1.5 | + · + | + · + | — | — | — | — | non |
| Positions ouvertes × sens du prix (24 h) | 99 % | +0.13 | +1.4 | + · + | + · + | +0.01 | +0.26 | -1.2 | + · − | − · − | — | — | — | — | non |
| Gros traders : ratio long/short des comptes (log) | 59 % | -0.03 | +0.8 | − · + | + · + | +0.65 | — | — | — | — | — | — | — | — | non |
| Gros traders : ratio long/short des positions (log) | 59 % | +0.17 | -0.1 | − · + | + · + | +0.69 | — | — | — | — | — | — | — | — | non |
| Tous les comptes : ratio long/short (log) | 97 % | -0.24 | -0.0 | − · + | − · − | -0.28 | +0.73 | +0.8 | + · + | ? · ? | — | — | — | — | non |
| Tous les comptes : variation 24 h du ratio | 97 % | -0.23 | -2.9 | − · − | − · − | -0.51 | -0.26 | +1.1 | − · + | − · + | — | — | — | — | non |
| Preneurs : volume acheteur / vendeur, 4 h (log) | 83 % | +0.01 | +0.2 | + · − | + · + | +0.03 | -0.66 | -0.3 | − · + | − · + | — | — | — | — | non |
| Prime perpétuel / indice, 8 h | 100 % | +0.18 | +0.2 | + · + | + · + | +0.27 | -0.76 | -0.4 | − · − | − · + | — | — | — | — | non |
| Prime : écart à la moyenne 30 j (z) | 99 % | +0.08 | -0.2 | − · + | + · + | +0.39 | -1.03 | -1.6 | − · − | − · − | — | — | — | — | non |
| Financement − 0,01 % | 99 % | +0.01 | +0.4 | + · − | − · − | -0.06 | -0.49 | -0.6 | − · − | − · + | — | — | — | — | non |