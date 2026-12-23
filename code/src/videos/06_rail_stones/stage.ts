// 06 rail stones - staging: who stands where and does what, per beat (identity timeline: staging clock = voice clock).
// Cast (library): Ramu the gangman = man (cap, overalls, big arms); the contractor = shopper2 (red suit, fedora, mustache);
// his laughing helper = youngman; the marbles kid = kid. Everyone stands on the ground (y = 0) on the -z side of the line.
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {TW, R, RAMU, CON, MECH, HEAP, THERMO, KX, RUN_A, RUN_B, T_STOP, KID, LAB, trainAt, sm} from './world';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};

/** local frame of `word` inside `shot` */
const L = (shot: string, word: string, n = 1) => Math.round((TW(shot, word, n) - R[shot]) * 30);
const KINK: V3 = [KX, 0.6, 0];

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, t = f / 30, P: PersonP[] = [];
  const ramu = (o: Partial<PersonP>) => P.push({who: 'man', p: RAMU, act: 'idle', expr: 'worried', ...o} as PersonP);
  const con = (o: Partial<PersonP>) => P.push({who: 'shopper2', p: CON, act: 'cross', expr: 'smug', ...o} as PersonP);
  const mech = (o: Partial<PersonP>) => P.push({who: 'youngman', p: MECH, act: 'idle', expr: 'smirk', ...o} as PersonP);
  const tr = trainAt(t), TRAIN: V3 = [tr ? tr.x - 6 : -60, 2.5, 0];
  switch (s.name) {
    case 'swap':
      con({...seq(lf, [[0, 'talk', 'smug'], [L('swap', 'है') - 3, 'cheer', 'grin'], [L('swap', 'गोल') - 3, 'point', 'smug']]), talk: true, gaze: lf < L('swap', 'गोल') - 3 ? RAMU : [HEAP[0], 0.4, HEAP[2]]});
      ramu({...seq(lf, [[0, 'think', 'worried'], [L('swap', 'गोल') - 2, 'shrug', 'angry'], [L('swap', 'डलवा'), 'slump', 'sad']]), gaze: CON}); break;
    case 'qyou': con({act: 'shrug', expr: 'smug', gaze: 'cam'}); ramu({act: 'slump', expr: 'sad', gaze: CON}); break;
    case 'winter':
      con({...seq(lf, [[0, 'cross', 'smug'], [L('winter', 'रामू') - 3, 'cheer', 'grin']]), gaze: RAMU});
      mech({...seq(lf, [[0, 'idle', 'smirk'], [L('winter', 'रामू') - 1, 'bounce', 'happy']]), gaze: RAMU});
      ramu({...seq(lf, [[0, 'idle', 'worried'], [L('winter', 'हँसे') - 2, 'slump', 'sad']]), gaze: [RAMU[0] + 4, 0.3, 0]}); break;
    case 'may': ramu({...seq(lf, [[0, 'tired', 'tired'], [L('may', 'साठ') - 2, 'idle', 'shock']]), sweat: true, gaze: [THERMO[0], 2.3, THERMO[2]]}); break;
    case 'qcity': ramu({act: 'tired', expr: 'tired', sweat: true, gaze: 'cam'}); break;
    case 'bend': ramu({...seq(lf, [[0, 'idle', 'worried'], [L('bend', 'मुड़') + 2, 'idle', 'shock']]), p: [33.0, 0, -2.7], sweat: true, gaze: KINK}); break;
    case 'train': ramu({...seq(lf, [[0, 'idle', 'shock'], [L('train', 'ट्रेन') + 4, 'point', 'shock']]), p: RUN_A, gaze: TRAIN}); break;
    case 'qtrain': ramu({act: 'idle', expr: 'shock', p: RUN_A, gaze: TRAIN}); break;
    case 'flag': {
      const tEnd = T_STOP - 0.1, u = sm((t - R.flag) / Math.max(0.5, tEnd - R.flag)), p: V3 = [RUN_A[0] + (RUN_B[0] - RUN_A[0]) * u, 0, RUN_A[2]];
      if (t < tEnd) ramu({act: 'walk', expr: 'angry', pace: 2.6, dir: -1, p, gaze: TRAIN});
      else ramu({...seq(lf, [[0, 'idle', 'shock'], [Math.round((tEnd - R.flag) * 30) + 12, 'tired', 'tired']]), p: RUN_B, gaze: TRAIN});
      break; }
    case 'qmarbles': P.push({who: 'kid', p: KID, ...seq(lf, [[0, 'shrug', 'surprised'], [14, 'bounce', 'shock']]), gaze: 'cam'} as PersonP); break;
    // yousee / grip: the trays fill the frame; no cast (the glove does the pushing)
    case 'end':
      ramu({...seq(lf, [[0, 'cross', 'proud'], [L('end', 'बचा') - 4, 'proud', 'proud']]), p: [-12.2, 0, -3.3], gaze: 'cam'});
      con({act: 'slump', expr: 'sad', p: [-10.5, 0, -3.6], gaze: [-12.2, 1.2, -3.3]}); break;
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 0, nStoryCars: 0};
}
