"""Détecteur de pièces détachées (règle d'or du skill 3D) appliqué au personnage (KIT=epee ou dague) en pose de repos :
union-find des pièces dont les boîtes orientées se touchent (test des axes séparateurs, tolérance 0,05),
à partir du torse. Toute pièce hors du groupe principal est signalée. Les chaînes (natte, pans) sont ancrées
par construction et ne sont pas testées ; le sabre est testé avec la main."""
import sys, os, itertools
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "tools"))
import numpy as np
from luaenv import new_env, load_modules

lua, mock = new_env()
folder, mods = load_modules(lua, mock, ["Util", "Rig", "AnimData", "ClipsEpee", "ClipsDague", "Anim"], src=os.path.join(HERE, "..", "src"))
req = lua.eval("function(m) return require(m) end")
Rig, Anim = req(mods["Rig"]), req(mods["Anim"])
get = lua.eval("""function(Rig, Anim, kind)
  local rig = Rig.build({ name = 'T', kind = kind })
  rig:applyPose(Anim.idlePose(0, kind), true)
  local out = {}
  local skip = {}
  for _, c in ipairs(rig.chains) do for _, l in ipairs(c.links) do skip[l] = true end end
  for _, p in ipairs(rig.partList) do
    if not skip[p] and p.Transparency < 0.98 then
      local c = p.CFrame
      out[#out + 1] = { p.Name, p.Size.X, p.Size.Y, p.Size.Z, c.X, c.Y, c.Z, c.RightVector.X, c.RightVector.Y, c.RightVector.Z, c.UpVector.X, c.UpVector.Y, c.UpVector.Z, c.LookVector.X, c.LookVector.Y, c.LookVector.Z }
    end
  end
  return out
end""")
KIT = os.environ.get('KIT', 'epee')
_g = get(Rig, Anim, KIT)
rows = [list(_g[i].values()) for i in range(1, len(_g) + 1)]
boxes = []
for r in rows:
    name = r[0]; h = np.array(r[1:4]) / 2; c = np.array(r[4:7])
    A = np.stack([np.array(r[7:10]), np.array(r[10:13]), np.array(r[13:16])])
    boxes.append((name, c, A, h))

def touch(b1, b2, tol=0.05):
    _, c1, A1, h1 = b1; _, c2, A2, h2 = b2
    d = c2 - c1
    axes = list(A1) + list(A2)
    for a in A1:
        for b in A2:
            x = np.cross(a, b)
            if np.linalg.norm(x) > 1e-6: axes.append(x / np.linalg.norm(x))
    for ax in axes:
        r1 = sum(h1[i] * abs(A1[i] @ ax) for i in range(3))
        r2 = sum(h2[i] * abs(A2[i] @ ax) for i in range(3))
        if abs(d @ ax) > r1 + r2 + tol: return False
    return True

n = len(boxes)
parent = list(range(n))
def find(i):
    while parent[i] != i:
        parent[i] = parent[parent[i]]; i = parent[i]
    return i
for i, j in itertools.combinations(range(n), 2):
    if touch(boxes[i], boxes[j]):
        parent[find(i)] = find(j)
root = find([b[0] for b in boxes].index("UpperTorso"))
bad = [boxes[i][0] for i in range(n) if find(i) != root]
print(f"{n} pièces testées, {len(bad)} détachée(s)")
for b in bad: print("  DÉTACHÉE :", b)
sys.exit(1 if bad else 0)
