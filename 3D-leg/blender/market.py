"""Penicillin 45.5-49.9 s: the strongest mould sits on a rotten melon in the market next door."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
init(1365, 1496)
wood = photo('wood', 'weathered_planks', .9, .6, '#c08a55'); cream = photo('cream', 'yellow_plaster', 2.5, .9, '#fff0d0', gain=1.5); dirt = photo('dirt', 'dirt_floor', 2.0, .95, '#e8cfa8', gain=1.5); blue = mat('blue', '#2a78c0', '#3f92da', 5, .5, (8, 1, .6)); tile = photo('tile', 'clay_roof_tiles_02', 1.6, .8, '#e08a60')
box((-30, -8, -.1), (30, 30, 0), dirt, 0); box((-5, 3.2, 0), (4.6, 7, 3.3), cream, 0); mesh('roof', [(-5.4, 2.6, 3.2), (5, 2.6, 3.2), (5, 5.2, 4.7), (-5.4, 5.2, 4.7)], [(0, 1, 2, 3)], tile, False); box((1.6, 3.12, 0), (2.7, 3.22, 2.2), blue, .01); box((-3.4, 3.12, 1.1), (-2.2, 3.22, 2.2), mat('win', '#26343c', rough=.1), .01)
for cx, c in ((-10, '#e8b48a'), (9.5, '#b8d4c0'), (15, '#e6c8a0')): box((cx - 3, 6, 0), (cx + 3, 10, R.uniform(3, 4.4)), photo('p' + c, 'clay_plaster', 2.5, .9, c, gain=1.6), 0)
# stall
box((-1.35, -.45, .0), (1.35, .35, .80), wood, .01); [box((-1.33 + i * .27, -.475, .04), (-1.33 + i * .27 + .25, -.45, .77), wood, .006) for i in range(10)]
for x in (-1.45, 1.45):
    for y in (-.62, .95): g = Bag(); g.tube([V((x, y, 0)), V((x, y, 2.35 if y < 0 else 2.7))], .03, seg=10); g.make('post', wood)
rd, wh = mat('rd', '#d0221c', rough=.8), mat('wh', '#f6f1e4', rough=.8); g = Bag()
for i in range(14):
    x0, x1 = -1.6 + i * .2286, -1.6 + (i + 1) * .2286; P_ = [(1.0, 2.75), (.2, 2.62), (-.72, 2.36), (-.76, 2.14)]
    for (ya, za), (yb, zb) in zip(P_, P_[1:]): g.add([V((x0, ya, za)), V((x1, ya, za)), V((x1, yb, zb)), V((x0, yb, zb))], [(0, 1, 2, 3)], i % 2)
    g.add([V((x0, -.76, 2.14))] + [V((x0 + .1143 - .1143 * math.cos(k / 8 * math.pi), -.76, 2.14 - .07 * math.sin(k / 8 * math.pi))) for k in range(9)], [tuple(range(1, 10))], i % 2)
g.make('awning', [rd, wh], False)
def crate(x, y, z, w, d, h):
    for i in range(3): zz = z + .01 + i * h / 3; box((x - w, y - d - .012, zz), (x + w, y - d, zz + h / 3 - .015), wood, .003); box((x - w, y + d, zz), (x + w, y + d + .012, zz + h / 3 - .015), wood, .003); box((x - w - .012, y - d, zz), (x - w, y + d, zz + h / 3 - .015), wood, .003); box((x + w, y - d, zz), (x + w + .012, y + d, zz + h / 3 - .015), wood, .003)
def fruit(cx, cy, z, w, d, r, m, n, layers): 
    g = Bag(); 
    for l_ in range(layers):
        k = 1 - l_ / (layers + .6); nx, ny = max(1, int(2 * w * k / (2 * r))), max(1, int(2 * d * k / (2 * r)))
        for i in range(nx):
            for j in range(ny): g.ball((cx + (i - (nx - 1) / 2) * 2 * r + R.gauss(0, r * .1), cy + (j - (ny - 1) / 2) * 2 * r + R.gauss(0, r * .1), z + r + l_ * r * 1.5), r * R.uniform(.93, 1.05), 0, 18, .03)
    return g.make('fruit', m)
apple, orange = mat('apple', '#a8121a', '#d83a28', 9, .25, Coat_Weight=.5), mat('orange', '#e07a12', '#f2a02a', 40, .45, bmp=.0012); guava = mat('guava', '#8fbf3a', '#c4dc62', 9, .4)
crate(-1.02, -.05, .80, .28, .34, .14); fruit(-1.02, -.05, .82, .27, .33, .042, apple, 0, 4); crate(1.03, -.05, .80, .26, .34, .14); fruit(1.03, -.05, .82, .25, .33, .045, orange, 0, 4); crate(1.62, -.9, 0, .30, .26, .30); fruit(1.62, -.9, .20, .28, .24, .05, guava, 0, 4)
# melons with a net on the skin
m, b = raw('melon', Roughness=.75); N, L = m.node_tree.nodes, m.node_tree.links; vo = N.new('ShaderNodeTexVoronoi'); vo.feature = 'DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value = 62; tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMixRGB' if False else 'ShaderNodeVectorMath'); mp.operation = 'ADD'; nn = N.new('ShaderNodeTexNoise'); nn.inputs['Scale'].default_value = 30; L.new(tc.outputs['Object'], nn.inputs['Vector']); sc_ = N.new('ShaderNodeVectorMath'); sc_.operation = 'SCALE'; sc_.inputs['Scale'].default_value = .022; L.new(nn.outputs['Color'], sc_.inputs[0]); L.new(tc.outputs['Object'], mp.inputs[0]); L.new(sc_.outputs[0], mp.inputs[1]); L.new(mp.outputs[0], vo.inputs['Vector']); net = E(vo.outputs[0]).step(.10, .02); n = noise_tex(9, 4); L.new(mixc(net, mixc(n.step(.3, .7), '#c2a24e', '#dcc27a'), '#f2ead2'), b.inputs['Base Color']); bump(b, net, .0022)
def melon(r, seed, rot=False):
    rr = random.Random(seed); K, S_ = 40, 28; vs = []
    for i in range(S_ + 1):
        for k in range(K):
            a, q = i / S_ * math.pi, k / K * math.tau; d = V((math.sin(a) * math.cos(q), math.sin(a) * math.sin(q), math.cos(a))); w = 1 - .028 * abs(math.cos(q * 5)) ** 6 * math.sin(a)
            if rot: w -= .10 * math.exp(-((d - V((-.12, -.72, .68)).normalized()).length / .40) ** 4)
            vs.append(d * r * w * V((1, 1, .95)).length / 1.70)
    return mesh('melon', vs, [(i * K + k, (i + 1) * K + k, (i + 1) * K + (k + 1) % K, i * K + (k + 1) % K) for i in range(S_) for k in range(K)], m)
M_ = [melon(.115, k) for k in range(3)]; [setattr(o, 'location', (0, 0, -20)) for o in M_]; HERO = V((-.04, -.26, .915))
for x, y, z in ((-.52, -.24, .912), (-.28, -.22, .912), (.21, -.24, .912), (.45, -.22, .912), (-.42, .0, .915), (-.17, .02, .915), (.08, .01, .915), (.33, .02, .915), (-.30, -.10, 1.09), (.21, -.09, 1.09), (.45, -.08, 1.08), (-.05, .10, 1.09), (.10, .02, 1.25), (-.16, .02, 1.25)): copy(M_[R.randrange(3)], (x, y, z), (R.uniform(-.5, .5), R.uniform(-.5, .5), R.uniform(0, 6)), R.uniform(.96, 1.05))
hero = melon(.118, 9, True); hero.location = HERO
# the golden-green mould on it, with drops of the medicine
mm, b = raw('mould', Roughness=.95, Sheen_Weight=.5); n = noise_tex(30, 5); at = E.nt.nodes.new('ShaderNodeVertexColor'); at.layer_name = 'rim'; rim = E(at.outputs[1]); sp_ = E.nt.nodes.new('ShaderNodeSeparateColor'); E.nt.links.new(at.outputs[0], sp_.inputs[0]); rim = E(sp_.outputs[0]); c = mixc(n.step(.3, .7), '#1f7a5c', '#58b48c'); c = mixc(rim.step(.72, .95), c, '#f6f7ee'); E.nt.links.new(c, b.inputs['Base Color']); E.nt.links.new(c, b.inputs['Emission Color']); glow_between(mm, lambda t: .05 + .42 * ss(48.6, 49.0, t))
D0 = V((-.12, -.72, .68)).normalized(); T1 = D0.cross(V((0, 0, 1))).normalized(); T2 = D0.cross(T1); g = Bag(); rims = []
for i in range(5200):
    a, u = R.uniform(0, math.tau), math.sqrt(R.random()); e_ = .40 * (1 + .18 * noise.noise(V((math.cos(a) * 1.6, math.sin(a) * 1.6, 3))) + .08 * noise.noise(V((math.cos(a) * 5, math.sin(a) * 5, 8)))); d = (D0 + (T1 * math.cos(a) + T2 * math.sin(a)) * u * e_).normalized(); base = .118 * (1 - .028 * .5 - .10 * math.exp(-((d - D0).length / .40) ** 4)) * V((1, 1, .95)).length / 1.70; h = .015 * (1 - u ** 3) + .004; q = HERO + d * (base + h * R.uniform(.3, 1.15)); k0 = len(g.v); g.ball(q, R.uniform(.0018, .0042), 0, 6); rims += [u] * (len(g.v) - k0)
    if i % 2: s_ = d.cross(V((R.gauss(0, 1), R.gauss(0, 1), 1))).normalized() * .0005; e = q + (d + V([R.gauss(0, .3) for _ in range(3)])).normalized() * R.uniform(.005, .012); k0 = len(g.v); g.add([q - s_, q + s_, e + s_, e - s_], [(0, 1, 2, 3)]); g.ball(e, .0011, 0, 5); rims += [u] * (len(g.v) - k0)
mo = g.make('mould', mm); ca = mo.data.color_attributes.new('rim', 'FLOAT_COLOR', 'POINT'); ca.data.foreach_set('color', [x for r_ in rims for x in (r_, r_, r_, 1)])
gold = mat('gold', '#ffc93a', rough=.06, glow=1.3, Coat_Weight=1.0)
for i in range(16): a, u = R.uniform(0, math.tau), R.uniform(.05, .7); d = (D0 + (T1 * math.cos(a) + T2 * math.sin(a)) * u * .38).normalized(); g = Bag(); g.ball((0, 0, 0), R.uniform(.0035, .0062), 0, 14); o = g.make('gold', gold); o.location = HERO + d * .1235; t0 = 48.35 + i * .035; anim(o, lambda t: dict(scale=(max(.001, pop(t, t0)),) * 3))
g = Bag(); g.ball((0, 0, 0), .0032, 0, 8, 0, (1, 1.5, 1)); g.leaf(V((0, 0, .002)), V((.7, .5, .3)), V((0, 0, 1)), .008, 1); g.leaf(V((0, 0, .002)), V((-.7, .5, .3)), V((0, 0, 1)), .008, 1); fly = g.make('fly', [mat('flyb', '#15181a', rough=.4), glass('wing', '#dfe8ee', .4)]); fly.location = (0, 0, -20)
for i in range(6): ph, r_ = R.uniform(0, 6), R.uniform(.12, .24); o = copy(fly); anim(o, lambda t: dict(location=(HERO.x + math.cos(t * 5.1 + ph) * r_, HERO.y - .06 + math.sin(t * 4.3 + ph * 2) * r_ * .5, HERO.z + .13 + .06 * math.sin(t * 7 + ph)), rotation_euler=(0, 0, t * 5 + ph)))
# people
s = Person('seller'); place(s, (.02, .72, 0), 0)
def S0(p): p.reach('R', (-.26, .10, 1.14), (-1, .4, -.4)); p.hand('R', (.1, -1, -.1), (0, 0, -1)); p.curl('R', (14, 16, 18, 22), 6); p.reach('L', (.40, .14, 1.12), (1, .4, -.4)); p.hand('L', (-.1, -1, -.1), (0, 0, -1)); p.curl('L', (14, 16, 18, 22), 6)
def S1(p): p.turn('head', (1, 0, 0), 10); p.turn('spine01', (1, 0, 0), 6); p.reach('R', (-.34, .02, 1.36), (-1, .3, -.6)); p.hand('R', (-.3, -.6, .7), (0, -.7, -.7)); p.curl('R', (8, 10, 12, 16), 4); p.reach('L', (.34, .06, 1.34), (1, .3, -.6)); p.hand('L', (.3, -.6, .7), (0, -.7, -.7)); p.curl('L', (8, 10, 12, 16), 4)
act(s, [S0, S1], [(45.4, 0), (47.6, 0), (48.1, 1), (50, 1)], lambda p, t: (p.turn('head', (0, 0, 1), 2 * math.sin(t * 2.1)), p.gaze((.9, -1.2, 1.5) if t < 47.4 else tuple(HERO)))); faces(s, [(45.4, SMILE), (47.3, SMILE), (47.9, WONDER), (50, WONDER)], (46.2, 49.2))
d = Person('doctor', '.m'); place(d, (.95, -1.15, 0), -155)
def M0(p): p.turn('head', (0, 0, 1), -8); p.reach('R', p.w('upperarm01.R') + V((.14, -.02, -.50)), (.6, -1, 0)); p.curl('R', (18, 20, 22, 24), 8); p.reach('L', p.w('upperarm01.L') + V((-.10, .04, -.50)), (-.6, -1, 0)); p.curl('L', (18, 20, 22, 24), 8)
def M1(p): p.turn('head', (1, 0, 0), -14); p.turn('spine01', (1, 0, 0), -7); p.reach('L', (.40, -.72, 1.16), (-.4, -.6, -1)); p.hand('L', (-.72, .72, -.05), (0, 0, -1)); p.curl('L', (4, 46, 56, 62), 24); p.reach('R', p.w('upperarm01.R') + V((.14, -.02, -.50)), (.6, -1, 0)); p.curl('R', (18, 20, 22, 24), 8)
act(d, [M0, M1], [(45.4, 0), (46.5, 0), (47.2, 1), (50, 1)], lambda p, t: p.gaze(tuple(HERO))); faces(d, [(45.4, THINK), (47, THINK), (47.6, WONDER), (50, WONDER)])
sun((.45, .75, -1.0), 3.6, (1, .94, .82), 1.5); sky()
camera([(45.4, (.15, 0, 1.45), 2.75, 6, -16, 'hold'), (46.6, (.15, 0, 1.42), 2.5, 6, -9, 'move'), (47.35, (-.02, -.1, 1.14), 1.15, 9, 4, 'hold'), (47.75, (-.02, -.1, 1.13), 1.10, 10, 6, 'move'), (48.45, tuple(HERO + V((0, -.05, .03))), .30, 20, 8, 'hold'), (49.95, tuple(HERO + V((0, -.05, .03))), .245, 24, 14, 'hold')], dof=lambda t: 5.6, lift=.09)
done()
