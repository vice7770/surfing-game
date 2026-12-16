/**
 * The Canyon's steep pocket: the drawn foam along its two arms (checkpoint 2, the foam's wall). Drawn only, and only with
 * `?canyonPocket=on`: it changes the drawn copy of the roller's table and its look after the band's builder has written
 * them, and never the felt table.
 *
 * On these arms the foam is held to a surfer's speed along the wave, so the sea breaks ahead of it and a crest carries
 * several pieces of foam that meet. The raised foam is one mesh that joins neighbouring columns of the table in straight
 * lines, so where two columns differ a lot its side stands as a wall, and a piece a few metres long stands as a block.
 * The rules, in this order:
 * - **carry**: a column whose reach down the face, age or strength drops from one build to the next (it changed hands
 *   from one piece of foam to another) takes the drop over about 0.3 s (`carry`);
 * - **linger**: a gap between two pieces that the band's builder bridged a moment ago and now leaves open stays filled
 *   for `linger` s, fading (the bridge blinked as the white in the gap crossed its line);
 * - **body**: a piece's raised body grows with the piece's own length along the wave, none at `bodyFrom` m and whole at
 *   `bodyFull`; a column's share changes by `bodyRate` a second at most, rises by `bodySlope` a metre at most along the
 *   wave, and is no more than its foam's reach down the face allows (whole from `reachFull` m). Two pieces meet where
 *   the age along the run has a dip: the older foam's young front beside a piece that broke ahead of it. Only the raised
 *   mesh reads the share (the table's thickness and the look's H); the foam painted on the water reads neither;
 * - **ease**: along a run the age rises by `ageStep` s a metre at most and the strength by `strengthStep`;
 * - **toe**: the lower edge steps by `toeStep` m a metre at most, and a run's own end slopes to its crest line (`easeToe`).
 */
import { easeToe } from './drawnBand';
import { BAND_LOOK_FIELD, BAND_LOOK_STRIDE } from './SpillingCurl';
import { ROLLER_FIELD, ROLLER_SLOTS, ROLLER_STRIDE } from './SpillingRoller';

export const POCKET_BAND = {
  toeStep: 0.9,
  ageStep: 0.3,
  strengthStep: 0.2,
  carry: 0.1,
  /** A bridged gap of at most this many metres stays filled: whole for `lingerHold` s, gone by `linger` s. */
  lingerGap: 6,
  lingerHold: 0.1,
  linger: 0.3,
  /** Two pieces meet at a dip in age this deep, s, whose lowest column is younger than `young` s. */
  pieceGap: 0.3,
  young: 1,
  bodyFrom: 1,
  bodyFull: 6,
  bodyRate: 1.5,
  bodySlope: 0.25,
  reachFull: 2,
  /** A remembered column is the same crest's within this of where it was, m, plus `crestSpeed` m for each second since. */
  crestReach: 2.5,
  crestSpeed: 8,
  /** …and is forgotten after this long without being drawn, s. */
  hold: 0.5,
  /** Ages past this are all one (mature foam), s. */
  mature: 6,
} as const;

const KEPT = 3;
/** A remembered crest in a column: its crest line, reach, age, strength, body's share and the time it was last drawn. */
const M = { crest: 0, reach: 1, since: 2, scale: 3, body: 4, time: 5 } as const;
const FIELDS = 6;
const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

export class PocketBand {
  private readonly kept: Float64Array;
  /** Per seat: matched to an entry of this build. Per lens: its seat (−1: none), its body's share, its age, held over. */
  private readonly used: Uint8Array;
  private readonly found: Int32Array;
  private readonly body: Float32Array;
  private readonly age: Float32Array;
  private readonly lingering: Uint8Array;

  constructor(private readonly nx: number, private readonly dx: number) {
    this.kept = new Float64Array(nx * KEPT * FIELDS).fill(Number.NEGATIVE_INFINITY);
    this.used = new Uint8Array(nx * KEPT);
    this.found = new Int32Array(ROLLER_SLOTS * nx);
    this.body = new Float32Array(ROLLER_SLOTS * nx);
    this.age = new Float32Array(ROLLER_SLOTS * nx);
    this.lingering = new Uint8Array(ROLLER_SLOTS * nx);
  }

  reset(): void {
    this.kept.fill(Number.NEGATIVE_INFINITY);
  }

  /** The share of its raised body the last `apply` gave the entry in `slot` and `column`, before its reach's limit (for tests and probes). */
  bodyShare(slot: number, column: number): number {
    return this.body[slot * this.nx + column];
  }

  /** The seat in `column` that remembers a crest at `crest` at `time` (−1: none), drawn no longer ago than `within` s. */
  private seat(column: number, crest: number, time: number, within: number): number {
    const { kept, used } = this;
    let best = -1, gap = Infinity;
    for (let k = 0; k < KEPT; k += 1) {
      const m = (column * KEPT + k) * FIELDS, since = time - kept[m + M.time];
      if (used[column * KEPT + k] || !(since >= 0 && since <= within)) continue;
      const off = Math.abs(crest - kept[m + M.crest]);
      if (off < POCKET_BAND.crestReach + POCKET_BAND.crestSpeed * since && off < gap) { gap = off; best = k; }
    }
    return best;
  }

  /**
   * Ease the drawn `table` (and its `look`, where given) from column `from` to `to` at sim time `time`; `way` is the way
   * the foam runs along this stretch (−1: toward lower columns). A column just outside the stretch is read as it stands
   * and left alone.
   */
  apply(table: Float32Array, look: Float32Array | undefined, from: number, to: number, time: number, way: number): void {
    const { nx, dx, kept, used, found, body, age, lingering } = this;
    const first = Math.max(0, from), last = Math.min(nx - 1, to);
    if (last < first) return;
    const P = POCKET_BAND;
    const live = (slot: number, column: number) => column >= 0 && column < nx && table[(slot * nx + column) * ROLLER_STRIDE + ROLLER_FIELD.scale] > 0;
    const sinceAt = (lens: number) => (look ? Math.min(P.mature, look[lens * BAND_LOOK_STRIDE + BAND_LOOK_FIELD.since]) : P.mature);
    for (let column = first; column <= last; column += 1) for (let k = 0; k < KEPT; k += 1) used[column * KEPT + k] = 0;

    // Carry: each column against the same crest as it was last drawn there.
    for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
      for (let column = first; column <= last; column += 1) {
        const lens = slot * nx + column, o = lens * ROLLER_STRIDE;
        found[lens] = -1;
        lingering[lens] = 0;
        if (!(table[o + ROLLER_FIELD.scale] > 0)) continue;
        // Its age as the builder gave it: what tells two pieces apart.
        age[lens] = sinceAt(lens);
        const k = this.seat(column, table[o + ROLLER_FIELD.crest], time, P.hold);
        found[lens] = k;
        if (k < 0) continue;
        used[column * KEPT + k] = 1;
        const m = (column * KEPT + k) * FIELDS, elapsed = time - kept[m + M.time], hold = Math.exp(-elapsed / P.carry);
        if (kept[m + M.reach] > table[o + ROLLER_FIELD.length]) table[o + ROLLER_FIELD.length] += (kept[m + M.reach] - table[o + ROLLER_FIELD.length]) * hold;
        if (kept[m + M.scale] > table[o + ROLLER_FIELD.scale]) table[o + ROLLER_FIELD.scale] += (kept[m + M.scale] - table[o + ROLLER_FIELD.scale]) * hold;
        if (look) {
          const l = lens * BAND_LOOK_STRIDE + BAND_LOOK_FIELD.since, was = Math.min(P.mature, kept[m + M.since] + elapsed);
          if (look[l] < P.mature && was > look[l] + 0.05) look[l] += (was - look[l]) * hold;
        }
      }
    }

    // Linger: a short gap between two live columns of a slot, drawn a moment ago, is filled between its two ends as the
    // builder's bridge fills it, its strength fading with the time since it was last drawn.
    const gapColumns = Math.floor(P.lingerGap / dx);
    for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
      let a = -1;
      for (let column = first; column <= last; column += 1) {
        if (!live(slot, column)) continue;
        const b = column, before = a;
        a = b;
        if (before < 0 || b - before < 2 || b - before - 1 > gapColumns) continue;
        const oa = (slot * nx + before) * ROLLER_STRIDE, ob = (slot * nx + b) * ROLLER_STRIDE;
        for (let c = before + 1; c < b; c += 1) {
          const t = (c - before) / (b - before), lens = slot * nx + c, o = lens * ROLLER_STRIDE;
          const crest = table[oa + ROLLER_FIELD.crest] * (1 - t) + table[ob + ROLLER_FIELD.crest] * t;
          const k = this.seat(c, crest, time, P.linger);
          if (k < 0) continue;
          const elapsed = time - kept[(c * KEPT + k) * FIELDS + M.time];
          const fade = elapsed <= P.lingerHold ? 1 : 1 - (elapsed - P.lingerHold) / (P.linger - P.lingerHold);
          if (!(fade > 0)) continue;
          for (let f = 0; f < ROLLER_STRIDE; f += 1) table[o + f] = table[oa + f] * (1 - t) + table[ob + f] * t;
          table[o + ROLLER_FIELD.scale] *= fade;
          if (!(table[o + ROLLER_FIELD.scale] > 0)) { table[o + ROLLER_FIELD.scale] = 0; continue; }
          const side = slot * nx + (t < 0.5 ? before : b);
          if (look) for (let f = 0; f < BAND_LOOK_STRIDE; f += 1) look[lens * BAND_LOOK_STRIDE + f] = look[side * BAND_LOOK_STRIDE + f];
          age[lens] = age[side];
          used[c * KEPT + k] = 1;
          found[lens] = k;
          lingering[lens] = 1;
        }
      }
    }

    // Body: each run's pieces, each piece's length along the wave, and each column's share of its raised body.
    for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
      let start = first;
      while (start <= last) {
        if (!live(slot, start)) { start += 1; continue; }
        let end = start;
        while (end + 1 <= last && live(slot, end + 1)) end += 1;
        // The run from `start` to `end`, cut into pieces where the age dips: the older foam's young front, which lies on
        // the side the foam comes from, beside a piece that broke ahead of it.
        let piece = start;
        const close = (upTo: number) => {
          const open = (piece === first && live(slot, first - 1)) || (upTo === last && live(slot, last + 1));
          const target = open ? 1 : smooth(((upTo - piece + 1) * dx - P.bodyFrom) / (P.bodyFull - P.bodyFrom));
          for (let c = piece; c <= upTo; c += 1) {
            const lens = slot * nx + c, k = found[lens];
            if (k < 0) { body[lens] = target; continue; }
            const m = (c * KEPT + k) * FIELDS, most = P.bodyRate * (time - kept[m + M.time]);
            body[lens] = kept[m + M.body] + Math.max(-most, Math.min(most, target - kept[m + M.body]));
          }
          piece = upTo + 1;
        };
        // The oldest foam on the lower-column side of each column.
        let oldest = age[slot * nx + start];
        for (let c = start + 1; c < end; c += 1) {
          const here = age[slot * nx + c];
          if (here < P.young && here < age[slot * nx + c + way] && here <= age[slot * nx + c - way]) {
            let other = Number.NEGATIVE_INFINITY;
            for (let d = c + 1; d <= end; d += 1) other = Math.max(other, age[slot * nx + d]);
            if (Math.min(oldest, other) - here >= P.pieceGap) {
              // The dip's column is the older foam's front: the cut lies on the side the foam runs toward.
              const cut = way < 0 ? c - 1 : c;
              if (cut >= piece) close(cut);
            }
          }
          oldest = Math.max(oldest, here);
        }
        close(end);
        start = end + 1;
      }
    }

    // Remember what is drawn here now (before the easing along the wave, which is worked out afresh each build).
    for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
      for (let column = first; column <= last; column += 1) {
        const lens = slot * nx + column, o = lens * ROLLER_STRIDE;
        if (!(table[o + ROLLER_FIELD.scale] > 0) || lingering[lens]) continue;
        let k = found[lens];
        if (k < 0) {
          // The seat last written longest ago.
          k = 0;
          for (let n = 1; n < KEPT; n += 1) if (kept[(column * KEPT + n) * FIELDS + M.time] < kept[(column * KEPT + k) * FIELDS + M.time]) k = n;
        }
        const m = (column * KEPT + k) * FIELDS;
        kept[m + M.crest] = table[o + ROLLER_FIELD.crest];
        kept[m + M.reach] = table[o + ROLLER_FIELD.length];
        kept[m + M.since] = sinceAt(lens);
        kept[m + M.scale] = table[o + ROLLER_FIELD.scale];
        kept[m + M.body] = body[lens];
        kept[m + M.time] = time;
      }
    }

    // Ease the age, the strength and the body's share along each run (only ever down), then the lower edge.
    for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
      for (const sweep of [1, -1]) {
        for (let column = sweep > 0 ? first : last; column >= first && column <= last; column += sweep) {
          if (!live(slot, column) || !live(slot, column - sweep)) continue;
          const lens = slot * nx + column, before = slot * nx + column - sweep;
          const scale = lens * ROLLER_STRIDE + ROLLER_FIELD.scale, most = table[before * ROLLER_STRIDE + ROLLER_FIELD.scale] + P.strengthStep * dx;
          if (table[scale] > most) table[scale] = most;
          // A neighbour outside the stretch has its whole body.
          const share = (column - sweep < first || column - sweep > last ? 1 : body[before]) + P.bodySlope * dx;
          if (body[lens] > share) body[lens] = share;
          if (!look) continue;
          const since = lens * BAND_LOOK_STRIDE + BAND_LOOK_FIELD.since, oldest = look[before * BAND_LOOK_STRIDE + BAND_LOOK_FIELD.since] + P.ageStep * dx;
          if (oldest < P.mature && look[since] > oldest) look[since] = oldest;
        }
      }
    }
    easeToe(table, nx, first, last, P.toeStep * dx);

    // The raised body's share, where only the raised mesh reads it: no more than the foam's reach down the face allows.
    for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
      for (let column = first; column <= last; column += 1) {
        const lens = slot * nx + column, o = lens * ROLLER_STRIDE;
        if (!(table[o + ROLLER_FIELD.scale] > 0)) continue;
        const share = Math.min(body[lens], smooth(table[o + ROLLER_FIELD.length] / P.reachFull));
        if (share >= 1) continue;
        table[o + ROLLER_FIELD.thickness] *= share;
        if (look) look[lens * BAND_LOOK_STRIDE + BAND_LOOK_FIELD.height] *= share;
      }
    }
  }
}
