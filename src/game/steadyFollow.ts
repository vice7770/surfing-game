import type { FollowTarget } from '../scene/SpectatorCamera';

/** How fast the eased difference between the old and the new followed point closes, 1/s: 90 % within about a second. */
const EASE_RATE = 4;
/** In the water the camera's lead follows the body's speed at this rate, 1/s, smoothly: 10 m/s lost in the water takes the look back over a second, not at once. */
const LEAD_RATE = 3;
/** Back on the board, and after a blow, the lead follows the board's speed over this time, s, and the time shrinks to nothing within `SETTLE` s. */
const LEAD_TIME = 0.35;
const SETTLE = 1.5;
/** Neighbouring points further than this from where the last one was heading, m, are a new place (a retry, a lesson's start): nothing is eased across it. */
const NEW_PLACE = 3;
/**
 * A leap of the board's speed between two pictures, m/s, that riding never gives: a blow. Taken as it is, the front view
 * would turn by it in one picture (some 20 pixels for each m/s); it is eased instead. The blow that throws the surfer
 * comes a picture or two before the fall.
 */
export const BLOW = 0.8;
/** Pictures further apart than this in sea time, s, or back in time, start over. */
const GAP = 0.5;
const AXES = ['x', 'y', 'z'] as const;

/** A difference that closes without a jump in place or speed (critically damped). */
class Ease {
  value = 0;
  rate = 0;

  step(dt: number): void {
    const push = (this.rate + EASE_RATE * this.value) * dt, left = Math.exp(-EASE_RATE * dt);
    this.value = (this.value + push) * left;
    this.rate = (this.rate - EASE_RATE * push) * left;
  }

  clear(): void {
    this.value = this.rate = 0;
  }
}

/** The angle wrapped to (−π, π]. */
const wrap = (angle: number): number => Math.atan2(Math.sin(angle), Math.cos(angle));

/**
 * `?fallView=steady`: the point the ride views follow, without a jump at a fall. The camera follows the board while the
 * surfer is on it and the surfer's hips in the water, about a metre apart; the change from one to the other is no
 * movement. Its difference is eased away over a second, in place, speed and heading, and the camera's lead (the speed
 * the front view looks ahead by) runs on instead of taking the change for a speed of tens of metres a second. Before a
 * fall, and once the ease after the way back has died out, it hands the point through unchanged.
 */
export class SteadyFollow {
  private readonly offset = { x: new Ease(), y: new Ease(), z: new Ease() };
  private readonly turn = new Ease();
  /** The last raw point, its speed, the lead handed out and the sea's second. */
  private readonly last = { x: 0, y: 0, z: 0, heading: 0 };
  private readonly speed = { x: 0, y: 0, z: 0 };
  private readonly lead = { x: 0, y: 0, z: 0 };
  /** In the water, how fast the lead changes, m/s². */
  private readonly swing = { x: 0, y: 0, z: 0 };
  private at = Number.NaN;
  private fallen = false;
  /** Whether anything is still eased: off, the raw point goes through to the bit. */
  private easing = false;
  /** The last picture changed the point: this one learns the new point's speed. */
  private changed = false;
  /** Seconds since the last change or blow. */
  private settled = 0;
  /** Whether `speed` is one: not on the first picture, nor on the first at a new place. */
  private told = false;

  reset(): void {
    this.at = Number.NaN;
    this.clear();
  }

  /** `follow` holds the raw point and heading and gets the eased ones, and the speed to lead by. */
  update(follow: FollowTarget, seaTime: number, fallen: boolean): void {
    const { position, velocity } = follow, { last, speed, lead, offset } = this;
    const elapsed = seaTime - this.at;
    // A paused picture: the same sea second, the same point.
    if (elapsed === 0) {
      if (this.easing) this.hand(follow);
      return;
    }
    const known = elapsed > 0 && elapsed < GAP;
    const away = known ? Math.hypot(...AXES.map((axis) => position[axis] - last[axis] - speed[axis] * elapsed)) : Infinity;
    if (known && !fallen && !this.fallen && !this.easing && !this.struck(position, elapsed)) {
      // On the board, nothing left of an ease: the point and its plain speed, as without the switch.
      for (const axis of AXES) speed[axis] = lead[axis] = (position[axis] - last[axis]) / elapsed;
      this.told = true;
    } else if (away > NEW_PLACE) {
      this.clear();
      for (const axis of AXES) speed[axis] = lead[axis] = 0;
      this.told = false;
    } else if (fallen !== this.fallen) {
      this.easing = this.changed = true;
      for (const axis of AXES) {
        this.swing[axis] = 0;
        offset[axis].step(elapsed);
        offset[axis].value += last[axis] + speed[axis] * elapsed - position[axis];
      }
      this.turn.step(elapsed);
      this.turn.value = wrap(this.turn.value + last.heading - follow.heading);
    } else {
      this.turn.step(elapsed);
      this.settled += elapsed;
      const blow = this.changed || (!fallen && this.struck(position, elapsed));
      if (blow) this.settled = 0;
      if (!fallen) this.easing = true;
      // In the picture of the blow itself the look goes on as it was: the next one is often the fall.
      const slow = LEAD_TIME * Math.max(0, 1 - this.settled / SETTLE) ** 2, left = blow ? 1 : slow > 0 ? Math.exp(-elapsed / slow) : 0;
      for (const axis of AXES) {
        const now = (position[axis] - last[axis]) / elapsed;
        // A blow's leap, and the new point's own speed, learnt one picture after the change, join the old speed smoothly too.
        if (blow) offset[axis].rate += speed[axis] - now;
        offset[axis].step(elapsed);
        if (fallen) {
          // Critically damped: the exact step for a speed that holds over the picture.
          const { swing } = this, kept = Math.exp(-LEAD_RATE * elapsed), gap = lead[axis] - now, push = (swing[axis] + LEAD_RATE * gap) * elapsed;
          lead[axis] = now + (gap + push) * kept;
          swing[axis] = (swing[axis] - LEAD_RATE * push) * kept;
        } else lead[axis] = now + (lead[axis] - now) * left;
        speed[axis] = now;
      }
      this.changed = false;
      this.told = true;
      if (this.easing && !fallen && this.quiet()) this.clear();
    }
    this.fallen = fallen;
    this.at = seaTime;
    for (const axis of AXES) last[axis] = position[axis];
    last.heading = follow.heading;
    if (velocity) for (const axis of AXES) velocity[axis] = lead[axis];
    if (this.easing) this.hand(follow);
  }

  /** Whether the board's speed has leapt since the last picture; not across a new place, which is no speed. */
  private struck(position: FollowTarget['position'], elapsed: number): boolean {
    const { last, speed } = this, leap = Math.hypot(...AXES.map((axis) => (position[axis] - last[axis]) / elapsed - speed[axis]));
    return leap > BLOW && leap * elapsed < NEW_PLACE && this.told;
  }

  /** The eased point in place of the raw one. */
  private hand(follow: FollowTarget): void {
    for (const axis of AXES) follow.position[axis] += this.offset[axis].value;
    follow.heading += this.turn.value;
  }

  /** Back on the board, and less than a millimetre, a millimetre a second or a twentieth of a degree left. */
  private quiet(): boolean {
    return this.settled >= SETTLE && AXES.every((axis) => Math.abs(this.offset[axis].value) < 1e-3 && Math.abs(this.offset[axis].rate) < 1e-3)
      && Math.abs(this.turn.value) < 1e-3;
  }

  private clear(): void {
    for (const axis of AXES) this.offset[axis].clear();
    this.turn.clear();
    this.easing = this.changed = false;
  }
}
