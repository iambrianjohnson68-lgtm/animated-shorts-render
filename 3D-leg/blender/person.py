"""Acting toolkit for people made by people/make.py: load, pose, reach, face, gaze. Metres; the person faces -Y."""
import math, os
import bpy
import numpy as np
from mathutils import Matrix, Quaternion, Vector

HERE = os.path.dirname(os.path.abspath(__file__)); sc = bpy.context.scene
UP = Vector((0, 0, 1))


class Person:
    def __init__(s, name, tag=''):
        with bpy.data.libraries.load(os.path.join(HERE, '..', 'people', name + '.blend'), link=False) as (a, b): b.collections = [name]
        s.col = b.collections[0]; s.col.name = name + tag; sc.collection.children.link(s.col)
        s.obs = {o.name.split('.', 1)[1].split('.0')[0] if '.' in o.name else 'body': o for o in s.col.objects}
        s.rig = next(o for o in s.col.objects if o.type == 'ARMATURE'); s.body = next(o for o in s.col.objects if o.type == 'MESH' and '.' not in o.name.split('.0')[0])
        s.meshes = [o for o in s.col.objects if o.type == 'MESH']; s.pb = s.rig.pose.bones; s.touched = set()
        for p in s.pb: p.rotation_mode = 'QUATERNION'
        s.keys = [o.data.shape_keys.key_blocks for o in s.meshes if o.data.shape_keys]
        s.skin = s.body.data.materials[0].node_tree.nodes
        for n in [n for o in s.meshes for m in o.data.materials if m and m.node_tree for n in m.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image and 'casualsuit06_diffuse' in n.image.name and 'plain' not in n.image]:
            im = n.image; w, h = im.size; px = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(px); q = px.reshape(h, w, 4)      # no lettering on the T-shirt
            for x0, x1, y0, y1 in ((.200, .325, .115, .165), (.445, .625, .120, .205), (.735, .760, .150, .180)): q[int((1 - y1) * h):int((1 - y0) * h), int(x0 * w):int(x1 * w)] = q[int(.80 * h), int(.10 * w)]
            im.pixels.foreach_set(px); im.pack(); im['plain'] = 1

        if name == 'suresh': s.trim('shoes', .125)                       # the boot shafts end inside the trousers

    def trim(s, part, z):
        """Cut away what lies higher than z in the rest pose: a boot shaft in a trouser leg, hair under a helmet."""
        import bmesh
        for o in s.meshes:
            if part in o.name:
                b = bmesh.new(); b.from_mesh(o.data); M = o.matrix_world; bmesh.ops.delete(b, geom=[v for v in b.verts if (M @ v.co).z > z], context='VERTS'); b.to_mesh(o.data); b.free()

    def quiet(s, on):
        """While posing, the meshes are switched off so every step is instant."""
        for o in s.meshes: o.hide_viewport = on

    def reset(s):
        for p in s.pb: p.matrix_basis = Matrix()
        s.touched.clear(); bpy.context.view_layer.update()

    def w(s, bone, tail=False):
        p = s.pb[bone]; return s.rig.matrix_world @ (p.tail if tail else p.head)

    def turn(s, bone, axis, deg):
        """Rotate a bone about a WORLD axis through its own head."""
        p = s.pb[bone]; R = s.rig.matrix_world.to_quaternion(); q = R.inverted() @ Quaternion(Vector(axis), math.radians(deg)) @ R
        h = p.head.copy(); p.matrix = Matrix.Translation(h) @ q.to_matrix().to_4x4() @ Matrix.Translation(-h) @ p.matrix; s.touched.add(bone); bpy.context.view_layer.update()

    def aim(s, bone, end, target):
        """Turn `bone` the short way until the head of `end` lies in the direction of `target` (world)."""
        a, b = s.w(end) - s.w(bone), Vector(target) - s.w(bone); q = a.rotation_difference(b)
        if q.angle > 1e-5: s.turn(bone, q.axis, math.degrees(q.angle))

    def reach(s, side, target, pole, up='upperarm01', low='lowerarm01', end='wrist'):
        """Put the wrist (or foot) on `target`; the elbow (knee) points towards `pole` (a direction)."""
        U, W, E = f'{up}.{side}', f'{low}.{side}', f'{end}.{side}'; o = s.w(U); t = Vector(target); l1, l2 = (s.w(W) - o).length, (s.w(E) - s.w(W)).length
        d = t - o; L = max(abs(l1 - l2) + .01, min(l1 + l2 - .003, d.length)); d.normalize(); c = (l1 * l1 + L * L - l2 * l2) / (2 * L); h = math.sqrt(max(0, l1 * l1 - c * c))
        p = Vector(pole); p = (p - d * p.dot(d)).normalized(); s.aim(U, W, o + d * c + p * h); s.aim(W, E, o + d * L)

    def crouch(s, d):
        """The body has sunk by d metres: bend the knees so that the feet stay where they stand."""
        for k in 'LR':
            F = f'foot.{k}'; v0 = s.w(F, True) - s.w(F); s.reach(k, s.w(F) + Vector((0, 0, d)), (0, -1, .1), 'upperleg01', 'lowerleg01', 'foot'); q = (s.w(F, True) - s.w(F)).rotation_difference(v0); q.angle > 1e-4 and s.turn(F, q.axis, math.degrees(q.angle))

    def hand(s, side, along, palm):
        """Point the hand: `along` = wrist to knuckles, `palm` = direction the palm faces (world)."""
        W = f'wrist.{side}'; k3, k2, k5 = f'finger3-1.{side}', f'finger2-1.{side}', f'finger5-1.{side}'
        s.aim(W, k3, s.w(W) + Vector(along)); a = Vector(along).normalized(); acr = s.w(k5) - s.w(k2); n = acr.cross(a) if side == 'L' else a.cross(acr)
        n = (n - a * n.dot(a)).normalized(); p = Vector(palm); p = (p - a * p.dot(a)).normalized(); s.turn(W, a, math.degrees(math.atan2(n.cross(p).dot(a), n.dot(p))))

    def curl(s, side, amounts, thumb=0):
        """Bend fingers 2-5 by the given degrees per joint, towards the palm."""
        for f, deg in zip((2, 3, 4, 5), amounts):
            for j in (1, 2, 3):
                b = f'finger{f}-{j}.{side}'; a = (s.w(b, True) - s.w(b)).normalized(); acr = (s.w(f'finger5-1.{side}') - s.w(f'finger2-1.{side}')).normalized()
                s.turn(b, acr if side == 'L' else -acr, deg * (1 if j < 3 else .7))
        if thumb:
            for j in (2, 3):
                b = f'finger1-{j}.{side}'; acr = (s.w(f'finger5-1.{side}') - s.w(f'finger2-1.{side}')).normalized(); a = (s.w(b, True) - s.w(b)).normalized(); ax = a.cross(acr).normalized(); s.turn(b, ax, thumb)

    def gaze(s, target):
        for e in ('eye.L', 'eye.R'):
            a, b = s.w(e, True) - s.w(e), Vector(target) - s.w(e); q = a.rotation_difference(b)
            lim = 13 if b.normalized().z < a.normalized().z - .05 else 28         # eyes do not roll far down under open lids
            if q.angle > 1e-4: s.turn(e, q.axis, min(lim, math.degrees(q.angle)))

    def key(s, frame, bones=None):
        for n in (bones or s.pb.keys()):
            p = s.pb[n]; f = p.rotation_quaternion
            last = s.__dict__.setdefault('_q', {}).get(n)
            if last is not None and last.dot(f) < 0: p.rotation_quaternion = -f
            s._q[n] = p.rotation_quaternion.copy(); p.keyframe_insert('rotation_quaternion', frame=frame)
            if n == 'root': p.keyframe_insert('location', frame=frame)

    def face(s, d, frame=None):
        """Face shapes by ARKit name; 'xxx' sets xxxLeft and xxxRight together. Unnamed shapes go to 0."""
        full = {}
        for k, v in d.items():
            for n in ((k,) if any(k in ks for ks in s.keys) else (k + 'Left', k + 'Right')): full[n] = v
        for n in full: assert n in s.keys[0] or any(n in ks for ks in s.keys), n
        for ks in s.keys:
            for kb in ks[1:]:
                kb.value = full.get(kb.name, 0)
                if frame is not None: kb.keyframe_insert('value', frame=frame)
        if frame is None: return

    def knob(s, name, v, frame=None):
        o = s.skin[name].outputs[0]; o.default_value = v
        if frame is not None: o.keyframe_insert('default_value', frame=frame)


PAIN = {'browDown': .8, 'browInnerUp': 1.1, 'eyeSquint': .8, 'cheekSquint': .7, 'eyeBlink': .25, 'mouthStretch': .55, 'mouthUpperUp': .35, 'mouthLowerDown': .45, 'jawOpen': .22, 'mouthFrown': .3, 'noseSneer': .5}
SICK = {'browInnerUp': 1.7, 'eyeBlink': .42, 'jawOpen': .16, 'mouthFrown': .45, 'mouthStretch': .2, 'eyeSquint': .25, 'mouthLowerDown': .15}
FEAR = {'browInnerUp': 1.7, 'browOuterUp': .3, 'eyeWide': .75, 'jawOpen': .3, 'mouthStretch': .5, 'mouthFrown': .35}
CALM = {'mouthSmile': .25, 'browInnerUp': .1}


def cycles(spp, pct):
    r = sc.render; r.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .03
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 6; c.diffuse_bounces = 3; c.glossy_bounces = 3; c.transparent_max_bounces = 16
    c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4
    r.use_motion_blur = True; r.motion_blur_shutter = .45; r.resolution_x, r.resolution_y, r.resolution_percentage = 1080, 1920, pct
    sc.view_settings.view_transform = 'Standard'; r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 96


def frames(args):
    """render <f1,f2,...> <pct> <samples> <outdir>"""
    import time
    if args[0] != 'render': return
    cycles(int(args[3]), int(args[2])); os.makedirs(args[4], exist_ok=True)
    for q in args[1].split(','):                                         # 440 or 440.375: a moment between two frames
        f = float(q); t = time.time(); sc.frame_set(math.floor(f), subframe=f % 1); sc.render.filepath = os.path.join(os.path.abspath(args[4]), f'{int(f):05d}.jpg' if f % 1 == 0 else f'{q}.jpg'); bpy.ops.render.render(write_still=True); print(f'FRAME {f} {time.time() - t:.1f}s', flush=True)
