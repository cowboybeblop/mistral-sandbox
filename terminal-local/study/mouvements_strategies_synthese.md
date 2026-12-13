<!-- selection -->
## En bref

- 4 règles tirées de la phase 1 (`MOUVEMENTS_1000.md`), avec 3 réglages voisins chacune (16 essais), figées dans `MOUVEMENTS_PROTOCOLE.md` avant ce lancement.
- **Premier jugement, critères d'origine : aucune règle retenue.** (Après correction d'un écart du code au protocole : le stop suiveur ne regardait que les bougies après l'entrée.)
- Deux critères étaient mal construits. Le **jumeau au hasard** regardait l'avenir : décalé avant le signal, il « attrapait » la bougie forte de R1. Le critère « positif sans les 5 % meilleurs » était aussi plus strict que pour le bot : la cassure de Bollinger elle-même fait −0,14 R sans ses 5 % meilleurs trades. Ces deux critères ont été corrigés et annoncés avant de rejuger (repêchage).
- **Repêchage : un seul réglage passe, R1 « bougie forte dans la tendance » avec le stop au bas de la bougie** : 390 trades, +0,19 R (t 2,9), jumeau au hasard +0,01 R, 7 semestres positifs sur 8, pire baisse 9 %, MAR 1,08. Il recoupe très peu la cassure de Bollinger (3 % de trades en commun).
- Les rejets d'extrême (R2) perdent nettement (−0,1 R, t −3). Les rebonds sur FVG / OB / Fibonacci dans la tendance (R4) ne font pas mieux que le hasard (+0,01 R sur 7 800 trades). Le rejet d'extrême dans la tendance (R3) est légèrement positif (+0,12 à +0,16 R), mais pas significatif.
- Suite : validation 2024-2025 de R1 avec stop au bas de la bougie, une seule fois (`MOUVEMENTS_VALIDATION.md`).
<!-- /selection -->

<!-- validation -->
## En bref

- **Échec.** R1 avec stop au bas de la bougie, retenu en sélection 2020-2023, fait **−0,04 R sur 183 trades** en 2024-2025 (2024 : −0,17 R, 2025 : +0,10 R). Le portefeuille finit à −2 % (pire baisse 16 %), contre +90 % pour la cassure de Bollinger du bot sur la même période.
- Les achats restent positifs (+0,30 R, 117 trades), mais les ventes s'effondrent (−0,63 R, 66 trades). En sélection, les ventes étaient les meilleures (+0,29 R). C'est le même renversement de régime que pour le momentum et la « fraîcheur ».
- D'après le protocole, on ne retouche pas la règle (pas de « R1 achats seulement » choisi sur ces données) et **on ne lance pas le test final** : 2026 et les cryptos n° 31-100 restent intacts pour une prochaine étude.
<!-- /validation -->

<!-- final -->
## En bref

- **Hypothèse jugée** : R1 en achats seulement, avec stop au bas de la bougie, pré-enregistrée (ajout 3 du protocole) après l'échec de la validation, où les achats étaient restés positifs. Elle est jugée une seule fois, sur des données jamais vues.
- **Échec sur les deux ensembles** : top 30 2026 : **−0,04 R** (77 trades, portefeuille 0 %, alors que la cassure de Bollinger fait +65 % sur la même période) ; cryptos n° 31-100 2024-2026 : **−0,01 R** (371 trades ; 2024 −0,23, 2025 −0,19, 2026 +0,24).
- Les +0,30 R des achats en validation n'étaient donc que du bruit ou un effet de période. On abandonne R1, sans retouche : l'étude des mouvements ne produit aucune stratégie.
<!-- /final -->
