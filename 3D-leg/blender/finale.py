"""Penicillin 61.7-67.6 s: the name for the first time; Ramesh's photograph; the crowd of people it saved."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from yard import *
init(1852, 2028); yard(False, 42000, (5, 16)); roses([(-1.5, .5), (1.6, .7), (-2.3, 2.2), (2.5, 2.4)], (.5, .95), 9)
TZ = .74; wood = photo('wood', 'weathered_planks', .9, .5, '#b9834f'); box((-.62, -.30, TZ - .035), (.62, .30, TZ), wood, .006); [box((x - .03, y - .03, 0), (x + .03, y + .03, TZ - .03), wood, .004) for x in (-.55, .55) for y in (-.24, .24)]
B1 = bottle('penicillin', .046, .135, .86, '#ffd76a', glow=.45, lw=2.35); B1.location = (-.13, -.08, TZ); anim(B1, lambda t: dict(rotation_euler=(0, 0, math.radians(170 * (1 - ss(61.75, 62.62, t))))))
glow_between(bpy.data.materials['liquid'], lambda t: .35 + .9 * ss(62.4, 62.8, t) * (1 - ss(63.3, 63.8, t)))
# framed photograph with a marigold garland
fr = mat('gold', '#d8a53c', rough=.3, Metallic=.8); g = Bag(); W, H = .115, .148
for a, b in (((-W - .018, -.012, -H - .018), (W + .018, .012, -H)), ((-W - .018, -.012, H), (W + .018, .012, H + .018)), ((-W - .018, -.012, -H), (-W, .012, H)), ((W, -.012, -H), (W + .018, .012, H))): g.box(a, b)
F_ = g.make('frame', fr, False); md = F_.modifiers.new('b', 'BEVEL'); md.width = .004; md.segments = 2; ph = mesh('photo', [(-W, -.002, -H), (W, -.002, -H), (W, -.002, H), (-W, -.002, H)], [(0, 1, 2, 3)], picture('ph', 'photo_ramesh.jpg', .35), False, uv=[(.108, .211), (.892, .211), (.892, .779), (.108, .779)]); bk = box((-W, .002, -H), (W, .008, H), wood, 0)
g = Bag(); mg = [mat('mari1', '#f08a12', '#ffb02a', 60, .8), mat('mari2', '#f6c21c', '#ffe05a', 60, .8)]
for i in range(35):
    k = .5 - .5 * math.cos(math.pi * i / 34); x = lerp(-W - .012, W + .012, k); z = H + .012 - .283 * math.sin(math.pi * k) ** .42; c = V((x, -.024, z)); 
    for j in range(26): d = V((R.gauss(0, 1), -abs(R.gauss(0, 1)) - .1, R.gauss(0, 1))).normalized(); g.ball(c + d * .0085, .0048, i % 2, 6, .3)
gar = g.make('garland', mg); PH_ = parent([F_, ph, bk, gar], (.20, .02, TZ + H + .016), (math.radians(-9), 0, math.radians(-7)))
g = Bag()
for i in range(130): a, q = R.uniform(0, 6.28), math.sqrt(R.random()); x, y = .20 + math.cos(a) * q * .17, -.14 + math.sin(a) * q * .07; g.leaf(V((x, y, TZ + .004)), V((R.gauss(0, 1), R.gauss(0, 1), .15)), V((0, 0, 1)), R.uniform(.012, .022), i % 2, .45)
g.make('petals', mg)
dl = lathe([(.001, .004), (.022, .004), (.034, .018), (.031, .018), (.020, .009), (.001, .009)], mat('clay', '#b0582c', rough=.7), 'diya', loc=(.375, -.13, TZ)); fm = mat('flame', '#ffb84a', glow=5); fl = lathe([(.0001, 0), (.0055, .007), (.0058, .013), (.003, .024), (.0001, .034)], fm, 'fl', 16, loc=(.375, -.155, TZ + .017)); anim(fl, lambda t: dict(scale=(1 + .12 * math.sin(t * 27), 1, 1 + .15 * math.sin(t * 21))))
# the people it saved: six persons in two poses, many times
def up(p, a=.40, s_=1):
    p.turn('head', (1, 0, 0), -8)
    for k, g_ in (('R', -1), ('L', 1)): p.reach(k, p.w('upperarm01.' + k) + V((g_ * .16, -.06, a * s_)), (g_, .2, -.3)); p.hand(k, (g_ * .2, -.1, 1), (0, -1, 0)); p.curl(k, (6, 8, 10, 12), 4)
def wave(p, s_=1):
    p.turn('head', (0, 0, 1), 8); p.reach('R', p.w('upperarm01.R') + V((-.22, -.08, .34 * s_)), (-1, .1, -.4)); p.hand('R', (-.1, -.1, 1), (0, -1, 0)); p.curl('R', (4, 6, 8, 10), 4); p.reach('L', p.w('upperarm01.L') + V((.08, -.04, -.50 * s_)), (.3, 1, 0)); p.curl('L', (18, 20, 22, 24), 8)
COL = []; hid = bpy.data.collections.new('src'); names = [('doctor', 1), ('suresh', 1), ('seller', 1), ('wife', 1), ('child', .72), ('ramesh', 1)]
for nm, s_ in names:
    for j, po in enumerate((up, wave, up, wave) if nm in ('wife', 'child', 'suresh') else (up, wave)):
        if nm == 'ramesh': continue
        p = Person(nm, f'.c{j}'); p.quiet(True); p.reset(); po(p, s_=s_); p.gaze((0, -6, 2.2)); p.key(X['a']); p.face(JOY); p.quiet(False); [setattr(o, 'hide_render', True) for o in p.meshes if 'helmet' in o.name or 'strap' in o.name]; sc.collection.children.unlink(p.col); COL.append((p.col, nm))
        dye = {'wife': (None, ('#0f4a6a', '#35a8d8'), ('#1f5a2a', '#5cc45a'), ('#8a4a08', '#ffb02a')), 'suresh': (None, ('#1a3a6a', '#5a8ad0'), ('#7a2a1a', '#d8653a'), ('#d8d4c8', '#ffffff')), 'child': (None, '#5ac8e8', '#ff7a5a', '#9ae05a')}.get(nm, (None,) * 4)[j]      # other clothes, so nobody looks like a copy
        if dye:
            for o in p.meshes:
                if 'suit' in o.name:
                    N = o.data.materials[0].node_tree.nodes; rp = next((q for q in N if q.type == 'VALTORGB'), None)
                    if rp: rp.color_ramp.elements[0].color, rp.color_ramp.elements[1].color = rgb(dye[0]), rgb(dye[1])
                    elif 'tint' in N: N['tint'].inputs[7].default_value = rgb(dye)
FRONT = [('doctor', 1, -.62, 3.3), ('suresh', 0, .52, 3.4), ('wife', 0, 1.25, 3.6), ('child', 0, -.02, 3.1), ('seller', 1, -1.5, 3.7)]; spots = [(x, y, nm, j) for nm, j, x, y in FRONT]
for r_ in range(26):
    y = 4.6 + r_ * .95 * (1 + r_ * .025); hw = 2.2 + r_ * .92
    for i in range(int(2 * hw / .82)): x = -hw + i * .82 + R.gauss(0, .13) + (.41 if r_ % 2 else 0); spots.append((x, y + R.gauss(0, .15), None, 0))
print('BUILD crowd', len(spots))
for x, y, nm, j in spots:
    c = next(q for i, q in enumerate(COL) if q[1] == nm and i - next(a for a, w_ in enumerate(COL) if w_[1] == nm) == j) if nm else R.choices(COL, [{'doctor': .35, 'seller': 1.0}.get(q[1], 1.0) for q in COL])[0]; e = link(bpy.data.objects.new('i', None)); e.instance_type = 'COLLECTION'; e.instance_collection = c[0]; e.rotation_euler = (0, 0, math.radians(-math.degrees(math.atan2(-x, y + 5)) * .7 + R.gauss(0, 9))); e.scale = (R.uniform(.95, 1.04),) * 3; ph_, sp = R.uniform(0, 6), R.uniform(4.5, 6.5); jump = R.random() < .5
    if y < 16: anim(e, lambda t: dict(location=(x, y, (.10 * abs(math.sin(t * sp + ph_))) if jump else 0), rotation_euler=(0, .045 * math.sin(t * sp * .6 + ph_), e.rotation_euler.z)))
    else: e.location = (x, y, 0)
g = Bag(); [g.leaf(V((0, 0, 0)), V((1, 0, .1)), V((0, 0, 1)), .05, i, .45) for i in (0,)]; pe = g.make('pet', mg[0]); pe.location = (0, 0, -20); g = Bag(); g.leaf(V((0, 0, 0)), V((1, 0, .1)), V((0, 0, 1)), .05, 0, .45); pr = g.make('petr', mat('red', '#d8142c', rough=.6)); pr.location = (0, 0, -20)
for i in range(170): x, y, z0, ph_, sp = R.uniform(-4, 4), R.uniform(.6, 10), R.uniform(1.5, 6.5), R.uniform(0, 6), R.uniform(.5, .9); o = copy(pe if i % 2 else pr); anim(o, lambda t: dict(location=(x + .25 * math.sin(t * 1.7 + ph_), y, z0 + 1.6 - sp * (t - 64.6)), rotation_euler=(t * 2.1 + ph_, t * 1.6, ph_), hide=t < 64.6))
sun((-.5, .8, -.95), 3.7, (1, .93, .80), 1.5); sky()
camera([(61.6, (-.13, -.08, TZ + .070), .34, 7, 14, 'hold'), (62.7, (-.13, -.08, TZ + .070), .30, 7, 2, 'hold'), (63.3, (-.13, -.08, TZ + .070), .29, 7, 0, 'move'), (63.85, (.19, -.02, TZ + .15), .43, 6, -5, 'hold'), (64.85, (.19, -.02, TZ + .15), .40, 6, -8, 'move'), (65.95, (0, 4.6, 1.35), 4.4, 12, -2, 'hold'), (66.4, (0, 5.0, 1.4), 4.9, 13, 0, 'move'), (67.7, (0, 11, 1.2), 11.5, 21, 3, 'hold'), (68, (0, 11, 1.2), 11.6, 21, 3, 'hold')], dof=lambda t: 4.0 + 12 * ss(64.9, 65.8, t), lift=.08)
done()
