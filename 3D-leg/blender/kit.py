"""Shared toolkit of the 3D scenes: materials, shapes, glass ware, camera path, light, rendering. Import first; it empties the file.
A scene file:  from kit import *;  init(first, last);  build things;  camera(KEYS);  done()"""
import math, os, random, sys, time
import bpy, bmesh
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.read_factory_settings(use_empty=True)
from mathutils import Matrix, Quaternion, Vector, noise
import person
from person import *
HERE = os.path.dirname(os.path.abspath(__file__)); LAB = os.path.join(HERE, '..', 'labels'); PH = os.path.join(HERE, '..', '..', 'code', 'public', 'polyhaven')
ARGS = sys.argv[sys.argv.index('--') + 1:]; R = random.Random(4); T0 = time.time(); X = {}
V = Vector


def init(a, b): X['a'], X['b'] = a, b; sc.frame_start, sc.frame_end = a, b; sc.render.fps = 30
def frames_(pad=1):
    """Only the frames this machine renders and their neighbours (motion blur); a build check samples the scene."""
    if 'fr' not in X:
        X['fr'] = sorted({math.floor(f) + d for f in map(float, ARGS[1].split(',')) if X['a'] <= f <= X['b'] for d in ((-1, 0, 1, 2)[:3 + (f % 1 > 0)] if ARGS[0] == 'render' else (0,))}) if ARGS[0] in ('render', 'track') else sorted({X['a'], X['b'], *range(X['a'], X['b'], 24)})
    return X['fr']
def ss(a, b, x): x = max(0, min(1, (x - a) / (b - a))); return x * x * x * (x * (6 * x - 15) + 10)
def cl(x, a=0, b=1): return max(a, min(b, x))
def lerp(a, b, k): return a + (b - a) * k
def pop(t, t0, d=.35): u = cl((t - t0) / d); return 0 if u <= 0 else 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2      # grows with a small overshoot


def rgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return (*[x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c], 1)


# ---------- materials
class E:
    nt = None
    def __init__(s, o): s.o = o
    @staticmethod
    def op(kind, *a, clamp=False):
        n = E.nt.nodes.new('ShaderNodeMath'); n.operation = kind; n.use_clamp = clamp
        for i, x in enumerate(a):
            if isinstance(x, E): E.nt.links.new(x.o, n.inputs[i])
            else: n.inputs[i].default_value = x
        return E(n.outputs[0])
    def __add__(s, b): return E.op('ADD', s, b)
    __radd__ = __add__
    def __sub__(s, b): return E.op('SUBTRACT', s, b)
    def __rsub__(s, b): return E.op('SUBTRACT', b, s)
    def __mul__(s, b): return E.op('MULTIPLY', s, b)
    __rmul__ = __mul__
    def __truediv__(s, b): return E.op('DIVIDE', s, b)
    def step(s, a, b):
        n = E.nt.nodes.new('ShaderNodeMapRange'); n.interpolation_type = 'SMOOTHSTEP'; E.nt.links.new(s.o, n.inputs[0])
        for i, x in ((1, a), (2, b)):
            if isinstance(x, E): E.nt.links.new(x.o, n.inputs[i])
            else: n.inputs[i].default_value = x
        return E(n.outputs[0])


def value(fn, pad=1):
    n = E.nt.nodes.new('ShaderNodeValue')
    for f in frames_(pad): n.outputs[0].default_value = fn(f / 30); n.outputs[0].keyframe_insert('default_value', frame=f)
    return E(n.outputs[0])


def noise_tex(scale, detail=5, stretch=None):
    N, L = E.nt.nodes, E.nt.links; n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail; tc = N.new('ShaderNodeTexCoord'); src = tc.outputs['Object']
    if stretch: mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = stretch; L.new(src, mp.inputs[0]); src = mp.outputs[0]
    L.new(src, n.inputs['Vector']); return E(n.outputs[0])


def xyz():
    N, L = E.nt.nodes, E.nt.links; tc, sp = N.new('ShaderNodeTexCoord'), N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sp.inputs[0]); return [E(o) for o in sp.outputs]


def mixc(f, a, b):
    n = E.nt.nodes.new('ShaderNodeMix'); n.data_type = 'RGBA'; E.nt.links.new(f.o, n.inputs[0])
    for i, x in ((6, a), (7, b)):
        if isinstance(x, str): n.inputs[i].default_value = rgb(x)
        else: E.nt.links.new(x, n.inputs[i])
    return n.outputs[2]


def raw(name, **kw):
    m = bpy.data.materials.new(name); m.use_nodes = True; E.nt = m.node_tree; b = m.node_tree.nodes['Principled BSDF']
    for k, v in kw.items(): b.inputs[k.replace('_', ' ')].default_value = v
    return m, b


def bump(b, h, dist): n = E.nt.nodes.new('ShaderNodeBump'); n.inputs['Distance'].default_value = dist; E.nt.links.new(h.o, n.inputs['Height']); E.nt.links.new(n.outputs[0], b.inputs['Normal'])


def mat(name, c0, c1=None, scale=5, rough=.6, stretch=None, bmp=0, glow=0, **kw):
    m, b = raw(name, Roughness=rough, **kw); b.inputs['Base Color'].default_value = rgb(c0)
    if glow: b.inputs['Emission Color'].default_value = rgb(c0); b.inputs['Emission Strength'].default_value = glow
    if c1:
        n = noise_tex(scale, 6, stretch); c = mixc(n.step(.33, .67), c0, c1); E.nt.links.new(c, b.inputs['Base Color'])
        if glow: E.nt.links.new(c, b.inputs['Emission Color'])
        if bmp: bump(b, n, bmp)
    return m


def photo(name, tex, size=1.0, rough=.75, tint=None, depth=.004, gain=1.75):
    """Real surface (Poly Haven, already in the project), projected in metres on every side."""
    gain *= {'weathered_planks': 1.7, 'blue_plaster_weathered': 1.35, 'rough_plaster_brick_02': 1.4, 'yellow_plaster': 1.4}.get(tex, 1)
    m, b = raw(name, Roughness=rough); N, L = m.node_tree.nodes, m.node_tree.links; tc, mp = N.new('ShaderNodeTexCoord'), N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1 / size,) * 3; L.new(tc.outputs['Object'], mp.inputs[0]); outs = []
    for k in ('diff', 'nor'):
        t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(PH, 'tex', f'{tex}_{k}.jpg'), check_existing=True); t.projection = 'BOX'; t.projection_blend = .2; L.new(mp.outputs[0], t.inputs[0]); outs.append(t)
        if k == 'nor': t.image.colorspace_settings.name = 'Non-Color'
    hs = N.new('ShaderNodeHueSaturation'); hs.inputs['Value'].default_value = gain; hs.inputs['Saturation'].default_value = .95; L.new(outs[0].outputs[0], hs.inputs['Color']); c = hs.outputs[0]
    if tint: x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; L.new(c, x.inputs[6]); x.inputs[7].default_value = rgb(tint); c = x.outputs[2]
    L.new(c, b.inputs['Base Color']); g = N.new('ShaderNodeRGBToBW'); L.new(outs[0].outputs[0], g.inputs[0]); bump(b, E(g.outputs[0]), depth); return m


def glass(name='glass', tint='#e8f6f4', alpha=.16):
    """Thin glass that renders fast and clean: mostly clear, strong at the edges, sharp highlights."""
    m, b = raw(name, Roughness=.03, Coat_Weight=1.0); b.inputs['Base Color'].default_value = rgb(tint); b.inputs['Specular IOR Level'].default_value = .9
    lw = E.nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .35; a = E.op('ADD', E(lw.outputs[1]) * .75, alpha, clamp=True); E.nt.links.new(a.o, b.inputs['Alpha']); return m


def picture(name, file, rough=.6):
    m, b = raw(name, Roughness=rough); t = E.nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(LAB, file if '.' in file else file + '.png')); t.extension = 'EXTEND'; E.nt.links.new(t.outputs[0], b.inputs['Base Color']); return m


# ---------- shapes
def link(o): sc.collection.objects.link(o); return o
def mesh(name, vs, fs, m, smooth=True, mi=None, uv=None):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in vs], [], fs)
    for x in (m if isinstance(m, list) else [m]): me.materials.append(x)
    me.polygons.foreach_set('use_smooth', [smooth] * len(me.polygons))
    if mi: me.polygons.foreach_set('material_index', mi)
    if uv: l = me.uv_layers.new(name='uv'); l.data.foreach_set('uv', [c for p in me.polygons for i in p.vertices for c in uv[i]])
    return link(bpy.data.objects.new(name, me))


def copy(o, loc=(0, 0, 0), rot=(0, 0, 0), scale=1):
    n = link(bpy.data.objects.new(o.name, o.data)); n.location = loc; n.rotation_euler = rot; n.scale = (scale,) * 3 if not hasattr(scale, '__len__') else scale; return n


def spline(P, n):
    P = [V(p) for p in P]; P = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]; out = []
    for i in range(1, len(P) - 2):
        a, b, c, d = P[i - 1:i + 3]
        for k in range(n): t = k / n; out.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return out + [P[-2]]


class Bag:
    def __init__(s): s.v, s.f, s.m = [], [], []
    def add(s, vs, fs, m=0): k = len(s.v); s.v += vs; s.f += [tuple(i + k for i in f) for f in fs]; s.m += [m] * len(fs)
    def tube(s, path, r0, r1=None, seg=8, m=0, caps=True):
        r1 = r0 if r1 is None else r1; vs, fs = [], []
        for i, p in enumerate(path):
            t = (path[min(i + 1, len(path) - 1)] - path[max(0, i - 1)]).normalized(); n = t.cross(V((.31, .2, .93))).normalized(); q = n.cross(t); r = r0 + (r1 - r0) * i / (len(path) - 1)
            vs += [p + (n * math.cos(k / seg * math.tau) + q * math.sin(k / seg * math.tau)) * r for k in range(seg)]
        for i in range(len(path) - 1): fs += [(i * seg + k, i * seg + (k + 1) % seg, (i + 1) * seg + (k + 1) % seg, (i + 1) * seg + k) for k in range(seg)]
        if caps: fs += [tuple(range(seg))[::-1], tuple(range(len(vs) - seg, len(vs)))]
        s.add(vs, fs, m)
    def ball(s, c, r, m=0, seg=10, wob=0, sq=(1, 1, 1)):
        vs, fs, h = [], [], seg // 2 + 1; c = V(c)
        for i in range(h + 1):
            for k in range(seg):
                a, b = i / h * math.pi, k / seg * math.tau; d = V((math.sin(a) * math.cos(b), math.sin(a) * math.sin(b), math.cos(a))); rr = r * (1 + (wob * noise.noise(d * 2.3 + c * 31) if wob else 0)); vs.append(c + V((d.x * sq[0], d.y * sq[1], d.z * sq[2])) * rr)
        for i in range(h): fs += [(i * seg + k, (i + 1) * seg + k, (i + 1) * seg + (k + 1) % seg, i * seg + (k + 1) % seg) for k in range(seg)]
        s.add(vs, fs, m)
    def box(s, a, b, m=0, bev=0):
        (x0, y0, z0), (x1, y1, z1) = a, b; s.add([V((x, y, z)) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m)
    def leaf(s, p, d, n, ln, m=0, w=.33):
        d = d.normalized(); a = d.cross(n).normalized(); n = a.cross(d); vs, fs, K = [], [], 5
        for i in range(K + 1): t = i / K; ww = ln * w * math.sin(math.pi * min(1, t * .93 + .06)) ** .8; c = p + d * ln * t - n * ln * .22 * t * t; vs += [c - a * ww + n * ww * .35, c, c + a * ww + n * ww * .35]
        for i in range(K): fs += [(i * 3, i * 3 + 1, i * 3 + 4, i * 3 + 3), (i * 3 + 1, i * 3 + 2, i * 3 + 5, i * 3 + 4)]
        s.add(vs, fs, m)
    def make(s, name, mats, smooth=True): return mesh(name, s.v, s.f, mats, smooth, s.m)


def box(a, b, m, bev=.004, name='box'):
    g = Bag(); g.box(a, b); o = g.make(name, m, False)
    if bev: md = o.modifiers.new('b', 'BEVEL'); md.width = bev; md.segments = 2; md.limit_method = 'ANGLE'
    return o


def lathe(prof, m, name='lathe', seg=56, smooth=True, loc=(0, 0, 0), uv=False):
    """Turn a profile [(radius, height), ...] round the Z axis."""
    vs = [V((math.cos(k / seg * math.tau) * r, math.sin(k / seg * math.tau) * r, z)) for r, z in prof for k in range(seg + 1)]; w = seg + 1
    fs = [(i * w + k, i * w + k + 1, (i + 1) * w + k + 1, (i + 1) * w + k) for i in range(len(prof) - 1) for k in range(seg)]
    o = mesh(name, vs, fs, m, smooth); o.location = loc; bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o


def label(file, r, z, h, w, m=None, face=-90, name='label', n=20):
    """Curved paper label on a round bottle: w = width along the curve, face = direction in degrees."""
    a0 = math.radians(face); da = w / r; vs, fs, uv = [], [], []
    for i in range(n + 1):
        a = a0 - da / 2 + da * i / n
        for j in (0, 1): vs.append((math.cos(a) * r, math.sin(a) * r, z + h * (j - .5))); uv.append((i / n, j))
    fs = [(i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1) for i in range(n)]; return mesh(name, vs, fs, m or picture('lab_' + file, file), True, uv=uv)


def parent(kids, loc=(0, 0, 0), rot=(0, 0, 0), scale=1):
    e = link(bpy.data.objects.new('grp', None)); e.location = loc; e.rotation_euler = rot; e.scale = (scale,) * 3
    for k in kids: k.parent = e
    return e


def bottle(file, r=.03, h=.085, fill=1.0, liquid='#f0d890', cap='#b3141c', glow=0, lw=1.9, shut=None):
    """Medicine bottle: glass, liquid, cap, label. fill may be a function of t. shut(t): when the cap is on (a bottle that is being filled stands open). Returns the group (origin at its foot)."""
    gl = lathe([(.0001, 0), (r * .93, 0), (r, r * .10), (r, h * .68), (r * .90, h * .76), (r * .48, h * .84), (r * .46, h * .96), (r * .54, h * .97), (r * .54, h)], glass(), 'bottle'); lq, b = raw('liquid', Roughness=.1); b.inputs['Base Color'].default_value = rgb(liquid); b.inputs['Emission Color'].default_value = rgb(liquid); b.inputs['Emission Strength'].default_value = glow or .08
    L_ = lathe([(.0001, .0), (r * .9, .0), (r * .93, r * .08), (r * .93, h * .64), (.0001, h * .64)], lq, 'liq'); L_.location.z = r * .05
    if callable(fill): anim(L_, lambda t: dict(scale=(1, 1, max(.004, fill(t)))))
    else: L_.scale.z = max(.004, fill)
    c = lathe([(.0001, h * 1.09), (r * .56, h * 1.09), (r * .62, h * 1.07), (r * .62, h * .95), (r * .5, h * .95)], mat('cap', cap, rough=.35), 'cap'); shut and anim(c, lambda t: dict(hide=not shut(t))); kids = [gl, L_, c]
    if file: kids.append(label(file, r * 1.015, h * .34, h * .40, r * lw))
    return parent(kids)


def anim(o, fn, pad=1):
    """Key an object every frame: fn(t) -> dict(location=, rotation_euler=, scale=, hide=)."""
    for f in frames_(pad):
        for k, v in fn(f / 30).items():
            if k == 'hide': o.hide_render = bool(v); o.keyframe_insert('hide_render', frame=f)
            else: setattr(o, k, v); o.keyframe_insert(k, frame=f)
    return o


def glow_between(m, fn):
    """Emission strength of a material follows fn(t)."""
    b = m.node_tree.nodes['Principled BSDF']; i = b.inputs['Emission Strength']
    for f in frames_(): i.default_value = fn(f / 30); i.keyframe_insert('default_value', frame=f)


def model(name, loc=(0, 0, 0), rot=0, scale=1):
    """Poly Haven model that is already in the project."""
    d = os.path.join(PH, 'models', name); f = next(os.path.join(p, x) for p, _, fs in os.walk(d) for x in fs if x.endswith(('.gltf', '.glb'))); old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f); new = [o for o in bpy.data.objects if o not in old]; g = link(bpy.data.objects.new(name, None))
    for o in new:
        if o.parent is None: o.parent = g
    g.location = loc; g.rotation_euler = (0, 0, rot); g.scale = (scale,) * 3; return g


# ---------- people
def act(p, poses, times, extra=None, bones=None, every=1):
    """poses: functions that pose the person from rest; times: [(t, pose index), ...]. Blends between them, every frame; extra(p, t) adds small life."""
    got = []; p.quiet(True)
    for fn in poses: p.reset(); fn(p); got.append({n: p.pb[n].rotation_quaternion.copy() for n in p.touched})
    names = sorted(set().union(*[set(g) for g in got])); I = Quaternion()
    for f in frames_():
        t = f / 30; p.reset(); k = max(0, sum(q[0] <= t for q in times) - 1); a = times[k]; b = times[min(k + 1, len(times) - 1)]; w = ss(a[0], b[0], t) if b[0] > a[0] else 0
        for n in names: p.pb[n].rotation_quaternion = got[a[1]].get(n, I).slerp(got[b[1]].get(n, I), w)
        bpy.context.view_layer.update()
        if extra: extra(p, t)
        p.key(f, names + [n for n in p.touched if n not in names])
    p.quiet(False); return p


def faces(p, L, blinks=()):
    for t, d in L: p.face(d, round(t * 30))
    for t in blinks:
        base = max([q for q in L if q[0] <= t], key=lambda q: q[0], default=L[0])[1]
        for dt, b in ((-.10, base), (0, {**base, 'eyeBlink': 1.0}), (.10, base)): p.face(b, round((t + dt) * 30))


def place(p, loc, rot=0, scale=1): p.rig.location = loc; p.rig.rotation_euler = (0, 0, math.radians(rot)); p.rig.scale = (scale,) * 3; p.rig.rotation_mode = 'XYZ'; p.rig.rotation_euler = (0, 0, math.radians(rot)); bpy.context.view_layer.update()


SMILE = {'mouthSmile': .75, 'cheekSquint': .45, 'jawOpen': .10, 'mouthUpperUp': .2, 'browInnerUp': .2}
JOY = {'mouthSmile': 1.0, 'cheekSquint': .7, 'jawOpen': .32, 'mouthUpperUp': .45, 'browOuterUp': .4, 'browInnerUp': .3}
THINK = {'browDown': .35, 'browInnerUp': .4, 'mouthPress': .4, 'eyeSquint': .25}
WONDER = {'browOuterUp': .8, 'browInnerUp': .7, 'eyeWide': .6, 'jawOpen': .18}
SAD = {'browInnerUp': 1.7, 'mouthFrown': .7, 'eyeBlink': .28, 'mouthPress': .2}


# ---------- camera, light, world
def camera(keys, fov=40, dof=None, lift=.10, fill=1.0, fillc=(1, .97, .93)):
    """keys: (t, look-at, picture width, height angle, side angle (0 = from -Y, + = from -X), 'hold' | 'move', roll) - the word says how the camera goes on to the NEXT key."""
    cam = bpy.data.cameras.new('cam'); o = link(bpy.data.objects.new('cam', cam)); sc.camera = o; cam.sensor_fit = 'VERTICAL'; cam.angle = math.radians(fov); S = X.get('unit', 1); cam.clip_start = .005 * S; cam.clip_end = 900 * S; cam.dof.use_dof = dof is not None
    L = bpy.data.lights.new('fill', 'AREA'); fo = link(bpy.data.objects.new('fill', L)); L.color = fillc; fo.visible_camera = False; prev = None; X['cam'] = o
    def at(t):
        i = max(0, min(len(keys) - 2, sum(k[0] <= t for k in keys) - 1)); a, b = keys[i], keys[i + 1]; k = cl((t - a[0]) / (b[0] - a[0])); k = k if a[5] == 'hold' else ss(0, 1, k); mx = lambda p, q: p + (q - p) * k
        w = math.exp(mx(math.log(a[2]), math.log(b[2]))); kk = k if a[5] == 'hold' or abs(a[2] - b[2]) < 1e-6 * S or abs(math.log(a[2] / b[2])) < .35 else (a[2] - w) / (a[2] - b[2])
        look = V(a[1]).lerp(V(b[1]), kk); el, az, ro = math.radians(mx(a[3], b[3])), math.radians(mx(a[4], b[4])), math.radians(mx(a[6] if len(a) > 6 else 0, b[6] if len(b) > 6 else 0)); D = V((-math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))); dist = w * 16 / 9 / 2 / math.tan(math.radians(fov / 2))
        up = (V((0, 0, 1)) - D * D.z); up = up.normalized() if up.length > 1e-3 else V((0, 1, 0)); up = Quaternion(-D, ro) @ up; look = look - up * w * 16 / 9 * lift; return look, look + D * dist, dist, up, D
    X['cam_at'] = at
    for f in frames_():
        look, pos, dist, up, D = at(f / 30); rt = (-D).cross(up).normalized(); q = Matrix((rt, up, D)).transposed().to_quaternion()
        if prev and q.dot(prev) < 0: q = -q
        prev = q.copy(); o.rotation_mode = fo.rotation_mode = 'QUATERNION'; o.location = pos; o.rotation_quaternion = q; fo.location = pos - rt * dist * .28 + up * dist * .24; fo.rotation_quaternion = q; L.size = dist * .4; L.energy = 6.6 * dist * dist * (fill(f / 30) if callable(fill) else fill)
        for ob in (o, fo):
            for z in ('location', 'rotation_quaternion'): ob.keyframe_insert(z, frame=f)
        L.keyframe_insert('size', frame=f); L.keyframe_insert('energy', frame=f)
        if dof is not None: cam.dof.focus_distance = dist; cam.dof.aperture_fstop = dof(f / 30) if callable(dof) else dof; cam.dof.keyframe_insert('focus_distance', frame=f); cam.dof.keyframe_insert('aperture_fstop', frame=f)
    return o


def sun(d=(.5, .7, -.9), e=3.4, c=(1, .94, .84), soft=2): l = bpy.data.lights.new('sun', 'SUN'); o = link(bpy.data.objects.new('sun', l)); l.energy = e; l.angle = math.radians(soft); l.color = c; o.rotation_euler = V(d).to_track_quat('-Z', 'Y').to_euler(); return l
def lamp(loc, e, c=(1, .85, .6), size=.1, to=None):
    l = bpy.data.lights.new('lamp', 'AREA' if to else 'POINT'); o = link(bpy.data.objects.new('lamp', l)); l.energy = e; l.color = c; o.location = loc; o.visible_camera = False
    if to: l.size = size; o.rotation_euler = (V(to) - V(loc)).to_track_quat('-Z', 'Y').to_euler()
    else: l.shadow_soft_size = size
    return l
def flat_world(c, e=.6): w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = rgb(c); b.inputs[1].default_value = e; return b
def sky(lo='#dff3ff', mid='#8ed8fb', hi='#2bb4f7', e=.85):
    w = bpy.data.worlds.new('sky'); sc.world = w; w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links; tc, sp, rp = N.new('ShaderNodeTexCoord'), N.new('ShaderNodeSeparateXYZ'), N.new('ShaderNodeValToRGB'); L.new(tc.outputs['Generated'], sp.inputs[0]); L.new(sp.outputs[2], rp.inputs[0]); q = rp.color_ramp.elements
    q[0].position, q[0].color, q[1].position, q[1].color = 0, rgb(lo), .32, rgb(hi); x = q.new(.10); x.color = rgb(mid); L.new(rp.outputs[0], N['Background'].inputs[0]); N['Background'].inputs[1].default_value = e


def lawn(cx, cy, n=26000, spread=(3, 5), hmin=.04, hmax=.11, near=-1.6):
    g = Bag()
    for i in range(n):
        x, y = cx + R.gauss(0, spread[0]), cy + near + abs(R.gauss(0, spread[1])); h = R.uniform(hmin, hmax); a = R.uniform(0, math.tau); w = R.uniform(.0025, .005); ln = V((R.gauss(0, .4), R.gauss(0, .4), 1)).normalized(); b0 = V((x, y, 0)); s_ = V((math.cos(a), math.sin(a), 0)) * w; md = b0 + ln * h * .55; tp = b0 + ln * h + V((ln.x, ln.y, 0)) * h * .5
        g.add([b0 - s_, b0 + s_, md + s_ * .7, md - s_ * .7, tp], [(0, 1, 2, 3), (3, 2, 4)], i % 2)
    return g.make('grass', [mat('g1', '#5a9a1e', '#a6cf3f', 3, .6), mat('g2', '#3f7f18', '#7fb52c', 3, .6)])


def follow(o, p, side, fn, pad=1):
    """Keep an object in a hand: fn(t, wrist, knuckles, fingertip, palm normal) -> dict for the object."""
    p.quiet(True)
    for f in frames_(pad):
        sc.frame_set(f); w, k, tip = p.w(f'wrist.{side}'), p.w(f'finger3-1.{side}'), p.w(f'finger2-3.{side}', True); ac = p.w(f'finger5-1.{side}') - p.w(f'finger2-1.{side}'); a = (k - w).normalized(); n = (ac.cross(a) if side == 'L' else a.cross(ac)).normalized()
        for key, v in fn(f / 30, w, k, tip, n).items():
            if key == 'hide': o.hide_render = bool(v); o.keyframe_insert('hide_render', frame=f)
            else: setattr(o, key, v); o.keyframe_insert(key, frame=f)
    p.quiet(False); return o


def keys(o, prop, L, interp='LINEAR'):
    """Sparse keys: [(t, value), ...]."""
    for t, v in L: setattr(o, prop, v); o.keyframe_insert(prop, frame=t * 30)


def done(probe=()):
    print(f'BUILD {os.path.basename(sys.argv[sys.argv.index("-P") + 1])} {len(sc.objects)} objects, {sum(len(o.data.vertices) for o in sc.objects if o.type == "MESH")} points, {time.time() - T0:.1f}s', flush=True); person.frames(ARGS)
