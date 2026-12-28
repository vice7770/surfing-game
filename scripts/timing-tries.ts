/** Which moves a ride of the time map is read for: the ones its hands try for. Used where the ride is ridden (for its water) and where the report is written. */
import { GET_UP } from '../src/scene/rig/getUp';
import { bottomTops, cutbacks, pumps, standUp, swings, type GetUpTimes, type Move, type MoveName, type Row } from './timing-moments';

const drawn: GetUpTimes = { handsDown: GET_UP.hands.by, armsStraight: GET_UP.arms.straight, rearFoot: GET_UP.feet.rear, frontFoot: GET_UP.feet.front, handsLeave: GET_UP.hands.leave };
/** Which hands a move is read from: the ones that try for it. (With nothing held no first turn is meant, so standing up has none.) */
export const TRY: Record<MoveName, (hand: string) => boolean> = { 'bottom-top': (h) => h.startsWith('top') || h === 'stored', 'from-above': (h) => h.startsWith('top') || h === 'back' || h === 'stored', 'stand-up': (h) => h === 'stand' || h === 'stored', cutback: (h) => h === 'back' || h === 'stored', pump: (h) => h === 'pump' };
export function movesIn(rows: readonly Row[], way: number, hand: string): Move[] {
  return [...(TRY['bottom-top'](hand) ? bottomTops(rows, way) : []), ...(TRY['from-above'](hand) ? swings(rows, way) : []), ...(TRY['stand-up'](hand) ? [standUp(rows, way, drawn)].filter((m) => m !== null).map((m) => (hand === 'stand' ? { ...m, measures: { ...m.measures, 'P5-B0': null } } : m)) : []), ...(TRY.cutback(hand) ? cutbacks(rows, way) : []), ...(TRY.pump(hand) ? pumps(rows, way) : [])];
}
