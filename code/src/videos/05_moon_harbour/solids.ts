// 05 moon harbour - solids for the checkers (camera must not enter; people must not walk through) + gate waivers.
import {OFFICE} from './world';
type Box = [number, number, number, number, number, number, string];
const O = OFFICE;
export const SOLIDS: Box[] = [
  [-40, 40, 0, 12, -14, -6, 'town houses'],
  [-40, 40, -6, 0, -6, 4, 'quay'],
  [18, 88, -5.6, 0.55, -10, 40, 'right headland'], [-88, -18, -5.6, 0.55, -10, 40, 'left headland'],
  [18.3, 20.7, 0.4, 9, 38.8, 41.2, 'lighthouse'],
  [O.x - 4, O.x + 4, 0, 3.4, O.z - 6, O.z - 2.95, 'office back wall'],
  [O.x - 8, O.x - 3.45, 0, 3.4, O.z - 3, O.z + 3, 'office left wall'], [O.x + 3.45, O.x + 8, 0, 3.4, O.z - 3, O.z + 3, 'office right wall'],
];
export const LOGIC_SOLIDS: Box[] = [
  [-4.1, -2.9, 0, 0.8, 2.15, 3.05, 'crate table'],
  [-40, 40, 0, 12, -14, -6, 'town houses'],
  [O.x - 1.25, O.x + 1.25, 0, 0.9, O.z - 1.15, O.z + 0.35, 'office table'],
];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
