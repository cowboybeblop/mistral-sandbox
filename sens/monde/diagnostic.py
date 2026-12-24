"""L'agent va-t-il vers la nourriture, ou tombe-t-il dessus ? python3 -m monde.diagnostic <dossier nets> <agent> <graine>"""
import sys
import numpy as np
import torch
from .agent import Cerveau, tenseurs
from .especes import construire, separer
from .memoire import MondeMemoire
from .monde import Monde, ABSENT

torch.set_num_threads(1)
e, noms, genre = construire()


def mesurer(agent, graine, nets="logs/nets", E=256, pas=480, net=None):
    c, _ = separer(genre, graine)
    sens = tuple(agent.split("+"))
    w = (MondeMemoire if "memoire" in sens else Monde)(e, c, E=E, graine=8000 + graine)
    r = np.random.default_rng(0)
    if agent == "expert":
        from .experience import expert
        ex = expert(w)
    elif agent != "hasard" and net is None:
        net = Cerveau(sens); net.load_state_dict(torch.load(f"{nets}/{agent}.{graine}.pt", weights_only=True))
    o, n = w.observer(), dict.fromkeys(("pas", "manger", "vide", "plein", "absent", "bouge", "faim", "faim_bouge", "vers", "loin", "sur_bon", "sur_bon_mange", "gouter", "gouter_vide", "affame", "repas", "nrj_repas"), 0)
    for _ in range(pas):
        if net is None: a = ex(o) if agent == "expert" else r.integers(0, 7, E)
        else:
            with torch.no_grad(): a = net(tenseurs(o, net.sens)).numpy().argmax(1)
        s = np.minimum(w.stade(), 2); la = w.stade() != ABSENT
        bon = la & (e["energie"][w.esp, s] > .03) & (e["toxine"][w.esp, s] < .06) & (e["fermete"][w.esp, s] <= w.MORSURE)
        G = w.G; dist = lambda pos: np.where(bon, np.abs((w.ppos - pos[:, None] + G // 2) % G - G // 2).sum(-1), 99).min(1)
        d0, p, mare = dist(w.pos), *w._pieds()
        rien = (w.ppos == w.pos[:, None]).all(-1).any(1) & (p < 0)
        faim = (w.corps["energie"] < .6) & (w.corps["ventre"] < .8) & (w.corps["fatigue"] < 1)
        plein = w.corps["ventre"] > .9
        bouge = a < 4
        pos2 = (w.pos + np.array([[-1, 0], [1, 0], [0, -1], [0, 1], [0, 0], [0, 0], [0, 0]])[a]) % G
        d1 = dist(pos2)
        f = faim & (d0 >= 1) & (d0 <= 5)                       # affamé, un bon fruit à portée de vue
        vide = (p < 0) & ~mare
        for k, v in dict(pas=np.ones(E, bool), manger=a == 5, vide=(a == 5) & vide & ~rien, absent=(a == 5) & rien & ~mare, plein=(a == 5) & (p >= 0) & plein,
                         gouter=a == 4, gouter_vide=(a == 4) & vide, bouge=bouge, faim=f, faim_bouge=f & bouge, vers=f & bouge & (d1 < d0), loin=f & bouge & (d1 > d0),
                         sur_bon=faim & (d0 == 0), sur_bon_mange=faim & (d0 == 0) & (a == 5)).items(): n[k] += int(v.sum())
        nrj = w.corps["energie"].copy()
        o, _, _, info = w.pas(a)
        n["affame"] += int((nrj < .1).sum()); n["repas"] += int(info["mange"].sum()); n["nrj_repas"] += float(nrj[info["mange"]].sum())
    q = lambda a, b: 100 * n[a] / max(n[b], 1)
    return dict(affame=round(q("affame", "pas")), energie_au_repas=round(q("nrj_repas", "repas")), vide=round(q("vide", "manger")), manger=round(q("manger", "pas")), bouge=round(q("faim_bouge", "faim")),
                vers=round(q("vers", "faim_bouge")), sur_bon_mange=round(q("sur_bon_mange", "sur_bon")))


if __name__ == "__main__":
    print(mesurer(sys.argv[2], int(sys.argv[3]), sys.argv[1]))
