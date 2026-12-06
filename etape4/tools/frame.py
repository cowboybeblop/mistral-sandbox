"""Rendu approximatif d'une image du jeu simulé, vue par la VRAIE caméra (perspective, FOV).
Dessine : pièces (boîtes, boules, cylindres), Beams face caméra (les traits d'encre, largeur exacte),
taches au sol (cadres arrondis des SurfaceGui du dessus). Peintre : du plus loin au plus proche.
Ce n'est pas Roblox (pas de bloom ni d'ombres) : ça sert à juger la composition, la taille et l'alignement."""
import math
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon

EXTRACT = r"""
function(rootPos, radius)
  local out = { parts = {}, beams = {}, blobs = {} }
  local cam = workspace.CurrentCamera
  local c = cam.CFrame
  out.cam = { c.X, c.Y, c.Z, c.RightVector.X, c.RightVector.Y, c.RightVector.Z, c.UpVector.X, c.UpVector.Y, c.UpVector.Z,
    c.LookVector.X, c.LookVector.Y, c.LookVector.Z, cam.FieldOfView }
  local function near(p) return (p - rootPos).Magnitude < radius end
  local function gtr(inst)
    local t = 0
    local a = inst.Parent
    while a do
      if a:IsA("CanvasGroup") then t = 1 - (1 - t) * (1 - a.GroupTransparency) end
      if a:IsA("LayerCollector") then break end
      a = a.Parent
    end
    return t
  end
  for _, d in ipairs(workspace:GetDescendants()) do
    if d:IsA("BasePart") then
      local big = d.Size.Magnitude > 60
      if d.Transparency < 0.98 and (big or near(d.Position)) then
        local cf = d.CFrame
        local shape = "box"
        if d:IsA("Part") then
          if d.Shape == Enum.PartType.Ball then shape = "ball" elseif d.Shape == Enum.PartType.Cylinder then shape = "cyl" end
        end
        out.parts[#out.parts + 1] = { d.Size.X, d.Size.Y, d.Size.Z, cf.X, cf.Y, cf.Z,
          cf.RightVector.X, cf.RightVector.Y, cf.RightVector.Z, cf.UpVector.X, cf.UpVector.Y, cf.UpVector.Z, cf.LookVector.X, cf.LookVector.Y, cf.LookVector.Z,
          d.Color.R, d.Color.G, d.Color.B, d.Transparency, d.Material == Enum.Material.Neon and 1 or 0, shape }
      end
    elseif d:IsA("Beam") and d.Attachment0 and d.Attachment1 and d.Attachment0.Parent and d.Attachment1.Parent then
      local p0 = d.Attachment0.Parent.CFrame * d.Attachment0.Position
      local p1 = d.Attachment1.Parent.CFrame * d.Attachment1.Position
      if near(p0) then
        local col = d.Color.Keypoints[1].Value
        out.beams[#out.beams + 1] = { p0.X, p0.Y, p0.Z, p1.X, p1.Y, p1.Z, d.Width0, d.Width1, col.R, col.G, col.B, d.Transparency.Keypoints[1].Value, d.LightEmission, d.ZOffset }
      end
    elseif d:IsA("Frame") then
      local sg = d:FindFirstAncestorWhichIsA("SurfaceGui")
      local par = d.Parent
      if sg and sg.Face == Enum.NormalId.Top and sg.Parent and sg.Parent:IsA("BasePart") and (par:IsA("CanvasGroup") or par:IsA("SurfaceGui")) and d.BackgroundTransparency < 0.98 then
        local part = sg.Parent
        if part.Size.Magnitude > 60 or near(part.Position) then
          local cf = part.CFrame
          local px = d.Position.X.Scale - d.AnchorPoint.X * d.Size.X.Scale + d.Size.X.Scale / 2
          local py = d.Position.Y.Scale - d.AnchorPoint.Y * d.Size.Y.Scale + d.Size.Y.Scale / 2
          local w = (cf * Vector3.new((px - 0.5) * part.Size.X, part.Size.Y / 2 + 0.02, (py - 0.5) * part.Size.Z))
          local col = d.BackgroundColor3
          out.blobs[#out.blobs + 1] = { w.X, w.Y, w.Z, d.Size.X.Scale * part.Size.X / 2, d.Size.Y.Scale * part.Size.Z / 2, math.rad(d.Rotation) + math.atan2(-cf.LookVector.X, -cf.LookVector.Z),
            col.R, col.G, col.B, 1 - (1 - d.BackgroundTransparency) * (1 - gtr(d)) }
        end
      end
    end
  end
  return out
end
"""


def rows(t):
    return [list(t[i].values()) for i in range(1, len(t) + 1)]


class Cam:
    def __init__(self, c):
        self.pos = np.array(c[0:3]); self.r = np.array(c[3:6]); self.u = np.array(c[6:9]); self.f = np.array(c[9:12])
        self.k = 1 / math.tan(math.radians(c[12]) / 2)

    def proj(self, P):
        d = P - self.pos
        z = d @ self.f
        x = d @ self.r
        y = d @ self.u
        return x * self.k / np.maximum(z, 1e-3), y * self.k / np.maximum(z, 1e-3), z


LIGHT = np.array([0.5, 0.8, 0.35]); LIGHT /= np.linalg.norm(LIGHT)


def render(lua, extract_fn, root, radius, path, title="", aspect=16 / 9):
    data = extract_fn(lua.eval("Vector3.new")(*root), radius)
    cam = Cam(list(data["cam"].values()))
    items = []  # (depth, poly, color, alpha)

    def add_poly(P, col, alpha, depth=None):
        x, y, z = cam.proj(P)
        if np.all(z < 0.5):
            return
        if np.any(z < 0.5):
            return
        items.append((depth if depth is not None else float(np.mean(z)), np.stack([x, y], 1), col, alpha))

    for r in rows(data["parts"]):
        size = np.array(r[0:3]); c = np.array(r[3:6])
        R = np.stack([np.array(r[6:9]), np.array(r[9:12]), -np.array(r[12:15])], 1)
        col = np.array(r[15:18]); tr = r[18]; neon = r[19]; shape = r[20]
        alpha = 1 - tr
        if shape == "ball":
            n = cam.pos - c; n /= np.linalg.norm(n)
            a = np.cross(n, [0, 1, 0]);
            if np.linalg.norm(a) < 1e-3: a = np.array([1, 0, 0])
            a /= np.linalg.norm(a); b = np.cross(n, a)
            ang = np.linspace(0, 2 * np.pi, 18)
            P = c + (np.outer(np.cos(ang), a) + np.outer(np.sin(ang), b)) * size[0] / 2
            add_poly(P, col if neon else col * 0.85, alpha)
            continue
        if shape == "cyl":
            rad = min(size[1], size[2]) / 2
            ax = R[:, 0]; a = R[:, 1]; b = R[:, 2]
            ang = np.linspace(0, 2 * np.pi, 48)
            for s in (1, -1):
                cc = c + ax * s * size[0] / 2
                if (cam.pos - cc) @ (ax * s) <= 0:
                    continue
                P = cc + (np.outer(np.cos(ang), a) + np.outer(np.sin(ang), b)) * rad
                shade = 1 if neon else 0.55 + 0.45 * abs(float((ax * s) @ LIGHT))
                d = None if size[0] > 0 and rad < 50 else 1e6
                add_poly(P, np.clip(col * shade, 0, 1), alpha, d)
            continue
        h = size / 2
        faces = [((0, 1), (1, 2)), ((0, -1), (1, 2)), ((1, 1), (0, 2)), ((1, -1), (0, 2)), ((2, 1), (0, 1)), ((2, -1), (0, 1))]
        for (axi, s), (a1, a2) in faces:
            nrm = R[:, axi] * s
            fc = c + nrm * h[axi]
            if (cam.pos - fc) @ nrm <= 0:
                continue
            e1 = R[:, a1] * h[a1]; e2 = R[:, a2] * h[a2]
            P = np.array([fc - e1 - e2, fc + e1 - e2, fc + e1 + e2, fc - e1 + e2])
            shade = 1 if neon else 0.5 + 0.5 * max(0.0, float(nrm @ LIGHT)) + 0.1
            d = 1e6 if size.max() > 300 else None
            add_poly(P, np.clip(col * shade, 0, 1), alpha, d)
    for r in rows(data["blobs"]):
        c = np.array(r[0:3]); rx, rz, rot = r[3], r[4], r[5]
        ang = np.linspace(0, 2 * np.pi, 14)
        pts = np.stack([np.cos(ang) * rx, np.zeros_like(ang), np.sin(ang) * rz], 1)
        cr, sr = math.cos(rot), math.sin(rot)
        Ry = np.array([[cr, 0, sr], [0, 1, 0], [-sr, 0, cr]])
        P = c + pts @ Ry.T
        _, _, z = cam.proj(c)
        add_poly(P, np.array(r[6:9]), 1 - r[9], float(z) + 0.3)
    for r in rows(data["beams"]):
        p0 = np.array(r[0:3]); p1 = np.array(r[3:6]); w0, w1 = r[6], r[7]
        if w0 + w1 < 0.01:
            continue
        d = p1 - p0
        if np.linalg.norm(d) < 1e-4:
            continue
        tc = cam.pos - (p0 + p1) / 2
        perp = np.cross(d, tc); n = np.linalg.norm(perp)
        if n < 1e-6:
            continue
        perp /= n
        P = np.array([p0 - perp * w0 / 2, p1 - perp * w1 / 2, p1 + perp * w1 / 2, p0 + perp * w0 / 2])
        x, y, z = cam.proj((p0 + p1) / 2)
        col = np.array(r[8:11]); tr = r[11]; le = r[12]; zo = r[13]
        items.append(None) ; items.pop()
        add_poly(P, col, (1 - tr) * (0.85 if le > 0 else 1), float(z) - zo * 0.05 - 0.2)
    items.sort(key=lambda it: -it[0])
    fig = plt.figure(figsize=(8, 8 / aspect), dpi=110)
    ax = fig.add_axes([0, 0, 1, 1])
    ax.set_xlim(-aspect, aspect); ax.set_ylim(-1, 1); ax.axis("off")
    grad = np.linspace(0, 1, 64)[:, None]
    ax.imshow(np.dstack([0.98 - 0.2 * grad, 0.82 - 0.25 * grad, 0.70 - 0.25 * grad]), extent=[-aspect, aspect, -1, 1], aspect="auto", origin="lower", zorder=0)
    for depth, poly, col, alpha in items:
        ax.add_patch(Polygon(poly, closed=True, facecolor=tuple(np.clip(col, 0, 1)), alpha=float(max(0, min(1, alpha))), edgecolor="none", zorder=1))
    if title:
        ax.text(-aspect + 0.03, 0.92, title, fontsize=9, color=(0.1, 0.1, 0.1))
    fig.savefig(path)
    plt.close(fig)
    return len(items)
