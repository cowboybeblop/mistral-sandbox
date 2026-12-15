# Combien coûtent les frais ?

15/12/2026, `study/frais_niveaux.js`. Les stratégies du bot (top 30) avec quatre barèmes. Chaque case : R moyen par trade · portefeuille (risque 0,75 %, 5 positions, levier 3).

| Stratégie, période | Trades | Distance du stop (médiane) | Frais aller-retour actuels, en R | sans frais | perpétuels maker 0,02 % | perpétuels taker 0,05 % + glissement | comptant taker 0,1 % + glissement (actuel) |
|---|---|---|---|---|---|---|---|
| 4h, 2024-2025 | 309 | 5,74 % | 0,05 R | +0.39 R · +105 % | +0.38 R · +102 % | +0.36 R · +96 % | +0.34 R · +90 % |
| 4h, 2026 | 138 | 4,90 % | 0,06 R | +0.64 R · +73 % | +0.63 R · +72 % | +0.60 R · +68 % | +0.58 R · +65 % |
| 1h, 2024-2025 | 181 | 5,80 % | 0,05 R | +0.28 R · +34 % | +0.27 R · +33 % | +0.26 R · +30 % | +0.24 R · +27 % |
| 1h, 2026 | 93 | 4,85 % | 0,06 R | +0.79 R · +68 % | +0.78 R · +67 % | +0.75 R · +64 % | +0.73 R · +62 % |
| 15m, 2024-2025 | 2671 | 2,72 % | 0,10 R | +0.09 R · +36 % | +0.07 R · +13 % | +0.03 R · -28 % | -0.02 R · -51 % |
| 15m, 2026 | 991 | 2,30 % | 0,13 R | +0.04 R · +25 % | +0.02 R · +11 % | -0.04 R · -17 % | -0.09 R · -37 % |

## Lecture

- **Les frais retenus sont ceux du comptant OKX pour un compte standard** : 0,1 % à l'achat et 0,1 % à la vente (« taker », ordre au marché), plus 0,01 à 0,03 % de glissement de chaque côté. Les contrats perpétuels ont des frais plus bas, de mémoire 0,05 % (taker) et 0,02 % (maker, ordre limite) au niveau standard : à vérifier sur le barème d'OKX. Les ventes du bot demandent de toute façon des perpétuels ou un compte à marge.
- **Le 15 min souffre parce que son stop est près du prix** (2,3 à 2,7 % en médiane contre 5 à 6 % en 4h et en 1h) **et qu'il trade beaucoup** (environ 1 000 trades par an contre 140 à 150 en 4h). Un aller-retour coûte 0,10 à 0,13 R par trade en 15 min, contre 0,05 à 0,06 R en 4h et 1h. Sur 991 trades en 2026, à 0,75 % de risque, c'est environ 0,13 × 0,75 % × 991 ≈ 97 % du capital parti en frais sur l'année : d'où l'écart de 60 points (+25 % sans frais, −37 % avec).
- **En 4h et en 1h, les frais pèsent peu** : 6 à 15 points sur un an ou deux.
- **Avec les perpétuels**, le 15 min resterait perdant en taker (−17 % en 2026) et deviendrait juste positif en maker (+11 % en 2026, +13 % sur 2024-2025), mais les ordres limites ne sont pas toujours exécutés.
