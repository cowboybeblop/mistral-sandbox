---
name: faire-de-la-recherche
description: Méthode pour mener un programme de recherche par l'expérience — améliorer un bot, un moteur, un modèle, un algorithme ou un réglage en essayant beaucoup d'idées et en ne gardant que ce qui est prouvé. Couvre le cadrage, les essais du moins cher au plus cher, les règles de décision fixées d'avance, les statistiques (taille d'échantillon, arrêt anticipé, meilleur de plusieurs essais), le journal, le travail en équipe d'agents (scientifique, critique, techniciens) et la pause. À utiliser dès que l'utilisateur dit « programme de recherche », « on cherche à améliorer », « teste plein d'idées », « est-ce vraiment mieux ? », « compare ces deux versions », « continue de chercher », ou veut savoir si un gain mesuré est réel, même sans prononcer le mot « recherche ». Pour une stratégie de trading crypto, prendre plutôt createur-strategie-crypto ; pour un simple rapport à partir de lectures web, ce skill n'est pas nécessaire.
---

# Faire de la recherche

La plupart des idées échouent, même les bonnes idées. Le but n'est donc pas d'avoir raison, mais de **découvrir vite et pour pas cher qu'on a tort**, afin de garder les gros moyens pour les rares idées qui tiennent. Tout ce qui suit sert à cela, et à ne pas se mentir en route.

Ce skill vient du programme « recherche arène » du bot Traversal (26 décembre 2026) : environ 90 lignes de journal, trois versions livrées, chacune nettement meilleure que la précédente. Les cas cités ici sont détaillés, avec leurs chiffres, dans `references/lecons_traversal.md`.

| Fichier | Quand le lire |
|---|---|
| `references/statistiques.md` | avant de fixer une taille d'essai, une règle d'arrêt, ou de conclure |
| `references/equipe.md` | si l'utilisateur demande des agents |
| `references/modeles.md` | pour écrire le programme, le journal, une consigne ou un bilan |
| `references/lecons_traversal.md` | pour un cas concret, ou pour un moteur de jeu |
| `scripts/stats.py` | pour tous les calculs (`python3 scripts/stats.py -h`) |

## 1. Cadrer, puis enchaîner

Poser en une seule fois les questions qui changent vraiment le travail, quatre au plus :

1. **Quel est le vrai but ?** « Classement en ligne » et « battre l'ancienne version » ne mènent pas aux mêmes essais.
2. **Quels moyens ?** Machine, budget, durée.
3. **Quand s'arrête-t-on ?** Par exemple : deux vagues de suite sans gain, ou quand l'utilisateur le dit.
4. **Où écrire ?** Une branche à part, sans toucher au reste.

Ensuite, si l'utilisateur a dit d'enchaîner, enchaîner sans redemander à chaque étape. Ne s'arrêter que pour ce qui est irréversible, ce qui sort du cadre donné, ou un vrai choix qui lui revient. Attention : « continuer » ne veut pas dire « ajouter du travail après une demande de pause ».

## 2. Mesurer le point de départ

Avant toute idée, il faut quatre choses. Sans elles, on ne saura pas si on progresse.

- **Une référence figée** : une version gardée telle quelle, contre laquelle tout se compare.
- **Le vrai terrain** : des données réelles, avec les conditions réelles. Vérifier que les données d'essai leur ressemblent ; un écart est fréquent. Mais mesurer si l'écart compte avant de tout refaire.
- **Où part le coût, où naissent les échecs** : un profil, une autopsie de vrais échecs. Les idées tirées d'une mesure ont mieux réussi que celles tirées d'une intuition.
- **Le bruit** : comparer la référence à elle-même. Tout gain plus petit que ce bruit est invisible.

Écrire tout cela dans un document de programme, avec les pistes classées par gain espéré divisé par le coût.

## 3. L'entonnoir : du moins cher au plus cher

Faire passer chaque idée par ces étages, et l'arrêter au premier qu'elle rate. Les premiers coûtent des secondes, les derniers des heures.

1. **Relire le journal.** L'idée a-t-elle déjà été essayée ? C'est l'oubli le plus bête, et il arrive.
2. **Est-ce censé tout laisser identique ?** Pour une optimisation, exiger une preuve d'égalité exacte sur un lot fixe. Pas besoin d'essai long : c'est identique, ou c'est rejeté. Ces gains sont sans risque ; les prendre en premier.
3. **Le mécanisme est-il vrai ici ?** Mesurer directement la supposition sur laquelle repose l'idée. « Ce signal annonce-t-il vraiment ce qu'on croit ? » Une technique reconnue ailleurs peut avoir l'effet inverse chez nous.
4. **Que coûte-t-elle, que rapporte-t-elle sur un banc fixe ?** Un banc reproductible d'une minute élimine beaucoup d'idées justes mais inutiles.
5. **Crible** : un vrai essai à budget réduit.
6. **Confirmation** : le même essai en conditions réelles, contre la version livrée. Un gain au crible peut disparaître ici.
7. **Transfert** : est-ce que cela aide contre le vrai monde, et pas seulement contre soi-même ?

Un étage réussi donne le droit de passer au suivant, rien de plus. En particulier, **un signal juste n'est pas un gain** : le travail qu'il évite était peut-être déjà évité autrement.

## 4. Écrire la règle avant de regarder

Avant chaque essai coûteux, écrire : ce qu'on compare, la taille, les moments où on regardera, le seuil d'adoption, le seuil d'abandon. Une règle écrite après avoir vu le résultat ne protège de rien, car on trouve toujours une bonne raison.

- Si le résultat rate le seuil d'un cheveu, **il le rate**. Poursuivre jusqu'au regard suivant prévu.
- Si un essai doit être coupé sans règle, le dire dans le journal, et le ranger parmi les indécis.
- Trois verdicts existent : **gardé, rejeté, indécis**. « Indécis » ne veut pas dire « pas d'effet », ni « presque gagné ».
- Si une règle s'avère mauvaise, la changer pour les essais suivants, jamais pour celui en cours.

## 5. Les pièges des chiffres

Détail et calculs dans `references/statistiques.md`. L'essentiel :

- **Toujours un intervalle, jamais un chiffre seul.** Et la taille de l'échantillon à côté.
- **Un résultat provisoire baisse presque toujours**, surtout si on l'a remarqué parce qu'il était beau.
- **Le meilleur de plusieurs essais est flatté par le hasard.** Avec 7 essais nuls et une erreur type de 7, le meilleur affiche +9,5 en moyenne. Calculer cette valeur (`stats.py hasard`) avant de se réjouir, puis juger **sur un essai neuf, pris seul** : ne pas le combiner avec celui qui a servi à choisir.
- **Regarder souvent fabrique des fausses victoires** : cinq regards à 95 % donnent 14 % de fausses alarmes, et non 5 %.
- **Les gains ne s'additionnent pas.** Mesurer le lot entier contre la dernière version livrée.
- **Se méfier d'une moyenne** : la couper en groupes avant d'en tirer une histoire.
- **Se méfier des cas choisis** : des positions retenues parce que l'ancien y échouait feront paraître n'importe quel autre meilleur. Ajouter un témoin non choisi.
- **Un juge peut être partial** : il partage souvent une famille avec ce qu'il juge. Exiger l'accord de deux juges de nature différente ; s'ils se contredisent, seul l'essai réel tranche.
- **Séparer ce qui sert à apprendre, à choisir et à juger.** Vérifier l'absence de doublons par un programme, à chaque nouveau lot.

## 6. Faire critiquer, y compris soi-même

Avant de dépenser gros, soumettre l'idée à une critique qui cherche à la casser : bogue, biais, cas oublié, essai moins cher. Chercher aussi sur le web ce que d'autres ont mesuré, avec l'intervalle et la taille d'échantillon, et noter les contre-exemples. Ces gains publiés sont gonflés, car les échecs se publient peu.

La critique se trompe aussi. Séparer partout **ce qui est vérifié de ce qui est supposé**, et refaire soi-même la vérification avant d'agir sur un point important.

Quand on découvre une erreur déjà annoncée à l'utilisateur, la corriger clairement dans le message suivant, sans attendre qu'il la remarque.

## 7. Tenir le journal

Une ligne par essai, le jour même, **échecs compris** : l'idée, les conditions exactes, la taille, le résultat avec son intervalle, le verdict et la suite. Recopier les chiffres depuis les fichiers de résultats, pas de mémoire. Le journal évite de refaire un essai raté, et c'est lui qui permet de reprendre après une pause ou une panne.

Garder les options non retenues éteintes seulement si elles serviront ; sinon retirer le code. Enregistrer et envoyer le travail à chaque étape, pas à la fin.

## 8. Déplacer les moyens vers ce qui gagne

Après chaque vague, comparer ce que chaque famille d'idées a rapporté pour son coût, et réaffecter les moyens. Une famille qui ne donne plus rien passe après, même si un beau plan était prêt.

Ordre qui a bien marché : optimisations sans effet de bord, puis bogues trouvés en relisant, puis défauts propres au problème trouvés par la mesure, puis données meilleures ou plus nombreuses, et le réglage fin de paramètres en dernier.

Garder les machines occupées, sans les surcharger : pendant qu'un essai long tourne, préparer le suivant ou mesurer un mécanisme. Ne pas attendre un processus en boucle si un signal peut prévenir.

## 9. Livrer et raconter

Une version n'est livrée que si elle passe la confirmation, le contrôle officiel et une alarme rapide contre les catastrophes. Garder le fichier livré, son empreinte et la commande qui le reconstruit.

Le bilan à l'utilisateur est court et commence par ce qui change pour lui :

- le résultat, avec son intervalle et le nombre d'essais, et ce qu'il ne prouve pas ;
- les échecs et les erreurs, dits franchement ;
- ce qui tourne encore, et le prochain moment de décision ;
- les noms internes traduits en mots simples.

Ne jamais présenter un chiffre provisoire comme acquis.

## 10. Se mettre en pause

Une machine distante peut être effacée. Quand une pause est demandée :

1. Finir ce qui est lancé, ne rien commencer de neuf.
2. Sauvegarder dans le dépôt : code, journal, critiques, outils, modèles candidats, jeux de contrôle. Vérifier d'abord qu'aucun secret ni nom de personne n'y entre, et que rien n'est écarté en silence par `.gitignore`.
3. Pour les gros fichiers, donner leur taille et le temps pour les refaire, puis laisser l'utilisateur choisir.
4. Écrire un mode d'emploi de reprise : ordre des commandes, fichiers attendus, premier essai à lancer et pourquoi.
