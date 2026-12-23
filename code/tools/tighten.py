"""Tighten a finished voice take: cap every pause, speed up slightly (pitch kept). The original is only read.
  python tools/tighten.py <original audio> <out.wav> [--pause 0.13] [--tempo 1.08] [--thr -38]"""
import argparse, re, subprocess, sys, wave
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('out'); ap.add_argument('--pause', type=float, default=0.13)
ap.add_argument('--tempo', type=float, default=1.08); ap.add_argument('--thr', type=float, default=-38); a = ap.parse_args(); SR = 48000
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', a.src, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.int16).astype(np.float32)
log = subprocess.run(['ffmpeg', '-hide_banner', '-i', a.src, '-af', f'silencedetect=noise={a.thr}dB:d={a.pause + 0.03}', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf-8', errors='replace').stderr
S = [float(v) for v in re.findall(r'silence_start: (-?[\d.]+)', log)]; E = [float(v) for v in re.findall(r'silence_end: ([\d.]+)', log)]
fade = int(0.006 * SR); parts, cur = [], 0
for s, e in zip(S, E):
    s, e = max(0, int(s * SR)), int(e * SR); keep = int(a.pause * SR); lead = s == 0
    head = 0 if lead else keep // 2; tail = int(0.04 * SR) if lead else keep - keep // 2
    if e - s <= head + tail: continue
    seg = x[cur:s + head].copy(); 
    if len(seg) > 2 * fade: seg[-fade:] *= np.linspace(1, 0, fade)
    parts.append(seg); cur = e - tail
seg = x[cur:].copy(); parts.append(seg); y = np.concatenate(parts).clip(-32768, 32767).astype(np.int16)
p = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'atempo={a.tempo},loudnorm=I=-16:TP=-1.5', '-ar', str(SR), a.out], input=y.tobytes(), check=True)
with wave.open(a.out) as w: print(f'{a.out}: {len(x)/SR:.2f} s -> {w.getnframes()/w.getframerate():.2f} s')
