"""Test sheet for one person: frames 1-8 = body, face front, 3/4, side, pain, sick, fear, hand."""
import math, os, sys
import bpy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.read_factory_settings(use_empty=True)
from mathutils import Vector
from person import *
A = sys.argv[sys.argv.index('--') + 1:]
p = Person('ramesh'); p.quiet(True)
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); bpy.context.scene.collection.objects.link(co); bpy.context.scene.camera = co; cam.sensor_fit = 'VERTICAL'; cam.angle = math.radians(30)
sc = bpy.context.scene; eye = (p.w('eye.L') + p.w('eye.R')) / 2; print('BUILD eye', eye, 'wrist', p.w('wrist.L'), 'eyeball', p.w('eye.L', True) - p.w('eye.L'))
F = eye + Vector((0, 0, -.045))
SHOTS = [(Vector((0, 0, .88)), 2.0, 12, 3, {}, {}), (F, .36, 0, 0, {}, {}), (F, .36, 38, 4, CALM, {}), (F, .36, 88, 0, {}, {}), (F, .36, 14, 0, PAIN, {}), (F, .36, -25, 8, SICK, {'fever': 1, 'pale': .6}), (F, .36, 10, 0, FEAR, {}), (None, .30, 20, 25, {}, {})]
for i, (look, h, az, el, face, kn) in enumerate(SHOTS, 1):
    p.reset(); side = 'L'
    for s_, sg in (('L', 1), ('R', -1)):
        p.reach(s_, p.w('upperarm01.' + s_) + Vector((sg * .10, -.05, -.50)), (sg * .3, 1, 0)); p.curl(s_, (18, 20, 22, 24), 8)
    if i == 8:
        p.reach('L', eye + Vector((.10, -.36, -.22)), (.6, .3, -1)); p.hand('L', (-.55, -.25, .75), (-.2, 1, .1)); p.curl('L', (4, 22, 32, 38), 12); look = p.w('finger2-1.L') + Vector((0, 0, .02))
    a, e = math.radians(az), math.radians(el); d = h / 2 / math.tan(math.radians(15)); pos = look + Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))) * d
    if i != 4: p.gaze(pos)
    p.key(i); p.face(face, i); p.knob('fever', kn.get('fever', 0), i); p.knob('pale', kn.get('pale', 0), i)
    co.location = pos; co.rotation_euler = (look - pos).to_track_quat('-Z', 'Y').to_euler(); co.keyframe_insert('location', frame=i); co.keyframe_insert('rotation_euler', frame=i)
p.quiet(False)
for n, e_, sz, loc, c in (('key', 60, .8, (-1.6, -2.2, 2.6), (1, .95, .88)), ('fill', 18, 2, (2.4, -1.8, 1.6), (.8, .9, 1)), ('rim', 50, .6, (1.2, 1.8, 2.4), (1, 1, 1))):
    l = bpy.data.lights.new(n, 'AREA'); l.energy = e_; l.size = sz; l.color = c; o = bpy.data.objects.new(n, l); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = (eye - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.35, .55, .7, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .6
sc.render.use_motion_blur = False
import person; _c = person.cycles; person.cycles = lambda a, b: (_c(a, b), setattr(sc.render, 'use_motion_blur', False))
print('BUILD ok'); person.frames(A)
