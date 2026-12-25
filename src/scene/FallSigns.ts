import { BufferAttribute, BufferGeometry, DataTexture, DynamicDrawUsage, Points, PointsMaterial, RGBAFormat } from 'three';
import { seededRandom } from '../wave/random';
import { hazeMaterial } from './water/hazeLand';

/** Points kept: with the rates and lives below, never more than some 220 at once. */
const CAPACITY = 256;
/** Bubbles that leave the body, 1/s, and those torn down with it when the head goes under. */
const RATE = 55;
const PLUNGE = 50;
/** How fast they rise, m/s: from a millimetre's to a hand's worth of air (Clift, Grace & Weber 1978). */
const RISE = { min: 0.3, max: 0.7 };
/** Up, they lie on the water as white dots this long, s, and drift apart this fast, m/s. */
const FLOAT = 1.6;
const SPREAD = 0.22;
/** A bubble gives up after this long under water, s. */
const LONGEST = 3;
/** The water round the body goes with it: a bubble keeps its part's speed, and takes this long to lose it, s. */
const CARRY = 0.8;
const PARTS = 7;

/** A soft round dot, white, its edge in the alpha. */
function dot(): DataTexture {
  const size = 32, data = new Uint8Array(size * size * 4);
  for (let j = 0; j < size; j += 1) for (let i = 0; i < size; i += 1) {
    const r = Math.hypot(i + 0.5 - size / 2, j + 0.5 - size / 2) / (size / 2);
    data.set([255, 255, 255, Math.round(255 * Math.max(0, 1 - r * r))], (j * size + i) * 4);
  }
  const map = new DataTexture(data, size, size, RGBAFormat);
  map.needsUpdate = true;
  return map;
}

/**
 * `?fallSigns=on`: where a surfer under water is (the wipeout's design, step 4). Air leaves the body, rises, and lies on the
 * water above it as a small white patch, as over any diver. Drawn only, one draw of a few hundred points; nothing is
 * worked out while nobody is under.
 */
export class FallSigns {
  readonly mesh: Points<BufferGeometry, PointsMaterial>;
  /** Live dots, packed at the front. */
  count = 0;
  private readonly positions: BufferAttribute;
  private readonly colours: BufferAttribute;
  private readonly vx = new Float32Array(CAPACITY);
  private readonly vy = new Float32Array(CAPACITY);
  private readonly vz = new Float32Array(CAPACITY);
  private readonly age = new Float32Array(CAPACITY);
  /** Seconds on the surface; below 0, still rising. */
  private readonly up = new Float32Array(CAPACITY);
  private readonly before = new Float32Array(PARTS * 3);
  private known = false;
  private under = false;
  private owed = 0;
  private readonly random = seededRandom(1, 0xa1b);

  constructor() {
    const geometry = new BufferGeometry();
    this.positions = new BufferAttribute(new Float32Array(CAPACITY * 3), 3).setUsage(DynamicDrawUsage);
    this.colours = new BufferAttribute(new Float32Array(CAPACITY * 4).fill(1), 4).setUsage(DynamicDrawUsage);
    geometry.setAttribute('position', this.positions);
    geometry.setAttribute('color', this.colours);
    geometry.setDrawRange(0, 0);
    this.mesh = new Points(geometry, hazeMaterial(new PointsMaterial({ color: '#f2fbff', map: dot(), size: 0.11, sizeAttenuation: true, vertexColors: true, transparent: true, depthWrite: false })));
    this.mesh.name = 'fall signs';
    this.mesh.frustumCulled = false;
  }

  clear(): void {
    this.count = 0;
    this.owed = 0;
    this.known = this.under = false;
    this.mesh.geometry.setDrawRange(0, 0);
  }

  /** `parts`: the fallen body's seven points (hips, trunk, head, …), interleaved; undefined on the board. `dt` in the sea's seconds. */
  update(dt: number, parts: ArrayLike<number> | undefined, heightAt: (x: number, z: number) => number): void {
    if (dt <= 0) return;
    if (!parts && this.count === 0) { this.known = this.under = false; return; }
    if (parts) this.breathe(dt, parts, heightAt);
    else { this.known = this.under = false; this.owed = 0; }
    const p = this.positions.array as Float32Array, c = this.colours.array as Float32Array, kept = Math.exp(-dt / CARRY);
    for (let k = 0; k < this.count; k += 1) {
      this.age[k] += dt;
      if (this.up[k] >= 0) this.up[k] += dt;
      if (this.up[k] > FLOAT || (this.up[k] < 0 && this.age[k] > LONGEST)) { this.drop(k); k -= 1; continue; }
      this.vx[k] *= kept; this.vz[k] *= kept;
      p[k * 3] += this.vx[k] * dt; p[k * 3 + 2] += this.vz[k] * dt;
      const water = heightAt(p[k * 3], p[k * 3 + 2]);
      if (this.up[k] < 0) {
        p[k * 3 + 1] += this.vy[k] * dt;
        if (p[k * 3 + 1] >= water) {
          // Arrived: it drifts away from the others over the water.
          const way = 2 * Math.PI * this.random(), far = SPREAD * Math.sqrt(this.random()) / CARRY;
          this.up[k] = 0; this.vx[k] += far * Math.cos(way); this.vz[k] += far * Math.sin(way);
        }
      }
      if (this.up[k] >= 0) p[k * 3 + 1] = water + 0.015;
      c[k * 4 + 3] = this.up[k] >= 0 ? 0.85 * (1 - this.up[k] / FLOAT) : 0.5;
    }
    this.show();
  }

  private breathe(dt: number, parts: ArrayLike<number>, heightAt: (x: number, z: number) => number): void {
    const head = heightAt(parts[6], parts[8]) - parts[7], under = head > 0.05;
    this.owed = under ? this.owed + RATE * dt + (this.under ? 0 : PLUNGE) : 0;
    while (this.owed >= 1 && this.count < CAPACITY) {
      this.owed -= 1;
      const part = Math.floor(PARTS * this.random()) * 3, k = this.count, p = this.positions.array as Float32Array;
      const x = parts[part] + 0.25 * (this.random() - 0.5), y = parts[part + 1] + 0.2 * (this.random() - 0.5), z = parts[part + 2] + 0.25 * (this.random() - 0.5);
      if (y >= heightAt(x, z)) continue;
      const speed = (axis: number) => (this.known ? Math.max(-8, Math.min(8, (parts[part + axis] - this.before[part + axis]) / dt)) : 0);
      p[k * 3] = x; p[k * 3 + 1] = y; p[k * 3 + 2] = z;
      this.vx[k] = speed(0); this.vz[k] = speed(2); this.vy[k] = RISE.min + (RISE.max - RISE.min) * this.random();
      this.age[k] = 0; this.up[k] = -1;
      this.count += 1;
    }
    this.owed = Math.min(this.owed, PLUNGE);
    for (let i = 0; i < PARTS * 3; i += 1) this.before[i] = parts[i];
    this.known = true;
    this.under = under;
  }

  /** The last one takes its place. */
  private drop(k: number): void {
    const last = (this.count -= 1), p = this.positions.array as Float32Array;
    p.copyWithin(k * 3, last * 3, last * 3 + 3);
    for (const field of [this.vx, this.vy, this.vz, this.age, this.up]) field[k] = field[last];
  }

  private show(): void {
    for (const attribute of [this.positions, this.colours]) {
      attribute.clearUpdateRanges();
      if (this.count > 0) { attribute.addUpdateRange(0, this.count * attribute.itemSize); attribute.needsUpdate = true; }
    }
    this.mesh.geometry.setDrawRange(0, this.count);
  }
}
