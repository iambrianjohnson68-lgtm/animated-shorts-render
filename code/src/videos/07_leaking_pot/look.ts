// 07 leaking pot - look: realistic photo world, flat inked cast. Hot white-gold day, orange dusk, blue moonlight with fire and lanterns.
import type {Tod} from '../../engine/look/look';
import type {V3} from '../../engine/core/clock';
import {rigAt, SUN as S} from './world';
export const PRO_CAST = true, FACE_CAST = 0;
export const TOD: [number, Tod][] = [[0, 'day']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as V3, lamp: [0, 3, 0] as V3, lampPt: [0, 2, 0] as V3, cool: [0, 1, 0] as V3, warm: [0, 2, 0] as V3};
const nightK = (f: number) => { const k = rigAt(f / 30); return k === 'night' || k === 'room' ? 1 : 0; };
export const MOOD = (f: number) => 0.55 * nightK(f);
export const SUN = (f: number): V3 => S[rigAt(f / 30)];
export const CHAR_TINT = (f: number) => ({day: '#fffaf0', dusk: '#ffdcc0', night: '#c4bedd', room: '#b3b8dc', macro: '#ffffff'} as Record<string, string>)[rigAt(f / 30)];
export const FOG = (f: number) => ({day: {color: '#ead3ae', near: 10, far: 62}, dusk: {color: '#d8845c', near: 9, far: 55}, night: {color: '#22336a', near: 7, far: 48}, room: {color: '#0c1230', near: 6, far: 30}, macro: {color: '#f0d0a4', near: 8, far: 60}} as Record<string, {color: string; near: number; far: number}>)[rigAt(f / 30)];
export const LAMPS: V3[] = [], SHAFTS = false, TONE = true, DOF = 0.16, SHARP = true, NOISE = 0.008, VIG = 1.1, SH = 0.92, MD = 0, AO = 0.75, AOR = 0.4;
/** the world is photographic: only a hairline of ink on it, the cast keeps its heavy line */
export const INK = {widthNear: 1.5, widthFar: 0.9, concaveGain: 0.15, farOpacity: 0.12, fadeNear: 5, fadeFar: 13};
const G = {ky: [0.0, 0.07, 0.235, 0.535, 0.83, 0.955, 1], sat: [1.0, 1.04, 0.92], tintS: [0.02, -0.004], tintM: [0.0, 0.004], tintH: [-0.012, 0.01]};
export const GRADE = {day: G, golden: {...G, sat: [1.08, 1.24, 1.02]}, workshop: G};
/** calmer vibrance than the toon kits: the photo surfaces bring their own colour */
export const COLOUR = {day: {vib: [0.06, 0.02, 0.1, 0.4], hue: [0.3, -0.1, 0.05, -0.2], hue2: [0.0, 0.5]}, golden: {vib: [0.1, 0.04, 0.12, 0.4], hue: [0.3, -0.1, 0.05, -0.2], hue2: [0.0, 0.5]}};
export const BLACK: V3 = [0.0, 0.0, 0.004];
