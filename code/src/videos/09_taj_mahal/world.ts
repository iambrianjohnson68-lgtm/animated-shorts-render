// 09 taj mahal - one place: river behind (-z), garden in front (+z), the building at the origin. Metres (built at about 1:2.6, labels give the real sizes).
// W(t) is the whole truth at voice time t. Everything else reads it.
import {TOTAL, type V3} from '../../engine/core/clock';
import {SHOT_REAL, WORDS_REAL, END_REAL} from './timeline';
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
export const PL = 18, PH0 = 2.6, BH = 11, HB = 10.4, TOP = 29.5, ZC = 23.2, NW = 7, WS = 4.4, WR = 1.15, WD = 9.5, NL = 20, LH = 1.25, RIV = -27;
export const wellX = (i: number) => (i - (NW - 1) / 2) * WS;
/** outer half width of brick layer i */
export const layer = (i: number) => (i < 12 ? 14.3 - i * 0.15 : 12.5 - (i - 12) * 0.6);
/** the three ramps on the front of the brick mountain: k = which, u = how far up */
export const RUP = 7.4, ramp = (k: number, u: number): V3 => [(k % 2 ? -1 : 1) * (-13 + 26 * u), PH0 + RUP * (k + u) + 0.32, 15.75 - 0.32 * k], HOME: V3 = [-0.4, 0, 52];
// ---- moments ----
export const T = {
  // order of every step: it is built, it stands for a moment, and only then - on its own word - it fails
  ghost1: TW('hook', 'कहाँ') + 0.1, ghost2: TW('hook', 'कहाँ') + 0.75, tryUp: TW('river', 'आप') - 0.1, tryTop: TW('river', 'खड़ी') + 0.15, sink: TW('sink', 'धँसने') - 0.12, sink1: TW('sink', 'लगी') + 0.55,
  drop: R.wells + 0.02, dig0: TW('wells', 'गहरे') - 0.1, dig1: TW('wells', 'खोदकर') + 0.3, fill0: TW('wells', 'पत्थर') - 0.2, fill1: TW('wells', 'दोगे') + 0.2, plinth: TW('wells', 'नींव') - 0.15, plinth1: TW('wells', 'पक्की') + 0.1,
  truck0: TW('marble', 'और') - 0.05, truck1: TW('marble', 'नहीं'), eleph: R.elephant - 0.35, arr: TW('elephant', 'और') - 0.1, set: TW('elephant', 'पहुँच'), body0: R.elephant + 0.4, body1: R.elephant + 1.4,
  br0: TW('bricks', 'आप') + 0.05, br1: TW('bricks', 'खड़ा') + 0.25, up1: TW('bricks', 'दोगे') + 0.2, min0: TW('minar', 'चार') - 0.1, min1: TW('minar', 'मीनारें') + 0.35, quake0: TW('quake', 'आया') - 0.35, quake1: TW('quake', 'कहाँ') + 0.1, lean0: TW('quake', 'गिरेंगी') - 0.1, lean1: TW('quake', 'इमारत') + 0.2, fix0: TW('fix', 'उन्हें'), fix1: TW('fix', 'बाहर') + 0.25,
  crowd: TW('clear', 'कौन') - 0.2, take0: TW('clear', 'जो') - 0.1, take1: R.night + 0.55, nig0: TW('clear', 'उसकी') - 0.35, nig1: R.night + 0.15, dawn0: TW('night', 'सब'), dawn1: R.done + 0.25, tick: R.ticket, back0: TW('ticket', 'टिकट') + 0.1, back1: END - 0.1,
};
export type World = {ask: number; tr: number; sunk: number; drop: number; dig: number; fill: number; pl: number; yb: number; br: number; gone: number; mi: number; lean: number; quake: number; night: number; el: number; az: number; garden: number; heat: number};
export const W = (t: number): World => {
  const lp = seg(t, T.back0, T.back1), night = seg(t, T.nig0, T.nig1) * (1 - seg(t, T.dawn0, T.dawn1)), done = t > T.take1;
  const lean = mix(mix(0, -0.8, cl((t - T.lean0) / (T.lean1 - T.lean0)) ** 2.2), 0.085, seg(t, T.fix0, T.fix1));
  return {ask: Math.max(1 - seg(t, R.river - 0.4, R.river - 0.1), seg(lp, 0.72, 0.95)), tr: back((t - T.tryUp) / (T.tryTop - T.tryUp)) * (t < T.dig0 + 0.6 ? 1 : 0), sunk: seg(t, T.sink, T.sink1) * 0.62 + 0.38 * seg(t, T.sink1, T.dig0 + 0.5),
    drop: t < T.drop || t > R.marble ? 0 : cl((t - T.drop) / 0.55) ** 2, dig: seg(t, T.dig0, T.dig1), fill: cl((t - T.fill0) / (T.fill1 - T.fill0)), pl: t < T.plinth ? 0 : (1 - seg(lp, 0.75, 1)) * back((t - T.plinth) / (T.plinth1 - T.plinth)),
    yb: t < T.body0 ? 0 : (1 - lp) * mix(mix(PH0, 9.2, seg(t, T.body0, T.body1)), TOP + 1, seg(t, T.br0 + 0.3, T.up1)), br: cl((t - T.br0) / (T.br1 - T.br0)) * NL, gone: cl((t - T.take0) / (T.take1 - T.take0)), mi: back((t - T.min0) / (T.min1 - T.min0)) * (t > T.min0 ? 1 - lp : 0), lean,
    quake: seg(t, T.quake0, T.quake0 + 0.15) * (1 - seg(t, T.quake1, T.quake1 + 0.5)) + 0.8 * seg(t, T.lean1 - 0.02, T.lean1 + 0.03) * (1 - seg(t, T.lean1 + 0.05, T.lean1 + 0.5)), night,
    el: mix(mix(mix(0.24, 0.85, seg(t, R.river, R.marble)), 0.62, seg(t, R.lift, R.clear)), 0.26, done || t > T.nig1 ? 1 : seg(t, R.clear, T.nig0)), az: mix(mix(-2.72, -0.62, seg(t, R.river, R.wells)), -2.72, t > T.nig1 ? 1 : 0), garden: seg(t, R.night + 0.3, R.night + 0.35), heat: 0.35 * seg(t, R.river, R.wells) * (1 - night)}; };
export const sunDir = (t: number): V3 => { const w = W(t), c = Math.cos(w.el); return [Math.sin(w.az) * c, Math.sin(w.el), Math.cos(w.az) * c]; };
/** what the river of light shines on: far places have their own shadow box */
export const place = (t: number): 'site' | 'road' | 'hill' => (t > R.marble + 0.05 && t < T.arr ? (t > TW('marble', 'किलोमीटर') - 0.1 && t < T.truck0 - 0.15 ? 'hill' : 'road') : 'site');
export const ROAD: P3 = [58, 0, 34], HILL: P3 = [262, 0, 20];
// ---- camera ----
type Key = [number, V3, V3, number];
const F0: [V3, V3, number] = [[0.0, 3.7, 57.0], [-0.35, 0.75, 49.6], 54];
const KEYS: Key[] = [
  [0, ...F0], [TW('hook', 'सुंदर'), [2.2, 9.5, 58.4], [-0.3, 0.0, 45.8], 56], [T.ghost1 - 0.1, [1.0, 6.4, 58.2], [-0.35, 0.5, 47.6], 54], [T.ghost2 + 0.1, [-0.3, 1.3, 54.7], [-0.4, 1.14, 51], 46], [R.river - 0.5, [-0.32, 1.3, 54.8], [-0.4, 1.14, 51], 46], [R.river - 0.05, [-2.6, 5.2, 44], [-0.6, 2.4, 14], 50],
  [TW('river', 'किनारे'), [-5.5, 6.4, 36], [1.2, 2.2, 6], 50], [T.tryTop, [-5.0, 4.8, 36], [-0.6, 3.4, 8], 52], [T.sink - 0.1, [-4.2, 3.6, 34.5], [-0.3, 3.0, 10], 50], [T.sink1, [-1.2, 2.2, 30.5], [2.0, 1.4, 12], 44],
  [T.dig0 + 0.3, [0.5, 1.2, 45], [0, -3.0, ZC], 48], [T.dig1, [-2.5, -2.6, 45], [-0.5, -5.0, ZC], 48], [T.fill1, [2.5, -3.2, 43], [0.4, -4.6, ZC], 48], [T.plinth1 + 0.1, [3.5, 4.6, 47], [0, 1.0, 6], 48], [R.marble - 0.08, [3.0, 5.0, 46], [0, 1.2, 6], 48],
  [R.marble + 0.08, [51.6, 2.3, 39.2], [66, 3.0, 31.6], 46], [TW('marble', 'किलोमीटर') - 0.05, [52.0, 2.4, 39.0], [66, 3.5, 31.8], 46], [TW('marble', 'दूर'), [205, 12, 47], [HILL[0], 14, 10], 52], [T.truck0 - 0.25, [212, 14, 50], [HILL[0], 15, 8], 52], [T.truck0 - 0.1, [60.6, 2.2, 45.2], [58.0, 1.75, 33], 48], [R.elephant - 0.3, [60.0, 2.0, 43.4], [58.1, 1.6, 33], 47],
  [R.elephant + 0.1, [41.5, 2.7, 41.2], [60, 2.5, 32.6], 50], [T.arr - 0.25, [36.5, 4.4, 43.5], [62, 2.2, 32.4], 52], [T.arr - 0.12, [36.2, 4.5, 43.8], [62, 2.2, 32.4], 52],
  [T.arr + 0.04, [4.4, 3.2, 39.5], [3.3, 2.3, 20], 55], [R.lift - 0.05, [4.2, 2.6, 38.2], [3.1, 2.3, 20], 54],
  [TW('lift', 'पत्थर') + 0.2, [2.6, 1.1, 30.0], [0.2, 1.7, 21], 46], [TW('lift', 'ऊपर'), [3.6, 0.8, 33.5], [0, 13.5, 0], 62], [R.bricks - 0.15, [4.4, 1.2, 36], [0, 14, 0], 62],
  [TW('bricks', 'ईंटों'), [15, 6, 48], [0, 10.5, 0], 58], [T.up1 + 0.1, [17, 13, 62], [0, 11.5, 0], 56], [T.min0 + 0.3, [14, 12, 80], [0, 9.5, 0], 56], [R.quake - 0.1, [9, 12.5, 86], [0, 9.0, 0], 56], [T.quake1, [6, 13, 86], [0, 9.5, 0], 56], [T.lean0 + 0.2, [2, 12, 84], [0, 10.5, 0], 56], [T.lean1 + 0.25, [0.5, 11, 78], [0, 11, 0], 56], [T.fix1 + 0.25, [-2, 12, 86], [0, 9.5, 0], 56], [R.clear - 0.05, [-6, 8.5, 70], [0, 8.0, 4], 54],
  [TW('clear', 'कौन'), [-1.6, 1.9, 32.2], [-0.5, 2.5, 20], 52], [TW('clear', 'बोला') + 0.2, [-0.9, 1.75, 31.0], [-0.5, 2.3, 20], 52], [T.take0 + 0.75, [6, 6, 46], [0, 9, 0], 54], [R.night + 0.3, [5, 9, 58], [0, 11, 0], 52], [R.done - 0.1, [0.4, 5.0, 68], [0, 11.5, 0], 48],
  [R.done + 0.9, [0, 2.2, 62], [0, 11.6, 0], 48], [TW('done', 'बना') + 0.1, [0, 2.6, 52], [0, 12.4, 0], 50], [R.ticket + 0.2, [-0.9, 2.3, 46.8], [-5.6, 3.0, 33], 54], [T.back0 - 0.12, [-2.3, 1.7, 43.2], [-4.9, 1.75, 36], 50], [T.back1, ...F0], [END + 0.4, ...F0],
];
const flat = KEYS.map((k) => [...k[1], ...k[2], k[3]]), TK = KEYS.map((k) => k[0]);
for (let i = 1; i < TK.length; i++) if (TK[i] <= TK[i - 1]) throw new Error(`camera keys ${i - 1}/${i} out of order: ${TK[i - 1].toFixed(2)} ${TK[i].toFixed(2)}`);
const TAN = flat.map((v, i) => v.map((x, j) => { if (i === 0 || i === flat.length - 1) return 0; const a = (x - flat[i - 1][j]) / (TK[i] - TK[i - 1]), b = (flat[i + 1][j] - x) / (TK[i + 1] - TK[i]); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); }));
export const camKey = (t: number) => { let i = 0; while (i + 2 < TK.length && TK[i + 1] <= t) i++; const h = TK[i + 1] - TK[i], u = cl((t - TK[i]) / h), u2 = u * u, u3 = u2 * u; return flat[i].map((a, j) => (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * h * TAN[i][j] + (-2 * u3 + 3 * u2) * flat[i + 1][j] + (u3 - u2) * h * TAN[i + 1][j]); };
export const LAST = (TOTAL - 1) / 30;
export const shotOf = (t: number) => { let best = 'hook', bt = -1; for (const [k, v] of Object.entries(SHOT_REAL)) if (Math.round(v * 30) <= t * 30 + 1e-3 && v > bt) { bt = v; best = k; } return best; };
