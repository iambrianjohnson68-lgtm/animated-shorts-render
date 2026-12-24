import {TOTAL, shotAt} from '../../engine/core/clock'; export {TOTAL, shotAt};
export type Stage = any; const A: any[] = [['hari', 'proud'], ['panihari', 'happy'], ['mistri', 'smirk'], ['dada', 'happy'], ['chhotu', 'grin'], ['gudiya', 'surprised'], ['gwala', 'smug'], ['raja', 'proud']];
export function stage(f: number): Stage {  return {people: [] as any[], carts: [], extra: [], cars: [], meters: [], things: {}, clock: 0, nStoryCars: 0}; }
