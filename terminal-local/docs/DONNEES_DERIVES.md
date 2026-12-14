# Données des contrats à terme et bougies 15 min 2026 (téléchargées le 13-14 décembre 2026)

Données des archives Binance (miroir S3 de data.binance.vision), qui n'avaient encore servi à aucune étude. Elles restent **hors du dépôt** (environ 2 Go), dans le dossier de travail de la session. Scripts pour les retélécharger : `study/derives/` (`map.sh` associe chaque crypto spot à son perpétuel USDⓈ-M, `dl_fut.sh` télécharge et convertit, `conv_*.js` convertissent).

Cryptos : top 30 de chaque année 2020-2026 et n° 31-100 de 2024-2026, soit 208 cryptos ; 199 ont un perpétuel chez Binance (pas de perpétuel pour BIFI, CTXC, DATA, GXS, OOKI, PERL, PSG, QI, WIN). Préfixe `1000` pour SHIB, PEPE, BONK, FLOKI, LUNC, BTTC, etc.

| Données | Fichier (une crypto) | Contenu | Pas | Depuis |
|---|---|---|---|---|
| **Metrics** des perpétuels | `<SYM>-metrics.csv` | t, positions ouvertes (en jetons), positions ouvertes (en $), ratio long/short des comptes des gros traders, ratio long/short de leurs positions, ratio long/short de tous les comptes, ratio volume acheteur / vendeur des preneurs | 15 min (dernière observation du quart d'heure, connue au plus tard à t + 15 min) | sept. 2020 (BTC), déc. 2021 pour la plupart, puis à la cotation |
| **Prime** perpétuel / indice | `<SYM>-premium-1h.csv` | t, o, h, l, c de la prime (écart relatif perpétuel − indice spot) | 1h | 2020 ou cotation |
| **Bougies spot 15 min** | `<SYM>-15m.csv` | t, o, h, l, c, volume, volume acheteur | 15 min | juin 2025 → nov. 2026, top 30 de 2026 (pour les tests finaux en 15 min) |

Non téléchargé : la **profondeur du carnet d'ordres** (environ 480 Ko par jour et par crypto, plus de 100 Go en tout) et les **liquidations** (le dossier des archives est vide).

Découpage conseillé pour une étude sur ces données : sélection 2022-2023, validation 2024-2025, test final 2026 et cryptos n° 31-100.
