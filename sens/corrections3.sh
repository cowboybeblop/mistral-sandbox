#!/bin/sh
# Mise au point : chaque correction de « il ne cherche pas sa nourriture », graines 90 et 91.
cd "$(dirname "$0")"; export OMP_NUM_THREADS=1; mkdir -p logs/corr; A=vueP+odeur+toucher+gout
for g in 90 91; do for c in effort,symetrie,etude effort,symetrie,douleur,etude effort,symetrie,faim,douleur,etude; do [ -s logs/corr/$c.$g.json ] || echo "$c $g"; done; done |
xargs -P 4 -L 1 sh -c 'SENS_CORR=$0 python3 -m monde.experience '$A' $1 300000 > logs/corr/$0.$1.tmp && mv logs/corr/$0.$1.tmp logs/corr/$0.$1.json'
for f in logs/corr/*.json; do python3 -c "
import json,sys;r=json.load(open(sys.argv[1]));print(sys.argv[1][10:-5].ljust(26),r['connues']['vie'],r['nouvelles']['vie'],r['nouvelles']['poison'],r['cherche'],r['secondes'])" $f; done
