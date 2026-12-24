#!/bin/sh
# Série complète, 4 tests à la fois. Reprend où elle s'est arrêtée.
cd "$(dirname "$0")"; export OMP_NUM_THREADS=1 SENS_ODEUR=origine; mkdir -p logs/v4
for g in 0 1 2 3; do for s in hasard expert corps vue odeur toucher gout vue+odeur vue+toucher vue+gout odeur+toucher odeur+gout \
 toucher+gout odeur+toucher+gout vue+toucher+gout vue+odeur+gout vue+odeur+toucher vue+odeur+toucher+gout; do
 [ -s "logs/v4/$s.$g.json" ] || echo "$s $g"; done; done |
xargs -P 4 -L 1 sh -c 'python3 -m monde.experience $0 $1 300000 > logs/v4/$0.$1.tmp && mv logs/v4/$0.$1.tmp logs/v4/$0.$1.json'
