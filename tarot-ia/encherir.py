"""Entrainement des encheres, une fois le jeu de la carte appris.

On joue chaque donne une fois par preneur et par contrat possibles (table_prises). On sait donc ce que rapporte
chaque issue des encheres, et le reseau apprend a parler en regardant seulement sa main.
Le jeu de la carte est maintenu proche du reseau de depart.
"""
import argparse, json, os, time
import jax, jax.numpy as jnp, numpy as np
from functools import partial
from moteur import CLES, duel_encheres, encheres, generer, lire, plat, table_prises
from reseau import deb, logits_cartes, reseau

pa = argparse.ArgumentParser()
pa.add_argument("--depart", required=True); pa.add_argument("--ref", default="poids/instinct_original.npz"); pa.add_argument("--sortie", required=True)
pa.add_argument("--donnes", type=int, default=40000); pa.add_argument("--valid", type=int, default=8000); pa.add_argument("--iters", type=int, default=40)
pa.add_argument("--par_iter", type=int, default=4096); pa.add_argument("--K", type=int, default=8); pa.add_argument("--lot", type=int, default=4096)
pa.add_argument("--lr", type=float, default=1e-4); pa.add_argument("--entropie", type=float, default=0.01); pa.add_argument("--mesure", type=int, default=5)
pa.add_argument("--temp", type=float, default=3.0)  # hasard des encheres pendant l'apprentissage ; en jeu, le reseau prend son meilleur choix
A = pa.parse_args(); os.makedirs(A.sortie, exist_ok=True)
GT, GV = 5_000_011, 6_000_011  # graines des donnes d'apprentissage et de validation


def table(w, n, graine, nom):
    f = os.path.join(A.sortie, nom)
    if os.path.exists(f): return np.load(f)
    t = table_prises(w, n, graine); np.save(f, t); return t


p0 = lire(A.depart); w0 = plat(p0); ref = plat(lire(A.ref)); t0 = time.time(); BLOC = 2048
tv = table(w0, A.valid, GV, "valid.npy"); blocs = [table(w0, BLOC, GT + i, f"appr{i}.npy") for i in range(A.donnes // BLOC)]
print("tables", round(time.time() - t0), "s", flush=True)
XJ = generer(w0, w0, 2000, 7_000_011)[0]; rng = np.random.default_rng(0)


def perte(p, x, a, pl, lp0, adv, xj, lj):
    _, g = reseau(p, deb(x)[:, :1705]); c = jnp.arange(5)[None]; l = jnp.where((c == 0) | (c > pl[:, None]), g[:, 22:27] / A.temp, -1e9); L = jax.nn.log_softmax(l)
    lp = jnp.take_along_axis(L, a[:, None], 1)[:, 0]; r = jnp.exp(lp - lp0); pol = -jnp.minimum(r * adv, jnp.clip(r, 0.85, 1.15) * adv).mean()
    ent = -(jnp.exp(L) * jnp.where(l > -1e8, L, 0)).sum(-1).mean(); m, g2 = logits_cartes(p, deb(xj)[:, :1705]); L0 = jax.nn.log_softmax(lj[:, :78])
    kl = (jnp.exp(L0) * jnp.where(lj[:, :78] > -1e8, L0 - jax.nn.log_softmax(m), 0)).sum(-1).mean()
    ka = (jax.nn.softmax(lj[:, 78:]) * (jax.nn.log_softmax(lj[:, 78:]) - jax.nn.log_softmax(g2[:, 27:29]))).sum(-1).mean()
    return pol - A.entropie * ent + 3.0 * kl + ka, (pol, ent, kl)


cible = jax.jit(lambda p, x: jnp.concatenate([(z := logits_cartes(p, deb(x)[:, :1705]))[0], z[1][:, 27:29]], -1))


@partial(jax.jit, donate_argnums=(0, 1, 2))
def pas(p, m, v, t, *don):
    (_, aux), g = jax.value_and_grad(perte, has_aux=True)(p, *don); n = jnp.sqrt(sum((z ** 2).sum() for z in jax.tree.leaves(g)))
    g = jax.tree.map(lambda z: z * jnp.minimum(1, 0.5 / (n + 1e-9)), g); m = jax.tree.map(lambda a, b: 0.9 * a + 0.1 * b, m, g); v = jax.tree.map(lambda a, b: 0.999 * a + 0.001 * b * b, v, g)
    return jax.tree.map(lambda a, b, c: a - A.lr * (b / (1 - 0.9 ** t)) / (jnp.sqrt(c / (1 - 0.999 ** t)) + 1e-7), p, m, v), m, v, aux


J0 = {k: jnp.array(z) for k, z in p0.items()}; p = {k: jnp.array(z) for k, z in p0.items()}; m = jax.tree.map(jnp.zeros_like, p); v = jax.tree.map(jnp.zeros_like, p); t = 0
base, _ = duel_encheres(ref, ref, tv, GV); mieux = -1e9


def mesurer(w):
    g, pr = duel_encheres(w, ref, tv, GV); d = (g - base).mean(1); s, _ = duel_encheres(w, w, tv, GV)
    return dict(gain=float(d.mean()), ic=float(1.96 * d.std() / len(d) ** 0.5), prises=[round(float((pr == c).mean()), 3) for c in range(4)], passe=round(float((s == 0).all(1).mean()), 3))


print("depart", mesurer(w0), flush=True)
for it in range(A.iters):
    t1 = time.time(); S = []
    for b in rng.choice(len(blocs), max(1, A.par_iter // BLOC), replace=False):
        X, a, pl, lp, g, _ = encheres(plat(p), blocs[b], A.K, GT + int(b), it * 1000 + int(b), A.temp); G = g.reshape(BLOC, A.K, 4); ad = (G - G.mean(1, keepdims=True)).reshape(-1); ad = ad / (ad.std() + 1e-6)
        o = rng.permutation(len(a))
        for i in range(0, len(o) - A.lot + 1, A.lot):
            j = o[i:i + A.lot]; xj = XJ[rng.integers(len(XJ), size=2048)]; t += 1
            p, m, v, aux = pas(p, m, v, jnp.float32(t), X[j], a[j].astype(np.int32), pl[j].astype(np.int32), lp[j], ad[j].astype(np.float32), xj, cible(J0, xj)); S.append([float(z) for z in aux])
    S = np.mean(S, 0); r = dict(it=it, t=round(time.time() - t1, 1), ent=round(S[1], 4), kl_jeu=round(S[2], 5))
    if (it + 1) % A.mesure == 0:
        r["mesure"] = q = mesurer(plat(p))
        if q["gain"] > mieux: mieux = q["gain"]; np.savez(os.path.join(A.sortie, "poids.npz"), **{f"{k}.{s}": np.asarray(p[f"{k}.{s}"], np.float32) for k in CLES for s in ("weight", "bias")})
    print(json.dumps(r), flush=True)
