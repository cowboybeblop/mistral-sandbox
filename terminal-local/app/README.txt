Terminal Binance - version V7 / profils 1m et 1s

INSTALLATION
1. Extraire tous les fichiers du ZIP dans un même dossier.
2. Garder les deux fichiers .bat et leurs .ps1 à la racine, à côté de index.html.
3. Lancer le fichier .bat correspondant au test voulu sous Windows avec Google Chrome et une connexion Internet.

PROFIL PRINCIPAL — TOP 100 EN 1 MINUTE
- Lancer ouvrir_top100_1m.bat.
- Récupère les paires Binance Spot/USDT négociables.
- Exclut les stablecoins de base et les tokens à effet de levier UP/DOWN/BULL/BEAR.
- Ouvre jusqu'à 100 analyseurs classés par volume de cotation 24 h (quoteVolume), pas par capitalisation globale.
- Chaque onglet est en 1m natif Binance Spot, avec l'interface complète et les flux secondaires allégés.
- Paramètres : ouvrir_top100_1m.bat -DelayMs 1800 ou ouvrir_top100_1m.bat -Count 10.

PROFIL RAPIDE — TOP 5 EN 1 SECONDE
- Lancer ouvrir_top5_1s.bat.
- Ouvre par défaut les 5 paires Spot/USDT les plus actives selon le volume de cotation 24 h.
- Les bougies 1s proviennent directement de Binance Spot : historique REST interval=1s et flux WebSocket <symbol>@kline_1s.
- Les indicateurs et le calcul en direct travaillent sur les bougies 1s elles-mêmes : aucune conversion depuis 30s ou 1m.
- Le marché Spot est forcé pour ce timeframe. L'affichage du graphique montre les secondes.
- Paramètres : ouvrir_top5_1s.bat -DelayMs 1500 ou ouvrir_top5_1s.bat -Count 3 (maximum 5).

TIMEFRAMES DANS LE TERMINAL
- 1s est maintenant visible dans la barre des timeframes.
- 30s reste disponible comme mode expérimental agrégé à partir de bougies 1s Spot.
- 1m utilise les bougies natives Binance Spot.
- 1s et 30s sont Spot uniquement ; le bouton Futures est désactivé sur ces intervalles.

CORRECTIONS ET FONCTIONNALITÉS CONSERVÉES DE LA V5
- Interface complète et mode léger (barre d'onglets, Prévisions, dock et panneaux accessibles).
- Sélecteur « aucune » dans Prévisions.
- Mode figé et projections avec instantanés causaux, sélection/désélection de bougie.
- Prédiction finale calculée sur la fenêtre définie dans le panneau Mode projection.
- Bougies réelles de Prévisions pleines et opaques (vert/rouge) ; bougies prévues translucides, avec prévision de base et figées au premier plan.
- Affichage/masquage des bougies figées sans recentrage ni changement de zoom du graphique.

LIMITES / RESSOURCES
- Le Top 100 en 1m est gourmand en mémoire, CPU et connexions réseau. Commence par -Count 10 si nécessaire.
- Le Top 5 en 1s utilise cinq flux de bougies mis à jour chaque seconde ; la charge reste importante, mais nettement inférieure à 100 flux.
- Le classement est un classement de volume Spot/USDT sur 24 h au moment du lancement, pas un classement par capitalisation de marché.
- Les prédictions sont des scénarios statistiques calculés par le terminal ; elles ne garantissent pas le prix futur.

NOTE SUR BINANCE
Binance Spot documente nativement l'intervalle 1s pour les Klines REST ainsi que le flux WebSocket <symbol>@kline_1s. Le flux 1s est mis à jour chaque seconde. Le terminal utilise donc les données 1s directement pour le profil Top 5.


REFONTE DE L'ONGLET VARIANTES — V7
- L'onglet Variantes dans Prévisions est réorganisé en laboratoire lisible : état du calcul, compteurs, graphique, classement et fiches individuelles.
- Graphique : bougies réelles pleines, bougies prédites translucides pour la variante sélectionnée, six courbes activables séparément (modèle principal + cinq variantes).
- Sélecteur de variante et de type de prévision : moyenne de tous les recalculs ou prévision finale figée.
- Classement robuste : erreur absolue moyenne, erreur médiane, erreur maximale, biais signé, justesse directionnelle et fréquence de la prévision la plus proche ; témoin « prix inchangé » inclus.
- Les modèles sont présentés individuellement avec les indicateurs tirés, les indicateurs écartés, le nombre de voisins, la probabilité de hausse et les trois scénarios.
- Le graphique conserve la plage de zoom lors des rafraîchissements périodiques. « Nouveaux modèles » réinitialise uniquement l'historique comparatif des variantes.


CORRECTION DU PRIX PRÉDIT EN DIRECT — V7.1
- L’estimation de la bougie en cours est maintenant recalculée et dessinée à chaque cycle du moteur de projection, pendant toute la durée de la bougie.
- Elle ne disparaît plus entre les cycles parce que la variable d’affichage était remise à null jusqu’à la toute dernière seconde.
- À la dernière seconde, si le seuil de delta ouverture/clôture est respecté, l’estimation live est remplacée par la moyenne finale de la fenêtre configurée ; l’étiquette indique alors « moyenne finale ».
- Si le seuil final n’est pas respecté, l’estimation live reste visible jusqu’au renouvellement de la bougie, mais elle n’est pas enregistrée comme prévision finale figée.


VERSION V8 — BOT
- Le sélecteur Timeframe du bot propose 1m, 5m, 15m, 1h.
- Import des bougies exportées par le terminal (SYMBOLE_TF_spot.json, ex. BTCUSDT_5m_spot.json) : lues en plus des archives Binance. Seul le timeframe sélectionné est chargé pour éviter les doublons de volume.


VERSION V9 — REFONTE DE L'ONGLET « TRADE FICTIF » (BOT V3)
L'ancien onglet « Portefeuille fictif » (réseau de neurones, cycle de 20 s) est remplacé.

Moteur (bot_engine.js, exécuté dans un Web Worker : la page reste fluide)
- Prévisions à 1, 2, 3, 4 et 5 bougies par analogues (k plus proches voisins), comme la prédiction du graphique principal, mais avec plusieurs
  experts : momentum court, retour à la moyenne, bougie et flux, tendance et régime, synthèse, horaire, et indicateurs actifs du graphique
  (+ Fibonacci), chacun avec deux tailles de voisinage.
- Pondération en ligne : chaque expert est noté sur ses prévisions dont le résultat est connu ; seuls ceux qui gagnent récemment votent.
- Walk-forward : les 3 000 dernières bougies (réglable) sont reprévues avec les seules données de l'époque.
- Politique de trading (seuil, horizon, objectif, stop, stop suiveur, point mort, sortie sur retournement, prolongation) choisie parmi
  des dizaines de milliers d'essais sur une période de calibration, puis jugée sur la période la plus récente, jamais utilisée pour le choix.
- Contre le hasard : jusqu'à 5 000 traders qui entrent aux mêmes instants avec la même gestion, mais choisissent le sens à pile ou face.
- Garde-fou (désactivable) : le bot n'entre seul que si l'avantage est validé hors échantillon (≥ 30 trades, résultat positif après frais,
  t ≥ 1,5, mieux que 95 % des traders au hasard). Sinon il observe ; les trades forcés restent possibles.
- Le calcul ne s'arrête pas : après le démarrage, le Worker continue d'explorer des politiques et de simuler des traders au hasard,
  et la politique est réévaluée toutes les 240 nouvelles bougies.

Direct
- Prix suivi toutes les 400 ms depuis le graphique (flux WebSocket) ou, si le graphique affiche un autre marché, par Binance REST.
- Stop et objectif vérifiés à chaque mise à jour, stop suiveur et point mort déplacés en direct.
- Jusqu'à 4 prévisions par seconde « comme si la bougie fermait maintenant » : si elle se retourne contre la position, le stop est rapproché ;
  si l'objectif est presque atteint et la prévision toujours favorable, il est repoussé (2 fois au plus). Chaque déplacement est journalisé.
- Trajectoire prévue (5 bougies, bande interquartile) dessinée sur le graphique ; lignes entrée / stop / objectif ; marqueurs des trades.

Interface : indicateurs clés, prévision par horizon, position (barre stop → objectif, résultat latent), décision et jauge du seuil,
experts et leurs poids, courbe de capital (direct ou validation avec bande des traders au hasard), histogramme contre le hasard,
justesse par horizon (avec intervalle à 95 % et comparaison « prix inchangé »), journal détaillé, réglages.

Retiré : l'import d'archives data.binance.vision, le réseau de neurones et le calcul « objectif libre » de l'ancien onglet.
L'historique vient de Binance (5 000 à 40 000 bougies selon le réglage). Le 30s agrégé n'est pas pris en charge par le bot.


VERSION V9.1 — TACTIQUES DU BOT, RECHERCHE SUR DONNÉES RÉELLES
- Bot : deux tactiques. Scalp (horizons 1, 2, 3, 4, 5 bougies) et Swing (4, 8, 12, 20, 30 bougies : stop large, objectif modeste,
  ratio R:R pas forcément favorable). « Automatique » choisit scalp jusqu'au 5m et swing au-delà (Réglages > Tactique).
- Carte « Scénarios » : les 3 scénarios (haut, médian, bas) comme le mode projection, calculés sur les voisins de l'expert
  « indicateurs du graphique », et le scénario que le bot vise.
- Recherches dans docs/ (archives réelles Binance, calibration / hors échantillon, témoins au hasard) : voir docs/SYNTHESE_RECHERCHE.md.
  Scripts dans study/ (Node, sans dépendance) ; tests dans tests/.
- Agents critiques réutilisables dans .claude/agents/ (ergonomie pro, bot et environnement de trade).

VERSION V9.2 — PROJECTION RÉANCRÉE
- Mode projection : « Prévision à 1 bougie réancrée sur la dernière clôture » (par défaut). L’ancienne ligne moyenne faisait la moyenne
  de recalculs pris à des prix différents et traînait derrière le marché (elle semblait parier contre la dernière bougie). Voir docs/PROJECTION_AMELIORATIONS.md.
- Relancer les recherches chez soi (Node 18+, depuis le dossier terminal-local) :
    node study/telecharger.js BTCUSDT 1h 2019 donnees      (répéter pour 4h, 15m, 5m, ETHUSDT…)
    node study/zones_research.js donnees                     → docs/RECHERCHE_FVG_OB_FIBO.md
    node study/scenarios_research.js donnees                 → docs/RECHERCHE_SCENARIOS.md
    node study/bot_reel.js donnees                           → docs/BOT_DONNEES_REELLES.md
- Corrections du simulateur après la critique (docs/CRITIQUE_BOT.md, « Suite donnée ») : stop suiveur posé dès l'entrée et déplacé à la clôture,
  validation non rejugée en boucle (seuil durci à chaque jugement), témoin qui reprend les trades du bot à des instants tirés au hasard,
  ajustements en cours de bougie désactivés par défaut (non simulés).

VERSION V9.3 — CARNET ET DÉRIVÉS DONNÉS À LA PRÉDICTION
- Nouveau groupe d'indicateurs « Carnet et dérivés (direct) » (module app_live_feat.js), utilisable par le mode projection,
  les variantes et l'expert « indicateurs du graphique » du bot. Bouton « Donner ces données à la prédiction » dans Mode projection.
- Dérivés avec historique Binance (≈ 500 périodes) : funding, variation de l'open interest, ratio taker, ratio long/short, basis. Utilisables tout de suite.
- Carnet d'ordres (déséquilibre ±0,25 % et ±1 %, premier niveau, écart) et liquidations : pas d'historique chez Binance, donc mesurés
  automatiquement chaque seconde pendant que le terminal est ouvert et gardés dans le navigateur. La projection les utilise dès
  qu'il y a assez de bougies mesurées (≈ 200-250) ; avant, elle les ignore toute seule. Le carnet n'est pas reçu en mode léger (Top 5 / Top 100).

VERSION V9.6 — REMBOURSER LES FRAIS PUIS LAISSER COURIR
- Ratio minimum 1:1 : l'objectif n'est jamais plus près que le stop.
- Stratégie « rembourser les frais puis laisser courir » (Réglages du bot > Comportement, cochée par défaut ; aussi dans la politique manuelle
  et testée par la recherche de politique) : un trade en gain mais pas encore remboursé est prolongé (durée doublée une fois) ; dès que le prix
  dépasse le seuil de remboursement des frais (aller-retour + 0,02 %), le stop passe à ce seuil, l'objectif est retiré et le stop suit le plus
  haut en rendant au plus 0,25 % (réglable). Déplacements à la clôture des bougies, comme en simulation.
- Vague de backtests : LANCER_VAGUE_BACKTEST.bat, ligne « set "ARCHIVES=…" » pour utiliser tes archives (study/importer_archives.js
  convertit les zip/csv de data.binance.vision et les exports .json du terminal) ; périodes choisies automatiquement d'après les dates
  (60 % pour choisir, 40 % pour vérifier).

VAGUE « PISTES » (LANCER_VAGUE_PISTES.bat)
- Frais d'ordres limites 0,02 % par côté, timeframes 15m + 1h + 4h, 80 / 150 / 300 voisins, tactiques scalp et swing. Rapport : docs/VAGUE_PISTES.md.
- Options de study/vague_backtest.js : --frais=0.02 --k=80,150,300 --tactiques=scalp,swing --marches=15m,1h,4h --nom=XXX.

VERSION V9.8 — ONGLET « STRATÉGIE BOLLINGER »
- Simulation de portefeuille de la continuation Bollinger (entrée à la 1re clôture hors bande, stop de l'autre côté de la bougie de sortie
  + 0,5 ATR, sortie au retour de l'autre côté de la moyenne des bandes), sur les symboles et timeframes choisis, avec gestion du risque
  (capital, risque par trade, levier max, positions simultanées, frais).
- Deux versions côte à côte : sans bot et avec bot (filtre, protection au point mort dès +1 ATR, dosage facultatif), avec courbe de capital,
  résultat par année et la liste de tous les trades. Cliquer un trade le rejoue dans le graphique principal (Fibonacci, indicateurs et zones
  restent utilisables ; « Retour au direct » pour reprendre). Export CSV.
- Résultats mesurés sur archives : docs/STRATEGIE_BOLLINGER.md (study/strategie_bollinger.js).

VERSION V9.9 — COMPRESSIONS DES BANDES (SQUEEZE) DANS L'ONGLET « STRATÉGIE BOLLINGER »
- Carte « Compressions des bandes (squeeze) : les cas étudiés » : retrouve toutes les compressions avec les règles exactes de l'étude
  (docs/BOLLINGER_SQUEEZE.md, study/bollinger_squeeze.js) sur les symboles choisis (par défaut les 16 cryptos de l'étude), en 4h ou 1h,
  seuil 5 / 10 / 20 %. Classement petite / grosse crypto selon le volume moyen (50 M$ par jour), frais différents pour chaque groupe.
- Tableau de synthèse : mouvement qui suit (comparé à des instants quelconques), côté de la 1re cassure, réussite de chaque indice
  (%B, RSI, SMA 50, flux acheteur) avec son témoin hors compression, résultats des trades « sur la cassure » et « anticipé ».
- Liste de toutes les compressions (filtre petites / grosses / marché, tri, export CSV). Cliquer une ligne la rejoue dans le graphique :
  bandes de Bollinger et leur largeur affichées, marqueurs compression / cassure / sortie, bandes au moment de la compression en lignes.

VERSION V9.10 — COMPRESSION + CASSURE, MÉTHODE DE ZONE
- Carte « Compressions » : nouveau mode « Chaque cassure pendant une compression » (par défaut, rang 20 %) : toute 1re clôture hors des
  bandes 20 × 2 alors que les bandes étaient serrées juste avant, même après une fausse cassure, avec la durée de la compression,
  jusqu'où le prix est allé avant le stop (en R et en %), et deux sorties (retour à la moyenne / laisser courir, stop suiveur 3 ATR).
  Filtre « compression depuis au moins N bougies ». Replay : début de compression, cassure, plus loin avant le stop, sorties, lignes 1 R / 3 R / 10 R.
  L'ancien mode « Début de compression » reste disponible. Étude : docs/BOLLINGER_COMPRESSION_CASSURE.md.
- Onglet « Stratégie Bollinger » : période et multiplicateur des bandes libres. « Méthode de zone » : simule tous les réglages d'une zone
  (période de… à…, multiplicateur de… à…, 3 à 6 valeurs par côté) sur les mêmes bougies, en grille colorée (avec / sans bot, toute la
  période / avant juillet 2024 / après), avec le nombre de réglages gagnants et le meilleur voisinage. Cliquer une case affiche ses trades.
  Zone conseillée : période 60 à 70, multiplicateur 2,8 à 3 (docs/BOLLINGER_REGLAGES.md). Le replay affiche les bandes du réglage choisi.
- Cryptos à bas prix : l'axe des prix et les panneaux gardent assez de décimales (plus de « 0.01 » partout).
- Un Fibonacci manuel reste attaché à son symbole (il ne s'affiche plus sur une autre crypto avec des pourcentages absurdes).

VERSION V9.11 — STOP À LA BANDE OPPOSÉE, FILTRE « COMPRESSION FAIBLE »
- Onglet « Stratégie Bollinger », choix de la sortie : retour à la moyenne (d'origine), stop à la bande opposée à celle cassée (suit les
  bandes), stop à la bande opposée qui ne recule jamais, ou clôture au-delà de la bande opposée (150 bougies max pour ces trois).
- Case « Seulement après une compression faible » : rang de la largeur des bandes ≤ X % (50 % par défaut) et pente de la moyenne des
  bandes entre deux valeurs (0,3 à 2 ATR sur 10 bougies, dans le sens de la cassure). Changer la sortie ou le filtre recalcule tout de
  suite (sans retélécharger) ; la méthode de zone et le replay en tiennent compte. Mesures : docs/BOLLINGER_BANDE_OPPOSEE.md.

VERSION V9.12 — LONGUE COMPRESSION, STRATÉGIES PRÊTES, DIAGNOSTIC PAR MARCHÉ
- « Stratégie prête » : continuation d'origine (20 × 2,5), zone conseillée (65 × 2,9), longue compression (≥ 20 bougies, 20 × 2, laisser courir),
  stop à la bande opposée (20 × 2 + compression faible). Nouveaux réglages : « compression depuis au moins N bougies », sens (achats / ventes),
  sortie « laisser courir » (stop suiveur 3 ATR). Étude de confirmation sur 13 cryptos jamais testées : docs/BOLLINGER_LONGUE_COMPRESSION.md.
- Tableau « Par marché » : date de début des trades, nombre, espérance, résultat, frais payés, stop médian et poids des frais en R.
  « Résultat par année » détaille chaque timeframe. Alerte quand les marchés ne couvrent pas la même période, et case « Même période pour
  tous les marchés » (un 1h ou un 15m couvre bien moins d'années qu'un 4h pour le même nombre de bougies).

VERSION V9.13 — MEILLEURS RÉGLAGES PAR DÉFAUT
- Onglet « Stratégie Bollinger » : réglages de base = la meilleure stratégie mesurée (bandes 65 × 2,9, sortie à la moyenne, 4h seul).
  Appliqué une fois aux anciens réglages enregistrés. Les stratégies prêtes ★ indiquent la meilleure et la 2e.

VERSION V9.14 — WALLET SAVER ET SIMULATIONS DE GESTION DU RISQUE
- Wallet saver : X % des gains de chaque trade gagnant mis de côté (5 % par défaut), jamais réutilisé pour trader. Encadré doré en haut des
  résultats (montant final avec et sans bot, capital de trading, total), courbe dorée sur le graphique de capital, KPI « dont wallet saver ».
- Bouton « Tester N simulations » (1 à 10 000) : stratégie fixée sur la meilleure (65 × 2,9, sortie à la moyenne, marchés 4h), gestion du
  risque tirée au hasard (risque 0,25 à 5 %, levier 1 à 20, 1 à 10 positions ; wallet saver 0 à 50 % si « automatique »). Classement prudent
  (croissance ÷ pire baisse) ou par total final ; tes réglages actuels sont toujours dans la liste ; colonne « Après juillet 2024 » ;
  cliquer une ligne applique ses réglages.

VERSION V9.15 — CORRECTION DU PORTEFEUILLE MULTI-CRYPTOS
- Correction d'un biais : quand plusieurs marchés donnaient un signal sur la même bougie, la simulation servait d'abord les trades qui
  finissaient le plus vite (souvent des stops), ce qui utilisait le futur et favorisait les perdants. À égalité, ordre par rang de volume puis
  par nom. Effet négligeable avec 2 à 4 marchés, important avec beaucoup de symboles (onglet Stratégie Bollinger, tableau par année).
- Étude top 100 avec frais OKX : docs/ETUDE_TOP100_OKX.md (la stratégie marche sur BTC + top 30, pas au-delà ; « mèche rejetée » perdante).

VERSION V9.16 — FILTRES ISSUS DE L'AUTOCRITIQUE
- Stratégie Bollinger : cases « cassure franche » (clôture ≥ 0,3 ATR au-delà de la bande 20 × 2, sens de l'EMA 200) et « anti-épuisement »
  (pas d'entrée sur bougie > 2,5 ATR, volume > 4 × la moyenne ou mèche contre le trade > 30 %). Activées dans la stratégie ★ conseillée et
  dans le test de N simulations. Réglages de base : risque 0,75 %, 5 positions. Étude : docs/AUTOCRITIQUE_CASSURES.md.
- Moteur : mises fixes en dollars (stakeUsd) et risque fixe en dollars (riskUsd) dans la simulation de portefeuille (études de risque).

VERSION V9.17 — FILTRE « VRAIE CASSURE » (2E AUTOCRITIQUE, 200 TRADES REGARDÉS)
- Nouvelle case « vraie cassure » : pas de cassure due à une bande 65 qui se resserre vers le prix (5 bougies), ni à plus de 10 ATR de
  l'EMA 200. Activée dans la stratégie ★ conseillée et dans le test de N simulations. Études : docs/AUTOCRITIQUE_CASSURES_2.md,
  docs/VERIF_REJET_CASSURE.md (ajouter la mèche rejetée ruine le portefeuille).

VERSION V9.18 — CORRÉLATION AVEC BTC
- Case « Protection BTC » (Stratégie Bollinger) : pour une crypto corrélée à BTC (> 0,6 sur 180 bougies), sortie d'un trade déjà gagnant quand
  BTC fait −1,5 ATR contre le trade sur 6 bougies. Même résultat environ, pire baisse 25 % → 16 % (docs/CORRELATION_BTC.md). BTC est
  téléchargé automatiquement pour chaque timeframe.

VERSION V9.19 — BOT FICTIF EN DIRECT (GITHUB ACTIONS) ET TEST 1H
- live/ : bot de trading fictif lancé toutes les 4 h par GitHub Actions (.github/workflows/bot_fictif.yml) sur le top 30 du moment, avec le
  moteur du logiciel ; rapport dans live/RAPPORT.md. Mode d'emploi : live/LISEZMOI.md (il faut fusionner dans main pour qu'il tourne seul).
- Test de la stratégie en 1h : docs/TEST_1H.md (rester en 4h).

VERSION V9.20 — 1H AMÉLIORÉE (AUTOCRITIQUE) ET ENTRÉE 1H DES TRADES 4H
- Stratégie Bollinger : réglages « stop = bougie + X ATR », « durée max » et « volume de cassure ≥ X × la moyenne 24 bougies ».
  Nouvelle stratégie prête « ★ 1h » (260 × 2,9 + filtres, volume ≥ 2 ×, stop 2 ATR, 160 bougies). Études : docs/AUTOCRITIQUE_1H.md,
  docs/ENTREE_1H.md (placer l'entrée 4h en 1h n'apporte rien).

VERSION V9.21 — « PREMIÈRE CASSURE » (3E AUTOCRITIQUE, GARDE-FOUS ANTI-SURAPPRENTISSAGE)
- Réglage « première cassure » : aucune clôture au-delà de la bande dans les N bougies précédentes (25 en 4h, 100 en 1h, activé dans les
  stratégies ★ et dans le bot en direct). 4h : +140 % → +156 % depuis juillet 2024 ; 1h : +60 % → +90 %. Étude : docs/AUTOCRITIQUE_1H_3.md.
