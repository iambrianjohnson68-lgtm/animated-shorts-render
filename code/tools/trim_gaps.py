"""shorten only the silent gaps between phrases: trim_gaps.py <in audio> <out.wav> <seconds taken out of each gap> [keep at the end]"""
import re, subprocess, sys, wave, numpy as np
src, out, cut, tail = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]) if len(sys.argv) > 4 else 0.25
R = 48000; run = lambda a: subprocess.run(a, capture_output=True, stdin=subprocess.DEVNULL)
x = np.frombuffer(run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', str(R), '-f', 's16le', '-']).stdout, np.int16).astype(np.float32)
log = run(['ffmpeg', '-hide_banner', '-i', src, '-af', 'silencedetect=noise=-38dB:d=0.2', '-f', 'null', '-']).stderr.decode('utf8', 'replace')
S = list(zip(map(float, re.findall(r'silence_start: (-?[\d.]+)', log)), map(float, re.findall(r'silence_end: ([\d.]+)', log)))); D = len(x) / R; F = 240; ramp = np.linspace(0, 1, F, dtype=np.float32)
o = np.zeros(0, np.float32); last = 0
def add(o, s): 
    if len(o) < F: return s.copy()
    o = o.copy(); o[-F:] = o[-F:] * (1 - ramp) + s[:F] * ramp; return np.concatenate([o, s[F:]])
for a, b in S:
    if b > D - 0.05: x = x[:int((a + tail) * R)]; break
    c = min(cut, (b - a) - 0.18); m = (a + b) / 2
    if c > 0.02: o = add(o, x[last:int((m - c / 2) * R) + F]); last = int((m + c / 2) * R)
o = add(o, x[last:]); w = wave.open(out, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes(np.clip(o, -32768, 32767).astype(np.int16).tobytes()); w.close(); print(f'{D:.2f} -> {len(o) / R:.2f} s, {len(S)} gaps')
