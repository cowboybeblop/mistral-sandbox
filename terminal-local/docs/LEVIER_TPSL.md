# Levier, taille des positions, stop et objectif : exploration

14/12/2026, `study/levier_tpsl.js`. **Exploration** sur toutes les périodes déjà vues : ce n'est pas un protocole de sélection, et rien n'est changé dans le bot sur cette base. Chaque case : R moyen par trade · portefeuille (pire baisse), frais OKX compris, réglages du bot sauf la ligne testée.

## Résultats bruts


### 4h (65 × 2.9, stop 0.5 ATR)
- levier utilisé 2026 : par position médiane ×0.17 (stop médian 4.6 %), toutes positions : moyenne ×0.29, maximum ×1.68 (plafond ×3)
- levier utilisé 2020-23 : par position médiane ×0.12 (stop médian 6.4 %), toutes positions : moyenne ×0.18, maximum ×1.91 (plafond ×3)
- levier utilisé 2024-25 : par position médiane ×0.13 (stop médian 5.7 %), toutes positions : moyenne ×0.20, maximum ×1.44 (plafond ×3)
- levier utilisé 31-100 : par position médiane ×0.12 (stop médian 6.4 %), toutes positions : moyenne ×0.25, maximum ×1.13 (plafond ×3)

| Taille (risque par trade · positions max · levier max) | 2026 | 2020-23 | 2024-25 | 31-100 |
|---|---|---|---|---|
| 0.5 % · 5 pos. · ×3 | +41 % (5 %) | +104 % (13 %) | +58 % (14 %) | +25 % (12 %) |
| 0.75 % · 5 pos. · ×3 | +65 % (7 %) | +168 % (18 %) | +90 % (20 %) | +33 % (17 %) |
| 1 % · 5 pos. · ×3 | +91 % (9 %) | +238 % (22 %) | +123 % (25 %) | +39 % (21 %) |
| 1.5 % · 5 pos. · ×3 | +147 % (13 %) | +399 % (28 %) | +190 % (35 %) | +42 % (30 %) |
| 2 % · 5 pos. · ×3 | +203 % (16 %) | +559 % (33 %) | +231 % (44 %) | +35 % (37 %) |
| 0.75 % · 3 pos. · ×3 | +49 % (5 %) | +134 % (18 %) | +98 % (13 %) | +3 % (16 %) |
| 0.75 % · 8 pos. · ×3 | +67 % (8 %) | +175 % (18 %) | +86 % (25 %) | +10 % (27 %) |
| 0.75 % · 10 pos. · ×3 | +71 % (8 %) | +187 % (17 %) | +84 % (26 %) | +2 % (30 %) |
| 1 % · 8 pos. · ×3 | +93 % (11 %) | +249 % (22 %) | +115 % (32 %) | +7 % (33 %) |
| 1 % · 8 pos. · ×5 | +93 % (11 %) | +244 % (22 %) | +115 % (32 %) | +7 % (33 %) |
| 1.5 % · 8 pos. · ×5 | +149 % (16 %) | +385 % (28 %) | +168 % (43 %) | -5 % (43 %) |

| Stop (ATR au-delà de la bougie) | 2026 | 2020-23 | 2024-25 | 31-100 |
|---|---|---|---|---|
| 0.25 | +0.49 R · +56 % (7 %) | +0.32 R · +164 % (18 %) | +0.39 R · +105 % (23 %) | -0.05 R · +40 % (17 %) |
| 0.5 (bot) | +0.58 R · +65 % (7 %) | +0.31 R · +168 % (18 %) | +0.34 R · +90 % (20 %) | -0.04 R · +33 % (17 %) |
| 1 | +0.45 R · +47 % (6 %) | +0.30 R · +187 % (17 %) | +0.31 R · +81 % (16 %) | -0.03 R · +25 % (16 %) |
| 1.5 | +0.41 R · +40 % (6 %) | +0.31 R · +177 % (14 %) | +0.29 R · +65 % (13 %) | +0.01 R · +24 % (12 %) |
| 2 | +0.35 R · +34 % (5 %) | +0.30 R · +159 % (13 %) | +0.27 R · +56 % (11 %) | +0.04 R · +30 % (11 %) |

| Objectif fixe en plus de la sortie à la moyenne | 2026 | 2020-23 | 2024-25 | 31-100 |
|---|---|---|---|---|
| aucun (bot) | +0.58 R · +65 % (7 %) | +0.31 R · +168 % (18 %) | +0.34 R · +90 % (20 %) | -0.04 R · +33 % (17 %) |
| 2 R | +0.39 R · +44 % (6 %) | +0.12 R · +36 % (14 %) | +0.18 R · +42 % (9 %) | +0.06 R · +43 % (18 %) |
| 3 R | +0.41 R · +41 % (7 %) | +0.15 R · +62 % (13 %) | +0.23 R · +47 % (16 %) | +0.11 R · +55 % (16 %) |
| 5 R | +0.49 R · +54 % (7 %) | +0.23 R · +101 % (17 %) | +0.27 R · +68 % (16 %) | +0.06 R · +43 % (16 %) |

### 1h (260 × 2.9, stop 2 ATR)
- levier utilisé 2026 : par position médiane ×0.16 (stop médian 4.8 %), toutes positions : moyenne ×0.22, maximum ×1.65 (plafond ×3)
- levier utilisé 2020-23 : par position médiane ×0.12 (stop médian 6.3 %), toutes positions : moyenne ×0.12, maximum ×1.41 (plafond ×3)
- levier utilisé 2024-25 : par position médiane ×0.13 (stop médian 5.8 %), toutes positions : moyenne ×0.13, maximum ×1.14 (plafond ×3)
- levier utilisé 31-100 : par position médiane ×0.12 (stop médian 6.3 %), toutes positions : moyenne ×0.21, maximum ×1.15 (plafond ×3)

| Taille (risque par trade · positions max · levier max) | 2026 | 2020-23 | 2024-25 | 31-100 |
|---|---|---|---|---|
| 0.5 % · 5 pos. · ×3 | +39 % (4 %) | +133 % (11 %) | +19 % (12 %) | +19 % (18 %) |
| 0.75 % · 5 pos. · ×3 | +62 % (6 %) | +231 % (16 %) | +27 % (17 %) | +24 % (26 %) |
| 1 % · 5 pos. · ×3 | +86 % (8 %) | +355 % (20 %) | +33 % (22 %) | +26 % (33 %) |
| 1.5 % · 5 pos. · ×3 | +142 % (12 %) | +694 % (28 %) | +43 % (31 %) | +22 % (45 %) |
| 2 % · 5 pos. · ×3 | +211 % (16 %) | +1200 % (34 %) | +49 % (38 %) | +10 % (55 %) |
| 0.75 % · 3 pos. · ×3 | +60 % (6 %) | +219 % (15 %) | +30 % (13 %) | +31 % (17 %) |
| 0.75 % · 8 pos. · ×3 | +59 % (7 %) | +222 % (16 %) | +27 % (19 %) | +23 % (31 %) |
| 0.75 % · 10 pos. · ×3 | +59 % (7 %) | +217 % (16 %) | +27 % (19 %) | +14 % (36 %) |
| 1 % · 8 pos. · ×3 | +82 % (9 %) | +337 % (20 %) | +33 % (24 %) | +23 % (39 %) |
| 1 % · 8 pos. · ×5 | +82 % (9 %) | +337 % (20 %) | +33 % (24 %) | +23 % (39 %) |
| 1.5 % · 8 pos. · ×5 | +134 % (13 %) | +647 % (28 %) | +42 % (33 %) | +13 % (52 %) |

| Stop (ATR au-delà de la bougie) | 2026 | 2020-23 | 2024-25 | 31-100 |
|---|---|---|---|---|
| 1 | +0.53 R · +40 % (10 %) | +0.62 R · +250 % (22 %) | +0.43 R · +53 % (14 %) | +0.09 R · +31 % (32 %) |
| 1.5 | +0.59 R · +48 % (8 %) | +0.57 R · +227 % (19 %) | +0.29 R · +33 % (14 %) | +0.06 R · +24 % (30 %) |
| 2 (bot) | +0.73 R · +62 % (6 %) | +0.55 R · +231 % (16 %) | +0.24 R · +27 % (17 %) | +0.07 R · +24 % (26 %) |
| 3 | +0.59 R · +47 % (6 %) | +0.48 R · +192 % (14 %) | +0.24 R · +32 % (13 %) | +0.09 R · +32 % (19 %) |

| Objectif fixe en plus de la sortie à la moyenne | 2026 | 2020-23 | 2024-25 | 31-100 |
|---|---|---|---|---|
| aucun (bot) | +0.73 R · +62 % (6 %) | +0.55 R · +231 % (16 %) | +0.24 R · +27 % (17 %) | +0.07 R · +24 % (26 %) |
| 2 R | +0.46 R · +38 % (7 %) | +0.23 R · +67 % (12 %) | +0.08 R · +8 % (11 %) | +0.04 R · -8 % (22 %) |
| 3 R | +0.58 R · +48 % (6 %) | +0.30 R · +93 % (13 %) | +0.16 R · +22 % (9 %) | +0.12 R · +21 % (21 %) |
| 5 R | +0.66 R · +55 % (6 %) | +0.31 R · +102 % (14 %) | +0.18 R · +23 % (10 %) | +0.13 R · +59 % (20 %) |

## Ce qu'on en retient

- **Le levier ×3 ne sert à rien aujourd'hui.** La taille d'une position vient du risque (0,75 % du capital) divisé par la distance du stop. Le stop médian est de 5 à 6 %, donc une position vaut environ 12 à 16 % du capital. Toutes positions ouvertes, l'exposition moyenne est de 0,12 à 0,25 fois le capital, et au maximum 1,1 à 1,9 fois. Le plafond ×3 n'est jamais atteint : passer à ×5 ne change rien.
- **Le vrai réglage, c'est le risque par trade.** Le résultat et la pire baisse montent ensemble, à peu près en proportion, jusqu'à 1 %. Au-delà, sur les n° 31-100, la baisse grimpe plus vite que le gain (4h à 2 % : +35 % pour 37 % de baisse ; 1h à 2 % : +10 % pour 55 %). C'est un choix de goût pour le risque, pas une amélioration de la stratégie.
- **5 positions, c'est bien.** 8 ou 10 n'apportent presque rien sur le top 30 et dégradent les n° 31-100. 3 positions dégradent la 4h sur les n° 31-100.
- **Stop 4h : 0,5 ATR (le bot) reste le bon choix.** C'est le meilleur en 2026. Les stops plus larges réduisent la baisse mais aussi le gain.
- **Stop 1h : 1 ATR au lieu de 2 ferait mieux sur 3 périodes sur 4** (2020-2023 +250 % contre +231 %, 2024-2025 +53 % contre +27 %, n° 31-100 +31 % contre +24 %), mais moins bien en 2026 (+40 % contre +62 %) et avec une baisse plus forte. À vérifier par un protocole avant tout changement.
- **Un objectif fixe (2, 3 ou 5 R) fait moins bien sur le top 30**, partout, et mieux seulement sur les n° 31-100, que le bot ne trade pas. Même conclusion que docs/SORTIES_EVOLUTIVES.md : la sortie à la moyenne laisse courir les gros gagnants, qui font tout le résultat.
- **Sur une plateforme**, le levier choisi ne change pas le gain ni la perte, qui sont fixés par la taille de la position et le stop. Il change seulement la marge bloquée et le prix de liquidation. Règle simple : garder la liquidation nettement au-delà du stop, par exemple un levier au plus égal à 1 / (2 × distance du stop). Avec un stop à 6 %, c'est ×8 au plus en marge isolée.
