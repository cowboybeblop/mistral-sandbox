# Bot de trading fictif en direct (GitHub Actions)

Le bot applique les deux stratégies conseillées du logiciel, **4h et 1h**, en **trade fictif** : prix réels de Binance, **aucun ordre réel et aucune clé**. Il tourne sur les serveurs de GitHub **toutes les 15 minutes**, sans ordinateur. Chaque stratégie a son propre portefeuille fictif de 10 000 $.

**Tableau de bord en direct :** https://cowboybeblop.github.io/mistral-sandbox/ (page `docs/index.html` du dépôt, données `docs/data/tableau.json` mises à jour à chaque passage).

## Ce qu’il fait à chaque passage (toutes les 15 minutes, 3 minutes après la clôture des bougies 15 min)

1. Il prend le **top 30 du moment** (volume 24 h en USDT). Il écarte les stablecoins, les actions et l’or tokenisés (symboles en « …B » sauf BNB, XAUT, PAXG), les paires à levier, et les cryptos presque pas corrélées à BTC.
2. Il récupère les 1 000 dernières bougies 4h clôturées de chaque crypto.
3. Il applique les stratégies avec **le même moteur que le logiciel** (`app/strat_engine.js`) :
   - **4h** : Bollinger 65 × 2,9, sortie au retour à la moyenne ou après 40 bougies, filtres cassure franche, anti-épuisement, vraie cassure, première cassure (25 bougies) ;
   - **1h** : Bollinger 260 × 2,9, sortie à la moyenne ou après 160 bougies, stop 2 ATR, mêmes filtres + volume de cassure ≥ 2 ×, première cassure (100 bougies).
4. Il simule le portefeuille : 10 000 $, risque 0,75 % par trade, 5 positions max, levier max 3, wallet saver 10 %, frais OKX.
5. Il enregistre dans le dépôt :
   - **`RAPPORT.md`** : capital, wallet saver, positions ouvertes, derniers trades ;
   - `journal_4h.csv`, `journal_1h.csv` : tous les trades ;
   - `etat.json` : la mémoire du bot.

## Variantes en test (onglet « Variantes » du tableau de bord)

Elles reprennent **exactement les signaux** des stratégies 4h et 1h, mais avec une autre taille de position et **un portefeuille à part** de 10 000 $. Elles ne changent rien au bot.

| Variante | Règle | Pourquoi |
|---|---|---|
| 4h foule | Risque 1 % quand la foule n’est pas du côté du trade, 0,5 % quand elle l’est (0,75 % sans donnée). « Foule » = moyenne des 3 derniers taux de financement du perpétuel avant l’entrée ; achat favorable si ≤ +0,01 %, vente favorable si ≥ +0,01 %. | Validée au test 2026 ; 2024-2026 : +246 % contre +201 %. |
| 1h foule | Même règle sur la stratégie 1h. | Échec de justesse en 2026 ; 2024-2026 : +128 % contre +97 %. |
| 4h + 1h fraîcheur | Trades 4h et 1h dans un seul portefeuille de 8 places ; risque 0,67 % si la crypto a fait ≤ 5 % dans le sens du trade sur 7 jours, 0,33 % sinon. | Échec de justesse en 2026 ; 2024-2026 : +245 % contre +201 % pour la 4h seule. |

Aucun de ces écarts n’est encore distinguable du hasard (`docs/VERIF_3ANS.md`) : c’est le but du suivi en direct. Le financement est lu sur l’API des perpétuels Binance, sinon sur OKX, et gardé dans `etat.json`. Si aucune des deux ne répond (serveurs GitHub aux États-Unis), le trade garde la taille normale et le tableau de bord le signale. Journaux : `journal_variante_*.csv`. Réglages : `"variantes"` dans `config.json`.

## Le mettre en marche

1. Fusionner la branche dans `main` : GitHub ne lance les tâches programmées que depuis la branche par défaut.
2. Sur GitHub, onglet **Actions** : autoriser les workflows si on te le demande. « Bot de trading fictif » apparaît.
3. Pour un premier passage sans attendre : Actions → Bot de trading fictif → **Run workflow**.
4. Le suivi se fait depuis le téléphone, dans l’appli GitHub : fichier `terminal-local/live/RAPPORT.md`. Tu peux aussi me demander « où en est le bot ? ».

## Régler

Tout est dans `config.json` : capital, risque, positions max, levier, wallet saver, top N, protection BTC (`"protection_btc": true`), cryptos à exclure, frais.

Pour **repartir de zéro**, supprimer `etat.json`, `RAPPORT.md` et `journal.csv`.

## Limites

- Le bot est **fictif** : les entrées et sorties se font aux prix de clôture 4h, et le stop au prix du stop (ou à l’ouverture si le prix a sauté au-delà). En réel, le glissement peut être un peu plus fort.
- Les serveurs de GitHub sont aux États-Unis. Binance y refuse le trading, mais les **données de marché** restent accessibles par `data-api.binance.vision`.
- Pour passer en **réel** plus tard, il faudra un petit serveur en Europe et une clé OKX sans droit de retrait. À ne faire qu’après plusieurs semaines de fictif conformes aux tests.

## Tester hors ligne

```bash
BOT_DONNEES=<dossier de CSV SYMBOLE-4h.csv> BOT_MAINTENANT=2026-11-30T00:07:00Z BOT_SORTIE=/tmp/essai node terminal-local/live/bot_fictif.js
```

## Stratégie « 15m expérimental »

Ajoutée à la demande, pour animer le tableau de bord. C'est le meilleur des 54 réglages 15 min de la cassure de Bollinger (130 × 2,9, stop 2 ATR, volume ≥ 2×), mais **aucun réglage ne gagne** une fois les frais payés : à 0,75 % de risque, il fait −36 % sur 2024-2025 et −37 % en 2026 (`docs/M15_BOT_EXPERIMENTAL.md`). Il tourne donc avec un risque réduit à **0,25 % par trade** (`risque_pct` dans sa ligne de `config.json`), dans son propre portefeuille de 10 000 $. Pour le retirer : supprimer sa ligne dans `strategies`.

## Stratégie « 1h expérimentale » (anciennement « 1h d'origine »)

Ajoutée le 14/12/2026 à la demande : la cassure de Bollinger avec **sa propre fenêtre 1h** (65 × 2,9, soit 2,7 jours, mêmes filtres que la 4h, stop 0,5 ATR, 40 bougies au plus). La stratégie 1h principale (260 × 2,9) couvre 11 jours, comme la 4h : 30 % de ses trades sont des cassures que la 4h prend aussi, et ce sont eux qui font l'essentiel de son gain. La « 1h d'origine » trade beaucoup plus, mais elle était à environ 0 R par trade dans les tests (`docs/TEST_1H.md`). Elle tourne donc à **0,25 % de risque**, dans son propre portefeuille. Pour la retirer : supprimer sa ligne dans `strategies`.

Depuis le 14/12/2026 (à la demande), elle tourne **sans la limite « volume > 4 × la moyenne »** de l'anti-épuisement : `"volume_max_epuisement": 0` dans sa ligne de `config.json` (absent = limite ×4, comme les autres stratégies). Les deux autres parties de l'anti-épuisement (bougie > 2,5 ATR, mèche > 30 %) restent. Effet mesuré sur ce réglage : à peu près neutre (±0,01 R par trade, 5 à 10 % de trades en plus).

## Changer une règle sans tricher

Le bot recalcule à chaque passage toutes les cassures depuis le début de chaque stratégie. Sans garde-fou, assouplir une règle (par exemple enlever un filtre après avoir vu des graphiques) ferait apparaître **après coup** des trades sur des cassures passées, dont on connaît déjà la suite : c'est de la triche.

Garde-fou (depuis le 14/12/2026) : le bot garde dans `etat.json` une signature des règles de chaque stratégie. Quand elle change, les nouvelles règles ne s'appliquent qu'aux bougies de signal qui clôturent **après** le changement. Une cassure plus ancienne n'est gardée que si le bot l'avait déjà vue : dans le journal, ou ouverte au passage précédent. `regles_depuis` dans `config.json` donne la date d'effet des changements faits avant ce garde-fou :

- 15m expérimental : règle de première cassure enlevée le 14/12/2026 à 13h12 UTC. Le trade TRUMP 15 min (signal du 14/12 à 9h30 UTC) était apparu après coup à cause de ce changement : il est retiré.
- 1h d'origine : limite de volume de l'anti-épuisement enlevée le 14/12/2026 à 16h47 UTC. Aucun trade n'était apparu après coup.

## Trades manuels

`trades_manuels` dans `config.json` permet d'ouvrir un trade à la main dans le portefeuille d'une stratégie : `strategie` (son nom), `crypto`, `sens` (achat ou vente), `demande` (date ISO de la demande). Pour éviter toute triche, l'entrée se fait à la **clôture de la 1re bougie qui se termine après la demande**, jamais à un prix passé. Ensuite, le trade suit les règles de la stratégie : stop de l'autre côté de la bougie d'entrée + `stop_atr` ATR, sortie à la clôture de l'autre côté de la moyenne des bandes, `duree_max` bougies au plus. Il est marqué « manuel » sur le site et « (trade manuel) » dans le journal. Il compte dans le résultat de la stratégie.

- 14/12/2026 : vente ZEC dans la « 1h d'origine », à la demande. La 1re clôture sous la bande (16h-17h UTC, 690,58) avait été refusée pour une mèche de 32 % (maximum 30 %).

## 1h expérimentale : renommage et règle BTC (15/12/2026)

La « 1h d'origine » s'appelle maintenant « 1h expérimentale » (`ancien_nom` dans `config.json` : le bot reprend son état, son journal et ses trades sous le nouveau nom ; journal `journal_1h_experimentale.csv`).

Règle BTC (`"filtre_btc": "moyenne"`) : une cassure n'est prise que si BTC, à la même clôture 1h, est du même côté de sa moyenne des bandes (65 × 2,9). C'est la règle E2 de `docs/CORRELATION_REGIMES.md`, la seule règle BTC qui a passé le critère sur cette stratégie. Elle ne s'applique qu'aux bougies de signal qui clôturent après `regles_depuis` (15/12/2026, 07h49 UTC) : les trades ouverts avant restent tels quels, et aucun trade passé n'est ajouté ni retiré. Sur le site, le radar indique « BTC de l'autre côté de sa moyenne (règle BTC) » quand c'est elle qui a refusé une cassure.

## Mode « Sans garde-fou (BTC) » (15/12/2026)

Demandé par l'utilisateur, **non validé** (docs/SANS_GARDE_FOU.md : sans limite de places, pires baisses de 45 à 64 % dans les tests). Réglages dans `config.json`, bloc `sans_garde_fou` ; actif à partir de `actif_depuis` (mis en direct le 15/12/2026 au matin, à la demande). **En direct seulement** : un trade n'est pris qu'au passage du bot qui suit la clôture de sa bougie de signal (moins de `fraicheur_min` = 20 minutes). Un signal manqué (passage en retard, chaîne de passages cassée) est perdu, jamais rattrapé à un prix passé. Les positions déjà ouvertes continuent d'être suivies normalement.

- **Quels trades** : pour chaque stratégie de `sources` (4h, 1h, 1h expérimentale, 15m expérimental), tous ses signaux, plus **toute cassure sans aucun filtre** dans le sens où BTC a clôturé au-delà de sa bande (mêmes réglages que la stratégie) dans les `btc_casse_heures` dernières heures, ou s'en approche à moins de `btc_proche_atr` ATR.
- **Portefeuille à part** de 10 000 $, positions illimitées (`positions_max`), levier ×3 au plus (`levier_max`), risque de la stratégie d'origine, mêmes stops et sorties. Non compté dans le total du site. Journal : `journal_sans_garde_fou.csv`.
- **Bouton « Sortir tous les trades sans garde-fou »** (onglet du site) : il ajoute l'heure du clic dans `live/commandes.json` (API GitHub, avec un jeton de l'utilisateur gardé dans son navigateur). Au passage suivant, le bot ferme toutes les positions sans garde-fou ouvertes à cette heure, au prix d'ouverture de la bougie 1 min qui suit le clic. On peut aussi ajouter l'heure à la main dans ce fichier.
- Pour arrêter le mode : supprimer le bloc `sans_garde_fou` de `config.json`.

## Gestion des positions depuis le tableau de bord

Sur chaque ligne ouverte, les boutons envoient une demande au fichier `commandes.json` de la branche main. Le bot vérifie au prochain passage que la position existe encore. L’identifiant comprend le portefeuille, la source éventuelle, l’actif, l’unité de temps et la bougie d’entrée. Chaque demande a un identifiant unique. Les réponses et les positions modifiées sont conservées dans `etat.json`. Le résultat affiché se met à jour après la publication du prochain tableau de bord.

- **Clôturer** utilise le prix spot disponible au passage du bot. Une sortie déjà constatée sur les bougies clôturées reste acquise.
- **+ X bougies** ajoute un entier positif à la durée limite, dans l’unité de la position. Les autres sorties restent actives.
- **Décaler le SL ou le TP** demande un prix absolu en USDT. Le bot vérifie le côté du marché. Les niveaux prennent effet sur la première bougie de 15 minutes entièrement postérieure au traitement. Le TP fixe remplace la sortie à la moyenne et le SL manuel suspend le suivi automatique. Le risque initial de référence et la taille ne sont pas recalculés. Éloigner le stop augmente la perte possible.
- Le portefeuille conserve ses modifications indépendamment des autres variantes. Les signaux automatiques continuent à être calculés par le moteur d’origine. Une clôture anticipée ne crée pas de nouveau signal.

L’écriture nécessite un accès GitHub au dépôt avec la permission Contents en lecture et écriture. Les nouvelles connexions sont conservées dans la session de l’onglet. Les commandes et les résultats des simulations sont publics, ne jamais inclure de secret dans ces fichiers.

## Nouvelles stratégies

L’onglet suit trois simulations prospectives séparées à partir de leur premier passage. Chaque compte démarre à 10 000 $ avec cinq places, hors total principal. OB fixe et OB suivi 4 h utilisent le signal de cassure 15 min sur structure 4 h avec objectif Fibonacci 2,618 et une limite de 72 h. Le rebond BTC inverse uniquement les ventes supplémentaires de la stratégie 1 h après franchissement bas de BTC avec des barrières symétriques et une limite de 24 h. Ces expériences ne passent aucun ordre réel. Les positions et résultats sont stockés sous `recherche` dans l’état et le tableau de bord.

### 1 h expérimentale · V7 normale

Le nom interne reste inchangé pour conserver le portefeuille et les commandes. Seuls les nouveaux signaux dont la clôture suit `v7_depuis` reçoivent les nouvelles règles. Les anciennes positions et les entrées manuelles restent inchangées. Le tableau indique le score et le risque cible avant plafond de levier.

Le risque de base de 0,25 % est multiplié par 0,25, 0,5, 1, 1,25 ou 1,5 selon le quintile du score de contexte. Chaque condition suivante divise le risque par deux.

- Bilan négatif des cinq derniers signaux terminés en 365 jours, y compris les signaux sans place. L'historique initial provient des simulations disponibles jusqu'à novembre 2026. Le suivi local le complète et utilise la sortie de référence.
- BTC du mauvais côté de sa moyenne simple 130 heures, égalité comprise.
- Variation BTC sur 24 heures contraire au trade.
- Projection journalière 1,618 sur 20 journées UTC clôturées à moins de 3 R devant l'entrée, dépassée ou non positive. Sans historique suffisant, aucune réduction Fibonacci.

La quatrième clôture après entrée déclenche une sortie si la perte brute dépasse 0,5 R, avec priorité au stop et à la moyenne. Le bot prend l'ouverture suivante, ou la clôture disponible si la cotation manque. Le mode normal ne commute jamais en mode haussier. Limite de 40 bougies et cinq positions, sauf prolongation manuelle.

Le modèle de contexte Ridge utilise les années antérieures complètes disponibles pour 2026 et les archives jusqu'à novembre 2026 pour 2027. Le dernier modèle reste utilisé jusqu'au prochain export. Pour le renouveler, actualiser les fichiers de signaux historiques du top 30, adapter les années dans `study/export_v7.py`, puis exécuter `python study/export_v7.py` depuis terminal-local. Vérifier avec `node tests/v7.js` et `node tests/gestion.js`.
