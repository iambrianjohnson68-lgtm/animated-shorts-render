"""Blender frames + transparent subtitle pictures + sound -> film. python3 compose3d.py <frames> <captions> <first-last> <mix.wav> <outdir> [still,still,...]"""
import os, re, subprocess, sys
from pathlib import Path
fr, cap, span, mix, out = sys.argv[1:6]; st = sys.argv[6] if len(sys.argv) > 6 else ''; a, b = map(int, span.split('-')); os.makedirs(out, exist_ok=True); run = lambda *x: subprocess.run(x, check=True)
C = {int(re.findall(r'\d+', p.stem)[-1]): p for p in Path(cap).glob('*.png')}; os.makedirs('capn', exist_ok=True)
# half-size check: old frames play on the clock of a new voice (3D-leg/retime/<film>.json); the final film is rendered on that clock and needs no REMAP
if os.environ.get('REMAP') == '1':
    import json, shutil
    M = json.load(open(f"3D-leg/retime/{os.environ['FILM']}.json"))['scene_frame']; os.makedirs('frames_new', exist_ok=True)
    for n, q in enumerate(M): shutil.copy(f'{fr}/{round(q):05d}.jpg', f'frames_new/{n:05d}.jpg')
    fr = 'frames_new'
# a memory: frames of an earlier scene come back, softer and paler, over later ones (3D-leg/memory/<film>.json)
MEM = Path('3D-leg/memory') / f"{os.environ.get('FILM', '')}.json"
if MEM.exists():
    import json, numpy as np
    from PIL import Image
    rd = lambda n: np.asarray(Image.open(f'{fr}/{n:05d}.jpg').convert('RGB'), np.float32) / 255; s_ = lambda x: (lambda u: u * u * (3 - 2 * u))(min(1, max(0, x)))
    for m in json.load(open(MEM)):
        (f0, f1), (s0, s1), fi, fo = m['frames'], m['from'], m['fade_in'], m['fade_out']; new = {}
        for f in range(max(a, f0), min(b, f1) + 1):
            if not os.path.exists(f'{fr}/{f:05d}.jpg'): continue
            q = s0 + (s1 - s0) * (f - f0) / (f1 - f0); i = min(int(q), s1 - 1); g = rd(i) * (1 - q + i) + rd(i + 1) * (q - i); h_, w_ = g.shape[:2]; y, x = np.mgrid[0:h_, 0:w_]
            lum = (g @ np.array([.2126, .7152, .0722], np.float32))[..., None]; g = (lum + (g - lum) * .55) * np.array([1.03, 1.0, .93], np.float32); edge = np.clip((np.hypot((x / w_ - .5) * 1.15, (y / h_ - .42) * 1.0) - .36) / .34, 0, 1)[..., None] ** 1.5; g = g + (np.array([.97, .94, .86], np.float32) - g) * edge * .8
            k = s_((f - f0 + 1) / fi) * s_((f1 + 1 - f) / fo); new[f] = rd(f) * (1 - k) + g * k
        for f, p in new.items(): Image.fromarray((np.clip(p, 0, 1) * 255 + .5).astype(np.uint8)).save(f'{fr}/{f:05d}.jpg', quality=96, subsampling=2, dpi=(72, 72))   # same kind of JPEG as Blender writes: a change in the middle makes ffmpeg drop frames
need = [int(x) for x in st.split(',')] if st else list(range(a, b + 1)); miss = [f for f in need if not os.path.exists(f'{fr}/{f:05d}.jpg') or f not in C]; assert not miss, f'missing {miss[:9]}'
for f in need: os.replace(C[f], f'capn/{f:05d}.png')
if st:
    for f in need: run('ffmpeg', '-v', 'error', '-y', '-i', f'{fr}/{f:05d}.jpg', '-i', f'capn/{f:05d}.png', '-filter_complex', '[1][0]scale2ref[c][v];[v][c]overlay', '-q:v', '2', f'{out}/{f:05d}.jpg')
    run('montage', *sum((['-label', str(f), f'{out}/{f:05d}.jpg'] for f in need), []), '-geometry', '360x640+3+3', '-tile', '6x', '-quality', '92', f'{out}/sheet.jpg'); sys.exit()
w, h = subprocess.run(['identify', '-format', '%w %h', f'{fr}/{a:05d}.jpg'], capture_output=True, text=True, check=True).stdout.split()
run('ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-start_number', str(a), '-i', f'{fr}/%05d.jpg', '-framerate', '30', '-start_number', str(a), '-i', 'capn/%05d.png', '-ss', f'{a / 30:.4f}', '-t', f'{(b - a + 1) / 30:.4f}', '-i', mix,
    '-filter_complex', f'[0]scale=in_range=full:out_range=full,format=gbrp[v];[1]scale={w}:{h},format=gbrap[c];[v][c]overlay=format=gbrp,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv[o]', '-map', '[o]', '-map', '2:a', '-frames:v', str(b - a + 1),
    '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '15', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-ar', '48000', '-b:a', '224k', '-movflags', '+faststart', f'{out}/film.mp4')
n_ = int(subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f'{out}/film.mp4'], capture_output=True, text=True, check=True).stdout.strip().strip(',')); assert n_ == b - a + 1, f'{n_} frames in the film instead of {b - a + 1}'
run('ffmpeg', '-v', 'error', '-y', '-i', f'{out}/film.mp4', '-vf', "select='not(mod(n,6))',scale=180:-2,tile=12x5", '-fps_mode', 'vfr', '-q:v', '3', f'{out}/sheet_%d.jpg')
