import type { Quaternion } from 'three';
import type { BoardBody } from './BoardBody';
import { createWaterSample, type SurfWater } from './SurfWater';
import { WaveFrameGauge } from './waveFrame';

/**
 * **The wall the low turn sees coming** (`?turnWall=ahead`; `docs/research/stability/turn-force/README.md`, section 22). A steep wall comes under the board within 0.06 s, and a surfer who leans for the water that is under them has the
 * board on edge in it by then. So the turn looks along the board's way: the mean tilt of the water to come, across the board, the nearer the more it counts. A body stays over its feet when it leans now as the pushes to come will point,
 * by the pace at which it falls (the root of g over the leg). `TurnForce` leans the turn's own lean less that tilt, and the rail stays in the water as it was.
 * The same look as the Snap's on a steep wall (`WallTurn.step` in `snapMove.ts`).
 */
const DEG = 180 / Math.PI;
export const WALL_AHEAD = {
  /** How far it looks, s, and how often, s. */
  sight: 0.9, every: 0.075,
  /**
   * The way it looks along: 2 the turn the board is in now as it goes on when the surfer comes up from here, whole until `fades[0]` s and gone at `fades[1]` (a lean of 40 degrees on level water, 7.5 m/s: 39 after 0.2 s, 4 after 0.6);
   * 1 the turn the stick asks for, 0 straight on. The turn now is followed over `turnTime`, s. And read `lead` s later: the body follows the lean asked that much later.
   */
  curve: 1, fades: [0.2, 0.5], turnTime: 0.1, lead: 0.15,
  /** How much less a tilt counts the later it comes, 1/s: the root of g over the legs' 0.85 to 0.55 m is 3.4 to 4.2. */
  nearer: 3.5,
  /** The look has a say from where the steepest water it meets stands at `from`, rad, and all of it at `full`. */
  from: 30 / DEG, full: 45 / DEG,
  /** How fast the lean asked may go then, rad/s: the tilt to come moves no faster than the wave, this only keeps a jump out. */
  pace: 500 / DEG,
  /** How much of the balance's quick gains the surfer has on the way up with the wall, 0 to 1 (`PlannedWaterBalance.quickLeast`). */
  quick: 0,
  /** How much of the brakes on the balance's plan is left out on that way up, 0 to 1 (`PlannedWaterBalance.rises`). */
  rises: 0,
  /** How much dearer it is for that plan to be late with the lean, 0 to 1 (`PlannedWaterBalance.hurried`): the board is rolled further in for a moment, turns harder, and that lifts the body. */
  eager: 0,
  /** How many times the tilt to come the lean asked is taken back by: the wall's foot takes more of the turn's pull away than its slope. And how much further than on level water the feet may press the rail in there, rad. */
  gain: 1, bite: 0,
  /** In place of the tilt to come: the lean asked goes out of the turn to `out`, rad, + into the turn, while the wall's foot (`foot`, rad of water across the board) is `tells[0]` to `tells[1]` s away, and stays there while the wall stands under the board. NaN: by the tilt. */
  out: Number.NaN, foot: 20 / DEG, tells: [0.5, 0.35],
};

export class WallAhead {
  /** The mean tilt of the water to come, rad, + with the board's left side down, as the lean; the steepest it meets, with its sign; and how much of a say it has, 0 to 1. */
  soon = 0;
  steepest = 0;
  share = 0;
  /** Seconds to the wall's foot on the way it looks along (0 with it under the board, Infinity with none in sight); and how far the body is told out by that, 0 to 1. */
  comes = Number.POSITIVE_INFINITY;
  near = 0;
  /** WALL_AHEAD, for the bench to set. */
  its = WALL_AHEAD;
  /** How fast the way over the ground turns, rad/s; and where it went on the step before, m/s. */
  private turning = 0;
  private wasX = 0;
  private wasZ = 0;
  private readonly gauge = new WaveFrameGauge();
  private readonly at = createWaterSample();

  /** One step of `h` s on the `water`: the rider's `heading` and the board, and how fast the turn the stick asks for goes round, rad/s, + to the side a + stick leans to. */
  step(h: number, heading: Quaternion, board: BoardBody, water: SurfWater, turn = 0): void {
    const { centerOfMass: c, velocity: v } = board, frame = this.gauge.update(water, c, v, h, 55), { its } = this;
    const x = 1 - 2 * (heading.y * heading.y + heading.z * heading.z), z = 2 * (heading.x * heading.z - heading.w * heading.y), pace = frame.valid ? frame.crestSpeed : 0;
    // How fast the way over the ground turns now, rad/s, + toward the heading's own +x side.
    const cross = this.wasZ * v.x - this.wasX * v.z, dot = this.wasX * v.x + this.wasZ * v.z;
    if (h > 0 && dot > 1) this.turning += (Math.atan2(cross, dot) / h - this.turning) * (1 - Math.exp(-h / its.turnTime));
    this.wasX = v.x; this.wasZ = v.z;
    const round = its.curve === 2 ? this.turning : its.curve * turn;
    let sum = 0, weight = 0, most = 0, a = c.x, b = c.z, by = 0, comes = Number.POSITIVE_INFINITY, was = 0;
    const steps = Math.round((its.lead + its.sight) / its.every), first = Math.round(its.lead / its.every), n = this.at;
    for (let k = 0; k <= steps; k += 1) {
      const cos = Math.cos(by), sin = Math.sin(by);
      if (k >= first) {
        water.sampleAt(a, water.surfaceAt(a, b), b, n);
        const tilt = Math.atan2(n.normalX * (x * cos + z * sin) + n.normalZ * (z * cos - x * sin), n.normalY);
        // The steepest it meets stays: the board turns there, and doesn't go on over the crest.
        if (Math.abs(tilt) > Math.abs(most)) most = tilt;
        if (comes === Number.POSITIVE_INFINITY && Math.abs(tilt) >= its.foot) comes = k === 0 ? 0 : (k - (Math.abs(tilt) - its.foot) / Math.max(1e-6, Math.abs(tilt) - Math.abs(was))) * its.every;
        was = tilt;
        const w = Math.exp(-its.nearer * (k - first) * its.every) * (k === first ? 0.5 : 1);
        sum += w * most;
        weight += w;
      }
      // On, over the ground, on the water as it stands now: the wave goes on by the crest's own pace meanwhile.
      a += (v.x * cos + v.z * sin - frame.directionX * pace) * its.every;
      b += (v.z * cos - v.x * sin - frame.directionZ * pace) * its.every;
      const t = k * its.every;
      by += round * its.every * (its.curve === 2 ? Math.max(0, Math.min(1, (its.fades[1] - t) / (its.fades[1] - its.fades[0]))) : 1);
    }
    this.soon = sum / weight;
    this.steepest = most;
    const up = Math.max(0, Math.min(1, (Math.abs(most) - its.from) / (its.full - its.from)));
    this.share = up * up * (3 - 2 * up);
    const near = Math.max(0, Math.min(1, (its.tells[0] - comes) / (its.tells[0] - its.tells[1])));
    this.comes = comes;
    this.near = near * near * (3 - 2 * near);
  }

  /** How much of all this holds with the stick at `stick`, −1 to 1: while the wall comes up on the inside of the turn, by its say. */
  private holds(stick: number): number { return Math.abs(stick) > 0.05 && stick * this.soon < 0 ? this.share * (Number.isNaN(this.its.out) ? 1 : this.near) : 0; }
  /** The pace of the lean asked, rad/s, with `way` rad still to go: that of the wall on the way out of the turn, on the way in the surfer's own. */
  quicker(pace: number, stick: number, way: number): number { return stick * way < 0 ? Math.max(pace, pace + (this.its.pace - pace) * this.holds(stick)) : pace; }
  /** For the balance on the way up: the least share of its quick gains, the share of its plan's brakes left out, its plan's dearer lateness; and how much deeper the feet may press the rail in, rad. */
  hurry(stick: number): number { return this.its.quick * this.holds(stick); }
  rising(stick: number): number { return this.its.rises * this.holds(stick); }
  eagerly(stick: number): number { return this.its.eager * this.holds(stick); }
  biting(stick: number): number { return this.its.bite * this.holds(stick); }

  clear(): void { this.turning = 0; this.wasX = 0; this.wasZ = 0; this.soon = 0; this.steepest = 0; this.share = 0; this.comes = Number.POSITIVE_INFINITY; this.near = 0; this.gauge.reset(); }
}
