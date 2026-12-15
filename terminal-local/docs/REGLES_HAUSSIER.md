# Gagner plus quand BTC est en tendance haussière

Protocole écrit le 15/12/2026, **avant** le lancement de `study/regles_haussier.js`.

## Question

Peut-on augmenter les gains pendant le cycle haussier de BTC (2023 → 2025) ?

Piège : en réglant des règles sur une période qu'on sait haussière, on trouve forcément quelque chose, qui ne servira pas ailleurs. Garde-fous :
- les règles ne s'activent que si BTC est en tendance haussière **détectée en direct**, jamais par une date. Définition, la même que dans docs/CORRELATION_REGIMES.md : BTC au-dessus de son EMA 200 en 4h, et plus de +5 % sur 30 jours ;
- les règles sont choisies sur le cycle 2023-2025, puis vérifiées sur l'autre cycle haussier (octobre 2020 → mi-novembre 2021), sur les marchés baissiers (2022 et 2026) et sur les cryptos n° 31-100 (2024 → septembre 2025).

## Règles testées (stratégies 4h et 1h du bot)

- H1 : pas de vente quand BTC est haussier.
- H2 : achats en haussier, risque × 1,5 (1,125 % au lieu de 0,75 %).
- H3 : achats en haussier, durée maximale × 2.
- H4 : achats en haussier, sans la règle de première cassure.
- H5 : achats en haussier, sans l'anti-épuisement.
- H6 : H1 + H2.

Frais OKX compris. Portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3.

## Critère, fixé d'avance

Une règle est retenue pour une stratégie seulement si :
1. son portefeuille est **meilleur** que le bot sur le cycle 2023-2025 (sélection) **et** sur le cycle 2020-2021 ;
2. il n'est pas moins bon de plus de 5 points sur 2022, sur 2026 et sur les n° 31-100 ;
3. sa pire baisse ne dépasse celle du bot de plus de 5 points sur aucune période.

S'il y en a plusieurs, on prend la meilleure sur la sélection. Les règles H2 et H6 augmentent le risque : un meilleur résultat avec une baisse plus forte s'explique en partie par cela, et on le dira.

## Résultats

Lancé le 15/12/2026 (37 secondes).

### 4h (65 × 2.9)

Chaque case : portefeuille (pire baisse) · trades · R moyen. Part des trades pris quand BTC est haussier (bot) : Sélection 54 %, Autre cycle haussier 2020-10 → 2021-11 69 %, Baissier 2022 13 %, Baissier 2026 37 %, n° 31-100 50 %.

| Règle | Sélection : cycle haussier 2023-01 → 2025-09 | Autre cycle haussier 2020-10 → 2021-11 | Baissier 2022 | Baissier 2026 | n° 31-100, 2024-01 → 2025-09 |
|---|---|---|---|---|---|
| H0. Bot actuel | +115 % (21 %) · 402 · +0.32 R | +25 % (13 %) · 226 · +0.08 R | +18 % (8 %) · 126 · +0.28 R | +65 % (7 %) · 138 · +0.58 R | +4 % (17 %) · 629 · -0.11 R |
| H1. Pas de vente quand BTC est haussier | +148 % (18 %) · 359 · +0.43 R | +31 % (10 %) · 202 · +0.13 R | +16 % (9 %) · 124 · +0.26 R | +57 % (8 %) · 130 · +0.57 R | +9 % (16 %) · 550 · -0.06 R |
| H2. Achats en haussier : risque × 1,5 | +170 % (26 %) · 402 · +0.32 R | +33 % (16 %) · 226 · +0.08 R | +12 % (12 %) · 126 · +0.28 R | +90 % (8 %) · 138 · +0.58 R | +10 % (18 %) · 629 · -0.11 R |
| H3. Achats en haussier : durée max × 2 | +150 % (24 %) · 402 · +0.40 R | +82 % (11 %) · 226 · +0.33 R | +17 % (8 %) · 126 · +0.28 R | +48 % (6 %) · 138 · +0.42 R | +2 % (21 %) · 629 · -0.07 R |
| H4. Achats en haussier : sans la règle de première cassure | +94 % (24 %) · 446 · +0.28 R | +52 % (11 %) · 265 · +0.16 R | +19 % (8 %) · 133 · +0.28 R | +63 % (6 %) · 149 · +0.55 R | -5 % (18 %) · 678 · -0.12 R |
| H5. Achats en haussier : sans l'anti-épuisement | +200 % (24 %) · 635 · +0.35 R | +54 % (13 %) · 345 · +0.18 R | +16 % (10 %) · 169 · +0.15 R | +64 % (8 %) · 203 · +0.53 R | -7 % (21 %) · 886 · -0.07 R |
| H6. H1 + H2 | +212 % (23 %) · 359 · +0.43 R | +39 % (16 %) · 202 · +0.13 R | +10 % (13 %) · 124 · +0.26 R | +80 % (9 %) · 130 · +0.57 R | +14 % (19 %) · 550 · -0.06 R |

### 1h (260 × 2.9)

Chaque case : portefeuille (pire baisse) · trades · R moyen. Part des trades pris quand BTC est haussier (bot) : Sélection 49 %, Autre cycle haussier 2020-10 → 2021-11 64 %, Baissier 2022 21 %, Baissier 2026 32 %, n° 31-100 41 %.

| Règle | Sélection : cycle haussier 2023-01 → 2025-09 | Autre cycle haussier 2020-10 → 2021-11 | Baissier 2022 | Baissier 2026 | n° 31-100, 2024-01 → 2025-09 |
|---|---|---|---|---|---|
| H0. Bot actuel | +55 % (17 %) · 243 · +0.32 R | +59 % (6 %) · 122 · +0.54 R | +75 % (6 %) · 76 · +1.13 R | +62 % (6 %) · 93 · +0.73 R | -6 % (26 %) · 391 · -0.00 R |
| H1. Pas de vente quand BTC est haussier | +72 % (15 %) · 220 · +0.42 R | +62 % (6 %) · 110 · +0.63 R | +71 % (6 %) · 73 · +1.13 R | +60 % (6 %) · 89 · +0.74 R | +8 % (19 %) · 340 · +0.09 R |
| H2. Achats en haussier : risque × 1,5 | +68 % (21 %) · 243 · +0.32 R | +86 % (8 %) · 122 · +0.54 R | +75 % (7 %) · 76 · +1.13 R | +87 % (7 %) · 93 · +0.73 R | -9 % (31 %) · 391 · -0.00 R |
| H3. Achats en haussier : durée max × 2 | +58 % (17 %) · 243 · +0.33 R | +87 % (8 %) · 122 · +0.76 R | +72 % (6 %) · 76 · +1.09 R | +52 % (6 %) · 93 · +0.62 R | +7 % (24 %) · 391 · +0.11 R |
| H4. Achats en haussier : sans la règle de première cassure | +47 % (20 %) · 314 · +0.24 R | +59 % (10 %) · 171 · +0.42 R | +70 % (6 %) · 80 · +1.02 R | +58 % (6 %) · 109 · +0.56 R | -4 % (27 %) · 447 · -0.01 R |
| H5. Achats en haussier : sans l'anti-épuisement | +100 % (22 %) · 474 · +0.36 R | +85 % (8 %) · 256 · +0.37 R | +74 % (8 %) · 122 · +0.61 R | +50 % (8 %) · 151 · +0.53 R | -11 % (31 %) · 657 · -0.03 R |
| H6. H1 + H2 | +87 % (19 %) · 220 · +0.42 R | +89 % (8 %) · 110 · +0.63 R | +71 % (8 %) · 73 · +1.13 R | +85 % (7 %) · 89 · +0.74 R | +4 % (26 %) · 340 · +0.09 R |

## Verdict

- **4h : aucune règle ne passe.** Toutes gagnent plus sur le cycle 2023-2025 (jusqu'à +212 % au lieu de +115 %), et la plupart aussi sur 2020-2021, mais elles perdent ailleurs : 2026 (H1 : +57 % au lieu de +65 % ; H3 : +48 %), 2022 (H2 : +12 % au lieu de +18 %) ou les n° 31-100 (H5 : −7 % au lieu de +4 %). La plus proche est H5 (achats en haussier sans l'anti-épuisement) : +200 % et +54 % sur les deux cycles haussiers, quasi identique en 2022 et 2026, mais −11 points sur les n° 31-100.
- **1h : trois règles passent.**
  - **H1, pas de vente quand BTC est haussier** : meilleure partout sauf de 2 à 4 points en 2022 et 2026, avec des baisses plus faibles. +72 % au lieu de +55 % (2023-2025), n° 31-100 +8 % au lieu de −6 %. C'est la même idée que la règle C1 (« sens du régime ») qui passait déjà sur la 1h (docs/CORRELATION_REGIMES.md).
  - **H2, achats en haussier à risque × 1,5** : passe, mais en prenant plus de risque (pire baisse jusqu'à 31 % sur les n° 31-100).
  - **H6 = H1 + H2, la meilleure sur la sélection** : +87 % au lieu de +55 % (2023-2025), +89 % au lieu de +59 % (2020-2021), +85 % au lieu de +62 % (2026), +4 % au lieu de −6 % (n° 31-100), −4 points en 2022 ; pires baisses de 2 points plus fortes au plus. Une partie du gain vient du risque plus élevé sur les achats en haussier.
- Comme toujours avec beaucoup d'essais (12 ici), une réussite peut venir du hasard ; H1 a l'avantage de confirmer une règle déjà trouvée par une autre étude.
