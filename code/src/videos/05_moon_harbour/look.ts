// 05 moon harbour - look: video 4's approved v7-v9 grade (pitch black, S-curve, near-white lamps) + a night harbour.
// Night = the engine's MOOD blend (blue night) + WORLD(f) dimming of the set lights; the office is a practical-lit interior.
import type {Tod} from '../../engine/look/look';
import type {V3} from '../../engine/core/clock';
import {night, TW, R, OFFICE, LAMP_POSTS} from './world';
const T0: [number, Tod][] = [[0, 'day'], [R.dawn, 'golden'], [R.castle, 'day'], [TW('notanymore', 'evening'), 'golden'], [TW('notanymore', 'by'), 'day'],
  [R.sheet, 'workshop'], [R.sun, 'golden'], [R.third, 'workshop'], [R.laughed, 'day']];
export const TOD: [number, Tod][] = T0;
export const INTERIOR = {shots: ['sheet', 'third'], centre: [OFFICE.x, OFFICE.z] as [number, number], pool: [OFFICE.x, 0, OFFICE.z - 0.4] as [number, number, number],
  lamp: [OFFICE.x + 0.3, 2.9, OFFICE.z + 0.4] as [number, number, number], lampPt: [OFFICE.x - 2.2, 1.4, OFFICE.z - 1.8] as [number, number, number],
  cool: [OFFICE.x + 2.8, 1.2, OFFICE.z + 1.5] as [number, number, number], warm: [OFFICE.x, 2.6, OFFICE.z] as [number, number, number]};
/** night mood 0..1 (engine light blend to blue night) */
export const MOOD = (f: number) => night(f / 30);
/** set lights: dark at night (cut-out characters stay readable: they are unlit), normal by day */
export const WORLD = (f: number) => 0.6 - 0.32 * night(f / 30);
export const LAMPS: V3[] = LAMP_POSTS.map(([x, , z]) => [x, 3.67, z] as V3).concat([[OFFICE.x + 0.3, 2.95, OFFICE.z + 0.4]]);
export const SHAFTS = false;
export const TONE = false;
export const INK = {widthNear: 6, widthFar: 4.6, concaveGain: 0.6, farOpacity: 0.85, fadeNear: 18, fadeFar: 40};
export const DOF = 0.1;
export const VIG = 0;
export const SH = 0.86;
export const MD = 0;
export const AO = 0.6;
export const AOR = 0.35;
export const LAMP = '#fff0dc';
const S9 = {ky: [0.0, 0.075, 0.245, 0.55, 0.85, 0.96, 1], sat: [1.0, 1.18, 0.72], tintS: [0.006, 0.0], tintM: [0.012, -0.026], tintH: [0.012, -0.03]};
export const GRADE = {workshop: S9, day: {...S9, ky: [0.0, 0.075, 0.23, 0.52, 0.81, 0.945, 1]}, golden: {...S9, sat: [1.05, 1.3, 0.9], tintH: [0.0, -0.004]}};
export const BLACK: [number, number, number] = [0.0, 0.0, 0.006];
export const COLOUR = {workshop: {vib: [0.2, 0.08, 0.3, 0.5], hue: [0.6, -0.15, 0.05, -0.3], hue2: [0.0, 0.85]}};
