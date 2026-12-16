/**
 * The foam layer held steady between two steps (`?foamLayer=steady`, `RollerOptions.steady`; docs/research/foam-steps-2026-12-16).
 *
 * The roller's table lays each wave number's lenses along the crest in runs of their own, thinned at both ends
 * (`alongCrest`). But the front starts a new wave wherever a crest breaks again, so one crest carries up to four numbers,
 * each in short pieces: at every piece's end the layer is thinned on a crest that is broken from side to side, and when a
 * piece gains or loses a column, or finds no seat, the layer's thickness changes at once over the five metres beside it.
 *
 * So here the layer is laid along the crest itself, whatever its wave numbers, and it is kept from step to step:
 * - **one crest**: the lenses of a column whose crests lie within `mergeReach` are one layer, the fullest one's, down to
 *   the farthest toe;
 * - **its runs**: gaps under `gap` closed and runs under `gap` left out, as `alongCrest` does;
 * - **its pace**: each column's layer is carried with its crest, and its scale, its thickness, its length and its speed go
 *   over to the lenses' at the pace a run's end passes by: at most `shoulderSlope` a metre times the break's own speed
 *   along the shore. So a layer fades in and out where it now starts and stops;
 * - **its shoulders**: the scale changes by at most `shoulderSlope` a metre along the crest, from 0 outside the run.
 *
 * It reads the lenses and writes only the table. Its arithmetic is the roller's (R3 §3.4): + − × ÷, floor, min and max.
 */
import { ROLLER_FIELD, ROLLER_SLOTS, ROLLER_STRIDE } from './rollerTable';
import type { RollerOptions } from './SpillingRoller';

export const STEADY_FOAM = {
  /** Lenses of a column whose crests lie within this are one crest's, m (the drawn band's: one crest's numbers sit within 0.5 m, the next crest a wavelength off). */
  mergeReach: 1.5,
  /** The break runs along the shore at most this many times the breakers' own speed: 1 / sin 55°, the front's visible peel. */
  peel: 1.22,
} as const;

/** Layers a column can hold: its crests', and those fading beside them. */
const PER = 2 * ROLLER_SLOTS;
const { crest: CREST, length: LENGTH, scale: SCALE, thickness: THICKNESS, flowX: FLOW_X, flowZ: FLOW_Z, troughDepth: TROUGH, roughness: ROUGH } = ROLLER_FIELD;
/** After a table entry's values: how fast its crest moves across shore in its column, m/s. */
const PACE = ROLLER_STRIDE;
const STRIDE = ROLLER_STRIDE + 1;

/** One set of layers: up to PER a column. `scale` is each column's own, before the shoulders. */
interface Layers {
  count: Int32Array;
  entry: Float64Array;
  wave: Int32Array;
  /** The layer's neighbour one column on and one back on the same crest (its index), or −1. */
  next: Int32Array;
  back: Int32Array;
}

const layers = (nx: number): Layers => ({
  count: new Int32Array(nx), entry: new Float64Array(nx * PER * STRIDE), wave: new Int32Array(nx * PER),
  next: new Int32Array(nx * PER), back: new Int32Array(nx * PER),
});

/** `value` moved toward `target` by at most `most`. */
const toward = (value: number, target: number, most: number): number => Math.max(value - most, Math.min(value + most, target));

export class SteadyFoam {
  /** The lenses' crests this step, and the layers kept from the last step and made this one. */
  private asked: Layers;
  private kept: Layers;
  private made: Layers;
  private started = false;
  private readonly slotEnd = new Int32Array(ROLLER_SLOTS);
  /** Runs no slot was left for at the last step (none expected: four crests in a column). */
  crowded = 0;

  constructor(private readonly nx: number, private readonly dx: number, private readonly options: Pick<RollerOptions, 'gap' | 'shoulderSlope' | 'crestJump' | 'trackWindow'>) {
    this.asked = layers(nx);
    this.kept = layers(nx);
    this.made = layers(nx);
  }

  /** Forget the layer: the next step takes the lenses as they are. */
  reset(): void {
    this.started = false;
    this.kept.count.fill(0);
  }

  /** Start a step: no lens yet. */
  clear(): void {
    this.asked.count.fill(0);
  }

  /** One lens of wave `wave` in `column`: its table entry's values, and its crest's speed across shore in the column, m/s. */
  add(column: number, wave: number, crest: number, length: number, scale: number, thickness: number, flowX: number, flowZ: number, trough: number, rough: number, pace: number): void {
    const { count, entry, wave: waves } = this.asked;
    const from = column * PER;
    let at = -1;
    for (let k = from; k < from + count[column] && at < 0; k += 1) {
      const apart = entry[k * STRIDE + CREST] - crest;
      if (apart <= STEADY_FOAM.mergeReach && -apart <= STEADY_FOAM.mergeReach) at = k;
    }
    const toe = crest + length;
    if (at >= 0) {
      const o = at * STRIDE;
      const held = entry[o + SCALE] * entry[o + THICKNESS];
      const here = scale * thickness;
      if (!(here > held || (here === held && wave < waves[at]))) {
        entry[o + LENGTH] = Math.max(entry[o + LENGTH], toe - entry[o + CREST]);
        return;
      }
      length = Math.max(length, entry[o + CREST] + entry[o + LENGTH] - crest);
    } else {
      if (count[column] >= PER) return;
      at = from + count[column];
      count[column] += 1;
    }
    const o = at * STRIDE;
    entry[o + CREST] = crest;
    entry[o + LENGTH] = length;
    entry[o + SCALE] = scale;
    entry[o + THICKNESS] = thickness;
    entry[o + FLOW_X] = flowX;
    entry[o + FLOW_Z] = flowZ;
    entry[o + TROUGH] = trough;
    entry[o + ROUGH] = rough;
    entry[o + PACE] = pace;
    waves[at] = wave;
  }

  /**
   * The step's table from the lenses added, `step` s after the last: `celerity` is the breakers' own speed, m/s. Writes all
   * of `table` (`ROLLER_FIELD`, slot-major) and `tableWaves` (the number of the wave whose lens an entry is; −1: empty).
   */
  write(step: number, celerity: number, table: Float64Array, tableWaves: Int32Array): void {
    this.join(this.asked);
    this.closeGaps();
    this.keep(step, celerity);
    this.join(this.kept);
    this.shoulders();
    this.seat(table, tableWaves);
  }

  /** Each layer's neighbours along its crest: in two columns side by side, the nearest crests first, at most crestJump apart. */
  private join(set: Layers): void {
    const { nx } = this;
    const { count, entry, next, back } = set;
    for (let column = 0; column < nx; column += 1) for (let k = column * PER; k < column * PER + count[column]; k += 1) next[k] = back[k] = -1;
    for (let column = 0; column + 1 < nx; column += 1) {
      const a0 = column * PER;
      const b0 = a0 + PER;
      for (let pairs = Math.min(count[column], count[column + 1]); pairs > 0; pairs -= 1) {
        let a = -1;
        let b = -1;
        let least = this.options.crestJump;
        for (let i = a0; i < a0 + count[column]; i += 1) {
          if (next[i] >= 0) continue;
          for (let j = b0; j < b0 + count[column + 1]; j += 1) {
            if (back[j] >= 0) continue;
            const jump = entry[j * STRIDE + CREST] - entry[i * STRIDE + CREST];
            const apart = jump < 0 ? -jump : jump;
            if (apart > least || (apart === least && a >= 0)) continue;
            least = apart;
            a = i;
            b = j;
          }
        }
        if (a < 0) break;
        next[a] = b;
        back[b] = a;
      }
    }
  }

  /** Between two runs of the lenses a gap under `gap` is filled from its ends; then a run under `gap` asks for nothing. */
  private closeGaps(): void {
    const { nx, dx, options } = this;
    const { count, entry, wave, next, back } = this.asked;
    for (let column = 0; column < nx; column += 1) {
      for (let b = column * PER; b < column * PER + count[column]; b += 1) {
        if (back[b] >= 0) continue;
        for (let wide = 1; wide * dx < options.gap && column - wide - 1 >= 0 && back[b] < 0; wide += 1) {
          const end = column - wide - 1;
          for (let a = end * PER; a < end * PER + count[end] && back[b] < 0; a += 1) {
            const jump = entry[b * STRIDE + CREST] - entry[a * STRIDE + CREST];
            if (next[a] >= 0 || !(jump <= options.crestJump && -jump <= options.crestJump)) continue;
            let room = true;
            for (let m = end + 1; m < column; m += 1) if (count[m] >= PER) room = false;
            if (!room) continue;
            let last = a;
            for (let m = end + 1; m < column; m += 1) {
              const t = (m - end) / (column - end);
              const at = m * PER + count[m];
              count[m] += 1;
              for (let f = 0; f < STRIDE; f += 1) entry[at * STRIDE + f] = entry[a * STRIDE + f] * (1 - t) + entry[b * STRIDE + f] * t;
              wave[at] = wave[b];
              back[at] = last;
              next[last] = at;
              last = at;
            }
            next[last] = b;
            back[b] = last;
          }
        }
      }
    }
    for (let column = 0; column < nx; column += 1) {
      for (let start = column * PER; start < column * PER + count[column]; start += 1) {
        if (back[start] >= 0) continue;
        let columns = 1;
        for (let at = next[start]; at >= 0; at = next[at]) columns += 1;
        if (!(columns * dx < options.gap)) continue;
        for (let at = start; at >= 0; at = next[at]) entry[at * STRIDE + SCALE] = 0;
      }
    }
  }

  /** The kept layers go over to what the lenses ask, each carried with its crest; one nothing asks for any more fades. */
  private keep(step: number, celerity: number): void {
    const { nx, options, asked, kept, made, started } = this;
    const share = options.shoulderSlope * STEADY_FOAM.peel * celerity * step;
    const run = celerity * step;
    for (let column = 0; column < nx; column += 1) {
      const from = column * PER;
      const { count } = asked;
      let n = 0;
      // `next` is free until the kept layers are joined: here it marks the asked and the kept ones already paired.
      for (let k = from; k < from + count[column]; k += 1) asked.next[k] = -1;
      for (let k = from; k < from + kept.count[column]; k += 1) {
        kept.next[k] = -1;
        kept.entry[k * STRIDE + CREST] += kept.entry[k * STRIDE + PACE] * step;
      }
      for (;;) {
        let a = -1;
        let b = -1;
        let least = options.trackWindow;
        for (let i = from; i < from + kept.count[column]; i += 1) {
          if (kept.next[i] >= 0) continue;
          for (let j = from; j < from + count[column]; j += 1) {
            if (asked.next[j] >= 0) continue;
            const jump = asked.entry[j * STRIDE + CREST] - kept.entry[i * STRIDE + CREST];
            const apart = jump < 0 ? -jump : jump;
            if (apart > least || (apart === least && a >= 0)) continue;
            least = apart;
            a = i;
            b = j;
          }
        }
        if (a < 0) break;
        kept.next[a] = b;
        asked.next[b] = a;
      }
      for (let j = from; j < from + count[column]; j += 1) {
        const was = asked.next[j];
        const t = j * STRIDE;
        const scale = was >= 0 ? kept.entry[was * STRIDE + SCALE] : started ? 0 : asked.entry[t + SCALE];
        const now = toward(scale, asked.entry[t + SCALE], share);
        if (!(now > 0)) continue;
        const o = (from + n) * STRIDE;
        for (let f = 0; f < STRIDE; f += 1) made.entry[o + f] = asked.entry[t + f];
        made.wave[from + n] = asked.wave[j];
        made.entry[o + SCALE] = now;
        if (was >= 0) {
          const w = was * STRIDE;
          const { entry } = kept;
          made.entry[o + THICKNESS] = toward(entry[w + THICKNESS], asked.entry[t + THICKNESS], share * Math.max(entry[w + THICKNESS], asked.entry[t + THICKNESS]));
          made.entry[o + LENGTH] = toward(entry[w + LENGTH], asked.entry[t + LENGTH], run);
          made.entry[o + FLOW_X] = toward(entry[w + FLOW_X], asked.entry[t + FLOW_X], share * celerity);
          made.entry[o + FLOW_Z] = toward(entry[w + FLOW_Z], asked.entry[t + FLOW_Z], share * celerity);
        }
        n += 1;
      }
      for (let i = from; i < from + kept.count[column] && n < PER; i += 1) {
        const w = i * STRIDE;
        if (kept.next[i] >= 0 || !(kept.entry[w + SCALE] > share)) continue;
        const o = (from + n) * STRIDE;
        for (let f = 0; f < STRIDE; f += 1) made.entry[o + f] = kept.entry[w + f];
        made.entry[o + SCALE] = kept.entry[w + SCALE] - share;
        made.wave[from + n] = kept.wave[i];
        n += 1;
      }
      made.count[column] = n;
    }
    this.kept = made;
    this.made = kept;
    this.started = true;
  }

  /** Scratch: each kept layer's scale under its run's shoulders. */
  private shouldered = new Float64Array(0);

  private shoulders(): void {
    const { nx, dx, options } = this;
    const { count, entry, next, back } = this.kept;
    if (this.shouldered.length === 0) this.shouldered = new Float64Array(nx * PER);
    const { shouldered } = this;
    const rise = options.shoulderSlope * dx;
    for (let column = 0; column < nx; column += 1) {
      for (let k = column * PER; k < column * PER + count[column]; k += 1) {
        shouldered[k] = Math.min(entry[k * STRIDE + SCALE], (back[k] >= 0 ? shouldered[back[k]] : 0) + rise);
      }
    }
    for (let column = nx - 1; column >= 0; column -= 1) {
      for (let k = column * PER; k < column * PER + count[column]; k += 1) {
        shouldered[k] = Math.min(shouldered[k], (next[k] >= 0 ? shouldered[next[k]] : 0) + rise);
      }
    }
  }

  /** Each run in one slot, the runs in the order they start, a free column between two in a slot: so no two crests meet in one. */
  private seat(table: Float64Array, tableWaves: Int32Array): void {
    const { nx, slotEnd, shouldered } = this;
    const { count, entry, wave, next, back } = this.kept;
    table.fill(0);
    tableWaves.fill(-1);
    slotEnd.fill(-2);
    this.crowded = 0;
    for (let column = 0; column < nx; column += 1) {
      for (let start = column * PER; start < column * PER + count[column]; start += 1) {
        if (back[start] >= 0) continue;
        let seat = -1;
        for (let slot = 0; slot < ROLLER_SLOTS && seat < 0; slot += 1) if (slotEnd[slot] < column - 1) seat = slot;
        if (seat < 0) {
          this.crowded += 1;
          continue;
        }
        let c = column;
        for (let at = start; at >= 0; at = next[at], c += 1) {
          const o = (seat * nx + c) * ROLLER_STRIDE;
          for (let f = 0; f < ROLLER_STRIDE; f += 1) table[o + f] = entry[at * STRIDE + f];
          table[o + SCALE] = shouldered[at];
          tableWaves[seat * nx + c] = wave[at];
        }
        slotEnd[seat] = c - 1;
      }
    }
  }
}
