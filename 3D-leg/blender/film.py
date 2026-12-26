"""The whole penicillin film: which place is on at which frame. Where two places overlap, they dissolve into each other.
    blender -b --factory-startup -P film.py -- render 0,80,120 50 32 <outdir>"""
import os, subprocess, sys, tempfile
import bpy, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); A = sys.argv[sys.argv.index('--') + 1:]
SEG = [('garden', 0, 78), ('hand', 68, 298), ('dish', 291, 421), ('lab', 414, 477), ('ward', 470, 630), ('lab', 623, 731), ('ward', 725, 820), ('lab', 813, 1052),
       ('tank', 1045, 1301), ('globe', 1294, 1373), ('market', 1365, 1496), ('war', 1489, 1621), ('tent', 1614, 1721), ('store', 1714, 1809), ('home', 1801, 1858), ('finale', 1852, 2028)]
def weights(f):
    on = [s for s in SEG if s[1] <= f <= s[2]]; assert 0 < len(on) < 3, (f, on)
    if len(on) == 1: return [(on[0][0], 1.0)]
    a, b = on; k = (f - b[1] + 1) / (a[2] - b[1] + 2); k = k * k * (3 - 2 * k); return [(a[0], 1 - k), (b[0], k)]
if A[0] == 'render':
    fr, out = [int(x) for x in A[1].split(',')], os.path.abspath(A[4]); os.makedirs(out, exist_ok=True); tmp = tempfile.mkdtemp(); need = {}
    for f in fr:
        for n, _ in weights(f): need.setdefault(n, []).append(f)
    for n, fs in need.items(): subprocess.run([bpy.app.binary_path, '-b', '--factory-startup', '--python-exit-code', '1', '-P', os.path.join(HERE, n + '.py'), '--', 'render', ','.join(map(str, fs)), A[2], A[3], os.path.join(tmp, n)], check=True)
    for f in fr:
        W, to = weights(f), os.path.join(out, f'{f:05d}.jpg'); P = [os.path.join(tmp, n, f'{f:05d}.jpg') for n, _ in W]
        if len(W) == 1: os.replace(P[0], to); continue
        im = [bpy.data.images.load(p) for p in P]; px = [np.empty(len(i.pixels), np.float32) for i in im]; [i.pixels.foreach_get(q) for i, q in zip(im, px)]
        im[0].pixels.foreach_set(px[0] * W[0][1] + px[1] * W[1][1]); im[0].filepath_raw = to; im[0].file_format = 'JPEG'; im[0].save(quality=96)
