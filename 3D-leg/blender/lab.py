"""Penicillin, the doctor's laboratory. 13.8-15.9 the first medicine; 20.8-24.3 medicine won back from urine; 27.1-35.0 too little of it, the mould only grows on top."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
init(412, 1052)
NIGHT = lambda t: ss(24.3, 24.6, t) * (1 - ss(30.35, 30.75, t))
# ---------- room
wall = photo('wall', 'blue_plaster_weathered', 2.2, .85, '#d9efe4'); wood = photo('wood', 'weathered_planks', 1.1, .5, '#b9834f'); dark = photo('dark', 'weathered_planks', .9, .6, '#7a4a2a')
box((-3.4, 1.75, 0), (3.4, 1.85, 3.2), wall, 0); box((-3.4, -3, -.05), (3.4, 1.85, 0), mat('floor', '#8fa39a', '#a9bab0', 1.2, .4), 0)
box((-1.7, -.36, .84), (1.75, .30, .90), wood, .008); box((-1.62, -.30, 0), (1.67, .26, .84), dark, .01)
for i in range(6): box((-1.6 + i * .54, -.312, .12), (-1.6 + i * .54 + .46, -.298, .74), wood, .006)
for z in (1.42, 1.86, 2.30): box((.55, 1.50, z), (2.9, 1.76, z + .03), dark, .004); box((-2.9, 1.50, z), (-1.75, 1.76, z + .03), dark, .004)
brown, cap = glass('brown', '#8a4a1c', .55), mat('caps', '#8c1a1a', rough=.4); pap = mat('paper', '#efe8d4', rough=.8); g = Bag(); G2 = Bag(); G3 = Bag()
def jar(x, y, z, r, h):
    P_ = [(r, 0), (r, h * .68), (r * .45, h * .84), (r * .45, h)]; vs, fs = [], []
    for q, zz in P_: vs += [V((x + math.cos(k / 14 * math.tau) * q, y + math.sin(k / 14 * math.tau) * q, z + zz)) for k in range(14)]
    for i in range(3): fs += [(i * 14 + k, i * 14 + (k + 1) % 14, (i + 1) * 14 + (k + 1) % 14, (i + 1) * 14 + k) for k in range(14)]
    g.add(vs, fs); G2.tube([V((x, y, z + h * .95)), V((x, y, z + h * 1.08))], r * .52, seg=12); vs = [V((x + math.cos(a) * r * 1.02, y + math.sin(a) * r * 1.02, z + h * q)) for a in [math.radians(-150 + 12 * k) for k in range(11)] for q in (.18, .55)]; G3.add(vs, [(k * 2, k * 2 + 2, k * 2 + 3, k * 2 + 1) for k in range(10)])
for z in (1.45, 1.89, 2.33):
    for x0, x1 in ((.62, 2.85), (-2.85, -1.82)):
        x = x0
        while x < x1: r = R.uniform(.035, .06); x += r; jar(x, 1.62 + R.uniform(-.03, .03), z, r, R.uniform(.16, .30)); x += r + R.uniform(.012, .04)
g.make('jars', brown); G2.make('caps', cap); G3.make('labs', pap)
# window with daylight / moon
box((-1.45, 1.70, 1.15), (.25, 1.78, 2.55), mat('frame', '#e9e2cf', rough=.6), .01); m, b = raw('pane', Roughness=.2); nt = value(NIGHT); x, y, z = xyz(); day = mixc(z.step(1.3, 2.4), '#d6f0c8', '#8fd4f6'); c = mixc(nt, day, '#0c1a44'); E.nt.links.new(c, b.inputs['Emission Color']); b.inputs['Base Color'].default_value = (0, 0, 0, 1); E.nt.links.new((1.15 - nt * .55).o, b.inputs['Emission Strength'])
for i in range(3): box((-1.38 + i * .54, 1.66, 1.22), (-1.38 + i * .54 + .47, 1.70, 2.48), m, 0)
mo, b = raw('moon', Roughness=1); b.inputs['Emission Color'].default_value = rgb('#fff3cf'); q = Bag(); q.ball((-.62, 1.655, 2.15), .075, 0, 28, 0, (1, .1, 1)); q = q.make('moon', mo); glow_between(mo, lambda t: 1.6 * NIGHT(t)); anim(q, lambda t: dict(hide=NIGHT(t) < .5))
# ---------- things on the bench
bench = .90; UPS = .13                                             # the first apparatus stands on a block, clear of the subtitles
def flask(r, h, liq, fill, name): a = lathe([(.0001, .002), (r * .95, .002), (r, .012), (r * .96, .03), (r * .30, h * .72), (r * .26, h * .78), (r * .26, h * .97), (r * .33, h)], glass(name, '#eef9f6', .12), name); rr = lambda z: r * .95 if z < .03 else lerp(r * .95, r * .30, (z - .03) / (h * .72 - .03)); k = h * .72 * fill; b_ = lathe([(.0001, .006), (r * .9, .006), (r * .93, .015), (rr(.03) * .97, .03)] + [(rr(.03 + (k - .03) * i / 5) * .97, .03 + (k - .03) * i / 5) for i in range(1, 6)] + [(.0001, k)], liq, name + 'l'); return a, b_, k, rr(k)
broth = mat('broth', '#d99a2e', '#f0c052', 8, .12, glow=.12); green = mat('felt', '#1f7a6a', '#8fcfb2', 26, .95, bmp=.004, Sheen_Weight=.4)
# first medicine: mould flask -> glass spout -> bottle in front of him
fa, fb, k, rk = flask(.085, .21, broth, .52, 'fl'); g = Bag(); [g.ball((math.cos(a) * q * rk * .93, math.sin(a) * q * rk * .93, k + .004), R.uniform(.008, .017), 0, 9, .3, (1, 1, .55)) for a, q in [(R.uniform(0, math.tau), math.sqrt(R.random())) for _ in range(150)]]; FL = parent([fa, fb, g.make('felt', green)], (-.30, -.10, bench + .16 + UPS))
SHOW1 = lambda t: t < 16.2
g = Bag(); g.tube([V((-.42, -.10, bench)), V((-.42, -.10, bench + .42))], .006); g.box((-.48, -.17, bench), (-.20, -.03, bench + .012)); g.tube([V((-.42, -.10, bench + .155)), V((-.30, -.10, bench + .155))], .005); g.tube([V((-.30 + math.cos(a) * .075, -.10 + math.sin(a) * .075, bench + .155)) for a in [i / 20 * math.tau for i in range(21)]], .004); steel = mat('steel', '#c9d2d6', rough=.25, Metallic=.9); st1 = g.make('stand', steel); st1.location.z = UPS; blk = box((-.50, -.20, bench), (-.01, .0, bench + UPS), wood, .006)
g = Bag(); g.tube(spline([(-.235, -.10, bench + .235), (-.17, -.10, bench + .245), (-.10, -.10, bench + .21), (-.085, -.10, bench + .165)], 8), .0055, seg=10, caps=False); sp1 = g.make('spout', glass('gl2', '#e8f6f4', .3)); sp1.location.z = UPS
B1 = bottle('dawa', .036, .105, lambda t: .03 + .85 * ss(14.05, 15.15, t), '#ffd76a', glow=.35, shut=lambda t: t > 18); B1.location = (-.085, -.10, bench + UPS); LQ1 = bpy.data.materials['liquid']; glow_between(LQ1, lambda t: .25 + 1.5 * ss(14.85, 15.2, t) * (1 - ss(15.7, 16.2, t)))
gold = mat('golddrop', '#ffcf4a', rough=.06, glow=.9)
def drops(x, y, z0, z1, a, b_, every, r=.0052):
    for i in range(int((b_ - a) / every)):
        t0 = a + i * every; q = Bag(); q.ball((0, 0, 0), r, 0, 12, 0, (1, 1, 1.25)); o = q.make('dr', gold); T_ = math.sqrt(2 * (z0 - z1) / 9.8) * 1.6
        keys(o, 'location', [(t0 + T_ * j / 5, (x, y, z0 - (z0 - z1) * (j / 5) ** 2)) for j in range(6)]); keys(o, 'scale', [(t0 - .14, (.001,) * 3), (t0 - .01, (1,) * 3), (t0 + T_, (1,) * 3), (t0 + T_ + .02, (.001,) * 3)])
drops(-.085, -.10, bench + .158 + UPS, bench + .05 + UPS, 14.0, 15.3, .13)
dl = lathe([(.0001, .001), (.045, .001), (.047, .012), (.045, .012), (.0001, .006)], glass('d2', '#e6f6f8', .3), 'dish2', loc=(.20, -.16, bench)); g = Bag(); [g.ball((.20 + R.gauss(0, .013), -.16 + R.gauss(0, .013), bench + .009), R.uniform(.003, .007), 0, 8, .3) for _ in range(60)]; g.make('dm', green)
# microscope
g = Bag(); X0, Y0 = .52, -.02; g.box((X0 - .07, Y0 - .09, bench), (X0 + .07, Y0 + .09, bench + .025)); g.tube(spline([(X0, Y0 + .07, bench + .02), (X0, Y0 + .10, bench + .15), (X0, Y0 + .07, bench + .27), (X0, Y0 + .01, bench + .31)], 6), .016, seg=12); g.tube([V((X0, Y0 - .02, bench + .15)), V((X0, Y0 + .025, bench + .39))], .019, .015, 14, 1); g.box((X0 - .05, Y0 - .06, bench + .11), (X0 + .05, Y0 + .05, bench + .122)); g.make('micro', [mat('blk', '#1d2226', rough=.3), mat('brass', '#c9963a', rough=.25, Metallic=.9)])
# second apparatus: beaker with the name, flame, coil, small bottle
xs = -.95; SHOW2 = lambda t: 20 < t < 24.4
be = lathe([(.0001, .002), (.068, .002), (.072, .01), (.072, .17), (.076, .176)], glass('beak', '#eef9f6', .14), 'beaker'); bl = lathe([(.0001, .006), (.069, .006), (.069, .12), (.0001, .12)], mat('urine', '#f2c93a', '#f7da62', 5, .08, glow=.12), 'ur'); lb = label('ramesh', .0735, .075, .060, .118, name='lr'); BK = parent([be, bl, lb], (xs, -.12, bench + .15))
g = Bag(); g.tube([V((xs - .10, -.12, bench)), V((xs - .10, -.12, bench + .14))], .006); g.tube([V((xs + .10, -.12, bench)), V((xs + .10, -.12, bench + .14))], .006); g.box((xs - .12, -.20, bench + .138), (xs + .12, -.04, bench + .147)); st2 = g.make('tripod', steel)
lam = lathe([(.0001, 0), (.034, 0), (.036, .03), (.014, .045), (.012, .055), (.0001, .055)], glass('lam', '#bfe0f0', .4), 'lamp', loc=(xs, -.12, bench)); fm, b = raw('flame', Roughness=1); b.inputs['Emission Color'].default_value = rgb('#ffb03a'); b.inputs['Emission Strength'].default_value = 3.2; fl = lathe([(.0001, 0), (.011, .012), (.012, .026), (.006, .05), (.0001, .068)], fm, 'flame', 20, loc=(xs, -.12, bench + .056)); anim(fl, lambda t: dict(scale=(1 + .12 * math.sin(t * 31), 1 + .12 * math.cos(t * 27), 1 + .16 * math.sin(t * 23))))
g = Bag(); pipe_ = spline([(xs, -.12, bench + .31), (xs + .03, -.12, bench + .37), (xs + .12, -.12, bench + .39), (xs + .20, -.12, bench + .37)], 8) + [V((xs + .235 + .035 * math.cos(a), -.12 + .035 * math.sin(a), bench + .36 - a / math.tau * .034)) for a in [i / 16 * math.tau for i in range(16 * 5)]] + [V((xs + .27, -.12, bench + .185)), V((xs + .27, -.12, bench + .15))]; g.tube(pipe_, .0055, seg=9, caps=False); co = g.make('coil', glass('gl3', '#d8f2fa', .42))
sh = lathe([(.056, .0), (.056, .20)], glass('cool', '#cfeaf6', .10), 'jacket', loc=(xs + .235, -.12, bench + .175)); ld = lathe([(.074, 0), (.05, .02), (.008, .035), (.008, .05)], glass('lid', '#e8f6f4', .3), 'lid', loc=(xs, -.12, bench + .325))
B2 = bottle('dawa', .030, .088, lambda t: .03 + .40 * ss(21.7, 23.0, t), '#ffd76a', shut=lambda t: False); B2.location = (xs + .27, -.12, bench); drops(xs + .27, -.12, bench + .148, bench + .03, 21.6, 23.1, .19)
g = Bag(); [g.ball((0, 0, 0), .0045, 0, 8) for _ in range(1)]; bub = g.make('bub', glass('bb', '#fff6c8', .5)); bub.hide_render = True
for i in range(26): o = copy(bub); a, q, ph, sp_ = R.uniform(0, 6.28), R.uniform(0, .06), R.random(), R.uniform(1.1, 1.9); o.parent = BK; anim(o, lambda t: dict(location=(math.cos(a) * q, math.sin(a) * q, .01 + .108 * ((t * sp_ + ph) % 1)), hide=not SHOW2(t)))
# third: a wide glass tank, the mould is only a skin on the water; one drop comes out
xt, yt, W, D_, H_ = .98, -.06, .30, .15, .26
g = Bag()
for a, b_ in (((-W, -D_, 0), (W, -D_ + .005, H_)), ((-W, D_ - .005, 0), (W, D_, H_)), ((-W, -D_, 0), (-W + .005, D_, H_)), ((W - .005, -D_, 0), (W, D_, H_))): g.box(tuple(V(a) + V((xt, yt, bench + .03))), tuple(V(b_) + V((xt, yt, bench + .03))))
WT, b = raw('water', Roughness=.08); b.inputs['Base Color'].default_value = rgb('#f2c25a'); b.inputs['Alpha'].default_value = .62; b.inputs['Emission Color'].default_value = rgb('#ffd98a'); b.inputs['Emission Strength'].default_value = .20
tg = g.make('tank', glass('tankg', '#e2f5f3', .08), False); g = Bag()
for sx in (-1, 1):
    for sy in (-1, 1): g.box((xt + sx * W - .007, yt + sy * D_ - .007, bench + .02), (xt + sx * W + .007, yt + sy * D_ + .007, bench + .03 + H_ + .006))
for z in (bench + .02, bench + .03 + H_): g.box((xt - W - .008, yt - D_ - .008, z), (xt + W + .008, yt - D_ + .006, z + .012)); g.box((xt - W - .008, yt + D_ - .006, z), (xt + W + .008, yt + D_ + .008, z + .012))
br = mat('brassf', '#d8a53c', rough=.28, Metallic=.85); g.make('tframe', br); LV = bench + .03 + .20
box((xt - W + .006, yt - D_ + .006, bench + .034), (xt + W - .006, yt + D_ - .006, LV), WT, 0)
g = Bag(); N_ = 1300
for i in range(N_): x_, y_ = R.uniform(-W + .012, W - .012), R.uniform(-D_ + .012, D_ - .012); g.ball((x_, y_, R.uniform(-.004, .008)), R.uniform(.007, .016), 0, 8, .35, (1, 1, .6))
fe = g.make('skin', green); fe.location = (xt, yt, LV); anim(fe, lambda t: dict(scale=(1, 1, .02 + .98 * ss(30.75, 31.45, t))))
g = Bag(); g.tube(spline([(xt + W, yt, bench + .075), (xt + W + .05, yt, bench + .075), (xt + W + .075, yt, bench + .06), (xt + W + .078, yt, bench + .035 + .10 * 0)], 7), .009, seg=12); g.tube([V((xt + W + .035, yt, bench + .078)), V((xt + W + .035, yt, bench + .105))], .004); g.tube([V((xt + W + .015, yt, bench + .106)), V((xt + W + .055, yt, bench + .106))], .005); tp = g.make('tap', br)
for o in (tp,): o.location.z = .075
B3 = bottle('dawa', .032, .092, lambda t: .02 + .06 * ss(33.7, 34.2, t), '#ffd76a', shut=lambda t: False); B3.location = (xt + W + .078, yt, bench); drops(xt + W + .078, yt, bench + .105, bench + .02, 33.55, 34.4, .62, .007)
# wish: many bottles
B4 = bottle('dawa', .034, .10, lambda t: .05 if t < 30.6 else .05, '#ffd76a'); B4.location = (.02, -.20, bench); WISH = []
for r_ in range(4):
    for c_ in range(9):
        if r_ > 1 and 2 < c_ < 6: continue                             # his face stays free
        o = parent([copy(k_, k_.location) for k_ in B1.children]); [setattr(k_, 'parent', o) for k_ in o.children]
        for k_ in o.children:
            if k_.name.startswith('liq'): k_.scale.z = .85
            k_.hide_render = False
        x_, z_ = -.62 + c_ * .155, bench + .13 * r_ + .16; t0 = 29.22 + r_ * .16 + abs(c_ - 4) * .05; anim(o, lambda t: dict(location=(x_, .02 + .03 * r_, z_ + .012 * math.sin(t * 3 + c_)), scale=(max(.001, pop(t, t0, .3) * 1.25 * (1 - ss(30.38, 30.6, t))),) * 3))
def only(objs, fn):
    for o in objs:
        for q in [o] + list(o.children): anim(q, lambda t: dict(hide=not fn(t) or (q.name.startswith('cap') and o in OPEN and OPEN[o](t))))
OPEN = {B1: lambda t: t < 18, B2: lambda t: True}
only([BK, st2, lam, fl, co, sh, ld, B2], SHOW2); only([B4], lambda t: 27 < t < 30.7); only([FL, st1, sp1, B1, blk], lambda t: t < 24.5)
# ---------- the doctor
p = Person('doctor'); place(p, (0, .52, 0)); hz = p.w('eye.L').z
def look(p, x, y, z, k=1): p.turn('neck01', (1, 0, 0), 6 * k)
def P0(p): p.turn('spine01', (1, 0, 0), 9); p.turn('head', (1, 0, 0), 12); p.reach('R', (-.24, .16, bench + .04), (-1, .5, -.2)); p.hand('R', (.25, -1, -.05), (0, .1, -1)); p.curl('R', (12, 14, 16, 20), 6); p.reach('L', (.20, .14, bench + .04), (1, .5, -.2)); p.hand('L', (-.25, -1, -.05), (0, .1, -1)); p.curl('L', (12, 14, 16, 20), 6)
def P1(p): p.turn('spine01', (1, 0, 0), 2); p.turn('head', (1, 0, 0), 8); p.reach('R', (-.30, .10, 1.36), (-1, .4, -.6)); p.hand('R', (-.1, -.25, 1), (.5, -1, 0)); p.curl('R', (10, 12, 14, 18), 4); p.reach('L', (.28, .12, 1.32), (1, .4, -.6)); p.hand('L', (.1, -.25, 1), (-.5, -1, 0)); p.curl('L', (10, 12, 14, 18), 4)
def P2(p): p.turn('spine03', (0, 0, 1), -16); p.turn('spine01', (1, 0, 0), 8); p.turn('head', (0, 0, 1), -16); p.turn('head', (1, 0, 0), 12); p.reach('R', (-.52, .12, bench + .05), (-1, .5, -.1)); p.hand('R', (-.3, -1, 0), (0, .1, -1)); p.curl('R', (14, 16, 18, 22), 6); p.reach('L', (.12, .14, bench + .04), (1, .5, -.2)); p.hand('L', (-.2, -1, 0), (0, .1, -1)); p.curl('L', (14, 16, 18, 22), 6)
def P3(p): p.turn('spine01', (1, 0, 0), 3); p.turn('head', (1, 0, 0), 9); p.turn('head', (0, 0, 1), -10); p.reach('R', (-.30, .00, 1.36), (-1, .3, -.8)); p.hand('R', (.25, -.40, .85), (.7, .2, 0)); p.curl('R', (30, 34, 40, 44), 22); p.reach('L', (.14, .10, bench + .014), (1, .5, -.2)); p.hand('L', (-.2, -1, .04), (0, .1, -1)); p.curl('L', (10, 11, 12, 15), 6)
def P4(p): p.turn('spine01', (1, 0, 0), 14); p.turn('head', (1, 0, 0), 16); p.reach('R', (-.13, .10, bench + .05), (-1, .3, -.2)); p.hand('R', (.5, -1, 0), (.2, .1, -1)); p.curl('R', (22, 24, 26, 30), 10); p.reach('L', (.17, .10, bench + .05), (1, .3, -.2)); p.hand('L', (-.5, -1, 0), (-.2, .1, -1)); p.curl('L', (22, 24, 26, 30), 10)
def P5(p): p.turn('spine03', (0, 0, 1), 26); p.turn('spine01', (1, 0, 0), 8); p.turn('head', (0, 0, 1), 26); p.turn('head', (1, 0, 0), 12); p.reach('L', (.50, .14, bench + .05), (1, .5, -.1)); p.hand('L', (.3, -1, 0), (0, .1, -1)); p.curl('L', (14, 16, 18, 22), 6); p.reach('R', (-.05, .14, bench + .04), (-1, .5, -.2)); p.hand('R', (.2, -1, 0), (0, .1, -1)); p.curl('R', (14, 16, 18, 22), 6)
GZ = [(13, (-.085, -.10, 1.0)), (15.15, (-.085, -.10, 1.05)), (20, (xs + .27, -.12, 1.0)), (23.2, (-.26, -.10, 1.50)), (26, (.02, -.2, .98)), (28.3, (0, -2.5, 1.5)), (29.2, (0, -.6, 1.25)), (30.62, (xt + .1, yt, 1.1))]
def life(p, t):
    p.turn('head', (1, 0, 0), .8 * math.sin(t * 2.3)); p.turn('spine03', (1, 0, 0), .5 * math.sin(t * 1.7)); g_ = [q for q in GZ if q[0] <= t][-1][1]; p.gaze(g_)
act(p, [P0, P1, P2, P3, P4, P5], [(13.7, 0), (14.75, 0), (15.2, 1), (19, 1), (19.5, 2), (23.0, 2), (23.45, 3), (24.4, 3), (26.8, 4), (28.05, 4), (28.5, 0), (30.45, 0), (30.95, 5), (35.1, 5)], life, every=2)
faces(p, [(13.7, THINK), (14.6, THINK), (14.95, JOY), (16, JOY), (20.5, THINK), (23.0, THINK), (23.4, SMILE), (24.4, SMILE), (26.9, SAD), (28.0, SAD), (28.35, SMILE), (29.1, SMILE), (29.4, WONDER), (30.4, WONDER), (30.8, THINK), (33.2, THINK), (33.7, SAD), (35.1, SAD)], (14.3, 21.6, 27.9, 29.9, 32.2, 34.3))
sy = Bag(); sy.tube([V((0, 0, 0)), V((0, 0, .085))], .0095, seg=14); sy.tube([V((0, 0, .085)), V((0, 0, .135))], .0032, seg=8, m=1); sy.tube([V((0, 0, .135)), V((0, 0, .139))], .011, seg=14, m=1); sy.tube([V((0, 0, -.004)), V((0, 0, -.05))], .0011, .0006, 6, 1); sy.tube([V((0, 0, .004)), V((0, 0, .055))], .0078, seg=12, m=2); SY = sy.make('syringe', [glass('sg', '#eef9f6', .2), steel, gold])
follow(SY, p, 'R', lambda t, w, k, tip, n: dict(location=tuple(k.lerp(tip, .45) + n * .028), rotation_euler=(math.radians(200), 0, math.radians(20)), hide=not 23.1 < t < 24.4))
# ---------- light: day from the window side, a warm desk lamp at night
S_ = sun((.45, .75, -.75), 2.6, (1, .95, .86), 3); bg = flat_world('#bfe0e6', .6); LA = lamp((-.55, -.15, 1.55), 0, (1, .72, .38), .12); LO = next(o for o in sc.objects if o.data == LA); LA_ = lambda t: ss(28.6, 29.2, t)
for f in frames_(): t = f / 30; n_ = NIGHT(t); S_.energy = 2.6 * (1 - .93 * n_); S_.keyframe_insert('energy', frame=f); bg.inputs[1].default_value = .6 - .47 * n_; bg.inputs[1].keyframe_insert('default_value', frame=f); LA.energy = (26 + 104 * LA_(t)) * n_; LA.keyframe_insert('energy', frame=f); LO.location = V((-.55, -.15, 1.55)).lerp(V((-.75, -1.25, 2.0)), LA_(t)); LO.keyframe_insert('location', frame=f)
F_ = (0, .42, 1.50)
camera([
 (13.75, (-.30, -.10, 1.29), .20, 24, 12, 'move'), (14.42, (-.18, -.10, 1.15), .36, 13, 10, 'move'), (15.05, (-.06, .15, 1.24), .84, 5, 6, 'hold'), (16.6, (-.06, .15, 1.24), .78, 5, 2, 'hold'),
 (20.6, (xs + .02, -.12, bench + .19), .30, 10, 14, 'hold'), (21.45, (xs + .02, -.12, bench + .19), .285, 10, 10, 'move'), (22.0, (xs + .20, -.12, bench + .115), .34, 8, -4, 'hold'), (22.9, (xs + .22, -.12, bench + .09), .30, 8, -8, 'move'), (23.45, (-.08, .20, 1.42), .66, 4, 6, 'hold'), (25, (-.08, .20, 1.42), .62, 4, 2, 'hold'),
 (27.0, (.02, .10, 1.09), 1.00, 6, 10, 'hold'), (28.6, (.02, .10, 1.10), .94, 5, 4, 'move'), (29.35, (0, .10, 1.12), 1.36, 6, 0, 'hold'), (30.42, (0, .10, 1.12), 1.30, 6, -2, 'move'), (31.0, (xt, yt, bench + .20), .62, 13, -4, 'hold'), (31.7, (xt, yt, bench + .20), .58, 11, 0, 'move'), (32.6, (xt - .04, yt, bench + .19), .40, -5, 8, 'hold'), (33.15, (xt - .02, yt, bench + .18), .40, -3, 8, 'move'), (33.62, (xt + W + .03, yt, bench + .04), .30, 9, 4, 'hold'), (35.2, (xt + W + .05, yt, bench + .035), .26, 9, -2, 'hold')],
 fill=lambda t: 1.0 - .78 * NIGHT(t), lift=.10)
done()
