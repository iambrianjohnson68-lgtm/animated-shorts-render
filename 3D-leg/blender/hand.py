"""3D-leg, penicillin, the hospital bed (frames 66-298): Ramesh ill (voice 2.5-4.0 s), then shot "germ" (4.0-9.9 s): small cut on the finger, x-ray oval, germs get in, infection runs up the arm.
    blender -b --factory-startup -P hand.py -- build                                   (geometry only, no render)
    blender -b --factory-startup -P hand.py -- render 125,215 50 32 <outdir>
Units are centimetres. The index finger lies along +X with its tip at x = 0; the x-ray side faces the camera."""
import math, os, random, sys, time
import bpy
from mathutils import Matrix, Vector, noise

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
ARGS = sys.argv[sys.argv.index('--') + 1:]
R = random.Random(11)
TENT = os.environ.get('VARIANT') == 'tent'                          # tent.py: Suresh, the same illness
A, B = (1613, 1722) if TENT else (66, 298)
EL = math.radians(35); C, S = math.cos(EL), math.sin(EL)          # x-ray axis: 35 degrees above the sheet
CX = 2.95                                                         # middle of the oval
UV = lambda x, u, v: Vector((x, -u * C + v * S, u * S + v * C + .06))   # u = towards the camera, v = up in the picture
WOUND = Vector((11.5, 1.8, 1.2)) if TENT else UV(2.15, .42, .62)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.frame_start, sc.frame_end = A, B
sc.render.fps = 30


# ---------- small tools
def ss(a, b, x):
    x = max(0, min(1, (x - a) / (b - a))); return x * x * x * (x * (6 * x - 15) + 10)


def link(me, name, mat=None, smooth=True):
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
    if mat: me.materials.append(mat)
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    return o


def tube(pts, seg=40, step=.12, flat=1.0, caps=True, wob=0.0):
    """Closed tube through (x, y, z, r) points (Catmull-Rom), with round ends."""
    P = [Vector(p) for p in pts]; P = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]
    path = []
    for i in range(1, len(P) - 2):
        a, b, c, d = P[i - 1:i + 3]; n = max(2, int((c.xyz - b.xyz).length / step))
        for k in range(n):
            t = k / n
            path.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    path.append(P[-2])
    if caps:
        def cap(p, dirv, rev):
            out = []
            for k in range(1, 9):
                an = k / 8 * math.pi / 2 * .985; q = p.xyz + dirv * p.w * math.sin(an)
                out.append(Vector((*q, p.w * math.cos(an))))
            return out[::-1] if rev else out
        path = cap(path[0], (path[0].xyz - path[1].xyz).normalized(), True) + path + cap(path[-1], (path[-1].xyz - path[-2].xyz).normalized(), False)
    vs, fs = [], []
    for i, p in enumerate(path):
        t = (path[min(i + 1, len(path) - 1)].xyz - path[max(i - 1, 0)].xyz).normalized()
        n = t.cross(Vector((0, 0, 1))); n = n.normalized() if n.length > 1e-4 else Vector((0, 1, 0)); m = n.cross(t)
        for k in range(seg):
            an = k / seg * math.tau; r = p.w * (1 + (wob * noise.noise(Vector((p.x * .9, math.cos(an) * 1.3, math.sin(an) * 1.3))) if wob else 0))
            q = p.xyz + n * math.cos(an) * r + m * math.sin(an) * r * flat
            vs.append(q)
    for i in range(len(path) - 1):
        for k in range(seg):
            a, b = i * seg + k, i * seg + (k + 1) % seg; fs.append((a, b, b + seg, a + seg))
    fs.append(tuple(range(seg))[::-1]); fs.append(tuple(range((len(path) - 1) * seg, len(path) * seg)))
    me = bpy.data.meshes.new('t'); me.from_pydata([tuple(v) for v in vs], [], fs); return me


class E:
    """Shader maths with normal operators."""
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
    def gt(s, b): return E.op('GREATER_THAN', s, b)
    def exp(s): return E.op('POWER', math.e, s)
    def step(s, a, b):
        n = E.nt.nodes.new('ShaderNodeMapRange'); n.interpolation_type = 'SMOOTHSTEP'
        E.nt.links.new(s.o, n.inputs[0])
        for i, x in ((1, a), (2, b)):
            if isinstance(x, E): E.nt.links.new(x.o, n.inputs[i])
            else: n.inputs[i].default_value = x
        return E(n.outputs[0])


def value(name, fn):
    """A number in the shader that follows fn(frame)."""
    n = E.nt.nodes.new('ShaderNodeValue'); n.name = name
    for f in range(A - 1, B + 2):
        n.outputs[0].default_value = fn(f / 30); n.outputs[0].keyframe_insert('default_value', frame=f)
    return E(n.outputs[0])


def rgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return (*[x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c], 1)


def noise_tex(scale, detail=5, stretch=None, obj=None):
    N, L = E.nt.nodes, E.nt.links
    n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail
    tc = N.new('ShaderNodeTexCoord'); src = tc.outputs['Object']
    if stretch:
        mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = stretch; L.new(src, mp.inputs[0]); src = mp.outputs[0]
    L.new(src, n.inputs['Vector']); return E(n.outputs[0])


def mixc(f, a, b):
    n = E.nt.nodes.new('ShaderNodeMix'); n.data_type = 'RGBA'; L = E.nt.links
    L.new(f.o, n.inputs[0])
    for i, x in ((6, a), (7, b)):
        if isinstance(x, str): n.inputs[i].default_value = rgb(x)
        else: L.new(x, n.inputs[i])
    return n.outputs[2]


def material(name, **kw):
    m = bpy.data.materials.new(name); m.use_nodes = True; E.nt = m.node_tree
    b = m.node_tree.nodes['Principled BSDF']
    for k, v in kw.items(): b.inputs[k.replace('_', ' ')].default_value = v
    return m, b


def bump(b, h, dist, strength=1.0):
    n = E.nt.nodes.new('ShaderNodeBump'); n.inputs['Distance'].default_value = dist; n.inputs['Strength'].default_value = strength
    E.nt.links.new(h.o, n.inputs['Height']); E.nt.links.new(n.outputs[0], b.inputs['Normal'])


def xyz():
    N, L = E.nt.nodes, E.nt.links
    tc, sp = N.new('ShaderNodeTexCoord'), N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sp.inputs[0])
    return [E(o) for o in sp.outputs]


def oval(m, b, k):
    """Cut the x-ray oval (size k) out of this material, only on the camera side."""
    x, y, z = xyz(); z = z - .06; u, v = z * S - y * C, y * S + z * C
    o = value('open', OPEN)
    q = E.op('SQRT', ((x - CX) / (o * 1.75 + .001)) * ((x - CX) / (o * 1.75 + .001)) + ((v + .06) / (o * .56 + .001)) * ((v + .06) / (o * .56 + .001)))
    hole = E.op('MULTIPLY', E.op('LESS_THAN', q, k), u.gt(0.0))
    N, L = m.node_tree.nodes, m.node_tree.links
    t, mx = N.new('ShaderNodeBsdfTransparent'), N.new('ShaderNodeMixShader')
    L.new(hole.o, mx.inputs[0]); L.new(b.outputs[0], mx.inputs[1]); L.new(t.outputs[0], mx.inputs[2])
    L.new(mx.outputs[0], N['Material Output'].inputs['Surface'])
    return q


OPEN = (lambda t: 0) if TENT else lambda t: ss(5.75, 6.15, t) * (1 - ss(8.05, 8.4, t))       # the oval opens on "germs", closes when the camera leaves
SPREAD = (lambda t: 2.2 + 21 * ss(54.75, 55.75, t)) if TENT else lambda t: .9 + .5 * ss(4, 6, t) + 24 * ss(8.15, 9.6, t)  # how far the infection has run, cm from the cut


# ---------- the hand
def build_hand():
    idx = [(.6, 0, 0, .58), (1.5, 0, .05, .70), (2.55, 0, .08, .75), (3.7, 0, .06, .73), (5.1, .02, .1, .84), (6.8, .12, .1, .86), (9.4, .5, .15, 1.02), (11.5, 1.0, .2, 1.2)]
    parts = [tube(idx),
             tube([(-.5, 2.0, .05, .6), (1.0, 2.0, .15, .74), (2.0, 2.0, .2, .78), (4.6, 2.0, .3, .88), (6.6, 2.05, .25, .9), (9.4, 2.3, .3, 1.08), (12, 2.5, .3, 1.3)]),
             tube([(.3, 4.0, .0, .57), (1.6, 3.95, .1, .7), (2.8, 3.95, .15, .74), (5.0, 3.95, .2, .83), (7.0, 4.0, .2, .86), (9.6, 4.1, .2, 1.05), (12, 4.0, .3, 1.3)]),
             tube([(2.7, 5.9, -.1, .48), (3.7, 5.8, .0, .6), (4.6, 5.75, .0, .63), (6.2, 5.7, .05, .7), (8.0, 5.7, .1, .76), (10.2, 5.6, .15, 1.0), (12.5, 5.0, .2, 1.3)]),
             tube([(6.6, -3.1, -.15, .62), (7.7, -3.1, -.05, .78), (8.7, -2.8, 0, .8), (10.4, -1.7, 0, .98), (12.6, -.2, .05, 1.35), (15, 1.2, .1, 1.5)]),
             tube([(10.6, 1.6, .15, 1.2), (13, 1.8, .2, 1.45), (16, 2.3, .25, 1.6), (18, 2.6, .3, 1.7)]),
             tube([(10.6, 3.6, .15, 1.25), (13, 3.5, .2, 1.45), (16, 3.3, .25, 1.6), (18, 3.1, .3, 1.7)]),
             tube([(11, 5, .1, 1.1), (13.5, 4.6, .15, 1.3), (16.5, 3.9, .2, 1.45), (18, 3.6, .3, 1.5)]),
             tube([(16, 2.9, .3, 2.2), (18.5, 2.9, .35, 2.35), (24, 3.0, .6, 2.9), (34, 3.2, .8, 3.5)], flat=.74)]
    import bmesh
    bm = bmesh.new()
    for p in parts: bm.from_mesh(p)
    me = bpy.data.meshes.new('hand'); bm.to_mesh(me); bm.free()
    o = link(me, 'hand')
    r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = .075
    s = o.modifiers.new('s', 'SMOOTH'); s.factor = .5; s.iterations = 9
    dg = bpy.context.evaluated_depsgraph_get(); me2 = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me2
    me2.polygons.foreach_set('use_smooth', [True] * len(me2.polygons))

    m, b = material('skin', Roughness=.46, Subsurface_Weight=.12, Subsurface_Scale=.25)
    b.inputs['Subsurface Radius'].default_value = (1, .35, .2)
    x, y, z = xyz(); u, v = (z - .06) * S - y * C, y * S + (z - .06) * C
    n1, n2, pores = noise_tex(.9), noise_tex(6, 8), noise_tex(38, 3)
    col = mixc((n1 * .7 + n2 * .3).step(.35, .68), '#a8694a', '#c98f69')
    # knuckles and finger ends are a little redder and darker
    knuck = sum((((x - k) * (x - k)) * -2.2).exp() for k in (2.55, 5.1)) * y.step(3, 0)
    col = mixc(E.op('MULTIPLY', knuck, .35, clamp=True), col, '#8f4c38')
    # the infection: first a sore ring round the cut, later streaks running up the arm
    dx, dy, dz = x - WOUND.x, y - WOUND.y, z - WOUND.z
    d = E.op('SQRT', dx * dx + dy * dy + dz * dz)
    streak = noise_tex(1.0, 4, (.10, 1.1, 1.1))
    sp = value('spread', SPREAD)
    front = (d + n1 * 2.2 - 1.1).step(sp, sp * .72 - .25)
    near = d.step(6.5, 2.0) if TENT else d.step(2.6, .5)
    thin = noise_tex(1.0, 2, (.16, .75, .75))
    lines = E.op('ABSOLUTE', thin - .5).step(.030, .008)
    ill = front * E.op('MAXIMUM', near * .75, streak.step(.40, .72) * .50)
    col = mixc(ill, col, '#b5202a')
    col = mixc(front * lines * .8, col, '#7c0a1e')
    # the cut itself
    w = E.op('SQRT', ((x - WOUND.x) / .62) * ((x - WOUND.x) / .62) + ((v - .63 + (n2 - .5) * .10) / .085) * ((v - .63 + (n2 - .5) * .10) / .085))
    cut = (w + (50 if TENT else 0)).step(1.0, .72) * u.gt(.1) * E.op('LESS_THAN', x, 3.2)
    if TENT: w = w + 50
    col = mixc(w.step(1.9, 1.0) * u.gt(.1) * E.op('LESS_THAN', x, 3.4) * .7, col, '#d8564e')
    col = mixc(cut, col, mixc(n2.step(.4, .6), '#6e0204', '#c20a0a'))
    L = m.node_tree.links; L.new(col, b.inputs['Base Color'])
    L.new((.46 - cut * .20).o, b.inputs['Roughness'])
    crease = sum((((x - k) * (x - k)) * -260).exp() for k in (2.35, 2.55, 2.74, 4.9, 5.12, 5.33)) * z.step(.0, .5) * y.step(1.0, .6)
    bump(b, n2 * .16 + pores * .12 - crease * .5 - cut * 1.6, .09)
    oval(m, b, 1.0)
    o.data.materials.append(m)

    m, b = material('blood', Roughness=.08); b.inputs['Base Color'].default_value = rgb('#9c0306'); b.inputs['Coat Weight'].default_value = 1
    link(tube([(WOUND.x - .16, WOUND.y - .02, WOUND.z, .10), (WOUND.x + .02, WOUND.y - .05, WOUND.z - .01, .135), (WOUND.x + .12, WOUND.y - .05, WOUND.z - .01, .11)], 24, .03), 'drop', m).hide_render = TENT

    # inside: fat, muscle, bones, vessels
    shrink = lambda k: [(p[0], p[1], p[2], p[3] - k) for p in idx[:7]]
    m, b = material('fat', Roughness=.35); oval(m, b, .95)
    n = noise_tex(9, 3); E.nt.links.new(mixc(n.step(.3, .7), '#e9a58c', '#f6d3b0'), b.inputs['Base Color']); bump(b, n, .05)
    link(tube(shrink(.07), 56), 'fat', m)
    m, b = material('muscle', Roughness=.32); oval(m, b, .84)
    f = noise_tex(1.0, 4, (.5, 7, 7)); E.nt.links.new(mixc(f.step(.33, .66), '#7d0509', '#ea2a26'), b.inputs['Base Color']); bump(b, f, .10)
    link(tube(shrink(.15), 56), 'muscle', m)
    m, b = material('bone', Roughness=.42, Subsurface_Weight=.1, Subsurface_Scale=.1)
    n = noise_tex(5, 6, (.4, 1, 1)); E.nt.links.new(mixc(n.step(.35, .7), '#d9c7a4', '#fbf4e4'), b.inputs['Base Color']); bump(b, n, .03)
    ax = lambda x: (x, 0, .02)
    link(tube([(*ax(.75), .16), (*ax(1.2), .15), (*ax(1.8), .16), (*ax(2.25), .25), (*ax(2.38), .24)]), 'bone1', m)
    link(tube([(*ax(2.78), .25), (*ax(2.95), .26), (*ax(3.5), .175), (*ax(4.3), .185), (*ax(4.8), .28), (*ax(4.95), .27)]), 'bone2', m)
    m, b = material('gristle', Roughness=.25); b.inputs['Base Color'].default_value = rgb('#bcd3da')
    link(tube([(*ax(2.5), .235), (*ax(2.58), .24), (*ax(2.66), .235)]), 'joint', m)
    for nm, colr, vv, ph, r in (('vein', '#3b4fb8', -.33, 0, .055), ('artery', '#ff3a2c', .27, 2, .05)):
        m, b = material(nm, Roughness=.25); b.inputs['Base Color'].default_value = rgb(colr)
        link(tube([(*UV(.9 + i * .5, .12, vv + .05 * math.sin(i * 1.3 + ph)), r) for i in range(14)], 16), nm, m)

    # nails
    m, b = material('nail', Roughness=.22); b.inputs['Base Color'].default_value = rgb('#dfa58d'); b.inputs['Coat Weight'].default_value = .5
    for tx, ty, tz, r in ((.62, 0, .03, .62), (-.45, 2, .1, .65), (.35, 4, .05, .61), (2.75, 5.88, -.06, .52), (6.66, -3.1, -.13, .66)):
        vs, fs, nu, nv = [], [], 14, 14
        for i in range(nu + 1):
            for j in range(nv + 1):
                p, q = i / nu * 2 - 1, j / nv * 2 - 1
                w2 = (1 - min(1, abs(p)) ** 3.2) ** (1 / 3.2)
                an = q * .82 * w2; lift = .03 - .05 * max(abs(q) ** 8, max(0, p) ** 8)
                vs.append((tx + .12 + p * .56, ty + math.sin(an) * (r + lift), tz + math.cos(an) * (r + lift) - .10 * max(0, -p) ** 2))
        for i in range(nu):
            for j in range(nv): a = i * (nv + 1) + j; fs.append((a, a + 1, a + nv + 2, a + nv + 1))
        me = bpy.data.meshes.new('nail'); me.from_pydata(vs, [], fs); link(me, 'nail', m)


# ---------- germs: round ones in clusters like grapes (staphylococcus, the real cause)
def build_germs():
    mats = []
    for i, (c0, c1) in enumerate((('#5f9a12', '#d6f04a'), ('#3f8f2a', '#a6ee5c'), ('#8a9a10', '#f3ee58'))):
        m, b = material(f'germ{i}', Roughness=.28, Subsurface_Weight=.2, Subsurface_Scale=.05)
        n = noise_tex(14, 3); c = mixc(n.step(.3, .7), c0, c1)
        E.nt.links.new(c, b.inputs['Base Color']); E.nt.links.new(c, b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .28
        bump(b, n, .03); mats.append(m)
    balls = []
    for m in mats:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=1); o = bpy.context.object
        me = o.data; me.materials.append(m); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); bpy.data.objects.remove(o); balls.append(me)
    for g in range(44):
        r = R.uniform(.05, .072); e = bpy.data.objects.new(f'g{g}', None); sc.collection.objects.link(e)
        pts = [Vector((0, 0, 0))]
        while len(pts) < R.randint(4, 8):
            p = R.choice(pts) + Vector([R.gauss(0, 1) for _ in range(3)]).normalized() * r * 1.75
            if all((p - q).length > r * 1.6 for q in pts): pts.append(p)
        for p in pts:
            o = bpy.data.objects.new('b', balls[g % 3]); sc.collection.objects.link(o); o.parent = e; o.location = p; o.scale = [r * R.uniform(.9, 1.08)] * 3
        t0 = 5.95 + g / 44 * 1.35 + R.uniform(-.05, .05)
        a = UV(WOUND.x + R.uniform(-.5, .5), .75 + R.uniform(0, .5), 1.05 + R.uniform(0, .5))
        w = UV(WOUND.x + R.uniform(-.38, .38), .46, .62)
        c = UV(WOUND.x + R.uniform(-.1, .5), .5, .34)
        d = UV(CX + R.uniform(-1.15, 1.25), R.uniform(.36, .5), R.uniform(-.36, .22))
        end = UV(d.x + R.uniform(4.5, 6), .3, R.uniform(-.15, .15)); ph = R.uniform(0, 6)
        for f in range(A - 1, B + 2):
            t = f / 30; s1, s2, s3, s4 = ss(t0, t0 + .32, t), ss(t0 + .24, t0 + .5, t), ss(t0 + .42, t0 + 1.0, t), ss(7.75 + g % 7 * .05, 8.7, t)
            p = a.lerp(w, s1).lerp(c, s2).lerp(d, s3).lerp(end, s4)
            wig = .025 * s3; p = p + Vector((math.sin(t * 5 + ph), math.sin(t * 6.1 + ph * 2) * .5, math.cos(t * 5.3 + ph))) * wig
            e.location = p; e.keyframe_insert('location', frame=f)
            e.rotation_euler = (ph + t * 1.5, ph * 2 + t, t * .8); e.keyframe_insert('rotation_euler', frame=f)
            k = max(.001, ss(t0 - .12, t0 + .06, t) * (1 - ss(8.5, 8.75, t))); e.scale = (k, k, k); e.keyframe_insert('scale', frame=f)


# ---------- the bed
def build_set():
    nx, n, vs = 430, 400, []
    for i in range(nx + 1):
        for j in range(n + 1):
            x, y = -62 + i / nx * 258, -190 + j / n * 241
            fold = noise.noise(Vector((x * .10 + y * .05, y * .22 - x * .04, 0))) * .95 + noise.noise(Vector((x * .33, y * .38, 4))) * .28
            arm = math.exp(-((y - 2.6) / 6.5) ** 2) * (1 / (1 + math.exp(-(x + 1.5) * 1.2)))
            lie = 1 / (1 + math.exp(-(x - 58) * .3))
            vs.append((x, y, -.92 + fold * (1 - .92 * arm) * (1 - .7 * lie) - .06 * arm - .8 * lie))
    fs = [(i * (n + 1) + j, (i + 1) * (n + 1) + j, (i + 1) * (n + 1) + j + 1, i * (n + 1) + j + 1) for i in range(nx) for j in range(n)]
    me = bpy.data.meshes.new('sheet'); me.from_pydata(vs, [], fs)
    m, b = material('sheet', Roughness=.85); b.inputs['Sheen Weight'].default_value = .2
    weave = noise_tex(1.0, 2, (22, 6, 6)) + noise_tex(1.0, 2, (6, 22, 6)); x, y, z = xyz()
    stripe = E.op('LESS_THAN', E.op('PINGPONG', y + 1.2, 3.2), .28)
    cross = E.op('LESS_THAN', E.op('PINGPONG', x + 1.0, 3.2), .28); wide = E.op('LESS_THAN', E.op('PINGPONG', y - 2.0, 6.4), 1.1)
    col = mixc(wide * .55, '#b9c4c9', '#8fb7b4'); col = mixc(cross * .55, col, '#4f86a8'); col = mixc(stripe * .8, col, '#3f78a0')
    if TENT: col = mixc(noise_tex(.3, 4).step(.3, .7), '#8f8458', '#b3a672')
    E.nt.links.new(col, b.inputs['Base Color']); bump(b, weave, .018)
    link(me, 'sheet', m)
    m, b = material('sleeve', Roughness=.8); x, y, z = xyz()
    st = E.op('LESS_THAN', E.op('PINGPONG', x, .8), .17); weave = noise_tex(1.0, 2, (30, 6, 6))
    E.nt.links.new(mixc(st * (0 if TENT else 1), '#8d7c46' if TENT else '#9db6c8', '#35608f'), b.inputs['Base Color']); bump(b, weave, .04)
    link(tube([(20.2, 2.9, .55, 3.25), (20.6, 2.9, .55, 3.4), (21.6, 2.9, .6, 3.25), (23, 3, .65, 3.5), (25, 3, .7, 3.45), (28, 3.1, .8, 3.9), (36, 3.2, 1.6, 4.5), (45, 3.4, 2.4, 5.2), (54, 3.2, 4, 6.0), (63, 2.6, 6, 6.8), (72, 1.6, 7.5, 7.4)], 72, .2, .84, caps=False, wob=.16), 'sleeve', m)
    m, b = material('iron', Metallic=.85, Roughness=.3); b.inputs['Base Color'].default_value = rgb('#c3ccd2')
    link(tube([(-60, 41, 14, 1.0), (0, 41, 14, 1.0), (190, 41, 14, 1.0)], 24, 3), 'rail', m); link(tube([(-60, 41, 34, 1.3), (0, 41, 34, 1.3), (190, 41, 34, 1.3)], 24, 3), 'rail2', m)
    for i in range(28): link(tube([(-36 + i * 8, 41, -20, .55), (-36 + i * 8, 41, 0, .55), (-36 + i * 8, 41, 34, .55)], 16, 2), 'bar', m)
    if TENT:                                                         # bandage round the palm, with a stain; tent poles instead of a bed rail
        for o in list(bpy.data.objects):
            if o.name.startswith(('rail', 'bar')): o.hide_render = True
        m, b = material('band', Roughness=.9); x, y, z = xyz(); n = noise_tex(.7, 4); dd = E.op('SQRT', (x - 11.6) * (x - 11.6) + (y - 1.2) * (y - 1.2)); col = mixc((dd + n * 1.8).step(2.7, 1.7) * z.step(.2, .8), '#e9e2d0', '#a3161a'); E.nt.links.new(col, b.inputs['Base Color']); bump(b, E.op('PINGPONG', x + y * .12, .42) * 1.0, .10)
        link(tube([(9.6, 2.6, .28, 4.35), (10.4, 2.6, .3, 4.55), (11.6, 2.7, .3, 4.5), (12.8, 2.8, .32, 4.3), (13.6, 2.85, .32, 4.05)], 72, .1, .43, caps=False, wob=.03), 'bandage', m)
        m, b = material('pole', Roughness=.6); b.inputs['Base Color'].default_value = rgb('#7a5a34'); [link(tube([(x_, 60, -30, 2.4), (x_, 60, 40, 2.4), (x_, 60, 160, 2.4)], 20, 4), 'pole', m) for x_ in (-20, 118)]; [link(tube([(-150, 60 + k * 10, 95 - k * 22, .7), (0, 60 + k * 10, 90 - k * 22, .7), (200, 60 + k * 10, 95 - k * 22, .7)], 10, 6), 'rope', m) for k in range(2)]
    m, b = material('wall', Roughness=.7); b.inputs['Base Color'].default_value = rgb('#c9a868' if TENT else '#3fb2d8')
    me = bpy.data.meshes.new('wall'); me.from_pydata([(-300, 130, -90), (320, 130, -90), (320, 130, 220), (-300, 130, 220)], [], [(0, 1, 2, 3)]); link(me, 'wall', m)


# ---------- Ramesh, ill: the same person as in the garden, his right arm ends in the hand above
PX = 87.0
def build_patient():
    from person import Person, SICK
    p = Person('suresh' if TENT else 'ramesh', '.bed'); g = p.rig; p.quiet(True)
    g.rotation_mode = 'XYZ'; g.rotation_euler = (-math.pi / 2, 0, 0); g.scale = (100, 100, 100); g.location = (PX, -153.6 if TENT else -140, 9.6); bpy.context.view_layer.update()
    nt = p.body.data.materials[0].node_tree.nodes                    # skin depths are real sizes: metres -> centimetres
    nt['Principled BSDF'].inputs['Subsurface Scale'].default_value *= 100
    for n in nt:
        if n.type == 'BUMP': n.inputs['Distance'].default_value *= 100
    p.reach('R', (18, 2.9, 1.5), (0, -1, .4)); e = p.pb['lowerarm01.R']; e.scale = (.02, .02, .02); e.keyframe_insert('scale', frame=A)
    p.reach('L', (PX + 34, -52, 6), (1, 0, .2)); p.turn('spine02', (1, 0, 0), 5)
    base = {n: p.pb[n].rotation_quaternion.copy() for n in ('neck01', 'neck02', 'head')}
    p.key(A)
    for f in range(A, B + 2 if TENT else 131, 2):
        t = f / 30; shake = .55 * math.sin(t * 41) + .4 * math.sin(t * 57 + 1); roll = 34 + 5 * math.sin(t * 2.2)
        for n, q in base.items(): p.pb[n].rotation_quaternion = q
        bpy.context.view_layer.update()
        p.turn('neck01', (1, 0, 0), 9); p.turn('neck02', (0, 1, 0), -roll * .4); p.turn('head', (0, 1, 0), -roll * .6 + shake); p.turn('head', (1, 0, 0), 13 + shake * .6)
        for e in ('eye.L', 'eye.R'): p.pb[e].rotation_quaternion = (1, 0, 0, 0)
        bpy.context.view_layer.update(); p.gaze(cam_at(56.8 if TENT else 3.35)[1] + Vector((3 * math.sin(t * 2.7), -34 if TENT else 0, -6 if TENT else 2)))
        for n in (*base, 'eye.L', 'eye.R'): p.pb[n].keyframe_insert('rotation_quaternion', frame=f)
        b = .97 if TENT else .20 + .5 * max(0, math.sin(t * 3.1)) ** 6
        p.face({**SICK, 'eyeBlink': b, 'jawOpen': .20 + .07 * math.sin(t * 19), 'mouthStretch': .3 + .15 * math.sin(t * 23)}, f)
    p.knob('fever', 1); p.knob('pale', .55); p.quiet(False)
    nt['Principled BSDF'].inputs['Roughness'].default_value = .37; nt['Principled BSDF'].inputs['Coat Weight'].default_value = .12      # sweat
    print('BUILD head', p.w('head'), 'eye', p.w('eye.R'), 'shoulder', p.w('upperarm01.R'), 'elbow', p.w('lowerarm01.R'))
    # striped hospital pyjama instead of the sweater
    m, b = material('pyjama', Roughness=.8); x, y, z = xyz(); st = E.op('LESS_THAN', E.op('PINGPONG', x, .012), .0026); weave = noise_tex(900, 2)
    E.nt.links.new(mixc(st * (0 if TENT else 1), '#8d7c46' if TENT else '#9db6c8', '#35608f'), b.inputs['Base Color']); bump(b, weave, .04)
    for o in p.meshes:
        if any(k in o.name for k in ('helmet', 'strap', 'shoes')): o.hide_render = True
        if 'sweater' in o.name: o.data.materials.clear(); o.data.materials.append(m)
        if 'pants' in o.name or '.cut' in o.name: o.hide_render = True
    # sweat drops on forehead and cheek
    m, b = material('sweat', Roughness=.04, Alpha=.10, Coat_Weight=1.0); b.inputs['Base Color'].default_value = (1, 1, 1, 1); b.inputs['Specular IOR Level'].default_value = 1.0
    dg = bpy.context.evaluated_depsgraph_get(); sc.frame_set(A + 34); ev = p.body.evaluated_get(dg); inv = ev.matrix_world.inverted(); hd = p.w('head'); up = p.w('eye.R')
    out = (Vector((-.35, -.35, 1))).normalized(); n = 0
    for k in range(400):
        q = p.w('head', True).lerp(up, R.uniform(.25, 1.1)) + Vector([R.gauss(0, 3.6) for _ in range(3)]) + out * 14
        ok, loc, nor, _ = ev.ray_cast(inv @ q, (inv.to_3x3() @ -out).normalized())
        if not ok: continue
        w = ev.matrix_world @ loc
        if (w - up).length < 2.6: continue
        bpy.ops.mesh.primitive_uv_sphere_add(segments=14, ring_count=8, radius=R.uniform(.09, .20), location=w); d = bpy.context.object; d.data.materials.append(m); bpy.ops.object.shade_smooth()
        d.parent = g; d.parent_type = 'BONE'; d.parent_bone = 'head'; bpy.context.view_layer.update(); d.matrix_world = Matrix.Translation(w) @ out.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Diagonal((1, 1.25, .5, 1)); d.visible_shadow = False; n += 1
        if n >= 26: break
    # pillow
    vs, fs, k = [], [], 48
    for i in range(k + 1):
        for j in range(2 * k):
            th, ph = i / k * math.pi, j / k * math.pi; f = lambda c, e: math.copysign(abs(c) ** e, c)
            q = Vector((f(math.sin(th) * math.cos(ph), .55) * 33, f(math.sin(th) * math.sin(ph), .55) * 19, f(math.cos(th), .8) * 7.5))
            dent = math.exp(-((q.x + 1) / 11) ** 2 - ((q.y - 0) / 12) ** 2) * 5.0 if q.z > 0 else 0
            vs.append((PX + q.x, 23 + q.y, 4.6 + q.z - dent + noise.noise(q * .11) * 1.2 + noise.noise(q * .3) * .4))
    fs = [(i * 2 * k + j, (i + 1) * 2 * k + j, (i + 1) * 2 * k + (j + 1) % (2 * k), i * 2 * k + (j + 1) % (2 * k)) for i in range(k) for j in range(2 * k)]
    me = bpy.data.meshes.new('pillow'); me.from_pydata(vs, [], fs); m, b = material('pillow', Roughness=.85); b.inputs['Base Color'].default_value = rgb('#bcc7cc'); bump(b, noise_tex(1.0, 2, (9, 3, 3)), .03); link(me, 'pillow', m)
    # red wool blanket over him, folded back at the chest
    vs, nx, ny = [], 150, 220
    for i in range(nx + 1):
        for j in range(ny + 1):
            x, y = PX - 40 + i / nx * 92, -21 - j / ny * 163; q = (x - PX) / 25; hump = 22 * max(0, 1 - abs(q) ** 2.6) ** .62 if abs(q) < 1 else 0
            legs = .74 + .26 * (1 / (1 + math.exp(-(y + 55) * .09))); fold = noise.noise(Vector((x * .07, y * .05, 9))) * 2.6 + noise.noise(Vector((x * .19, y * .11, 3))) * 1.1
            edge = 1.8 * math.exp(-((y + 25) / 4.2) ** 2); vs.append((x, y, 2.6 + hump * legs + (fold + 1.4) * (.45 + .55 * min(1, hump / 8)) + edge))
    fs = [(i * (ny + 1) + j, (i + 1) * (ny + 1) + j, (i + 1) * (ny + 1) + j + 1, i * (ny + 1) + j + 1) for i in range(nx) for j in range(ny)]
    me = bpy.data.meshes.new('blanket'); me.from_pydata(vs, [], fs); m, b = material('blanket', Roughness=.95); b.inputs['Sheen Weight'].default_value = .5; x, y, z = xyz()
    band = E.op('LESS_THAN', E.op('ABSOLUTE', y + 31), 2.2); wool = noise_tex(3.2, 6); E.nt.links.new(mixc(band, mixc(wool.step(.3, .7), *(('#5a4a30', '#7d6a46') if TENT else ('#8f1518', '#c22a26'))), '#e8d9b8'), b.inputs['Base Color']); bump(b, wool, .22)
    o = link(me, 'blanket', m); md = o.modifiers.new('t', 'SOLIDIFY'); md.thickness = .7


# ---------- camera and light
UP_ = Vector((0, 0, 1))
KEYS = [(53.7, (82, 19, 12), 35.0, 40, 26), (54.22, (82, 19, 12), 33.0, 40, 24), (54.68, (9.5, 1.4, .3), 19.0, 35, 14), (55.85, (10.6, 1.4, .3), 22.0, 36, 10), (56.4, (81, 18, 13), 31.0, 40, 24), (57.5, (81, 18, 13), 28.0, 40, 20)] if TENT else [  # time, look-at, picture width in cm, height angle, side angle (towards the finger tip)
    (2.20, (2.15, .05, .06), 4.3, 35, 4), (2.62, (2.25, .05, .06), 4.7, 35, 5), (3.08, (81, 18, 13), 32.0, 40, 26), (3.70, (81, 18, 13), 29.0, 40, 23), (4.16, (6.6, 1.2, .2), 17.0, 27, 26), (4.55, (6.2, 1.0, .2), 16.0, 28, 23), (5.65, (2.45, .05, -.25), 5.9, 35, 3),
    (7.95, (2.65, .05, -.2), 4.7, 35, -3), (8.85, (9.8, 1.0, -.8), 22.5, 34, 16), (9.95, (10.1, 1.0, -.8), 23.2, 35, 11)]


def cam_at(t):
    i = max(0, min(len(KEYS) - 2, sum(k[0] <= t for k in KEYS) - 1)); a, b = KEYS[i], KEYS[i + 1]
    hold = i in (0, 2, 4, 6, 8); k = max(0, min(1, (t - a[0]) / (b[0] - a[0]))); k = k if hold else ss(0, 1, k)
    mix = lambda p, q: p + (q - p) * k
    w = math.exp(mix(math.log(a[2]), math.log(b[2])))
    kk = k if hold else (a[2] - w) / (a[2] - b[2])          # pan together with the zoom, so the target never leaves the picture
    look = Vector(a[1]).lerp(Vector(b[1]), kk); el, az = math.radians(mix(a[3], b[3])), math.radians(mix(a[4], b[4]))
    dist = w * 16 / 9 / 2 / math.tan(math.radians(20))
    d = Vector((-math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))); up = (UP_ - d * d.z).normalized(); lift = .10 - .015 * ss(2.62, 3.08, t) + .015 * ss(3.70, 4.16, t)
    look = look - up * w * 16 / 9 * lift                             # the action sits above the subtitles
    return look, look + d * dist, dist


def build_cam():
    cam = bpy.data.cameras.new('cam'); o = bpy.data.objects.new('cam', cam); sc.collection.objects.link(o); sc.camera = o
    cam.sensor_fit = 'VERTICAL'; cam.angle = math.radians(40); cam.clip_start = .2; cam.clip_end = 900
    cam.dof.use_dof = True
    fill = bpy.data.lights.new('fill', 'AREA'); fo = bpy.data.objects.new('fill', fill); sc.collection.objects.link(fo); fill.color = (1, .97, .93); fo.visible_camera = False
    for f in range(A - 1, B + 2):
        look, pos, dist = cam_at(f / 30); q = (look - pos).to_track_quat('-Z', 'Y')
        o.location = pos; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = q
        cam.dof.focus_distance = dist * .985; cam.dof.aperture_fstop = max(.25, 9 / dist ** .75)
        fo.location = pos + q @ Vector((-dist * .28, dist * .22, 0)); fo.rotation_mode = 'QUATERNION'; fo.rotation_quaternion = q
        fill.size = dist * .35; fill.energy = 5.2 * dist * dist
        for ob, ps in ((o, ('location', 'rotation_quaternion')), (fo, ('location', 'rotation_quaternion'))):
            for p in ps: ob.keyframe_insert(p, frame=f)
        cam.dof.keyframe_insert('focus_distance', frame=f); cam.dof.keyframe_insert('aperture_fstop', frame=f)
        fill.keyframe_insert('size', frame=f); fill.keyframe_insert('energy', frame=f)
    sun = bpy.data.lights.new('sun', 'SUN'); so = bpy.data.objects.new('sun', sun); sc.collection.objects.link(so)
    sun.energy = 2.6 if TENT else 3.0; sun.angle = math.radians(4); sun.color = (1, .74, .46) if TENT else (1, .95, .86); so.rotation_euler = Vector((-.55, .35, -.75)).to_track_quat('-Z', 'Y').to_euler()
    so.rotation_euler = Vector((.55, .5, -.72)).to_track_quat('-Z', 'Y').to_euler()
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (.62, .8, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55


T = time.time()
build_hand(); [None if TENT else build_germs()]; build_set(); build_patient(); build_cam()
print(f'BUILD {len(sc.objects)} objects, {sum(len(o.data.vertices) for o in sc.objects if o.type == "MESH")} points, {time.time() - T:.1f}s', flush=True)

if ARGS[0] == 'render':
    frames, pct, spp, out = ARGS[1], int(ARGS[2]), int(ARGS[3]), ARGS[4]
    os.makedirs(out, exist_ok=True); r = sc.render
    r.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .03
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 6; c.diffuse_bounces = 3; c.glossy_bounces = 3; c.transparent_max_bounces = 16
    c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4
    r.use_motion_blur = True; r.motion_blur_shutter = .45; r.use_persistent_data = False
    r.resolution_x, r.resolution_y, r.resolution_percentage = 1080, 1920, pct
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.exposure = 0
    r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 96
    for q in frames.split(','):
        f = float(q); t = time.time(); sc.frame_set(math.floor(f), subframe=f % 1); r.filepath = os.path.join(out, f'{int(f):05d}.jpg' if f % 1 == 0 else f'{q}.jpg'); bpy.ops.render.render(write_still=True)
        print(f'FRAME {f} {time.time() - t:.1f}s', flush=True)
