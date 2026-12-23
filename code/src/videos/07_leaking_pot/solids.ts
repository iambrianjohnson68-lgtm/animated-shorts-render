import {ROOM} from './world'; type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [[-7.5, -1, 0, 2.6, -3.1, -2.8, 'yard wall'], [1.2, 6.9, 0, 6, -6, -4.3, 'shop back'], [-6.7, -4.8, 0, 1.2, -2.8, -1.1, 'kiln'], [ROOM.x - 2.6, ROOM.x + 2.6, 0, 3, -2, -1.6, 'kitchen wall']];
export const LOGIC_SOLIDS: Box[] = [[-6.7, -4.8, 0, 1.2, -2.8, -1.1, 'kiln'], [2.7, 5.5, 0, 1.2, -2.9, -1.0, 'display'], [ROOM.x + 0.2, ROOM.x + 1.05, 0, 1.8, -1.55, -0.8, 'fridge']];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
