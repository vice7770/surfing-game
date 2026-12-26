/**
 * Three trials on the bench only; no game file is touched, and without SLOWWALL nothing is. The first two hold down the pace the wall's water is reckoned from, where it is higher than a wave of that height has when it breaks: the wall keeps its shape, its height, its time and its own pace over the ground.
 * The law stays as the game has it (`SteepPatch`: the water keeps its speed as the wave sees it, less what it climbs).
 *   env SLOWWALL=1.2   how slow would it have to be (LINE.md, "How fast a wall the turn can bear"): at most the foot's own flow + root(2 g height + most^2), so that at most `most` m/s run over the crest
 *   env SLOWWALL=face  a real face's pace, the water adviser's change (c) (`docs/research/water-physics/notes/2026-12-26-wall-pace.md`; LINE.md, "The wall's water at a real face's pace"): at most the foot's own flow + root(g x all the water under the crest: the still depth there and the crest's height over the still water)
 *   env SLOWWALL=over  the other way round, for the question how much water over the crest a turn bears (LINE.md, 26 December, 13:29 UTC): at LEAST so many m/s run over the crest all along the wall, as many as the walk's `water` says (`waterShare`); where more run already nothing changes. The wall itself, its shape, height and way over the ground stay as they are.
 */
import { PhysicalSurfWater } from '../../../../src/physics/PhysicalSurfWater';
import { SteepPatch } from '../../../../src/physics/SteepPatch';
import { STEEP_HEAD, STEEP_LANE_SPACING, STEEP_LANE_STRIDE, STEEP_SLOT_FLOATS } from '../../../../src/wave/steepMap';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const G = 9.81, foot = { x: 0, z: 0 };
/** The game's own water at work: its wall is told only the surface and the flow under it, not the bed. */
let sea: Any;
/** The still water's level and its depth at (x, z), m: of a recorded wave, or of the game's own water. */
const stillAt = (under: Any, x: number, z: number): [number, number] => {
  if (under.stillDepthAt) return [0, under.stillDepthAt(x, z)];
  const { solver } = sea; return [solver.restLevel, Math.max(0, solver.restLevel - solver.sampleCentered(solver.bed, x, z))];
};
/** How much of the change is made, 1 all of it, 0 none: a walk can go over to the trial's water in steps (`walk.ts`, `water`). With SLOWWALL=over: the m/s over the crest, less than 0: today's water. */
let share = 1;
export const waterShare = (f?: number): number => { if (f !== undefined) share = f; return share; };
/** From now on, on every wall read in this program: at most `most` m/s over the crest, or a real face's pace. */
export function slowWall(most: number | 'face' | 'over'): void {
  const P = SteepPatch.prototype as Any, own = P.halves as (earlier: ArrayLike<number> | undefined, past: number) => void, W = PhysicalSurfWater.prototype as Any, steepNow = W.steepNow as () => unknown;
  W.steepNow = function (this: Any): unknown { sea = this; return steepNow.call(this); };
  P.halves = function (this: Any, earlier: ArrayLike<number> | undefined, past: number): void {
    own.call(this, earlier, past); const { now, rates } = this as { now: Float64Array; rates: Float64Array };
    for (let head = 0; head < now.length; head += STEEP_SLOT_FLOATS) for (let n = 0; n < now[head + 1]; n += 1) {
      const o = head + STEEP_HEAD + n * STEEP_LANE_STRIDE, x = now[head] + n * STEEP_LANE_SPACING, crest = now[o], top = now[o + 3]; this.under.flow(x, crest + now[o + 1], foot);
      let under: number; if (most === 'face') { const [rest, depth] = stillAt(this.under, x, crest); under = G * Math.max(0, depth + top - rest); } else { const m = most === 'over' ? share : most; under = 2 * G * Math.max(0, top - now[o + 4]) + m * m; }
      const pace = foot.z + Math.sqrt(under); if (most === 'over') { if (share >= 0 && rates[o + 7] < pace) rates[o + 7] = pace; } else if (rates[o + 7] > pace) rates[o + 7] = share === 1 ? pace : rates[o + 7] + share * (pace - rates[o + 7]);
    }
  };
}
const asked = process.env.SLOWWALL;
if (asked) { slowWall(asked === 'face' || asked === 'over' ? asked : Number(asked)); console.log(asked === 'over' ? 'TRIAL: at least so many m/s over the crest as the walk says' : asked === 'face' ? "TRIAL: the wall's water at a real face's pace" : `TRIAL: at most ${asked} m/s over the crest`); }
