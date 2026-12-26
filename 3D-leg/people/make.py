"""Build one 3D person with MPFB (free, CC0 body and clothes) and save people/<name>.blend. Geometry only, never renders.
    BLENDER_USER_RESOURCES=3D-leg/assets/bl_user blender -b -P 3D-leg/people/make.py -- ramesh
The render machines only open the .blend: they need neither MPFB nor the asset packs. Units: metres, front = -Y."""
import json, math, os, random, sys
import bpy
from mathutils import Vector
from bl_ext.user_default.mpfb.services.humanservice import HumanService as H
from bl_ext.user_default.mpfb.services.targetservice import TargetService as T
from bl_ext.user_default.mpfb.services.faceservice import FaceService as F
from bl_ext.user_default.mpfb.services.locationservice import LocationService as L
from bl_ext.user_default.mpfb.services.assetservice import AssetService as A

HERE = os.path.dirname(os.path.abspath(__file__)); NAME = sys.argv[sys.argv.index('--') + 1]; D = L.get_user_data()
CAST = json.load(open(os.path.join(HERE, 'cast.json'), encoding='utf-8')); P = CAST[NAME]
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete()
TEX = 2048
WORK = 'C:/Users/Public/blend_out'; os.makedirs(WORK, exist_ok=True)      # neutral folder: .blend files remember full paths and this repo is public


def img(path, size=TEX):
    """Smaller copy of a texture, packed into the .blend (keeps the public file small)."""
    i = bpy.data.images.load(path); w, h = i.size
    if max(w, h) > size: i.scale(max(1, w * size // max(w, h)), max(1, h * size // max(w, h)))
    alpha = i.channels == 4 and i.depth == 32; tmp = os.path.join(WORK, os.path.splitext(os.path.basename(path))[0] + ('.png' if alpha else '.jpg'))
    s = bpy.context.scene.render.image_settings; s.file_format = 'PNG' if alpha else 'JPEG'; s.color_mode = 'RGBA' if alpha else 'RGB'; s.quality = 92
    i.filepath_raw = tmp; i.file_format = 'PNG' if alpha else 'JPEG'; i.save()
    n = bpy.data.images.load(tmp); n.name = os.path.basename(tmp); n.pack(); n.filepath = '//' + n.name; bpy.data.images.remove(i); return n


def rgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return (*[x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c], 1)


def mat(ob, name, image=None, tint=None, alpha=False, normal=None, hue=None, lift=None, **kw):
    ob.data.materials.clear(); m = bpy.data.materials.new(name); m.use_nodes = True; ob.data.materials.append(m); N, K = m.node_tree.nodes, m.node_tree.links
    b = N['Principled BSDF']
    for k, v in kw.items(): b.inputs[k.replace('_', ' ')].default_value = v
    out = None
    if image:
        t = N.new('ShaderNodeTexImage'); t.image = image; t.name = 'tex'; out = t.outputs[0]
        if alpha: K.new(t.outputs[1], b.inputs['Alpha'])
    if hue:                                                          # [hue shift, saturation, value]
        h = N.new('ShaderNodeHueSaturation'); K.new(out, h.inputs['Color']); h.inputs['Hue'].default_value, h.inputs['Saturation'].default_value, h.inputs['Value'].default_value = .5 + hue[0], hue[1], hue[2]; out = h.outputs[0]
    if lift:                                                         # dark cloth -> light cloth, keeps the folds: [from, to, dark colour, light colour]
        h = N.new('ShaderNodeValToRGB'); K.new(out, h.inputs[0]); e = h.color_ramp.elements; e[0].position, e[1].position = lift[0], lift[1]; e[0].color, e[1].color = rgb(lift[2]), rgb(lift[3]); out = h.outputs[0]
    if tint:
        x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.name = 'tint'; x.inputs[0].default_value = 1; x.inputs[7].default_value = tint if isinstance(tint, tuple) else rgb(tint)
        if out: K.new(out, x.inputs[6])
        else: x.inputs[6].default_value = (1, 1, 1, 1)
        out = x.outputs[2]
    if out: K.new(out, b.inputs['Base Color'])
    if normal:
        t = N.new('ShaderNodeTexImage'); t.image = normal; t.image.colorspace_settings.name = 'Non-Color'; nm = N.new('ShaderNodeNormalMap'); nm.inputs[0].default_value = .8
        K.new(t.outputs[0], nm.inputs[1]); K.new(nm.outputs[0], b.inputs['Normal'])
    return m, b


def find(sub, frag):
    p = A.find_asset_absolute_path(frag, asset_subdir=sub); assert p, (sub, frag); return str(p)


# ---------- body
macro = T.get_default_macro_info_dict(); macro.update({k: v for k, v in P['macro'].items() if k != 'race'}); macro['race'].update(P['macro']['race'])
body = H.create_human(macro_detail_dict=macro, feet_on_ground=True, scale=.1); body.name = NAME
for t, v in P['shape'].items(): T.load_target(body, T.target_full_path(t), weight=v, name=t)
T.bake_targets(body)
rig = H.add_builtin_rig(body, 'default'); rig.name = NAME + '.rig'
parts = {}
for kind, sub, frag in P['parts']:
    o = H.add_mhclo_asset(find(sub, frag), body, asset_type=kind, subdiv_levels=0, material_type='MAKESKIN'); o.name = f'{NAME}.{os.path.splitext(frag)[0]}'; parts[os.path.splitext(frag)[0]] = (o, os.path.dirname(find(sub, frag)))
F.load_targets(body, load_microsoft_visemes=False, load_arkit_faceunits=True); F.interpolate_targets(body)

# ---------- skin: light CC0 texture turned brown in the shader; "fever" and "pale" are knobs the shots can turn
skin = img(os.path.join(D, P['skin']))
m, b = mat(body, NAME + '.skin', skin, tint=tuple(P['tint']) + (1,), Roughness=.47, Subsurface_Weight=.10, Subsurface_Scale=.004)
b.inputs['Subsurface Radius'].default_value = (1, .35, .2)
N, K = m.node_tree.nodes, m.node_tree.links
g = N.new('ShaderNodeGamma'); g.inputs[1].default_value = P.get('gamma', 1.25); K.new(N['tex'].outputs[0], g.inputs[0]); K.new(g.outputs[0], N['tint'].inputs[6])
def knob(name, colour, amount):
    global col
    v = N.new('ShaderNodeValue'); v.name = name; v.outputs[0].default_value = 0
    x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY' if name == 'fever' else 'MIX'; mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = amount
    K.new(v.outputs[0], mu.inputs[0]); K.new(mu.outputs[0], x.inputs[0]); K.new(col, x.inputs[6]); x.inputs[7].default_value = rgb(colour); col = x.outputs[2]
col = N['tint'].outputs[2]; knob('pale', '#b79f86', .55); knob('fever', '#ff9c86', .34); K.new(col, b.inputs['Base Color'])
tc, nz, bp = N.new('ShaderNodeTexCoord'), N.new('ShaderNodeTexNoise'), N.new('ShaderNodeBump')
nz.inputs['Scale'].default_value = 420; nz.inputs['Detail'].default_value = 3; bp.inputs['Distance'].default_value = .0004; bp.inputs['Strength'].default_value = .35
K.new(tc.outputs['Object'], nz.inputs['Vector']); K.new(nz.outputs[0], bp.inputs['Height']); K.new(bp.outputs[0], b.inputs['Normal'])

for frag, look in P['looks'].items():
    o, d = parts[frag]; look = dict(look); im = look.pop('image', None); nm = look.pop('normal', None)
    i = img(im if os.path.isabs(im) else os.path.join(D if '/' in im else d, im), look.pop('size', 1024)) if im else None
    n = img(os.path.join(d, nm), 1024) if nm else None
    mat(o, o.name, i, normal=n, **look)

for o in [body] + [q[0] for q in parts.values()]:
    for md in [x for x in o.modifiers if x.type == 'SUBSURF']: o.modifiers.remove(md)
    s = o.modifiers.new('smooth', 'SUBSURF'); s.levels = 0; s.render_levels = 1
    o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))

for frag, d in P.get('shrink', {}).items():                         # push one garment under the other
    o = parts[frag][0]; md = o.modifiers.new('fit', 'DISPLACE'); md.strength = d; md.mid_level = 0
    g_ = o.vertex_groups.new(name='fit'); [g_.add([v.index], max(0, min(1, (1.12 - v.co.z) / .10)) * (1 if abs(v.co.x) < .24 else 0), 'REPLACE') for v in o.data.vertices]; md.vertex_group = 'fit'
for ob in [body] + [q[0] for q in parts.values()]:
    if ob.data.shape_keys:
        for kb in ob.data.shape_keys.key_blocks: kb.slider_max = 2

# ---------- a small cut on the right index finger, seen only when a shot shows it
if P.get('cut'):
    dg = bpy.context.evaluated_depsgraph_get(); ev = body.evaluated_get(dg); B = rig.data.bones; a, c = B['finger2-2.R'].head_local, B['finger2-3.R'].tail_local
    ax = (c - a).normalized(); acr = (B['finger5-1.R'].head_local - B['finger2-1.R'].head_local).normalized(); up = ax.cross(acr).normalized()
    if up.z < 0: up = -up                                           # back of the hand is up in the rest pose
    side = ax.cross(up).normalized(); mid = a.lerp(c, .50); vs, fs, nu, nv = [], [], 26, 10; R = random.Random(3)
    for i in range(nu + 1):
        for j in range(nv + 1):
            u, v = i / nu * 2 - 1, j / nv * 2 - 1; wd = .0017 * max(.03, 1 - abs(u) ** 2) * (1 + .10 * math.sin(u * 13) + .07 * math.sin(u * 29))
            q = mid + ax * u * .0072 + side * (v * wd + .0012 * u); ok, loc, nor, _ = ev.ray_cast(q + up * .03, -up); assert ok, 'cut missed the finger'
            vs.append(tuple(loc + nor * (.00012 + .00045 * max(0, 1 - v * v) * max(0, 1 - u * u))))
    fs = [(i * (nv + 1) + j, i * (nv + 1) + j + 1, (i + 1) * (nv + 1) + j + 1, (i + 1) * (nv + 1) + j) for i in range(nu) for j in range(nv)]
    me = bpy.data.meshes.new('cut'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new(NAME + '.cut', me); bpy.context.collection.objects.link(o)
    mat(o, o.name, tint='#a30408', Roughness=.10, Coat_Weight=.8); o.data.polygons.foreach_set('use_smooth', [True] * len(fs)); o.parent = rig
    g1 = o.vertex_groups.new(name='finger2-2.R'); g2 = o.vertex_groups.new(name='finger2-3.R'); j2 = B['finger2-3.R'].head_local
    for i, v in enumerate(vs):
        t = max(0, min(1, .5 + (Vector(v) - j2).dot(ax) / .008)); g1.add([i], 1 - t, 'REPLACE'); g2.add([i], t, 'REPLACE')
    md = o.modifiers.new('arm', 'ARMATURE'); md.object = rig; print('CUT', mid, 'up', up, 'len', (c - a).length)

# ---------- things worn on the head: follow the head bone
def worn(name, vs, fs, **look):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in vs], [], fs); o = bpy.data.objects.new(f'{NAME}.{name}', me); bpy.context.collection.objects.link(o); mat(o, o.name, **look)
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); o.parent = rig; g = o.vertex_groups.new(name='head'); g.add(range(len(vs)), 1, 'REPLACE'); a = o.modifiers.new('arm', 'ARMATURE'); a.object = rig; return o
def pipe(path, rad, seg=8, closed=False):
    vs, fs, n = [], [], len(path)
    for i, q in enumerate(path):
        t = (path[(i + 1) % n if closed else min(n - 1, i + 1)] - path[(i - 1) % n if closed else max(0, i - 1)]).normalized(); a = t.cross(Vector((.21, .3, .93))).normalized(); b_ = t.cross(a); rr = rad[i] if isinstance(rad, list) else rad
        vs += [q + (a * math.cos(k / seg * math.tau) + b_ * math.sin(k / seg * math.tau)) * rr for k in range(seg)]
    for i in range(n if closed else n - 1):
        for k in range(seg): j = (i + 1) % n; fs.append((i * seg + k, i * seg + (k + 1) % seg, j * seg + (k + 1) % seg, j * seg + k))
    return vs, fs
def merge(L):
    V, F_ = [], []
    for v, f in L: k = len(V); V += v; F_ += [tuple(i + k for i in q) for q in f]
    return V, F_
eL, eR = rig.data.bones['eye.L'].head_local.copy(), rig.data.bones['eye.R'].head_local.copy(); hc = Vector((0, eL.y + .092, eL.z)); ex = P.get('extras', {})
if 'glasses' in ex:
    y = eL.y - .034; L_ = []
    for e in (eL, eR): L_.append(pipe([Vector((e.x * 1.04 + math.cos(k / 28 * math.tau) * .0225, y + abs(math.cos(k / 28 * math.tau)) * .0015, e.z - .003 + math.sin(k / 28 * math.tau) * .0205)) for k in range(28)], .0013, 8, True))
    L_.append(pipe([Vector((x_, y - .002 + abs(x_) * .1, eL.z + .003 - x_ * x_ * 40)) for x_ in (-.0095, -.005, 0, .005, .0095)], .0012))
    for sg in (1, -1): L_.append(pipe([Vector((sg * .053, y + .003, eL.z)), Vector((sg * .070, y + .012, eL.z + .001)), Vector((sg * .0775, y + .05, eL.z + .001)), Vector((sg * .078, y + .105, eL.z - .004)), Vector((sg * .076, y + .118, eL.z - .022))], .0012))
    worn('glasses', *merge(L_), tint='#8a6a2a', Metallic=.9, Roughness=.25)
def lathe(prof, c, squash=1.0, seg=48, tilt=0.0):
    vs, fs = [], []
    for rr, z in prof: vs += [c + Vector((math.cos(k / seg * math.tau) * rr * squash, math.sin(k / seg * math.tau) * rr + tilt * z, z)) for k in range(seg)]
    for i in range(len(prof) - 1): fs += [(i * seg + k, i * seg + (k + 1) % seg, (i + 1) * seg + (k + 1) % seg, (i + 1) * seg + k) for k in range(seg)]
    return vs, fs
if 'helmet' in ex:                                                   # shallow steel helmet with a wide brim
    c = hc + Vector((0, .012, .058)); vs, fs = lathe([(.158, -.004), (.160, .000), (.158, .005), (.135, .014), (.118, .026), (.112, .045), (.100, .066), (.078, .083), (.045, .094), (.012, .098), (.001, .098)], c, .93); worn('helmet', vs, fs, tint=ex['helmet'], Roughness=.55, Metallic=.3)
    worn('strap', *pipe([Vector((sg_ * .083, hc.y - .03 + .02 * k_, c.z - .012 - .155 * k_)) for sg_, k_ in ((1, 0), (1, .45), (1, .8))] + [Vector((.045, hc.y - .055, c.z - .178)), Vector((0, hc.y - .062, c.z - .186)), Vector((-.045, hc.y - .055, c.z - .178))] + [Vector((-.083, hc.y - .03 + .02 * k_, c.z - .012 - .155 * k_)) for k_ in (.8, .45, 0)], .0035), tint='#4a3420', Roughness=.7)
if 'turban' in ex:
    L_ = [lathe([(.098, .03), (.092, .06), (.072, .085), (.035, .10), (.001, .103)], hc + Vector((0, .012, .02)), .92)]
    for j in range(7):
        ph = j * .9; L_.append(pipe([hc + Vector((math.cos(a_) * .100 * .93, .012 + math.sin(a_) * .106, .050 + j * .0085 + .018 * math.sin(a_ + ph))) for a_ in [k / 44 * math.tau for k in range(44)]], .0135 - j * .0006, 10, True))
    worn('turban', *merge(L_), tint=ex['turban'], Roughness=.85)
if 'steth' in ex:                                                    # stethoscope: lies on the chest, hangs from the neck
    dg = bpy.context.evaluated_depsgraph_get(); suit = next(q[0] for k_, q in parts.items() if 'suit' in k_); se = suit.evaluated_get(dg); nk = rig.data.bones['neck01'].head_local
    def on(x_, z_): ok, loc, nor, _ = se.ray_cast(Vector((x_, -1, z_)), Vector((0, 1, 0))); return (loc + nor * .009) if ok else Vector((x_, nk.y - .08, z_))
    Q = [Vector((.055, nk.y + .055, nk.z + .035)), Vector((.078, nk.y + .01, nk.z + .022))] + [on(.085 - .006 * k_, nk.z - .03 - .045 * k_) for k_ in range(5)] + [on(.03, nk.z - .27)]; Q2 = [Vector((-q_.x, q_.y, q_.z)) for q_ in Q[:2]] + [on(-.085 + .006 * k_, nk.z - .03 - .045 * k_) for k_ in range(5)] + [on(-.02, nk.z - .27)]
    L_ = [pipe([Vector((-.055, nk.y + .055, nk.z + .035)), Vector((0, nk.y + .075, nk.z + .042)), Vector((.055, nk.y + .055, nk.z + .035))], .0052), pipe(Q, .0052), pipe(Q2, .0052), pipe([on(.03, nk.z - .27), on(.012, nk.z - .30), on(-.02, nk.z - .27)], .0052), pipe([on(.012, nk.z - .30), on(.03, nk.z - .36), on(.055, nk.z - .41)], .0052)]
    o = worn('steth', *merge(L_), tint='#22262a', Roughness=.35); c_ = on(.058, nk.z - .425); vs, fs = lathe([(.0001, 0), (.022, 0), (.024, .004), (.020, .009), (.0001, .010)], Vector((0, 0, 0)), 1, 24); q_ = Vector((0, -1, .1)).to_track_quat('Z', 'Y'); h_ = worn('chestpiece', [c_ + q_ @ v for v in vs], fs, tint='#d6dde0', Metallic=.9, Roughness=.2)
    for ob in (o, h_): ob.vertex_groups[0].name = 'spine01'
if 'bindi' in ex:
    dg = bpy.context.evaluated_depsgraph_get(); ev = body.evaluated_get(dg); ok, loc, nor, _ = ev.ray_cast(Vector((0, eL.y - .2, eL.z + .030)), Vector((0, 1, 0))); vs, fs = lathe([(.0045, 0), (.0040, .0006), (.0001, .0009)], Vector((0, 0, 0)), 1, 20); q_ = nor.to_track_quat('Z', 'Y'); worn('bindi', [loc + q_ @ v for v in vs], fs, tint='#c01020', Roughness=.4)

# ---------- moustache: short strands grown from the skin between nose and lip
if 'moustache' in P:
    q = P['moustache']; R = random.Random(5); dg = bpy.context.evaluated_depsgraph_get(); ev = body.evaluated_get(dg)
    bone = lambda n: rig.data.bones[n].head_local.copy()
    lip, cl, cr = bone('oris05'), bone('oris03.L'), bone('oris03.R'); print('LIP', lip, cl, cr, 'EYE', bone('eye.L'), 'HEAD', bone('head'), rig.data.bones['head'].tail_local)
    hit = lambda x, z: ev.ray_cast(Vector((x, lip.y - .12, z)), Vector((0, 1, 0)))
    prof = [(z, hit(0, z)[1].y) for z in [lip.z + .001 * k for k in range(-8, 36)] if hit(0, z)[0]]
    tip = min(prof, key=lambda a: a[1])[0]; base = min((a for a in prof if lip.z - .004 < a[0] < tip), key=lambda a: -a[1])[0]
    print('NOSE tip %.4f, deepest point under it %.4f, lip %.4f' % (tip, base, lip.z))
    vs, fs = [], []; W, top = q['width'] / 2, base + .003; TH = q.get('thick', 1.0)
    for _ in range(q['strands']):
        x = R.uniform(-1, 1); s = abs(x); z = top - .010 * s ** 1.6 - R.uniform(0, .0075 * TH * (1 - .45 * s)); ok, p, n, _i = hit(x * W, z)
        if not ok: continue
        side = 1 if x > 0 else -1; d = (Vector((side * (.25 + .95 * s), 0, -.95 + .35 * s)) + n * .35 + Vector([R.gauss(0, .12) for _ in range(3)])).normalized()
        ln, r = R.uniform(.007, .0105) * (1 - .25 * s), .00016; a, prev = d.cross(n).normalized(), None
        for k in range(4):
            t = k / 3; c = p - n * .0005 + d * ln * t + n * .0016 * math.sin(t * math.pi * .7) - n * .0012 * t * t; rr = r * (1 - .75 * t); i0 = len(vs)
            c2 = a.cross(d); vs += [c + a * rr, c - a * rr * .5 + c2 * rr * .87, c - a * rr * .5 - c2 * rr * .87]
            if k: fs += [(i0 - 3 + j, i0 - 3 + (j + 1) % 3, i0 + (j + 1) % 3, i0 + j) for j in range(3)]
    me = bpy.data.meshes.new('moustache'); me.from_pydata([tuple(v) for v in vs], [], fs); o = bpy.data.objects.new(NAME + '.moustache', me); bpy.context.collection.objects.link(o)
    mat(o, o.name, tint=q['colour'], Roughness=.38); o.parent = rig; vg = o.vertex_groups.new(name='head'); vg.add(range(len(vs)), 1, 'REPLACE'); a = o.modifiers.new('arm', 'ARMATURE'); a.object = rig

for i in list(bpy.data.images):
    if i.users == 0: bpy.data.images.remove(i)
bpy.ops.outliner.orphans_purge(do_recursive=True)
col_ = bpy.data.collections.new(NAME); bpy.context.scene.collection.children.link(col_)
for o in list(bpy.data.objects):
    for c in list(o.users_collection): c.objects.unlink(o)
    col_.objects.link(o)
out = os.path.join(HERE, NAME + '.blend'); bpy.context.preferences.filepaths.save_version = 0
for x in list(bpy.data.texts): bpy.data.texts.remove(x)
bpy.context.scene.render.filepath = '//'
raw, work = WORK + '/raw.blend', WORK + '/' + NAME + '.blend'
# only the person, no windows or settings: those carry the user's folders
bpy.data.libraries.write(raw, {col_}, path_remap='NONE', fake_user=True, compress=False)
low = open(raw, 'rb').read().lower(); me_ = os.path.basename(os.path.expanduser('~')).lower().encode()
hits = [low[max(0, k - 60):k + 60] for w_ in (me_, b'users\\\\') for k in [low.find(w_)] if k >= 0 and b'public' not in low[k:k + 20]]; print('PRIVACY', 'clean' if not hits else hits)
assert not hits, 'personal path inside the file'
bpy.data.libraries.write(work, {col_}, path_remap='NONE', fake_user=True, compress=True); os.remove(raw)
import shutil; shutil.copyfile(work, out)
print('MADE', out.split('3D-leg')[-1], '%.1f MB' % (os.path.getsize(out) / 1e6), [(o.name, o.type, len(o.data.vertices) if o.type == 'MESH' else '') for o in col_.objects])
print('KEYS', len(body.data.shape_keys.key_blocks), 'IMAGES', [(i.name, tuple(i.size), i.packed_file is not None) for i in bpy.data.images])
