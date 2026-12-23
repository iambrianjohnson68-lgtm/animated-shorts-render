// 05 moon harbour - shared world constants (no DOM: used by the set, the staging, the camera and the checkers).
// Layout (metres, y up): quay top y = 0 (people stand here), quay edge z = 4. The basin (x -18..18, z 4..33) is closed by a
// sandbar across the mouth (z 33..41, top y = -1.4). Headlands both sides (top y = 0.4). Open sea beyond z = 41.
// Old tide: high water -0.8 (covers the bar by 0.6 m), low water -4.0 (basin floor -4.4). Without the Moon the swing shrinks to
// about a third around the same mean (-2.4): high -1.87, low -2.93 -> the bar is never covered again.
import {SHOT_REAL, WORDS_REAL, END_REAL} from './timeline';
import type {V3} from '../../engine/core/clock';

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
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
export const shotOf = (t: number) => { let best = 'hook', bt = -1; for (const [k, v] of Object.entries(SHOT_REAL)) if (v <= t + 1e-6 && v > bt) { bt = v; best = k; } return best; };

export const QZ = 4;                      // quay edge
export const BAR = {z0: 33, z1: 41, top: -1.4, zc: 37};
export const BASIN_FLOOR = -4.4;
export const HEAD_Y = 0.4;                // headland top
export const OLD_HW = -0.8, OLD_LW = -4.0, NEW_HW = -1.87, NEW_LW = -2.93;

/** moment the Moon blinks out (end of "vanished") */
export const T_VANISH = TWE('hook', 'vanished') - 0.06;
export const T_NOON = TW('notanymore', 'noon'), T_EVE = TW('notanymore', 'evening'), T_MORN = TW('notanymore', 'by');

/** sea level at real time t */
export function tide(t: number): number {
  const s = shotOf(t);
  if (['hook', 'yousee', 'seen', 'captains', 'nightlight', 'pitch', 'three'].includes(s)) return OLD_HW;
  if (s === 'blind' || s === 'scrape') return -1.05;
  if (s === 'dawn' || s === 'more') return NEW_LW;
  if (s === 'notanymore') return t < T_NOON - 0.05 ? -2.2 : t < T_EVE - 0.05 ? -1.36 : t < T_MORN - 0.05 ? -1.72 : -2.7;
  if (s === 'dark') return -2.1;
  return -2.6;
}

/** night amount 0..1 (drives the engine's blue-night light blend) */
export function night(t: number): number {
  const s = shotOf(t);
  if (s === 'hook') return t < T_VANISH ? 0.62 : 1;
  if (['yousee', 'seen', 'captains', 'nightlight', 'pitch', 'three', 'blind', 'scrape', 'dark'].includes(s)) return 1;
  return 0;
}

// ---- boats: moored positions (x, z, heading). Local bow = +z, ry rotates about y. ----
export type BoatDef = {id: string; x: number; z: number; ry: number; hull: string; band: string; cabin: string; funnel: string; s: number};
export const BOATS: BoatDef[] = [
  {id: 'A', x: -9, z: 16, ry: 0.1, hull: '#2f6f73', band: '#f2e3c0', cabin: '#f4ead6', funnel: '#c8432a', s: 1.0},    // leaves (scrapes the rocks)
  {id: 'B', x: -1, z: 18.5, ry: 0, hull: '#3d4a66', band: '#f2b234', cabin: '#f4ead6', funnel: '#241726', s: 0.95},  // leaves
  {id: 'C', x: 8, z: 15, ry: -0.12, hull: '#7a3b22', band: '#f4ead6', cabin: '#e8c49a', funnel: '#2f6f73', s: 0.92}, // leaves
  {id: 'R1', x: -7.5, z: 7.4, ry: Math.PI / 2, hull: '#c8432a', band: '#f4ead6', cabin: '#f4ead6', funnel: '#241726', s: 1.05},  // the cop-captain's ship (stays)
  {id: 'R2', x: 7.0, z: 7.4, ry: -Math.PI / 2, hull: '#2a5f9a', band: '#f2b234', cabin: '#efe0c0', funnel: '#c8432a', s: 1.0},     // the second captain's ship (stays)
  {id: 'R3', x: 11, z: 23, ry: 0.35, hull: '#4a5a3a', band: '#e8d8b0', cabin: '#f4ead6', funnel: '#b2391f', s: 0.9},              // stays
  {id: 'R4', x: -12, z: 24, ry: -0.3, hull: '#5a3a5a', band: '#f2b234', cabin: '#efe0c0', funnel: '#2f6f73', s: 0.88},            // stays
];
type K = [number, number, number];   // [t, x, z]
const T_LEAVE = R.nightlight;
export const T_SCRAPE = TW('scrape', 'scrapes');
const PATHS: Record<string, K[]> = {
  A: [[T_LEAVE, -9, 16], [T_SCRAPE, 14.6, 30.2], [T_SCRAPE + 0.5, 14.8, 31.2], [R.dawn, 11, 52], [R.castle, 10, 64]],
  B: [[T_LEAVE + 0.4, -1, 18.5], [R.scrape, -0.5, 36], [R.dawn, 0, 50], [R.castle, 1, 66]],
  C: [[T_LEAVE + 0.8, 8, 15], [R.scrape, 4, 32], [R.dawn, -4, 50], [R.castle, -11, 63]],
};
const sm = (u: number) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
/** boat pose at real time t: x, z, heading, roll (scrape shudder) */
export function boatAt(b: BoatDef, t: number): {x: number; z: number; ry: number; roll: number; pitch: number} {
  const P = PATHS[b.id];
  const bob = Math.sin(t * 1.7 + b.x) * 0.02, pitchB = Math.sin(t * 1.3 + b.z) * 0.015;
  if (!P) return {x: b.x, z: b.z, ry: b.ry, roll: bob, pitch: pitchB};
  let x = P[0][1], z = P[0][2], ry = b.ry;
  if (t <= P[0][0]) return {x, z, ry, roll: bob, pitch: pitchB};
  // the ending (night): the three ships ride at anchor far out
  if (t >= P[P.length - 1][0]) { const q = P[P.length - 1]; return {x: q[1], z: q[2], ry: 0.2 * Math.sin(b.x), roll: bob, pitch: pitchB}; }
  let i = 1; while (i < P.length - 1 && t > P[i][0]) i++;
  const [ta, xa, za] = P[i - 1], [tb, xb, zb] = P[i], u = (t - ta) / (tb - ta), e = i === 1 ? u * u * (3 - 2 * u) * 0.6 + u * 0.4 : u;
  x = xa + (xb - xa) * e; z = za + (zb - za) * e; ry = Math.atan2(xb - xa, zb - za);
  const shake = b.id === 'A' ? Math.exp(-Math.max(0, t - T_SCRAPE) * 5) * (t > T_SCRAPE - 0.05 ? 1 : 0) : 0;
  return {x, z, ry, roll: bob + shake * 0.22 * Math.sin((t - T_SCRAPE) * 38), pitch: pitchB + shake * 0.06};
}
/** lead ship's scrape point on the right headland rocks */
export const SCRAPE_P: V3 = [15.6, -0.6, 30.8];
/** where the three ships ride at anchor in the ending */
export const FLEET: V3 = [0, -1.6, 64];

// ---- people anchor points ----
export const HERO: V3 = [2.0, 0, 2.2];       // harbour master under the lamp
export const LAMP_POSTS: V3[] = [[-12, 0, 3.0], [2.9, 0, 2.9], [14, 0, 3.0]];
export const MOON: V3 = [-30, 105, 260];     // sky direction of the Moon (relative to the scene origin, far)
export const SUN: V3 = [40, 34, 300];
// ---- separate locations ----
export const OFFICE = {x: 0, z: -60};        // harbour office interior (bedsheet explainer)
export const BEACH = {x: 150, z: 0};         // sandcastle vignette
export const TIDE_BOARD: V3 = [-4.5, -2.4, QZ + 0.06];   // painted tide gauge on the quay wall
export const POST: V3 = [0, -1.2, BAR.zc];   // striped tide post on the sandbar
