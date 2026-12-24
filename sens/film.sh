#!/bin/sh
# Refait les cinq films de la page à partir des réseaux de logs/nets.
cd "$(dirname "$0")"; export OMP_NUM_THREADS=1; T=vueP+odeur+toucher+gout; M="Vie typique : la plus proche de la médiane sur 256 agents."
python3 -m monde.film film/films.json \
 "Tous les sens|$T|0|connues|typique|Vue, odeur, toucher et goût réunis, avec des fruits connus de l'entraînement. $M" \
 "Avec mémoire|$T+memoire|0|nouvelles|typique|Tous les sens, plus la mémoire des lieux et des dégoûts, avec des fruits jamais vus. $M" \
 "Empoisonné|$T|0|nouvelles|poison|Tous les sens, sans mémoire, avec des fruits jamais vus. Un cas choisi exprès : il meurt empoisonné." \
 "Odeur seule|odeur|0|nouvelles|typique|Il n'a que l'odorat, avec des fruits jamais vus, et des toxiques qui sentent aussi bon que les autres. $M" \
 "Au hasard|hasard|0|connues|typique|Il n'a rien appris et choisit ses actions au hasard, pour comparer. $M"
