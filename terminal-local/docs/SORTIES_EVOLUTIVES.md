# Sorties évolutives : un TP et un SL qui bougent

Protocole écrit le 14/12/2026, **avant** le lancement de `study/sorties_evolutives.js`.

## Question

Le bot sort aujourd'hui de deux façons : un **stop fixe** posé à l'entrée (de l'autre côté de la bougie de cassure + 0,5 ATR en 4h, + 2 ATR en 1h), et une **sortie à la clôture qui repasse de l'autre côté de la moyenne des bandes**. Cette sortie est déjà un objectif qui bouge : la moyenne suit le prix. Le stop, lui, ne bouge jamais. Est-ce qu'un stop ou un objectif qui évolue pendant le trade ferait mieux ?

Déjà testé sur l'ancien système (docs/AUTOCRITIQUE_CASSURES.md) : point mort, stops suiveurs et encaissement partiel coupaient les gros gagnants, aucun ne faisait mieux. Ici on refait le test sur les deux stratégies actuelles du bot, avec toutes leurs règles.

## Règles

- Mêmes entrées que le bot (4h : 65 × 2,9, stop 0,5 ATR, 40 bougies max, première cassure 25 ; 1h : 260 × 2,9, stop 2 ATR, 160 bougies max, première cassure 100, volume ≥ 2×). Seule la sortie change.
- Variantes fixées d'avance :
  - A. base ;
  - B. stop au point mort dès +1 R ;
  - C. stop suiveur 3 ATR (depuis la meilleure clôture) dès +1,5 R ;
  - D. stop suiveur 2 ATR dès +1 R ;
  - E. stop qui suit la moyenne des bandes, touché en cours de bougie ;
  - F. moitié encaissée à +2 R, le reste comme la base ;
  - G. laisser courir : stop suiveur 3 ATR seul, sans sortie à la moyenne, durée max × 2 ;
  - H. sortie à la clôture d'une bougie d'épuisement (corps > 2,5 ATR dans le sens du trade).
- Dans une même bougie, le stop passe avant l'objectif : c'est le cas le plus défavorable. Le stop est mis à jour à la clôture, il ne sert qu'à partir de la bougie suivante.
- Frais OKX 0,1 % par côté + glissement (0,01 % top 10, 0,03 % n° 11-30, 0,05 % au-delà). Portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3, wallet saver 10 %.
- Périodes : 2020-2023, 2024-2025, 2026 (top 30), et n° 31-100 de 2024 à 2026.

## Critère, fixé d'avance

Une variante remplace la base seulement si elle fait **mieux en R par trade sur 2024-2025, 2026 et n° 31-100**, sans perdre plus de 0,05 R sur 2020-2023, **et** si son portefeuille n'est pas moins bon sur 2026 et n° 31-100. Sinon on garde la base. Avec 8 variantes et 2 stratégies, un gain de quelques centièmes de R peut être du hasard : on le dira.

## Résultats

Lancé le 14/12/2026 (37 secondes). Chaque case : R moyen par trade · trades gagnants · portefeuille (pire baisse). La base A redonne exactement les chiffres du bot (4h : +0,31 R et +168 % sur 2020-2023, comme dans docs/VOLUME_RETEST.md).

### 4h (65 × 2,9)

| Sortie | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| **A. Base** | +0.31 R · 35 % · +168 % (18 %) | +0.34 R · 38 % · +90 % (20 %) | +0.58 R · 45 % · +65 % (7 %) | -0.04 R · 33 % · +33 % (17 %) |
| B. Point mort dès +1 R | +0.19 R · 32 % · +86 % (21 %) | +0.33 R · 36 % · +97 % (15 %) | +0.50 R · 43 % · +57 % (7 %) | -0.06 R · 23 % · +21 % (17 %) |
| C. Suiveur 3 ATR dès +1,5 R | +0.15 R · 37 % · +61 % (22 %) | +0.27 R · 39 % · +68 % (18 %) | +0.50 R · 47 % · +52 % (7 %) | -0.03 R · 36 % · +24 % (18 %) |
| D. Suiveur 2 ATR dès +1 R | +0.09 R · 42 % · +29 % (19 %) | +0.19 R · 47 % · +45 % (13 %) | +0.40 R · 52 % · +43 % (7 %) | +0.06 R · 43 % · +59 % (15 %) |
| E. Stop sur la moyenne | +0.30 R · 33 % · +162 % (19 %) | +0.34 R · 36 % · +87 % (19 %) | +0.60 R · 45 % · +67 % (7 %) | -0.05 R · 32 % · +30 % (16 %) |
| F. Moitié à +2 R | +0.21 R · 41 % · +107 % (13 %) | +0.26 R · 43 % · +66 % (14 %) | +0.48 R · 51 % · +49 % (6 %) | +0.01 R · 40 % · +40 % (15 %) |
| G. Laisser courir (suiveur 3 ATR seul) | +0.11 R · 31 % · +44 % (24 %) | +0.24 R · 32 % · +70 % (14 %) | +0.49 R · 41 % · +52 % (8 %) | -0.06 R · 29 % · +16 % (17 %) |
| H. Sortie sur bougie d'épuisement | +0.28 R · 36 % · +156 % (17 %) | +0.24 R · 38 % · +54 % (17 %) | +0.57 R · 46 % · +61 % (6 %) | +0.05 R · 35 % · +42 % (16 %) |

### 1h (260 × 2,9)

| Sortie | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| **A. Base** | +0.55 R · 36 % · +231 % (16 %) | +0.24 R · 31 % · +27 % (17 %) | +0.73 R · 46 % · +62 % (6 %) | +0.07 R · 33 % · +24 % (26 %) |
| B. Point mort dès +1 R | +0.45 R · 34 % · +175 % (14 %) | +0.20 R · 30 % · +22 % (17 %) | +0.45 R · 40 % · +36 % (5 %) | +0.08 R · 24 % · +39 % (21 %) |
| C. Suiveur 3 ATR dès +1,5 R | +0.13 R · 47 % · +39 % (12 %) | +0.16 R · 42 % · +19 % (8 %) | +0.38 R · 56 % · +30 % (8 %) | +0.10 R · 41 % · +25 % (20 %) |
| D. Suiveur 2 ATR dès +1 R | +0.13 R · 54 % · +33 % (9 %) | +0.16 R · 49 % · +20 % (7 %) | +0.38 R · 65 % · +29 % (4 %) | +0.07 R · 49 % · +9 % (24 %) |
| E. Stop sur la moyenne | +0.57 R · 35 % · +243 % (16 %) | +0.24 R · 31 % · +28 % (16 %) | +0.73 R · 45 % · +62 % (6 %) | +0.07 R · 32 % · +21 % (27 %) |
| F. Moitié à +2 R | +0.39 R · 45 % · +142 % (13 %) | +0.16 R · 39 % · +17 % (11 %) | +0.59 R · 54 % · +49 % (6 %) | +0.05 R · 39 % · +8 % (19 %) |
| G. Laisser courir (suiveur 3 ATR seul) | -0.01 R · 36 % · -2 % (15 %) | +0.16 R · 38 % · +23 % (6 %) | +0.13 R · 38 % · +10 % (9 %) | +0.00 R · 34 % · -12 % (21 %) |
| H. Sortie sur bougie d'épuisement | +0.28 R · 41 % · +81 % (12 %) | +0.15 R · 35 % · +18 % (13 %) | +0.57 R · 53 % · +44 % (5 %) | +0.04 R · 36 % · -2 % (23 %) |

## Verdict

**Aucune variante ne remplit le critère, sur aucune des deux stratégies : on garde la base.**

- Les stops qui se resserrent (B, C, D) et l'encaissement partiel (F) font **gagner plus souvent** (jusqu'à 65 % de trades gagnants au lieu de 46 %), mais **gagner moins** : ils coupent les quelques gros gagnants qui font tout le résultat. En 1h, le stop suiveur divise le résultat 2020-2023 par quatre.
- Laisser courir sans sortie à la moyenne (G) est la pire variante : la moyenne des bandes est une bonne sortie.
- Le stop qui suit la moyenne (E) donne presque exactement la base : la sortie à la clôture sous la moyenne fait déjà ce travail.
- Seule exception : en 4h sur les n° 31-100, le suiveur 2 ATR (D) fait mieux (+0,06 R et +59 % au lieu de −0,04 R et +33 %), et la sortie sur épuisement (H) aussi. Mais ces deux variantes sont nettement moins bonnes sur le top 30 en 2024-2025 et en 2026. Le bot ne trade que le top 30 : sans intérêt pour lui.

Même conclusion que sur l'ancien système (docs/AUTOCRITIQUE_CASSURES.md) : le TP du bot est déjà évolutif (il suit la moyenne des bandes) et c'est le meilleur réglage testé ; un SL évolutif n'apporte rien.

## Complément : le 15 min

Protocole ajouté le 14/12/2026, **avant** le lancement de `TFS=15m node study/sorties_evolutives.js`.

- Mêmes 8 variantes, mêmes frais, même portefeuille, mêmes périodes (2026 : données 15 min du top 30 téléchargées à part).
- Entrées du bot 15 min expérimental : 130 × 2,9, stop 2 ATR, 81 bougies max, sans règle de première cassure, volume ≥ 2×. Les mesures en ATR (stop suiveur, épuisement) sont en ATR 15 min.
- Même critère que plus haut. Comme la base 15 min perd partout, on regarde aussi si une variante rend le 15 min **positif sur les quatre périodes** ; ce serait la seule raison de changer l'onglet.

### Résultats 15 min (130 × 2,9), lancé le 14/12/2026 (1 min 25)

La base redonne les chiffres de docs/VOLUME_RETEST.md (−0,04 R et +21 % sur 2020-2023).

| Sortie | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| **A. Base** | -0.04 R · 34 % · +21 % (48 %) | -0.02 R · 35 % · -51 % (52 %) | -0.09 R · 37 % · -37 % (51 %) | -0.08 R · 33 % · -77 % (77 %) |
| B. Point mort dès +1 R | -0.06 R · 33 % · -23 % (48 %) | -0.02 R · 34 % · -48 % (49 %) | -0.08 R · 35 % · -33 % (50 %) | -0.09 R · 26 % · -76 % (76 %) |
| C. Suiveur 3 ATR dès +1,5 R | -0.07 R · 39 % · -21 % (46 %) | -0.03 R · 39 % · -51 % (53 %) | -0.07 R · 41 % · -34 % (53 %) | -0.09 R · 38 % · -79 % (80 %) |
| D. Suiveur 2 ATR dès +1 R | -0.08 R · 45 % · -49 % (54 %) | -0.05 R · 45 % · -56 % (58 %) | -0.05 R · 47 % · -24 % (45 %) | -0.09 R · 44 % · -79 % (80 %) |
| E. Stop sur la moyenne | -0.05 R · 32 % · +24 % (47 %) | -0.02 R · 34 % · -52 % (53 %) | -0.09 R · 37 % · -37 % (51 %) | -0.08 R · 32 % · -77 % (77 %) |
| F. Moitié à +2 R | -0.05 R · 37 % · +11 % (42 %) | -0.03 R · 38 % · -45 % (48 %) | -0.09 R · 39 % · -36 % (49 %) | -0.10 R · 37 % · -74 % (74 %) |
| G. Laisser courir (suiveur 3 ATR seul) | -0.09 R · 31 % · -63 % (66 %) | -0.06 R · 32 % · -65 % (67 %) | -0.13 R · 30 % · -51 % (61 %) | -0.10 R · 31 % · -80 % (81 %) |
| H. Sortie sur bougie d'épuisement | -0.04 R · 37 % · +23 % (44 %) | -0.01 R · 37 % · -49 % (50 %) | -0.08 R · 40 % · -37 % (54 %) | -0.07 R · 36 % · -73 % (73 %) |

**Verdict 15 min : rien ne rend le 15 min gagnant ; l'onglet ne change pas.**

- Les 32 cases sont négatives en R. Aucune variante n'est positive sur une seule période.
- **H (sortie sur bougie d'épuisement) passe le critère à la lettre** : +0,01 R de mieux sur 2024-2025, 2026 et n° 31-100, égal sur 2020-2023, portefeuille égal en 2026 et un peu moins mauvais sur les n° 31-100. Mais un centième de R sur 8 variantes, c'est dans le bruit, et il reste perdant partout. Le protocole prévoyait de ne changer l'onglet que si une variante rendait le 15 min positif : ce n'est pas le cas.
- Comme en 4h et en 1h, les stops qui se resserrent font gagner plus souvent (jusqu'à 47 %) mais moins, et laisser courir est le pire.
- Le problème du 15 min n'est pas la sortie : ce sont les frais face à des mouvements trop petits (docs/M15_GRILLE.md).
