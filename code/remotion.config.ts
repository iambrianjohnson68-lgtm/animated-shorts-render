import {Config} from '@remotion/cli/config';
import path from 'path';
import webpack from 'webpack';
// Mac: use the GPU (Metal). Windows: use the GPU too (ANGLE/Direct3D). Tested 18 Dec 2026 on a Windows PC:
// 60 frames in 40 s vs 308 s on the CPU (swangle), same picture (PNG PSNR 43.7 dB, SSIM 0.995).
// To fall back to the CPU renderer: $env:REMOTION_GL="swangle" before rendering.
const gl = process.env.REMOTION_GL as any;
if (gl) Config.setChromiumOpenGlRenderer(gl);
else if (process.platform === 'darwin' || process.platform === 'win32') Config.setChromiumOpenGlRenderer('angle');
// @story = src/videos/<VIDEO> (render.command sets VIDEO).
// LIGHT: REMOTION_LOOK=lite (default) | full. "full" swaps engine/chars for engine/chars_full (face light + brush line weight).
Config.overrideWebpackConfig((c) => {
  const v = process.env.VIDEO || '01_example';
  const full = process.env.REMOTION_LOOK === 'full';
  const plugins = full ? [...(c.plugins ?? []), new webpack.NormalModuleReplacementPlugin(/(^|\/)chars\/(rig|charparts|faceLight)$/, (r: any) => { r.request = r.request.replace(/chars\/(rig|charparts|faceLight)$/, 'chars_full/$1'); })] : c.plugins;
  return {...c, plugins, resolve: {...c.resolve, alias: {...(c.resolve?.alias ?? {}), '@story': path.resolve(process.cwd(), 'src/videos', v)}}};
});
