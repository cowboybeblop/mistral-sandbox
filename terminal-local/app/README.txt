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
