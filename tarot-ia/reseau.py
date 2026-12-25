"""Le reseau « instinct » en JAX (memes calculs que tarot.cpp)."""
import jax, jax.numpy as jnp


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


deb = lambda u: jnp.unpackbits(u, axis=-1).astype(jnp.float32)


def masque(x):  # plan 15 = coups permis
    return jnp.concatenate([x[:, k * 248 + 210:k * 248 + 224] for k in range(4)] + [x[:, 992 + 330:992 + 352]], -1)


def logits_cartes(p, x):
    s, g = reseau(p, x); return jnp.where(masque(x) > 0, jnp.concatenate([s, g[:, :22]], -1), -1e9), g
