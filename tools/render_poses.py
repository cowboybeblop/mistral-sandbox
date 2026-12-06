#!/usr/bin/env python3
"""Planches de poses : exécute le VRAI code Luau (Rig + Anim) dans le simulateur et dessine le mannequin.
Usage : render_poses.py SORTIE.png clip[:t1,t2,...] [clip2 ...]
  sans temps -> une colonne par clé du clip (+ la fin). Vues : face, profil, 3/4."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from mpl_toolkits.mplot3d.art3d import Poly3DCollection
from luaenv import new_env, load_modules, report

lua, mock = new_env()
folder, mods = load_modules(lua, mock, ["Util", "Rig", "AnimData", "Anim"])
req = lua.eval("function(m) return require(m) end")
Rig = req(mods["Rig"])
Anim = req(mods["Anim"])

snap_fn = lua.eval("""
function(Rig, Anim, rig, clipName, t, lift)
  local pose
  if clipName == 'idle' then pose = Anim.idlePose(t)
  elseif clipName == 'run' then pose = Anim.runPose(t, 1)
  elseif clipName == 'air' then pose = Anim.airPose(t)
  elseif clipName == 'stagger' then pose = Anim.staggerPose(t, 1, 1)
  else pose = Anim.sample(Anim.Data.clips[clipName], t) end
  rig.lift = (pose.Lift or 0)
  rig:applyPose(pose, true)
  local out = {}
  for i, p in ipairs(rig.partList) do
    local c = p.CFrame
    local col = p.Color
    out[#out + 1] = { p.Size.X, p.Size.Y, p.Size.Z, c.X, c.Y, c.Z,
      c.RightVector.X, c.UpVector.X, -c.LookVector.X, c.RightVector.Y, c.UpVector.Y, -c.LookVector.Y, c.RightVector.Z, c.UpVector.Z, -c.LookVector.Z,
      col.R, col.G, col.B, p.Transparency }
  end
  return out
end
""")

rig = Rig.build(lua.table_from({"name": "R", "kind": "hero", "accent": lua.eval("Color3.fromRGB(255,170,40)"), "seed": 3}))

clip_keys = lua.eval("""function(Anim, name) local c = Anim.Data.clips[name] local r = {} for i, k in ipairs(c.keys) do r[#r+1] = k[1] end return r, c.length end""")


def snapshot(name, t):
    rows = snap_fn(Rig, Anim, rig, name, t, 0)
    parts = []
    for i in range(1, len(rows) + 1):
        r = list(rows[i].values())
        parts.append(r)
    return parts


def box_faces(r):
    sx, sy, sz, px, py, pz = r[:6]
    R = np.array(r[6:15]).reshape(3, 3)  # lignes = x,y,z monde ; colonnes = axes locaux
    # R construit : colonne0 = RightVector, colonne1 = UpVector, colonne2 = back (=-Look)
    R = np.array([[r[6], r[7], r[8]], [r[9], r[10], r[11]], [r[12], r[13], r[14]]])
    hx, hy, hz = sx / 2, sy / 2, sz / 2
    corners = np.array([[x, y, z] for x in (-hx, hx) for y in (-hy, hy) for z in (-hz, hz)])
    w = (R @ corners.T).T + np.array([px, py, pz])
    # Roblox (x, y, z) -> matplotlib (X=x, Y=-z, Z=y)
    m = np.stack([w[:, 0], -w[:, 2], w[:, 1]], axis=1)
    idx = [(0, 1, 3, 2), (4, 5, 7, 6), (0, 1, 5, 4), (2, 3, 7, 6), (0, 2, 6, 4), (1, 3, 7, 5)]
    return [m[list(f)] for f in idx]


LIGHT = np.array([0.4, 0.5, 0.75])
LIGHT = LIGHT / np.linalg.norm(LIGHT)


def draw(ax, parts, azim, elev=10):
    polys, cols = [], []
    for r in parts:
        if r[18] > 0.95:
            continue
        base = np.array(r[15:18])
        for f in box_faces(r):
            n = np.cross(f[1] - f[0], f[2] - f[0])
            nn = np.linalg.norm(n)
            n = n / nn if nn > 0 else n
            shade = 0.55 + 0.45 * abs(float(np.dot(n, LIGHT)))
            polys.append(f)
            cols.append(np.clip((0.30 + 0.70 * base) * shade, 0, 1))
    pc = Poly3DCollection(polys, facecolors=cols, edgecolors=(0, 0, 0, 0.35), linewidths=0.3)
    ax.add_collection3d(pc)
    ax.set_xlim(-3.6, 3.6); ax.set_ylim(-3.6, 3.6); ax.set_zlim(-0.1, 7.3)
    ax.set_box_aspect((7.2, 7.2, 7.4))
    ax.view_init(elev=elev, azim=azim)
    ax.set_proj_type("ortho")
    ax.axis("off")
    # sol
    g = np.array([[-3.6, -3.6, 0], [3.6, -3.6, 0], [3.6, 3.6, 0], [-3.6, 3.6, 0]])
    ax.add_collection3d(Poly3DCollection([g], facecolors=[(0.85, 0.85, 0.9, 0.5)], edgecolors=(0.5, 0.5, 0.5, 0.5), linewidths=0.4))


def main():
    out = sys.argv[1]
    specs = sys.argv[2:]
    cols = []
    for s in specs:
        if ":" in s:
            name, ts = s.split(":")
            for t in ts.split(","):
                cols.append((name, float(t)))
        else:
            keys, length = clip_keys(Anim, s)
            ts = sorted(set([round(keys[i], 3) for i in range(1, len(keys) + 1)]))
            for t in ts:
                cols.append((s, t))
    n = len(cols)
    views = [(90, 8), (0, 8), (50, 14)]  # face, profil droit (le héros regarde à droite), 3/4
    fig = plt.figure(figsize=(2.3 * n, 2.5 * len(views) + 0.3), dpi=62)
    for ci, (name, t) in enumerate(cols):
        parts = snapshot(name, t)
        for vi, (az, el) in enumerate(views):
            ax = fig.add_subplot(len(views), n, vi * n + ci + 1, projection="3d")
            draw(ax, parts, az, el)
            if vi == 0:
                ax.set_title(f"{name} {t:.2f}s", fontsize=7, pad=-2)
    plt.subplots_adjust(left=0, right=1, top=0.96, bottom=0, wspace=0, hspace=0)
    fig.savefig(out)
    print("écrit", out, n, "colonnes")
    report(mock)


main()
