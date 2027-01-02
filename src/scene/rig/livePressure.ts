import { Quaternion, Vector3 } from 'three';
import { BODY_MASS, GRAVITY, LoadFilter, PLACES, alongFoot, bodyCentre, bodyLoads, settledForce, type BodyLoads, type V } from './bodyLoad';

/** Where the feet press, as the ride's status tells it (`SurfZoneStatus.ride.press`, only with `?pressure`). */
export interface FeetPress { force: readonly number[]; place: readonly number[]; front: number }
export interface PressureNow extends Pick<BodyLoads, 'share'> {
  /** The load under both feet, body weights; the front foot's share of it; where along each sole it presses (0 heel, 1 toes; front, rear). */
  load: number; front: number; along: readonly [number, number];
}

const BODY = PLACES.length * 3, FEET = BODY + 3, board = new Quaternion(), up = new Vector3(), across = new Vector3();

/**
 * The pressure map's numbers while playing, picture by picture: the drawn joints and the engine's push under the feet, smoothed alike
 * (`LoadFilter`: about 0.07 s late and as smooth as the 0.1 s of the stored rides), through the same rules (`bodyLoads`).
 * Nothing is told unless the surfer stands with the feet on the board: who lies, paddles or falls is drawn grey.
 */
export class LivePressure {
  now?: PressureNow;
  private readonly numbers = new Float64Array(FEET + 7);
  private readonly filter = new LoadFilter(FEET + 7);
  private last = Number.NaN;

  reset(): void { this.now = undefined; this.last = Number.NaN; this.filter.reset(); }

  /** `places`: `PLACES`, x y z each, in the world; `middle` and `turn`: the board's; `time`: the picture's, s. */
  update(places: ArrayLike<number>, press: FeetPress | undefined, middle: V, turn: readonly [number, number, number, number], goofy: boolean, time: number): PressureNow | undefined {
    if (!press) { this.reset(); return undefined; }
    const dt = time - this.last, n = this.numbers;
    // The same picture again (a pause): what stands stays.
    if (dt === 0) return this.now;
    if (!(dt > 0 && dt < 0.25)) this.filter.reset();
    this.last = time;
    for (let i = 0; i < BODY; i += 1) n[i] = places[i];
    n.set(bodyCentre(places), BODY);
    n.set(press.force, FEET); n.set(press.place, FEET + 3); n[FEET + 6] = press.front;
    this.filter.step(n, dt > 0 ? dt : 1 / 60);
    const { at, bend } = this.filter, force: V = [at[FEET], at[FEET + 1], at[FEET + 2]], load = Math.hypot(...force) / (BODY_MASS * GRAVITY);
    board.set(...turn); up.set(0, 1, 0).applyQuaternion(board); across.set(1, 0, 0).applyQuaternion(board);
    const deck = up.toArray() as V, side = across.toArray() as V, lead = goofy ? 1 : 0, front = Math.min(1, Math.max(0, at[FEET + 6]));
    const along = [lead, 1 - lead].map((s) => alongFoot(at, s as 0 | 1, deck, side, at[FEET + 3], middle).along) as [number, number];
    // The engine's push, put under the drawn body.
    const asked = { force, front, along }, settled = settledForce(at, bend, asked, deck, lead).force;
    const gravity = [0, 1, 2].map((k) => bend[BODY + k] - settled[k] / BODY_MASS) as unknown as V;
    return (this.now = { share: bodyLoads(at, bend, { ...asked, force: settled }, deck, lead, gravity).share, load, front, along });
  }
}
