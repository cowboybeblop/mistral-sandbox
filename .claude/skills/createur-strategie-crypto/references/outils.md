# Outils du dépôt (terminal-local)

## Moteurs et indicateurs

- `app/strat_engine.js` : `trades(k, opt)` (cassures de Bollinger, stop, sortie, filtres `pre`, `accept`/`exitFn` libres), `portfolio(markets, opt)` (capital, risque, places, levier, wallet saver, frais `cost`), `bands`, `atr`, `rsi`, `sma`. Pour une nouvelle stratégie : construire soi-même des objets trade `{ tIn, tOut, ret, stopDist, R, rank, mult }` (ret net de frais, signé), puis `portfolio([{ sym:'', tf:'', market:'spot', trades }], { capital: 10000, cost: 0, risk: 0.75, maxPos: 5, lev: 3, ws: 0.1 })`.
- `app/indicators.js` (équivalents TradingView, causaux) : sma/ema/wma/hma/vwma, rsi, macd, stoch, stochRsi, cci, roc, willr, ao, mfi, atr, bbands, keltner, donchian, supertrend, psar, ichimoku, adx, aroon, obv, adl, cmf, force, vwapDaily, deltaKlines (acheteurs − vendeurs), volumeProfile, pivotsDaily, zigzag, fractals, fibLevels/fibPosition, patterns (chandeliers), fvgZones, orderBlocks, zscore, rollingCorr.
- `app/zones_calc.js` : fin de vie des FVG/OB (`endOf`), `imbalance`, motifs de vagues (ABC, ABCD, harmoniques, Elliott, triangles).
- `app/proj_calc.js`, `app/app_fibs.js` : projections et Fibonacci du terminal.

## Données

- Archives Binance spot : `https://s3-ap-northeast-1.amazonaws.com/data.binance.vision/data/spot/monthly/klines/<SYM>/<TF>/<SYM>-<TF>-<YYYY>-<MM>.zip` (le domaine data.binance.vision est bloqué par le proxy, le miroir S3 passe). Scripts : `study/telecharger.js`, `study/telecharger_5m.sh`, `study/importer_archives.js`.
- Financement des perpétuels : `.../data/futures/um/monthly/fundingRate/<SYM>/<SYM>-fundingRate-<YYYY>-<MM>.zip` (préfixe `1000` pour certaines cryptos).
- Univers sans biais du survivant : `study/univers_top100.json` (top 100 par volume en décembre de l'année précédente, 2020-2026).
- Format CSV utilisé par les études : `t,o,h,l,c,v,takerBuy` (t en secondes, heure d'ouverture).

## Études de référence à copier

- `study/autocritique_entree_live.js` : échantillon gagnants/perdants, caractéristiques à l'entrée, AUC, terciles, ensemble témoin.
- `study/autocritique_galerie.js` : galeries de graphiques SVG en pages HTML, à photographier avec Playwright (`chromium.launch()`), puis à regarder.
- `study/zones_research.js` : FVG / OB / Fibonacci avec placebo et jumeau au hasard.
- `study/test_hypotheses_entree_live.js`, `study/financement_filtre.js` : protocole figé, sélection puis test final, garde-fous.
- `study/verif_3ans.js` : rendement année par année, score t apparié hebdomadaire.

## Études de décembre 2026 à réutiliser

- `study/mouvements_1000.js` / `study/m15_observation.js` : mouvements (ZigZag) contre faux départs, bougies fortes, motifs de vagues contre placebo, ABCD en ordre limite, galeries ; `study/m15_contre_epreuves.js` : t hebdomadaire, placebo apparié.
- `study/scan_indicateurs.js` : passage de ~50 indicateurs du terminal (tiers haut contre tiers bas, t hebdo, AUC), deux contextes.
- `study/inversion.js` : décomposition R net / R avant frais / frais, inverse pure et inverse réelle.
- `study/m15_grille.js` : grille de 1 470 réglages en 4 processus (option `rankCache` du moteur pour réutiliser le classement de largeur des bandes).
- `study/m15_hybride.js` (`HYB_TF=1h` pour la 1h) : entrées rapides + sortie sur une enveloppe lente.
- `study/derives.js`, `study/derives_taille.js`, `study/derives_ls.js` : données des contrats à terme (positions ouvertes, ratios long/short, prime), règles de taille et repêchage. Téléchargement : `study/derives/` et `docs/DONNEES_DERIVES.md`.
- `tests/vagues_causalite.js` : vérifie qu'aucun détecteur de vagues ne dépend des pivots suivants.

## Bot fictif

- `live/bot_fictif.js` + `live/config.json` : stratégies (risque `risque_pct`, sortie `sortie`, historique `bougies` propres à chacune) et **variantes** (mêmes signaux, autre taille, portefeuille à part) ; page `docs/index.html`. Passages par GitHub Actions toutes les 15 min : le workflow se relance lui-même (le planificateur de GitHub ne s'est jamais déclenché sur ce dépôt) ; il tourne seulement depuis `main`.
