import type { BoussinesqSolver } from './BoussinesqSolver';
import {
  STEEP_AHEAD, STEEP_BACK, STEEP_FLOATS, STEEP_HEAD, STEEP_LANES, STEEP_LANE_SPACING, STEEP_LANE_STRIDE, STEEP_LEAST, STEEP_SLOTS, STEEP_SLOT_FLOATS, SteepMap,
  emptyLane, readLane, smooth, steepForward, steepReach, steepTarget, writeLane, type SteepLane,
} from './steepMap';
import { SteepOrder } from './steepOrder';

const limit = (v: number, low: number, high: number) => (v < low ? low : v > high ? high : v);

/** A crest this near a lane's own is that lane's wave, m: two waves stand 20 m and more apart. */
const STRIP_NEAR = 5;
/** The floor's climb along the wave's own way, metres up for each metre in: from `seaward` m behind the crest to `ahead` m before it. */
const CLIMB = {
  seaward: 14, ahead: 4,
  /** Read there and this much further on, m, the steeper of the two: ahead of the white the wall starts before its crest is over the climb, and has the way to be whole 5 to 6 m ahead of the white. */
  early: 3,
  /** None of the shape on a floor as gentle as `from` (the terrace is 1:180), all of it from `full` (the reef reads 1:14 to 1:26). */
  from: 1 / 60, full: 1 / 28,
  /** Smoothed over this long, s. */
  tau: 0.2,
} as const;
/**
 * The wave's height over the still depth: a wave stands up only where it is high for its water. The depth is the least of
 * the one under its crest and the one it is coming onto (`CLIMB.ahead` m on): the white is held until it is 6 to 10 m over
 * the reef's edge, so just ahead of it the crest is still over the reef's seaward side while its face stands on the top.
 */
const STAND = { from: 0.65, full: 0.9, tau: 0.4 } as const;
/**
 * A wave that breaks over a reef goes on breaking in the same water until it is far lower than the height that made it break: behind a break it comes to
 * rest at about 0.4 of the depth (the stable height of Dally, Dean and Dalrymple 1985). So once the shape stands whole beside the white, it stays on
 * any lane that is higher than `from` (all of it from `full`), as low a wall as the wave is there. Lower than `from` beside the white, the wave lets go of
 * it for good, over `over` s.
 */
const STAYS = { from: 0.4, full: 0.5, whole: 0.9, over: 1.5 } as const;
/** The whole wave's own growth: at least this long from none to all of the shape, and out again, s. */
const GROW = 2.5;
const FADE = 1.5;
/**
 * A lane's share follows what is asked of it as a weight on a damped spring does (`quick`, 1/s), never faster than `rate` a
 * second: held to that rate alone it started and stopped in one step, which shook the foot of the face by 3 m/s². Its
 * delay, 2 / `quick` s, is taken off again by asking for the shape the white will have reached by then.
 */
const SHARE = { quick: 10, rate: 0.9, none: 2e-4 } as const;
/**
 * A white that has run with the shape and then stands still has reached its end: the wave goes on from it to the shore, and
 * must not stand up there again. None of the shape under `from` m/s along shore, all from `full`; smoothed over `tau` s.
 */
const RUNS = { from: 1, full: 2.5, tau: 0.5 } as const;
/**
 * Water that rises more than `least` m again ahead of the face ends it, unless it is a small wave that the big one runs up
 * on: lower than `share` of the face so far, with water behind it that lies deeper by `deeper` of that face.
 */
const HUMP = { least: 0.12, share: 0.6, deeper: 0.15 } as const;
/**
 * What of the water the new shape takes from the face goes into the crest (`steepForward`): all of it, and the face keeps its half height where the sea has it,
 * within 0.1 m in the middle over five recorded seas. With half of it the wall stood 1.2 m further out than the wave beside it (3 m at the most on a wave whose
 * crest the tracker had right), and the wave's body went round a corner from the wall into its shoulder.
 */
const KEEP = 1;
/**
 * A lane's crest is the wave's own: where the water ahead of the highest point near the place it is due at goes on up, within `ahead` m and without a dip of `dip` of
 * the lane's height, that point is a shoulder on the back of a crest, and the crest is up there. (Two waves had become one, and one of the two numbers stayed on the
 * back, 3 to 9 m behind, until a wall was asked for: that ran in at up to 20 m/s.) Not in the first `settles` s of a wave: gone from the white it was born of at once,
 * it would leave that white to be born of again in each step.
 */
const CLIMBS = { ahead: 8, dip: 0.1, least: 0.3, settles: 0.4 } as const;
/**
 * One wave, one crest: a lane that carries nothing of the shape, while its neighbour's crest toward the white is `from` to `to` m ahead of its own and the water there
 * stands higher, follows the crest of another wave, and begins again from there. (The lanes ahead of a white stood 10 m behind on the next wave's, and as the wall
 * came to them `holdLine` drew it out to them.)
 */
const BREAKS = { from: 4, to: 16 } as const;
/** Nothing of the shape is asked for while the wall would stand further than `from` + `over` m from the wave's own face, all of it within `from`. */
const WAITS = { from: 0.75, over: 1 } as const;
/**
 * No wall on a crest with a second, lower one close ahead: where the face ends on water that stands higher than the lowest within `reach` m ahead of the crest, by `from` of
 * the whole height and more, the shape goes, and is gone at `from` + `over`. (The wall took the second crest away, and the wave's body stepped back by 3 to 5 m from the
 * shoulder, where that crest still stood, to the wall.)
 */
const TERRACE = { reach: 13, from: 0.17, over: 0.1, tau: 0.15 } as const;
/**
 * A crest that carries a wall, or stands beside one that does (within `beside` lanes, a share of more than `share`), runs in at `times` the pace its depth and height
 * allow at the most. One without goes to its place at once: nobody sees it.
 */
const RUNS_IN = { times: 1.5, share: 0.02, beside: 2, shallowest: 0.5 } as const;
/**
 * The shares as they are sent follow the shares that the limits along the shore leave (`shape`) within `tau` s; under `least` nothing is sent where nothing is asked. A limit can
 * change a lane's share four times as fast as `SHARE.rate`, and with all of the water in the crest (`KEEP`) that threw the crest forward and stopped it again: by up to 14 cm from
 * one step to the next. The same delay in every lane keeps what is even along the shore even.
 */
const EASES = { tau: 0.08, least: 0.002 } as const;
/** Nothing on a face under `FACE.from` m, all of it from `FACE.span` more; nothing within `SHORE.from` m of the waterline, all from `SHORE.span` further out. */
const FACE = { from: 0.6, span: 0.4 } as const;
const SHORE = { from: 14, span: 14 } as const;

/** The shape comes in over this many metres along shore from the reef's own end. */
const REEF_IN = 12;

/** Breaking strength that is white (`CANYON_HOLD.white`), and the shallowest still water it is read in, m. */
const WHITE = 0.15;
const WHITE_DEPTH = 0.5;
/** White this far apart across shore in one column is another wave's, m; white this near a wave's crest line is that wave's. */
const STRETCH = 8;
const ON_CREST = 9;
/** Crests no further apart than this, m, are one crest, which several waves can follow. */
const ONE_CREST = 3;
/** Past the wave's lanes its crest is carried on along their line, and may be this much further off for each metre, up to `ON_CREST_MOST` (crests follow each other some 40 m apart). */
const ON_CREST_FAR = 0.25;
const ON_CREST_MOST = 18;
/** White nearer the shore than the first starts no face, than the second leads none, m. */
const BORN_TO = 70;
const WHITE_TO = 48;

/**
 * The follower that carries the shape along with the white: its place against the white's own, and its slow pace, never
 * under `slowest` (a white that starts in patches, the later ones behind, must not stop it: it would then trail by 8 m).
 */
const FOLLOW = { start: 6, pull: 2.2, ease: 2.6, slow: 1.5, fastest: 12, first: 6.5, slowest: 3 } as const;
/** The own face's length is told by its foot, which jumps from one dip to the next: it grows no faster than `grow` m/s, shrinks no faster than `shrink`, and takes `turn` s to turn. */
const STRETCH_OUT = { tau: 0.4, grow: 1.5, shrink: 4, turn: 0.3 } as const;
/** How long a wave whose white is lost goes on, s: it keeps running for `run` and comes to rest over `rest`; its shape holds for `hold`, fades over `fade`, and it is gone after `gone`. */
const LOST = { run: 0.5, rest: 0.4, hold: 0.4, fade: 1.5, gone: 2.1 } as const;
/** White this far ahead of the follower, m, is not its own run any more but another beginning. */
const AGAIN = 12;
/** The first steps of a wave's life, s, in which it has no face yet. */
const BIRTH = 1.2;

/** Metres of lanes kept behind and ahead of the white: more than is sent, so that a lane has settled before it is asked for any of the shape. */
const KEPT_BEHIND = 22;
const KEPT_AHEAD = 36;
/** What is sent of them (`STEEP_LANES`): from this far behind the leading end. */
const SENT_BEHIND = 18;
const SENT_AHEAD = (STEEP_LANES - 1) * STEEP_LANE_SPACING - SENT_BEHIND;
/** The share changes by no more than this from one lane to the next, so that the wall ends in a slope along the shore and not in a corner. */
const ALONG = 0.3;
/**
 * From the wall's front end in, the foot of the face draws back by no more than this for each metre along the shore. The floor's climb ends within
 * 4 m, and with it the foot came back to the sea's own by 1.3 to 3 m for each metre: a crease that shone. Now the end takes 7 to 11 m.
 */
const FOOT_ALONG = 0.75;
/**
 * The crest goes over by no more than this from one lane to the next, m, 39 degrees off the way along the shore. A wave with two tops, where a higher one runs
 * up on it from behind, had one of them in this lane and the other in the next, up to 5.7 m apart: the wall between the two stood as a blade.
 */
const CREST_ALONG = 1.6;
/**
 * Two waves on one crest (`ONE_CREST`) would stand up as two walls one in the other. There one of them has its share whole and the other gives its own up, over
 * `over` s, where the first has at least `half` of the shape all of it; none where their crests are `apart` m further from each other.
 */
const GIVES = { apart: 5, over: 0.5, half: 0.5 } as const;
/**
 * More waves than places (`STEEP_SLOTS`): one whose wall is about to stand waited there until a leftover of another had faded to nothing by itself, up to 1.9 s, and
 * then stood in one step. So a wave that waits gets the place of the one with the least share, where that is `least` at most and `over` less than what it asks for
 * (`ask`): the leftover fades, and whoever got a place late grows in it. How fast hangs on the face: a share changes by `run` over the face's length a second, so
 * that none of its water goes more than some 0.1 m a step (0.14 m at the most on five seas). (In 0.2 s whatever its length, a leftover on a face of 13 m went 0.6 m in a step.) A wall that still
 * grows in is no leftover, however small. Where nobody waits nothing of this runs.
 */
const PLACES = { least: 0.25, over: 0.1, run: 5 } as const;
/**
 * A lane further than `before` m ahead of the reef can't stand up, and none that can asks it anything: it is there to tell whose a white is (`ON_CREST`).
 * So it goes on with its own pace and is measured only every `every` steps. Waves on the beach part cost a quarter so.
 */
const RESTS = { before: 12, every: 4 } as const;
/** The sea is looked through for white a part at a time, the whole of it in `every` steps; within `near` m of a front that can carry a wall in each step. */
const LOOK = { near: 8, every: 6 } as const;
/** The floor's share of a lane is the mean over the lanes less than this many away, the nearest counting most. */
const FLOOR_LANES = 3;

/** Nodes read in a lane: from `COLUMN_BACK` m seaward of where its crest is due. */
const COLUMN_BACK = 5;
const COLUMN = 27;
/**
 * The highest point of a lane's search for its crest is the window's rear edge: that slope is another wave's, running up from behind, where it still climbs `off` m
 * seaward of the place the crest is due at, while the lane stands there at more than `stands` of its own height. Its own height is what the lane has followed up to
 * the step before (`top` over `low`, 0.15 s late), so in a wave that falls quickly the water is already below that share of it, and the crest is sought as ever.
 */
const BEHIND = { off: 4, stands: 0.8 } as const;

/** Holds a line of crests to `most` m from each to the next: to the middle between the highest and the lowest line that keep to it. One that does already stays as it is, to the last digit. */
export function holdLine(line: Float64Array, most: number, high = line.slice(), low = line.slice()): void {
  high.set(line);
  low.set(line);
  const { length } = line;
  for (let n = 1; n < length; n += 1) { high[n] = Math.max(high[n], high[n - 1] - most); low[n] = Math.min(low[n], low[n - 1] + most); }
  for (let n = length - 2; n >= 0; n -= 1) { high[n] = Math.max(high[n], high[n + 1] - most); low[n] = Math.min(low[n], low[n + 1] + most); }
  for (let n = 0; n < length; n += 1) line[n] = 0.5 * (high[n] + low[n]);
}

/** The sea a steep face is read from: the drawn water's own nodes, one metre apart, and where it is breaking. */
export interface SteepSea {
  /** Any node's place across shore, z: the others lie whole metres from it. */
  readonly nodeZ: number;
  /** The drawn water's height, m, at the nodes from z on, `into.length` of them, on the line x. */
  column(x: number, z: number, into: Float64Array): void;
  stillDepthAt(x: number, z: number): number;
  /**
   * Each column's stretches of white: their most seaward place. Columns outside x `from` to `to` need not be told. Those within `LOOK.near` m of one of the
   * `fronts` are told as they are now; the others may be told as they were up to `LOOK.every` steps ago.
   */
  whites(visit: (x: number, z: number) => void, from?: number, to?: number, fronts?: readonly number[]): void;
}

interface Lane extends SteepLane {
  readonly x: number;
  live: boolean;
  /** The half-way place as followed, z, m, and what it has missed by, smoothed. */
  half: number;
  miss: number;
  /** The own face's length and half-way distance, smoothed once (`L` and `m` are smoothed again). */
  length: number;
  middle: number;
  /** How fast the foot's level is moving, m/s, and the share, 1/s. */
  sink: number;
  rise: number;
  stand: number;
  /** The wave's height over the still depth, smoothed. */
  high: number;
  climb: number;
  /** How fast the own face's length is changing, m/s. */
  stretch: number;
  /** How long ago it was measured, s (`RESTS`). */
  rested: number;
  /** The fastest its crest may run in under a wall, m/s; where it was sent last, z, m, and in which step; and how far that was behind its place, m (`RUNS_IN`). */
  most: number;
  sent: number;
  sentAt: number;
  behind: number;
  /** How high the face's foot stands over the lowest water ahead, of the whole height (`TERRACE`). */
  terrace: number;
  /** Its share as it was sent last (`EASES`). */
  given: number;
}

/** A wave's lanes by their number (x in lane spacings): a plain row, for they are asked for a thousand times a step. */
class LaneRow {
  private static readonly HALF = 256;
  private readonly row: (Lane | undefined)[] = new Array(2 * LaneRow.HALF).fill(undefined);
  /** The first and the last of them: every one between is there. NaN: none. */
  first = Number.NaN;
  last = Number.NaN;

  get(index: number): Lane | undefined { return index >= -LaneRow.HALF && index < LaneRow.HALF ? this.row[index + LaneRow.HALF] : undefined; }
  set(index: number, lane: Lane): void { this.row[index + LaneRow.HALF] = lane; }

  /** From now on those from `first` to `last`; the others are gone. */
  keep(first: number, last: number): void {
    for (let index = this.first; index <= this.last; index += 1) if (index < first || index > last) this.row[index + LaneRow.HALF] = undefined;
    this.first = Math.max(first, -LaneRow.HALF);
    this.last = Math.min(last, LaneRow.HALF - 1);
  }

  clear(): void {
    this.row.fill(undefined);
    this.first = this.last = Number.NaN;
  }

  some(is: (lane: Lane) => boolean): boolean {
    for (let index = this.first; index <= this.last; index += 1) { const lane = this.get(index); if (lane && is(lane)) return true; }
    return false;
  }
}

/** One wave's steep face, followed from its first white. */
class SteepWave {
  readonly lanes = new LaneRow();
  /** The numbers of the lane at the leading end and of the one just ahead of it, which tells how the wave as a whole grows. */
  middle = 0;
  nearest = 0;
  /** The shape's own leading end along shore, m, how fast it runs, m/s, and its slow pace. */
  front: number;
  speed: number = FOLLOW.start;
  pace: number = FOLLOW.first;
  /** Its pace over the last half second: whether the white runs at all. */
  running: number = FOLLOW.first;
  /** Whether the shape has run along with it. */
  ran = false;
  /** The crest at the leading end, z. */
  z: number;
  seen: number;
  /** The white's leading end this step (NaN: none seen), and its seaward edge there, z. */
  lead = Number.NaN;
  leadZ = 0;
  grown = 0;
  /** Whether the shape has stood whole beside the white; whether the wave has let go of it since, and what is left of it then, 1 to 0. */
  up = false;
  letGo = false;
  left = 1;
  /** When it first stood, s; and how far it gives way to each other wave where the two are on one crest, 0 to 1, by that wave's number (`GIVES`). */
  stoodAt = Infinity;
  readonly gives = new Map<number, number>();
  /** Its place in what is sent (-1: nothing of it has been steep yet). */
  slot = -1;

  /** Whether anything of it has been steep. */
  stood = false;

  /** Whether it is steep somewhere and has no place; and what a place for it would add to the walls that stand, as a share (`ask`). */
  waits = false;
  asks = 0;
  /** What is left of its share while it gives its place up, 1 to 0; the most share it has yet in a place it got late, and the longest face that this holds back, m. */
  stays = 1;
  comes = 1;
  long = 0;

  constructor(readonly id: number, readonly way: 1 | -1, x: number, z: number, public born: number) {
    this.front = x;
    this.z = z;
    this.seen = born;
  }

  /** Begins anew at (x, z), as if this were its first white. */
  begin(x: number, z: number, time: number): void {
    this.front = x;
    this.z = z;
    this.born = this.seen = time;
    this.speed = FOLLOW.start;
    this.pace = this.running = FOLLOW.first;
    this.ran = false;
    this.grown = 0;
    this.lanes.clear();
  }

  /** Where its crest is on the line x, z; NaN where it has no lane to tell. */
  crestAt(x: number): number { return this.lanes.get(Math.round(x / STEEP_LANE_SPACING))?.zc ?? Number.NaN; }

  /** Whether white at (x, z), past its lanes, is on its crest's line carried on. */
  reaches(x: number, z: number): boolean {
    const index = Math.round(x / STEEP_LANE_SPACING);
    const near = index < this.lanes.first ? this.lanes.first : this.lanes.last;
    const end = this.lanes.get(near);
    if (!end) return Math.abs(this.z - z) < ON_CREST;
    const inner = this.lanes.get(near + 4 * Math.sign(near - index));
    const far = Math.abs(x - end.x);
    const crest = end.zc + (inner ? ((end.zc - inner.zc) / (end.x - inner.x)) * (x - end.x) : 0);
    return Math.abs(crest - z) < Math.min(ON_CREST_MOST, ON_CREST + ON_CREST_FAR * far);
  }
}

/** How much two crests `off` m apart are one, 1 to 0. */
const onOneCrest = (off: number): number => 1 - smooth((Math.abs(off) - ONE_CREST) / GIVES.apart);

/** What `read` answers about a wave's face, for probes and tests. */
export interface SteepReading { id: number; slot: number; way: 1 | -1; front: number; lead: number; speed: number; grown: number; born: number }

/** Steps of lanes kept for the half height's travel: a fifth of a second (`STEEP_HALF_PACE`). */
const PAST = 12;
/** The same fifth of a second, s, for a sea whose steps are not all as long (`keepsTime`). */
const PAST_TIME = 0.2;

/**
 * The Canyon's steep face (`?canyonFace=steep`, off by default, never online): follows each wave's white along the reef and
 * writes the lanes of `SteepMap` beside it, all from the sea's own surface as drawn. It writes nothing back: the solver's
 * water, its breaking and its power stay as they are.
 *
 * Where it stands is one number, how hard the wave breaks here: the floor's climb along the wave's way (`CLIMB`), with the
 * wave high enough for its water (`STAND`). The terrace keeps the sea's own face.
 */
export class SteepFaceTracker {
  readonly lanes = new Float32Array(STEEP_FLOATS);
  readonly map = new SteepMap(this.lanes);
  private readonly strip = emptyLane();
  /** The lanes as they stood a step ago, how long that step was, s, and the steps so far: what a body on the face takes its movement from. */
  readonly before = new Float32Array(STEEP_FLOATS);
  since = 0;
  steps = 0;
  private readonly waves: SteepWave[] = [];
  private readonly fronts: number[] = [];
  private born = 0;
  private readonly node = new Float64Array(COLUMN);
  /** Where the first of them is, z, and the lane's crest with the surface each quarter metre ahead of it (NaN: not asked for yet). */
  private nodeFrom = 0;
  private crest = 0;
  private readonly quarters = new Float64Array(72);
  private readonly sent = emptyLane();
  private readonly shares = new Float64Array(STEEP_LANES);
  private readonly crests = new Float64Array(STEEP_LANES);
  /** Whether the wave at hand is old enough for its lanes to look for a crest ahead (`CLIMBS.settles`). */
  private settled = false;
  private readonly high = new Float64Array(STEEP_LANES);
  private readonly deep = new Float64Array(STEEP_LANES);
  /** What `giveWay` leaves of each lane's share, by slot. */
  private readonly left = new Float64Array(STEEP_SLOTS * STEEP_LANES);
  private readonly order = new SteepOrder();

  /**
   * @param way which way the white runs along shore
   * @param run along shore, x: a wave whose white is first seen past `from` gets no face, `reef` is where the reef begins
   * (nothing stands before it, all may `REEF_IN` m on: the terrace's outer edge is a climb too), and `to` is where the white ends
   */
  /** What the wall's water is reckoned from (`SteepPatch.halfPace`): then the lanes of the last fifth of a second are kept, and `earlier` are those from `past` s ago. */
  halfPace = false;
  /** With it, `SteepPatch.facePace`. */
  facePace = false;
  /** `?seaStep=long`: that fifth of a second is counted in time, not in steps. */
  keepsTime = false;
  earlier: Float32Array = this.before;
  past = 0;
  private readonly kept: { lanes: Float32Array; since: number }[] = [];

  constructor(private readonly way: 1 | -1, private readonly run: { readonly from: number; readonly reef: number; readonly to: number }) {}

  reset(): void {
    this.waves.length = 0;
    this.lanes.fill(0);
    this.before.fill(0);
    this.kept.length = this.past = 0;
    this.order.reset();
    this.since = 0;
    this.steps += 1;
  }

  get live(): boolean { return this.map.live; }

  /** How much of a wave whose crest is at (x, z) stands up as the steep face, 0 to 1: what the foam engine asks (`SteepStrip`). */
  stripAt(x: number, z: number): number {
    const { strip } = this;
    let most = 0;
    for (let slot = 0; slot < STEEP_SLOTS; slot += 1) if (this.map.laneAt(slot, x, strip) && Math.abs(z - strip.zc) < STRIP_NEAR) most = Math.max(most, Math.min(1, strip.g));
    return most;
  }

  read(): SteepReading[] {
    return this.waves.map(({ id, slot, way, front, lead, speed, grown, born }) => ({ id, slot, way, front, lead, speed, grown, born }));
  }

  /** After a step of the sea, `dt` s long, at `time`. */
  update(sea: SteepSea, time: number, dt: number): void {
    this.follow(sea, time);
    for (let n = this.waves.length - 1; n >= 0; n -= 1) {
      const wave = this.waves[n];
      if (time - wave.seen > LOST.gone) { this.waves.splice(n, 1); for (const { gives } of this.waves) gives.delete(wave.id); }
      else this.step(wave, sea, time, dt);
    }
    this.before.set(this.lanes);
    this.since = dt;
    if (this.halfPace) {
      const { kept } = this, last = !this.keepsTime && kept.length >= PAST ? kept.pop()! : { lanes: new Float32Array(STEEP_FLOATS), since: 0 };
      last.lanes.set(this.lanes);
      last.since = 0;
      kept.unshift(last);
      for (const entry of kept) entry.since += dt;
      if (this.keepsTime) while (kept.length > 1 && kept[kept.length - 2].since > PAST_TIME - 1e-6) kept.pop();
      this.earlier = kept[kept.length - 1].lanes;
      this.past = kept[kept.length - 1].since;
    }
    this.steps += 1;
    this.lanes.fill(0);
    this.places(dt);
    for (const wave of this.waves) this.write(wave);
    this.ask();
    this.giveWay(dt);
    this.order.rank(this.lanes);
  }

  /**
   * The wave whose crest the white at (x, z) is on: the nearest crest of those that have a lane there, and of the waves on it, for several can
   * follow one, the oldest whose wall stands; without a wall the oldest. (A wave that never stood, or that has let go of its wall, lives on by the
   * white of every wave that passes its end; as the oldest it took the white of a real wall, which was then lost.) Only then a crest's line carried
   * on past its wave's lanes: by it an old wave, long at the reef's end, took the white at a younger one's end, 1 m from its crest, and the wall
   * there sank and stood up again in some 2 s.
   */
  private owner(x: number, z: number): SteepWave | undefined {
    let crest = Number.NaN, off = ON_CREST;
    for (const wave of this.waves) {
      const own = wave.crestAt(x), away = Math.abs(own - z);
      if (away < off) { off = away; crest = own; }
    }
    const on = (wave: SteepWave): boolean => Math.abs(wave.crestAt(x) - crest) < ONE_CREST;
    return this.waves.find((wave) => wave.up && !wave.letGo && on(wave)) ?? this.waves.find(on) ?? this.waves.find((wave) => Number.isNaN(wave.crestAt(x)) && wave.reaches(x, z));
  }

  /** The white, column by column, to the wave whose crest it is on: the furthest along leads. */
  private follow(sea: SteepSea, time: number): void {
    const { way, run, waves, fronts } = this;
    fronts.length = 0;
    for (const wave of waves) {
      wave.lead = Number.NaN;
      if ((run.reef - wave.front) * way < RESTS.before) fronts.push(wave.front);
    }
    sea.whites((x, z) => {
      if (z > -WHITE_TO || (x - run.to) * way > 0) return;
      let wave = this.owner(x, z);
      if (!wave) {
        if (z > -BORN_TO || (x - run.from) * way > 0) return;
        this.born += 1;
        wave = new SteepWave(this.born, way, x, z, time);
        waves.push(wave);
      }
      if (!((wave.lead - x) * way >= 0)) { wave.lead = x; wave.leadZ = z; }
    }, way > 0 ? -Infinity : run.to, way > 0 ? run.to : Infinity, fronts);
  }

  private step(wave: SteepWave, sea: SteepSea, time: number, dt: number): void {
    const { way } = wave;
    // A first patch far back, and then the white itself further along: as long as nothing of the shape is there, the wave begins again where the white is (and only where one may begin).
    if (!wave.stood && (wave.lead - wave.front) * way > AGAIN && (wave.lead - this.run.from) * way <= 0) wave.begin(wave.lead, wave.leadZ, time);
    if (Number.isFinite(wave.lead)) {
      wave.seen = time;
      const miss = (wave.lead - wave.front) * way;
      wave.speed = limit(wave.speed + (miss * FOLLOW.pull - (wave.speed - wave.pace) * FOLLOW.ease) * dt, 0, FOLLOW.fastest);
      wave.pace = Math.max(FOLLOW.slowest, wave.pace + ((wave.speed - wave.pace) * dt) / FOLLOW.slow);
      wave.front += way * wave.speed * dt;
    } else {
      if (time - wave.seen > LOST.run) wave.speed -= (wave.speed * dt) / LOST.rest;
      wave.front += way * wave.speed * dt;
    }
    const life = smooth((time - wave.born) / BIRTH) * (1 - smooth((time - wave.seen - LOST.hold) / LOST.fade));
    const middle = Math.round(wave.front / STEEP_LANE_SPACING);
    const back = Math.round(KEPT_BEHIND / STEEP_LANE_SPACING), ahead = Math.round(KEPT_AHEAD / STEEP_LANE_SPACING);
    wave.lanes.keep(middle - (way > 0 ? back : ahead), middle + (way > 0 ? ahead : back));
    const { first, last } = wave.lanes;
    wave.running += (wave.speed - wave.running) * Math.min(1, dt / RUNS.tau);
    if (wave.grown > 0.3 && wave.running > RUNS.full) wave.ran = true;
    const runs = wave.ran ? smooth((wave.running - RUNS.from) / (RUNS.full - RUNS.from)) : 1;
    wave.middle = middle;
    wave.nearest = Math.round((wave.front + 2 * way) / STEEP_LANE_SPACING);
    const near = wave.lanes.get(wave.nearest);
    wave.grown = limit(wave.grown + limit((near ? this.climbShare(near) * runs : 0) - wave.grown, -dt / FADE, dt / GROW), 0, 1);
    if (near?.live && near.g > STAYS.whole && !wave.up) { wave.up = true; wave.stoodAt = time; }
    if (wave.up && ((near?.live && near.high < STAYS.from) || life * wave.grown < 0.05)) wave.letGo = true;
    if (wave.letGo) wave.left = Math.max(0, wave.left - dt / STAYS.over);
    const own = life * smooth(wave.grown) * smooth(wave.left);
    wave.z += 5.5 * dt;
    this.settled = time - wave.born > CLIMBS.settles;
    // From the lane at the leading end outward, each lane's crest sought from its neighbour's.
    const start = this.measure(wave, middle, wave.z, own, sea, dt);
    wave.z = start;
    let z = start;
    for (let index = middle + 1; index <= last; index += 1) z = this.measure(wave, index, z, own, sea, dt);
    z = start;
    for (let index = middle - 1; index >= first; index -= 1) z = this.measure(wave, index, z, own, sea, dt);
  }

  /** The sea's surface along the lane at `x`, for a crest that is due at `z`. */
  private look(sea: SteepSea, x: number, z: number): void {
    this.nodeFrom = Math.floor(z - COLUMN_BACK - sea.nodeZ) + sea.nodeZ;
    sea.column(x, this.nodeFrom, this.node);
  }

  /**
   * The crest of a lane whose highest water lies at its window's seaward end, z: there, or if that is another wave's slope the highest crest within the window, and on a
   * shoulder that has none where its crest is due. (Outside `measure`: it is seldom asked, and inside, V8 threw the whole of `measure` back to its slow code each time it
   * was, two times a second on Big 1, for the same answer.)
   */
  private keeps(due: number, lane: Lane): number {
    if (!(this.eta(due - BEHIND.off) > this.eta(due - BEHIND.off + 0.5) && this.eta(due) > lane.low + BEHIND.stands * (lane.top - lane.low))) return due - 2.5;
    let best = -Infinity, crest = due;
    for (let j = -4; j <= 4; j += 1) {
      const at = due + 0.5 * j, v = this.eta(at);
      if (v > best && v > this.eta(at - 0.5) && v >= this.eta(at + 0.5)) { best = v; crest = at; }
    }
    return crest;
  }

  /** From a place on the lane at hand up to the highest one ahead of it (`CLIMBS`), z; the place itself where the water ahead goes down. */
  private climbs(from: number, dip: number): number {
    const here = this.eta(from);
    let least = here, most = here + 0.02, top = from;
    for (let n = 1; n <= 2 * CLIMBS.ahead; n += 1) {
      const v = this.eta(from + 0.5 * n);
      if (v > most) { most = v; top = from + 0.5 * n; }
      least = Math.min(least, v);
      if (least < here - dip || v < most - dip) break;
    }
    return top;
  }

  /** The drawn surface on the lane at hand: the cubic through its nodes. */
  private eta(z: number): number {
    const { node } = this, s = limit(z - this.nodeFrom, 1, COLUMN - 2.001), k = Math.floor(s), t = s - k, t2 = t * t, t3 = t2 * t;
    return 0.5 * ((-t3 + 2 * t2 - t) * node[k - 1] + (3 * t3 - 5 * t2 + 2) * node[k] + (-3 * t3 + 4 * t2 + t) * node[k + 1] + (t3 - t2) * node[k + 2]);
  }

  /** The same `n` quarter metres ahead of its crest, each worked out once a lane. */
  private ahead(n: number): number {
    const v = this.quarters[n];
    return v === v ? v : (this.quarters[n] = this.eta(this.crest + 0.25 * n));
  }

  private climbShare(lane: Lane): number { return smooth((lane.climb - CLIMB.from) / (CLIMB.full - CLIMB.from)); }

  /** The floor's share for the lane `index`: the mean of what the lanes round it ask for. */
  private floorShare(wave: SteepWave, index: number): number {
    let sum = 0, all = 0;
    for (let n = 1 - FLOOR_LANES; n < FLOOR_LANES; n += 1) {
      const lane = wave.lanes.get(index + n);
      if (!lane?.live) continue;
      const weight = FLOOR_LANES - Math.abs(n);
      sum += weight * this.climbShare(lane);
      all += weight;
    }
    return all > 0 ? sum / all : 0;
  }

  /** One lane from the sea's own surface across shore; answers where its crest is, z. */
  private measure(wave: SteepWave, index: number, guess: number, own: number, sea: SteepSea, dt: number): number {
    const { way } = wave;
    const x = index * STEEP_LANE_SPACING;
    let lane = wave.lanes.get(index);
    if (!lane) wave.lanes.set(index, lane = { x, live: false, zc: guess, L: 9, m: 4, top: 0, low: 0, d: 0, g: 0, c: 5.5, half: 0, miss: 0, length: 9, middle: 4, sink: 0, stretch: 0, rise: 0, stand: 0, high: 0, climb: 0, rested: 0, most: 0, sent: 0, sentAt: -1, behind: 0, terrace: 0, given: 0 });
    let fresh = !lane.live;
    const before = (at: number): boolean => (this.run.reef - at) * way > RESTS.before;
    const rests = before(wave.front) || (before(x) && index !== wave.nearest && index !== wave.middle);
    if (!fresh && rests && (index + this.steps) % RESTS.every !== 0) {
      lane.rested += dt;
      lane.zc += lane.c * dt;
      return lane.zc;
    }
    let due = fresh ? guess : lane.zc + lane.c * dt;
    dt += lane.rested;
    lane.rested = 0;
    this.look(sea, x, due);
    if (this.settled && lane.g === 0 && guess - due > BREAKS.from && guess - due < BREAKS.to && this.eta(guess) > this.eta(due)) {
      fresh = true;
      this.look(sea, x, due = guess);
    }
    // The crest: the highest point within 2.5 m of where it is due, placed by the parabola through it and a metre either side.
    let best = -Infinity, z1 = due;
    for (let j = -5; j <= 5; j += 1) {
      const v = this.eta(due + 0.5 * j);
      if (v > best) { best = v; z1 = due + 0.5 * j; }
    }
    if (!fresh && z1 === due - 2.5) z1 = this.keeps(due, lane);
    if (this.settled) z1 = this.climbs(z1, CLIMBS.dip * Math.max(CLIMBS.least, lane.top - lane.low));
    const a = this.eta(z1 - 1), b = this.eta(z1), e = this.eta(z1 + 1), bend = a - 2 * b + e;
    const z = z1 + (bend < -1e-6 ? limit((0.5 * (a - e)) / bend, -0.7, 0.7) : 0);
    const top = b + (bend < -0.01 ? Math.min(0.15, (a - e) ** 2 / (-8 * bend)) : 0);
    this.quarters.fill(Number.NaN);
    this.crest = z;
    // The foot: the lowest water ahead before the next wave. A small wave that this one runs up on is no foot (`HUMP`). `n` counts quarter metres from the crest.
    let low = top, nLow = 0, hump = 0;
    for (let n = 4; n <= 60; n += 2) {
      const v = this.ahead(n);
      if (v < low - (hump > HUMP.least ? HUMP.deeper * (top - low) : 0.004)) { low = v; nLow = n; hump = 0; } else {
        hump = Math.max(hump, v - low);
        if (hump > Math.max(HUMP.least, HUMP.share * (top - low))) break;
      }
    }
    let lowest = low;
    for (let n = 4; n <= 4 * TERRACE.reach; n += 2) lowest = Math.min(lowest, this.ahead(n));
    const H = top - low;
    // The own face's length (a little past where 4 % of the height is left) and where it has half its height.
    let L = 1.5, m = 0.7;
    let upper = true;
    for (let n = 1; n <= nLow; n += 1) {
      const v = this.ahead(n);
      if (upper && v > low + 0.5 * H) m = 0.25 * n; else upper = false;
      if (v > low + 0.04 * H) L = 0.25 * n;
    }
    L = limit(1.12 * L, 2.5, 16);
    // The foot's level is the lowest water on the face as long as it is taken to be: a level from further on would leave a step up again at its end.
    let foot = low;
    if (!fresh) {
      foot = top;
      for (let n = 2; 0.25 * n < lane.L + 0.5; n += 2) foot = Math.min(foot, this.ahead(n));
    }
    // The half-way place against the lane's settled levels, between two samples: the steep part of the face tells it far more exactly than the flat top tells the crest.
    const level = fresh ? 0.5 * (low + top) : 0.5 * (lane.low + lane.top);
    let half = z + m;
    for (let n = 0; n < nLow + 4; n += 1) {
      const v0 = this.ahead(n), v1 = this.ahead(n + 1);
      if (v0 >= level && v1 < level) { half = z + 0.25 * n + (0.25 * (v0 - level)) / (v0 - v1); break; }
    }
    m = limit(half - z, 0.22 * L, 0.72 * L);
    const depth = Math.min(sea.stillDepthAt(x, z), sea.stillDepthAt(x, z + CLIMB.ahead));
    const share = (tau: number) => (fresh ? 1 : Math.min(1, dt / tau));
    const climbAt = (from: number) => (sea.stillDepthAt(x, from - CLIMB.seaward) - sea.stillDepthAt(x, from + CLIMB.ahead)) / (CLIMB.seaward + CLIMB.ahead);
    const climb = Math.max(climbAt(lane.zc), climbAt(lane.zc + CLIMB.early));
    if (fresh) {
      lane.live = true;
      lane.length = L;
      lane.middle = m;
      lane.half = half;
      lane.miss = 0;
      lane.top = top;
      lane.low = low;
      lane.sink = 0;
      lane.stretch = 0;
    } else {
      lane.stretch += (limit((L - lane.length) / STRETCH_OUT.tau, -STRETCH_OUT.shrink, STRETCH_OUT.grow) - lane.stretch) * share(STRETCH_OUT.turn);
      lane.length += lane.stretch * dt;
      lane.middle += (m - lane.middle) * share(0.4);
      const at = lane.half + lane.c * dt;
      lane.miss += (half - at - lane.miss) * Math.min(1, dt / 0.2);
      lane.half = at + 3 * lane.miss * dt;
      lane.c = limit(lane.c + 1.8 * lane.miss * dt, 3, 9);
      lane.top += (top - lane.top) * share(0.15);
      // The foot's level moves no faster than 0.6 m/s and takes 0.2 s to turn: a trough can jump from one dip to the next.
      lane.sink += (limit((foot - lane.low) / 0.3, -0.6, 0.6) - lane.sink) * share(0.2);
      lane.low += lane.sink * dt;
    }
    lane.terrace += ((lane.low - lowest) / Math.max(0.3, lane.top - lowest) - lane.terrace) * share(TERRACE.tau);
    lane.L += (lane.length - lane.L) * share(0.4);
    lane.m += (lane.middle - lane.m) * share(0.4);
    lane.zc = lane.half - lane.m;
    lane.most = RUNS_IN.times * Math.sqrt(9.81 * Math.max(RUNS_IN.shallowest, depth + lane.top - lane.low));
    lane.climb += (climb - lane.climb) * share(CLIMB.tau);
    const high = (lane.top - lane.low) / Math.max(0.3, depth);
    lane.high += (high - lane.high) * share(STAND.tau);
    let stand = smooth((high - STAND.from) / (STAND.full - STAND.from));
    if (wave.up) stand = Math.max(stand, smooth((high - STAYS.from) / (STAYS.full - STAYS.from)));
    lane.stand += Math.max((stand - lane.stand) * share(STAND.tau), wave.up && !fresh ? -dt / STAYS.over : -1);
    const ahead = (x - wave.front) * way - (wave.speed * 2) / SHARE.quick;
    const off = Math.abs(lane.miss) + (lane.sentAt === this.steps ? lane.behind : 0);
    const want = own === 0 ? 0 : own * (1 - smooth((off - WAITS.from) / WAITS.over)) * (1 - smooth((lane.terrace - TERRACE.from) / TERRACE.over)) * lane.stand * this.floorShare(wave, index) * steepReach(ahead)
      * smooth(((x - this.run.reef) * way) / REEF_IN) * smooth((lane.top - lane.low - FACE.from) / FACE.span) * smooth((-lane.zc - SHORE.from) / SHORE.span);
    lane.rise = limit(lane.rise + (SHARE.quick * SHARE.quick * (want - lane.g) - 2 * SHARE.quick * lane.rise) * dt, -SHARE.rate, SHARE.rate);
    lane.g = Math.min(1, lane.g + lane.rise * dt);
    if (lane.g < SHARE.none && want < SHARE.none) { lane.g = 0; lane.rise = 0; }
    return z;
  }

  /** Who gets a place late, and who gives one up for it (`PLACES`), from what each sent and asked for in the last step. */
  private places(dt: number): void {
    const { waves, before } = this;
    if (!waves.some((wave) => wave.waits || wave.stays < 1 || wave.comes < 1)) return;
    const holders = waves.filter((wave) => wave.slot >= 0).map((wave) => {
      let has = 0, moves = 0;
      for (let n = 0, o = wave.slot * STEEP_SLOT_FLOATS + STEEP_HEAD; n < STEEP_LANES; n += 1, o += STEEP_LANE_STRIDE) {
        has = Math.max(has, before[o + 6]);
        moves = Math.max(moves, before[o + 6] * before[o + 1]);
      }
      return { wave, has, step: moves > 0 ? (PLACES.run * dt * wave.stays) / moves : 1 };
    });
    const leftovers = holders.filter(({ wave }) => wave.comes === 1).sort((a, b) => a.has - b.has);
    const leaves = new Set<SteepWave>();
    for (const wave of waves.filter((one) => one.waits).sort((a, b) => b.asks - a.asks)) {
      let slot = 0;
      while (slot < STEEP_SLOTS && waves.some((other) => other.slot === slot)) slot += 1;
      if (slot === STEEP_SLOTS) {
        const least = leftovers[0];
        if (!least || least.has > PLACES.least || least.has > wave.asks - PLACES.over) break;
        leftovers.shift();
        least.wave.stays -= least.step;
        if (least.wave.stays > 0) { leaves.add(least.wave); continue; }
        slot = least.wave.slot;
        least.wave.slot = -1;
        least.wave.stays = 1;
      }
      wave.slot = slot;
      wave.stood = true;
      wave.waits = false;
      wave.asks = 0;
    }
    for (const { wave, step } of holders) if (wave.slot >= 0 && wave.stays < 1 && !leaves.has(wave)) wave.stays = Math.min(1, wave.stays + step);
    for (const wave of waves) if (wave.slot >= 0 && wave.comes < 1) wave.comes = wave.long > 0 ? Math.min(1, wave.comes + (PLACES.run * dt) / wave.long) : 1;
  }

  /**
   * What each wave without a place asks for: the most its wall would add to those on its crest that have a place, or that ask for more. Several numbers
   * can follow one crest, and one place is enough for it. (Each asked for itself, and two of one crest took the place from each other 13 times in 1.4 s.)
   */
  private ask(): void {
    const { waves, shares, crests } = this;
    if (!waves.some((wave) => wave.waits)) return;
    const walls: { wave: SteepWave; first: number; shares: Float32Array; crests: Float32Array; most: number }[] = [];
    for (const wave of waves) {
      wave.asks = 0;
      if (!(wave.waits || wave.slot >= 0) || !this.shape(wave, true)) continue;
      walls.push({ wave, first: this.firstLane(wave), shares: Float32Array.from(shares), crests: Float32Array.from(crests), most: Math.max(...shares) });
    }
    walls.sort((a, b) => Number(a.wave.waits) - Number(b.wave.waits) || b.most - a.most);
    walls.forEach((wall, at) => {
      if (!wall.wave.waits) return;
      for (let n = 0; n < STEEP_LANES; n += 1) {
        let there = 0;
        for (let o = 0; o < at; o += 1) {
          const other = walls[o], k = wall.first + n - other.first;
          if (k >= 0 && k < STEEP_LANES) there = Math.max(there, other.shares[k] * onOneCrest(wall.crests[n] - other.crests[k]));
        }
        wall.wave.asks = Math.max(wall.wave.asks, wall.shares[n] - there);
      }
    });
  }

  /** The number of the first lane that is sent. */
  private firstLane(wave: SteepWave): number {
    const behind = Math.round(SENT_BEHIND / STEEP_LANE_SPACING), middle = Math.round(wave.front / STEEP_LANE_SPACING);
    return wave.way > 0 ? middle - behind : middle + behind - (STEEP_LANES - 1);
  }

  /** The share and the crest of each lane as they are sent, into `shares` and `crests` (`whole`: as they would be, had the wave its place all along); whether all of them are there. */
  private shape(wave: SteepWave, whole = false): boolean {
    const { shares, crests } = this, first = this.firstLane(wave);
    const most = whole ? 1 : wave.comes, left = whole ? 1 : wave.stays;
    let long = 0;
    for (let n = 0; n < STEEP_LANES; n += 1) {
      const lane = wave.lanes.get(first + n);
      if (!lane?.live) return false;
      crests[n] = lane.zc;
      // The outer three lanes on each side carry nothing, whatever is still fading there: the strip's end is drawn from them.
      const ahead = (lane.x - wave.front) * wave.way;
      shares[n] = lane.g * smooth((ahead + SENT_BEHIND - 5) / 3) * smooth((SENT_AHEAD - 5 - ahead) / 3);
      if (left < 1) shares[n] *= left;
      if (shares[n] > wave.comes) long = Math.max(long, lane.L);
      if (shares[n] > most) shares[n] = most;
    }
    wave.long = long;
    // In from the wall's front end, and in from its back end under the foam.
    const from = wave.way > 0 ? STEEP_LANES - 1 : 0;
    let back = 0;
    for (let n = 1; n < STEEP_LANES; n += 1) {
      const k = from - wave.way * n, { L, top, low } = wave.lanes.get(first + k)!;
      const long = Math.log(L / steepTarget(1, Math.max(STEEP_LEAST, top - low))), foot = L - back - FOOT_ALONG * STEEP_LANE_SPACING;
      if (long > 0 && foot > 0) shares[k] = Math.min(shares[k], Math.log(L / foot) / long);
      shares[k] = Math.min(shares[k], shares[k + wave.way] + ALONG);
      back = L * (1 - Math.exp(-shares[k] * long));
    }
    for (let n = STEEP_LANES - 2; n >= 0; n -= 1) { const k = from - wave.way * n; shares[k] = Math.min(shares[k], shares[k - wave.way] + ALONG); }
    holdLine(crests, CREST_ALONG, this.high, this.deep);
    return true;
  }

  /** The shares as they are sent (`EASES`). The outer three lanes on each side stay without any. */
  private ease(wave: SteepWave): void {
    const { shares } = this, first = this.firstLane(wave), way = Math.min(1, this.since / EASES.tau);
    for (let n = 0; n < STEEP_LANES; n += 1) {
      const lane = wave.lanes.get(first + n)!, asked = shares[n];
      if (lane.sentAt === this.steps - 1) shares[n] = lane.given + (asked - lane.given) * way;
      if (n < 3 || n >= STEEP_LANES - 3 || (asked === 0 && shares[n] < EASES.least)) shares[n] = 0;
      lane.given = shares[n];
    }
  }

  /** Holds the crests as they are about to be sent to the pace a wall may run in at (`RUNS_IN`). */
  private holdPace(wave: SteepWave): void {
    const { shares, crests } = this, first = this.firstLane(wave);
    for (let n = 0; n < STEEP_LANES; n += 1) {
      const lane = wave.lanes.get(first + n)!, place = crests[n];
      let near = 0;
      for (let k = Math.max(0, n - RUNS_IN.beside); k <= Math.min(STEEP_LANES - 1, n + RUNS_IN.beside); k += 1) near = Math.max(near, shares[k]);
      if (near > RUNS_IN.share && lane.sentAt === this.steps - 1) crests[n] = Math.min(place, lane.sent + lane.most * this.since);
      lane.sent = crests[n];
      lane.sentAt = this.steps;
      lane.behind = Math.abs(lane.zc - crests[n]);
    }
  }

  /** The lanes round the white into the wave's slot; none while nothing of it is steep. */
  private write(wave: SteepWave): void {
    const { lanes } = this;
    if (wave.slot < 0) {
      if (!wave.lanes.some((lane) => lane.g > 0)) { wave.waits = false; wave.asks = 0; return; }
      let slot = 0;
      while (slot < STEEP_SLOTS && this.waves.some((other) => other.slot === slot)) slot += 1;
      // None free, or it has waited: then its turn is told by `places`.
      if (slot === STEEP_SLOTS || wave.waits) { wave.waits = true; wave.comes = 0; return; }
      wave.slot = slot;
      wave.stood = true;
      wave.comes = 1;
    }
    if (!this.shape(wave)) return;
    this.ease(wave);
    this.holdPace(wave);
    const head = wave.slot * STEEP_SLOT_FLOATS, first = this.firstLane(wave);
    let zMin = Infinity, zMax = -Infinity;
    const { sent, shares, crests } = this;
    for (let n = 0; n < STEEP_LANES; n += 1) {
      const lane = wave.lanes.get(first + n)!;
      sent.zc = crests[n]; sent.L = lane.L; sent.m = lane.m; sent.top = lane.top; sent.low = lane.low; sent.c = lane.c;
      sent.g = shares[n];
      sent.d = steepForward(sent, KEEP);
      writeLane(lanes, head + STEEP_HEAD + n * STEEP_LANE_STRIDE, sent);
      if (sent.g > 0) {
        zMin = Math.min(zMin, sent.zc - STEEP_BACK);
        zMax = Math.max(zMax, sent.zc + lane.L + STEEP_AHEAD);
      }
    }
    // Nothing of it is steep any more: its place is free (`count` 0 tells a reader to look no further).
    if (!(zMin < zMax)) { wave.slot = -1; return; }
    lanes[head] = first * STEEP_LANE_SPACING;
    lanes[head + 1] = STEEP_LANES;
    lanes[head + 2] = zMin;
    lanes[head + 3] = zMax;
    lanes[head + 4] = wave.front;
    lanes[head + 5] = wave.way;
    lanes[head + 6] = wave.id;
  }

  /**
   * Of two waves on one crest the one whose wall stands keeps it there, of two such the one that stood up first, and while none stands the older. They are two
   * numbers for one and the same water, as the white of the one behind has run up on the one in front, and stood each in the other's face.
   */
  private giveWay(dt: number): void {
    const { waves, lanes, left, sent } = this, stood = (wave: SteepWave): number => (wave.up && !wave.letGo ? wave.stoodAt : Infinity);
    left.fill(1);
    let any = false;
    for (const wave of waves) for (const other of waves) {
      if (wave === other || wave.slot < 0 || other.slot < 0) continue;
      const own = stood(wave), its = stood(other), gives = own === its ? other.id < wave.id : its < own;
      const was = wave.gives.get(other.id), way = was === undefined ? (gives ? 1 : 0) : limit(was + (gives ? dt : -dt) / GIVES.over, 0, 1);
      wave.gives.set(other.id, way);
      if (way === 0) continue;
      const head = wave.slot * STEEP_SLOT_FLOATS, there = other.slot * STEEP_SLOT_FLOATS, shift = Math.round((lanes[head] - lanes[there]) / STEEP_LANE_SPACING);
      for (let n = Math.max(0, -shift); n < STEEP_LANES && n + shift < STEEP_LANES; n += 1) {
        const o = head + STEEP_HEAD + n * STEEP_LANE_STRIDE, p = there + STEEP_HEAD + (n + shift) * STEEP_LANE_STRIDE;
        const near = onOneCrest(lanes[o] - lanes[p]);
        if (!(near > 0) || !(lanes[o + 6] > 0) || !(lanes[p + 6] > 0)) continue;
        left[wave.slot * STEEP_LANES + n] *= 1 - way * near * smooth(lanes[p + 6] / GIVES.half);
        any = true;
      }
    }
    if (!any) return;
    for (let n = 0; n < left.length; n += 1) {
      if (left[n] === 1) continue;
      const o = Math.floor(n / STEEP_LANES) * STEEP_SLOT_FLOATS + STEEP_HEAD + (n % STEEP_LANES) * STEEP_LANE_STRIDE;
      readLane(lanes, o, sent);
      sent.g *= left[n];
      sent.d = steepForward(sent, KEEP);
      writeLane(lanes, o, sent);
    }
  }
}

/** The solver's water as the page draws it: its render nodes, one metre apart from the tank's offshore edge. */
export function solverSteepSea(solver: BoussinesqSolver, nodeZ: number): SteepSea {
  const { nx, nz, dx, xCenters, zCenters, h, bed, breakingStrength, restLevel } = solver;
  let from = 0;
  while (from < nz - 1 && zCenters[from] < -245) from += 1;
  let to = from;
  while (to < nz && zCenters[to] <= -WHITE_TO) to += 1;
  // Each column's last white in this look, and its stretches so far: the grid is gone through row by row, as it lies in memory, and told column by column.
  const most = Math.ceil((zCenters[to - 1] - zCenters[from]) / STRETCH) + 1, last = new Float64Array(nx), count = new Uint8Array(nx), found = new Float64Array(nx * most);
  let asked = 0, turn = -1;
  /** Looks through the columns from `west` to before `east`. */
  const look = (west: number, east: number): void => {
    if (east <= west) return;
    last.fill(-Infinity, west, east);
    count.fill(0, west, east);
    for (let row = from; row < to; row += 1) {
      const z = zCenters[row], end = row * nx + east;
      for (let cell = row * nx + west; cell < end; cell += 1) {
        if (!(breakingStrength[cell] > WHITE) || !(h[cell] > 0.05) || !(restLevel - bed[cell] > WHITE_DEPTH)) continue;
        const column = cell - row * nx;
        if (z - last[column] >= STRETCH) found[column * most + count[column]++] = z;
        last[column] = z;
      }
    }
  };
  return {
    nodeZ,
    // As `solver.sampleCentered` has the water and the bed, in one walk down the line.
    column(x, z, into) {
      const gx = Math.min(nx - 1, Math.max(0, (x - xCenters[0]) / dx)), ix = Math.min(nx - 2, Math.floor(gx)), tx = gx - ix;
      let row = solver.rowBelow(z);
      for (let k = 0; k < into.length; k += 1) {
        const at = z + k;
        while (row < nz - 2 && zCenters[row + 1] <= at) row += 1;
        const tz = Math.min(1, Math.max(0, (at - zCenters[row]) / (zCenters[row + 1] - zCenters[row]))), i = row * nx + ix, j = i + nx;
        into[k] = (h[i] * (1 - tx) + h[i + 1] * tx) * (1 - tz) + (h[j] * (1 - tx) + h[j + 1] * tx) * tz
          + ((bed[i] * (1 - tx) + bed[i + 1] * tx) * (1 - tz) + (bed[j] * (1 - tx) + bed[j + 1] * tx) * tz);
      }
    },
    // As `solver.sampleCentered` too, the row found from the last one asked for.
    stillDepthAt(x, z) {
      const gx = Math.min(nx - 1, Math.max(0, (x - xCenters[0]) / dx)), ix = Math.min(nx - 2, Math.floor(gx)), tx = gx - ix;
      while (asked < nz - 2 && zCenters[asked + 1] <= z) asked += 1;
      while (asked > 0 && zCenters[asked] > z) asked -= 1;
      const tz = Math.min(1, Math.max(0, (z - zCenters[asked]) / (zCenters[asked + 1] - zCenters[asked]))), i = asked * nx + ix, j = i + nx;
      return restLevel - ((bed[i] * (1 - tx) + bed[i + 1] * tx) * (1 - tz) + (bed[j] * (1 - tx) + bed[j + 1] * tx) * tz);
    },
    whites(visit, xFrom = -Infinity, xTo = Infinity, fronts) {
      let west = 1, east = nx - 1;
      while (west < east && xCenters[west] < xFrom) west += 1;
      while (east > west && xCenters[east - 1] > xTo) east -= 1;
      const wide = Math.ceil((east - west) / LOOK.every);
      if (!fronts || turn < 0) look(west, east); else {
        const start = west + turn * wide, end = Math.min(east, start + wide);
        look(start, end);
        for (const front of fronts) {
          const middle = Math.round((front - xCenters[0]) / dx), reach = Math.round(LOOK.near / dx), first = Math.max(west, middle - reach), last = Math.min(east, middle + reach + 1);
          look(first, Math.min(last, start));
          look(Math.max(first, end), last);
        }
      }
      turn = (turn + 1) % LOOK.every;
      for (let column = west; column < east; column += 1) for (let n = 0; n < count[column]; n += 1) visit(xCenters[column], found[column * most + n]);
    },
  };
}
