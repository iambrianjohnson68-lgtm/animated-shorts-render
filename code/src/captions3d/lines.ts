// Subtitles of the 3D films: one line per moment, in the order of the spoken words.
// [words above, KEY word(s) in lime, words below, symbol, layout]; ~word~ below = small lime accent. Layout: 0 key left, 1 key right.
export type Line = [string, string, string, string, (0 | 1)?];
export const LINES: Record<string, Line[]> = {
  '11_penicillin': [
    ['आपके दोस्त', 'रमेश', 'को', 'user'],
    ['एक मामूली सा', 'घाव', 'हुआ', 'drop', 1],
    ['और वो', 'मरने', 'लगा', 'ecg'],
    ['उस', 'ज़माने', 'में', 'glass', 1],
    ['ऐसे घाव का कोई', 'इलाज', '~नहीं~ था', 'nopill'],
    ['', 'कीटाणु', 'घाव से', 'germ', 1],
    ['', 'अंदर', '~घुसते~', 'into'],
    ['और पूरे', 'शरीर', 'में', 'body', 1],
    ['', 'फैल', 'जाते थे', 'spread'],
  ],
};
