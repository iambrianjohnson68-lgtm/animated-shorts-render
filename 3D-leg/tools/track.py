"""Where a person's head is in the picture, for the name tags. Geometry only, no render.
    blender -b --factory-startup -P 3D-leg/tools/track.py -- track <scene> <person> <first-last> <step> <out.json>"""
import json, os, sys
import bpy
A = sys.argv[sys.argv.index('--') + 1:]; scene, who, (a, b), step, out = A[1], A[2], map(int, A[3].split('-')), int(A[4]), A[5]; fr = list(range(a, b + 1, step)); fr += [b] * (fr[-1] != b)
p = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'blender', scene + '.py')); sys.argv = ['blender', '-P', p, '--', 'track', ','.join(map(str, fr))]; exec(compile(open(p, encoding='utf-8').read(), p, 'exec'), {'__name__': '__main__', '__file__': p})
from bpy_extras.object_utils import world_to_camera_view as proj
from mathutils import Vector
sc = bpy.context.scene; sc.render.resolution_x, sc.render.resolution_y = 1080, 1920; rig = next(o for o in bpy.data.objects if o.type == 'ARMATURE' and o.name.startswith(who)); R = []
for o in bpy.data.objects:
    if o.type == 'MESH': o.hide_viewport = True
for f in fr:
    sc.frame_set(f); h = rig.pose.bones['head']; q = rig.matrix_world @ (h.tail + (h.tail - h.head).normalized() * .035); c = proj(sc, sc.camera, q); R.append([f, round(c.x, 4), round(1 - c.y, 4), round(c.z, 3)])
json.dump(R, open(out, 'w')); print('TRACK', scene, who, R[0], R[len(R) // 2], R[-1])
