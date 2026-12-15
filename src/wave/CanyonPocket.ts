import type { ShallowWaterSolver } from './ShallowWaterSolver';
import type { SpillingFront } from './SpillingFront';
import {
  AHEAD, BACK_FAR, BACK_NEAR, EDGE_DOWN, EDGE_UP, MAX_K, POCKET_FLOATS, POCKET_HEAD, POCKET_LANES, POCKET_LANE_SPACING, POCKET_LANE_STRIDE, POCKET_SLOTS,
  POCKET_SLOT_FLOATS, PocketMap, laneReachAhead, laneReachBack,
} from './pocketMap';

const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const limit = (v: number, bound: number) => Math.min(bound, Math.max(-bound, v));
const RAD = Math.PI / 180;

/**
 * The face's angle half-way up against metres ahead of the foam's front (negative: behind it, under the first white), in
 * degrees: the owner's curve of 2026-12-15 (steepest right beside the foam, easing smoothly out to the sea's own by 12 to
 * 15 m; behind the front it holds while the white is still a line at the crest, then eases). Where the sea's own face is
 * steeper than the curve the pocket does nothing.
 */
export const POCKET_ANGLE: readonly (readonly [number, number])[] = [
  [-11, 10], [-8, 20], [-6, 27.5], [-4, 34.5], [-2.5, 38.5], [-1, 40.2], [1, 41], [2.5, 40], [4, 35], [6, 28], [9, 21], [12, 16.5], [15, 12], [17, 10],
];

/** The curve's slopes at its knots (Fritsch–Carlson: monotone between knots, level at its top). */
const ANGLE_SLOPE: number[] = (() => {
  const n = POCKET_ANGLE.length;
  const secant: number[] = [];
  for (let i = 0; i < n - 1; i += 1) secant.push((POCKET_ANGLE[i + 1][1] - POCKET_ANGLE[i][1]) / (POCKET_ANGLE[i + 1][0] - POCKET_ANGLE[i][0]));
  const slope: number[] = [0];
  for (let i = 1; i < n - 1; i += 1) {
    const a = secant[i - 1], b = secant[i];
    if (a * b <= 0) { slope.push(0); continue; }
    const wa = 2 * (POCKET_ANGLE[i + 1][0] - POCKET_ANGLE[i][0]) + (POCKET_ANGLE[i][0] - POCKET_ANGLE[i - 1][0]);
    const wb = (POCKET_ANGLE[i + 1][0] - POCKET_ANGLE[i][0]) + 2 * (POCKET_ANGLE[i][0] - POCKET_ANGLE[i - 1][0]);
    slope.push((wa + wb) / (wa / a + wb / b));
  }
  slope.push(0);
  return slope;
})();

/** The pocket's angle half-way up the face `ahead` m ahead of the foam's front, degrees. */
export function pocketAngle(ahead: number): number {
  const n = POCKET_ANGLE.length;
  if (ahead <= POCKET_ANGLE[0][0]) return POCKET_ANGLE[0][1];
  if (ahead >= POCKET_ANGLE[n - 1][0]) return POCKET_ANGLE[n - 1][1];
  let i = 0;
  while (ahead > POCKET_ANGLE[i + 1][0]) i += 1;
  const span = POCKET_ANGLE[i + 1][0] - POCKET_ANGLE[i][0];
  const t = (ahead - POCKET_ANGLE[i][0]) / span, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * POCKET_ANGLE[i][1] + (t3 - 2 * t2 + t) * span * ANGLE_SLOPE[i]
    + (-2 * t3 + 3 * t2) * POCKET_ANGLE[i + 1][1] + (t3 - t2) * span * ANGLE_SLOPE[i + 1];
}

/** How far behind and ahead of the front a run keeps lanes, m: the curve's reach and the spline's two spare lanes. */
const LANES_BEHIND = 13;
const LANES_AHEAD = 19;
/** The front the pocket sits on closes on the leading piece of foam no faster than this, m/s (the foam itself: 3.8). */
const CHASE = 8;
/** A lane's squeeze changes by no more than this a second (the order's 2 % of full strength a 1/60 s step). */
const K_RATE = 0.7;
/** Levels (shares of the face's height) the squeeze reaches at full strength, and its cap on the steepest slope, degrees. */
const LEVEL_UP = 0.86;
const LEVEL_DOWN = 0.18;
const CAP_ANGLE = 52;
/** The pocket needs a face: nothing under `FACE_FROM` m of height, all of it from `FACE_SPAN` m more. */
const FACE_FROM = 0.7;
const FACE_SPAN = 0.4;
/** Seconds the lanes' slow numbers (levels, slope, reaches, the volume's mix) are smoothed over. */
const TAU_LEVEL = 0.15;
const TAU_SLOPE = 0.2;
const TAU_REACH = 0.25;
const TAU_BETA = 0.4;
/** Nodes read across shore in a lane: seaward of the crest and shoreward of it. */
const NODES_BACK = 14;
const NODES_AHEAD = 18;
const NODES = NODES_BACK + NODES_AHEAD + 1;

interface Lane {
  x: number;
  /** The crest's z at the last step (the next search starts there), its level and the trough's, smoothed. */
  crestZ: number;
  crest: number;
  low: number;
  /** The sea's own slope at the pivot, smoothed; and the steepest between crest and trough. */
  slope: number;
  steepest: number;
  pivot: number;
  up: number;
  down: number;
  beta: number;
  k: number;
  live: boolean;
  stamp: number;
}

interface Run {
  id: number;
  group: number;
  way: 1 | -1;
  slot: number;
  start: number;
  seen: number;
  /** The crest's z at the front, the leading piece's front, and the front the pocket sits on (it closes on `lead`). */
  z: number;
  lead: number;
  front: number;
  strength: number;
  lanes: Map<number, Lane>;
  fragments: Set<number>;
}

/** What `read` answers: one lane of a live run, world metres. */
export interface PocketReading {
  wave: number;
  group: number;
  /** The leading foam's front along shore, and where the pocket's own front is (it closes on the first). */
  leadX: number;
  frontX: number;
  /** Metres ahead of the pocket's front along the peel (negative: behind it). */
  ahead: number;
  /** Where the face's half-height point is, z; the squeeze there (0: none) and the half-way angle it asks for, degrees. */
  pivotZ: number;
  squeeze: number;
  angle: number;
}

/**
 * The Canyon's steep pocket (`?canyonPocket=on`, off by default, never online): on the start peak's right arm and the far
 * peak's left arm of version B, the face beside the foam is squeezed across shore about its half-height point, by a
 * smooth curve of angle against distance from the foam (`POCKET_ANGLE`). It writes lanes for `PocketMap`; the solver's
 * water, the foam and every field stay the sea's own, and the board and the picture read the same map.
 */
export class CanyonPocket {
  /** The foam's own speed limit along these arms, m/s (the first pass's: a board at 20 km/h, 45° off straight down). */
  static readonly peelSpeed = 3.8;
  static onArm(group: number): boolean { return group === 1 || group === 4; }

  /** The lanes as drawn and felt now, and one step ago (for the surface's own speed). */
  readonly lanes = new Float32Array(POCKET_FLOATS);
  readonly before = new Float32Array(POCKET_FLOATS);
  readonly map = new PocketMap(this.lanes);
  private readonly mapBefore = new PocketMap(this.before);
  private readonly runs: Run[] = [];
  /** Each piece of foam's front at the last step and when it last moved along the wave. */
  private readonly pieces = new Map<number, { x: number; moved: number; stamp: number }>();
  private readonly node = new Float64Array(NODES);
  private dt = 0;
  private stamp = 0;

  /**
   * @param arms each arm's peak along shore, m, by group (1: the start peak's, 4: the far peak's)
   * @param sides the window's side edges along shore, m: the pocket fades out before them (the edge band mirrors the tank)
   */
  constructor(private readonly arms: Readonly<Record<number, number>>, private readonly sides: readonly [number, number]) {}

  reset(): void {
    this.runs.length = 0;
    this.pieces.clear();
    this.lanes.fill(0);
    this.before.fill(0);
    this.dt = 0;
  }

  /** Whether any water is moved now. */
  get live(): boolean { return this.map.live; }

  update(solver: ShallowWaterSolver, front: SpillingFront, dt: number): void {
    this.before.set(this.lanes);
    this.dt = dt;
    this.stamp += 1;
    const time = solver.time;
    // One run per crest and arm: a piece of foam joins the run whose crest line it is on, and the furthest along leads.
    // Only foam that is moving along the wave starts a run or keeps one: beside a front that has stopped there is no pocket.
    for (const wave of front.waves) {
      if (!CanyonPocket.onArm(wave.group) || !Number.isFinite(wave.frontX)) continue;
      const way = wave.direction;
      let piece = this.pieces.get(wave.id);
      if (!piece) this.pieces.set(wave.id, piece = { x: wave.frontX, moved: -Infinity, stamp: 0 });
      if ((wave.frontX - piece.x) * way > 1e-9) piece.moved = time;
      piece.x = wave.frontX;
      piece.stamp = this.stamp;
      const moving = time - piece.moved < 0.25;
      const column = solver.cellIndex(wave.frontX, solver.zCenters[0]) % solver.nx;
      let z = Number.NaN;
      for (let j = 0; j < 10 && !Number.isFinite(z); j += 1) z = wave.crest[column - way * j];
      if (!(z < -18 && z > -220)) continue;
      let run = this.runs.find((a) => a.group === wave.group && (a.fragments.has(wave.id) || Math.abs(a.lead - wave.frontX) < 14)
        && Math.abs(this.crestLine(a, wave.frontX) - z) < 5);
      if (!run) {
        if (!moving) continue;
        let slot = -1;
        for (let n = 0; n < POCKET_SLOTS && slot < 0; n += 1) if (!this.runs.some((a) => a.slot === n)) slot = n;
        if (slot < 0) {
          // No slot: a run that has faded to nothing gives its own up.
          const idle = this.runs.findIndex((a) => a.strength === 0 && time - a.start > 2);
          if (idle < 0) continue;
          slot = this.runs[idle].slot;
          this.runs.splice(idle, 1);
        }
        run = { id: wave.id, group: wave.group, way, slot, start: time, seen: time, z, lead: wave.frontX, front: wave.frontX, strength: 0, lanes: new Map(), fragments: new Set() };
        this.runs.push(run);
      }
      run.fragments.add(wave.id);
      if ((wave.frontX - run.lead) * way >= -0.5) {
        run.lead = wave.frontX;
        if (moving) run.seen = time;
        run.z += limit(z - run.z, 10 * dt);
      }
    }
    for (const [id, piece] of this.pieces) if (piece.stamp !== this.stamp) this.pieces.delete(id);
    this.lanes.fill(0);
    for (let n = this.runs.length - 1; n >= 0; n -= 1) {
      const run = this.runs[n];
      const missed = time - run.seen;
      if (missed > 3.4) { this.runs.splice(n, 1); continue; }
      if (missed > 0.25) run.z += 5 * dt;
      run.front += limit(run.lead - run.front, CHASE * dt);
      const arm = this.arms[run.group];
      // Nothing at the take-off (the first 10 m or so of the arm), nothing by the shore or far out, and a fade once the foam
      // has stopped moving along the wave or is lost.
      run.strength = smooth((time - run.start) / 1.6) * smooth(((run.front - arm) * run.way - 4) / 7)
        * smooth((run.z + 220) / 15) * smooth((-run.z - 18) / 18) * (1 - smooth((missed - 0.8) / 1.6));
      this.writeRun(solver, run, arm, dt);
    }
  }

  private writeRun(solver: ShallowWaterSolver, run: Run, arm: number, dt: number): void {
    const { lanes } = this;
    const { way } = run;
    const from = run.front - way * LANES_BEHIND, to = run.front + way * LANES_AHEAD;
    const first = Math.ceil(Math.min(from, to) / POCKET_LANE_SPACING) * POCKET_LANE_SPACING;
    const count = Math.min(POCKET_LANES, Math.floor((Math.max(from, to) - first) / POCKET_LANE_SPACING) + 1);
    const head = run.slot * POCKET_SLOT_FLOATS;
    // From the lane nearest the front outward, each lane's crest sought from its neighbour's.
    const nearest = Math.min(count - 1, Math.max(0, Math.round((run.front - first) / POCKET_LANE_SPACING)));
    let zMin = Infinity, zMax = -Infinity, seed = run.z;
    const write = (index: number): void => {
      const x = first + index * POCKET_LANE_SPACING;
      let lane = run.lanes.get(x);
      if (!lane) {
        lane = { x, crestZ: Number.NaN, crest: 0, low: 0, slope: 0, steepest: 0, pivot: 0, up: 1, down: 1, beta: 0.5, k: 0, live: false, stamp: 0 };
        run.lanes.set(x, lane);
      }
      lane.stamp = this.stamp;
      this.measure(solver, lane, Number.isFinite(lane.crestZ) ? lane.crestZ : seed, dt);
      if (lane.live) seed = lane.crestZ;
      const ahead = (x - run.front) * way;
      const inner = index >= 2 && index < count - 2;
      const gate = run.strength * smooth((lane.crest - lane.low - FACE_FROM) / FACE_SPAN) * smooth(((x - arm) * way - 11) / 6) * smooth((x - this.sides[0] - 6) / 10) * smooth((this.sides[1] - 6 - x) / 10);
      let want = 0;
      if (lane.live && gate > 0 && inner) {
        const target = Math.tan(pocketAngle(ahead) * RAD);
        // Never past the cap on the steepest slope, nor the map's own limit.
        want = Math.min(gate * Math.max(0, 1 - lane.slope / target), MAX_K, Math.max(0, 1 - lane.steepest / Math.tan(CAP_ANGLE * RAD)));
      }
      lane.k = inner ? Math.max(0, lane.k + limit(want - lane.k, K_RATE * dt)) : 0;
      const o = head + POCKET_HEAD + index * POCKET_LANE_STRIDE;
      lanes[o] = lane.pivot;
      lanes[o + 1] = lane.k;
      lanes[o + 2] = lane.up;
      lanes[o + 3] = lane.down;
      lanes[o + 4] = lane.beta;
      if (lane.k > 0) {
        zMin = Math.min(zMin, lane.pivot - laneReachBack(lane.up));
        zMax = Math.max(zMax, lane.pivot + laneReachAhead(lane.down));
      }
    };
    for (let index = nearest; index < count; index += 1) write(index);
    seed = run.lanes.get(first + nearest * POCKET_LANE_SPACING)?.crestZ ?? run.z;
    if (!Number.isFinite(seed)) seed = run.z;
    for (let index = nearest - 1; index >= 0; index -= 1) write(index);
    for (const [x, lane] of run.lanes) if (lane.stamp !== this.stamp) run.lanes.delete(x);
    lanes[head] = first;
    lanes[head + 1] = zMin < zMax ? count : 0;
    lanes[head + 2] = zMin;
    lanes[head + 3] = zMax;
  }

  /** A lane's numbers from the sea's own surface across shore: crest, trough, the half-height point and the slope there. */
  private measure(solver: ShallowWaterSolver, lane: Lane, seed: number, dt: number): void {
    const { node } = this;
    const zMin = solver.zCenters[0] - solver.dz[0] / 2;
    const { x } = lane;
    let j0 = Math.round(seed - zMin) - NODES_BACK;
    const read = () => { for (let j = 0; j < NODES; j += 1) { const z = zMin + j0 + j; node[j] = solver.sampleCentered(solver.h, x, z) + solver.sampleCentered(solver.bed, x, z); } };
    read();
    // The crest: the highest node within reach of where it was, then the parabola through it and its neighbours.
    const reach = lane.live ? 3 : 6;
    let peak = NODES_BACK;
    for (let j = NODES_BACK - reach; j <= NODES_BACK + reach; j += 1) if (node[j] > node[peak]) peak = j;
    if (peak !== NODES_BACK) { j0 += peak - NODES_BACK; peak = NODES_BACK; read(); }
    const bend = 2 * node[peak] - node[peak - 1] - node[peak + 1];
    const offset = bend > 0 ? limit((node[peak + 1] - node[peak - 1]) / (2 * bend), 0.5) : 0;
    const crestZ = zMin + j0 + peak + offset;
    const crest = node[peak] + (bend > 0 ? 0.5 * bend * offset * offset : 0);
    // The trough ahead: the lowest node before the water rises again.
    let trough = peak, low = node[peak];
    for (let j = peak + 1; j < NODES - 1; j += 1) {
      if (node[j] < low) { low = node[j]; trough = j; } else if (node[j] > low + 0.08 && j > trough + 1) break;
    }
    if (trough > peak && trough < NODES - 1) {
      const dip = node[trough - 1] + node[trough + 1] - 2 * low;
      if (dip > 0) { const at = limit((node[trough - 1] - node[trough + 1]) / (2 * dip), 0.5); low -= 0.5 * dip * at * at; }
    }
    const fresh = !lane.live;
    const blend = (tau: number) => (fresh ? 1 : Math.min(1, dt / tau));
    lane.crestZ = crestZ;
    lane.crest += blend(TAU_LEVEL) * (crest - lane.crest);
    lane.low += blend(TAU_LEVEL) * (low - lane.low);
    const height = lane.crest - lane.low;
    if (!(height > 0.35) || trough - peak < 2) { lane.live = false; lane.k = Math.max(0, lane.k - K_RATE * dt); return; }
    // Where the cubic through the nodes (the surface the board rides) crosses a level between crest and trough.
    const crossing = (level: number): number => {
      for (let j = peak; j < trough; j += 1) {
        if (!(node[j] >= level && level > node[j + 1])) continue;
        const a = node[Math.max(0, j - 1)], b = node[j], c = node[j + 1], d = node[Math.min(NODES - 1, j + 2)];
        let lowT = 0, highT = 1, t = (b - level) / (b - c);
        for (let n = 0; n < 24; n += 1) {
          const t2 = t * t, t3 = t2 * t;
          const y = 0.5 * ((-t3 + 2 * t2 - t) * a + (3 * t3 - 5 * t2 + 2) * b + (-3 * t3 + 4 * t2 + t) * c + (t3 - t2) * d) - level;
          if (Math.abs(y) < 1e-10) break;
          if (y > 0) lowT = t; else highT = t;
          const slope = 0.5 * ((-3 * t2 + 4 * t - 1) * a + (9 * t2 - 10 * t) * b + (-9 * t2 + 8 * t + 1) * c + (3 * t2 - 2 * t) * d);
          const next = slope < 0 ? t - y / slope : Number.NaN;
          t = next > lowT && next < highT ? next : 0.5 * (lowT + highT);
        }
        this.crossSlope = -0.5 * ((-3 * t * t + 4 * t - 1) * a + (9 * t * t - 10 * t) * b + (-9 * t * t + 8 * t + 1) * c + (3 * t * t - 2 * t) * d);
        return zMin + j0 + j + t;
      }
      return Number.NaN;
    };
    const top = crossing(lane.low + LEVEL_UP * height);
    const bottom = crossing(lane.low + LEVEL_DOWN * height);
    const pivot = crossing(lane.low + 0.5 * height);
    const slope = this.crossSlope;
    if (!(top === top && bottom === bottom && pivot === pivot && slope > 0.02)) { lane.live = false; lane.k = Math.max(0, lane.k - K_RATE * dt); return; }
    let steepest = slope;
    for (let j = peak; j < trough; j += 1) steepest = Math.max(steepest, node[j] - node[j + 1]);
    lane.pivot = pivot;
    lane.slope += blend(TAU_SLOPE) * (slope - lane.slope);
    lane.steepest += blend(TAU_SLOPE) * (steepest - lane.steepest);
    lane.up += blend(TAU_REACH) * (pivot - top + 0.5 * EDGE_UP - lane.up);
    lane.down += blend(TAU_REACH) * (bottom - pivot + 0.5 * EDGE_DOWN - lane.down);
    // The mix of the two reaches behind that keeps the water's volume: ∫ η·∂s/∂z dz = 0, by parts ∫ ∂η/∂z · s dz = 0,
    // summed over the node intervals with s's parts at their middles.
    let held = 0, near = 0, far = 0, front = 0;
    for (let j = 0; j < NODES - 1; j += 1) {
      const u = zMin + j0 + j + 0.5 - pivot, rise = node[j + 1] - node[j];
      const a = (lane.down - u) / EDGE_DOWN + 0.5, b = (u + lane.up) / EDGE_UP + 0.5;
      const ramp = (t: number) => (t <= 0 ? 0 : t >= 1 ? t - 0.5 : t * t * t * (1 - 0.5 * t));
      held += rise * (lane.down - EDGE_DOWN * ramp(a) - lane.up + EDGE_UP * ramp(b) - u);
      near += rise * smooth((-lane.up - u) / BACK_NEAR);
      far += rise * smooth((-lane.up - u) / BACK_FAR);
      front += rise * smooth((u - lane.down) / AHEAD);
    }
    const span = lane.up * (near - far);
    const beta = Math.abs(span) > 1e-6 ? Math.min(1, Math.max(0, -(held - lane.down * front + lane.up * far) / span)) : 0.5;
    lane.beta += blend(TAU_BETA) * (beta - lane.beta);
    lane.live = true;
  }

  private crossSlope = 0;

  /** A run's crest across shore at x, z: its nearest live lane's, else its crest at the front. */
  private crestLine(run: Run, x: number): number {
    let best = run.z, gap = 2.5 * POCKET_LANE_SPACING;
    for (const lane of run.lanes.values()) {
      if (!lane.live || !(Math.abs(lane.x - x) < gap)) continue;
      gap = Math.abs(lane.x - x);
      best = lane.crestZ;
    }
    return best;
  }

  /** The surface's own speed across shore at a source point, m/s: how fast the map moves the water drawn there. */
  shiftRate(x: number, z: number): number {
    if (!(this.dt > 0)) return 0;
    const now = this.map.shiftAt(x, z).s;
    return (now - this.mapBefore.shiftAt(x, z).s) / this.dt;
  }

  /** The nearest lane of a live run at x (its crest nearest z), or none. Accepts any joined piece's id. */
  read(x: number, z: number, wave?: number): PocketReading | undefined {
    let best: PocketReading | undefined, gap = Infinity;
    for (const run of this.runs) {
      if (wave !== undefined && !run.fragments.has(wave)) continue;
      const lane = run.lanes.get(Math.round(x / POCKET_LANE_SPACING) * POCKET_LANE_SPACING);
      if (!lane || !lane.live || !(Math.abs(lane.pivot - z) < gap)) continue;
      gap = Math.abs(lane.pivot - z);
      const ahead = (x - run.front) * run.way;
      best = { wave: run.id, group: run.group, leadX: run.lead, frontX: run.front, ahead, pivotZ: lane.pivot, squeeze: lane.k, angle: pocketAngle(ahead) };
    }
    return best;
  }
}
