import type { FollowTarget } from '../scene/SpectatorCamera';

/** The camera sets off this long after the fall, s: not in the same breath as the blow. */
const WAIT = 0.5;
/** It takes this long to get over the surfer, and as long back once they lie on the board, s. */
const MOVE = 1.5;
/** The place between surfer and board, and the water's height there, are followed at this rate, 1/s. */
const RATE = 2;
/** Pictures further apart than this in sea time, s, or back in time, start over. */
const GAP = 0.5;

/** 0 to 1 without a jump in speed or in how the speed changes. */
const smoother = (u: number): number => u * u * u * (u * (6 * u - 15) + 10);

/**
 * `?fallView=follow`: after a fall the front view rises over the place, looking down on the water between the surfer and
 * the board, and comes back once the surfer lies on it again. Works out where and how far on the way (`FollowTarget.fall`);
 * `SpectatorCamera` stands there. Runs after `SteadyFollow`, on its eased point.
 */
export class FallCamera {
  private at = Number.NaN;
  private down = 0;
  private way = 0;
  /** From the followed point to the middle between surfer and board, m, and how fast it changes; the water's height there. */
  private readonly mid = { x: 0, z: 0, dx: 0, dz: 0 };
  private level = Number.NaN;

  /** From the middle to the camera: `distance`, m, and `up`, degrees over the water. */
  constructor(readonly distance: number, readonly up: number) {}

  reset(): void {
    this.at = Number.NaN;
    this.way = this.down = 0;
    this.level = Number.NaN;
    Object.assign(this.mid, { x: 0, z: 0, dx: 0, dz: 0 });
  }

  /** `raw`: the surfer's hips before easing. `back`: on the board and lying. */
  update(follow: FollowTarget, raw: { x: number; z: number }, board: ArrayLike<number>, seaTime: number, fallen: boolean, back: boolean, heightAt: (x: number, z: number) => number): void {
    const elapsed = seaTime - this.at;
    if (elapsed !== 0 && !(elapsed > 0 && elapsed < GAP)) this.reset();
    const dt = elapsed > 0 && elapsed < GAP ? elapsed : 0;
    this.at = seaTime;
    this.down = fallen ? this.down + dt : back ? 0 : this.down;
    this.way = Math.min(1, Math.max(0, this.way + (this.down >= WAIT ? dt : -dt) / MOVE));
    if (this.way === 0 && this.down === 0) {
      this.level = Number.NaN;
      Object.assign(this.mid, { x: 0, z: 0, dx: 0, dz: 0 });
      follow.fall = undefined;
      return;
    }
    const { mid, distance } = this, up = (this.up * Math.PI) / 180, kept = Math.exp(-RATE * dt);
    for (const [axis, rate, want] of [['x', 'dx', fallen ? (board[0] - raw.x) / 2 : 0], ['z', 'dz', fallen ? (board[2] - raw.z) / 2 : 0]] as const) {
      const gap = mid[axis] - want, push = (mid[rate] + RATE * gap) * dt;
      mid[axis] = want + (gap + push) * kept;
      mid[rate] = (mid[rate] - RATE * push) * kept;
    }
    const x = follow.position.x + mid.x, z = follow.position.z + mid.z, water = heightAt(x, z);
    this.level = Number.isFinite(this.level) ? this.level + (water - this.level) * (1 - kept) : water;
    follow.fall = this.way > 0 ? { share: smoother(this.way), x, y: this.level, z, distance, up } : undefined;
  }
}
