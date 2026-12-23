import {K, type Props} from '../../engine/camera/takes_api';
export const PROPS: Props = {l: [[-1.9, 0.75, 0], [0.62, 0.8, 0.1]], r: [[0.95, 0.75, 0], [0.9, 0.8, 0.1]], all: [[0, 0.75, 0], [3.4, 0.9, 0.1]]};
export const TAKES = [{name: 'a', keys: [K(0, 'prop:l', 'MS', 0, 3, 30)]}, {name: 'b', keys: [K(1, 'prop:r', 'MS', 0, 3, 30)]}, {name: 'c', keys: [K(2, 'prop:all', 'MS', 0, 3, 30)]}];
export const KICKS: any[] = [], WHIPS: any[] = [], FLASHES: any[] = [];
