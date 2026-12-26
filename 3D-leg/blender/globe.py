"""Penicillin 43.1-45.8 s: mould arrives from all over the world and is examined."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
init(1294, 1373)
wall = photo('wall', 'blue_plaster_weathered', 2.2, .85, '#d9efe4'); wood = photo('wood', 'weathered_planks', 1.1, .5, '#b9834f'); box((-3, 1.4, -1), (3, 1.5, 3), wall, 0); box((-1.6, -.75, -.06), (1.6, .75, 0), wood, .01)
dark = photo('dark', 'weathered_planks', .9, .6, '#7a4a2a'); [box((-1.5, 1.15, z), (1.5, 1.4, z + .03), dark, .004) for z in (.62, 1.05)]; bk = [mat(f'bk{i}', c, rough=.7) for i, c in enumerate(('#8a2a22', '#2c5a7a', '#c08a2e', '#3f6f45', '#5c3a6a'))]; g = Bag()
for z in (.65, 1.08):
    x = -1.45
    while x < 1.4: w, h = R.uniform(.025, .06), R.uniform(.20, .32); g.box((x, 1.2, z), (x + w, 1.38, z + h), R.randrange(5)); x += w + .003
g.make('books', bk, False)
RG, GC = .19, V((0, .22, .36)); brass = mat('brass', '#d8a53c', rough=.25, Metallic=.9)
m, b = raw('map', Roughness=.35, Coat_Weight=.6); t_ = E.nt.nodes.new('ShaderNodeTexImage'); t_.image = bpy.data.images.load(os.path.join(LAB, 'globe.jpg')); E.nt.links.new(t_.outputs[0], b.inputs['Base Color'])
nu, nv = 96, 48; vs = [V((math.cos(j / nv * math.pi - math.pi / 2) * math.cos(i / nu * math.tau) * RG, math.cos(j / nv * math.pi - math.pi / 2) * math.sin(i / nu * math.tau) * RG, math.sin(j / nv * math.pi - math.pi / 2) * RG)) for i in range(nu + 1) for j in range(nv + 1)]; uv = [((i / nu + .5) % 1.0001 if i / nu + .5 <= 1 else i / nu - .5, j / nv) for i in range(nu + 1) for j in range(nv + 1)]
fs = [(i * (nv + 1) + j, (i + 1) * (nv + 1) + j, (i + 1) * (nv + 1) + j + 1, i * (nv + 1) + j + 1) for i in range(nu) for j in range(nv)]; me = bpy.data.meshes.new('globe'); me.from_pydata([tuple(v) for v in vs], [], fs); me.materials.append(m); me.polygons.foreach_set('use_smooth', [True] * len(fs)); l = me.uv_layers.new(name='uv'); d = []
for i in range(nu):
    for j in range(nv): a, c = (i / nu + .5) % 1, j / nv; d += [a, c, a + 1 / nu, c, a + 1 / nu, c + 1 / nv, a, c + 1 / nv]
l.data.foreach_set('uv', d); G = link(bpy.data.objects.new('globe', me)); TILT = math.radians(-18); SPIN = lambda t: math.radians(-165 - 62 * (t - 43.1)); anim(G, lambda t: dict(location=tuple(GC), rotation_euler=(0, TILT, SPIN(t))))
g = Bag(); ax = V((math.sin(TILT), 0, math.cos(TILT))); si = V((math.cos(TILT), 0, -math.sin(TILT))); g.tube([GC + (ax * math.cos(a) + si * math.sin(a)) * (RG + .022) for a in [math.radians(8 + 4.1 * k) for k in range(41)]], .007, seg=10); g.tube([GC - ax * (RG + .03), GC + ax * (RG + .03)], .004); g.make('arc', brass)
lathe([(.001, 0), (.13, 0), (.135, .012), (.11, .026), (.03, .04), (.018, .06), (.022, .09), (.016, .15)], wood, 'foot', loc=(GC.x, GC.y, 0)); g = Bag(); g.tube(spline([(GC.x, GC.y, .14), (GC.x + .05, GC.y, .135), tuple(GC + (ax * math.cos(math.radians(166)) + si * math.sin(math.radians(166))) * (RG + .022))], 6), .009, seg=10); g.make('neck', brass)
# sample dishes: fly from places on the globe and land in rows
COL = [('#2c8074', '#e8f2e6'), ('#6f8f3a', '#dfe6b8'), ('#8a6a3a', '#e8d8b0'), ('#4a6f9a', '#dbe6ee'), ('#a05a4a', '#f0d6c8'), ('#5f5a7a', '#dedbe8')]; fm = [mat(f'fm{i}', a, b_, 60, .95, bmp=.002, Sheen_Weight=.4) for i, (a, b_) in enumerate(COL)]; gl = glass('gl', '#e6f6f8', .16); ag = mat('agar', '#edca82', rough=.2); LON = [(-100, 40), (-58, -12), (10, 50), (20, 5), (78, 22), (105, 35), (135, -25), (100, 60), (45, 30), (-75, 5), (30, -25), (140, 37)]
for i in range(12):
    r_, c_ = divmod(i, 4); to = V((-.27 + c_ * .18, -.13 - r_ * .165, .001)); k = []; pr = [(.001, .0), (.066, .0), (.069, .004), (.069, .020), (.066, .020), (.066, .006), (.001, .006)]; k.append(lathe(pr, gl, 'd')); k.append(lathe([(.065, .006), (.065, .011), (.001, .011)], ag, 'a')); g = Bag(); s_ = random.Random(i)
    for _ in range(170): a, q = s_.uniform(0, 6.283), math.sqrt(s_.random()) * .040; g.ball((math.cos(a) * q, math.sin(a) * q, .012 + .008 * (1 - (q / .04) ** 2)), s_.uniform(.002, .0052), 0, 7, .3)
    k.append(g.make('f', fm[i % 6])); e = parent(k); t0 = 43.42 + i * .075; lo, la = map(math.radians, LON[i])
    def fly(t):
        u = ss(t0, t0 + .62, t); a = lo + SPIN(t0); p = V((math.cos(la) * math.cos(a), math.cos(la) * math.sin(a), math.sin(la))); p = V((p.x * math.cos(TILT) + p.z * math.sin(TILT), p.y, -p.x * math.sin(TILT) + p.z * math.cos(TILT))) * RG * 1.05 + GC; q = p.lerp(to, u); q.z += .17 * math.sin(math.pi * u); q.y -= .10 * math.sin(math.pi * u); return dict(location=tuple(q), rotation_euler=(1.1 * math.sin(math.pi * u), 0, 5 * (1 - u)), scale=(max(.001, cl((t - t0) / .15) * (.35 + .65 * u)),) * 3)
    anim(e, fly)
g = Bag(); g.tube([V((math.cos(a) * .085, math.sin(a) * .085, 0)) for a in [k / 48 * math.tau for k in range(49)]], .007, seg=10); g.tube([V((.092, 0, 0)), V((.23, 0, 0))], .010, .013, 12, 1); lens = lathe([(.001, .006), (.05, .005), (.083, 0), (.05, -.005), (.001, -.006)], glass('lens', '#eaf6ff', .06), 'lens'); MG = parent([g.make('ring', [brass, wood]), lens]); anim(MG, lambda t: dict(location=(lerp(.55, -.22, ss(44.55, 45.5, t)), -.26 - .03 * math.sin(t * 4), .13), rotation_euler=(.1, -.06, -.7)))
sun((.45, .7, -.8), 2.8, (1, .95, .86), 3); flat_world('#cfe6ea', .6)
camera([(43.05, (0, .22, .37), .62, 8, 14, 'hold'), (43.45, (0, .22, .37), .60, 9, 10, 'move'), (44.3, (0, -.02, .15), .84, 32, 4, 'hold'), (44.75, (0, -.05, .13), .80, 34, 0, 'move'), (45.35, (-.03, -.22, .02), .60, 46, -6, 'hold'), (45.9, (-.05, -.22, .02), .56, 47, -10, 'hold')], lift=.08)
done()
