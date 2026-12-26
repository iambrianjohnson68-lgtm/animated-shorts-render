// 11 penicillin - story clock, moments, places and camera. Every place is its own set at its own x offset (metres); the camera cuts between them.
import {TOTAL, type V3} from '../../engine/core/clock';
import {SHOT_REAL, SHOT_START, WORDS_REAL, END_REAL} from './timeline';
export type P3 = V3;
const norm = (s: string) => s.normalize('NFC').replace(/[\u0964\u0965]|[^\u0900-\u097Fa-z0-9]/gi, '');
export const endOf = (n: string) => { const L = Object.entries(SHOT_REAL).sort((a, b) => a[1] - b[1]), i = L.findIndex((q) => q[0] === n); return i + 1 < L.length ? L[i + 1][1] : END_REAL; };
export const TW = (shot: string, word: string, n = 1) => { const a = SHOT_REAL[shot], b = endOf(shot); let k = 0; for (const w of WORDS_REAL) if (w[1] >= a - 0.01 && w[1] < b - 0.01 && norm(w[0]) === norm(word) && ++k === n) return w[1]; throw new Error(`word ${word} not in ${shot}`); };
export const R: Record<string, number> = SHOT_REAL, END = END_REAL;
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); }, mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const seg = (t: number, a: number, b: number) => sm((t - a) / Math.max(1e-3, b - a)), rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const back = (u: number) => { const q = cl(u); return q <= 0 ? 0 : 1 + 2.2 * (q - 1) ** 3 + 1.2 * (q - 1) ** 2; };
/** where each set stands */
export const OX = {garden: 0, ward: 100, lab: 200, plant: 300, market: 400, war: 500, tent: 600, depot: 700, wound: -200, dish: -300};
export type SetK = keyof typeof OX;
export const THORN: P3 = [0.02, 1.14, 1.02];
const w = TW;
// ---- moments (each success stands for a while; each failure waits for its own word) ----
export const T = {
  bed: w('hook', 'और') - 0.12, inWound: w('germ', 'कीटाणु') - 0.1, dive: w('germ', 'घुसते') - 0.2, flood: w('germ', 'पूरे') - 0.1, spread: w('germ', 'फैल') - 0.1,
  dish: w('mold', 'जहाँ') - 0.1, grow: w('mold', 'जहाँ') - 0.05, die: w('mold', 'वहाँ') + 0.1, dead1: w('mold', 'जाते') + 0.35, pour: w('make', 'आपने') - 0.05, vial: w('make', 'दवा') - 0.1,
  shot: w('give', 'दवा') - 0.1, shot1: w('give', 'दी') + 0.2, day: w('give', 'एक') - 0.05, cure: w('give', 'बुखार') - 0.05, up: w('give', 'उतर') - 0.1, last: w('less', 'थोड़ी') - 0.1,
  urine: w('again', 'पेशाब') - 0.1, drawn: w('again', 'निकाली') + 0.1, redo: w('again', 'और') - 0.1, day5: w('dead', 'पाँचवें') - 0.1, out: w('dead', 'ख़त्म') - 0.05, gone: w('dead', 'नहीं') - 0.05,
  many: w('know', 'बहुत') - 0.1, film: w('surf', 'ऊपरी') - 0.15, little: w('surf', 'बहुत') - 0.05, tanks: w('tank', 'बड़ी-बड़ी') - 0.2, air: w('tank', 'हवा') - 0.1, fill0: w('tank', 'फफूँदी') - 0.1, fill1: w('tank', 'लगी') + 0.1,
  tap: w('weak', 'दवा') - 0.1, poor: w('weak', 'कम') - 0.05, weak: w('weak', 'कमज़ोर') - 0.1, fly: R.world + 0.05, stall: R.melon - 0.05, rot: w('melon', 'सड़े') - 0.25, shine: w('melon', 'खरबूज़े') - 0.1,
  boom0: w('war', 'विश्व') - 0.1, hit: w('war', 'घायल') - 0.1, venom: w('sick', 'ज़हर') - 0.15, memory: w('sick', 'जिससे') - 0.05, crates: w('save', 'दवा') - 0.2, count: w('save', 'तेईस') - 0.1, home: w('save', 'और') - 0.06,
  name: w('name', 'पेनिसिलिन') - 0.12, photo: w('end', 'रमेश') - 0.1, people: w('end', 'पर') - 0.06, wave: w('end', 'करोड़ों') - 0.15,
};
type Key = [number, V3, V3, number]; type Grp = {t: number; set: SetK; night?: number; dusk?: number; keys: Key[]};
const F0: [V3, V3, number] = [[0.14, 1.17, 1.68], [0.1, 1.15, 0.4], 50];
/** the flight, scene by scene, in the set's own coordinates */
const G: Grp[] = [
  {t: 0, set: 'garden', keys: [[0, ...F0], [0.5, [0.16, 1.3, 2.0], [0.06, 1.2, 0.2], 50], [1.35, [0.1, 1.42, 3.35], [-0.12, 1.02, 0], 46], [w('hook', 'घाव'), [0.3, 1.45, 2.75], [0.2, 1.12, 0], 44], [T.bed + 0.1, [0.36, 1.46, 2.55], [0.28, 1.14, 0], 44]]},
  {t: T.bed, set: 'ward', keys: [[T.bed, [1.5, 2.75, 3.7], [-0.25, 0.62, 0], 46], [w('hook', 'लगा') + 0.3, [0.5, 2.15, 2.75], [-0.42, 0.66, 0], 46], [w('germ', 'ऐसे'), [2.6, 2.0, 4.9], [0.1, 0.95, -1.2], 50], [T.inWound, [2.3, 1.85, 4.5], [0.2, 0.98, -1.2], 50]]},
  {t: T.inWound, set: 'wound', keys: [[T.inWound, [0.6, 4.4, 5.6], [0, -0.2, 0.2], 50], [T.dive, [0.2, 2.5, 2.9], [0, -1.2, 0], 52], [T.dive + 0.55, [0.02, -2.2, 0.35], [0, -6.6, -1.3], 62], [T.flood + 0.15, [0, -6.0, -0.7], [0, -8.7, -6.5], 66], [T.spread, [0.25, -8.3, -5.6], [0, -8.9, -18], 64], [R.mold, [0, -8.75, -11.5], [0, -9.0, -28], 62]]},
  {t: R.mold, set: 'lab', keys: [[R.mold, [1.5, 1.95, 3.9], [0.1, 1.05, -0.2], 46], [T.dish, [0.35, 1.62, 2.1], [0.0, 1.12, 0.0], 44]]},
  {t: T.dish, set: 'dish', keys: [[T.dish, [0.3, 6.6, 4.6], [0, 0, 0.5], 48], [T.die, [1.7, 3.5, 4.3], [0.7, 0, 0.9], 46], [T.dead1, [2.0, 2.5, 3.9], [0.9, 0, 1.0], 46], [R.make, [0.9, 4.0, 4.6], [0.2, 0, 0.7], 48]]},
  {t: R.make, set: 'lab', keys: [[R.make, [-1.5, 1.75, 2.9], [-0.1, 1.1, 0], 46], [T.vial + 0.1, [-0.4, 1.6, 1.95], [-0.02, 1.16, 0], 44], [R.give, [-0.3, 1.58, 1.8], [-0.02, 1.18, 0], 44]]},
  {t: R.give, set: 'ward', keys: [[R.give, [-2.1, 1.95, 3.0], [-0.5, 0.8, -0.2], 46], [T.shot1, [-1.2, 1.7, 2.35], [-0.5, 0.86, -0.2], 44], [T.cure, [-0.5, 1.6, 2.5], [-0.5, 0.86, -0.1], 44], [R.less, [0.1, 1.55, 2.9], [-0.4, 0.92, -0.1], 46]]},
  {t: R.less, set: 'ward', keys: [[R.less, [-0.7, 1.2, 2.5], [-1.5, 0.64, 0.0], 50], [T.last + 0.2, [-1.12, 1.02, 1.9], [-1.54, 0.58, 0.2], 50], [R.again, [-1.15, 1.01, 1.85], [-1.54, 0.58, 0.2], 50]]},
  {t: R.again, set: 'lab', keys: [[R.again, [2.1, 1.66, 2.35], [1.35, 1.14, 0.1], 48], [T.urine + 0.5, [1.55, 1.52, 2.0], [1.3, 1.14, 0.1], 46], [T.drawn, [1.0, 1.46, 1.75], [0.98, 1.1, 0.1], 46], [R.dead, [0.75, 1.5, 2.0], [0.68, 1.12, 0], 48]]},
  {t: R.dead, set: 'ward', night: 1, keys: [[R.dead, [1.9, 2.0, 3.8], [-0.3, 0.86, -0.1], 46], [T.out, [0.3, 1.7, 3.1], [-0.48, 0.92, -0.1], 46], [T.gone + 0.3, [-0.05, 1.68, 2.9], [-0.52, 0.9, -0.1], 46], [R.know, [0.4, 1.95, 3.5], [-0.35, 0.86, -0.1], 46]]},
  {t: R.know, set: 'lab', night: 1, keys: [[R.know, [-0.9, 1.75, 3.1], [-0.35, 1.08, 0], 46], [w('know', 'काम'), [-0.35, 1.58, 2.4], [-0.35, 1.1, 0], 46], [T.many, [0.1, 1.7, 2.9], [0, 1.2, -0.2], 48], [R.surf, [0.4, 1.85, 3.6], [0, 1.25, -0.4], 48]]},
  {t: R.surf, set: 'lab', keys: [[R.surf, [-3.3, 1.8, 2.6], [-2.5, 1.18, 0], 48], [T.film + 0.1, [-2.7, 1.62, 2.25], [-2.45, 1.16, 0], 46], [T.little, [-1.95, 1.4, 1.75], [-1.75, 1.08, 0.1], 46], [R.tank, [-1.75, 1.38, 1.7], [-1.62, 1.06, 0.1], 46]]},
  {t: R.tank, set: 'plant', keys: [[R.tank, [4.2, 1.3, 11.5], [0, 2.6, 0], 52], [T.tanks + 0.6, [2.6, 1.7, 9.6], [0, 3.0, 0], 54], [T.air + 0.2, [0.9, 2.2, 7.6], [0, 2.3, 0], 52], [T.fill1, [-0.6, 3.0, 9.4], [0, 3.0, 0], 54], [R.weak, [-1.2, 2.9, 9.8], [0, 2.9, 0], 54], [T.poor - 0.1, [1.7, 1.15, 4.2], [0.55, 0.72, 1.7], 44], [T.weak - 0.4, [1.5, 1.1, 3.8], [0.55, 0.72, 1.7], 44], [R.world, [0.2, 1.9, 5.4], [-0.1, 1.5, 0], 48]]},
  {t: R.world, set: 'lab', keys: [[R.world, [1.2, 2.75, 3.4], [0, 1.05, 0], 50], [w('world', 'मँगवाकर'), [0.2, 2.3, 2.6], [0, 1.0, 0.05], 48], [R.melon, [-0.3, 2.0, 2.3], [-0.05, 1.05, 0.05], 46]]},
  {t: R.melon, set: 'market', keys: [[R.melon, [3.2, 2.1, 6.0], [0, 1.1, 0], 48], [w('melon', 'बाज़ार') + 0.2, [1.5, 1.7, 3.9], [0.05, 0.98, 0.3], 46], [T.rot + 0.2, [0.75, 1.42, 2.25], [0.36, 0.86, 0.75], 42], [R.war, [0.5, 1.28, 1.75], [0.34, 0.84, 0.75], 40]]},
  {t: R.war, set: 'war', dusk: 1, keys: [[R.war, [-3.4, 2.3, 8.6], [0.2, 1.3, -2], 52], [w('war', 'और'), [-1.4, 1.65, 5.0], [0.1, 1.15, -0.4], 48], [w('war', 'सुरेश') + 0.1, [-0.2, 1.5, 3.1], [0.05, 1.12, 0], 44], [T.hit + 0.15, [0.0, 1.5, 3.3], [0.05, 1.0, 0], 46], [R.sick, [0.4, 1.7, 4.2], [0.1, 0.85, 0], 48]]},
  {t: R.sick, set: 'tent', night: 0.5, keys: [[R.sick, [1.6, 2.0, 3.6], [-0.3, 0.78, 0], 46], [T.venom + 0.3, [0.3, 1.68, 2.8], [-0.35, 0.88, 0], 46], [T.memory + 0.2, [-0.2, 1.58, 2.8], [-0.3, 0.96, -0.4], 44], [R.save, [-0.3, 1.55, 2.5], [-0.3, 0.98, -0.4], 44]]},
  {t: R.save, set: 'depot', keys: [[R.save, [0.5, 1.6, 3.2], [0.0, 1.12, 0], 44], [T.crates, [0.8, 1.9, 4.6], [0, 1.35, -1], 48], [T.count + 0.7, [2.2, 4.6, 9.6], [0, 1.9, -6], 54], [T.home, [2.4, 5.2, 10.6], [0, 1.9, -8], 56]]},
  {t: T.home, set: 'garden', keys: [[T.home, [2.5, 1.6, 3.3], [0.1, 0.98, -1.5], 50], [R.name, [1.9, 1.52, 2.7], [0.25, 1.0, -1.3], 48]]},
  {t: R.name, set: 'lab', keys: [[R.name, [0.75, 1.42, 1.5], [0.02, 1.06, 0.2], 42], [T.name + 0.35, [0.2, 1.3, 1.12], [0.02, 1.05, 0.2], 40], [R.end, [0.05, 1.28, 1.15], [-0.08, 1.05, 0.2], 40], [T.photo + 0.25, [-0.5, 1.3, 1.2], [-0.56, 1.08, 0.15], 40], [T.people, [-0.56, 1.29, 1.08], [-0.58, 1.09, 0.15], 40]]},
  {t: T.people, set: 'garden', keys: [[T.people, [1.2, 3.0, 5.0], [0, 1.2, -8], 52], [T.wave, [0.6, 6.4, 7.0], [0, -1.4, -12], 56], [END - 0.75, [0.3, 5.4, 6.2], [0, -1.2, -10], 56], [END, ...F0]]},
];
const flat = (K: Key[]) => K.map((k) => [...k[1], ...k[2], k[3]]);
const GG = G.map((g) => { const TK = g.keys.map((k) => k[0]), F = flat(g.keys); for (let i = 1; i < TK.length; i++) if (TK[i] <= TK[i - 1]) throw new Error(`camera keys of ${g.set} at ${g.t.toFixed(2)} out of order: ${TK[i - 1].toFixed(2)} ${TK[i].toFixed(2)}`);
  const TAN = F.map((v, i) => v.map((x, j) => { if (i === 0) return (F[1][j] - x) / (TK[1] - TK[0]) * 0.8; if (i === F.length - 1) return (x - F[i - 1][j]) / (TK[i] - TK[i - 1]) * 0.35; const a = (x - F[i - 1][j]) / (TK[i] - TK[i - 1]), b = (F[i + 1][j] - x) / (TK[i + 1] - TK[i]); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); })); return {...g, TK, F, TAN}; });
for (let i = 1; i < GG.length; i++) if (GG[i].t <= GG[i - 1].t) throw new Error('scenes out of order at ' + GG[i].set + ' ' + GG[i].t.toFixed(2));
/** a scene starts on a whole frame, so sets, light and people always switch together */
const FR = GG.map((g) => Math.round(g.t * 30));
export const scene = (t: number) => { const f = Math.round(t * 30 + 1e-4); let i = 0; while (i + 1 < GG.length && FR[i + 1] <= f) i++; return i; };
export const setOf = (t: number): SetK => GG[scene(t)].set;
export const camKey = (t: number) => { const g = GG[scene(t)], {TK, F, TAN} = g; let i = 0; while (i + 2 < TK.length && TK[i + 1] <= t) i++; const h = TK[i + 1] - TK[i], u = cl((t - TK[i]) / h), u2 = u * u, u3 = u2 * u, o = OX[g.set]; return F[i].map((a, j) => (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * h * TAN[i][j] + (-2 * u3 + 3 * u2) * F[i + 1][j] + (u3 - u2) * h * TAN[i + 1][j] + (j === 0 || j === 3 ? o : 0)); };
export const nightOf = (t: number) => GG[scene(t)].night ?? 0, duskOf = (t: number) => GG[scene(t)].dusk ?? 0;
export const LAST = (TOTAL - 1) / 30;
export const shotOf = (t: number) => { let best = 'hook', bt = -1; for (const [k, v] of Object.entries(SHOT_START)) if (v <= t * 30 + 1e-3 && v > bt) { bt = v; best = k; } return best; };
/** state of the story things */
export const W = (t: number) => ({
  fever: 104 - 5.4 * seg(t, T.cure, T.up + 0.5), sit: t < R.less ? seg(t, T.up, T.up + 0.7) : 0, level: t < T.shot ? 1 : t < R.less ? mix(1, 0.32, seg(t, T.shot, T.shot1)) : t < R.again ? mix(0.32, 0.07, seg(t, T.last - 0.5, T.last + 0.3)) : t < R.dead ? 0.2 : 0.16 * (1 - seg(t, T.out - 0.5, T.out)),
  mold: seg(t, T.grow - 0.3, T.die + 0.5), ring: seg(t, T.die, T.dead1), film: seg(t, R.surf, T.film + 0.4), air: seg(t, T.air, T.air + 0.3), fill: seg(t, T.fill0, T.fill1), pale: seg(t, T.weak - 0.3, T.weak + 0.3), lamp: 1 - 0.92 * seg(t, T.gone, T.gone + 0.5), venom: seg(t, T.venom, T.venom + 0.9), flash: Math.max(...[T.boom0, T.boom0 + 0.75, T.boom0 + 1.5, T.hit].map((b, i) => (t < b ? 0 : (i === 3 ? 1.5 : 0.8) * Math.exp(-(t - b) * 6)))),
});
/** what the QA has to know about this story */
export const QA = {hero: 'vaid', cuts: FR.slice(1).map((f) => f / 30), below: (t: number) => setOf(t) === 'wound', reveal: {t: T.name - 0.05, seen: (t: number) => t >= T.name},
  steps: [['first dose', T.up + 0.3, T.out, TW('dead', 'ख़त्म')], ['big tanks', T.fill1, T.poor, TW('weak', 'कम')]] as [string, number, number, number][],
  things: [['wound on the finger', TW('hook', 'घाव') + 0.2, T.bed - 0.1, [0.615, 1.345, 0.09]], ['new medicine', T.vial + 0.2, R.give - 0.1, [200.05, 1.2, 0.4]], ['nearly empty bottle', T.last, R.again - 0.1, [98.5, 0.64, 0.36]], ['mould on the water', T.film, T.little, [197.95, 1.35, 0.1]], ['tiny drop under the tap', T.poor, T.weak - 0.3, [300.55, 0.62, 1.69]], ['rotten melon', T.rot + 0.3, R.war - 0.1, [400.36, 0.9, 0.72]], ['bottle with the name', T.name + 0.2, R.end - 0.1, [200.06, 1.1, 0.26]], ['photo of Ramesh', T.photo + 0.4, T.people - 0.1, [199.42, 1.14, 0.12]]] as [string, number, number, number[]][],
  eyes: ['Ramesh and Suresh are easy to tell apart, the doctor is always "aap"', 'the germs die only where the mould grows', 'Ramesh dies quietly, nothing cruel in the picture', 'the word penicillin is on no label before it is spoken', 'every set has a dressed floor, walls or sky and clutter in front', 'nobody floats, no hand is empty where the words need a prop']};
