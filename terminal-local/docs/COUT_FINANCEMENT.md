# Le coût du financement (perpétuels), en plus des frais d'entrée et de sortie

Vérifié le 14/12/2026 avec `study/cout_financement.js`.

## Ce que comptent les backtests et le bot

Frais OKX « taker » de 0,1 % à l'ouverture et 0,1 % à la clôture, plus un glissement de 0,01 % (top 10) ou 0,03 % (n° 11-30) de chaque côté. **Rien pendant la durée du trade** : ni financement des perpétuels (toutes les 8 heures), ni intérêts d'emprunt si l'on trade au comptant avec levier.

## Mesure

Pour chaque trade du bot, somme des taux de financement Binance versés entre l'entrée et la sortie. Un achat paie le taux quand il est positif, une vente le reçoit. Le coût est converti en R (fraction de la distance du stop).

| Stratégie, période | Trades | Durée moyenne | Stop moyen | Frais + glissement | Financement | R net → avec financement | Portefeuille → avec financement |
|---|---|---|---|---|---|---|---|
| 4h, 2020-2023 | 633 | 3,8 j | 7,3 % | 0,045 R | **0,040 R** | +0,31 → +0,27 | +178 % → +145 % |
| 4h, 2024-2025 | 309 | 4,1 j | 6,7 % | 0,048 R | 0,012 R | +0,34 → +0,33 | +89 % → +86 % |
| 4h, 2026 (janv.-nov.) | 138 | 4,4 j | 5,4 % | 0,058 R | 0,011 R | +0,58 → +0,57 | +68 % → +66 % |
| 1h, 2020-2023 | 348 | 3,8 j | 7,3 % | 0,045 R | **0,046 R** | +0,55 → +0,51 | +231 % → +204 % |
| 1h, 2024-2025 | 181 | 3,7 j | 6,6 % | 0,046 R | 0,012 R | +0,24 → +0,23 | +27 % → +25 % |
| 1h, 2026 (janv.-nov.) | 93 | 4,4 j | 5,3 % | 0,060 R | 0,008 R | +0,73 → +0,72 | +59 % → +58 % |

(Les portefeuilles diffèrent un peu des chiffres habituels parce que la sortie est datée à la fin de la bougie de sortie.)

## Conclusion

- Le financement coûte **environ 0,01 R par trade depuis 2024**, soit 2 à 3 points de portefeuille par période. En 2020-2023, quand les taux étaient élevés (marché haussier de 2021), il coûtait autant que les frais d'entrée et de sortie, environ 0,04 R par trade.
- Les stratégies restent gagnantes avec ce coût. Il n'est pas compté dans le bot fictif : ses résultats sont donc un peu trop beaux, d'environ 0,01 R par trade au niveau actuel des taux.
- Au comptant avec levier, il faudrait compter à la place les intérêts d'emprunt d'OKX, non mesurés ici.
