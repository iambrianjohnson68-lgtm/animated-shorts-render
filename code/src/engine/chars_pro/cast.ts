// CHARS PRO: role-built cut-out characters (original designs) with painted cloth, volume shading and heavy ink.
// The rig (poses, faces, gaze) stays in chars / chars_full; this file only supplies looks, shapes and the drawing of each
// role's body, headgear and face extras. Units: metres, canvas y DOWN; body origin = hips, headgear / face origin = head centre.
import {VIL_LOOKS, VIL_SHAPES, VIL_BODY, VIL_HAT, VIL_ACC, type VilWho} from './village';   // more casts: one file per story world
type G = CanvasRenderingContext2D;
type BaseWho = 'bholu' | 'seth' | 'dadi' | 'munna' | 'grahak' | 'didi' | 'lineman';
export type ProWho = BaseWho | VilWho;
export type ProView = 'front' | 'side' | 'back';
export const PRO_OUT = 0.027;             // silhouette ink (reference: 4-6 % of head width, about 2x the old line)
export const PRO_LEG = 0.235, PRO_LIMB = '#1d1614';
const INK = '#15100e', HX = 0.258, HY = 0.252;

export const PRO_LOOKS: Record<ProWho, any> = {
  ...VIL_LOOKS,
  bholu:   {skin: '#fff', hair: '#8d8782', hairStyle: 'part', hat: 'cap', hatCol: '#d2662a', outfit: 'vest', main: '#e9dcc0', second: '#e9dcc0', accent: '#b8402a', pants: '#efe6d2', shoe: '#5a3a22'},
  seth:    {skin: '#fff', hair: '#1e1512', hairStyle: 'slick', hat: 'cap', hatCol: '#5e1624', outfit: 'overalls', main: '#f3e7c8', second: '#7a1c30', accent: '#e0b040', pants: '#f3ead6', wide: 1.3, shoe: '#3a1a16'},
  dadi:    {skin: '#fff', hair: '#dedbe4', hairStyle: 'bun', hat: 'cloche', hatCol: '#2f7a5c', outfit: 'dress', main: '#2f7a5c', second: '#e8b83c', accent: '#e8b83c', glasses: true, scale: 0.92, shoe: '#5a2a1e'},
  munna:   {skin: '#fff', hair: '#1c1412', hairStyle: 'part', outfit: 'kid', main: '#8fc0e4', second: '#27406e', accent: '#b52a2e', scale: 0.7, headK: 1.12, shoe: '#17151a'},
  grahak:  {skin: '#fff', hair: '#1e1512', hairStyle: 'part', hat: 'cap', hatCol: '#c23a34', outfit: 'vest', main: '#3f6fae', second: '#f1e8d4', accent: '#c23a34', pants: '#4a4238', wide: 1.06, shoe: '#2a1d1a'},
  didi:    {skin: '#fff', hair: '#1c1210', hairStyle: 'wave', outfit: 'dress', main: '#b8246a', second: '#f2b53a', accent: '#f2b53a', scale: 0.95, shoe: '#7a2030'},
  lineman: {skin: '#fff', hair: '#1e1512', hairStyle: 'slick', hat: 'cap', hatCol: '#f0b41e', outfit: 'vest', main: '#e8641e', second: '#2f4a78', accent: '#e6eef0', pants: '#2f4a78', wide: 1.04, shoe: '#2b2118'},
};
export const PRO_SHAPES: Record<ProWho, any> = {
  ...VIL_SHAPES,
  bholu:   {w: 0.99, h: 1.02, jaw: -0.02, sq: 2.2, sk: -0.035, lean: 0.02, tilt: -0.05},
  seth:    {w: 1.08, h: 0.96, jaw: 0.17, sq: 2.35, sk: 0.02, lean: -0.012, tilt: 0.1},
  dadi:    {w: 1.0, h: 0.96, jaw: 0.1, sq: 2.05, sk: -0.03, lean: 0.03, tilt: 0},
  munna:   {w: 1.03, h: 0.97, jaw: 0.03, sq: 2.0, sk: 0.03, lean: 0, tilt: 0},
  grahak:  {w: 1.04, h: 0.98, jaw: 0.09, sq: 2.35, sk: 0.03, lean: 0.014, tilt: 0.07},
  didi:    {w: 1.0, h: 0.98, jaw: -0.05, sq: 2.05, sk: 0.025, lean: 0.015, tilt: 0},
  lineman: {w: 1.03, h: 0.97, jaw: 0.12, sq: 2.45, sk: -0.02, lean: -0.01, tilt: -0.05},
};

// ---------------- cloth: 512 px tiles (0.2 m), painted off-screen without the ink hook ----------------
const TILE = 0.2, tiles = new Map<string, HTMLCanvasElement>();
const rng = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const tile = (key: string, draw: (g: G, r: () => number) => void) => { const hit = tiles.get(key); if (hit) return hit;
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d')!; g.scale(2, 2); draw(g, rng(7)); tiles.set(key, c); return c; };
const weave = (g: G, r: () => number, a: number, step = 6) => {   // visible threads: over / under, each a little uneven
  for (let y = 0; y < 512; y += step) for (let x = 0; x < 512; x += step) { const o = ((x + y) / step) % 2; g.fillStyle = o ? `rgba(255,250,235,${a * (0.4 + r() * 0.6)})` : `rgba(40,18,14,${a * (0.4 + r() * 0.6)})`; g.fillRect(x, y, step - 1, step - 1); } };
const cotton = (base: string, a = 0.13) => tile('cot' + base + a, (g, r) => { g.fillStyle = base; g.fillRect(0, 0, 512, 512); weave(g, r, a, 8);
  for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(60,30,20,${0.03 + r() * 0.05})`; g.fillRect(0, r() * 512, 512, 2 + r() * 5); } });
const check = (base: string, c1: string, c2: string, n = 4) => tile('chk' + base + c1 + c2 + n, (g, r) => { g.fillStyle = base; g.fillRect(0, 0, 512, 512); const s = 512 / n;
  g.globalAlpha = 0.62; for (let i = 0; i < n; i++) { g.fillStyle = c1; g.fillRect(i * s, 0, s * 0.42, 512); g.fillRect(0, i * s, 512, s * 0.42); }
  g.globalAlpha = 0.85; for (let i = 0; i < n; i++) { g.fillStyle = c2; g.fillRect(i * s + s * 0.68, 0, s * 0.07, 512); g.fillRect(0, i * s + s * 0.68, 512, s * 0.07); } g.globalAlpha = 1; weave(g, r, 0.1, 8); });
const brocade = (base: string, gold: string) => tile('bro' + base + gold, (g, r) => { g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 8) { g.fillStyle = `rgba(255,190,200,${0.05 + r() * 0.05})`; g.fillRect(x, 0, 3, 512); g.fillStyle = 'rgba(20,0,8,.2)'; g.fillRect(x + 4, 0, 3, 512); }
  const mot = (x: number, y: number) => { g.save(); g.translate(x, y); g.fillStyle = gold; for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.ellipse(0, -21, 9, 19, 0, 0, 7); g.fill(); } g.fillStyle = base; g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); g.fillStyle = '#fff0b8'; g.beginPath(); g.arc(-2, -26, 4, 0, 7); g.arc(0, 0, 4, 0, 7); g.fill(); g.restore(); };
  for (const [x, y] of [[64, 64], [320, 64], [192, 192], [448, 192], [64, 320], [320, 320], [192, 448], [448, 448]]) mot(x, y); });
const buti = (base: string, dot: string) => tile('but' + base + dot, (g, r) => { g.fillStyle = base; g.fillRect(0, 0, 512, 512); weave(g, r, 0.1, 6);
  for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { const x = 42 + i * 85 + (j % 2) * 42, y = 42 + j * 85; g.fillStyle = dot; g.beginPath(); g.ellipse(x % 512, y, 7, 13, 0.5, 0, 7); g.fill(); g.beginPath(); g.arc((x + 11) % 512, y - 12, 4, 0, 7); g.fill(); } });
const twill = (base: string) => tile('twl' + base, (g, r) => { g.fillStyle = base; g.fillRect(0, 0, 512, 512); for (let i = -512; i < 512; i += 9) { g.save(); g.translate(i, 0); g.transform(1, 0, 1, 1, 0, 0); g.fillStyle = `rgba(255,255,255,${0.05 + r() * 0.1})`; g.fillRect(0, 0, 3, 512); g.fillStyle = 'rgba(0,0,20,.16)'; g.fillRect(4, 0, 3, 512); g.restore(); } });
const lay = (g: G, t: HTMLCanvasElement, x0 = -0.5, y0 = -0.7, x1 = 0.5, y1 = 0.3, k = 1) => { for (let y = y0; y < y1; y += TILE * k) for (let x = x0; x < x1; x += TILE * k) g.drawImage(t, x, y, TILE * k + 0.0006, TILE * k + 0.0006); };

// ---------------- shading + trim helpers ----------------
/** volume: one soft light from the upper right, dark turning edges, chin shadow, hem occlusion */
function volume(g: G, hw: number, top: number, bot: number, k = 1) {
  let q = g.createLinearGradient(-hw, 0, hw, 0);
  for (const [s, c] of [[0, `rgba(34,10,26,${0.58 * k})`], [0.2, `rgba(34,10,26,${0.26 * k})`], [0.46, 'rgba(34,10,26,0)'], [0.86, 'rgba(34,10,26,0)'], [1, `rgba(34,10,26,${0.3 * k})`]] as const) q.addColorStop(s, c);
  g.fillStyle = q; g.fillRect(-1, top - 0.2, 2, bot - top + 0.5);
  q = g.createRadialGradient(hw * 0.4, top + (bot - top) * 0.34, 0, hw * 0.4, top + (bot - top) * 0.34, hw * 0.95); q.addColorStop(0, `rgba(255,240,205,${0.26 * k})`); q.addColorStop(1, 'rgba(255,240,205,0)'); g.fillStyle = q; g.fillRect(-1, top - 0.2, 2, bot - top + 0.5);
  q = g.createLinearGradient(0, top, 0, top + 0.16); q.addColorStop(0, `rgba(30,8,22,${0.62 * k})`); q.addColorStop(1, 'rgba(30,8,22,0)'); g.fillStyle = q; g.fillRect(-1, top - 0.1, 2, 0.26);
  q = g.createLinearGradient(0, bot - 0.17, 0, bot); q.addColorStop(0, 'rgba(30,8,22,0)'); q.addColorStop(1, `rgba(30,8,22,${0.42 * k})`); g.fillStyle = q; g.fillRect(-1, bot - 0.17, 2, 0.3);
}
/** a soft crease: dark lens + a lit lip beside it */
function fold(g: G, x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, w: number, a = 0.3) {
  for (const [o, col] of [[0, `rgba(38,12,24,${a})`], [w * 0.9, `rgba(255,246,222,${a * 0.75})`]] as const) { g.beginPath(); g.moveTo(x0 + o, y0); g.quadraticCurveTo(cx + w + o, cy, x1 + o, y1); g.quadraticCurveTo(cx - w * (o ? -0.3 : 1) + o, cy, x0 + o, y0); g.closePath(); g.fillStyle = col; g.fill(); } }
const shape = (g: G, pts: number[][], fill: string | null, ink = 0.007) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) p.length === 4 ? g.quadraticCurveTo(p[0], p[1], p[2], p[3]) : g.lineTo(p[0], p[1]); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (ink) { g.lineWidth = ink; g.strokeStyle = INK; g.stroke(); } };
const clipTo = (g: G, pts: number[][], fn: () => void, ink = 0.0085) => { g.save(); shape(g, pts, null, 0); g.clip(); fn(); g.restore(); if (ink) shape(g, pts, null, ink); };
const seam = (g: G, x0: number, y0: number, x1: number, y1: number, col = 'rgba(255,240,200,.75)', w = 0.0035, d = 0.011) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / d)), an = Math.atan2(y1 - y0, x1 - x0); g.fillStyle = col; for (let i = 0; i < n; i++) { const t = (i + 0.2) / n; g.save(); g.translate(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t); g.rotate(an); g.fillRect(0, -w / 2, d * 0.6, w); g.restore(); } };
/** round metal / wooden button with a glint */
const stud = (g: G, x: number, y: number, r: number, col: string) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = r * 0.42; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(x + r * 0.25, y - r * 0.32, r * 0.3, 0, 7); g.fillStyle = 'rgba(255,255,255,.85)'; g.fill(); };
const smear = (g: G, x: number, y: number, rx: number, ry: number, rot: number, col: string) => { g.save(); g.translate(x, y); g.rotate(rot); for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse((k - 1.5) * rx * 0.35, (k % 2 - 0.5) * ry * 0.7, rx * (0.75 - k * 0.1), ry * (0.6 + (k % 3) * 0.2), 0, 0, 7); g.fillStyle = col; g.fill(); } g.restore(); };

type Ctx = {g: G; v: ProView; top: number; bot: number; hw: number};
const X = (c: Ctx) => (c.v === 'side' ? 0.075 : 0);

// ---------------- bodies (called inside the clipped silhouette) ----------------
export const PRO_BODY: Record<ProWho, (c: Ctx) => void> = {
  ...VIL_BODY,
  bholu: (c) => { const {g, top, bot, hw, v} = c, x = X(c);          // clay-stained homespun vest-kurta, check gamcha, tucked dhoti
    lay(g, cotton('#e6d6b4', 0.2));
    clipTo(g, [[-0.5, -0.1], [0, -0.075, 0.5, -0.115], [0.5, bot + 0.1], [-0.5, bot + 0.1]], () => { lay(g, cotton('#f4ead4', 0.12)); for (let i = -4; i < 5; i++) fold(g, i * 0.045, -0.1, i * 0.05 + 0.01, 0, i * 0.036, bot + 0.02, 0.008, 0.36); g.fillStyle = '#b8402a'; g.fillRect(-0.5, bot - 0.028, 1, 0.012); }, 0.009);
    if (v !== 'back') { shape(g, [[x - 0.052, top], [x, top + 0.16, x + 0.05, top]], '#3a2620', 0.007); seam(g, x, top + 0.09, x, -0.14, 'rgba(110,70,40,.8)'); for (const y of [top + 0.19, top + 0.26, top + 0.33]) stud(g, x + 0.013, y, 0.0095, '#8a5a34');
      clipTo(g, [[x - 0.155, -0.27], [x - 0.055, -0.275], [x - 0.06, -0.165], [x - 0.15, -0.17]], () => { lay(g, cotton('#d9c79f', 0.2)); g.fillStyle = 'rgba(40,14,20,.25)'; g.fillRect(-0.3, -0.275, 0.6, 0.02); }); seam(g, x - 0.15, -0.255, x - 0.06, -0.258); }
    for (const [a, b, r1, r2, q] of [[0.07, -0.2, 0.05, 0.026, -0.3], [-0.09, -0.33, 0.034, 0.018, 0.5], [0.1, -0.36, 0.024, 0.014, 0.2], [0.02, -0.14, 0.03, 0.013, 0]]) smear(g, a, b, r1, r2, q, 'rgba(150,72,38,.3)');
    fold(g, -0.13, -0.47, -0.1, -0.3, -0.05, -0.12, 0.012); fold(g, 0.14, -0.46, 0.13, -0.3, 0.07, -0.13, 0.012); fold(g, -0.03, -0.24, 0.0, -0.17, 0.05, -0.11, 0.008);
    // gamcha round the neck, one end hanging in front
    const gm = check('#c93c2c', '#8e1f1c', '#fbe9c8', 5);
    clipTo(g, v === 'back' ? [[-0.2, top - 0.02], [0, top + 0.13, 0.2, top - 0.02], [0.2, top - 0.08], [-0.2, top - 0.08]] : [[-0.2, top + 0.0], [-0.11, top + 0.12, x + 0.02, top + 0.105], [x + 0.12, top + 0.1, 0.2, top - 0.01], [0.2, top - 0.08], [-0.2, top - 0.08]], () => { lay(g, gm, -0.5, -0.7, 0.5, 0.3, 0.7); fold(g, -0.16, top + 0.01, -0.02, top + 0.09, 0.15, top + 0.01, 0.012, 0.42); }, 0.0105);
    if (v !== 'back') { clipTo(g, [[x + 0.045, top + 0.075], [x + 0.125, top + 0.06], [x + 0.137, -0.235], [x + 0.052, -0.215]], () => { lay(g, gm, -0.5, -0.7, 0.5, 0.3, 0.7); fold(g, x + 0.09, top + 0.08, x + 0.075, -0.36, x + 0.095, -0.22, 0.009, 0.5); }, 0.0105); for (let i = 0; i < 6; i++) { g.fillStyle = '#fbe9c8'; g.fillRect(x + 0.055 + i * 0.0135, -0.222 - i * 0.003, 0.006, 0.026); } }
    volume(g, hw, top, bot); },
  seth: (c) => { const {g, top, bot, hw, v} = c, x = X(c);           // silk kurta, maroon-gold brocade waistcoat over a big belly, gold chain
    lay(g, cotton('#f2e2b8', 0.07)); for (const s of [-1, 1]) fold(g, s * 0.21, -0.2, s * 0.2, -0.05, s * 0.16, bot, 0.012, 0.3);
    seam(g, -0.4, bot - 0.02, 0.4, bot - 0.02, 'rgba(200,140,40,.9)', 0.008, 0.016);
    const br = brocade('#7c1a30', '#dca53a');
    if (v === 'back') clipTo(g, [[-0.5, top - 0.1], [0.5, top - 0.1], [0.5, -0.045], [-0.5, -0.045]], () => { lay(g, br); fold(g, 0, top + 0.05, 0.01, -0.3, 0, -0.05, 0.006, 0.4); }, 0.011);
    else { for (const s of v === 'side' ? [-1] : [-1, 1]) clipTo(g, [[s * 0.5, top - 0.1], [x + s * 0.075, top - 0.02], [x + s * 0.022, top + 0.2], [x + s * 0.026, -0.1], [x + s * 0.07, -0.035], [s * 0.5, -0.05]], () => { lay(g, br); fold(g, s * 0.15, -0.44, s * 0.19, -0.27, s * 0.1, -0.1, 0.012, 0.35); }, 0.0115);
      for (const s of [-1, 1]) { seam(g, x + s * 0.083, top + 0.0, x + s * 0.034, top + 0.2, '#f6d884', 0.007, 0.013); seam(g, x + s * 0.034, top + 0.2, x + s * 0.038, -0.1, '#f6d884', 0.007, 0.013); }
      for (const y of [top + 0.24, top + 0.32, top + 0.4]) stud(g, x + 0.036, y, 0.0135, '#f0c04a');
      shape(g, [[x - 0.06, top - 0.01], [x + 0.06, top - 0.01], [x + 0.045, top + 0.05], [x - 0.045, top + 0.05]], '#fbf0d0', 0.007); stud(g, x, top + 0.03, 0.008, '#f0c04a');
      // pocket with pens + folded handkerchief
      if (v === 'front') { shape(g, [[-0.175, -0.36], [-0.09, -0.37], [-0.087, -0.352], [-0.172, -0.342]], '#5a1222', 0.006); for (const [a, k] of [[-0.155, '#2f6fae'], [-0.133, '#d9dee4']] as const) { g.fillStyle = k; g.fillRect(a, -0.4, 0.011, 0.038); g.fillStyle = INK; g.fillRect(a, -0.403, 0.011, 0.005); } shape(g, [[-0.118, -0.362], [-0.108, -0.4], [-0.094, -0.368]], '#fff6e0', 0.005); }
      // heavy chain: alternating links with glints, locket on the belly
      for (let i = 0; i <= 22; i++) { const u = i / 22 * 2 - 1, cx = x + u * 0.118, cy = top + 0.225 - u * u * 0.195; g.save(); g.translate(cx, cy); g.rotate(u * 1.25); g.beginPath(); g.ellipse(0, 0, 0.0105, 0.0072, 0, 0, 7); g.fillStyle = i % 2 ? '#ffd766' : '#dc9f2a'; g.fill(); g.lineWidth = 0.0034; g.strokeStyle = '#5a3408'; g.stroke(); g.restore(); }
      stud(g, x, top + 0.253, 0.027, '#f6c444'); g.fillStyle = '#8a5210'; g.font = '900 0.03px sans-serif'; g.beginPath(); g.arc(x, top + 0.253, 0.012, 0, 7); g.fill(); g.beginPath(); g.arc(x + 0.005, top + 0.246, 0.005, 0, 7); g.fillStyle = '#ffe9a8'; g.fill(); }
    volume(g, hw, top, bot, 0.95); },
  dadi: (c) => { const {g, top, bot, hw, v} = c, x = X(c);           // Banarasi saree: pleats, gold border, pallu across the chest
    lay(g, cotton('#b5452f', 0.12)); clipTo(g, [[-0.5, -0.27], [0, -0.245, 0.5, -0.285], [0.5, 0.3], [-0.5, 0.3]], () => { lay(g, buti('#2f7a5c', '#e8c050')); for (let i = -5; i < 6; i++) fold(g, i * 0.03, -0.26, i * 0.045, -0.1, i * 0.052, bot + 0.02, 0.0085, 0.42); g.fillStyle = '#d9a432'; g.fillRect(-0.5, bot - 0.062, 1, 0.045); seam(g, -0.4, bot - 0.04, 0.4, bot - 0.04, '#8a2a20', 0.013, 0.026); }, 0.009);
    clipTo(g, v === 'back' ? [[-0.3, top - 0.1], [0.3, top - 0.1], [0.19, -0.02], [-0.02, 0.03], [-0.3, -0.2]] : [[-0.3, top - 0.1], [0.02, top - 0.1], [x + 0.21, -0.27], [x + 0.18, -0.15], [-0.3, -0.36]], () => { lay(g, buti('#34866a', '#f0cc60')); for (let i = 0; i < 5; i++) fold(g, -0.2 + i * 0.05, top + i * 0.01, -0.02 + i * 0.03, -0.38 + i * 0.03, 0.17, -0.25 + i * 0.02, 0.009, 0.4); }, 0.0105);
    if (v !== 'back') { g.save(); g.translate(-0.17, -0.375); g.rotate(0.56); g.fillStyle = '#d9a432'; g.fillRect(-0.12, -0.016, 0.54, 0.034); seam(g, -0.1, 0.001, 0.42, 0.001, '#8a2a20', 0.011, 0.024); g.restore();
      for (let i = 0; i < 13; i++) { const u = i / 12 * 2 - 1; stud(g, x + u * 0.07, top + 0.105 - u * u * 0.075, 0.0068, i % 3 ? '#f0c04a' : '#b3202a'); } }
    volume(g, hw, top, bot); },
  munna: (c) => { const {g, top, bot, hw, v} = c, x = X(c);          // school shirt, striped tie, belt, satchel straps
    lay(g, cotton('#a5cdea', 0.08)); clipTo(g, [[-0.5, -0.13], [0.5, -0.135], [0.5, 0.3], [-0.5, 0.3]], () => { lay(g, twill('#27406e')); fold(g, 0, -0.1, 0.005, 0, 0, bot, 0.008, 0.5); fold(g, -0.09, -0.11, -0.1, 0, -0.12, bot, 0.008, 0.35); }, 0.009);
    g.fillStyle = '#3a2418'; g.fillRect(-0.5, -0.15, 1, 0.032); g.fillStyle = 'rgba(255,230,190,.25)'; g.fillRect(-0.5, -0.148, 1, 0.005);
    if (v !== 'back') { shape(g, [[x - 0.028, -0.158], [x + 0.028, -0.158], [x + 0.028, -0.112], [x - 0.028, -0.112]], '#d8b054', 0.007); shape(g, [[x - 0.085, top], [x, top + 0.075], [x - 0.045, top + 0.1]], '#d6ebf8', 0.007); shape(g, [[x + 0.085, top], [x, top + 0.075], [x + 0.045, top + 0.1]], '#d6ebf8', 0.007);
      clipTo(g, [[x - 0.02, top + 0.07], [x + 0.02, top + 0.07], [x + 0.036, -0.23], [x, -0.185], [x - 0.036, -0.23]], () => { g.fillStyle = '#a8242a'; g.fillRect(-0.5, -0.7, 1, 1); g.save(); g.translate(x, 0); g.rotate(-0.6); g.fillStyle = '#f0c04a'; for (let y = -0.6; y < 0; y += 0.052) g.fillRect(-0.3, y, 0.9, 0.013); g.restore(); }, 0.008);
      shape(g, [[-0.135, -0.36], [-0.06, -0.365], [-0.062, -0.27], [-0.132, -0.268]], '#94bfe0', 0.006); shape(g, [[-0.118, -0.35], [-0.078, -0.352], [-0.08, -0.31], [-0.098, -0.295], [-0.116, -0.31]], '#f4d25a', 0.005); }
    for (const s of v === 'side' ? [-0.4] : [-1, 1]) clipTo(g, [[s * 0.15, top - 0.05], [s * 0.1, top - 0.05], [s * 0.112, -0.2], [s * 0.158, -0.2]], () => { lay(g, twill('#c86a26')); seam(g, s * 0.112, top, s * 0.122, -0.2); seam(g, s * 0.14, top, s * 0.147, -0.2); }, 0.008);
    fold(g, 0.1, -0.36, 0.085, -0.26, 0.05, -0.16, 0.009); volume(g, hw, top, bot, 0.9); },
  grahak: (c) => { const {g, top, bot, hw, v} = c, x = X(c);         // rolled check shirt, vest showing, worn trousers, jute strap
    lay(g, check('#4a7ab8', '#234a84', '#f0dcae', 4)); clipTo(g, [[-0.5, -0.09], [0.5, -0.1], [0.5, 0.3], [-0.5, 0.3]], () => { lay(g, twill('#5a4e40')); fold(g, 0, -0.08, 0, 0, 0, bot, 0.008, 0.5); }, 0.009);
    g.fillStyle = '#2c1c14'; g.fillRect(-0.5, -0.11, 1, 0.027);
    if (v !== 'back') { stud(g, x, -0.096, 0.017, '#d0a850'); shape(g, [[x - 0.05, top - 0.01], [x, top + 0.13], [x + 0.05, top - 0.01]], '#f7efdc', 0.007); shape(g, [[x - 0.095, top], [x - 0.02, top + 0.1], [x - 0.078, top + 0.125]], '#6a96cc', 0.008); shape(g, [[x + 0.095, top], [x + 0.02, top + 0.1], [x + 0.078, top + 0.125]], '#6a96cc', 0.008);
      g.fillStyle = 'rgba(20,10,30,.4)'; g.fillRect(x + 0.004, top + 0.13, 0.005, 0.33); for (const y of [top + 0.18, top + 0.26, top + 0.34, top + 0.42]) stud(g, x + 0.02, y, 0.0088, '#f3ead4');
      clipTo(g, [[x + 0.05, -0.37], [x + 0.145, -0.375], [x + 0.143, -0.265], [x + 0.097, -0.25], [x + 0.052, -0.262]], () => { lay(g, check('#4a7ab8', '#234a84', '#f0dcae', 4), -0.46, -0.66); g.fillStyle = 'rgba(20,10,30,.3)'; g.fillRect(-0.3, -0.38, 0.8, 0.028); }, 0.0065); }
    clipTo(g, [[-0.22, top - 0.05], [-0.16, top - 0.06], [0.24, -0.16], [0.22, -0.1]], () => { lay(g, cotton('#b98c4e', 0.4)); seam(g, -0.19, top, 0.22, -0.13); }, 0.009);
    fold(g, -0.14, -0.43, -0.1, -0.3, -0.06, -0.13, 0.012); fold(g, 0.13, -0.3, 0.1, -0.2, 0.06, -0.12, 0.01); volume(g, hw, top, bot); },
  didi: (c) => { const {g, top, bot, hw, v} = c, x = X(c);           // embroidered kurti, mirror-work yoke, dupatta
    lay(g, buti('#b8246a', '#f2b53a')); for (let i = -3; i < 4; i++) fold(g, i * 0.05, -0.22, i * 0.058, -0.08, i * 0.07, bot, 0.01, 0.38);
    g.fillStyle = '#f0b030'; g.fillRect(-0.5, bot - 0.058, 1, 0.038); for (let i = -7; i < 8; i++) stud(g, i * 0.036, bot - 0.039, 0.0105, i % 2 ? '#dff4f8' : '#2f9a8c');
    if (v !== 'back') { clipTo(g, [[x - 0.095, top], [x + 0.095, top], [x + 0.06, top + 0.2], [x, top + 0.25], [x - 0.06, top + 0.2]], () => { lay(g, cotton('#2f8f86', 0.12)); }, 0.009); for (let r = 0; r < 3; r++) for (let i = -2 + r; i <= 2 - r; i++) stud(g, x + i * 0.03, top + 0.075 + r * 0.055, 0.0105, r % 2 ? '#f2b53a' : '#e6f8fa');
      clipTo(g, [[0.04, top - 0.08], [0.24, top - 0.05], [0.26, bot], [0.15, bot - 0.02], [0.115, -0.3]], () => { lay(g, cotton('#f4a63a', 0.1)); for (let i = 0; i < 4; i++) fold(g, 0.1 + i * 0.03, top, 0.145 + i * 0.02, -0.28, 0.17 + i * 0.022, bot, 0.008, 0.45); g.fillStyle = '#b8246a'; g.fillRect(0, bot - 0.05, 0.4, 0.014); }, 0.0105); }
    volume(g, hw, top, bot); },
  lineman: (c) => { const {g, top, bot, hw, v} = c, x = X(c);        // hi-vis vest, reflective tape, tool belt
    lay(g, twill('#35568a')); clipTo(g, v === 'back' ? [[-0.5, top - 0.1], [0.5, top - 0.1], [0.5, -0.12], [-0.5, -0.12]] : [[-0.5, top - 0.1], [x - 0.07, top - 0.02], [x - 0.012, top + 0.17], [x - 0.012, -0.12], [-0.5, -0.12], [-0.5, 0], [0.5, 0], [0.5, -0.12], [x + 0.012, -0.12], [x + 0.012, top + 0.17], [x + 0.07, top - 0.02], [0.5, top - 0.1]], () => { lay(g, cotton('#ee6a1c', 0.12)); for (const y of [-0.36, -0.24]) { g.fillStyle = '#f4e04a'; g.fillRect(-0.5, y - 0.008, 1, 0.056); g.fillStyle = '#dfe8ea'; g.fillRect(-0.5, y, 1, 0.04); for (let i = -20; i < 20; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.7)' : 'rgba(110,130,140,.35)'; g.fillRect(i * 0.014, y, 0.008, 0.04); } } }, 0.0105);
    g.fillStyle = '#5a361c'; g.fillRect(-0.5, -0.115, 1, 0.045); seam(g, -0.3, -0.107, 0.3, -0.107); if (v !== 'back') { stud(g, x, -0.093, 0.022, '#c8ccd0'); shape(g, [[x + 0.07, -0.1], [x + 0.145, -0.1], [x + 0.135, 0.0], [x + 0.08, 0.0]], '#74451f', 0.008); shape(g, [[x + 0.088, -0.15], [x + 0.102, -0.15], [x + 0.102, -0.09], [x + 0.088, -0.09]], '#d8332a', 0.005); shape(g, [[x + 0.115, -0.14], [x + 0.127, -0.14], [x + 0.127, -0.09], [x + 0.115, -0.09]], '#c8ccd0', 0.005); }
    fold(g, -0.14, -0.45, -0.12, -0.3, -0.08, -0.13, 0.011); volume(g, hw, top, bot); },
};

// ---------------- headgear (origin = head centre) ----------------
const hvol = (g: G, hw: number, y0: number, y1: number) => { let q = g.createLinearGradient(-hw, 0, hw, 0); q.addColorStop(0, 'rgba(26,6,16,.6)'); q.addColorStop(0.32, 'rgba(26,6,16,.16)'); q.addColorStop(0.62, 'rgba(255,244,214,.24)'); q.addColorStop(0.8, 'rgba(26,6,16,0)'); q.addColorStop(1, 'rgba(26,6,16,.36)'); g.fillStyle = q; g.fillRect(-1, -1, 2, 2);
  q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, 'rgba(255,240,210,.2)'); q.addColorStop(0.5, 'rgba(26,6,16,0)'); q.addColorStop(1, 'rgba(26,6,16,.5)'); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); };
export const PRO_HAT: Partial<Record<ProWho, (g: G, v: ProView) => void>> = {
  ...VIL_HAT,
  bholu: (g, v) => {   // pagdi: crossed wraps of coarse orange cloth, loose tail
    const s = v === 'side' ? 0.02 : 0, cloth = cotton('#dc6e2c', 0.24);
    clipTo(g, [[HX * 0.82, -0.17], [HX * 1.42, -0.19, HX * 1.5, 0.0], [HX * 1.34, 0.05], [HX * 1.1, -0.04, HX * 0.8, -0.07]], () => { lay(g, cloth, -0.6, -0.6, 0.6, 0.3); fold(g, HX, -0.13, HX * 1.3, -0.1, HX * 1.38, 0.02, 0.013, 0.5); hvol(g, 0.4, -0.3, 0.08); }, 0.016);
    const O = [[-HX * 1.13, -0.075], [-HX * 1.32, -0.29, -HX * 0.52, -0.395], [s, -0.45, HX * 0.6, -0.385], [HX * 1.32, -0.27, HX * 1.13, -0.07], [s, -0.155, -HX * 1.13, -0.075]];
    clipTo(g, O, () => { lay(g, cloth, -0.6, -0.6, 0.6, 0.3); for (let i = 0; i < 6; i++) { fold(g, -HX * 1.2, -0.09 - i * 0.047, s - 0.02, -0.16 - i * 0.056, HX * 0.95, -0.27 - i * 0.03, 0.013, 0.52); if (i < 4) fold(g, HX * 1.2, -0.09 - i * 0.05, s + 0.04, -0.15 - i * 0.046, -HX * 0.5, -0.3 - i * 0.025, 0.011, 0.38); }
      seam(g, -HX * 1.1, -0.105, s, -0.15, '#ffd890', 0.007, 0.018); seam(g, s, -0.15, HX * 1.1, -0.1, '#ffd890', 0.007, 0.018); hvol(g, HX * 1.2, -0.42, -0.08); }, PRO_OUT); },
  seth: (g, v) => {    // velvet topi with a zari band and a jewel
    const O = [[-HX * 0.98, -0.115], [-HX * 0.86, -0.3], [-HX * 0.4, -0.355, 0, -0.35], [HX * 0.45, -0.355, HX * 0.88, -0.29], [HX * 1.0, -0.095], [0, -0.138, -HX * 0.98, -0.1]];
    clipTo(g, O, () => { lay(g, tile('velvet', (q, r) => { q.fillStyle = '#6a1628'; q.fillRect(0, 0, 512, 512); for (let i = 0; i < 9000; i++) { q.fillStyle = r() > 0.5 ? 'rgba(255,150,160,.1)' : 'rgba(20,0,6,.16)'; q.fillRect(r() * 512, r() * 512, 2, 5); } }), -0.6, -0.6, 0.6, 0.3);
      g.save(); g.translate(0, 0); shape(g, [[-0.4, -0.18], [0, -0.235, 0.4, -0.17], [0.4, -0.05], [-0.4, -0.05]], '#d9a02e', 0.006); for (let i = -7; i < 8; i++) { const px = i * 0.037, py = -0.165 + px * px * 0.55; stud(g, px, py, 0.0115, i % 2 ? '#fff0b0' : '#b3202a'); } g.restore(); hvol(g, HX, -0.36, -0.08); }, PRO_OUT);
    if (v !== 'back') { stud(g, 0.02, -0.236, 0.026, '#2fa87a'); for (let k = 0; k < 8; k++) stud(g, 0.02 + Math.cos(k * 0.785) * 0.037, -0.236 + Math.sin(k * 0.785) * 0.037, 0.0068, '#ffd766'); } },
  dadi: (g, v) => {    // pallu drawn over the hair, gold border framing the face
    const O = [[-HX * 1.17, 0.2], [-HX * 1.32, -0.24, -0.02, -0.335], [HX * 1.28, -0.27, HX * 1.17, 0.19], [HX * 0.99, 0.21], [HX * 1.05, -0.1, 0.03, -0.2], [-HX * 1.02, -0.13, -HX * 0.97, 0.22]];
    const F = v === 'back' ? [[-HX * 1.17, 0.26], [-HX * 1.32, -0.28, 0, -0.335], [HX * 1.32, -0.28, HX * 1.17, 0.26], [0, 0.34, -HX * 1.17, 0.26]] : O;
    clipTo(g, F, () => { lay(g, buti('#2f7a5c', '#e8c050'), -0.6, -0.6, 0.6, 0.4); fold(g, -HX, 0.12, -HX * 1.12, -0.13, -0.05, -0.29, 0.013, 0.5); fold(g, HX, 0.12, HX * 1.12, -0.12, 0.08, -0.28, 0.013, 0.5); if (v !== 'back') { for (let i = 0; i <= 40; i++) { const a = Math.PI * (1.06 + 0.88 * 0) + Math.PI * i / 40; const px = Math.cos(a) * HX * 1.05, py = 0.02 + Math.sin(a) * 0.235; stud(g, px, py + 0.0, 0.0125, i % 2 ? '#f2c24a' : '#c4882a'); } } hvol(g, HX * 1.2, -0.33, 0.24); }, PRO_OUT); },
  grahak: (g, v) => {  // red check gamcha tied round the head, knot + ends at the side
    const ck = check('#d04436', '#8c1f1e', '#fbe9c8', 5);
    for (const e of [[[HX * 0.92, -0.14], [HX * 1.44, -0.24], [HX * 1.5, -0.14], [HX * 1.0, -0.075]], [[HX * 0.95, -0.12], [HX * 1.42, 0.0], [HX * 1.28, 0.07], [HX * 0.9, -0.06]]]) clipTo(g, e, () => { lay(g, ck, -0.6, -0.6, 0.6, 0.3, 0.7); hvol(g, 0.42, -0.3, 0.06); }, 0.015);
    clipTo(g, [[-HX * 1.08, -0.045], [-HX * 1.2, -0.29, 0, -0.325], [HX * 1.2, -0.3, HX * 1.1, -0.05], [0, -0.15, -HX * 1.08, -0.045]], () => { lay(g, ck, -0.6, -0.6, 0.6, 0.3, 0.7); for (let i = 0; i < 4; i++) fold(g, -HX * 1.12, -0.07 - i * 0.05, 0, -0.17 - i * 0.045, HX * 1.05, -0.095 - i * 0.045, 0.011, 0.46); hvol(g, HX * 1.15, -0.32, -0.05); }, PRO_OUT); stud(g, HX * 0.99, -0.112, 0.036, '#b8322a'); void v; },
  lineman: (g, v) => { // site helmet: ribs, brim, badge lamp, hard highlights
    const dome = () => [[-HX * 1.1, -0.095], [-HX * 1.12, -0.37, 0, -0.385], [HX * 1.12, -0.37, HX * 1.1, -0.095]];
    clipTo(g, dome(), () => { g.fillStyle = '#f2b51c'; g.fillRect(-1, -1, 2, 2); for (const x of [-0.09, 0, 0.09]) { g.fillStyle = 'rgba(90,40,0,.34)'; g.fillRect(x - 0.014, -0.4, 0.007, 0.32); g.fillStyle = 'rgba(255,250,210,.6)'; g.fillRect(x - 0.006, -0.4, 0.007, 0.32); } hvol(g, HX * 1.1, -0.38, -0.1); g.beginPath(); g.ellipse(HX * 0.42, -0.285, 0.05, 0.022, -0.5, 0, 7); g.fillStyle = 'rgba(255,255,255,.75)'; g.fill(); for (const [a, b, l] of [[-0.12, -0.2, 0.03], [0.14, -0.17, 0.022], [-0.05, -0.31, 0.02]]) { g.fillStyle = 'rgba(80,40,10,.5)'; g.fillRect(a, b, l, 0.004); } }, PRO_OUT);
    shape(g, [[-HX * 1.24, -0.075], [0, -0.165, HX * 1.24, -0.075], [HX * 1.12, -0.035], [0, -0.115, -HX * 1.12, -0.035]], '#d9940e', 0.014); if (v !== 'back') { stud(g, 0, -0.185, 0.04, '#dfe6ea'); stud(g, 0, -0.185, 0.024, '#fff6cf'); } },
};

/** painting helpers for the other cast files */
export const HELP = {tile, weave, cotton, check, brocade, buti, twill, lay, volume, fold, shape, clipTo, seam, stud, smear, hvol};

// ---------------- face extras (drawn with the face layer; origin = face centre) ----------------
export const PRO_ACC: Partial<Record<ProWho, (g: G) => void>> = {
  ...VIL_ACC,
  bholu: (g) => {      // soft grey walrus moustache with strands, clay smudges, crow's feet
    shape(g, [[0, 0.04], [-0.05, 0.026, -0.092, 0.062], [-0.112, 0.084, -0.108, 0.106], [-0.066, 0.092, 0, 0.082], [0.066, 0.092, 0.108, 0.106], [0.112, 0.084, 0.092, 0.062], [0.05, 0.026, 0, 0.04]], '#b3aca4', 0.0095);
    for (let i = -6; i < 7; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.6)' : 'rgba(50,40,40,.45)'; g.save(); g.translate(i * 0.0145, 0.05 + Math.abs(i) * 0.0032); g.rotate(-i * 0.13); g.fillRect(-0.0014, 0, 0.0028, 0.031); g.restore(); }
    for (const [x, y, r] of [[-0.142, 0.035, 0.036], [0.15, 0.074, 0.028]]) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(176,92,48,.5)'); q.addColorStop(0.55, 'rgba(176,92,48,.26)'); q.addColorStop(1, 'rgba(176,92,48,0)'); g.fillStyle = q; g.beginPath(); g.ellipse(x, y, r, r * 0.6, x < 0 ? -0.5 : 0.6, 0, 7); g.fill(); } for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { g.save(); g.translate(s * 0.128, 0.0); g.rotate(s * k * 0.45); g.fillStyle = 'rgba(60,40,40,.45)'; g.fillRect(s > 0 ? 0 : -0.022, -0.0015, 0.022, 0.003); g.restore(); } },
  seth: (g) => {       // waxed curled moustache, tilak, gold ear studs
    for (const s of [-1, 1]) { shape(g, [[0, 0.05], [s * 0.05, 0.022, s * 0.104, 0.056], [s * 0.15, 0.064, s * 0.142, 0.012], [s * 0.176, 0.082, s * 0.106, 0.088], [s * 0.045, 0.088, 0, 0.069]], '#1c1210', 0.005); g.beginPath(); g.ellipse(s * 0.066, 0.051, 0.025, 0.0055, s * 0.25, 0, 7); g.fillStyle = 'rgba(255,255,255,.35)'; g.fill(); }
    g.beginPath(); g.ellipse(0, -0.103, 0.009, 0.027, 0, 0, 7); g.fillStyle = '#c4261c'; g.fill(); g.beginPath(); g.arc(0, -0.086, 0.005, 0, 7); g.fillStyle = '#ffd766'; g.fill(); },
  dadi: (g) => { for (const s of [-1, 1]) for (const k of [0, 1]) { g.beginPath(); g.moveTo(s * (0.105 + k * 0.022), 0.078 - k * 0.012); g.quadraticCurveTo(s * (0.127 + k * 0.022), 0.1, s * (0.11 + k * 0.022), 0.127); g.lineWidth = 0.0045; g.strokeStyle = 'rgba(80,50,50,.55)'; g.stroke(); } stud(g, 0, -0.082, 0.0125, '#c4261c'); stud(g, 0.017, 0.046, 0.0065, '#ffd766'); },
  munna: (g) => { for (const [x, y] of [[-0.13, 0.03], [-0.11, 0.045], [-0.143, 0.05], [0.13, 0.03], [0.112, 0.046], [0.145, 0.049]]) { g.beginPath(); g.arc(x, y, 0.0045, 0, 7); g.fillStyle = 'rgba(170,90,60,.55)'; g.fill(); } g.save(); g.translate(0.158, -0.055); g.rotate(0.5); g.beginPath(); g.roundRect(-0.03, -0.011, 0.06, 0.022, 0.009); g.fillStyle = '#e6b58a'; g.fill(); g.lineWidth = 0.005; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#f4d6b6'; g.fillRect(-0.01, -0.008, 0.02, 0.016); g.restore(); },
  grahak: (g) => { shape(g, [[0, 0.046], [-0.03, 0.034, -0.066, 0.053], [-0.074, 0.072], [-0.03, 0.066, 0, 0.069], [0.03, 0.066, 0.074, 0.072], [0.066, 0.053], [0.03, 0.034, 0, 0.046]], '#1e1512', 0.006); for (let i = 0; i < 46; i++) { const a = 0.35 + (i % 23) / 23 * 2.45, r = 0.15 + (i % 5) * 0.012; g.fillStyle = 'rgba(40,34,44,.34)'; g.fillRect(Math.cos(a) * r, 0.0 + Math.sin(a) * r * 0.95, 0.003, 0.006); } },
  didi: (g) => { stud(g, 0, -0.086, 0.0125, '#c41a4a'); for (const s of [-1, 1]) { stud(g, s * 0.205, 0.075, 0.015, '#f2b53a'); stud(g, s * 0.205, 0.106, 0.0105, '#2f9a8c'); g.beginPath(); g.moveTo(s * 0.107, -0.012); g.lineTo(s * 0.128, -0.029); g.lineWidth = 0.007; g.strokeStyle = INK; g.stroke(); } },
  lineman: (g) => { shape(g, [[0, 0.046], [-0.035, 0.032, -0.082, 0.056], [-0.09, 0.09], [-0.05, 0.07, 0, 0.072], [0.05, 0.07, 0.09, 0.09], [0.082, 0.056], [0.035, 0.032, 0, 0.046]], '#1e1512', 0.006); smear(g, -0.14, 0.045, 0.027, 0.01, -0.3, 'rgba(40,36,44,.42)'); },
};
