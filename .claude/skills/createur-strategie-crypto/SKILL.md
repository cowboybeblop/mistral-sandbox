---
name: createur-strategie-crypto
description: Méthode pour chercher, tester et valider une stratégie de trading crypto « botable » (règles calculables à la clôture, frais réels, plusieurs cryptos), tirée du projet Bollinger de terminal-local. À utiliser dès qu'on veut inventer une stratégie, étudier des mouvements ou des bougies, tester un indicateur (FVG, order blocks, Fibonacci, Bollinger, RSI, volume…), juger un backtest ou ajouter une règle au bot fictif — même si l'utilisateur ne dit pas « skill » ni « méthode ».
---

# Créateur de stratégie / bot crypto

Ce skill résume ce que le projet Bollinger (décembre 2026, `terminal-local/`) a appris, souvent à ses dépens. Le but n'est pas de trouver une courbe qui monte : c'est de trouver une règle qui **gagne encore sur des données qu'elle n'a jamais vues, frais compris, sur plusieurs cryptos et plusieurs années**. La plupart des idées échouent ; un bon processus le montre vite et pour pas cher.

Répondre et documenter en français. Les leçons détaillées, avec les chiffres qui les justifient, sont dans `references/lecons_bollinger.md` ; les outils du dépôt dans `references/outils.md`. Lire les deux avant de concevoir une nouvelle étude.

## Le cycle en 7 étapes

1. **Question botable.** Écrire la règle comme un programme la verrait : quoi est calculé à la clôture de quelle bougie, où est l'entrée, le stop, la sortie, la taille. Pas de « on voit bien que » : si ça ne se code pas sans regarder le futur, ce n'est pas encore une stratégie.
2. **Découpage du temps, AVANT de regarder.** Trois périodes au minimum :
   - *observation / sélection* : on regarde, on fait les graphiques, on choisit les réglages ;
   - *validation* (≥ 2 ans) : on vérifie les règles retenues, une fois, sans les retoucher ;
   - *test final* (une seule fois) : une année récente et/ou d'autres cryptos (rangs 31-100).
   Un test final sur un an ne suffit pas à trancher un écart de quelques points (voir leçon 9) : viser 3 ans hors échantillon au total et un score t.
3. **Protocole figé et commité avant le premier lancement** (`docs/<ETUDE>_PROTOCOLE.md` ou en tête du script) : univers, périodes, règles candidates, critères de réussite chiffrés, garde-fous. Tout ajout après coup est daté et signalé comme tel (« ajouté après le premier lancement, avant toute lecture de 2026 »).
4. **Observer avec un témoin.** Toute observation (galerie de graphiques, statistique descriptive) se compare à un *témoin* : moments tirés au hasard, placebo de même géométrie, ou cas qui ressemblaient mais n'ont pas marché. Une caractéristique fréquente avant les gros mouvements ne sert à rien si elle est aussi fréquente avant les non-mouvements.
5. **Transformer en règles, peu nombreuses.** 3 à 10 règles, chacune avec un réglage par défaut fixé d'avance. Chaque essai supplémentaire augmente la chance d'un faux positif ; compter et publier le nombre d'essais.
6. **Juger au niveau du portefeuille**, avec les frais et le glissement réels, la taille de position du bot, le nombre de places, et les garde-fous (voir plus bas). Le R moyen par trade ne suffit pas : la pire baisse et le rapport rendement / baisse (MAR) décident.
7. **Écrire le rapport honnêtement** (`docs/<ETUDE>.md`, section « En bref » en tête) : ce qui a marché, ce qui a échoué, le chiffre, et ce que ça veut dire pour le bot. Un échec propre est un résultat. Commiter le script, le rapport et les données légères ; jamais les archives brutes.

## Critères de réussite par défaut

Une règle n'est retenue en sélection que si **toutes** ces conditions tiennent (les adapter dans le protocole, jamais après) :

- au moins ~300 trades sur la période de sélection (sinon le bruit domine) ;
- garde-fous *relatifs* à la stratégie de référence quand ils le doivent : une stratégie de tendance est presque toujours négative sans ses 5 % meilleurs trades (la cassure de Bollinger fait −0,14 R), donc « pas plus fragile que le bot », pas « positive sans eux » ;
- R moyen net de frais > 0 avec t ≥ 2 ; mieux que son témoin au hasard d'au moins 0,1 R ;
- portefeuille : rendement et MAR meilleurs que la référence, pire baisse pas plus de 5 points au-dessus ;
- ≥ 9 semestres positifs sur 12 (ou proportion équivalente) ;
- aucune crypto ne fait plus de 30 % du gain ; pas plus fragile que la référence sans les 5 % meilleurs trades ;
- longs et shorts (ou les deux groupes étudiés) positifs séparément ;
- les réglages voisins marchent aussi (un plateau, pas un pic).

En validation / test final : mêmes règles, aucune retouche. Si elle échoue, on le dit et on ne la « répare » pas sur ces données-là.

## Pièges qui ont déjà coûté cher (résumé)

1. **Le recul (hindsight)** : un mouvement défini par ses points hauts/bas commence *par définition* à un extrême ; RSI bas, mèche sous les bandes, balayage de liquidité y sont automatiques. Partir de situations *observables sur le moment* (nouveau plus bas de 20 bougies, bougie > 3 ATR…) et regarder ce qui suit.
2. **Gagnants et perdants se ressemblent à l'entrée** (AUC 0,45-0,58 sur 26 caractéristiques) : une galerie donne des impressions, pas des preuves ; chaque impression devient une hypothèse chiffrée testée sur des cas hors galerie.
3. **La géométrie imite les zones** : FVG, order blocks et niveaux de Fibonacci se comportent comme des zones fictives de même taille placées au hasard (BTC/ETH 2018-2026). Toujours un placebo de même géométrie.
4. **Les frais tuent les petits horizons** : en 15m/5m tout est négatif ; 0,1 % + glissement par côté chez OKX.
5. **Bug de frais** : `opt.cost || 0.0005` transformait `cost: 0` en 0,05 % (frais comptés deux fois). Vérifier tout moteur avec un cas trivial (frais nuls → résultat exact) et par une seconde comptabilité indépendante.
6. **Asymétrie des gains** : une stratégie de tendance gagne par quelques gros trades (+2,8 R contre −1 R) ; couper tôt les perdants potentiels coupe aussi les gagnants (60 % des gagnants 4h repassent dans la bande). Ne pas juger au taux de réussite.
7. **Régimes qui s'inversent** : le momentum croisé (+2 250 % en 2020-2023) a perdu 71 % en 2024-2025 ; l'effet « fraîcheur » s'est inversé en 2026. Exiger plusieurs années positives séparément.
8. **Survivants** : l'univers de chaque année = top 30 par volume en décembre de l'année précédente (`study/univers_top100.json`), jamais les cryptos d'aujourd'hui.
9. **Un an ne tranche pas** : il faut ~580 trades par groupe pour qu'un effet de 0,15 R atteigne t = 2 ; calculer l'effet minimum détectable avant de conclure.
10. **Jumeau au hasard qui regarde l'avenir** : décaler le signal de ±N bougies place la moitié des jumeaux *avant* l'événement (une bougie forte, par exemple), qu'ils « attrapent » alors. Tirer le jumeau au hasard dans la même crypto, la même année et la même condition de tendance, jamais autour de l'événement.
11. **Les yeux ne battent pas le hasard** : sur 40 graphiques coupés au moment de décider (20 vrais départs de mouvement, 20 faux), une lecture experte (tendance, balayage, FVG/OB, Fibonacci, volume) a eu 17/40. Ne jamais valider une idée sur une galerie ; si on veut mesurer l'apport visuel, faire ce test à l'aveugle.
12. **t gonflé par les cas simultanés** : les cryptos bougent ensemble et les fenêtres se chevauchent ; un t « par trade » de 5 est tombé à −0,7 une fois regroupé par semaine (bougies fortes 15 min). Toujours donner le t sur les sommes hebdomadaires.
13. **Détecteurs qui repeignent** : `detectWXY` (`app/zones_calc.js`) choisit WXY ou WXYXZ en regardant les 4 pivots suivants ; résultat factice +0,94 ATR (t 8,8) → +0,11 après correction. Corrigé depuis ; `tests/vagues_causalite.js` vérifie, pour tous les détecteurs de vagues, qu'un motif trouvé sur les pivots connus à un instant ne change pas quand les suivants arrivent. Faire ce test pour tout nouveau détecteur.
14. **Avant d'inverser une stratégie perdante, regarder son résultat AVANT frais** : l'inverse paie les mêmes frais. Seule une stratégie qui perd nettement avant frais peut gagner à l'envers (c'est le cas du retour à la moyenne devenu cassure de Bollinger). Toutes nos stratégies 15 min perdaient à cause des frais, avec un brut de 0 à +0,09 R : les inverser double la perte (`INVERSION.md`).
15. **Un écart entre le tiers haut et le tiers bas peut venir d'un seul côté** : avant d'en faire une règle, vérifier que le côté qu'on tradera gagne en absolu, frais compris (ratio long/short : écart 0,23 ATR, mais −0,02 R une fois tradé).
16. **Les repêchages ne tiennent pas** : 3 essais (bougie forte 4h, « près du haut de la jambe » 4h, ratio long/short à contre-courant), 3 échecs ou évaporations en 2026. Un repêchage n'est jamais une découverte : seulement à la demande, toujours annoncé et daté avant la validation.
17. **C'est la durée de la fenêtre qui compte, pas l'unité de temps** : ce qui gagne hors échantillon, c'est la cassure d'une fourchette d'environ 11 jours (65 bougies 4h = 260 bougies 1h = 1040 bougies 15 min) avec une sortie large. Des entrées plus fines ou plus nombreuses (15 min, « hybrides » entrée rapide + sortie lente) gagnent en sélection puis s'effacent : elles ajoutent surtout des trades moyens.
18. **Ordre des trades à égalité** : trier par heure d'entrée puis rang de volume, jamais par heure de sortie (ce serait regarder l'avenir).

## Ce qui a marché, en une phrase

Sur environ 30 études (décembre 2026), seuls ont tenu sur des données jamais vues : la **cassure de Bollinger large** (65 × 2,9 en 4h, 260 × 2,9 en 1h, avec ses filtres) et, de justesse, **la taille de position selon le financement des perpétuels** (contre la foule). Tout ce qui vient du prix seul et d'indicateurs visuels (FVG, OB, Fibonacci, vagues, ABCD, oscillateurs, volume) a échoué ou s'est évaporé. Les meilleures chances restent dans les **données neuves** et la **réduction des frais**.

## Rendre une règle « botable »

- Calculable à la clôture de la bougie (ou simulée en 5 min avec une bougie provisoire recalculée si on entre en cours de bougie — `study/entree_intrabougie.js`).
- Entrée, stop et sortie exécutables : prix au marché + glissement selon le rang (0,01 % top 10, 0,03 % 11-30, 0,05 % au-delà).
- Assez de signaux : au moins quelques par semaine sur le top 30, sinon le portefeuille reste vide et la validation est impossible.
- Intégrable au bot fictif (`live/bot_fictif.js`, `live/config.json`) : d'abord comme **variante** dans son propre portefeuille, à côté du bot, jamais en remplacement direct.

## Agents et coût

Les agents coûtent cher : n'en lancer que si l'utilisateur le demande ou l'autorise, et peu (1-2). Bon usage : un regard « à l'aveugle » sur une galerie de graphiques (sans connaître l'issue), ou une critique du protocole (`critique-bot-trading`) **avant de figer les règles**, en lui faisant fixer des conditions chiffrées qu'on mesure ensuite (étude 15 min : elle a repéré les t gonflés et la contamination des périodes par une étude antérieure). Les calculs restent dans des scripts Node reproductibles.
