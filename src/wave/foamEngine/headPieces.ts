/**
 * Where the Canyon foam engine's rolling heads lie (`?foamEngine=on`, part 2: docs/research/foam-engine/README.md).
 *
 * A head is one unbroken sheet along its crest, laid in pieces `width` m each that meet edge to edge on the same numbers.
 * A piece takes its place, its foot and its size from the tracks of the columns it spans (`FoamSections.write`), so it bends
 * with the crest and is as thick as the energy still in the foam there. Which stretch of the form it shows, how far it is
 * into its turn, how tall and how long it stands beside its neighbours are smooth, seeded curves along the beach
 * (`FoamHeadMesh`), so no two metres match and lobes differ in width and merge; the turn itself is the distance the crest has run.
 *
 * Reads only, and keeps nothing: the same sections give the same pieces, however often they are drawn.
 */
import { FOAM_SECTION_FIELD as F, FOAM_SECTION_STRIDE, FOAM_STAGE, variantOf } from './foamSections';

const RHO = 1025;
const G = 9.81;

export const FOAM_HEAD = {
  /** A piece's width in columns, the same as the columns between two. */
  width: 2,
  every: 2,
  /** Points a piece's outline is given at along the crest, a column apart: its three and one more at each side, for its bend. */
  controls: 5,
  /** A neighbour column's crest further off than this, m a metre, is another crest: the head ends there. */
  bend: 1.7,
  /**
   * The head's height from the energy in its foam (J/m): foam this light (kg/m³ of water in it, a share of water's), a
   * section `fill` × height × length, the length growing with the height (`length` heights). The fast store counts `burst`
   * times (P): a landing swells before the wave has fed it. At most `most` wave heights, and in the landing's first second
   * at most `splash` (plan Q16).
   */
  light: 0.45,
  fill: 0.3,
  length: 3.4,
  burst: 2.5,
  most: 1,
  splash: 1.3,
  /** A landing swells to its full height over this long, s, fastest at first: it starts in the landing's own step (P). */
  swell: 0.25,
  /**
   * On a wave this low, m, near the sand, a head is a flat patch: it stands less and less from the second down to the first,
   * and the water's own foam is left to it (P).
   */
  shore: [0.36, 0.68],
  /** The burst a landing on the test piece has, J/m: what the spray and the thin foam ahead count as 1, at most 2. */
  hard: 1400,
  /** Under this height, m, a head is drawn as nothing: the surface's own foam is all there is of it. */
  least: 0.12,
} as const;

/** Floats a piece: 5 controls of (crest z, foot ahead m, height m, burst 0…2), then (x, width m, 0, 0), (seed, since s, pace m/s, collapse 0…1); then what each of the grain's two copies is fixed to, at the three middle controls: (crest z, foot, height, lives so far). */
export const HEAD_PIECE_STRIDE = 52;

/** A head's height, m, for the energy in its foam, J/m, on a wave `height` m high, `since` s after its landing. */
export function headHeight(slow: number, fast: number, height: number, since = Infinity): number {
  const energy = slow + FOAM_HEAD.burst * fast;
  if (!(energy > 0) || !(height > 0)) return 0;
  const area = energy / (FOAM_HEAD.light * RHO * G * height);
  const top = FOAM_HEAD.most + (FOAM_HEAD.splash - FOAM_HEAD.most) * smooth(2 * (1 - since));
  return Math.min(top * height, Math.sqrt(area / (FOAM_HEAD.fill * FOAM_HEAD.length)));
}

/** How much of a head stands on a wave `height` m high, 0 … 1 (`shore`). */
export function shoreShare(height: number): number {
  const [none, whole] = FOAM_HEAD.shore;
  return smooth((height - none) / (whole - none));
}

/** The head's height at a written track: none before its landing. */
function heightOf(s: Float32Array, o: number): number {
  const stage = s[o + F.stage];
  if (stage === FOAM_STAGE.none || stage === FOAM_STAGE.formation || stage === FOAM_STAGE.lace || !(s[o + F.since] >= 0)) return 0;
  return heightFrom(s[o + F.height], s[o + F.body], s[o + F.fast], s[o + F.since]);
}
function heightFrom(wave: number, slow: number, fast: number, since: number): number {
  return since >= 0 ? shoreShare(wave) * headHeight(slow, fast, Math.max(0.5, wave), since) * Math.min(1, Math.sqrt((since + 1 / 60) / FOAM_HEAD.swell)) : 0;
}

/** The written sections by column: `first[c]` … `first[c + 1]` are the rows of world column c + `from`. */
export class SectionRows {
  first = new Int32Array(2);
  from = 0;
  columns = 0;
  constructor(readonly sections: Float32Array, readonly count: number, readonly dx: number) {
    if (count === 0) return;
    this.from = Math.floor(sections[F.x] / dx);
    this.columns = Math.floor(sections[(count - 1) * FOAM_SECTION_STRIDE + F.x] / dx) - this.from + 1;
    this.first = new Int32Array(this.columns + 1).fill(count);
    for (let n = count - 1; n >= 0; n -= 1) this.first[Math.floor(sections[n * FOAM_SECTION_STRIDE + F.x] / dx) - this.from] = n;
    for (let c = this.columns - 1; c >= 0; c -= 1) this.first[c] = Math.min(this.first[c], this.first[c + 1]);
  }

  /** The row in world column `column` whose crest is nearest z within `reach`, or −1. */
  near(column: number, z: number, reach: number): number {
    const c = column - this.from;
    if (c < 0 || c >= this.columns) return -1;
    let best = reach;
    let row = -1;
    for (let n = this.first[c]; n < this.first[c + 1]; n += 1) {
      const o = n * FOAM_SECTION_STRIDE;
      if (this.sections[o + F.stage] === FOAM_STAGE.lace) continue;
      const off = Math.abs(this.sections[o + F.z] - z);
      if (off < best) { best = off; row = n; }
    }
    return row;
  }
}

const REACH = (FOAM_HEAD.controls - 1) / 2 + 1;
/** The columns a piece reads: its own and three to each side (their crest, foot, height, burst), at most 1 m apart. */
const SPAN = 2 * REACH + 1;

/** Lay the pieces for `rows` into `out`; returns how many. `keep(x, z)` false leaves one out (too far to draw). */
export function layHeadPieces(rows: SectionRows, out: Float32Array, keep?: (x: number, z: number) => boolean): number {
  const { sections: s, dx } = rows;
  const most = Math.floor(out.length / HEAD_PIECE_STRIDE);
  const line = new Float64Array(SPAN * 4);
  const kept = [new Float64Array(SPAN * 3), new Float64Array(SPAN * 3)];
  let n = 0;
  /** One piece round world column `middle`, read outward from `row`, `off` columns away from it. */
  const piece = (row: number, middle: number, off: number) => {
    const o = row * FOAM_SECTION_STRIDE;
    const x = s[o + F.x] - off * dx;
    if (n >= most || (keep && !keep(x, s[o + F.z]))) return;
    let tallest = 0;
    // Where the crest ends the outline runs on with nothing on it.
    const put = (at: number, r: number, from: number) => {
      const q = r * FOAM_SECTION_STRIDE;
      const k = at * 4;
      line[k] = r >= 0 ? s[q + F.z] : line[from * 4];
      line[k + 1] = r >= 0 ? Math.max(1, s[q + F.foot]) : line[from * 4 + 1];
      line[k + 2] = r >= 0 ? heightOf(s, q) : 0;
      line[k + 3] = r >= 0 ? Math.min(2, (s[q + F.burst] / FOAM_HEAD.hard) * Math.exp(-Math.max(0, s[q + F.since]) / 0.8)) : 0;
      tallest = Math.max(tallest, line[k + 2]);
      kept.forEach((held, copy) => {
        const h = q + (copy ? F.held1 : F.held0);
        held[at * 3] = r >= 0 ? s[h] : held[from * 3];
        held[at * 3 + 1] = r >= 0 ? Math.max(1, s[h + 1]) : held[from * 3 + 1];
        held[at * 3 + 2] = r >= 0 && line[k + 2] > 0 ? heightFrom(s[h + 2], s[h + 3], s[h + 4], s[h + 5]) : 0;
      });
    };
    put(REACH + off, row, REACH + off);
    for (const side of [-1, 1]) {
      let last = row;
      for (let d = off + side; Math.abs(d) <= REACH; d += side) {
        const next = last < 0 ? -1 : rows.near(middle + d, s[last * FOAM_SECTION_STRIDE + F.z], FOAM_HEAD.bend * dx);
        put(REACH + d, next, REACH + d - side);
        last = next;
      }
    }
    if (tallest < FOAM_HEAD.least) return;
    const p = n * HEAD_PIECE_STRIDE;
    for (let c = 0; c < FOAM_HEAD.controls; c += 1) {
      // Smoothed over its neighbours, so the outline has no corner at a column (and the head's end tapers).
      for (let q = 0; q < 4; q += 1) out[p + 4 * c + q] = 0.25 * line[c * 4 + q] + 0.5 * line[(c + 1) * 4 + q] + 0.25 * line[(c + 2) * 4 + q];
    }
    kept.forEach((held, copy) => {
      for (let c = 0; c < 3; c += 1) {
        const a = p + 28 + 4 * (3 * copy + c);
        for (let q = 0; q < 3; q += 1) out[a + q] = 0.25 * held[(c + 1) * 3 + q] + 0.5 * held[(c + 2) * 3 + q] + 0.25 * held[(c + 3) * 3 + q];
        out[a + 3] = s[o + F.lives] + 0.5 * copy;
      }
    });
    out[p + 20] = x;
    out[p + 21] = FOAM_HEAD.width * dx;
    out[p + 22] = 0;
    out[p + 23] = 0;
    out[p + 24] = variantOf(middle * 31 + (s[o + F.variant] | 0), middle) / 65536;
    out[p + 25] = s[o + F.since];
    out[p + 26] = s[o + F.speed];
    out[p + 27] = s[o + F.stage] === FOAM_STAGE.collapse ? 1 : 0;
    n += 1;
  };
  const { every } = FOAM_HEAD;
  for (let row = 0; row < rows.count && n < most; row += 1) {
    const o = row * FOAM_SECTION_STRIDE;
    if (s[o + F.stage] === FOAM_STAGE.lace) continue;
    const column = Math.floor(s[o + F.x] / dx);
    const z = s[o + F.z];
    const at = ((column % every) + every) % every;
    if (at === 0) piece(row, column, 0);
    // The crest stops here: one piece more on that side carries the head down to nothing.
    for (const side of [-1, 1]) {
      const next = at === 0 ? every : 1;
      let ends = rows.near(column + side, z, FOAM_HEAD.bend * dx) < 0;
      // Two crests' ends that meet over one missing column share its piece: the lower side lays it.
      if (ends && at !== 0 && side < 0 && rows.near(column - 2, z, FOAM_HEAD.bend * dx * 2) >= 0) ends = false;
      if (ends) piece(row, column + side * next, -side * next);
    }
  }
  return n;
}

/**
 * The surface's own white held back under and ahead of the live heads (`docs/research/foam-engine`, "The water's own white"):
 * how much of it stays, 1 where there is no head, for a crest at 0, a foot `foot` ahead and a point `ahead` m from the crest.
 * Under the head and behind it all of it stays (the first is hidden, or shows as broken water under the lip; the second is
 * the wake); it goes over the last metre before the nearest the foot stands. The old band is cut to `band` of the head's foot.
 */
/** Held back whole from the nearest the drawn foot stands (`from`, share of the foot) to `clear` m ahead of the foot, and out to `ahead` m past that: where the old foam runs on ahead of the head it shows as a pale veil with the lace's round holes in it. */
export const FOAM_TONE = { from: 0.74, clear: 2.2, ahead: 2.6, full: 0.45, front: 0.97, band: 0.72 } as const;
const smooth = (t: number) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };
/** How far a head's height has taken over the surface's own white, 0 … 1. */
export function headTakes(height: number): number {
  return smooth(height / FOAM_TONE.full);
}
export function toneAt(ahead: number, foot: number, height: number): number {
  if (ahead <= 0) return 1;
  return 1 - headTakes(height) * FOAM_TONE.front * smooth((ahead - FOAM_TONE.from * foot + 0.9) / 0.9) * smooth(1 - (ahead - foot - FOAM_TONE.clear) / FOAM_TONE.ahead);
}

export { heightOf as writtenHeadHeight };
