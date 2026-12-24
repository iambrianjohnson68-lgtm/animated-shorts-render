"""Join rendered parts into the final video, frame by frame, so part timestamps cannot matter (they froze v3's first join).
python join_chunks.py <out.mp4> <WxH> <mix.wav> <first frame> <last frame> <parts dir> [<redo dir>]
parts dir: cNN.mp4, equal slices of first..last (20 machines, env CHUNKS to change). redo dir: crFFFFF.mp4, frame FFFFF onwards; wins over parts."""
import math, os, subprocess, sys
from pathlib import Path
out, size, mix, a, b, parts = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]), Path(sys.argv[6]); redo = Path(sys.argv[7]) if len(sys.argv) > 7 else None
W, H = map(int, size.split('x')); FB = W * H * 3 // 2; total = b - a + 1; N = int(os.environ.get('CHUNKS', '20')); step = math.ceil(total / N)
def frames(f):
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', str(f), '-map', '0:v', '-vf', f'scale={W}:{H}:flags=lanczos,format=yuv420p', '-fps_mode', 'passthrough', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
    while True:
        x = p.stdout.read(FB)
        if not x: break
        assert len(x) == FB, f'{f}: cut-off frame'
        yield x
    assert p.wait() == 0, f'{f}: decode failed'
new = {}
for f in sorted(redo.glob('cr*.mp4')) if redo else []:
    for k, x in enumerate(frames(f)): new[int(f.stem[2:]) + k] = x
print(f'{len(new)} redone frames loaded', flush=True)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-s', size, '-r', '30', '-i', '-', '-ss', str(a / 30), '-i', mix, '-map', '0:v', '-map', '1:a',
    '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '15', '-pix_fmt', 'yuv420p', '-r', '30', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', '-x264-params', 'colorprim=bt709:transfer=bt709:colormatrix=bt709',
    '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-shortest', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
n = 0; used = 0
for k, s in enumerate(range(a, b + 1, step)):
    e = min(b + 1, s + step); f = parts / f'c{k:02d}.mp4'
    if not f.exists():
        miss = [i for i in range(s, e) if i not in new]; assert not miss, f'part {k:02d} is missing and frames {miss[:5]} were not redone'
        src = (None for _ in range(s, e))
    else: src = frames(f)
    i = s
    for x in src:
        assert i < e, f'{f}: more than {e - s} frames'
        used += i in new; enc.stdin.write(new.get(i, x)); i += 1; n += 1
    assert i == e, f'{f}: {i - s} frames, expected {e - s}'
enc.stdin.close(); assert enc.wait() == 0; assert n == total and used == len(new), (n, total, used, len(new)); print(f'{n} frames written, {used} of them redone')
