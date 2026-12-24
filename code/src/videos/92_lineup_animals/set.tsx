// animals up close (test stage, not a story)
import React, {useMemo} from 'react'; import * as THREE from 'three'; import {makeAnimals, Beast, Hen} from '../08_stepwell/animals';
export const AUDIO = {voice: null as string | null, bed: null as string | null}; export const useSetData = () => useMemo(() => (typeof document === 'undefined' ? null : makeAnimals()), []);
const m = new THREE.MeshStandardMaterial({color: '#b98d63', roughness: 1}), w = new THREE.MeshStandardMaterial({color: '#8fb0c8', roughness: 1});
export const SetBefore: React.FC<any> = ({d, f}) => { const t = f / 30; return <><mesh material={m} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 60]} /></mesh><mesh material={w} position={[0, 3, -5]} receiveShadow><planeGeometry args={[60, 12]} /></mesh>
  {d && <><Beast d={d} k="goat" p={[-2.4, 0, 0]} r={-0.45} t={t} seed={7} /><Hen d={d} p={[-1.75, 0, 0.55]} t={t} i={0} /><Hen d={d} p={[-2.7, 0, 0.7]} t={t} i={1} /><Beast d={d} k="dog" p={[-3.1, 0, 0.35]} r={-0.6} t={t} seed={2} /><Beast d={d} k="cow" p={[0.7, 0, -0.6]} r={-0.5} t={t} seed={3} /><Beast d={d} k="camel" p={[3.6, 0, -1.6]} r={-2.7} t={t} seed={5} /><Beast d={d} k="goatB" p={[1.9, 0, 0.6]} r={-2.6} t={t} seed={4} graze={1} /></>}</>; };
export const SetAfter: React.FC<any> = () => null;
