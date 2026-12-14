# Touche de la bande basse de Bollinger en 15 min — protocole (figé avant le premier lancement)

Écrit le 14 décembre 2026, avant tout calcul de résultat. Méthode : skill `.claude/skills/createur-strategie-crypto`. Demande : repartir de zéro en 15 min en gardant les Bollinger ; 100 images de situations où le prix touche la bande basse (bougies d'avant **et** d'après), avec les indicateurs visuels et le contexte de tous les indicateurs du terminal ; analyse ; puis, plus tard, 100 images coupées pile au moment du contact (pendant la bougie).

## Données et découpage du temps

- Bougies 15 min Binance spot (archives mensuelles), top 30 de chaque année (`study/univers_top100.json`), plus BTC.
- **Observation (galerie et mesures) : 2020-2023.**
- **Validation (une fois, plus tard) : 2024-2025.** **Test final (une fois) : 2026 + cryptos n° 31-100.** Rien de 2024-2026 n'est chargé dans cette phase.

## La situation étudiée (calculable sur le moment)

- Bollinger 20 × 2 sur la clôture (réglage par défaut de TradingView).
- **Touche** : le plus bas de la bougie i descend au niveau de la bande basse ou en dessous (bande calculée avec la bougie i, comme l'affiche le graphique à sa clôture).
- **Première touche** : aucune des 10 bougies précédentes (2 h 30) n'a touché la bande basse. Sinon une même descente le long de la bande donnerait des dizaines de « touches ».
- La crypto doit être dans le top 30 de son année.

## Ce qui suit la touche (mesuré à partir de la clôture de la bougie i, 32 bougies = 8 h)

- **Rebond** : le prix atteint la moyenne de Bollinger (valeur au moment de la touche) avant de descendre 1 ATR sous le plus bas de la bougie de touche.
- **Continuation** : il descend d'abord 1 ATR sous ce plus bas.
- **Rien** : ni l'un ni l'autre en 32 bougies.
- En plus : variation à +4, +16, +32 bougies en ATR, plus grande hausse et plus grande baisse (MFE / MAE) sur 32 bougies.
- **Frais** : coût d'un aller-retour au marché (0,1 % par côté + glissement 0,01 % top 10 / 0,03 % n° 11-30) exprimé en ATR 15 min, donné à côté de chaque résultat.

## Témoins

- **Hasard** : bougies 15 min tirées au hasard dans la même crypto et la même année (hors touches), mêmes mesures après.
- **Rebonds contre continuations** : pour chaque indicateur, AUC entre les deux groupes sur **toutes** les premières touches 2020-2023 (pas seulement les 100 images). Une impression tirée des images n'a de valeur que si elle sépare les deux groupes sur l'ensemble.

## Galerie de 100 images

- Tirage au hasard (graine 20261214) parmi les premières touches 2020-2023 : 25 par année, au plus 3 par crypto.
- Chaque image : 60 bougies avant, la bougie de touche (repérée), 40 après.
- Panneau prix : Bollinger 20 × 2, EMA 50 et 200, VWAP du jour, Supertrend (10, 3), pivots journaliers, FVG et order blocks actifs, Fibonacci de la dernière jambe ZigZag. Panneaux : volume (couleur selon la part acheteuse), RSI 14 + Stoch RSI, MACD (12, 26, 9).
- Panneau texte : la valeur de tous les indicateurs du terminal **à la clôture de la bougie de touche** (rien du futur), plus le contexte 1h, 4h et BTC, et l'issue (rebond / continuation / rien).

## Analyse

1. Regarder les 100 images et noter les impressions (avec la limite connue : les yeux ne battent pas le hasard, `MOUVEMENTS_1000.md`).
2. Transformer chaque impression en mesure chiffrée et la mesurer sur toutes les touches 2020-2023 : part de rebonds, AUC, résultat moyen en ATR comparé au coût des frais, t sur les sommes par semaine.
3. Rien n'est retenu comme règle à ce stade : les pistes éventuelles passeront par un protocole de règles, puis la validation 2024-2025 et le test final.
