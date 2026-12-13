import type { WaterSample } from '../../physics/SurfWater';
import type { RenderGrid } from '../SurfZoneSimulation';
import type { ShallowWaterSolver } from '../ShallowWaterSolver';
import type { AerationField } from '../AerationField';
import type { FoamField } from '../FoamField';
import type { TubeRoller } from '../PlungingLip';
import type { LipImpact } from '../SprayCloud';
import { POOL, POOL_BARREL_FACES, POOL_STRAIGHT_EDGE_HEIGHT } from '../pool';
import { PoolCurtain, curlClosure, curlFlight, curlLaunch, curlFeed, curlFlux, curlImpactY, curlVolume, curlSpeed, curlStop, type PoolSection } from './PoolCurtain';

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
    const delay = loss * (slowdown(phase, start, ramp) - slowdown(phase, 2.4, 1));
    this.crest = origin + SKEW * x + SPEED * pass + lead * smooth(advance) - delay;
    this.speed = SPEED + lead * rate(advance) / SHOAL_TIME - loss * (smooth((phase - start) / ramp) - smooth(phase - 2.4));
    // Fill the trough under the draining jet. Lengthening the front
    // shortens the back equally and leaves the section area unchanged.
    // Stay inside the shortest throw so the lip always meets the same toe.
    const filledFront = Math.min(0.75 * curlSpeed(x) * flight, 2.85);
    const fill = Math.max(0, filledFront - steepFront);
    this.front = front + (TOE - front) * curl + fill * closing * (1 - spent);
    this.frontRate = closing > 0 && closing < 1 ? fill * rate((age - stop) / flight) / flight : 0;
    this.height = height * (0.72 + 0.28 * smooth((age + 7) / 4)) *
      (1 - 0.62 * spent) * (1 - smooth((age - 3) / 15)) * smooth((age + 45) / 10) * smooth((-this.crest - 45) / 35);
    this.lip = this.height * open * (1 - spent);
    // Lower the entire wet section by the volume presently in the air. The
    // envelope integrates to END + SHOULDER, and stays inside the period
    // boundary even at the crest's largest forward displacement.
    this.depression = this.height * TROUGH + curlVolume(this.lip, age, x, this.height, this.front, height) / (END + SHOULDER);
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
    return y - this.depression * (1 - smooth((r - SHOULDER) / (END - SHOULDER)));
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
  private readonly profile = new Profile();
  private readonly sections: PoolSection[] = [];
  private readonly front: number;
  private solver?: ShallowWaterSolver;
  private readonly reactions = new Map<number, { x: number; z: number }>();

  static forPool(focus: { x: number; z: number }, significantHeight: number): PoolWave {
    const middle = (POOL_STRAIGHT_EDGE_HEIGHT.big + POOL_STRAIGHT_EDGE_HEIGHT.small) / 2;
    const size = significantHeight / Math.SQRT2 > middle ? 'big' : 'small';
    return new PoolWave(focus, POOL_BARREL_FACES[size]);
  }

  constructor(readonly focus: { x: number; z: number }, readonly height: number) {
    this.front = 1.5 * height / Math.tan(20 * Math.PI / 180);
    this.curtain = new PoolCurtain((x, z, jx, _jy, jz) => this.receive(x, z, jx, jz));
  }

  /** Horizontal impulse into the water. Return currents relax into the driven flow. */
  receive(x: number, z: number, jx: number, jz: number): void {
    const s = this.solver;
    if (!s || !(jx || jz)) return;
    const i = s.cellIndex(x, z);
    const scale = 1 / (DENSITY * s.dx * s.dz[Math.floor(i / s.nx)]);
    const q = this.reactions.get(i) ?? { x: 0, z: 0 };
    q.x += jx * scale;
    q.z += jz * scale;
    this.reactions.set(i, q);
  }

  private at(x: number, z: number, time: number): Profile {
    const dx = x - this.focus.x;
    const id = Math.floor((time - (z - this.focus.z - SKEW * dx) / SPEED) / PERIOD);
    this.profile.set(dx, time, id, this.height, this.front, this.focus.z);
    return this.profile;
  }

  /** Local translation of the breaking section, in metres per second. */
  crestSpeedAt(x: number, z: number, time = this.time): number {
    return this.at(x, z, time).speed;
  }

  /** Share the physical collapse clock with the sheet at snapshot time. */
  closureAt(x: number, z: number, time: number): number {
    return this.at(x, z, time).closure;
  }

  surfaceAt(x: number, z: number, time = this.time): number {
    const p = this.at(x, z, time);
    return p.level(z - p.crest);
  }

  sampleAt(x: number, y: number, z: number, out: WaterSample, time = this.time): WaterSample {
    const p = this.at(x, z, time);
    const d = z - p.crest;
    const surface = p.level(d);
    const slope = p.slope(d);
    const foam = p.white(d);
    // As the face steepens, some of the return flow reaches the surface.
    // Read age before the finite differences below reuse the profile.
    const mixed = 0.22 * smooth((p.age + 0.85) / 0.8);
    const depression = p.depression * (1 - smooth((Math.abs(d) - SHOULDER) / (END - SHOULDER)));
    const nearLip = p.age > 0 && p.age < 2.6 && d > -0.2 && d < 4.5 && y > surface;
    const eps = 0.002;
    const across = (this.surfaceAt(x + eps, z, time) - this.surfaceAt(x - eps, z, time)) / (2 * eps);
    const rise = (this.surfaceAt(x, z, time + eps) - this.surfaceAt(x, z, time - eps)) / (2 * eps);
    const h = Math.max(0, surface - out.bedY);
    out.waterDepth = h;
    out.wet = h > 0.01;
    out.surfaceY = Math.max(surface, out.bedY);
    out.slopeX = across;
    out.slopeZ = slope;
    const scale = 1 / Math.sqrt(1 + across * across + slope * slope);
    out.normalX = -across * scale;
    out.normalZ = -slope * scale;
    out.normalY = scale;
    out.regime = !out.wet ? 'dry' : foam > 0.5 ? 'bore' : 'shallow';
    out.breaking = foam;
    out.voidFraction = 0.12 * foam;
    out.turbulence = 0.5 * foam;
    out.covered = nearLip && this.curtain.covers(x, y, z);
    // Depth-integrated discharge of a translating long wave, projected along
    // its normal. Vertical velocity satisfies the moving free surface and bed.
    const fraction = out.wet ? Math.min(1, Math.max(0, (y - out.bedY) / h)) : 0;
    // The upper layer moves with the pulse on a 2.5 m reference depth. The
    // return flow is strongest near the bed. Mixing the cubic with a
    // uniform profile preserves discharge since both integrate to one.
    const mean = SPEED * surface / (Math.max(0.7, h) * (1 + SKEW * SKEW));
    const wave = SPEED * (surface + depression) / ((2.5 + surface + depression) * (1 + SKEW * SKEW));
    const returnProfile = mixed + (1 - mixed) * 4 * (1 - fraction) ** 3;
    const current = out.wet ? wave + (mean - wave) * returnProfile : 0;
    out.flowX = -SKEW * current;
    out.flowZ = current;
    const bottom = -(out.bedNormalX * out.flowX + out.bedNormalZ * out.flowZ) / out.bedNormalY;
    out.flowY = bottom + fraction * (rise + across * out.flowX + slope * out.flowZ - bottom);
    return out;
  }

  update(solver: ShallowWaterSolver, breaking: Float64Array, foam: FoamField, impacts: LipImpact[], dt: number, aeration: AerationField): void {
    if (!dt) this.reactions.clear();
    this.time = solver.time;
    this.solver = solver;
    const { nx, nz, h, qx, qz, bed, xCenters, zCenters } = solver;
    const p = this.profile;
    for (let ix = 0; ix < nx; ix++) {
      const dx = xCenters[ix] - this.focus.x;
      let previous = NaN;
      for (let iz = 0; iz < nz; iz++) {
        const z = zCenters[iz];
        const id = Math.floor((this.time - (z - this.focus.z - SKEW * dx) / SPEED) / PERIOD);
        if (previous !== id) {
          p.set(dx, this.time, id, this.height, this.front, this.focus.z);
          previous = id;
        }
        const i = iz * nx + ix;
        const d = z - p.crest;
        const eta = p.level(d);
        h[i] = Math.max(0, eta - bed[i]);
        qz[i] = h[i] > 0.01 ? SPEED * eta / (1 + SKEW * SKEW) : 0;
        qx[i] = -SKEW * qz[i];
        const white = breaking[i] = foam.dense[i] = p.white(d);
        // Entrained air at impact whitens the water below the lace. The same
        // fraction is felt on the board and decays with the breaking band.
        const depth = aeration.depth[i] = Math.min(h[i], 0.55 * this.height * white);
        aeration.air[i] = 0.12 * white * depth;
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
    for (let lane = -512; lane <= 120; lane++) {
      const dx = lane * SPAN;
      const id = Math.floor((this.time + dx / PEEL - lag(this.height)) / PERIOD - 0.5);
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
      if (p.age <= 0 || p.age >= 2.6 || p.lip < 0.01) continue;
      const y = p.level(0);
      const section: PoolSection = this.sections[count] ??= { id, x, y, z: p.crest, age: p.age, height: p.lip, speed: p.speed };
      section.nominalHeight = this.height;
      section.lane = dx;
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
      const flight = curlFlight(p.lip, dx, p.height, p.front);
      const stop = curlStop(this.height, dx);
      const remaining = stop + flight - p.age;
      if (p.age < flight || remaining <= 0 || !(dt > 0)) continue;
      const forward = curlLaunch(curlSpeed(dx), flight, p.front, p.age - flight, stop);
      const reach = flight * forward;
      const volume = curlFlux(p.lip) * curlFeed(remaining) * dt * SPAN;
      impacts.push({ x, y: p.level(reach), z: p.crest + reach, volume, vx: 0,
        vy: curlImpactY(p.lip, dx, p.height, p.front) * (1 - p.closure), vz: p.speed + forward, height: p.lip });
    }
    this.rollers.length = rollerCount;
    this.sections.length = count;
    this.curtain.update(this.time, this.sections);
  }

  writeSurface(surface: Float32Array, grid: RenderGrid, offsets?: Float32Array): void {
    const p = this.profile;
    for (let ix = 0; ix < grid.nx; ix++) {
      const dx = grid.xMin + (offsets?.[ix] ?? ix * grid.spacing) - this.focus.x;
      let previous = NaN;
      for (let iz = 0; iz < grid.nz; iz++) {
        const z = grid.zMin + (offsets?.[iz] ?? iz * grid.spacing);
        if (z > -25) break;
        const id = Math.floor((this.time - (z - this.focus.z - SKEW * dx) / SPEED) / PERIOD);
        if (previous !== id) {
          p.set(dx, this.time, id, this.height, this.front, this.focus.z);
          previous = id;
        }
        surface[2 * (iz * grid.nx + ix)] = p.level(z - p.crest);
      }
    }
  }
}
