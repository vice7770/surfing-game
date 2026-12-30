/**
 * Bench only, `SIGHT=1`: what the wall's gate (`WallTurn` of `src/physics/snapMove.ts`) could go by, kept on every step the button is held, up to 1.5 s, in `rider.wallTurn.log`:
 * [s since the press, its phase, the crest's pace, m/s, the face's height, m, how high on it, the crest's distance, m, its breaking, the curl's distance, then the water's tilt across the heading 0, 0.15 … 0.9 s ahead along the way (deg, + toward the beach), and the same with the crest's pace given to the water's own growth].
 */
import { WallTurn } from '../../../../../src/physics/snapMove';
import { createWaterSample } from '../../../../../src/physics/SurfWater';
type Any = any;
if (process.env.SIGHT) {
  const step = WallTurn.prototype.step as Any, at = createWaterSample(), D = 57.29578, r = (v: number, k = 100): number => (Number.isFinite(v) ? Math.round(v * k) / k : 999);
  (WallTurn.prototype as Any).step = function (this: Any, h: number, held: number, thrown: boolean, heading: Any, board: Any, water: Any): void {
    step.call(this, h, held, thrown, heading, board, water);
    if (held <= 0.05 && this.sightAt === undefined) return;
    this.sightAt = (this.sightAt ?? -h) + h; if (this.sightAt > 1.5) return;
    if (Math.round(this.sightAt / h) % Math.max(1, Math.round(1 / 60 / h)) !== 0) return;
    const f = this.gauge.frame, c = board.centerOfMass, v = board.velocity, x = 1 - 2 * (heading.y * heading.y + heading.z * heading.z), z = 2 * (heading.x * heading.z - heading.w * heading.y), pace = f.valid ? f.crestSpeed : 0, tilts: number[] = [];
    for (let s = 0; s <= 0.91; s += 0.15) { const a = c.x + (v.x - f.directionX * pace) * s, b = c.z + (v.z - f.directionZ * pace) * s, n = water.sampleAt(a, water.surfaceAt(a, b), b, at); tilts.push(r(Math.sign(1) * Math.atan2(n.normalX * x + n.normalZ * z, n.normalY) * D, 10)); }
    // The water right in front of the crest here: the steepest within 6 m of it, across the wave, and where.
    let steep = 0, where = 0; for (let k = 0; k <= 24; k += 1) { const m = f.aheadOfCrest - k * 0.25, a = c.x - f.directionX * m, b = c.z - f.directionZ * m, n = water.sampleAt(a, water.surfaceAt(a, b), b, at), t = Math.atan2(n.normalX * f.directionX + n.normalZ * f.directionZ, n.normalY) * D; if (t > steep) { steep = t; where = k * 0.25; } }
    (this.log ??= []).push([r(this.sightAt, 1000), this.phase, r(pace), r(f.faceHeight), r(f.faceFraction), r(f.aheadOfCrest), r(f.crestBreaking), r(f.curlDistance), r(steep, 10), where, r(Math.hypot(v.x, v.z)), ...tilts]);
  };
  // The feet's side of it, on the same rows, behind the tilts: the lean told, the body's lean and its rate, deg, + toward the beach, how far the body is off its feet, cm, where the feet are asked to press before the sole ends, cm, and the load, N.
  const hold = WallTurn.prototype.hold as Any;
  (WallTurn.prototype as Any).hold = function (this: Any, held: number[], angle: number, rate: number, across: number | undefined, load: number, twist: Any, lean: number, leans: number): void {
    hold.call(this, held, angle, rate, across, load, twist, lean, leans);
    const row = this.log?.[this.log.length - 1]; if (!row || row.length > 18) return;
    const b = this.beach || 1, foot = this.phase > 0 ? this.its.feet[this.phase - 1] : undefined, off = b * (lean - this.told);
    row.push(r(b * this.told * D, 10), r(b * lean * D, 10), r(b * leans * D, 1), r(-b * (across ?? 0) * 100, 10), foot === undefined ? 999 : r(100 * (foot + this.its.after * -b * (across ?? 0)), 10), foot === undefined ? 999 : r(100 * (this.its.goal * off + this.its.calm * b * (leans - this.goes)), 10), Math.round(load), r(held[0], 1000));
  };
}
