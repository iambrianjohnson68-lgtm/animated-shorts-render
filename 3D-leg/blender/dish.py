"""Penicillin 9.7-14.1 s: the dish. A mould grows, the germs round it die, a clear ring opens. Units: centimetres."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
init(290, 424); X['unit'] = 100
GROW = lambda t: .16 + .84 * ss(10.75, 12.15, t)                     # "phaphundi jahan ugti hai"
KILL = lambda t: 1.0 + 2.05 * ss(12.35, 13.35, t)                    # "wahan ke kitanu mar jate hain"
C = V((-.35, .25, 0))
# bench and dish
box((-60, -40, -3), (60, 60, -.02), photo('wood', 'weathered_planks', 90, .55, '#b98a5a', .25), .3)
lathe([(.01, .05), (4.75, .05), (4.95, .2), (4.95, 1.35), (4.82, 1.42), (4.72, 1.35), (4.72, .32), (4.6, .25), (.01, .25)], glass('dish', '#e6f6f8', .10), 'dish', 96)
m, b = raw('agar', Roughness=.16, Subsurface_Weight=.35, Subsurface_Scale=.5, Coat_Weight=.6); x, y, z = xyz(); d = E.op('SQRT', (x - C.x) * (x - C.x) + (y - C.y) * (y - C.y)); n = noise_tex(1.3, 4)
ring = value(KILL); near = (d + (n - .5) * .25).step(ring, ring - .16); on = value(lambda t: ss(12.35, 13.1, t)); c = mixc(n.step(.3, .7), '#dcae5c', '#edca82'); c = mixc(near * on * .85, c, '#fbeebb'); E.nt.links.new(c, b.inputs['Base Color'])
edge = E.op('MULTIPLY', (d + (n - .5) * .25).step(ring - .30, ring - .04) * (d + (n - .5) * .25).step(ring + .10, ring - .04), on); b.inputs['Emission Color'].default_value = rgb('#e9ff8a'); E.nt.links.new((edge * .55).o, b.inputs['Emission Strength'])
lathe([(4.70, .27), (4.70, .74), (4.55, .70), (.01, .70)], m, 'agar', 96); Z = .70
# germs: the same grape clusters as in the wound
GM = []
for i, (c0, c1) in enumerate((('#5f9a12', '#d6f04a'), ('#3f8f2a', '#a6ee5c'), ('#8a9a10', '#f3ee58'))): GM.append(mat(f'germ{i}', c0, c1, 14, .28, glow=.22))
DEAD = mat('dead', '#4a3a22', '#7c6238', 9, .85); base = []
for k in range(7):
    for dead in (0, 1):
        g = Bag(); r = .085 if not dead else .05; pts = [V((0, 0, 0))]; rr = random.Random(k)
        while len(pts) < 5 + k % 4:
            q = rr.choice(pts) + V([rr.gauss(0, 1), rr.gauss(0, 1), abs(rr.gauss(0, .5))]).normalized() * r * 1.75
            if all((q - e).length > r * 1.6 for e in pts): pts.append(q)
        for q in pts: g.ball(q + V((0, 0, r * .8)), r, 0, 14 if not dead else 8, .5 if dead else 0, (1, 1, 1 if not dead else .5))
        o = g.make('cl', DEAD if dead else GM[k % 3]); o.location = (0, 0, -500); base.append(o)
P = []
while len(P) < 330:
    a, q = R.uniform(0, math.tau), 4.35 * math.sqrt(R.random()); p = V((math.cos(a) * q, math.sin(a) * q, 0)); dd = (p - C).length
    if dd > .62 and all((p - e).length > .33 for e in P): P.append(p)
for i, p in enumerate(P):
    k = i % 7; dd = (p - C).length; die = None
    for f in range(371, 402):
        if KILL(f / 30) > dd + .1: die = f / 30; break
    if dd < 1.55 and (die is None or die > 11.9): die = 10.9 + (dd - .6) * 1.1                      # the mould itself pushes the nearest ones away
    s0 = R.uniform(.8, 1.25); o = copy(base[k * 2], (p.x, p.y, Z), (0, 0, R.uniform(0, 6)))
    if die is None: anim_ = [(9.6, (s0,) * 3), (14.2, (s0,) * 3)]
    else:
        anim_ = [(9.6, (s0,) * 3), (die, (s0,) * 3), (die + .07, (s0 * 1.18,) * 3), (die + .24, (.001,) * 3)]; q = copy(base[k * 2 + 1], (p.x, p.y, Z), (0, 0, R.uniform(0, 6))); keys(q, 'scale', [(9.6, (.001,) * 3), (die + .10, (.001,) * 3), (die + .22, (s0, s0, s0)), (die + .75, (s0 * .8, s0 * .8, s0 * .35))])
    keys(o, 'scale', anim_)
    if die is None and i % 2: keys(o, 'rotation_euler', [(9.6 + j * .22, (R.gauss(0, .10), R.gauss(0, .10), o.rotation_euler.z + R.gauss(0, .12))) for j in range(21)])
# mould: a felt of fine threads with spore heads, blue-green in the middle, white at the rim
mm, b = raw('mould', Roughness=.95, Sheen_Weight=.4); x, y, z = xyz(); d = E.op('SQRT', x * x + y * y); n = noise_tex(3.2, 5); q = (d + (n - .5) * .5)
c = mixc(q.step(.25, .85), '#1f6f66', '#4fa58d'); c = mixc(q.step(.92, 1.16), c, '#f3f6ee'); c = mixc((noise_tex(1.1, 3)).step(.56, .72) * .55, c, '#9fd0b4'); E.nt.links.new(c, b.inputs['Base Color'])
g = Bag(); H = lambda u, a: (.42 * (1 - u * u) ** .6 + .10 * noise.noise(V((math.cos(a) * u * 3, math.sin(a) * u * 3, 1)))) if u < 1 else 0; NR, NA = 26, 90; vs, fs = [], []
RIM = lambda a: 1.28 * (1 + .10 * noise.noise(V((math.cos(a) * 1.4, math.sin(a) * 1.4, 4))) + .05 * noise.noise(V((math.cos(a) * 5, math.sin(a) * 5, 7))))
for i in range(NR + 1):
    for j in range(NA): a = j / NA * math.tau; u = i / NR; vs.append(V((math.cos(a) * u * RIM(a), math.sin(a) * u * RIM(a), H(u * .98, a))))
fs = [(i * NA + j, (i + 1) * NA + j, (i + 1) * NA + (j + 1) % NA, i * NA + (j + 1) % NA) for i in range(NR) for j in range(NA)]; g.add(vs, fs)
for i in range(7600):
    a, u = R.uniform(0, math.tau), math.sqrt(R.random()) * 1.04; p = V((math.cos(a) * u * RIM(a), math.sin(a) * u * RIM(a), max(0, H(min(.999, u * .98), a)) - .02)); d_ = V((math.cos(a) * u * .8 + R.gauss(0, .35), math.sin(a) * u * .8 + R.gauss(0, .35), 1)).normalized(); h = R.uniform(.07, .19); e = p + d_ * h; s_ = d_.cross(V((R.gauss(0, 1), R.gauss(0, 1), .1))).normalized() * .008
    g.add([p - s_, p + s_, e + s_, e - s_], [(0, 1, 2, 3)]); g.ball(e, R.uniform(.018, .036), 0, 5)
mo = g.make('mould', mm); mo.location = (C.x, C.y, Z - .02); anim(mo, lambda t: dict(scale=(GROW(t), GROW(t), .35 + .65 * GROW(t))))
for i in range(26):                                                    # tiny golden drops on the felt: the medicine itself
    a, u = R.uniform(0, math.tau), R.uniform(.05, .75); o = Bag(); o.ball((0, 0, 0), .05, 0, 14); q = o.make('drop', X.setdefault('gold', mat('gold', '#ffc93a', rough=.08, glow=.8, Coat_Weight=1.0))); t0 = 12.2 + i * .03; r_ = R.uniform(.7, 1.3); q.location = (C.x + math.cos(a) * u * 1.28, C.y + math.sin(a) * u * 1.28, Z + H(u, a) + .08); anim(q, lambda t: dict(scale=(max(.001, pop(t, t0) * r_),) * 3))
sun((.6, .55, -.75), 3.0, (1, .95, .86), 3); flat_world('#a9d4e8', .55)
camera([(9.6, (.2, 0, .6), 13.5, 52, 18, 'move'), (10.55, (.0, .1, .7), 9.6, 44, 6, 'hold'), (10.8, (.0, .1, .7), 9.4, 43, 4, 'move'), (11.35, (-.25, .2, .9), 5.0, 30, -8, 'hold'), (12.25, (-.25, .2, .9), 4.6, 31, -16, 'move'), (12.85, (-.2, .15, .7), 8.2, 50, -20, 'hold'), (13.70, (-.2, .15, .7), 7.7, 52, -26, 'move'), (14.15, (-.35, .25, 1.0), 2.6, 38, -28, 'hold'), (14.3, (-.35, .25, 1.0), 2.4, 38, -28, 'hold')], dof=lambda t: 2.4, lift=.10)
done()
