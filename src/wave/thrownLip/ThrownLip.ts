import { Vector3 } from 'three';
import { waveHeightAt } from '../CrestKinematics';
import { GRAVITY } from '../dispersion';
import type { FrontPoint } from '../barrel/BreakingFront';
import type { CrashSlice } from '../barrel/crashCurve';
import { LANDMARK, PROFILE_POINTS, type ProfileLibrary } from '../barrel/ProfileLibrary';
import { seamBand, seamCourseWeight, seamHeightWeight, type TubeSeam } from '../barrel/tubeSeam';
import { SOURCE_REACH, SOURCE_SHARE, type LipFlight, type PlungingLip } from '../PlungingLip';
import type { ShallowWaterSolver } from '../ShallowWaterSolver';
import { LIP_CONTACT, LIP_QUERY_MARGIN, type LipContactParcel, type LipParcelSource } from '../../physics/DetachedSurfer';
import { RELEASE_BIG, RELEASE_COLUMNS } from './releaseTable';

/**
 * T6, the thrown lip on the live pool sea (`?thrownLip=on`, off by default; docs/research/thrown-lip). The owner's
 * hybrid (2026-12-01): for the last 1.6 s before the throw the swept barrel's case gives the face and the root, as it
 * always has; from the root on, the lip is live water.
 * - **Stations** every third of the way between the swept front's neighbouring points (at most 0.5 m apart on the pool's
 *   1–1.3 m point spacing), on the sub-cell crest line, each on the points' own smoothed clocks (`sliceClock`).
 * - **Rows** leave each station's drawn root by the measured release table (`releaseTable.ts`, the Basilisk case's own
 *   rows, Froude-scaled by the station's h0): the time, the water, the speed along the ray and the rise.
 * - **Flight**: g = 9.81 and no other force, ever (`fly`).
 * - **The ledger** (`take`): a row's water leaves the sea's crest strip round the station, at most `SOURCE_SHARE` of a
 *   cell's water above the trough; its whole horizontal momentum leaves the sea too: first the crest rings' own forward
 *   flow (as `PlungingLip.drawFromCrest`), then the remainder as the jet's thrust, a named force (the crest's pressure on
 *   the jet), whose reaction pushes back on the crest's water column within ±H of the station, by depth, never reversing
 *   a cell's flow (the band widens instead). Vertical momentum goes to the bed (a depth-averaged sea carries none).
 * - **Landing** (`land`): on the drawn face the rider sees and meets (the case's lower face at the station's clock, on
 *   the seam blend's floor rule, so never under the sea: the one-water fix), or on the sea where no station draws one, at
 *   the point its flight crosses that surface within the step; its water and horizontal momentum go back to the sea's
 *   cells under it; the lip's own landing effects follow (`PlungingLip.onLand`: the foam, the air, the plunge zone). Its
 *   vertical momentum goes to the turbulence. A row is clear water until it lands: it carries no white of its own.
 * - **The sheet** (`sheet`): the rows of neighbouring stations joined row to row into triangles, each with a stable id;
 *   the same triangles are drawn (`writeSheet`) and strike the rider (`forEachContactNear`, the lip's inelastic exchange
 *   with the water the body part intercepts as the struck mass), and each strike's momentum stays in the sheet's rows.
 * Every launch and landing is checked: the sea's change plus the sheet's is zero in water and horizontal momentum, to
 * float64 round-off (`ledger`).
 */
export const THROWN_LIP = {
  /** Stations between two neighbouring front points (numerical: at most 0.5 m apart, the consult's spacing). */
  stationsPerPair: 3,
  /** A row still flying after this long lands where it is, s (as `PlungingLip`'s parcels). */
  maxFlight: 3,
  /** The water's density, kg/m³, for the energy report only. */
  density: 1025,
  /**
   * `?thrownSheet=smooth` (docs/research/thrown-lip/look): the sheet's blocks, √(h0/g) of release time each (the consult's
   * 0.1 τ, about four of the pool table's rows); the first row, the overhang's, is a block of its own.
   */
  blockTau: 0.1,
  /** `?thrownSheet=smooth`: a join whose two stations' throws stand further apart than this many station widths is not drawn. */
  joinReach: 2.5,
  /**
   * `?thrownSheet=smooth`: a station's newest block whose rows span less than this share of `blockTau` joins the block
   * before it (its strip runs on to the newest row), so no strip at the root is a row or two long.
   */
  youngBlock: 0.5,
} as const;

/**
 * The parts of `?thrownSheet=smooth` (docs/research/thrown-lip/look), all on with the switch and all off without it; a
 * probe may turn single parts off to measure them apart (`times`, `blocks` and `joins` only change the sheet's build and
 * its rows' release, never the ledger's rules).
 * - `times`: each row leaves at its own table time inside the step, from the root where it stood then (the root's place
 *   between the last step's and this one's), and has flown since by g alone.
 * - `blocks`: the triangles are built on blocks of rows by release time (`THROWN_LIP.blockTau`), not on every row.
 * - `joins`: a join whose stations' throws stand more than `THROWN_LIP.joinReach` station widths apart is not drawn.
 */
export interface ThrownSheetParts {
  times: boolean;
  blocks: boolean;
  joins: boolean;
}

/** The page's sheet points (`ThrownLip.writeSheet`): x, y, z and thickness, m. */
export const THROWN_SHEET_STRIDE = 4;

/** The table's rows (`releaseTable.ts`): case units, Froude-scaled per station. */
const ROWS = RELEASE_BIG.length / RELEASE_COLUMNS;
const row = (r: number, c: number) => RELEASE_BIG[r * RELEASE_COLUMNS + c];

/**
 * A row's block (`ThrownSheetParts.blocks`), by its release time, not its index: the first row (the overhang's, which
 * leaves from its centroid) is block 0, and the rest from the first root row on fill blocks of `THROWN_LIP.blockTau`.
 */
function blockOfRow(r: number): number {
  if (r === 0) return 0;
  return 1 + Math.floor((row(r, 0) - row(1, 0)) / THROWN_LIP.blockTau + 1e-6);
}

/** The block sheet's triangle ids: room for this many blocks per station. */
const BLOCK_SLOTS = 4096;

/** One station this step: where it is, its drawn frame and its clock. */
export interface LipStation {
  key: string;
  /** Its front point pair and the share of the way from the first. */
  a: FrontPoint;
  b: FrontPoint;
  share: number;
  /** The sea's crest under it, m; the shoreward ray; its clock, s from its throw; its strip's width along the crest, m. */
  x: number;
  z: number;
  rayX: number;
  rayZ: number;
  tau: number;
  width: number;
  /** The drawn profile's anchor (the world place of its x = 0), its h0 (m), and the drawing's weight on the water. */
  anchorX: number;
  anchorZ: number;
  scale: number;
  weight: number;
  endWeight: number;
  touchdown: number;
  footHeight: number;
  footDepth: number;
  /** The drawn frame at its clock, metres along the ray from the anchor and above still water. */
  profile: Float32Array;
  /** Its crest where its clock passed 0 (its throw), m: the place the lip-path bar reads from. */
  throwX: number;
  throwZ: number;
  /** Its number (`StationMemory.num`). */
  num: number;
}

/** What the ledger has seen since the start. */
export interface ThrownLedger {
  /** Rows released and the water asked, taken and starved, m³; rows a new station had passed before it was seen, and their water. */
  rows: number;
  asked: number;
  taken: number;
  starved: number;
  missedRows: number;
  missedWater: number;
  /** Horizontal momentum taken, m⁴/s, by the crest rings' flow and by the thrust's reaction; any that could not be placed. */
  ringMomentum: number;
  thrustMomentum: number;
  unplacedMomentum: number;
  clamps: number;
  /** Of the clamps, those on the x component (the rest on z). */
  clampsX: number;
  /** Rows landed, on a drawn face or on the sea, and their water, m³; water in flight now, m³. */
  landed: number;
  landedOnSea: number;
  landedWater: number;
  /** The largest |Δsea + Δsheet| at any launch or landing: water, m³, and horizontal momentum, m⁴/s. */
  worstWater: number;
  worstMomentum: number;
  /** Vertical momentum handed to the bed at launch and to the turbulence at landing, m⁴/s (stated, not tracked). */
  verticalToBed: number;
  verticalToTurbulence: number;
  /** Energy, J: the change at launches (sea + jet) and at landings (sea − jet); landings must not add. */
  launchEnergy: number;
  landingEnergy: number;
  landingsAddingEnergy: number;
  /** Rows not thrown because their root stood under the sea's surface (its water stays in the sea), and their water, m³. */
  submergedRows: number;
  submergedWater: number;
  /** Landings on a drawn surface under the sea's (none under the one-water fix). */
  landingsUnderSea: number;
  /**
   * Strikes on a body (`forEachContactNear`): how many, the sheet's momentum they changed (Σ|Δ|, m⁴/s; × the contact's
   * density, N·s, is the impulse the bodies took), and the largest |Δsheet − Δpatch| at a strike, m⁴/s.
   */
  strikes: number;
  strikeMomentum: number;
  worstStrike: number;
}

/** A launch or landing, for the T6 probe (`record`). */
export interface ThrownEvent {
  kind: 'launch' | 'land';
  time: number;
  station: string;
  row: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  volume: number;
  /** Launch: the station's τ, its h0 and its crest at the throw; land: on a drawn face (1) or the sea (0), and the energy change, J. */
  tau: number;
  scale: number;
  throwX: number;
  throwZ: number;
  rayX: number;
  rayZ: number;
  face: number;
  energy: number;
}

const ledger = (): ThrownLedger => ({
  rows: 0, asked: 0, taken: 0, starved: 0, missedRows: 0, missedWater: 0, ringMomentum: 0, thrustMomentum: 0, unplacedMomentum: 0, clamps: 0, clampsX: 0,
  landed: 0, landedOnSea: 0, landedWater: 0, worstWater: 0, worstMomentum: 0, verticalToBed: 0, verticalToTurbulence: 0,
  launchEnergy: 0, landingEnergy: 0, landingsAddingEnergy: 0, landingsUnderSea: 0, submergedRows: 0, submergedWater: 0, strikes: 0, strikeMomentum: 0, worstStrike: 0,
});

/** A station's memory between steps. */
interface StationMemory {
  next: number;
  throwX: number;
  throwZ: number;
  seen: number;
  /** Its number, never reused: the sheet's ids and joins. */
  num: number;
  /**
   * `parts.times`: the step time its root places were last read, and those places (the drawn root's middle and the
   * overhang's centroid, world x, y, z), for the next step's rows to leave from where the root stood at their time.
   */
  rootTime: number;
  rootTau: number;
  root: Float64Array;
}

/** The sheet's triangles and their water, rebuilt once a step from the rows in flight (`ThrownLip.sheet`). */
export interface ThrownSheet {
  /** Triangles: their three points (slots in the lip's arrays) and their stable ids. */
  count: number;
  a: Int32Array;
  b: Int32Array;
  c: Int32Array;
  id: Float64Array;
  /** Each triangle's area, m², water, m³, and thickness, m; each point's thickness, m (0 where it is in no triangle). */
  area: Float64Array;
  water: Float64Array;
  thickness: Float64Array;
  pointThickness: Float64Array;
}

export class ThrownLip implements LipParcelSource {
  /** A probe measuring `?thrownSheet=smooth`'s parts apart turns some off here before the sea is built; the game never sets it. */
  static probeParts?: Partial<ThrownSheetParts>;
  readonly ledger: ThrownLedger = ledger();
  /** This step's stations. */
  readonly stations: LipStation[] = [];
  /** The sheet's points in flight: one per released row per station. */
  count = 0;
  x = new Float64Array(256);
  y = new Float64Array(256);
  z = new Float64Array(256);
  vx = new Float64Array(256);
  vy = new Float64Array(256);
  vz = new Float64Array(256);
  volume = new Float64Array(256);
  age = new Float64Array(256);
  rowOf = new Int32Array(256);
  launchX = new Float64Array(256);
  launchY = new Float64Array(256);
  launchZ = new Float64Array(256);
  /** Where each point stood before the last step's flight (a strike sweeps from there). */
  px = new Float64Array(256);
  py = new Float64Array(256);
  pz = new Float64Array(256);
  /** Each point's station number (`StationMemory.num`). */
  stationNum = new Int32Array(256);
  stationOf: string[] = [];
  /** The first landings that added energy, whole (the probe reports them; the bar is none). */
  readonly adding: { time: number; row: number; face: number; energy: number; jet: number; volume: number; aboveSea: number; vx: number; vy: number; vz: number; age: number }[] = [];
  /** With `record`, every launch and landing since the probe last emptied it. */
  readonly events: ThrownEvent[] = [];
  record = false;
  /** The thrown lip's own time, ms, summed over its steps (the cost bar). */
  stepMs = 0;
  private readonly memory = new Map<string, StationMemory>();
  private stationCount = 0;
  /** The sheet's joins: a station's number to its neighbour's along the crest, kept while either has rows in flight. */
  private readonly nextOf = new Map<number, number>();
  private readonly built: ThrownSheet = {
    count: 0, a: new Int32Array(256), b: new Int32Array(256), c: new Int32Array(256), id: new Float64Array(256), area: new Float64Array(256),
    water: new Float64Array(256), thickness: new Float64Array(256), pointThickness: new Float64Array(256),
  };
  private sheetStale = true;
  /** The sheet's build, ms, summed (the cost report). */
  sheetMs = 0;
  /** `?thrownSheet=smooth`'s parts (`ThrownSheetParts`): all off without the switch. */
  readonly parts: ThrownSheetParts;
  /** Each point's release time, √(h0/g) from its station's throw (the table's own), and its block (`parts.blocks`). */
  releaseTau = new Float64Array(256);
  blockOf = new Int32Array(256);
  /**
   * `parts.joins`: each station's throw place and width by its number, while it has rows in flight or a place this step;
   * and the joins the last sheet drew and left out (the probe's hole count).
   */
  private readonly stationThrow = new Map<number, { x: number; z: number; width: number }>();
  readonly sheetJoins: [number, number][] = [];
  joinsDropped = 0;
  joinsDrawn = 0;
  /** `parts.blocks`: each triangle's blocks (station, block) and the water each gave it; each block's rows and water. */
  private readonly blockSheet = {
    triBlock: new Int32Array(512), triGave: new Float64Array(512),
    blockStart: new Int32Array(64), blockRows: new Int32Array(256), blockWater: new Float64Array(64), blockShare: new Float64Array(64), blocks: 0,
  };
  private previousTime = Number.NaN;
  private readonly byKey = new Map<string, LipStation>();
  private readonly pool: LipStation[] = [];
  private lastTime = Number.NaN;
  private readonly flight: LipFlight = { launch: { x: 0, y: 0, z: 0 }, y: 0, age: 0, crestSpeed: 0, kind: 0, volume: 0, waveHeight: 0 };
  // The touched cells of one launch or landing, and their water before it.
  private touched: number[] = [];
  private readonly mark = new Map<number, number>();
  private cellWeight = new Float64Array(0);
  private before = new Float64Array(0);

  /**
   * `seam`: the swept barrel's seam blend (`TubeFace.seam`), whose floor rule the landing surface follows; absent, the
   * sea's surface as a floor. `sheet`: 'smooth' (`?thrownSheet=smooth`, `TubeFace.thrownSheet`) turns on every part of
   * `ThrownSheetParts`; absent, none, exactly as before.
   */
  constructor(private readonly library: ProfileLibrary, private readonly slope: number, private readonly seam?: TubeSeam, sheet?: 'smooth', private readonly poolRide = false) {
    const on = sheet === 'smooth';
    this.parts = { times: on, blocks: on, joins: on, ...(on ? ThrownLip.probeParts : {}) };
  }

  /**
   * One step, after the swept crash has sliced its live points (`SweptCrash.update`): the flight, the landings, the
   * stations and the releases. `slices[k]` is live point k's drawn slice where `live[k]` and not `covered[k]`.
   */
  step(
    points: readonly FrontPoint[], runs: readonly number[], slices: readonly CrashSlice[], live: Uint8Array, covered: Uint8Array,
    solver: ShallowWaterSolver, lip: PlungingLip, stillLevel: number, period: number,
  ): void {
    const started = performance.now();
    const time = solver.time;
    const dt = Number.isFinite(this.lastTime) ? Math.max(0, time - this.lastTime) : 0;
    this.previousTime = this.lastTime;
    this.lastTime = time;
    this.buildStations(points, runs, slices, live, covered, time);
    if (dt > 0) this.fly(dt, solver, lip, stillLevel);
    for (const s of this.stations) this.release(s, solver, period, time, stillLevel, dt);
    for (const [key, m] of this.memory) if (m.seen !== time && !this.byKey.has(key)) this.memory.delete(key);
    this.sheetStale = true;
    this.stepMs += performance.now() - started;
  }

  /** The stations along each drawn run: thirds of the way between neighbouring live, drawn points that have thrown. */
  private buildStations(points: readonly FrontPoint[], runs: readonly number[], slices: readonly CrashSlice[], live: Uint8Array, covered: Uint8Array, time: number): void {
    this.stations.length = 0;
    this.byKey.clear();
    const n = THROWN_LIP.stationsPerPair;
    let used = 0;
    for (let r = 0; r < runs.length; r += 2) {
      // The last station built along this run, for the sheet's joins; a gap in the run breaks them.
      let before = -1;
      for (let k = runs[r]; k + 1 < runs[r + 1]; k += 1) {
        if (!live[k] || !live[k + 1] || covered[k] || covered[k + 1]) {
          before = -1;
          continue;
        }
        const a = points[k];
        const b = points[k + 1];
        const sa = slices[k];
        const sb = slices[k + 1];
        const span = b.sigma - a.sigma;
        if (!(span > 0)) {
          before = -1;
          continue;
        }
        for (let j = 0; j < n; j += 1) {
          const f = j / n;
          const tau = a.tau + f * (b.tau - a.tau);
          // A station lives from 1.6 s before its throw (the case's face) until its drawn slice has faded.
          const touchdown = sa.touchdown + f * (sb.touchdown - sa.touchdown);
          const collapse = sa.collapse + f * (sb.collapse - sa.collapse);
          if (tau > touchdown + collapse) {
            before = -1;
            continue;
          }
          const s = this.pool[used] ?? (this.pool[used] = {
            key: '', a, b, share: 0, x: 0, z: 0, rayX: 0, rayZ: 1, tau: 0, width: 0, anchorX: 0, anchorZ: 0, scale: 0, weight: 0, endWeight: 0,
            touchdown: 0, footHeight: 0, footDepth: 0, profile: new Float32Array(2 * PROFILE_POINTS), throwX: 0, throwZ: 0, num: -1,
          });
          used += 1;
          s.key = `${a.id}:${b.id}:${j}`;
          s.a = a;
          s.b = b;
          s.share = f;
          s.x = a.x + f * (b.x - a.x);
          s.z = a.z + f * (b.z - a.z);
          const rx = sa.rayX + f * (sb.rayX - sa.rayX);
          const rz = sa.rayZ + f * (sb.rayZ - sa.rayZ);
          const rl = Math.sqrt(rx * rx + rz * rz);
          s.rayX = rx / rl;
          s.rayZ = rz / rl;
          s.tau = tau;
          s.width = span / n;
          s.anchorX = sa.anchorX + f * (sb.anchorX - sa.anchorX);
          s.anchorZ = sa.anchorZ + f * (sb.anchorZ - sa.anchorZ);
          s.endWeight = sa.endWeight + f * (sb.endWeight - sa.endWeight);
          s.weight = sa.weight + f * (sb.weight - sa.weight);
          s.touchdown = touchdown;
          s.footHeight = a.footHeight + f * (b.footHeight - a.footHeight);
          s.footDepth = a.footDepth + f * (b.footDepth - a.footDepth);
          const lookup = this.library.profileAt({ slope: this.slope, footHeight: s.footHeight, footDepth: s.footDepth, seconds: tau, hold: 'drawing' }, s.profile);
          s.scale = lookup.scale;
          // Its crest at the throw: where the station's crest stood when its clock passed 0 (remembered from then).
          let m = this.memory.get(s.key);
          if (!m) {
            m = { next: -1, throwX: Number.NaN, throwZ: Number.NaN, seen: time, num: this.stationCount, rootTime: Number.NaN, rootTau: Number.NaN, root: new Float64Array(6) };
            this.stationCount += 1;
            this.memory.set(s.key, m);
          }
          m.seen = time;
          s.num = m.num;
          if (before >= 0) this.nextOf.set(before, m.num);
          before = m.num;
          if (Number.isNaN(m.throwX) && tau >= 0) {
            const za = a.jetBase ?? a.z;
            const zb = b.jetBase ?? b.z;
            m.throwX = s.x;
            m.throwZ = za + f * (zb - za);
          }
          s.throwX = m.throwX;
          s.throwZ = m.throwZ;
          if (this.parts.joins && Number.isFinite(m.throwX)) {
            const known = this.stationThrow.get(m.num);
            if (known) {
              known.x = m.throwX;
              known.z = m.throwZ;
              known.width = s.width;
            } else this.stationThrow.set(m.num, { x: m.throwX, z: m.throwZ, width: s.width });
          }
          this.stations.push(s);
          this.byKey.set(s.key, s);
        }
      }
    }
  }

  // Pool trial only. Give the sheet more reach relative to the advancing throat.
  // This is an experimental increment in units of sqrt(g * depth), not a measured
  // release. Charge the launch to the sea using the same speed the rows actually fly.
  private launchSpeed(r: number, speed: number): number {
    return (row(r, 3) + (this.poolRide ? 0.24 : 0)) * speed;
  }

  /** Rows whose time has come at station s leave its drawn root. */
  private release(s: LipStation, solver: ShallowWaterSolver, period: number, time: number, stillLevel: number, dt: number): void {
    const m = this.memory.get(s.key)!;
    const unit = Math.sqrt(s.scale / GRAVITY);
    const speed = Math.sqrt(GRAVITY * s.scale);
    if (m.next < 0) {
      // First seen: rows it has already passed are not thrown (counted), the rest wait for their time.
      m.next = 0;
      while (m.next < ROWS && row(m.next, 0) * unit < s.tau - 1.5 * dt - 1e-9 && s.tau >= 0) {
        this.ledger.missedRows += 1;
        this.ledger.missedWater += row(m.next, 5) * s.scale * s.scale * s.width * s.endWeight;
        m.next += 1;
      }
    }
    if (this.parts.times) {
      this.releaseInTime(s, m, solver, period, time, stillLevel, dt, unit, speed);
      return;
    }
    while (m.next < ROWS && row(m.next, 0) * unit <= s.tau) {
      const r = m.next;
      m.next += 1;
      const volume = row(r, 5) * s.scale * s.scale * s.width * s.endWeight;
      if (!(volume > 0)) continue;
      // Where it leaves: the drawn root (the vertical through the drawn throat, its middle), or for the first row, the
      // drawn overhang's centroid; with no overhang drawn, the drawn tip.
      const at = r === 0 ? overhangCentroid(s.profile) : rootMiddle(s.profile);
      const along = at[0];
      const above = at[1];
      const px = s.anchorX + along * s.rayX;
      const pz = s.anchorZ + along * s.rayZ;
      const surface = solver.sampleCentered(solver.h, px, pz) + solver.sampleCentered(solver.bed, px, pz);
      const py = surface + s.weight * (stillLevel + above - surface);
      if (py < surface) {
        // One water: a root under the sea's surface is the sea's water, so its row is not thrown (it stays in the sea).
        this.ledger.submergedRows += 1;
        this.ledger.submergedWater += volume;
        continue;
      }
      const u = this.launchSpeed(r, speed);
      const w = row(r, 4) * speed;
      const taken = this.take(s, solver, period, volume, u, w, py);
      this.ledger.rows += 1;
      this.ledger.asked += volume;
      this.ledger.taken += taken;
      this.ledger.starved += volume - taken;
      if (!(taken > 0)) continue;
      const i = this.add();
      this.x[i] = px;
      this.y[i] = py;
      this.z[i] = pz;
      this.vx[i] = u * s.rayX;
      this.vy[i] = w;
      this.vz[i] = u * s.rayZ;
      this.volume[i] = taken;
      this.age[i] = 0;
      this.rowOf[i] = r;
      this.launchX[i] = px;
      this.launchY[i] = py;
      this.launchZ[i] = pz;
      this.px[i] = px;
      this.py[i] = py;
      this.pz[i] = pz;
      this.stationNum[i] = s.num;
      this.stationOf[i] = s.key;
      this.releaseTau[i] = row(r, 0);
      this.blockOf[i] = blockOfRow(r);
      if (this.record) {
        this.events.push({
          kind: 'launch', time, station: s.key, row: r, x: px, y: py, z: pz, vx: this.vx[i], vy: w, vz: this.vz[i], volume: taken,
          tau: s.tau, scale: s.scale, throwX: s.throwX, throwZ: s.throwZ, rayX: s.rayX, rayZ: s.rayZ, face: 0, energy: this.lastEnergy,
        });
      }
    }
  }

  /**
   * `parts.times`: the rows due at station s this step, each at its own table time t inside the step. It leaves from the
   * drawn root where it stood at t (the place between the last step's root and this one's, by the station's clock; on a
   * station's first step, this one's), at the table's speed, and flies by g alone to the step's end, as `fly` would have
   * flown it: its water and momentum leave the sea at launch exactly as a row's always have (`take`). A row's root under
   * the sea's surface keeps its water in the sea, as before.
   */
  private releaseInTime(s: LipStation, m: StationMemory, solver: ShallowWaterSolver, period: number, time: number, stillLevel: number, dt: number, unit: number, speed: number): void {
    // This step's root places: the root's middle and the overhang's centroid, world x, y, z (as the release has always read them).
    if (m.next >= ROWS || s.tau < 0) return;
    const here = this.rootPlaces(s, solver, stillLevel);
    const previous = m.rootTime === this.previousTime && Number.isFinite(m.rootTau) && s.tau > m.rootTau ? m.root : undefined;
    const previousTau = m.rootTau;
    while (m.next < ROWS && row(m.next, 0) * unit <= s.tau) {
      const r = m.next;
      m.next += 1;
      const volume = row(r, 5) * s.scale * s.scale * s.width * s.endWeight;
      if (!(volume > 0)) continue;
      // Its time inside the step, as the step's share since it (0 at the step's end), on the station's clock.
      const due = row(r, 0) * unit;
      const share = previous ? Math.min(1, Math.max(0, (s.tau - due) / (s.tau - previousTau))) : Math.min(1, Math.max(0, (s.tau - due) / Math.max(dt, 1e-9)));
      const flown = share * dt;
      // Where it leaves: the drawn root (its middle), or for the first row the overhang's centroid, where it stood then.
      const o = r === 0 ? 3 : 0;
      const lx = previous ? here[o] + share * (previous[o] - here[o]) : here[o];
      const ly = previous ? here[o + 1] + share * (previous[o + 1] - here[o + 1]) : here[o + 1];
      const lz = previous ? here[o + 2] + share * (previous[o + 2] - here[o + 2]) : here[o + 2];
      const surface = solver.sampleCentered(solver.h, lx, lz) + solver.sampleCentered(solver.bed, lx, lz);
      if (ly < surface) {
        this.ledger.submergedRows += 1;
        this.ledger.submergedWater += volume;
        continue;
      }
      const u = this.launchSpeed(r, speed);
      const w = row(r, 4) * speed;
      const taken = this.take(s, solver, period, volume, u, w, ly);
      this.ledger.rows += 1;
      this.ledger.asked += volume;
      this.ledger.taken += taken;
      this.ledger.starved += volume - taken;
      if (!(taken > 0)) continue;
      const i = this.add();
      this.vx[i] = u * s.rayX;
      this.vy[i] = w - GRAVITY * flown;
      this.vz[i] = u * s.rayZ;
      // Flown since its time by g alone (exact for g, as `fly`).
      this.x[i] = lx + this.vx[i] * flown;
      this.y[i] = ly + w * flown - 0.5 * GRAVITY * flown * flown;
      this.z[i] = lz + this.vz[i] * flown;
      this.volume[i] = taken;
      this.age[i] = flown;
      this.rowOf[i] = r;
      this.launchX[i] = lx;
      this.launchY[i] = ly;
      this.launchZ[i] = lz;
      this.px[i] = lx;
      this.py[i] = ly;
      this.pz[i] = lz;
      this.stationNum[i] = s.num;
      this.stationOf[i] = s.key;
      this.releaseTau[i] = row(r, 0);
      this.blockOf[i] = blockOfRow(r);
      if (this.record) {
        this.events.push({
          kind: 'launch', time, station: s.key, row: r, x: lx, y: ly, z: lz, vx: this.vx[i], vy: w, vz: this.vz[i], volume: taken,
          tau: s.tau, scale: s.scale, throwX: s.throwX, throwZ: s.throwZ, rayX: s.rayX, rayZ: s.rayZ, face: 0, energy: this.lastEnergy,
        });
      }
    }
    m.root.set(here);
    m.rootTime = time;
    m.rootTau = s.tau;
  }

  private readonly places = new Float64Array(6);

  /** Station s's drawn root's middle and its overhang's centroid this step, world x, y, z each (as `release` places a row). */
  private rootPlaces(s: LipStation, solver: ShallowWaterSolver, stillLevel: number): Float64Array {
    const out = this.places;
    for (let k = 0; k < 2; k += 1) {
      const at = k === 0 ? rootMiddle(s.profile) : overhangCentroid(s.profile);
      const x = s.anchorX + at[0] * s.rayX;
      const z = s.anchorZ + at[0] * s.rayZ;
      const surface = solver.sampleCentered(solver.h, x, z) + solver.sampleCentered(solver.bed, x, z);
      out[3 * k] = x;
      out[3 * k + 1] = surface + s.weight * (stillLevel + at[1] - surface);
      out[3 * k + 2] = z;
    }
    return out;
  }

  private lastEnergy = 0;

  /**
   * The row's water and momentum out of the sea (see the class). Returns the water taken, m³; the ledger's check and the
   * energy report run on the cells it touched.
   */
  private take(s: LipStation, solver: ShallowWaterSolver, period: number, volume: number, u: number, w: number, y: number): number {
    const { h, qx, qz, bed } = solver;
    const cell0 = solver.cellIndex(s.x, s.z);
    const surface = (i: number) => h[i] + bed[i];
    // The wave's height at the station, as the swept crash measures it at its throws (crest to the trough within half a
    // wavelength ahead), and the trough its water is measured above.
    const height = waveHeightAt(solver, cell0, 0.5 * Math.sqrt(GRAVITY * Math.max(0.1, h[cell0])) * period);
    if (!(height > 0) || !(h[cell0] > 0)) return 0;
    const trough = surface(cell0) - height;
    const reach = SOURCE_REACH * height;
    this.current = s;
    this.solverRef = solver;
    this.beginCells();
    // The station's strip along its ray, sampled: each sample's share of the strip's area goes to the cell it falls in.
    const step = 0.25 * solver.dx;
    const across = 3;
    for (let k = -Math.ceil(reach / step); k <= Math.ceil(reach / step); k += 1) {
      const d = k * step;
      if (Math.abs(d) >= reach) continue;
      for (let c = 0; c < across; c += 1) {
        const side = ((c + 0.5) / across - 0.5) * s.width;
        const x = s.x + d * s.rayX - side * s.rayZ;
        const z = s.z + d * s.rayZ + side * s.rayX;
        const cell = this.cellAt(solver, x, z);
        if (cell < 0) continue;
        const above = Math.max(0, surface(cell) - Math.max(trough, bed[cell]));
        this.addWeight(cell, above * (1 - (d / reach) ** 2) * step * (s.width / across), d);
      }
    }
    let water = 0;
    for (let n = 0; n < this.touched.length; n += 1) water += this.cellWeight[n];
    if (!(water > 0)) {
      this.endCells(solver);
      return 0;
    }
    const share = Math.min(SOURCE_SHARE, volume / water);
    const thrown = share * water;
    // The momentum: first the crest rings' own forward flow along each component (the cells in the wave's upper half,
    // nearest first), then the rest as the thrust's reaction on the water column within ±H, by depth.
    const want = [thrown * u * s.rayX, thrown * u * s.rayZ];
    const fields = [qx, qz];
    const rings = this.ringsOf(solver, trough, height);
    const areaOf = (cell: number) => solver.dx * solver.dz[Math.floor(cell / solver.nx)];
    for (let a = 0; a < 2; a += 1) {
      const q = fields[a];
      const wanted = Math.abs(want[a]);
      if (!(wanted > 0)) continue;
      const sign = Math.sign(want[a]);
      let carried = 0;
      let reached = 0;
      for (; reached < rings.length && carried < wanted; reached += 1) for (const cell of rings[reached]) carried += Math.max(0, sign * q[cell]) * areaOf(cell);
      const fromRings = Math.min(wanted, carried);
      if (carried > 0) for (let g = 0; g < reached; g += 1) for (const cell of rings[g]) q[cell] -= (sign * fromRings * Math.max(0, sign * q[cell])) / carried;
      this.ledger.ringMomentum += fromRings;
      let rest = wanted - fromRings;
      if (rest > 0) rest = this.thrust(s, solver, q, sign, rest, height);
      if (rest > 0) {
        this.ledger.clamps += 1;
        if (a === 0) this.ledger.clampsX += 1;
        this.ledger.unplacedMomentum += rest;
      }
    }
    for (let n = 0; n < this.touched.length; n += 1) h[this.touched[n]] -= (share * this.cellWeight[n]) / areaOf(this.touched[n]);
    this.ledger.verticalToBed += thrown * w;
    // The ledger's check over the cells it touched, and the energy it moved.
    this.check(solver, -thrown, -want[0], -want[1]);
    const rho = THROWN_LIP.density;
    const jet = rho * thrown * (0.5 * (u * u + w * w) + GRAVITY * y);
    this.lastEnergy = this.energyOfTouched(solver) + jet - this.energyBefore(solver);
    this.ledger.launchEnergy += this.lastEnergy;
    this.endCells(solver);
    return thrown;
  }

  /**
   * The jet's thrust's reaction: `rest` m⁴/s of one component taken from the crest's water column along the station's ray,
   * within ±H first (widened by H at a time to the source reach), by each cell's water, never past its own forward flow.
   * Returns what could not be placed.
   */
  private thrust(s: LipStation, solver: ShallowWaterSolver, q: Float64Array, sign: number, rest: number, height: number): number {
    const { h } = solver;
    const areaOf = (cell: number) => solver.dx * solver.dz[Math.floor(cell / solver.nx)];
    const step = 0.5 * solver.dx;
    for (let band = height; rest > 1e-12 && band <= SOURCE_REACH * height + 1e-9; band += height) {
      const cells: number[] = [];
      const seen = new Set<number>();
      for (let k = -Math.ceil(band / step); k <= Math.ceil(band / step); k += 1) {
        const d = k * step;
        if (Math.abs(d) > band) continue;
        const cell = this.cellAt(solver, s.x + d * s.rayX, s.z + d * s.rayZ);
        if (cell < 0 || seen.has(cell) || !(h[cell] > 0)) continue;
        seen.add(cell);
        cells.push(cell);
        this.touch(cell, solver);
      }
      // Water-filling by depth: each cell's share of the column's water. A cell flowing along the jet's component is
      // slowed at most to rest (never reversed); one still or flowing against it is pushed further against it, which
      // reverses nothing (on the pool's oblique rays the sea's crest water often runs across the jet's x part).
      const along = cells.map((cell) => sign * q[cell] > 0);
      for (let pass = 0; pass < 8 && rest > 1e-12; pass += 1) {
        let mass = 0;
        cells.forEach((cell, n) => { if (!along[n] || sign * q[cell] > 0) mass += h[cell] * areaOf(cell); });
        if (!(mass > 0)) break;
        let placed = 0;
        cells.forEach((cell, n) => {
          if (along[n] && !(sign * q[cell] > 0)) return;
          const area = areaOf(cell);
          const share = (rest * h[cell] * area) / mass;
          const takeHere = along[n] ? Math.min(share, sign * q[cell] * area) : share;
          q[cell] -= (sign * takeHere) / area;
          placed += takeHere;
        });
        rest -= placed;
        this.ledger.thrustMomentum += placed;
        if (!(placed > 0)) break;
      }
    }
    return rest > 1e-12 ? rest : 0;
  }

  /** The cells in the wave's upper half along the station's ray, in rings a cell further out each way, nearest first. */
  private ringsOf(solver: ShallowWaterSolver, trough: number, height: number): number[][] {
    const { h, bed } = solver;
    const s = this.current!;
    const rings: number[][] = [];
    const seen = new Set<number>();
    for (let k = 0, back = true, ahead = true; back || ahead; k += 1) {
      const ring: number[] = [];
      for (const side of k === 0 ? [0] : [-1, 1]) {
        if (side < 0 && !back) continue;
        if (side > 0 && !ahead) continue;
        const d = side * k * solver.dx;
        const cell = this.cellAt(solver, s.x + d * s.rayX, s.z + d * s.rayZ);
        const upper = cell >= 0 && h[cell] > 0 && h[cell] + bed[cell] - trough >= 0.5 * height;
        if (!upper) {
          if (side < 0) back = false;
          else if (side > 0) ahead = false;
          else { back = false; ahead = false; }
          continue;
        }
        if (seen.has(cell)) continue;
        seen.add(cell);
        ring.push(cell);
        this.touch(cell, solver);
      }
      if (ring.length > 0) rings.push(ring);
      if (k > 200) break;
    }
    return rings;
  }

  private current?: LipStation;

  /** The sheet's flight under g alone, and its landings. */
  private fly(dt: number, solver: ShallowWaterSolver, lip: PlungingLip, stillLevel: number): void {
    let i = 0;
    while (i < this.count) {
      const vy0 = this.vy[i];
      this.px[i] = this.x[i];
      this.py[i] = this.y[i];
      this.pz[i] = this.z[i];
      // Gravity, and nothing else: the only force on a flying point (the owner's rule 11; the T6 code check).
      this.vy[i] -= GRAVITY * dt;
      this.x[i] += this.vx[i] * dt;
      this.y[i] += vy0 * dt - 0.5 * GRAVITY * dt * dt;
      this.z[i] += this.vz[i] * dt;
      this.age[i] += dt;
      const s = this.byKey.get(this.stationOf[i]);
      const ground = s ? this.drawnSurface(s, this.x[i], this.z[i], solver, stillLevel) : Number.NaN;
      const sea = solver.sampleCentered(solver.h, this.x[i], this.z[i]) + solver.sampleCentered(solver.bed, this.x[i], this.z[i]);
      const under = Number.isFinite(ground) ? ground : sea;
      if (this.vy[i] < 0 && this.y[i] <= under) {
        // It meets the surface within this step: back along its own flight to where it crosses (g alone, exact), so
        // it lands on the surface, not under it.
        const drop = this.py[i] - under;
        const root = vy0 * vy0 + 2 * GRAVITY * drop;
        const t = drop > 0 && root >= 0 ? Math.min(dt, Math.max(0, (vy0 + Math.sqrt(root)) / GRAVITY)) : 0;
        this.x[i] = this.px[i] + this.vx[i] * t;
        this.y[i] = this.py[i] + vy0 * t - 0.5 * GRAVITY * t * t;
        this.z[i] = this.pz[i] + this.vz[i] * t;
        this.vy[i] = vy0 - GRAVITY * t;
        this.age[i] += t - dt;
        if (Number.isFinite(ground) && ground < sea - 1e-9) this.ledger.landingsUnderSea += 1;
        this.land(i, solver, lip, Number.isFinite(ground));
        continue;
      }
      if (this.age[i] > THROWN_LIP.maxFlight) {
        this.land(i, solver, lip, Number.isFinite(ground));
        continue;
      }
      i += 1;
    }
  }

  /**
   * The surface a flying point at (x, z) meets at station s, as the loft lifts it off the water; NaN beyond the drawn
   * frame (the sea's own surface there). Behind the drawn crest: its outer surface (the highest crossing, back to crest).
   * From the crest on: the lowest crossing of the drawn frame (crest to front), the face and the cavity's floor. The case's
   * own jet above the cavity is the water the rows stand in for, never ground: read from the throat's landmark, it was
   * (run 3) once the case's landmarks are reassigned at its touchdown frame and the throat drops to the trough.
   */
  private drawnSurface(s: LipStation, x: number, z: number, solver: ShallowWaterSolver, stillLevel: number): number {
    const along = (x - s.anchorX) * s.rayX + (z - s.anchorZ) * s.rayZ;
    const p = s.profile;
    const behind = along < p[2 * LANDMARK.crest];
    const from = behind ? LANDMARK.back : LANDMARK.crest;
    const to = behind ? LANDMARK.crest : LANDMARK.front;
    let above = Number.NaN;
    for (let k = from; k < to; k += 1) {
      const x0 = p[2 * k];
      const x1 = p[2 * k + 2];
      if ((x0 - along) * (x1 - along) <= 0 && x0 !== x1) {
        const y = p[2 * k + 1] + ((along - x0) / (x1 - x0)) * (p[2 * k + 3] - p[2 * k + 1]);
        if (behind ? !(y <= above) : !(y >= above)) above = y;
      }
    }
    if (!Number.isFinite(above)) return Number.NaN;
    const sea = solver.sampleCentered(solver.h, x, z) + solver.sampleCentered(solver.bed, x, z);
    // The one-water fix (the advisor's join addendum, (A)): the surface the rider sees and meets is the seam blend's
    // (`SweptLoft.seamY`, its floor rule: every surface a row meets is the wave's floor, its back or its face), where the
    // case's share α grows with its height over the sea and its slice's course, so it never lies under the sea.
    const delta = s.weight * (stillLevel + above - sea);
    if (!(delta > 0)) return sea;
    const alpha = this.seam ? seamCourseWeight(s.tau, this.seam, s.footDepth) * seamHeightWeight(delta, seamBand(this.seam.band, s.footHeight)) : 1;
    return sea + alpha * delta;
  }

  /** Point i comes down: its water and horizontal momentum back to the sea's cells under it (bilinear), then the lip's landing effects. */
  private land(i: number, solver: ShallowWaterSolver, lip: PlungingLip, onFace: boolean): void {
    const volume = this.volume[i];
    const [x, y, z, vx, vy, vz] = [this.x[i], this.y[i], this.z[i], this.vx[i], this.vy[i], this.vz[i]];
    this.beginCells();
    const corners = this.bilinear(solver, x, z);
    for (const [cell] of corners) this.touch(cell, solver);
    const areaOf = (cell: number) => solver.dx * solver.dz[Math.floor(cell / solver.nx)];
    let given = 0;
    for (const [cell, weight] of corners) {
      const area = areaOf(cell);
      solver.h[cell] += (weight * volume) / area;
      solver.qx[cell] += (weight * volume * vx) / area;
      solver.qz[cell] += (weight * volume * vz) / area;
      given += weight;
    }
    if (corners.length === 0 || Math.abs(given - 1) > 1e-12) {
      // Off the grid (an open edge): it has left the sea, counted as landed on the sea.
    }
    this.check(solver, volume, volume * vx, volume * vz);
    const rho = THROWN_LIP.density;
    const jet = rho * volume * (0.5 * (vx * vx + vy * vy + vz * vz) + GRAVITY * y);
    const change = this.energyOfTouched(solver) - this.energyBefore(solver) - jet;
    this.ledger.landingEnergy += change;
    if (change > 1e-6 * jet) {
      this.ledger.landingsAddingEnergy += 1;
      // The first few, whole, for the record (the bar is none).
      if (this.adding.length < 16) {
        const sea = solver.sampleCentered(solver.h, x, z) + solver.sampleCentered(solver.bed, x, z);
        this.adding.push({ time: solver.time, row: this.rowOf[i], face: onFace ? 1 : 0, energy: change, jet, volume, aboveSea: y - sea, vx, vy, vz, age: this.age[i] });
      }
    }
    this.endCells(solver);
    this.ledger.landed += 1;
    if (!onFace) this.ledger.landedOnSea += 1;
    this.ledger.landedWater += volume;
    this.ledger.verticalToTurbulence += volume * vy;
    if (this.record) {
      this.events.push({
        kind: 'land', time: solver.time, station: this.stationOf[i], row: this.rowOf[i], x, y, z, vx, vy, vz, volume,
        tau: Number.NaN, scale: Number.NaN, throwX: Number.NaN, throwZ: Number.NaN, rayX: Number.NaN, rayZ: Number.NaN, face: onFace ? 1 : 0, energy: change,
      });
    }
    // The lip's own landing: the foam where it lands (white only here and now), the air, the plunge zone.
    const flight = this.flight;
    flight.launch.x = this.launchX[i];
    flight.launch.y = this.launchY[i];
    flight.launch.z = this.launchZ[i];
    flight.y = y;
    flight.age = this.age[i];
    flight.volume = volume;
    flight.waveHeight = 0;
    flight.swept = true;
    lip.onLand?.(x, z, volume, vx, vy, vz, flight);
    this.remove(i);
  }

  /** A slot for a new point. */
  private add(): number {
    if (this.count === this.x.length) {
      const grow = <T extends Float64Array | Int32Array>(a: T): T => {
        const b = new (a.constructor as new (n: number) => T)(2 * a.length);
        b.set(a);
        return b;
      };
      this.x = grow(this.x); this.y = grow(this.y); this.z = grow(this.z);
      this.vx = grow(this.vx); this.vy = grow(this.vy); this.vz = grow(this.vz);
      this.volume = grow(this.volume); this.age = grow(this.age); this.rowOf = grow(this.rowOf);
      this.launchX = grow(this.launchX); this.launchY = grow(this.launchY); this.launchZ = grow(this.launchZ);
      this.px = grow(this.px); this.py = grow(this.py); this.pz = grow(this.pz); this.stationNum = grow(this.stationNum);
      this.releaseTau = grow(this.releaseTau); this.blockOf = grow(this.blockOf);
    }
    const i = this.count;
    this.count += 1;
    return i;
  }

  /** Point i leaves: the last takes its slot. */
  private remove(i: number): void {
    const last = this.count - 1;
    if (i !== last) {
      this.x[i] = this.x[last]; this.y[i] = this.y[last]; this.z[i] = this.z[last];
      this.vx[i] = this.vx[last]; this.vy[i] = this.vy[last]; this.vz[i] = this.vz[last];
      this.volume[i] = this.volume[last]; this.age[i] = this.age[last]; this.rowOf[i] = this.rowOf[last];
      this.launchX[i] = this.launchX[last]; this.launchY[i] = this.launchY[last]; this.launchZ[i] = this.launchZ[last];
      this.px[i] = this.px[last]; this.py[i] = this.py[last]; this.pz[i] = this.pz[last];
      this.stationNum[i] = this.stationNum[last];
      this.stationOf[i] = this.stationOf[last];
      this.releaseTau[i] = this.releaseTau[last];
      this.blockOf[i] = this.blockOf[last];
    }
    this.count = last;
    this.stationOf.length = last;
  }

  // ---------------------------------------------------------------- the sheet: drawn and struck alike

  /**
   * The sheet this step: the rows of each pair of neighbouring stations joined row to row (row r to r + 1, station to
   * its neighbour along the crest) into two triangles a quad, each kept where all three of its points are in flight.
   * A triangle's id is stable while its points fly (station, row, half), and never meets a `PlungingLip` id (theirs are
   * whole numbers). Each point's water is spread over a third of the triangles round it: a triangle's water is the
   * shares its points give it, its thickness that water over its area.
   */
  sheet(): Readonly<ThrownSheet> {
    if (!this.sheetStale) return this.built;
    const started = performance.now();
    this.sheetStale = false;
    const out = this.built;
    out.count = 0;
    // Each station's points by row.
    const byStation = new Map<number, Int32Array>();
    for (let i = 0; i < this.count; i += 1) {
      const num = this.stationNum[i];
      let rows = byStation.get(num);
      if (!rows) {
        rows = new Int32Array(ROWS).fill(-1);
        byStation.set(num, rows);
      }
      rows[this.rowOf[i]] = i;
    }
    // Joins whose stations have neither rows in flight nor a place this step go.
    const current = new Set<number>();
    for (const s of this.stations) current.add(s.num);
    for (const [from, to] of this.nextOf) {
      if (!byStation.has(from) && !current.has(from)) this.nextOf.delete(from);
      else if (!byStation.has(to) && !current.has(to)) this.nextOf.delete(from);
    }
    if (this.parts.joins || this.parts.blocks) {
      for (const num of this.stationThrow.keys()) if (!byStation.has(num) && !current.has(num)) this.stationThrow.delete(num);
      this.sheetJoins.length = 0;
      for (const [from, to] of this.nextOf) {
        if (!byStation.has(from) || !byStation.has(to)) continue;
        if (this.parts.joins && this.joinTooLong(from, to)) {
          this.joinsDropped += 1;
          continue;
        }
        this.joinsDrawn += 1;
        this.sheetJoins.push([from, to]);
      }
      if (this.parts.blocks) {
        this.blockBuild(out);
        this.sheetMs += performance.now() - started;
        return out;
      }
    }
    if (out.pointThickness.length < this.x.length) out.pointThickness = new Float64Array(this.x.length);
    const area = out.pointThickness;
    area.fill(0, 0, this.count);
    const triangle = (p: number, q: number, r: number, id: number) => {
      if (p < 0 || q < 0 || r < 0) return;
      const n = out.count;
      if (n === out.a.length) {
        const grow = <T extends Int32Array | Float64Array>(a: T): T => {
          const b = new (a.constructor as new (n: number) => T)(2 * a.length);
          b.set(a);
          return b;
        };
        out.a = grow(out.a); out.b = grow(out.b); out.c = grow(out.c); out.id = grow(out.id); out.area = grow(out.area);
        out.water = grow(out.water); out.thickness = grow(out.thickness);
      }
      out.a[n] = p;
      out.b[n] = q;
      out.c[n] = r;
      out.id[n] = id;
      const tri = this.areaOf(p, q, r);
      out.area[n] = tri;
      area[p] += tri / 3;
      area[q] += tri / 3;
      area[r] += tri / 3;
      out.count += 1;
    };
    for (const [from, to] of this.nextOf) {
      const a = byStation.get(from);
      const b = byStation.get(to);
      if (!a || !b) continue;
      if (this.parts.joins && this.joinTooLong(from, to)) continue;
      for (let r = 0; r + 1 < ROWS; r += 1) {
        const base = -((from * ROWS + r) * 2) - 0.5;
        triangle(a[r], b[r], a[r + 1], base);
        triangle(b[r], b[r + 1], a[r + 1], base - 1);
      }
    }
    // The water: each point's spread over a third of its triangles' area (`area` holds each point's share of area).
    for (let n = 0; n < out.count; n += 1) {
      const tri = out.area[n];
      let water = 0;
      for (const p of [out.a[n], out.b[n], out.c[n]]) water += area[p] > 0 ? (this.volume[p] * tri) / (3 * area[p]) : 0;
      out.water[n] = water;
      out.thickness[n] = tri > 1e-9 ? water / tri : 0;
    }
    for (let i = 0; i < this.count; i += 1) area[i] = area[i] > 1e-9 ? this.volume[i] / area[i] : 0;
    this.sheetMs += performance.now() - started;
    return out;
  }

  /** `parts.joins`: whether the join's stations' throws stand more than `THROWN_LIP.joinReach` of their mean width apart. */
  private joinTooLong(from: number, to: number): boolean {
    const a = this.stationThrow.get(from);
    const b = this.stationThrow.get(to);
    if (!a || !b) return false;
    return Math.hypot(a.x - b.x, a.z - b.z) > THROWN_LIP.joinReach * 0.5 * (a.width + b.width);
  }

  /**
   * `parts.blocks`: the sheet on blocks of rows (`blockOfRow`) instead of every row. Each station's block k runs from
   * its oldest row in flight (its head) to the next block's head, or for the newest block to its newest row; neighbouring
   * stations' block k join into a quad of two triangles, id stable per (station, block, half). A block's rows give
   * their water to the triangles of its strip that touch its station, by a third of each triangle's area per point of
   * that station it has (as a point's water today), and a strike's change goes back to the block's rows by their share
   * of the water their block gave the triangle (`forEachContactNear`).
   */
  private blockBuild(out: ThrownSheet): void {
    // Each station's blocks: head (oldest by release time), newest, and the block's water and rows.
    const blockList = new Map<number, { head: number[]; newest: number[]; water: number[] }>();
    for (let i = 0; i < this.count; i += 1) {
      const num = this.stationNum[i];
      let b = blockList.get(num);
      if (!b) {
        b = { head: [], newest: [], water: [] };
        blockList.set(num, b);
      }
      const k = this.blockOf[i];
      while (b.head.length <= k) {
        b.head.push(-1);
        b.newest.push(-1);
        b.water.push(0);
      }
      const h = b.head[k];
      if (h < 0 || this.releaseTau[i] < this.releaseTau[h]) b.head[k] = i;
      const n = b.newest[k];
      if (n < 0 || this.releaseTau[i] > this.releaseTau[n]) b.newest[k] = i;
      b.water[k] += this.volume[i];
    }
    // A young newest block (its rows spanning under `THROWN_LIP.youngBlock` of a block) joins the block before it.
    const merged = new Map<number, number>();
    for (const [num, b] of blockList) {
      let k = b.head.length - 1;
      while (k >= 0 && b.head[k] < 0) k -= 1;
      if (k < 1 || b.head[k - 1] < 0) continue;
      if (this.releaseTau[b.newest[k]] - this.releaseTau[b.head[k]] >= THROWN_LIP.youngBlock * THROWN_LIP.blockTau - 1e-9) continue;
      b.water[k - 1] += b.water[k];
      b.newest[k - 1] = b.newest[k];
      b.head[k] = -1;
      b.newest[k] = -1;
      b.water[k] = 0;
      merged.set(num, k);
    }
    const end = (b: { head: number[]; newest: number[] }, k: number): number => {
      if (k + 1 < b.head.length && b.head[k + 1] >= 0) return b.head[k + 1];
      return b.newest[k] !== b.head[k] ? b.newest[k] : -1;
    };
    // The blocks (station, k) that give a triangle: their index, water and area share.
    const bs = this.blockSheet;
    bs.blocks = 0;
    const blockIndex = new Map<number, number>();
    const indexOf = (num: number, k: number, water: number): number => {
      const key = num * BLOCK_SLOTS + k;
      let n = blockIndex.get(key);
      if (n === undefined) {
        n = bs.blocks;
        bs.blocks += 1;
        if (n >= bs.blockWater.length) {
          const grow = <T extends Int32Array | Float64Array>(a: T): T => {
            const c = new (a.constructor as new (n: number) => T)(2 * a.length);
            c.set(a);
            return c;
          };
          bs.blockWater = grow(bs.blockWater);
          bs.blockShare = grow(bs.blockShare);
          bs.blockStart = grow(bs.blockStart);
        }
        bs.blockWater[n] = water;
        bs.blockShare[n] = 0;
        blockIndex.set(key, n);
      }
      return n;
    };
    const triangle = (p: number, q: number, r: number, id: number, blockA: number, countA: number, blockB: number): void => {
      const n = out.count;
      if (n === out.a.length) {
        const grow = <T extends Int32Array | Float64Array>(a: T): T => {
          const b = new (a.constructor as new (n: number) => T)(2 * a.length);
          b.set(a);
          return b;
        };
        out.a = grow(out.a); out.b = grow(out.b); out.c = grow(out.c); out.id = grow(out.id); out.area = grow(out.area);
        out.water = grow(out.water); out.thickness = grow(out.thickness);
      }
      if (2 * n + 1 >= bs.triBlock.length) {
        const tb = new Int32Array(2 * bs.triBlock.length);
        tb.set(bs.triBlock);
        bs.triBlock = tb;
        const tg = new Float64Array(2 * bs.triGave.length);
        tg.set(bs.triGave);
        bs.triGave = tg;
      }
      out.a[n] = p;
      out.b[n] = q;
      out.c[n] = r;
      out.id[n] = id;
      const tri = this.areaOf(p, q, r);
      out.area[n] = tri;
      bs.triBlock[2 * n] = blockA;
      bs.triBlock[2 * n + 1] = blockB;
      // For now each block's share of the triangle's area (its points' thirds); the water below.
      bs.triGave[2 * n] = (tri * countA) / 3;
      bs.triGave[2 * n + 1] = (tri * (3 - countA)) / 3;
      bs.blockShare[blockA] += bs.triGave[2 * n];
      bs.blockShare[blockB] += bs.triGave[2 * n + 1];
      out.count += 1;
    };
    for (const [from, to] of this.sheetJoins) {
      const a = blockList.get(from);
      const b = blockList.get(to);
      if (!a || !b) continue;
      const blocks = Math.min(a.head.length, b.head.length);
      for (let k = 0; k < blocks; k += 1) {
        const aHead = a.head[k];
        const bHead = b.head[k];
        if (aHead < 0 || bHead < 0) continue;
        const aEnd = end(a, k);
        const bEnd = end(b, k);
        if (aEnd < 0 || bEnd < 0) continue;
        const ia = indexOf(from, k, a.water[k]);
        const ib = indexOf(to, k, b.water[k]);
        const base = -((from * BLOCK_SLOTS + k) * 2) - 0.5;
        triangle(aHead, bHead, aEnd, base, ia, 2, ib);
        triangle(bHead, bEnd, aEnd, base - 1, ia, 1, ib);
      }
    }
    // The water: each block's spread over its share of its triangles' area; each triangle's, the two blocks' gifts.
    const pointWater = this.built.pointThickness.length >= this.count ? this.built.pointThickness : (this.built.pointThickness = new Float64Array(this.x.length));
    pointWater.fill(0, 0, this.count);
    const pointArea = this.pointAreaScratch.length >= this.count ? this.pointAreaScratch : (this.pointAreaScratch = new Float64Array(this.x.length));
    pointArea.fill(0, 0, this.count);
    for (let n = 0; n < out.count; n += 1) {
      let water = 0;
      for (let h = 0; h < 2; h += 1) {
        const k = bs.triBlock[2 * n + h];
        const share = bs.blockShare[k];
        const gave = share > 0 ? (bs.blockWater[k] * bs.triGave[2 * n + h]) / share : 0;
        bs.triGave[2 * n + h] = gave;
        water += gave;
      }
      out.water[n] = water;
      const tri = out.area[n];
      out.thickness[n] = tri > 1e-9 ? water / tri : 0;
      for (const p of [out.a[n], out.b[n], out.c[n]]) {
        pointWater[p] += water;
        pointArea[p] += tri;
      }
    }
    // Each point's drawn thickness: its triangles' water over their area (0 where it is in no triangle).
    for (let i = 0; i < this.count; i += 1) pointWater[i] = pointArea[i] > 1e-9 ? pointWater[i] / pointArea[i] : 0;
    // Each block's rows, for the strike's hand-back.
    const rowsOf = bs.blockRows.length >= this.count ? bs.blockRows : (bs.blockRows = new Int32Array(this.x.length));
    if (bs.blockStart.length < bs.blocks + 1) bs.blockStart = new Int32Array(2 * (bs.blocks + 1));
    const counts = new Int32Array(bs.blocks + 1);
    const which = this.rowBlockScratch.length >= this.count ? this.rowBlockScratch : (this.rowBlockScratch = new Int32Array(this.x.length));
    for (let i = 0; i < this.count; i += 1) {
      const num = this.stationNum[i];
      const k = merged.get(num) === this.blockOf[i] ? this.blockOf[i] - 1 : this.blockOf[i];
      const n = blockIndex.get(num * BLOCK_SLOTS + k);
      which[i] = n ?? -1;
      if (n !== undefined) counts[n + 1] += 1;
    }
    for (let n = 0; n < bs.blocks; n += 1) counts[n + 1] += counts[n];
    for (let n = 0; n <= bs.blocks; n += 1) bs.blockStart[n] = counts[n];
    for (let i = 0; i < this.count; i += 1) if (which[i] >= 0) rowsOf[counts[which[i]]++] = i;
  }

  private pointAreaScratch = new Float64Array(0);
  private rowBlockScratch = new Int32Array(0);

  private areaOf(p: number, q: number, r: number): number {
    const ux = this.x[q] - this.x[p], uy = this.y[q] - this.y[p], uz = this.z[q] - this.z[p];
    const vx = this.x[r] - this.x[p], vy = this.y[r] - this.y[p], vz = this.z[r] - this.z[p];
    const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
    return 0.5 * Math.sqrt(cx * cx + cy * cy + cz * cz);
  }

  /** Is a live sheet above this point? Only for the manual tuck. Strike impulses
   * stay with forEachContactNear so a falling sheet never hits the rider twice. */
  covers(x: number, y: number, z: number): boolean {
    const sheet = this.sheet();
    for (let n = 0; n < sheet.count; n++) {
      const a = sheet.a[n], b = sheet.b[n], c = sheet.c[n];
      if (x < Math.min(this.x[a], this.x[b], this.x[c]) || x > Math.max(this.x[a], this.x[b], this.x[c])) continue;
      if (z < Math.min(this.z[a], this.z[b], this.z[c]) || z > Math.max(this.z[a], this.z[b], this.z[c])) continue;
      const bx = this.x[b] - this.x[a], bz = this.z[b] - this.z[a];
      const cx = this.x[c] - this.x[a], cz = this.z[c] - this.z[a];
      const det = bx * cz - bz * cx;
      if (Math.abs(det) < 1e-9 || !(sheet.water[n] > 0)) continue;
      const dx = x - this.x[a], dz = z - this.z[a];
      const u = (dx * cz - dz * cx) / det, v = (dz * bx - dx * bz) / det;
      if (u < 0 || v < 0 || u + v > 1) continue;
      const mid = (1 - u - v) * this.y[a] + u * this.y[b] + v * this.y[c];
      if (y < mid - 0.5 * sheet.thickness[n]) return true;
    }
    return false;
  }

  private readonly offer = {
    id: 0, previousPosition: new Vector3(), position: new Vector3(), velocity: new Vector3(), volume: 0, radius: 0, struckMass: 0,
  } satisfies LipContactParcel;
  private readonly bary = new Float64Array(3);

  /**
   * The sheet's triangles within `reach` of a body part at `center` (`LipParcelSource`; the consult's §4): each offered at
   * its closest point there, with its stable id, its points' velocity and swept start there, its water, half its
   * thickness as its radius, and the struck mass: the water the part intercepts, ρ × its thickness × the part's projected
   * area (a sphere of radius `reach` less the query's margin), capped by the triangle's own water (in place of
   * `LIP_CONTACT.fraction`'s 5 % of a parcel). The exchange is the rider's own (`resolveLipContact`); the triangle's
   * change of momentum goes back to its three points by the water each gave it, so the sheet keeps it to landing.
   */
  forEachContactNear(center: Vector3, reach: number, visit: (parcel: LipContactParcel) => void): void {
    if (!Number.isFinite(center.x + center.y + center.z + reach) || this.count === 0) return;
    const sheet = this.sheet();
    const radius = Math.max(0, reach - LIP_QUERY_MARGIN);
    const partArea = Math.PI * radius * radius;
    const c = this.offer;
    const b = this.bary;
    for (let n = 0; n < sheet.count; n += 1) {
      const water = sheet.water[n];
      if (!(water > 0)) continue;
      const p = [sheet.a[n], sheet.b[n], sheet.c[n]];
      if (!this.closest(p[0], p[1], p[2], center, b)) continue;
      const x = b[0] * this.x[p[0]] + b[1] * this.x[p[1]] + b[2] * this.x[p[2]];
      const y = b[0] * this.y[p[0]] + b[1] * this.y[p[1]] + b[2] * this.y[p[2]];
      const z = b[0] * this.z[p[0]] + b[1] * this.z[p[1]] + b[2] * this.z[p[2]];
      if ((x - center.x) ** 2 + (y - center.y) ** 2 + (z - center.z) ** 2 > reach * reach) continue;
      c.id = sheet.id[n];
      c.position.set(x, y, z);
      c.previousPosition.set(
        b[0] * this.px[p[0]] + b[1] * this.px[p[1]] + b[2] * this.px[p[2]],
        b[0] * this.py[p[0]] + b[1] * this.py[p[1]] + b[2] * this.py[p[2]],
        b[0] * this.pz[p[0]] + b[1] * this.pz[p[1]] + b[2] * this.pz[p[2]],
      );
      const vx = b[0] * this.vx[p[0]] + b[1] * this.vx[p[1]] + b[2] * this.vx[p[2]];
      const vy = b[0] * this.vy[p[0]] + b[1] * this.vy[p[1]] + b[2] * this.vy[p[2]];
      const vz = b[0] * this.vz[p[0]] + b[1] * this.vz[p[1]] + b[2] * this.vz[p[2]];
      c.velocity.set(vx, vy, vz);
      c.volume = water;
      c.radius = Math.max(0.02, 0.5 * sheet.thickness[n]);
      c.struckMass = LIP_CONTACT.density * Math.min(water, sheet.thickness[n] * partArea);
      visit(c);
      const dvx = c.velocity.x - vx;
      const dvy = c.velocity.y - vy;
      const dvz = c.velocity.z - vz;
      if (dvx === 0 && dvy === 0 && dvz === 0) continue;
      // The triangle's water came from its points (`sheet`): point q gave it c = its thickness × a third of the
      // triangle's area. It takes that water's share of the change: its velocity moves by (c / its water) × Δv, so
      // Σ water × Δv over the points is the triangle's water × its Δv, the strike's reaction, exactly.
      let gx = 0, gy = 0, gz = 0;
      if (this.parts.blocks) {
        // The block sheet: each of the triangle's two blocks gave it water; its rows take that share of the change, each by
        // its own share of the block's water, so Σ water × Δv over them is again the triangle's water × its Δv.
        const bs = this.blockSheet;
        for (let h = 0; h < 2; h += 1) {
          const k = bs.triBlock[2 * n + h];
          const blockWater = bs.blockWater[k];
          if (!(blockWater > 0)) continue;
          const f = bs.triGave[2 * n + h] / blockWater;
          for (let j = bs.blockStart[k]; j < bs.blockStart[k + 1]; j += 1) {
            const q = bs.blockRows[j];
            this.vx[q] += f * dvx;
            this.vy[q] += f * dvy;
            this.vz[q] += f * dvz;
            gx += this.volume[q] * f * dvx;
            gy += this.volume[q] * f * dvy;
            gz += this.volume[q] * f * dvz;
          }
        }
      }
      for (let k = 0; k < 3 && !this.parts.blocks; k += 1) {
        const q = p[k];
        const gave = (sheet.pointThickness[q] * sheet.area[n]) / 3;
        const f = this.volume[q] > 0 ? gave / this.volume[q] : 0;
        this.vx[q] += f * dvx;
        this.vy[q] += f * dvy;
        this.vz[q] += f * dvz;
        gx += this.volume[q] * f * dvx;
        gy += this.volume[q] * f * dvy;
        gz += this.volume[q] * f * dvz;
      }
      const ex = gx - water * dvx, ey = gy - water * dvy, ez = gz - water * dvz;
      this.ledger.strikes += 1;
      this.ledger.strikeMomentum += water * Math.sqrt(dvx * dvx + dvy * dvy + dvz * dvz);
      this.ledger.worstStrike = Math.max(this.ledger.worstStrike, Math.sqrt(ex * ex + ey * ey + ez * ez));
    }
  }

  /**
   * The closest point of triangle (p, q, r) to `center`, as barycentric weights in `out` (Ericson, Real-Time Collision
   * Detection, 5.1.5). False for a degenerate triangle.
   */
  private closest(p: number, q: number, r: number, center: Vector3, out: Float64Array): boolean {
    const ax = this.x[p], ay = this.y[p], az = this.z[p];
    const abx = this.x[q] - ax, aby = this.y[q] - ay, abz = this.z[q] - az;
    const acx = this.x[r] - ax, acy = this.y[r] - ay, acz = this.z[r] - az;
    const apx = center.x - ax, apy = center.y - ay, apz = center.z - az;
    const d1 = abx * apx + aby * apy + abz * apz;
    const d2 = acx * apx + acy * apy + acz * apz;
    const set = (u: number, v: number, w: number) => { out[0] = u; out[1] = v; out[2] = w; return true; };
    if (d1 <= 0 && d2 <= 0) return set(1, 0, 0);
    const bpx = center.x - this.x[q], bpy = center.y - this.y[q], bpz = center.z - this.z[q];
    const d3 = abx * bpx + aby * bpy + abz * bpz;
    const d4 = acx * bpx + acy * bpy + acz * bpz;
    if (d3 >= 0 && d4 <= d3) return set(0, 1, 0);
    const vc = d1 * d4 - d3 * d2;
    if (vc <= 0 && d1 >= 0 && d3 <= 0) {
      const v = d1 / (d1 - d3);
      return set(1 - v, v, 0);
    }
    const cpx = center.x - this.x[r], cpy = center.y - this.y[r], cpz = center.z - this.z[r];
    const d5 = abx * cpx + aby * cpy + abz * cpz;
    const d6 = acx * cpx + acy * cpy + acz * cpz;
    if (d6 >= 0 && d5 <= d6) return set(0, 0, 1);
    const vb = d5 * d2 - d1 * d6;
    if (vb <= 0 && d2 >= 0 && d6 <= 0) {
      const w = d2 / (d2 - d6);
      return set(1 - w, 0, w);
    }
    const va = d3 * d6 - d5 * d4;
    if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) {
      const w = (d4 - d3) / ((d4 - d3) + (d5 - d6));
      return set(0, 1 - w, w);
    }
    const sum = va + vb + vc;
    if (!(Math.abs(sum) > 1e-18)) return false;
    const v = vb / sum;
    const w = vc / sum;
    return set(1 - v - w, v, w);
  }

  /**
   * The sheet for the page (the same triangles the rider meets): `points` takes x, y, z and thickness (m) of every point
   * in flight (`THROWN_SHEET_STRIDE`), `triangles` their three points' places in it. Returns how many of each it wrote;
   * past either's capacity the rest is left out (a triangle past the points' too).
   */
  writeSheet(points: Float32Array, triangles: Uint32Array): { points: number; triangles: number } {
    const sheet = this.sheet();
    const pointCount = Math.min(this.count, Math.floor(points.length / THROWN_SHEET_STRIDE));
    for (let i = 0; i < pointCount; i += 1) {
      const o = i * THROWN_SHEET_STRIDE;
      points[o] = this.x[i];
      points[o + 1] = this.y[i];
      points[o + 2] = this.z[i];
      points[o + 3] = sheet.pointThickness[i];
    }
    let written = 0;
    const cap = Math.floor(triangles.length / 3);
    for (let n = 0; n < sheet.count && written < cap; n += 1) {
      const a = sheet.a[n], b = sheet.b[n], c = sheet.c[n];
      if (a >= pointCount || b >= pointCount || c >= pointCount) continue;
      triangles[3 * written] = a;
      triangles[3 * written + 1] = b;
      triangles[3 * written + 2] = c;
      written += 1;
    }
    return { points: pointCount, triangles: written };
  }

  /** The sheet's water in flight, m³. */
  get inFlight(): number {
    let v = 0;
    for (let i = 0; i < this.count; i += 1) v += this.volume[i];
    return v;
  }

  // ---------------------------------------------------------------- the touched cells: the ledger's check and the energy

  private beginCells(): void {
    for (const cell of this.touched) this.mark.delete(cell);
    this.touched.length = 0;
    this.mark.clear();
  }

  private touch(cell: number, solver: ShallowWaterSolver): number {
    let n = this.mark.get(cell);
    if (n !== undefined) return n;
    n = this.touched.length;
    this.touched.push(cell);
    this.mark.set(cell, n);
    if (this.cellWeight.length <= n) {
      const size = Math.max(64, 2 * this.cellWeight.length);
      const w = new Float64Array(size);
      w.set(this.cellWeight);
      this.cellWeight = w;
      const b = new Float64Array(3 * size);
      b.set(this.before);
      this.before = b;
    }
    this.cellWeight[n] = 0;
    const area = solver.dx * solver.dz[Math.floor(cell / solver.nx)];
    this.before[3 * n] = solver.h[cell] * area;
    this.before[3 * n + 1] = solver.qx[cell] * area;
    this.before[3 * n + 2] = solver.qz[cell] * area;
    return n;
  }

  private addWeight(cell: number, weight: number, _d: number): void {
    const n = this.touch(cell, this.solverRef!);
    this.cellWeight[n] += weight;
  }

  private solverRef?: ShallowWaterSolver;

  /** Δsea + Δsheet over the touched cells: `water`, `mx`, `mz` are what the sheet gave the sea (negative: took). */
  private check(solver: ShallowWaterSolver, water: number, mx: number, mz: number): void {
    let dh = 0;
    let dx = 0;
    let dz = 0;
    for (let n = 0; n < this.touched.length; n += 1) {
      const cell = this.touched[n];
      const area = solver.dx * solver.dz[Math.floor(cell / solver.nx)];
      dh += solver.h[cell] * area - this.before[3 * n];
      dx += solver.qx[cell] * area - this.before[3 * n + 1];
      dz += solver.qz[cell] * area - this.before[3 * n + 2];
    }
    this.ledger.worstWater = Math.max(this.ledger.worstWater, Math.abs(dh - water));
    this.ledger.worstMomentum = Math.max(this.ledger.worstMomentum, Math.abs(dx - mx), Math.abs(dz - mz));
  }

  /** The touched cells' kinetic and potential energy, J. */
  private energyOfTouched(solver: ShallowWaterSolver): number {
    const rho = THROWN_LIP.density;
    let e = 0;
    for (const cell of this.touched) {
      const area = solver.dx * solver.dz[Math.floor(cell / solver.nx)];
      const h = solver.h[cell];
      const eta = h + solver.bed[cell];
      const b = solver.bed[cell];
      if (h > 0) e += area * rho * 0.5 * ((solver.qx[cell] ** 2 + solver.qz[cell] ** 2) / h + GRAVITY * (eta * eta - b * b));
    }
    return e;
  }

  /** The touched cells' energy before the launch or landing touched them, J (from their water as first touched). */
  private energyBefore(solver: ShallowWaterSolver): number {
    const rho = THROWN_LIP.density;
    let e = 0;
    for (let n = 0; n < this.touched.length; n += 1) {
      const cell = this.touched[n];
      const area = solver.dx * solver.dz[Math.floor(cell / solver.nx)];
      const h = this.before[3 * n] / area;
      const b = solver.bed[cell];
      const eta = h + b;
      if (h > 0) e += area * rho * 0.5 * (((this.before[3 * n + 1] / area) ** 2 + (this.before[3 * n + 2] / area) ** 2) / h + GRAVITY * (eta * eta - b * b));
    }
    return e;
  }

  /** Marks the touched cells for the device. */
  private endCells(solver: ShallowWaterSolver): void {
    for (const cell of this.touched) solver.markWater(cell);
  }

  /** The cell holding (x, z), wrapped along a periodic shore; −1 past an open edge. */
  private cellAt(solver: ShallowWaterSolver, x: number, z: number): number {
    if (solver.beyondOpenEdge(x)) return -1;
    let along = x;
    if (solver.periodicAlongShore) {
      const west = solver.xCenters[0] - solver.dx / 2;
      const width = solver.nx * solver.dx;
      along = west + ((((x - west) % width) + width) % width);
    }
    return solver.cellIndex(along, z);
  }

  /** The four cells round (x, z) and their bilinear weights (summing to 1), wrapped along a periodic shore. */
  private bilinear(solver: ShallowWaterSolver, x: number, z: number): [number, number][] {
    if (solver.beyondOpenEdge(x)) return [];
    const { nx, xCenters, zCenters, dx } = solver;
    let along = x;
    if (solver.periodicAlongShore) {
      const west = xCenters[0] - dx / 2;
      const width = nx * dx;
      along = west + ((((x - west) % width) + width) % width);
    }
    const gx = (along - xCenters[0]) / dx;
    let ix = Math.floor(gx);
    let tx = gx - ix;
    if (ix < 0) { ix = 0; tx = 0; }
    let ix1 = ix + 1;
    if (ix1 > nx - 1) ix1 = solver.periodicAlongShore ? 0 : nx - 1;
    const iz = solver.rowBelow(z);
    const tz = Math.min(1, Math.max(0, (z - zCenters[iz]) / (zCenters[iz + 1] - zCenters[iz])));
    const out: [number, number][] = [];
    const push = (cell: number, w: number) => {
      if (!(w > 0)) return;
      const found = out.find((e) => e[0] === cell);
      if (found) found[1] += w;
      else out.push([cell, w]);
    };
    push(iz * nx + ix, (1 - tx) * (1 - tz));
    push(iz * nx + ix1, tx * (1 - tz));
    push((iz + 1) * nx + ix, (1 - tx) * tz);
    push((iz + 1) * nx + ix1, tx * tz);
    return out;
  }
}

/** The middle of the drawn root: the vertical through the throat, from the outer surface down to the throat (metres, the profile's frame). */
export function rootMiddle(p: Float32Array): [number, number] {
  const xt = p[2 * LANDMARK.throat];
  const yt = p[2 * LANDMARK.throat + 1];
  let top = Number.NaN;
  for (let i = 0; i < LANDMARK.lip; i += 1) {
    const x0 = p[2 * i];
    const x1 = p[2 * i + 2];
    if ((x0 - xt) * (x1 - xt) <= 0) {
      const t = x1 !== x0 ? (xt - x0) / (x1 - x0) : 0;
      top = p[2 * i + 1] + t * (p[2 * i + 3] - p[2 * i + 1]);
    }
  }
  if (!Number.isFinite(top) || !(p[2 * LANDMARK.lip] > xt)) return [p[2 * LANDMARK.lip], p[2 * LANDMARK.lip + 1]];
  return [xt, 0.5 * (top + yt)];
}

/** The drawn overhang's centroid (the jet beyond the vertical through the throat); the drawn tip without one. */
export function overhangCentroid(p: Float32Array): [number, number] {
  const xt = p[2 * LANDMARK.throat];
  let j0 = -1;
  for (let i = 0; i < LANDMARK.lip; i += 1) if ((p[2 * i] - xt) * (p[2 * i + 2] - xt) <= 0) j0 = i;
  if (j0 < 0 || !(p[2 * LANDMARK.lip] > xt)) return [p[2 * LANDMARK.lip], p[2 * LANDMARK.lip + 1]];
  const t = p[2 * j0 + 2] !== p[2 * j0] ? (xt - p[2 * j0]) / (p[2 * j0 + 2] - p[2 * j0]) : 0;
  const poly: number[] = [xt, p[2 * j0 + 1] + t * (p[2 * j0 + 3] - p[2 * j0 + 1])];
  for (let i = j0 + 1; i <= LANDMARK.throat; i += 1) poly.push(p[2 * i], p[2 * i + 1]);
  let a = 0;
  let cx = 0;
  let cy = 0;
  const n = poly.length / 2;
  for (let i = 0; i < n; i += 1) {
    const j = (i + 1) % n;
    const cr = poly[2 * i] * poly[2 * j + 1] - poly[2 * j] * poly[2 * i + 1];
    a += cr;
    cx += (poly[2 * i] + poly[2 * j]) * cr;
    cy += (poly[2 * i + 1] + poly[2 * j + 1]) * cr;
  }
  if (Math.abs(a) < 1e-12) return [p[2 * LANDMARK.lip], p[2 * LANDMARK.lip + 1]];
  return [cx / (3 * a), cy / (3 * a)];
}
