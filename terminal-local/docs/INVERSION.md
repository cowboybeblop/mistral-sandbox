# Pourquoi nos stratégies perdent, et lesquelles gagneraient à l’envers — décomposition et sélection (2020-2023)

Protocole figé avant le premier lancement : `INVERSION_PROTOCOLE.md`. Script : `study/inversion.js`. **Brut** = résultat avant les frais OKX (pour S1 et S2, le moteur du bot compte déjà 0,02 % de glissement à l’entrée). **Frais** = aller-retour (0,1 % par côté au marché + glissement ; 0,08 % pour un ordre limite). Unité R = distance du stop de la stratégie d’origine. **Inverse pure** = mêmes trades dans l’autre sens = − brut − frais. **Inverse réelle** = mêmes entrées dans l’autre sens, stop à la même distance de l’autre côté, sortie au plus tard quand l’origine serait sortie.

## En bref

- **Aucune stratégie n'est candidate à l'inversion.** Toutes perdent **à cause des frais**, pas parce qu'elles se trompent de sens. Leur résultat avant frais est proche de zéro, et même un peu positif pour la plupart. Les inverser ferait perdre deux fois : l'avantage brut (dans le mauvais sens) et les frais.
- **Pourquoi le 15 min ne marche pas : les frais, rien d'autre.** La cassure de Bollinger 15 min du bot (S1) gagne **+0,09 R avant frais** (t hebdo 2,1, positif chacune des 4 années), et les frais coûtent **exactement 0,09 R**. Résultat : −0,01 R. Les autres stratégies 15 min sont dans le même cas : avant frais, +0,03 R (S2), +0,05 R (Hull MA, S3), +0,04 R (ABCD en ordre limite, S5, t 3,0), pour 0,18 à 0,39 R de frais. **Le sens est le bon ; c'est l'avantage qui est trop petit pour un aller-retour à 0,2 %.**
- **Le seul résultat négatif avant frais** est la bougie forte contre la tendance 15 min et 4h, jouée dans son sens (S4) : −0,10 R (t −2,0), mais pas chaque année (2022 +0,01). Son inverse pur ne ferait que −0,03 R après frais.
- **Les inverses réelles (avec leur propre stop) sont pires que les inverses pures** (−0,03 à −0,56 R). Le stop, placé de l'autre côté à la même distance, est souvent touché par le bruit normal du prix.
- **Anciennes études, même constat** (`STRATEGIE_15M.md`, frais de 0,05 % par côté, soit 10 points de base par aller-retour) : avant frais, les 8 stratégies 15 min font entre −2,9 et +3,8 points de base par trade (Bollinger continuation −2,4 ; TTM Squeeze −2,9 ; Donchian −0,6 ; momentum intrajournalier +0,4 ; RSI(2) +3,8…), contre environ 22 points de base pour un aller-retour chez OKX. Aucune ne s'inverse. Les inversions déjà testées ont aussi perdu : fausse cassure à l'envers (`FAUSSE_CASSURE_INVERSE.md`), retournement après un stop du bot (`INVERSES_2_3.md`).
- **Pourquoi Bollinger avait marché à l'envers, et pas celles-ci** : le retour à la moyenne ne perdait pas seulement les frais, il perdait nettement **avant** frais, parce que le prix continuait vraiment dans le sens de la cassure. Ici, aucun signal n'a d'avantage brut assez grand, dans un sens ou dans l'autre.
- **Ce qui pourrait sauver le 15 min, ce sont les frais, pas l'inversion.** Avec des frais d'environ 0,02 % par côté (ordres limites avec remises VIP), S1 garderait environ +0,07 R par trade. C'est encore à vérifier ; ce n'est pas l'offre standard d'OKX (0,08 % maker, 0,1 % taker).
- Note : pour S5 et S6, un ordre posé fin 2023 a été exécuté début 2024 (colonne « 24 », 1 trade) ; c'est sans effet sur les conclusions.

## Top 30, 2020-2023

| N° | Stratégie | Unité | Trades | R net | R brut | Frais (R, méd.) | t hebdo du brut | Brut par année | Sorties au stop | Inverse pure (R net) | Inverse réelle (R net) | Inverse réelle : t hebdo | Inverse réelle : portefeuille | Candidate ? |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| S1 | Bollinger 15 min du bot « 15m expérimental » (130 × 2,9, stop 2 ATR, volume ≥ 2×) | 15m | 3433 | -0.01 | **+0.09** | 0.09 | 2.1 | 20 +0.23 · 21 +0.03 · 22 +0.05 · 23 +0.06 | 42 % | -0.19 | **-0.15** | -6.2 | -80 %, baisse 80 % | non |
| S2 | Bollinger 15 min la plus active (65 × 2,5, stop 0,5 ATR) | 15m | 13313 | -0.19 | **+0.03** | 0.18 | 0.9 | 20 +0.00 · 21 +0.05 · 22 +0.08 · 23 -0.01 | 63 % | -0.25 | **-0.20** | -16.1 | -79 %, baisse 80 % | non |
| S3 | H1 — retournement avec Hull MA qui tourne | 15m | 125756 | -0.44 | **+0.05** | 0.39 | 1.6 | 20 +0.01 · 21 +0.07 · 22 +0.11 · 23 -0.00 | 97 % | -0.54 | **-0.56** | -41.2 | -96 %, baisse 96 % | non |
| S4 | Bougie forte contre la tendance 15 min et 4h, jouée dans son sens | 15m | 1593 | -0.23 | **-0.10** | 0.10 | -2.0 | 20 -0.10 · 21 -0.07 · 22 +0.01 · 23 -0.19 | 91 % | -0.03 | **-0.15** | -3.4 | -61 %, baisse 63 % | non |
| S5 | ABCD en devenir, ordre limite en D | 15m | 30735 | -0.18 | **+0.04** | 0.18 | 3.0 | 20 +0.03 · 21 +0.09 · 22 -0.01 · 23 +0.04 · 24 -1.00 | 66 % | -0.26 | **-0.48** | -33.1 | -93 %, baisse 93 % | non |
| S6 | ABCD en devenir, ordre limite en D | 1h | 7582 | -0.11 | **-0.01** | 0.08 | -0.3 | 20 -0.00 · 21 +0.01 · 22 -0.06 · 23 +0.02 · 24 -1.00 | 68 % | -0.09 | **-0.32** | -15.4 | -89 %, baisse 89 % | non |
| S7 | R2 — rejet d’extrême avec volume | 4h | 2445 | -0.10 | **-0.03** | 0.05 | -0.8 | 20 -0.08 · 21 -0.06 · 22 +0.08 · 23 -0.07 | 99 % | -0.03 | **-0.03** | -1.1 | -33 %, baisse 42 % | non |
