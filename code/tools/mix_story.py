"""Voice + effects + music for a story, no downloads. python tools/mix_story.py <story>
Reads public/<story>/voice.wav, src/videos/<story>/timeline.ts and sfx.json; writes public/<story>/mix.wav (48 kHz stereo, -14 LUFS).
sfx.json: [[shot, word|"" , offset s, sound, gain, why], ...]; sounds come from public/sfx or are synthesised below."""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 48000; P = Path(__file__).resolve().parent.parent; ST = sys.argv[1]; rng = np.random.default_rng(5)
tl = (P / f'src/videos/{ST}/timeline.ts').read_text(encoding='utf-8'); SHOT = json.loads(re.search(r'SHOT_REAL[^=]*= (\{.*?\});', tl).group(1)); W = json.loads(re.search(r'WORDS_REAL[^=]*= (\[.*?\]);', tl, re.S).group(1))
sr, v = wavfile.read(P / f'public/{ST}/voice.wav'); assert sr == SR; v = v.astype(np.float64) / 32768; v = v if v.ndim == 1 else v.mean(1); N = len(v)
nm = lambda s: re.sub(r'[\s"\'“”,.?!;:।()-]', '', s); order = sorted(SHOT.values()) + [N / SR]
def T(shot, word):
    a = SHOT[shot]; b = order[order.index(a) + 1]
    return next(s for w, s, e in W if a - .01 <= s < b - .01 and nm(w) == nm(word)) if word else a
tt = lambda d: np.arange(int(d * SR)) / SR
def bp(x, lo, hi): return signal.sosfilt(signal.butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band', output='sos'), x)
def lp(x, f): return signal.sosfilt(signal.butter(2, f / (SR / 2), 'low', output='sos'), x)
def drip(f=1): t = tt(.22); return np.sin(2 * np.pi * (620 * f * t + 1500 * f * t * t * 2)) * np.exp(-t * 26) * np.minimum(1, t * 900)
def spark():
    t = tt(1.0); x = bp(rng.standard_normal(len(t)), 1800, 9000) * (rng.random(len(t) // 240 + 1).repeat(240)[:len(t)] > .55) * np.exp(-t * 2.6); z = np.sign(np.sin(2 * np.pi * 100 * t)) * bp(rng.standard_normal(len(t)), 300, 2500) * np.exp(-t * 5); boom = np.sin(2 * np.pi * (70 * t - 22 * t * t)) * np.exp(-t * 6); return x * 1.2 + z + boom * 1.4
def down(): t = tt(.9); return lp(np.sign(np.sin(2 * np.pi * np.cumsum(190 * np.exp(-t * 3.2) + 18) / SR)), 900) * np.exp(-t * 2.4)
def steam(): t = tt(1.0); return bp(rng.standard_normal(len(t)), 2500, 9500) * np.minimum(1, t * 14) * np.exp(-t * 2.8)
def cool(): t = tt(1.5); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * (2.4 + i * .5)) * np.minimum(1, np.maximum(0, t - i * .07) * 300) for i, f in enumerate([1318, 1760, 2217, 2637])) / 3
def pour(): t = tt(.9); return bp(rng.standard_normal(len(t)), 500, 2600) * (.6 + .4 * np.sin(2 * np.pi * (9 + 6 * t) * t)) * np.sin(np.pi * t / .9)
def crack(): t = tt(.2); return bp(rng.standard_normal(len(t)), 900, 6000) * np.exp(-t * 40) + .5 * np.concatenate([np.zeros(int(.05 * SR)), (bp(rng.standard_normal(len(t)), 1500, 7000) * np.exp(-t * 60))])[:len(t)]
def splash(): t = tt(1.1); return bp(rng.standard_normal(len(t)), 350, 5200) * (np.exp(-t * 7) + .35 * np.exp(-((t - .28) / .12) ** 2)) + sum(np.roll(np.pad(drip(1 + .3 * k), (0, len(t) - int(.22 * SR))), int((.25 + .17 * k) * SR)) * .5 for k in range(4))
def dig(): t = tt(.42); return bp(rng.standard_normal(len(t)), 500, 4200) * np.minimum(1, t * 60) * np.exp(-t * 11) + .7 * lp(rng.standard_normal(len(t)), 260) * np.exp(-t * 16) * 4
def rumble():
    t = tt(2.3); e = np.minimum(1, t * 6) * np.exp(-t * 1.5); x = lp(rng.standard_normal(len(t)), 170) * 7 * e
    for k in range(26): q = .1 + 1.6 * rng.random(); r = tt(.16); n = bp(rng.standard_normal(len(r)), 180, 1700) * np.exp(-r * 34); i = int(q * SR); x[i:i + len(n)] += n * (.5 + rng.random()) * np.exp(-q)
    return x
def stone(): t = tt(.24); return (np.sin(2 * np.pi * 520 * t) + .7 * np.sin(2 * np.pi * 913 * t) + .5 * np.sin(2 * np.pi * 1487 * t)) * np.exp(-t * 48) + .9 * lp(rng.standard_normal(len(t)), 900) * np.exp(-t * 60) * 2
def chisel(): t = tt(.3); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, d in ((2860, 26), (4310, 34), (6120, 44))) + bp(rng.standard_normal(len(t)), 2500, 9000) * np.exp(-t * 90)
def crowd():
    t = tt(2.6); x = np.zeros(len(t))
    for k in range(9): f0 = rng.uniform(120, 260); vb = np.cumsum(f0 * (1 + .09 * np.sin(2 * np.pi * rng.uniform(2.2, 4.4) * t + k))) / SR; g = np.maximum(0, np.sin(2 * np.pi * rng.uniform(1.6, 3.1) * t + k * 2)) ** 1.5; z = signal.sawtooth(2 * np.pi * vb); x += (bp(z, 450, 900) + .6 * bp(z, 1100, 2300)) * g
    return x * np.minimum(1, t * 5) * np.minimum(1, (2.6 - t) * 2.5)
def coo(): t = tt(.95); f = 330 + 70 * np.sin(2 * np.pi * 1.6 * t); g = np.exp(-((t - .18) / .1) ** 2) + 1.2 * np.exp(-((t - .56) / .17) ** 2); return np.sin(2 * np.pi * np.cumsum(f) / SR + .8 * np.sin(2 * np.pi * 24 * t)) * g
def flap(): t = tt(.6); return bp(rng.standard_normal(len(t)), 300, 2600) * np.maximum(0, np.sin(2 * np.pi * 13 * t)) ** 3 * np.exp(-t * 2.2)
def bell(): t = tt(2.4); return sum(np.sin(2 * np.pi * 587 * r * t) * np.exp(-t * d) / (i + 1) for i, (r, d) in enumerate(((1, 1.5), (2.01, 2.1), (2.76, 2.8), (4.07, 4), (5.4, 6))))
def gbell(): t = tt(.7); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * 9) for f in (1870, 2540, 3380)) + .7 * np.roll(sum(np.sin(2 * np.pi * f * t) * np.exp(-t * 11) for f in (1870, 2540)), int(.17 * SR))
def birds():
    t = tt(1.5); x = np.zeros(len(t))
    for k in range(7): q = .1 + k * .19 + .05 * rng.random(); r = tt(.09); n = np.sin(2 * np.pi * np.cumsum(3100 + 1500 * np.sin(np.pi * r / .09) + 500 * rng.random()) / SR) * np.sin(np.pi * r / .09); i = int(q * SR); x[i:i + len(n)] += n
    return x
def rewind(): t = tt(1.9); f = 240 * 2 ** (t * 1.9); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * .3 + bp(rng.standard_normal(len(t)), 700, 6500) * .8) * (t / 1.9) ** 1.6
SY = dict(splash=splash, dig=dig, rumble=rumble, stone=stone, chisel=chisel, crowd=crowd, coo=coo, flap=flap, bell=bell, gbell=gbell, birds=birds, rewind=rewind, drip=drip, drip2=lambda: drip(1.25), drip3=lambda: drip(.86), spark=spark, powerdown=down, steam=steam, cool=cool, pour=pour, crack=crack)
def load(n):
    if n in SY: return SY[n]()
    s, x = wavfile.read(P / f'public/sfx/{n}.wav'); x = x.astype(np.float64) / 32768; x = x if x.ndim == 1 else x.mean(1); return signal.resample_poly(x, SR, s) if s != SR else x
arms = lambda x: np.sqrt(np.mean(x[np.abs(x) > np.abs(x).max() * .05] ** 2)); VR = arms(v); fx = np.zeros((N, 2))
def put(b, x, t, g, pan=0.):
    i = int(t * SR); x = x[:max(0, N - i)]; j = max(0, i)
    if len(x): b[j:j + len(x), 0] += x * g * np.sqrt((1 - pan) / 2) * 1.414; b[j:j + len(x), 1] += x * g * np.sqrt((1 + pan) / 2) * 1.414
C = json.loads((P / f'src/videos/{ST}/sfx.json').read_text(encoding='utf-8'))
for shot, word, off, s, g, why in C: x = load(s); put(fx, x, T(shot, word) + off, .3 * VR / arms(x) * g, float(rng.uniform(-.25, .25)))
# ambience: day bazaar air + fire crackle; night crickets
am = np.zeros((N, 2)); t = np.arange(N) / SR; NG = json.loads((P / f'src/videos/{ST}/mix.json').read_text(encoding='utf-8')); dk = T(*NG['night']); bk = SHOT[NG['morning']] if 'morning' in NG else 1e9; air = lp(rng.standard_normal(N), 500); air /= np.abs(air).max(); day = np.maximum(np.clip((dk - t) * 8, 0, 1), np.clip((t - bk) * 8, 0, 1))
am += (air * .012 * (day + .5))[:, None]; cr = np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 27 * t) > 0) * (np.sin(2 * np.pi * 1.15 * t) > .1) * .009 * (1 - day); am[:, 0] += cr * .6; am[:, 1] += np.roll(cr, 9000)
for q in np.arange(0, N / SR, .23): put(am, crack(), q + rng.uniform(0, .2), .012 * rng.random(), -.5)
# music: 104 bpm, tanpura drone, plucked motif in D (bilawal), tabla-like drums; thins out for the blackout, returns bright
B = 60 / 104; mu = np.zeros((N, 2)); mid = lambda m: 440 * 2 ** ((m - 69) / 12)
def pl(m, d=.5): q = tt(d); f = mid(m); return sum(np.sin(2 * np.pi * f * k * q) * np.exp(-q * (5 + 3.2 * k)) / k ** 1.25 for k in range(1, 7)) * np.minimum(1, q * 500)
def na(): q = tt(.16); return (np.sin(2 * np.pi * 410 * q) + .5 * np.sin(2 * np.pi * 655 * q)) * np.exp(-q * 34) + .25 * bp(rng.standard_normal(len(q)), 1500, 6000) * np.exp(-q * 90)
def ge(): q = tt(.34); return np.sin(2 * np.pi * np.cumsum(72 + 48 * np.exp(-q * 11)) / SR) * np.exp(-q * 10)
def tin(): q = tt(.08); return bp(rng.standard_normal(len(q)), 5000, 11000) * np.exp(-q * 70)
MOT = [62, 66, 69, 71, 69, 66, 64, 66, 62, 66, 69, 74, 73, 69, 66, 64]; ch = [50, 50, 55, 57]
for n in range(int(N / SR / (B / 2)) + 1):
    q = n * B / 2; i = n % 16; quiet = dk - .02 <= q < SHOT.get('cold', 0)
    if q > N / SR - .4: break
    if not quiet:
        if i % 8 in (0, 5): put(mu, ge(), q, .5)
        if i % 4 in (1, 2) or i % 8 == 7: put(mu, na(), q, .2, .2)
        put(mu, tin(), q, .05 if i % 2 else .09, -.3)
        if (i % 2 == 0 or i % 8 in (3, 5)): put(mu, pl(MOT[(n // 1) % 16] + (12 if q > SHOT.get('line', 1e9) and i % 4 == 0 else 0)), q, .17, .25)
    elif i % 4 == 0: put(mu, pl(MOT[i] - 12, .9), q, .12, -.2)
    if i % 8 == 0: put(mu, pl(ch[(n // 8) % 4] - 12, 1.4), q, .3)
dr = sum(np.sin(2 * np.pi * mid(m) * t + p) for m, p in ((38, 0), (45, 1), (50, 2))) * (.6 + .4 * np.sin(2 * np.pi * .4 * t)); mu += (lp(dr, 700) * .035)[:, None]
mu = np.stack([lp(mu[:, c], 6500) for c in (0, 1)], 1); en = signal.sosfiltfilt(signal.butter(1, 3 / (SR / 2), output='sos'), np.abs(v)); duck = 1 / (1 + 2.6 * np.clip(en / (en.max() + 1e-9), 0, 1)); mu *= (VR * 10 ** (-17 / 20) / np.sqrt(np.mean(mu ** 2))) * duck[:, None]
fade = np.clip((N / SR - t) / .35, 0, 1); y = v[:, None] + fx + (am + mu) * fade[:, None]; pk = np.abs(y).max(); y = y / max(1, pk / .97)
wavfile.write(P / f'public/{ST}/_pre.wav', SR, (y * 32767).astype(np.int16))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(P / f'public/{ST}/_pre.wav'), '-af', 'loudnorm=I=-14:TP=-1.2:LRA=9', '-ar', str(SR), str(P / f'public/{ST}/mix.wav')], check=True); (P / f'public/{ST}/_pre.wav').unlink()
r = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9); print(f'{len(C)} effects, {N/SR:.2f} s; rel. to voice: music {r(mu)-r(v):.1f} dB, effects {r(fx)-r(v):.1f} dB')
