import { type BoardShape } from './boardShape';

/**
 * **Where the rear foot stands, a bench's option only** (`AttachedRider.rearFoot`; `docs/research/stability/back-foot-place/`). No address reads it and the game never sets it:
 * without it the feet stand where `stanceFeet` puts them for the whole ride, to the last digit.
 *
 * The rear foot goes to `at` m from the tail; the front foot stays, so the stance gets wider and its middle, over which the surfer stands with the weight half and half, goes back by half of the way.
 * What goes with it: the posture and the place it stands on (`riderPose`), how far back the feet can press, how far across they can (`reach`), the couple the two feet can hold against the trunk's
 * twist (half their spacing, `AttachedRider.predictiveBank`) and the lower legs' share of the body's yaw inertia (`LOWER_PER_METRE`).
 * What doesn't: the leg's length and strength (one leg for both feet, straight up from their middle), and what the balance believes about the board (`told`).
 */
/** Today's place, m from the tail (`stanceFeet`). */
export const REAR_FOOT_TODAY = 0.3;
/** The foot slides there in this time, s. */
const SLIDE = 0.4;
/** Half of the sole's length, m (`regularPlaces`), and how much of the deck's edge is round and carries no foot, m (a modelling choice; the hands' own 2 cm in from the rail). */
const SOLE = 0.13;
const ROUND = 0.02;
/** The lower legs' yaw inertia for each metre that half the feet's spacing grows, kg·m²/m: `docs/research/new-rider/3.2/inertia.probe.ts` with the feet 0.355, 0.39 and 0.42 m off the middle, within 0.05 kg·m² in all three stances. */
export const LOWER_PER_METRE = 4.6;

export class RearFoot {
  /** How long the surfer has stood with this option set, s. */
  time = 0;
  /** How far behind today's place the foot stands now, m, and how fast it goes there, m/s. */
  back = 0;
  rate = 0;
  /** Where the bench has the surfer take the weight on purpose, m from the middle of the feet (+ toward the nose), and how fast, m/s (`StandingBody.goPlace`): (share on the front foot − 0.5) × the feet's spacing. */
  place = 0;
  pace = 0;

  /** `from`: when it begins to slide, s on its own clock; `over`: for how long, s (0: at once); `told`: the share of what the surfer's middle has gone back that the balance is told (`WaterBalance.station`). */
  constructor(readonly at: number, readonly from = 0, readonly over = SLIDE, readonly told = 0) {}

  /** One substep of `h` s of a standing surfer. The clock is the foot's own: `AttachedRider.phaseTime` stops when the rise is over, and stays 0 for a surfer who was put on the board standing. */
  step(h: number): void {
    this.time += h;
    const way = REAR_FOOT_TODAY - this.at;
    const x = this.over > 0 ? Math.max(0, Math.min(1, (this.time - this.from) / this.over)) : this.time >= this.from ? 1 : 0;
    this.back = way * x * x * x * (10 - 15 * x + 6 * x * x);
    this.rate = this.over > 0 ? (way * 30 * x * x * (1 - x) * (1 - x)) / this.over : 0;
  }

  /** How far across the deck the feet can press with the push at `z` m along the board, m: the front foot's whole sole, the rear foot's as far as there is deck under it, and between the two in proportion. */
  reach(shape: BoardShape, feet: { rear: number; front: number }, z: number): number {
    const deck = shape.curves.width(Math.min(1, Math.max(0, feet.rear / shape.length + 0.5))) / 2 - ROUND;
    const share = Math.max(0, Math.min(1, (z - feet.rear) / (feet.front - feet.rear)));
    return SOLE - (1 - share) * Math.max(0, SOLE - deck);
  }
}
