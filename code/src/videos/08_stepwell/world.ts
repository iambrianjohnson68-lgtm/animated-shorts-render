// 08 stepwell - one place, one well, one unbroken flight. Metres, y up, ground y = 0, the well is centred on x = z = 0.
// W(t) is the whole truth about the well at voice time t: size, depth, water, stonework, tiers, cut plane, sun. Everything else reads it.
import {TOTAL, type V3} from '../../engine/core/clock';
import {SHOT_REAL, WORDS_REAL, END_REAL} from './timeline';
export type P3 = V3;
const norm = (s: string) => s.normalize('NFC').replace(/[\u0964\u0965]|[^\u0900-\u097Fa-z0-9]/gi, '');
const next = (n: string) => { const L = Object.entries(SHOT_REAL).sort((a, b) => a[1] - b[1]), i = L.findIndex((q) => q[0] === n); return i + 1 < L.length ? L[i + 1][1] : END_REAL; };
export const TW = (shot: string, word: string, n = 1) => { const a = SHOT_REAL[shot], b = next(shot); let k = 0; for (const w of WORDS_REAL) if (w[1] >= a - 0.01 && w[1] < b - 0.01 && norm(w[0]) === norm(word) && ++k === n) return w[1]; throw new Error(`word ${word} not in ${shot}`); };
/** two places the camera visits inside the last build line: the bottom of the well and the palace */
export const R: Record<string, number> = {...SHOT_REAL, cool: TW('narrow', 'और') - 0.05, palace: SHOT_REAL.done - 0.15}, END = END_REAL, endOf = next;
export const shotOf = (t: number) => { let best = 'hook', bt = -1; for (const [k, v] of Object.entries(SHOT_REAL)) if (Math.round(v * 30) <= t * 30 + 1e-3 && v > bt) { bt = v; best = k; } return best; };
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); }, mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** smooth step between two moments */
export const seg = (t: number, a: number, b: number) => sm((t - a) / Math.max(1e-3, b - a));
export const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---- the big well: 13 tiers of 1.5 m, 35 m square at the top, three stepped sides, the palace on the fourth (+z) ----
export const H = 1.5, NT = 13, INS = 0.92, S0 = 17.5, ZP = 7.2, RUN = 0.2, PITCH = 3.2, NS = 7;
export const half = (i: number) => S0 - INS * i;
/** staircases per side on tier i (each = 7 steps up + 7 steps down) */
export const mods = (i: number) => Math.floor((2 * half(i + 1)) / PITCH);
export const STEPS = Array.from({length: NT}, (_, i) => mods(i) * 3 * NS * 2).reduce((a, b) => a + b, 0);
// ---- the small shaft and its one staircase ----
export const SW = 1.6, DEEP = 10, STN = 0.3, TABLE = -5.6, LOW = -9.15, ST = {n: 42, rise: 0.212, run: 0.27, z0: -1.5};

// ---- moments ----
/** the three blows that open the pit */
export const P0 = SHOT_REAL.pit, HITS = [P0 + 0.27, P0 + 0.62, P0 + 0.95];
export const T = {
  out: TW('pit', 'बारिश') - 0.2, fill0: TW('pit', 'बारिश') - 0.1, fill1: TW('pit', 'बारिश') + 0.9, ready: TW('pit', 'तैयार') + 0.02,
  // every failure starts on its own word, never before the thing has worked
  dry0: TW('dry', 'गर्मी') - 0.05, dry1: TW('dry', 'सूख') + 0.25, dig0: R.deep + 0.05, dig1: TW('deep', 'खोदोगे') + 0.2, wat0: TW('deep', 'ज़मीन') - 0.1, wat1: TW('deep', 'पानी') + 0.25,
  fall: TW('fall', 'ढह') - 0.12, clear: R.wall, wall0: TW('wall', 'चारों') - 0.3, wall1: TW('wall', 'बनाओगे') + 0.35, low0: TW('rope', 'पानी') - 0.1, low1: TW('rope', 'नीचे') + 0.35, rope: TW('rope', 'रस्सी'),
  st0: R.stair + 0.1, st1: TW('stair', 'बनाओगे') + 0.25, open0: R.three - 0.1, open1: R.three + 1.15, t4: endOf('three') - 0.1, evap0: TW('wide', 'चौड़ा'), evap1: endOf('wide') - 0.15,
  nar0: TW('narrow', 'नीचे') - 0.2, nar1: TW('narrow', 'मंज़िल') + 0.15, st3500: TW('narrow', 'हज़ार'), cut0: TW('narrow', 'सीढ़ियाँ') + 0.2, cut1: TW('narrow', 'सीढ़ियाँ') + 1.1, pal0: TW('narrow', 'सीढ़ियाँ') + 0.75, pal1: TW('narrow', 'सीढ़ियाँ') + 1.9,
  dove: SHOT_REAL.done + 0.5, dusk0: SHOT_REAL.done - 0.1, dusk1: TW('done', 'आपने') + 0.3, back0: TW('done', 'शुरू') - 0.05, back1: END - 0.1,
};
/** the rain brings the village: 0 = bare desert, 1 = everything stands; k staggers the things */
export const pop = (ct: number, k = 0) => { const u = cl((ct - (T.fill0 + 0.15 + 0.75 * k)) / 0.45); return u <= 0 ? 0 : 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2; };
export type Well = {w: number; d: number; dug: number; yw: number; pool: number; stone: number; rub: number; dust: number; st: number; S: number; G: number; zc: number; pal: number; dusk: number; heat: number; az: number; el: number; crack: number};
const at = (t: number): Well => {
  const open = seg(t, T.open0, T.open1), dig = seg(t, T.dig0, T.dig1), dry = seg(t, T.dry0, T.dry1), fall = cl((t - T.fall) / 1.1) * (1 - seg(t, T.clear, T.clear + 0.6));
  const hit = HITS.map((h) => 1 - (1 - cl((t - h) / 0.1)) ** 2), pit = 0.36 * hit[0] + 0.3 * hit[1] + 0.34 * hit[2]; let yw = mix(mix(-1.66, -0.42, seg(t, T.fill0, T.fill1)) + 0.05 * Math.sin((t - T.fill0) * 11) * seg(t, T.fill0, T.fill0 + 0.3) * Math.exp(-Math.max(0, t - T.fill1) * 1.8), -1.62, dry); if (t > T.dig0) yw = mix(-DEEP - 0.4, TABLE, seg(t, T.wat0, T.wat1)); if (t > T.low0) yw = mix(TABLE, LOW, seg(t, T.low0, T.low1));
  const G = t < T.nar0 ? 4 * seg(t, T.open0 + 0.6, T.t4) : 4 + 9 * cl((t - T.nar0) / (T.nar1 - T.nar0)) ** 0.9;
  const ev = seg(t, T.evap0, T.evap1), deep = seg(t, T.nar0, T.nar0 + 0.8);
  if (t > T.open0 + 0.55) yw = -H * G + mix(mix(0.6, 0.1, ev), 0.5, deep);
  const dusk = seg(t, T.dusk0, T.dusk1);
  return {w: t < HITS[2] + 0.25 ? SW * (0.5 * hit[0] + 0.28 * hit[1] + 0.22 * hit[2]) : SW, d: t < HITS[2] + 0.25 ? 1.55 * pit : mix(1.55, DEEP, dig), dug: dig, yw, pool: mix(mix(1, 0.5, ev), 1, deep), stone: cl((t - T.wall0) / (T.wall1 - T.wall0)), rub: fall, dust: Math.max(cl((t - T.fall) / 0.25) * (1 - seg(t, T.fall + 0.7, T.fall + 2.4)), open * (1 - seg(t, T.open1, T.open1 + 1.2)) * 1.0),
    st: cl((t - T.st0) / (T.st1 - T.st0)), S: open > 0 ? mix(SW + 0.3, S0, open) : 0, G, zc: t < HITS[0] ? 60 : seg(t, R.cool + 0.45, R.cool + 0.7) * 60, pal: seg(t, T.pal0, T.pal1), dusk,
    heat: Math.max(0.8 * (1 - seg(t, T.fill0 - 0.4, T.fill0 + 0.3)), seg(t, R.wide, R.wide + 0.6) * (1 - seg(t, T.nar0, T.nar0 + 1)), seg(t, R.dry - 0.3, R.dry + 0.5) * (1 - seg(t, T.dig0, T.dig0 + 0.8)), seg(t, T.low0 - 0.2, T.low0 + 0.6) * (1 - seg(t, R.stair, R.stair + 0.8))),
    crack: Math.max(dry * (1 - dig), ev * (1 - deep)),
    az: mix(mix(mix(-3.06, -1.05, seg(t, R.dry - 0.8, T.dig1)), -0.72, seg(t, T.wall0, R.cool)), 0.16, seg(t, R.cool + 0.4, T.dusk1)), el: mix(mix(mix(0.265, 1.0, seg(t, R.dry - 0.8, T.dig0 + 0.6)), 0.66, seg(t, T.wall0, R.cool)), 0.115, seg(t, R.cool + 0.8, T.dusk1))};
};
/** the ending runs the whole build backwards into the first frame, so the video loops */
export const clockOf = (t: number) => { if (t <= T.back0) return t; const u = sm((t - T.back0) / (T.back1 - T.back0)); return T.back0 * (1 - u) ** 0.8; };
const memo = new Map<number, Well>();
export const W = (t: number): Well => { const k = Math.round(t * 3000); let v = memo.get(k); if (!v) { const c = clockOf(t); v = at(c); if (t > T.back0) { const u = cl((t - T.back0) / (T.back1 - T.back0)); v = {...v, zc: c < HITS[0] ? 60 : 60 * (1 - seg(u, 0.63, 0.66)), dusk: T.back0 > T.dusk1 ? (1 - sm(u)) ** 1.5 : v.dusk}; } if (memo.size > 400) memo.clear(); memo.set(k, v); } return v; };
/** unit vector towards the sun */
export const sunDir = (t: number): V3 => { const w = W(t), c = Math.cos(w.el); return [Math.sin(w.az) * c, Math.sin(w.el), Math.cos(w.az) * c]; };

// ---- camera: one spline through these keys (time, position, target, fov) ----
type Key = [number, V3, V3, number?];
/** the first picture (and the last: the video loops): you, thirsty, close */
const FIRST: [V3, V3] = [[0.25, 1.2, 1.95], [0.02, 1.3, -0.9]];
const e = endOf, KEYS: Key[] = [
  [0, FIRST[0], FIRST[1], 48], [TW('hook', 'और') - 0.1, [0.5, 1.2, 2.35], [0.02, 1.12, -0.9], 48], [TW('hook', 'रेगिस्तान') + 0.2, [2.4, 4.3, 11], [0, 0.7, -6], 52], [TW('hook', 'क्या') - 0.3, [2.7, 4.1, 11.4], [0, 0.8, -6], 52], [TW('hook', 'करोगे') + 0.12, [0.3, 1.2, 2.0], [0.02, 1.16, -0.9], 46],
  [HITS[0], [0.6, 0.42, 3.75], [0.02, 0.86, -0.9], 50], [HITS[2] + 0.1, [0.95, 0.95, 5.2], [0.08, 0.5, -0.9], 48], [T.fill0 + 0.7, [1.5, 1.55, 7.8], [0.0, 0.72, -1.2], 47], [T.ready + 0.3, [1.25, 1.6, 8.7], [0.0, 0.95, -1.2], 46], [T.dry0 + 0.3, [-0.6, 1.25, 6.8], [0.25, 0.35, -0.8], 44], [T.dry1, [-0.9, 0.85, 5.4], [0.35, -0.15, -0.7], 43],
  [T.dig0 + 0.35, [-1.4, 0.0, 9.0], [0.2, -1.8, -0.4], 42], [T.dig0 + 0.95, [-1.6, -3.6, 12.6], [0, -5.6, 0], 46], [T.dig1 + 0.1, [-1.2, -6.4, 12.4], [0, -9.4, 0], 46], [T.wat1 + 0.1, [0.6, -5.4, 11.8], [0, -5.4, -0.3], 46], [T.fall - 0.25, [1.8, -4.0, 13.4], [0, -4.7, 0], 45],
  [T.fall + 0.9, [1.0, -4.4, 12.4], [0, -5.4, 0], 44], [T.wall0 + 0.6, [-1.0, -5.8, 11.6], [0, -6.2, -0.2], 43], [T.wall1, [-1.7, -0.9, 12.2], [0, -2.8, -0.4], 43], [R.rope - 0.1, [-0.5, 1.6, 9.4], [0.1, 0.1, -0.9], 45],
  [T.low0 + 0.15, [1.0, 2.7, 7.6], [0.25, 0.55, -1.2], 46], [T.low1 - 0.05, [1.1, -3.2, 8.2], [0.2, -4.4, -0.4], 42], [T.rope + 0.55, [0.7, -6.6, 6.6], [0, -7.6, -0.5], 42], [R.stair + 0.2, [-1.5, -4.6, 15.5], [-3.6, -4.8, -0.4], 46],
  [T.st1, [-4.6, -2.6, 17.2], [-5.6, -4.3, -0.4], 46], [R.crowd - 0.15, [-6.2, -3.4, 14.6], [-5.8, -5.0, -0.5], 45], [TW('crowd', 'गाँव') + 0.1, [-9.0, -0.2, 8.6], [-8.6, -2.4, -0.8], 44], [TW('crowd', 'पहले') - 0.2, [-5.2, -4.4, 6.4], [-4.3, -5.6, -0.8], 42], [e('crowd') - 0.25, [-2.4, -6.7, 5.0], [-2.7, -7.0, -0.8], 40],
  [T.open1 - 0.05, [1.5, 5.5, 30], [0, 0.4, -8], 50], [T.t4, [2.0, 8.4, 33], [0, 0.2, -8], 50], [T.evap0 + 0.5, [4.5, 3.4, 21], [0.4, -5.2, -5], 46], [T.evap1, [3.2, -0.4, 14.5], [0.2, -5.9, -5], 45],
  [T.nar0 + 0.9, [-1.5, 8.0, 34], [0, -4.6, -6], 54], [T.nar1 - 0.1, [-3.0, 6.0, 37], [0, -6.6, -6], 58], [R.cool, [-1.5, -5.0, 22], [0, -10.5, -8], 52], [R.cool + 0.75, [1.6, -16.8, 6.4], [-0.3, -14.2, -10], 52], [T.cut0 - 0.02, [-2.2, -14.4, 4.2], [-1.5, -11.6, -12], 54],
  [T.cut0 + 0.4, [-9.0, -6.5, 0.5], [-2, -10, -5], 54], [T.cut0 + 0.85, [-18.5, 4.5, -8.5], [0, -4.5, 4], 56], [T.cut0 + 1.25, [-15.5, 8.2, -19], [0, -3.2, 6], 54],
  [TW('done', 'आपने') - 0.1, [1.0, 9.5, -33], [0, -0.6, 5], 56], [T.back0 - 0.1, [-2.0, 11.5, -36], [0, -0.4, 5], 58], [T.back0 + (T.back1 - T.back0) * 0.42, [-25, 11, -10], [2, -3.0, 0], 54], [T.back0 + (T.back1 - T.back0) * 0.7, [-14, 6.5, 13], [0, -1.6, -3], 50], [T.back1 - 0.22, [1.3, 1.5, 7.6], [0.0, 0.9, -1.2], 48], [T.back1, FIRST[0], FIRST[1], 48], [END + 0.4, FIRST[0], FIRST[1], 48],
];
/** Hermite spline with limited tangents: always moving, never overshooting a key */
const flat = KEYS.map((k) => [...k[1], ...k[2], k[3] ?? 42]), TK = KEYS.map((k) => k[0]);
for (let i = 1; i < TK.length; i++) if (TK[i] <= TK[i - 1]) throw new Error(`camera keys ${i - 1}/${i} out of order: ${TK[i - 1].toFixed(2)} ${TK[i].toFixed(2)}`);
const TAN = flat.map((v, i) => v.map((x, j) => { if (i === 0 || i === flat.length - 1) return 0; const a = (x - flat[i - 1][j]) / (TK[i] - TK[i - 1]), b = (flat[i + 1][j] - x) / (TK[i + 1] - TK[i]); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); }));
export const camKey = (t: number) => { let i = 0; while (i + 2 < TK.length && TK[i + 1] <= t) i++; const h = TK[i + 1] - TK[i], u = cl((t - TK[i]) / h), u2 = u * u, u3 = u2 * u; return flat[i].map((a, j) => (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * h * TAN[i][j] + (-2 * u3 + 3 * u2) * flat[i + 1][j] + (u3 - u2) * h * TAN[i + 1][j]); };
export const LAST = (TOTAL - 1) / 30;
