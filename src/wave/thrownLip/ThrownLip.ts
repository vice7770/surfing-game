import { waveHeightAt } from '../CrestKinematics';
import { GRAVITY } from '../dispersion';
import type { FrontPoint } from '../barrel/BreakingFront';
import type { CrashSlice } from '../barrel/crashCurve';
import { LANDMARK, PROFILE_POINTS, type ProfileLibrary } from '../barrel/ProfileLibrary';
import { SOURCE_REACH, SOURCE_SHARE, type LipFlight, type PlungingLip } from '../PlungingLip';
import type { ShallowWaterSolver } from '../ShallowWaterSolver';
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
 * - **Landing** (`land`): on the drawn face the rider meets (the case's lower face at the station's clock), or on the
 *   sea where no station draws one; its water and horizontal momentum go back to the sea's cells under it; the lip's own
 *   landing effects follow (`PlungingLip.onLand`: the foam, the air, the plunge zone). Its vertical momentum goes to the
 *   turbulence. A row is clear water until it lands: it carries no white of its own.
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
} as const;

/** The table's rows (`releaseTable.ts`): case units, Froude-scaled per station. */
const ROWS = RELEASE_BIG.length / RELEASE_COLUMNS;
const row = (r: number, c: number) => RELEASE_BIG[r * RELEASE_COLUMNS + c];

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
  launchEnergy: 0, landingEnergy: 0, landingsAddingEnergy: 0,
});

/** A station's memory between steps. */
interface StationMemory {
  next: number;
  throwX: number;
  throwZ: number;
  seen: number;
}

export class ThrownLip {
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
  stationOf: string[] = [];
  /** With `record`, every launch and landing since the probe last emptied it. */
  readonly events: ThrownEvent[] = [];
  record = false;
  /** The thrown lip's own time, ms, summed over its steps (the cost bar). */
  stepMs = 0;
  private readonly memory = new Map<string, StationMemory>();
  private readonly byKey = new Map<string, LipStation>();
  private readonly pool: LipStation[] = [];
  private lastTime = Number.NaN;
  private readonly flight: LipFlight = { launch: { x: 0, y: 0, z: 0 }, y: 0, age: 0, crestSpeed: 0, kind: 0, volume: 0, waveHeight: 0 };
  // The touched cells of one launch or landing, and their water before it.
  private touched: number[] = [];
  private readonly mark = new Map<number, number>();
  private cellWeight = new Float64Array(0);
  private before = new Float64Array(0);

  constructor(private readonly library: ProfileLibrary, private readonly slope: number) {}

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
    this.lastTime = time;
    this.buildStations(points, runs, slices, live, covered, time);
    if (dt > 0) this.fly(dt, solver, lip, stillLevel);
    for (const s of this.stations) this.release(s, solver, period, time, stillLevel, dt);
    for (const [key, m] of this.memory) if (m.seen !== time && !this.byKey.has(key)) this.memory.delete(key);
    this.stepMs += performance.now() - started;
  }

  /** The stations along each drawn run: thirds of the way between neighbouring live, drawn points that have thrown. */
  private buildStations(points: readonly FrontPoint[], runs: readonly number[], slices: readonly CrashSlice[], live: Uint8Array, covered: Uint8Array, time: number): void {
    this.stations.length = 0;
    this.byKey.clear();
    const n = THROWN_LIP.stationsPerPair;
    let used = 0;
    for (let r = 0; r < runs.length; r += 2) {
      for (let k = runs[r]; k + 1 < runs[r + 1]; k += 1) {
        if (!live[k] || !live[k + 1] || covered[k] || covered[k + 1]) continue;
        const a = points[k];
        const b = points[k + 1];
        const sa = slices[k];
        const sb = slices[k + 1];
        const span = b.sigma - a.sigma;
        if (!(span > 0)) continue;
        for (let j = 0; j < n; j += 1) {
          const f = j / n;
          const tau = a.tau + f * (b.tau - a.tau);
          // A station lives from 1.6 s before its throw (the case's face) until its drawn slice has faded.
          const touchdown = sa.touchdown + f * (sb.touchdown - sa.touchdown);
          const collapse = sa.collapse + f * (sb.collapse - sa.collapse);
          if (tau > touchdown + collapse) continue;
          const s = this.pool[used] ?? (this.pool[used] = {
            key: '', a, b, share: 0, x: 0, z: 0, rayX: 0, rayZ: 1, tau: 0, width: 0, anchorX: 0, anchorZ: 0, scale: 0, weight: 0, endWeight: 0,
            touchdown: 0, footHeight: 0, footDepth: 0, profile: new Float32Array(2 * PROFILE_POINTS), throwX: 0, throwZ: 0,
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
            m = { next: -1, throwX: Number.NaN, throwZ: Number.NaN, seen: time };
            this.memory.set(s.key, m);
          }
          m.seen = time;
          if (Number.isNaN(m.throwX) && tau >= 0) {
            const za = a.jetBase ?? a.z;
            const zb = b.jetBase ?? b.z;
            m.throwX = s.x;
            m.throwZ = za + f * (zb - za);
          }
          s.throwX = m.throwX;
          s.throwZ = m.throwZ;
          this.stations.push(s);
          this.byKey.set(s.key, s);
        }
      }
    }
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
      const u = row(r, 3) * speed;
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
      this.stationOf[i] = s.key;
      if (this.record) {
        this.events.push({
          kind: 'launch', time, station: s.key, row: r, x: px, y: py, z: pz, vx: this.vx[i], vy: w, vz: this.vz[i], volume: taken,
          tau: s.tau, scale: s.scale, throwX: s.throwX, throwZ: s.throwZ, rayX: s.rayX, rayZ: s.rayZ, face: 0, energy: this.lastEnergy,
        });
      }
    }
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
      // Gravity, and nothing else: the only force on a flying point (the owner's rule 11; the T6 code check).
      this.vy[i] -= GRAVITY * dt;
      this.x[i] += this.vx[i] * dt;
      this.y[i] += this.vy[i] * dt;
      this.z[i] += this.vz[i] * dt;
      this.age[i] += dt;
      const s = this.byKey.get(this.stationOf[i]);
      const ground = s ? this.drawnSurface(s, this.x[i], this.z[i], solver, stillLevel) : Number.NaN;
      const sea = solver.sampleCentered(solver.h, this.x[i], this.z[i]) + solver.sampleCentered(solver.bed, this.x[i], this.z[i]);
      const under = Number.isFinite(ground) ? ground : sea;
      if ((this.vy[i] < 0 && this.y[i] <= under) || this.age[i] > THROWN_LIP.maxFlight) {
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
    return sea + s.weight * (stillLevel + above - sea);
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
    if (change > 1e-6 * jet) this.ledger.landingsAddingEnergy += 1;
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
      this.stationOf[i] = this.stationOf[last];
    }
    this.count = last;
    this.stationOf.length = last;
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
