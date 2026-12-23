// 06 rail stones - set entry for the engine: the railway line, halt, explainers (rail.tsx). Characters stay flat 2D cut-outs.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import type {Stage} from './stage';
import {makeMats, Rail, type RM} from './rail';
// SCRATCH voice (Kokoro hm_omega) until the AIAwaaz Bunty take is approved; same file name, so only voice.wav changes.
export const AUDIO: {voice: string | null; bed: string | null} = {voice: '06_rail_stones/voice.wav', bed: null};
export const useSetData = () => useMemo(() => makeMats(), []);
type P = {d: RM; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({d, f, st, cam, tod}) => <Rail M={d} f={f} cam={cam} people={st.people} tod={tod} />;
export const SetAfter: React.FC<P> = () => null;
