"""Penicillin 49.6-54.1 s: the war. Suresh at the front is hit by a blast. Nothing cruel is shown: smoke, dust, he holds his arm."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
init(1489, 1621); HIT = 53.02
mud = mat('mud', '#5a4028', '#8a6844', 1.6, .95, bmp=.05); n, vs = 150, []
def gz(x, y): 
    h = noise.noise(V((x * .35, y * .35, 2))) * .22 + noise.noise(V((x * 1.3, y * 1.3, 5))) * .06
    for cx, cy, r in ((-3, 5, 1.6), (3.4, 7, 2.0), (.6, 11, 2.2), (-6, 10, 2.4)): d = math.hypot(x - cx, y - cy) / r; h += -.55 * math.exp(-d ** 4 * 2) + .30 * math.exp(-((d - 1.1) / .28) ** 2)
    return h * min(1, max(0, (math.hypot(x, y - .4) - .8) / 1.5))
for i in range(n + 1):
    for j in range(n + 1): x, y = (i / n - .5) * 44, -5 + j / n * 44; vs.append((x, y, gz(x, y)))
mesh('ground', vs, [(i * (n + 1) + j, (i + 1) * (n + 1) + j, (i + 1) * (n + 1) + j + 1, i * (n + 1) + j + 1) for i in range(n) for j in range(n)], mud)
g = Bag(); [g.ball((R.gauss(0, 3.5), -2 + abs(R.gauss(0, 5)), .02), R.uniform(.02, .07), 0, 7, .5) for _ in range(420)]; g.make('stones', mat('stone', '#6a5a48', '#94826a', 4, .9))
# sandbags
sack = photo('sack', 'hessian_230', .5, .95, '#e0c48c', .003); bags = []
for k in range(4):
    vs = []; S_, K = 14, 22
    for i in range(S_ + 1):
        for q in range(K): a, b = i / S_ * math.pi, q / K * math.tau; e_ = lambda c, e: math.copysign(abs(c) ** e, c); p = V((e_(math.cos(a), .7) * .25, e_(math.sin(a) * math.cos(b), .75) * .135, e_(math.sin(a) * math.sin(b), .8) * .082)); vs.append(p * (1 + .09 * noise.noise(p * 9 + V((k * 7, 0, 0)))))
    o = mesh('bag', vs, [(i * K + q, (i + 1) * K + q, (i + 1) * K + (q + 1) % K, i * K + (q + 1) % K) for i in range(S_) for q in range(K)], sack); o.location = (0, 0, -20); bags.append(o)
def wall_(x0, x1, y, rows, bend=0):
    for r_ in range(rows):
        x = x0 + (.22 if r_ % 2 else 0) + r_ * .05
        while x < x1 - r_ * .05: copy(bags[R.randrange(4)], (x, y + bend * x * x + R.gauss(0, .015) + (.09 if r_ % 2 else 0), .07 + r_ * .135), (R.gauss(0, .05), R.gauss(0, .05), 2 * bend * x + R.gauss(0, .08)), R.uniform(.95, 1.06)); x += .465
wall_(-2.6, 2.6, .95, 7, .03); wall_(-2.6, 2.6, 1.17, 6, .03); wall_(-3.6, -1.35, -.35, 3); wall_(1.5, 3.8, -.2, 3)
# wire, broken trees, boards
g = Bag(); wire = mat('wire', '#2c2a28', rough=.5, Metallic=.8)
for x in range(-7, 8): g.tube([V((x, 3.6 + .3 * math.sin(x), gz(x, 3.6))), V((x + R.gauss(0, .08), 3.6 + .3 * math.sin(x), 1.25))], .03, seg=7)
for z in (.4, .8, 1.15): g.tube([V((-7 + i * .1, 3.6 + .3 * math.sin(-7 + i * .1) + .05 * math.sin(i * 1.9), z + .05 * math.cos(i * 1.9) - .08 * abs(math.sin(i * .1 * math.pi)))) for i in range(141)], .006, seg=5)
g.make('wire', wire); g = Bag()
for x, y, h in ((-5.5, 8, 4.2), (4.8, 9.5, 5.0), (-2.6, 14, 4.6), (8.5, 13, 5.5), (1.8, 17, 4.4)):
    p = spline([(x, y, -.2), (x + .15, y, h * .4), (x - .1, y, h * .75), (x + .2, y, h)], 6); g.tube(p, .2, .07, 9); [g.tube([p[k], p[k] + V((R.uniform(-1, 1), R.uniform(-.4, .4), R.uniform(.3, .9)))], .06, .015, 6) for k in (9, 12, 15, 17)]
g.make('trees', mat('burnt', '#1f1814', '#3a2c22', 5, .95)); wood = photo('wood', 'weathered_planks', .9, .7, '#9a7450'); [box((-1.9 + i * .33, -1.6 + R.gauss(0, .03), .01), (-1.9 + i * .33 + .29, .7, .045), wood, .004) for i in range(12)]
# blasts: fire for a moment, then smoke that rolls up, dirt thrown out
fire = mat('fire', '#ffb648', '#ff6a1a', 2, 1, glow=7); smoke, b = raw('smoke', Roughness=1.0); n = noise_tex(1.6, 6); E.nt.links.new(mixc(n.step(.3, .7), '#4a3c34', '#a08a78'), b.inputs['Base Color']); lw = E.nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; E.nt.links.new((E(lw.outputs[1]).step(.95, .25) * (n.step(.25, .6) * .5 + .5) * .75).o, b.inputs['Alpha']); dirtm = mat('clod', '#3e2c1c', rough=1); base = Bag(); base.ball((0, 0, 0), 1, 0, 36, .16); SM = base.make('sm', smoke); base = Bag(); base.ball((0, 0, 0), 1, 0, 20, .5); FI = base.make('fi', fire); base = Bag(); base.ball((0, 0, 0), 1, 0, 6, .6); CL = base.make('cl', dirtm); [setattr(o, 'location', (0, 0, -40)) for o in (SM, FI, CL)]
def blast(x, y, t0, s, ns=20, nd=26):
    for i in range(6): d = V((R.gauss(0, .3), R.gauss(0, .3), R.uniform(.1, .8))); o = copy(FI); anim(o, lambda t: dict(location=(x + d.x * s, y + d.y * s, d.z * s), scale=(max(.001, s * .55 * math.sin(math.pi * cl((t - t0) / .30))),) * 3, hide=not t0 <= t <= t0 + .31))
    for i in range(ns): d = V((R.gauss(0, .30), R.gauss(0, .30), R.uniform(.1, 1.5))); r_, dl, ro = R.uniform(.45, .85), R.uniform(0, .12), R.uniform(0, 6); o = copy(SM); anim(o, lambda t: dict(location=(x + d.x * s * (1 + .5 * (t - t0)), y + d.y * s, d.z * s * (1 - math.exp(-3.2 * max(0, t - t0 - dl))) + .30 * max(0, t - t0)), rotation_euler=(ro, ro * 2, ro + .4 * (t - t0)), scale=(max(.001, s * r_ * (1 - math.exp(-6 * max(0, t - t0 - dl))) * (1 - .55 * ss(t0 + 1.2, t0 + 3.4, t))),) * 3, hide=t < t0 + dl))
    for i in range(nd): v = V((R.gauss(0, 1.5), R.gauss(0, 1.5), R.uniform(2.5, 6))) * math.sqrt(s); r_ = R.uniform(.02, .06) * s; o = copy(CL, rot=(R.uniform(0, 6),) * 3); anim(o, lambda t: dict(location=(x + v.x * max(0, t - t0), y + v.y * max(0, t - t0), .1 + v.z * max(0, t - t0) - 4.9 * max(0, t - t0) ** 2), scale=(r_,) * 3, hide=t < t0))
    l = lamp((x, y - .3, s), 0, (1, .62, .28), .4 * s)
    for f in frames_(): t = f / 30; l.energy = 900 * s * s * max(0, 1 - abs(t - t0 - .08) / .22); l.keyframe_insert('energy', frame=f)
blast(-5, 13, 49.72, 1.9); blast(4.6, 15, 50.42, 2.1); blast(-1.2, 19, 51.15, 2.4); blast(7, 12, 51.95, 1.8); blast(1.55, 2.5, HIT, 1.15, 20, 60)
# Suresh
s = Person('suresh'); s.trim('short01', 1.843); place(s, (0, .15, 0), 10)
def W0(p): p.turn('spine01', (1, 0, 0), 5); p.turn('head', (0, 0, 1), 24); p.reach('R', (-.30, -.28, 1.18), (-1, .3, -.6)); p.hand('R', (.5, -.4, .8), (.5, .6, 0)); p.curl('R', (34, 40, 46, 52), 20); p.reach('L', (.40, .10, 1.02), (1, .4, -.2)); p.curl('L', (24, 28, 32, 36), 10)
def W1(p): p.turn('head', (0, 0, 1), -8); p.turn('head', (1, 0, 0), -4); p.turn('spine03', (0, 0, 1), -6); p.reach('R', p.w('eye.R') + V((-.205, -.035, .000)), (-1, .1, -.3)); p.hand('R', (.74, -.02, .66), (.25, -.9, -.3)); p.curl('R', (3, 4, 5, 6), 26); p.reach('L', p.w('upperarm01.L') + V((.10, -.03, -.52)), (.4, 1, 0)); p.curl('L', (20, 22, 24, 26), 8)
def W2(p): p.turn('spine01', (1, 0, 0), -14); p.turn('spine03', (0, 0, 1), 18); p.turn('head', (0, 1, 0), 14); p.turn('head', (1, 0, 0), -8); p.reach('R', (-.44, -.30, 1.52), (-1, .2, -.3)); p.hand('R', (-.4, -.4, .8), (.4, -.8, 0)); p.curl('R', (8, 10, 12, 16), 4); p.reach('L', (.50, -.25, 1.48), (1, .2, -.3)); p.hand('L', (.4, -.4, .8), (-.4, -.8, 0)); p.curl('L', (8, 10, 12, 16), 4)
def W3(p): p.turn('spine01', (1, 0, 0), 20); p.turn('spine03', (1, 0, 0), 8); p.turn('head', (1, 0, 0), 4); p.turn('head', (0, 1, 0), 8); p.reach('L', (.03, -.42, 1.18), (1, .1, -.7)); p.hand('L', (-.85, -.2, .2), (0, .7, -.7)); p.curl('L', (26, 30, 34, 38), 14); p.reach('R', (.13, -.44, 1.28), (-1, -.2, -.5)); p.hand('R', (.95, .15, -.10), (0, .75, -.65)); p.curl('R', (22, 26, 30, 34), 12)
act(s, [W0, W1, W2, W3], [(49.5, 0), (51.55, 0), (52.0, 1), (52.95, 1), (53.14, 2), (53.32, 2), (53.75, 3), (54.2, 3)], lambda p, t: (p.turn('head', (1, 0, 0), 1.0 * math.sin(t * 2.7)), p.gaze((3, 6, 1.5) if t < 51.6 else (0, -3, 1.6)), p.crouch(.22 * ss(53.3, 53.75, t))))
faces(s, [(49.5, THINK), (51.6, THINK), (51.95, SMILE), (52.9, SMILE), (53.06, FEAR), (53.25, {**PAIN, 'jawOpen': .5}), (54.2, PAIN)], (50.6,)); s.col.name = 'su'
for f in frames_(): t = f / 30; s.rig.location = (0, .15 - .16 * ss(53.02, 53.25, t), -.22 * ss(53.3, 53.75, t)); s.rig.keyframe_insert('location', frame=f)
sun((-.55, -.75, -.42), 3.2, (1, .62, .34), 2.5); sky('#ffd9a0', '#f58a4a', '#7a4a86', .75); lamp((-2.4, -3.0, 2.4), 120, (1, .80, .62), 1.6, (0, 0, 1.4))
def shake(t): return sum(a * math.exp(-5 * (t - q)) for q, a in ((49.72, .012), (50.42, .012), (51.15, .012), (51.95, .012), (HIT, .055)) if t >= q)
c = camera([(49.5, (.0, 1.2, 1.55), 3.6, 3, 16, 'hold'), (50.6, (.0, 1.2, 1.5), 3.3, 3, 12, 'move'), (51.55, (-.02, 0, 1.52), .92, 3, 4, 'hold'), (52.9, (-.02, 0, 1.52), .84, 3, -2, 'move'), (53.35, (.0, -.05, 1.42), 1.35, 3, -8, 'hold'), (53.55, (.0, -.05, 1.32), 1.30, 3, -8, 'move'), (54.0, (.0, -.10, 1.18), .74, 5, -6, 'hold'), (54.3, (.0, -.10, 1.18), .70, 5, -6, 'hold')], lift=.08)
for f in frames_(): sc.frame_set(f); k = shake(f / 30); c.location += V((math.sin(f * 9.1), math.cos(f * 7.3), math.sin(f * 5.7))) * k; c.keyframe_insert('location', frame=f)
done()
