"""3D-leg, penicillin, first half of the opening (frames 0-86): Ramesh is already pricked by a rose thorn in frame 0, pulls his hand back,
looks at the small cut; the camera dives to the finger and rolls until it lies like the hand on the hospital bed (hand.py takes over).
    blender -b --factory-startup -P garden.py -- build | render 0,20,60 50 32 <outdir>          Units: metres, he faces -Y."""
import math, os, random, sys, time
import bpy
from mathutils import Matrix, Quaternion, Vector, noise
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.read_factory_settings(use_empty=True)
from person import *

ARGS = sys.argv[sys.argv.index('--') + 1:]; R = random.Random(4); sc = bpy.context.scene; A, B = 0, 86; sc.render.fps = 30; T0 = time.time()


def ss(a, b, x): x = max(0, min(1, (x - a) / (b - a))); return x * x * x * (x * (6 * x - 15) + 10)


def rgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return (*[x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c], 1)


def mat(name, c0, c1=None, scale=5, rough=.6, stretch=None, bump=0, **kw):
    """Two colours mixed by noise, optional bump."""
    m = bpy.data.materials.new(name); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; b.inputs['Roughness'].default_value = rough; b.inputs['Base Color'].default_value = rgb(c0)
    for k, v in kw.items(): b.inputs[k.replace('_', ' ')].default_value = v
    if c1:
        tc, n, r = N.new('ShaderNodeTexCoord'), N.new('ShaderNodeTexNoise'), N.new('ShaderNodeValToRGB'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 6; src = tc.outputs['Object']
        if stretch: mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = stretch; L.new(src, mp.inputs[0]); src = mp.outputs[0]
        L.new(src, n.inputs['Vector']); r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = .33, .67; r.color_ramp.elements[0].color, r.color_ramp.elements[1].color = rgb(c0), rgb(c1); L.new(n.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color'])
        if bump: q = N.new('ShaderNodeBump'); q.inputs['Distance'].default_value = bump; L.new(n.outputs[0], q.inputs['Height']); L.new(q.outputs[0], b.inputs['Normal'])
    return m


def mesh(name, vs, fs, m, smooth=True, mi=None):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in vs], [], fs)
    for x in (m if isinstance(m, list) else [m]): me.materials.append(x)
    me.polygons.foreach_set('use_smooth', [smooth] * len(me.polygons))
    if mi: me.polygons.foreach_set('material_index', mi)
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); return o


def spline(P, n):
    P = [Vector(p) for p in P]; P = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]; out = []
    for i in range(1, len(P) - 2):
        a, b, c, d = P[i - 1:i + 3]
        for k in range(n): t = k / n; out.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return out + [P[-2]]


class Bag:
    """Collects many small shapes into one mesh."""
    def __init__(s): s.v, s.f, s.m = [], [], []
    def add(s, vs, fs, m=0): k = len(s.v); s.v += vs; s.f += [tuple(i + k for i in f) for f in fs]; s.m += [m] * len(fs)
    def tube(s, path, r0, r1, seg=8, m=0):
        vs, fs = [], []
        for i, p in enumerate(path):
            t = (path[min(i + 1, len(path) - 1)] - path[max(0, i - 1)]).normalized(); n = t.cross(Vector((.3, .2, 1))).normalized(); q = n.cross(t); r = r0 + (r1 - r0) * i / (len(path) - 1)
            vs += [p + (n * math.cos(k / seg * math.tau) + q * math.sin(k / seg * math.tau)) * r for k in range(seg)]
        for i in range(len(path) - 1): fs += [(i * seg + k, i * seg + (k + 1) % seg, (i + 1) * seg + (k + 1) % seg, (i + 1) * seg + k) for k in range(seg)]
        s.add(vs, fs, m)
    def thorn(s, p, d, up, ln=.011, m=1):
        d = d.normalized(); up = up.normalized(); a = d.cross(up).normalized(); w = ln * .42; tip = p + d * ln - up * ln * .35
        s.add([p + up * w, p + a * w * .45, p - up * w, p - a * w * .45, tip], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], m)
    def leaf(s, p, d, n, ln, m=2):
        d = d.normalized(); a = d.cross(n).normalized(); n = a.cross(d); vs, fs, K = [], [], 7
        for i in range(K + 1):
            t = i / K; w = ln * .33 * math.sin(math.pi * min(1, t * .93 + .06)) ** .8 * (1 + .10 * (i % 2)); c = p + d * ln * t - n * ln * .22 * t * t
            vs += [c - a * w + n * w * .35, c, c + a * w + n * w * .35]
        for i in range(K): fs += [(i * 3, i * 3 + 1, i * 3 + 4, i * 3 + 3), (i * 3 + 1, i * 3 + 2, i * 3 + 5, i * 3 + 4)]
        s.add(vs, fs, m)
    def rose(s, p, axis, r, m=3):
        z = axis.normalized(); x = z.cross(Vector((.2, .9, .1))).normalized(); y = z.cross(x); L = 26
        for k in range(L):
            t = k / (L - 1); an = k * 2.399; ro = r * (.14 + .70 * t); open_ = .10 + .62 * t ** 1.7; ce = x * math.cos(an) + y * math.sin(an); si = z.cross(ce); W, H, vs, fs, g = r * (.42 + .75 * t), r * (1.05 - .25 * t), [], [], 6
            for i in range(g + 1):
                for j in range(g + 1):
                    u, v = i / g * 2 - 1, j / g; w = W * (1 - .30 * (1 - v) ** 1.2 * 1.6) * (1 - .22 * max(0, v - .6) * abs(u) * 2.5); bend = open_ * v; out = ro * (.35 + .65 * v ** .7) * (1 - .30 * u * u) + H * math.sin(bend) * .55 + (.10 * r * max(0, v - .75) * 4 * t)
                    vs.append(p + ce * out + si * u * w + z * (H * v * math.cos(bend * .75) - r * .1 * u * u * v - .16 * r * max(0, v - .78) * 4 * t))
            for i in range(g):
                for j in range(g): q = i * (g + 1) + j; fs.append((q, q + 1, q + g + 2, q + g + 1))
            s.add(vs, fs, m)


# ---------- Ramesh: poses at key times
p = Person('ramesh'); p.quiet(True); eye0 = (p.w('eye.L') + p.w('eye.R')) / 2
THORN = Vector((-.345, -.455, 1.365))                                # where the finger meets the cane


def pose(k):
    """k = 0 pricked, 1 jerked back, 2 looking at the finger."""
    p.reset()
    if k == 0:
        p.turn('spine03', (0, 0, 1), -9); p.turn('spine01', (1, 0, 0), 7)
        off = Vector((.125, .125, -.045))
        for _ in range(5):
            for n in ('upperarm01.R', 'lowerarm01.R', 'wrist.R', *[f'finger{a}-{b}.R' for a in (1, 2, 3, 4, 5) for b in (1, 2, 3)]): p.pb[n].matrix_basis = Matrix()
            bpy.context.view_layer.update(); p.reach('R', THORN + off, (-.75, .35, -1)); p.hand('R', (-.80, -.62, .20), (.35, -.45, -.80)); p.curl('R', (12, 34, 38, 40), 14)
            at = p.w('finger2-2.R').lerp(p.w('finger2-3.R', True), .5); off += (THORN + Vector((.012, .004, 0)) - at)
        p.turn('neck01', (0, 0, 1), -10); p.turn('head', (0, 0, 1), -16); p.turn('head', (1, 0, 0), 15); p.turn('head', (0, 1, 0), 7)
    elif k == 1:
        p.turn('spine03', (0, 0, 1), 8); p.turn('spine01', (1, 0, 0), -5)
        p.reach('R', (-.235, -.30, 1.335), (-.9, .4, -1)); p.hand('R', (-.42, -.30, .85), (.25, .97, .05)); p.curl('R', (10, 40, 46, 50), 18)
        p.turn('head', (0, 0, 1), -20); p.turn('head', (1, 0, 0), 3); p.turn('head', (0, 1, 0), -6)
    else:
        p.turn('spine01', (1, 0, 0), 3)
        p.reach('R', (-.150, -.335, 1.325), (-.9, .3, -1)); p.hand('R', (-.50, -.05, .86), (.10, .99, .05)); p.curl('R', (3, 34, 42, 48), 14)
        p.turn('neck01', (1, 0, 0), 7); p.turn('head', (0, 0, 1), -13); p.turn('head', (1, 0, 0), 13); p.turn('head', (0, 1, 0), 4)
    p.reach('L', (.30, -.16, 1.02) if k != 1 else (.36, -.22, 1.10), (.5, 1, -.2)); p.curl('L', (22, 26, 30, 32), 10)
    p.gaze((p.w('finger2-3.R')))


grab = {}
for k in (0, 1, 2):
    pose(k); grab[k] = {n: p.pb[n].rotation_quaternion.copy() for n in p.touched}
def put(f, a, b, w):
    p.reset()
    for n in set(grab[a]) | set(grab[b]):
        q0, q1 = grab[a].get(n, Quaternion()), grab[b].get(n, Quaternion()); p.pb[n].rotation_quaternion = q0.slerp(q1, w)
    bpy.context.view_layer.update()
bones = sorted(set().union(*[set(g) for g in grab.values()])); TIP = {}
for f in range(A, B + 1):
    t = f / 30
    if t < .47: put(f, 0, 1, ss(.10, .47, t))
    else: put(f, 1, 2, ss(.52, 1.25, t))
    j = math.sin(t * 9) * .4 + math.sin(t * 5.1) * .5
    p.turn('head', (1, 0, 0), j * .5); p.turn('wrist.R', (0, 1, 0), j * .25)
    p.key(f, bones); d_, tl = p.w('finger2-2.R'), p.w('finger2-3.R', True); TIP[f] = (d_.lerp(tl, .5), (tl - d_).normalized(), (p.w('finger5-1.R') - p.w('finger2-1.R')).normalized())
WORRY = {'browInnerUp': 1.5, 'browDown': .25, 'mouthFrown': .5, 'mouthPress': .3, 'eyeSquint': .2, 'eyeBlink': .22}
OUCH = {**PAIN, 'jawOpen': .34}
for f, fc in ((0, PAIN), (4, OUCH), (14, OUCH), (26, {**WORRY, 'jawOpen': .12}), (40, WORRY), (47, {**WORRY, 'eyeBlink': 1.0}), (51, WORRY), (86, WORRY)): p.face(fc, f)
cut = p.obs['cut']; p.quiet(False)


# ---------- rose bush: the cane he holds runs through his grip, thorn at the finger
bark, thorn, leafm, petal = mat('cane', '#4c5a26', '#7c5a34', 40, .55, bump=.0015), mat('thorn', '#8a4a2c', rough=.4), mat('leaf', '#1f5a1c', '#4d8f2c', 9, .42, Subsurface_Weight=.08, Subsurface_Scale=.01), mat('petal', '#a30014', '#e0162c', 30, .5, Subsurface_Weight=.15, Subsurface_Scale=.01, Sheen_Weight=.4)
g = Bag(); root = Vector((-.62, -.62, 0))
def cane(P, r=.0075, leaves=9, rose=.05, thorns=16, clear=None):
    path = spline(P, 14); g.tube(path, r, r * .55); N = len(path)
    for i in range(thorns):
        q = path[int((i + .5) / thorns * (N - 2)) + 1]; d = Vector([R.gauss(0, 1) for _ in range(3)]); tg = (path[min(N - 1, path.index(q) + 1)] - q).normalized(); d = (d - tg * d.dot(tg)).normalized(); g.thorn(q + d * r * .8, d, tg)
    for i in range(leaves):
        k = int(R.uniform(.22, .97) * (N - 2)); q = path[k]
        if clear and (q - clear).length < .13: continue
        d = Vector((R.gauss(0, 1), R.gauss(0, 1), R.uniform(-.1, .8))).normalized(); st = [q, q + d * .03, q + d * .07 + Vector((0, 0, -.006))]; g.tube(st, .0016, .0011, 5)
        for a in (-1, 0, 1):
            dd = (Quaternion((0, 0, 1), a * .95) @ d); g.leaf(st[2] - d * (.02 if a else 0), dd, Vector((R.gauss(0, .25), R.gauss(0, .25), 1)).normalized(), R.uniform(.045, .07))
    if rose: g.rose(path[-1], (path[-1] - path[-4]).normalized() + Vector((0, -.35, .35)), rose)
cane([root, (-.60, -.60, .5), (-.50, -.54, 1.0), THORN + Vector((-.045, -.02, -.16)), THORN + Vector((0, -.004, -.006)), THORN + Vector((.03, .0, .17)), THORN + Vector((.02, -.03, .30))], .0075, 16, .052, 20, THORN)
g.thorn(THORN + Vector((.006, .006, .0)), Vector((.75, .6, .15)), Vector((.1, 0, 1)), .014)
held = mesh('held', g.v, g.f, [bark, thorn, leafm, petal], mi=g.m); g = Bag(); held.rotation_mode = 'QUATERNION'      # springs away when he lets go
for f in range(A, B + 1):
    t = max(0, f / 30 - .36); q = Quaternion((.25, 1, 0), math.radians(-13 * (1 - math.exp(-4.2 * t) * (math.cos(8 * t) + .5 * math.sin(8 * t))))); held.rotation_quaternion = q; held.location = root - q @ root
    held.keyframe_insert('rotation_quaternion', frame=f); held.keyframe_insert('location', frame=f)
for i in range(26):
    a = R.uniform(0, math.tau); s_ = R.uniform(.15, .55); h = R.uniform(.7, 1.5); top = root + Vector((math.cos(a) * s_ - .12, math.sin(a) * s_ * .8 - .02, h))
    if top.x > -.40 and top.z > 1.05: top.x -= .3
    if -.75 < top.y < -.25 and top.z > 1.25 and top.x > -.6: top.z -= .3
    cane([root + Vector((R.gauss(0, .08), R.gauss(0, .08), 0)), root.lerp(top, .4) + Vector((0, 0, h * .18)), root.lerp(top, .75) + Vector((0, 0, h * .12)), top], R.uniform(.005, .008), 13, R.choice((.045, .05, .055, 0)), 9)
for bx, by in ((-1.7, 1.6), (-2.6, .8), (1.5, 2.2), (2.4, 1.5), (.6, 2.9), (-.5, 2.6)):                              # more bushes behind him
    r2 = Vector((bx, by, 0))
    for i in range(12):
        a = R.uniform(0, math.tau); top = r2 + Vector((math.cos(a) * .4, math.sin(a) * .4, R.uniform(.5, 1.05))); cane([r2, r2.lerp(top, .5) + Vector((0, 0, .15)), top], .007, 13, R.choice((.06, .055, 0)), 0)
mesh('roses', g.v, g.f, [bark, thorn, leafm, petal], mi=g.m)

# ---------- blood: a drop swells on the cut and falls
blood = mat('blood', '#8f0205', rough=.06, Coat_Weight=1.0)
def ball(name, seg=24):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=1); o = bpy.context.object; o.name = name; o.data.materials.append(blood); bpy.ops.object.shade_smooth(); return o
bead, drops = ball('bead'), [ball(f'drop{i}', 16) for i in range(3)]; dg = bpy.context.evaluated_depsgraph_get(); DORS = {}
for f in range(A, B + 1):
    sc.frame_set(f); ev = cut.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = ev.to_mesh(); q = ev.matrix_world @ me.vertices[len(me.vertices) // 2].co; n = (ev.matrix_world.to_3x3() @ me.vertices[len(me.vertices) // 2].normal).normalized(); ev.to_mesh_clear()
    if n.dot(q - TIP[f][0]) < 0: n = -n
    DORS[f] = (q.copy(), n.copy()); t = f / 30; k = .0004 + .0021 * ss(.3, 1.9, t)
    bead.location = q + n * k * .55 + Vector((0, 0, -.0006 * ss(1, 2.2, t))); bead.scale = (k, k, k * 1.12); bead.keyframe_insert('location', frame=f); bead.keyframe_insert('scale', frame=f)
for i, (o, t1, v) in enumerate(zip(drops, (.13, .19, .26), ((.35, -.25, .5), (.15, -.45, .9), (.5, -.1, .2)))):              # thrown off by the jerk
    s0 = DORS[int(t1 * 30)][0]
    for f in range(A, B + 1):
        t = f / 30 - t1; o.location = s0 + Vector(v) * max(0, t) + Vector((0, 0, -4.9 * max(0, t) ** 2)); r_ = (.0030, .0024, .0021)[i] if t > 0 else .00001; o.scale = (r_, r_, r_ * 1.25); o.keyframe_insert('location', frame=f); o.keyframe_insert('scale', frame=f)

# ---------- lawn, path, house, hills, sky
def ground(x, y): return noise.noise(Vector((x * .5, y * .5, 0))) * .05 - .02
vs, fs, n = [], [], 120
for i in range(n + 1):
    for j in range(n + 1): x, y = (i / n - .5) * 60, -8 + j / n * 60; vs.append((x, y, ground(x, y) if abs(x) < 12 and y < 14 else 0))
fs = [(i * (n + 1) + j, (i + 1) * (n + 1) + j, (i + 1) * (n + 1) + j + 1, i * (n + 1) + j + 1) for i in range(n) for j in range(n)]
mesh('lawn', vs, fs, mat('lawn', '#4d7d1c', '#93b83a', 2.2, .95, bump=.02))
g = Bag()
for i in range(52000):
    x, y = R.gauss(0, 2.6), -1.6 + abs(R.gauss(0, 4.4)); h = R.uniform(.04, .11); a = R.uniform(0, math.tau); w = R.uniform(.0025, .005); ln = Vector((R.gauss(0, .4), R.gauss(0, .4), 1)).normalized(); b0 = Vector((x, y, ground(x, y))); s_ = Vector((math.cos(a), math.sin(a), 0)) * w; md = b0 + ln * h * .55; tp = b0 + ln * h + Vector((ln.x, ln.y, 0)) * h * .5
    g.add([b0 - s_, b0 + s_, md + s_ * .7, md - s_ * .7, tp], [(0, 1, 2, 3), (3, 2, 4)], i % 2)
mesh('grass', g.v, g.f, [mat('g1', '#5a9a1e', '#a6cf3f', 3, .6), mat('g2', '#3f7f18', '#7fb52c', 3, .6)], mi=g.m)
def box(x0, x1, y0, y1, z0, z1, m, name='box'):
    v = [(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]; return mesh(name, v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m, False)
wall, trim, door, glass, tile = mat('plaster', '#e2c98c', '#f0dca8', 1.2, .9, bump=.01), mat('trim', '#f4efe2', rough=.7), mat('door', '#1f7a4a', '#2c9a5e', 6, .5, (8, 1, .6)), mat('glass', '#26343c', rough=.1), mat('tile', '#a8492c', '#cf6a42', 3, .8, (1, 6, 6), .03)
box(-6.5, 3.2, 8.4, 13, 0, 3.4, wall)
for x in (-5.2, -2.6, 1.4): box(x - .62, x + .62, 8.33, 8.42, 1.0, 2.5, trim); box(x - .5, x + .5, 8.30, 8.36, 1.1, 2.4, glass); [box(x - .5 + k * .25 - .02, x - .5 + k * .25 + .02, 8.26, 8.31, 1.1, 2.4, door) for k in range(5)]
box(-1.3, .1, 8.33, 8.42, 0, 2.5, trim); box(-1.15, -.05, 8.28, 8.36, 0, 2.35, door)
mesh('roof', [(-7.1, 7.6, 3.25), (3.8, 7.6, 3.25), (3.8, 10.7, 4.9), (-7.1, 10.7, 4.9), (-7.1, 7.6, 3.4), (3.8, 7.6, 3.4)], [(4, 5, 2, 3), (0, 1, 5, 4)], tile, False)
g = Bag(); up_ = Vector((0, 3.1, 1.5)).normalized(); no_ = Vector((0, -1.5, 3.1)).normalized()      # rows of clay tiles
for c in range(46):
    for r_ in range(13):
        o_ = Vector((-7.0 + c * .235, 7.6, 3.4)) + up_ * (r_ * .262) + Vector((R.gauss(0, .008), 0, 0)); vs = []
        for a_, l_, z_ in ((0, 0, .035), (1, .30, .0)): vs += [o_ + up_ * l_ + Vector((math.cos(k_ / 6 * math.pi) * .118, 0, 0)) + no_ * (math.sin(k_ / 6 * math.pi) * .075 + z_) for k_ in range(7)]
        g.add(vs, [(k_, k_ + 7, k_ + 8, k_ + 1) for k_ in range(6)], 0 if R.random() < .7 else 1)
mesh('tiles', g.v, g.f, [tile, mat('tile2', '#8f3c24', '#b9583a', 3, .85)], mi=g.m)
vs, fs = [], []
for i in range(121):
    x = -60 + i; h = 2.2 + 3.2 * (noise.noise(Vector((x * .07, 1, 0))) + .5) + noise.noise(Vector((x * .3, 5, 0))) * .7; vs += [(x, 55, -1), (x, 55, max(.8, h))]
fs = [(i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1) for i in range(120)]; mesh('hills', vs, fs, mat('hills', '#8fb6b0', '#a9c9bf', .3, 1.0))
bark2, crown = mat('trunk', '#6b4a30', '#8a6444', 6, .9), mat('crown', '#2f7a26', '#66a83a', 3, .7)
for tx, ty, h in ((4.8, 9.5, 5.2), (-8.4, 11, 5.8), (7.6, 13, 6.2)):
    g = Bag(); g.tube(spline([(tx, ty, 0), (tx + .15, ty, h * .3), (tx, ty, h * .62)], 6), .17, .08, 10, 0)
    for i in range(2600): d = Vector([R.gauss(0, 1) for _ in range(3)]).normalized(); c = Vector((tx, ty, h * .74)) + Vector((d.x * 1.5, d.y * 1.5, d.z * 1.25)) * R.uniform(.55, 1.05) * (1 + .3 * noise.noise(d * 2.2)); g.leaf(c, d + Vector((0, 0, -.3)), Vector((R.gauss(0, .5), R.gauss(0, .5), 1)).normalized(), .24, 1)
    mesh('tree', g.v, g.f, [bark2, crown], mi=g.m)
w = bpy.data.worlds.new('sky'); sc.world = w; w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links; tc, sp, rp = N.new('ShaderNodeTexCoord'), N.new('ShaderNodeSeparateXYZ'), N.new('ShaderNodeValToRGB')
L.new(tc.outputs['Generated'], sp.inputs[0]); L.new(sp.outputs[2], rp.inputs[0]); e = rp.color_ramp.elements; e[0].position, e[0].color, e[1].position, e[1].color = 0, rgb('#dff3ff'), .32, rgb('#2bb4f7'); x = e.new(.10); x.color = rgb('#8ed8fb'); L.new(rp.outputs[0], N['Background'].inputs[0]); N['Background'].inputs[1].default_value = .85
sun = bpy.data.lights.new('sun', 'SUN'); so = bpy.data.objects.new('sun', sun); sc.collection.objects.link(so); sun.energy = 4.0; sun.angle = math.radians(1.2); sun.color = (1, .94, .82); so.rotation_euler = Vector((-.55, .85, -.90)).to_track_quat('-Z', 'Y').to_euler()

# ---------- camera: his face and hand -> dive to the cut -> roll until the finger points left like on the bed
cam = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co; cam.sensor_fit = 'VERTICAL'; cam.angle = math.radians(40); cam.clip_start = .01; cam.clip_end = 300; cam.dof.use_dof = True
fill = bpy.data.lights.new('fill', 'AREA'); fo = bpy.data.objects.new('fill', fill); sc.collection.objects.link(fo); fill.color = (.95, .97, 1); fo.visible_camera = False
look0, look1 = Vector((-.175, -.24, 1.50)), Vector((-.085, -.22, 1.525))
for f in range(A, B + 1):
    t = f / 30; q, n = DORS[f]; axis, across = TIP[f][1], TIP[f][2]
    k = ss(1.12, 1.92, t); wide = .52 - .05 * min(1, t / 1.1); close = .082 - .008 * max(0, min(1, (t - 1.9) / .9)); wd = math.exp(math.log(wide) * (1 - k) + math.log(close) * k); kk = (wide - wd) / (wide - close)
    lk = look0.lerp(look1, ss(.1, .9, t)).lerp(q, kk) if k < 1 else q
    d0 = Vector((math.sin(math.radians(-7 + 9 * t)), -1, .04)).normalized(); d1 = (n + Vector((0, 0, .12)) - axis * .05).normalized(); d = d0.lerp(d1, ss(1.12, 1.92, t)).normalized(); dist = wd * 16 / 9 / 2 / math.tan(math.radians(20)); pos = lk + d * dist
    fw = -d; up0 = Vector((0, 0, 1)); want = -(across - fw * across.dot(fw)).normalized(); want = want if want.dot(axis.cross(fw)) * 0 == 0 else want
    left = (axis - fw * axis.dot(fw)).normalized(); up1 = left.cross(fw) * -1                                             # finger tip to the left of the picture
    r_ = ss(1.25, 2.05, t); u0 = (up0 - fw * up0.dot(fw)).normalized(); an = math.atan2(u0.cross(up1).dot(fw), u0.dot(up1)); up = Quaternion(fw, an * r_) @ u0; rt = fw.cross(up).normalized()
    M = Matrix((rt, up, -fw)).transposed().to_quaternion(); co.rotation_mode = 'QUATERNION'
    if f > A and M.dot(prev) < 0: M = -M
    prev = M.copy(); pos = pos - up * wd * 16 / 9 * (.105 + .06 * k); co.location = pos; co.rotation_quaternion = M; co.keyframe_insert('location', frame=f); co.keyframe_insert('rotation_quaternion', frame=f)
    cam.dof.focus_distance = dist; cam.dof.aperture_fstop = 5.6 - 3.4 * k; cam.dof.keyframe_insert('focus_distance', frame=f); cam.dof.keyframe_insert('aperture_fstop', frame=f)
    fo.location = pos + rt * dist * .35 + up * dist * .2; fo.rotation_mode = 'QUATERNION'; fo.rotation_quaternion = M; fill.size = dist * .5; fill.energy = (5.5 + 13 * k) * dist * dist
    for z in ('location', 'rotation_quaternion'): fo.keyframe_insert(z, frame=f)
    fill.keyframe_insert('size', frame=f); fill.keyframe_insert('energy', frame=f)
    if f in (0, 30, 60, 80): print('BUILD cam', f, 'width %.3f' % wd, 'roll %.0f' % math.degrees(an), 'finger', tuple(round(v, 2) for v in axis), 'cut', tuple(round(v, 3) for v in q), 'facing', tuple(round(v, 2) for v in n))
print(f'BUILD {len(sc.objects)} objects, {sum(len(o.data.vertices) for o in sc.objects if o.type == "MESH")} points, {time.time() - T0:.1f}s', flush=True)
frames(ARGS)
