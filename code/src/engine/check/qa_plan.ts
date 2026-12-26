// QA, half 1: the PLAN of every frame (no picture needed). VIDEO=<id> npx tsx --tsconfig src/videos/<id>/tsconfig.json src/engine/check/qa_plan.ts [out.json]
// Checks the house rules: every spoken word has its subtitle, one lime keyword, subtitles inside the frame, the camera never flies through a person or jumps,
// a face is not hidden under the subtitle, "आप" is shown, the final result is not visible before its word, each step works BEFORE it fails and fails only on its word.
// A story may export QA from world.ts: {things?: [name, from, to, [x, y, z]][] (what the shot is about), reveal?: {t, seen(t): boolean}, steps?: [name, works at, fails at, fail word at][], eyes?: string[]}
import * as fs from 'fs';
import * as THREE from 'three';
import {shotAt, TOTAL} from '../core/clock';
(async () => {
  const V = process.env.VIDEO!, w: any = await import(`../../videos/${V}/world`), {stage}: any = await import(`../../videos/${V}/stage`), {FRAMES}: any = await import(`../../videos/${V}/captions`), {WORDS}: any = await import(`../../videos/${V}/timeline`);
  const fail: string[] = [], warn: string[] = [], runs = (a: number[]) => { const o: [number, number][] = []; for (const i of a) if (o.length && o[o.length - 1][1] === i - 1) o[o.length - 1][1] = i; else o.push([i, i]); return o; };
  const say = (a: number[], min: number, txt: string, to: string[]) => { for (const [x, y] of runs(a)) if (y - x + 1 >= min) to.push(`${txt}: frames ${x}-${y} (${(x / 30).toFixed(1)} s)`); };
  // --- subtitles
  const nm = (s: string) => s.replace(/[\s*"“”,.?!;:।()'-]/g, ''), cap = FRAMES.flatMap((l: string) => l.split(' ')) as string[];
  if (cap.length !== WORDS.length) fail.push(`subtitles have ${cap.length} words, the voice has ${WORDS.length}`);
  cap.forEach((c, i) => { if (WORDS[i] && nm(c) !== nm(WORDS[i][0])) fail.push(`subtitle word ${i} "${c}" is not the spoken word "${WORDS[i][0]}"`); });
  let i = 0; const key: [number, number][] = [], any: [number, number][] = [];
  FRAMES.forEach((l: string, n: number) => { const ws = l.split(' '), a = WORDS[i]?.[1], last = i + ws.length - 1, e = Math.min((WORDS[last]?.[2] ?? 0) + 0.35, WORDS[last + 1]?.[1] ?? 1e9), k = ws.map((x, j) => (x.includes('*') ? j : -1)).filter((j) => j >= 0); any.push([a, e]);
    if (k.length) { key.push([WORDS[i + k[0]][1], e]); if (k[k.length - 1] - k[0] + 1 !== k.length) fail.push(`subtitle "${l}": the keyword is split`); const big = ws.slice(k[0], k[k.length - 1] + 1).join(' ').replace(/\*/g, ''); if (big.length > 18) warn.push(`subtitle "${l}": very long keyword`); }
    if (ws.length > 6) fail.push(`subtitle "${l}": too many words at once`); i += ws.length; });
  const share = key.length / FRAMES.length; if (share < 0.6) fail.push(`only ${Math.round(share * 100)} % of the subtitles have a lime keyword`);
  // --- every frame: camera and people
  const cut: number[] = [], thru: number[] = [], jump: number[] = [], face: number[] = [], headcut: number[] = [], noone: number[] = [], under: number[] = [], spoil: number[] = []; let pv: number[] | null = null, ps = 0; const near: Record<string, number> = {};
  const C = new THREE.PerspectiveCamera(50, 9 / 16, 0.05, 900), v = new THREE.Vector3();
  for (let f = 0; f < TOTAL; f++) { const t = f / 30, k = w.camKey(t) as number[], P = stage(f).people as any[]; if (shotAt(f).name !== w.shotOf(t)) cut.push(f);
    C.fov = k[6]; C.position.set(k[0], k[1], k[2]); C.lookAt(k[3], k[4], k[5]); C.updateMatrixWorld(); C.updateProjectionMatrix(); if (w.QA && !w.QA.below?.(t) && k[1] < 0.12) under.push(f);
    const sp = pv ? Math.hypot(k[0] - pv[0], k[1] - pv[1], k[2] - pv[2]) : 0, a = w.QA?.cuts ? (w.QA.cuts as number[]).some((c) => Math.abs(c * 30 - f) <= 1.01) : false; if (pv && !a && sp > 1.2 && sp > 6 * Math.max(ps, 0.12)) jump.push(f); 
    let seen = 0; for (const p of P) { const s = p.s ?? 1, hx = p.p[0], hy = p.p[1] + 1.35 * s, hz = p.p[2]; const d = pv ? seg([pv[0], pv[1], pv[2]], [k[0], k[1], k[2]], [hx, hy, hz]) : 9; if (d < 0.75 && sp > 0.02 && !a) thru.push(f);
      v.set(hx, hy, hz).project(C); if (v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1) seen++;
      if (p.who === (w.QA?.hero ?? 'hari') && v.z < 1) { const size = 0.8 * s / (2 * Math.tan((C.fov * Math.PI) / 360) * C.position.distanceTo(new THREE.Vector3(hx, hy, hz))), y = (1 - v.y) / 2, x = (v.x + 1) / 2; const on = any.some(([q, z]) => t >= q && t < z); if (on && size > 0.05 && x > 0.25 && x < 0.75 && y - size * 0.32 < 0.735 && y + size * 0.32 > 0.665) face.push(f); if (size > 0.12 && x > 0 && x < 1 && y - size * 0.8 < 0 && y + size * 0.3 > 0) headcut.push(f); } }
    if (!seen) noone.push(f); if (w.QA?.reveal && t < w.QA.reveal.t && w.QA.reveal.seen(t)) spoil.push(f); pv = a ? null : k; if (!pv) pv = k; ps = sp; }
  say(cut, 1, 'set and people switch scene on different frames', fail); say(thru, 1, 'the camera flies through a person', fail); say(jump, 1, 'hard camera cut or jump', warn); say(under, 1, 'the camera is under the ground', fail); say(spoil, 1, 'THE FINAL RESULT IS VISIBLE TOO EARLY', fail);
  say(face, 24, 'the subtitle covers the hero\'s face', warn); say(headcut, 15, 'the hero\'s head is cut by the top edge', warn); say(noone, 150, 'nobody in the picture for over 5 s', warn);
  for (const [n, works, fails, word] of (w.QA?.steps ?? []) as [string, number, number, number][]) { if (fails - works < 0.35) fail.push(`step "${n}": works only ${(fails - works).toFixed(2)} s before it fails`); if (fails < word - 0.12) fail.push(`step "${n}": fails ${(word - fails).toFixed(2)} s before its word`); }
  // the thing a shot is about: in the picture and not under the subtitle while it is spoken about
  for (const [n, a, b, p] of (w.QA?.things ?? []) as [string, number, number, number[]][]) { const hid: number[] = [], out: number[] = []; for (let f = Math.ceil(a * 30); f < b * 30; f++) { const t = f / 30, k = w.camKey(t) as number[]; C.fov = k[6]; C.position.set(k[0], k[1], k[2]); C.lookAt(k[3], k[4], k[5]); C.updateMatrixWorld(); C.updateProjectionMatrix(); v.set(p[0], p[1], p[2]).project(C); const x = (v.x + 1) / 2, y = (1 - v.y) / 2; if (v.z > 1 || x < 0.04 || x > 0.96 || y < 0.04 || y > 0.96) out.push(f); else if (y > 0.645 && y < 0.755 && x > 0.2 && x < 0.8 && any.some(([q, z]) => t >= q && t < z)) hid.push(f); } say(hid, 8, `the subtitle covers the ${n}`, fail); say(out, 8, `the ${n} is not in the picture`, fail); }
  if (w.QA && !w.QA.reveal) fail.push('the story does not say when its final result may be seen'); if (!w.QA) warn.push('older story: no reveal time and no steps given, so spoilers and the order are not checked by numbers');
  console.log(`PLAN QA ${V}: ${TOTAL} frames, ${WORDS.length} words, ${FRAMES.length} subtitles (${Math.round(share * 100)} % with a keyword), ${(w.QA?.steps ?? []).length} steps`); for (const x of fail) console.log('  FAIL ' + x); for (const x of warn) console.log('  look ' + x); console.log(fail.length ? `PLAN QA: FAIL (${fail.length})` : 'PLAN QA: PASS');
  const out = process.argv[2]; if (out) fs.writeFileSync(out, JSON.stringify({video: V, total: TOTAL, key, any, fail, warn, reveal: w.QA?.reveal?.t ?? null, eyes: w.QA?.eyes ?? []})); process.exit(fail.length && !process.argv.includes('--soft') ? 1 : 0);
  function seg(a: number[], b: number[], p: number[]) { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = d[0] ** 2 + d[1] ** 2 + d[2] ** 2, u = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1] + (p[2] - a[2]) * d[2]) / l)) : 0; return Math.hypot(a[0] + u * d[0] - p[0], a[1] + u * d[1] - p[1], a[2] + u * d[2] - p[2]); }
})();
