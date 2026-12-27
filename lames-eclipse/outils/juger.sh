# juger.sh nom premier_numero : 5 duels contre 5 vraies attaques tirees au sort parmi celles qui ne sont pas dans l'entrainement
n=$2; for V in $(shuf -n5 -e Dark_Blade_Z Tushita_X Dragonstorm_X Midnight_Blade_X Creation_Z Mammoth_V Leopard_F Rocket_C Sharkman_Karate_X Leopard_C PainC Tiger_F Eagle_C Diamond_X Electric_Claw_C); do bash duel.sh e$n $1 $V; n=$((n+1)); done
