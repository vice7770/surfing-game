/**
 * A wave between two waves, for the walk from the test wall to the Canyon's own (order 24, step B). Both are seen from themselves: so far along from the white's end, so far ahead of the crest there, so high over the wall's foot.
 * At each such place the water of the one and of the other are mixed by `share`, their speeds as each wave sees them; and the mixed wave goes over the sea at the mixed pace. At share 0 it is the first wave, at 1 the second.
 */
import type { RecordedWave } from '../../../../src/dev/recordedWall';
import { createWaterSample, type WaterSample } from '../../../../src/physics/SurfWater';
import { SteepStrip, SteepStripWater, type StripOptions } from '../../../../src/wave/pool/SteepStrip';

const S0 = -6, SPOTS = 33, RATE = 60;

/** The test wall, asked as a recorded wave is. It stands from 0 s on and never changes. */
export class StripWave implements RecordedWave {
  readonly from = 0;
  readonly to = 60;
  readonly strip: SteepStrip;
  private readonly water: SteepStripWater;
  constructor(options: StripOptions, readonly way: 1 | -1) { this.strip = new SteepStrip(options); this.strip.side = way; this.strip.foam = 0; this.water = new SteepStripWater(this.strip); }
  get time(): number { return this.strip.time; }
  set time(t: number) { this.strip.time = t; }
  seek(t: number): void { this.strip.time = t; }
  get front(): number { return this.way * this.strip.peel * this.strip.time; }
  get pace(): number { return this.strip.speed; }
  crestAt(): number { return this.strip.crestAt(this.strip.time); }
  footAt(): number { return this.crestAt() + this.strip.foot; }
  highAt(): number { return this.strip.height; }
  shareAt(): number { return 1; }
  setSampleTime(offset: number): void { this.water.setSampleTime(offset); }
  addReaction(): void { /* A wave of the bench takes no push. */ }
  surfaceAt(x: number, z: number): number { return this.water.surfaceAt(x, z); }
  sampleAt(x: number, y: number, z: number, out: WaterSample): WaterSample { return this.water.sampleAt(x, y, z, out); }
}

/** Where a wave's white ends, its crest runs, how high its wall's foot lies and how high the wall is, by the tick from its start and by the distance from the white, 1 m apart. */
class Course {
  readonly front: Float64Array;
  readonly crest: Float64Array;
  readonly low: Float64Array;
  readonly high: Float64Array;
  constructor(readonly wave: RecordedWave, readonly start: number, readonly n: number) {
    this.front = new Float64Array(n + 1); this.crest = new Float64Array((n + 1) * SPOTS); this.low = new Float64Array((n + 1) * SPOTS); this.high = new Float64Array((n + 1) * SPOTS);
    wave.setSampleTime?.(0);
    for (let k = 0; k <= n; k += 1) {
      wave.seek(start + k / RATE); this.front[k] = wave.front; let first = -1, last = -1;
      for (let i = 0; i < SPOTS; i += 1) { const o = k * SPOTS + i, x = wave.front + wave.way * (S0 + i), z = wave.crestAt(x), h = wave.highAt(x); this.crest[o] = z; this.high[o] = h; if (Number.isFinite(z) && Number.isFinite(h)) { this.low[o] = wave.surfaceAt(x, z) - h; if (first < 0) first = i; last = i; } else this.crest[o] = NaN; }
      if (first < 0) throw new Error(`no wall ${(start + k / RATE).toFixed(2)} s`);
      for (let i = 0; i < SPOTS; i += 1) { const o = k * SPOTS + i, q = k * SPOTS + Math.max(first, Math.min(last, i)); if (Number.isNaN(this.crest[o])) { this.crest[o] = this.crest[q]; this.low[o] = this.low[q]; this.high[o] = this.high[q]; } }
    }
  }
  /** One of the tables at tick `t` and `s` m from the white. */
  at(list: Float64Array, t: number, s: number): number {
    const k = Math.max(0, Math.min(this.n - 0.001, t)), i = Math.max(0, Math.min(SPOTS - 1.001, s - S0)), a = Math.floor(k), b = Math.floor(i), u = k - a, v = i - b, o = a * SPOTS + b;
    return (list[o] * (1 - v) + list[o + 1] * v) * (1 - u) + (list[o + SPOTS] * (1 - v) + list[o + SPOTS + 1] * v) * u;
  }
  frontAt(t: number): number { const k = Math.max(0, Math.min(this.n - 0.001, t)), a = Math.floor(k); return this.front[a] + (this.front[a + 1] - this.front[a]) * (k - a); }
  /** How fast the white's end and the crest `s` m from it go, m/s, over a fifth of a second. */
  runs(t: number): number { const a = Math.max(0, t - 6), b = Math.min(this.n, t + 6); return ((this.frontAt(b) - this.frontAt(a)) * RATE) / (b - a); }
  comes(t: number, s: number): number { const a = Math.max(0, t - 6), b = Math.min(this.n, t + 6); return ((this.at(this.crest, b, s) - this.at(this.crest, a, s)) * RATE) / (b - a); }
}

const near = (value: number | undefined, other: number): number => (value === undefined ? other : value);

export class MixWave implements RecordedWave {
  readonly from = 0;
  readonly to: number;
  time = 0;
  readonly way: 1 | -1;
  private readonly a: Course;
  private readonly b: Course;
  private tick = 0;
  private offset = 0;
  private readonly one = createWaterSample();
  private readonly two = createWaterSample();
  /** `a` from its moment `ta` and `b` from its moment `tb`, for `seconds`. */
  constructor(a: RecordedWave, ta: number, b: RecordedWave, tb: number, public share: number, seconds = 7) {
    if (a.way !== b.way) throw new Error('the two waves run to different sides'); this.way = a.way;
    const n = Math.round(Math.min(seconds, a.to - ta, b.to - tb) * RATE); this.a = new Course(a, ta, n); this.b = new Course(b, tb, n); this.to = n / RATE; this.seek(0);
  }
  /** The same two waves mixed by another share. */
  at(share: number): MixWave { const one = Object.create(MixWave.prototype) as MixWave; Object.assign(one, this); one.share = share; return one; }
  seek(t: number): void { this.time = Math.max(0, Math.min(this.to, t)); this.tick = Math.round(this.time * RATE); if (this.share < 1) this.a.wave.seek(this.a.start + this.time); if (this.share > 0) this.b.wave.seek(this.b.start + this.time); }
  private mix(a: number, b: number): number { return a + (b - a) * this.share; }
  get front(): number { const { a, b, tick: t } = this; return this.mix(a.frontAt(t) - a.frontAt(0), b.frontAt(t) - b.frontAt(0)); }
  get pace(): number { return this.mix(this.a.comes(this.tick, 3), this.b.comes(this.tick, 3)); }
  private along(x: number): number { return this.way * (x - this.front); }
  private crest(s: number): number { const { a, b, tick: t } = this; return this.mix(a.at(a.crest, t, s) - a.at(a.crest, 0, 3), b.at(b.crest, t, s) - b.at(b.crest, 0, 3)); }
  crestAt(x: number): number { return this.crest(this.along(x)); }
  footAt(x: number): number { const s = this.along(x), { a, b } = this, foot = (c: Course): number => { const at = c.wave.front + this.way * s, z = c.wave.footAt(at) - c.wave.crestAt(at); return Number.isFinite(z) ? z : 2.2; }; return this.crest(s) + this.mix(this.share < 1 ? foot(a) : 0, this.share > 0 ? foot(b) : 0); }
  highAt(x: number): number { const s = this.along(x), { a, b, tick: t } = this; return this.mix(a.at(a.high, t, s), b.at(b.high, t, s)); }
  shareAt(x: number): number { const s = this.along(x), of = (c: Course): number => c.wave.shareAt(c.wave.front + this.way * s); return this.mix(this.share < 1 ? of(this.a) : 0, this.share > 0 ? of(this.b) : 0); }
  setSampleTime(offset: number): void { this.offset = offset; if (this.share < 1) this.a.wave.setSampleTime?.(offset); if (this.share > 0) this.b.wave.setSampleTime?.(offset); }
  addReaction(): void { /* A wave of the bench takes no push. */ }
  /** The place on `c` that a place of the mixed wave is: x and z there, and how much higher that wave's foot lies. */
  private place(c: Course, s: number, d: number, out: { x: number; z: number; up: number }): void {
    const { tick: t, offset } = this; out.x = c.frontAt(t) + c.runs(t) * offset + this.way * s; out.z = c.at(c.crest, t, s) + c.comes(t, s) * offset + d; out.up = c.at(c.low, t, s) - this.low(s);
  }
  private low(s: number): number { const { a, b, tick: t } = this; return this.mix(a.at(a.low, t, s), b.at(b.low, t, s)); }
  private readonly spot = { x: 0, z: 0, up: 0 };
  /** A place seen from the mixed wave, at the sample's moment: along from the white and ahead of the crest there. */
  private seen(x: number, z: number): [number, number] {
    const { a, b, tick: t, offset } = this, s = this.way * (x - this.front - this.mix(a.runs(t), b.runs(t)) * offset); return [s, z - this.crest(s) - this.mix(a.comes(t, s), b.comes(t, s)) * offset];
  }
  surfaceAt(x: number, z: number): number {
    const [s, d] = this.seen(x, z), { a, b, spot, share } = this; let h = 0;
    if (share < 1) { this.place(a, s, d, spot); h += (1 - share) * (a.wave.surfaceAt(spot.x, spot.z) - spot.up); }
    if (share > 0) { this.place(b, s, d, spot); h += share * (b.wave.surfaceAt(spot.x, spot.z) - spot.up); }
    return h;
  }
  sampleAt(x: number, y: number, z: number, out: WaterSample): WaterSample {
    const [s, d] = this.seen(x, z), { a, b, spot, share, one, two, tick: t } = this;
    if (share <= 0 || share >= 1) { const c = share <= 0 ? a : b; this.place(c, s, d, spot); c.wave.sampleAt(spot.x, y + spot.up, spot.z, out); out.surfaceY -= spot.up; out.bedY -= spot.up; return out; }
    this.place(a, s, d, spot); a.wave.sampleAt(spot.x, y + spot.up, spot.z, one); one.surfaceY -= spot.up; one.bedY -= spot.up;
    this.place(b, s, d, spot); b.wave.sampleAt(spot.x, y + spot.up, spot.z, two); two.surfaceY -= spot.up; two.bedY -= spot.up;
    const m = (p: number, q: number): number => p + (q - p) * share, va = a.runs(t), vb = b.runs(t), ca = a.comes(t, s), cb = b.comes(t, s);
    out.surfaceY = m(one.surfaceY, two.surfaceY); out.bedY = m(one.bedY, two.bedY); out.stillDepth = m(one.stillDepth, two.stillDepth); out.waterDepth = m(one.waterDepth, two.waterDepth); out.wet = out.waterDepth > 0.01; out.outsideDomain = false;
    const nx = m(one.normalX, two.normalX), ny = m(one.normalY, two.normalY), nz = m(one.normalZ, two.normalZ), size = Math.hypot(nx, ny, nz) || 1; out.normalX = nx / size; out.normalY = ny / size; out.normalZ = nz / size;
    const up = Math.max(0.05, out.normalY); out.slopeX = -out.normalX / up; out.slopeZ = -out.normalZ / up;
    // As each wave sees its water, and then with the mixed wave over the sea.
    out.flowX = m(one.flowX - va, two.flowX - vb) + m(va, vb); out.flowZ = m(one.flowZ - ca, two.flowZ - cb) + m(ca, cb); out.flowY = m(one.flowY, two.flowY);
    out.flowAccelX = m(near(one.flowAccelX, 0), near(two.flowAccelX, 0)); out.flowAccelY = m(near(one.flowAccelY, 0), near(two.flowAccelY, 0)); out.flowAccelZ = m(near(one.flowAccelZ, 0), near(two.flowAccelZ, 0));
    out.buoyancyNormal = m(near(one.buoyancyNormal, 1 / Math.max(0.05, one.normalY)), near(two.buoyancyNormal, 1 / Math.max(0.05, two.normalY)));
    out.regime = 'profile'; out.breaking = m(one.breaking, two.breaking); out.voidFraction = m(near(one.voidFraction, 0), near(two.voidFraction, 0)); out.turbulence = m(near(one.turbulence, 0), near(two.turbulence, 0));
    out.bedNormalX = 0; out.bedNormalY = 1; out.bedNormalZ = 0; out.bedMaterial = 'sand';
    return out;
  }
}
