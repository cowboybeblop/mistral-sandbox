"""L'agent se sert-il des directions ? On tourne au hasard, à chaque pas, ce qu'il voit et sent au loin.
Ce qu'il a sous les pieds, son corps et la force totale des signaux restent intacts."""
import sys
import numpy as np
import torch
from .agent import Cerveau, juger, tenseurs, tourner
from .diagnostic import e, genre
from .especes import separer
from .memoire import MondeMemoire
from .monde import Monde

torch.set_num_threads(1)


def vie(agent, graine, quoi, E=512):
    sens = tuple(agent.split("+")); net = Cerveau(sens)
    net.load_state_dict(torch.load(f"logs/nets/{agent}.{graine}.pt", weights_only=True))
    w = (MondeMemoire if "memoire" in sens else Monde)(e, separer(genre, graine)[0], E=E, graine=9000 + graine)
    r, g = np.random.default_rng(graine), torch.Generator().manual_seed(1)

    def f(o):
        T = tenseurs(o, net.sens)
        if quoi == "brouille":
            choix = torch.randint(0, 4, (E,), generator=g); S = [tourner(T, k, False) for k in range(4)]
            for s in T:
                if s != "corps": T[s] = torch.stack([x[s] for x in S])[choix, torch.arange(E)]
        with torch.no_grad(): a = net(T).numpy().argmax(1)
        return np.where(r.random(E) < .02, r.integers(0, 7, E), a)
    x = juger(w, f)
    return f"{agent:32} g{graine} {quoi:9} vie {x['vie']:5.0f}  repas {x['mange']:4.1f}  sommeil {x['dort']} %"


if __name__ == "__main__":
    for q in ("intact", "brouille"): print(vie(sys.argv[1], int(sys.argv[2]), q), flush=True)
