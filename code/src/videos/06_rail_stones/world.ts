// 06 rail stones - shared world constants (no DOM: used by the set, the staging, the camera and the checkers).
// Layout (metres, y up): ground y = 0 (people stand here). One straight broad-gauge line along x, centred on z = 0.
// Ballast bed: top y = BED (|z| < 1.7), shoulders slope to the ground at |z| = 2.5. Concrete sleepers every 0.6 m
// (top y = SLEEPER_TOP), rails on top (head at y = RAIL_TOP), rails at z = +-RAIL_Z.
// The contractor's round river pebbles fill x = PEB0..PEB1; everywhere else is the old sharp crushed stone.
// In May the pebble stretch buckles sideways around x = KX ("sun kink"). The train runs toward +x.
// Separate spots beside the line: the halt (station board, kid on marbles), the GROW explainer (a long rail on blocks
// with a tape at its free end) and the LAB (two glass trays: round pebbles vs sharp stones, a hand pushes a sleeper).
import {SHOT_REAL, WORDS_REAL, END_REAL} from './timeline';
import type {V3} from '../../engine/core/clock';

// words are Hindi: strip only punctuation (Latin rule kept for ASCII)
const norm = (s: string) => /^[\x00-\x7f]*$/.test(s) ? s.toLowerCase().replace(/[^a-z0-9']/g, '') : s.toLowerCase().replace(/[\s"'\u201c\u201d\u2018\u2019,.?!;:\u0964\u0965\u2026\-\u2014()]/g, '');
const next = (n: string) => { const L = Object.entries(SHOT_REAL).sort((a, b) => a[1] - b[1]), i = L.findIndex((q) => q[0] === n); return i + 1 < L.length ? L[i + 1][1] : END_REAL; };
/** real start time of `word` inside shot (safe: falls back to the shot start) */
export const TW = (shot: string, word: string, n = 1) => { const a = SHOT_REAL[shot], b = next(shot); let k = 0;
  for (const w of WORDS_REAL) if (w[1] >= a - 0.01 && w[1] < b - 0.01 && norm(w[0]) === norm(word) && ++k === n) return w[1];
  return a; };
/** real end time of `word` inside shot */
export const TWE = (shot: string, word: string, n = 1) => { const a = SHOT_REAL[shot], b = next(shot); let k = 0;
  for (const w of WORDS_REAL) if (w[1] >= a - 0.01 && w[1] < b - 0.01 && norm(w[0]) === norm(word) && ++k === n) return w[2];
  return a; };
export const R = SHOT_REAL;
export const END = END_REAL;
export const shotOf = (t: number) => { let best = 'hook', bt = -1; for (const [k, v] of Object.entries(SHOT_REAL)) if (v <= t + 1e-6 && v > bt) { bt = v; best = k; } return best; };
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sm = (u: number) => { u = cl(u); return u * u * (3 - 2 * u); };

// ---- track ----
export const BED = 0.32, TOE = 2.5, CREST = 1.7;
export const SLEEPER_TOP = 0.38, SLEEPER_H = 0.2, SLEEPER_W = 0.26, SLEEPER_L = 2.75, PITCH = 0.6;
export const RAIL_Z = 0.838, RAIL_H = 0.16, RAIL_TOP = SLEEPER_TOP + RAIL_H;
export const PEB0 = 10, PEB1 = 70;           // contractor's pebble stretch
export const KX = 41;                         // centre of the kink
export const TRACK_X0 = -320, TRACK_X1 = 320;

/** lateral (z) offset of the track at x for kink amount a (0..1): an S-shaped sun kink, ~0.9 m at full */
export const kinkDz = (x: number, a: number) => a === 0 ? 0 : a * (0.9 * Math.exp(-(((x - (KX - 4)) / 4.6) ** 2)) - 0.62 * Math.exp(-(((x - (KX + 4.5)) / 4.4) ** 2)));
export const kinkSlope = (x: number, a: number) => (kinkDz(x + 0.05, a) - kinkDz(x - 0.05, a)) / 0.1;

/** kink amount at real time t: flash-forward in the hook, buckles on "मुड़" in 'bend', stays bent until the ending (repaired) */
export function kinkAt(t: number): number {
  const s = shotOf(t);
  if (s === 'hook') return 1;
  if (s === 'bend') return sm((t - (TW('bend', 'मुड़') - 0.25)) / 0.7);
  if (['train', 'qtrain', 'flag'].includes(s)) return 1;
  return 0;
}

// ---- heat ----
/** rail thermometer reading (deg C) */
export function tempAt(t: number): number {
  const s = shotOf(t);
  if (s === 'winter') return 12;
  if (s === 'may') return 28 + 32 * sm((t - R.may) / Math.max(0.6, (R.qcity - R.may) * 0.85));
  if (['qcity', 'bend', 'train', 'qtrain', 'flag'].includes(s)) return 60;
  return 30;
}

// ---- the train (front x; moves toward +x; length TRAIN_LEN behind the front) ----
export const LOCO_L = 17, COACH_L = 21, GAPS = 1.0, N_COACH = 3;
export const TRAIN_LEN = LOCO_L + N_COACH * (COACH_L + GAPS);
export const X_STOP = 32.2;                                     // the train stops a few metres before the kink
export const T_RUN = TW('flag', 'दौड़ा'), T_STOP = TW('flag', 'रुक');
const V = 17;
/** front x of the train at real time t (null = not in the scene) and whether it is braking */
export function trainAt(t: number): {x: number; brake: number} | null {
  const s = shotOf(t);
  if (s === 'lock') return {x: 6 + 14 * (t - R.lock), brake: 0};
  if (s === 'winter') return {x: 22 + 15 * (t - R.winter), brake: 0};
  if (['train', 'qtrain', 'flag'].includes(s)) {
    const tb = Math.max(0.5, T_STOP - T_RUN), d = V * tb / 2;
    if (t < T_RUN) return {x: X_STOP - d - V * (T_RUN - t), brake: 0};
    if (t < T_STOP) return {x: X_STOP - (V / (2 * tb)) * (T_STOP - t) ** 2, brake: 1};
    return {x: X_STOP, brake: Math.max(0, 1 - (t - T_STOP) / 0.5)};
  }
  if (s === 'end') return {x: -30 + 12 * (t - R.end), brake: 0};
  return null;
}

// ---- people anchors (everyone stands on the ground, off the ballast, on the -z side of the line) ----
export const RAMU: V3 = [21.4, 0, -3.3];
export const CON: V3 = [23.6, 0, -3.5];
export const MECH: V3 = [25.4, 0, -3.9];
export const HEAP: V3 = [27.6, 0, -4.6];       // the contractor's heap of river pebbles
export const THERMO: V3 = [17.4, 0, -3.0];     // rail thermometer board on a post
/** Ramu's run with the red flag: from the kink back toward the train */
export const RUN_A: V3 = [37.5, 0, -3.1], RUN_B: V3 = [30.0, 0, -3.1];
// ---- separate spots ----
export const HALT = {x: -30, z: -6.2};          // station board + shelter; the marbles kid stands here
export const KID: V3 = [HALT.x + 2.2, 0, HALT.z + 1.4];
export const GROW = {x: -58, z: 6.5};           // long rail on blocks across the line (field side); free end at x = GROW.x, the rail runs back toward -x
export const LAB = {x: -74, z: -6.5, y: 0.9};   // workbench top y; trays at x = LAB.x -+ 1.2
export const TRAY_DX = 1.25, TRAY_W = 1.7, TRAY_D = 0.56, TRAY_H = 0.6;
export const SUN: V3 = [-60, 120, -200];        // sky direction of the sun (high, behind the -z side)
