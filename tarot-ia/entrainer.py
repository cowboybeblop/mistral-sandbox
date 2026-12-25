"""Auto-entrainement (PPO) du reseau « instinct » : ecart et jeu de la carte.

Le reseau joue contre lui-meme. Un estimateur de score, qui voit les quatre mains, sert uniquement pendant
l'apprentissage a juger si un coup etait meilleur ou moins bon que prevu. Les sorties d'encheres et d'annonces
sont maintenues proches du reseau d'origine, car cette etape ne les entraine pas.
"""
import argparse, json, os, time
import jax, jax.numpy as jnp, numpy as np
from functools import partial
from moteur import CLES, RESEAU, generer, lire, match, plat

pa = argparse.ArgumentParser()
pa.add_argument("--depart", default="poids/instinct_original.npz"); pa.add_argument("--ref", default="poids/instinct_original.npz")
pa.add_argument("--sortie", required=True); pa.add_argument("--iters", type=int, default=10); pa.add_argument("--parties", type=int, default=4096)
pa.add_argument("--lr", type=float, default=1.5e-4); pa.add_argument("--epoques", type=int, default=2); pa.add_argument("--lot", type=int, default=8192)
pa.add_argument("--entropie", type=float, default=0.003); pa.add_argument("--chauffe", type=int, default=3); pa.add_argument("--mesure", type=int, default=10)
pa.add_argument("--graine", type=int, default=1); pa.add_argument("--reprise", action="store_true"); pa.add_argument("--lam", type=float, default=0.95)
A = pa.parse_args(); os.makedirs(A.sortie, exist_ok=True)
ECHELLE = 40.0


def ln(p, k, x):
    m = x.mean(-1, keepdims=True); v = ((x - m) ** 2).mean(-1, keepdims=True)
    return (x - m) / jnp.sqrt(v + 1e-5) * p[k + ".weight"] + p[k + ".bias"]


def lin(p, k, x): return x @ p[k + ".weight"].T + p[k + ".bias"]


def reseau(p, x):
    c, g = lin(p, "t.ec", x[:, :992].reshape(-1, 4, 248)), lin(p, "t.eg", x[:, 992:])
    for i in range(3):
        b = f"t.blocs.{i}."; cn, gn = ln(p, b + "nc", c), ln(p, b + "ng", g)
        g = g + lin(p, b + "g2", jax.nn.relu(lin(p, b + "g1", jnp.concatenate([gn, cn.max(1)], -1))))
        gg = jnp.broadcast_to(ln(p, b + "ng", g)[:, None], (len(x), 4, 256))
        c = c + lin(p, b + "c2", jax.nn.relu(lin(p, b + "c1", jnp.concatenate([cn, gg], -1))))
    return lin(p, "sc", ln(p, "t.nc", c)).reshape(-1, 56), lin(p, "sg", ln(p, "t.ng", g))


def critique(q, y):
    h = jax.nn.relu(y @ q["w0"] + q["b0"])
    for i in (1, 2): h = h + jax.nn.relu(((h - h.mean(-1, keepdims=True)) / (h.std(-1, keepdims=True) + 1e-3)) @ q[f"w{i}"] + q[f"b{i}"])
    return (h @ q["w3"] + q["b3"])[:, 0]


def crit_init(r, n=384):
    d = [(712, n), (n, n), (n, n), (n, 1)]
    return {**{f"w{i}": (r.normal(size=s) * (0.05 if i == 3 else 1) / s[0] ** 0.5 * (4 if i == 0 else 1)).astype(np.float32) for i, s in enumerate(d)},
            **{f"b{i}": np.zeros(s[1], np.float32) for i, s in enumerate(d)}}


deb = lambda u: jnp.unpackbits(u, axis=-1).astype(jnp.float32)


def masque(x):  # plan 15 = coups permis
    return jnp.concatenate([x[:, k * 248 + 210:k * 248 + 224] for k in range(4)] + [x[:, 992 + 330:992 + 352]], -1)


def logits_cartes(p, x):
    s, g = reseau(p, x); return jnp.where(masque(x) > 0, jnp.concatenate([s, g[:, :22]], -1), -1e9), g


def perte(pq, xb, cb, a, lp0, adv, ret, xe, bid0, poids_pol):
    p, q = pq; x = deb(xb)[:, :1705]; l, _ = logits_cartes(p, x); L = jax.nn.log_softmax(l)
    lp = jnp.take_along_axis(L, a[:, None], 1)[:, 0]; r = jnp.exp(lp - lp0)
    pol = -jnp.minimum(r * adv, jnp.clip(r, 0.85, 1.15) * adv).mean(); ent = -(jnp.exp(L) * jnp.where(l > -1e8, L, 0)).sum(-1).mean()
    v = critique(q, deb(cb)); pv = ((v - ret) ** 2).mean()
    _, g = reseau(p, deb(xe)[:, :1705])  # encheres et annonces : rester comme l'original
    kl = sum((jax.nn.softmax(bid0[:, i:j]) * (jax.nn.log_softmax(bid0[:, i:j]) - jax.nn.log_softmax(g[:, i:j]))).sum(-1).mean() for i, j in ((22, 27), (27, 29)))
    return poids_pol * (pol - A.entropie * ent + 1.0 * kl) + 0.5 * pv, (pol, pv, ent, kl, (lp0 - lp).mean())


@partial(jax.jit, donate_argnums=(0, 1, 2))
def pas(pq, m, v, t, lr, *don):
    (_, aux), g = jax.value_and_grad(perte, has_aux=True)(pq, *don)
    n = jnp.sqrt(sum((z ** 2).sum() for z in jax.tree.leaves(g[0]))); n2 = jnp.sqrt(sum((z ** 2).sum() for z in jax.tree.leaves(g[1])))
    g = (jax.tree.map(lambda z: z * jnp.minimum(1, 0.5 / (n + 1e-9)), g[0]), jax.tree.map(lambda z: z * jnp.minimum(1, 1.0 / (n2 + 1e-9)), g[1]))
    m = jax.tree.map(lambda a, b: 0.9 * a + 0.1 * b, m, g); v = jax.tree.map(lambda a, b: 0.999 * a + 0.001 * b * b, v, g)
    f = lambda lr_: lambda a, b, c: a - lr_ * (b / (1 - 0.9 ** t)) / (jnp.sqrt(c / (1 - 0.999 ** t)) + 1e-7)
    return (jax.tree.map(f(lr), pq[0], m[0], v[0]), jax.tree.map(f(5e-4), pq[1], m[1], v[1])), m, v, aux


vcrit = jax.jit(lambda q, c: critique(q, deb(c)))
bids = jax.jit(lambda p, x: reseau(p, deb(x)[:, :1705])[1])


def par_lots(f, x, n=16384):
    r = []
    for i in range(0, len(x), n):
        z = x[i:i + n]; k = len(z)
        if k < n: z = np.concatenate([z, np.zeros((n - k,) + z.shape[1:], z.dtype)])
        r.append(np.asarray(f(z))[:k])
    return np.concatenate(r)


ref_p = lire(A.ref); ref = plat(ref_p); rng = np.random.default_rng(A.graine); t = 0; it0 = 0
p = {k: jnp.array(v) for k, v in lire(A.depart).items()}; q = {k: jnp.array(v) for k, v in crit_init(rng).items()}
pq = (p, q); m = jax.tree.map(jnp.zeros_like, pq); v = jax.tree.map(jnp.zeros_like, pq)
etat = os.path.join(A.sortie, "etat.npz")
if A.reprise and os.path.exists(etat):
    d = np.load(etat); f, arb = jax.tree.flatten((pq, m, v)); pq, m, v = jax.tree.unflatten(arb, [jnp.array(d[f"a{i}"]) for i in range(len(f))]); t, it0 = int(d["t"]), int(d["it"])
journal = open(os.path.join(A.sortie, "journal.jsonl"), "a")


def mesurer(w, N=3000, graine=777):  # memes donnes, enchere par la reference ; graine reservee au suivi
    b = match(RESEAU, ref, RESEAU, ref, N, graine, we=ref, prise=1)[1]
    a = match(RESEAU, w, RESEAU, ref, N, graine, we=ref, prise=1)[1] - b; d = b - match(RESEAU, ref, RESEAU, w, N, graine, we=ref, prise=1)[1]
    s = a + d; return dict(attaque=float(a.mean()), defense=float(d.mean()), total=float(s.mean()), ic=float(1.96 * s.std() / N ** 0.5))


def sauver(it):
    np.savez(os.path.join(A.sortie, "poids.npz"), **{f"{k}.{s}": np.asarray(pq[0][f"{k}.{s}"], np.float32) for k in CLES for s in ("weight", "bias")})
    f = jax.tree.leaves((pq, m, v)); np.savez(etat, t=t, it=it, **{f"a{i}": np.asarray(z) for i, z in enumerate(f)})


for it in range(it0, it0 + A.iters):
    t0 = time.time(); w = plat(pq[0]); X, C, a, lp, camp, g, mq, XE = generer(w, ref, A.parties, 10_000 * A.graine + it + 1); t1 = time.time()
    R = mq / ECHELLE; V = par_lots(partial(vcrit, pq[1]), C); fin = np.r_[g[1:] != g[:-1], True]; suiv = np.where(fin, R[g], np.r_[V[1:], 0]); delta = suiv - V
    adv = np.zeros_like(V); acc = 0.0
    for i in range(len(V) - 1, -1, -1): acc = delta[i] + (0.0 if fin[i] else A.lam * acc); adv[i] = acc
    ret = adv + V; ad = adv * camp; ad = (ad - ad.mean()) / (ad.std() + 1e-8); expl = 1 - np.var(R[g] - V) / np.var(R[g])
    BE = par_lots(partial(bids, {k: jnp.array(z) for k, z in ref_p.items()}), XE); S = []; stop = False
    chauffe = it < A.chauffe; lr = A.lr * min(1, (it - A.chauffe + 1) / 5) if not chauffe else 0.0
    for e in range(A.epoques):
        o = rng.permutation(len(a))
        for i in range(0, len(o) - A.lot + 1, A.lot):
            j = o[i:i + A.lot]; je = rng.integers(len(XE), size=1024); t += 1
            pq, m, v, aux = pas(pq, m, v, jnp.float32(t), jnp.float32(lr), X[j], C[j], a[j].astype(np.int32), lp[j], ad[j].astype(np.float32), ret[j].astype(np.float32), XE[je], BE[je], 0.0 if chauffe else 1.0)
            S.append([float(z) for z in aux])
    S = np.mean(S, 0); r = dict(it=it, decisions=len(a), t_gen=round(t1 - t0, 1), t_tot=round(time.time() - t0, 1), marque=float(mq.mean()), v_expl=float(expl), ent=S[2], kl_ench=S[3], kl=S[4])
    if (it + 1) % A.mesure == 0: r["mesure"] = mesurer(plat(pq[0])); sauver(it + 1)
    print(json.dumps({k: (round(z, 4) if isinstance(z, float) else {a_: round(b_, 2) for a_, b_ in z.items()} if isinstance(z, dict) else z) for k, z in r.items()}), flush=True); journal.write(json.dumps(r) + "\n"); journal.flush()
sauver(it0 + A.iters)
