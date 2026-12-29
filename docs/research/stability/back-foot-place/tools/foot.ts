/** The bench's rear foot and the weight on it (`src/physics/rearFoot.ts`), set on one surfer. */
import { RearFoot } from '../../../../../src/physics/rearFoot';
import { kneeStrength } from '../../../../../src/physics/standingBody';
import type { Any } from './lab';

const LENGTH = 1.778, FRONT = 0.93;
/** The rear foot `at` m from the tail (undefined: the game as it is, no option at all). */
export function setFoot(rider: Any, at: number | undefined, from = 0, over = 0.4, told = 0): void { rider.rearFoot = at === undefined ? undefined : new RearFoot(at, from, over, told); }
/** Takes the weight to a share on the front foot in one smooth move (least jerk), as a move on purpose. */
export class Weight {
  private from = 0; private to = 0; private begun = 0; private over = 1;
  constructor(private readonly rider: Any, private readonly at: number) {}
  go(t: number, share: number, over = 0.35): void { this.from = this.rider.rearFoot.place; this.to = (share - 0.5) * (FRONT - this.at); this.begun = t; this.over = over; }
  step(t: number): void {
    const x = Math.max(0, Math.min(1, (t - this.begun) / this.over)), way = this.to - this.from, foot = this.rider.rearFoot;
    if (!foot) return;
    foot.place = this.from + way * x ** 3 * (10 - 15 * x + 6 * x * x); foot.pace = (way * 30 * x * x * (1 - x) ** 2) / this.over;
  }
}
/** What the feet do now: the press along the board, m from the tail; across, mm; the share on the front foot; and how much of the back leg's strength its share of the load takes (half of both legs'). */
export function feet(rider: Any): { place: number; across: number; share: number; knee: number; edge: number } {
  const cop = rider.contact.centreOfPressure, long = rider.parts[1] - rider.base.y + rider.leg.extension - 0.075, share = rider.contact.frontShare as number;
  return { place: cop.z + LENGTH / 2, across: cop.x * 1000, share, knee: ((1 - share) * rider.legLoad) / (kneeStrength(long) / 2), edge: Math.abs(rider.desiredCop.x) / rider.soleReach(cop.z) };
}
