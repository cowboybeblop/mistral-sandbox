#!/usr/bin/env python3
"""Planches de poses du Cogneur : exécute le VRAI code Luau (Rig + Anim) dans le simulateur.
Usage : poses.py SORTIE.png clip[:t1,t2,...] ...
Chaque colonne = un instant ; lignes = 3/4 avant, profil, vue de dessus.
La trajectoire des JOINTURES entre TrailOn et TrailOff est tracée en orange (droite) et noir (gauche)."""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "tools"))
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from mpl_toolkits.mplot3d.art3d import Poly3DCollection
from luaenv import new_env, load_modules, report

SRC = os.path.join(HERE, "..", "src")
lua, mock = new_env()
KIT = os.environ.get("KIT", "epee")
folder, mods = load_modules(lua, mock, ["Util", "Rig", "AnimData", "ClipsEpee", "ClipsDague", "Anim"], src=SRC)
req = lua.eval("function(m) return require(m) end")
Rig = req(mods["Rig"])
Anim = req(mods["Anim"])

snap_fn = lua.eval("""
function(Rig, Anim, rig, clipName, t)
  local pose
  if clipName == 'idle' then pose = Anim.idlePose(t, rig.kind)
  elseif clipName == 'run' then pose = Anim.runPose(t, 1, rig.kind)
  elseif clipName == 'air' then pose = Anim.airPose(t)
  else pose = Anim.sample(Anim.Data.clips[clipName], t) end
  local clip = Anim.Data.clips[clipName]
  local mv = 0
  if clip then mv = Anim.moveAt(clip, t) end
  rig:setGround(Vector3.new(0, 0, -mv), 0)
  rig:applyPose(pose, true)
  for k = 1, 30 do rig:updateChains(1/30) end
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
path_fn = lua.eval("""
function(Rig, Anim, rig, clipName)
  local clip = Anim.Data.clips[clipName]
  local out = {}
  if not clip then return out end
  local t0, t1 = Anim.marker(clip, 'TrailOn'), Anim.marker(clip, 'TrailOff')
  if not t0 or not t1 then return out end
  local t = t0
  while t <= t1 + 1e-6 do
    local pose = Anim.sample(clip, t)
    local world, shift = rig:solve(pose)
    local _, p = rig:bladeFor(world, shift, pose.Lift or 0, 1)
    local q = p
    local hs = clip.hands or { 1 }
    if #hs > 1 or hs[1] < 0 then local _, q2 = rig:bladeFor(world, shift, pose.Lift or 0, -1) q = q2 end
    if hs[1] < 0 and #hs == 1 then p = q end
    local mv = Anim.moveAt(clip, t)
    out[#out + 1] = { p.X, p.Y, p.Z - mv, q.X, q.Y, q.Z - mv }
    t = t + 1/60
  end
  return out
end
""")

rig = Rig.build(lua.table_from({"name": "R", "kind": KIT}))
clip_keys = lua.eval("""function(Anim, name) local c = Anim.Data.clips[name] local r = {} for i, k in ipairs(c.keys) do r[#r+1] = k[1] end return r end""")


def rows_of(tbl):
    return [list(tbl[i].values()) for i in range(1, len(tbl) + 1)]


def box_faces(r):
    sx, sy, sz, px, py, pz = r[:6]
    R = np.array([[r[6], r[7], r[8]], [r[9], r[10], r[11]], [r[12], r[13], r[14]]])
    hx, hy, hz = sx / 2, sy / 2, sz / 2
    corners = np.array([[x, y, z] for x in (-hx, hx) for y in (-hy, hy) for z in (-hz, hz)])
    w = (R @ corners.T).T + np.array([px, py, pz])
    m = np.stack([w[:, 0], -w[:, 2], w[:, 1]], axis=1)
    idx = [(0, 1, 3, 2), (4, 5, 7, 6), (0, 1, 5, 4), (2, 3, 7, 6), (0, 2, 6, 4), (1, 3, 7, 5)]
    return [m[list(f)] for f in idx]


LIGHT = np.array([0.4, 0.5, 0.75]); LIGHT /= np.linalg.norm(LIGHT)


def draw(ax, parts, path, azim, elev, cz):
    polys, cols = [], []
    for r in parts:
        if r[18] > 0.95:
            continue
        base = np.array(r[15:18])
        for f in box_faces(r):
            n = np.cross(f[1] - f[0], f[2] - f[0]); nn = np.linalg.norm(n)
            n = n / nn if nn > 0 else n
            shade = 0.55 + 0.45 * abs(float(np.dot(n, LIGHT)))
            polys.append(f); cols.append(np.clip((0.25 + 0.75 * base) * shade, 0, 1))
    ax.add_collection3d(Poly3DCollection(polys, facecolors=cols, edgecolors=(0, 0, 0, 0.25), linewidths=0.2))
    if path:
        P = np.array(path)
        ax.plot(P[:, 0], -P[:, 2], P[:, 1], color=(1, 0.45, 0.05), lw=1.6)
        ax.plot(P[:, 3], -P[:, 5], P[:, 4], color=(0.1, 0.1, 0.1), lw=1.2)
    R = float(os.environ.get("R", "5.5"))
    ax.set_xlim(-R, R); ax.set_ylim(-R + cz, R + cz); ax.set_zlim(-0.5, 2 * R - 0.5)
    ax.set_box_aspect((1, 1, 1))
    ax.view_init(elev=elev, azim=azim)
    ax.set_proj_type("ortho")
    ax.axis("off")
    g = np.array([[-R, -R + cz, 0], [R, -R + cz, 0], [R, R + cz, 0], [-R, R + cz, 0]])
    ax.add_collection3d(Poly3DCollection([g], facecolors=[(0.92, 0.88, 0.8, 0.5)], edgecolors=(0.5, 0.5, 0.5, 0.4), linewidths=0.3))


def main():
    out = sys.argv[1]
    cols = []
    for s in sys.argv[2:]:
        if ":" in s:
            name, ts = s.split(":")
            for t in ts.split(","):
                cols.append((name, float(t)))
        else:
            ks = clip_keys(Anim, s)
            for t in sorted(set(round(ks[i], 3) for i in range(1, len(ks) + 1))):
                cols.append((s, t))
    views = [(125, 16), (0, 6), (-90, 89)]
    fig = plt.figure(figsize=(3.3 * len(cols), 3.3 * len(views)), dpi=int(os.environ.get("DPI", "72")))
    for ci, (name, t) in enumerate(cols):
        parts = rows_of(snap_fn(Rig, Anim, rig, name, t))
        path = rows_of(path_fn(Rig, Anim, rig, name))
        cz = np.mean([r[5] for r in parts[:3]])  # z monde du torse -> centrer (axe matplotlib Y = -z)
        for vi, (az, el) in enumerate(views):
            ax = fig.add_subplot(len(views), len(cols), vi * len(cols) + ci + 1, projection="3d")
            draw(ax, parts, path, az, el, -cz)
            if vi == 0:
                ax.set_title(f"{name} {t:.2f}s", fontsize=8, pad=-4)
    plt.subplots_adjust(left=0, right=1, top=0.96, bottom=0, wspace=0, hspace=0)
    fig.savefig(out)
    print("écrit", out, len(cols), "colonnes")
    report(mock)


main()
