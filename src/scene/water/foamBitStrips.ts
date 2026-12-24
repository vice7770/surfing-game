/**
 * Which of the baked particles show, and where along a crest their strips stand (`?foamBits=blender`:
 * docs/superpowers/handoffs/2026-12-23-canyon-foam-from-blender.md; drawn by `FoamBitsMesh`).
 *
 * The particles were thrown off a simulated roller that loses `power` W a metre of crest. A crest that loses half of that shows
 * half of them. **One rule holds for rolling and for a landing:** the power the fast store empties with, which is what the wave
 * has lost over the last half second, and at a landing what its lip held, let go. (The power of a single step jumps, and is
 * nothing in a step where the breaking cell isn't found.)
 *
 * The slab of particles is cut across into strips of half a metre. The head stretches the slab along the beach and lets it
 * drift (`FoamHeadMesh`), so a strip belongs to whichever piece its middle stands on now and is drawn by that piece's
 * numbers: the pieces meet on the same numbers, so nothing shows when it passes from one to the next.
 *
 * Reads only, and keeps nothing.
 */
import { FOAM_SECTION_FIELD as F, FOAM_SECTION_STRIDE, FOAM_SECTIONS } from '../../wave/foamEngine/foamSections';
import { FOAM_HEAD, HEAD_PIECE_STRIDE, type SectionRows } from '../../wave/foamEngine/headPieces';
import { FOAM_HEAD_LOOK } from '../FoamHeadMesh';

export interface BitSlab {
  /** The slab's width, m, and the body's columns across it; its strips, a strip's slots, and what the simulated roller lost, W a metre of crest. */
  wide: number;
  columns: number;
  bins: number;
  slots: number;
  power: number;
}

/** Over so many slots the last of them grow in and out (P), and over so many s a landing's (P). */
const FADE = 16;
const GROWS = 0.25;

/** The power that shows at a track, W a metre: its fast store by the time it empties in; nothing before its landing. */
export function bitPower(fast: number, since: number): number {
  return since >= 0 ? (Math.max(0, fast) / FOAM_SECTIONS.fast) * Math.min(1, since / GROWS) : 0;
}

/** The share of the baked particles that show for `power` W a metre, of a roller that lost `full`. */
export function bitShare(power: number, full: number): number {
  return Math.min(1, Math.max(0, power) / full);
}

/** How much of its size slot `slot` has when `n` of a strip's slots show, 0 … 1; over all slots it comes to `n`. */
export function slotShows(n: number, slot: number): number {
  const fade = Math.min(FADE, 2 * n);
  return fade > 0 ? Math.min(1, Math.max(0, (n + 0.5 * fade - slot - 0.5) / fade)) : 0;
}
/** The same in the shader, for a float `n` and `slot`. */
export const SLOT_SHOWS_GLSL = /* glsl */ `
float fbShows( float n, float slot ) {
  float fade = min( ${FADE}.0, 2.0 * n );
  return fade > 0.0 ? clamp( ( n + 0.5 * fade - slot - 0.5 ) / fade, 0.0, 1.0 ) : 0.0;
}
`;
/** The slots of a strip that are drawn at all when `n` of them show. */
export function slotsDrawn(n: number, slots: number): number {
  return Math.min(slots, Math.ceil(n + 0.5 * Math.min(FADE, 2 * n) - 0.5));
}

/** `fhHash` and `fhSmooth` of `FoamHeadMesh`, in the card's own 32 bits: the strips stand where the head draws them. */
const F32 = Math.fround;
const fract = (v: number) => F32(v - Math.floor(v));
function hash(x: number, y: number): number {
  let a = fract(F32(x * F32(0.1031)));
  let b = fract(F32(y * F32(0.103)));
  let c = fract(F32(x * F32(0.0973)));
  const d = F32(F32(F32(a * F32(b + F32(33.33))) + F32(b * F32(c + F32(33.33)))) + F32(c * F32(a + F32(33.33))));
  a = F32(a + d);
  b = F32(b + d);
  c = F32(c + d);
  return fract(F32(F32(a + b) * c));
}
export function headSmooth(x: number, y: number): number {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const ease = (t: number) => t * t * (3 - 2 * t);
  const s = ease(x - i);
  const t = ease(y - j);
  return (hash(i, j) * (1 - s) + hash(i + 1, j) * s) * (1 - t) + (hash(i, j + 1) * (1 - s) + hash(i + 1, j + 1) * s) * t;
}

/** Which place of the slab, m, unwrapped, the head draws at x on a crest at z: `fhU` of its vertex program. */
export function slabPlace(x: number, z: number, time: number, slab: Pick<BitSlab, 'wide' | 'columns'>): number {
  const { widths, drift } = FOAM_HEAD_LOOK;
  // The head shows its column c where `fhU` is c, and that column was baked in the middle of its own width.
  return x + widths[0] * headSmooth(x / widths[1], 3.5) + drift * (time - z / 6.35) + (0.5 * slab.wide) / slab.columns;
}

/**
 * Floats a strip: its piece's five controls (crest z, foot, height, burst), then (the piece's x and width, seconds since the
 * landing, pace), then (the strip's start on the slab, m unwrapped; about where across the piece its middle stands, 0 … 1;
 * how many of its slots show; which of the slab's strips it is).
 */
export const BIT_STRIP_STRIDE = 28;

const REACH = (FOAM_HEAD.controls - 1) / 2 + 1;
const line = new Float64Array(2 * REACH + 1);

/** Lay the strips that stand on the `count` head pieces in `pieces` into `out`; returns how many. */
export function layBitStrips(rows: SectionRows, pieces: Float32Array, count: number, slab: BitSlab, time: number, out: Float32Array, strength = 1): number {
  const { sections: s, dx } = rows;
  const most = Math.floor(out.length / BIT_STRIP_STRIDE);
  const step = slab.wide / slab.bins;
  let n = 0;
  for (let piece = 0; piece < count; piece += 1) {
    const p = piece * HEAD_PIECE_STRIDE;
    const x = pieces[p + 20];
    const wide = pieces[p + 21];
    // The power in its own columns and three to each side, smoothed over neighbours as the piece's outline is.
    const middle = Math.floor(x / dx);
    const bend = FOAM_HEAD.bend * dx;
    const put = (d: number, z: number): number => {
      const row = rows.near(middle + d, z, bend);
      const o = row * FOAM_SECTION_STRIDE;
      line[REACH + d] = row < 0 ? 0 : bitPower(s[o + F.fast], s[o + F.since]);
      return row < 0 ? z : s[o + F.z];
    };
    const z = put(0, pieces[p + 8]);
    for (const side of [-1, 1]) for (let d = side, at = z; Math.abs(d) <= REACH; d += side) at = put(d, at);
    const powerAt = (c: number) => 0.25 * line[c] + 0.5 * line[c + 1] + 0.25 * line[c + 2];
    // The slab's places at its two edges, which are its neighbours' too.
    const from = slabPlace(x - 0.5 * wide, pieces[p + 4], time, slab);
    const to = slabPlace(x + 0.5 * wide, pieces[p + 12], time, slab);
    for (let k = Math.ceil(from / step - 0.5); (k + 0.5) * step < to && n < most; k += 1) {
      // Where its middle stands: the edges' straight line, then two steps along the slab's own.
      const goal = (k + 0.5) * step;
      let across = (goal - from) / (to - from);
      for (let turn = 0; turn < 4; turn += 1) {
        const c = across < 0.5 ? 1 : 2;
        const t = 2 * across + 1 - c;
        const crest = pieces[p + 4 * c] * (1 - t) + pieces[p + 4 * c + 4] * t;
        across = Math.min(1, Math.max(0, across + (goal - slabPlace(x + (across - 0.5) * wide, crest, time, slab)) / wide));
      }
      const g = 1 + 2 * across;
      const c = Math.min(2, Math.floor(g));
      const o = n * BIT_STRIP_STRIDE;
      for (let q = 0; q < 20; q += 1) out[o + q] = pieces[p + q];
      out[o + 20] = x;
      out[o + 21] = wide;
      out[o + 22] = pieces[p + 25];
      out[o + 23] = pieces[p + 26];
      out[o + 24] = k * step;
      out[o + 25] = across;
      out[o + 26] = slab.slots * bitShare(strength * (powerAt(c) + (g - c) * (powerAt(c + 1) - powerAt(c))), slab.power);
      out[o + 27] = ((k % slab.bins) + slab.bins) % slab.bins;
      n += 1;
    }
  }
  return n;
}
