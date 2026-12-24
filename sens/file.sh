#!/bin/sh
# Usage : file.sh <dossier> <pas> <graines> <agents...>   4 à la fois, reprend où ça s'est arrêté.
cd "$(dirname "$0")"; export OMP_NUM_THREADS=1; D=logs/$1 N=$2 G=$3; shift 3; mkdir -p $D; export D N
for g in $G; do for s in "$@"; do [ -s "$D/$s.$g.json" ] || echo "$s $g"; done; done |
xargs -P 4 -L 1 sh -c 'python3 -m monde.experience $0 $1 $N > $D/$0.$1.tmp && mv $D/$0.$1.tmp $D/$0.$1.json'
