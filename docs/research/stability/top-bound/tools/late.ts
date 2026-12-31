/**
 * The later verdict (README, section J; bench only): while the turn at the wall is on, the capture test ends the ride only once the capture point has been past the feet for so many s without a break. The other tests, and the capture test at any other time, stay the game's.
 */
import type { Any } from '../../top-turn/tools/sea';
/** J0 the game's, J1, J2, and never as the bound. */
export const LATE = [0, 0.15, 0.3, Infinity];
export interface Verdicts { /** The tick at which each would have ended the ride. */ at: (number | undefined)[]; /** The capture point is past saving now. */ over: boolean }
/** Hangs the four verdicts on one surfer; `now` is the tick being ridden. The ride itself goes by `arm`, or by none of them (`undefined`). The game's own test is read from the class, since a copied surfer brings the hook of the one it was copied from. */
export function verdicts(rider: Any, arm: number | undefined, now: () => number): Verdicts {
  const own = Object.getPrototypeOf(rider).fallCounts as (h: number) => boolean, said: Verdicts = { at: LATE.map(() => undefined), over: false }; let past = 0;
  rider.fallCounts = (h: number): boolean => {
    const fallen = own.call(rider, h), on = !!rider.wallTurn?.on, tick = now(); past = fallen ? past + h : 0; said.over = fallen;
    LATE.forEach((most, k) => { if (fallen && said.at[k] === undefined && (!on || most === 0 || past > most)) said.at[k] = tick; });
    return arm !== undefined && said.at[arm] === tick;
  };
  return said;
}
