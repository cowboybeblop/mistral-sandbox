# TP parfait : le maximum théorique des 4 stratégies

17/12/2026, `study/tp_parfait.js`. Borne haute, **impossible en réalité** : chaque trade du bot sort au **meilleur prix atteint** après l'entrée, avant que le stop soit touché et au plus tard à la durée maximale de la stratégie. Le stop ne change pas. Un trade qui n'est jamais passé en gain (frais compris) finit comme celui du bot. Si la bougie qui touche le stop fait aussi un nouveau meilleur prix, il n'est pas compté.

Mêmes entrées que le bot, frais OKX au comptant, risque 0,75 % par trade pour les 4 stratégies (le site utilise 0,25 % pour la 1h expérimentale et le 15 min ; la 1h expérimentale est testée sans sa règle BTC, la 1h sans ses règles haussières). « Gains réinvestis » = le portefeuille du site (la mise grandit avec le capital) ; avec un TP parfait les chiffres deviennent astronomiques. « Mise fixe » = 75 $ de risque par trade, sans réinvestir : c'est la colonne à lire pour comparer.

| Stratégie | Période | Trades | Bot : R moyen · gains réinvestis · mise fixe | TP parfait : R moyen · gains réinvestis · mise fixe | Part du TP parfait captée par le bot | Trades jamais passés en gain (après frais) |
|---|---|---|---|---|---|---|
| 4h | 2020-2023 | 633 | +0.31 R · +168 % · **+130 %** (baisse 12 %) | +1.97 R · +88 422 % · **+794 %** (baisse 1 %) | 16 % | 8 % |
| 4h | 2024-2025 | 309 | +0.34 R · +90 % · **+81 %** (baisse 18 %) | +2.09 R · +2 957 % · **+397 %** (baisse 1 %) | 16 % | 6 % |
| 4h | 2026 | 138 | +0.58 R · +65 % · **+56 %** (baisse 6 %) | +2.38 R · +574 % · **+216 %** (baisse 1 %) | 24 % | 2 % |
| 4h | n° 31-100 | 988 | -0.04 R · +33 % · **+45 %** (baisse 17 %) | +1.72 R · +131 570 % · **+843 %** (baisse 1 %) | -3 % | 7 % |
| 1h | 2020-2023 | 348 | +0.55 R · +231 % · **+148 %** (baisse 12 %) | +2.29 R · +14 338 % · **+576 %** (baisse 1 %) | 24 % | 4 % |
| 1h | 2024-2025 | 181 | +0.24 R · +27 % · **+31 %** (baisse 16 %) | +2.06 R · +1 012 % · **+272 %** (baisse 1 %) | 11 % | 7 % |
| 1h | 2026 | 93 | +0.73 R · +62 % · **+53 %** (baisse 5 %) | +2.47 R · +359 % · **+169 %** (baisse 0 %) | 29 % | 1 % |
| 1h | n° 31-100 | 653 | +0.07 R · +24 % · **+38 %** (baisse 28 %) | +1.86 R · +45 823 % · **+716 %** (baisse 1 %) | 4 % | 7 % |
| 1h expérimentale | 2020-2023 | 2413 | +0.09 R · +101 % · **+126 %** (baisse 31 %) | +1.76 R · +600 587 millions de % · **+2 652 %** (baisse 2 %) | 5 % | 9 % |
| 1h expérimentale | 2024-2025 | 1469 | +0.00 R · -26 % · **-42 %** (baisse 51 %) | +1.59 R · +8 millions de % · **+1 335 %** (baisse 3 %) | 0 % | 10 % |
| 1h expérimentale | 2026 | 614 | -0.06 R · +1 % · **-6 %** (baisse 43 %) | +1.41 R · +14 457 % · **+576 %** (baisse 2 %) | -4 % | 15 % |
| 1h expérimentale | n° 31-100 | 4835 | +0.10 R · -18 % · **-51 %** (baisse 72 %) | +1.74 R · +349 625 743 millions de % · **+3 469 %** (baisse 1 %) | 6 % | 11 % |
| 15m expérimental | 2020-2023 | 4536 | -0.04 R · +21 % · **+43 %** (baisse 46 %) | +1.29 R · +21 498 462 569 millions de % · **+3 855 %** (baisse 1 %) | -3 % | 9 % |
| 15m expérimental | 2024-2025 | 2671 | -0.02 R · -51 % · **-63 %** (baisse 63 %) | +1.24 R · +1 219 millions de % · **+1 914 %** (baisse 2 %) | -1 % | 11 % |
| 15m expérimental | 2026 | 991 | -0.09 R · -37 % · **-45 %** (baisse 60 %) | +1.12 R · +64 308 % · **+744 %** (baisse 3 %) | -8 % | 12 % |
| 15m expérimental | n° 31-100 | 7357 | -0.08 R · -77 % · **-86 %** (baisse 86 %) | +1.22 R · +1 067 439 748 406 millions de % · **+4 362 %** (baisse 2 %) | -7 % | 12 % |

## Lecture

- **Avec un TP parfait, un trade vaut en moyenne +2 R en 4h et en 1h** (+1,1 à +1,8 R en 1h expérimentale et en 15 min), contre +0,3 à +0,7 R pour le bot. En mise fixe, la 4h ferait +216 % en 2026 au lieu de +56 %, la 1h +169 % au lieu de +53 %.
- **Le bot capte 11 à 29 % du maximum théorique en 4h et en 1h** sur le top 30. Ce n'est pas anormal : personne ne vend au plus haut, et la sortie lente à la moyenne rend une partie du gain pour garder les très gros mouvements.
- **Presque tous les trades passent en gain à un moment** : seulement 1 à 15 % ne dépassent jamais les frais. Le problème n'est donc pas l'entrée, c'est la sortie : beaucoup de trades montent puis redescendent jusqu'au stop ou à la moyenne.
- **Même la 1h expérimentale et le 15 min, perdants avec leur sortie actuelle, seraient très gagnants avec un TP parfait** : leurs cassures partent bien dans le bon sens, mais pas assez loin ni assez longtemps pour la sortie lente.
- Toutes les sorties réelles testées jusqu'ici (objectif fixe, stops suiveurs, TP suiveur, protections : docs/SORTIES_EVOLUTIVES.md, SORTIES_PROTECTION.md, TP_SUIVEUR.md, LEVIER_TPSL.md) restent loin de ce maximum : on ne sait pas d'avance quel trade va loin.
