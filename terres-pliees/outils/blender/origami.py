# Terres Pliées — boîte à outils « origami » pour Blender (module bpy).
# Repère d'écriture : celui du glTF (Y en haut, la créature regarde vers +Z).
import bpy, bmesh, math, random, os, json, struct
from mathutils import Vector, Matrix, Quaternion, Euler
from mathutils.bvhtree import BVHTree

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = os.path.normpath(os.path.join(ICI, '..', '..', 'models'))
V = lambda x, y=None, z=None: Vector(x) if y is None else Vector((x, y, z))
TAU = math.tau
BASE = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0)))      # glTF -> Blender
def sn(t, ph=0.0): return math.sin(TAU * (t + ph))
def cs(t, ph=0.0): return math.cos(TAU * (t + ph))
def lerp(a, b, t): return a + (b - a) * t
def smooth(t): t = max(0, min(1, t)); return t * t * (3 - 2 * t)
def keys(t, *kv):
    """Interpolation adoucie : keys(t, (0,0), (.3,45), (1,0))"""
    if t <= kv[0][0]: return kv[0][1]
    for (a, x), (b, y) in zip(kv, kv[1:]):
        if t <= b: return lerp(x, y, smooth((t - a) / (b - a)))
    return kv[-1][1]

def _lin(c): return c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
def rgb(c):
    """'#rrggbb' -> linéaire ; '!#rrggbb' = lumineux ; '~0.8' = gris teintable (alpha .5)"""
    if c[0] == '!': r = rgb(c[1:]); return (r[0], r[1], r[2], 1, True)
    if c[0] == '~': g = float(c[1:]); return (g, g, g, .5, False)
    return (*[_lin(int(c[i:i + 2], 16) / 255) for i in (1, 3, 5)], 1, False)
def mix(a, b, t):
    A = [int(a[i:i + 2], 16) for i in (1, 3, 5)]; B = [int(b[i:i + 2], 16) for i in (1, 3, 5)]
    return '#' + ''.join('%02x' % round(lerp(x, y, t)) for x, y in zip(A, B))

class Model:
    def __init__(s, key, seed=1, jitter=.05, ao=.45, ao_dist=.4):
        s.key = key; s.v = []; s.vb = []; s.f = []; s.bones = {}; s.anims = {}
        s.r = random.Random(seed); s.jitter = jitter; s.ao = ao; s.ao_dist = ao_dist
        s._bvh = None; s.xf = None
    # -- squelette -------------------------------------------------------
    def bone(s, name, parent, head): s.bones[name] = (parent, V(head)); return name
    # -- géométrie -------------------------------------------------------
    def _add(s, pts, tris, flip=False):
        """pts: [(pos, os)], tris: [(a,b,c,couleur)]"""
        o = len(s.v); s._bvh = None
        for p, b in pts:
            s.v.append(s.xf @ p if s.xf else V(p)); s.vb.append(b)
        if s.xf and s.xf.determinant() < 0: flip = not flip
        for a, b, c, col in tris:
            A, B, C = s.v[o + a], s.v[o + b], s.v[o + c]
            if (B - A).cross(C - A).length < 1e-7: continue
            s.f.append((o + a, o + c, o + b, col) if flip else (o + a, o + b, o + c, col))
    def _closed(s, pts, tris):
        vol = sum(pts[a][0].dot(pts[b][0].cross(pts[c][0])) for a, b, c, _ in tris)
        s._add(pts, tris, vol < 0)
    def loft(s, rings, bone='root', col='#ffffff', cap0=0., cap1=0., cc0=None, cc1=None, diag=None):
        """Peau tendue entre des sections fermées. cap = profondeur du creux (None = ouvert)."""
        n = max(len(r) for r in rings)
        R = [[V(p) for p in (r if len(r) == n else [r[0]] * n)] for r in rings]
        bf = bone if callable(bone) else (lambda i, j: bone if isinstance(bone, str) else bone[i])
        def cf(i, j, k):
            c = col(i, j, k) if callable(col) else col
            if isinstance(c, (list, tuple)):
                c = c[i % len(c)] if isinstance(c[0], (list, tuple)) else c
                if isinstance(c, (list, tuple)): c = c[j % len(c)]
            return c
        pts = [(R[i][j], bf(i, j)) for i in range(len(R)) for j in range(n)]
        ix = lambda i, j: i * n + j % n
        tris = []
        for i in range(len(R) - 1):
            for j in range(n):
                a, b, c, d = ix(i, j), ix(i, j + 1), ix(i + 1, j + 1), ix(i + 1, j)
                mx = (pts[a][0].x + pts[b][0].x + pts[c][0].x + pts[d][0].x)
                g = (i % 2 == 0) ^ (mx > 0) if diag is None else (diag ^ (mx > 0))
                if g: tris += [(a, b, c, cf(i, j, 0)), (a, c, d, cf(i, j, 1))]
                else: tris += [(a, b, d, cf(i, j, 0)), (b, c, d, cf(i, j, 1))]
        for end, cap, cc, nb in ((0, cap0, cc0, 1), (len(R) - 1, cap1, cc1, len(R) - 2)):
            if cap is None or (R[end][0] - R[end][n // 2]).length < 1e-6: continue
            ce = sum(R[end], V(0, 0, 0)) / n; ci = sum(R[nb], V(0, 0, 0)) / n
            dr = (ci - ce).normalized() if (ci - ce).length > 1e-6 else V(0, 0, 0)
            pts.append((ce + dr * cap, bf(end, 0))); m = len(pts) - 1
            for j in range(n):
                c = cc or cf(min(end, len(R) - 2), j, 0)
                a, b = ix(end, j), ix(end, j + 1)
                tris.append((b, a, m, c) if end == 0 else (a, b, m, c))
        s._closed(pts, tris)
    def limb(s, pts, rad, bone='root', col='#ffffff', n=4, hint=(1, 0, 0), rot=0., cap0=0., cap1=0., **k):
        """Membre plié le long d'une ligne. rad : nombre ou (a, b) par point ; 0 = pointe."""
        P = [V(p) for p in pts]; rings = []; D = [(b - a).normalized() for a, b in zip(P, P[1:])]
        pire = lambda h: max(abs(d.dot(V(h))) for d in D)
        if pire(hint) > .93: hint = min(((0, 0, 1), (0, 1, 0), (1, 0, 0)), key=pire)
        for i, p in enumerate(P):
            r = rad[i] if isinstance(rad, (list, tuple)) else rad
            if r == 0: rings.append([p]); continue
            a, b = r if isinstance(r, tuple) else (r, r)
            d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized()
            h = V(hint); u = (h - d * h.dot(d)).normalized(); w = d.cross(u)
            rings.append([p + u * a * math.cos(TAU * j / n + rot) + w * b * math.sin(TAU * j / n + rot) for j in range(n)])
        s.loft(rings, bone, col, cap0, cap1, **k)
    def sheet(s, pts, tris, cf, cb=None, bone='root', face=(0, 0, 1), th=.008, edge=None):
        """Feuille recto-verso. face = direction du recto ; edge = couleur de la tranche (sinon bord aminci)."""
        P = [V(p) for p in pts]; F = V(face); T = []; N = [V(0, 0, 0) for _ in P]
        # orientation cohérente : on part de la facette la plus franche et on suit les arêtes communes
        nv = [(P[b] - P[a]).cross(P[c] - P[a]) for a, b, c in tris]; sg = [0] * len(tris)
        ar = lambda t: {(t[0], t[1]), (t[1], t[2]), (t[2], t[0])}
        while 0 in sg:
            i0 = max((i for i in range(len(tris)) if not sg[i]), key=lambda i: abs(nv[i].normalized().dot(F)) * nv[i].length); sg[i0] = 1 if nv[i0].dot(F) >= 0 else -1; pile = [i0]
            while pile:
                i = pile.pop()
                for k in range(len(tris)):
                    if sg[k]: continue
                    A, C2 = ar(tris[i]), ar(tris[k])
                    if A & C2: sg[k] = -sg[i]; pile.append(k)
                    elif A & {(y, x) for x, y in C2}: sg[k] = sg[i]; pile.append(k)
        for (a, b, c), nn, q0 in zip(tris, nv, sg):
            if q0 < 0: b, c = c, b; nn = -nn
            T.append((a, b, c))
            for q in (a, b, c): N[q] += nn
        cb = cb or cf; g = lambda c, i: c if isinstance(c, str) else c[i % len(c)]
        bf = lambda i: bone if isinstance(bone, str) else bone[i]
        E = {}
        for a, b, c in T:
            for q in ((a, b), (b, c), (c, a)): E[q] = 1
        bd = [q for q in E if (q[1], q[0]) not in E]; rim = {i for q in bd for i in q}
        Q = [p - (N[i].normalized() if N[i].length > 1e-9 else F) * (min(th, .002) if (i in rim and not edge) else th) for i, p in enumerate(P)]
        s._add([(p, bf(i)) for i, p in enumerate(P)], [(*t, g(cf, i)) for i, t in enumerate(T)])
        s._add([(p, bf(i)) for i, p in enumerate(Q)], [(a, c, b, g(cb, i)) for i, (a, b, c) in enumerate(T)])
        if edge:
            n = len(P)
            s._add([(p, bf(i % n)) for i, p in enumerate(P + Q)], [t for a, b in bd for t in ((b, a, a + n, edge), (b, a + n, b + n, edge))])
    def kite(s, base, tip, wide, cf, cb=None, bone='root', face=(0, 0, 1), t=.4, ridge=.0, asym=1., th=.008, edge=None):
        """Cerf-volant plié : arête centrale relevée de `ridge` vers `face`."""
        B, T, W, F = V(base), V(tip), V(wide), V(face)
        M = B.lerp(T, t); d = (T - B).normalized(); nn = (F - d * F.dot(d)).normalized()
        c = [cf, cf, cf, cf] if isinstance(cf, str) else ([cf[0], cf[0], cf[1], cf[1]] if len(cf) == 2 else cf)
        s.sheet([B, M + W, T, M - W * asym, M + nn * ridge], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], c, cb, bone, face, th, edge)
    def wad(s, c, rad, bone='root', col='#ffffff', n=26, rough=.28, seed=None, sq=1.):
        """Boule de papier chiffonné : points au hasard, enveloppe, puis creux et bosses."""
        r = random.Random(seed if seed is not None else s.r.random()); C = V(c)
        R = V(rad) if not isinstance(rad, (int, float)) else V(rad, rad, rad)
        P = []
        for i in range(n):
            y = 1 - 2 * (i + .5) / n; a = i * 2.39996 + r.uniform(-.35, .35); q = math.sqrt(max(0, 1 - y * y))
            P.append(V(q * math.cos(a), y + r.uniform(-.12, .12), q * math.sin(a)).normalized())
        bm = bmesh.new()
        for p in P: bm.verts.new(p)
        bm.verts.ensure_lookup_table(); bm.verts.index_update()
        bmesh.ops.convex_hull(bm, input=bm.verts); bm.verts.index_update()
        tr = [[v.index for v in f.verts] for f in bm.faces]; bm.free()
        cen = V(0, 0, 0); out = []
        for i, p in enumerate(P):
            k = 1 + (r.uniform(.2, 1) * rough * (1 if i % 2 else -1.1))
            out.append(C + V(p.x * R.x, p.y * R.y, p.z * R.z) * k)
        T = []
        for i, (a, b, c2) in enumerate(tr):
            if (P[b] - P[a]).cross(P[c2] - P[a]).dot(P[a] + P[b] + P[c2]) < 0: b, c2 = c2, b
            m = (P[a] + P[b] + P[c2]) / 3
            cc = col(m, r) if callable(col) else (col if isinstance(col, str) else r.choice(col))
            T.append((a, b, c2, cc))
        s._add([(p, bone) for p in out], T)
    def paste(s, org, d, r, col, sides=4, inner=1., rot=0., off=.006, bone=None, stretch=1.):
        """Colle un motif de papier (rond, losange, étoile) là où le rayon touche la surface."""
        if not s._bvh:
            s._bvh = BVHTree.FromPolygons(s.v, [f[:3] for f in s.f])
        O = V(org); D = V(d).normalized(); h, nn, fi, _ = s._bvh.ray_cast(O, D)
        if h is None: print('  motif perdu', s.key, org); return
        keep = s._bvh
        if nn.dot(D) > 0: nn = -nn
        b = bone or s.vb[s.f[fi][0]]
        up = V(0, 1, 0) if abs(nn.y) < .9 else V(0, 0, 1)
        u = up.cross(nn).normalized(); w = nn.cross(u); c = h + nn * off
        N = sides * 2 if inner != 1 else sides
        pts = [c]
        for i in range(N):
            a = TAU * i / N + rot; q = r * (inner if inner != 1 and i % 2 else 1)
            pts.append(c + u * math.sin(a) * q + w * math.cos(a) * q * stretch)
        T = [(0, i + 1, (i + 1) % N + 1, col) for i in range(N)] if inner != 1 else [(1, i + 1, i + 2, col) for i in range(1, N - 1)]
        tr = []
        for a, bb, c2, cc in T:
            if (pts[bb] - pts[a]).cross(pts[c2] - pts[a]).dot(nn) < 0: bb, c2 = c2, bb
            tr.append((a, bb, c2, cc))
        x, s.xf = s.xf, None
        s._add([(p, b) for p in pts], tr); s.xf = x; s._bvh = keep
    def paint(s, f0, fn):
        """Repeint les faces depuis l'indice f0 : fn(centre, couleur) -> couleur."""
        s.f[f0:] = [(a, b, c, fn((s.v[a] + s.v[b] + s.v[c]) / 3, k)) for a, b, c, k in s.f[f0:]]
    # -- animation -------------------------------------------------------
    def anim(s, name, dur, n, fn, loop=True):
        """fn(t) -> {os: (rx, ry, rz[, tx, ty, tz[, échelle]])} en degrés, axes du repos."""
        K = [fn(i / n) for i in range(n + 1)]
        if loop: K[n] = K[0]
        s.anims[name] = (dur, K)
    vol = ()          # animations sans contact au sol
    hors_sol = ('weapon',)
    def poser(s):
        """Remonte la racine quand une pose s'enfonce dans le sol ; la mort finit posée."""
        if 'root' not in s.bones: return
        used = sorted({i for f in s.f for i in f[:3]}); G = {}
        for i in used: G.setdefault(s.vb[i], []).append(s.v[i])
        for name, (dur, K) in s.anims.items():
            if name in ('fly', 'swim') or s.vol == '*': continue
            for idx, k in enumerate(K):
                if idx == len(K) - 1 and K[-1] is K[0]: break
                W = {}; lo = 9e9
                for b, (p, h) in s.bones.items():
                    v = tuple(k.get(b, (0, 0, 0))); v += (0, 0, 0, 0, 0, 0, 1)[len(v):]
                    L = Matrix.Translation(h + V(v[3:6])) @ Euler([math.radians(x) for x in v[:3]], 'XYZ').to_matrix().to_4x4() @ Matrix.Scale(v[6], 4) @ Matrix.Translation(-h)
                    W[b] = (W[p] if p else Matrix()) @ L
                    if b in G and b not in s.hors_sol: lo = min(lo, min((W[b] @ q).y for q in G[b]))
                t = idx / (len(K) - 1)
                if lo < 0 or name == 'death':
                    v = tuple(k.get('root', (0, 0, 0))); v += (0, 0, 0, 0, 0, 0, 1)[len(v):]
                    K[idx] = k | {'root': (*v[:4], v[4] - lo, *v[5:])}
            if K[-1] is not K[0] and name != 'death': K[-1] = K[0]
    # -- fabrication -----------------------------------------------------
    def colors(s):
        bvh = BVHTree.FromPolygons(s.v, [f[:3] for f in s.f]); r = random.Random(7); dirs = []
        for i in range(26):
            z = (i + .5) / 26; a = i * 2.39996; q = math.sqrt(1 - z * z); dirs.append((q * math.cos(a), q * math.sin(a), z))
        L = V(.35, .85, .4).normalized(); out = []
        for a, b, c, col in s.f:
            R = rgb(col); A, B, C = s.v[a], s.v[b], s.v[c]
            if R[4]: out.append([R[:4]] * 3); continue
            nn = (B - A).cross(C - A).normalized(); u = nn.orthogonal().normalized(); w = nn.cross(u); m = (A + B + C) / 3
            j = 1 + r.uniform(-s.jitter, s.jitter); j *= .93 + .09 * nn.dot(L)
            hue = r.uniform(-.018, .018); cc = []
            for P in (A, B, C):
                o = P.lerp(m, .22) + nn * .004; hit = 0
                for x, y, z in dirs:
                    h = bvh.ray_cast(o, u * x + w * y + nn * z, s.ao_dist)
                    if h[0] is not None: hit += (1 - h[3] / s.ao_dist) * z
                k = j * (1 - s.ao * min(1, hit / 8)) * (1 + r.uniform(-.02, .02))
                cc.append((min(1, R[0] * k * (1 + hue)), min(1, R[1] * k), min(1, R[2] * k * (1 - hue)), R[3]))
            out.append(cc)
        return out
    def mesh_object(s):
        used = sorted({i for f in s.f for i in f[:3]}); mp = {o: i for i, o in enumerate(used)}
        me = bpy.data.meshes.new(s.key)
        me.from_pydata([BASE @ s.v[i] for i in used], [], [[mp[i] for i in f[:3]] for f in s.f])
        at = me.color_attributes.new('Color', 'FLOAT_COLOR', 'CORNER')
        at.data.foreach_set('color', [x for f in s.colors() for c in f for x in c])
        me.color_attributes.active_color = at; me.materials.append(paper())
        ob = bpy.data.objects.new(s.key, me); bpy.context.scene.collection.objects.link(ob)
        return ob, used
    def export(s, folder=None):
        s.poser(); reset(); ob, used = s.mesh_object()
        ad = bpy.data.armatures.new(s.key + '_os'); arm = bpy.data.objects.new(s.key + '_os', ad)
        bpy.context.scene.collection.objects.link(arm); bpy.context.view_layer.objects.active = arm
        bpy.ops.object.mode_set(mode='EDIT')
        for n, (p, h) in s.bones.items():
            e = ad.edit_bones.new(n); e.head = BASE @ h; e.tail = e.head + V(0, 0, .1)
            if p: e.parent = ad.edit_bones[p]
        bpy.ops.object.mode_set(mode='OBJECT')
        for n in s.bones:
            g = ob.vertex_groups.new(name=n); ix = [i for i, o in enumerate(used) if s.vb[o] == n]
            if ix: g.add(ix, 1, 'REPLACE')
        bad = {s.vb[o] for o in used} - set(s.bones)
        assert not bad, (s.key, bad)
        ob.parent = arm; md = ob.modifiers.new('os', 'ARMATURE'); md.object = arm
        arm.animation_data_create(); fps = bpy.context.scene.render.fps
        for name, (dur, K) in s.anims.items():
            act = bpy.data.actions.new(name); act.use_fake_user = True; arm.animation_data.action = act
            allb = [b for b in s.bones if any(b in k for k in K)]
            for b in allb:
                pb = arm.pose.bones[b]; pb.rotation_mode = 'QUATERNION'; M = pb.bone.matrix_local.to_3x3(); Mi = M.inverted(); last = None
                vals = [tuple(k.get(b, (0, 0, 0))) + (0, 0, 0, 0, 0, 0, 1)[len(k.get(b, (0, 0, 0))):] for k in K]
                mv = any(abs(x) > 1e-6 for v in vals for x in v[3:6]); sc = any(abs(v[6] - 1) > 1e-6 for v in vals)
                still = all(v == vals[0] for v in vals)
                for i, v in enumerate(vals):
                    if still and 0 < i < len(vals) - 1: continue
                    fr = i / (len(K) - 1) * dur * fps
                    Rg = Euler([math.radians(x) for x in v[:3]], 'XYZ').to_matrix()
                    q = (Mi @ (BASE @ Rg @ BASE.transposed()) @ M).to_quaternion()
                    if last and last.dot(q) < 0: q.negate()
                    last = q; pb.rotation_quaternion = q; pb.keyframe_insert('rotation_quaternion', frame=fr)
                    if mv: pb.location = Mi @ (BASE @ V(v[3:6])); pb.keyframe_insert('location', frame=fr)
                    if sc: pb.scale = (v[6],) * 3; pb.keyframe_insert('scale', frame=fr)
            for fc in fcurves(act):
                for kp in fc.keyframe_points: kp.interpolation = 'LINEAR'
            for pb in arm.pose.bones: pb.matrix_basis = Matrix()
        arm.animation_data.action = None
        for pb in arm.pose.bones: pb.matrix_basis = Matrix()
        path = os.path.join(folder or SORTIE, s.key + '.glb'); gltf(path)
        P = [s.v[o] for o in used]; size = [round(max(p[k] for p in P) - min(p[k] for p in P), 2) for k in range(3)]
        lo = [round(min(p[k] for p in P), 2) for k in range(3)]
        print('%-12s %4d tris %2d os  taille %s bas %s  %3d Ko  %s' % (s.key, len(s.f), len(s.bones), size, lo, os.path.getsize(path) // 1024, ' '.join(s.anims)))
        return path

def fcurves(act):
    if hasattr(act, 'fcurves'): return list(act.fcurves)
    return [f for l in act.layers for st in l.strips for cb in st.channelbags for f in cb.fcurves]
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.context.scene.render.fps = 24
def paper():
    m = bpy.data.materials.get('papier')
    if m: return m
    m = bpy.data.materials.new('papier'); m.use_nodes = True; m.use_backface_culling = True
    nt = m.node_tree; bs = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    bs.inputs['Roughness'].default_value = .85; bs.inputs['Metallic'].default_value = 0
    a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Color'; nt.links.new(a.outputs['Color'], bs.inputs['Base Color'])
    return m
def gltf(path):
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_yup=True, export_texcoords=False, export_normals=True,
        export_tangents=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_materials='EXPORT', export_animations=True,
        export_animation_mode='ACTIONS', export_force_sampling=False, export_optimize_animation_size=True, export_skins=True,
        export_influence_nb=4, export_def_bones=False, export_morph=False, export_cameras=False, export_lights=False)
    compact(path)

# -- lecture / tassage du GLB ------------------------------------------------
import numpy as np
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def read_glb(path):
    d = open(path, 'rb').read(); n = struct.unpack_from('<I', d, 12)[0]
    j = json.loads(d[20:20 + n]); return j, d[28 + n:]
def acc(j, b, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = CT[a['componentType']]; k = NC[a['type']]
    o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    return np.frombuffer(b, t, a['count'] * k, o).reshape(a['count'], k)
def compact(path):
    """Réécrit le tampon : couleurs en 16 bits, os et poids en 8 bits, indices en 16 bits, accesseurs identiques partagés."""
    j, b = read_glb(path); role = {}
    for m in j['meshes']:
        for p in m['primitives']:
            for k, i in p['attributes'].items(): role[i] = k
            if 'indices' in p: role[p['indices']] = 'IDX'
    out = bytearray(); views = []; accs = []; seen = {}; mp = {}
    for i, a in enumerate(j['accessors']):
        x = acc(j, b, i); r = role.get(i); na = {k: v for k, v in a.items() if k in ('type', 'count', 'min', 'max')}
        if r == 'COLOR_0':
            f = x.astype(np.float64)
            if x.dtype == np.uint16: f = f / 65535
            elif x.dtype == np.uint8: f = f / 255
            x = np.round(np.clip(f, 0, 1) * 65535).astype(np.uint16); na['normalized'] = True; na.pop('min', 0); na.pop('max', 0)
        elif r == 'WEIGHTS_0': x = np.round(x * 255).astype(np.uint8); na['normalized'] = True
        elif r == 'JOINTS_0': x = x.astype(np.uint8)
        elif r == 'IDX' and x.max() < 65535: x = x.astype(np.uint16)
        raw = x.tobytes(); h = (raw, na['type'], str(x.dtype))
        if h in seen: mp[i] = seen[h]; continue
        na['componentType'] = next(k for k, v in CT.items() if v == x.dtype)
        while len(out) % 4: out.append(0)
        bv = {'buffer': 0, 'byteOffset': len(out), 'byteLength': len(raw)}
        if r == 'IDX': bv['target'] = 34963
        elif r: bv['target'] = 34962
        if r is None and views and 'target' not in views[-1] and len(raw) % 4 == 0 and a['type'] != 'MAT4':
            na['byteOffset'] = bv['byteOffset'] - views[-1]['byteOffset']; views[-1]['byteLength'] = na['byteOffset'] + len(raw)
        elif r is None and a['type'] != 'MAT4': views.append(bv)
        else: bv.setdefault('target', 0); views.append(bv)
        if r not in ('POSITION', None) or (r is None and a['type'] != 'SCALAR'): na.pop('min', 0); na.pop('max', 0)
        out += raw; na['bufferView'] = len(views) - 1; accs.append(na); mp[i] = seen[h] = len(accs) - 1
    for m in j['meshes']:
        for p in m['primitives']:
            p['attributes'] = {k: mp[i] for k, i in p['attributes'].items()}
            if 'indices' in p: p['indices'] = mp[p['indices']]
    for sk in j.get('skins', []): sk['inverseBindMatrices'] = mp[sk['inverseBindMatrices']]
    for an in j.get('animations', []):
        for sm in an['samplers']: sm['input'] = mp[sm['input']]; sm['output'] = mp[sm['output']]
    for bv in views:
        if bv.get('target') == 0: del bv['target']
    for an in j.get('animations', []):
        for sm in an['samplers']:
            if sm.get('interpolation') == 'LINEAR': del sm['interpolation']
    while len(out) % 4: out.append(0)
    j['accessors'] = accs; j['bufferViews'] = views; j['buffers'] = [{'byteLength': len(out)}]
    j['asset'] = {'version': '2.0', 'generator': 'Terres Pliées / Blender ' + bpy.app.version_string}
    js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
    with open(path, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(out)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(out), 0x004E4942) + bytes(out))
