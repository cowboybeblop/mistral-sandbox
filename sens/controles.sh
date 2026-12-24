#!/bin/sh
# Contrôles K1 (odeur équitable) et K2 (apprentissage plus long), 4 à la fois.
cd "$(dirname "$0")"; export OMP_NUM_THREADS=1; mkdir -p logs/k1 logs/k2; T=vue+odeur+toucher+gout; V=odeur+toucher+gout
{ for g in 0 1; do for s in $T $V vue; do echo "$s $g 1000000 k2 origine"; done; done
  for g in 0 1 2 3; do for s in $T $V odeur; do echo "$s $g 300000 k1 equitable"; done; done; } |
xargs -P 4 -L 1 sh -c 'f=logs/$3/$0.$1; [ -s $f.json ] || { SENS_ODEUR=$4 python3 -m monde.experience $0 $1 $2 > $f.tmp && mv $f.tmp $f.json; }'
