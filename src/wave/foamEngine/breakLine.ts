/**
 * The foam engine's only door: the places on a breaking line, one row for each metre or so of crest, with every new state of
 * the sea (docs/superpowers/handoffs/2026-12-23-foam-engine-part-5-live-particles.md, 3.1). Behind it (`FoamBirths`) nothing
 * knows which wave it is. `BreakLine` fills it on the Canyon from the sections the sea already hands the page
 * (`FoamSections.write`); another wave fills the same rows from what it has.
 *
 * The powers are means over the time since the last state read, taken from what each section has lost so far, so a page that
 * misses a state misses no energy.
 */
import { GRAVITY } from '../dispersion';
import { SEA_WATER_DENSITY } from './breakingPower';
import { FOAM_SECTION_FIELD as S, FOAM_SECTION_STRIDE, FOAM_STAGE } from './foamSections';

export const BREAK_LINE_STRIDE = 17;
export const BREAK_LINE_FIELD = {
  /** The section's number: a new break is a new number. */
  id: 0,
  /** Its crest, m, and the way it runs, flat, a unit vector. */
  x: 1, z: 2, normalX: 3, normalZ: 4,
  /** Its pace that way, m/s. */
  pace: 5,
  /** Its crest over the water ahead, and the depth of that water as it stands, m. */
  height: 6, depth: 7,
  /** What its broken front loses, and what its falling lip gives up, W a metre. */
  rolling: 8, landing: 9,
  /** Where the lip lands ahead of the crest, m, and how fast it comes down and goes forward over the ground, m/s. */
  ahead: 10, down: 11, forward: 12,
  /** The lip's water coming down, m³/s a metre: 2.5 × landing power ÷ (ρ × speed²), for what it gives up is not all it carries. */
  lip: 13,
  /** Seconds since its first landing (negative: still to come). */
  since: 14,
  /** Water leaving the crest in a throw now, m³/s a metre. */
  thrown: 15,
  /** The metres of crest this row's powers stand for. */
  width: 16,
} as const;

/** The rows of the breaking line at one moment of the sea. */
export interface BreakingLine {
  readonly rows: Float32Array;
  readonly count: number;
  /** The moment, sea time, s. */
  readonly time: number;
}

/** A few numbers kept for each section by its number, from one state to the next; a section not `at` again is given back by `sweep`. */
export class KeptByNumber {
  readonly values: Float64Array;
  private readonly slots = new Map<number, number>();
  private readonly free: number[] = [];
  private readonly seen: Uint8Array;

  constructor(readonly width: number, capacity: number) {
    this.values = new Float64Array(width * capacity);
    this.seen = new Uint8Array(capacity);
    for (let slot = capacity - 1; slot >= 0; slot -= 1) this.free.push(slot);
  }

  get size(): number { return this.slots.size; }

  has(id: number): boolean { return this.slots.has(id); }

  /** Where section `id`'s numbers start in `values`, zeros for a new one; −1 when all places are taken. */
  at(id: number): number {
    let slot = this.slots.get(id);
    if (slot === undefined) {
      slot = this.free.pop();
      if (slot === undefined) return -1;
      this.slots.set(id, slot);
      this.values.fill(0, slot * this.width, (slot + 1) * this.width);
    }
    this.seen[slot] = 1;
    return slot * this.width;
  }

  /** Give up every section not asked for since the last sweep, after `last` has seen it. */
  sweep(last?: (id: number, at: number) => void): void {
    for (const [id, slot] of this.slots) {
      if (this.seen[slot]) { this.seen[slot] = 0; continue; }
      last?.(id, slot * this.width);
      this.slots.delete(id);
      this.free.push(slot);
    }
  }

  /** Each kept section's numbers, in the order they came. */
  each(on: (at: number) => void): void {
    for (const slot of this.slots.values()) on(slot * this.width);
  }

  clear(): void {
    for (const slot of this.slots.values()) { this.seen[slot] = 0; this.free.push(slot); }
    this.slots.clear();
  }
}

/** A gap this long between two states is no slow page but another sea or a page left alone: its foam is not made up for, s. */
const LONGEST_GAP = 0.5;

/** The breaking line at the Canyon. */
export class BreakLine implements BreakingLine {
  readonly rows: Float32Array;
  count = 0;
  time = Number.NEGATIVE_INFINITY;
  private readonly kept: KeptByNumber;

  /** `spacing`: the metres of beach a section stands for (the solver's column). */
  constructor(readonly capacity: number, private readonly spacing: number) {
    this.rows = new Float32Array(capacity * BREAK_LINE_STRIDE);
    this.kept = new KeptByNumber(2, 2 * capacity);
  }

  /** Read the sea's `count` sections at sea time `time`; a moment read before changes nothing. */
  read(sections: Float32Array, count: number, time: number): number {
    const gap = time - this.time;
    if (gap === 0) return this.count;
    const fresh = !(gap > 0 && gap <= LONGEST_GAP);
    if (fresh) this.kept.clear();
    const { rows, kept } = this;
    const F = BREAK_LINE_FIELD;
    let n = 0;
    for (let row = 0; row < count && n < this.capacity; row += 1) {
      const s = row * FOAM_SECTION_STRIDE;
      const id = sections[s + S.id];
      const old = kept.has(id);
      const k = kept.at(id);
      const rolled = sections[s + S.rolled];
      const fallen = sections[s + S.fallen];
      let rolling = 0;
      let landing = 0;
      // One that formed since the last state has lost all it lost since then; one met half way has no past to count.
      if (k >= 0 && (old || (!fresh && sections[s + S.age] <= gap + 1e-3))) {
        rolling = Math.max(0, rolled - kept.values[k]) / gap;
        landing = Math.max(0, fallen - kept.values[k + 1]) / gap;
      }
      if (k >= 0) {
        kept.values[k] = rolled;
        kept.values[k + 1] = fallen;
      }
      if (sections[s + S.stage] >= FOAM_STAGE.collapse && !(rolling > 0 || landing > 0)) continue;
      const o = n * BREAK_LINE_STRIDE;
      const pace = sections[s + S.speed];
      const height = Math.max(0, sections[s + S.height]);
      const down = Math.sqrt(2 * GRAVITY * height);
      rows[o + F.id] = id;
      rows[o + F.x] = sections[s + S.x];
      rows[o + F.z] = sections[s + S.z];
      rows[o + F.normalX] = sections[s + S.normalX];
      rows[o + F.normalZ] = sections[s + S.normalZ];
      rows[o + F.pace] = pace;
      rows[o + F.height] = height;
      rows[o + F.depth] = Math.max(0, sections[s + S.ahead]);
      rows[o + F.rolling] = rolling;
      rows[o + F.landing] = landing;
      rows[o + F.ahead] = sections[s + S.landing];
      rows[o + F.down] = down;
      rows[o + F.forward] = pace;
      rows[o + F.lip] = landing > 0 ? (2.5 * landing) / (SEA_WATER_DENSITY * Math.max(1, down * down + pace * pace)) : 0;
      rows[o + F.since] = sections[s + S.landed];
      rows[o + F.thrown] = 0;
      rows[o + F.width] = this.spacing;
      n += 1;
    }
    kept.sweep();
    this.count = n;
    this.time = time;
    return n;
  }
}
