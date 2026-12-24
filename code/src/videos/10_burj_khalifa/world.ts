// 10 burj khalifa - one place: open desert, the tower at the origin, camera side +z. Metres at about 1:13.8 (60 m here = 828 m; labels give the real sizes).
import {TOTAL, type V3} from '../../engine/core/clock';
import {SHOT_REAL, SHOT_START, WORDS_REAL, END_REAL} from './timeline';
export type P3 = V3;
const norm = (s: string) => s.normalize('NFC').replace(/[\u0964\u0965]|[^\u0900-\u097Fa-z0-9]/gi, '');
export const endOf = (n: string) => { const L = Object.entries(SHOT_REAL).sort((a, b) => a[1] - b[1]), i = L.findIndex((q) => q[0] === n); return i + 1 < L.length ? L[i + 1][1] : END_REAL; };
export const TW = (shot: string, word: string, n = 1) => { const a = SHOT_REAL[shot], b = endOf(shot); let k = 0; for (const w of WORDS_REAL) if (w[1] >= a - 0.01 && w[1] < b - 0.01 && norm(w[0]) === norm(word) && ++k === n) return w[1]; throw new Error(`word ${word} not in ${shot}`); };
export const R: Record<string, number> = SHOT_REAL, END = END_REAL;
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); }, mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const seg = (t: number, a: number, b: number) => sm((t - a) / Math.max(1e-3, b - a)), rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** pops up with a little overshoot */
export const back = (u: number) => { const q = cl(u); return q <= 0 ? 0 : 1 + 2.2 * (q - 1) ** 3 + 1.2 * (q - 1) ** 2; };
// ---- sizes ----
// ---- sizes ----
export const TH = 60, ZC = 12, NP = 11, PS = 2.05, PD = 13, HOME: V3 = [-0.4, 0, 78], GAL = 38;
/** final heights of the 12 wing pieces: wing w (0..2), length step b (0 = innermost); they step back in a spiral */
export const HF = (w: number, b: number) => TH * ([0.70, 0.52, 0.34, 0.16][b] + 0.042 * w);
export const pileX = (i: number) => (i - (NP - 1) / 2) * PS;
// ---- moments ----
export const T = {
  // order of every step: built, it stands for a moment, and only then - on its own word - it fails
  g1: TW('hook', 'वो') - 0.1, g2: TW('hook', 'कैसे') + 0.2, f1: TW('sand', 'एक') - 0.1, f2: TW('sand', 'दो') - 0.1, f3: TW('sand', 'पूरी') - 0.05, f10: TW('sand', 'खड़ी') - 0.05, sink: TW('sink', 'धँसने') - 0.12, sink1: TW('sink', 'लगी') + 0.5,
  drop: R.piles + 0.02, pile0: TW('piles', 'एक') - 0.1, pile1: TW('piles', 'नीचे') + 0.35, raft: TW('piles', 'नींव') - 0.15, raft1: TW('piles', 'पक्की') + 0.1, up0: TW('pour', 'आप'), up1: TW('pour', 'डालोगे') + 0.35, crack0: TW('heat', 'फट') - 0.1, crack1: TW('heat', 'गया') + 0.4,
  nig0: R.ice - 0.1, nig1: TW('ice', 'रात') + 0.05, ice: TW('ice', 'रात'), set0: TW('ice', 'बर्फ़') - 0.1, set1: TW('ice', 'मज़बूत'), day0: R.lift - 0.35, day1: R.lift + 0.4, tilt: TW('lift', 'आप') - 0.1, bucket: TW('lift', 'बाल्टी') - 0.15,
  pump0: TW('pump', 'पंप') - 0.1, pump1: TW('pump', 'रिकॉर्ड') + 0.3, sway0: TW('wind', 'आपकी') - 0.1, sway1: TW('twist', 'आकार') + 0.1, tw0: TW('twist', 'आप') + 0.05, tw1: TW('twist', 'जाओगे') + 0.35, swirl: TW('twist', 'ताकि') - 0.1,
  glass0: R.twist + 0.4, glass1: R.done - 0.1, top0: TW('twist', 'हवा'), top1: R.done + 0.35, dusk0: R.done - 0.5, dusk1: R.done + 0.5, city: R.done - 0.35, morn: R.clean - 1.0, back0: TW('clean', 'लगेंगे') - 0.1, back1: END - 0.1,
};
export type World = {pole: number; tr: number; sunk: number; drop: number; pile: number; raft: number; yb: number; tw: number; yg: number; top: number; crack: number; sway: number; night: number; dusk: number; el: number; az: number; heat: number; city: number};
export const W = (t: number): World => { const lp = seg(t, T.back0, T.back1), night = seg(t, T.nig0, T.nig1) * (1 - seg(t, T.day0, T.day1)), dusk = seg(t, T.dusk0, T.dusk1) * (1 - seg(t, T.morn, T.morn + 0.7));
  const yb = t < T.up0 ? 0 : mix(mix(mix(mix(0, 6.2, seg(t, T.up0, T.up1)), 9.5, seg(t, T.set0, T.set1)), 0.78 * TH, seg(t, T.pump0 + 0.1, T.pump1 + 0.1)), 0.84 * TH, seg(t, T.tw0, T.tw1));
  return {pole: Math.max(1 - seg(t, R.sand - 0.32, R.sand - 0.12), seg(lp, 0.5, 0.8)), tr: (t < T.f1 ? 0 : t < T.f2 ? cl((t - T.f1) / 0.22) : t < T.f3 ? 1 + cl((t - T.f2) / 0.22) : 2 + 8 * cl((t - T.f3) / (T.f10 - T.f3))) * (t < T.pile0 + 0.2 ? 1 : 0), sunk: 0.7 * seg(t, T.sink, T.sink1) + 0.3 * seg(t, T.sink1, T.pile0), drop: t < T.drop || t > R.pour - 0.05 ? 0 : cl((t - T.drop) / 0.5) ** 2, pile: seg(t, T.pile0, T.pile1), raft: t < T.raft ? 0 : back((t - T.raft) / (T.raft1 - T.raft)), yb: yb * (1 - lp), tw: seg(t, T.tw0, T.tw1), yg: t < T.glass0 ? 0 : (TH + 2) * seg(t, T.glass0, T.glass1), top: seg(t, T.top0, T.top1) * (1 - lp),
    crack: seg(t, T.crack0, T.crack1) * (1 - seg(t, T.ice, T.set0 + 0.2)), sway: seg(t, T.sway0, T.sway0 + 0.5) * (1 - 0.94 * seg(t, T.sway1, T.tw1 + 0.4)), night, dusk,
    el: mix(mix(mix(0.3, 1.02, seg(t, R.sand, R.pour)), 0.75, seg(t, R.ice, R.lift)), mix(0.09, 0.5, seg(t, T.morn, T.morn + 0.7) * (1 - lp)), seg(t, R.twist + 1.5, T.dusk1)), az: mix(mix(-2.8, -0.7, seg(t, R.sand, R.piles)), -2.8, seg(t, R.done - 0.6, R.done)) + 2.0 * seg(t, T.morn, T.morn + 0.6) * (1 - lp), heat: Math.max(0.25, seg(t, R.heat - 0.2, TW('heat', 'डिग्री')) * (1 - night)) * (1 - dusk), city: back((t - T.city) / 0.9) * (1 - seg(t, T.back0, T.back0 + 0.5))}; };
/** sideways push of the wind at height y */
export const bend = (t: number, y: number) => W(t).sway * 3.6 * (y / 47) ** 2 * Math.sin((t - T.sway0) * 3.5);
export const sunDir = (t: number): V3 => { const w = W(t), c = Math.cos(w.el); return [Math.sin(w.az) * c, Math.sin(w.el), Math.cos(w.az) * c]; };
// ---- camera ----
type Key = [number, V3, V3, number];
const F0: [V3, V3, number] = [[0.35, 1.0, 81.2], [-0.05, 1.95, 77], 56];
const KEYS: Key[] = [
  [0, ...F0], [TW('hook', 'सबसे'), [0.4, 0.85, 81.4], [0.0, 2.7, 77], 58], [TW('hook', 'बनानी'), [0.5, 0.7, 81.6], [0.15, 13, 74], 62], [T.g1, [0.4, 0.8, 81.5], [0.1, 9, 75], 60], [TW('hook', 'रेत') + 0.05, [-0.1, 1.05, 80.3], [-0.35, 0.8, 77], 44], [T.g2 + 0.1, [-0.32, 1.3, 80.7], [-0.4, 1.15, 77], 46], [R.sand - 0.64, [-0.34, 1.3, 80.77], [-0.4, 1.14, 77], 46], [R.sand - 0.36, [-0.36, 3.4, 80.9], [-0.42, 1.5, 74], 47], [R.sand + 0.04, [-4.9, 2.0, 16.5], [-2.2, 1.35, 6], 48], [TW('sand', 'शुरू'), [-5.2, 2.3, 18.5], [-1.4, 1.3, 5], 48],
  [T.f1 + 0.1, [-5.2, 3.0, 24], [0.2, 1.5, 4], 48], [T.f3, [-5.4, 3.8, 27.5], [0.9, 2.6, 4], 50], [T.f10 + 0.25, [-4.6, 4.8, 29], [1.0, 3.9, 4], 52], [T.sink - 0.05, [-3.6, 4.0, 28], [1.1, 3.4, 4], 50], [T.sink1, [-2.0, 3.0, 25.5], [1.2, 2.4, 5], 48],
  [T.pile0 + 0.35, [0.8, 1.0, 33], [0, -2.6, ZC], 50], [T.pile1, [-2.4, -5.4, 33.5], [0, -6.6, ZC], 52], [T.raft + 0.1, [-1.2, 2.0, 33], [0, -1.0, 6], 52], [R.pour - 0.1, [1.5, 3.4, 30], [0, 1.4, 4], 50],
  [T.up1, [2.8, 3.8, 24], [0.2, 2.9, 2], 52], [TW('heat', 'डिग्री'), [2.2, 2.5, 17.5], [0.2, 2.6, 2], 50], [T.crack0 + 0.2, [1.0, 2.1, 13.6], [0.3, 2.7, 2], 48], [T.nig0, [0.6, 2.1, 13.2], [0.3, 2.7, 2], 48], [TW('ice', 'डालोगे'), [-4.4, 4.6, 21], [0.2, 3.2, 3], 52], [TW('ice', 'मिलाकर'), [-2.2, 4.0, 17.5], [0.4, 3.8, 3], 52], [T.set1 + 0.2, [-1.6, 4.8, 20], [0.3, 4.8, 3], 52],
  [TW('lift', 'यही') + 0.2, [2.6, 1.3, 24], [0.2, 2.2, 10], 50], [TW('lift', 'ऊपर') + 0.1, [3.0, 0.8, 32], [0, 21, 0], 68], [TW('lift', 'पहुँचाओगे') + 0.35, [3.1, 0.9, 32.6], [0, 22, 0], 68], [T.bucket + 0.2, [-0.6, 1.25, 23.9], [-0.9, 1.1, 20], 46], [R.pump - 0.25, [-0.6, 1.25, 23.7], [-0.9, 1.1, 20], 46],
  [T.pump0 + 0.1, [6.5, 2.4, 26], [1.5, 2.2, 10], 52], [TW('pump', 'विश्व') - 0.1, [8, 15, 39], [0.4, 19, 0], 58], [T.pump1, [5, 32, 41], [0, 38, 0], 58], [R.wind + 0.25, [1.5, 47 + 3.4, 22], [0, 46, 0], 58],
  [T.sway0 + 0.35, [-3, 33, 66], [0, 29, 0], 58], [R.twist - 0.05, [-2, 32, 70], [0, 28, 0], 58], [T.tw0 + 0.4, [16, 35, 62], [0, 28, 0], 58], [T.tw1, [36, 34, 50], [0, 28, 0], 58], [TW('twist', 'कन्फ़्यूज़'), [20, 30, 66], [0, 29, 0], 60], [R.done - 0.05, [6, 14, 82], [0, 28, 0], 60],
  [TW('done', 'बुर्ज'), [-2, 7, 88], [0, 27.5, 0], 60], [T.morn + 0.05, [-7, 9, 86], [0, 28, 0], 60], [R.clean - 0.1, [1.6, GAL + 2.2, 11.4], [-0.1, GAL + 1.0, 3.6], 48], [TW('clean', 'करो') + 0.25, [0.9, GAL + 1.8, 9.9], [-0.1, GAL + 0.95, 3.6], 48], [TW('clean', 'महीने') + 0.1, [4, GAL + 6, 30], [0, GAL - 6, 0], 56], [T.back1, ...F0], [END + 0.4, ...F0],
];
const flat = KEYS.map((k) => [...k[1], ...k[2], k[3]]), TK = KEYS.map((k) => k[0]);
for (let i = 1; i < TK.length; i++) if (TK[i] <= TK[i - 1]) throw new Error(`camera keys ${i - 1}/${i} out of order: ${TK[i - 1].toFixed(2)} ${TK[i].toFixed(2)}`);
const TAN = flat.map((v, i) => v.map((x, j) => { if (i === 0 || i === flat.length - 1) return 0; const a = (x - flat[i - 1][j]) / (TK[i] - TK[i - 1]), b = (flat[i + 1][j] - x) / (TK[i + 1] - TK[i]); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); }));
export const camKey = (t: number) => { let i = 0; while (i + 2 < TK.length && TK[i + 1] <= t) i++; const h = TK[i + 1] - TK[i], u = cl((t - TK[i]) / h), u2 = u * u, u3 = u2 * u; return flat[i].map((a, j) => (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * h * TAN[i][j] + (-2 * u3 + 3 * u2) * flat[i + 1][j] + (u3 - u2) * h * TAN[i + 1][j]); };
export const LAST = (TOTAL - 1) / 30;
export const shotOf = (t: number) => { let best = 'hook', bt = -1; for (const [k, v] of Object.entries(SHOT_START)) if (v <= t * 30 + 1e-3 && v > bt) { bt = v; best = k; } return best; };
