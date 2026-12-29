const GRAVITY = 9.81;

/** Radix 4 with the outputs in order: `size` transforms of `size` numbers side by side. Handed back where the last pass left them. */
class Fourier {
  private readonly passes: { span: number; turns: Float64Array }[] = [];

  constructor(private readonly size: number) {
    for (let span = 1; span < size; span *= 4) {
      const turns = new Float64Array(span * 6);
      for (let k = 0; k < span; k += 1) for (let j = 0; j < 3; j += 1) {
        const angle = (-2 * Math.PI * (j + 1) * k) / (4 * span);
        turns[k * 6 + 2 * j] = Math.cos(angle);
        turns[k * 6 + 2 * j + 1] = Math.sin(angle);
      }
      this.passes.push({ span, turns });
    }
  }

  /** `sign`: −1 there, 1 back. */
  private lines(from: Pair, to: Pair, sign: number): [Pair, Pair] {
    const { size } = this;
    for (const { span, turns } of this.passes) {
      const groups = size / (4 * span);
      const inStep = groups * span * size, outStep = span * size;
      const { re, im } = from, { re: outRe, im: outIm } = to;
      for (let j = 0; j < groups; j += 1) for (let k = 0; k < span; k += 1) {
        const w = k * 6;
        const c1 = turns[w], s1 = -sign * turns[w + 1], c2 = turns[w + 2], s2 = -sign * turns[w + 3], c3 = turns[w + 4], s3 = -sign * turns[w + 5];
        const i0 = (j * span + k) * size, i1 = i0 + inStep, i2 = i1 + inStep, i3 = i2 + inStep;
        const o0 = (j * span * 4 + k) * size, o1 = o0 + outStep, o2 = o1 + outStep, o3 = o2 + outStep;
        for (let t = 0; t < size; t += 1) {
          const ar = re[i0 + t], ai = im[i0 + t];
          let r = re[i1 + t], i = im[i1 + t];
          const br = r * c1 - i * s1, bi = r * s1 + i * c1;
          r = re[i2 + t];
          i = im[i2 + t];
          const cr = r * c2 - i * s2, ci = r * s2 + i * c2;
          r = re[i3 + t];
          i = im[i3 + t];
          const dr = r * c3 - i * s3, di = r * s3 + i * c3;
          const sumR = ar + cr, sumI = ai + ci, lessR = ar - cr, lessI = ai - ci;
          const oddR = br + dr, oddI = bi + di, turnR = -sign * (bi - di), turnI = sign * (br - dr);
          outRe[o0 + t] = sumR + oddR;
          outIm[o0 + t] = sumI + oddI;
          outRe[o1 + t] = lessR + turnR;
          outIm[o1 + t] = lessI + turnI;
          outRe[o2 + t] = sumR - oddR;
          outIm[o2 + t] = sumI - oddI;
          outRe[o3 + t] = lessR - turnR;
          outIm[o3 + t] = lessI - turnI;
        }
      }
      [from, to] = [to, from];
    }
    return [from, to];
  }

  /** Both ways across the square; the result lies the other way round, rows for columns. */
  square(from: Pair, to: Pair, sign: number): [Pair, Pair] {
    [from, to] = this.lines(from, to, sign);
    this.turnOver(from.re, to.re);
    this.turnOver(from.im, to.im);
    return this.lines(to, from, sign);
  }

  private turnOver(from: Float64Array, to: Float64Array): void {
    const { size } = this, block = 8;
    for (let i = 0; i < size; i += block) for (let j = 0; j < size; j += block)
      for (let y = i; y < i + block; y += 1) for (let x = j; x < j + block; x += 1) to[x * size + y] = from[y * size + x];
  }
}

interface Pair { re: Float64Array; im: Float64Array }
const pair = (n: number): Pair => ({ re: new Float64Array(n), im: new Float64Array(n) });

/**
 * Small waves on water of one depth, on a square grid that repeats at its edges. A step turns every wave length by its own
 * frequency, so it is exact for any time and cannot blow up. (A fixed kernel in space, as in Tessendorf's iWave, ran the
 * 0.6 m waves of a slow paddler half as fast as they are.) `size` is a power of 4, `cell` in metres.
 */
export class PaddleField {
  /** The surface's height, m, and the water's potential there, m²/s: row z, column x. */
  readonly height: Float64Array;
  readonly potential: Float64Array;
  private readonly fourier: Fourier;
  private from: Pair;
  private to: Pair;
  /** A cell's wave number in the tables below, which hold each pair |kx| ≤ |kz| once. */
  private readonly kind: Uint16Array;
  private readonly half: number;
  /** The step and the depth the tables were last made for. */
  private readonly made = { seconds: NaN, depth: NaN };
  private readonly number: Float64Array;
  private readonly keep: Float64Array;
  private readonly rise: Float64Array;
  private readonly fall: Float64Array;

  constructor(readonly size: number, readonly cell: number) {
    const count = size * size;
    this.height = new Float64Array(count);
    this.potential = new Float64Array(count);
    this.fourier = new Fourier(size);
    this.from = pair(count);
    this.to = pair(count);
    this.half = size / 2 + 1;
    this.kind = Uint16Array.from({ length: count }, (_, i) => {
      const x = Math.min(i % size, size - (i % size)), z = Math.min(Math.floor(i / size), size - Math.floor(i / size));
      return Math.min(x, z) * this.half + Math.max(x, z);
    });
    this.number = Float64Array.from({ length: this.half * this.half }, (_, o) => ((2 * Math.PI) / (size * cell)) * Math.hypot(Math.floor(o / this.half), o % this.half));
    this.keep = new Float64Array(this.half * this.half);
    this.rise = new Float64Array(this.half * this.half);
    this.fall = new Float64Array(this.half * this.half);
  }

  clear(): void {
    this.height.fill(0);
    this.potential.fill(0);
  }

  /** `seconds` on, over water `depth` m deep; `viscosity`, m²/s, one and the same for a field, wears the short waves out. */
  step(seconds: number, depth: number, viscosity: number): void {
    const { size, kind, keep, rise, fall, height, potential, made } = this;
    // A new table costs a third of a step. It serves the next picture's step too, and two hundredths more or less of depth.
    if (!(Math.abs(seconds - made.seconds) < 1e-6 && Math.abs(depth - made.depth) < 0.02 * depth)) this.table(seconds, depth, viscosity);
    this.from.re.set(height);
    this.from.im.set(potential);
    [this.from, this.to] = this.fourier.square(this.from, this.to, -1);
    // Both fields are real, so one transform carries the two: each is parted from it by the opposite wave number.
    const { re, im } = this.from;
    for (let z = 0; z < size; z += 1) {
      const across = ((size - z) & (size - 1)) * size;
      for (let x = 0; x < size; x += 1) {
        const i = z * size + x, j = across + ((size - x) & (size - 1));
        if (j < i) continue;
        const hr = (re[i] + re[j]) / 2, hi = (im[i] - im[j]) / 2, pr = (im[i] + im[j]) / 2, pi = (re[j] - re[i]) / 2;
        const o = kind[i], c = keep[o], up = rise[o], down = fall[o];
        const toHr = c * hr + up * pr, toHi = c * hi + up * pi, toPr = c * pr + down * hr, toPi = c * pi + down * hi;
        re[i] = toHr - toPi;
        im[i] = toHi + toPr;
        re[j] = toHr + toPi;
        im[j] = toPr - toHi;
      }
    }
    // The mean potential moves nothing.
    im[0] = 0;
    [this.from, this.to] = this.fourier.square(this.from, this.to, 1);
    height.set(this.from.re);
    potential.set(this.from.im);
  }

  private table(seconds: number, depth: number, viscosity: number): void {
    const { size, half, number, keep, rise, fall } = this;
    Object.assign(this.made, { seconds, depth });
    for (let a = 0; a < half; a += 1) for (let b = a; b < half; b += 1) {
      const o = a * half + b, k = number[o], turn = Math.sqrt(GRAVITY * k * Math.tanh(k * depth));
      const share = Math.exp(-2 * viscosity * k * k * seconds) / (size * size), swing = Math.sin(turn * seconds) * share;
      keep[o] = Math.cos(turn * seconds) * share;
      rise[o] = (turn / GRAVITY) * swing;
      fall[o] = turn > 0 ? -(GRAVITY / turn) * swing : 0;
    }
  }
}
