// 10 burj khalifa - look: hard desert sun, a real night, a glowing dusk for the reveal.
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import type {V3} from '../../engine/core/clock';
import {W, T, R, seg, sunDir, camKey, mix} from './world';
import {makeRays} from '../08_stepwell/rays';
export const makeFx = makeRays;
export const PRO_CAST = true, FACE_CAST = 0, NO_INK = true, TONEMAP = 'aces', CONTACT_Y = true, SHAFTS = false, TONE = true, SHARP = true, LAMPS: V3[] = [];
export const TOD: [number, Tod][] = [[0, 'day']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as V3, lamp: [0, 3, 0] as V3, lampPt: [0, 2, 0] as V3, cool: [0, 1, 0] as V3, warm: [0, 2, 0] as V3};
export const CAM = (rt: number): any => { const k = camKey(rt), p = new THREE.Vector3(k[0], k[1], k[2]), l = new THREE.Vector3(k[3], k[4], k[5]), w = W(rt), hit = ([[T.sink + 0.1, 0.9], [T.drop + 0.35, 1.2], [T.raft + 0.12, 1.1], [T.crack0 + 0.1, 0.8]] as const).map(([h, a]) => { const d = (rt - h) * 30; return d > 0 && d < 14 ? a * Math.exp(-d / 4.2) : 0; }).reduce((a, b) => a + b, 0), q = (0.35 * w.sway * (rt > T.sway0 ? 1 : 0)) * 0.8 + hit;
  return {p, l, fov: k[6], roll: 0.004 * (0.35 * w.sway * (rt > T.sway0 ? 1 : 0)) * Math.sin(rt * 47), yaw: 0.0009 * Math.sin(rt * 1.2) + 0.005 * q * Math.sin(rt * 57), pitch: 0.0007 * Math.sin(rt + 1) + 0.006 * q * Math.sin(rt * 69 + 1), blur: 0, key: 'flight', focus: p.distanceTo(l), cInf: 5, setup: null, shot: 'flight', anchor: l}; };
export const SUN = (f: number): V3 => { const d = sunDir(f / 30); return [d[0] * 10, d[1] * 10, d[2] * 10]; };
export const CHAR_TINT = (f: number) => '#' + new THREE.Color('#fffaf0').lerp(new THREE.Color('#8791c4'), W(f / 30).night * 0.75).getHexString();
export const FOG = (f: number) => { const w = W(f / 30), dawn = 1 - seg(w.el, 0.3, 0.7); return {color: '#' + new THREE.Color('#a9b6c2').lerp(new THREE.Color('#d39a72'), dawn).lerp(new THREE.Color('#8a4a52'), w.dusk).lerp(new THREE.Color('#141c3a'), w.night).getHexString(), near: mix(60, 40, dawn), far: mix(430, 330, dawn)}; };
export const MOOD = (_f: number) => 0;
/** corner shadows stay soft where people stand close to walls */
export const DOF = 0.1, NOISE = 0.01, VIG = 0.7, SH = 0.94, AO = 0.8, AOR = 0.9, HALO = 0;
const G = {ky: [0.0, 0.075, 0.245, 0.55, 0.85, 0.965, 1], sat: [1.02, 1.06, 0.96], tintS: [0.012, 0.004], tintM: [0.0, 0.003], tintH: [-0.006, 0.008]};
export const GRADE = {day: G, golden: G, workshop: G};
export const COLOUR = {day: {vib: [0.08, 0.05, 0.1, 0.4], hue: [0.2, -0.05, 0.05, -0.1], hue2: [0.0, 0.3]}};
export const BLACK: V3 = [0, 0, 0.003]; void R;
