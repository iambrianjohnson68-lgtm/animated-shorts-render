// ENGINE v4: Poly Haven CC0 photo textures + props with physically based (standard) materials for a realistic world.
// The story lists what it uses; everything is loaded once and the render waits for it. Characters stay flat cut-outs.
import {useEffect, useState} from 'react';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {delayRender, continueRender, cancelRender, staticFile} from 'remotion';
export type Std = {tex: Record<string, {map: THREE.Texture; nor: THREE.Texture}>; mod: Record<string, THREE.Object3D>};
let P: Promise<Std> | null = null, READY: Std | null = null;
const load = async (TEX: string[], MOD: string[]): Promise<Std> => { const tl = new THREE.TextureLoader(), gl = new GLTFLoader();
  const tex = Object.fromEntries(await Promise.all(TEX.map(async (n) => { const [map, nor] = await Promise.all(['diff', 'nor'].map((k) => tl.loadAsync(staticFile(`polyhaven/tex/${n}_${k}.jpg`)))); map.colorSpace = THREE.SRGBColorSpace; for (const t of [map, nor]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; } return [n, {map, nor}]; })));
  const mod = Object.fromEntries(await Promise.all(MOD.map(async (n) => { const g = await gl.loadAsync(staticFile(`polyhaven/models/${n}/${n}.gltf`)); g.scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.castShadow = m.receiveShadow = true; }); return [n, g.scene]; })));
  return {tex, mod}; };
export const useStd = (TEX: string[], MOD: string[]) => { const [a, setA] = useState<Std | null>(READY), [h] = useState(() => (READY ? null : delayRender('photo assets', {timeoutInMilliseconds: 240000})));
  useEffect(() => { if (h !== null) (P ??= load(TEX, MOD)).then(setA, (e) => cancelRender(e)); }, [h]);
  useEffect(() => { if (a && h !== null) requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h))); }, [a, h]);
  if (a) READY = a; return a; };
/** photo material; geometry built by the t* helpers below carries uv in metres, so `tile` = metres per repeat */
export const photo = (s: Std, n: string, tile: number, color = '#ffffff', rough = 0.92, ns = 1, o: THREE.MeshStandardMaterialParameters = {}) => { const t = s.tex[n], map = t.map.clone(), nor = t.nor.clone(); map.repeat.set(1 / tile, 1 / tile); nor.repeat.set(1 / tile, 1 / tile);
  return new THREE.MeshStandardMaterial({map, normalMap: nor, normalScale: new THREE.Vector2(ns, ns), color, roughness: rough, metalness: 0, ...o}); };
/** box with uv in metres on every face */
export const tbox = (w: number, h: number, d: number) => { const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv as THREE.BufferAttribute, D = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let i = 0; i < uv.count; i++) { const [a, b] = D[Math.floor(i / 4)]; uv.setXY(i, uv.getX(i) * a, uv.getY(i) * b); } return g; };
export const tplane = (w: number, h: number) => { const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w, uv.getY(i) * h); return g; };
