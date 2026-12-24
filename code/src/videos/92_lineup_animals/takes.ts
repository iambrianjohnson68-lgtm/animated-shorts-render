import {K, type Props} from '../../engine/camera/takes_api';
export const PROPS: Props = {l: [[-2.35, 0.45, 0.2], [0.75, 0.5, 0.2]], r: [[1.0, 0.8, 0], [1.15, 0.9, 0.2]], all: [[3.4, 1.2, -1.4], [1.5, 1.2, 0.2]]};
export const TAKES = [{name: 'a', keys: [K(0, 'prop:l', 'MS', 0, 3, 30)]}, {name: 'b', keys: [K(1, 'prop:r', 'MS', 0, 3, 30)]}, {name: 'c', keys: [K(2, 'prop:all', 'MS', 0, 3, 30)]}];
export const KICKS: any[] = [], WHIPS: any[] = [], FLASHES: any[] = [];
