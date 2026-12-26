/**
 * Soft, irregular edges for the drawn whitewater at a spilling spot (the foam look, item 4a; the playtest of 2026-10-21).
 * The spilling front gates the white per column and per wave, so a straight crest drew it as a rectangle with a straight
 * toe and square ends, and a short-crested sea split it into blocks. Here the drawn copy alone (the whitewater whose foam
 * is drawn, and the roller band's drawn table) gives up a noisy share of each run of white at its ends along the crest
 * and at its toe, fading in beyond it; the felt whitewater, the breaking, the air and the felt roller table never read
 * it. Look only, and everything is a pure function of the run, the cell and the sea's time: two clients stepping the
 * same sea draw the same edges. Only + − × ÷, floor and integer hashing, as the spilling front's decision paths (R3 §3.4).
 */
import { smoothstep } from './Bathymetry';

export const DRAWN_EDGES = {
  /**
   * The ends along the crest: each row's run of white gives up 0 to `endCut` m at either end, by a noise over the row's
   * position across shore (`endWavelength` m) and time (`endLife` s), and fades in over `endFade` m beyond the cut: the
   * end frays into fingers a few metres long. A run shorter than (cut + fade) / `endShare` has both scaled down, so its
   * middle is always left whole.
   */
  endCut: 4,
  endShare: 0.3,
  endFade: 2,
  endWavelength: 3,
  endLife: 3,
  /** Runs this many metres apart or less along a row count as one: the solver's breaking is patchy within a crest. */
  gap: 3,
  /**
   * The toe: each column's run of white gives up to `toeShare` of its depth down the face at its shoreward end, by a
   * noise along shore (`toeWavelength` m) and time (`toeLife` s), fading in over `toeFade` of its depth: the seaward half
   * is left whole.
   */
  toeShare: 0.3,
  toeFade: 0.15,
  toeWavelength: 4,
  toeLife: 2,
  /** The roller band's drawn ends: its scale fades in over 1 to `bandFade` columns from each end of a slot's run. */
  bandFade: 6,
  /**
   * Where the lip lands (the Canyon spilling lip, round 5; the advisor's consult of 2026-10-20): a run's peel-side end,
   * the one its front advances toward, is where each column's curl touches down, and its white must start there, not up
   * to a second later. While that end's white is young (`PeelEnd.young`: the drawn look's span) it gives up at most
   * `peelCut` m (the lip's finger scale, `RAGGED.period` in `SpillingCurlMesh`) and fades in over `peelFade` m, and the
   * band's over half to `peelBandFade` column. Older, over `peelBlend` s, it frays as the upcoast end and the toe do.
   */
  peelCut: 0.45,
  peelFade: 1,
  peelBandFade: 1,
  peelBlend: 1,
} as const;

/**
 * The drawn white's ends wander along the crest on the straight map (canyon-straight, 2026-12-23): there a wave that starts to
 * break at the reef's corner, breaks harder over the reef, or stops running along its crest does so in the same columns all
 * the way in, so its white and the foam it leaves kept a ruler's edge at one x for 20 m and more, on both sides of a strip.
 * Each end of a row's white, and each step down in it, draws back by 0 to `reach` m (past it nothing breaks, so it cannot
 * reach out), by a noise of its own over `grain` m across shore, `along` m along the crest and `life` s; none where a lip
 * came down in the last `young` s, and growing from there over `clear` m, so its white starts where it lands. Only short
 * pieces: white at least `whole` m long along the crest (gaps up to `gap` m counted in) keeps all of it, since a long
 * front drawn back at its end only lost white, a fifth of Small's.
 */
export const DRAWN_WANDER = { reach: 7, grain: 9, along: 24, life: 16, clear: 10, young: 1.5, near: 14, whole: 15, gap: 5 } as const;

/**
 * How far each column's white may wander in the row at z, 0 to 1 (`DRAWN_WANDER`): 0 where the crest of a wave whose front
 * came by less than `young` s ago (`age`, s; NaN: none lately) lies within `near` m of the row (`crest`, z, m), growing with
 * the distance from there over `clear` m. Another wave's white in the same columns, a wavelength in, wanders.
 */
export function wanderShare(age: ArrayLike<number>, crest: ArrayLike<number>, z: number, dx: number, share: Float64Array): void {
  const count = share.length;
  const { young, near, clear } = DRAWN_WANDER;
  const step = dx / clear;
  let last = 1;
  for (let k = 0; k < count; k += 1) {
    const off = z - crest[k];
    last = age[k] < young && off < near && off > -near ? 0 : Math.min(1, last + step);
    share[k] = last;
  }
  last = 1;
  for (let k = count - 1; k >= 0; k -= 1) {
    last = Math.min(share[k], last + step);
    share[k] = last;
  }
}

/** `wanderRow`'s scratch, a row's length each. */
export interface WanderScratch {
  readonly row: Float64Array;
  readonly long: Float64Array;
  readonly spare: Float64Array;
}

export function wanderScratch(count: number): WanderScratch {
  return { row: new Float64Array(count), long: new Float64Array(count), spare: new Float64Array(count) };
}

/** Each cell `from` to `to` (left out) of `into`: the least (`sign` 1) or the most (-1) of `values` over the cells `low` to `high` off it, of those same cells. */
function slide(values: Float64Array, into: Float64Array, from: number, to: number, low: number, high: number, sign: number): void {
  let at = -1;
  for (let k = from; k < to; k += 1) {
    const last = Math.min(to - 1, k + high);
    let next = last;
    if (at < k + low || at < 0) {
      at = Math.max(from, k + low);
      next = at + 1;
    }
    for (; next <= last; next += 1) if (sign * values[next] <= sign * values[at]) at = next;
    into[k] = values[at];
  }
}

/**
 * Draws the short pieces of one row's white back from their ends (`DRAWN_WANDER`): `values[start .. start + share.length)`,
 * cells `dx` apart, at across-shore position z and sea time `time`; each cell takes the least of itself and of the row as
 * far to either side as the noise there and its `share` say, but no less than what runs on through it for `whole` m.
 * Only lowers values.
 */
export function wanderRow(values: Float64Array, start: number, dx: number, z: number, time: number, share: ArrayLike<number>, scratch: WanderScratch): void {
  const count = share.length;
  const { row, long, spare } = scratch;
  let first = 0;
  while (first < count && !(values[start + first] > 0)) first += 1;
  if (first === count) return;
  let last = count - 1;
  while (!(values[start + last] > 0)) last -= 1;
  const { reach, grain, along, life, whole, gap } = DRAWN_WANDER;
  // What is long: the gaps closed (the most, then the least over `gap`), then the short pieces opened away (the least, then
  // the most over `whole`).
  const near = Math.round(gap / dx), far = Math.max(1, Math.round(whole / dx)) - 1;
  // Only the row's white and as far past its ends as any of this reads: beyond lies no white, and nothing there changes a cell in between.
  const past = Math.max(near + far, Math.ceil(reach / dx)) + 2;
  const from = Math.max(0, first - past), to = Math.min(count, last + 1 + past);
  for (let k = from; k < to; k += 1) row[k] = values[start + k];
  slide(row, spare, from, to, 0, near, -1);
  slide(spare, long, from, to, -near, 0, 1);
  slide(long, spare, from, to, 0, far, 1);
  slide(spare, long, from, to, -far, 0, -1);
  const v = z / grain;
  // The noise turns slowly along the crest: read at every fourth of its cells, linear between.
  const knot = Math.max(1, Math.round(along / 4 / dx));
  const now = Math.floor(time / life);
  const turn = time / life - now;
  const ease = turn * turn * (3 - 2 * turn);
  const noise = (k: number, side: number) => {
    const u = (k * dx) / along;
    const a = edgeNoise(u, v, side + now);
    return a + (edgeNoise(u, v, side + now + 1) - a) * ease;
  };
  const read = (at: number) => {
    const cell = Math.min(count - 2, Math.max(0, Math.floor(at)));
    return row[cell] + (row[cell + 1] - row[cell]) * Math.min(1, Math.max(0, at - cell));
  };
  // The noise at the knot worked out last, as the next stretch begins where this one ends.
  let knownAt = -1, knownLow = 0, knownHigh = 0;
  for (let k = first; k <= last; ) {
    const next = (Math.floor(k / knot) + 1) * knot;
    const off0 = next - knot;
    let asked = false, low = 0, high = 0, lowStep = 0, highStep = 0;
    for (; k < next && k <= last; k += 1) {
      const own = row[k];
      // No white, or white that runs on (or may not wander): it stays as it is, whatever the noise says.
      if (!(own > 0) || long[k] >= own || (share[k] === 0 && k < count - 1)) continue;
      if (!asked) {
        asked = true;
        low = knownAt === off0 ? knownLow : noise(off0, 104729);
        high = knownAt === off0 ? knownHigh : noise(off0, 1299709);
        knownAt = next;
        knownLow = noise(next, 104729);
        knownHigh = noise(next, 1299709);
        lowStep = (knownLow - low) / knot;
        highStep = (knownHigh - high) / knot;
      }
      const off = k - off0;
      const most = (share[k] * reach) / dx;
      const back = Math.min(read(k - most * (low + lowStep * off)), read(k + most * (high + highStep * off)));
      values[start + k] = Math.min(own, Math.max(long[k], back));
    }
  }
}

/**
 * The band's lower edge on the beach's shallow water (the straight map; shallow-foam, 2026-12-24): a piece of band ended
 * there in one column, so it lay on the wash like a rug with two straight sides across shore. Over water shallower than
 * `shallow` m at rest (not at all from `deep` m) the edge rises from a piece's end, and past any step in it, by about
 * `rise` m a metre along the crest, by a noise of its own (`uneven` of it either way, over `along` m and `life` s): the
 * piece ends in lobes, as the front of a wash on sand does. None where a lip came down in the last `young` s; from then on
 * it sets in over `fade` s, as the frayed ends do (`peelWeight`), so a long toe draws back and does not snap back.
 */
export const DRAWN_LOBES = { rise: 1.4, uneven: 0.7, along: 4, life: 5, shallow: 0.8, deep: 1.4, young: 1.5, fade: 1, jump: 4 };

/** The fields of a drawn table's entry that `lobeToes` reads: its crest line and scale, and its reach, which it cuts. */
export interface LobeFields {
  readonly stride: number;
  readonly crest: number;
  readonly length: number;
  readonly scale: number;
}

/**
 * Rounds the lower edge of the band's drawn `table` (slot-major, `nx` columns a slot, `dx` apart from `x0`) on shallow
 * water (`DRAWN_LOBES`) at sea time `time`. `depth(column, z)`: the water's depth at rest; `age`: each entry's time since
 * its front came by, s (NaN: none). An entry's reach is only ever cut, and no other field is touched.
 */
export function lobeToes(table: Float32Array, slots: number, nx: number, fields: LobeFields, x0: number, dx: number, time: number,
  depth: (column: number, z: number) => number, age?: ArrayLike<number>): void {
  const { rise, uneven, along, life, shallow, deep, young, fade, jump } = DRAWN_LOBES;
  const { stride, crest, length, scale } = fields;
  for (let slot = 0; slot < slots; slot += 1) {
    for (const way of [1, -1]) {
      // The edge and the crest line of the column just passed; none (NaN) past a piece's end.
      let edge = Number.NaN;
      let line = Number.NaN;
      for (let k = 0; k < nx; k += 1) {
        const column = way > 0 ? k : nx - 1 - k;
        const o = (slot * nx + column) * stride;
        if (!(table[o + scale] > 0)) {
          edge = line = Number.NaN;
          continue;
        }
        const from = table[o + crest];
        const toe = from + table[o + length];
        const off = from - line;
        const before = off <= jump && -off <= jump ? edge : from;
        line = from;
        edge = toe;
        const old = age ? age[slot * nx + column] : Number.NaN;
        if (!(toe > before + (1 - uneven) * rise * dx) || old < young) continue;
        const share = (1 - smoothstep(shallow, deep, depth(column, toe))) * (old === old ? smoothstep(young, young + fade, old) : 1);
        if (!(share > 0)) continue;
        const noise = 1 + uneven * (2 * edgeNoise((x0 + column * dx) / along, time / life, 15485863) - 1);
        const most = Math.max(before, from) + rise * dx * noise;
        if (!(toe > most)) continue;
        edge = toe - (toe - most) * share;
        table[o + length] = edge - from;
      }
    }
  }
}

/**
 * The lip's landing end of the runs (`DRAWN_EDGES.peel*`): which way the front advances along x, each cell's age (s
 * since its wave's front reached it; NaN: no lip there, frayed in full), and until what age its end counts as young.
 */
export interface PeelEnd {
  readonly direction: 1 | -1;
  /** Per entry of `age`, its own peel's direction where the waves peel different ways (an A-frame's arms); absent: `direction`. */
  readonly directions?: ArrayLike<number>;
  /** `frayRow`: per cell of the row, as `values[start + k]` is at `age[k]`; `frayBand`: slot-major, `nx` a slot. */
  readonly age: ArrayLike<number>;
  readonly young: number;
}

/** How far an end `age` s old is the lip's landing end: 1 while young, 0 from `peelBlend` s later, and with no lip. */
export function peelWeight(age: number, young: number): number {
  return age === age ? 1 - smoothstep(young, young + DRAWN_EDGES.peelBlend, age) : 0;
}

/** A lattice cell's value in [0, 1): an integer hash of (i, j, salt). */
function hash(i: number, j: number, salt: number): number {
  let h = Math.imul(i | 0, 0x27d4eb2d) ^ Math.imul(j | 0, 0x165667b1) ^ Math.imul(salt | 0, 0x7feb352d);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

/** Smooth value noise in [0, 1] over (a, b), lattice spacing 1. */
export function edgeNoise(a: number, b: number, salt: number): number {
  const i = Math.floor(a);
  const j = Math.floor(b);
  const u = a - i;
  const v = b - j;
  const su = u * u * (3 - 2 * u);
  const sv = v * v * (3 - 2 * v);
  const top = hash(i, j, salt) + (hash(i + 1, j, salt) - hash(i, j, salt)) * su;
  const bottom = hash(i, j + 1, salt) + (hash(i + 1, j + 1, salt) - hash(i, j + 1, salt)) * su;
  return top + (bottom - top) * sv;
}

/**
 * Frays the ends of each run of drawn white along one row (`values[start .. start + count)`, cell centres `xCenters`,
 * `dx` apart), at across-shore position z and sea time `time`. With `peel`, a run's peel-side end frays only as far as
 * the lip's fingers while its white is young (`DRAWN_EDGES.peelCut`). Only lowers values.
 */
export function frayRow(values: Float64Array, start: number, count: number, xCenters: ArrayLike<number>, dx: number, z: number,
  time: number, peel?: PeelEnd): void {
  const { endCut, endShare, endFade, endWavelength, endLife, gap, peelCut, peelFade } = DRAWN_EDGES;
  const zs = z / endWavelength;
  const ts = time / endLife;
  let ix = 0;
  while (ix < count) {
    if (!(values[start + ix] > 0)) {
      ix += 1;
      continue;
    }
    // One run, through gaps of at most `gap` m.
    let end = ix;
    let next = ix + 1;
    while (next < count && xCenters[next] - xCenters[end] <= gap + dx) {
      if (values[start + next] > 0) end = next;
      next += 1;
    }
    const x0 = xCenters[ix] - 0.5 * dx;
    const x1 = xCenters[end] + 0.5 * dx;
    const scale = Math.min(1, (endShare * (x1 - x0)) / (endCut + endFade));
    // The peel-side end, where the lip lands, frays only as far as its fingers while young.
    const youngLow = peel && (peel.directions ? peel.directions[ix] : peel.direction) < 0 ? peelWeight(peel.age[ix], peel.young) : 0;
    const youngHigh = peel && (peel.directions ? peel.directions[end] : peel.direction) > 0 ? peelWeight(peel.age[end], peel.young) : 0;
    const fadeLow = scale * (endFade + (peelFade - endFade) * youngLow);
    const fadeHigh = scale * (endFade + (peelFade - endFade) * youngHigh);
    // Each end its own noise: keyed by where it lies along shore, so neighbouring runs fray differently.
    const cutLow = scale * (endCut + (peelCut - endCut) * youngLow) * edgeNoise(zs, ts, Math.floor(x0));
    const cutHigh = scale * (endCut + (peelCut - endCut) * youngHigh) * edgeNoise(zs + 0.5, ts, Math.floor(x1) + 7919);
    for (let k = ix; k <= end; k += 1) {
      if (!(values[start + k] > 0)) continue;
      const x = xCenters[k];
      const share = smoothstep(cutLow, cutLow + fadeLow, x - x0) * smoothstep(cutHigh, cutHigh + fadeHigh, x1 - x);
      values[start + k] *= share;
    }
    ix = end + 1;
  }
}

/**
 * Frays each column's runs of drawn white at their shoreward end (the toe): `values` is row-major, `nx` columns, rows at
 * `zCenters`; x along shore at `xCenters`. Only the `count` rows listed in `rows` (ascending) hold any white: a run is
 * a stretch of consecutive listed rows. Only lowers values.
 */
export function frayToes(values: Float64Array, nx: number, rows: ArrayLike<number>, count: number, xCenters: ArrayLike<number>,
  zCenters: ArrayLike<number>, time: number): void {
  const { toeShare, toeFade, toeWavelength, toeLife } = DRAWN_EDGES;
  const ts = time / toeLife;
  for (let ix = 0; ix < nx; ix += 1) {
    const noise = toeShare * edgeNoise(xCenters[ix] / toeWavelength, ts, 104729);
    let k = 0;
    while (k < count) {
      if (!(values[rows[k] * nx + ix] > 0)) {
        k += 1;
        continue;
      }
      let end = k;
      while (end + 1 < count && rows[end + 1] === rows[end] + 1 && values[rows[end + 1] * nx + ix] > 0) end += 1;
      if (end > k) {
        // The run's depth to its cells' edges: a toe cut by nothing leaves its last row whole.
        const spacing = (zCenters[rows[end]] - zCenters[rows[k]]) / (end - k);
        const toe = zCenters[rows[end]] + 0.5 * spacing;
        const depth = toe - zCenters[rows[k]] + 0.5 * spacing;
        const edge = toe - noise * depth;
        const fade = toeFade * depth;
        for (let j = k; j <= end; j += 1) values[rows[j] * nx + ix] *= 1 - smoothstep(edge - fade, edge, zCenters[rows[j]]);
      }
      k = end + 1;
    }
  }
}

/**
 * The roller band's drawn table (`ROLLER_FIELD`, slot-major, `stride` floats a column): each slot's run of columns with
 * a band fades in over 1 to `bandFade` columns from either end, by a noise keyed on where the end lies and the time.
 * With `peel`, its peel-side end fades over at most `peelBandFade` column while young, where the lip lands.
 */
export function frayBand(table: Float32Array, slots: number, nx: number, stride: number, scaleField: number, time: number,
  peel?: PeelEnd): void {
  const { bandFade, endLife, peelBandFade } = DRAWN_EDGES;
  const ts = time / endLife;
  for (let slot = 0; slot < slots; slot += 1) {
    const at = (column: number) => (slot * nx + column) * stride + scaleField;
    let column = 0;
    while (column < nx) {
      if (!(table[at(column)] > 0)) {
        column += 1;
        continue;
      }
      let end = column;
      while (end + 1 < nx && table[at(end + 1)] > 0) end += 1;
      const length = end - column + 1;
      const most = Math.max(1, Math.floor(length / 3));
      const noiseLow = edgeNoise(column / 7, ts, slot + 31);
      const noiseHigh = edgeNoise(end / 7, ts, slot + 61);
      // Where the lip lands, while young: over half a column to `peelBandFade`.
      const lowAt = slot * nx + column;
      const highAt = slot * nx + end;
      const youngLow = peel && (peel.directions ? peel.directions[lowAt] : peel.direction) < 0 ? peelWeight(peel.age[lowAt], peel.young) : 0;
      const youngHigh = peel && (peel.directions ? peel.directions[highAt] : peel.direction) > 0 ? peelWeight(peel.age[highAt], peel.young) : 0;
      const full = (noise: number) => 1 + (bandFade - 1) * noise;
      const light = (noise: number) => peelBandFade * (0.5 + 0.5 * noise);
      const low = Math.min(most, full(noiseLow) + (light(noiseLow) - full(noiseLow)) * youngLow);
      const high = Math.min(most, full(noiseHigh) + (light(noiseHigh) - full(noiseHigh)) * youngHigh);
      for (let k = column; k <= end; k += 1) {
        const share = Math.min(1, (k - column + 0.5) / low, (end - k + 0.5) / high);
        table[at(k)] *= share * share * (3 - 2 * share);
      }
      column = end + 1;
    }
  }
}
