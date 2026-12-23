// 08 stepwell - the flight lives in world.ts (camKey). The solver camera of the engine is not used; one dummy take keeps its module happy.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from './world';
export const PROPS: Props = {pit: [[0, 0, 0], [1, 1, 1]]};
export const TAKES: Take[] = [{name: 'hook', why: 'one flight', keys: [K(0, 'prop:pit', 'MS', 0, 10, 40)]}];
export const KICKS: Kick[] = [{t: T.fall + 0.1, a: 1, z: 0.02}], WHIPS: Whip[] = [], FLASHES: Flash[] = [];
