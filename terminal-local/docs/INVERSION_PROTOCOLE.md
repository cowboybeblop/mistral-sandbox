# Pourquoi nos stratégies perdent, et lesquelles gagneraient à l'envers — protocole (figé avant le premier lancement)

Écrit le 13 décembre 2026, avant tout calcul. Demande : comprendre pourquoi le 15 min ne marche pas et, si une cause nette apparaît, trader dans le sens de cette corrélation ; faire de même pour nos tests les moins concluants. C'est ainsi qu'est née la cassure de Bollinger : on cherchait un retour à la moyenne, et c'est l'inverse qui marchait.

## Le point de méthode qui décide tout

Inverser une stratégie, c'est prendre **les mêmes trades dans l'autre sens** (mêmes instants d'entrée et de sortie, mêmes prix). Son résultat avant frais est l'opposé exact, mais **elle paie les mêmes frais**. Donc :

- résultat net de l'inverse = − (résultat avant frais) − frais ;
- une stratégie qui perd surtout à cause des frais (résultat avant frais proche de 0) perd **aussi** à l'envers ;
- seule une stratégie qui perd nettement **avant frais** peut gagner à l'envers.

On mesure donc pour chaque stratégie : R net, R avant frais (« brut »), frais en R. Unité R = distance du stop prévu de la stratégie d'origine.

## Stratégies examinées (sélection 2020-2023, top 30, mêmes réglages que dans leurs études)

| N° | Stratégie | Étude d'origine | Unité |
|---|---|---|---|
| S1 | Cassure de Bollinger 15 min, réglage du bot « 15m expérimental » (130 × 2,9, stop 2 ATR, volume ≥ 2×) | `M15_BOT_EXPERIMENTAL.md` | 15 min |
| S2 | Cassure de Bollinger 15 min la plus active de la grille (65 × 2,5, stop 0,5 ATR, volume libre) | `M15_BOT_EXPERIMENTAL.md` | 15 min |
| S3 | H1 — retournement avec Hull MA qui tourne | `SCAN_SUITE_SELECTION.md` | 15 min |
| S4 | Bougie forte (corps 3-6 ATR) **contre** la tendance 15 min et 4h, jouée dans son sens (stop à l'autre extrême, stop suiveur 20 bougies, 64 bougies max) | `M15_OBSERVATION.md` (moment 2 : −0,40 ATR à +64) | 15 min |
| S5 | ABCD en devenir, ordre limite en D | `M15_OBSERVATION.md` (moment 4b) | 15 min |
| S6 | Idem | idem | 1h |
| S7 | R2 — rejet d'extrême avec volume | `MOUVEMENTS_STRATEGIES.md` | 4h |

Précédents déjà publiés, non refaits ici : fausse cassure prise à l'envers (perd chaque année, `FAUSSE_CASSURE_INVERSE.md`), retournement quand le bot est stoppé (perd, `INVERSES_2_3.md`).

## Critère « candidate à l'inversion » (fixé d'avance, sur 2020-2023)

- R avant frais ≤ −(frais médians en R) − 0,1 R, c'est-à-dire que l'inverse pur gagnerait au moins 0,1 R net ;
- t hebdo du R avant frais ≤ −3 (sommes de R par semaine) ;
- R avant frais négatif chacune des 4 années.

## Ensuite, pour chaque candidate

L'inverse devient une vraie stratégie : mêmes entrées dans l'autre sens, **stop à la même distance de l'autre côté**, sortie au plus tard quand la stratégie d'origine serait sortie. Elle est jugée sur des données jamais vues pour cette idée : validation 2024-2025 (R net > 0, chaque année ≥ 0, portefeuille positif avec pire baisse ≤ 30 %), puis test final 2026 (top 30) et n° 31-100 2024-2026 (R net > 0 sur les deux). Exception signalée : pour S1, la période 2024-2026 du top 30 a déjà été vue (résultats nets) dans `M15_BOT_EXPERIMENTAL.md` ; une inverse de S1 serait donc jugée sur les seuls n° 31-100 2024-2026. Pour S2 à S7, 2024-2026 n'a jamais été regardé.

Rapport : `INVERSION.md` ; script : `study/inversion.js`.
