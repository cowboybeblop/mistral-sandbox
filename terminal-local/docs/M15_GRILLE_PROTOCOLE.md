# Cassure de Bollinger en 15 minutes — grille étendue — protocole (figé avant le premier lancement)

Écrit le 14 décembre 2026, avant tout calcul. Suite de `M15_BOT_EXPERIMENTAL.md` (54 réglages, aucun gagnant) et de `INVERSION.md` : en 15 min, la cassure de Bollinger a le bon sens (+0,09 R avant frais), mais les frais mangent tout. Demande : couvrir vraiment tous les paramètres (période, multiplicateur, stop, objectif, sortie, levier).

## Grille (même moteur que le bot : `app/strat_engine.js`, mêmes filtres que la stratégie 4h)

| Paramètre | Valeurs |
|---|---|
| Période p | 20, 40, 65, 130, 260, 520, 1040 (1040 × 15 min = la période 65 du bot 4h) |
| Multiplicateur m | 2,0 ; 2,5 ; 2,9 ; 3,3 ; 3,8 |
| Sortie et stop | **mid** : stop à 0,5 / 1 / 2 / 4 / 6 ATR sous la bougie, sortie à la clôture qui repasse la bande du milieu · **trail** : même stop, puis stop suiveur à 3 ATR des clôtures · **TP 2R** et **TP 4R** : comme trail, avec en plus une sortie à la clôture qui dépasse 2 (ou 4) fois la distance du stop · **bandClose** : stop sur la bande opposée, sortie à la clôture au-delà de la bande opposée (le plus large) |
| Volume minimum | aucun ; ≥ 2 × la moyenne des 24 bougies |

Soit 7 × 5 × (4 × 5 + 1) × 2 = **1 470 réglages**. Durée max : max(32, 0,62 × p) bougies pour mid, max(64, 1,25 × p) pour les autres sorties. Première cassure : 0,385 × p. Anti-épuisement, vraie cassure, dépassement de la bande 20 × 2 d'au moins 0,3 ATR et sens de l'EMA 200 : comme le bot. Frais OKX 0,1 % par côté + glissement 0,01 % (top 10) / 0,03 % (11-30) / 0,05 % (au-delà).

**Levier et risque** : ils ne changent pas le R par trade, seulement le portefeuille (le levier plafonne la taille quand le stop est serré). On les teste sur le réglage choisi : risque 0,25 / 0,5 / 0,75 / 1 / 1,5 / 2 % × levier 3 / 5 / 10, et on publie tout.

## Choix sur 2020-2023 (top 30), règle fixée d'avance

Réglages admissibles : ≥ 300 trades, R moyen net > 0 avec **t hebdo ≥ 2**, portefeuille (risque 0,75 %, 5 positions, levier 3) positif avec pire baisse ≤ 30 %, et **plateau** : les multiplicateurs voisins et, pour les sorties avec stop en ATR, les stops voisins, ont aussi un R moyen > 0. Parmi eux, le meilleur MAR. S'il n'y en a aucun, on l'écrit, et le meilleur MAR sans condition est vérifié **pour information seulement**.

Avec 1 470 essais, environ 2,3 % franchissent t ≥ 2 par hasard (environ 34 réglages) : c'est pourquoi le plateau et la vérification décident, pas le classement.

## Vérification (une seule fois, réglage choisi)

Sur les trois ensembles : top 30 2024-2025, top 30 2026, cryptos n° 31-100 2024-2026. Critère : R moyen net > 0 et portefeuille positif **sur chacun**. Note : la famille « Bollinger 15 min » a déjà été vérifiée une fois sur le top 30 2024-2026 (un seul réglage, `M15_BOT_EXPERIMENTAL.md`) ; les n° 31-100 n'ont jamais servi en 15 min pour cette famille.

Si le réglage passe, il remplace celui de la stratégie « 15m expérimental » du bot fictif. Sinon, on le dit, et le bot garde le réglage actuel (ou on retire la stratégie, au choix).

Rapport : `M15_GRILLE.md` ; scripts : `study/m15_grille.js`.
