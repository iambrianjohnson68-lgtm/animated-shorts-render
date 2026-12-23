// 07 leaking pot - shared constants (no DOM). Metres, y up, ground y = 0. The bazaar lane runs along x; cameras stay on +z.
// Bholu's pottery yard is on the left (x about -3), Seth's painted-pot shop on the right (x about 3.6), the electric pole between.
// Separate spots: ROOM (dark kitchen with the dead fridge) and MACRO (giant cut-away pot wall).
import {SHOT_REAL, WORDS_REAL, END_REAL} from './timeline';
import type {V3} from '../../engine/core/clock';
const norm = (s: string) => s.toLowerCase().replace(/[\s"'\u201c\u201d\u2018\u2019,.?!;:\u0964\u0965\u2026\-\u2014()]/g, '');
const next = (n: string) => { const L = Object.entries(SHOT_REAL).sort((a, b) => a[1] - b[1]), i = L.findIndex((q) => q[0] === n); return i + 1 < L.length ? L[i + 1][1] : END_REAL; };
export const TW = (shot: string, word: string, n = 1) => { const a = SHOT_REAL[shot], b = next(shot); let k = 0; for (const w of WORDS_REAL) if (w[1] >= a - 0.01 && w[1] < b - 0.01 && norm(w[0]) === norm(word) && ++k === n) return w[1]; return a; };
export const R = SHOT_REAL, END = END_REAL, endOf = next;
/** same rounding as the stage clock (cut = nearest frame), so set, light and people always switch on the same frame */
export const shotOf = (t: number) => { let best = 'hook', bt = -1; for (const [k, v] of Object.entries(SHOT_REAL)) if (Math.round(v * 30) <= t * 30 + 1e-3 && v > bt) { bt = v; best = k; } return best; };
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sm = (u: number) => { u = cl(u); return u * u * (3 - 2 * u); };
// ---- story moments ----
export const T_SPARK = TW('power', 'बिजली') - 0.05, T_DARK = TW('power', 'चली'), T_CHIP = TW('end', 'पेंट') + 0.1;
/** 0 day, 1 dusk (heat), 2 night */
export type Phase = 'day' | 'dusk' | 'night';
export const phase = (t: number): Phase => { const s = shotOf(t); if (['hook', 'bholu', 'seth', 'nodrop', 'qyou', 'sold', 'pores', 'end', 'line'].includes(s)) return 'day'; return 'night'; };
/** mains power on the street (bulbs, fan) */
export const mains = (t: number) => { if (t < T_SPARK) return 1; if (t >= T_DARK) return 0; const u = (t - T_SPARK) * 23; return Math.sin(u * 2.7) + Math.sin(u * 4.3) > 0.1 ? 0.9 : 0.12; };
// ---- places ----
export const BHOLU: V3 = [-3.05, 0, -0.75], WHEEL: V3 = [-3.05, 0, -0.18], HERO_POT: V3 = [-2.05, 0.52, 0.1];
export const SETH: V3 = [2.6, 0, -0.35], DISPLAY: V3 = [4.15, 0, -1.25], SHINY: V3 = [3.95, 0.86, -0.2];
export const POLE: V3 = [0.55, 0, -2.55], KILN: V3 = [-5.7, 0, -1.9], LANTERN: V3 = [-1.45, 0.02, 0.2];
export const ROOM = {x: 60, z: 0}, MACRO = {x: 120, z: 0};
export const QUEUE: V3[] = [[-1.55, 0, -0.35], [-0.6, 0, -0.25], [0.35, 0, -0.35], [1.25, 0, -0.25], [2.2, 0, -0.3]];
// ---- light rigs (which sky / sun direction is active) ----
export const SUN: Record<string, V3> = {day: [6.2, 8, 6.6], dusk: [9, 3.4, 5], night: [-6, 8, 5.2], room: [-7, 5.2, 0.6], macro: [5, 6, 8]};
export const rigAt = (t: number) => { const s = shotOf(t); return s === 'qfridge' ? 'room' : s === 'pores' ? 'macro' : s === 'power' && t >= T_DARK ? 'night' : phase(t); };
