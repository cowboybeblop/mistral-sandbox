# Étude des données des contrats à terme (positions ouvertes, ratios long/short, prime) — protocole (figé avant le premier lancement)

Écrit le 14 décembre 2026, avant tout calcul. Données : `DONNEES_DERIVES.md` (archives Binance, jamais utilisées). Méthode : skill `createur-strategie-crypto`. Idée directrice : ce sont des données **neuves**, et le seul résultat qui a tenu en 2026 vient de la même famille (le financement, `FINANCEMENT_FILTRE.md`). **Chaque mesure est regardée dans les deux sens** : une mesure qui fait nettement perdre est aussi intéressante qu'une qui fait gagner, puisqu'on peut la prendre à l'envers (en vérifiant qu'elle perd avant frais, `INVERSION.md`).

## Découpage du temps

- **Sélection : 2022-2023** (les metrics commencent en décembre 2021 pour la plupart des cryptos). Top 30 de chaque année.
- **Validation (une fois) : 2024-2025**, top 30.
- **Test final (une fois) : 2026 top 30 + cryptos n° 31-100 2024-2026.**

## Mesures (à la clôture de la bougie, aucune information future)

Une valeur des metrics « vaut » pour le quart d'heure qui la contient. À la clôture d'une bougie à l'instant T, on prend la dernière valeur dont le quart d'heure est terminé (au plus tard T). Pour la prime (bougies 1h), on prend la dernière bougie 1h close à T. Les mesures orientées sont multipliées par le sens s du trade envisagé (+1 achat, −1 vente).

| Clé | Mesure | Orientée |
|---|---|---|
| oi24 | variation des positions ouvertes sur 24 h (%) | non |
| oi7j | variation des positions ouvertes sur 7 jours (%) | non |
| oiZ | positions ouvertes : écart à leur moyenne sur 30 jours, en écarts-types | non |
| oiPrix | variation des positions ouvertes sur 24 h × signe de la variation du prix sur 24 h × s (achat : positif si prix et positions montent ensemble) | oui |
| topComptes | log du ratio long/short des comptes des gros traders | oui |
| topPositions | log du ratio long/short des positions des gros traders | oui |
| tousComptes | log du ratio long/short de tous les comptes | oui |
| tousComptes24 | variation sur 24 h de ce log | oui |
| preneurs | log du ratio volume acheteur / vendeur des preneurs, moyenne des 4 dernières heures | oui |
| prime | prime perpétuel / indice, moyenne des 8 dernières heures | oui |
| primeZ | prime : écart à sa moyenne sur 30 jours, en écarts-types | oui |
| financement | dernier taux de financement − 0,01 % (pour comparaison avec F3) | oui |

## Deux contextes, mesurés dans les deux sens

1. **N'importe quand (4h)** : bougies 4h tirées au hasard, dans les deux sens. Tiers haut contre tiers bas de la mesure ; **écart** = rendement dans le sens s à **+16 bougies 4h** (2,7 jours ; +64 publié pour information), en ATR ; t sur les écarts hebdomadaires.
2. **Aux signaux du bot** : trades de la cassure de Bollinger du bot, 4h et 1h (réglages de `live/config.json`, frais OKX). Tiers haut contre tiers bas de la mesure à l'entrée ; **écart** = différence de R moyen entre les deux tiers ; t sur les écarts mensuels.

**Une mesure ressort** si |t| ≥ 3 (contexte 1) ou |t| ≥ 2,5 (contexte 2), avec le même signe en 2022 et en 2023, et pour les achats comme pour les ventes. Il faut aussi |écart| ≥ coût d'un aller-retour + 0,1 ATR (contexte 1), ou ≥ 0,3 R (contexte 2). Environ 50 essais : on attend environ 0,1 faux positif au seuil de t du contexte 1 et environ 0,3 au contexte 2.

## Phase 2 (seulement pour les mesures qui ressortent)

- **Contexte 2 → taille de position du bot**, sur le modèle de F3 : risque de 1 % quand la mesure est dans le tiers favorable, de 0,5 % dans le tiers défavorable, de 0,75 % sinon ou sans donnée. Les tiers sont fixés sur 2022-2023. La règle est **retenue** si, en validation 2024-2025 puis au test final, le portefeuille fait un meilleur MAR que le bot avec une pire baisse au plus 2 points au-dessus.
- **Contexte 1 → règle autonome**, fixée dans un ajout daté avant son premier backtest, puis jugée comme dans `SCAN_SUITE_PROTOCOLE.md`.

Rapports : `DERIVES.md` (phase 1), puis `DERIVES_VALIDATION.md` et `DERIVES_FINAL.md`.

## Ajout du 14 décembre 2026 — règle F4 « risque selon la prime » (après la phase 1, avant tout jugement)

La phase 1 (`DERIVES.md`) n'a fait ressortir aucune mesure. À la demande, on teste quand même **une seule** hypothèse, choisie pour sa cohérence avec F3 (le financement, seule règle qui a tenu en 2026) : la prime perpétuel/spot mesure la même chose, la foule déjà placée.

- **Mesure** : primeZ orientée dans le sens du trade, à la clôture de la bougie signal (prime moyenne des 8 dernières heures, écart à sa moyenne sur 30 jours, en écarts-types).
- **Seuils figés** (tiers des trades 4h du bot, 2022-2023) : q1 = **0,212**, q2 = **0,809**.
- **Règle F4** : risque de **1 %** si primeZ ≤ 0,212 (prime basse, foule pas du côté du trade), de **0,5 %** si primeZ ≥ 0,809, de **0,75 %** sinon ou sans donnée. Mêmes signaux, même portefeuille (5 places, levier 3, wallet saver 10 %) que le bot.
- Appliquée à la **4h**. Appliquée aussi à la **1h** avec les mêmes seuils (la 1h n'avait pas assez de trades pour fixer les siens) ; c'est un essai annoncé.
- **Critère** (comme F3) : MAR meilleur que le bot, avec une pire baisse au plus 2 points au-dessus. Il est jugé **une fois en validation 2024-2025 (top 30)**, puis, si la règle passe, **une fois au test final** : 2026 top 30 et n° 31-100 2024-2026, chacun séparément. On publie aussi, pour comparaison, F3 (financement) sur les mêmes périodes, quand le financement est disponible.
- Pour information seulement : le résultat de F4 sur la sélection 2022-2023 (forcément favorable, puisque les seuils en viennent).

## Ajout du 14 décembre 2026 (2) — repêchage annoncé : « à contre-courant du ratio long/short » (règle autonome 4h, avant tout jugement)

En phase 1, la variation sur 24 h du ratio long/short de tous les comptes n'a manqué le critère que par le t (−2,9 au lieu de −3). Elle avait le même signe en 2022 et en 2023, dans les deux sens, avec un écart de 0,23 ATR. C'est un **repêchage** : la règle est choisie après avoir vu 2022-2023, et seules la validation et le test final la jugent.

- **Mesure** : d = ln(ratio long/short de tous les comptes à la clôture) − ln(ratio 24 h plus tôt). Valeurs connues au plus tard à la clôture.
- **Signal (à contre-courant)** : **achat** quand d ≤ −0,0584 (la foule est devenue plus vendeuse sur 24 h), **vente** quand d ≥ +0,0584 (plus acheteuse). Le seuil 0,0584 est la limite du tiers de la phase 1, figée. Il faut que la condition soit vraie à la clôture de la bougie 4h i et fausse à i − 1 (on entre au franchissement), avec un seul trade à la fois par crypto.
- **Trade** : entrée à la clôture de i, stop de protection à 3 ATR, sortie à la clôture de i + 16 (l'horizon mesuré, 2,7 jours). Frais OKX taker + glissement. Unité R = 3 ATR.
- **Portefeuille** : 10 000 $, risque 0,75 %, 5 positions, levier 3. Témoin : bougie au hasard, même crypto, même année, même sens, même stop et même sortie.
- **Pour information** : 2022-2023 (forcément favorable).
- **Validation (une fois) : 2024-2025, top 30** — R net > 0, chaque année ≥ 0, portefeuille positif avec pire baisse ≤ 30 %.
- **Test final (une fois, si la validation passe) : 2026 top 30 et n° 31-100 2024-2026** — R net > 0 et portefeuille positif sur chacun. Une règle qui passe devient au mieux un onglet expérimental du bot. Elle demande de lire le ratio long/short en direct (API des contrats à terme de Binance, à vérifier depuis GitHub).
