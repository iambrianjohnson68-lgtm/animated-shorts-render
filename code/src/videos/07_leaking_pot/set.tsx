// 07 leaking pot - set entry: photo assets, the bazaar, its lights, and the stacked keyword subtitles.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Stage} from './stage';
import {useStd} from '../../engine/look/phstd';
import {makeMats, Bazaar, TEX, MOD, Lights as L, type BM} from './bazaar';
import {WORDS} from './timeline';
import {FRAMES, show} from './captions';
export const Lights = L;
export const AUDIO: {voice: string | null; bed: string | null} = {voice: '07_leaking_pot/mix.wav', bed: null};   // voice + effects + music, built by tools/mix.py
export const useSetData = () => { const s = useStd(TEX, MOD); return useMemo(() => (s ? makeMats(s) : null), [s]); };
export const SetBefore: React.FC<{d: BM | null; f: number; st: Stage; cam: THREE.Vector3; vel?: any; tod?: any}> = ({d, f, st, cam}) => (d ? <Bazaar m={d} f={f} cam={cam} people={st.people} /> : null);
export const SetAfter: React.FC<any> = () => null;
type Fr = {w: {t: string; s: number; key: boolean}[]; s: number; e: number};
const TL: Fr[] = (() => { let i = 0; const out = FRAMES.map((l) => { const w = l.split(' ').map((t) => ({t: show(t), s: WORDS[i++]?.[1] ?? 0, key: t.includes('*')})); return {w, s: w[0].s, e: WORDS[i - 1]?.[2] ?? 0}; }); if (i !== WORDS.length) throw new Error(`captions: ${i} words, voice has ${WORDS.length}`); return out.map((o, k) => ({...o, e: Math.min(o.e + 0.35, out[k + 1]?.s ?? 1e9)})); })();
const LIME = '#d6f73a', SH = '0 0 2px rgba(0,0,0,.95), 0 5px 10px rgba(0,0,0,.8), 0 0 34px rgba(0,0,0,.6)';
/** Fixed spot for every frame (22 Dec 2026): the lime keyword sits in the 67-73 % band (centre 70 % from the top), small words tuck in
 *  directly above and below it. Nothing moves sideways between frames. */
const KEY = 150, SMALL = 62, MID = 0.7;
export const Caption: React.FC<{f: number; width: number}> = ({f, width}) => { const t = f / 30, i = TL.findIndex((o) => t >= o.s - 0.02 && t < o.e); if (i < 0) return null;
  const F = TL[i], k = width / 1080, a = F.w.findIndex((w) => w.key), b = F.w.length - 1 - [...F.w].reverse().findIndex((w) => w.key), pre = F.w.slice(0, a), key = F.w.slice(a, b + 1), post = F.w.slice(b + 1);
  const len = key.map((w) => w.t).join(' ').length, big = Math.min(KEY, 1180 / Math.max(3.4, len)), pop = (s: number) => { const u = Math.min(1, Math.max(0, (t - s + 0.03) / 0.12)), q = 1 - (1 - u) ** 3; return {opacity: Math.min(1, u * 2.2), transform: `scale(${0.8 + 0.2 * (q + 0.35 * Math.sin(Math.PI * u) * (1 - u))})`}; };
  const row = (ws: Fr['w'], px: number, col: string, y: number, sh: string) => ws.length ? <div style={{position: 'absolute', left: 0, right: 0, top: `calc(${MID * 100}% + ${y * k}px)`, transform: 'translateY(-50%)', display: 'flex', justifyContent: 'center', gap: px * 0.24 * k, fontSize: px * k, lineHeight: 1.3, color: col, whiteSpace: 'nowrap', textShadow: sh}}>{ws.map((w, j) => <span key={j} style={{display: 'inline-block', transformOrigin: '50% 60%', ...pop(w.s)}}>{w.t}</span>)}</div> : null;
  return <div style={{position: 'absolute', inset: 0, fontFamily: '"CapPop", "CapDeva", sans-serif', fontWeight: 800, letterSpacing: -0.8 * k}}>{row(key, big, LIME, 0, SH + ', 0 0 22px rgba(190,240,40,.3)')}{row(pre, SMALL, '#fff', -(big * 0.56 + SMALL * 0.36), SH)}{row(post, SMALL, '#fff', big * 0.5 + SMALL * 0.42, SH)}</div>; };
