# Bilan — 14 décembre 2026

Remplace le bilan du 13/12/2026. Les chiffres de backtest de l'ancien bilan étaient sous-estimés : le moteur comptait les frais deux fois (bug corrigé, voir §4).

## 1. Le bot en direct (fictif)

- **Ce qu'il fait :** toutes les **15 minutes** (minutes 03, 18, 33, 48), il lit les prix réels de Binance, choisit le top 30 du moment et calcule les signaux. Chaque stratégie a son portefeuille fictif de 10 000 $, avec les frais OKX. Aucun ordre réel n'est passé.
- **Passages automatiques :** le planificateur de GitHub ne s'est **jamais** déclenché sur ce dépôt. Le workflow se relance donc lui-même à la fin de chaque passage, et une vérification empêche que deux chaînes tournent en même temps. Si la chaîne se casse : Actions → Bot de trading fictif → Run workflow. Il ne tourne que depuis la branche `main`.
- **Cryptos écartées :** stablecoins, tokens à effet de levier, actions tokenisées, or (XAUT, PAXG), cryptos trop peu liées à BTC (corrélation < 0,3).
- **Stratégie 4h :** Bollinger 65 × 2,9, sortie à la moyenne (40 bougies max), stop 0,5 ATR. Filtres : cassure franche, anti-épuisement, vraie cassure, première cassure (25 bougies).
- **Stratégie 1h :** Bollinger 260 × 2,9 (même fenêtre d'environ 11 jours que la 4h), sortie à la moyenne (160 bougies max), stop 2 ATR. Mêmes filtres, plus volume ≥ 2 × et première cassure (100 bougies).
- **Stratégie « 15m expérimental » :** Bollinger 130 × 2,9 en 15 min, risque réduit à 0,25 %. **Perdante attendue**, présentée comme telle, suivie pour l'animation (voir §3).
- **Onglet « Variantes (test) » :** mêmes signaux, autre taille de position, portefeuilles à part.
  - **4h foule** : risque de 1 % quand le financement des perpétuels montre que la foule n'est pas du côté du trade, 0,5 % sinon. C'est la seule règle qui a passé un test final en 2026.
  - **1h foule** : la même règle en 1h.
  - **4h + 1h fraîcheur** : un seul portefeuille de 8 places, risque selon la fraîcheur de la cassure.
- **Risque :** 0,75 % par trade, 5 positions max, levier 3, wallet saver 10 %.
- **Tableau de bord :** https://cowboybeblop.github.io/mistral-sandbox/ (résultats, courbe, graphique de chaque trade, radar des cryptos proches d'un signal).

## 2. Ce que valent les stratégies (tests sur le passé, frais corrigés)

| | 2020 → 2025 | 2024 → 2026 (3 ans) | 2026 seul |
|---|---|---|---|
| 4h | +361 %, pire baisse 18 % (742 trades) | +201 % | +65 %, pire baisse 7 % (+0,58 R par trade) |
| 1h | +307 %, pire baisse 16 % (505 trades) | +97 % | +62 %, pire baisse 6 % (+0,73 R par trade) |

Environ 40 % de trades gagnants : le gain vient de quelques gros trades. Sur les cryptos n° 31-100, la cassure 4h n'a presque plus d'avantage : il dépend de la liquidité.

## 3. Ce qui a été testé depuis (13-14 décembre 2026)

Chaque étude a eu son protocole figé et commité avant le premier lancement, et son test final n'a été regardé qu'une seule fois.

| Étude | Document | Résultat |
|---|---|---|
| Autocritique de l'entrée pendant la bougie (200 gagnants / 200 perdants) | `AUTOCRITIQUE_ENTREE_LIVE.md` | Gagnants et perdants se ressemblent à l'entrée (AUC 0,45-0,58) |
| Hypothèses d'entrée pendant la bougie (fraîcheur, volume, stop large, deux temps) | `TEST_HYPOTHESES_ENTREE_LIVE.md` | Toutes échouent au test final |
| Taille selon la fraîcheur, places réservées, portefeuille commun 4h + 1h | `PISTES_PORTEFEUILLE.md` | Non, de justesse pour le portefeuille commun |
| Momentum entre cryptos | `MOMENTUM_CRYPTOS.md` | +2 250 % en 2020-2023, puis −71 % en 2024-2025 |
| **Financement des perpétuels : taille selon la foule (F3)** | `FINANCEMENT_FILTRE.md`, `VERIF_3ANS.md` | **4h : passe 2026** (+72 % contre +65 %). Sur 3 ans : +246 % contre +201 %, mais t = 1,1 seulement. En direct fictif |
| 1000 + 1000 mouvements 4h, indicateurs visuels, galeries, test à l'aveugle | `MOUVEMENTS_1000.md`, `MOUVEMENTS_*.md` | Rien. Test à l'aveugle : 17 bonnes réponses sur 40 (le hasard en donne 20) |
| Mouvements en 15 min + vagues (ABC, ABCD, harmoniques, WXY, impulsions, triangles), focus ABCD | `M15_OBSERVATION.md`, `M15_CONTRE_EPREUVES.md` | Rien. L'ABCD joué en ordre limite perd −0,27 R, comme un placebo. Défaut du détecteur WXY trouvé et corrigé |
| Passage complet sur environ 50 indicateurs du terminal (116 mesures) | `SCAN_INDICATEURS.md`, `SCAN_SUITE_*.md` | 2 mesures ressortent ; la seule utile (tendance 4h) passe la validation puis s'évapore en 2026 |
| Inverser les stratégies perdantes | `INVERSION.md` | Aucune : elles perdent à cause des frais, pas du sens |
| 15 min : 54 réglages, puis grille de 1 470 réglages (période, multiplicateur, stop, sorties, levier) | `M15_BOT_EXPERIMENTAL.md`, `M15_GRILLE.md` | Seules les très grandes périodes gagnent (la 4h en plus fin). Le réglage choisi échoue à la vérification |
| Hybrides : entrée rapide, sortie sur l'enveloppe lente (15 min et 1h) | `M15_HYBRIDE.md`, `H1_HYBRIDE.md` | Admissibles en sélection, échouent ensuite. La 1h actuelle fait bien mieux |
| Données des contrats à terme (positions ouvertes, ratios long/short, prime) | `DERIVES*.md`, `DONNEES_DERIVES.md` | Rien de neuf. La prime répète le financement, en moins bien. Le repêchage du ratio long/short échoue |

Tout le détail : `NOUVELLES_PISTES.md`.

## 4. Ce qu'on a appris

- **Ce qui gagne, c'est la cassure d'une fourchette d'environ 11 jours, avec une sortie large.** La durée de la fenêtre compte, pas la taille des bougies : 65 bougies 4h = 260 bougies 1h = 1040 bougies 15 min. Des entrées plus fines ou plus nombreuses gagnent sur le passé puis s'effacent.
- **Le 15 min échoue à cause des frais, pas du sens.** Avant frais, la cassure 15 min gagne un peu (+0,09 R), mais un aller-retour à 0,2 % mange tout. L'inverser ferait perdre deux fois.
- **Les indicateurs visuels décrivent les mouvements mais ne les annoncent pas.** C'est le cas des FVG, order blocks, Fibonacci, vagues, ABCD, oscillateurs et indicateurs de volume. Lus à l'aveugle, les graphiques ne battent pas le hasard.
- **Seules les données neuves ont tenu en 2026** : le financement des perpétuels, en jouant contre la foule.
- **Les effets du prix seul s'usent ou s'inversent** : momentum, fraîcheur, retest, « près du haut de la jambe ».
- **Bugs et pièges corrigés en route :**
  - frais comptés deux fois dans le moteur (`cost: 0` devenait 0,05 %), ce qui touchait aussi le bot en direct ;
  - détecteur WXY qui regardait les pivots suivants ;
  - témoin au hasard qui regardait l'avenir ;
  - t gonflé par les cryptos qui bougent ensemble (désormais calculé sur des sommes par semaine).
- **Méthode** (désormais dans le skill `createur-strategie-crypto`) :
  - protocole figé avant tout calcul ;
  - sélection, validation, puis test final, chacun regardé une seule fois ;
  - témoin au hasard, et t par semaine ;
  - garde-fous : au moins 9 semestres positifs sur 12, aucune crypto au-delà de 30 % du gain, pas plus fragile que le bot sans ses 5 % meilleurs trades ;
  - critique par un agent avant de figer les règles.

## 5. Limites à garder en tête

- **Bougies clôturées seulement.** Le bot passe toutes les 15 minutes sur des bougies clôturées : il n'exécute pas en temps réel.
- **Ventes (shorts).** Elles demandent du margin ou des futures : sur OKX spot, seuls les achats sont possibles.
- **Financement non vérifié.** La lecture du financement depuis les serveurs de GitHub (Binance, sinon OKX) n'a pas encore été vérifiée en direct. Sans elle, les variantes « foule » prennent la taille normale et affichent un avertissement.
- **Tout reste un test sur le passé.** Seules plusieurs semaines de direct fictif confirmeront.

## 6. Prochaines étapes possibles

1. Laisser tourner le bot et ses variantes plusieurs semaines, et les comparer au backtest (en priorité « 4h foule »).
2. Vérifier, après les premiers trades, que le financement est bien lu depuis GitHub.
3. Réduire les frais : ordres limites, remises VIP. C'est le seul levier qui pourrait rendre le 15 min viable.
4. Enregistrer en direct des données qui n'existent pas en archive : carnet d'ordres et liquidations.
