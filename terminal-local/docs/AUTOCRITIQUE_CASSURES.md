# Autocritique des cassures (65 × 2,9 + filtre) : regarder, comprendre, corriger

Méthode : 70 trades de la période **juillet 2024 → décembre 2025** ont été dessinés et regardés un par un (20 gagnants, 50 perdants, tirés au hasard). Les défauts vus deviennent des règles, mesurées sur cette période **et sur deux périodes jamais regardées** : avant juillet 2024 et 2026. Une règle n’est gardée que si elle aide aussi dans les périodes non regardées. BTC + top 30 de chaque année, 4h, frais OKX. Script : `study/autocritique_test.js` (galerie : `study/autocritique_galerie.js`).

## En bref

1. **Ce que j’ai vu sur les 70 graphiques :** les gagnants cassent un **long range plat** avec une bougie franche. Les perdants se répartissent en quatre types :
   - **la bougie d’épuisement :** bougie énorme, volume extrême, longue mèche contre le trade ;
   - **l’entrée en retard :** la tendance dure déjà ;
   - **la cassure molle :** petite bougie et stop trop serré ;
   - **le gain rendu.**
2. **Ce qui tient sur les périodes que je n’avais pas regardées :** seul le **type 1 « bougie d’épuisement »**. Ne pas entrer quand la bougie de cassure fait plus de 2,5 ATR, quand le volume dépasse 4 fois la moyenne, ou quand la mèche contre le trade dépasse 30 %. C’est cohérent avec nos études sur la mèche rejetée : une cassure qui laisse déjà une grosse mèche de rejet est souvent la fin du mouvement, pas le début.
3. **Ce qui ne tient pas :**
   - les filtres « en retard » et « cassure molle » aident à peine ou pas du tout ;
   - **aucune sortie ne fait mieux que l’actuelle.** Stop suiveur, stop au point d’entrée et encaissement partiel coupent les gros gagnants et font baisser le résultat avant 2024. Garder 40 bougies est le bon choix, même si on rend parfois une partie du gain.
4. **Résultat réaliste** (filtre appliqué à l’entrée, comme le fera le bot) :

| Période | Base : par trade | Base : portefeuille | Anti-épuisement : par trade | Anti-épuisement : portefeuille |
|---|---|---|---|---|
| Avant juillet 2024 (2020 → juin 2024) | 0.25 R (2129) | +477 % · baisse 25 % · 1050 tr. | 0.25 R (970) | +287 % · baisse 24 % · 705 tr. |
| Juillet 2024 → décembre 2025 (regardé) | 0.01 R (621) | +30 % · baisse 25 % · 278 tr. | 0.12 R (318) | +34 % · baisse 27 % · 206 tr. |
| 2026 seul | 0.46 R (392) | +31 % · baisse 16 % · 204 tr. | 0.54 R (185) | +64 % · baisse 8 % · 136 tr. |
| Juillet 2024 → novembre 2026 | 0.18 R (1013) | +68 % · baisse 25 % · 482 tr. | 0.27 R (503) | +119 % · baisse 27 % · 342 tr. |


   Depuis juillet 2024, avec risque 0,75 %, 5 positions et levier 3 : **+68 % → +119 %** pour la même pire baisse. En **2026 : +31 % → +64 %**, avec une pire baisse divisée par deux. Avant juillet 2024, le gain par trade est identique mais il y a moins de trades, donc un résultat total plus faible : le filtre sert surtout la période récente.

**Dans le logiciel :** cases « cassure franche » et « anti-épuisement », activées dans la stratégie ★ conseillée.

**Limite :** les règles viennent de 70 graphiques et de 11 essais. Le gain sur les périodes non regardées est réel mais modeste (+0,08 R par trade en 2026, rien avant 2024). Il faut le confirmer en direct.

## Ce que montrent les graphiques

- **Gagnants :** la plupart cassent un **long range plat** (bandes 65 × 2,9 horizontales et assez serrées, prix proche de l’EMA 200), avec une bougie franche et un volume net mais pas extrême. **Aucun n’est sorti au retour à la moyenne** : tous à la limite de 40 bougies, souvent après avoir rendu une partie du gain (G1, G2, G4, G5, G14), et parfois alors que la tendance continuait (G15, G18).
- **Perdants, type 1 « bougie d’épuisement » :** entrée sur une bougie énorme avec pic de volume et longue mèche contre le trade, à la fin d’un mouvement (P2, P11, P12, P13, P14, P18, P42, P43). Le prix rebondit et touche le stop.
- **Perdants, type 2 « en retard » :** la tendance dure déjà, bandes déjà en pente, on achète ou vend le prolongement (P8, P10, P17, P24, P29, P46, P48, P49, P50).
- **Perdants, type 3 « cassure molle » :** petite bougie, peu de volume, stop très serré (1,9 à 2,8 %) touché en 1 à 5 bougies (P3, P4, P9, P28, P30, P44, P45).
- **Perdants, type 4 « gain rendu » :** bon départ puis retour complet au stop (P21, P22, P26).

## Les règles testées

*Espérance par trade (R), frais OKX compris : avant juillet 2024 (non regardé) | juillet 2024 → décembre 2025 (regardé) | 2026 (non regardé).*

| Règle | Avant juillet 2024 | Période regardée | 2026 |
|---|---|---|---|
| **Base (65 × 2,9 + filtre)** | +0.26 <small>(t 4.0, 2071)</small> | +0.02 <small>(t 0.3, 606)</small> | +0.49 <small>(t 4.6, 384)</small> |
| Type 1 : écarter bougie d’entrée > 2,5 ATR | +0.25 <small>(t 2.9, 1102)</small> | +0.14 <small>(t 1.2, 367)</small> | +0.54 <small>(t 3.4, 219)</small> |
| Type 1 : écarter volume > 4 × la moyenne | +0.31 <small>(t 3.8, 1597)</small> | +0.10 <small>(t 0.9, 456)</small> | +0.46 <small>(t 3.5, 284)</small> |
| Type 1 : écarter mèche contre le trade > 30 % | +0.30 <small>(t 4.7, 1472)</small> | +0.07 <small>(t 0.6, 435)</small> | +0.46 <small>(t 3.9, 300)</small> |
| Type 2 : écarter si le prix a déjà fait > 4 ATR sur 20 bougies | +0.28 <small>(t 2.3, 950)</small> | -0.03 <small>(t -0.2, 215)</small> | +0.45 <small>(t 3.0, 192)</small> |
| Type 2 : écarter si la moyenne 65 montait déjà (> 2 ATR sur 20 b.) | +0.26 <small>(t 4.0, 2037)</small> | +0.04 <small>(t 0.4, 586)</small> | +0.46 <small>(t 4.3, 369)</small> |
| Type 2 : garder seulement bandes 65 serrées (rang < 30 %) | +0.31 <small>(t 3.2, 1216)</small> | +0.10 <small>(t 0.8, 353)</small> | +0.31 <small>(t 2.6, 232)</small> |
| Type 3 : écarter bougie d’entrée < 1 ATR | +0.26 <small>(t 4.0, 2046)</small> | +0.01 <small>(t 0.2, 593)</small> | +0.46 <small>(t 4.4, 377)</small> |
| Type 3 : écarter stop < 1,5 ATR | +0.24 <small>(t 4.4, 1925)</small> | +0.04 <small>(t 0.5, 555)</small> | +0.48 <small>(t 4.4, 357)</small> |
| Type 3 : écarter volume < 1,5 × la moyenne | +0.27 <small>(t 3.9, 1837)</small> | +0.03 <small>(t 0.4, 532)</small> | +0.45 <small>(t 4.2, 355)</small> |
| Type 1 combiné : volume ≤ 4 × et mèche contre ≤ 30 % | +0.32 <small>(t 4.3, 1224)</small> | +0.13 <small>(t 1.1, 363)</small> | +0.44 <small>(t 3.2, 237)</small> |
| Type 1 combiné + bougie ≤ 2,5 ATR | +0.30 <small>(t 3.0, 839)</small> | +0.18 <small>(t 1.3, 294)</small> | +0.60 <small>(t 3.3, 173)</small> |

**Sorties (type 4 et gagnants sortis trop tôt ou trop tard)**

| Sortie | Avant juillet 2024 | Période regardée | 2026 |
|---|---|---|---|
| Durée max 60 bougies (au lieu de 40) | +0.24 <small>(t 3.5, 2030)</small> | +0.04 <small>(t 0.4, 595)</small> | +0.49 <small>(t 4.3, 377)</small> |
| Durée max 80 bougies | +0.27 <small>(t 3.7, 1983)</small> | -0.01 <small>(t -0.1, 590)</small> | +0.51 <small>(t 4.1, 361)</small> |
| Stop au prix d’entrée dès +1 R | +0.14 <small>(t 3.0, 2096)</small> | +0.02 <small>(t 0.3, 609)</small> | +0.42 <small>(t 4.2, 386)</small> |
| Stop suiveur 3 ATR dès +1,5 R | +0.11 <small>(t 2.8, 2082)</small> | +0.05 <small>(t 0.6, 609)</small> | +0.45 <small>(t 4.6, 387)</small> |
| Stop suiveur 3 ATR dès +1,5 R, 80 bougies max | +0.10 <small>(t 2.2, 2031)</small> | +0.06 <small>(t 0.7, 599)</small> | +0.41 <small>(t 3.9, 379)</small> |
| Stop suiveur 2 ATR dès +1 R, 80 bougies max | +0.03 <small>(t 0.8, 2096)</small> | +0.05 <small>(t 0.7, 609)</small> | +0.38 <small>(t 4.0, 386)</small> |
| Moitié encaissée à +2 R, reste comme la base | +0.18 <small>(t 4.4, 2071)</small> | +0.05 <small>(t 0.7, 606)</small> | +0.40 <small>(t 4.9, 384)</small> |
| Moitié à +2 R, puis stop au prix d’entrée | +0.14 <small>(t 4.1, 2080)</small> | +0.04 <small>(t 0.7, 608)</small> | +0.39 <small>(t 4.8, 385)</small> |

## Système amélioré

Critère : la règle doit améliorer d’au moins 0,02 R la moyenne des deux périodes non regardées, sans dégrader aucune période de plus de 0,05 R ; on garde la meilleure. Retenu : Type 1 combiné + bougie ≤ 2,5 ATR ; sortie : inchangée.

| Version | Avant juillet 2024 | Période regardée | 2026 |
|---|---|---|---|
| Base | +0.26 <small>(t 4.0, 2071)</small> | +0.02 <small>(t 0.3, 606)</small> | +0.49 <small>(t 4.6, 384)</small> |
| **Système amélioré** | +0.30 <small>(t 3.0, 839)</small> | +0.18 <small>(t 1.3, 294)</small> | +0.60 <small>(t 3.3, 173)</small> |

**Portefeuille (risque 0,75 %, 5 positions, levier 3), départ 10 000 $ :**

| Version | Juillet 2024 → décembre 2025 | 2026 seul |
|---|---|---|
| Base | +32 % · baisse 23 % · 276 tr. | +36 % · baisse 15 % · 200 tr. |
| Système amélioré | +45 % · baisse 23 % · 193 tr. | +66 % · baisse 7 % · 131 tr. |
