/**
 * A trial on the bench only, for the question "how slow would the wall have to be?" (LINE.md, "How fast a wall the turn can bear"): the same wall with the same shape, height and time, and only the pace its water is reckoned from held down where it is higher than a wave of that height has when it breaks.
 * The law stays as the game has it (`SteepPatch`: the water keeps its speed as the wave sees it, less what it climbs): with the pace held at the foot's own flow + root(2 g height + most^2), at most `most` m/s run over the crest. No game file is touched; without SLOWWALL nothing is.
 *   env SLOWWALL=1.2
 */
import { SteepPatch } from '../../../../src/physics/SteepPatch';
import { STEEP_HEAD, STEEP_LANE_SPACING, STEEP_LANE_STRIDE, STEEP_SLOT_FLOATS } from '../../../../src/wave/steepMap';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const G = 9.81, foot = { x: 0, z: 0 };
/** At most `most` m/s over the crest from now on, on every wall read in this program. */
export function slowWall(most: number): void {
  const P = SteepPatch.prototype as Any, own = P.halves as (earlier: ArrayLike<number> | undefined, past: number) => void;
  P.halves = function (this: Any, earlier: ArrayLike<number> | undefined, past: number): void {
    own.call(this, earlier, past); const { now, rates } = this as { now: Float64Array; rates: Float64Array };
    for (let head = 0; head < now.length; head += STEEP_SLOT_FLOATS) for (let n = 0; n < now[head + 1]; n += 1) {
      const o = head + STEEP_HEAD + n * STEEP_LANE_STRIDE, high = Math.max(0, now[o + 3] - now[o + 4]); this.under.flow(now[head] + n * STEEP_LANE_SPACING, now[o] + now[o + 1], foot);
      const pace = foot.z + Math.sqrt(2 * G * high + most * most); if (rates[o + 7] > pace) rates[o + 7] = pace;
    }
  };
}
if (process.env.SLOWWALL) { slowWall(Number(process.env.SLOWWALL)); console.log(`TRIAL: at most ${process.env.SLOWWALL} m/s over the crest`); }
