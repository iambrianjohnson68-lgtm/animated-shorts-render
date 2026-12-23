import React from 'react'; import * as THREE from 'three';
export const AUDIO = {voice: null as string | null, bed: null as string | null}; export const useSetData = () => 0;
const m = new THREE.MeshStandardMaterial({color: '#b98d63', roughness: 1}), w = new THREE.MeshStandardMaterial({color: '#c99a6a', roughness: 1});
export const SetBefore: React.FC<any> = () => <><mesh material={m} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 60]} /></mesh><mesh material={w} position={[0, 3, -3]} receiveShadow><planeGeometry args={[60, 6]} /></mesh></>;
export const SetAfter: React.FC<any> = () => null;
