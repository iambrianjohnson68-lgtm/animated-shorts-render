// 06 rail stones - look: video 5's grade family, all daylight: bright summer day, a misty cool winter beat (sky + mist
// planes in the set), a hot May (warm sky + heat haze) and a golden ending. Captions lifted into the 9:16 safe zone.
import type {Tod} from '../../engine/look/look';
import type {V3} from '../../engine/core/clock';
import {R, shotOf} from './world';
export const TOD: [number, Tod][] = [[0, 'day'], [R.end, 'golden']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 3, 0] as [number, number, number], lampPt: [0, 2, 0] as [number, number, number], cool: [0, 1, 0] as [number, number, number], warm: [0, 2, 0] as [number, number, number]};
/** no night in this story */
export const MOOD = (_f: number) => 0;
export const WORLD = 0.6;
export const LAMPS: V3[] = [];
export const SHAFTS = false;
export const TONE = false;
export const INK = {widthNear: 6, widthFar: 4.6, concaveGain: 0.6, farOpacity: 0.85, fadeNear: 18, fadeFar: 40};
export const DOF = 0.1;
export const VIG = 0;
export const SH = 0.9;
export const MD = 0.04;
export const AO = 0.6;
export const AOR = 0.35;
export const LAMP = '#fff0dc';
const S9 = {ky: [0.0, 0.07, 0.235, 0.53, 0.82, 0.95, 1], sat: [1.0, 1.2, 0.8], tintS: [0.006, 0.0], tintM: [0.012, -0.022], tintH: [0.01, -0.02]};
export const GRADE = {workshop: S9, day: S9, golden: {...S9, sat: [1.05, 1.3, 0.9], tintH: [0.0, -0.004]}};
export const BLACK: [number, number, number] = [0.0, 0.0, 0.006];
/** captions: centre at 60 % height (1152 px on 1080x1920), inside the Reels safe zone y 269-1248 */
export const CAP_Y = 0.6;
export const CAP_K = 1.04;
/** cold misty morning for the winter beat (engine v3.2 FOG hook); null = the look's own haze */
export const FOG = (f: number) => shotOf(f / 30) === 'winter' ? {color: '#e4eaee', near: 1, far: 30} : null;
