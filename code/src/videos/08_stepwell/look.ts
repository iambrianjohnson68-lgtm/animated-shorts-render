// 08 stepwell - look: photographic daylight, no toon ink on the world, ACES highlights, haze with depth, glow only on real lights.
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import type {V3} from '../../engine/core/clock';
import {W, T, sunDir, camKey, mix} from './world';
import {makeRays} from './rays';
export const makeFx = makeRays;
export const PRO_CAST = true, FACE_CAST = 0, NO_INK = true, TONEMAP = 'aces', CONTACT_Y = true, SHAFTS = false, TONE = true, SHARP = true, LAMPS: V3[] = [];
export const TOD: [number, Tod][] = [[0, 'day']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as V3, lamp: [0, 3, 0] as V3, lampPt: [0, 2, 0] as V3, cool: [0, 1, 0] as V3, warm: [0, 2, 0] as V3};
/** the flight: engine camera replaced by the story's own spline */
export const CAM = (rt: number): any => { const k = camKey(rt), p = new THREE.Vector3(k[0], k[1], k[2]), l = new THREE.Vector3(k[3], k[4], k[5]), d = (rt - T.fall - 0.25) * 30, sh = d > 0 && d < 16 ? Math.exp(-d / 5) : 0;
  return {p, l, fov: k[6], roll: 0, yaw: 0.0009 * Math.sin(rt * 1.2) + 0.004 * sh * Math.sin(d * 1.9), pitch: 0.0007 * Math.sin(rt + 1) + 0.007 * sh * Math.sin(d * 2.3), blur: 0, key: 'flight', focus: p.distanceTo(l), cInf: 5, setup: null, shot: 'flight', anchor: l}; };
export const SUN = (f: number): V3 => { const d = sunDir(f / 30); return [d[0] * 10, d[1] * 10, d[2] * 10]; };
export const CHAR_TINT = (f: number) => { const w = W(f / 30); return '#' + new THREE.Color('#fffaf0').lerp(new THREE.Color('#c99a86'), w.dusk).getHexString(); };
export const FOG = (f: number) => { const w = W(f / 30); return {color: '#' + new THREE.Color(f < 150 || f > 1700 ? '#c08a62' : '#9fa9b4').lerp(new THREE.Color('#c9a06c'), w.heat).lerp(new THREE.Color('#7a3440'), w.dusk).getHexString(), near: mix(34, 22, w.heat), far: mix(330, 190, Math.max(w.heat, w.dusk * 0.5))}; };
export const MOOD = (_f: number) => 0;
export const DOF = 0.12, NOISE = 0.01, VIG = 0.7, SH = 0.94, AO = 0.95, AOR = 0.7;
const G = {ky: [0.0, 0.075, 0.245, 0.55, 0.85, 0.965, 1], sat: [1.02, 1.06, 0.96], tintS: [0.012, 0.004], tintM: [0.0, 0.003], tintH: [-0.006, 0.008]};
export const GRADE = {day: G, golden: G, workshop: G};
export const COLOUR = {day: {vib: [0.08, 0.05, 0.1, 0.4], hue: [0.2, -0.05, 0.05, -0.1], hue2: [0.0, 0.3]}};
export const BLACK: V3 = [0, 0, 0.003];
