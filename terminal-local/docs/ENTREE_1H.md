# Placer l’entrée d’un trade 4h avec les bougies 1h

Signal : stratégie conseillée en 4h (65 × 2,9 + 3 filtres). Le trade est rejoué heure par heure ; la sortie reste celle du 4h (clôture 4h de l’autre côté de la moyenne, ou 40 bougies 4h). BTC + top 30 de chaque année, frais OKX. Portefeuille : 10 000 $, risque 0,75 %, 5 positions, levier 3. Script : `study/entree_1h.js`.

## En bref

**Placer l’entrée d’un trade 4h avec les bougies 1h n’apporte rien.**
- **Rejouer le trade 4h heure par heure** (vrai chemin du prix) donne +151 % depuis juillet 2024 : c’est la référence.
- **Stop serré sous le creux 1h :** même gain par trade avant 2024 et un peu mieux sur 2024-2025, mais moins bien en 2026 (+0,40 R au lieu de +0,53 R), pour le même total. Le creux des 4 dernières heures est rarement beaucoup plus près que le stop 4h (5,2 % contre 6,2 % en médiane).
- **Ordre limite sur repli 1h :** nettement pire. Les cassures fortes ne reviennent pas, donc l’ordre n’est exécuté que sur celles qui échouent (sélection défavorable).
- **Attendre une confirmation 1h :** on rate une partie des trades et on entre plus haut. Gain total bien plus faible (+68 %).

**Conclusion :** garder l’entrée à la clôture 4h et le stop 4h.

| Variante | Avant juillet 2024 | Juillet 2024 → déc. 2025 | 2026 | Stop médian | Portefeuille juillet 2024 → nov. 2026 | Portefeuille 2026 |
|---|---|---|---|---|---|---|
| Base : entrée à la clôture 4h, stop 4h (rejoué en 1h) | +0.27 R <small>(t 2.8, 878)</small> | +0.21 R <small>(t 1.4, 283)</small> | +0.53 R <small>(t 2.8, 161)</small> | 6.2 % | +151 % · baisse 21 % | +67 % · baisse 7 % |
| Entrée à la clôture 4h, stop serré 1h | +0.28 R <small>(t 2.5, 878)</small> | +0.27 R <small>(t 1.6, 283)</small> | +0.40 R <small>(t 1.9, 161)</small> | 5.2 % | +153 % · baisse 26 % | +52 % · baisse 8 % |
| Ordre limite sur repli 1h (8 h), stop 4h | -0.26 R <small>(t -2.2, 387)</small> | -0.19 R <small>(t -1.1, 112)</small> | +0.74 R <small>(t 1.3, 56)</small> | 3.6 % | +14 % · baisse 24 % | +29 % · baisse 12 % |
| Repli 1h + stop serré 1h | -0.18 R <small>(t -0.6, 387)</small> | -0.23 R <small>(t -0.5, 112)</small> | +0.85 R <small>(t 0.9, 56)</small> | 1.4 % | +12 % · baisse 37 % | +35 % · baisse 16 % |
| Confirmation 1h (clôture au-delà de la bougie 4h), stop serré 1h | +0.22 R <small>(t 1.6, 512)</small> | +0.42 R <small>(t 1.6, 172)</small> | +0.26 R <small>(t 1.0, 102)</small> | 5.2 % | +68 % · baisse 18 % | +18 % · baisse 7 % |
