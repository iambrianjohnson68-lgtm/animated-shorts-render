// 06 rail stones - solids for the checkers (camera must not enter; people must not walk through) + gate waivers.
import {HALT, LAB, GROW, THERMO} from './world';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [
  [14, 18, 0, 2.8, 6, 9, 'gangman hut'],
  [HALT.x - 2.4, HALT.x + 2.4, 0, 2.7, HALT.z - 3, HALT.z - 0.4, 'halt shelter'],
  [LAB.x - 2.2, LAB.x + 2.2, 0, LAB.y, LAB.z - 0.6, LAB.z + 0.6, 'lab bench'],
];
export const LOGIC_SOLIDS: Box[] = [
  [LAB.x - 2.2, LAB.x + 2.2, 0, 1.5, LAB.z - 0.6, LAB.z + 0.6, 'lab bench'],
  [THERMO[0] - 0.15, THERMO[0] + 0.15, 0, 3, THERMO[2] - 0.15, THERMO[2] + 0.15, 'thermometer post'],
  [GROW.x - 42, GROW.x + 0.3, 0, 0.6, GROW.z - 0.3, GROW.z + 0.3, 'rail on blocks'],
  [HALT.x - 2.4, HALT.x + 2.4, 0, 2.7, HALT.z - 3, HALT.z - 0.4, 'halt shelter'],
];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
