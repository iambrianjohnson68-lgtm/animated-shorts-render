// 06 rail stones - the set: a straight broad-gauge line through mustard fields, a small halt (पत्थरपुर), concrete sleepers on
// sharp grey crushed stone, the contractor's stretch of round river pebbles that buckles sideways in May, a train (loco +
// three coaches), a rail-on-blocks GROW explainer and a LAB bench with two cut-away trays (round vs sharp).
// Flat toon materials + ink, same style as the kits. All art is original. Static geometry is built once; the kinked stretch,
// stones, train, thermometer, explainers and FX update per frame.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../engine/look/look';
import {drawWood, drawBrick} from '../../engine/look/draw';
import {charPts} from '../../engine/camera/camera';
import type {PersonP} from '../../engine/chars/rig';
import {BED, TOE, CREST, SLEEPER_TOP, SLEEPER_H, SLEEPER_W, SLEEPER_L, PITCH, RAIL_Z, RAIL_H, PEB0, PEB1, KX, TRACK_X0, TRACK_X1,
  kinkDz, kinkSlope, kinkAt, tempAt, trainAt, LOCO_L, COACH_L, GAPS, N_COACH, HEAP, THERMO, HALT, KID, GROW, LAB, TRAY_DX, TRAY_W, TRAY_D, TRAY_H,
  SUN, TW, R, shotOf, sm} from './world';

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif', DEVA = '"CapDeva", "Nirmala UI", "Noto Sans Devanagari", sans-serif';
const cv = (w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!]; };
const tx = (c: HTMLCanvasElement, rep = false) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const rnd = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const txt = (g: CanvasRenderingContext2D, t: string, x: number, y: number, px: number, col: string, font = FONT, al: CanvasTextAlign = 'center') => {
  g.font = `900 ${px}px ${font}`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(t, x, y); };

// ---------------- painted textures ----------------
function drawBallast(round: boolean) {   // 1 tile = 2 m: sharp = grey/blue-grey angular chips with dark gaps; round = tan/brown pebbles
  const [c, g] = cv(512, 512), r = rnd(round ? 21 : 22); g.fillStyle = round ? '#7a6248' : '#66666e'; g.fillRect(0, 0, 512, 512);
  const cols = round ? ['#c9a77a', '#b48a5c', '#d8bc90', '#a8805a', '#e2cca4', '#9c7a58'] : ['#b8b8c0', '#a2a3ab', '#c8c8ce', '#93949b', '#bdbcc2', '#aaa6a0'];
  for (let i = 0; i < 1500; i++) {
    const x = r() * 512, y = r() * 512, s = 7 + r() * 9; g.fillStyle = cols[Math.floor(r() * cols.length)];
    g.beginPath();
    if (round) g.ellipse(x, y, s, s * (0.7 + r() * 0.25), r() * 3, 0, 7);
    else { const n = 4 + Math.floor(r() * 3), a0 = r() * 6; for (let k = 0; k < n; k++) { const a = a0 + k * 6.283 / n + r() * 0.5, q = s * (0.7 + r() * 0.5); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); }
    g.fill(); g.strokeStyle = 'rgba(30,24,30,.45)'; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.arc(x - s * 0.3, y - s * 0.3, s * 0.3, 0, 7); g.fill();
  }
  return tx(c, true);
}
function drawGround() {   // dry earth + patchy grass (1 tile = 8 m)
  const [c, g] = cv(512, 512), r = rnd(5); g.fillStyle = '#9cae5a'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(${r() > 0.7 ? '160,130,80' : '110,150,70'},${0.07 + r() * 0.08})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 60, 10 + r() * 30, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(70,110,50,.5)'; g.lineWidth = 2; for (let i = 0; i < 500; i++) { const x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - 6 - r() * 6); g.stroke(); }
  return tx(c, true);
}
function drawField(col: string, row: string) {   // crop rows (mustard / wheat)
  const [c, g] = cv(256, 256), r = rnd(9); g.fillStyle = col; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) { g.fillStyle = row; g.fillRect(0, y, 256, 5); }
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(255,255,220,${0.2 + r() * 0.3})`; g.beginPath(); g.arc(r() * 256, r() * 256, 1.5 + r() * 2.5, 0, 7); g.fill(); }
  return tx(c, true);
}
function drawConcrete() { const [c, g] = cv(128, 128), r = rnd(3); g.fillStyle = '#c9c4bb'; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '90,86,80' : '240,236,228'},${0.2 + r() * 0.3})`; g.fillRect(r() * 128, r() * 128, 2, 2); } return tx(c, true); }
function drawStationBoard() {   // Indian halt board: yellow, black letters, Hindi on top + English below
  const [c, g] = cv(1024, 384); g.fillStyle = '#f6d23a'; g.fillRect(0, 0, 1024, 384); g.lineWidth = 16; g.strokeStyle = INK; g.strokeRect(8, 8, 1008, 368);
  txt(g, 'पत्थरपुर', 512, 150, 150, '#1a1a1a', DEVA); txt(g, 'PATTHARPUR', 512, 300, 74, '#1a1a1a'); return tx(c);
}
function drawLabel(t: string, bg: string, fg: string, w = 768, h = 256) {
  const [c, g] = cv(w, h); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.lineWidth = 12; g.strokeStyle = INK; g.strokeRect(6, 6, w - 12, h - 12);
  let px = h * 0.55; g.font = `900 ${px}px ${DEVA}`; while (g.measureText(t).width > w * 0.86) { px -= 4; g.font = `900 ${px}px ${DEVA}`; }
  txt(g, t, w / 2, h / 2 + 6, px, fg, DEVA); return tx(c);
}
/** rail thermometer: scale 0-70, red column to `temp`, big reading below */
function paintThermo(g: CanvasRenderingContext2D, temp: number) {
  g.clearRect(0, 0, 256, 768); g.fillStyle = '#f4ead6'; g.beginPath(); g.roundRect(8, 8, 240, 752, 40); g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  const y0 = 560, y1 = 80, yy = (v: number) => y0 - (y0 - y1) * v / 70;
  for (let v = 0; v <= 70; v += 10) { g.fillStyle = INK; g.fillRect(150, yy(v) - 3, 40, 6); txt(g, String(v), 214, yy(v), 26, INK); }
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(96, y1 - 20, 40, y0 - y1 + 40, 20); g.fill(); g.lineWidth = 8; g.stroke();
  const hot = temp >= 45 ? '#e0321e' : '#c8432a'; g.fillStyle = hot; g.fillRect(104, yy(temp), 24, y0 - yy(temp) + 10);
  g.beginPath(); g.arc(116, y0 + 40, 44, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  txt(g, `${Math.round(temp)}°C`, 128, 690, 64, temp >= 45 ? '#c8231a' : INK);
}
function drawTrainSide(kind: 'loco' | 'coach', body: string, band: string, w = 1024, h = 160) {
  const [c, g] = cv(w, h), r = rnd(kind === 'loco' ? 4 : 6); g.fillStyle = body; g.fillRect(0, 0, w, h);
  g.fillStyle = band; g.fillRect(0, h * 0.62, w, h * 0.12);
  if (kind === 'coach') {
    for (let i = 0; i < 12; i++) { const x = 70 + i * 74; g.fillStyle = '#2a3348'; g.fillRect(x, 26, 48, 50); g.fillStyle = 'rgba(200,230,255,.35)'; g.fillRect(x + 4, 30, 18, 20);
      g.strokeStyle = '#d9dde4'; g.lineWidth = 3; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(x, 26 + k * 12.5); g.lineTo(x + 48, 26 + k * 12.5); g.stroke(); } g.lineWidth = 4; g.strokeStyle = INK; g.strokeRect(x, 26, 48, 50); }
    for (const x of [14, w - 50]) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, 12, 36, h - 30); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(x, 12, 36, h - 30); }
    txt(g, 'GS 06' + Math.floor(r() * 90 + 10), w / 2, h * 0.86, 20, '#f4ead6');
  } else {
    g.fillStyle = '#f4ead6'; g.fillRect(0, h * 0.18, w, h * 0.1);
    for (let i = 0; i < 7; i++) { const x = 230 + i * 92; g.strokeStyle = 'rgba(30,20,30,.5)'; g.lineWidth = 4; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(x, 48 + k * 9); g.lineTo(x + 60, 48 + k * 9); g.stroke(); } }
    for (const x of [20, w - 120]) { g.fillStyle = '#2a3348'; g.fillRect(x, 20, 90, 50); g.lineWidth = 5; g.strokeStyle = INK; g.strokeRect(x, 20, 90, 50); }
    txt(g, 'WDG 06120', w / 2, h * 0.86, 22, '#f4ead6');
  }
  g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(0, 0, w, h); return tx(c);
}
function drawLocoFront() { const [c, g] = cv(256, 256); g.fillStyle = '#c8432a'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#f4ead6'; g.fillRect(0, 150, 256, 26); for (const x of [26, 138]) { g.fillStyle = '#2a3348'; g.fillRect(x, 30, 92, 70); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(x, 30, 92, 70); g.fillStyle = 'rgba(200,230,255,.4)'; g.fillRect(x + 8, 36, 30, 24); }
  g.fillStyle = '#f2b234'; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(20 + k * 40, 256); g.lineTo(40 + k * 40, 196); g.lineTo(56 + k * 40, 196); g.lineTo(36 + k * 40, 256); g.fill(); }
  g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(0, 0, 256, 256); return tx(c); }
function drawGlow() { const [c, g] = cv(128, 128), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return tx(c); }
function drawSunDisc() { const [c, g] = cv(256, 256); const gr = g.createRadialGradient(128, 128, 50, 128, 128, 128); gr.addColorStop(0, '#fffbe0'); gr.addColorStop(0.6, '#ffe07a'); gr.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.beginPath(); g.arc(128, 128, 70, 0, 7); g.fillStyle = '#fff6c4'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#f0a030'; g.stroke(); return tx(c); }
function drawSky(stops: [number, string][], clouds: string | null, seed = 77) {
  const [c, g] = cv(1024, 512), r = rnd(seed), gr = g.createLinearGradient(0, 0, 0, 512);
  for (const [k, col] of stops) gr.addColorStop(k, col); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  if (clouds) for (let i = 0; i < 12; i++) { const x = r() * 1024, y = 120 + r() * 110; g.fillStyle = clouds; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + k * 24, y - (k % 2) * 9, 36 + r() * 22, 13 + r() * 7, 0, 0, 7); g.fill(); } }
  return tx(c);
}
function drawHand(col: string) {   // flat cartoon glove, fingers toward canvas bottom (rotated in the scene)
  const [c, g] = cv(256, 384); g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = INK; g.fillStyle = col;
  g.beginPath(); g.roundRect(78, 0, 100, 150, 20); g.fill(); g.stroke(); g.beginPath(); g.ellipse(128, 210, 78, 74, 0, 0, 7); g.fill(); g.stroke();
  for (const [x, y, w, h] of [[78, 270, 28, 80], [112, 282, 28, 92], [146, 276, 28, 84]] as const) { g.beginPath(); g.roundRect(x, y, w, h, 14); g.fill(); g.stroke(); }
  g.beginPath(); g.ellipse(196, 236, 22, 44, -0.5, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.fillRect(84, 110, 88, 8); return tx(c); }
function drawFlag() { const [c, g] = cv(128, 96); g.fillStyle = '#d8281a'; g.beginPath(); g.moveTo(0, 6); g.quadraticCurveTo(64, -6, 128, 10); g.lineTo(124, 84); g.quadraticCurveTo(60, 98, 0, 86); g.closePath(); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); return tx(c); }
function drawTape() { const [c, g] = cv(512, 64); g.fillStyle = '#f2c230'; g.fillRect(0, 0, 512, 64);
  for (let i = 0; i <= 50; i++) { const x = 6 + i * 10; g.fillStyle = INK; g.fillRect(x, 0, 2, i % 5 === 0 ? 30 : 16); if (i % 10 === 0) txt(g, String(i), x + 2, 46, 20, INK); }
  g.lineWidth = 4; g.strokeStyle = INK; g.strokeRect(0, 0, 512, 64); return tx(c); }
function drawCounter(a: string, b: string, hot: boolean) { const [c, g] = cv(768, 384); g.fillStyle = '#1f2a36'; g.beginPath(); g.roundRect(6, 6, 756, 372, 36); g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  txt(g, a, 384, 130, 120, hot ? '#ff7a50' : '#ffd36a', DEVA); txt(g, b, 384, 280, 104, '#f4ead6', DEVA); return tx(c); }

// ---------------- materials (built once) ----------------
export type RM = ReturnType<typeof makeMats>;
export function makeMats() {
  const rep = (t: THREE.Texture, x: number, y: number) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };
  const T = (o: THREE.MeshToonMaterialParameters, gloss = 0) => lookToon(o, gloss);
  const basic = (o: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial(o);
  const add = (map: THREE.Texture, col: string, op = 1) => new THREE.MeshBasicMaterial({map, color: col, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, fog: false});
  const glow = drawGlow();
  const [tc, tg] = cv(256, 768); paintThermo(tg, 30); const thermoTex = tx(tc);
  return {
    ground: T({map: rep(drawGround(), 1, 1), color: '#ffffff'}),
    mustard: T({map: rep(drawField('#e8c22a', '#c79e1c'), 1, 1), color: '#ffffff'}), wheat: T({map: rep(drawField('#7fae4a', '#5f8e3a'), 1, 1), color: '#ffffff'}),
    sharpBed: T({map: drawBallast(false), color: '#ffffff'}), roundBed: T({map: drawBallast(true), color: '#ffffff'}),
    stone: T({color: '#ffffff'}), pebble: T({color: '#ffffff'}, 0.3), marble: T({color: '#ffffff'}, 0.8),
    sleeper: T({map: rep(drawConcrete(), 1, 1), color: '#ffffff'}), rail: T({color: '#6f6a74'}, 0.7), railHead: T({color: '#c4c6cc'}, 0.9),
    wood: T({map: rep(drawWood('#8a5a32', {planks: 6, seed: 3}), 1, 1), color: '#ffffff'}), woodDark: T({color: '#5a3a26'}),
    brick: T({map: rep(drawBrick('#c86a48', '#8a4a32'), 1, 1), color: '#ffffff'}), tin: T({color: '#8a9aa6'}, 0.5), mast: T({color: '#7d8590'}, 0.4), wire: T({color: '#2b2a33'}),
    trunk: T({color: '#6b4a30'}), leaf: [T({color: '#4f8f3a'}), T({color: '#3f7a34'}), T({color: '#6aa04a'})], hill: [T({color: '#7fa0a8'}), T({color: '#90acb0'})],
    red: T({color: '#c8432a'}), dark: T({color: '#2b2a33'}), white: T({color: '#f4ead6'}), yellow: T({color: '#f2b234'}), iron: T({color: '#3a3644'}, 0.6),
    col: (c: string) => T({color: c}),
    station: T({map: drawStationBoard(), color: '#ffffff'}),
    thermo: T({map: thermoTex, color: '#ffffff', transparent: true, alphaTest: 0.5}), thermoCanvas: tg, thermoTex, thermoVal: {v: 30},
    labRound: T({map: drawLabel('गोल कंकड़', '#c8432a', '#fbf3e0'), color: '#ffffff'}), labSharp: T({map: drawLabel('नुकीले पत्थर', '#2f6f73', '#fbf3e0'), color: '#ffffff'}),
    km: T({map: drawLabel('← 1 किलोमीटर पटरी', '#f4ead6', '#241726', 1024, 192), color: '#ffffff'}),
    cnt0: basic({map: drawCounter('20°C', '', false)}), cnt1: basic({map: drawCounter('30°C', '', true)}), cnt2: basic({map: drawCounter('+10°C', '+12 सेमी', true)}),
    tape: T({map: drawTape(), color: '#ffffff'}),
    locoSide: T({map: drawTrainSide('loco', '#c8432a', '#f2b234'), color: '#ffffff'}), coachSide: T({map: drawTrainSide('coach', '#2a5f9a', '#f2e3c0'), color: '#ffffff'}),
    locoFront: T({map: drawLocoFront(), color: '#ffffff'}), locoBody: T({color: '#c8432a'}), coachBody: T({color: '#2a5f9a'}), roof: T({color: '#7d8590'}, 0.4),
    lampHead: basic({color: '#fff4c8'}), sigRed: basic({color: '#ff4a32'}), sigGreen: basic({color: '#46e07a'}), sigOff: T({color: '#2b2a33'}),
    hand: basic({map: drawHand('#f8f6f0'), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide}),
    flag: basic({map: drawFlag(), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide}),
    sunDisc: basic({map: drawSunDisc(), transparent: true, fog: false, depthWrite: false}),
    glow: add(glow, '#ffd890', 0.9), spark: add(glow, '#ffb050', 1), heat: add(glow, '#ffe0a0', 0.12), mist: new THREE.MeshBasicMaterial({map: glow, color: '#eef4f8', transparent: true, opacity: 0.8, depthWrite: false, fog: false}),
    skyDay: basic({map: drawSky([[0, '#2c6cc8'], [0.28, '#4f8fda'], [0.44, '#8ec0ea'], [0.5, '#bfe0f5'], [0.6, '#a9c9a0'], [1, '#6a8a5a']], 'rgba(255,255,255,.95)'), side: THREE.BackSide, fog: false, depthWrite: false}),
    skyHot: basic({map: drawSky([[0, '#3a74c4'], [0.3, '#6aa2d8'], [0.45, '#c9d8d8'], [0.5, '#f2e2b0'], [0.6, '#c0b080'], [1, '#7a7050']], null, 5), side: THREE.BackSide, fog: false, depthWrite: false}),
    skyWinter: basic({map: drawSky([[0, '#8aa4c0'], [0.3, '#aebfd0'], [0.46, '#d4dde4'], [0.5, '#e4e8ea'], [0.6, '#b8c4b8'], [1, '#8a9a8a']], 'rgba(240,244,248,.7)', 9), side: THREE.BackSide, fog: false, depthWrite: false}),
    skyGold: basic({map: drawSky([[0, '#3f52b0'], [0.24, '#7a74c0'], [0.38, '#d08aa4'], [0.46, '#f6a070'], [0.5, '#ffc884'], [0.6, '#b08a68'], [1, '#5a5a4a']], 'rgba(255,214,186,.85)'), side: THREE.BackSide, fog: false, depthWrite: false}),
  };
}

// ---------------- geometry helpers ----------------
type MeshOpts = {cast?: boolean; recv?: boolean};
type P3 = [number, number, number];
const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, p: P3, r: P3 = [0, 0, 0], s: P3 = [1, 1, 1], o: MeshOpts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); m.scale.set(...s); m.castShadow = o.cast ?? true; m.receiveShadow = o.recv ?? true; return m; };
const box = (w: number, h: number, d: number, mat: THREE.Material, p: P3, r: P3 = [0, 0, 0], o: MeshOpts = {}) => mesh(new THREE.BoxGeometry(w, h, d), mat, p, r, [1, 1, 1], o);
const cyl = (rt: number, rb: number, h: number, mat: THREE.Material, p: P3, seg = 14, r: P3 = [0, 0, 0]) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat, p, r);
const plane = (w: number, h: number, mat: THREE.Material, p: P3, r: P3 = [0, 0, 0], o: MeshOpts = {cast: false}) => mesh(new THREE.PlaneGeometry(w, h), mat, p, r, [1, 1, 1], o);
/** ballast bed between x0..x1: flat crest + two slopes, uv in 2 m tiles */
function bedGeo(x0: number, x1: number) {
  const zs = [-TOE, -CREST, CREST, TOE], ys = [0.002, BED, BED, 0.002], pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let k = 0; k < 4; k++) for (const x of [x0, x1]) { pos.push(x, ys[k], zs[k]); uv.push(x / 2, zs[k] / 2 + (k > 0 ? 0.1 * k : 0)); }
  for (let k = 0; k < 3; k++) { const a = k * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const stoneGeo = (() => { let g: THREE.BufferGeometry | null = null; return () => { if (g) return g;   // jittered dodecahedron: a sharp crushed-stone chip
  const q = new THREE.DodecahedronGeometry(1, 0), r = rnd(13), pos = q.attributes.position as THREE.BufferAttribute, seen = new Map<string, number>();
  for (let i = 0; i < pos.count; i++) { const k = `${pos.getX(i).toFixed(3)},${pos.getY(i).toFixed(3)},${pos.getZ(i).toFixed(3)}`; if (!seen.has(k)) seen.set(k, 0.72 + r() * 0.5); const f = seen.get(k)!; pos.setXYZ(i, pos.getX(i) * f, pos.getY(i) * f * 0.8, pos.getZ(i) * f); }
  q.computeVertexNormals(); return (g = q); }; })();
const pebbleGeo = (() => { let g: THREE.BufferGeometry | null = null; return () => g ?? (g = new THREE.SphereGeometry(1, 12, 9).scale(1, 0.72, 0.9)); })();
const SHARP_COLS = ['#b8b8c0', '#a2a3ab', '#c8c8ce', '#93949b', '#bdbcc2', '#aaa6a0'].map((c) => new THREE.Color(c));
const ROUND_COLS = ['#c9a77a', '#b48a5c', '#d8bc90', '#a8805a', '#e2cca4', '#9c7a58'].map((c) => new THREE.Color(c));
type Stone = {x: number; y: number; z: number; s: number; ry: number; rx: number; c: number};
/** scatter stones on the bed crest + shoulders of x0..x1, skipping sleeper footprints (stones sit in the cribs) */
function scatter(x0: number, x1: number, seed: number, n: number, size: number): Stone[] {
  const r = rnd(seed), out: Stone[] = [];
  while (out.length < n) {
    const x = x0 + r() * (x1 - x0), z = (r() * 2 - 1) * (TOE - 0.1), az = Math.abs(z);
    const xs = Math.round(x / PITCH) * PITCH; if (az < SLEEPER_L / 2 + 0.05 && Math.abs(x - xs) < SLEEPER_W / 2 + 0.05) continue;
    const yb = az < CREST ? BED : BED * (TOE - az) / (TOE - CREST), s = size * (0.7 + r() * 0.6);
    out.push({x, y: yb + s * 0.35 + (az < SLEEPER_L / 2 ? 0.02 : 0), z, s, ry: r() * 6.28, rx: r() * 0.6, c: Math.floor(r() * 6)});
  }
  return out;
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
const setI = (im: THREE.InstancedMesh, i: number, x: number, y: number, z: number, rx: number, ry: number, rz: number, sx: number, sy: number, sz: number) => {
  _e.set(rx, ry, rz); _q.setFromEuler(_e); _p.set(x, y, z); _s.set(sx, sy, sz); _m.compose(_p, _q, _s); im.setMatrixAt(i, _m); };
const inst = (geo: THREE.BufferGeometry, mat: THREE.Material, n: number) => { const im = new THREE.InstancedMesh(geo, mat, n); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; return im; };

// ---------------- static world ----------------
function tree(G: THREE.Group, M: RM, x: number, z: number, s: number, seed: number) {
  const r = rnd(seed); G.add(cyl(0.18 * s, 0.26 * s, 2.6 * s, M.trunk, [x, 1.3 * s, z], 8));
  for (let k = 0; k < 3; k++) G.add(mesh(new THREE.IcosahedronGeometry(1, 1), M.leaf[Math.floor(r() * 3)], [x + (r() - 0.5) * 1.6 * s, (2.8 + r() * 1.2) * s, z + (r() - 0.5) * 1.6 * s], [0, r() * 6, 0], [1.6 * s, 1.2 * s, 1.6 * s]));
}
function buildStatic(M: RM): THREE.Group {
  const G = new THREE.Group(), r = rnd(3);
  { const g = new THREE.PlaneGeometry(900, 900); const m = mesh(g, M.ground, [0, 0, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], {cast: false}); (M.ground.map as THREE.Texture).repeat.set(110, 110); G.add(m); }
  // fields both sides of the line
  for (const [x, z, w, d, mat] of [[-60, 40, 140, 50, M.mustard], [90, 34, 120, 40, M.wheat], [-20, -40, 120, 40, M.wheat], [120, -46, 140, 52, M.mustard], [-170, 30, 120, 40, M.wheat]] as const) {
    const m = plane(w, d, mat, [x, 0.01, z], [-Math.PI / 2, 0, 0], {cast: false, recv: true}); (mat.map as THREE.Texture).repeat.set(w / 10, d / 10); G.add(m); }
  // ballast bed: sharp everywhere except the contractor's pebble stretch
  for (const [a, b] of [[TRACK_X0, PEB0], [PEB1, TRACK_X1]]) G.add(mesh(bedGeo(a, b), M.sharpBed, [0, 0, 0], [0, 0, 0], [1, 1, 1], {cast: false}));
  G.add(mesh(bedGeo(PEB0, PEB1), M.roundBed, [0, 0, 0], [0, 0, 0], [1, 1, 1], {cast: false}));
  // static sleepers + rails (the pebble stretch is dynamic)
  const xs: number[] = []; for (let x = TRACK_X0; x < TRACK_X1; x += PITCH) if (x < PEB0 - 0.01 || x >= PEB1) xs.push(x);
  const sl = inst(new THREE.BoxGeometry(SLEEPER_W, SLEEPER_H, SLEEPER_L), M.sleeper, xs.length); xs.forEach((x, i) => setI(sl, i, x, SLEEPER_TOP - SLEEPER_H / 2, 0, 0, 0, 0, 1, 1, 1)); G.add(sl);
  for (const [a, b] of [[TRACK_X0, PEB0], [PEB1, TRACK_X1]]) for (const s of [-1, 1]) {
    G.add(box(b - a, RAIL_H * 0.75, 0.05, M.rail, [(a + b) / 2, SLEEPER_TOP + RAIL_H * 0.375, s * RAIL_Z], [0, 0, 0], {cast: true}));
    G.add(box(b - a, RAIL_H * 0.3, 0.085, M.railHead, [(a + b) / 2, SLEEPER_TOP + RAIL_H * 0.85, s * RAIL_Z]));
    G.add(box(b - a, 0.03, 0.15, M.rail, [(a + b) / 2, SLEEPER_TOP + 0.015, s * RAIL_Z]));
  }
  // overhead line masts + wires (electrified line), every 45 m on the -z side
  for (let x = -310; x < 320; x += 45) { const mx = x + 5; if (Math.abs(mx - 23) < 8) continue;
    G.add(box(0.28, 7.2, 0.28, M.mast, [mx, 3.6, -3.4])); G.add(box(0.12, 0.12, 3.9, M.mast, [mx, 6.3, -1.55])); G.add(box(0.08, 0.5, 0.08, M.mast, [mx, 6.0, 0]));
    G.add(cyl(0.3, 0.4, 0.3, M.col('#8a8a8a'), [mx, 0.15, -3.4], 8)); }
  G.add(box(640, 0.03, 0.03, M.wire, [0, 5.75, 0], [0, 0, 0], {cast: false})); G.add(box(640, 0.025, 0.025, M.wire, [0, 6.55, 0], [0, 0, 0], {cast: false}));
  // the halt: shelter, bench, yellow station board (double sided)
  { const {x, z} = HALT; for (const [dx, dz] of [[-2.2, -1], [2.2, -1], [-2.2, 1], [2.2, 1]]) G.add(box(0.14, 2.6, 0.14, M.iron, [x + dx, 1.3, z - 1.6 + dz]));
    G.add(box(5.2, 0.12, 2.8, M.tin, [x, 2.66, z - 1.6], [0.08, 0, 0])); G.add(box(2.4, 0.08, 0.5, M.wood, [x, 0.5, z - 2.2])); for (const dx of [-1, 1]) G.add(box(0.08, 0.5, 0.4, M.iron, [x + dx, 0.25, z - 2.2]));
    for (const dx of [-1.3, 1.3]) G.add(box(0.12, 2.6, 0.12, M.iron, [x + 6 + dx, 1.3, z + 1.2]));
    G.add(box(3.2, 1.2, 0.06, M.station, [x + 6, 2.2, z + 1.2])); G.add(plane(3.2, 1.2, M.station, [x + 6, 2.2, z + 1.165], [0, Math.PI, 0])); }
  // gangman hut across the line (background of the -z cameras), water tank
  { G.add(box(4, 2.6, 3, M.brick, [16, 1.3, 7.5])); G.add(box(4.6, 0.12, 3.6, M.tin, [16, 2.7, 7.5], [0.1, 0, 0])); G.add(box(0.9, 1.9, 0.08, M.woodDark, [16.6, 0.95, 5.98]));
    G.add(cyl(1.4, 1.4, 1.8, M.col('#3d4a66'), [-6, 7.5, 12], 16)); for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) G.add(box(0.15, 6.6, 0.15, M.iron, [-6 + dx, 3.3, 12 + dz])); }
  // signal near the kink (colour light): head turns red when the track is bent
  G.add(box(0.2, 4.2, 0.2, M.iron, [52, 2.1, 2.6])); G.add(box(0.5, 1.1, 0.4, M.dark, [52, 4.6, 2.6]));
  // trees + far hills
  for (let i = 0; i < 70; i++) { const x = -280 + r() * 560, side = r() > 0.5 ? 1 : -1, z = side * (9 + r() * 70); if (Math.abs(x - HALT.x) < 8 && z < 0 && z > -14) continue; tree(G, M, x, z, 0.8 + r() * 0.8, 100 + i); }
  for (let i = 0; i < 14; i++) G.add(mesh(new THREE.SphereGeometry(1, 16, 8), M.hill[i % 2], [-320 + i * 50, -6, (i % 2 ? 1 : -1) * (210 + (i % 3) * 25)], [0, 0, 0], [46, 26 + (i % 3) * 8, 14], {cast: false, recv: false}));
  // rail thermometer on a post (the face is updated per frame)
  G.add(box(0.1, 1.6, 0.1, M.iron, [THERMO[0], 0.8, THERMO[2] - 0.05]));
  // GROW explainer: wooden blocks under a long rail lying beside the line (the rail itself is dynamic)
  for (let k = 0; k < 14; k++) G.add(box(0.3, 0.3, 0.5, M.wood, [GROW.x - 0.6 - k * 3, 0.15, GROW.z]));
  G.add(box(0.5, 0.7, 0.8, M.brick, [GROW.x - 41.5, 0.35, GROW.z]));
  G.add(box(4, 0.75, 0.05, M.km, [GROW.x - 4.6, 0.95, GROW.z + 0.32], [0, 0, 0], {cast: false}));
  G.add(box(0.1, 1.9, 0.1, M.iron, [GROW.x + 0.25, 0.95, GROW.z - 0.4]));
  // LAB bench
  { const {x, z, y} = LAB; G.add(box(4.4, 0.08, 1.2, M.wood, [x, y - 0.04, z])); for (const [dx, dz] of [[-2, -0.5], [2, -0.5], [-2, 0.5], [2, 0.5]]) G.add(box(0.1, y - 0.08, 0.1, M.woodDark, [x + dx, (y - 0.08) / 2, z + dz]));
    for (const s of [-1, 1]) { const cx = x + s * TRAY_DX;   // cut-away tray: back + ends + floor (front open)
      G.add(box(TRAY_W + 0.08, TRAY_H, 0.04, M.col('#3a5a6a'), [cx, y + TRAY_H / 2, z - TRAY_D / 2 - 0.02]));
      for (const e of [-1, 1]) G.add(box(0.04, TRAY_H, TRAY_D + 0.04, M.col('#3a5a6a'), [cx + e * (TRAY_W / 2 + 0.02), y + TRAY_H / 2, z]));
      G.add(box(TRAY_W, 0.03, TRAY_D, M.col('#2b3a44'), [cx, y + 0.015, z]));
      G.add(box(1.5, 0.5, 0.05, s < 0 ? M.labRound : M.labSharp, [cx, y + TRAY_H + 0.45, z - TRAY_D / 2 - 0.08], [0, 0, 0], {cast: false}));
      G.add(box(0.06, 0.4, 0.06, M.iron, [cx, y + TRAY_H + 0.1, z - TRAY_D / 2 - 0.1])); } }
  return G;
}

// ---------------- the train ----------------
function buildTrain(M: RM): THREE.Group {
  const G = new THREE.Group(), y0 = SLEEPER_TOP + RAIL_H, W = 3.05, H = 2.95, yb = y0 + 1.0;
  const car = (x0: number, L: number, body: THREE.Material, side: THREE.Material, loco: boolean) => {
    const cx = x0 - L / 2; G.add(box(L, H, W, body, [cx, yb + H / 2, 0]));
    for (const s of [-1, 1]) G.add(plane(L - 0.2, H * 0.92, side, [cx, yb + H / 2, s * (W / 2 + 0.005)], [0, s > 0 ? 0 : Math.PI, 0]));
    if (loco) G.add(box(L, 0.28, W - 0.2, M.roof, [cx, yb + H + 0.14, 0])); else G.add(mesh(new THREE.CylinderGeometry(W / 2, W / 2, L, 16, 1, false, 0, Math.PI), M.roof, [cx, yb + H - 0.05, 0], [0, 0, Math.PI / 2], [1, 1, 0.28]));
    G.add(box(L - 0.6, 0.35, W - 0.5, M.dark, [cx, yb - 0.18, 0]));
    for (const bx of [x0 - 2.6, x0 - L + 2.6]) { G.add(box(2.6, 0.55, W - 0.7, M.iron, [bx, y0 + 0.45, 0]));
      for (const wx of [-0.75, 0.75]) for (const s of [-1, 1]) G.add(cyl(0.46, 0.46, 0.12, M.dark, [bx + wx, y0 + 0.45, s * RAIL_Z], 16, [Math.PI / 2, 0, 0])); }
  };
  car(0, LOCO_L, M.locoBody, M.locoSide, true);
  G.add(plane(W - 0.1, H - 0.1, M.locoFront, [0.01, yb + H / 2, 0], [0, Math.PI / 2, 0]));
  const hl = box(0.5, 0.3, 0.5, M.lampHead, [0.15, yb + H - 0.3, 0], [0, 0, 0], {cast: false}); hl.name = 'headlight'; G.add(hl);
  for (const s of [-1, 1]) G.add(box(0.12, 0.25, 0.3, M.lampHead, [0.08, yb + 0.35, s * 1.1], [0, 0, 0], {cast: false}));
  G.add(box(0.3, 0.8, 2.6, M.yellow, [0.2, yb - 0.1, 0]));   // cow-catcher
  let x = -LOCO_L; for (let i = 0; i < N_COACH; i++) { G.add(box(GAPS, H * 0.8, W * 0.7, M.dark, [x - GAPS / 2, yb + H * 0.45, 0])); x -= GAPS; car(x, COACH_L, M.coachBody, M.coachSide, false); x -= COACH_L; }
  return G;
}

// ---------------- the set component ----------------
export type RailProps = {M: RM; f: number; cam: THREE.Vector3; people: PersonP[]; tod: string};
export const Rail: React.FC<RailProps> = ({M, f, cam, people, tod}) => {
  const t = f / 30, shot = shotOf(t), A = kinkAt(t);
  const S = useMemo(() => buildStatic(M), [M]), train = useMemo(() => buildTrain(M), [M]);
  const face = (p: number[]) => Math.atan2(cam.x - p[0], cam.z - p[2]);
  // ---- dynamic track: the pebble stretch (sleepers, rails, pebbles move with the kink) ----
  const D = useMemo(() => {
    const xs: number[] = []; for (let x = PEB0; x < PEB1 - 0.01; x += PITCH) xs.push(x);
    const sl = inst(new THREE.BoxGeometry(SLEEPER_W, SLEEPER_H, SLEEPER_L), M.sleeper, xs.length);
    const SEG = 0.5, segs: number[] = []; for (let x = PEB0 + SEG / 2; x < PEB1; x += SEG) segs.push(x);
    const web = inst(new THREE.BoxGeometry(SEG * 1.02, RAIL_H * 0.75, 0.05), M.rail, segs.length * 2), head = inst(new THREE.BoxGeometry(SEG * 1.02, RAIL_H * 0.3, 0.085), M.railHead, segs.length * 2);
    const peb = scatter(PEB0, PEB1, 41, 5200, 0.075), pm = inst(pebbleGeo(), M.pebble, peb.length);
    peb.forEach((s, i) => pm.setColorAt(i, ROUND_COLS[s.c]));
    const sh = scatter(-16, PEB0 - 0.2, 42, 2600, 0.1).concat(scatter(-74, -40, 43, 2000, 0.08)), smm = inst(stoneGeo(), M.stone, sh.length);
    sh.forEach((s, i) => { setI(smm, i, s.x, s.y, s.z, s.rx, s.ry, 0, s.s, s.s, s.s); smm.setColorAt(i, SHARP_COLS[s.c]); });
    // contractor's heap of river pebbles
    const hr = rnd(77), heap: Stone[] = []; for (let i = 0; i < 520; i++) { const a = hr() * 6.28, d = Math.sqrt(hr()) * 1.5, h = 0.9 * (1 - d / 1.5); heap.push({x: HEAP[0] + Math.cos(a) * d, y: hr() * h + 0.06, z: HEAP[2] + Math.sin(a) * d * 0.8, s: 0.07 + hr() * 0.05, ry: hr() * 6, rx: hr(), c: Math.floor(hr() * 6)}); }
    const hm = inst(pebbleGeo(), M.pebble, heap.length); heap.forEach((s, i) => { setI(hm, i, s.x, s.y, s.z, s.rx, s.ry, 0, s.s, s.s, s.s); hm.setColorAt(i, ROUND_COLS[s.c]); });
    return {xs, sl, segs, SEG, web, head, peb, pm, smm, hm, lastA: -1};
  }, [M]);
  if (D.lastA !== A) {
    D.lastA = A;
    D.xs.forEach((x, i) => setI(D.sl, i, x, SLEEPER_TOP - SLEEPER_H / 2, kinkDz(x, A), 0, -Math.atan(kinkSlope(x, A)), 0, 1, 1, 1)); D.sl.instanceMatrix.needsUpdate = true;
    D.segs.forEach((x, i) => { const dz = kinkDz(x, A), a = -Math.atan(kinkSlope(x, A));
      for (const [k, s] of [[0, -1], [1, 1]] as const) { const z = dz + s * RAIL_Z; setI(D.web, i * 2 + k, x, SLEEPER_TOP + RAIL_H * 0.375, z, 0, a, 0, 1, 1, 1); setI(D.head, i * 2 + k, x, SLEEPER_TOP + RAIL_H * 0.85, z, 0, a, 0, 1, 1, 1); } });
    D.web.instanceMatrix.needsUpdate = true; D.head.instanceMatrix.needsUpdate = true;
    D.peb.forEach((s, i) => { const dz = kinkDz(s.x, A) * (Math.abs(s.z) < SLEEPER_L / 2 + 0.3 ? 1 : 0.5); setI(D.pm, i, s.x, s.y + (A > 0 ? Math.abs(dz) * 0.05 : 0), s.z + dz, s.rx, s.ry, 0, s.s, s.s, s.s); });
    D.pm.instanceMatrix.needsUpdate = true;
  }
  // ---- thermometer face ----
  const temp = tempAt(t); if (Math.round(temp) !== M.thermoVal.v) { M.thermoVal.v = Math.round(temp); paintThermo(M.thermoCanvas, temp); M.thermoTex.needsUpdate = true; }
  // ---- the train ----
  const tr = trainAt(t);
  const head = train.getObjectByName('headlight') as THREE.Mesh;
  // ---- red flag in Ramu's hand ----
  const ramu = people.find((p) => p.who === 'man');
  const flagP = ramu && ['flag'].includes(shot) ? charPts(ramu, f, cam).handR : null;
  // ---- GROW explainer: rail end slides 12 cm on "बारह" ----
  const tGrow = TW('grow', 'बारह'), ext = shot === 'grow' ? 0.12 * sm((t - tGrow + 0.15) / 0.6) : 0;
  const cnt = shot !== 'grow' ? M.cnt0 : t < TW('grow', 'दस') ? M.cnt0 : t < tGrow ? M.cnt1 : M.cnt2;
  // ---- LAB: a hand pushes each sleeper sideways ----
  const pushL = shot === 'yousee' ? sm((t - (TW('yousee', 'लुढ़कते') - 0.55)) / 0.8) : 0;
  const pushR = shot === 'grip' ? sm((t - (TW('grip', 'जकड़') - 0.7)) / 0.5) : 0;
  const L = useMemo(() => {
    const mk = (round: boolean, cx: number, seed: number) => { const r = rnd(seed), out: Stone[] = [];
      for (let ly = 0; ly < 5; ly++) for (let ix = 0; ix < 17; ix++) for (let iz = 0; iz < 5; iz++) {
        const x = cx - TRAY_W / 2 + 0.06 + ix * 0.099 + (r() - 0.5) * 0.03 + (ly % 2) * 0.04, z = LAB.z - TRAY_D / 2 + 0.07 + iz * 0.104 + (r() - 0.5) * 0.03, y = LAB.y + 0.06 + ly * 0.082;
        if (ly >= 3 && Math.abs(x - cx) < 0.34) continue;   // the sleeper sits in the top layers
        if (x > cx + TRAY_W / 2 - 0.05) continue; out.push({x, y, z, s: (round ? 0.05 : 0.056) * (0.85 + r() * 0.3), ry: r() * 6, rx: r(), c: Math.floor(r() * 6)}); }
      const im = inst(round ? pebbleGeo() : stoneGeo(), round ? M.pebble : M.stone, out.length); out.forEach((s, i) => im.setColorAt(i, (round ? ROUND_COLS : SHARP_COLS)[s.c])); return {st: out, im, cx}; };
    return {l: mk(true, LAB.x - TRAY_DX, 61), r: mk(false, LAB.x + TRAY_DX, 62)};
  }, [M]);
  const dxL = 0.55 * pushL, dxR = 0.018 * pushR * (1 + 0.3 * Math.sin(t * 40) * (1 - pushR));
  L.l.st.forEach((s, i) => { const near = s.y > LAB.y + 0.16 && s.x > L.l.cx - 0.5 ? sm((s.x - (L.l.cx - 0.5)) / 0.4) : 0, mv = dxL * (0.5 + 0.9 * near) * (s.y > LAB.y + 0.16 ? 1 : 0.25);
    const xx = Math.min(L.l.cx + TRAY_W / 2 - 0.05, s.x + mv); setI(L.l.im, i, xx, s.y + (xx > s.x + 0.15 ? -0.02 : 0), s.z, s.rx, s.ry, -(xx - s.x) / s.s, s.s, s.s, s.s); });
  L.l.im.instanceMatrix.needsUpdate = true;
  L.r.st.forEach((s, i) => setI(L.r.im, i, s.x + (s.y > LAB.y + 0.2 && Math.abs(s.x - L.r.cx) < 0.5 ? dxR * 0.3 : 0), s.y, s.z, s.rx, s.ry, 0, s.s, s.s, s.s)); L.r.im.instanceMatrix.needsUpdate = true;
  const handOn = shot === 'yousee' || shot === 'grip', hcx = shot === 'yousee' ? L.l.cx + dxL : L.r.cx + dxR;
  // ---- marbles round the kid ----
  const MB = useMemo(() => { const r = rnd(88), cols = ['#e8443a', '#3a8ae8', '#f2c230', '#3ab87a', '#c05ae0', '#f4f4f4'].map((c) => new THREE.Color(c)), st: Stone[] = [];
    for (let i = 0; i < 60; i++) { const a = r() * 6.28, d = 0.1 + Math.sqrt(r()) * 0.9; st.push({x: KID[0] + Math.cos(a) * d, y: 0.05, z: KID[2] + Math.sin(a) * d * 0.7, s: 0.045, ry: a, rx: d, c: i % 6}); }
    const im = inst(new THREE.SphereGeometry(1, 12, 9), M.marble, st.length); st.forEach((s, i) => im.setColorAt(i, cols[s.c])); return {st, im}; }, [M]);
  { const roll = shot === 'qmarbles' ? sm((t - R.qmarbles) / 1.6) : 0; MB.st.forEach((s, i) => setI(MB.im, i, s.x + Math.cos(s.ry) * roll * 0.5 * (0.5 + s.rx), s.y, s.z + Math.sin(s.ry) * roll * 0.35 * (0.5 + s.rx), roll * 8, 0, roll * 6, s.s, s.s, s.s)); MB.im.instanceMatrix.needsUpdate = true; }
  // ---- sky + sun ----
  const sky = shot === 'winter' ? M.skyWinter : tod === 'golden' ? M.skyGold : ['may', 'qcity', 'bend', 'train', 'qtrain', 'flag'].includes(shot) ? M.skyHot : M.skyDay;
  const sunD = new THREE.Vector3(...SUN).normalize(), showSun = shot === 'may' || shot === 'qcity';
  const sigRed = A > 0.5;
  return (<>
    <mesh position={cam} material={sky} renderOrder={-10}><sphereGeometry args={[400, 32, 16]} /></mesh>
    {showSun && <mesh position={cam.clone().addScaledVector(sunD, 340)} rotation={[0, face([cam.x + sunD.x, 0, cam.z + sunD.z]), 0]} material={M.sunDisc} scale={70} renderOrder={-9}><planeGeometry args={[1, 1]} /></mesh>}
    <primitive object={S} />
    <primitive object={D.sl} /><primitive object={D.web} /><primitive object={D.head} /><primitive object={D.pm} /><primitive object={D.smm} /><primitive object={D.hm} />
    <primitive object={L.l.im} /><primitive object={L.r.im} /><primitive object={MB.im} />
    {/* signal head */}
    <mesh position={[52, 4.85, 2.83]} material={sigRed ? M.sigRed : M.sigOff}><sphereGeometry args={[0.13, 10, 8]} /></mesh>
    <mesh position={[52, 4.45, 2.83]} material={sigRed ? M.sigOff : M.sigGreen}><sphereGeometry args={[0.13, 10, 8]} /></mesh>
    {/* thermometer face */}
    <mesh position={[THERMO[0], 2.25, THERMO[2]]} material={M.thermo} rotation={[0, Math.PI, 0]}><planeGeometry args={[0.62, 1.86]} /></mesh>
    <mesh position={[THERMO[0], 2.25, THERMO[2] + 0.002]} material={M.thermo}><planeGeometry args={[0.62, 1.86]} /></mesh>
    {/* the train */}
    {tr && <group position={[tr.x, 0, 0]}><primitive object={train} />
      <mesh position={[0.4, SLEEPER_TOP + RAIL_H + 3.7, 0]} material={M.glow} rotation={[0, face([tr.x, 0, 0]), 0]} scale={3.2} renderOrder={5}><planeGeometry args={[1, 1]} /></mesh>
      {tr.brake > 0 && Array.from({length: 10}, (_, i) => <mesh key={i} material={M.spark} position={[-2.6 + (i % 2 ? 0.75 : -0.75) + Math.sin(i * 7 + t * 30) * 0.2, SLEEPER_TOP + RAIL_H + 0.05 + Math.abs(Math.sin(i * 3 + t * 25)) * 0.25, (i % 4 < 2 ? -1 : 1) * RAIL_Z]} rotation={[0, face([tr.x, 0, 0]), 0]} scale={0.35 + 0.25 * tr.brake * Math.abs(Math.sin(t * 20 + i))} renderOrder={6}><planeGeometry args={[1, 1]} /></mesh>)}
    </group>}
    {head && null}
    {/* red flag */}
    {flagP && ramu && (() => { const out = new THREE.Vector3(flagP.x - ramu.p[0], 0, flagP.z - ramu.p[2]); if (out.lengthSq() < 1e-4) out.set(-1, 0, 0); out.normalize();
      const top = new THREE.Vector3(flagP.x, flagP.y, flagP.z).addScaledVector(out, 0.32).add(new THREE.Vector3(0, 0.85, 0)), mid = new THREE.Vector3(flagP.x, flagP.y, flagP.z).lerp(top, 0.5), len = top.distanceTo(new THREE.Vector3(flagP.x, flagP.y, flagP.z));
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), top.clone().sub(new THREE.Vector3(flagP.x, flagP.y, flagP.z)).normalize());
      return <group>
        <mesh material={M.woodDark} position={mid} quaternion={q}><cylinderGeometry args={[0.016, 0.016, len, 6]} /></mesh>
        <mesh material={M.flag} position={top.clone().addScaledVector(out, 0.15).add(new THREE.Vector3(0, -0.08 + 0.03 * Math.sin(t * 14), 0))} rotation={[0, face([top.x, 0, top.z]), 0.1 * Math.sin(t * 12)]} scale={[0.32, 0.22, 1]}><planeGeometry args={[1, 1]} /></mesh>
      </group>; })()}
    {/* GROW explainer: the long rail (fixed far end, free end slides), tape, counter */}
    <mesh position={[GROW.x - 21 + ext / 2, 0.38, GROW.z]} material={M.rail} castShadow receiveShadow><boxGeometry args={[42 + ext, 0.16, 0.08]} /></mesh>
    <mesh position={[GROW.x - 21 + ext / 2, 0.47, GROW.z]} material={M.railHead}><boxGeometry args={[42 + ext, 0.05, 0.1]} /></mesh>
    <mesh position={[GROW.x + 0.25, 0.32, GROW.z + 0.075]} material={M.tape}><boxGeometry args={[0.5, 0.06, 0.004]} /></mesh>
    <mesh position={[GROW.x + 0.25, 1.45, GROW.z - 0.34]} material={cnt}><planeGeometry args={[1.2, 0.6]} /></mesh>
    {/* LAB: sleepers in the trays + the pushing hand */}
    <mesh position={[L.l.cx + dxL, LAB.y + 0.42, LAB.z]} material={M.sleeper} castShadow receiveShadow><boxGeometry args={[0.62, 0.16, 0.5]} /></mesh>
    <mesh position={[L.r.cx + dxR, LAB.y + 0.42, LAB.z]} material={M.sleeper} castShadow receiveShadow><boxGeometry args={[0.62, 0.16, 0.5]} /></mesh>
    {handOn && <mesh material={M.hand} position={[hcx - 0.31 - 0.17, LAB.y + 0.5, LAB.z + TRAY_D / 2 + 0.03]} rotation={[0, 0, Math.PI / 2]} scale={0.48} renderOrder={4}><planeGeometry args={[0.56, 0.84]} /></mesh>}
    {/* heat haze over the rails in May */}
    {['may', 'qcity', 'bend'].includes(shot) && Array.from({length: 6}, (_, i) => <mesh key={i} material={M.heat} position={[KX - 22 + i * 7, 0.9 + 0.1 * Math.sin(t * 3 + i), 0]} rotation={[0, face([KX - 22 + i * 7, 0, 0]), 0]} scale={[6, 1.6 + 0.3 * Math.sin(t * 4 + i), 1]}><planeGeometry args={[1, 1]} /></mesh>)}
    {/* winter mist */}
    {shot === 'winter' && Array.from({length: 14}, (_, i) => <mesh key={i} material={M.mist} position={[-6 + i * 6 + Math.sin(t * 0.3 + i) * 1.5, 1.1 + (i % 3) * 0.7, 6 + (i % 4) * 4]} rotation={[0, face([-6 + i * 6, 0, 6]), 0]} scale={[18, 5, 1]} renderOrder={3}><planeGeometry args={[1, 1]} /></mesh>)}
  </>);
};
