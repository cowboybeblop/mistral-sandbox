# Vérification : stratégie de cassure seule, ou cassure + mèche rejetée ?

BTC + top 30 de chaque année, 4h, frais OKX. Portefeuille : 10 000 $ au départ de chaque période, risque 0,75 % par trade, 5 positions max, levier 3. Script : `study/verif_rejet_cassure.js`.

| Période | Cassure seule : par trade | Cassure seule : portefeuille | Rejet seul : par trade | Rejet seul : portefeuille | **Cassure + rejet : portefeuille** |
|---|---|---|---|---|---|
| Avant juillet 2024 | +0.25 R (970) | +287 % · baisse 24 % · 705 tr. | -0.20 R (23935) | -100 % · baisse 100 % · 6914 tr. | **-100 % · baisse 100 % · 6232 tr.** |
| Juillet 2024 → décembre 2025 | +0.12 R (318) | +34 % · baisse 27 % · 206 tr. | -0.22 R (7874) | -99 % · baisse 99 % · 2404 tr. | **-98 % · baisse 98 % · 2130 tr.** |
| 2026 | +0.54 R (185) | +64 % · baisse 8 % · 136 tr. | -0.21 R (4902) | -96 % · baisse 97 % · 1402 tr. | **-89 % · baisse 91 % · 1229 tr.** |
| Juillet 2024 → novembre 2026 | +0.27 R (503) | +119 % · baisse 27 % · 342 tr. | -0.21 R (12776) | -100 % · baisse 100 % · 3804 tr. | **-100 % · baisse 100 % · 3354 tr.** |

**Conclusion :** ajouter la « mèche rejetée » à la stratégie de cassure **ruine** le portefeuille sur toutes les périodes (−89 % à −100 %). Les milliers de trades de rejet (−0,21 R chacun) prennent la place des cassures et mangent leurs gains. On garde la cassure seule.
