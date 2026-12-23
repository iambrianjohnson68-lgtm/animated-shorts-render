// 05 moon harbour - camera: one continuous take per beat; push-in on every named thing, low angles on the hero (hook, seen, what),
// high angles on the harbour (yousee, laughed). az 0 = camera on +z (sea side) looking at the town; az 180 = from the quay looking out to sea.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import type {V3} from '../../engine/core/clock';
import {R, TW, T_VANISH, T_SCRAPE, T_NOON, T_EVE, T_MORN, MOON, HERO, SCRAPE_P, TIDE_BOARD, POST, BAR, OFFICE, BEACH, FLEET} from './world';
const md = Math.hypot(...MOON), mv: V3 = [HERO[0] + MOON[0] / md * 60, 1 + MOON[1] / md * 60, HERO[2] + MOON[2] / md * 60];
export const PROPS: Props = {
  moon: [mv, 8], masts: [[-1, 2.4, 17], [9, 2.4, 4]],
  harbour: [[0, -1.2, 23], [13, 1.5, 12]], bar: [[0, -1.5, BAR.zc], [13, 1.0, 4]], basin: [[0, 0, 24], [10, 2, 8]],
  rocks: [[SCRAPE_P[0] - 1.2, SCRAPE_P[1] + 0.6, SCRAPE_P[2]], [3.2, 1.6, 2.6]], board: [[TIDE_BOARD[0], TIDE_BOARD[1] + 0.2, TIDE_BOARD[2]], [1.4, 1.9, 0.3]],
  post: [[POST[0], -1.4, POST[2]], [2.4, 1.5, 1.2]], barwide: [[0, -1.3, BAR.zc - 2], [11, 1.6, 5]],
  castle: [[BEACH.x + 0.1, 0.35, BEACH.z + 1.3], [0.75, 0.45, 0.6]],
  table: [[OFFICE.x + 0.3, 1.15, OFFICE.z - 0.9], [1.5, 0.9, 1.1]], bump: [[OFFICE.x, 1.35, OFFICE.z - 0.4], [0.75, 0.6, 0.5]], bumpsmall: [[OFFICE.x, 1.1, OFFICE.z - 0.4], [0.7, 0.45, 0.5]],
  horizon: [[0, 6, 50], [6, 4, 2]], fleet: [FLEET, [9, 2.5, 4]],
};
export const TAKES: Take[] = [
  {name: 'hook', why: 'low angle up at the full Moon over the masts; it blinks out on "vanished"; tilt down + push onto the harbour master waving his lantern on "emptied"', keys: [
    K(R.hook, 'magee', 'FS', 180, -9, 46, {push: 1.04, sy: -0.5}),
    K(TW('hook', 'emptied'), 'magee', 'MS', 162, 4, 40, {move: 'arc', lead: 0.35, dur: 0.55, push: 1.06})]},
  {name: 'yousee', why: 'high angle over the basin; push down onto the sandbar on "sandbar"', keys: [
    K(R.yousee, 'prop:harbour', 'FS', 180, 52, 55, {push: 1.04}),
    K(TW('yousee', 'sandbar'), 'prop:bar', 'FS', 182, 38, 50, {move: 'dolly', lead: 0.45, dur: 0.9, push: 1.05})]},
  {name: 'seen', why: 'low angle close-up: he looks up at the empty sky', keys: [K(R.seen, 'magee', 'CU', 12, -12, 40, {push: 1.08})]},
  {name: 'captains', why: 'the two captains at the crate table; arc onto each mocker on his line', keys: [
    K(R.captains, ['cop', 'man'], 'MS', 18, 6, 40, {push: 1.05}),
    K(TW('nightlight', 'nightlight'), 'cop', 'MCU', 28, 3, 40, {move: 'arc', lead: 0.3, dur: 0.6, push: 1.07}),
    K(TW('pitch', 'sail'), 'man', 'MCU', -8, 3, 40, {move: 'arc', lead: 0.3, dur: 0.6, push: 1.07})]},
  {name: 'three', why: 'pull back from the quay: three ship lanterns slide out of the basin', keys: [K(R.three, 'prop:basin', 'FS', 186, 26, 56, {push: 0.93})]},
  {name: 'blind', why: 'behind the harbour master into the black: the lanterns head for the mouth', keys: [K(R.blind, 'magee', 'MS', 180, 6, 42, {push: 1.05, sx: -0.25})]},
  {name: 'scrape', why: 'the lead ship grinds onto the rocks: kick on "scrapes"', keys: [K(R.scrape, 'prop:rocks', 'MS', 232, 12, 40, {push: 1.08})]},
  {name: 'dawn', why: 'dawn: the painted tide gauge on the quay wall, water far above LOW; arc onto the laughing captains on "highest"', keys: [
    K(R.dawn, 'prop:board', 'MS', 4, 34, 40, {push: 1.05}),
    K(TW('dawn', 'highest'), ['cop', 'man'], 'MS', 12, 8, 40, {move: 'arc', lead: 0.35, dur: 0.75, push: 1.05})]},
  {name: 'more', why: 'cut: the captain crows', keys: [K(R.more, 'cop', 'MCU', 18, 0, 40, {push: 1.1})]},
  {name: 'castle', why: 'ground-level low angle on a sandcastle; the water creeps up to it', keys: [K(R.castle, 'prop:castle', 'MCU', 196, 5, 40, {push: 1.1})]},
  {name: 'notanymore', why: 'the striped tide post on the sandbar (morning low)', keys: [K(R.notanymore, 'prop:post', 'MS', 180, 9, 40, {push: 1.05})]},
  {name: 'noon', why: 'cut (noon): water barely over the bar', keys: [K(T_NOON - 0.05, 'prop:post', 'MS', 176, 8, 40, {push: 1.06})]},
  {name: 'evening', why: 'cut (evening, golden): the bar stays dry', keys: [K(T_EVE - 0.05, 'prop:post', 'MS', 190, 8, 40, {push: 1.06})]},
  {name: 'morning', why: 'cut (next morning): wide high reveal, the sandbar is a beach with gulls', keys: [
    K(T_MORN - 0.05, 'prop:barwide', 'FS', 180, 24, 55, {push: 0.94}),
    K(TW('notanymore', 'beach'), 'prop:post', 'MS', 182, 14, 40, {move: 'dolly', lead: 0.3, dur: 0.7, push: 1.05})]},
  {name: 'what', why: 'low angle on the harbour master looking up', keys: [K(R.what, 'magee', 'MCU', -14, -6, 46, {push: 1.07})]},
  {name: 'sheet', why: 'the office table: a hand lifts the bedsheet into a bump; push in on "bump"', keys: [
    K(R.sheet, 'prop:table', 'MS', 0, 24, 40, {push: 1.04}),
    K(TW('sheet', 'bump') - 0.1, 'prop:bump', 'MS', 6, 18, 40, {move: 'dolly', lead: 0.3, dur: 0.7, push: 1.06})]},
  {name: 'sun', why: 'low angle out to sea: the low sun over the horizon', keys: [K(R.sun, 'prop:horizon', 'FS', 180, -2, 50, {push: 1.05})]},
  {name: 'third', why: 'the Moon hand is gone; the small Sun hand lifts a small bump; push in on "third"', keys: [
    K(R.third, 'prop:table', 'MS', -6, 24, 40, {push: 1.03}),
    K(TW('third', 'shrinks') - 0.1, 'prop:bumpsmall', 'MS', -2, 18, 40, {move: 'dolly', lead: 0.3, dur: 0.7, push: 1.07})]},
  {name: 'laughed', why: 'high crane over the harbour: the fleet sits behind the dry sandbar', keys: [K(R.laughed, 'prop:harbour', 'FS', 172, 58, 55, {push: 1.04})]},
  {name: 'still', why: 'push in on the two captains, their ship behind them going nowhere', keys: [K(R.still, ['cop', 'man'], 'MS', 182, 7, 50, {push: 1.08})]},
  {name: 'dark', why: 'night: out over the bar to the three lanterns riding at anchor at sea; slow pull back', keys: [K(R.dark, 'prop:fleet', 'FS', 180, 8, 50, {push: 0.95})]},
];
export const KICKS: Kick[] = [{t: T_VANISH, a: 1, z: 0.02}, {t: T_SCRAPE, a: 1.4, z: 0.04}, {t: TW('notanymore', 'beach'), a: 0.6, z: 0.02}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
