# Les 3 stratégies 15 minutes « légèrement positives » : enquête complète

Cryptos d’origine : BNBUSDT, BTCUSDT, DOGEUSDT, ETHUSDT, SOLUSDT, XRPUSDT ; **nouvelles cryptos (jamais utilisées)** : ADAUSDT, AVAXUSDT, DOTUSDT, LINKUSDT, LTCUSDT, TRXUSDT. Archives Binance spot 15m, 2020-2026. Résultats en R par trade (R = risque initial), frais compris. Script : `study/limites_15m.js`.

**Trois façons de compter les frais** : A = ordres limites à l’entrée et à la sortie, toujours exécutés (0,02 % + 0,02 %, optimiste) ; **B = réaliste** : entrée par ordre limite au prix du signal, exécutée seulement si le prix y revient à la bougie suivante (sinon pas de trade), sortie au marché car c’est un stop ou un signal (0,02 % + 0,05 %) ; C = tout au marché (0,05 % + 0,05 %).


## Verdict

**Non, ces trois stratégies ne marchent pas en 15 minutes, même avec des ordres limites.**

- **Avec des frais réalistes (B)**, les trois versions testées font entre −0,12 et +0,03 R par trade selon la période, soit environ zéro ou une perte. Aucune n’est positive sur les trois périodes, ni sur les deux groupes de cryptos.
- **Le petit gain de 2025-2026 venait de l’hypothèse optimiste (A)** : toutes les sorties au prix limite. En réalité, un stop ou un signal de sortie part au marché (0,05 %), et ce petit écart suffit à tout effacer.
- **Année par année**, chaque stratégie alterne petites hausses et petites baisses, sans tendance. Seule la cassure de Londres a gagné nettement en 2020, puis plus jamais.
- **Crypto par crypto**, seules TRX et ETH sont un peu positives. 9 cryptos sur 12 sont négatives pour Donchian.
- **Variantes :** Donchian 100 / 40 et Bollinger 80 × 3,2 ou 100 × 3 semblent mieux sur les cryptos d’origine. Mais sur les 6 nouvelles cryptos, Donchian 100 / 40 retombe à zéro ou en négatif, et Bollinger 100 × 3 ne fait que +0,01 à +0,05 R (non significatif). C’est le signe classique d’un réglage qui a eu de la chance.
- **Exécution des ordres limites :** dans ce test, le prix revient au niveau du signal dans 98-99 % des cas. Ce n’est donc pas la non-exécution qui pose problème, ce sont les sorties au marché. (Toucher un prix ne garantit pas l’exécution en réalité, à cause de la file d’attente, ce qui rendrait les résultats encore un peu moins bons.)

**Conclusion : on peut fermer la piste du 15 minutes.** Pour la stratégie Bollinger, rester en 4h.

## Cryptos d’origine

| Stratégie | A : 2020-2022 | A : 2023-2024 | A : 2025-2026 | **B réaliste : 2020-2022** | **B : 2023-2024** | **B : 2025-2026** | Ordres limites exécutés | C : 7 ans |
|---|---|---|---|---|---|---|---|---|
| **Donchian 55 / 20, stop 2 ATR (version testée)** | +0.07 <small>(t 2.1, 9526)</small> | -0.07 <small>(t -2.6, 6898)</small> | +0.05 <small>(t 1.7, 6885)</small> | **+0.01 <small>(t 0.2, 9377)</small>** | **-0.12 <small>(t -4.5, 6856)</small>** | **-0.00 <small>(t -0.1, 6817)</small>** | 99 % | -0.05 <small>(t -2.9, 23309)</small> |
| Donchian 40 / 20 | +0.04 <small>(t 1.3, 11502)</small> | -0.06 <small>(t -2.4, 8275)</small> | +0.05 <small>(t 2.1, 8151)</small> | **-0.02 <small>(t -0.9, 11328)</small>** | **-0.11 <small>(t -4.4, 8230)</small>** | **+0.00 <small>(t 0.0, 8068)</small>** | 99 % | -0.06 <small>(t -4.0, 27928)</small> |
| Donchian 100 / 40 | +0.15 <small>(t 3.0, 5879)</small> | +0.01 <small>(t 0.3, 4112)</small> | +0.19 <small>(t 3.2, 4121)</small> | **+0.09 <small>(t 1.9, 5782)</small>** | **-0.04 <small>(t -0.8, 4096)</small>** | **+0.14 <small>(t 2.3, 4077)</small>** | 99 % | +0.05 <small>(t 1.8, 14112)</small> |
| Donchian 55 / 20, stop 3 ATR | +0.05 <small>(t 2.1, 8800)</small> | -0.03 <small>(t -1.1, 6331)</small> | +0.05 <small>(t 2.1, 6287)</small> | **+0.01 <small>(t 0.5, 8662)</small>** | **-0.06 <small>(t -2.4, 6291)</small>** | **+0.01 <small>(t 0.5, 6224)</small>** | 99 % | -0.02 <small>(t -1.7, 21418)</small> |
| **Bollinger 65 × 2,9 (version testée)** | +0.04 <small>(t 1.7, 5434)</small> | -0.03 <small>(t -1.2, 4078)</small> | +0.03 <small>(t 1.1, 3591)</small> | **+0.00 <small>(t 0.2, 5357)</small>** | **-0.08 <small>(t -2.7, 4055)</small>** | **-0.01 <small>(t -0.4, 3562)</small>** | 99 % | -0.05 <small>(t -3.0, 13103)</small> |
| Bollinger 50 × 2,6 | -0.02 <small>(t -0.8, 8430)</small> | -0.03 <small>(t -1.4, 6072)</small> | +0.01 <small>(t 0.3, 5695)</small> | **-0.05 <small>(t -2.7, 8295)</small>** | **-0.08 <small>(t -3.2, 6039)</small>** | **-0.04 <small>(t -1.5, 5643)</small>** | 99 % | -0.09 <small>(t -6.5, 20197)</small> |
| Bollinger 80 × 3,2 | +0.12 <small>(t 3.8, 3517)</small> | -0.01 <small>(t -0.2, 2698)</small> | +0.07 <small>(t 1.7, 2324)</small> | **+0.08 <small>(t 2.6, 3460)</small>** | **-0.04 <small>(t -1.2, 2687)</small>** | **+0.03 <small>(t 0.7, 2301)</small>** | 99 % | +0.01 <small>(t 0.4, 8539)</small> |
| Bollinger 100 × 3 | +0.07 <small>(t 2.5, 3728)</small> | -0.02 <small>(t -0.5, 2807)</small> | +0.08 <small>(t 1.8, 2453)</small> | **+0.04 <small>(t 1.4, 3675)</small>** | **-0.05 <small>(t -1.6, 2794)</small>** | **+0.02 <small>(t 0.5, 2427)</small>** | 99 % | -0.01 <small>(t -0.8, 8988)</small> |
| **Londres : plage 00-08 h, stop au milieu (version testée)** | +0.02 <small>(t 1.1, 4764)</small> | +0.01 <small>(t 0.2, 3346)</small> | +0.03 <small>(t 0.8, 3431)</small> | **-0.00 <small>(t -0.2, 4686)</small>** | **-0.02 <small>(t -0.5, 3325)</small>** | **-0.01 <small>(t -0.3, 3408)</small>** | 99 % | -0.03 <small>(t -1.5, 11541)</small> |
| Londres : plage 00-07 h | +0.04 <small>(t 1.7, 4809)</small> | -0.01 <small>(t -0.1, 3316)</small> | +0.04 <small>(t 1.3, 3413)</small> | **+0.01 <small>(t 0.5, 4730)</small>** | **-0.04 <small>(t -0.9, 3301)</small>** | **+0.01 <small>(t 0.2, 3388)</small>** | 99 % | -0.03 <small>(t -1.3, 11538)</small> |
| Londres : plage 00-09 h | +0.02 <small>(t 1.1, 4622)</small> | +0.01 <small>(t 0.3, 3278)</small> | +0.00 <small>(t 0.1, 3389)</small> | **-0.00 <small>(t -0.2, 4551)</small>** | **-0.02 <small>(t -0.4, 3260)</small>** | **-0.03 <small>(t -1.1, 3368)</small>** | 99 % | -0.03 <small>(t -1.8, 11289)</small> |
| Londres : stop de l’autre côté de la plage | +0.03 <small>(t 1.9, 4764)</small> | +0.02 <small>(t 0.8, 3346)</small> | +0.02 <small>(t 1.2, 3431)</small> | **+0.01 <small>(t 0.8, 4686)</small>** | **+0.00 <small>(t 0.2, 3325)</small>** | **+0.00 <small>(t 0.2, 3408)</small>** | 99 % | -0.00 <small>(t -0.2, 11541)</small> |

## Nouvelles cryptos

| Stratégie | A : 2020-2022 | A : 2023-2024 | A : 2025-2026 | **B réaliste : 2020-2022** | **B : 2023-2024** | **B : 2025-2026** | Ordres limites exécutés | C : 7 ans |
|---|---|---|---|---|---|---|---|---|
| **Donchian 55 / 20, stop 2 ATR (version testée)** | +0.01 <small>(t 0.3, 9520)</small> | +0.01 <small>(t 0.3, 7000)</small> | +0.04 <small>(t 1.4, 6835)</small> | **-0.04 <small>(t -1.7, 9358)</small>** | **-0.05 <small>(t -1.9, 6915)</small>** | **-0.02 <small>(t -0.9, 6732)</small>** | 99 % | -0.05 <small>(t -3.8, 23355)</small> |
| Donchian 40 / 20 | +0.00 <small>(t 0.1, 11329)</small> | +0.01 <small>(t 0.5, 8394)</small> | +0.05 <small>(t 2.0, 8042)</small> | **-0.04 <small>(t -1.8, 11147)</small>** | **-0.04 <small>(t -1.5, 8280)</small>** | **-0.01 <small>(t -0.5, 7924)</small>** | 99 % | -0.05 <small>(t -4.0, 27765)</small> |
| Donchian 100 / 40 | -0.01 <small>(t -0.4, 5976)</small> | +0.07 <small>(t 1.7, 4351)</small> | +0.05 <small>(t 1.2, 4247)</small> | **-0.05 <small>(t -1.7, 5881)</small>** | **+0.02 <small>(t 0.6, 4295)</small>** | **-0.01 <small>(t -0.3, 4179)</small>** | 98 % | -0.04 <small>(t -1.7, 14574)</small> |
| Donchian 55 / 20, stop 3 ATR | +0.01 <small>(t 0.4, 8770)</small> | +0.00 <small>(t 0.1, 6471)</small> | +0.02 <small>(t 1.0, 6321)</small> | **-0.02 <small>(t -1.3, 8621)</small>** | **-0.04 <small>(t -1.8, 6390)</small>** | **-0.02 <small>(t -1.1, 6223)</small>** | 98 % | -0.04 <small>(t -3.4, 21562)</small> |
| **Bollinger 65 × 2,9 (version testée)** | +0.04 <small>(t 1.4, 4826)</small> | +0.02 <small>(t 0.5, 3687)</small> | +0.08 <small>(t 2.3, 3328)</small> | **+0.00 <small>(t 0.1, 4757)</small>** | **-0.03 <small>(t -0.8, 3641)</small>** | **+0.03 <small>(t 0.8, 3279)</small>** | 99 % | -0.02 <small>(t -1.1, 11841)</small> |
| Bollinger 50 × 2,6 | -0.01 <small>(t -0.7, 7834)</small> | -0.01 <small>(t -0.5, 5853)</small> | +0.03 <small>(t 1.1, 5495)</small> | **-0.05 <small>(t -2.5, 7718)</small>** | **-0.07 <small>(t -2.8, 5767)</small>** | **-0.02 <small>(t -0.9, 5413)</small>** | 99 % | -0.07 <small>(t -4.9, 19182)</small> |
| Bollinger 80 × 3,2 | +0.05 <small>(t 1.8, 3099)</small> | +0.02 <small>(t 0.6, 2306)</small> | +0.10 <small>(t 2.3, 2025)</small> | **+0.02 <small>(t 0.6, 3056)</small>** | **-0.01 <small>(t -0.3, 2273)</small>** | **+0.06 <small>(t 1.3, 1983)</small>** | 98 % | +0.00 <small>(t 0.1, 7430)</small> |
| Bollinger 100 × 3 | +0.08 <small>(t 2.7, 3250)</small> | +0.05 <small>(t 1.3, 2441)</small> | +0.07 <small>(t 1.8, 2180)</small> | **+0.05 <small>(t 1.7, 3205)</small>** | **+0.01 <small>(t 0.4, 2410)</small>** | **+0.03 <small>(t 0.7, 2145)</small>** | 99 % | +0.02 <small>(t 0.8, 7871)</small> |
| **Londres : plage 00-08 h, stop au milieu (version testée)** | +0.05 <small>(t 2.1, 4595)</small> | -0.01 <small>(t -0.3, 3422)</small> | -0.01 <small>(t -0.4, 3427)</small> | **+0.02 <small>(t 0.8, 4506)</small>** | **-0.04 <small>(t -1.5, 3373)</small>** | **-0.05 <small>(t -1.8, 3391)</small>** | 98 % | -0.03 <small>(t -2.2, 11444)</small> |
| Londres : plage 00-07 h | +0.03 <small>(t 1.1, 4692)</small> | -0.01 <small>(t -0.4, 3443)</small> | -0.01 <small>(t -0.4, 3434)</small> | **-0.00 <small>(t -0.1, 4611)</small>** | **-0.04 <small>(t -1.5, 3397)</small>** | **-0.05 <small>(t -1.8, 3394)</small>** | 99 % | -0.04 <small>(t -2.8, 11569)</small> |
| Londres : plage 00-09 h | +0.03 <small>(t 1.5, 4461)</small> | -0.00 <small>(t -0.0, 3313)</small> | -0.02 <small>(t -0.9, 3367)</small> | **+0.01 <small>(t 0.3, 4383)</small>** | **-0.03 <small>(t -1.2, 3265)</small>** | **-0.05 <small>(t -2.1, 3329)</small>** | 99 % | -0.04 <small>(t -2.6, 11141)</small> |
| Londres : stop de l’autre côté de la plage | +0.03 <small>(t 2.2, 4595)</small> | +0.00 <small>(t 0.2, 3422)</small> | -0.01 <small>(t -0.4, 3427)</small> | **+0.02 <small>(t 1.1, 4506)</small>** | **-0.01 <small>(t -0.7, 3373)</small>** | **-0.03 <small>(t -1.5, 3391)</small>** | 98 % | -0.01 <small>(t -1.4, 11444)</small> |

## Année par année (versions testées, frais réalistes B, toutes les cryptos)

| Stratégie | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | 2026 |
|---|---|---|---|---|---|---|---|
| Donchian 55 / 20, stop 2 ATR (version testée) | +0.00 <small>(t 0.1, 5074)</small> | +0.01 <small>(t 0.4, 6940)</small> | -0.06 <small>(t -2.5, 6721)</small> | -0.10 <small>(t -3.7, 6634)</small> | -0.06 <small>(t -2.6, 7137)</small> | +0.01 <small>(t 0.2, 7309)</small> | -0.03 <small>(t -1.1, 6240)</small> |
| Bollinger 65 × 2,9 (version testée) | -0.05 <small>(t -1.4, 2978)</small> | +0.03 <small>(t 0.9, 3473)</small> | +0.02 <small>(t 0.8, 3663)</small> | -0.06 <small>(t -2.2, 3972)</small> | -0.04 <small>(t -1.2, 3724)</small> | +0.05 <small>(t 1.5, 3497)</small> | -0.04 <small>(t -1.3, 3344)</small> |
| Londres : plage 00-08 h, stop au milieu (version testée) | +0.10 <small>(t 3.1, 2619)</small> | -0.00 <small>(t -0.1, 3361)</small> | -0.06 <small>(t -2.2, 3212)</small> | -0.03 <small>(t -0.5, 3198)</small> | -0.04 <small>(t -1.4, 3500)</small> | -0.03 <small>(t -1.1, 3527)</small> | -0.03 <small>(t -0.9, 3272)</small> |

## Crypto par crypto (versions testées, frais réalistes B, 2020-2026)

| Crypto | Donchian 55 / 20, stop 2 ATR | Bollinger 65 × 2,9 | Londres : plage 00-08 h, stop au milieu |
|---|---|---|---|
| BNBUSDT | -0.02 <small>(t -0.6, 4025)</small> | -0.06 <small>(t -1.4, 2089)</small> | +0.01 <small>(t 0.4, 1933)</small> |
| BTCUSDT | -0.05 <small>(t -1.3, 3964)</small> | -0.03 <small>(t -0.8, 2319)</small> | -0.02 <small>(t -0.6, 2003)</small> |
| DOGEUSDT | -0.04 <small>(t -1.0, 3729)</small> | -0.10 <small>(t -2.7, 2239)</small> | -0.05 <small>(t -1.2, 1866)</small> |
| ETHUSDT | +0.01 <small>(t 0.2, 3867)</small> | +0.08 <small>(t 1.9, 2280)</small> | +0.03 <small>(t 0.8, 1971)</small> |
| SOLUSDT | -0.03 <small>(t -0.8, 3666)</small> | -0.01 <small>(t -0.2, 1897)</small> | -0.05 <small>(t -1.3, 1796)</small> |
| XRPUSDT | -0.06 <small>(t -1.7, 3799)</small> | -0.04 <small>(t -0.9, 2150)</small> | +0.00 <small>(t 0.0, 1850)</small> |
| ADAUSDT | -0.01 <small>(t -0.4, 3925)</small> | -0.03 <small>(t -0.7, 2064)</small> | +0.01 <small>(t 0.1, 1921)</small> |
| AVAXUSDT | -0.05 <small>(t -1.6, 3570)</small> | +0.02 <small>(t 0.6, 1807)</small> | -0.07 <small>(t -2.0, 1743)</small> |
| DOTUSDT | -0.07 <small>(t -2.4, 3552)</small> | -0.05 <small>(t -1.3, 1875)</small> | -0.07 <small>(t -2.2, 1774)</small> |
| LINKUSDT | -0.03 <small>(t -1.1, 3939)</small> | +0.03 <small>(t 0.8, 1949)</small> | +0.00 <small>(t 0.1, 1963)</small> |
| LTCUSDT | -0.13 <small>(t -4.2, 4018)</small> | -0.07 <small>(t -1.9, 2116)</small> | -0.06 <small>(t -1.8, 1919)</small> |
| TRXUSDT | +0.09 <small>(t 2.4, 4001)</small> | +0.12 <small>(t 2.5, 1866)</small> | +0.07 <small>(t 1.9, 1950)</small> |
