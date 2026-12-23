"""Hindi word times with the cached multilingual Whisper 'small' (offline). Script spelling + heard times.
  python tools/words_hi.py <voice.wav> <script.txt with [shot] markers> <out words.json>"""
import json, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent)); from words import norm
from difflib import SequenceMatcher
from faster_whisper import WhisperModel
wav, scr, out = sys.argv[1:4]
toks = [t for t in Path(scr).read_text(encoding='utf-8').split() if not re.fullmatch(r'\[\w+\]', t)]
m = WhisperModel('small', device='cpu', compute_type='int8', local_files_only=True)
# phrase by phrase between the pauses: a long pass can silently skip a stretch
import subprocess, numpy as np
from types import SimpleNamespace as NS
raw = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', wav, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout, np.int16).astype(np.float32) / 32768
log = subprocess.run(['ffmpeg', '-hide_banner', '-i', wav, '-af', 'silencedetect=noise=-38dB:d=0.24', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf-8', errors='replace').stderr
cut = [0.0] + [(float(a) + float(b)) / 2 for a, b in zip(re.findall(r'silence_start: (-?[\d.]+)', log), re.findall(r'silence_end: ([\d.]+)', log))] + [len(raw) / 16000]; cut = [c for k, c in enumerate(cut) if k == 0 or c - cut[k - 1] > 0.05]
info = NS(duration=len(raw) / 16000); H = []
for a, b in zip(cut, cut[1:]):
    if b - a < 0.25: continue
    seg, _ = m.transcribe(raw[int(a * 16000):int(b * 16000)], language='hi', word_timestamps=True, beam_size=3, temperature=0.0, condition_on_previous_text=False, no_speech_threshold=0.99)
    H += [(w.word.strip(), a + w.start, min(b, a + w.end)) for q in seg for w in q.words if w.word.strip()]
# global alignment on spelling similarity (Whisper spells Hindi loosely)
A, B = [norm(t) for t in toks], [norm(h[0]) for h in H]; n, k = len(A), len(B)
sim = lambda a, b: SequenceMatcher(None, a, b).ratio()
D = [[0.0] * (k + 1) for _ in range(n + 1)]; T = [[0] * (k + 1) for _ in range(n + 1)]; G = -0.35
for i in range(1, n + 1): D[i][0] = i * G; T[i][0] = 1
for j in range(1, k + 1): D[0][j] = j * G; T[0][j] = 2
for i in range(1, n + 1):
    for j in range(1, k + 1):
        c = [(D[i-1][j-1] + 2 * sim(A[i-1], B[j-1]) - 0.8, 0), (D[i-1][j] + G, 1), (D[i][j-1] + G, 2)]; D[i][j], T[i][j] = max(c)
t = [None] * n; i, j = n, k
while i or j:
    d = T[i][j]
    if d == 0:
        if sim(A[i-1], B[j-1]) >= 0.4: t[i-1] = (H[j-1][1], H[j-1][2])
        i -= 1; j -= 1
    elif d == 1: i -= 1
    else: j -= 1
hit = sum(v is not None for v in t); i = 0
while i < n:
    if t[i]: i += 1; continue
    j = i
    while j < n and not t[j]: j += 1
    lo = t[i-1][1] if i else 0.05; hi = t[j][0] if j < n else info.duration - 0.1; hi = max(hi, lo + 0.08 * (j - i)); L = [max(1, len(A[q])) for q in range(i, j)]; c = lo
    for q, l in zip(range(i, j), L): d = (hi - lo) * l / sum(L); t[q] = (c, c + d * 0.92); c += d
    i = j
last = 0
W = []
for w, (s, e) in zip(toks, t): s = max(s, last); e = max(e, s + 0.06); W.append({'w': w, 's': round(s, 3), 'e': round(e, 3)}); last = s + 0.02
Path(out).write_text(json.dumps(W, ensure_ascii=False, indent=0), encoding='utf-8'); print(f'{n} script words, {k} heard, {hit} matched, {info.duration:.2f} s')
