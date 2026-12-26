"""The green place in front of the house, shared by the homecoming and the finale."""
from kit import *
def yard(house=True, n=34000, spread=(3.2, 6)):
    g = Bag(); vs = []; k = 60
    for i in range(k + 1):
        for j in range(k + 1): vs.append(((i / k - .5) * 160, -14 + j / k * 150, 0))
    mesh('lawn', vs, [(i * (k + 1) + j, (i + 1) * (k + 1) + j, (i + 1) * (k + 1) + j + 1, i * (k + 1) + j + 1) for i in range(k) for j in range(k)], mat('lawn', '#4d7d1c', '#93b83a', 2.2, .95, bmp=.02)); lawn(0, 0, n, spread, near=-3.2)
    vs = []
    for i in range(161): x = -120 + i * 1.5; h = 5 + 8 * (noise.noise(V((x * .03, 1, 0))) + .5) + noise.noise(V((x * .13, 5, 0))) * 1.6; vs += [(x, 135, -2), (x, 135, max(2, h))]
    mesh('hills', vs, [(i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1) for i in range(160)], mat('hills', '#8fb6b0', '#a9c9bf', .05, 1.0))
    bark, crown = mat('trunk', '#6b4a30', '#8a6444', 6, .9), mat('crown', '#2f7a26', '#66a83a', 3, .7)
    if house:
        wall, trim, door, tile = mat('plaster', '#e8d29a', '#f6e6b8', 1.2, .9, bmp=.01), mat('trim', '#f4efe2', rough=.7), mat('door', '#1f7a4a', '#2c9a5e', 6, .5, (8, 1, .6)), mat('tile', '#a8492c', '#cf6a42', 3, .8); glas = mat('win', '#26343c', rough=.1)
        box((-5.5, 6.2, 0), (4.2, 11, 3.3), wall, 0); box((-5.5, 6.2, 3.3), (4.2, 6.3, 3.57), wall, 0)
        for x in (-4.0, -1.6, 2.9): box((x - .62, 6.12, 1.0), (x + .62, 6.22, 2.5), trim, 0); box((x - .5, 6.08, 1.1), (x + .5, 6.14, 2.4), glas, 0); [box((x - .5 + q * .25 - .02, 6.04, 1.1), (x - .5 + q * .25 + .02, 6.09, 2.4), door, 0) for q in range(5)]
        box((.0, 6.12, 0), (1.4, 6.22, 2.5), trim, 0); box((.15, 6.06, 0), (1.25, 6.14, 2.35), door, 0); g = Bag(); up_, no_ = V((0, 3.1, 1.5)).normalized(), V((0, -1.5, 3.1)).normalized()
        for c in range(45):
            for r_ in range(13):
                o_ = V((-6.0 + c * .235, 5.4, 3.2)) + up_ * (r_ * .262); vs = []
                for l_, z_ in ((0, .035), (.30, .0)): vs += [o_ + up_ * l_ + V((math.cos(q / 6 * math.pi) * .118, 0, 0)) + no_ * (math.sin(q / 6 * math.pi) * .075 + z_) for q in range(7)]
                g.add(vs, [(q, q + 7, q + 8, q + 1) for q in range(6)], 0 if R.random() < .7 else 1)
        e0, e1 = V((-6.15, 5.42, 3.2)) - no_ * .012, up_ * 3.75; mesh('underroof', [e0, e0 + V((10.75, 0, 0)), e0 + V((10.75, 0, 0)) + e1, e0 + e1], [(0, 1, 2, 3)], mat('boards', '#5a3420', '#74452a', 5, .9, (.6, 6, 6)), False)      # boards under the tiles: no sky between them
        g.make('tiles', [tile, mat('tile2', '#8f3c24', '#b9583a', 3, .85)])
    for tx, ty, h in (((-7.5, 8, 5.4), (6.4, 7.5, 5.8), (9.5, 12, 6.4)) if house else ((-22, 40, 9), (20, 46, 10), (-34, 62, 11), (36, 70, 12), (-9, 80, 10), (12, 90, 11))):
        g = Bag(); s_ = h / 5.5; g.tube(spline([(tx, ty, 0), (tx + .15, ty, h * .3), (tx, ty, h * .62)], 6), .17 * s_, .08 * s_, 10, 0)
        for i in range(2600): d = V([R.gauss(0, 1) for _ in range(3)]).normalized(); c = V((tx, ty, h * .74)) + V((d.x * 1.5, d.y * 1.5, d.z * 1.25)) * s_ * R.uniform(.55, 1.05) * (1 + .3 * noise.noise(d * 2.2)); g.leaf(c, d + V((0, 0, -.3)), V((R.gauss(0, .5), R.gauss(0, .5), 1)).normalized(), .24 * s_, 1)
        g.make('tree', [bark, crown])
def roses(spots, h=(.5, 1.0), n=10):
    g = Bag(); M = [mat('cane', '#4c5a26', '#7c5a34', 40, .55), mat('leaf', '#1f5a1c', '#4d8f2c', 9, .42), mat('petal', '#a30014', '#e0162c', 30, .5, Sheen_Weight=.4)]
    for bx, by in spots:
        r2 = V((bx, by, 0))
        for i in range(n):
            a = R.uniform(0, math.tau); top = r2 + V((math.cos(a) * .4, math.sin(a) * .4, R.uniform(*h))); p = spline([r2, r2.lerp(top, .5) + V((0, 0, .12)), top], 8); g.tube(p, .007, .004, 6)
            for _ in range(13): q = p[R.randrange(3, len(p))]; d = V((R.gauss(0, 1), R.gauss(0, 1), R.uniform(-.1, .8))).normalized(); [g.leaf(q + d * .02, Quaternion((0, 0, 1), k * .95) @ d, V((R.gauss(0, .25), R.gauss(0, .25), 1)).normalized(), R.uniform(.045, .07), 1) for k in (-1, 0, 1)]
            if i % 3 != 2:
                for k in range(16): t = k / 15; an = k * 2.399; ce = V((math.cos(an), math.sin(an), 0)); si = V((-ce.y, ce.x, 0)); r_ = .05; W = r_ * (.45 + .7 * t); vs = [top + ce * r_ * (.14 + .75 * t) * (.4 + .6 * v) + si * u * W * (1 - .4 * (1 - v)) + V((0, 0, r_ * (.95 - .35 * t) * v * math.cos(.9 * t))) for v in (0, .5, 1) for u in (-1, 0, 1)]; g.add(vs, [(i_ * 3 + j, i_ * 3 + j + 1, i_ * 3 + j + 4, i_ * 3 + j + 3) for i_ in range(2) for j in range(2)], 2)
    g.make('roses', M)
