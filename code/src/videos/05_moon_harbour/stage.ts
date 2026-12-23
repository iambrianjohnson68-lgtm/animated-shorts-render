// 05 moon harbour - staging: who stands where and does what, per beat (identity timeline: old frame = real frame).
// Cast (library): harbour master = magee (old man, tan fedora, glasses); captains = cop (navy cap + uniform reads as a sea captain)
// and man (flat cap, big arms); the sandcastle kid = kid. Everyone stands on y = 0 (quay top / office floor / beach).
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {TW, R, HERO, MOON, OFFICE, BEACH, POST, BOATS, boatAt} from './world';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};

/** local frame of `word` inside `shot` (the real clock = staging clock here) */
const L = (shot: string, word: string, n = 1) => Math.round((TW(shot, word, n) - R[shot]) * 30);
const SKY: V3 = [MOON[0] * 0.1, 12, MOON[2] * 0.1];   // looking up toward where the Moon was
const SEA: V3 = [0, 0.5, 30];
const COP: V3 = [-4.8, 0, 1.8], MAN: V3 = [-2.1, 0, 1.9];

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [];
  const hero = (o: Partial<PersonP>) => P.push({who: 'magee', p: HERO, act: 'idle', expr: 'worried', ...o} as PersonP);
  const cop = (o: Partial<PersonP>) => P.push({who: 'cop', p: COP, act: 'cross', expr: 'smug', ...o} as PersonP);
  const man = (o: Partial<PersonP>) => P.push({who: 'man', p: MAN, act: 'idle', expr: 'smirk', ...o} as PersonP);
  const shipA = boatAt(BOATS[0], f / 30);
  switch (s.name) {
    case 'hook': hero({...seq(lf, [[0, 'idle', 'worried'], [L('hook', 'vanished') + 8, 'idle', 'shock'], [L('hook', 'emptied') - 4, 'wave', 'angry']]), view: lf < L('hook', 'emptied') - 8 ? 'back' : undefined, gaze: lf < L('hook', 'emptied') ? SKY : [0, 1, 16]}); cop({gaze: HERO}); man({act: 'idle', gaze: HERO}); break;
    case 'yousee': hero({act: 'point', expr: 'angry', gaze: [0, 1, 16]}); cop({gaze: HERO}); man({gaze: HERO}); break;
    case 'seen': hero({act: 'idle', expr: 'worried', gaze: SKY}); cop({gaze: HERO}); man({gaze: COP}); break;
    case 'captains': hero({act: 'point', expr: 'angry', gaze: COP}); cop({...seq(lf, [[0, 'cross', 'smug'], [L('captains', 'look') - 2, 'shrug', 'smirk']]), gaze: HERO}); man({act: 'idle', expr: 'smirk', gaze: HERO}); break;
    case 'nightlight': hero({act: 'idle', expr: 'angry', gaze: COP}); cop({...seq(lf, [[0, 'talk', 'grin'], [L('nightlight', 'anchor') - 2, 'cheer', 'grin']]), talk: true, gaze: HERO}); man({act: 'bounce', expr: 'happy', gaze: COP}); break;
    case 'pitch': hero({act: 'idle', expr: 'worried', gaze: MAN}); cop({act: 'cross', expr: 'grin', gaze: MAN}); man({...seq(lf, [[0, 'shrug', 'smug'], [L('pitch', 'black') - 2, 'talk', 'smug']]), talk: true, gaze: HERO}); break;
    case 'three': hero({act: 'proud', expr: 'proud', gaze: SEA}); cop({act: 'cross', expr: 'smirk', gaze: SEA}); man({act: 'idle', expr: 'smirk', gaze: SEA}); break;
    case 'blind': hero({act: 'idle', expr: 'worried', view: 'back', gaze: SEA}); cop({gaze: SEA}); man({gaze: SEA}); break;
    case 'scrape': hero({act: 'idle', expr: 'shock', gaze: [shipA.x, 1, shipA.z]}); cop({act: 'cheer', expr: 'grin', gaze: [shipA.x, 1, shipA.z]}); man({act: 'bounce', expr: 'happy', gaze: [shipA.x, 1, shipA.z]}); break;
    case 'dawn': hero({act: 'think', expr: 'worried', p: [1.6, 0, 2.6], gaze: [-4.5, -2, 4]});
      cop({...seq(lf, [[0, 'idle', 'surprised'], [L('dawn', 'highest') - 4, 'point', 'grin']]), p: [-5.6, 0, 3.0], gaze: [-4.5, -2, 6]}); man({act: 'bounce', expr: 'happy', p: [-1.9, 0, 3.2], gaze: [-4.5, -2, 6]}); break;
    case 'more': hero({act: 'think', expr: 'worried', p: [2.8, 0, 0.6], gaze: [-5.6, 1, 3]}); cop({act: 'cheer', expr: 'grin', talk: true, p: [-5.6, 0, 3.0], gaze: [1.6, 1, 2.6]}); man({act: 'cheer', expr: 'grin', p: [-1.9, 0, 3.2], gaze: [1.6, 1, 2.6]}); break;
    case 'castle': P.push({who: 'kid', p: [BEACH.x + 0.95, 0, BEACH.z + 0.6], ...seq(lf, [[0, 'idle', 'happy'], [Math.max(10, s.len - 22), 'idle', 'shock']]), gaze: [BEACH.x, 0.3, BEACH.z + 1.4]}); break;
    case 'notanymore': {
      const ev = L('notanymore', 'evening'), by = L('notanymore', 'by');
      cop({...seq(lf, [[0, 'cross', 'smirk'], [ev, 'idle', 'worried'], [by, 'idle', 'shock']]), p: [-5.6, 0, 3.0], gaze: [POST[0], 0, POST[2]]});
      man({...seq(lf, [[0, 'idle', 'smug'], [ev, 'think', 'worried'], [by + 4, 'slump', 'sad']]), p: [-1.9, 0, 3.2], gaze: [POST[0], 0, POST[2]]});
      hero({act: 'idle', expr: 'neutral', p: [1.6, 0, 2.6], gaze: [POST[0], 0, POST[2]]}); break; }
    case 'what': hero({...seq(lf, [[0, 'think', 'worried'], [12, 'idle', 'surprised']]), p: [1.6, 0, 2.6], gaze: SKY}); cop({act: 'slump', expr: 'sad', p: [-5.6, 0, 3.0]}); man({act: 'tired', expr: 'tired', p: [-1.9, 0, 3.2]}); break;
    case 'sheet': P.push({who: 'magee', p: [OFFICE.x + 1.0, 0, OFFICE.z - 1.75], ...seq(lf, [[0, 'present', 'happy'], [L('sheet', 'bump') - 2, 'point', 'proud']]), talk: true, gaze: 'cam'}); break;
    case 'third': P.push({who: 'magee', p: [OFFICE.x + 1.0, 0, OFFICE.z - 1.75], ...seq(lf, [[0, 'idle', 'smirk'], [L('third', 'shrinks') - 4, 'point', 'proud']]), talk: true, gaze: [OFFICE.x, 0.95, OFFICE.z - 0.4]}); break;
    case 'sun': hero({act: 'idle', expr: 'neutral', p: [1.6, 0, 2.6], gaze: [40, 30, 300]}); break;
    case 'laughed': hero({act: 'cross', expr: 'smug', p: [1.6, 0, 2.6], gaze: [-5, 1, 3]}); cop({act: 'slump', expr: 'sad', p: [-8.4, 0, 3.0]}); man({act: 'tired', expr: 'tired', p: [-6.4, 0, 3.1]}); break;
    case 'still': cop({...seq(lf, [[0, 'slump', 'sad'], [L('still', 'going') - 3, 'shrug', 'tired']]), p: [-8.4, 0, 3.0], gaze: [-7.5, 1.5, 7.4]}); man({act: 'tired', expr: 'tired', p: [-6.4, 0, 3.1], gaze: [-8.4, 1, 3]}); hero({act: 'cross', expr: 'smug', p: [1.6, 0, 2.6], gaze: [-7, 1, 3]}); break;
    case 'dark': hero({act: 'idle', expr: 'proud', view: 'back', p: [2.2, 0, 3.1], gaze: [0, 0, 64]}); break;
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 0, nStoryCars: 0};
}
