import { GRAVITY } from '../../wave/dispersion';
import { SEA_WATER_DENSITY } from '../../wave/foamEngine/breakingPower';
import { BREAK_LINE_FIELD as F, BREAK_LINE_STRIDE } from '../../wave/foamEngine/breakLine';
import { STEEP_BACK, STEEP_SLOTS, STEEP_SLOT_FLOATS, SteepMap, emptyLane, smooth, steepOwn, steepPlace, type SteepLane, type SteepPoint } from '../../wave/steepMap';
import { STEEP_LIP } from './foamSteep';

/** From this share of the steep shape on the wall breaks by itself; under it the sea's own places go on breaking, their crests moved with the map. */
const WALL = 0.5;
/** A metre of the wall that has broken stays the wall's down to this share. */
const STAYS = 0.25;
/** Beside the wall the sea's line comes up to the drawn crest, over so many metres along the shore: by itself it stands about 2 m behind it. And none of it is left at the lanes' end, over the last so many (P). */
const JOINS = 8, LANES_END = 3;
/**
 * The sea's places this far behind the wall's crest and ahead of it, m, are the wall's wave. On the wall itself all the way down to its foot: a wave breaks first
 * down there, in the trough, and what those places threw stood as loose drops on the face, 2 to 5 m ahead of the wall's own white (Big 1, 59.1 to 59.6 s).
 */
const SAME = [6, 3] as const;
/** The water in a lip, in heights squared (the spilling curl's, `curlSize`), brought from its first moment until so many falls after it. */
const LIP = { water: 0.06, until: 1.3 } as const;
/** How much of a lip's fall goes on forward off a face it hits aslant (C). */
const THROWS_ON = 0.5;
/** How fast a white first seen half way has run along the wave, m/s. */
const PEELS = 6;
/** A gap this long between two states is another sea, s. */
const LONGEST_GAP = 0.5;
/** Numbers of the wall's own places, over all the sea's sections: whole in 32 bits. */
const FIRST_ID = 8e6;

/**
 * The breaking line on the Canyon's steep face (`?canyonFace=steep`). The sea under the wall is a wave of 40 degrees whose breaking comes and goes: of ten metres
 * behind the white's leading end six were let go within half a second, and what they held stayed 2 m behind the crest (Big 1, 60.5 s). A wall that has
 * broken goes on breaking. So each metre of it, from the moment the white's end has passed, throws its lip, which lands after `STEEP_LIP.falls` √H, and then
 * rolls with what a bore of its height loses; both hang on the drawn crest. Drawn only: the sea loses what it loses.
 */
export class SteepBreak {
  private time = Number.NaN;
  /** Wave by number: when each metre of its crest broke. */
  private readonly broke = new Map<number, Map<number, number>>();
  /** Of each such wave the metres that are the wall's now. */
  private readonly own = new Map<number, Set<number>>();
  /** How near the wall is to each metre of a slot, 0 to 1 (`nearTo`). */
  private readonly near: number[] = [];
  private readonly lane = emptyLane();
  private readonly beside = emptyLane();
  private readonly point: SteepPoint = { z: 0, q: 0, w: 0 };

  /** Rewrite the breaking line's rows at sea time `time`, with the snapshot's lanes. */
  write(line: { readonly rows: Float32Array; count: number }, lanes: Float32Array | undefined, time: number): void {
    const map = lanes && lanes.length > 0 ? new SteepMap(lanes) : undefined, { broke } = this;
    if (!(time >= this.time && time - this.time < LONGEST_GAP)) { broke.clear(); this.own.clear(); }
    this.time = time;
    if (!map?.live) return;
    const walls: { slot: number; wave: number; metre: number; broke: number }[] = [], seen = new Set<number>();
    for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
      if (!(map.count(slot) > 0)) continue;
      const head = slot * STEEP_SLOT_FLOATS, front = map.data[head + 4], way = map.data[head + 5], wave = map.data[head + 6];
      seen.add(wave);
      const known = broke.get(wave), times = known ?? new Map<number, number>(), own = this.own.get(wave) ?? new Set<number>();
      if (!known) { broke.set(wave, times); this.own.set(wave, own); }
      for (let metre = Math.ceil(map.from(slot)); metre + 0.5 <= map.to(slot); metre += 1) {
        const x = metre + 0.5, behind = (front - x) * way;
        if (behind < 0) continue;
        if (!times.has(metre)) times.set(metre, known ? time : time - behind / PEELS);
        const share = map.laneAt(slot, x, this.lane) ? this.lane.g : 0;
        if (share >= WALL) own.add(metre); else if (!(share >= STAYS)) own.delete(metre);
        if (own.has(metre)) walls.push({ slot, wave, metre, broke: time - times.get(metre)! });
      }
    }
    for (const wave of broke.keys()) if (!seen.has(wave)) { broke.delete(wave); this.own.delete(wave); }
    const depths = this.takeOver(line, map);
    for (const { slot, wave, metre, broke: since } of walls) {
      if ((line.count + 1) * BREAK_LINE_STRIDE > line.rows.length) return;
      map.laneAt(slot, metre + 0.5, this.lane);
      this.place(line.rows, line.count * BREAK_LINE_STRIDE, map, slot, wave, metre, since, depths[slot]);
      line.count += 1;
    }
  }

  /** The sea's places on the wall go, those beside it stand where the map has their crest; the depth ahead of each wave as they had it, m. */
  private takeOver(line: { readonly rows: Float32Array; count: number }, map: SteepMap): number[] {
    const { rows } = line, { lane, point } = this, depths = new Array<number>(STEEP_SLOTS).fill(0);
    const gone = new Set<number>();
    for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
      if (!(map.count(slot) > 0)) continue;
      const own = this.own.get(map.data[slot * STEEP_SLOT_FLOATS + 6]);
      this.nearTo(map, slot);
      for (let row = 0; row < line.count; row += 1) {
        const o = row * BREAK_LINE_STRIDE, x = rows[o + F.x], z = rows[o + F.z];
        if (gone.has(row) || !map.laneAt(slot, x, lane)) continue;
        const wall = lane.g >= WALL || own?.has(Math.floor(x));
        if (wall && z >= lane.zc + SAME[1] && z < lane.zc + lane.L) gone.add(row);
        else if (z > lane.zc - SAME[0] && z < lane.zc + SAME[1]) {
          if (lane.g > 0) depths[slot] = Math.max(depths[slot], rows[o + F.depth]);
          if (wall) gone.add(row);
          // Toward the wall the places close up to its crest, so that the white has no step.
          else rows[o + F.z] = steepPlace(lane, (z - lane.zc) * (1 - this.nearAt(map, slot, x)), point).z;
        } else if (lane.g > 0 && z > lane.zc - STEEP_BACK && z < lane.zc + lane.L) rows[o + F.z] = steepPlace(lane, z - lane.zc, point).z;
      }
    }
    let kept = 0;
    for (let row = 0; row < line.count; row += 1) {
      if (gone.has(row)) continue;
      if (kept !== row) rows.copyWithin(kept * BREAK_LINE_STRIDE, row * BREAK_LINE_STRIDE, (row + 1) * BREAK_LINE_STRIDE);
      kept += 1;
    }
    line.count = kept;
    return depths;
  }

  /** The shares of a slot's metres, each up to `STAYS`, for `nearAt`. */
  private nearTo(map: SteepMap, slot: number): void {
    const { near, lane } = this;
    near.length = 0;
    for (let x = map.from(slot); x <= map.to(slot); x += 1) near.push(map.laneAt(slot, x, lane) ? Math.min(1, lane.g / STAYS) : 0);
  }

  /** How near the wall is at x, 0 to 1: it grows with the wall and moves along with it, so a crest it draws does not jump. */
  private nearAt(map: SteepMap, slot: number, x: number): number {
    const { near } = this, from = map.from(slot), to = map.to(slot);
    let most = 0;
    for (let n = Math.max(0, Math.ceil(x - JOINS - from)); n < near.length && from + n < x + JOINS; n += 1) most = Math.max(most, near[n] * (1 - smooth(Math.abs(from + n - x) / JOINS)));
    return most * smooth(Math.min(x - from, to - x) / LANES_END);
  }

  /** One metre of the wall, `broke` s after it broke. */
  private place(rows: Float32Array, o: number, map: SteepMap, slot: number, wave: number, metre: number, broke: number, ahead: number): void {
    const { lane, beside, point } = this, x = metre + 0.5, H = lane.top - lane.low, { c, g } = lane, falls = STEEP_LIP.falls * Math.sqrt(H), fell = broke / falls;
    const crest = steepPlace(lane, 0, point).z;
    const slant = map.laneAt(slot, x + 1, beside) ? steepPlace(beside, 0, point).z - crest : 0, long = Math.hypot(1, slant);
    const depth = ahead > 0 ? ahead : 0.75 * H, down = Math.sqrt(2 * GRAVITY * H), lands = STEEP_LIP.ahead * H;
    rows.fill(0, o, o + BREAK_LINE_STRIDE);
    rows[o + F.id] = FIRST_ID + (wave % 1000) * 1000 + (metre + 500);
    rows[o + F.x] = x;
    rows[o + F.z] = crest;
    rows[o + F.normalX] = -slant / long;
    rows[o + F.normalZ] = 1 / long;
    rows[o + F.pace] = c;
    rows[o + F.height] = H;
    rows[o + F.depth] = depth;
    rows[o + F.since] = broke - falls;
    rows[o + F.width] = 1;
    // A bore's loss, which comes up as the lip lands.
    rows[o + F.rolling] = (g * smooth(fell - 0.5) * 0.25 * SEA_WATER_DENSITY * GRAVITY * c * H ** 3) / (depth + H);
    rows[o + F.lip] = fell < LIP.until ? (LIP.water * H * H) / (LIP.until * falls) : 0;
    // While it falls the lip is thrown off the crest without a way up, further and further ahead; once it lands what it brings splashes: a face hit aslant sends it on and down.
    rows[o + F.ahead] = lands * Math.min(1, fell);
    rows[o + F.forward] = c;
    if (fell < 1) { rows[o + F.down] = 0.1 * down; return; }
    const steep = this.steepAt(lane, crest + lands, H), level = 1 / (1 + steep * steep);
    rows[o + F.down] = down * level;
    rows[o + F.forward] = c + THROWS_ON * down * steep * level;
  }

  /** How steep the drawn wall is at z, down toward the beach. */
  private steepAt(lane: SteepLane, z: number, H: number): number {
    const { point } = this, u = steepOwn(lane, z);
    if (!(u === u)) return 0;
    steepPlace(lane, u - 0.05, point);
    const at = point.z, high = H * point.q * point.w;
    steepPlace(lane, u + 0.05, point);
    return Math.max(0, high - H * point.q * point.w) / Math.max(1e-3, point.z - at);
  }
}
