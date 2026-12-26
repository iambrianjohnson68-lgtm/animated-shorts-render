"""Voice + effects + soft music for a 3D film. python 3D-leg/tools/mix3d.py <film> <story> <seconds> <out.wav>
Effects: 3D-leg/sound/<film>.json = [[second, sound, gain, why], ...]; sounds come from code/public/sfx (already approved) or are made here. No downloads."""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile
R = Path(__file__).resolve().parents[2]; FILM, STORY, DUR, OUT = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4]; SR = 48000; rng = np.random.default_rng(3)
sr, v = wavfile.read(R / f'code/public/{STORY}/voice.wav'); assert sr == SR; v = v.astype(float) / 32768; v = (v if v.ndim == 1 else v.mean(1))[:int(DUR * SR)]; N = len(v); T = np.arange(N) / SR
tt = lambda d: np.arange(int(d * SR)) / SR
flt = lambda x, lo, hi: signal.sosfilt(signal.butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band', output='sos'), x)
low = lambda x, f: signal.sosfilt(signal.butter(2, f / (SR / 2), 'low', output='sos'), x)
nz = lambda t: rng.standard_normal(len(t))
def birds():
    t = tt(1.3); x = np.zeros(len(t))
    for k in range(6): q = .04 + k * .18 + .05 * rng.random(); r = tt(.08); n = np.sin(2 * np.pi * np.cumsum(3300 + 1300 * np.sin(np.pi * r / .08) + 500 * rng.random()) / SR) * np.sin(np.pi * r / .08); i = int(q * SR); x[i:i + len(n)] += n * (.5 + .5 * rng.random())
    return x
def prick(): t = tt(.16); return flt(nz(t), 2500, 9000) * np.exp(-t * 70) + .8 * np.sin(2 * np.pi * np.cumsum(1500 * np.exp(-t * 18) + 300) / SR) * np.exp(-t * 34)
def rustle(): t = tt(.75); return flt(nz(t), 1200, 8000) * (.25 + np.maximum(0, np.sin(2 * np.pi * (9 - 4 * t) * t)) ** 2) * np.exp(-t * 4.5) * np.minimum(1, t * 40)
def drip(): t = tt(.24); return np.sin(2 * np.pi * (560 * t + 1500 * t * t * 2)) * np.exp(-t * 24) * np.minimum(1, t * 800)
def beat():
    x = np.zeros(int(.55 * SR))
    for q, g in ((0, 1), (.19, .7)): r = tt(.26); n = np.sin(2 * np.pi * np.cumsum(46 + 50 * np.exp(-r * 26)) / SR) * np.exp(-r * 13) * np.minimum(1, r * 200); i = int(q * SR); x[i:i + len(n)] += n * g + .12 * low(nz(r), 300) * np.exp(-r * 40) * g
    return x
def boom(): t = tt(1.3); return np.sin(2 * np.pi * np.cumsum(38 + 40 * np.exp(-t * 9)) / SR) * np.exp(-t * 3.2) + .5 * low(nz(t), 220) * np.exp(-t * 7)
def flatline(): t = tt(.62); return np.sin(2 * np.pi * 930 * t) * np.minimum(1, t * 60) * np.minimum(1, (.62 - t) * 9)
def nope(): t = tt(.34); return low(np.sign(np.sin(2 * np.pi * 155 * t)), 900) * ((t < .13) | (t > .17)) * np.minimum(1, (.34 - t) * 14)
def squish(): t = tt(.42); m = 260 + 500 * np.sin(np.pi * t / .42); return flt(nz(t), 200, 2400) * (.35 + .65 * np.abs(np.sin(2 * np.pi * np.cumsum(m / 14) / SR))) * np.sin(np.pi * np.minimum(1, t / .42)) ** .7 + .35 * np.sin(2 * np.pi * np.cumsum(m) / SR) * np.exp(-t * 9)
def bubble():
    x = np.zeros(int(.3 * SR))
    for k in range(3): r = tt(.07); f = rng.uniform(380, 820); n = np.sin(2 * np.pi * np.cumsum(f * (1 + 9 * r)) / SR) * np.sin(np.pi * r / .07); i = int((k * .07 + .02 * rng.random()) * SR); x[i:i + len(n)] += n
    return x
def creep(): t = tt(1.25); e = np.minimum(1, t * 5) * np.minimum(1, (1.25 - t) * 4); return (low(nz(t), 260) * 4 + .5 * flt(nz(t), 1500, 5000) * (rng.random(len(t) // 700 + 1).repeat(700)[:len(t)] > .72)) * e
def grow(): t = tt(1.0); return (flt(nz(t), 300, 2600) * (rng.random(len(t) // 900 + 1).repeat(900)[:len(t)] > .55) + .5 * np.sin(2 * np.pi * np.cumsum(140 + 260 * t ** 1.5) / SR)) * np.sin(np.pi * np.minimum(1, t / 1.0)) ** .8
def fizz(): t = tt(1.0); return flt(nz(t), 3200, 10000) * (.4 + .6 * (rng.random(len(t) // 260 + 1).repeat(260)[:len(t)] > .5)) * np.minimum(1, t * 18) * np.exp(-t * 2.6)
def steam(): t = tt(1.1); return flt(nz(t), 1800, 9000) * np.minimum(1, t * 12) * np.exp(-t * 2.4)
def boil():
    t = tt(1.35); x = .15 * low(nz(t), 500) * np.sin(np.pi * t / 1.35)
    for k in range(24): q = rng.uniform(0, 1.2); d = rng.uniform(.04, .08); m = tt(d); f = rng.uniform(220, 620); n = np.sin(2 * np.pi * np.cumsum(f * (1 + 7 * m)) / SR) * np.sin(np.pi * m / d); i = int(q * SR); x[i:i + len(n)] += n * rng.uniform(.3, 1)
    return x
def blub(): t = tt(.5); f = 150 + 120 * np.sin(np.pi * t / .5); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / .5) + .3 * low(nz(t), 700) * np.sin(np.pi * t / .5)
def clink(): t = tt(.5); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, d in ((2740, 13), (4130, 19), (5480, 26), (7120, 34)))
def crickets(): t = tt(1.5); return np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 27 * t) > 0) * (np.sin(2 * np.pi * 1.6 * t) > -.1) * np.minimum(1, t * 6) * np.minimum(1, (1.5 - t) * 4)
def bell(): t = tt(2.4); return sum(np.sin(2 * np.pi * 587 * r_ * t) * np.exp(-t * d) / (i + 1) for i, (r_, d) in enumerate(((1, 1.5), (2.01, 2.1), (2.76, 2.8), (4.07, 4), (5.4, 6))))
def hum(): t = tt(4.2); return (signal.sawtooth(2 * np.pi * 55 * t) * .5 + np.sin(2 * np.pi * 110 * t) + .35 * low(nz(t), 300) * 3) * np.minimum(1, t * 3) * np.minimum(1, (4.2 - t) * 1.5)
def buzz(): t = tt(1.3); return signal.sawtooth(2 * np.pi * np.cumsum(205 + 22 * np.sin(2 * np.pi * 2.3 * t)) / SR) * (.4 + .6 * np.sin(2 * np.pi * .9 * t) ** 2) * np.minimum(1, t * 8) * np.minimum(1, (1.3 - t) * 6)
def blast(): t = tt(1.9); return np.sin(2 * np.pi * np.cumsum(32 + 70 * np.exp(-t * 12)) / SR) * np.exp(-t * 3) * 1.3 + low(nz(t), 700) * np.exp(-t * 4.5) * 3 + .5 * flt(nz(t), 800, 5000) * np.exp(-t * 16) + low(nz(t), 160) * np.exp(-t * 1.6) * 3
def ringing(): t = tt(1.1); return np.sin(2 * np.pi * 3150 * t) * np.minimum(1, t * 8) * np.exp(-t * 2.2)
def voices(d, n, lo, hi, wob):
    t = tt(d); x = np.zeros(len(t))
    for k in range(n): f0 = rng.uniform(lo, hi); vb = np.cumsum(f0 * (1 + .08 * np.sin(2 * np.pi * rng.uniform(1.6, 4) * t + k))) / SR; g = np.maximum(0, np.sin(2 * np.pi * rng.uniform(*wob) * t + k * 2)) ** 1.2; z = signal.sawtooth(2 * np.pi * vb); a = rng.uniform(.85, 1.2); x += (flt(z, 480 * a, 950 * a) + .7 * flt(z, 1150 * a, 2400 * a)) * (g if wob[1] > 1 else .55 + .45 * g)
    return x * np.minimum(1, t * 5) * np.minimum(1, (d - t) * 2.5)
def crowd(): return voices(2.0, 9, 120, 260, (1.6, 3.1))
def cheer(): x = voices(2.3, 26, 170, 420, (.2, .8)); t = tt(2.3); return x + .5 * np.abs(x).max() * flt(nz(t), 1200, 6000) * (rng.random(len(t) // 420 + 1).repeat(420)[:len(t)] > .5) * np.minimum(1, t * 4) * np.minimum(1, (2.3 - t) * 2.5)
SY = {k: g for k, g in list(globals().items()) if k in ('birds', 'prick', 'rustle', 'drip', 'beat', 'boom', 'flatline', 'nope', 'squish', 'bubble', 'creep', 'grow', 'fizz', 'steam', 'boil', 'blub', 'clink', 'crickets', 'bell', 'hum', 'buzz', 'blast', 'ringing', 'crowd', 'cheer')}
def load(n):
    if n in SY: return SY[n]()
    s, x = wavfile.read(R / f'code/public/sfx/{n}.wav'); x = x.astype(float) / 32768; x = x if x.ndim == 1 else x.mean(1); return signal.resample_poly(x, SR, s) if s != SR else x
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > np.abs(x).max() * .05] ** 2)); VR = rms(v); fx, mu = np.zeros((N, 2)), np.zeros((N, 2))
def put(b, x, t, g, pan=0.):
    i = max(0, int(t * SR)); x = x[:max(0, N - i)]; b[i:i + len(x), 0] += x * g * np.sqrt((1 - pan) / 2) * 1.414; b[i:i + len(x), 1] += x * g * np.sqrt((1 + pan) / 2) * 1.414
C = [c for c in json.loads((R / f'3D-leg/sound/{FILM}.json').read_text(encoding='utf-8')) if c[0] < DUR]
for t0, s, g, why in C: x = load(s); put(fx, x, t0, .42 * VR / rms(x) * g, float(rng.uniform(-.3, .3)))
# music: slow, minor, felt-piano notes over a low string pad; no drums
hz = lambda m: 440 * 2 ** ((m - 69) / 12); BAR = 2.4
MOOD = {'sad': ((50, 57, 62, 65), (46, 53, 58, 62), (48, 55, 60, 63), (45, 52, 57, 61)), 'hope': ((53, 60, 65, 69), (48, 55, 60, 64), (50, 57, 62, 65), (46, 53, 58, 62)), 'joy': ((50, 57, 62, 66), (45, 52, 57, 61), (47, 54, 59, 62), (43, 50, 55, 59))}
PARTS = json.loads((R / f'3D-leg/sound/{FILM}_music.json').read_text(encoding='utf-8')) if (R / f'3D-leg/sound/{FILM}_music.json').exists() else [[0, 'sad', '']]
def note(m, d=2.2): q = tt(d); f = hz(m); return sum(np.sin(2 * np.pi * f * k * q * (1 + .0004 * k * k)) * np.exp(-q * (1.7 + 1.5 * k)) / k ** 1.7 for k in range(1, 7)) * np.minimum(1, q * 180)
def soft(): q = tt(.3); return np.sin(2 * np.pi * np.cumsum(44 + 46 * np.exp(-q * 24)) / SR) * np.exp(-q * 12)
def tom(): q = tt(.5); return np.sin(2 * np.pi * np.cumsum(62 + 40 * np.exp(-q * 12)) / SR) * np.exp(-q * 7) + .15 * low(nz(q), 900) * np.exp(-q * 22)
t0, n = 0.0, 0
while t0 < DUR:                                                      # every part starts its own first bar on its own second
    i = max(k for k, p in enumerate(PARTS) if p[0] <= t0 + .01); end = PARTS[i + 1][0] if i + 1 < len(PARTS) else 1e9; md, st = PARTS[i][1], PARTS[i][2]; n = 0 if abs(t0 - PARTS[i][0]) < .02 else n; c = MOOD[md][n % 4]; L = min(BAR, end - t0); q = tt(L + .9); env = np.minimum(1, q / (.35 if md == 'joy' else .6)) * np.minimum(1, (L + .9 - q) / .9)
    for j, m in enumerate(c[:3]): put(mu, low(sum(signal.sawtooth(2 * np.pi * hz(m) * (1 + dt) * q + j) for dt in (-.002, .0015)), 900 if md == 'joy' else 620) * env, t0, .055, (-.4, .4, 0)[j])
    seq = [c[2] + 12, c[1] + 12, c[3] + 12, c[1] + 12] if md == 'sad' else [c[1] + 12, c[2] + 12, c[3] + 12, c[2] + 12, c[1] + 12, c[3] + 12, c[2] + 24 if md == 'joy' else c[2] + 12, c[3] + 12]
    for k, m in enumerate(seq):
        o = k * BAR / len(seq)
        if o < L - .05: put(mu, note(m), t0 + o, .15 if k == 0 else .10, .25 if k % 2 else -.15)
    for k in range(8):
        o = k * BAR / 8
        if o < L - .05 and st == 'pulse' and k % 2 == 0: put(mu, soft(), t0 + o, .26)
        if o < L - .05 and st == 'war' and k in (0, 3, 4, 6, 7): put(mu, tom(), t0 + o, .34 if k in (0, 4) else .2, (-.3, .3)[k % 2])
    t0 += L; n += 1
en = signal.sosfiltfilt(signal.butter(1, 3 / (SR / 2), output='sos'), np.abs(v)); mu *= (VR * 10 ** (-19 / 20) / np.sqrt(np.mean(mu ** 2) + 1e-12)) / (1 + 1.6 * np.clip(en / en.max(), 0, 1))[:, None]
fade = np.clip((N / SR - T) / .3, 0, 1)[:, None]; y = v[:, None] + (fx + mu) * fade; y /= max(1, np.abs(y).max() / .97); pre = OUT + '.pre.wav'; wavfile.write(pre, SR, (y * 32767).astype(np.int16))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', pre, '-af', 'loudnorm=I=-14:TP=-1.2:LRA=9', '-ar', str(SR), OUT], check=True); Path(pre).unlink()
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9); print(f'{len(C)} effects, {N / SR:.2f} s; against the voice: music {db(mu) - db(v):.1f} dB, effects {db(fx) - db(v):.1f} dB, loudest effect moment {20 * np.log10(np.abs(fx).max() / np.abs(v).max()):.1f} dB')
