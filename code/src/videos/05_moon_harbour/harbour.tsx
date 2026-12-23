// 05 moon harbour - the set: a small stone harbour town at night / dawn / day, a sandbar across the mouth, steam trawlers,
// the harbour office interior (bedsheet explainer) and a sandcastle beach vignette. Flat toon materials + ink, same style as the kits.
// All art is original. Static geometry is built once (one group); boats, water, sky, Moon, lights and FX update per frame.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon, lookColor} from '../../engine/look/look';
import {drawWood, drawBrick} from '../../engine/look/draw';
import {charPts} from '../../engine/camera/camera';
import type {PersonP} from '../../engine/chars/rig';
import {BOATS, boatAt, tide, night, QZ, BAR, BASIN_FLOOR, HEAD_Y, MOON, SUN, OFFICE, BEACH, TIDE_BOARD, POST, LAMP_POSTS, T_VANISH, T_SCRAPE, SCRAPE_P, TW, R, OLD_HW, OLD_LW, shotOf, type BoatDef} from './world';

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
const cv = (w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!]; };
const tx = (c: HTMLCanvasElement, rep = false) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const rnd = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (u: number) => { u = cl(u); return u * u * (3 - 2 * u); };
const txt = (g: CanvasRenderingContext2D, t: string, x: number, y: number, px: number, col: string, al: CanvasTextAlign = 'center') => { g.font = `900 ${px}px ${FONT}`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(t, x, y); };

// ---------------- painted textures ----------------
function drawWater() {   // calm harbour water: teal with soft darker swells and light ripple dashes (1 tile = 8 m)
  const [c, g] = cv(512, 512), r = rnd(5); g.fillStyle = '#4f9aa4'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(20,60,80,${0.06 + r() * 0.08})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 60 + r() * 120, 10 + r() * 22, 0, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(230,248,250,.55)'; g.lineCap = 'round';
  for (let i = 0; i < 150; i++) { const x = r() * 512, y = r() * 512, w = 10 + r() * 34; g.lineWidth = 2 + r() * 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 4, x + w, y); g.stroke(); }
  return tx(c, true);
}
function drawStone() { return drawBrick('#a39a8c', '#6f6658'); }
function drawRock() {   // lumpy grey-violet rock with lichen specks
  const [c, g] = cv(256, 256), r = rnd(9); g.fillStyle = '#7d7884'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '40,34,52' : '200,196,206'},${0.1 + r() * 0.15})`; g.beginPath(); g.ellipse(r() * 256, r() * 256, 6 + r() * 22, 4 + r() * 12, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(214,190,90,.35)'; g.beginPath(); g.arc(r() * 256, r() * 256, 1 + r() * 4, 0, 7); g.fill(); }
  return tx(c, true);
}
function drawSand(wet = false) {
  const [c, g] = cv(256, 256), r = rnd(wet ? 3 : 4); g.fillStyle = wet ? '#b89a6a' : '#e6cc96'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '120,90,50' : '255,246,220'},${0.12 + r() * 0.2})`; g.fillRect(r() * 256, r() * 256, 2, 2); }
  if (wet) { g.strokeStyle = 'rgba(90,70,40,.35)'; g.lineWidth = 3; for (let i = 0; i < 18; i++) { const y = r() * 256; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 256; x += 16) g.lineTo(x, y + Math.sin(x * 0.08 + i) * 4); g.stroke(); } }
  return tx(c, true);
}
function drawHouse(seed: number, wall: string, door: string) {   // one house front (4 m wide x 2 storeys): windows with frames + shutters, a door, plaster stains
  const [c, g] = cv(256, 320), r = rnd(seed); g.fillStyle = wall; g.fillRect(0, 0, 256, 320);
  for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '40,30,40' : '255,250,240'},${0.04 + r() * 0.06})`; g.beginPath(); g.ellipse(r() * 256, r() * 320, 20 + r() * 50, 10 + r() * 30, 0, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, 300, 256, 20);
  return tx(c);
}
/** atlas of window states: 0 = day glass, 1 = night lit warm, 2 = night dark */
function drawWindow(kind: 0 | 1 | 2, shutter: string) {
  const [c, g] = cv(64, 96); g.fillStyle = shutter; g.fillRect(0, 0, 64, 96);
  const gr = g.createLinearGradient(0, 10, 0, 86);
  if (kind === 0) { gr.addColorStop(0, '#8fb6dc'); gr.addColorStop(1, '#34476a'); }
  else if (kind === 1) { gr.addColorStop(0, '#ffe7a8'); gr.addColorStop(1, '#f2a450'); }
  else { gr.addColorStop(0, '#1c2238'); gr.addColorStop(1, '#0e1220'); }
  g.fillStyle = gr; g.fillRect(10, 10, 44, 76); g.fillStyle = INK; g.fillRect(30, 10, 4, 76); g.fillRect(10, 44, 44, 4);
  if (kind === 1) { g.fillStyle = 'rgba(160,60,40,.55)'; g.fillRect(10, 10, 12, 76); }
  g.lineWidth = 5; g.strokeStyle = INK; g.strokeRect(10, 10, 44, 76); g.strokeRect(1, 1, 62, 94); return tx(c);
}
function drawSignBoard(t: string, bg: string, fg: string, w = 512, h = 128) {
  const [c, g] = cv(w, h); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.lineWidth = 8; g.strokeStyle = fg; g.strokeRect(10, 10, w - 20, h - 20); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(3, 3, w - 6, h - 6);
  let px = h * 0.5; g.font = `900 ${px}px ${FONT}`; while (g.measureText(t).width > w * 0.86) { px -= 2; g.font = `900 ${px}px ${FONT}`; } txt(g, t, w / 2, h / 2 + 3, px, fg); return tx(c);
}
function drawTideBoard() {   // painted tide gauge on the quay wall: 0 at the top (quay), metres down, HIGH and LOW marks
  const [c, g] = cv(128, 640); g.fillStyle = '#f4ead6'; g.fillRect(0, 0, 128, 640);
  for (let m = 0; m < 50; m++) { const y = m * 12.8; g.fillStyle = m % 10 === 0 ? INK : '#6a5e66'; g.fillRect(0, y, m % 5 === 0 ? 70 : 40, m % 10 === 0 ? 5 : 3); }
  for (let m = 0; m <= 4; m++) txt(g, String(m), 100, m * 128 + 12, 34, INK);
  const mk = (y: number, t: string, col: string) => { g.fillStyle = col; g.fillRect(0, y - 6, 128, 12); txt(g, t, 64, y - 24, 22, col); };
  mk(-OLD_HW * 128, 'HIGH', '#c8432a'); mk(-OLD_LW * 128, 'LOW', '#2a5f9a');
  g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(0, 0, 128, 640); return tx(c);
}
function drawPost() {   // red / white stripes every 0.5 m (3.6 m post), HIGH WATER band
  const [c, g] = cv(32, 576); for (let i = 0; i < 18; i++) { g.fillStyle = i % 2 ? '#f4ead6' : '#c8432a'; g.fillRect(0, i * 32, 32, 32); }
  return tx(c);
}
function drawMoon() {   // pale cratered disc with an ink rim, alpha cut-out
  const [c, g] = cv(256, 256), r = rnd(31); g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fillStyle = '#f8f1dc'; g.fill();
  g.save(); g.clip(); for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(190,176,150,${0.35 + r() * 0.3})`; g.beginPath(); g.arc(30 + r() * 196, 30 + r() * 196, 8 + r() * 26, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(150,140,170,.25)'; g.beginPath(); g.arc(170, 150, 120, 0, 7); g.fill(); g.restore();
  g.lineWidth = 9; g.strokeStyle = '#5a4e64'; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.stroke(); return tx(c);
}
function drawSunDisc() { const [c, g] = cv(256, 256); const gr = g.createRadialGradient(128, 128, 60, 128, 128, 128); gr.addColorStop(0, '#fff4c8'); gr.addColorStop(0.75, '#ffd070'); gr.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.beginPath(); g.arc(128, 128, 84, 0, 7); g.fillStyle = '#fff2b8'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#e8963a'; g.stroke(); return tx(c); }
function drawGlow() { const [c, g] = cv(128, 128), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return tx(c); }
/** sky dome texture: vertical gradient (top = zenith, middle = horizon), optional painted stars and clouds */
function drawSky(stops: [number, string][], stars: number, clouds: string | null) {
  const [c, g] = cv(1024, 512), r = rnd(77), gr = g.createLinearGradient(0, 0, 0, 512);
  for (const [k, col] of stops) gr.addColorStop(k, col); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < stars; i++) { const y = r() * 240, a = 0.35 + r() * 0.65; g.fillStyle = `rgba(255,248,226,${a})`; const s = r() > 0.92 ? 3 : 2; g.fillRect(r() * 1024, y, s, s); }
  if (clouds) for (let i = 0; i < 14; i++) { const x = r() * 1024, y = 150 + r() * 90; g.fillStyle = clouds; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + k * 22, y - (k % 2) * 8, 34 + r() * 20, 12 + r() * 6, 0, 0, 7); g.fill(); } }
  return tx(c);
}
/** chalkboard in the office: stage 0 = MOON lifts the sea, 1 = MOON crossed out, SUN = less than half */
function drawBoard(stage: 0 | 1) {
  const [c, g] = cv(1024, 560), r = rnd(4); g.fillStyle = '#2f4a3c'; g.fillRect(0, 0, 1024, 560);
  g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 22; i++) { g.beginPath(); g.ellipse(r() * 1024, r() * 560, 60 + r() * 120, 16 + r() * 30, r() * 3, 0, 7); g.fill(); }
  const ch = (t: string, x: number, y: number, px: number, col = '#f2f0e4') => { g.globalAlpha = 0.35; txt(g, t, x + 2, y + 2, px, col); g.globalAlpha = 0.92; txt(g, t, x, y, px, col); g.globalAlpha = 1; };
  ch('TIDES', 512, 70, 64, '#ffe08a');
  // chalk sea line with a bump
  g.strokeStyle = '#cfe8ff'; g.lineWidth = 7; g.beginPath(); for (let x = 80; x <= 944; x += 8) { const u = (x - 512) / 130; g.lineTo(x, 330 - (stage ? 34 : 110) * Math.exp(-u * u)); } g.stroke();
  if (!stage) { ch('MOON', 512, 160, 54); ch('HIGH TIDE', 512, 420, 50, '#ffe08a'); }
  else { ch('MOON', 300, 160, 50); g.strokeStyle = '#e8705a'; g.lineWidth = 10; g.beginPath(); g.moveTo(200, 130); g.lineTo(400, 192); g.moveTo(200, 192); g.lineTo(400, 130); g.stroke();
    ch('SUN', 700, 160, 54, '#ffd070'); ch('LESS THAN HALF', 700, 222, 34, '#ffd070'); ch('TIDE  x 1/3', 512, 420, 54, '#ffe08a'); }
  g.lineWidth = 18; g.strokeStyle = '#7a5232'; g.strokeRect(0, 0, 1024, 560); return tx(c);
}
/** flat cartoon hand from above, pinching (white glove for the Moon, yellow for the Sun), alpha cut-out, pointing down */
function drawHand(col: string, label: string) {
  const [c, g] = cv(256, 384); g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = INK; g.fillStyle = col;
  g.beginPath(); g.roundRect(78, 0, 100, 150, 20); g.fill(); g.stroke();                       // cuff / wrist
  g.beginPath(); g.ellipse(128, 210, 78, 74, 0, 0, 7); g.fill(); g.stroke();                    // palm
  for (const [x, y, w, h] of [[78, 270, 28, 80], [112, 282, 28, 92], [146, 276, 28, 84]] as const) { g.beginPath(); g.roundRect(x, y, w, h, 14); g.fill(); g.stroke(); }
  g.beginPath(); g.ellipse(196, 236, 22, 44, -0.5, 0, 7); g.fill(); g.stroke();                 // thumb
  g.fillStyle = INK; g.fillRect(84, 110, 88, 8); txt(g, label, 128, 60, 30, INK); return tx(c);
}
function drawGull() { const [c, g] = cv(96, 64); g.lineWidth = 5; g.strokeStyle = INK; g.fillStyle = '#fbf7ee';
  g.beginPath(); g.ellipse(48, 38, 26, 14, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(70, 26, 10, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#f2b234'; g.beginPath(); g.moveTo(79, 26); g.lineTo(92, 29); g.lineTo(79, 31); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(72, 24, 2.5, 0, 7); g.fill();
  g.fillStyle = '#9aa4b4'; g.beginPath(); g.ellipse(42, 34, 18, 8, 0.2, 0, 7); g.fill(); g.strokeStyle = '#f2b234'; g.lineWidth = 3; g.beginPath(); g.moveTo(44, 50); g.lineTo(44, 62); g.moveTo(54, 50); g.lineTo(54, 62); g.stroke(); return tx(c); }
function drawCastleFlag() { const [c, g] = cv(64, 48); g.fillStyle = '#c8432a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(64, 18); g.lineTo(0, 40); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); return tx(c); }

// ---------------- materials (built once) ----------------
export type HM = ReturnType<typeof makeMats>;
export function makeMats() {
  const rep = (t: THREE.Texture, x: number, y: number) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };
  const T = (o: THREE.MeshToonMaterialParameters, gloss = 0) => lookToon(o, gloss);
  const basic = (o: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial(o);
  const add = (map: THREE.Texture, col: string, op = 1) => new THREE.MeshBasicMaterial({map, color: col, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, fog: false});
  const glow = drawGlow();
  const walls = ['#e8c49a', '#6fb0bc', '#e39a6e', '#f2b234', '#c4ccd4', '#d0532f', '#efe0c0', '#2f6f73'];
  return {
    stoneTop: T({map: rep(drawStone(), 0.5, 0.5), color: '#ffffff'}), stoneWall: T({map: rep(drawStone(), 1, 1), color: '#d8d0c4'}),
    wood: T({map: rep(drawWood('#8a5a32', {planks: 6, seed: 3}), 1, 1), color: '#ffffff'}), woodDark: T({color: '#5a3a26'}),
    rock: T({map: rep(drawRock(), 1, 1), color: '#ffffff'}), sand: T({map: rep(drawSand(), 2, 2), color: '#ffffff'}), wetSand: T({map: rep(drawSand(true), 2, 2), color: '#ffffff'}),
    mud: T({color: '#6b5a48'}), grass: T({color: '#6aa04a'}), seabed: T({color: '#3a5a60'}),
    water: T({map: rep(drawWater(), 1, 1), color: '#ffffff', transparent: true, opacity: 0.93}), waterFar: T({color: '#3f8a96'}),
    walls: walls.map((w, i) => T({map: drawHouse(11 + i, '#ffffff', '#5a3a26'), color: w})),
    roofs: ['#7a3b22', '#3d4a66', '#b2391f', '#4a5a6a'].map((col) => T({color: col})),
    trim: T({color: '#f4ead6'}), dark: T({color: '#2b2a33'}), red: T({color: '#c8432a'}), yellow: T({color: '#f2b234'}), white: T({color: '#f4ead6'}), iron: T({color: '#3a3644'}, 0.6),
    win: [drawWindow(0, '#5a3a26'), drawWindow(1, '#5a3a26'), drawWindow(2, '#5a3a26')],
    winMat: basic({color: '#ffffff', fog: true}), lampHead: basic({color: '#ffe8b0'}),
    sign: T({map: drawSignBoard('HARBOUR MASTER', '#2f6f73', '#f4ead6'), color: '#ffffff'}),
    sign2: T({map: drawSignBoard('FISH & NETS', '#c8432a', '#f4ead6'), color: '#ffffff'}), sign3: T({map: drawSignBoard('SHIP STORES', '#f2b234', '#241726'), color: '#ffffff'}),
    tideBoard: T({map: drawTideBoard(), color: '#ffffff'}), post: T({map: drawPost(), color: '#ffffff'}),
    hull: new Map<string, THREE.MeshToonMaterial>(), col: (c: string) => T({color: c}),
    moon: basic({map: drawMoon(), transparent: true, fog: false, depthWrite: false}), moonGlow: add(glow, '#c8d4ff', 0.55),
    sunDisc: basic({map: drawSunDisc(), transparent: true, fog: false, depthWrite: false}),
    glow: add(glow, '#ffd890', 0.9), glowBlue: add(glow, '#9fb4ff', 0.5), spark: add(glow, '#ffb050', 1),
    skyNight: basic({map: drawSky([[0, '#03050c'], [0.35, '#0a1028'], [0.5, '#1a2450'], [0.6, '#0a0e1c'], [1, '#05060c']], 520, null), side: THREE.BackSide, fog: false, depthWrite: false}),
    skyMoon: basic({map: drawSky([[0, '#0a1030'], [0.35, '#1c2a5c'], [0.5, '#3c4c86'], [0.6, '#141a30'], [1, '#05060c']], 260, 'rgba(120,130,180,.25)'), side: THREE.BackSide, fog: false, depthWrite: false}),
    skyDay: basic({map: drawSky([[0, '#2f6fd0'], [0.25, '#5f9ae2'], [0.42, '#a9cdf0'], [0.5, '#e6eff6'], [0.6, '#9cc2d8'], [1, '#4f8aa0']], 0, 'rgba(255,255,255,.92)'), side: THREE.BackSide, fog: false, depthWrite: false}),
    skyGold: basic({map: drawSky([[0, '#3f52b0'], [0.24, '#7a74c0'], [0.38, '#d08aa4'], [0.46, '#f6a070'], [0.5, '#ffc884'], [0.6, '#b07a78'], [1, '#3a3a5a']], 30, 'rgba(255,214,186,.85)'), side: THREE.BackSide, fog: false, depthWrite: false}),
    board0: T({map: drawBoard(0), color: '#ffffff'}), board1: T({map: drawBoard(1), color: '#ffffff'}),
    sheet: T({color: '#f4f0e6', side: THREE.DoubleSide}), cloth: T({color: '#c8432a'}),
    handMoon: basic({map: drawHand('#f8f6f0', 'MOON'), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide}),
    handSun: basic({map: drawHand('#ffd24a', 'SUN'), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide}),
    gull: basic({map: drawGull(), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide}),
    flag: basic({map: drawCastleFlag(), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide}),
    floorWood: T({map: rep(drawWood('#a87a4a', {planks: 8, seed: 7}), 3, 3), color: '#ffffff'}),
    officeWall: T({color: '#e8c49a'}), wainscot: T({map: rep(drawWood('#7a4a2a', {planks: 10, vertical: true, seed: 2}), 3, 1), color: '#ffffff'}),
    foam: basic({color: '#f8fbff', transparent: true, opacity: 0.85}),
  };
}

// ---------------- geometry helpers ----------------
type MeshOpts = {cast?: boolean; recv?: boolean};
const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, p: [number, number, number], r: [number, number, number] = [0, 0, 0], s: [number, number, number] = [1, 1, 1], o: MeshOpts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); m.scale.set(...s); m.castShadow = o.cast ?? true; m.receiveShadow = o.recv ?? true; return m; };
const box = (w: number, h: number, d: number, mat: THREE.Material, p: [number, number, number], r: [number, number, number] = [0, 0, 0], o: MeshOpts = {}) => mesh(new THREE.BoxGeometry(w, h, d), mat, p, r, [1, 1, 1], o);
const cyl = (rt: number, rb: number, h: number, mat: THREE.Material, p: [number, number, number], seg = 14, r: [number, number, number] = [0, 0, 0]) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat, p, r);
const plane = (w: number, h: number, mat: THREE.Material, p: [number, number, number], r: [number, number, number] = [0, 0, 0], o: MeshOpts = {cast: false}) => mesh(new THREE.PlaneGeometry(w, h), mat, p, r, [1, 1, 1], o);
/** lumpy rock: a squashed icosahedron with jittered vertices */
const rock = (s: number, mat: THREE.Material, p: [number, number, number], seed: number, sq = 0.7) => {
  const g = new THREE.IcosahedronGeometry(1, 1), r = rnd(seed), pos = g.attributes.position as THREE.BufferAttribute;
  const seen = new Map<string, number>();
  for (let i = 0; i < pos.count; i++) { const k = `${pos.getX(i).toFixed(3)},${pos.getY(i).toFixed(3)},${pos.getZ(i).toFixed(3)}`; if (!seen.has(k)) seen.set(k, 0.78 + r() * 0.4); const f = seen.get(k)!; pos.setXYZ(i, pos.getX(i) * f, pos.getY(i) * f * sq, pos.getZ(i) * f); }
  g.computeVertexNormals(); return mesh(g, mat, p, [0, r() * 6, 0], [s, s, s]);
};

// ---------------- static world ----------------
function buildStatic(M: HM): {group: THREE.Group; windows: THREE.Mesh[]} {
  const G = new THREE.Group(), windows: THREE.Mesh[] = [], r = rnd(3);
  // quay: stone slab top + wall face down to the basin floor
  G.add(box(80, 0.6, 10, M.stoneTop, [0, -0.3, QZ - 5]));
  G.add(box(80, 4.6, 0.6, M.stoneWall, [0, -2.6 - 0.3, QZ - 0.3]));
  G.add(box(80, 0.18, 0.5, M.stoneTop, [0, 0.05, QZ - 0.2]));   // coping stones
  // tide gauge on the wall
  G.add(plane(0.7, 3.5, M.tideBoard, [TIDE_BOARD[0], -2.0 + 0.25, QZ + 0.01]));
  // iron bollards + rope coils, crates, barrels along the quay
  for (const x of [-15, -9.5, -4, 4.5, 9.5, 15]) { G.add(cyl(0.16, 0.2, 0.55, M.iron, [x, 0.27, QZ - 0.6])); G.add(cyl(0.24, 0.24, 0.1, M.iron, [x, 0.56, QZ - 0.6])); }
  for (const [x, z] of [[-6.2, 0.4], [-2.2, -1.6], [8.2, 0.2], [11.6, -1.2]]) { const s = 0.6 + r() * 0.2; G.add(box(s, s, s, M.wood, [x, s / 2, z], [0, r(), 0])); if (r() > 0.4) G.add(box(s * 0.8, s * 0.8, s * 0.8, M.wood, [x + 0.1, s + s * 0.4, z], [0, r(), 0])); }
  for (const [x, z] of [[-10.8, -0.8], [-10.2, -1.6], [5.8, -2.6], [12.6, 1.0]]) { G.add(cyl(0.32, 0.28, 0.9, M.woodDark, [x, 0.45, z], 14)); G.add(cyl(0.335, 0.335, 0.06, M.iron, [x, 0.7, z])); G.add(cyl(0.335, 0.335, 0.06, M.iron, [x, 0.2, z])); }
  for (const [x, z] of [[-13.4, 2.4], [6.6, 2.2]]) { const t = new THREE.TorusGeometry(0.34, 0.1, 8, 20); G.add(mesh(t, M.col('#c9a24a'), [x, 0.1, z], [Math.PI / 2, 0, 0])); G.add(mesh(new THREE.TorusGeometry(0.22, 0.09, 8, 18), M.col('#c9a24a'), [x, 0.26, z], [Math.PI / 2, 0, 0])); }
  // a pile of nets + a crate table where the captains stand
  G.add(box(1.1, 0.75, 0.8, M.wood, [-3.5, 0.375, 2.6], [0, 0.1, 0])); G.add(box(1.25, 0.06, 0.95, M.woodDark, [-3.5, 0.78, 2.6], [0, 0.1, 0]));
  G.add(mesh(new THREE.SphereGeometry(0.7, 12, 8), M.col('#4a6a5a'), [10.4, 0.15, 2.1], [0, 0, 0], [1.4, 0.45, 1]));
  // lamp posts (heads glow at night via the engine's lamp sprites)
  for (const [x, , z] of LAMP_POSTS) { G.add(cyl(0.07, 0.1, 3.4, M.iron, [x, 1.7, z])); G.add(cyl(0.16, 0.2, 0.25, M.iron, [x, 0.12, z])); G.add(box(0.36, 0.42, 0.36, M.lampHead, [x, 3.55, z], [0, 0.785, 0], {cast: false})); G.add(cyl(0.02, 0.26, 0.16, M.iron, [x, 3.84, z], 4, [0, 0.785, 0])); }
  // the town: a row of 2-3 storey houses behind the quay (front z = -6)
  let x = -40; const office = {x0: -3, x1: 3};
  while (x < 40) {
    const isOffice = x <= office.x0 + 0.01 && x + 6.5 > office.x0, w = isOffice ? office.x1 - x : 4 + Math.floor(r() * 3), h = isOffice ? 7.2 : 5.6 + Math.floor(r() * 3) * 1.6, wi = Math.floor(r() * 8);
    const cx = x + w / 2, wall = isOffice ? M.walls[7] : M.walls[wi];
    G.add(box(w - 0.05, h, 8, wall, [cx, h / 2, -10]));
    // roof: gable (ridge along x)
    const roofM = M.roofs[Math.floor(r() * 4)], rh = 1.4 + r() * 0.6, sh = new THREE.Shape(); sh.moveTo(-4.4, 0); sh.lineTo(4.4, 0); sh.lineTo(0, rh); sh.closePath();
    const rg = new THREE.ExtrudeGeometry(sh, {depth: w + 0.3, bevelEnabled: false}); rg.translate(0, 0, -(w + 0.3) / 2);
    G.add(mesh(rg, roofM, [cx, h, -10], [0, Math.PI / 2, 0]));
    if (r() > 0.4) G.add(box(0.5, 1.2, 0.5, M.col('#8a4a3a'), [cx + w * 0.25, h + rh * 0.6, -11]));   // chimney
    G.add(box(w - 0.05, 0.22, 0.3, M.trim, [cx, h - 0.1, -5.95]));   // cornice
    // windows (two storeys) + a door
    const floors = Math.round((h - 1.2) / 2.4);
    for (let f = 0; f < floors; f++) for (let k = 0; k < Math.max(1, Math.floor(w / 2)); k++) {
      const wx = x + (k + 0.5) * (w / Math.max(1, Math.floor(w / 2))); if (f === 0 && k === 0) continue;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.3), M.winMat.clone()); m.position.set(wx, 1.5 + f * 2.4, -5.98); m.userData.lit = r() > 0.35; windows.push(m); G.add(m);
      G.add(box(1.05, 0.09, 0.16, M.trim, [wx, 0.82 + f * 2.4, -5.92]));
    }
    G.add(box(1.0, 2.1, 0.12, M.woodDark, [x + 0.9, 1.05, -5.96]));
    if (isOffice) { G.add(box(4.6, 0.9, 0.12, M.sign, [0, 3.4, -5.88], [0, 0, 0], {cast: false})); }
    else if (r() > 0.7) G.add(box(2.6, 0.6, 0.1, r() > 0.5 ? M.sign2 : M.sign3, [cx, 2.9, -5.9], [0, 0, 0], {cast: false}));
    x += w;
  }
  // headlands both sides (grass top, rock edges facing the basin) + far hills
  for (const s of [-1, 1]) {
    G.add(box(70, 6, 50, M.rock, [s * (18 + 35), HEAD_Y - 3, 15]));
    G.add(box(70, 0.3, 50, M.grass, [s * (18 + 35), HEAD_Y + 0.1, 15], [0, 0, 0]));
    for (let i = 0; i < 26; i++) { const z = 4.5 + i * 1.45, sc = 0.9 + r() * 0.9; G.add(rock(sc, M.rock, [s * (18.2 + r() * 0.8), HEAD_Y - 0.4 - r() * 0.8, z], 40 + i + (s > 0 ? 100 : 0))); }
    for (let i = 0; i < 10; i++) G.add(rock(1 + r(), M.rock, [s * (17.2 + r() * 2.5), -1.6 - r() * 1.2, 4.6 + r() * 28], 300 + i + (s > 0 ? 50 : 0)));
  }
  // rocks where the lead ship scrapes (right side, near the mouth)
  for (let i = 0; i < 6; i++) G.add(rock(0.9 + r() * 0.6, M.rock, [SCRAPE_P[0] + 0.6 + r() * 1.8, -0.9 - r() * 0.6, SCRAPE_P[2] - 1.2 + r() * 2.6], 500 + i, 0.85));
  // lighthouse on the right headland at the mouth
  G.add(cyl(0.9, 1.2, 7, M.white, [19.5, HEAD_Y + 3.5, 40])); for (let k = 0; k < 3; k++) G.add(cyl(0.95 - k * 0.07, 1.0 - k * 0.07, 0.8, M.red, [19.5, HEAD_Y + 1 + k * 2.2, 40]));
  G.add(cyl(0.7, 0.7, 1.0, M.lampHead, [19.5, HEAD_Y + 7.5, 40])); G.add(cyl(0.2, 1.0, 0.6, M.red, [19.5, HEAD_Y + 8.3, 40], 10));
  // basin floor (mud), sandbar, seabed, far ridge
  G.add(plane(36, 31, M.mud, [0, BASIN_FLOOR, 18.5], [-Math.PI / 2, 0, 0], {cast: false, recv: true}));
  const bar = mesh(new THREE.SphereGeometry(1, 48, 16), M.sand, [0, BAR.top - 1.3, BAR.zc], [0, 0, 0], [23, 1.3, 4.6]); G.add(bar);
  const wetBand = mesh(new THREE.SphereGeometry(1, 48, 16), M.wetSand, [0, BAR.top - 1.36, BAR.zc], [0, 0, 0], [23.4, 1.3, 5.0]); G.add(wetBand);
  G.add(plane(400, 400, M.seabed, [0, -6, 220], [-Math.PI / 2, 0, 0], {cast: false, recv: false}));
  for (let i = 0; i < 6; i++) G.add(mesh(new THREE.SphereGeometry(1, 16, 8), M.col(i % 2 ? '#5a7a8a' : '#4a6a80'), [-120 + i * 50, -4, 260 + (i % 3) * 20], [0, 0, 0], [40, 14 + (i % 3) * 5, 10], {cast: false, recv: false}));
  // striped tide post on the sandbar
  G.add(mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.6, 10), M.post, [POST[0], -3.0 + 1.8, POST[2]]));
  G.add(box(0.7, 0.18, 0.06, M.red, [POST[0], OLD_HW, POST[2] + 0.13], [0, 0, 0], {cast: false}));
  return {group: G, windows};
}
function buildOffice(M: HM): THREE.Group {
  const G = new THREE.Group(), {x, z} = OFFICE;
  G.add(box(7, 0.2, 6, M.floorWood, [x, -0.1, z]));
  G.add(box(7, 3.4, 0.2, M.officeWall, [x, 1.7, z - 3]));
  G.add(box(0.2, 3.4, 6, M.officeWall, [x - 3.5, 1.7, z])); G.add(box(0.2, 3.4, 6, M.officeWall, [x + 3.5, 1.7, z]));
  G.add(box(7, 1.0, 0.06, M.wainscot, [x, 0.5, z - 2.88]));
  const bd = box(3.4, 1.86, 0.08, M.board0, [x, 2.0, z - 2.85], [0, 0, 0], {cast: false}); bd.name = 'board'; G.add(bd);
  G.add(box(3.6, 0.1, 0.16, M.woodDark, [x, 1.02, z - 2.8]));
  // table (sheet lies on it at y = 0.9)
  G.add(box(2.5, 0.08, 1.5, M.wood, [x, 0.86, z - 0.4])); for (const [dx, dz] of [[-1.1, -0.6], [1.1, -0.6], [-1.1, 0.6], [1.1, 0.6]]) G.add(box(0.1, 0.84, 0.1, M.woodDark, [x + dx, 0.42, z - 0.4 + dz]));
  // dressing: a ship's wheel on the wall, a barometer, a coat hook, a crate of charts
  G.add(mesh(new THREE.TorusGeometry(0.45, 0.06, 8, 24), M.woodDark, [x - 2.5, 2.2, z - 2.84])); for (let k = 0; k < 4; k++) G.add(box(1.2, 0.05, 0.05, M.woodDark, [x - 2.5, 2.2, z - 2.83], [0, 0, k * Math.PI / 4]));
  G.add(cyl(0.22, 0.22, 0.06, M.col('#c9a24a'), [x + 2.5, 2.1, z - 2.86], 20, [Math.PI / 2, 0, 0]));
  G.add(box(0.7, 0.5, 0.5, M.wood, [x + 2.6, 0.25, z - 2.3])); G.add(cyl(0.06, 0.06, 0.7, M.white, [x + 2.45, 0.6, z - 2.3], 8, [0, 0, 0.3]));
  return G;
}
function buildBeach(M: HM): THREE.Group {
  const G = new THREE.Group(), {x, z} = BEACH;
  G.add(plane(60, 40, M.sand, [x, 0, z - 8], [-Math.PI / 2, 0, 0], {cast: false, recv: true}));
  G.add(plane(60, 30, M.wetSand, [x, -0.004, z + 12 + 1.2], [-Math.PI / 2, 0, 0], {cast: false, recv: true}));
  // sandcastle: a keep, four towers, a wall, a flag, a bucket and spade
  const cx = x, cz = z + 1.4; G.add(box(0.5, 0.26, 0.5, M.sand, [cx, 0.13, cz])); G.add(cyl(0.13, 0.15, 0.42, M.sand, [cx, 0.47, cz], 10));
  for (const [dx, dz] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) { G.add(cyl(0.09, 0.11, 0.34, M.sand, [cx + dx, 0.17, cz + dz], 10)); G.add(cyl(0.1, 0.06, 0.06, M.wetSand, [cx + dx, 0.36, cz + dz], 10)); }
  G.add(cyl(0.006, 0.006, 0.3, M.woodDark, [cx, 0.83, cz], 6)); G.add(plane(0.18, 0.13, M.flag, [cx + 0.09, 0.92, cz], [0, 0, 0]));
  G.add(cyl(0.14, 0.1, 0.22, M.red, [cx - 0.75, 0.11, cz - 0.2])); G.add(box(0.05, 0.02, 0.4, M.yellow, [cx + 0.7, 0.02, cz - 0.4], [0, 0.6, 0]));
  return G;
}

// ---------------- boats ----------------
const hullGeo = (() => { let g: THREE.BufferGeometry | null = null; return () => {
  if (g) return g; const s = new THREE.Shape();   // top-down outline: bow at +z (4.2 m long, 1.9 m beam)
  s.moveTo(-0.95, -2.0); s.lineTo(0.95, -2.0); s.quadraticCurveTo(1.05, 0.6, 0.0, 2.2); s.quadraticCurveTo(-1.05, 0.6, -0.95, -2.0);
  g = new THREE.ExtrudeGeometry(s, {depth: 1.5, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.14, bevelSegments: 2, curveSegments: 10});
  g.rotateX(Math.PI / 2); g.translate(0, 0.6, 0);   // extrude along -y: deck at y = 0.6, keel at y = -0.9
  return g; }; })();
const Boat: React.FC<{b: BoatDef; t: number; M: HM; lit: number}> = ({b, t, M, lit}) => {
  const q = boatAt(b, t), y = tide(t);
  const mats = useMemo(() => ({hull: M.col(b.hull), band: M.col(b.band), cabin: M.col(b.cabin), funnel: M.col(b.funnel), win: new THREE.MeshBasicMaterial({color: '#ffffff'})}), [b, M]);
  mats.win.color.set(lit > 0.5 ? '#ffd27a' : '#40506e');
  return (
    <group position={[q.x, y, q.z]} rotation={[q.pitch, q.ry, q.roll]} scale={b.s}>
      <mesh geometry={hullGeo()} material={mats.hull} castShadow receiveShadow />
      <mesh position={[0, 0.62, -0.1]} material={mats.band} castShadow><boxGeometry args={[1.86, 0.12, 3.9]} /></mesh>
      <mesh position={[0, 1.15, -0.7]} material={mats.cabin} castShadow receiveShadow><boxGeometry args={[1.3, 1.0, 1.4]} /></mesh>
      <mesh position={[0, 1.72, -0.7]} material={M.dark} castShadow><boxGeometry args={[1.45, 0.12, 1.6]} /></mesh>
      {[-0.66, 0.66].map((s) => <mesh key={s} position={[s, 1.2, -0.7]} rotation={[0, s > 0 ? Math.PI / 2 : -Math.PI / 2, 0]} material={mats.win}><planeGeometry args={[0.9, 0.36]} /></mesh>)}
      <mesh position={[0, 1.2, 0.01]} material={mats.win}><planeGeometry args={[0.9, 0.36]} /></mesh>
      <mesh position={[0, 2.15, -1.2]} material={mats.funnel} castShadow><cylinderGeometry args={[0.22, 0.26, 0.9, 12]} /></mesh>
      <mesh position={[0, 2.64, -1.2]} material={M.dark}><cylinderGeometry args={[0.24, 0.24, 0.12, 12]} /></mesh>
      <mesh position={[0, 2.6, 0.9]} material={M.woodDark} castShadow><cylinderGeometry args={[0.05, 0.07, 3.6, 8]} /></mesh>
      <mesh position={[0, 3.1, 0.9]} rotation={[0, 0, Math.PI / 2]} material={M.woodDark}><cylinderGeometry args={[0.035, 0.035, 1.4, 6]} /></mesh>
      {lit > 0 && <mesh position={[0, 4.35, 0.9]} material={M.glow} scale={1.6 * lit} renderOrder={5}><planeGeometry args={[1, 1]} /></mesh>}
      {lit > 0 && <mesh position={[0, 4.35, 0.9]} material={M.lampHead}><sphereGeometry args={[0.09, 8, 6]} /></mesh>}
    </group>
  );
};

// ---------------- the set component ----------------
export type HarbourProps = {M: HM; f: number; cam: THREE.Vector3; people: PersonP[]; tod: string};
export const Harbour: React.FC<HarbourProps> = ({M, f, cam, people, tod}) => {
  const t = f / 30, k = night(t), shot = shotOf(t);
  const S = useMemo(() => buildStatic(M), [M]), office = useMemo(() => buildOffice(M), [M]), beach = useMemo(() => buildBeach(M), [M]);
  // windows: lit warm at night, day glass otherwise
  for (const w of S.windows) { const m = w.material as THREE.MeshBasicMaterial; const map = k > 0.5 ? (w.userData.lit ? M.win[1] : M.win[2]) : M.win[0]; if (m.map !== map) { m.map = map; m.needsUpdate = true; } }
  const board = office.getObjectByName('board') as THREE.Mesh; board.material = ['third', 'laughed', 'still', 'dark'].includes(shot) ? M.board1 : M.board0;
  const y = tide(t), moonOn = t < T_VANISH && shot === 'hook', vanishK = shot === 'hook' ? cl((t - T_VANISH) / 0.12) : 1;
  const sky = k > 0.5 ? (shot === 'hook' && t < T_VANISH + 0.25 ? M.skyMoon : M.skyNight) : tod === 'golden' ? M.skyGold : M.skyDay;
  const face = (p: number[]) => Math.atan2(cam.x - p[0], cam.z - p[2]);
  // sheet: bump height (Moon bump in 'sheet', Sun bump in 'third')
  const bump = shot === 'sheet' ? 0.5 * sm((t - TW('sheet', 'lifting')) / 0.6) : shot === 'third' ? 0.5 * (1 - sm((t - R.third) / 0.4)) + 0.17 * sm((t - TW('third', 'shrinks')) / 0.5) : 0;
  const sunHand = shot === 'third';
  const sheetGeo = useMemo(() => new THREE.PlaneGeometry(2.3, 1.36, 46, 28).rotateX(-Math.PI / 2), []);
  { const pos = sheetGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) { const px = pos.getX(i), pz = pos.getZ(i), d2 = px * px / 0.18 + pz * pz / 0.22; pos.setY(i, bump * Math.exp(-d2) + 0.004 * Math.sin(px * 9 + pz * 7)); }
    pos.needsUpdate = true; sheetGeo.computeVertexNormals(); }
  // the harbour master's lantern (in his right hand), lit at night
  const hero = people.find((p) => p.who === 'magee');
  const lantern = hero && k > 0.5 && !['sheet', 'third'].includes(shot) ? charPts(hero, f, cam).handR : null;
  // beach water line creeps up the sandcastle
  const creep = shot === 'castle' ? sm((t - R.castle) / Math.max(0.5, R.notanymore - R.castle)) : 0;
  // gulls on the bar when it is a beach
  const gulls = (shot === 'notanymore' && t >= TW('notanymore', 'by')) || shot === 'laughed' || shot === 'still';
  const sparkK = shot === 'scrape' ? Math.max(0, 1 - Math.abs(t - T_SCRAPE - 0.15) / 0.35) : 0;
  const moonD = new THREE.Vector3(...MOON).normalize(), sunD = new THREE.Vector3(...SUN).normalize();
  { const wm = M.water.map as THREE.Texture; wm.repeat.set(50, 30); wm.offset.set(t * 0.004, t * 0.006); }
  return (<>
    <mesh position={cam} material={sky} renderOrder={-10}><sphereGeometry args={[380, 32, 16]} /></mesh>
    {(moonOn || (shot === 'hook' && vanishK < 1)) && <group position={cam.clone().addScaledVector(moonD, 330)}>
      <mesh rotation={[0, face([cam.x + moonD.x, 0, cam.z + moonD.z]), 0]} material={M.moon} scale={34 * (1 - vanishK)} renderOrder={-9}><planeGeometry args={[1, 1]} /></mesh>
      <mesh rotation={[0, face([cam.x + moonD.x, 0, cam.z + moonD.z]), 0]} material={M.moonGlow} scale={110 * (1 - vanishK) + 40 * Math.sin(Math.PI * vanishK)} renderOrder={-9}><planeGeometry args={[1, 1]} /></mesh>
    </group>}
    {shot === 'sun' && <mesh position={cam.clone().addScaledVector(sunD, 330)} rotation={[0, face([cam.x + sunD.x, 0, cam.z + sunD.z]), 0]} material={M.sunDisc} scale={46} renderOrder={-9}><planeGeometry args={[1, 1]} /></mesh>}
    <primitive object={S.group} />
    <primitive object={office} />
    <primitive object={beach} />
    {/* sea */}
    <mesh position={[0, y, 120]} rotation={[-Math.PI / 2, 0, 0]} material={M.water} receiveShadow><planeGeometry args={[400, 240]} /></mesh>
    <mesh position={[BEACH.x, -0.03 + 0.012 * Math.sin(t * 2.2), BEACH.z + 102.85 - creep * 1.15]} rotation={[-Math.PI / 2, 0, 0]} material={M.water}><planeGeometry args={[90, 200]} /></mesh>
    <mesh position={[BEACH.x, -0.02, BEACH.z + 2.75 - creep * 1.15 + 0.05 * Math.sin(t * 3)]} rotation={[-Math.PI / 2, 0, 0]} material={M.foam}><planeGeometry args={[60, 0.22]} /></mesh>
    {/* boats */}
    {BOATS.map((b) => <Boat key={b.id} b={b} t={t} M={M} lit={k > 0.5 ? 1 : 0} />)}
    {/* sheet + hand in the office */}
    {(shot === 'sheet' || shot === 'third') && <>
      <mesh geometry={sheetGeo} material={M.sheet} position={[OFFICE.x, 0.905, OFFICE.z - 0.4]} castShadow receiveShadow />
      <mesh material={sunHand ? M.handSun : M.handMoon} position={[OFFICE.x, 0.905 + bump + 0.42 + (sunHand ? 0.05 : 0), OFFICE.z - 0.4]} rotation={[0, face([OFFICE.x, 0, OFFICE.z - 0.4]), 0]} scale={sunHand ? 0.62 : 0.82}><planeGeometry args={[0.56, 0.84]} /></mesh>
    </>}
    {/* lantern in the hero's hand */}
    {lantern && <group position={[lantern.x, lantern.y - 0.14, lantern.z]}>
      <mesh material={M.lampHead}><boxGeometry args={[0.14, 0.2, 0.14]} /></mesh>
      <mesh material={M.glow} rotation={[0, face([lantern.x, 0, lantern.z]), 0]} scale={1.3} renderOrder={5}><planeGeometry args={[1, 1]} /></mesh>
      <pointLight intensity={5} distance={7} decay={1.6} color={'#ffc070'} />
    </group>}
    {/* scrape sparks */}
    {sparkK > 0 && Array.from({length: 9}, (_, i) => <mesh key={i} material={M.spark} position={[SCRAPE_P[0] - 0.6 + Math.sin(i * 2.1) * 0.5, tide(t) + 0.2 + (i % 3) * 0.25 + sparkK * 0.4, SCRAPE_P[2] - 0.4 + Math.cos(i * 1.7) * 0.6]} scale={0.35 + 0.25 * sparkK} renderOrder={6}><planeGeometry args={[1, 1]} /></mesh>)}
    {/* gulls standing on the dry sandbar */}
    {gulls && [[-7, 36.2], [-5.6, 37.6], [3.4, 36.6], [6.2, 37.9], [9.8, 36.8], [-11.5, 37.1]].map(([gx, gz], i) => <mesh key={i} material={M.gull} position={[gx, BAR.top - 0.02 + 0.24 + 0.03 * Math.sin(t * 4 + i), gz]} rotation={[0, face([gx, 0, gz]), 0]} scale={[i % 2 ? -0.75 : 0.75, 0.5, 1]}><planeGeometry args={[1, 1]} /></mesh>)}
    {/* ship lanterns at sea reflect on the water at night */}
    {k > 0.5 && BOATS.slice(0, 3).map((b) => { const q = boatAt(b, t); return <mesh key={b.id} material={M.glow} position={[q.x, y + 0.02, q.z + 0.6]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.9, 3.2, 1]} renderOrder={4}><planeGeometry args={[1, 1]} /></mesh>; })}
  </>);
};
export {lookColor};
