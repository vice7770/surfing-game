/**
 * How the water a turning board throws opens in all three directions (`?snapSplash=on`). The owner, 28 December: "there is a Y axis expansion but it is missing the X axis. this
 * is a 3d movement and calculation". The law (`throwPressed` in `boardSpray.ts`) gives a step's middle: along the board's bottom, over the sea to where the bottom pushes. Round it the
 * same step's water goes up and out, as fast every way and as much of it, and along the wetted edge it goes a little astern at the tail and a little ahead at the front foot (clip 46).
 */
export const SNAP_FAN = {
  /** The flattest water leaves at this share of the middle's steepness, the steepest so many degrees over it, but none steeper than this over the horizon. */
  flat: 0.5,
  over: 31,
  most: 80,
  /** So many degrees astern from the tail's end, as many ahead from the front foot, evenly between. */
  along: 20,
  /** The fastest water has so many times the law's speed; the share `u` of the water that is slower than a piece gives it `u` to the power of `slow` of that. */
  top: 1.25,
  slow: 1.5,
} as const;

const DEGREE = Math.PI / 180;

/**
 * How fast the water leaves, as a multiple of the law's speed, where the share `u` (0 to 1) of a step's water is slower. The step throws twice the law's kilos, for as much slow water comes out
 * of the wave beside what flies (`THROWN.foot`). Shared out so it carries just the law's momentum (2 x 1.25 / 2.5 = 1) and 0.78 of its work; evenly from none to 1.25 it would be 1.25 and 1.04.
 */
export function fanSpeed(u: number): number {
  return SNAP_FAN.top * Math.min(1, Math.max(0, u)) ** SNAP_FAN.slow;
}

/** How steep the water at `opening` leaves (-1 the flattest, 0 the middle, 1 the steepest), where the middle's leaves at `middle`; radians over the horizon. */
export function fanRises(middle: number, opening: number): number {
  const m = Math.min(middle, SNAP_FAN.most * DEGREE), w = Math.min(1, Math.max(-1, opening));
  return w < 0 ? m * (1 + (1 - SNAP_FAN.flat) * w) : m + w * (Math.min(SNAP_FAN.most * DEGREE, m + SNAP_FAN.over * DEGREE) - m);
}

/**
 * The velocity over the water, m/s, into `out` at `to`, of a step's water that leaves at `foot` of the wetted edge (-1 the tail's end, 1 the front foot) and at `opening` of its section (-1 the flattest,
 * 1 the steepest), with `speed` times the middle's speed (`fanSpeed`). `middle`: the law's velocity over the water; `ahead`: along the edge toward the nose, over the sea (x, z; any length).
 */
export function fanVelocity(middle: ArrayLike<number>, ahead: readonly [number, number], foot: number, opening: number, speed: number, out: number[] | Float32Array | Float64Array, to = 0): void {
  const level = Math.hypot(middle[0], middle[2]), all = Math.hypot(level, middle[1]);
  if (!(all > 1e-9) || !(level > 1e-9)) { out[to] = middle[0] * speed; out[to + 1] = middle[1] * speed; out[to + 2] = middle[2] * speed; return; }
  const rises = fanRises(Math.atan2(middle[1], level), opening), x = middle[0] / level, z = middle[2] / level;
  // Across the middle's way over the sea, on the nose's side.
  const lies = ahead[0] * x + ahead[1] * z, ax = ahead[0] - lies * x, az = ahead[1] - lies * z, wide = Math.hypot(ax, az), turn = wide > 1e-9 ? Math.min(1, Math.max(-1, foot)) * SNAP_FAN.along * DEGREE : 0;
  const c = Math.cos(turn), s = wide > 1e-9 ? Math.sin(turn) / wide : 0, flat = all * speed * Math.cos(rises);
  out[to] = flat * (x * c + ax * s); out[to + 1] = all * speed * Math.sin(rises); out[to + 2] = flat * (z * c + az * s);
}
