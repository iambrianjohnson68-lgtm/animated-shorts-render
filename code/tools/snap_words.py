"""Check + repair word times against the voice's real pauses. python tools/snap_words.py <voice.wav> <script.txt> <words.json>
Sentence ends (। ! ?) and commas must meet a pause: each sentence start snaps to the end of the nearest silence; words in between
are kept if plausible, else spread by length inside the spoken (non-silent) time."""
import json, re, subprocess, sys
from pathlib import Path
wav, scr, wj = sys.argv[1:4]; W = json.loads(Path(wj).read_text(encoding='utf-8'))
log = subprocess.run(['ffmpeg', '-hide_banner', '-i', wav, '-af', 'silencedetect=noise=-38dB:d=0.14', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf-8', errors='replace').stderr
S = list(zip(map(float, re.findall(r'silence_start: (-?[\d.]+)', log)), map(float, re.findall(r'silence_end: ([\d.]+)', log)))); D = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav], capture_output=True, text=True).stdout)
end = [bool(re.search(r'[।!?]["”]*$', w['w'])) for w in W]; st = [0] + [i + 1 for i, e in enumerate(end) if e and i + 1 < len(W)]
big = [s for s in S if s[1] - s[0] >= 0.24 and s[0] > 0.3 and s[1] < D - 0.2]; L = [sum(len(w['w']) for w in W[a:b]) for a, b in zip(st, st[1:] + [len(W)])]
# best monotone choice of one pause per sentence start (dynamic programming: near the heard time, long pause, even speaking rate)
n = len(st); INF = 1e9; C = [[INF] * len(big) for _ in range(n)]; B = [[0] * len(big) for _ in range(n)]; rate = sum(L) / (D - sum(b - a for a, b in S))
def talk(a, b): return max(0.05, (b - a) - sum(max(0, min(b, q) - max(a, p)) for p, q in S))
cost = lambda i, j: min(3, abs(big[j][1] - W[st[i]]['s'])) - 1.2 * (big[j][1] - big[j][0])
for j in range(len(big)): C[1][j] = cost(1, j) + 4 * abs(talk(0, big[j][0]) * rate / L[0] - 1)
for i in range(2, n):
    for j in range(len(big)):
        for k in range(j):
            c = C[i-1][k] + cost(i, j) + 4 * abs(talk(big[k][1], big[j][0]) * rate / L[i-1] - 1)
            if c < C[i][j]: C[i][j], B[i][j] = c, k
j = min(range(len(big)), key=lambda q: C[n-1][q] + 4 * abs(talk(big[q][1], D - .1) * rate / L[-1] - 1)); pick = [0] * n
for i in range(n - 1, 0, -1): pick[i] = j; j = B[i][j]
T0 = [0.0] + [big[pick[i]][1] for i in range(1, n)]; T1 = [big[pick[i]][0] for i in range(1, n)] + [D - 0.12]; fixed = 0
# optional 4th argument {"first word": seconds}: the sentence opens with a laugh or breath, its first word starts later (read off the waveform)
LATE = json.loads(sys.argv[4]) if len(sys.argv) > 4 else {}
for i, a in enumerate(st):
    if W[a]['w'].strip('",') in LATE and abs(LATE[W[a]['w'].strip('",')] - T0[i]) < 1.5: T0[i] = LATE[W[a]['w'].strip('",')]
from itertools import combinations
def spread(w, lo, hi):   # words by length over the spoken time of [lo, hi]
    sil = [(max(lo, p), min(hi, q)) for p, q in S if q > lo + .02 and p < hi - .02]; tot = talk(lo, hi); q = sum(len(x['w']) + 1.2 for x in w); acc = 0
    def at(u):
        t, left = lo, u * tot
        for p, r in sil + [(hi, hi)]:
            if left <= p - t: return t + left
            left -= p - t; t = r
        return hi
    for x in w: x['s'] = round(at(acc / q), 3); acc += len(x['w']) + 1.2; x['e'] = round(max(x['s'] + .08, at((acc - .6) / q)), 3)
for a, b, lo, hi in zip(st, st[1:] + [len(W)], T0, T1):
    w = W[a:b]; inn = [(p, q) for p, q in S if p > lo + .15 and q < hi - .05]
    if inn and inn[-1][1] - inn[-1][0] >= .5 and hi - inn[-1][1] < .5: hi = inn[-1][0]; inn = inn[:-1]   # a chuckle or breath after the last word
    cm = [k + 1 for k, x in enumerate(w[:-1]) if re.search(r'[,;]["”]*$', x['w'])]; seg = [0] + cm + [len(w)]; best = None
    for c in combinations(inn, len(cm)) if cm else []:
        e = [lo] + [q for _, q in c]; f = [p for p, _ in c] + [hi]; ln = [sum(len(x['w']) + 1.2 for x in w[u:v]) for u, v in zip(seg, seg[1:])]; r0 = sum(ln) / talk(lo, hi)
        sc = sum(abs(talk(x, y) * r0 / l - 1) for x, y, l in zip(e, f, ln)) - 1.5 * sum(q - p for p, q in c)
        if best is None or sc < best[0]: best = (sc, e, f)
    e, f = (best[1], best[2]) if best else ([lo], [hi]); seg = seg if best else [0, len(w)]
    for u, v, x, y in zip(seg, seg[1:], e, f): spread(w[u:v], x, y)
    fixed += 1
Path(wj).write_text(json.dumps(W, ensure_ascii=False, indent=0), encoding='utf-8')
print(f'{n} sentences snapped to pauses, phrases placed between the comma pauses'); [print(f'{a:6.2f}-{b:6.2f}  {" ".join(x["w"] for x in W[i:k])[:70]}') for i, k, a, b in zip(st, st[1:] + [len(W)], T0, T1)]
