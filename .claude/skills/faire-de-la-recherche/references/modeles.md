# Modèles à copier

## Programme (`PROGRAMME.md`)

```markdown
# Programme : <sujet> (ouvert le <date>)
But : <le vrai but de l'utilisateur>. Référence de départ : <version, empreinte>. Branche : <nom>. Moyens : <machine, durée>.
Arrêt : <règle>.

## Constats de départ
1. <mesure, taille, ce que cela prouve et ne prouve pas>

## Protocole de mesure
- Cas de réglage / de test / de contrôle : <fichiers>, sans doublon entre eux.
- Banc rapide : <commande>. Crible : <conditions>. Confirmation : <conditions>.
- Adoption : <seuil>. Abandon : <seuil>. Regards prévus : <moments>.

## Pistes
| # | piste | pourquoi (quelle mesure) | gain espéré | coût | ce qui l'éliminerait |
```

## Journal (`JOURNAL.md`), une ligne par essai

```markdown
| date | essai et réglages exacts | conditions, taille, fautes | résultat [intervalle à 95 %] | verdict et suite |
| 26/12 | S_X = 2 sur la base v4 | crible, 640 parties, règle fixée avant | +48 [+23 ; +73] | gardé, base v5 ; à confirmer |
| 26/12 | S_Y = 1 | banc fixe, 105 positions | coût x 1,15 | rejeté, code retiré |
| 26/12 | S_Z | 320 parties sur 1500, coupé sans règle | 0 [-35 ; +35] | indécis |
```

## Règle d'essai, à écrire avant de lancer

```markdown
Question : <A est-il meilleur que B, dans quelles conditions ?>
Taille : <n>, pour voir un effet de <d> (calcul : stats.py taille).
Regards : <moments>. Adopter si <…>. Abandonner si <…>. Sinon : indécis.
```

## Consigne à la critique

```markdown
Voici une idée et la mesure qui l'a fait naître : <…>. Lis d'abord le journal.
1. Cherche à la casser : bogue, biais, cas oublié, coût caché.
2. Web : qui l'a mesurée ? Gain, intervalle, taille d'échantillon, contre-exemples.
3. Propose l'essai le moins cher qui l'éliminerait.
Budget : <temps, fils>. Dépôt en lecture seule. Rien sur notre projet dans les requêtes.
Rends <fichier>, et 15 lignes qui séparent le vérifié du supposé. Signale tout accident.
```

## Bilan à l'utilisateur

```markdown
**<Ce qui change pour toi, en une phrase.>**
<Résultat, intervalle, nombre d'essais. Ce que cela ne prouve pas.>
<Ce qui a échoué. Mes erreurs, s'il y en a.>
En cours : <…>. Prochaine décision : <quand, selon quelle règle>.
```

## Reprise après une pause (`REPRISE.md`)

```markdown
Dernière version livrée : <fichier, empreinte>. Base de travail : <…>.
Premier essai à lancer, et pourquoi : <commande exacte, règle de décision>.
Fichiers hors dépôt : <chemin, taille, temps pour les refaire>.
Ordre des commandes : <…>. Déjà essayé, à ne pas refaire : voir JOURNAL.md.
```
