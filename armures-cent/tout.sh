#!/bin/bash
# tout.sh <place d'origine .rbxl> <sortie> : contrôle, export, assemblage et tests. SKILL_ARMURES = dossier scripts du skill ;
# LUNE = exécutable Lune (défaut : lune).
set -e; cd "$(dirname "$0")"; L=${LUNE:-lune}
for g in "01 02 03" "04 05" "06 07" "08 09 10"; do node controle.js $g & done; wait
node exporter.js "$2"
$L run roblox/construire.luau "$2" "$PWD/roblox" "$1" "$2"
pids=(); for i in 1 26 51 76; do $L run roblox/tester.luau "$2" $i $((i+24)) & pids+=($!); done
$L run roblox/tester_scripts.luau "$2" & pids+=($!)
for p in "${pids[@]}"; do wait $p; done
