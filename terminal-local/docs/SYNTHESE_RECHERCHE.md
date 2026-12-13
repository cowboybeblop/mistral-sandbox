# Synthèse de la recherche (décembre 2026)

Toutes les mesures ont été faites sur les **archives réelles de Binance spot** (data.binance.vision) : BTCUSDT 4h, 1h, 15m et 5m, ETHUSDT 1h, de 2018-2023 jusqu’à novembre 2026. Règle commune : on choisit sur une période de **calibration** (avant le 1er juillet 2024), on juge sur la période **hors échantillon** (après), avec les frais, et on compare à un **témoin au hasard**. Détails et tableaux complets :

- `RECHERCHE_FVG_OB_FIBO.md` (et `.json`) : FVG, order blocks, retracements et extensions de Fibonacci — script `study/zones_research.js`
- `RECHERCHE_SCENARIOS.md` (et `.json`) : les 3 scénarios du mode projection — script `study/scenarios_research.js`
- `BOT_DONNEES_REELLES.md` : le moteur du bot (scalp et swing) — script `study/bot_reel.js`
- `CRITIQUE_ERGONOMIE.md`, `CRITIQUE_BOT.md` : revues des deux agents critiques (`.claude/agents/`)

## 1. FVG et order blocks

**Que se passe-t-il au premier retour ?** Sur toutes les zones (≥ 0,5 ATR) : environ 40 % de rejets nets, 10-15 % de rejets après une mèche au-delà (balayage), 35-48 % de cassures en clôture, 5-10 % jamais revisitées. Plus la zone est grande, plus le rejet est fréquent (35 % pour 0,5-1 ATR, 60 % au-delà de 2 ATR).

**Mais le placebo fait pareil.** Des zones fictives de même taille et à la même distance du prix, placées à des instants tirés au hasard, donnent les mêmes proportions à quelques points près (BTC 1h : 40 / 11 / 43 % pour les vraies FVG, 40 / 14 / 41 % pour le placebo ; order blocks : 33 % de cassures contre 33 %). Autrement dit, le « rejet au premier toucher » et l’effet de taille viennent de la **géométrie** (une grande zone a son bord éloigné plus loin, donc elle est plus dure à casser), pas d’une propriété des FVG ou des OB.

**Stratégies testées** (une par scénario, chacune avec une configuration fixée d’avance et 32 variantes optimisées) : rejet au 1er retour en limite au bord, en limite au milieu (50 %), rejet confirmé en clôture, rejet au 2e retour, inversion (zone cassée puis retestée de l’autre côté), continuation immédiate à la formation, range dans une grande zone. Résultat : **aucune** n’est positive hors échantillon avec t ≥ 2 sur aucun des 5 marchés. En 15m et 5m, les frais rendent tout fortement négatif. En 4h/1h, l’espérance tourne autour de −0,1 à +0,1 R. Les stratégies en ordre limite font un peu mieux que leur jumeau au hasard (environ +0,05 à +0,35 R d’écart), mais cela ne suffit pas à payer les frais.

## 2. Fibonacci (retracements et extensions)

Retracements 0,382 / 0,5 / 0,618 / 0,705 / 0,786 en ordre limite ou avec rejet confirmé, stop sous 0,886 ou sous A, objectif B ou extension 1,272 / 1,618 ; extensions AB=CD, 1,272, 1,618, 2 depuis le pivot C ou à la cassure de B ; ZigZag 2, 3 et 5 × ATR. **Aucun candidat ne survit** hors échantillon. Les seules traces légèrement positives (expansions en 4h, ZigZag 5 × ATR) s’inversent sur la période récente et changent de signe d’une année sur l’autre.

## 3. Les 3 scénarios du mode projection

- **La cohérence est automatique.** Le scénario le plus proche de la réalité a la même erreur (0,72 à 1,57 ATR selon l’horizon) que pour 3 scénarios placebo construits à partir de 60 situations passées tirées au hasard. La réalité tombe entre le scénario haut et le bas 77-80 % du temps… contre 80-83 % pour le placebo. Trois trajectoires qui couvrent l’éventail des mouvements possibles « ressemblent » toujours à ce qui arrive.
- **Lequel se réalise ?** Le médian est le plus proche 51-57 % du temps. Prendre le scénario le plus probable fait mieux que « toujours le médian » de 1 à 2 points ; un sélecteur appris (régression logistique en walk-forward) ajoute encore 0,5 à 1 point. C’est réel mais trop petit pour trader.
- **Le sens.** Probabilité de hausse des scénarios : AUC 0,50 à 0,53 (0,5 = hasard). Les 3 scénarios ne finissent presque jamais du même côté (0,1 à 0,7 % du temps).
- **Swing dans le sens du scénario** (stop large 2,5-4 ATR, objectif modeste 1-2,5 ATR) : beaucoup de trades gagnants (60-75 %), mais espérance nulle ou négative hors échantillon ; les meilleurs réglages de la calibration se retournent.

## 4. Le moteur du bot sur données réelles

Voir `BOT_DONNEES_REELLES.md` (moteur corrigé après la critique de l’agent, voir `CRITIQUE_BOT.md`, section « Suite donnée »).

- **Scalp (1 à 5 bougies)** : justesse du sens de 49 à 52 % sur BTC 4h, 1h, 15m, 5m et ETH 1h, dans l’intervalle du hasard (± 2 points).
- **Swing (4 à 30 bougies, stop large, objectif modeste)** : 46 à 53 %, même constat ; aucune politique validée hors échantillon, avec des frais de 0,02 % comme de 0,05 % par côté.
- Le garde-fou fait donc son travail : sur ces marchés, le bot reste en observation.

Point important découvert en route : la **première version du simulateur était trop optimiste** avec les stops suiveurs serrés (le stop suiveur n’existait pas pendant la première bougie). C’est corrigé (stop suiveur posé dès l’entrée, déplacé seulement à la clôture) et vérifié contre le rejeu exact en 1 minute (`tests/ohlc_vs_1m.js`).

## 5. Ce que ça veut dire

- L’impression que « ça marche » vient surtout de deux effets d’optique : trois scénarios qui couvrent l’éventail possible sont toujours « cohérents », et une prévision à 1-5 bougies est toujours proche du prix (l’erreur est petite, mais le sens n’est pas meilleur qu’à pile ou face).
- Les zones FVG/OB et les niveaux de Fibonacci se comportent comme des niveaux quelconques de même géométrie sur BTC et ETH.
- Rien de ceci ne prouve qu’aucun avantage n’existe : seulement que ces signaux-là, avec ces données (bougies), ne suffisent pas. Les pistes qui restent sont dans la section suivante.

## 6. Pistes qui ont une chance réelle

1. **Réduire les frais avant tout** : entrées et sorties en ordres limites (maker, 0,02 % voire rabais), sinon les petits horizons sont morts d’avance.
2. **Données que les bougies n’ont pas** : carnet d’ordres (déséquilibre, murs, retraits), flux agresseur seconde par seconde, liquidations, funding et open interest, écart spot/perp, écart entre exchanges. Le terminal les collecte déjà en direct : il faut les **enregistrer** (aujourd’hui on ne les a pas en historique) pour pouvoir les tester.
3. **Régimes** : n’activer une tactique que dans le régime où elle a marché (volatilité, tendance de fond, heures de session), validé hors échantillon.
4. **Multi-actifs** : la même règle testée sur 20 paires donne une validation beaucoup plus solide qu’un seul BTC.
5. **Garder le garde-fou** : un bot qui n’entre que si l’avantage est prouvé hors échantillon et contre le hasard, et qui se met en observation sinon.
