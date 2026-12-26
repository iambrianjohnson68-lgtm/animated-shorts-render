"""Blender frames + transparent subtitle pictures + sound -> film. python3 compose3d.py <frames> <captions> <first-last> <mix.wav> <outdir> [still,still,...]"""
import os, re, subprocess, sys
from pathlib import Path
fr, cap, span, mix, out = sys.argv[1:6]; st = sys.argv[6] if len(sys.argv) > 6 else ''; a, b = map(int, span.split('-')); os.makedirs(out, exist_ok=True); run = lambda *x: subprocess.run(x, check=True)
C = {int(re.findall(r'\d+', p.stem)[-1]): p for p in Path(cap).glob('*.png')}; os.makedirs('capn', exist_ok=True)
need = [int(x) for x in st.split(',')] if st else list(range(a, b + 1)); miss = [f for f in need if not os.path.exists(f'{fr}/{f:05d}.jpg') or f not in C]; assert not miss, f'missing {miss[:9]}'
for f in need: os.replace(C[f], f'capn/{f:05d}.png')
if st:
    for f in need: run('ffmpeg', '-v', 'error', '-y', '-i', f'{fr}/{f:05d}.jpg', '-i', f'capn/{f:05d}.png', '-filter_complex', '[1][0]scale2ref[c][v];[v][c]overlay', '-q:v', '2', f'{out}/{f:05d}.jpg')
    run('montage', *sum((['-label', str(f), f'{out}/{f:05d}.jpg'] for f in need), []), '-geometry', '360x640+3+3', '-tile', '6x', '-quality', '92', f'{out}/sheet.jpg'); sys.exit()
w, h = subprocess.run(['identify', '-format', '%w %h', f'{fr}/{a:05d}.jpg'], capture_output=True, text=True, check=True).stdout.split()
run('ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-start_number', str(a), '-i', f'{fr}/%05d.jpg', '-framerate', '30', '-start_number', str(a), '-i', 'capn/%05d.png', '-ss', f'{a / 30:.4f}', '-t', f'{(b - a + 1) / 30:.4f}', '-i', mix,
    '-filter_complex', f'[0]scale=in_range=full:out_range=full,format=gbrp[v];[1]scale={w}:{h},format=gbrap[c];[v][c]overlay=format=gbrp,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv[o]', '-map', '[o]', '-map', '2:a',
    '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '15', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-ar', '48000', '-b:a', '224k', '-movflags', '+faststart', f'{out}/film.mp4')
run('ffmpeg', '-v', 'error', '-y', '-i', f'{out}/film.mp4', '-vf', "select='not(mod(n,6))',scale=180:-2,tile=12x5", '-fps_mode', 'vfr', '-q:v', '3', f'{out}/sheet_%d.jpg')
