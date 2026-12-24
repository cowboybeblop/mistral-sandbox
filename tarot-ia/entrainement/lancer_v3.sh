#!/bin/sh
# Relançable à volonté : reprend modeles/v3.pt s'il existe.
cd "$(dirname "$0")" && exec "${PYTHON:-python3}" -u entrainer.py --nom v3 --minutes 150 \
  --reprise modeles/v2_it50.pt --rival modeles/v2_it50.pt --lr 3e-4 --lr-fin 3e-5 --ent0 0.012 --temp0 0.1 >> modeles/v3.log 2>&1
