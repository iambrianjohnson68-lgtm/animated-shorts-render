// Set/light clock vs stage clock: both must switch shot on the same frame. VIDEO=<id> npx tsx --tsconfig src/videos/<id>/tsconfig.json src/engine/check/check_cuts.ts
import {shotAt, TOTAL} from '../core/clock';
(async () => {
  const w: any = await import(`../../videos/${process.env.VIDEO}/world`), bad: string[] = [];
  for (let f = 0; f < TOTAL; f++) { const a = shotAt(f).name, b = w.shotOf(f / 30); if (a !== b) bad.push(`${f}: stage ${a}, set ${b}`); }
  console.log(`CUTS: ${bad.length ? 'FAIL' : 'PASS'}  ${TOTAL} frames, mismatched ${bad.length}` + bad.map((x) => '\n  ' + x).join('')); process.exit(bad.length ? 1 : 0);
})();
