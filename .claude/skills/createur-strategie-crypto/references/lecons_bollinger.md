# Leçons du projet Bollinger (terminal-local, 2026)

Chiffres tirés des rapports de `terminal-local/docs/`. Chaque leçon dit ce qu'il faut faire différemment la prochaine fois.

## Ce qui a marché

- **Cassure de Bollinger large** : 65 × 2,9 en 4h (stop 0,5 ATR sous la bougie, sortie à la bande du milieu, 40 bougies max) et 260 × 2,9 en 1h (stop 2 ATR, volume ≥ 2×). Filtres utiles : dépassement de la bande 20 × 2 d'au moins 0,3 ATR, sens de l'EMA 200, pas de bougie d'épuisement (> 2,5 ATR, mèche > 30 %, volume > 4×), première cassure. 4h 2020-2025 : +361 %, pire baisse 18 %, 742 trades (frais OKX). Cassures sur les cryptos n° 31-100 : presque aucun avantage (+0,01 R) → l'avantage dépend de la liquidité.
- **Changer la taille plutôt que filtrer** : F3 (risque 1 % si le financement des perpétuels n'est pas du côté du trade, 0,5 % sinon) passe le test final 2026 en 4h (+72 % contre +65 %, même baisse). Sur 3 ans : +246 % contre +201 %, mais t = 1,1 seulement. → Le portefeuille (5 places, pire baisse) limite plus que le nombre de signaux.
- **Données nouvelles** (financement) : seules à tenir sur 2026 ; les effets tirés du prix seul s'usent ou s'inversent.

## Ce qui a échoué (et pourquoi c'est instructif)

| Idée | Résultat | Leçon |
|---|---|---|
| FVG, order blocks, Fibonacci (6 010 configurations, BTC/ETH) | 0 candidat hors échantillon ; placebo identique | La géométrie (taille, distance) explique le « rejet » ; toujours un placebo |
| 3 scénarios du mode projection | Cohérence identique à un placebo ; AUC 0,50-0,53 | Couvrir l'éventail des possibles « ressemble » toujours à la réalité |
| Entrée pendant la bougie (5/10/30 min) | Plus de gagnants mais encore plus de fausses cassures (−0,31 R) | Le gain vient de bougies qui deviennent « trop grandes », pas d'une meilleure entrée |
| 26 mesures pour trier gagnants / perdants | AUC 0,45-0,58 | Une galerie de 200 + 200 trades donne des idées, pas des preuves |
| Couper tôt (retour dans la bande, mèche, −0,5 R) | Pire | 60 % des gagnants repassent dans la bande ; asymétrie +2,8 R / −1 R |
| Filtre « fraîcheur » (≤ 5 % sur 7 jours) | Excellent 2020-2025 en 1h, échec sur n° 31-100 et 2026 | Un filtre qui améliore le R peut dégrader la pire baisse |
| Momentum entre cryptos | +2 250 % en 2020-2023, −71 % en 2024-2025 | Les régimes changent : exiger chaque année positive |
| Retest après bougie d'épuisement (1h) | Excellent avant 2026, s'effondre en 2026 | Idem |
| Étude de 1000 + 1000 mouvements (4h, top 30, 2020-2023) avec FVG, OB, Fibonacci, pivots, profil de volume, Ichimoku, chandeliers | Lifts 0,8-1,5 contre les faux départs ; meilleur indice : la mèche de rejet (AUC 0,64) ; test à l'aveugle 17/40 | Comparer aux faux départs (mêmes extrêmes sans mouvement), pas au hasard |
| Règles tirées des mouvements : bougie forte dans la tendance, rejet d'extrême, rebond sur FVG/OB/Fibo | Une seule retenue (bougie forte, stop au bas de la bougie : +0,19 R, t 2,9), puis −0,04 R en validation 2024-2025 (ventes −0,63 R) | Même renversement 2024 que le momentum ; les zones ne battent pas le hasard (+0,01 R sur 7 800 trades) |
| Mouvements en 15 min, tous les indicateurs + vagues du terminal (ABC, ABCD, harmoniques, WXY, impulsions, triangles), focus ABCD | Lifts 0,8-1,2 ; aucun motif ne paie les frais (0,37 ATR) ; ABCD en ordre limite en D −0,27 R, identique à un placebo où D est à une distance au hasard ; ABCD reconnu dans ~40 % des suites de 4 pivots (tolérance 10 %) | Le rapport AB = CD n'a rien de spécial ; les règles candidates échouent dès les contre-épreuves (t hebdo, placebo apparié) |
| Passage complet sur ~50 indicateurs du terminal (116 mesures, 15 min et 4h) | 2 mesures ressortent ; la seule utile (4h, rester près de l'extrémité de la dernière jambe = tendance) passe sélection et validation, puis s'évapore en 2026 (+0,06 R, égale à son témoin) | Les oscillateurs et indicateurs de volume sont redondants ; un « passage à la lettre » du test final ne suffit pas : regarder la tendance année par année et l'effet sur le portefeuille du bot |
| Données des contrats à terme (positions ouvertes, ratios long/short, prime), 2022-2023 | Aucune mesure ne ressort ; prime/financement cohérents avec F3 mais trop peu de trades ; repêchage du ratio long/short : −0,02 R même en sélection, −25 % en validation | Un écart entre tiers haut et tiers bas peut venir d'un seul côté : vérifier la moyenne absolue, frais compris, du côté qu'on tradera |
| Petits horizons (15m, 5m) | Toujours négatifs avec les frais | Viser 1h-4h minimum avec frais taker |

## Erreurs de méthode corrigées en route

- `opt.cost || 0.0005` → `opt.cost ?? 0.0005` : frais comptés deux fois quand on passait 0. Toujours tester un moteur avec frais nuls et une comptabilité indépendante.
- Trades à la même heure : +361 % ou +393 % selon l'ordre de tri (rang vs nom). Ordre fixé : heure d'entrée, rang de volume, nom. Un écart de quelques points entre deux variantes peut venir de là.
- Premier simulateur trop optimiste avec les stops suiveurs (absents pendant la 1re bougie) ; vérifié ensuite contre un rejeu en 1 minute.
- Un test final sur 11 mois ne tranche pas un écart de 5-10 points : sur 3 ans les scores t restent entre −0,2 et +1,5. Calculer avant l'effet minimum détectable (≈ 580 trades par groupe pour 0,15 R à t = 2 avec un écart-type de ~2,5 R).

- Étude des mouvements : le stop suiveur codé sur les seules bougies après l'entrée au lieu des « 10 dernières bougies » écrites au protocole → relire le code contre le texte du protocole avant de juger.
- Jumeau au hasard décalé de ±10-50 bougies : biaisé pour les signaux d'événement (il entre avant l'événement). Repêchage annoncé et daté, la validation restant intacte.

## Réglages du portefeuille de référence

10 000 $, risque 0,75 % par trade, 5 positions max, levier 3, wallet saver 10 % des gains, frais OKX 0,1 % par côté + glissement 0,01 % (top 10) / 0,03 % (11-30) / 0,05 % (au-delà). Mesures : rendement, pire baisse, MAR (rendement annualisé / pire baisse), semestres positifs, part de la meilleure crypto, résultat sans les 5 % meilleurs trades.
