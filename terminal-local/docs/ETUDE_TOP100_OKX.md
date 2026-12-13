# Étude top 100, frais OKX : stratégie actuelle et « mèche rejetée »

Archives Binance spot 4h, 352 paires USDT ayant été dans le top 100 au moins une année (2020-2026). **Univers sans biais du survivant** : chaque année, les 100 paires les plus échangées en décembre précédent ; un trade ne compte que si la crypto est dans le top 100 de son année, et sa tranche (BTC, n° 2 à 10, 11 à 30, 31 à 100) est son rang de cette année. Frais OKX spot : maker 0,08 %, taker 0,10 %, plus glissement sur les ordres au marché (0,01 % top 10, 0,03 % 11-30, 0,05 % 31-100). Résultats : avant juillet 2024 → après. Script : `study/etude_top100.js`.

## En bref

1. **Ton intuition est juste : hors du top 30, la stratégie ne marche pas.**
   - **Bollinger 65 × 2,9 :** BTC +0,76 puis +0,32 R par trade ; n° 2 à 10 +0,18 puis +0,14 R ; n° 11 à 30 +0,19 puis +0,19 R ; **n° 31 à 100 +0,06 puis −0,01 R** (avant puis après juillet 2024).
   - **En portefeuille** (risque 1 %, levier 5, 5 positions) après juillet 2024 : BTC + top 10 +46 %, top 30 +67 %, **top 100 seulement +9 %** avec une baisse de 44 % (77 % avant 2024).
   - **La longue compression** suit le même schéma : très bonne sur le top 10 et le top 30, faible au-delà.
2. **Avec les frais OKX, la stratégie d’origine 20 × 2,5 devient trop juste** (+0,04 à +0,07 R par trade hors BTC). **65 × 2,9 reste la bonne** : elle fait 2 à 3 fois moins de trades, donc paie 2 à 3 fois moins de frais.
3. **La « mèche rejetée » ne marche pas, même sans aucun frais.**
   - Résultat : −0,04 à −0,20 R par trade **avant frais**, −0,18 à −0,40 R après, sur toutes les tranches et les deux périodes.
   - 62 % des trades touchent le stop serré, et le retour à la moyenne n’arrive qu’une fois sur quatre (TP1 + TP2 : 26 %).
   - Ce n’est pas un défaut du calcul : avec le vrai chemin 15 minutes, le résultat est identique (−0,23 R).
   - **Le retournement après le stop ne sauve pas la stratégie** : les trades de retournement seuls sont proches de zéro ou négatifs (−0,15 à +0,08 R).
   - Un stop plus large (1 ATR) perd moins, mais perd quand même.
4. **Levier et gestion du risque : le levier ne crée pas de gain.**
   - Il ne sert que si la position voulue dépasse le capital. Sur 65 × 2,9, au-delà d’un levier de 3, rien ne change.
   - **Le vrai réglage, c’est le risque par trade.** À 0,5 % : +250 % et 21 % de baisse. À 1 % : +671 % et 39 % de baisse. À 2 % ou plus : baisses de 70 à 90 %.
   - Sur une stratégie qui perd (la mèche), le levier ne fait que perdre plus vite : −100 % dans toutes les cases.

**Recommandation pour le bot en direct :** stratégie 65 × 2,9 (et/ou longue compression) sur **BTC + le top 30 du moment**, risque 0,5 à 1 % par trade, levier 3, 5 positions maximum, frais OKX (maker 0,08 % / taker 0,10 %, à vérifier sur ton compte). Pas de « mèche rejetée ».

**Correction importante (biais trouvé pendant cette étude) :** quand plusieurs cryptos donnaient un signal sur la même bougie, la simulation de portefeuille servait d’abord les trades qui se terminaient le plus vite, souvent des stops. C’était une information du futur, qui favorisait les perdants. C’est corrigé dans `app/strat_engine.js` et donc aussi dans le logiciel : à égalité, la crypto la mieux classée en volume passe en premier. L’effet était négligeable avec 2 à 4 marchés (BTC/ETH : 674 085 $ → 675 361 $), mais important avec beaucoup de cryptos. Voir la correction de docs/BOLLINGER_LONGUE_COMPRESSION.md.

## 1. La stratégie actuelle sur le top 100

| Stratégie | BTC | n° 2 à 10 | n° 11 à 30 | n° 31 à 100 |
|---|---|---|---|---|
| Bollinger 20 × 2,5 (d’origine), sortie à la moyenne | +0.29 R <small>(t 1.9, 243)</small> → +0.36 R <small>(t 0.8, 128)</small> | +0.07 R <small>(t 1.7, 2036)</small> → +0.06 R <small>(t 1.1, 1115)</small> | +0.04 R <small>(t 1.3, 4402)</small> → +0.07 R <small>(t 1.7, 2300)</small> | -0.03 R <small>(t -2.0, 14285)</small> → +0.03 R <small>(t 1.4, 7871)</small> |
| Bollinger 65 × 2,9, sortie à la moyenne | +0.76 R <small>(t 2.5, 75)</small> → +0.32 R <small>(t 1.0, 44)</small> | +0.18 R <small>(t 2.2, 755)</small> → +0.14 R <small>(t 1.5, 384)</small> | +0.19 R <small>(t 2.6, 1639)</small> → +0.19 R <small>(t 2.4, 774)</small> | +0.06 R <small>(t 2.1, 5396)</small> → -0.01 R <small>(t -0.2, 2701)</small> |
| Longue compression (≥ 20 b.), laisser courir | +0.55 R <small>(t 1.0, 30)</small> → -0.31 R <small>(t -0.9, 16)</small> | +0.19 R <small>(t 1.5, 288)</small> → +0.64 R <small>(t 2.7, 149)</small> | +0.28 R <small>(t 2.7, 595)</small> → +0.42 R <small>(t 2.4, 247)</small> | +0.17 R <small>(t 2.9, 2049)</small> → +0.05 R <small>(t 0.7, 868)</small> |
| *Bollinger 65 × 2,9 sur le top 100 d’aujourd’hui (biaisé, pour comparer)* | +0.76 R <small>(t 2.5, 75)</small> → +0.32 R <small>(t 1.0, 44)</small> | +0.40 R <small>(t 3.3, 503)</small> → +0.18 R <small>(t 1.5, 316)</small> | +0.23 R <small>(t 2.0, 655)</small> → +0.03 R <small>(t 0.3, 531)</small> | +0.23 R <small>(t 2.7, 1431)</small> → +0.06 R <small>(t 1.2, 1763)</small> |

## 2. « Mèche rejetée » : retour vers la moyenne

*Espérance par trade. 1 R = distance entre l’entrée et le stop serré (au-delà de la mèche).*

| Variante | BTC | n° 2 à 10 | n° 11 à 30 | n° 31 à 100 |
|---|---|---|---|---|
| Bandes 20 × 2, stop fixe | -0.40 R <small>(t -8.2, 802)</small> → -0.34 R <small>(t -4.9, 443)</small> | -0.18 R <small>(t -9.9, 7099)</small> → -0.21 R <small>(t -8.2, 3854)</small> | -0.20 R <small>(t -16.9, 16030)</small> → -0.20 R <small>(t -12.1, 8562)</small> | -0.18 R <small>(t -27.2, 53922)</small> → -0.22 R <small>(t -25.4, 29876)</small> |
| 20 × 2, stop au prix d’entrée après TP1 | -0.39 R <small>(t -8.3, 852)</small> → -0.33 R <small>(t -5.0, 463)</small> | -0.19 R <small>(t -11.2, 7720)</small> → -0.20 R <small>(t -8.2, 4112)</small> | -0.21 R <small>(t -18.2, 17342)</small> → -0.21 R <small>(t -13.3, 9288)</small> | -0.18 R <small>(t -29.7, 58701)</small> → -0.23 R <small>(t -27.1, 32098)</small> |
| 20 × 2,5, stop fixe | -0.36 R <small>(t -5.3, 573)</small> → -0.20 R <small>(t -1.8, 299)</small> | -0.19 R <small>(t -8.6, 4987)</small> → -0.25 R <small>(t -8.0, 2620)</small> | -0.22 R <small>(t -14.8, 11015)</small> → -0.16 R <small>(t -7.1, 5532)</small> | -0.20 R <small>(t -25.2, 36725)</small> → -0.22 R <small>(t -18.4, 19174)</small> |
| 20 × 2 + **retournement** si le stop est touché | -0.13 R <small>(t -1.6, 845)</small> → -0.30 R <small>(t -3.6, 481)</small> | -0.16 R <small>(t -6.9, 7756)</small> → -0.11 R <small>(t -3.0, 4223)</small> | -0.18 R <small>(t -11.2, 17293)</small> → -0.16 R <small>(t -7.6, 9238)</small> | -0.19 R <small>(t -22.8, 58329)</small> → -0.17 R <small>(t -15.9, 31705)</small> |
|   ↳ dont les trades de retournement seuls | +0.22 R <small>(t 1.1, 319)</small> → -0.24 R <small>(t -1.5, 185)</small> | -0.05 R <small>(t -1.0, 2942)</small> → +0.08 R <small>(t 1.0, 1597)</small> | -0.07 R <small>(t -2.0, 6568)</small> → -0.06 R <small>(t -1.4, 3506)</small> | -0.15 R <small>(t -7.8, 21763)</small> → -0.06 R <small>(t -2.7, 12033)</small> |
| 20 × 2,5 + retournement | -0.20 R <small>(t -2.3, 698)</small> → -0.10 R <small>(t -0.6, 364)</small> | -0.11 R <small>(t -3.9, 5870)</small> → -0.13 R <small>(t -3.4, 3093)</small> | -0.18 R <small>(t -10.0, 13164)</small> → -0.09 R <small>(t -3.1, 6586)</small> | -0.20 R <small>(t -19.4, 43989)</small> → -0.15 R <small>(t -11.6, 22983)</small> |
|   ↳ dont les trades de retournement seuls | +0.11 R <small>(t 0.6, 282)</small> → +0.23 R <small>(t 0.6, 144)</small> | +0.04 R <small>(t 0.7, 2277)</small> → +0.07 R <small>(t 0.9, 1212)</small> | -0.10 R <small>(t -2.6, 5144)</small> → +0.04 R <small>(t 0.6, 2529)</small> | -0.17 R <small>(t -7.6, 16812)</small> → -0.06 R <small>(t -2.4, 8937)</small> |
| *20 × 2, cas favorable : objectif avant stop dans la même bougie* | -0.35 R <small>(t -6.9, 801)</small> → -0.29 R <small>(t -4.1, 441)</small> | -0.16 R <small>(t -8.8, 7095)</small> → -0.18 R <small>(t -7.0, 3851)</small> | -0.16 R <small>(t -13.5, 15973)</small> → -0.17 R <small>(t -10.3, 8535)</small> | -0.14 R <small>(t -21.6, 53769)</small> → -0.20 R <small>(t -21.8, 29796)</small> |
| *20 × 2 sans aucun frais (contrôle)* | -0.20 R <small>(t -4.1, 802)</small> → -0.08 R <small>(t -1.2, 443)</small> | -0.05 R <small>(t -2.8, 7099)</small> → -0.04 R <small>(t -1.4, 3854)</small> | -0.07 R <small>(t -5.9, 16030)</small> → -0.06 R <small>(t -3.9, 8562)</small> | -0.04 R <small>(t -6.2, 53922)</small> → -0.07 R <small>(t -8.3, 29876)</small> |
| 20 × 2, stop plus large : 1 ATR au-delà de la mèche | -0.12 R <small>(t -3.0, 555)</small> → -0.08 R <small>(t -1.5, 313)</small> | -0.10 R <small>(t -7.1, 4960)</small> → -0.12 R <small>(t -6.2, 2725)</small> | -0.12 R <small>(t -12.9, 11092)</small> → -0.09 R <small>(t -7.3, 5866)</small> | -0.09 R <small>(t -18.0, 37287)</small> → -0.12 R <small>(t -16.8, 20287)</small> |

Stop médian : **2.45 %** du prix. Frais d’un aller-retour ≈ 0,18 à 0,30 % → **0.07 à 0.12 R perdus par trade rien qu’en frais**. Issues des trades (20 × 2) : TP1 + TP2 26 % · stop après TP1 9 % · stop 62 % · délai (40 bougies) 1 % · TP1 puis délai 2 %.

**Vérification avec le vrai chemin 15 minutes** (12 cryptos, mêmes trades 20 × 2) : stop d’abord (prudent) -0.23 R <small>(t -18.1, 14167)</small> · **chemin réel -0.23 R <small>(t -17.3, 14167)</small>** · objectif d’abord (favorable) -0.21 R <small>(t -15.8, 14123)</small>.

## 3. Gestion du risque : risque par trade × levier × positions

*Portefeuille 10 000 $, toutes les tranches du top 100 sauf mention ; 2020-2026 en continu. Chaque case : résultat · pire baisse · trades pris.*


**Bollinger 65 × 2,9 — BTC et top 30, 5 positions max**

| Risque / trade | Levier 1 | Levier 3 | Levier 5 | Levier 10 | Levier 20 |
|---|---|---|---|---|---|
| 0,5 % | +252 % · baisse 21 % · 1686 tr. | +250 % · baisse 21 % · 1686 tr. | +250 % · baisse 21 % · 1686 tr. | +250 % · baisse 21 % · 1686 tr. | +250 % · baisse 21 % · 1686 tr. |
| 1 % | +542 % · baisse 42 % · 1655 tr. | +671 % · baisse 39 % · 1686 tr. | +671 % · baisse 39 % · 1686 tr. | +671 % · baisse 39 % · 1686 tr. | +671 % · baisse 39 % · 1686 tr. |
| 2 % | +199 % · baisse 71 % · 1405 tr. | +1248 % · baisse 71 % · 1683 tr. | +1268 % · baisse 71 % · 1686 tr. | +1266 % · baisse 71 % · 1686 tr. | +1266 % · baisse 71 % · 1686 tr. |
| 3 % | +59 % · baisse 73 % · 1150 tr. | +469 % · baisse 90 % · 1652 tr. | +839 % · baisse 88 % · 1685 tr. | +743 % · baisse 89 % · 1686 tr. | +743 % · baisse 89 % · 1686 tr. |

**Bollinger 20 × 2,5 — BTC et top 30, 5 positions max**

| Risque / trade | Levier 1 | Levier 3 | Levier 5 | Levier 10 | Levier 20 |
|---|---|---|---|---|---|
| 0,5 % | +29 % · baisse 49 % · 3845 tr. | +52 % · baisse 48 % · 3855 tr. | +52 % · baisse 48 % · 3855 tr. | +52 % · baisse 48 % · 3855 tr. | +52 % · baisse 48 % · 3855 tr. |
| 1 % | -2 % · baisse 73 % · 3658 tr. | +10 % · baisse 77 % · 3854 tr. | +27 % · baisse 76 % · 3855 tr. | +27 % · baisse 76 % · 3855 tr. | +27 % · baisse 76 % · 3855 tr. |
| 2 % | -74 % · baisse 91 % · 2899 tr. | -76 % · baisse 96 % · 3811 tr. | -83 % · baisse 97 % · 3852 tr. | -77 % · baisse 97 % · 3855 tr. | -77 % · baisse 97 % · 3855 tr. |
| 3 % | -90 % · baisse 96 % · 2301 tr. | -97 % · baisse 100 % · 3645 tr. | -99 % · baisse 100 % · 3833 tr. | -99 % · baisse 100 % · 3855 tr. | -99 % · baisse 100 % · 3855 tr. |

**Mèche rejetée 20 × 2 + retournement — BTC et top 30, 5 positions max**

| Risque / trade | Levier 1 | Levier 3 | Levier 5 | Levier 10 | Levier 20 |
|---|---|---|---|---|---|
| 0,5 % | -100 % · baisse 100 % · 9481 tr. | -100 % · baisse 100 % · 10149 tr. | -100 % · baisse 100 % · 10153 tr. | -100 % · baisse 100 % · 10153 tr. | -100 % · baisse 100 % · 10153 tr. |
| 1 % | -100 % · baisse 100 % · 7286 tr. | -100 % · baisse 100 % · 10043 tr. | -100 % · baisse 100 % · 10127 tr. | -100 % · baisse 100 % · 10153 tr. | -100 % · baisse 100 % · 10153 tr. |
| 2 % | -100 % · baisse 100 % · 4641 tr. | -100 % · baisse 100 % · 8653 tr. | -100 % · baisse 100 % · 9824 tr. | -100 % · baisse 100 % · 10127 tr. | -100 % · baisse 100 % · 10153 tr. |
| 3 % | -100 % · baisse 100 % · 3507 tr. | -100 % · baisse 100 % · 7191 tr. | -100 % · baisse 100 % · 8977 tr. | -100 % · baisse 100 % · 10080 tr. | -100 % · baisse 100 % · 10150 tr. |

**Mèche rejetée 20 × 2, stop fixe (sans retournement) — BTC et top 30, 5 positions max**

| Risque / trade | Levier 1 | Levier 3 | Levier 5 | Levier 10 | Levier 20 |
|---|---|---|---|---|---|
| 0,5 % | -100 % · baisse 100 % · 9964 tr. | -100 % · baisse 100 % · 10765 tr. | -100 % · baisse 100 % · 10760 tr. | -100 % · baisse 100 % · 10760 tr. | -100 % · baisse 100 % · 10760 tr. |
| 1 % | -100 % · baisse 100 % · 7689 tr. | -100 % · baisse 100 % · 10601 tr. | -100 % · baisse 100 % · 10759 tr. | -100 % · baisse 100 % · 10760 tr. | -100 % · baisse 100 % · 10760 tr. |
| 2 % | -100 % · baisse 100 % · 5129 tr. | -100 % · baisse 100 % · 9149 tr. | -100 % · baisse 100 % · 10399 tr. | -100 % · baisse 100 % · 10759 tr. | -100 % · baisse 100 % · 10760 tr. |
| 3 % | -100 % · baisse 100 % · 3904 tr. | -100 % · baisse 100 % · 7622 tr. | -100 % · baisse 100 % · 9473 tr. | -100 % · baisse 100 % · 10676 tr. | -100 % · baisse 100 % · 10763 tr. |

**Avant / après juillet 2024 (risque 1 %, levier 5, 5 positions max)**

| Stratégie | Univers | Avant juillet 2024 | Après |
|---|---|---|---|
| Bollinger 20 × 2,5 | BTC + top 10 | +177 % · baisse 34 % · 1732 tr. | +31 % · baisse 54 % · 930 tr. |
| Bollinger 20 × 2,5 | top 30 | -28 % · baisse 76 % · 2539 tr. | +76 % · baisse 50 % · 1316 tr. |
| Bollinger 20 × 2,5 | top 100 | -79 % · baisse 86 % · 3184 tr. | -46 % · baisse 74 % · 1650 tr. |
| Bollinger 65 × 2,9 | BTC + top 10 | +316 % · baisse 26 % · 695 tr. | +46 % · baisse 32 % · 345 tr. |
| Bollinger 65 × 2,9 | top 30 | +361 % · baisse 39 % · 1155 tr. | +67 % · baisse 33 % · 531 tr. |
| Bollinger 65 × 2,9 | top 100 | +43 % · baisse 77 % · 1679 tr. | +9 % · baisse 44 % · 840 tr. |
| Longue compression | BTC + top 10 | +50 % · baisse 27 % · 297 tr. | +72 % · baisse 24 % · 157 tr. |
| Longue compression | top 30 | +106 % · baisse 46 % · 661 tr. | +49 % · baisse 35 % · 314 tr. |
| Longue compression | top 100 | -49 % · baisse 71 % · 1188 tr. | +58 % · baisse 56 % · 577 tr. |
| Mèche rejetée 20 × 2 | BTC + top 10 | -100 % · baisse 100 % · 5797 tr. | -100 % · baisse 100 % · 3112 tr. |
| Mèche rejetée 20 × 2 | top 30 | -100 % · baisse 100 % · 6930 tr. | -100 % · baisse 100 % · 3834 tr. |
| Mèche rejetée 20 × 2 | top 100 | -100 % · baisse 100 % · 7426 tr. | -100 % · baisse 100 % · 4144 tr. |
| Mèche rejetée 20 × 2 + retournement | BTC + top 10 | -100 % · baisse 100 % · 5763 tr. | -100 % · baisse 100 % · 3105 tr. |
| Mèche rejetée 20 × 2 + retournement | top 30 | -100 % · baisse 100 % · 6553 tr. | -100 % · baisse 100 % · 3579 tr. |
| Mèche rejetée 20 × 2 + retournement | top 100 | -100 % · baisse 100 % · 6787 tr. | -100 % · baisse 100 % · 3724 tr. |
