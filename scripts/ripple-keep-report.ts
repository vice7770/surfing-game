/**
 * Round G9 (docs/research/ripple-keep): the base water's ripple pulse, measured on the CPU, before and with
 * `?rippleKeep=on`. Node only, one process, no browser.
 *
 *   npx rolldown scripts/ripple-keep-report.ts -o dist/scripts/ripple-keep-report.mjs --format esm --platform node \
 *     && node dist/scripts/ripple-keep-report.mjs
 *
 * The ripple map is built as `rippleTexture` builds it (`rippleSlope` at the 256² texel centres, kept in doubles rather
 * than half floats), box-filtered into mip levels as WebGL's `generateMipmaps` does, and read bilinearly with wrap.
 * `waterRippleSlopeAt` is mirrored line for line (its two phases, offsets and tiles), and so is `faceStreakSlope`'s
 * two-phase sum about one anchor (for G8's comparison). Over one ripple period, in small steps of the water's clock,
 * the rms of the summed slope is taken over a fixed set of points, linear (today) and kept (`ripplePhaseKeep`).
 */
import { RIPPLE_PERIOD, RIPPLE_SIZE, RIPPLE_TILES, rippleSlope } from '../src/scene/water/rippleTexture';
import { FACE_STREAK_GAIN, FACE_STREAK_STRETCH, FACE_STREAK_TILE, faceStreakPhaseKeep } from '../src/scene/water/faceStreaks';
import { RIPPLE_KEEP_OFFSET, RIPPLE_PHASE_OFFSET, ripplePhaseKeep } from '../src/scene/water/rippleKeep';
import { rippleFoamGain, rippleStrength } from '../src/scene/water/rippleTexture';
import { DEFAULT_WATER_CHOP } from '../src/scene/waterChop';
import { seededRandom } from '../src/wave/random';

type V4 = [number, number, number, number];

/** Mip levels of (sx, sz, sx², sz²), level 0 the texel centres. */
function buildMips(): Float64Array[] {
  const levels: Float64Array[] = [];
  let size = RIPPLE_SIZE;
  const base = new Float64Array(size * size * 4);
  for (let j = 0; j < size; j += 1) {
    for (let i = 0; i < size; i += 1) {
      const [sx, sz] = rippleSlope((i + 0.5) / size, (j + 0.5) / size);
      const k = (j * size + i) * 4;
      base[k] = sx;
      base[k + 1] = sz;
      base[k + 2] = sx * sx;
      base[k + 3] = sz * sz;
    }
  }
  levels.push(base);
  while (size > 1) {
    const prev = levels[levels.length - 1];
    const half = size / 2;
    const next = new Float64Array(half * half * 4);
    for (let j = 0; j < half; j += 1) {
      for (let i = 0; i < half; i += 1) {
        for (let c = 0; c < 4; c += 1) {
          next[(j * half + i) * 4 + c] = 0.25 * (prev[((2 * j) * size + 2 * i) * 4 + c] + prev[((2 * j) * size + 2 * i + 1) * 4 + c]
            + prev[((2 * j + 1) * size + 2 * i) * 4 + c] + prev[((2 * j + 1) * size + 2 * i + 1) * 4 + c]);
        }
      }
    }
    levels.push(next);
    size = half;
  }
  return levels;
}

const mips = buildMips();
const wrap = (x: number, n: number) => ((x % n) + n) % n;

/** Bilinear read of level `level` at texture coordinates (u, v), repeating. */
function bilinear(level: number, u: number, v: number): V4 {
  const n = RIPPLE_SIZE >> level;
  const data = mips[level];
  const x = u * n - 0.5;
  const y = v * n - 0.5;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const out: V4 = [0, 0, 0, 0];
  const corners: Array<[number, number, number]> = [[x0, y0, (1 - fx) * (1 - fy)], [x0 + 1, y0, fx * (1 - fy)], [x0, y0 + 1, (1 - fx) * fy], [x0 + 1, y0 + 1, fx * fy]];
  for (const [cx, cy, weight] of corners) {
    const k = (wrap(cy, n) * n + wrap(cx, n)) * 4;
    for (let c = 0; c < 4; c += 1) out[c] += weight * data[k + c];
  }
  return out;
}

/** Trilinear read for a pixel footprint of `footprint` texels of level 0 (1: resolved). */
function tap(u: number, v: number, footprint: number): V4 {
  const lod = Math.max(0, Math.min(Math.log2(Math.max(footprint, 1)), mips.length - 1));
  const l0 = Math.floor(lod);
  const f = lod - l0;
  const a = bilinear(l0, u, v);
  if (f === 0) return a;
  const b = bilinear(Math.min(l0 + 1, mips.length - 1), u, v);
  return [a[0] + f * (b[0] - a[0]), a[1] + f * (b[1] - a[1]), a[2] + f * (b[2] - a[2]), a[3] + f * (b[3] - a[3])];
}

const layerVar = (t: V4) => Math.max(0, t[2] + t[3] - t[0] * t[0] - t[1] * t[1]);

/** The points: seeded, over an 8 m square, fixed for every step. */
const random = seededRandom(9, 0x9e37);
const POINTS = 20000;
const points = Array.from({ length: POINTS }, () => [random() * 8 - 4, random() * 8 - 4] as const);

type Offset = readonly [number, number];
interface Step { t: number; w: number; slopes: Array<[number, number]>; keep: number; variance: number[]; varianceQuad: number[] }

const phaseOf = (t: number) => {
  const a = wrap(t / RIPPLE_PERIOD, 1);
  return { a, b: wrap(a + 0.5, 1), w: 1 - Math.abs(2 * a - 1) };
};

/**
 * `waterRippleSlopeAt` at time `t`, flow `flow` (m/s), pixel footprint `metres` (m per pixel), the tiles `layers`
 * (0 and/or 1) and phase B's offset: the summed slope, linear (×1), at each point, the factor, the shader's variance
 * (linear in w) and the variance of the linear sum of independent phases (w²·Va + (1 − w)²·Vb).
 */
function rippleStep(t: number, flow: Offset, metres: number, layers: readonly number[], offset: Offset, set = points): Step {
  const { a, b, w } = phaseOf(t);
  const slopes: Array<[number, number]> = [];
  const variance: number[] = [];
  const varianceQuad: number[] = [];
  for (const [x, z] of set) {
    const pa = [x - flow[0] * a * RIPPLE_PERIOD, z - flow[1] * a * RIPPLE_PERIOD];
    const pb = [x - flow[0] * b * RIPPLE_PERIOD + offset[0], z - flow[1] * b * RIPPLE_PERIOD + offset[1]];
    let sx = 0;
    let sz = 0;
    let v = 0;
    let q = 0;
    for (const layer of layers) {
      const tile = RIPPLE_TILES[layer];
      const weight = layer === 0 ? 1 : 0.6;
      const footprint = (metres / tile) * RIPPLE_SIZE;
      const ta = tap(pa[0] / tile, pa[1] / tile, footprint);
      const tb = tap(pb[0] / tile, pb[1] / tile, footprint);
      sx += weight * (w * ta[0] + (1 - w) * tb[0]);
      sz += weight * (w * ta[1] + (1 - w) * tb[1]);
      v += weight * weight * (w * layerVar(ta) + (1 - w) * layerVar(tb));
      q += weight * weight * (w * w * layerVar(ta) + (1 - w) * (1 - w) * layerVar(tb));
    }
    slopes.push([sx, sz]);
    variance.push(v);
    varianceQuad.push(q);
  }
  return { t, w, slopes, keep: ripplePhaseKeep(w), variance, varianceQuad };
}

/** One anchor of `faceStreakSlope` (along +x, gain 1, mask 1), resolved: its slope in the world, linear (×1). */
function streakStep(t: number, flow: Offset): Step {
  const { a, b, w } = phaseOf(t);
  const along = [1, 0];
  const across = [-along[1], along[0]];
  const slopes: Array<[number, number]> = [];
  const one = (px: number, pz: number, ox: number, oz: number) => {
    const fx = px * across[0] + pz * across[1] + ox;
    const fz = (px * along[0] + pz * along[1]) / FACE_STREAK_STRETCH + oz;
    return tap(fx / FACE_STREAK_TILE, fz / FACE_STREAK_TILE, 1);
  };
  for (const [x, z] of points) {
    const ta = one(x - flow[0] * a * RIPPLE_PERIOD, z - flow[1] * a * RIPPLE_PERIOD, 0, 0);
    const tb = one(x - flow[0] * b * RIPPLE_PERIOD, z - flow[1] * b * RIPPLE_PERIOD, 0.71, 0.37);
    const u = w * ta[0] + (1 - w) * tb[0];
    const s = w * ta[1] + (1 - w) * tb[1];
    slopes.push([u * across[0] + (s / FACE_STREAK_STRETCH) * along[0], u * across[1] + (s / FACE_STREAK_STRETCH) * along[1]]);
  }
  return { t, w, slopes, keep: faceStreakPhaseKeep(w), variance: [], varianceQuad: [] };
}

const STEPS = 240; // 1/120 s over the 2 s period
const times = Array.from({ length: STEPS }, (_, i) => (i * RIPPLE_PERIOD) / STEPS);
/** The step at which phase A is alone (a = ½, w = 1): t = 1 s. */
const ALONE = STEPS / 2;
const rms = (values: Array<[number, number]>, scale = 1) => Math.sqrt(values.reduce((sum, [x, z]) => sum + x * x + z * z, 0) / values.length) * scale;
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const f = (value: number, digits = 3) => value.toFixed(digits);

function swing(series: number[]) {
  const max = Math.max(...series);
  const min = Math.min(...series);
  return { max, min, ratio: max / min, percent: (max / min - 1) * 100, mean: mean(series) };
}

function line(label: string, series: number[], digits = 4) {
  const s = swing(series);
  console.log(`  ${label.padEnd(50)} min ${f(s.min, digits)}  max ${f(s.max, digits)}  mean ${f(s.mean, digits)}  max/min ${f(s.ratio, 3)} (+${f(s.percent, 1)} %)`);
}

/** Share of points whose |slope| (scaled) exceeds `threshold`; and in the ring | |slope| − s0 | < r (a glint from a sun at any azimuth). */
const shareAbove = (step: Step, scale: number, threshold: number) => step.slopes.filter(([x, z]) => Math.hypot(x, z) * scale > threshold).length / step.slopes.length;
const shareRing = (step: Step, scale: number, s0: number, r: number) => step.slopes.filter(([x, z]) => Math.abs(Math.hypot(x, z) * scale - s0) < r).length / step.slopes.length;

interface Variant { label: string; steps: Step[]; kept: boolean }

function report(title: string, variants: Variant[], opts: { glint?: boolean } = {}) {
  console.log(`\n${title}`);
  for (const { label, steps, kept } of variants) line(`rms |slope|, ${label}`, steps.map((s) => rms(s.slopes, kept ? s.keep : 1)));
  if (!opts.glint) return;
  // The reference: phase A alone (w = 1), drawn alike by every variant.
  const sigma = rms(variants[0].steps[ALONE].slopes);
  console.log(`  sigma = rms |slope| of one phase alone (t = ${f(times[ALONE], 2)} s, w = ${f(variants[0].steps[ALONE].w, 2)}): ${f(sigma, 4)}`);
  for (const k of [1.5, 2, 2.5]) {
    for (const { label, steps, kept } of variants) line(`share |slope| > ${k} sigma, ${label}`, steps.map((s) => shareAbove(s, kept ? s.keep : 1, k * sigma)));
  }
  for (const [s0, r] of [[1.5, 0.25], [2, 0.25]] as const) {
    for (const { label, steps, kept } of variants) line(`glint ring |s| in ${s0} +- ${r} sigma, ${label}`, steps.map((s) => shareRing(s, kept ? s.keep : 1, s0 * sigma, r * sigma)));
  }
}

/** Correlation of the two phases' summed slopes (A, B) at the points, at t = 0.5 s and 1.5 s (each half period). */
function phaseCorrelation(flow: Offset, offset: Offset) {
  return [0.5, 1.5].map((t) => {
    const { a, b } = phaseOf(t);
    let ab = 0;
    let aa = 0;
    let bb = 0;
    for (const [x, z] of points) {
      const sa = [0, 0];
      const sb = [0, 0];
      for (const layer of [0, 1]) {
        const tile = RIPPLE_TILES[layer];
        const weight = layer === 0 ? 1 : 0.6;
        const ta = tap((x - flow[0] * a * RIPPLE_PERIOD) / tile, (z - flow[1] * a * RIPPLE_PERIOD) / tile, 1);
        const tb = tap((x - flow[0] * b * RIPPLE_PERIOD + offset[0]) / tile, (z - flow[1] * b * RIPPLE_PERIOD + offset[1]) / tile, 1);
        sa[0] += weight * ta[0];
        sa[1] += weight * ta[1];
        sb[0] += weight * tb[0];
        sb[1] += weight * tb[1];
      }
      ab += sa[0] * sb[0] + sa[1] * sb[1];
      aa += sa[0] * sa[0] + sa[1] * sa[1];
      bb += sb[0] * sb[0] + sb[1] * sb[1];
    }
    return ab / Math.sqrt(aa * bb);
  });
}

const TODAY = RIPPLE_PHASE_OFFSET;
const KEEP = RIPPLE_KEEP_OFFSET;
console.log(`Ripple pulse, round G9. Period ${RIPPLE_PERIOD} s, ${STEPS} steps of ${f((RIPPLE_PERIOD / STEPS) * 1000, 2)} ms; ${POINTS} seeded points over an 8 m square; tiles ${RIPPLE_TILES.join(' m and ')} m (weights 1 and 0.6); map ${RIPPLE_SIZE}², doubles, bilinear.`);
console.log(`Phase B's offset: today (${TODAY.join(', ')}) m; with the switch (${KEEP.join(', ')}) m.`);

const tankFlow = [0.4, 0.15] as const;
const still = [0, 0] as const;
for (const flow of [still, tankFlow]) {
  for (const [name, offset] of [['today', TODAY], ['switch', KEEP]] as const) {
    const [first, second] = phaseCorrelation(flow, offset);
    console.log(`Phase correlation A·B, flow (${flow.join(', ')}) m/s, offset ${name}: ${f(first, 3)} (first half period), ${f(second, 3)} (second)`);
  }
}

const variants = (flow: Offset, metres: number, layers: readonly number[]): Variant[] => {
  const today = times.map((t) => rippleStep(t, flow, metres, layers, TODAY));
  return [
    { label: 'linear (today)', steps: today, kept: false },
    { label: 'G8 factor alone', steps: today, kept: true },
    { label: 'the switch (factor + offset)', steps: times.map((t) => rippleStep(t, flow, metres, layers, KEEP)), kept: true },
  ];
};

// 1. Each tile alone and the sum, resolved, the tank's current and none.
report('Tile 4 m alone, resolved, flow (0.4, 0.15) m/s', variants(tankFlow, 0.002, [0]));
report('Tile 1.3 m alone, resolved, flow (0.4, 0.15) m/s', variants(tankFlow, 0.002, [1]));
const tank = variants(tankFlow, 0.002, [0, 1]);
report('Both tiles (the tank), resolved, flow (0.4, 0.15) m/s', tank, { glint: true });
const stillSteps = variants(still, 0.002, [0, 1]);
report('Both tiles, resolved, no flow (the far ocean, the curl, the swept barrel; slack water in the tank)', stillSteps, { glint: true });

// 2. The tank's current at other speeds and headings: the swing of the rms, 16 headings each, 2000 points, 60 steps.
console.log('\nThe tank at other currents (2000 points, 60 steps of 33 ms, 16 headings): max/min of the rms over the cycle, mean and worst over headings');
const few = points.slice(0, 2000);
const coarse = times.filter((_, i) => i % 4 === 0);
for (const speed of [0, 0.05, 0.1, 0.25, 0.5, 1, 2, 4]) {
  const rows: Record<string, number[]> = { linear: [], factor: [], switch: [] };
  for (let k = 0; k < (speed === 0 ? 1 : 16); k += 1) {
    const heading = (k / 16) * 2 * Math.PI;
    const flow = [speed * Math.cos(heading), speed * Math.sin(heading)] as const;
    const today = coarse.map((t) => rippleStep(t, flow, 0.002, [0, 1], TODAY, few));
    const kept = coarse.map((t) => rippleStep(t, flow, 0.002, [0, 1], KEEP, few));
    rows.linear.push(swing(today.map((s) => rms(s.slopes))).ratio);
    rows.factor.push(swing(today.map((s) => rms(s.slopes, s.keep))).ratio);
    rows.switch.push(swing(kept.map((s) => rms(s.slopes, s.keep))).ratio);
  }
  const cell = (values: number[]) => `${f(mean(values), 3)} / ${f(Math.max(...values), 3)}`;
  console.log(`  |flow| ${String(speed).padEnd(5)} m/s: linear ${cell(rows.linear)}   G8 factor alone ${cell(rows.factor)}   the switch ${cell(rows.switch)}`);
}

// 3. G8's faceStreaks, the same way (one anchor along +x, resolved).
const streaks = times.map((t) => streakStep(t, tankFlow));
report('faceStreaks layer (G8), one anchor along +x, resolved, flow (0.4, 0.15) m/s', [
  { label: 'linear (before G8)', steps: streaks, kept: false },
  { label: 'G8 (kept)', steps: streaks, kept: true },
], { glint: true });

// 4. In the shading: with the default chop (analytic, rms from its six waves) on clean water, and with the face streaks.
const strength = rippleStrength(DEFAULT_WATER_CHOP);
const chopRmsSquared = (6 * (DEFAULT_WATER_CHOP * 0.012 * 2 * Math.PI) ** 2) / 2;
console.log('\nIn the shading, the tank at flow (0.4, 0.15) m/s (variances add; the chop and the streaks as the programs draw them)');
console.log(`  chop at the default wind (${DEFAULT_WATER_CHOP}): rms |slope| ${f(Math.sqrt(chopRmsSquared), 4)} (six analytic waves, k·a 0.0754 each, times the chop)`);
const [linearTank, , switchTank] = tank;
for (const foam of [0, 0.25]) {
  const gain = strength * rippleFoamGain(foam);
  console.log(`  foam ${foam}: ripple gain ${f(gain, 3)}`);
  line('  chop + ripples, linear (today)', linearTank.steps.map((s) => Math.sqrt(chopRmsSquared + (gain * rms(s.slopes)) ** 2)));
  line('  chop + ripples, the switch', switchTank.steps.map((s) => Math.sqrt(chopRmsSquared + (gain * rms(s.slopes, s.keep)) ** 2)));
}
{
  const gain = strength * rippleFoamGain(0);
  const face = (ripples: Variant, keepStreaks: boolean) => ripples.steps.map((s, i) => Math.sqrt(chopRmsSquared
    + (gain * rms(s.slopes, ripples.kept ? s.keep : 1)) ** 2 + (FACE_STREAK_GAIN * rms(streaks[i].slopes, keepStreaks ? streaks[i].keep : 1)) ** 2));
  console.log(`  a steep clean face with ?faceStreaks=on (gain ${FACE_STREAK_GAIN}, mask 1): chop + ripples + streaks`);
  line('  before G8 (both linear)', face(linearTank, false));
  line('  G8 (streaks kept, ripples linear)', face(linearTank, true));
  line('  G8 + ?rippleKeep=on', face(switchTank, true));
}

// 5. The specular's anti-aliasing and the glitter: the slope's resolved part plus the unresolved variance the program
// hands on, over the cycle, at pixel footprints from resolved to far. No flow (the far ocean's case, and the worst).
console.log('\nSlope the specular and glitter see: sqrt(E|resolved slope|² + E[unresolved variance]), both tiles, no flow, 60 steps');
for (const metres of [0.002, 0.01, 0.03, 0.1, 0.3, 1]) {
  const today = coarse.map((t) => rippleStep(t, still, metres, [0, 1], TODAY));
  const kept = coarse.map((t) => rippleStep(t, still, metres, [0, 1], KEEP));
  const alone = today[coarse.length / 2];
  const resolvedShare = rms(alone.slopes) ** 2 / (rms(alone.slopes) ** 2 + mean(alone.variance));
  console.log(`  footprint ${metres} m per pixel (resolved share of one phase's slope variance: ${f(resolvedShare * 100, 1)} %)`);
  line('  linear slopes, variance linear in w (today)', today.map((s) => Math.sqrt(rms(s.slopes) ** 2 + mean(s.variance))));
  line('  the switch: kept slopes, variance linear in w', kept.map((s) => Math.sqrt(rms(s.slopes, s.keep) ** 2 + mean(s.variance))));
  line('  kept slopes, variance keep²·(w²·Va + (1-w)²·Vb)', kept.map((s) => Math.sqrt(rms(s.slopes, s.keep) ** 2 + s.keep * s.keep * mean(s.varianceQuad))));
  line('  kept slopes, variance keep²·w-linear (scaled too)', kept.map((s) => Math.sqrt(rms(s.slopes, s.keep) ** 2 + s.keep * s.keep * mean(s.variance))));
  line('  sqrt of the unresolved variance alone, today', today.map((s) => Math.sqrt(mean(s.variance))));
}
