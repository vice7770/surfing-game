/**
 * The plunging lip of the Canyon's reef (`?canyonTube=near`; `docs/research/canyon-tube-2026-12-25/TUBE.md`, step 1): a sheet of water of its own on the
 * steep wall (`steepMap.ts`). The wall ahead of the white stays as it is. When the white's leading end passes a lane, the lane notes how high the wave
 * stands over its water there; from that moment its lip falls by the runs' own shape and time (`lipTable.ts`), and the white begins where it lands.
 *
 * All of it is one plain function of the lanes and their notes, for the picture, the foam and the tests.
 */
import {
  LANE_HEIGHT_BEHIND, STEEP_BACK, STEEP_LANES, STEEP_LANE_SPACING, STEEP_LEAST, STEEP_SLOTS, STEEP_SLOT_FLOATS, SteepStack, smooth, steepTarget, targetShape,
  type SteepMap, type SteepSpot, type TargetShape,
} from '../steepMap';
import { LIP_ROWS, LIP_TIP, lipFalls, lipLands, lipOutline } from './lipTable';

/** Where the reef's waves throw a lip, x: whole down to the first, none from the second on (the white runs toward smaller x). */
export const TUBE_NEAR = { whole: 30, gone: 22 } as const;
/** Height over depth: nothing is thrown under the first (the measured waves crumble there), all of the runs' lip from the second. */
const THROWS = { from: 0.8, whole: 0.92 } as const;
/** And only off a wall that stands, by its share as the white passes. */
const STANDS = { from: 0.75, whole: 0.95 } as const;
export const TUBE = {
  /** The lip grows out of the wall over this share of its fall, from no thickness at all. */
  grows: 0.25,
  /** The crest sinks by this share of the wave's height until the lip has landed (the runs'). */
  sinks: 0.07,
  /** From the white's passing on the crest is the lip's and not the sea's any more, over so many s: the recorded sea sinks by up to 17 % while the lip falls. */
  holds: 0.15,
  /** Once it has landed the wall still stands whole for the first and is gone after the second more, s: 1.5 and 5 m at the reef's 7 m/s; */
  past: 0.2, leaves: 0.7,
  /** and the lip lies down on it in so many seconds (P: a flat run traps the air and can't tell). */
  closes: 0.45,
} as const;

/** Floats of a lane's note, and of all of them: slot after slot, lane after lane, as the lanes themselves. */
export const NOTE_STRIDE = 4;
export const NOTE_FLOATS = STEEP_SLOTS * STEEP_LANES * NOTE_STRIDE;
export interface LipNote {
  /** How long ago the white's leading end passed, s; negative: how soon it will. */
  age: number;
  /** The wave's height over the still depth as it passed. */
  over: number;
  /** How long the lip falls until it lands, s. */
  falls: number;
  /** How much of a lip is thrown, 0 to 1. */
  throws: number;
}
export const emptyNote = (): LipNote => ({ age: 0, over: 0, falls: 1, throws: 0 });

/** How much of a lip a wall `share` whole throws at x, `over` its depth. */
export function lipThrown(over: number, share: number, x: number, way: 1 | -1): number {
  const { whole, gone } = TUBE_NEAR;
  return smooth((over - THROWS.from) / (THROWS.whole - THROWS.from)) * smooth((share - STANDS.from) / (STANDS.whole - STANDS.from)) * (way < 0 ? smooth((x - gone) / (whole - gone)) : 0);
}

/** How long a lip `over` its depth falls off a wave `H` m high until it lands on the wall, s. */
export const lipLasts = (over: number, H: number): number => lipFalls(over) * lipLands(over) * Math.sqrt(Math.max(0, H));

/** How far ahead of its crest the tip of a lip `over` its depth lands, in heights of the wave. */
export const lipReach = (over: number): number => lipOutline(over, lipLands(over), reach)[2 * LIP_TIP];
const reach = new Float64Array(2 * LIP_ROWS);

/** A slot's notes at x, blended as its lanes are; false where it has none. */
export function noteAt(notes: ArrayLike<number>, map: SteepMap, slot: number, x: number, out: LipNote): boolean {
  const head = slot * STEEP_SLOT_FLOATS, count = map.data[head + 1], s = (x - map.data[head]) / STEEP_LANE_SPACING, i = Math.min(Math.floor(s), count - 3), t = s - i;
  if (!(count >= 4) || i < 1 || t > 1) return false;
  const t2 = t * t, t3 = t2 * t, a = (1 - 3 * t + 3 * t2 - t3) / 6, b = (4 - 6 * t2 + 3 * t3) / 6, c = (1 + 3 * t + 3 * t2 - 3 * t3) / 6, e = t3 / 6;
  const o = (slot * STEEP_LANES + i - 1) * NOTE_STRIDE;
  out.age = a * notes[o] + b * notes[o + 4] + c * notes[o + 8] + e * notes[o + 12];
  out.over = a * notes[o + 1] + b * notes[o + 5] + c * notes[o + 9] + e * notes[o + 13];
  out.falls = a * notes[o + 2] + b * notes[o + 6] + c * notes[o + 10] + e * notes[o + 14];
  out.throws = a * notes[o + 3] + b * notes[o + 7] + c * notes[o + 11] + e * notes[o + 15];
  return true;
}

/** Stations along the crest and rows across it: two behind the crest, the runs' outline, and one inside the wall. */
export const LIP_STATIONS = 48;
const BACK = [0.4, 0.14] as const;
export const SHEET_ROWS = BACK.length + LIP_ROWS + 1;
/** How deep the sheet's two edges lie in the wall, m, and how deep all of it where nothing is thrown yet: so nothing of it shows there, and no hole is left. */
const BURIED = 0.03, LIES = 0.014;
/** The sheet lies over the crest by this much, m. */
const OVER = 0.004;
/** The furthest a lip reaches behind the white's leading end, m: the lanes end there. */
const LONGEST = 14;

/** `steepTarget`'s other way round for the own face: how far ahead of its crest the sea's water is that stands at the share `p` of the height under it. */
function ownAt(p: number, L: number, m: number): number {
  const t = p <= 0 ? 0 : p >= 1 ? 1 : 0.5 - Math.sin(Math.asin(1 - 2 * p) / 3), b = m / (L - m);
  return (t * b * L) / (1 - t + t * b);
}

/** One wave's lip as a sheet: `LIP_STATIONS` stations by `SHEET_ROWS` rows, from the crest over the tip and back under it into the wall. */
export class TubeLip {
  /** Each point's place, m; the way the water's surface looks there; and the sea's own place, z, of the water that is drawn there (its patterns). */
  readonly place = new Float32Array(3 * LIP_STATIONS * SHEET_ROWS);
  readonly faces = new Float32Array(3 * LIP_STATIONS * SHEET_ROWS);
  readonly own = new Float32Array(LIP_STATIONS * SHEET_ROWS);
  /** Along the shore, x: where the sheet begins (the white's end) and ends; and where it lands: the lip's length is from there to the front, m. */
  from = 0;
  to = 0;
  lands = Number.NaN;
  /** Each station's note, and how much of the runs' shape it has. */
  readonly notes: LipNote[] = Array.from({ length: LIP_STATIONS }, emptyNote);
  readonly shows = new Float64Array(LIP_STATIONS);
  private readonly outline = new Float64Array(2 * LIP_ROWS);
  private readonly stack = new SteepStack();
  private readonly spot: SteepSpot = { z: 0, y: 0 };
  private readonly shape: TargetShape = { hollow: 0, shoulder: 0, length: 0 };
  private readonly note = emptyNote();

  /** The sheet of the wave in `slot`; false where it throws nothing. `sea`: the sea's own surface, m. */
  set(map: SteepMap, notes: ArrayLike<number>, slot: number, sea: (x: number, z: number) => number): boolean {
    this.lands = Number.NaN;
    if (!(map.count(slot) > 0)) return false;
    const { data } = map, head = slot * STEEP_SLOT_FLOATS;
    let any = false;
    for (let n = 0, o = slot * STEEP_LANES * NOTE_STRIDE; n < STEEP_LANES && !any; n += 1, o += NOTE_STRIDE) any = notes[o + 3] > 0 && notes[o] > -0.5 && notes[o] < notes[o + 2] + TUBE.closes;
    if (!any) return false;
    // From the white's end back to where the last of the lip has lain down.
    const front = data[head + 4], way = data[head + 5], { note } = this;
    let end = 0, before = 0;
    for (let back = 0.25; back <= LONGEST; back += 0.25) {
      if (!noteAt(notes, map, slot, front - way * back, note)) break;
      const past = note.age - note.falls;
      if (past >= 0 && before < 0) this.lands = front - way * (back - (0.25 * past) / (past - before));
      before = past;
      if (note.throws > 0 && past < TUBE.closes) end = back + 0.25;
    }
    if (!(end > 0)) return false;
    const far = front - way * end;
    this.from = Math.min(front, far);
    this.to = Math.max(front, far);
    let shows = false;
    for (let n = 0; n < LIP_STATIONS; n += 1) shows = this.station(map, notes, slot, n, sea) || shows;
    if (shows) this.turn();
    return shows;
  }

  private station(map: SteepMap, notes: ArrayLike<number>, slot: number, n: number, sea: (x: number, z: number) => number): boolean {
    const { place, own, outline, stack, spot, shape } = this, note = this.notes[n];
    const x = Math.min(map.to(slot), Math.max(map.from(slot), this.from + ((this.to - this.from) * n) / (LIP_STATIONS - 1))), first = n * SHEET_ROWS;
    stack.at(map, x);
    let k = 0;
    while (k < stack.count && stack.slots[k] !== slot) k += 1;
    const lane = stack.lanes[k], known = k < stack.count && lane.top - lane.low > STEEP_LEAST && noteAt(notes, map, slot, x, note);
    this.shows[n] = 0;
    if (!known) {
      // No wall, no lip: this station lies under the sea.
      for (let row = 0; row < SHEET_ROWS; row += 1) { place[3 * (first + row)] = x; place[3 * (first + row) + 1] = -50; place[3 * (first + row) + 2] = 0; own[first + row] = 0; }
      return false;
    }
    const H = lane.top - lane.low, { over, throws } = note, lands = lipLands(over), part = Math.max(0, (note.age / Math.max(0.05, note.falls)) * lands);
    const shown = throws * smooth(part / TUBE.grows) * (1 - smooth((note.age - note.falls) / TUBE.closes)) * smooth((lane.g - 0.5) / 0.35), out = smooth(shown / 0.06);
    this.shows[n] = shown;
    lipOutline(over, Math.min(part, lands), outline);
    targetShape(H, shape);
    const { zc, L, m, d, g } = lane, more = k + 1 < stack.count;
    /** The wall's own point at the share `p` of the height under its crest, into `spot`; answers which water that is. */
    const wall = (p: number): number => {
      const u = ownAt(p, L, m), far = steepTarget(p, H, shape);
      spot.z = zc + d + (g === 1 || u === 0 ? far : far ** g * u ** (1 - g));
      spot.y = lane.low + H * (1 - p);
      if (more) stack.put(spot.z, spot.y, spot, k + 1);
      return zc + u;
    };
    const put = (row: number, z: number, y: number, from: number): void => {
      const o = 3 * (first + row);
      place[o] = x; place[o + 1] = y; place[o + 2] = z;
      own[first + row] = from;
    };
    BACK.forEach((behind, row) => {
      const u = -behind, w = smooth(1 + u / LANE_HEIGHT_BEHIND), high = sea(x, zc + u);
      spot.z = zc + u + d * smooth(1 + u / STEEP_BACK);
      spot.y = high + w * (lane.top - high);
      if (more) stack.put(spot.z, spot.y, spot, k + 1);
      put(row, spot.z, spot.y - (row === 0 ? BURIED : LIES * (1 - out)), zc + u);
    });
    // The underside ends on the drawn wall, which is a little steeper than the runs': what is between them is taken off it from the tip on.
    const last = 2 * (LIP_ROWS - 1), low = Math.max(0, 1 - outline[last + 1]);
    wall(low);
    const root = spot.z;
    wall(0);
    const crest = spot.z, off = outline[last] - (root - crest) / H;
    for (let j = 0; j < LIP_ROWS; j += 1) {
      const high = outline[2 * j + 1], ahead = outline[2 * j] - off * smooth((j - LIP_TIP) / (LIP_ROWS - 1 - LIP_TIP));
      const from = wall(Math.min(1, Math.max(0, 1 - high)));
      put(BACK.length + j, spot.z + shown * (crest + H * ahead - spot.z) - LIES * (1 - out), spot.y + shown * H * Math.max(0, high - 1) - LIES * (1 - out) + (j === 0 ? OVER * out : 0), from);
    }
    const from = wall(Math.min(1, low + 0.02));
    put(SHEET_ROWS - 1, spot.z - BURIED, spot.y - BURIED, from);
    return shown > 0;
  }

  /** The surface's way at each point, from its neighbours; at the join the wall's and the sheet's are one within three rows. */
  private turn(): void {
    const { place: p, faces } = this;
    for (let n = 0; n < LIP_STATIONS; n += 1) for (let r = 0; r < SHEET_ROWS; r += 1) {
      const west = 3 * (Math.max(0, n - 1) * SHEET_ROWS + r), east = 3 * (Math.min(LIP_STATIONS - 1, n + 1) * SHEET_ROWS + r);
      const up = 3 * (n * SHEET_ROWS + Math.max(0, r - 1)), down = 3 * (n * SHEET_ROWS + Math.min(SHEET_ROWS - 1, r + 1)), o = 3 * (n * SHEET_ROWS + r);
      const ay = p[down + 1] - p[up + 1], az = p[down + 2] - p[up + 2], bx = p[east] - p[west], by = p[east + 1] - p[west + 1], bz = p[east + 2] - p[west + 2];
      const nx = ay * bz - az * by, ny = az * bx, nz = -ay * bx, long = Math.hypot(nx, ny, nz);
      faces[o] = long > 0 ? nx / long : 0;
      faces[o + 1] = long > 0 ? ny / long : 1;
      faces[o + 2] = long > 0 ? nz / long : 0;
    }
  }
}
