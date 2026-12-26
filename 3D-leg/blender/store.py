"""Penicillin 57.1-60.3 s: this time there is enough. 2.3 million doses in crates."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
init(1714, 1809)
brick = photo('brick', 'rough_plaster_brick_02', 2.4, .9, '#f0b090', .012, gain=2.4); conc = mat('conc', '#b9b4a8', '#cfcabd', 1.4, .5, bmp=.002); iron = mat('iron', '#30363a', rough=.5, Metallic=.5)
box((-11, 26, 0), (11, 26.3, 8), brick, 0); box((-11, -9, 0), (-10.8, 26, 8), brick, 0); box((10.8, -9, 0), (11, 26, 8), brick, 0); box((-11, -9, -.1), (11, 26.3, 0), conc, 0); m = mat('pane', '#d8f2ff', glow=1.3); fr = mat('frame', '#2c5a4a', rough=.5)
for i in range(-3, 4): box((i * 3 - 1.0, 25.9, 4), (i * 3 + 1.0, 26, 6.8), m, 0); [box((i * 3 - 1.0 + k * .666 - .03, 25.85, 4), (i * 3 - 1.0 + k * .666 + .03, 25.95, 6.8), fr, 0) for k in range(4)]
g = Bag(); [g.box((-11, y - .1, 7), (11, y + .1, 7.35)) for y in range(-6, 26, 4)]; g.make('beams', iron, False); bl = mat('bulb', '#fff0c8', glow=9); sm = mat('shade', '#2f8a5a', rough=.4)
for y in range(-2, 26, 4):
    for x in (-3.2, 3.2): lathe([(.42, 0), (.07, .2), (.05, .3)], sm, 'shade', loc=(x, y, 5.6)); q = Bag(); q.ball((x, y, 5.62), .08, 0, 12); q.make('bulb', bl); lamp((x, y, 5.4), 70, (1, .88, .68), .3)
wood = photo('wood', 'weathered_planks', .8, .7, '#e0c088', gain=2.6); W, D, H = .62, .42, .42; g = Bag()
for i in range(4): z = -H / 2 + i * H / 4; [g.box((-W / 2, s_ * D / 2 - .008, z + .004), (W / 2, s_ * D / 2 + .008, z + H / 4 - .004)) for s_ in (-1, 1)]; [g.box((s_ * W / 2 - .008, -D / 2, z + .004), (s_ * W / 2 + .008, D / 2, z + H / 4 - .004)) for s_ in (-1, 1)]
for i in range(4): g.box((-W / 2, -D / 2 + i * D / 4 + .004, H / 2 - .01), (W / 2, -D / 2 + (i + 1) * D / 4 - .004, H / 2 + .008))
for x in (-1, 1): g.box((x * (W / 2 - .04) - .035, -D / 2 - .022, -H / 2), (x * (W / 2 - .04) + .035, -D / 2 - .008, H / 2))
cr = g.make('crate', wood, False); cr.location = (0, 0, -30); lb = mesh('clab', [(-.15, -D / 2 - .012, -.075), (.15, -D / 2 - .012, -.075), (.15, -D / 2 - .012, .075), (-.15, -D / 2 - .012, .075)], [(0, 1, 2, 3)], picture('lab_c', 'dawa'), False, uv=[(0, 0), (1, 0), (1, 1), (0, 1)]); lb.location = (0, 0, -30)
n = 0
for side in (-1, 1):
    for row in range(17):
        for c_ in range(6):
            hmax = 9 if row > 1 else 5
            for h in range(hmax if c_ > 0 or row > 2 else 3 + row):
                x, y, z = side * (1.55 + c_ * .66) + R.gauss(0, .012), 1.6 + row * 1.22 + R.gauss(0, .012), H / 2 + h * (H + .012); t0 = 57.7 + row * .055 + h * .05 + c_ * .02; near = row < 3; o = copy(cr, (x, y, z), (0, 0, R.gauss(0, .02))); l = copy(lb, (x, y, z), (0, 0, 0)); n += 1
                for q in (o, l):
                    if near: anim(q, lambda t: dict(location=(x, y, z + 1.8 * (1 - ss(t0, t0 + .22, t))), scale=(max(.001, cl((t - t0) / .08)),) * 3))
print('BUILD crates', n)
tb = photo('tb', 'weathered_planks', .9, .5, '#a06a3c'); box((-.925, -.584, .07), (.935, -.576, .77), mat('dark', '#2a1a10', rough=.9), 0); box((-.95, -.62, .78), (.95, -.10, .82), tb, .006); [box((-.93 + i * .234, -.60, .06), (-.93 + i * .234 + .225, -.585, .775), tb, .004) for i in range(8)]; [box((x - .03, y - .03, 0), (x + .03, y + .03, .78), tb, .004) for x in (-.88, .88) for y in (-.56, -.16)]
B0 = bottle('dawa', .036, .105, .85, '#ffd76a', glow=.5); B0.location = (0, 0, -30); kids = [(k, k.location.copy(), k.scale.copy()) for k in B0.children]
for i in range(13):
    for j in range(3): t0 = 57.35 + i * .02 + j * .03; e = parent([copy(k, l_, (0, 0, 0), tuple(s_)) for k, l_, s_ in kids]); x_, y_ = -.84 + i * .14, -.52 + j * .13; anim(e, lambda t: dict(location=(x_, y_, .82), scale=(max(.001, pop(t, t0, .25)),) * 3))
d = Person('doctor', '.s'); place(d, (0, .32, 0), 0)
def A0(p): p.reach('R', (-.24, -.12, .92), (-1, .5, -.2)); p.hand('R', (.1, -1, -.1), (0, 0, -1)); p.curl('R', (14, 16, 18, 22), 6); p.reach('L', (.24, -.12, .92), (1, .5, -.2)); p.hand('L', (-.1, -1, -.1), (0, 0, -1)); p.curl('L', (14, 16, 18, 22), 6)
def A1(p): p.turn('head', (1, 0, 0), -6); p.reach('R', p.w('upperarm01.R') + V((-.40, -.26, .10)), (-.4, .3, -1)); p.hand('R', (-.8, -.5, .3), (0, -.4, .9)); p.curl('R', (6, 8, 10, 14), 4); p.reach('L', p.w('upperarm01.L') + V((.40, -.26, .10)), (.4, .3, -1)); p.hand('L', (.8, -.5, .3), (0, -.4, .9)); p.curl('L', (6, 8, 10, 14), 4)
act(d, [A0, A1], [(57, 0), (57.75, 0), (58.25, 1), (60.5, 1)], lambda p, t: (p.turn('head', (0, 0, 1), 2 * math.sin(t * 2)), p.gaze((0, -4, 1.7)))); faces(d, [(57, SMILE), (57.9, SMILE), (58.3, JOY), (60.5, JOY)], (57.5, 59.3))
sun((.2, .85, -.8), 1.3, (1, .95, .86), 4); flat_world('#dfe8ea', .5)
camera([(57.0, (0, .0, 1.14), 1.20, 5, 8, 'hold'), (57.75, (0, .0, 1.14), 1.14, 5, 4, 'move'), (59.0, (0, 4.2, .35), 5.0, 13, -4, 'hold'), (60.4, (0, 5.0, .30), 5.7, 15, -8, 'hold')], lift=.08)
done()
