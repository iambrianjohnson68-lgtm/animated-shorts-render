"""Penicillin, the hospital ward. 15.7-20.9: the medicine works, but it is nearly used up; 24.1-27.3: day five, night, the bottle is empty and Ramesh is gone. Metres; his head lies towards +Y."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from mathutils import Euler
init(468, 822)
NIGHT = lambda t: ss(23.9, 24.1, t); DAWN = lambda t: ss(17.35, 18.5, t) * (1 - NIGHT(t))
DUSK = lambda t: ss(17.0, 17.3, t) * (1 - ss(17.45, 17.8, t))             # one night passes in a moment: "ek hi din mein"
DK = lambda t: max(NIGHT(t), .85 * DUSK(t))
wall = photo('wall', 'blue_plaster_weathered', 2.4, .85, '#cfe6ee'); box((-3.2, 1.36, 0), (3.4, 1.46, 3.2), wall, 0); box((2.0, -3.4, 0), (2.1, 1.46, 3.2), wall, 0)
m, b = raw('floor', Roughness=.28); x, y, z = xyz(); ch = E.op('LESS_THAN', E.op('PINGPONG', E.op('FLOOR', x / .42) + E.op('FLOOR', y / .42), 1.0), .5); E.nt.links.new(mixc(ch, '#e6ece8', '#7fa5a4'), b.inputs['Base Color']); box((-3.2, -3.4, -.05), (3.4, 1.46, 0), m, 0)
for (x0, axis) in ((-1.55, 0), (.55, 0)):                              # windows in the back wall
    m, b = raw('pane', Roughness=.2); nt = value(DK); dw = value(DAWN); x, y, z = xyz(); day = mixc(z.step(1.2, 2.3), '#ffe6b0', '#8fd4f6'); c = mixc(nt, day, '#0b1840'); E.nt.links.new(c, b.inputs['Emission Color']); b.inputs['Base Color'].default_value = (0, 0, 0, 1); E.nt.links.new((1.05 + dw * .5 - nt * .55).o, b.inputs['Emission Strength'])
    box((x0 - .07, 1.30, 1.13), (x0 + 1.07, 1.38, 2.47), mat('fr', '#f1ead8', rough=.6), .01)
    for i in (0, 1): box((x0 + .5 * i + .01, 1.275, 1.2), (x0 + .5 * i + .48, 1.31, 2.4), m, 0)
mo, b = raw('moon', Roughness=1); b.inputs['Emission Color'].default_value = rgb('#fff3cf'); q = Bag(); q.ball((.82, 1.27, 2.12), .085, 0, 28, 0, (1, .1, 1)); q = q.make('moon', mo); glow_between(mo, lambda t: 1.7 * DK(t)); anim(q, lambda t: dict(hide=DK(t) < .4))
curt = mat('curt', '#79b0a4', '#94c6ba', 3, .9)
for cx in (-1.72, -.42, .38, 1.72):
    vs, fs = [], []
    for i in range(25):
        for j in (0, 1): vs.append((cx - .13 + i / 24 * .26, 1.24 + .022 * math.sin(i * 1.9), 1.0 + 1.55 * j))
    mesh('curtain', vs, [(i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1) for i in range(24)], curt)
# bed: x -.5..+.5, head at y = +1.0
iron = mat('iron', '#e8edee', rough=.3, Metallic=.35); brass = mat('brass', '#d8a53c', rough=.25, Metallic=.9); g = Bag()
for sx in (-.5, .5):
    for y_, h in ((1.06, 1.18), (-1.02, .92)): g.tube([V((sx, y_, 0)), V((sx, y_, h))], .019, seg=14); g.ball((sx, y_, h + .02), .032, 1, 16)
for y_, zs in ((1.06, (.72, 1.12)), (-1.02, (.60, .86))):
    for z_ in zs: g.tube([V((-.5, y_, z_)), V((.5, y_, z_))], .013, seg=12)
    for i in range(1, 8): g.tube([V((-.5 + i / 8, y_, zs[0])), V((-.5 + i / 8, y_, zs[1]))], .007, seg=8)
g.make('bed', [iron, brass]); BZ = .62
m, b = raw('sheet', Roughness=.85); x, y, z = xyz(); st = E.op('LESS_THAN', E.op('PINGPONG', y + .012, .032), .003); s2 = E.op('LESS_THAN', E.op('PINGPONG', x + .01, .032), .003); E.nt.links.new(mixc(E.op('MAXIMUM', st, s2) * .7, '#cdd8dc', '#4f86a8'), b.inputs['Base Color']); bump(b, noise_tex(300, 2), .0006)
box((-.48, -1.0, .40), (.48, 1.02, BZ), m, .05)
# Ramesh in bed
r = Person('ramesh', '.w'); r.rig.rotation_mode = 'XYZ'; r.rig.rotation_euler = (-math.pi / 2, 0, 0); r.rig.location = (0, -.86, BZ + .105); bpy.context.view_layer.update()
m, b = raw('pyj', Roughness=.8); tc = E.nt.nodes.new('ShaderNodeTexCoord'); sp = E.nt.nodes.new('ShaderNodeSeparateXYZ'); E.nt.links.new(tc.outputs['UV'], sp.inputs[0]); E.nt.links.new(mixc(E.op('LESS_THAN', E.op('PINGPONG', E(sp.outputs[0]), .010), .0024), '#b4cbdb', '#3f6b99'), b.inputs['Base Color'])
for o in r.meshes:
    if 'sweater' in o.name: o.data.materials.clear(); o.data.materials.append(m)
    if 'pants' in o.name: o.data.materials.clear(); o.data.materials.append(m)
def L0(p):                                                             # ill: head sunk to the side, arm held out for the needle
    p.turn('neck01', (1, 0, 0), 10); p.turn('head', (1, 0, 0), 12); p.turn('head', (0, 1, 0), -48); p.reach('R', (-.36, -.02, BZ + .20), (-.3, -1, -.3)); p.hand('R', (-.15, -1, .05), (0, 0, 1)); p.curl('R', (18, 20, 24, 28), 10); p.reach('L', (.27, -.10, BZ + .27), (1, .2, 0)); p.hand('L', (-.5, -1, 0), (0, 0, -1)); p.curl('L', (14, 16, 18, 20), 6)
def L1(p):                                                             # better: head up from the pillow, smiling at the doctor
    for b_, a_ in (('spine01', 7), ('spine02', 8), ('spine03', 8), ('neck01', 9), ('head', 8)): p.turn(b_, (1, 0, 0), a_)
    p.turn('head', (0, 1, 0), -38); p.reach('R', (-.20, -.06, BZ + .30), (-1, -.2, -.1)); p.hand('R', (.6, -1, 0), (0, 0, -1)); p.curl('R', (14, 16, 18, 20), 6); p.reach('L', (.22, -.08, BZ + .30), (1, -.2, -.1)); p.hand('L', (-.6, -1, 0), (0, 0, -1)); p.curl('L', (14, 16, 18, 20), 6)
def L2(p):                                                             # gone: still, face up
    p.turn('neck01', (1, 0, 0), 8); p.turn('head', (1, 0, 0), 4); p.turn('head', (0, 1, 0), -24); p.reach('R', (-.27, -.10, BZ + .27), (-1, .2, 0)); p.hand('R', (.3, -1, 0), (0, 0, -1)); p.curl('R', (18, 20, 22, 24), 8); p.reach('L', (.27, -.10, BZ + .27), (1, .2, 0)); p.hand('L', (-.3, -1, 0), (0, 0, -1)); p.curl('L', (18, 20, 22, 24), 8)
def rl(p, t):
    ill = 1 - ss(17.5, 18.5, t) if t < 21 else 1 - ss(25.5, 26.1, t); p.turn('head', (0, 1, 0), ill * (.7 * math.sin(t * 41) + .5 * math.sin(t * 57))); p.turn('spine03', (1, 0, 0), .7 * math.sin(t * 2.4) * (1 if t < 26 else 0)); p.gaze((-2.0, -.4, 1.4))
act(r, [L0, L1, L2], [(15.6, 0), (17.6, 0), (18.55, 1), (23, 1), (23.1, 0), (25.2, 0), (26.1, 2), (27.5, 2)], rl)
OFF = {'eyeBlink': 1.0, 'browInnerUp': .3, 'jawOpen': .05}
faces(r, [(15.6, SICK), (17.5, SICK), (17.9, {**SICK, 'eyeBlink': .9}), (18.4, JOY), (21, JOY), (23.9, SICK), (25.6, SICK), (26.25, OFF), (27.5, OFF)], (16.4, 24.8))
for f in frames_():
    t = f / 30; fe = 1 - ss(17.6, 18.5, t) if t < 21 else .55; r.knob('fever', fe, f); r.knob('pale', (.55 * fe) if t < 21 else .6 + .45 * ss(25.8, 26.8, t), f)
b = r.skin['Principled BSDF']; b.inputs['Roughness'].default_value = .40
# pillow and blanket
vs, k = [], 40
for i in range(k + 1):
    for j in range(2 * k):
        th, ph = i / k * math.pi, j / k * math.pi; e_ = lambda c, e: math.copysign(abs(c) ** e, c); q = V((e_(math.sin(th) * math.cos(ph), .55) * .34, e_(math.sin(th) * math.sin(ph), .55) * .20, e_(math.cos(th), .8) * .08)); dent = math.exp(-(q.x / .11) ** 2 - ((q.y + .01) / .12) ** 2) * .045 if q.z > 0 else 0; vs.append((q.x, .78 + q.y, BZ + .055 + q.z - dent + noise.noise(q * 11) * .012))
PI = mesh('pillow', vs, [(i * 2 * k + j, (i + 1) * 2 * k + j, (i + 1) * 2 * k + (j + 1) % (2 * k), i * 2 * k + (j + 1) % (2 * k)) for i in range(k) for j in range(2 * k)], mat('pil', '#d5dde0', rough=.85))
UPP = lambda t: ss(17.5, 18.5, t) if t < 21 else 0                      # better: a second pillow under the first one, so he leans on it
P2 = copy(PI, (0, 0, 0)); pv = V((0, .58, BZ + .03))                     # turns about its front edge
def tilt(t): a = math.radians(24) * UPP(t); return dict(location=pv - Euler((a, 0, 0)).to_matrix() @ pv + V((0, .02, .05)) * UPP(t), rotation_euler=(a, 0, 0))
anim(PI, tilt); anim(P2, lambda t: dict(location=(0, .06 * UPP(t), -.17 + .17 * UPP(t)), hide=UPP(t) < .02))
vs, nx, ny = [], 110, 150
for i in range(nx + 1):
    for j in range(ny + 1):
        x, y = -.60 + i / nx * 1.20, .02 - j / ny * 1.06; q = x / .31; hump = .255 * max(0, 1 - abs(q) ** 2.8) ** .62 if abs(q) < 1 else 0; fold = noise.noise(V((x * 7, y * 5, 9))) * .022 + noise.noise(V((x * 19, y * 11, 3))) * .009; side = max(0, abs(x) - .50); vs.append((math.copysign(min(abs(x), .515 + .01 * math.sin(y * 30)), x), y, BZ + .022 + hump * (.72 + .28 / (1 + math.exp(-(y + .5) * 9))) + (fold + .012) * (.4 + .6 * min(1, hump / .08)) + .016 * math.exp(-((y - .0) / .04) ** 2) - side * 3.2))
m, b = raw('blanket', Roughness=.95, Sheen_Weight=.5); x, y, z = xyz(); wool = noise_tex(300, 4); E.nt.links.new(mixc(E.op('LESS_THAN', E.op('ABSOLUTE', y + .06), .022), mixc(wool.step(.3, .7), '#8f1518', '#c22a26'), '#e8d9b8'), b.inputs['Base Color']); bump(b, wool, .003); o = mesh('blanket', vs, [(i * (ny + 1) + j, (i + 1) * (ny + 1) + j, (i + 1) * (ny + 1) + j + 1, i * (ny + 1) + j + 1) for i in range(nx) for j in range(ny)], m); md = o.modifiers.new('t', 'SOLIDIFY'); md.thickness = .008
# bedside table with the medicine, on the camera side of the headboard
wood = photo('wood', 'weathered_planks', .8, .5, '#a06a3c'); TX, TY, TZ = -.92, .86, .70; box((TX - .24, TY - .22, TZ - .03), (TX + .24, TY + .22, TZ), wood, .006); box((TX - .21, TY - .19, .10), (TX + .21, TY + .19, TZ - .03), wood, .006); box((TX - .17, TY - .20, .42), (TX + .17, TY - .186, .62), photo('wd', 'weathered_planks', .5, .5, '#8a5a30'), .004)
FILL = lambda t: (.62 - .34 * ss(15.9, 16.6, t) - .19 * ss(19.4, 20.4, t)) if t < 21 else .085 * (1 - ss(24.75, 25.35, t)); BT = bottle('dawa', .036, .105, FILL, '#ffd76a', glow=.25); BT.location = (TX, TY - .06, TZ)
lp = lathe([(.0001, 0), (.055, 0), (.06, .012), (.014, .03), (.012, .17)], brass, 'lampfoot', loc=(TX + .13, TY + .11, TZ)); sm = mat('shade', '#2f8a5a', rough=.4, glow=.3); sd = lathe([(.095, 0), (.055, .085), (.05, .085)], sm, 'shade', loc=(TX + .13, TY + .11, TZ + .15)); cup = lathe([(.0001, .004), (.028, .004), (.034, .075), (.031, .075), (.026, .01)], mat('cup', '#f2efe6', rough=.25), 'cup', loc=(TX - .14, TY + .05, TZ))
# doctor on the far side of the bed
d = Person('doctor', '.w'); place(d, (.84, .36, -.36), -90)          # he sits at the bedside
def D0(p):                                                             # gives the injection into the arm next to him... reaching across
    p.turn('spine01', (0, 1, 0), -14); p.turn('spine02', (0, 1, 0), -8); p.turn('head', (0, 1, 0), -10); p.reach('R', (.06, .22, BZ + .36), (.3, 1, -.4)); p.hand('R', (-.9, -.25, -.35), (.2, .3, -1)); p.curl('R', (26, 34, 40, 46), 20); p.reach('L', (.28, .02, BZ + .30), (.4, -1, -.3)); p.hand('L', (-1, .1, -.1), (0, 0, -1)); p.curl('L', (14, 16, 18, 22), 6)
def D1(p): p.turn('head', (0, 1, 0), -14); p.reach('R', (.50, .60, 1.04), (.4, 1, -.4)); p.hand('R', (-1, -.3, .4), (0, -1, .2)); p.curl('R', (10, 12, 16, 20), 6); p.reach('L', (.50, .12, 1.04), (.4, -1, -.4)); p.hand('L', (-1, .3, .4), (0, 1, .2)); p.curl('L', (10, 12, 16, 20), 6)
def D2(p): p.turn('spine01', (0, 1, 0), -9); p.turn('neck01', (0, 1, 0), -14); p.turn('head', (0, 1, 0), -20); p.reach('R', (.44, .46, .90), (.4, 1, -.4)); p.hand('R', (-1, .2, -.2), (0, 0, -1)); p.curl('R', (22, 24, 28, 32), 10); p.reach('L', (.44, .24, .90), (.4, -1, -.4)); p.hand('L', (-1, .0, -.2), (0, 0, -1)); p.curl('L', (22, 24, 28, 32), 10)
act(d, [D0, D1, D2], [(15.6, 0), (16.95, 0), (17.6, 2), (18.1, 2), (18.7, 1), (23, 1), (23.1, 2), (27.5, 2)], lambda p, t: (p.turn('spine03', (0, 1, 0), .5 * math.sin(t * 1.8)), p.gaze(tuple(r.w('head', True))) if t < 25.9 else None))
faces(d, [(15.6, THINK), (17.6, THINK), (18.6, JOY), (19.4, JOY), (20.0, SAD), (22, SAD), (23.9, SAD), (26.0, SAD), (26.4, {**SAD, 'eyeBlink': .85}), (27.5, {**SAD, 'eyeBlink': .9})], (16.8, 18.0, 25.0))
sy = Bag(); gold = mat('goldd', '#ffcf4a', rough=.06, glow=.7); steel = mat('steel', '#c9d2d6', rough=.25, Metallic=.9); sy.tube([V((0, 0, 0)), V((0, 0, .085))], .0095, seg=14); sy.tube([V((0, 0, .085)), V((0, 0, .125))], .0032, seg=8, m=1); sy.tube([V((0, 0, .125)), V((0, 0, .129))], .011, seg=14, m=1); sy.tube([V((0, 0, -.004)), V((0, 0, -.05))], .0012, .0006, 6, 1); sy.tube([V((0, 0, .004)), V((0, 0, .06))], .0078, seg=12, m=2); SY = sy.make('syringe', [glass('sg', '#eef9f6', .2), steel, gold])
follow(SY, d, 'R', lambda t, w, k_, tip, n: dict(location=tuple(k_.lerp(tip, .6) + n * .02 + V((-.02, 0, -.02))), rotation_euler=(math.radians(8), math.radians(48), 0), hide=t > 17.4))
# ---------- light
S_ = sun((-.25, -.95, -.80), 2.2, (1, .92, .78), 3); bg = flat_world('#bfe0ea', .6); LA = lamp((TX + .13, TY + .10, TZ + .20), 0, (1, .74, .42), .05); ML = lamp((.9, 1.15, 2.1), 0, (.55, .7, 1), 1.0, (-.1, .2, .7))
for f in frames_():
    t = f / 30; n_ = DK(t); S_.energy = 2.2 * (1 - .96 * n_) + 1.3 * DAWN(t); S_.keyframe_insert('energy', frame=f); bg.inputs[1].default_value = .6 - .49 * n_; bg.inputs[1].keyframe_insert('default_value', frame=f); LA.energy = 9 * n_ * (1 - .45 * ss(25.9, 26.8, t)); LA.keyframe_insert('energy', frame=f); ML.energy = 34 * n_; ML.keyframe_insert('energy', frame=f)
glow_between(sm, lambda t: .05 + 1.0 * DK(t))
HD = tuple(r.rig.matrix_world @ r.rig.data.bones['head'].head_local)
camera([
 (15.6, (-.05, .46, .96), 1.0, 13, 64, 'hold'), (16.95, (-.05, .48, .96), .96, 13, 60, 'move'), (17.72, (0, .72, .77), .52, 20, 60, 'hold'), (18.3, (.03, .56, .89), .84, 13, 58, 'hold'), (19.0, (.03, .55, .90), .88, 13, 55, 'move'), (19.62, (TX, TY - .06, TZ + .055), .26, 9, 32, 'hold'), (21.2, (TX, TY - .06, TZ + .05), .23, 9, 24, 'hold'),
 (24.0, (-.05, .46, .95), 1.02, 14, 62, 'hold'), (24.55, (-.05, .47, .95), .99, 14, 60, 'move'), (24.95, (TX, TY - .06, TZ + .055), .25, 9, 34, 'hold'), (25.42, (TX, TY - .06, TZ + .055), .24, 9, 32, 'move'), (26.0, (.0, .52, .88), .88, 15, 62, 'hold'), (27.5, (.0, .48, .93), 1.02, 18, 60, 'hold')],
 fill=lambda t: 1.0 - .80 * DK(t), lift=.10)
done()
