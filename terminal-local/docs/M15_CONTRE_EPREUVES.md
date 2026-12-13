# Étude 15 minutes — contre-épreuves demandées par la critique (2020-2023, avant de figer les règles)

Script : `study/m15_contre_epreuves.js`. La critique (agent `critique-bot-trading`) a relevé que les t de la phase 1 supposent des cas indépendants, alors que les cryptos bougent ensemble et que les fenêtres se chevauchent. Ici, **t hebdo** = t calculé sur les moyennes de chaque semaine (beaucoup plus prudent), à côté du t naïf. Les résultats sont nets de frais (aller-retour au marché).

## En bref

- **Les trois règles candidates échouent aux conditions fixées avant la mesure.** La phase 2 n'a donc aucune règle à backtester. La validation 2024-2025 et le test final 2026 / n° 31-100 restent intacts.
- **T1 (bougie forte dans la double tendance)** : en R du stop prévu, +0,05 R après 64 bougies (t naïf 1,4). Une fois les trades regroupés par semaine, **t = −0,7**. L'effet venait de quelques semaines très chargées (2021). 2020 et 2023 sont négatives, et les ventes perdent (−0,06 R). Le « t 5,0 » de la phase 1 était gonflé par les cas simultanés, comme l'avait prévu la critique.
- **A1 (ABCD confirmé dans le sens de la tendance 4h)** : face à un placebo de même taille de CD, l'ABCD ne fait que **+0,03 ATR** de mieux (t hebdo 0,4), dix fois moins que le coût d'un aller-retour.
- **P1 (retournement avec figure de chandelier)** : la figure n'ajoute **rien** (+0,16 ATR avec ou sans figure). Son « lift » de 1,6-1,8 en phase 1 venait de la façon dont un départ est défini (un extrême), pas d'un gain.

## C1 — T1 : bougie forte dans la double tendance (15 min + 4h), cassure, clôture au plus fort

R64 = résultat net après 64 bougies, divisé par la distance du stop prévu (autre extrême de la bougie). Ce n'est pas encore un trade (le stop n'est pas appliqué), mais c'est la bonne unité.

| Groupe | Cas | Net +16 (%) | Net +64 (%) | R64 moyen | t naïf (R64) | t hebdo (R64) | Distance du stop (méd.) | Frais / stop (méd.) |
|---|---|---|---|---|---|---|---|---|
| Tous | 2913 | -0.31 % | +0.19 % | **+0.05** | +1.4 | **-0.7** | +2.46 % | +0.10 R |
| 2020 | 974 | -0.48 % | -0.16 % | **-0.04** | -0.6 | **-1.6** | +2.27 % | +0.11 R |
| 2021 | 647 | -0.26 % | +0.62 % | **+0.22** | +2.9 | **+1.0** | +3.19 % | +0.08 R |
| 2022 | 720 | -0.39 % | +0.22 % | **+0.08** | +1.2 | **+0.0** | +2.31 % | +0.11 R |
| 2023 | 572 | -0.00 % | +0.25 % | **-0.01** | -0.1 | **-0.8** | +2.11 % | +0.12 R |
| Achats | 1782 | -0.18 % | +0.29 % | **+0.13** | +2.5 | **-1.9** | +2.63 % | +0.09 R |
| Ventes | 1131 | -0.52 % | +0.02 % | **-0.06** | -1.1 | **-2.2** | +2.21 % | +0.11 R |
| Sans LUNA / LUNC | 2881 | -0.31 % | +0.18 % | **+0.06** | +1.4 | **-0.7** | +2.46 % | +0.10 R |
| 2020, achats | 684 | -0.39 % | -0.10 % | **+0.09** | +1.1 | **-1.3** | +2.29 % | +0.11 R |
| 2021, achats | 483 | +0.05 % | +1.19 % | **+0.37** | +3.9 | **+0.3** | +3.18 % | +0.08 R |
| 2023, achats | 407 | +0.16 % | +0.55 % | **+0.13** | +1.2 | **-0.5** | +2.42 % | +0.10 R |

**Condition fixée par la critique pour garder T1** : 2020, 2021 et 2023 positives chacune, achats et ventes du même signe → **NON remplie**.

## C2 — A1 : ABCD confirmé dans le sens de la tendance 4h, contre un placebo apparié sur la taille de CD

| Quintile de |CD| / ATR | ABCD (cas) | ABCD +64 (ATR) | Placebo (cas) | Placebo +64 | Écart |
|---|---|---|---|---|---|
| 1 | 2640 | +0.59 | 16750 | +0.40 | +0.19 |
| 2 | 2640 | +0.02 | 5592 | +0.26 | -0.24 |
| 3 | 2639 | +0.31 | 4186 | +0.27 | +0.04 |
| 4 | 2640 | +0.39 | 3912 | +0.42 | -0.03 |
| 5 | 2640 | +0.45 | 6003 | +0.26 | +0.18 |

Écart apparié moyen : **+0.03 ATR** (t hebdo de l’écart : +0.4). Coût d’un aller-retour ≈ 0,37 ATR. **Condition fixée par la critique pour garder A1** (écart ≥ +0,15 ATR) → **NON remplie**.

## C3 — P1 : nouvel extrême de 20 bougies + reprise + tendance 4h, avec ou sans figure de chandelier dans le sens

| Groupe | Cas | +16 (ATR) | +64 (ATR) | t hebdo (+64) |
|---|---|---|---|---|
| Avec figure | 44388 | +0.04 | +0.16 | +2.3 |
| Sans figure | 122060 | +0.08 | +0.16 | +2.5 |

Écart avec − sans figure à +64 : **-0.00 ATR**. **Condition fixée par la critique pour garder P1** (écart ≥ 0,4 ATR) → **NON remplie**.
