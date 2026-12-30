import type { Quaternion } from 'three';
import type { BoardBody } from './BoardBody';
import { createWaterSample, type SurfWater } from './SurfWater';
import { WaveFrameGauge } from './waveFrame';

/**
 * **The wall the low turn sees coming** (`?turnWall=ahead`; `docs/research/stability/turn-force/README.md`, section 22). A steep wall goes from 10 to 40 degrees under the board in 0.2 to 0.3 s, and a surfer who leans for the water that is
 * under them has the board on edge in it by then. So the turn looks along the board's way: the mean tilt of the water to come, across the board, the nearer the more it counts. A body stays over its feet when it leans now as the pushes to
 * come will point, by the pace at which it falls (the root of g over the leg). `TurnForce` takes that tilt off the turn's own lean.
 * The same look as the Snap's on a steep wall (`WallTurn.step` in `snapMove.ts`).
 */
const DEG = 180 / Math.PI;
export const WALL_AHEAD = {
  /** How far it looks, straight on along the way over the ground, s, and how often, s. */
  sight: 0.9, every: 0.075,
  /** How much less a tilt counts the later it comes, 1/s: the root of g over the legs' 0.85 to 0.55 m is 3.4 to 4.2. */
  nearer: 3.5,
  /** The look has a say from where the steepest water it meets stands at `from`, rad, and all of it at `full`: the usual faces of Medium and Big show 16 to 30 degrees, the reef's wall 39 to 66. */
  from: 30 / DEG, full: 45 / DEG,
  /** How fast the lean asked may go out of the turn then, rad/s: the tilt to come moves no faster than the wave, this only keeps a jump out. */
  pace: 500 / DEG,
};

export class WallAhead {
  /** The mean tilt of the water to come, rad, + with the board's left side down, as the lean; the steepest it meets, with its sign; and how much of a say it has, 0 to 1. */
  soon = 0;
  steepest = 0;
  share = 0;
  /** WALL_AHEAD, for the bench to set. */
  its = WALL_AHEAD;
  private readonly gauge = new WaveFrameGauge();
  private readonly at = createWaterSample();

  /** One step of `h` s on the `water`: the rider's `heading` and the board. */
  step(h: number, heading: Quaternion, board: BoardBody, water: SurfWater): void {
    const { centerOfMass: c, velocity: v } = board, frame = this.gauge.update(water, c, v, h, 55), { its } = this, n = this.at;
    const x = 1 - 2 * (heading.y * heading.y + heading.z * heading.z), z = 2 * (heading.x * heading.z - heading.w * heading.y), pace = frame.valid ? frame.crestSpeed : 0;
    let sum = 0, weight = 0, most = 0, a = c.x, b = c.z;
    for (let k = 0; k <= Math.round(its.sight / its.every); k += 1) {
      water.sampleAt(a, water.surfaceAt(a, b), b, n);
      const tilt = Math.atan2(n.normalX * x + n.normalZ * z, n.normalY), w = Math.exp(-its.nearer * k * its.every) * (k === 0 ? 0.5 : 1);
      // The steepest it meets stays: the board turns there, and doesn't go on over the crest.
      if (Math.abs(tilt) > Math.abs(most)) most = tilt;
      sum += w * most;
      weight += w;
      // On, over the ground, on the water as it stands now: the wave goes on by the crest's own pace meanwhile.
      a += (v.x - frame.directionX * pace) * its.every;
      b += (v.z - frame.directionZ * pace) * its.every;
    }
    this.soon = sum / weight;
    this.steepest = most;
    const up = Math.max(0, Math.min(1, (Math.abs(most) - its.from) / (its.full - its.from)));
    this.share = up * up * (3 - 2 * up);
  }

  /** The pace of the lean asked, rad/s, with `way` rad still to go and the stick at `stick`, −1 to 1: that of the wall on the way out of a turn that has the wall on its inside, else the surfer's own `pace`. */
  quicker(pace: number, stick: number, way: number): number {
    return Math.abs(stick) > 0.05 && stick * this.soon < 0 && stick * way < 0 ? Math.max(pace, pace + (this.its.pace - pace) * this.share) : pace;
  }

  clear(): void { this.soon = 0; this.steepest = 0; this.share = 0; this.gauge.reset(); }
}
