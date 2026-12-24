// 10 burj khalifa - the flight lives in world.ts (camKey); one dummy take keeps the engine's solver camera happy.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
export const PROPS: Props = {site: [[0, 0, 0], [1, 1, 1]]};
export const TAKES: Take[] = [{name: 'hook', why: 'one flight', keys: [K(0, 'prop:site', 'MS', 0, 10, 40)]}];
export const KICKS: Kick[] = [], WHIPS: Whip[] = [], FLASHES: Flash[] = [];
