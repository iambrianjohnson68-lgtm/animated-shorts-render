"""QA, half 2: the PICTURE of every frame. python tools/qa_video.py <video.mp4> <plan.json> <out dir> [--final]
Every frame is decoded and measured; a frame that breaks a rule is listed and put on flagged.jpg. Limits come from the approved 07-10 videos (see QA.md)."""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
vid, plan, out = sys.argv[1], json.load(open(sys.argv[2], encoding='utf-8')), Path(sys.argv[3]); out.mkdir(parents=True, exist_ok=True); FULL = '--final' in sys.argv
W, H = 270, 480; FAIL, LOOK, flag = [], [], {}; run = lambda a: subprocess.run(a, capture_output=True, stdin=subprocess.DEVNULL)
def runs(a):
    o = []
    for i in a:
        if o and i - o[-1][1] <= 1: o[-1][1] = i
        else: o.append([i, i])
    return o
def say(idx, least, txt, to):
    for a, b in runs([int(i) for i in idx]):
        if b - a + 1 >= least: to.append(f'{txt}: frames {a}-{b} ({a / 30:.1f} s)'); flag.setdefault((a + b) // 2, txt)
# --- file
s = json.loads(run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', vid]).stdout); v = next(x for x in s['streams'] if x['codec_type'] == 'video'); a = next((x for x in s['streams'] if x['codec_type'] == 'audio'), None)
want = dict(codec_name='h264', pix_fmt='yuv420p', r_frame_rate='30/1', width=1080 if FULL else 540, height=1920 if FULL else 960, color_space='bt709', color_transfer='bt709', color_primaries='bt709')
for k, q in want.items():
    if v.get(k) != q: (FAIL if FULL or not k.startswith('color') else LOOK).append(f'file: {k} is {v.get(k)}, should be {q}')
if a is None: FAIL.append('file: no sound')
else:
    if a['codec_name'] != 'aac' or a['sample_rate'] != '48000': FAIL.append(f"file: sound is {a['codec_name']} {a['sample_rate']}")
    log = run(['ffmpeg', '-hide_banner', '-nostats', '-i', vid, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr.decode('utf8', 'replace'); I, P = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', log)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+)', log)[-1]); print(f'sound {I} LUFS, peak {P} dB')
    if abs(I + 14) > 1: FAIL.append(f'sound: {I} LUFS, should be about -14')
    if P > -0.5: FAIL.append(f'sound: peak {P} dB is too loud')
# --- every frame
pr = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', vid, '-vf', f'scale={W}:{H}:flags=area,format=rgb24', '-fps_mode', 'passthrough', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE); M, prev, prev2, SM = [], None, None, []
while True:
    b = pr.stdout.read(W * H * 3)
    if len(b) < W * H * 3: break
    x = np.frombuffer(b, np.uint8).reshape(H, W, 3).astype(np.int32); g = (x[..., 0] * 77 + x[..., 1] * 150 + x[..., 2] * 29) >> 8; mx, mn = x.max(2), x.min(2)
    lime = (abs(x[..., 0] - 214) < 34) & (x[..., 1] > 212) & (x[..., 2] < 120)
    B = g[:, :264].reshape(60, 8, 33, 8).transpose(0, 2, 1, 3).reshape(60, 33, 64).std(2)      # 8x8 blocks: how much is drawn in each
    lap = abs(4 * g[1:-1, 1:-1] - g[:-2, 1:-1] - g[2:, 1:-1] - g[1:-1, :-2] - g[1:-1, 2:]).mean(); band = lime[int(.655 * H):int(.745 * H)]
    side = int(.04 * W); edge = lime[int(.655 * H):int(.745 * H), :side].sum() + lime[int(.655 * H):int(.745 * H), -side:].sum()
    SM.append(g[::2, ::2].astype(np.uint8)); M.append((g.mean(), (g < 9).mean(), (mn > 249).mean(), (mx - mn).mean(), (B[30:] < 1.0).mean(), (B < 1.0).mean(), lap, 0 if prev is None else abs(g - prev).mean(), 0 if prev2 is None else abs(g - prev2).mean(), band.sum(), edge)); prev2, prev = prev, g
M = np.array(M); N = len(M); lum, blk, wht, sat, flatlow, flat, lap, d1, d2, cap, edge = M.T; med = lambda q, r=6: np.array([np.median(q[max(0, i - r):i + r + 1]) for i in range(N)])
if N != plan['total'] and N != plan['total'] - 1: FAIL.append(f"{N} frames, the story has {plan['total']}")
say(np.where(blk - med(blk) > .035)[0], 1, 'black patch', FAIL); say(np.where(lum < 14)[0], 1, 'almost black picture', FAIL); say(np.where(wht > .30)[0], 3, 'blown out white', FAIL); say(np.where(wht > .15)[0], 15, 'large pure white area', LOOK)
fz = [r for r in runs(np.where(d1[1:] < .03)[0] + 1) if r[1] - r[0] >= 2]; [say(range(q[0], q[1] + 1), 1, 'frozen picture', FAIL) for q in fz]
# one frame that belongs neither to the picture before nor to the one after it. A camera shake is the same picture moved a little, so it is compared after the best small shift
def same(i, j):
    a, b, best, o = SM[i].astype(np.int32), SM[j].astype(np.int32), 1e9, 10
    for dy in range(-o, o + 1):
        for dx in range(-6, 7): best = min(best, abs(a[o:-o, 6:-6] - b[o + dy:b.shape[0] - o + dy, 6 + dx:b.shape[1] - 6 + dx])[::2, ::2].mean())
    return best
D1 = np.append(d1, 0); pop = [i for i in range(2, N - 2) if d1[i] > 9 and D1[i + 1] > 9 and d1[i - 1] < .45 * d1[i] and D1[i + 2] < .6 * D1[i + 1]]; pop = [i for i in pop if same(i, i - 1) > .55 * d1[i] and same(i, i + 1) > .55 * D1[i + 1]]; say(pop, 1, 'one-frame flash', FAIL)
say(np.where(sat < 14)[0], 20, 'grey, washed-out picture', LOOK); say(np.where(flatlow > .34)[0], 12, 'plain, empty lower half (missing detail)', LOOK); say(np.where(lap < 2.1)[0], 12, 'soft or empty picture', LOOK)
T = np.arange(N) / 30; on = np.zeros(N, bool)
for s0, e0 in plan['key']: on |= (T >= s0 + .12) & (T < e0 - .05)
say(np.where(on & (cap < 40))[0], 2, 'the lime keyword is missing', FAIL); say(np.where(edge > 6)[0], 2, 'subtitle touches the side of the picture', FAIL)
q = lambda a: ' '.join(f'{x:.3g}' for x in np.percentile(a, [1, 10, 50, 90, 99, 100])); print('measure        1%   10%  50%  90%  99%  max')
for n, a_ in dict(light=lum, black=blk, white=wht, colour=sat, plain_low=flatlow, plain=flat, sharp=lap, change=d1, keyword=cap[on] if on.any() else cap).items(): print(f'  {n:10} {q(a_)}')
FAIL += ['plan: ' + x for x in plan['fail']]; LOOK += ['plan: ' + x for x in plan['warn']]
R = [f"# QA {plan['video']}: {'FAIL' if FAIL else 'PASS'}", '', f'{N} frames checked one by one.', '', f'## Must be fixed ({len(FAIL)})'] + [f'- {x}' for x in FAIL or ['nothing']] + ['', f'## To look at by eye ({len(LOOK)})'] + [f'- {x}' for x in LOOK or ['nothing']] + ['', '## By eye, on the sheets'] + [f'- [ ] {x}' for x in plan['eyes']]
(out / 'qa.md').write_text('\n'.join(R) + '\n', encoding='utf-8'); print('\n'.join(R)); np.save(out / 'measures.npy', M.astype(np.float32))
F = sorted(flag)[:36]
if F: C = min(9, len(F)); run(['ffmpeg', '-v', 'error', '-y', '-i', vid, '-vf', "select='" + '+'.join(f'eq(n\\,{i})' for i in F) + f"',scale=300:-2,tile={C}x{-(-len(F) // C)}:padding=4", '-fps_mode', 'vfr', '-frames:v', '1', '-q:v', '3', str(out / 'flagged.jpg')]); print('flagged.jpg:', ', '.join(f'{i} {flag[i]}' for i in F))
sys.exit(bool(FAIL))
