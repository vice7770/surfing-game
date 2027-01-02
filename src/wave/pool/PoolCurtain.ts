import type { TubeProfile } from './TubeRun';
import { Triangle, Vector3 } from 'three';
import { LIP_CONTACT, LIP_QUERY_MARGIN, type LipContactParcel, type LipParcelSource } from '../../physics/DetachedSurfer';
import { GRAVITY } from '../dispersion';

/** A point on a peeling crest. Heights and positions are in metres, speed is in +z, age in seconds since local release. */
export interface PoolSection {
  id: number;
  x: number;
  y: number;
  z: number;
  age: number;
  /** Release strength in metres. Can be smaller than the face at the ends. */
  height: number;
  /** Horizontal distance along the crest relative to the pool origin. */
  lane?: number;
  /** Local crest above the trough, distance to the toe, and original wave size. */
  faceHeight?: number;
  /** A snapshot per station when the receiving face is hollow. */
  face?: TubeProfile;
  front?: number;
  /** Speed at which the receiving face lengthens during collapse, m/s. */
  frontRate?: number;
  /** Distance to the start of the raised whitewater beyond the falling lip. */
  landing?: number;
  nominalHeight?: number;
  /** Fraction of the machine's flux that is still feeding this sheet. */
  feed?: number;
  speed: number;
}

/** Rim first, root last. The renderer reads this order to follow the breaking edge. */
export const POOL_CURL_ROWS = 25;
const ROWS = POOL_CURL_ROWS;
const STRIDE = 4;
const MAX_POINTS = 8192;
const MAX_TRIANGLES = 16384;
// Stations sit 24 cm apart. A missing station ends a strip, even on the same wave.
const MAX_SPAN = 0.36;

// A prescribed jet, measured in the moving crest frame. Rise proportional to
// sqrt(gH) gives a flight time and peak reach both proportional to sqrt(H).
const RISE = 0.5;
export const POOL_CURL_SPEED = 3 * Math.sqrt(GRAVITY) / (RISE + Math.sqrt(RISE * RISE + 2));
const ROOT_THICKNESS = 0.09; // fraction of wave height

/** Small, spatially coherent variations in the jet speed across the crest. */
export function curlSpeed(lane = 0): number {
  return POOL_CURL_SPEED * (1 + 0.0075 * Math.sin(3.2 * lane) + 0.0045 * Math.sin(5.3 * lane));
}

/** The larger wave has a longer free fall, so it stops pouring slightly earlier. */
export function curlStop(nominalHeight: number, lane = 0): number {
  // Keep the variation's maximum slope below the peel travel time per
  // metre so the break never closes, reopens and closes along one crest.
  const mean = nominalHeight > 1.6 ? 1.02 : 1.1;
  return mean + 0.022 * Math.sin(2.4 * lane) + 0.006 * Math.sin(6.7 * lane);
}

// Later parcels overtake part of the distance to the first ones. This turns
// the leading rim down into the pool. As the feed drains, the throw retreats
// towards the face. Each parcel keeps its own launch speed throughout flight.
// Near a bank a short throw already lands on the slope. Limit the variation
// to the horizontal clearance past the toe so it cannot change that crossing.
export function curlLaunch(speed: number, flight: number, front: number, release: number, stop: number, tau = 1): number {
  if (!(speed * flight > front)) return speed;
  const opening = Math.max(0, 1 - release / (0.35 * tau));
  const closing = Math.max(0, Math.min(1, 1 - (stop - release) / (0.5 * tau)));
  const strength = Math.min(1, (1 - front / (speed * flight)) / 0.17);
  return speed * (1 - strength * (0.10 * opening * opening + 0.17 * closing * closing * (3 - 2 * closing)));
}

/** Fraction of the cavity filled as the falling water reconnects with the face. */
export function curlClosure(age: number, stop: number, flight: number): number {
  if (age <= stop) return 0;
  if (age >= stop + flight) return 1;
  const u = (age - stop) / flight;
  return u * u * (3 - 2 * u);
}

// As the feed drains, the last parcels thin over about a metre of sheet.
// A narrow film remains until it falls into the impact foam.
export const DRAIN = 0.24;
export const CURL_FILM = 0.16;

export function curlFeed(remaining: number): number {
  const u = Math.min(1, Math.max(0, remaining / DRAIN));
  return CURL_FILM + (1 - CURL_FILM) * u * u * (3 - 2 * u);
}

// Integral of curlFeed from the end of release back towards the first parcel.
export function fedTime(remaining: number, tau = 1): number {
  const t = Math.max(0, remaining / tau);
  const u = Math.min(1, t / DRAIN);
  return tau * (t - (1 - CURL_FILM) * DRAIN * (u - u ** 3 * (1 - 0.5 * u)));
}

/** Seconds from launch to the first positive intersection with the underlying face. */
export function curlFlight(height: number, lane = 0, faceHeight = height, front = 0): number {
  if (!(height > 0)) return 0;
  const w = RISE * Math.sqrt(GRAVITY * height);
  const t = (w + Math.sqrt(w * w + 2 * GRAVITY * faceHeight)) / GRAVITY;
  if (!(front > 0)) return t;
  const k = curlSpeed(lane) / front;
  if (k * t >= 1) return t;
  // Short throws meet the slope above the trough. Equating the drop under gravity
  // to faceHeight * smoothstep(k * t) and cancelling t leaves a quadratic.
  const a = 2 * faceHeight * k ** 3;
  const b = 0.5 * GRAVITY - 3 * faceHeight * k * k;
  const root = Math.sqrt(b * b + 4 * a * w);
  return b >= 0 ? 2 * w / (root + b) : (root - b) / (2 * a);
}

/** Maximum landing distance in +z from the moving crest, in metres. */
export function curlReach(height: number, lane = 0, faceHeight = height, front = 0): number {
  return curlSpeed(lane) * curlFlight(height, lane, faceHeight, front);
}

/** Flux through the sheet in the crest frame, m³/s per metre along the crest. */
export function curlFlux(height: number): number {
  return ROOT_THICKNESS * Math.max(0, height) * Math.hypot(POOL_CURL_SPEED, RISE * Math.sqrt(GRAVITY * Math.max(0, height)));
}

/** Vertical velocity just before impact, m/s. */
export function curlImpactY(height: number, lane = 0, faceHeight = height, front = 0): number {
  return RISE * Math.sqrt(GRAVITY * Math.max(0, height)) - GRAVITY * curlFlight(height, lane, faceHeight, front);
}

/** Cross-sectional water in flight, m³ per metre along the crest. */
export function curlVolume(height: number, age: number, lane = 0, faceHeight = height, front = 0, nominalHeight = height): number {
  if (!(age > 0 && age < 2.6 && height > 0)) return 0;
  const remaining = curlStop(nominalHeight, lane) - age;
  const last = Math.min(age, curlFlight(height, lane, faceHeight, front));
  return curlFlux(height) * (fedTime(remaining + last) - fedTime(remaining));
}

/** Impulse received by the water from the rider, N·s, at the contact column. */
type Reaction = (x: number, z: number, jx: number, jy: number, jz: number) => void;

/**
 * A continuous pouring sheet over the analytic pool face. The first parcel advances under
 * gravity until touchdown. From then on both ends stay on the water. As the jet drains
 * its remaining volume spans a progressively smaller cavity, down to the wet face.
 *
 * One indexed mesh drives the picture, overhead cover and swept contacts. Every frame the
 * prescribed flow replaces the sheet, so a strike's reaction is passed to the pool immediately.
 */
export class PoolCurtain implements LipParcelSource {
  private readonly points = new Float32Array(STRIDE * MAX_POINTS);
  private readonly indices = new Uint32Array(3 * MAX_TRIANGLES);
  private readonly up = new Float32Array(MAX_POINTS);
  private readonly forward = new Float32Array(MAX_POINTS);
  private readonly elapsed = new Float32Array(MAX_POINTS);
  /** How thick the water is that strikes, m: as drawn, but for the new tube's while it drains (`update`). */
  private readonly struck = new Float32Array(MAX_POINTS);
  private readonly parcelIds = new Float64Array(MAX_POINTS);
  private readonly last = new Map<number, number>();
  private pointCount = 0;
  private triangleCount = 0;
  private time = NaN;
  private dt = 0;
  private readonly triangle = new Triangle();
  private readonly bary = new Vector3();
  private readonly velocityDelta = new Float64Array(3 * MAX_TRIANGLES);
  private readonly parcel = {
    id: 0, previousPosition: new Vector3(), position: new Vector3(), velocity: new Vector3(),
    volume: 0, radius: 0, struckMass: 0,
  } satisfies LipContactParcel;

  constructor(private readonly reaction?: Reaction) {}

  update(time: number, sections: readonly PoolSection[]): void {
    this.dt = Number.isFinite(this.time) ? Math.min(1 / 20, Math.max(0, time - this.time)) : 0;
    this.time = time;
    this.velocityDelta.fill(0, 0, 3 * this.triangleCount);
    this.pointCount = this.triangleCount = 0;
    this.last.clear();
    for (const s of sections) {
      if (!(s.age > 0 && s.age < 2.6 && s.height > 0)) {
        this.last.delete(s.id);
        continue;
      }
      if (this.pointCount + ROWS > MAX_POINTS) break;
      const base = this.pointCount;
      const launch = RISE * Math.sqrt(GRAVITY * s.height);
      const lane = s.lane ?? s.x;
      const face = s.face, tube = face?.tube;
      const speed = tube?.jet(lane) ?? curlSpeed(lane);
      const stop = tube?.stop ?? curlStop(s.nominalHeight ?? s.height, lane);
      const remaining = stop - s.age;
      const flight = face?.flight ?? curlFlight(s.height, lane, s.faceHeight, s.front);
      const last = Math.min(s.age, flight);
      const first = Math.min(last, Math.max(0, -remaining));
      // Stitch the final strip to one fully wet, zero-volume station.
      // Otherwise the last sampled arch would have a free cross-cut edge.
      const sealed = first >= last;
      const left = this.last.get(s.id);
      if (sealed && left === undefined) continue;
      const closure = curlClosure(s.age, stop, flight);
      const closingSpeed = 6 * first * (flight - first) / (flight ** 3);
      const faceHeight = s.faceHeight ?? s.height;
      const front = s.front ?? 1.5;
      // Flux through the crest is prescribed independently of launch angle.
      const flux = (s.feed ?? 1) * (tube?.flux(s.height) ?? curlFlux(s.height));
      // The rider remembers struck parcels across steps. Index by wave, station (cm)
      // and launch interval, so advancing rows or culling a strip cannot recycle IDs.
      // Lanes run from -123 to 29 m, with at most 414 intervals at the 1 cm cutoff.
      const station = (s.id * 32768 + Math.round(lane * 100)) * 2048;
      const intervals = (ROWS - 1) / (face?.flight ?? curlFlight(s.nominalHeight ?? s.height));
      // The material interval shrinks as parcels land. The geometric interval
      // still spans the whole face. Advancing its root with the last parcel
      // would open an air gap on the already broken side of the wave.
      const step = (last - first) / (ROWS - 1);
      // A draining sheet can fall short of the leading bore. Stretching
      // its wet seam out to the bore would bridge air over the curved face.
      const seamSpeed = sealed && s.landing !== undefined
        ? Math.min(s.landing / flight, curlLaunch(speed, flight, front, stop, stop)) : undefined;
      for (let j = 0; j < ROWS; j++) {
        const i = this.pointCount++;
        const fraction = (ROWS - 1 - j) / (ROWS - 1);
        const t = last * fraction;
        // The new tube's rows are each the water that left the crest `t` ago. Those nearer to the crest than the last of it only close the picture.
        const parcelTime = face ? t : first + (last - first) * fraction;
        this.parcelIds[i] = station + 2 * Math.floor((s.age - parcelTime + 0.5 * (face ? last / (ROWS - 1) : step)) * intervals);
        if (face) {
          const forward = curlLaunch(speed, flight, front, Math.min(stop, s.age - t), stop, face.tube.tau);
          face.atSpeed(t, forward);
          this.points[STRIDE * i] = s.x;
          this.points[STRIDE * i + 1] = face.rowY;
          this.points[STRIDE * i + 2] = s.z + face.rowD;
          this.up[i] = face.parcelRise(t, forward);
          this.forward[i] = s.speed + forward;
          this.elapsed[i] = t;
          continue;
        }
        const forward = seamSpeed ?? curlLaunch(speed, flight, s.front ?? 0, s.age - t, stop);
        const d = forward * t;
        const rise = (launch - 0.5 * GRAVITY * t) * t;
        const u = Math.min(1, d / front);
        const drop = faceHeight * u * u * (3 - 2 * u);
        const slope = -6 * faceHeight * u * (1 - u) / front;
        const gap = rise + drop;
        this.points[STRIDE * i] = s.x;
        this.points[STRIDE * i + 1] = s.y + rise - closure * gap;
        this.points[STRIDE * i + 2] = s.z + d;
        // Differentiate the closing sheet. Its final motion follows the
        // receiving slope instead of striking through it at free-fall speed.
        const relative = forward - u * (s.frontRate ?? 0);
        this.up[i] = (1 - closure) * (launch - GRAVITY * t) + closure * slope * relative - closingSpeed * gap;
        this.forward[i] = s.speed + forward;
        this.elapsed[i] = t;
      }
      // Divide the amount released for each row by the arc it represents.
      // This thickens the turning rim and thins the stretching tail. Half
      // segments at each end make the trapezoidal integral exact.
      let before = 0;
      for (let j = 0; j < ROWS; j++) {
        const k = STRIDE * (base + j);
        const t = first + step * (ROWS - 1 - j);
        const lo = remaining + Math.max(first, t - step * 0.5);
        const hi = remaining + Math.min(last, t + step * 0.5);
        const y = this.points[k + 1] - this.points[k + STRIDE + 1];
        const z = this.points[k + 2] - this.points[k + STRIDE + 2];
        const after = j + 1 === ROWS ? 0 : face ? Math.sqrt(y * y + z * z) : Math.hypot(y, z);
        const volume = face ? face.stripVolume(stop - hi, stop - lo) : flux * (fedTime(hi) - fedTime(lo));
        this.points[k + 3] = this.struck[base + j] = before + after > 0 ? 2 * volume / (before + after) : 0;
        if (face && first > 0) {
          // The picture spreads what is left over the whole arc. What strikes is where that water is, and goes with its speed.
          const row = last / (ROWS - 1), from = row * (ROWS - 1 - j);
          const left = face.stripVolume(s.age - Math.min(last, from + row * 0.5), s.age - Math.max(0, from - row * 0.5));
          this.struck[base + j] = before + after > 0 ? 2 * left / (before + after) : 0;
        }
        before = after;
      }
      if (sealed) this.last.delete(s.id);
      else this.last.set(s.id, base);
      if (left === undefined) continue;
      const span = s.x - this.points[STRIDE * left];
      if (!(span > 0 && span <= MAX_SPAN)) continue;
      // At most (floor(MAX_POINTS / ROWS) - 1) * 2 * (ROWS - 1) triangles.
      for (let j = 0; j < ROWS - 1; j++) {
        const a = left + j, b = base + j;
        const k = 3 * this.triangleCount;
        this.indices[k] = a;
        this.indices[k + 1] = b;
        this.indices[k + 2] = a + 1;
        this.indices[k + 3] = b;
        this.indices[k + 4] = b + 1;
        this.indices[k + 5] = a + 1;
        this.triangleCount += 2;
      }
    }
  }

  writeSheet(points: Float32Array, triangles: Uint32Array): { points: number; triangles: number } {
    const count = ROWS * Math.min(this.pointCount / ROWS, Math.floor(points.length / (STRIDE * ROWS)));
    points.set(this.points.subarray(0, count * STRIDE));
    let n = 0;
    const capacity = Math.floor(triangles.length / 6) * 2;
    // Quads are emitted in order of increasing right station. Keep both halves together.
    while (n < this.triangleCount && n < capacity && this.indices[3 * n + 4] < count) n += 2;
    triangles.set(this.indices.subarray(0, 3 * n));
    return { points: count, triangles: n };
  }

  /** Is there water above the point? The caller checks that the point is above the face. */
  covers(x: number, y: number, z: number): boolean {
    const p = this.points;
    const strip = 6 * (ROWS - 1);
    for (let k = 0; k < this.triangleCount * 3; k += strip) {
      const a = this.indices[k] * STRIDE, b = this.indices[k + 1] * STRIDE;
      if (x < p[a] || x > p[b]) continue;
      const u = (x - p[a]) / (p[b] - p[a]);
      // Each quad has two constant-x sides. A vertical line at u crosses its diagonal
      // between the left rootward and right tipward vertices. Interpolate each half.
      for (let j = 0; j < ROWS - 1; j++) {
        const l = a + j * STRIDE, r = b + j * STRIDE;
        const c = l + STRIDE, d = r + STRIDE;
        const zl = p[l + 2], zr = p[r + 2], zc = p[c + 2], zd = p[d + 2];
        if (z > (1 - u) * zl + u * zr || z < (1 - u) * zc + u * zd) continue;
        const split = (1 - u) * zc + u * zr;
        if (z >= split && zl > zc) {
          const v = (z - split) / (zl - zc);
          if (y < v * this.under(l) + u * this.under(r) + (1 - u - v) * this.under(c)) return true;
        } else if (zr > zd) {
          const v = (split - z) / (zr - zd);
          if (y < (1 - u) * this.under(c) + (u - v) * this.under(r) + v * this.under(d)) return true;
        }
      }
    }
    return false;
  }

  private under(offset: number): number {
    return this.points[offset + 1] - 0.5 * this.points[offset + 3];
  }

  forEachContactNear(center: Vector3, reach: number, visit: (parcel: LipContactParcel) => void): void {
    if (!(reach > 0) || !Number.isFinite(center.x + center.y + center.z + reach)) return;
    const partArea = Math.PI * Math.max(0, reach - LIP_QUERY_MARGIN) ** 2;
    const strip = 6 * (ROWS - 1);
    const { points: p, struck } = this;
    const t = this.triangle;
    const offer = this.parcel;
    const dv = this.velocityDelta;
    for (let start = 0; start < this.triangleCount * 3; start += strip) {
      if (center.x + reach < p[STRIDE * this.indices[start]] || center.x - reach > p[STRIDE * this.indices[start + 1]]) continue;
      for (let k = start; k < start + strip; k += 3) {
        const a = this.indices[k], b = this.indices[k + 1], c = this.indices[k + 2];
        t.a.fromArray(p, STRIDE * a);
        t.b.fromArray(p, STRIDE * b);
        t.c.fromArray(p, STRIDE * c);
        t.closestPointToPoint(center, offer.position);
        if (offer.position.distanceToSquared(center) > reach * reach || !t.getBarycoord(offer.position, this.bary)) continue;
        const { x: u, y: v, z: w } = this.bary;
        const thick = (struck[a] + struck[b] + struck[c]) / 3;
        offer.volume = thick * t.getArea();
        if (!(offer.volume > 0)) continue;
        // Both triangles are tagged from the left (tipward) vertex of their quad.
        offer.id = this.parcelIds[this.indices[k - k % 6]] + (k % 6 === 0 ? 0 : 1);
        offer.radius = 0.5 * thick;
        offer.struckMass = LIP_CONTACT.density * Math.min(offer.volume, thick * partArea);
        const vy = u * this.up[a] + v * this.up[b] + w * this.up[c];
        const vz = u * this.forward[a] + v * this.forward[b] + w * this.forward[c];
        // Trace the parcel back along its flight, stopping at release for a fresh row.
        const dt = Math.min(this.dt, u * this.elapsed[a] + v * this.elapsed[b] + w * this.elapsed[c]);
        offer.previousPosition.copy(offer.position);
        offer.previousPosition.y -= (vy + 0.5 * GRAVITY * dt) * dt;
        offer.previousPosition.z -= vz * dt;
        const vx0 = dv[k], vy0 = vy + dv[k + 1], vz0 = vz + dv[k + 2];
        offer.velocity.set(vx0, vy0, vz0);
        visit(offer);
        const dx = offer.velocity.x - vx0, dy = offer.velocity.y - vy0, dz = offer.velocity.z - vz0;
        if (dx === 0 && dy === 0 && dz === 0) continue;
        dv[k] += dx;
        dv[k + 1] += dy;
        dv[k + 2] += dz;
        const mass = LIP_CONTACT.density * offer.volume;
        this.reaction?.(offer.position.x, offer.position.z, mass * dx, mass * dy, mass * dz);
      }
    }
  }
}
