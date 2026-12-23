// 05 moon harbour - set entry for the engine: harbour town + office + beach (harbour.tsx). Characters stay flat 2D cut-outs.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import type {Stage} from './stage';
import {makeMats, Harbour, type HM} from './harbour';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: '05_moon_harbour/voice.wav', bed: null};
export const useSetData = () => useMemo(() => makeMats(), []);
type P = {d: HM; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({d, f, st, cam, tod}) => <Harbour M={d} f={f} cam={cam} people={st.people} tod={tod} />;
export const SetAfter: React.FC<P> = () => null;
