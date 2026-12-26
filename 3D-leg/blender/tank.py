"""Penicillin 34.8-43.4 s: huge tanks. Air goes in, the mould fills the whole tank, but the tap gives one drop: the mould itself is weak."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
init(1045, 1301)
GROW = (37.05, 38.65); AIR = 36.15; WEAK = lambda t: ss(41.65, 42.7, t)
brick = photo('brick', 'rough_plaster_brick_02', 2.4, .9, '#f0b090', .012, gain=2.4); conc = mat('conc', '#b9b4a8', '#cfcabd', 1.4, .45, bmp=.002); steel = mat('steel', '#b9c3c8', '#d9e0e3', 3, .32, (1, 1, 18), .0008, Metallic=.85); brass = mat('brass', '#d8a53c', rough=.26, Metallic=.9); blue = mat('blue', '#2f7fd0', rough=.35, Coat_Weight=.5); red = mat('red', '#d02018', rough=.35, Coat_Weight=.4); iron = mat('iron', '#30363a', rough=.5, Metallic=.5)
box((-9, 4.2, 0), (9, 4.4, 7), brick, 0); box((-9, -8, -.1), (9, 4.4, 0), conc, 0)
m, b = raw('pane', Roughness=.2); x, y, z = xyz(); E.nt.links.new(mixc(z.step(3.1, 5.2), '#e9f7d8', '#8fd4f6'), b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 1.15; b.inputs['Base Color'].default_value = (0, 0, 0, 1); fr = mat('frame', '#2c5a4a', rough=.5)
for i in range(-3, 4): box((i * 2.5 - .75, 4.12, 3.0), (i * 2.5 + .75, 4.2, 5.4), fr, .01); [box((i * 2.5 - .68 + c * .47, 4.08, 3.08 + r_ * .78), (i * 2.5 - .68 + c * .47 + .42, 4.13, 3.08 + r_ * .78 + .72), m, 0) for c in range(3) for r_ in range(3)]
g = Bag()
for i in range(-3, 4): g.box((i * 2.5 - .08, -8, 6.0), (i * 2.5 + .08, 4.2, 6.25)); g.tube([V((i * 2.5 + 1.25, .5, 6.1)), V((i * 2.5 + 1.25, .5, 5.2))], .012)
g.box((-9, 1.2, 6.2), (9, 1.4, 6.45)); g.make('beams', iron, False); sm = mat('shade', '#2f8a5a', rough=.4); bl = mat('bulb', '#fff0c8', glow=9)
for i in range(-3, 4): lathe([(.30, 0), (.05, .16), (.04, .22)], sm, 'shade', loc=(i * 2.5 + 1.25, .5, 5.0)); q = Bag(); q.ball((i * 2.5 + 1.25, .5, 5.02), .06, 0, 14); q.make('bulb', bl)
# one tank: radius .8, height 3, a tall window of glass in front
RT, HT, Z0 = .80, 2.9, .55; WA = math.radians(52)
def tank(cx, cy, main):
    g = Bag(); n = 64; a0, a1 = -math.pi / 2 + WA, 1.5 * math.pi - WA; vs = []; zs = [Z0, Z0 + HT]
    for i in range(n + 1): a = a0 + (a1 - a0) * i / n; vs += [V((cx + math.cos(a) * RT, cy + math.sin(a) * RT, z)) for z in zs]
    g.add(vs, [(i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1) for i in range(n)])
    for z_, h in ((Z0, .26), (Z0 + HT - .30, .30)):                    # full rings under and over the window
        vs = [V((cx + math.cos(k / 72 * math.tau) * RT * 1.003, cy + math.sin(k / 72 * math.tau) * RT * 1.003, z_ + h * j)) for k in range(72) for j in (0, 1)]; g.add(vs, [(k * 2, (k * 2 + 2) % 144, (k * 2 + 3) % 144, k * 2 + 1) for k in range(72)])
    dome = [(RT * math.cos(q * math.pi / 2 / 8), Z0 + HT + .36 * math.sin(q * math.pi / 2 / 8)) for q in range(9)]; vs = [V((cx + math.cos(k / 72 * math.tau) * r, cy + math.sin(k / 72 * math.tau) * r, z)) for r, z in dome for k in range(72)]; g.add(vs, [(i * 72 + k, i * 72 + (k + 1) % 72, (i + 1) * 72 + (k + 1) % 72, (i + 1) * 72 + k) for i in range(8) for k in range(72)])
    vs = [V((cx + math.cos(k / 72 * math.tau) * RT * r, cy + math.sin(k / 72 * math.tau) * RT * r, Z0 - .12 * (1 - r))) for r in (1, .5, .02) for k in range(72)]; g.add(vs, [(i * 72 + k, i * 72 + (k + 1) % 72, (i + 1) * 72 + (k + 1) % 72, (i + 1) * 72 + k) for i in range(2) for k in range(72)])
    for z_ in (Z0 + .01, Z0 + .26, Z0 + HT - .30, Z0 + HT): g.tube([V((cx + math.cos(k / 72 * math.tau) * (RT + .012), cy + math.sin(k / 72 * math.tau) * (RT + .012), z_)) for k in range(73)], .028, seg=10, m=1)
    for s_ in (-1, 1): a = -math.pi / 2 + s_ * WA; g.tube([V((cx + math.cos(a) * (RT + .008), cy + math.sin(a) * (RT + .008), z)) for z in (Z0 + .26, Z0 + HT - .30)], .026, seg=10, m=1); [g.ball((cx + math.cos(a + s_ * .07) * (RT + .004), cy + math.sin(a + s_ * .07) * (RT + .004), Z0 + .4 + k * .2), .018, 0, 8) for k in range(11)]
    for k in range(4): a = k * math.pi / 2 + .785; g.tube([V((cx + math.cos(a) * RT * .8, cy + math.sin(a) * RT * .8, 0)), V((cx + math.cos(a) * RT * .8, cy + math.sin(a) * RT * .8, Z0 + .05))], .05, seg=12, m=2)
    g.tube(spline([(cx, cy, Z0 + HT + .34), (cx, cy, Z0 + HT + .8), (cx, cy + .5, Z0 + HT + 1.1), (cx, cy + 3.4, Z0 + HT + 1.1)], 8), .06, seg=14, m=3)
    g.make('tank', [steel, brass, iron, blue])
    vs = [V((cx + math.cos(-math.pi / 2 - WA + 2 * WA * i / 30) * RT * .995, cy + math.sin(-math.pi / 2 - WA + 2 * WA * i / 30) * RT * .995, z)) for i in range(31) for z in (Z0 + .2, Z0 + HT - .25)]; mesh('window', vs, [(i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1) for i in range(30)], glass('wg', '#eaf8f6', .05))
for cx, cy in ((0, 0), (-2.35, .9), (2.35, .9), (-4.7, 1.8), (4.7, 1.8)): tank(cx, cy, cx == 0)
g = Bag(); g.tube(spline([(-8, -.25, .16), (-1.4, -.25, .16), (-.5, -.2, .16), (0, 0, .30), (0, 0, .5)], 10), .07, seg=14); g.tube([V((-8, .55, .16)), V((8, .55, .16))], .07, seg=14); g.make('airpipe', blue)
# broth
m, b = raw('broth', Roughness=.1); b.inputs['Alpha'].default_value = .15; b.inputs['Base Color'].default_value = rgb('#f0cf86'); b.inputs['Emission Color'].default_value = rgb('#ffe2a0'); b.inputs['Emission Strength'].default_value = .10
for cx, cy in ((0, 0), (-2.35, .9), (2.35, .9), (-4.7, 1.8), (4.7, 1.8)): lathe([(.001, Z0 + .02), (RT * .97, Z0 + .02), (RT * .97, Z0 + HT - .42), (.001, Z0 + HT - .42)], m, 'broth', loc=(cx, cy, 0))
back = mat('inside', '#efd9a0', glow=.30); [mesh('inside', [V((cx + math.cos(a) * RT * .93, cy + math.sin(a) * RT * .93, z)) for a in [math.radians(20 + 14 * k) for k in range(11)] for z in (Z0 + .1, Z0 + HT - .3)], [(i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1) for i in range(10)], back) for cx, cy in ((0, 0), (-2.35, .9), (2.35, .9), (-4.7, 1.8), (4.7, 1.8))]
# mould balls: healthy green, turning thin and grey when we learn it is weak
mm, b = raw('mould', Roughness=.95, Sheen_Weight=.5); wk = value(WEAK); n = noise_tex(22, 5); x, y, z = xyz(); r_ = E.op('SQRT', x * x + y * y + z * z); c = mixc(n.step(.3, .7), '#1f7a6a', '#6fc4a4'); c = mixc((n * .5 + r_ * 6.0).step(.80, 1.02), c, '#eef6ea'); c = mixc(wk * .85, c, mixc(n.step(.3, .7), '#8a8670', '#c4bfa6')); E.nt.links.new(c, b.inputs['Base Color']); B_ = []
for k in range(5):
    g = Bag(); rr = random.Random(k)
    for i in range(150): d = V([rr.gauss(0, 1) for _ in range(3)]).normalized(); g.ball(d * .066 * rr.uniform(.75, 1.08), rr.uniform(.012, .026), 0, 7, .3)
    g.ball((0, 0, 0), .062, 0, 16, .25)
    for i in range(110): d = V([rr.gauss(0, 1) for _ in range(3)]).normalized(); s_ = d.cross(V((.3, .5, .8))).normalized() * .0012; e = d * rr.uniform(.095, .125); g.add([d * .06 - s_, d * .06 + s_, e + s_, e - s_], [(0, 1, 2, 3)])
    o = g.make('ball', mm); o.location = (0, 0, -50); B_.append(o)
for tk, (cx, cy) in enumerate(((0, 0), (-2.35, .9), (2.35, .9), (-4.7, 1.8), (4.7, 1.8))):
    for i in range(330 if tk == 0 else 150):
        a, q, h = R.uniform(0, math.tau), math.sqrt(R.random()) * RT * .84, R.random(); front = R.random() < .55
        if front: a = -math.pi / 2 + R.uniform(-1, 1) * WA * 1.1; q = R.uniform(.55, .86) * RT
        t0 = GROW[0] + (GROW[1] - GROW[0]) * (.05 + .80 * h) + R.uniform(-.1, .1); s0, ph, sp = R.uniform(.55, 1.25), R.uniform(0, 6), R.uniform(.5, 1.0); o = copy(B_[i % 5], rot=(ph, ph * 2, 0)); z0 = Z0 + .16 + h * (HT - .68)
        anim(o, lambda t: dict(location=(cx + math.cos(a + .10 * math.sin(t * .7 + ph)) * q, cy + math.sin(a + .10 * math.sin(t * .7 + ph)) * q, z0 + .035 * math.sin(t * sp * 2.4 + ph) - .10 * WEAK(t) * (h > .3)), rotation_euler=(ph + t * .5, ph * 2 + t * .35, 0), scale=(max(.001, pop(t, t0, .5) * s0 * (1 - .42 * WEAK(t))),) * 3))
g = Bag(); [g.ball((R.gauss(0, 1) * .3, R.gauss(0, 1) * .3, R.uniform(-.02, .02)), R.uniform(.03, .06), 0, 8, .4) for _ in range(120)]; film = g.make('film', mm); film.location = (0, 0, Z0 + HT - .43); film.scale = (.9, .9, 1); anim(film, lambda t: dict(scale=(.85, .85, max(.001, 1 - ss(37.1, 37.8, t)))))      # before the air: only a skin on top
g = Bag(); g.ball((0, 0, 0), .02, 0, 12); bb = g.make('bub', glass('bg', '#ffffff', .45)); bb.location = (0, 0, -50)
for i in range(190):
    a, q, ph, sp, s0 = R.uniform(0, math.tau), math.sqrt(R.random()) * RT * .85, R.random(), R.uniform(.45, .8), R.uniform(.5, 1.5); a = -math.pi / 2 + R.uniform(-1, 1) * WA if i % 3 else a; q = R.uniform(.4, .88) * RT; o = copy(bb)
    def bf(t):
        k = (t - AIR) * sp + ph * 1.0; up = k - ph; h = (k % 1) if k > ph + ph else 0; return dict(location=(math.cos(a) * q + .02 * math.sin(t * 7 + ph * 9), math.sin(a) * q, Z0 + .1 + h * (HT - .55)), hide=t < AIR or k < 2 * ph, scale=(s0 * (.6 + .5 * h),) * 3)
    anim(o, bf)
# tap, stool, bottle with next to nothing in it
g = Bag(); ty = -RT - .02; g.tube(spline([(.0, ty + .1, Z0 + .13), (.0, ty - .10, Z0 + .13), (.0, ty - .17, Z0 + .10), (.0, ty - .175, Z0 + .03)], 8), .026, seg=14); g.tube([V((0, ty - .06, Z0 + .13)), V((0, ty - .06, Z0 + .21))], .010); g.tube([V((math.cos(k / 20 * math.tau) * .055, ty - .06 + math.sin(k / 20 * math.tau) * .055, Z0 + .215)) for k in range(21)], .009, seg=8, m=1); g.tube([V((-.055, ty - .06, Z0 + .215)), V((.055, ty - .06, Z0 + .215))], .006, m=1); g.make('tap', [brass, red])
wood = photo('wood', 'weathered_planks', .7, .5, '#a06a3c'); lathe([(.001, .02), (.15, .02), (.155, .035), (.15, .05), (.001, .05)], wood, 'stool', loc=(0, ty - .175, .28)); g = Bag(); [g.tube([V((math.cos(a) * .10, ty - .175 + math.sin(a) * .10, .31)), V((math.cos(a) * .15, ty - .175 + math.sin(a) * .15, 0))], .014, seg=10) for a in (.6, 2.2, 3.7, 5.3)]; g.make('legs', wood)
BT = bottle('dawa', .048, .14, lambda t: .015 + .035 * ss(40.45, 40.6, t) + .03 * ss(41.25, 41.4, t), '#ffd76a', glow=.3, shut=lambda t: t < 40.0); BT.location = (0, ty - .175, .33); gold = mat('goldd', '#ffcf4a', rough=.06, glow=.9)
for t0 in (40.12, 40.92, 41.6): g = Bag(); g.ball((0, 0, 0), .0095, 0, 14, 0, (1, 1, 1.3)); o = g.make('drop', gold); keys(o, 'location', [(t0 + .24 * j / 5, (0, ty - .175, Z0 + .02 - .19 * (j / 5) ** 2)) for j in range(6)]); keys(o, 'scale', [(t0 - .35, (.001,) * 3), (t0, (1, 1, 1)), (t0 + .24, (1, 1, 1)), (t0 + .26, (.001,) * 3)])
# the doctor beside the tank
d = Person('doctor', '.t'); place(d, (1.32, -1.05, 0), -30)
def Q0(p): p.turn('head', (1, 0, 0), -16); p.turn('spine03', (0, 0, 1), -14); p.turn('head', (0, 0, 1), -16); p.reach('R', p.w('upperarm01.R') + V((-.12, -.12, -.48)), (-.3, 1, 0)); p.curl('R', (18, 20, 22, 24), 8); p.reach('L', p.w('upperarm01.L') + V((.10, -.05, -.50)), (.3, 1, 0)); p.curl('L', (18, 20, 22, 24), 8)
def Q1(p): p.turn('head', (1, 0, 0), -14); p.turn('head', (0, 0, 1), -10); p.reach('R', p.w('upperarm01.R') + V((-.24, -.12, .42)), (-1, .2, -.2)); p.hand('R', (-.2, -.1, 1), (.3, -1, 0)); p.curl('R', (8, 10, 12, 16), 4); p.reach('L', p.w('upperarm01.L') + V((.24, -.12, .40)), (1, .2, -.2)); p.hand('L', (.2, -.1, 1), (-.3, -1, 0)); p.curl('L', (8, 10, 12, 16), 4)
def Q2(p): p.turn('head', (1, 0, 0), 18); p.turn('head', (0, 0, 1), -24); p.turn('spine01', (1, 0, 0), 8); p.reach('R', p.w('upperarm01.R') + V((.12, -.30, -.14)), (-1, .2, -.8)); p.hand('R', (.5, -.2, .9), (.4, .9, 0)); p.curl('R', (30, 34, 38, 42), 14); p.reach('L', p.w('upperarm01.L') + V((-.05, -.26, -.36)), (1, .4, -.4)); p.curl('L', (24, 26, 28, 30), 10)
act(d, [Q0, Q1, Q2], [(34.7, 0), (38.0, 0), (38.5, 1), (39.65, 1), (40.1, 2), (43.5, 2)], lambda p, t: (p.turn('head', (1, 0, 0), .8 * math.sin(t * 2.2)), p.gaze((0, -.8, 2.0) if t < 39.8 else (0, -1.1, .6))))
faces(d, [(34.7, WONDER), (37.6, WONDER), (38.3, JOY), (39.6, JOY), (40.2, THINK), (41.6, SAD), (43.5, SAD)], (35.9, 37.0, 39.2, 40.9))
sun((.35, .9, -.8), 2.3, (1, .95, .86), 3); flat_world('#cfe0e4', .55); lamp((0, -2.6, 4.6), 160, (1, .9, .72), 1.5, (0, 0, 1.8))
camera([(34.7, (0, 0, 1.2), 1.9, -7, 10, 'move'), (35.75, (0, 0, 1.85), 3.7, 0, 16, 'hold'), (36.15, (0, 0, 1.85), 3.6, 0, 14, 'move'), (36.75, (0, -.6, 1.25), 1.55, 3, 8, 'hold'), (37.2, (0, -.6, 1.35), 1.5, 3, 5, 'move'), (38.2, (.55, -.4, 1.75), 2.9, 0, -8, 'hold'), (39.7, (.55, -.4, 1.75), 2.7, 1, -14, 'move'), (40.2, (0, ty - .15, .40), .64, 7, -10, 'hold'), (41.6, (0, ty - .15, .40), .60, 6, -4, 'move'), (42.15, (0, -.75, 1.55), .95, 2, 8, 'hold'), (43.5, (0, -.75, 1.6), .80, 2, 14, 'hold')], lift=.08)
done()
