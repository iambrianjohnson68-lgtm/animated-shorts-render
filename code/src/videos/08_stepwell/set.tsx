// 08 stepwell - set entry: the well, the village, the sun, fact labels and the stacked keyword subtitles (same as 07).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Stage} from './stage';
import {makeWell, Well3D, type WellD} from './well';
import {makeVillage, Village, Lights as L, type VilD} from './village';
import {WORDS} from './timeline';
import {FRAMES, show} from './captions';
import {W, T, R, P0, TW, STEPS, camKey, cl, seg} from './world';
import {stage} from './stage';
import {makeLife, Life} from './life';
import {People3D} from './people';
import {makeOpening, Opening} from './opening';
import {useStd} from '../../engine/look/phstd';
import {PH} from './mats';
export const Lights = L;
export const AUDIO: {voice: string | null; bed: string | null} = {voice: '08_stepwell/mix.wav', bed: null};
const TEX = Object.keys(PH), MOD = ['wooden_ladder', 'wooden_crate_01', 'wooden_bucket_01', 'wicker_basket_01', 'jug_01', 'brass_pot_01', 'planter_pot_clay', 'wooden_stool_01', 'brass_diya_lantern', 'potted_plant_02'];
export const useSetData = () => { const s = useStd(TEX, MOD); return useMemo(() => { if (!s) return null; for (const k of TEX) PH[k].value = s.tex[k].map; return {w: makeWell(), v: makeVillage(), l: makeLife(s), o: makeOpening(), s}; }, [s]) as {w: WellD; v: VilD; s: NonNullable<typeof s>} | null; };
export const SetBefore: React.FC<{d: any; f: number; st: Stage; cam: THREE.Vector3; vel?: any; tod?: any}> = ({d, f, st, cam}) => (d ? <><Village d={d.v} t={f / 30} cam={cam} /><Life d={d.l} t={f / 30} cam={cam} /><People3D d={d.l} people={st.people} f={f} cam={cam} /><Opening d={d.o} t={f / 30} cam={cam} /><Well3D d={d.w} t={f / 30} cam={cam} /></> : null);
export const SetAfter: React.FC<any> = () => null;
type Fr = {w: {t: string; s: number; key: boolean}[]; s: number; e: number};
const TL: Fr[] = (() => { let i = 0; const out = FRAMES.map((l) => { const w = l.split(' ').map((t) => ({t: show(t), s: WORDS[i++]?.[1] ?? 0, key: t.includes('*')})); return {w, s: w[0].s, e: WORDS[i - 1]?.[2] ?? 0}; }); if (i !== WORDS.length) throw new Error(`captions: ${i} words, voice has ${WORDS.length}`); return out.map((o, k) => ({...o, e: Math.min(o.e + 0.35, out[k + 1]?.s ?? 1e9)})); })();
const LIME = '#d6f73a', SHD = '0 0 2px rgba(0,0,0,.95), 0 5px 10px rgba(0,0,0,.8), 0 0 34px rgba(0,0,0,.6)', KEY = 150, SMALL = 62, MID = 0.7;
/** measured facts, upper safe zone: [from, to, text] */
const nf = (n: number) => Math.round(n).toLocaleString('en-IN');
const FACTS: [number, number, (t: number) => string][] = [[T.dry0 + 0.3, T.dry1 + 0.5, () => '45°C'], [T.dig0 + 0.2, T.wat0 + 0.2, (t) => `${(W(t).d).toFixed(1)} मीटर`], [T.low0 + 0.2, T.rope + 1.4, (t) => `पानी: ${Math.abs(W(t).yw).toFixed(1)} मीटर नीचे`], [T.nar0 + 0.05, TW('narrow', 'तेरह') - 0.05, (t) => `${nf(3500 * cl((t - T.nar0) / (T.st3500 - T.nar0 + 0.25)))} सीढ़ियाँ`], [TW('narrow', 'तेरह') - 0.05, R.cool + 0.1, (t) => `मंज़िल ${Math.max(4, Math.ceil(W(t).G - 0.02))}`], [TW('cool', 'पाँच') - 0.1, TW('cool', 'पाँच') + 1.3, () => '−5°C']]; void STEPS;
/** the "आप" tag: a pointer over the hero's head, so the viewer knows who it is about */
const YOU: [number, number][] = [[-1, TW('hook', 'और') + 0.15], [TW('hook', 'करोगे') - 0.05, P0 - 0.12], [R.wall + 0.35, R.wall + 1.35], [TW('crowd', 'पहले') - 0.1, R.three - 0.12], [TW('done', 'आपने'), T.back0 - 0.05], [T.back1 - 0.1, 1e6]];
const tagAt = (f: number) => { const t = f / 30, y = YOU.find((q) => t >= q[0] && t < q[1]); if (!y) return null; const h = stage(f).people.find((p) => p.who === 'hari'); if (!h) return null; const k = camKey(t), c = new THREE.PerspectiveCamera(k[6], 9 / 16, 0.05, 500); c.position.set(k[0], k[1], k[2]); c.lookAt(k[3], k[4], k[5]); c.updateMatrixWorld(); c.updateProjectionMatrix(); const v = new THREE.Vector3(h.p[0], h.p[1] + (t < TW('hook', 'और') - 0.05 || t > T.back1 - 0.1 ? 2.62 : 1.92), h.p[2]).project(c), x = (v.x + 1) / 2, yy = (1 - v.y) / 2; if (v.z > 1 || x < 0.06 || x > 0.94 || yy > 0.66) return null; return {x: cl(x, 0.14, 0.86), y: Math.max(0.2, yy), o: seg(t, y[0], y[0] + 0.1) * (1 - seg(t, y[1] - 0.1, y[1])), s: 1 + 0.25 * (1 - seg(t, y[0], y[0] + 0.16)), b: 6 * Math.sin(t * 7)}; };
export const Caption: React.FC<{f: number; width: number}> = ({f, width}) => { const t = f / 30, k = width / 1080, i = TL.findIndex((o) => t >= o.s - 0.02 && t < o.e), fc = FACTS.find((q) => t >= q[0] && t < q[1]); const tag = tagAt(f); if (i < 0 && !fc && !tag) return null;
  const F = TL[i], pop = (s: number) => { const u = cl((t - s + 0.03) / 0.12), q = 1 - (1 - u) ** 3; return {opacity: Math.min(1, u * 2.2), transform: `scale(${0.8 + 0.2 * (q + 0.35 * Math.sin(Math.PI * u) * (1 - u))})`}; };
  const row = (ws: Fr['w'], px: number, col: string, y: number, sh: string) => ws.length ? <div style={{position: 'absolute', left: 0, right: 0, top: `calc(${MID * 100}% + ${y * k}px)`, transform: 'translateY(-50%)', display: 'flex', justifyContent: 'center', gap: px * 0.24 * k, fontSize: px * k, lineHeight: 1.3, color: col, whiteSpace: 'nowrap', textShadow: sh}}>{ws.map((w, j) => <span key={j} style={{display: 'inline-block', transformOrigin: '50% 60%', ...pop(w.s < 0.01 ? -1 : w.s)}}>{w.t}</span>)}</div> : null;
  let cap: React.ReactNode = null; if (F) { const a0 = F.w.findIndex((w) => w.key), a = a0 < 0 ? F.w.length : a0, b = a0 < 0 ? F.w.length - 1 : F.w.length - 1 - [...F.w].reverse().findIndex((w) => w.key), pre = F.w.slice(0, a), key = F.w.slice(a, b + 1), post = F.w.slice(b + 1), len = key.map((w) => w.t).join(' ').length, big = Math.min(KEY, 1180 / Math.max(3.4, len)); cap = <>{row(key, big, LIME, 0, SHD + ', 0 0 22px rgba(190,240,40,.3)')}{row(pre, SMALL, '#fff', key.length ? -(big * 0.56 + SMALL * 0.36) : 0, SHD)}{row(post, SMALL, '#fff', big * 0.5 + SMALL * 0.42, SHD)}</>; }
  return <div style={{position: 'absolute', inset: 0, fontFamily: '"CapPop", "CapDeva", sans-serif', fontWeight: 800, letterSpacing: -0.8 * k}}>{cap}
    {tag && <div style={{position: 'absolute', left: `${tag.x * 100}%`, top: `calc(${tag.y * 100}% + ${tag.b * k}px)`, transform: `translate(-50%, -100%) scale(${tag.s})`, transformOrigin: '50% 100%', opacity: tag.o, display: 'flex', flexDirection: 'column', alignItems: 'center', filter: `drop-shadow(0 ${5 * k}px ${9 * k}px rgba(0,0,0,.55))`}}><div style={{padding: `${2 * k}px ${30 * k}px`, borderRadius: 20 * k, background: LIME, color: '#141a06', fontSize: 66 * k, lineHeight: 1.45}}>आप</div><div style={{width: 0, height: 0, borderLeft: `${20 * k}px solid transparent`, borderRight: `${20 * k}px solid transparent`, borderTop: `${26 * k}px solid ${LIME}`, marginTop: -1}} /></div>}
    {fc && <div style={{position: 'absolute', top: '17.5%', left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: seg(t, fc[0], fc[0] + 0.15) * (1 - seg(t, fc[1] - 0.15, fc[1]))}}><div style={{padding: `${10 * k}px ${34 * k}px`, borderRadius: 18 * k, background: 'rgba(12,16,22,.62)', border: `${3 * k}px solid rgba(255,255,255,.85)`, color: '#fff', fontSize: 74 * k, lineHeight: 1.35, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums'}}>{fc[2](t)}</div></div>}</div>; };
