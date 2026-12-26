"""3D-leg, penicillin 0.0-9.9 s = garden.py (frames 0-86) + hand.py (74-298), dissolved on the finger over frames 76-86.
    blender -b --factory-startup -P opening.py -- render 0,80,120 50 32 <outdir>"""
import os, subprocess, sys, tempfile
import bpy, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); A = sys.argv[sys.argv.index('--') + 1:]; D0, D1 = 75, 87
if A[0] == 'render':
    fr, out = [int(x) for x in A[1].split(',')], os.path.abspath(A[4]); os.makedirs(out, exist_ok=True); tmp = tempfile.mkdtemp()
    jobs = (('garden', [f for f in fr if f < D1]), ('hand', [f for f in fr if f > D0]))
    for name, fs in jobs:
        if fs: subprocess.run([bpy.app.binary_path, '-b', '--factory-startup', '--python-exit-code', '1', '-P', os.path.join(HERE, name + '.py'), '--', 'render', ','.join(map(str, fs)), A[2], A[3], os.path.join(tmp, name)], check=True)
    for f in fr:
        ps = [p for p in (os.path.join(tmp, n, f'{f:05d}.jpg') for n in ('garden', 'hand')) if os.path.exists(p)]; to = os.path.join(out, f'{f:05d}.jpg')
        if len(ps) == 1: os.replace(ps[0], to); continue
        im = [bpy.data.images.load(p) for p in ps]; a, b = (np.empty(len(i.pixels), np.float32) for i in im); im[0].pixels.foreach_get(a); im[1].pixels.foreach_get(b)
        k = (f - D0) / (D1 - D0); k = k * k * (3 - 2 * k); im[0].pixels.foreach_set(a * (1 - k) + b * k); im[0].filepath_raw = to; im[0].file_format = 'JPEG'; im[0].save(quality=96)
