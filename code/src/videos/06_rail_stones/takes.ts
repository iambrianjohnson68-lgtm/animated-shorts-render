// 06 rail stones - camera: one take per beat; push-in on every named thing; low angles on the track and the heat, high
// angles on the kink. az 0 = camera on +z (field side) looking at the line toward -z; az 180 = from the -z side (people side).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {R, TW, KX, HEAP, THERMO, GROW, LAB, TRAY_DX, X_STOP, T_STOP} from './world';
export const PROPS: Props = {
  kink: [[KX, 0.6, 0], [8, 1.0, 2.6]], sharp: [[-8, 0.4, 0], [2.0, 0.35, 1.6]], pebbles: [[24, 0.4, 0], [2.4, 0.4, 1.8]],
  heap: [[HEAP[0], 0.5, HEAP[2]], [1.6, 0.6, 1.2]], thermo: [[THERMO[0], 2.25, THERMO[2]], [0.4, 0.95, 0.2]],
  approach: [[25, 2.0, 0], [2.0, 2.0, 2.2]], stopgap: [[(X_STOP + KX) / 2, 1.4, 0], [5.5, 1.6, 2.6]],
  growlong: [[GROW.x - 3, 0.6, GROW.z], [3.2, 0.6, 0.5]], growend: [[GROW.x - 0.05, 0.75, GROW.z], [0.75, 0.75, 0.4]],
  trayL: [[LAB.x - TRAY_DX + 0.05, LAB.y + 0.38, LAB.z], [0.62, 0.32, 0.3]], trayR: [[LAB.x + TRAY_DX - 0.05, LAB.y + 0.38, LAB.z], [0.62, 0.32, 0.3]],
  endwide: [[-9, 1.8, -1.5], [6, 2.2, 2.4]],
};
export const TAKES: Take[] = [
  {name: 'hook', why: 'flash-forward: low along the rails at the sun-kinked track; cut on "बिना" to the sharp stones from above', keys: [
    K(R.hook, 'prop:kink', 'FS', 98, 4, 42, {push: 1.05})]},
  {name: 'hookstones', why: 'the sharp crushed stone between the sleepers; push in', keys: [K(TW('hook', 'बिना') - 0.05, 'prop:sharp', 'MCU', 184, 52, 40, {push: 1.12})]},
  {name: 'lock', why: 'low angle: the train rolls over the stones (they carry its weight... but not only that)', keys: [K(R.lock, 'prop:sharp', 'MCU', 202, 13, 46, {push: 1.04})]},
  {name: 'swap', why: 'the contractor mocks Ramu; arc onto his heap of round river pebbles on "गोल"', keys: [
    K(R.swap, ['shopper2', 'man'], 'MS', 184, 6, 40, {push: 1.04}),
    K(TW('swap', 'गोल') - 0.1, 'prop:heap', 'MS', 206, 18, 40, {move: 'arc', lead: 0.3, dur: 0.6, push: 1.06})]},
  {name: 'qyou', why: 'question to the viewer: the contractor shrugs at camera', keys: [K(R.qyou, 'shopper2', 'MCU', 176, 2, 40, {push: 1.08})]},
  {name: 'winter', why: 'misty winter: trains run fine over the pebbles; arc onto Ramu as they laugh', keys: [
    K(R.winter, ['shopper2', 'youngman', 'man'], 'FS', 182, 8, 46, {push: 1.04}),
    K(TW('winter', 'रामू') - 0.1, 'man', 'MCU', 200, 3, 40, {move: 'arc', lead: 0.3, dur: 0.6, push: 1.06})]},
  {name: 'may', why: 'May: low angle up at the rail thermometer against the sun; it climbs to 60', keys: [K(R.may, 'prop:thermo', 'MS', 14, -14, 46, {push: 1.1})]},
  {name: 'qcity', why: 'question to the viewer: Ramu sweating, to camera', keys: [K(R.qcity, 'man', 'MCU', 172, 1, 40, {push: 1.07})]},
  {name: 'grow', why: 'a long rail on blocks: push to its free end; it slides 12 cm along the tape on "बारह"', keys: [
    K(R.grow, 'prop:growlong', 'MS', 34, 8, 40, {push: 1.04}),
    K(TW('grow', 'बारह') - 0.35, 'prop:growend', 'MCU', 10, 12, 40, {move: 'dolly', lead: 0.35, dur: 0.6, push: 1.08})]},
  {name: 'bend', why: 'high angle over the pebble stretch: the track snakes sideways on "मुड़" (kick)', keys: [K(R.bend, 'prop:kink', 'FS', 100, 12, 44, {push: 1.04})]},
  {name: 'train', why: 'low along the line from the kink: a headlight comes down the track', keys: [K(R.train, 'prop:approach', 'FS', 94, 2, 38, {push: 1.06})]},
  {name: 'qtrain', why: 'question to the viewer: the loco looms toward the bent rails', keys: [K(R.qtrain, 'prop:approach', 'MS', 90, 5, 40, {push: 1.1})]},
  {name: 'flag', why: 'Ramu runs at the train with the red flag; wide on "रुक": it stops a few metres short (kick)', keys: [
    K(R.flag, 'man', 'MS', 160, 5, 44, {push: 1.02}),
    K(T_STOP - 0.15, 'prop:stopgap', 'FS', 96, 9, 42, {push: 1.04})]},
  {name: 'qmarbles', why: 'question to the viewer: the kid wobbles on marbles', keys: [K(R.qmarbles, 'kid', 'MS', 6, 4, 40, {push: 1.08})]},
  {name: 'yousee', why: 'cut-away tray of round pebbles: the hand pushes the sleeper, the pebbles roll away', keys: [K(R.yousee, 'prop:trayL', 'MCU', 2, 9, 40, {push: 1.06})]},
  {name: 'grip', why: 'tray of sharp stones: same push, the sleeper does not move; push in on "जकड़"', keys: [K(R.grip, 'prop:trayR', 'MCU', -2, 9, 40, {push: 1.1})]},
  {name: 'end', why: 'golden: Ramu proud, the contractor sheepish, a train rolls by on sharp stone; crane up and back', keys: [
    K(R.end, ['man', 'shopper2'], 'MCU', 184, 5, 40, {push: 1.05}),
    K(TW('end', 'बचा') - 0.3, 'prop:endwide', 'MS', 176, 12, 46, {move: 'pullpush', lead: 0.5, dur: 1.2, push: 0.97})]},
];
export const KICKS: Kick[] = [{t: TW('bend', 'मुड़'), a: 1.2, z: 0.03}, {t: T_STOP, a: 1.0, z: 0.03}, {t: TW('hook', 'मुड़'), a: 0.5, z: 0.015}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
