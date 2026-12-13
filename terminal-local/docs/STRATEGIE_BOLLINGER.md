# Stratégie Bollinger (continuation) : portefeuille avec et sans le bot

Marchés : BTCUSDT-4h, ETHUSDT-4h, BTCUSDT-1h, ETHUSDT-1h. Bandes 20 × 2,5. Capital 10 000 $, risque 1 % par trade, levier max 5, 4 positions simultanées max, frais + glissement 0,05 % par côté. Les réglages « avec bot » ont été fixés d’avance (filtre : score du bot ≥ −0,05 ATR ; dosage ×1,5 si score > 0,1, ×0,5 si < 0 ; protection : stop au point mort frais compris dès +1 ATR à la clôture). Script : `study/strategie_bollinger.js`.

*Colonnes : trades · gagnants · espérance par trade (R) · résultat du capital · pire baisse · profit factor.*

| Version | Toute la période | Avant juillet 2024 | Après juillet 2024 |
|---|---|---|---|
| Sans bot | 2168 · 34 % · +0.131 R (t 2.7) · 548 % · 36 % · 1.12 | 834 · 37 % · +0.231 R (t 3.2) · 380 % · 25 % · 1.31 | 1334 · 32 % · +0.068 R (t 1.1) · 35 % · 36 % · 1.05 |
| Avec bot : filtre | 1610 · 36 % · +0.167 R (t 2.9) · 597 % · 31 % · 1.20 | 625 · 39 % · +0.277 R (t 3.3) · 330 % · 18 % · 1.42 | 985 · 34 % · +0.098 R (t 1.2) · 62 % · 31 % · 1.12 |
| Avec bot : protection (point mort dès +1 ATR) | 2232 · 54 % · +0.123 R (t 2.8) · 572 % · 31 % · 1.18 | 866 · 57 % · +0.168 R (t 2.8) · 240 % · 20 % · 1.31 | 1366 · 52 % · +0.094 R (t 1.5) · 97 % · 31 % · 1.14 |
| Avec bot : dosage du risque | 2168 · 34 % · +0.131 R (t 2.7) · 694 % · 40 % · 1.10 | 834 · 37 % · +0.231 R (t 3.2) · 703 % · 22 % · 1.37 | 1334 · 32 % · +0.068 R (t 1.1) · -1 % · 40 % · 1.00 |
| Avec bot : filtre + protection (réglage par défaut) | 1653 · 55 % · +0.142 R (t 2.7) · 455 % · 29 % · 1.24 | 651 · 59 % · +0.183 R (t 2.8) · 181 % · 15 % · 1.38 | 1002 · 53 % · +0.115 R (t 1.5) · 97 % · 29 % · 1.19 |
| Avec bot : les trois | 1653 · 55 % · +0.142 R (t 2.7) · 492 % · 36 % · 1.14 | 651 · 59 % · +0.183 R (t 2.8) · 299 % · 19 % · 1.35 | 1002 · 53 % · +0.115 R (t 1.5) · 48 % · 36 % · 1.08 |

Lecture : le filtre et la protection améliorent l’espérance, le profit factor et la pire baisse sur la période récente ; le dosage du risque selon le bot la dégrade (il augmente la taille sur des trades qui ne sont pas meilleurs). La protection fait passer la part de trades gagnants d’environ 1 sur 3 à plus de 1 sur 2. Attention : la période 1h « avant juillet 2024 » ne couvre que quelques mois (historique du bot), et la pire baisse reste importante (≈ 30 %) avec 1 % de risque et 4 positions.
