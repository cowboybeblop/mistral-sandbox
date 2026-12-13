## En bref

- **Aucun des 54 réglages 15 min ne gagne, frais compris, sur 2020-2023.** Leur R moyen va de −0,07 à +0,01 R. Aucun ne remplit la règle de choix fixée d'avance (positif, au moins 300 trades, voisins positifs). Le réglage le moins mauvais (130 × 2,9, stop 2 ATR, volume ≥ 2×) a été pris par défaut : −0,01 R par trade. Son portefeuille finit à +40 %, mais uniquement grâce à l'enchaînement des trades, avec une pire baisse de 38 %.
- **Vérifié une seule fois, il perd : −36 % sur 2024-2025 et −37 % en 2026** (pire baisse 51 %).
- Cela confirme toutes les études 15 min précédentes : un aller-retour coûte environ 0,37 ATR 15 min, et la cassure de Bollinger ne rapporte pas assez par trade pour le payer.
- **Décision : la stratégie n'est pas ajoutée au bot fictif telle quelle.** Le bot et le tableau de bord savent gérer l'unité 15 min ; il suffirait d'une ligne dans `live/config.json` si l'on veut quand même la suivre en direct, comme « perdante attendue ».
