// Transparent subtitle layer for the 3D films, laid over the Blender frames by 3D-leg/tools/compose3d.py. No three.js here, so it renders fast.
//   VIDEO=11_penicillin npx remotion render src/captions3d/index.tsx Cap out/cap --sequence --image-format=png --frames=0-298 --scale=0.5
import React from 'react';
import {AbsoluteFill, Composition, continueRender, delayRender, registerRoot, useCurrentFrame} from 'remotion';
import {WORDS, OLD_TOTAL} from '@story/timeline';
import {ICONS} from './icons';
import {LINES, Line} from './lines';
import '../engine/render/fonts/deva.css';
const LIME = '#d6fe50', cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const norm = (s: string) => s.replace(/[\s,।~"“”]/g, '').normalize('NFC');
type W = {t: string; s: number; lime?: boolean}; type L = {top: W[]; key: W[]; bot: W[]; icon: string; right: boolean; s: number; e: number; ks: number};
// give every written word the time of the spoken one, and stop if they differ
const SHOW: Record<string, string> = {'तेईस': '23'};
let n = 0; const take = (txt: string): W[] => txt.split(' ').filter(Boolean).map((w) => { const v = WORDS[n++]; if (!v || norm(v[0]) !== norm(w)) throw new Error(`subtitle "${w}" but the voice says "${v?.[0]}" (word ${n})`); return {t: SHOW[w] ?? w.replace(/~/g, ''), s: v[1], lime: w.includes('~')}; });
const TL: L[] = LINES['11_penicillin'].map((l: Line) => { const top = take(l[0]), key = take(l[1]), bot = take(l[2]), all = [...top, ...key, ...bot]; return {top, key, bot, icon: l[3], right: l[4] === 1, s: all[0].s, e: WORDS[n - 1][2], ks: key[0].s}; }).map((o, i, a) => ({...o, e: Math.min(o.e + 0.45, a[i + 1] ? a[i + 1].s - 0.02 : 1e9)}))
  // a short last word ("में", "से") comes early enough to be read before the line leaves
  .map((o) => ({...o, bot: o.bot.map((w, j) => ({...w, s: Math.max(o.ks + 0.1, Math.min(w.s, o.e - 0.4 - 0.1 * (o.bot.length - 1 - j)))}))}));
// real width of a text at 100 px, measured with the loaded font
let ctx: CanvasRenderingContext2D | null = null; const wide = (s: string) => { ctx = ctx ?? document.createElement('canvas').getContext('2d')!; ctx.font = '800 100px "CapPop", "CapDeva", sans-serif'; return Math.max(60, ctx.measureText(s).width); };
// wipe in from below with a small rise; the lime word also punches up in size
const wipe = (t: number, s: number, d = 0.2): React.CSSProperties => { const u = cl((t - s + 0.03) / d), q = 1 - (1 - u) ** 3, m = `linear-gradient(to top, #000 ${q * 135 - 35}%, transparent ${q * 135}%)`; return u >= 1 ? {} : {opacity: cl(u * 3), transform: `translateY(${(1 - q) * 0.28}em)`, WebkitMaskImage: m, maskImage: m}; };
const punch = (t: number, s: number) => { const u = cl((t - s + 0.03) / 0.34); return 1 + 0.16 * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (1 - u) + (u < 1 ? -0.18 * (1 - u) ** 3 : 0); };
const PAD = '.32em .06em .22em', NEG = '-.32em -.06em -.22em';
const Word: React.FC<{w: W; t: number; key_?: boolean}> = ({w, t, key_}) => { const lime = key_ || w.lime; return <span style={{display: 'inline-block', ...wipe(t, w.s, key_ ? 0.24 : 0.18)}}><span style={{display: 'inline-block', padding: PAD, margin: NEG, color: 'transparent', WebkitBackgroundClip: 'text', backgroundClip: 'text', backgroundImage: lime ? 'linear-gradient(180deg, #e4ff6e 20%, #d0f53c 80%)' : 'linear-gradient(180deg, #ffffff 45%, #cfd6d2 92%)'}}>{w.t}</span></span>; };
const Row: React.FC<{ws: W[]; t: number; px: number; big?: boolean}> = ({ws, t, px, big}) => <div style={{fontSize: px, lineHeight: 1, display: 'flex', gap: '.24em', whiteSpace: 'nowrap'}}>{ws.map((w, i) => <Word key={i} w={w} t={t} key_={big} />)}</div>;
const Cap: React.FC = () => {
  const [h] = React.useState(() => delayRender('fonts')), [ok, setOk] = React.useState(false); React.useEffect(() => { Promise.all([document.fonts.load('800 80px "CapPop"', 'क'), document.fonts.load('400 80px "CapDeva"', 'क')]).then(() => { setOk(true); continueRender(h); }); }, [h]);
  const t = useCurrentFrame() / 30, i = TL.findIndex((o) => t >= o.s - 0.03 && t < o.e); if (i < 0 || !ok) return null; const o = TL[i];
  const big = Math.min(214, 85000 / wide(o.key.map((w) => w.t).join(' '))), small = 86, topPx = Math.min(86, 85000 / wide(o.top.map((w) => w.t).join(' '))), kt = o.key.map((w) => w.t).join(''), hi = /[\u0901\u0902\u093f\u0940\u0947-\u094c]/.test(kt) ? 0.17 : 0.03, lo = /[\u093c\u0941-\u0944\u094d\u0958-\u095f]/.test(kt.normalize('NFD')) ? 0.16 : 0.03, Icon = ICONS[o.icon], a = t - o.ks + 0.03, out = cl((o.e - t) / 0.1), ih = small * 1.78, iw = ih * (o.icon === 'ecg' ? 1.36 : 1);
  const icon = <svg viewBox={o.icon === 'ecg' ? '0 0 136 100' : '0 0 100 100'} width={iw} height={ih} style={{overflow: 'visible', margin: `${-small * 0.2}px 0`, color: LIME, flex: 'none', transform: `scale(${0.7 + 0.3 * (1 - (1 - cl(a / 0.3)) ** 3)}) rotate(${-14 * (1 - cl(a / 0.3)) ** 2}deg)`}} stroke={LIME} fill="none" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">{a > 0 && <Icon u={cl(a / 0.42)} t={a} />}</svg>;
  const side = o.right ? 'flex-end' : 'flex-start';
  return <AbsoluteFill style={{fontFamily: '"CapPop", "CapDeva", sans-serif', fontWeight: 800, letterSpacing: '-.012em', opacity: out}}>
    <div style={{position: 'absolute', left: 0, width: 1025, top: 1296, transform: `translateY(-50%) translateY(${-14 * (1 - out)}px)`, display: 'flex', justifyContent: 'center'}}>
      <div style={{position: 'relative', display: 'inline-flex', flexDirection: 'column', alignItems: side}}>
        <div style={{position: 'absolute', inset: '-90px -170px', background: 'radial-gradient(closest-side, rgba(4,10,6,.44), rgba(4,10,6,.24) 55%, rgba(4,10,6,0))', opacity: cl((t - o.s + 0.03) / 0.16)}} />
        <div style={{position: 'relative', display: 'flex', flexDirection: 'column', alignItems: side, filter: 'drop-shadow(0 0 2px rgba(0,0,0,.7)) drop-shadow(0 5px 12px rgba(0,0,0,.55))'}}>
          {o.top.length > 0 && <div style={{marginLeft: o.right ? 0 : big * 0.2, marginRight: o.right ? big * 0.2 : 0, marginBottom: big * hi}}><Row ws={o.top} t={t} px={topPx} /></div>}
          <div style={{transform: `scale(${punch(t, o.ks)})`, transformOrigin: o.right ? '80% 60%' : '20% 60%', filter: `drop-shadow(0 0 ${14 + 26 * Math.max(0, 1 - a / 0.5)}px rgba(200,250,60,${0.28 + 0.4 * Math.max(0, 1 - a / 0.5)}))`}}><Row ws={o.key} t={t} px={big} big /></div>
          <div style={{alignSelf: o.right ? 'flex-start' : 'flex-end', display: 'flex', alignItems: 'center', gap: 26, marginTop: big * lo, marginLeft: o.right ? 10 : big * 0.5, marginRight: o.right ? big * 0.5 : -20}}>{icon}<Row ws={o.bot} t={t} px={small} /></div>
        </div></div></div></AbsoluteFill>; };
registerRoot(() => <Composition id="Cap" component={Cap} durationInFrames={OLD_TOTAL} fps={30} width={1080} height={1920} />);
