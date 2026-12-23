export const FPS = 30; export const OLD_TOTAL = 90;
export const WORDS: [string, number, number][] = [['-', 0, 0.1]]; export const CAPS: [number, number][] = [];
export const SHOT_START: Record<string, number> = {a: 0, b: 30, c: 60}; export const SHOT_REAL: Record<string, number> = {a: 0, b: 1, c: 2};
export const WORDS_REAL: [string, number, number][] = WORDS; export const END_REAL = 3; export const VOICE_END = 3;
export const WARP: [number, number][] = [[0, 0], [3, 3]]; export const warp = (t: number) => t;
