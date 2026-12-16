/**
 * What the whitewater does to a rider in one tick (recorded-sea/measured/README.md, section 14). Read only for the ride itself.
 *
 * A rider may know his own board and the wave he can see at once and still be surprised by the whitewater (ruling 29, point 2: a surprise is answered 0.1 s late). So the two have to be told
 * apart. Before a step, two copies of the rider are stepped once, told the command sent last: one in the water as it is, one in the same water without its foam (no lens, no air, no push of its
 * own: `PhysicalSurfWater`'s `feltFoam: false`). What their ten states differ by a tick later is what the foam did. Where no foam reaches the board nothing is stepped.
 */
import { Quaternion, Vector3 } from 'three';
import { createWaterSample } from '../../../../src/physics/SurfWater';
import { forkOf } from './fork';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const STEP = 1 / 60;

export class Knocks {
  private readonly a = createWaterSample();
  private readonly b = createWaterSample();
  private readonly p = new Vector3();
  constructor(private readonly clear: Any, private readonly shared: readonly object[]) {}

  /** Whether the foam reaches the board: the two waters differ at one of fifteen points of its bottom. */
  touches(session: Any, water: Any): boolean {
    for (const z of [-0.8, -0.4, 0, 0.4, 0.8]) for (const x of [-0.2, 0, 0.2]) {
      session.board.toWorld(this.p.set(x, 0, z), this.p);
      const s = water.sampleAt(this.p.x, this.p.y, this.p.z, this.a) as Record<string, unknown>, q = this.clear.sampleAt(this.p.x, this.p.y, this.p.z, this.b) as Record<string, unknown>;
      for (const k of Object.keys(s)) if (typeof s[k] === 'number' && Math.abs((s[k] as number) - (q[k] as number)) > 1e-6) return true;
    }
    return false;
  }

  /** The ten with the foam less the ten without it, a tick on, in the balance's own signs. The slide's part is the board's own sideways speed; the two lags follow the commands and have none. */
  of(session: Any, input: unknown, water: Any): number[] | undefined {
    const go = (w: Any): number[] | undefined => {
      const s = forkOf(session, [...this.shared, session.board.shape], true) as Any, rd = s.rider, p = rd.predictor;
      p.held = [p.sent[0], p.sent[1]];
      s.step(STEP, w, input);
      if (!rd.attached || s.phase !== 'standing') return undefined;
      const left = new Vector3(1, 0, 0).applyQuaternion(rd.heading as Quaternion), ahead = new Vector3(0, 0, 1).applyQuaternion(rd.heading as Quaternion), v = s.board.velocity as Vector3;
      const slide = -v.dot(left) / Math.max(2, v.dot(ahead));
      s.step(STEP, water, input);
      const q = rd.senseScratch as number[];
      return [q[0] - q[5], q[1] - q[6], q[0], q[1], q[2] - q[4], slide, q[3], q[2], 0, 0];
    };
    const wet = go(water), dry = wet && go(this.clear);
    return wet && dry ? wet.map((z, i) => z - dry[i]) : undefined;
  }
}
