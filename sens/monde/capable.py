"""Le réseau PEUT-il se diriger ? On lui montre la bonne direction (leçon supervisée), hors apprentissage par le corps.
Plafond d'architecture et de perception, pas un agent : la réponse vient de la vérité du monde."""
import sys, time
import numpy as np
import torch
from .agent import Cerveau, tenseurs
from .diagnostic import e, genre
from .especes import separer
from .monde import Monde, ABSENT

torch.set_num_threads(1)


def scenes(ind, graine, n):
    w = Monde(e, ind, E=1024, graine=graine); O, Y, r = [], [], np.random.default_rng(graine)
    while sum(len(y) for y in Y) < n:
        w._naitre(np.ones(w.E, bool)); w.t[:] = r.integers(0, 10, w.E)
        o, s = w.observer(), np.minimum(w.stade(), 2)
        bon = (w.stade() != ABSENT) & (e["energie"][w.esp, s] > .03) & (e["toxine"][w.esp, s] < .06) & (e["fermete"][w.esp, s] <= w.MORSURE)
        d = (w.ppos - w.pos[:, None] + 10) % 20 - 10
        dist = lambda k: np.where(bon, np.abs(d - k).sum(-1), 99).min(1)
        d0 = dist(np.array([0, 0])); bonne = np.stack([dist(np.array(k)) < d0 for k in ((-1, 0), (1, 0), (0, -1), (0, 1))], 1)
        ok = (d0 >= 1) & (d0 <= 5)
        O.append({k: v[ok] for k, v in o.items()}); Y.append(bonne[ok])
    return {k: torch.from_numpy(np.concatenate([x[k] for x in O])) for k in O[0]}, torch.from_numpy(np.concatenate(Y))


if __name__ == "__main__":
    c, n = separer(genre, 90); t = time.time()
    X, Y = scenes(c, 1, 60000); Xc, Yc = scenes(c, 2, 8000); Xn, Yn = scenes(n, 3, 8000)
    for agent in sys.argv[1:]:
        torch.manual_seed(0); net = Cerveau(agent.split("+")); opt = torch.optim.Adam(net.parameters(), 1.5e-3); m = len(Y)
        for ep in range(8):
            for b in torch.randperm(m).split(256):
                q = net({s: X[s][b] for s in net.sens})[:, :4]
                loss = -(torch.logsumexp(q.log_softmax(1).masked_fill(~Y[b], -30), 1)).mean()
                opt.zero_grad(); loss.backward(); opt.step()
        juste = lambda X, Y: 100 * Y.gather(1, net({s: X[s] for s in net.sens})[:, :4].argmax(1, keepdim=True)).float().mean().item()
        with torch.no_grad(): print(f"{agent:28} vers le fruit : connues {juste(Xc, Yc):.0f} %, jamais vues {juste(Xn, Yn):.0f} %  | hasard {100*Yc.float().mean():.0f} %  ({time.time()-t:.0f} s)", flush=True)
