import { TubeRun, TubeProfile } from './TubeRun';
import { NOBODY } from './tubeLumps';
export { TUBE_RUN } from './TubeRun';
import type { WaterSample } from '../../physics/SurfWater';
import type { RenderGrid } from '../SurfZoneSimulation';
import type { ShallowWaterSolver } from '../ShallowWaterSolver';
import type { AerationField } from '../AerationField';
import type { FoamField } from '../FoamField';
import type { TubeRoller } from '../PlungingLip';
import type { LipImpact } from '../SprayCloud';
import { POOL, POOL_BARREL_FACES, POOL_STRAIGHT_EDGE_HEIGHT } from '../pool';
import { POOL_TUBE_FACE } from '../poolSizes';
import { PoolCurtain, CURL_FILM, curlClosure, curlFlight, curlLaunch, curlFeed, curlFlux, curlImpactY, curlVolume, curlSpeed, curlStop, type PoolSection } from './PoolCurtain';

const SPEED = 5;
const PERIOD = POOL.period;
const SKEW = 0.18;
const PEEL = 5.5;
const SPAN = 0.24;
const smooth = (t: number) => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
const rate = (t: number) => t <= 0 || t >= 1 ? 0 : 6 * t * (1 - t);
const WIDTH = 17;
const lag = (height: number) => height === POOL_BARREL_FACES.big ? 1.1 : 1.6;
// Shoaling follows the broad approach to the shelf. Only the lip release
// tracks the faster change in depth along the diagonal breaking line.
const SHOAL_SPAN = 34; // metres along the crest per second of phase
const SHOAL_TIME = 2.4;
// The big pulse leaves the plunging section of the reef and runs out
// onto a gentler shoulder. Times in seconds on the shoaling clock.
const RUNOUT = 2.4;
const RECOVERY = 2;
const SHOULDER_RELIEF = 0.55;
const RELIEF_TIME = 1.45;
const FEED_LEAD = 0.1;
const FEED_DRAIN = 0.55;
// Integral of a speed change with smooth onset. Bound the total drift once the
// broken wave is spent, keeping each pulse within its original 50 m period.
function slowdown(age: number, start: number, ramp: number): number {
  const q = Math.min(1, Math.max(0, (age - start) / ramp));
  return ramp * q ** 3 * (1 - 0.5 * q) + Math.max(0, age - start - ramp);
}
const TOE = 1.5;
const END = 19;
const SHOULDER = 15;
// Both halves of a smoothstep integrate to half their width. Subtract the same
// volume over a broad trough, returning smoothly to datum at each period seam.
const TROUGH = WIDTH / (2 * (END + SHOULDER));
const DENSITY = 1025;
// A compact impact ridge and a broad return on the back of the same pulse.
// The area under a smoothstep flank is half its base times its height.
const BORE_RISE = 0.85;
const BORE_FALL = 1.65;
const RETURN_CENTER = -8;
const RETURN_RADIUS = 5;
const RETURN_SHARE = (BORE_RISE + BORE_FALL) / (2 * RETURN_RADIUS);

/** One cross-section of a moving pulse. The back lengthens as the front steepens. */
class Profile {
  id = 0;
  age = 0;
  crest = 0;
  height = 0;
  front = 0;
  frontRate = 0;
  lip = 0;
  feed = 1;
  foam = 0;
  landing = 0;
  spread = 0;
  closure = 0;
  bore = 0;
  boreCenter = 0;
  speed = SPEED;
  depression = 0;

  set(x: number, time: number, id: number, height: number, front: number, origin: number): void {
    this.id = id;
    const pass = time - PERIOD * (id + 0.5);
    const age = this.age = pass + Math.max(-123, x) / PEEL - lag(height);
    const open = smooth((x + 123) / 18) * smooth((29 - x) / 14);
    const big = height === POOL_BARREL_FACES.big;
    const shoulderTime = big ? 2 : 2.4;
    const form = (age + shoulderTime) / shoulderTime;
    // Let the last parcel land before the face relaxes. Unfolding the front
    // over the run-out keeps the trough from snapping up across the rider.
    const steepFront = front + (TOE - front) * open;
    const flight = curlFlight(height * open, x, height, steepFront);
    const stop = curlStop(height, x);
    const closing = this.closure = curlClosure(age, stop, flight);
    const spent = smooth((age - 1.95) / 2.6);
    const curl = smooth(form) * (1 - spent) * open;
    // A continuous phase across the pool, including both banks. Tapering
    // this displacement with the lip would bend the crest back on itself.
    const phase = pass - lag(height) - (big ? 0.5 : 0.62) + x / SHOAL_SPAN;
    const advance = (phase + SHOAL_TIME - 0.15) / SHOAL_TIME;
    const lead = (front - TOE) * 0.99;
    const start = big ? 0.52 : 0.8;
    const ramp = big ? 0.8 : 0.6;
    const loss = big ? 2.8 : 1.6;
    const recovery = big ? RECOVERY : 1;
    const delay = loss * (slowdown(phase, start, ramp) - slowdown(phase, RUNOUT, recovery));
    this.crest = origin + SKEW * x + SPEED * pass + lead * smooth(advance) - delay;
    this.speed = SPEED + lead * rate(advance) / SHOAL_TIME - loss * (smooth((phase - start) / ramp) - smooth((phase - RUNOUT) / recovery));
    // Fill the trough under the draining jet. Lengthening the front
    // shortens the back equally and leaves the section area unchanged.
    // Stay inside the shortest throw so the lip always meets the same toe.
    const filledFront = Math.min(0.75 * curlSpeed(x) * flight, 2.85);
    const fill = Math.max(0, filledFront - steepFront);
    this.front = front + (TOE - front) * curl + fill * closing * (1 - spent);
    this.frontRate = closing > 0 && closing < 1 ? fill * rate((age - stop) / flight) / flight : 0;
    this.height = height * (0.72 + 0.28 * smooth((age + 7) / 4)) *
      (1 - 0.62 * spent) * (1 - smooth((age - 3) / 15)) * smooth((age + 45) / 10) * smooth((-this.crest - 45) / 35);
    // The leading bore keeps travelling on the original throw. The
    // following sheet thins first, then the wet face loses height as the
    // pulse regains speed. Use the same flux for drawdown, mesh and impact.
    // Blend back into the full-height peel over the next 16 m of reef
    // so the takeoff shoulder doesn't weaken every downstream section.
    const relief = big ? smooth((x + 44) / 16) : 0;
    this.feed = 1 - relief * (1 - CURL_FILM) * smooth((phase - (RUNOUT - FEED_LEAD)) / FEED_DRAIN);
    this.height *= 1 - relief * SHOULDER_RELIEF * smooth((phase - RUNOUT) / RELIEF_TIME);
    this.lip = this.height * open * (1 - spent);
    // Lower the entire wet section by the volume presently in the air. The
    // envelope integrates to END + SHOULDER, and stays inside the period
    // boundary even at the crest's largest forward displacement.
    this.depression = this.height * TROUGH + this.feed * curlVolume(this.lip, age, x, this.height, this.front, height) / (END + SHOULDER);
    const since = age - flight;
    this.foam = open * smooth(since / 0.2) * (1 - smooth((since - 1) / 6));
    this.spread = smooth((since - 1.18) / 1.6);
    if (this.foam) {
      const endSpeed = curlLaunch(curlSpeed(x), flight, steepFront, Math.min(stop, since), stop);
      this.landing = flight * endSpeed - this.spread * 0.8;
    } else this.landing = 0;
    // At impact, water piles up just shoreward of the falling lip. Move the
    // return flow onto the long back of the pulse. The two smooth lobes have
    // the same area, leaving the level and slope at the landing undisturbed.
    this.bore = this.foam ? 0.25 * height * this.foam * (1 - this.spread) *
      (1 + 0.11 * Math.sin(4.7 * x - 6 * since) + 0.08 * Math.sin(7.5 * x + 5 * since)) : 0;
    this.boreCenter = this.landing + BORE_RISE;
  }

  level(d: number): number {
    const length = d < 0 ? WIDTH - this.front : this.front;
    const r = Math.abs(d);
    let y = this.height * (1 - smooth(r / length));
    if (this.bore) {
      const q = d - this.boreCenter;
      y += this.bore * (1 - smooth(Math.abs(q) / (q < 0 ? BORE_RISE : BORE_FALL))
        - RETURN_SHARE * (1 - smooth(Math.abs(d - RETURN_CENTER) / RETURN_RADIUS)));
    }
    return y - this.drawdown(r);
  }

  drawdown(r: number): number {
    return this.depression * (1 - smooth((r - SHOULDER) / (END - SHOULDER)));
  }

  slope(d: number): number {
    const length = d < 0 ? WIDTH - this.front : this.front;
    const r = Math.abs(d);
    let slope = 0;
    if (this.bore) {
      const q = d - this.boreCenter;
      const width = q < 0 ? BORE_RISE : BORE_FALL;
      const back = (d - RETURN_CENTER) / RETURN_RADIUS;
      slope = this.bore * (RETURN_SHARE / RETURN_RADIUS * Math.sign(back) * rate(Math.abs(back))
        - Math.sign(q) * rate(Math.abs(q) / width) / width);
    }
    return slope + Math.sign(d) * (this.depression * rate((r - SHOULDER) / (END - SHOULDER)) / (END - SHOULDER) -
      this.height * rate(r / length) / length);
  }

  white(d: number): number {
    if (!this.foam) return 0;
    const q = d - this.landing;
    const width = q < 0 ? 2 + 7 * this.spread : 3.2 + 1.2 * this.spread;
    const impact = 1 - smooth(Math.abs(q) / width);
    // Whitewater propagates back through the closing pocket to the crest.
    // It persists on the broken wave after the last airborne strip is gone.
    const broken = this.closure * smooth((d + 1.6) / 2.2) * (1 - smooth(q / width));
    return this.foam * Math.max(impact, broken);
  }
}

/**
 * Prescribed Wave Pool machine. Each pulse travels shoreward across the oblique
 * reef. Its local age controls steepening, the pouring sheet and the broken bore.
 * The physics samples this function at body substeps. The render grid samples it
 * directly at its own nodes, without a second interpolation through cell centres.
 */
export class PoolWave {
  time = 0;
  readonly curtain: PoolCurtain;
  readonly rollers: TubeRoller[] = [];
  readonly tube?: TubeRun;
  readonly speed: number;
  readonly skew: number;
  readonly end: number;
  private readonly profile: Profile | TubeProfile;
  private readonly sections: PoolSection[] = [];
  private readonly front: number;
  private solver?: ShallowWaterSolver;
  /** The new tube's column at each sample: its grid's extra current, m/s, how deep its surface's own speed goes, of the depth, and the mean of that. */
  private readonly columns = new WeakMap<WaterSample, { extra: number; deep: number; mean: number }>();
  private readonly reactions = new Map<number, { x: number; z: number }>();

  /** The wave's height at the break, m, for the pool's sea. */
  static heightFor(significantHeight: number, tubeRun?: 'on'): number {
    if (tubeRun === 'on') return POOL_TUBE_FACE;
    const middle = (POOL_STRAIGHT_EDGE_HEIGHT.big + POOL_STRAIGHT_EDGE_HEIGHT.small) / 2;
    return POOL_BARREL_FACES[significantHeight / Math.SQRT2 > middle ? 'big' : 'small'];
  }

  static forPool(focus: { x: number; z: number }, significantHeight: number, tubeRun?: 'on'): PoolWave {
    return new PoolWave(focus, PoolWave.heightFor(significantHeight, tubeRun), tubeRun);
  }

  /** The machine overtakes a sub-crest-speed board during the push up.
   * Keep the same speed relative to √(g H) on the taller setting. */
  readonly takeOffSpeed: number;

  constructor(readonly focus: { x: number; z: number }, readonly height: number, tubeRun?: 'on') {
    const tube = this.tube = tubeRun === 'on' ? new TubeRun(height) : undefined;
    if (tube) { tube.shape[15] = focus.x; tube.shape[8] = focus.z - tube.spec.skew * focus.x; }
    this.profile = tube ? new TubeProfile(tube, true) : new Profile();
    this.speed = tube?.speed ?? SPEED;
    this.skew = tube?.spec.skew ?? SKEW;
    this.end = tube?.end ?? END;
    this.takeOffSpeed = tube ? tube.spec.cue * tube.c : SPEED * Math.sqrt(height / POOL_BARREL_FACES.small);
    this.front = 1.5 * height / Math.tan(20 * Math.PI / 180);
    this.curtain = new PoolCurtain((x, z, jx, _jy, jz) => this.receive(x, z, jx, jz));
  }

  /** Horizontal impulse into the water. Return currents relax into the driven flow. */
  receive(x: number, z: number, jx: number, jz: number): void {
    const s = this.solver;
    if (!s || !(jx || jz)) return;
    const i = s.cellIndex(x, z);
    const scale = 1 / (DENSITY * s.dx * s.dz[Math.floor(i / s.nx)]);
    this.retainDischarge(i, jx * scale, jz * scale);
  }

  /** Keep only the extra discharge when the machine writes the next pulse. */
  retainDischarge(i: number, x: number, z: number): void {
    const q = this.reactions.get(i) ?? { x: 0, z: 0 };
    q.x += x;
    q.z += z;
    this.reactions.set(i, q);
  }

  /** Seconds from passage at the focus until release in a relative lane. */
  release(x: number): number {
    return this.tube ? this.tube.release(x) : lag(this.height) - Math.max(-123, x) / PEEL;
  }

  /** The wave whose crest is nearest to the place: for the light, the white and the clocks, which follow a wave from ahead. */
  pulseAt(dx: number, z: number, time: number): number {
    return Math.floor((time - (z - this.focus.z - this.skew * dx) / this.speed) / PERIOD);
  }

  /** The wave whose water lies there: the new tube's goes a quarter of a period ahead of its crest and, with its trough, three quarters behind. */
  ownerAt(dx: number, z: number, time: number): number {
    if (!this.tube) return this.pulseAt(dx, z, time);
    return Math.floor((time - (z - this.focus.z - this.skew * dx) / this.speed) / PERIOD - 0.5 + this.tube.spec.ahead);
  }

  /** How far ahead of its crest the new tube's own water reaches, m: no foot of it lies further. */
  get troughReach(): number | undefined { return this.tube?.lead; }

  private at(x: number, z: number, time: number): Profile | TubeProfile {
    const dx = x - this.focus.x;
    const id = this.pulseAt(dx, z, time);
    this.profile.set(dx, time, id, this.height, this.front, this.focus.z);
    return this.profile;
  }

  /** The cross-section of the water there. */
  private waterAt(x: number, z: number, time: number): Profile | TubeProfile {
    const dx = x - this.focus.x;
    this.profile.set(dx, time, this.ownerAt(dx, z, time), this.height, this.front, this.focus.z);
    return this.profile;
  }

  /** Local translation of the breaking section, in metres per second. */
  crestSpeedAt(x: number, z: number, time = this.time): number {
    return this.at(x, z, time).speed;
  }

  /** Share the physical collapse clock with the sheet at snapshot time. */
  closureAt(x: number, z: number, time: number): number {
    return this.sheetClosure(this.at(x, z, time), x - this.focus.x);
  }

  private sheetClosure(p: Profile | TubeProfile, lane: number): number {
    if (p.feed === 1 || p.closure === 0) return p.closure;
    // The shorter sheet touches down before the original bore finishes
    // filling the trough. Match the seal drawn by PoolCurtain.update.
    return curlClosure(p.age, curlStop(this.height, lane), curlFlight(p.lip, lane, p.height, p.front));
  }

  surfaceAt(x: number, z: number, time = this.time): number {
    const p = this.waterAt(x, z, time);
    return p.level(z - p.crest);
  }

  /** The surface that is drawn: the new tube's pile has lumps there (`tubeLumps.ts`), but not round the surfer; else the one ridden. */
  drawnAt(x: number, z: number, time = this.time): number {
    const p = this.waterAt(x, z, time), d = z - p.crest;
    return p instanceof TubeProfile ? p.drawn(d, x - this.focus.x, z) : p.level(d);
  }

  /** Where the surfer is, so that what is drawn under them is what they stand on; none: nobody is out. */
  rider(x = NOBODY, z = NOBODY): void {
    const shape = this.tube?.shape;
    if (shape) { shape[12] = x; shape[13] = z; }
  }

  /**
   * Resolve the driven wave and return flow at height t (bed 0, surface 1).
   * u,w are the solver's depth averages. The surface pulse is evaluated at
   * the contact, so sampling across a steep face doesn't smear the crest.
   */
  sampleCurrent(
    out: WaterSample, t: number, u: number, w: number, horizontal: number, bedFactor: number,
    cells: ArrayLike<number>, weights: ArrayLike<number>,
  ): void {
    // Separate the body's retained discharge from the machine. It is already
    // in u,w and must appear exactly once in the reconstructed column.
    let wakeX = 0, wakeZ = 0;
    if (this.solver && this.reactions.size) {
      for (let k = 0; k < 4; k++) {
        const i = cells[k];
        const reaction = this.reactions.get(i);
        if (!reaction || this.solver.h[i] <= 0.01) continue;
        wakeX += weights[k] * reaction.x / this.solver.h[i];
        wakeZ += weights[k] * reaction.z / this.solver.h[i];
      }
    }
    u -= wakeX;
    w -= wakeZ;

    // The cubic shear has zero mean. Below mid-depth, join it to the ocean
    // bed velocity without changing its integral. The lower-half bump has
    // unit integral (∫ q²(1-q)² dt = 1/60) and vanishes at both ends.
    const q = Math.max(0, 1 - 2 * t);
    const bump = 60 * q * q * (1 - q) ** 2;
    const base = smooth(q) - 0.25 * bump; // 1 at bed, zero mean
    const shear = 1 - 4 * (1 - t) ** 3 + 3 * q * q - 0.5 * bump;
    const mean = this.speed * out.surfaceY / (Math.max(this.tube ? 0.01 : 0.7, out.waterDepth) * (1 + this.skew * this.skew));
    const bed = (bedFactor - 1) * base;
    if (this.tube) {
      // The grid mean belongs to the last full step. Use the same time as the surface.
      const column = this.columns.get(out), extra = column?.extra ?? 0;
      // What the surface runs faster than the mean dies down with the depth, and sums to nothing over it.
      const layer = column ? (Math.exp((t - 1) / column.deep) - column.mean) / (1 - column.mean) : 0;
      // A board's push keeps its size over the depth. What the roller makes of the water's speed (`horizontal`) grows without limit where the
      // water stands still, and is not for it.
      const wake = 0.25 + 0.75 * (1 - shear + bed);
      out.flowX = -this.skew * mean * (1 + bed) + (out.flowX + this.skew * mean) * layer + wakeX * wake;
      out.flowZ = (mean + extra) * (1 + bed) + (out.flowZ - mean - extra) * layer + wakeZ * wake;
      return;
    }
    const carrier = mean + (out.flowZ - mean) * shear;
    // Keep the grid correction below the riding layer. A quarter of a
    // board impulse follows the ocean profile, the rest mixes downwards.
    const correction = base + bump;
    const wake = 0.25 * horizontal + 0.75 * (1 - shear + bed);
    out.flowX = -this.skew * carrier + (u + this.skew * mean) * correction + u * bed + wakeX * wake;
    out.flowZ = carrier + (w - mean) * correction + w * bed + wakeZ * wake;
  }

  /** Exact surface, surface current and cover at a body substep. Return ∂η/∂t (m/s). */
  sampleSurface(x: number, y: number, z: number, out: WaterSample, time = this.time): number {
    const p = this.waterAt(x, z, time);
    const d = z - p.crest;
    const surface = p.level(d);
    const slope = p.slope(d);
    out.breaking = p.white(d);
    const nearLip = p.age > 0 && p.age < 2.6 && d > -0.2 && d < 4.5 && y > surface;
    // A flat triangle between stations can sit millimetres above the
    // curved face even after the local pocket has fully closed.
    out.covered = nearLip && this.curtain.covers(x, y, z) && this.sheetClosure(p, x - this.focus.x) < 1;
    const h = Math.max(0, surface - out.bedY);
    if (p instanceof TubeProfile) {
      const c = this.speed / (1 + this.skew * this.skew), face = p.face(d), { layer } = p.tube.spec;
      const mean = c * surface / Math.max(0.01, h), over = c * p.over(d, face);
      p.prepareFlow();
      let column = this.columns.get(out);
      if (!column) this.columns.set(out, column = { extra: 0, deep: 0, mean: 0 });
      const extra = column.extra = h > 0.01 ? p.extraFlow(d) / h : 0;
      const deep = column.deep = layer[0] + (layer[1] - layer[0]) * smooth(4 * face - 2);
      column.mean = deep * (1 - Math.exp(-1 / deep));
      out.flowX = -this.skew * (mean + over);
      out.flowZ = mean + over + extra;
    } else {
      // The machine draws down the whole section for volume balance. The
      // upper layer travels with the positive pulse until the lip mixes it.
      const lift = surface + p.drawdown(Math.abs(d));
      const pulse = this.speed * lift / ((POOL.terraceDepth + lift) * (1 + this.skew * this.skew));
      const mean = this.speed * surface / (Math.max(0.7, h) * (1 + this.skew * this.skew));
      const mixed = 0.22 * smooth((p.age + 0.85) / 0.8);
      out.flowZ = pulse + (mean - pulse) * mixed;
      out.flowX = -this.skew * out.flowZ;
    }
    const eps = this.tube ? 0.00001 : 0.002;
    // First what stays in this lane, whose clocks are still at hand.
    const rise = (this.surfaceAt(x, z, time + eps) - this.surfaceAt(x, z, time - eps)) / (2 * eps);
    const across = (this.surfaceAt(x + eps, z, time) - this.surfaceAt(x - eps, z, time)) / (2 * eps);
    out.waterDepth = h;
    out.wet = h > 0.01;
    out.surfaceY = Math.max(surface, out.bedY);
    out.slopeX = across;
    out.slopeZ = slope;
    const scale = 1 / Math.sqrt(1 + across * across + slope * slope);
    out.normalX = -across * scale;
    out.normalZ = -slope * scale;
    out.normalY = scale;
    return rise;
  }

  private readonly stations: TubeProfile[] = [];
  private readonly lanes: TubeProfile[] = [];
  private approach?: Float64Array;

  private writeTube(tube: TubeRun, solver: ShallowWaterSolver, breaking: Float64Array): void {
    const { nx, nz, h, qx, qz, bed, xCenters, zCenters } = solver;
    const c = this.speed / (1 + this.skew * this.skew), { lead } = tube;
    // All unchanging pulses share one profile, sampled at 1 mm intervals.
    const middle = Math.ceil((this.speed * PERIOD - lead) * 1000);
    if (!this.approach) {
      const approach = new TubeProfile(tube);
      approach.set(tube.spec.banks[0], 0, 0, this.height, this.front, -tube.spec.beach[0] - tube.spec.beach[1]);
      this.approach = Float64Array.from({ length: middle + Math.ceil(lead * 1000) + 2 }, (_, i) => approach.level((i - middle) / 1000));
    }
    const table = this.approach;
    breaking.fill(0);
    for (let ix = 0; ix < nx; ix++) {
      const lane = xCenters[ix] - this.focus.x;
      const p = this.lanes[ix] ??= new TubeProfile(tube);
      let id = this.ownerAt(lane, zCenters[0], this.time), iz = 0;
      while (iz < nz) {
        p.startPulse(lane, this.time, id--, this.focus.z);
        const edge = p.crest + lead;
        if (p.steady) {
          const offset = middle - 1000 * p.crest;
          const flat = p.steady === 'flat';
          for (; iz < nz && zCenters[iz] <= edge; iz++) {
            const i = iz * nx + ix;
            let eta = 0;
            if (!flat) {
              const u = 1000 * zCenters[iz] + offset, j = u | 0;
              eta = table[j] + (u - j) * (table[j + 1] - table[j]);
            }
            h[i] = Math.max(0, eta - bed[i]);
            const travel = h[i] > 0.01 ? c * eta : 0;
            qz[i] = travel;
            qx[i] = -this.skew * travel;
          }
        } else {
          for (; iz < nz && zCenters[iz] <= edge; iz++) {
            const i = iz * nx + ix, d = zCenters[iz] - p.crest;
            const extra = p.gridFlow(d);
            const depth = h[i] = Math.max(0, p.gridLevel - bed[i]);
            const travel = depth > 0.01 ? c * p.gridLevel : 0;
            qz[i] = depth > 0.01 ? travel + extra : 0;
            qx[i] = -this.skew * travel;
            if (p.foam) breaking[i] = p.white(d);
          }
        }
      }
    }
  }

  update(solver: ShallowWaterSolver, breaking: Float64Array, foam: FoamField, impacts: LipImpact[], dt: number, aeration: AerationField): void {
    if (!dt) this.reactions.clear();
    this.time = solver.time;
    this.solver = solver;
    const { nx, nz, h, qx, qz, bed, xCenters, zCenters } = solver;
    const p = this.profile;
    if (p instanceof TubeProfile) this.writeTube(p.tube, solver, breaking);
    else for (let ix = 0; ix < nx; ix++) {
      const dx = xCenters[ix] - this.focus.x;
      let previous = NaN;
      for (let iz = 0; iz < nz; iz++) {
        const z = zCenters[iz];
        const id = this.pulseAt(dx, z, this.time);
        if (previous !== id) {
          p.set(dx, this.time, id, this.height, this.front, this.focus.z);
          previous = id;
        }
        const i = iz * nx + ix;
        const d = z - p.crest;
        const eta = p.level(d);
        h[i] = Math.max(0, eta - bed[i]);
        qz[i] = h[i] > 0.01 ? this.speed * eta / (1 + this.skew * this.skew) : 0;
        qx[i] = -this.skew * qz[i];
        breaking[i] = p.white(d);
      }
    }
    if (!dt) {
      for (let i = 0; i < h.length; i++) {
        const white = breaking[i];
        foam.dense[i] = white;
        foam.residual[i] = 0;
        const depth = aeration.depth[i] = Math.min(h[i], 0.55 * this.height * white);
        aeration.air[i] = 0.12 * white * depth;
        aeration.turbulence[i] = 0;
      }
    }
    const relax = Math.exp(-dt / 0.65);
    for (const [i, q] of this.reactions) {
      qx[i] += q.x *= relax;
      qz[i] += q.z *= relax;
      if (Math.abs(q.x) + Math.abs(q.z) < 1e-7) this.reactions.delete(i);
    }
    let count = 0;
    let rollerCount = 0;
    const tube = this.tube;
    const start = tube ? Math.ceil(tube.spec.banks[0] / SPAN) : -512;
    const end = tube ? Math.floor(tube.spec.banks[1] / SPAN) : 120;
    for (let lane = start; lane <= end; lane++) {
      const dx = lane * SPAN;
      const p = tube ? this.stations[lane - start] ??= new TubeProfile(tube) : this.profile;
      const release = tube ? tube.release(dx) : 0;
      const id = tube ? Math.floor((this.time - release) / PERIOD - 0.5) : Math.floor((this.time + dx / PEEL - lag(this.height)) / PERIOD - 0.5);
      if (tube) {
        const age = this.time - (id + 0.5) * PERIOD - release;
        if (age >= 2.6 && (lane % 2 !== 0 || age > tube.flight(dx) + (tube.spec.foam[1] + tube.spec.foam[2]) * tube.tau)) continue;
      }
      p.set(dx, this.time, id, this.height, this.front, this.focus.z);
      const x = this.focus.x + dx;
      // The mixed air and water rolls outward from the impact, then subsides
      // and leaves a progressively wider patch of whitewater on the surface.
      if (p.foam > 0.05 && lane % 2 === 0) {
        const radius = this.height * 0.39 * Math.sqrt(p.foam) * (1 - 0.84 * p.spread);
        const center = p.landing + (0.8 - p.closure) * radius;
        this.rollers[rollerCount++] = {
          id: id * 1024 + lane, x, y: p.level(center) + radius * 0.16, z: p.crest + center,
          dirX: 0, dirZ: 1, speed: p.speed * 0.48, area: Math.PI * radius * radius, width: 2 * SPAN,
        };
      }
      if (p.age <= 0 || p.age >= 2.6) continue;
      if (p instanceof TubeProfile && dt > 0) {
        const launch = p.age - p.flight, volume = p.poured(launch - dt, launch) * SPAN;
        if (volume > 0) {
          const t = p.tube, at = Math.min(t.stop, launch);
          const forward = curlLaunch(t.jet(dx), p.flight, p.front, at, t.stop, t.tau);
          const reach = p.flight * forward;
          // Return all launched water even if the wave has faded on the beach.
          impacts.push({ x, y: p.level(reach), z: p.crest + reach, volume, vx: 0,
            vy: p.parcelRise(p.flight, forward) * p.beach, vz: (p.speed + forward) * p.beach, height: p.lip });
        }
      }
      if (p.lip < 0.01 && (!(p instanceof TubeProfile) || !p.airborne)) continue;
      const y = p.level(0);
      const section: PoolSection = this.sections[count] ??= { id, x, y, z: p.crest, age: p.age, height: p.lip, speed: p.speed };
      if (p instanceof TubeProfile) section.face = p;
      section.nominalHeight = this.height;
      section.lane = dx;
      section.feed = p.feed;
      section.faceHeight = p.height;
      section.front = p.front;
      section.frontRate = p.frontRate;
      section.landing = p.landing;
      section.id = id;
      section.x = x;
      section.y = y;
      section.z = p.crest;
      section.age = p.age;
      section.height = p.lip;
      section.speed = p.speed;
      count++;
      if (tube) continue;
      const flight = curlFlight(p.lip, dx, p.height, p.front);
      const stop = curlStop(this.height, dx);
      const remaining = stop + flight - p.age;
      if (p.age < flight || remaining <= 0 || !(dt > 0)) continue;
      const forward = curlLaunch(curlSpeed(dx), flight, p.front, p.age - flight, stop);
      const reach = flight * forward;
      // The leading bore keeps its original clock. The impact and local
      // stirring end with the actual sheet, just as in PoolCurtain.update.
      const open = 1 - curlClosure(p.age, stop, flight);
      const fluxShare = p.feed * curlFeed(remaining);
      const volume = fluxShare * curlFlux(p.lip) * dt * SPAN;
      if (p.feed < 1) {
        // A shorter throw can touch down behind the leading bore. Stir
        // that cell on contact, once even when two strips share a cell.
        const cell = solver.cellIndex(x, p.crest + reach);
        breaking[cell] = Math.max(breaking[cell], fluxShare * open);
      }
      impacts.push({ x, y: p.level(reach), z: p.crest + reach, volume, vx: 0,
        vy: curlImpactY(p.lip, dx, p.height, p.front) * open, vz: p.speed + forward, height: p.lip });
    }
    this.rollers.length = rollerCount;
    this.sections.length = count;
    this.curtain.update(this.time, this.sections);
  }

  /** The uniform snapshot arrives with transported foam in its second channel.
   * The close-up patch supplies graded offsets and reads only the heights. */
  writeSurface(surface: Float32Array, grid: RenderGrid, offsets?: Float32Array): void {
    if (this.tube) return this.drawTube(this.tube, surface, grid, offsets);
    const p = this.profile;
    for (let ix = 0; ix < grid.nx; ix++) {
      const dx = grid.xMin + (offsets?.[ix] ?? ix * grid.spacing) - this.focus.x;
      let previous = NaN;
      for (let iz = 0; iz < grid.nz; iz++) {
        const z = grid.zMin + (offsets?.[iz] ?? iz * grid.spacing);
        if (z > -25) break;
        const id = this.ownerAt(dx, z, this.time);
        if (previous !== id) {
          p.set(dx, this.time, id, this.height, this.front, this.focus.z);
          previous = id;
        }
        const k = 2 * (iz * grid.nx + ix);
        const d = z - p.crest;
        surface[k] = p.level(d);
        // Keep the tumbling core attached to the exact face. Outside it
        // only a little of the transported lace survives on the clean pool.
        // Never feed that coverage back into the next advection step.
        if (!offsets) {
          const core = p.white(d);
          surface[k + 1] = core + (1 - core) * 0.26 * surface[k + 1];
        }
      }
    }
  }

  private readonly drawnLanes: TubeProfile[] = [];

  /** The same of the new tube. */
  private drawTube(tube: TubeRun, surface: Float32Array, grid: RenderGrid, offsets?: Float32Array): void {
    const { nx, nz, xMin, zMin, spacing } = grid;
    for (let ix = 0; ix < nx; ix++) {
      const dx = xMin + (offsets?.[ix] ?? ix * spacing) - this.focus.x;
      const p = this.drawnLanes[ix] ??= new TubeProfile(tube);
      // A wave's water ends at one place: whose it is need be asked only from just before it on.
      let previous = NaN, sure = -Infinity, still = false;
      for (let iz = 0, k = 2 * ix; iz < nz; iz++, k += 2 * nx) {
        const z = zMin + (offsets?.[iz] ?? iz * spacing);
        if (z > -25) break;
        if (z >= sure) {
          const id = this.ownerAt(dx, z, this.time);
          if (previous !== id) {
            p.set(dx, this.time, id, this.height, this.front, this.focus.z);
            previous = id;
            still = p.still;
          }
          sure = p.crest + tube.lead - 1e-6;
        }
        const d = z - p.crest;
        if (offsets) {
          surface[k] = still ? 0 : p.drawn(d, dx, z);
          continue;
        }
        surface[k] = still ? 0 : p.level(d);
        // As above: the core on its face, and a little of the lace outside it.
        const core = p.foam ? p.white(d) : 0;
        surface[k + 1] = core + (1 - core) * 0.26 * surface[k + 1];
      }
    }
  }
}
