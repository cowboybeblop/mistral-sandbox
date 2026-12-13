# Bilan — 13 décembre 2026

## 1. Le bot en direct (fictif)

- **Ce qu’il fait :** toutes les heures (GitHub Actions), il lit les prix réels de Binance, choisit le top 30 du moment et calcule les signaux. Il tient un portefeuille fictif de 10 000 $ par stratégie, avec les frais OKX. Aucun ordre réel n’est passé.
- **Cryptos écartées :** stablecoins, tokens à effet de levier, actions tokenisées, or (XAUT, PAXG) et cryptos trop peu liées à BTC (corrélation < 0,3).
- **Stratégie 4h :** Bollinger 65 × 2,9, sortie à la moyenne (40 bougies max), stop 0,5 ATR. Filtres : cassure franche, anti-épuisement, vraie cassure, première cassure (25 bougies).
- **Stratégie 1h :** Bollinger 260 × 2,9, sortie à la moyenne (160 bougies max), stop 2 ATR. Mêmes filtres, plus volume ≥ 2 × et première cassure (100 bougies).
- **Risque :** 0,75 % par trade, 5 positions max, levier 3, wallet saver 10 %.
- **Tableau de bord :** https://cowboybeblop.github.io/mistral-sandbox/
  - résultats, courbe et wallet saver de chaque stratégie ;
  - graphique de chaque trade (on touche la ligne) ;
  - **radar** des cryptos les plus proches d’un signal.
- **État :** démarré le 13/12/2026. Deux passages lancés à la main, aucun trade pour l’instant, ce qui est normal (environ 5 trades par semaine attendus pour les deux stratégies réunies). Les passages automatiques de chaque heure n’apparaissent pas encore : à vérifier dans l’onglet Actions.

## 2. Ce que valent les stratégies (tests sur le passé)

| | Juillet 2024 → nov. 2026 | 2020 → 2025 | 2026 seul |
|---|---|---|---|
| 4h | +156 %, baisse max 21 % | +309 %, baisse 17 % | +0,58 R par trade |
| 1h | +90 %, baisse max 16 % | +294 %, baisse 16 % | +0,73 R par trade |

Environ 41 % de trades gagnants en 4h et 38 % en 1h : le gain vient de quelques gros trades.

## 3. Ce qui a été testé et rejeté

| Idée | Résultat |
|---|---|
| Ajouter la mèche rejetée à la cassure | Ruine |
| Anticiper avec la corrélation à BTC (« preshot ») | Ne marche pas |
| 1h avec les réglages de la 4h | ≈ 0 |
| Placer l’entrée 4h plus finement en 1h | Rien à gagner |
| **Entrer pendant la bougie** (5/10/30 min au-delà de la bande) | Moins bon que la clôture, car trop de fausses cassures |
| Reconnaître une fausse cassure au moment d’entrer (7 conditions) | Aucune ne tient en 2026 |
| Prendre la fausse cassure à l’envers | Perd chaque année |
| Retest de la bande après une bougie d’épuisement (1h) | Excellent avant 2026, s’effondre en 2026 |
| Se retourner quand le bot est stoppé | Perd chaque année |

**Gardés en option :**
- **Protection BTC** : sortie si BTC se retourne fort. Même résultat, pire baisse réduite de 25 % à 16 %. Désactivée par défaut.
- **Re-cassure du piège en 1h** : ordre stop sur l’extrême d’une fausse cassure. Petit plus en 2026, mais fragile selon les garde-fous plus stricts. À tester seulement en fictif.

## 4. Ce qu’on a appris

- **Attendre la clôture est la force de la stratégie.** Les filtres ont besoin de la bougie complète : sa taille, sa mèche, son volume.
- **Après l’échec d’une cassure, le prix repart le plus souvent dans le sens de la cassure.** C’est le seul effet qui revient d’une étude à l’autre.
- **Méthode :**
  - hypothèses fixées avant les tests, avec des seuils ronds ;
  - sélection sur 2020-2025 ;
  - 2026 comme test final, regardé une seule fois.

  Ce test 2026 a évité de retenir le « retest », qui semblait excellent.
- **Garde-fous à ajouter désormais** (voir `DIAGNOSTIC_2026.md`) :
  - au moins 9 semestres positifs sur 12 ;
  - aucune crypto ne fait plus de 30 % du gain ;
  - pas plus fragile que le bot quand on retire les 5 % meilleurs trades.

## 5. Limites à garder en tête

- Le bot travaille sur des bougies clôturées et passe une fois par heure. Il n’y a pas d’exécution en temps réel.
- Les ventes (shorts) demandent du margin ou des futures. Sur OKX spot, seuls les achats sont possibles. Il faudra en tenir compte avant de passer au réel.
- Le graphique d’un trade sur le tableau de bord charge les bougies depuis Binance sur le téléphone. Ce chargement n’a pas pu être testé depuis mon environnement.
- Tous les résultats sont des tests sur le passé. Seules quelques semaines de fonctionnement en direct confirmeront.

## 6. Prochaines étapes possibles

1. Laisser tourner le bot plusieurs semaines et comparer au backtest.
2. Vérifier que les passages automatiques de chaque heure tournent bien.
3. Option : ajouter « 1h piège » au bot fictif, dans son propre onglet.
4. Tester 4h + 1h dans un seul portefeuille commun.
5. Tester la protection BTC en direct.
