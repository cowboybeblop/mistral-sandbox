# IA de Tarot « instinct »

Moteur de Tarot à 4, reconstitué autour des poids `instinct_original.npz`, et entraînement de versions plus fortes.
Voir [ARCHITECTURE.md](ARCHITECTURE.md) pour le réseau et ses entrées.

## Résultats

Version 4 contre l'originale, sur des donnes jamais utilisées à l'entraînement (points par donne, intervalle à 95 %) :

| Test | Résultat |
|---|---|
| Écart + cartes, attaque (20 000 donnes, hors multiplicateur) | +8,4 ± 0,4 |
| Écart + cartes, défense (idem) | +11,6 ± 0,4 |
| Partie complète, 1 v4 contre 3 originales (5 000 donnes × 4 places) | **+17,3 ± 1,1** |
| Partie complète, 1 originale contre 3 v4 (idem) | −14,0 ± 1,1 |

| Poids | Étape |
|---|---|
| `poids/instinct_original.npz` | fichier de départ |
| `poids/instinct_v2.npz` | + 90 étapes d'auto-entraînement (écart, cartes) |
| `poids/instinct_v3.npz` | + enchères |
| `poids/instinct_v4.npz` | + 60 étapes (écart, cartes) avec les nouvelles enchères |

Limites : pas de test contre un humain ni un bon programme ; poignées et chelems ne sont ni joués ni entraînés ;
la règle utilisée est la marque FFT (25 + écart, Petit au bout 10, multiplicateurs 1, 2, 4, 6).

## Utilisation

Il faut un processeur AVX-512, `g++`, et `pip install numpy jax` (`scikit-learn` pour `arbre.py`). Le moteur se compile au premier lancement.

```
python evaluer.py poids/instinct_v4.npz -n 8000
python entrainer.py --depart poids/instinct_v4.npz --ref poids/instinct_v4.npz --sortie /tmp/run --iters 60
python encherir.py --depart /tmp/run/poids.npz --sortie /tmp/ench
python exporter.py /tmp/run/poids.npz poids/nouveau.npz
python arbre.py poids/instinct_v4.npz
```
