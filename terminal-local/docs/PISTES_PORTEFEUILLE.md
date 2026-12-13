# Nouvelles pistes « portefeuille » : améliorer les trades du bot sans en ajouter

Protocole, variantes et critères figés dans l’en-tête de `study/pistes_portefeuille.js` avant le premier lancement. Trades = ceux du bot actuel (entrée à la clôture), BTC + top 30 de chaque année, frais OKX. « Frais » = la crypto a fait ≤ 5 % dans le sens du trade sur les 7 jours précédents.

## En bref

**Rien n’est retenu au test final 2026. Le bot reste tel quel.**

- **Risque selon la qualité (P1).** 1 % de risque sur les cassures « fraîches », 0,5 % sur les autres.
  - En 4h sur 2020-2025 : +450 % contre +361 % pour le bot, même pire baisse (18 %). Retenue à la sélection.
  - Test final 2026 : +53 % contre +65 % pour le bot, même baisse (7 %). **Échec.**
- **Places réservées (P2).** Au plus 3 positions « non fraîches » à la fois : moins bien que le bot en 4h comme en 1h.
- **Portefeuille commun 4h + 1h (P5).**
  - 5 places à 0,75 % : +1230 %, mais pire baisse de 24 % : refusé.
  - 8 places à 0,5 % : +551 %, baisse 17 %, mais mieux que la 4h seule 3 années sur 6 seulement : refusé.
  - Avec en plus le risque selon la qualité : +664 %, baisse 17 %, retenu.
  - Test final 2026 : +74 % contre +65 % pour la 4h seule, mais une pire baisse un peu plus forte (8 % contre 7 %) : rendement / baisse 9,4 contre 9,7. **Échec, de justesse.**
- **Pourquoi :** l’avantage des cassures « fraîches » ne tient pas en 2026 en 4h. Elles font +0,28 R par trade contre +0,78 R pour les autres, alors que c’était +0,92 contre +0,11 sur 2020-2025. En 1h, il tient (+0,96 contre +0,60). **La « fraîcheur » n’est pas un effet stable** : c’est aussi ce qui explique l’échec de H1 dans `TEST_HYPOTHESES_ENTREE_LIVE.md`.
- **À retenir quand même :**
  - Faire tourner la 4h et la 1h dans **un seul portefeuille de 8 places à 0,5 %** donne plus de rendement pour une baisse comparable, en 2020-2025 comme en 2026. C’était déjà dans les prochaines étapes du bilan. Ce n’est pas une règle « gagnante » selon nos critères, mais un choix de gestion raisonnable à suivre en direct fictif.
  - **Bug corrigé dans le moteur :** `ST.portfolio` remplaçait `cost: 0` par 0,05 % (`opt.cost || 0.0005`). Les frais, déjà comptés dans chaque trade, étaient donc comptés une 2e fois. Ce bug touchait toutes les études et le **bot fictif en direct**. Corrigé en `opt.cost ?? 0.0005`. Le bot 4h passe de +307 % à +361 % sur 2020-2025. Les comparaisons des études restent valables (toutes les variantes étaient pénalisées pareil), mais leurs pourcentages étaient sous-estimés.
  - **L’ordre des trades qui arrivent à la même heure compte beaucoup** : trier par nom au lieu du rang de la crypto changeait la 4h de +361 % à +393 %. Le hasard du choix des places pèse autant que certaines « améliorations » testées.

## Les trades du bot : frais contre non frais (2020-2025)

| Stratégie | Trades | Frais | Moy. R frais | Moy. R non frais |
|---|---|---|---|---|
| 4h | 942 | 239 (25 %) | +0.92 | +0.11 |
| 1h | 529 | 102 (19 %) | +1.39 | +0.22 |

## Stratégie 4h — sélection 2020-2025

| Variante | Trades | Portefeuille | Pire baisse | Rendement / baisse | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | Semestres > 0 | C1 | C2 | C3 | C4 | Retenue ? |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Bot (0,75 %, 5 places) | 742 | +361 % | 18 % | 20.3 | +49 % | +22 % | +16 % | +29 % | +15 % | +49 % | 9/13 |  |  |  |  | — |
| P1 S1 : frais 1 %, autres 0,5 % | 742 | +450 % | 18 % | 25.1 | +45 % | +15 % | +25 % | +30 % | +35 % | +52 % | 10/13 | ✓ | ✓ | 4/6 ✓ | ✓ | **oui** |
| P1 S2 : frais 1,5 %, autres 0,75 % | 741 | +929 % | 24 % | 39.1 | +69 % | +21 % | +33 % | +45 % | +50 % | +77 % | 9/13 | ✓ | ✗ | 5/6 ✓ | ✓ | non |
| P2 : au plus 3 places non fraîches | 667 | +348 % | 19 % | 18.8 | +45 % | +15 % | +15 % | +24 % | +22 % | +56 % | 10/13 | ✗ | ✓ | 2/6 ✗ | ✓ | non |
| P1 S1 + P2 | 667 | +434 % | 18 % | 23.5 | +40 % | +11 % | +26 % | +25 % | +40 % | +57 % | 9/13 | ✓ | ✓ | 3/6 ✗ | ✓ | non |

## Stratégie 1h — sélection 2020-2025

| Variante | Trades | Portefeuille | Pire baisse | Rendement / baisse | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | Semestres > 0 | C1 | C2 | C3 | C4 | Retenue ? |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Bot (0,75 %, 5 places) | 505 | +307 % | 16 % | 19.7 | +15 % | +40 % | +68 % | +22 % | +4 % | +18 % | 11/13 |  |  |  |  | — |
| P1 S1 : frais 1 %, autres 0,5 % | 505 | +329 % | 16 % | 20.8 | +10 % | +30 % | +79 % | +20 % | +9 % | +28 % | 10/13 | ✓ | ✓ | 3/6 ✗ | ✓ | non |
| P1 S2 : frais 1,5 %, autres 0,75 % | 505 | +639 % | 22 % | 28.6 | +14 % | +45 % | +120 % | +29 % | +12 % | +39 % | 10/13 | ✓ | ✗ | 5/6 ✓ | ✓ | non |
| P2 : au plus 3 places non fraîches | 462 | +301 % | 16 % | 19.2 | +15 % | +36 % | +64 % | +24 % | +8 % | +18 % | 10/13 | ✗ | ✓ | 2/6 ✗ | ✓ | non |
| P1 S1 + P2 | 462 | +325 % | 16 % | 20.4 | +10 % | +27 % | +76 % | +22 % | +11 % | +28 % | 10/13 | ✓ | ✓ | 3/6 ✗ | ✓ | non |

## Portefeuille commun 4h + 1h — sélection 2020-2025

| Variante | Trades | Portefeuille | Pire baisse | Rendement / baisse | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | Semestres > 0 | C1 | C2 | C3 | C4 | Retenue ? |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 4h seule (bot) | 742 | +361 % | 18 % | 20.3 | +49 % | +22 % | +16 % | +29 % | +15 % | +49 % | 9/13 |  |  |  |  | — |
| 1h seule (bot) | 505 | +307 % | 16 % | 19.7 | +15 % | +40 % | +68 % | +22 % | +4 % | +18 % | 11/13 |  |  |  |  | — |
| P5a 4h + 1h, 5 places à 0,75 % | 994 | +1230 % | 24 % | 51.4 | +86 % | +62 % | +67 % | +40 % | +23 % | +55 % | 10/13 | ✓ | ✗ | 6/6 ✓ | ✓ | non |
| P5b 4h + 1h, 8 places à 0,5 % | 1239 | +551 % | 17 % | 32.0 | +47 % | +44 % | +52 % | +32 % | +12 % | +38 % | 10/13 | ✓ | ✓ | 3/6 ✗ | ✓ | non |
| P5b + P1 S1 (frais 0,67 %, autres 0,33 %) | 1239 | +664 % | 17 % | 38.1 | +42 % | +32 % | +65 % | +31 % | +28 % | +47 % | 11/13 | ✓ | ✓ | 4/6 ✓ | ✓ | **oui** |

## Test final 2026 (janvier-novembre, top 30 2026, regardé une seule fois)

| Variante | Référence | Trades | Portefeuille 2026 | Pire baisse | Rendement / baisse | Réf. : portefeuille · baisse · rendement/baisse | Réussi ? |
|---|---|---|---|---|---|---|---|
| 4h · P1 S1 : frais 1 %, autres 0,5 % | Bot (0,75 %, 5 places) | 110 | +53 % | 7 % | 7.7 | +65 % · 7 % · 9.7 | non |
| P5b + P1 S1 (frais 0,67 %, autres 0,33 %) | 4h seule (bot) | 191 | +74 % | 8 % | 9.4 | +65 % · 7 % · 9.7 | non |

**Constat descriptif 2026** (après le test, ne sert à aucune décision) : moyenne par trade du bot, cassures fraîches / autres.

| Stratégie | Trades 2026 | Fraîches | Moy. R fraîches | Moy. R autres |
|---|---|---|---|---|
| 4h | 138 | 55 | +0.28 | +0.78 |
| 1h | 93 | 32 | +0.96 | +0.60 |

