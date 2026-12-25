# Planches de contrôle : python planche.py sortie.png [--l 1200] clé[:anim[:phases]] …   (une ligne par argument)
# clé seule = quatre vues au repos ; clé:anim = quatre poses. Les faces retournées ressortent en magenta.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from origami import *
EL = 14
def material():
    m = bpy.data.materials.new('ctrl'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new
    o = N('ShaderNodeOutputMaterial'); a = N('ShaderNodeVertexColor'); d = N('ShaderNodeBsdfDiffuse'); e = N('ShaderNodeEmission'); g = N('ShaderNodeNewGeometry'); x = N('ShaderNodeMixShader')
    e.inputs[0].default_value = (1, 0, 1, 1); 
    # alpha 0.5 = zone teintée par le jeu : aperçu en bleu paon
    q = N('ShaderNodeMath'); q.operation = 'LESS_THAN'; q.inputs[1].default_value = .75; nt.links.new(a.outputs[1], q.inputs[0]); mu = N('ShaderNodeMix'); mu.data_type = 'RGBA'; mu.blend_type = 'MULTIPLY'; mu.inputs[7].default_value = (.05, .28, .4, 1)
    nt.links.new(q.outputs[0], mu.inputs[0]); nt.links.new(a.outputs[0], mu.inputs[6]); nt.links.new(mu.outputs[2], d.inputs[0]); nt.links.new(g.outputs['Backfacing'], x.inputs[0]); nt.links.new(d.outputs[0], x.inputs[1]); nt.links.new(e.outputs[0], x.inputs[2]); nt.links.new(x.outputs[0], o.inputs[0]); return m
def load(k):
    old = set(bpy.data.objects); oa = set(bpy.data.actions)
    bpy.ops.import_scene.gltf(filepath=os.path.join(SORTIE, k + '.glb'))
    ob = [o for o in bpy.data.objects if o not in old]; return next(o for o in ob if o.type == 'MESH' and o.find_armature()), next(o for o in ob if o.type == 'ARMATURE'), {a.name.split('.')[0].replace('_' + k + '_os', ''): a for a in bpy.data.actions if a not in oa}
def main(out, rows, W=1200, samples=20, ncol=4, yaw=None):
    reset(); sc = bpy.context.scene; mat = material(); place = []; cache = {}; y = 0
    for r in rows:
        k, an, ph = (r.split(':') + ['', ''])[:3]
        if k not in cache: cache[k] = load(k)
        me, arm, acts = cache[k]; views = []
        phases = [float(x) for x in ph.split(',')] if ph else ([i / ncol for i in range(ncol)] if an else [None] * ncol)
        angs = [35, 90, 180, 0] if not an else [48] * len(phases)
        for p, a in zip(phases, angs):
            arm.animation_data_create()
            for pb in arm.pose.bones: pb.matrix_basis = Matrix()
            if an:
                ac = next(v for n, v in acts.items() if n.startswith(an)); arm.animation_data.action = ac
                if hasattr(arm.animation_data, 'action_slot') and ac.slots: arm.animation_data.action_slot = ac.slots[0]
                f0, f1 = ac.frame_range; fr = lerp(f0, f1, p); sc.frame_set(int(fr), subframe=fr - int(fr))
            else: arm.animation_data.action = None; sc.frame_set(1)
            bpy.context.view_layer.update()
            dg = bpy.context.evaluated_depsgraph_get(); M = bpy.data.meshes.new_from_object(me.evaluated_get(dg), depsgraph=dg)
            M.transform(Matrix.Rotation(math.radians(a if yaw is None else yaw), 4, 'Z')); M.materials.clear(); M.materials.append(mat); views.append(M)
        bb = [(min(v.co.z for v in M.vertices), max(v.co.z for v in M.vertices), max(max(abs(v.co.x) for v in M.vertices), .001)) for M in views]
        h = max(b[1] for b in bb) - min(0, *(b[0] for b in bb)); w = max(b[2] for b in bb) * 2; s = 1 / max(h, w * .8)
        for i, M in enumerate(views):
            M.transform(Matrix.Scale(s, 4)); o = bpy.data.objects.new('vue', M); sc.collection.objects.link(o)
            o.location = ((i + .5) * 1.3, 0, y - min(0, *(b[0] for b in bb)) * s); 
            fl = bpy.data.meshes.new('sol'); fl.from_pydata([(-.6, -.02, -.004), (.6, -.02, -.004), (.6, .6, -.004), (-.6, .6, -.004)], [], [(0, 1, 2, 3)])
        y -= 1.14
    for o in list(sc.objects):
        if o.name[:3] != 'vue': o.hide_render = True
    nr = len(rows); cadre(sc, out, W, ncol * 1.3, nr * 1.14 + .06, V(ncol * .65, 0, 1.05 - (nr * 1.14) / 2 + .03), samples)
def cadre(sc, out, W, w0, h0, c, samples):
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = 'ORTHO'
    cam.data.ortho_scale = max(w0, h0); el = math.radians(EL)
    cam.location = c + V(0, -20 * math.cos(el), 20 * math.sin(el)); cam.rotation_euler = (math.radians(90) - el, 0, 0)
    L = bpy.data.objects.new('sol', bpy.data.lights.new('sol', 'SUN')); L.data.energy = 3.2; L.data.angle = .1; L.rotation_euler = (math.radians(48), math.radians(-28), 0); sc.collection.objects.link(L)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (.36, .45, .52, 1); bg.inputs[1].default_value = .9
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = samples; sc.cycles.max_bounces = 2; sc.cycles.use_denoising = False
    sc.render.threads_mode = 'FIXED'; sc.render.threads = 2; sc.view_settings.view_transform = 'Standard'
    sc.render.resolution_x = W; sc.render.resolution_y = int(W * h0 / w0); sc.render.filepath = out; bpy.ops.render.render(write_still=True)
def objets(out, W=1500, ncol=12, yaw=-22, only=None, samples=20):
    """Planche de tous les nœuds de items.glb (python planche.py sortie.png objets [clé …])."""
    reset(); sc = bpy.context.scene; mat = material(); bpy.ops.import_scene.gltf(filepath=os.path.join(SORTIE, 'items.glb'))
    for o in bpy.data.objects: o.hide_render = bool(only) and o.name not in only
    ob = [o for o in bpy.data.objects if o.type == 'MESH' and (not only or o.name in only)]; nr = -(-len(ob) // ncol)
    for i, o in enumerate(ob):
        P = [v.co for v in o.data.vertices]; e = max(max(p[k] for p in P) - min(p[k] for p in P) for k in range(3)); c = V([(max(p[k] for p in P) + min(p[k] for p in P)) / 2 for k in range(3)])
        o.data.transform(Matrix.Rotation(math.radians(yaw), 4, 'Z') @ Matrix.Scale(1 / e, 4) @ Matrix.Translation(-c)); o.data.materials.clear(); o.data.materials.append(mat); o.location = ((i % ncol + .5) * 1.12, 0, -(i // ncol + .5) * 1.12); o.rotation_mode = 'XYZ'; o.rotation_euler = (0, 0, 0)
    cadre(sc, out, W, ncol * 1.12, nr * 1.12, V(ncol * .56, 0, -nr * .56), samples)
if __name__ == '__main__':
    a = sys.argv[1:]; W = 1200; Y = -22
    if '--l' in a: i = a.index('--l'); W = int(a[i + 1]); del a[i:i + 2]
    if '--vue' in a: i = a.index('--vue'); Y, EL = map(float, a[i + 1].split(',')); del a[i:i + 2]
    if a[1] == 'objets': objets(os.path.abspath(a[0]), W, yaw=Y, only=a[2:], ncol=min(12, len(a) - 2) if a[2:] else 12)
    else: main(os.path.abspath(a[0]), a[1:], W)
