# Nouvelles pistes — synthèse (13 décembre 2026)

Suite de l’autocritique de l’entrée pendant la bougie. Chaque piste a eu son protocole figé et publié **avant** le premier lancement, une sélection sur 2020-2025 (top 30) et un test final regardé une seule fois.

| Piste | Document | Sélection 2020-2025 | Test final | Verdict |
|---|---|---|---|---|
| Entrée pendant la bougie avec filtre « fraîcheur » (H1 à H4) | `TEST_HYPOTHESES_ENTREE_LIVE.md` | 1h : retenues ; 4h : H3 seule | Cryptos n° 31-100 et 2026 : échec | Non |
| Risque selon la « fraîcheur » de la cassure | `PISTES_PORTEFEUILLE.md` | 4h : +450 % contre +361 % | 2026 : +53 % contre +65 % | Non |
| Places réservées aux cassures fraîches | `PISTES_PORTEFEUILLE.md` | Moins bien que le bot | — | Non |
| Portefeuille commun 4h + 1h (8 places à 0,5 %) + risque selon la fraîcheur | `PISTES_PORTEFEUILLE.md` | +664 %, baisse 17 % | 2026 : +74 % contre +65 %, mais baisse 8 % contre 7 % | Non, de justesse |
| Momentum entre cryptos (une 2e stratégie à mélanger au bot) | `MOMENTUM_CRYPTOS.md` | 2020-2023 : +2250 % | 2024-2025 : −71 % | Non |
| Financement : refuser les trades « avec la foule » (F1, F2) | `FINANCEMENT_FILTRE.md` | Moins bien (trop de trades retirés) | — | Non |
| **Financement : risque selon la foule (F3), 4h** | `FINANCEMENT_FILTRE.md` | +444 % contre +361 % (pour information) | **2026 : +72 % contre +65 %, même baisse** | **Oui, à suivre en direct fictif** |
| Mouvements (1000 + 1000) et indicateurs visuels : bougie forte dans la tendance, rejet d’extrême, rebond sur FVG / OB / Fibonacci | `MOUVEMENTS_1000.md`, `MOUVEMENTS_STRATEGIES.md` | 1 réglage retenu après repêchage (+0,19 R, t 2,9) | Validation 2024-2025 : −0,04 R ; « R1 achats » (pré-enregistrée ensuite) : 2026 −0,04 R, n° 31-100 −0,01 R | Non |
| Mouvements en 15 min + vagues du terminal, focus ABCD | `M15_OBSERVATION.md`, `M15_CONTRE_EPREUVES.md` | Aucune règle ne passe les contre-épreuves (t par semaine, placebo apparié) | — (validation et final intacts) | Non |
| Passage complet sur tous les indicateurs du terminal ; suite : continuation près de l’extrémité de la jambe (4h) | `SCAN_INDICATEURS.md`, `SCAN_SUITE_*.md` | Repêchage (stop 3 ATR) : +0,16 R, t hebdo 3,4 ; validation +0,11 R | 2026 +0,06 R (= témoin), n° 31-100 +0,04 R ; avec le bot, 2026 tombe de +67 % à 0 % | Non (passe à la lettre, inutilisable) |
| Inverser les stratégies perdantes (15 min, ABCD, Hull MA, rejet d’extrême…) | `INVERSION.md` | Aucune candidate : elles perdent à cause des frais, leur résultat avant frais est proche de 0 (souvent un peu positif) | — | Non |
| Données des contrats à terme (positions ouvertes, ratios long/short, prime) ; F4 « risque selon la prime » | `DERIVES*.md` | Aucune mesure ne ressort ; F4 choisie pour sa cohérence avec F3 | 1h : passe de justesse (2026 MAR 9,8 contre 9,7 ; n° 31-100 0,41 contre 0,29), mais l’effet de la prime ne se voit plus ; 4h : échoue | De justesse, à suivre au mieux en direct fictif |
| 15 min, grille étendue de la cassure de Bollinger (1 470 réglages : période, multiplicateur, stop, sorties, levier) | `M15_GRILLE.md` | 16 admissibles, tous à très grande période (520-1040) et sortie large ; choisi 1040 × 2, bande opposée : +0,24 R | R net +0,14 / +0,05 / +0,03, portefeuille négatif en 2026 et sur les n° 31-100 | Non |
| Hybride : entrées rapides (15 min ou 1h), sortie sur l’enveloppe lente (1040 × 2 en 15 min, 260 × 2 en 1h) | `M15_HYBRIDE.md`, `H1_HYBRIDE.md` | Admissibles (+0,19 R en 15 min, +0,26 R en 1h) | 15 min : R +0,03 à +0,08, portefeuille −5 % sur les n° 31-100 ; 1h : −16 % en 2024-2025 et sur les n° 31-100 | Non (le 15 min du bot reprend l’ancien système ; la 1h ne change pas) |
| Repêchage : règle 4h à contre-courant du ratio long/short | `DERIVES_LS_VALIDATION.md` | −0,02 R même sur 2022-2023 (d’où elle vient) | Validation 2024-2025 : 0,00 R, portefeuille −25 % | Non |
| Prendre à l’envers les cassures refusées par le bot (épuisement, pas la première ; 4h et 1h) | `REFUSEES.md` | −0,17 à −0,34 R, chaque année ; perte déjà avant frais. Dans leur sens, ces cassures font +0,14 à +0,30 R | — | Non |
| Entrer au début de la décompression des bandes (après une longue compression), dans le sens du mouvement | `DECOMPRESSION*.md` | 4h, dans le sens de l’EMA 200 : +0,34 R, pire baisse 10 % ; 1h : perd | Validation 2024-2025 : +0,07 R, mais 2025 −0,01 R | Non, de justesse |
| Décompression : entrée en direct pendant la bougie (bougies 5 min) ; stop serré sur la bande médiane | `DECOMPRESSION_LIVE*.md`, `DECOMPRESSION_SL*.md` | Direct ≈ clôture ; stop médian 4h : +421 % (pire baisse 29 %) | Les deux passent la validation de justesse (+0,08 et +0,09 R), puis échouent au test final (0,00 R sur les n° 31-100) | Non |
| Financement : risque selon la foule (F3), 1h | `FINANCEMENT_FILTRE.md` | +401 % contre +307 % | 2026 : +66 % contre +62 %, baisse 7 % contre 6 % | Non, de justesse |

## Vérification sur 3 ans (`VERIF_3ANS.md`)

Refaite à la demande, parce qu’un test final sur 11 mois est trop court. Résultat : **même 3 ans ne suffisent pas à trancher** (scores t entre −0,2 et +1,5). Le risque selon la foule (F3) ne fait jamais moins bien que le bot, aucune année, en 4h comme en 1h : 3 ans +246 % contre +201 % en 4h, +128 % contre +97 % en 1h. Mais pour prouver statistiquement un effet de cette taille, il faudrait environ 8 ans de trades.

## Ce qu’on retient

1. **Une seule piste passe le test final : F3 en 4h.** Le principe : 1 % de risque quand la foule (le financement des perpétuels) n’est pas déjà du côté du trade, 0,5 % sinon. Le gain est modeste : il faut le suivre en direct fictif avant de l’adopter.
2. **Changer la taille des positions marche mieux que filtrer ou ajouter des trades.** C’est le portefeuille (5 places, pire baisse) qui limite le bot, pas le nombre de signaux.
3. **Les effets « évidents » sur les prix varient avec les années** : la fraîcheur du mouvement en 4h, le momentum entre cryptos. Seules les données nouvelles (ici le financement) ont donné quelque chose qui tient sur 2026.
4. **Bug corrigé** dans `app/strat_engine.js` : `ST.portfolio` comptait les frais deux fois quand on lui passait `cost: 0`, ce qui touchait les études et le **bot fictif en direct**. Les pourcentages des anciennes études étaient sous-estimés (4h 2020-2025 : +361 % au lieu de +307 %), mais leurs comparaisons restent valables.
5. **L’ordre des trades qui arrivent à la même heure pèse lourd** (4h : +361 % ou +393 % selon qu’on trie par rang ou par nom). Une partie de l’écart entre deux variantes peut venir de ce hasard.

## Prochaines étapes proposées

1. Ajouter **F3 (4h)** au bot fictif, dans son propre onglet, en lisant le financement sur l’API des contrats à terme de Binance à chaque signal.
2. Suivre en direct fictif, dans le même onglet ou un autre : le portefeuille commun 4h + 1h, et H4 en 1h.
3. Enregistrer en direct les autres données des contrats à terme (positions ouvertes, liquidations, écart spot/perpétuel). Ce sont les seules qui n’ont pas encore été « usées » par nos études.
