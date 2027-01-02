import type { SeaState } from './SeaState';
import type { RelaxationZone, WaterTarget } from './ShallowWaterSolver';
import type { WholeSea } from './wholeSea';

export interface ZoneGrid {
  readonly nx: number;
  readonly nz: number;
  readonly xCenters: ArrayLike<number>;
  readonly zCenters: ArrayLike<number>;
}

/**
 * Relaxation target reproducing a linear sea state inside a solver zone, with
 * the linear flux q = c η along each component. Each component's phase splits
 * into an along-shore part (per column, refreshed when the window slides) and
 * a cross-shore part (per zone row, refreshed per time), so a cell costs two
 * multiply-adds per component per step.
 */
export class SeaStateBoundary implements RelaxationZone {
  private readonly count: number;
  private readonly firstRow: number;
  private readonly rows: number;
  private readonly amplitude: Float64Array;
  private readonly kx: Float64Array;
  private readonly omega: Float64Array;
  private readonly speedX: Float64Array;
  private readonly speedZ: Float64Array;
  private readonly rowPhase: Float64Array;
  private readonly columnCos: Float64Array;
  private readonly columnSin: Float64Array;
  private readonly rowCos: Float64Array;
  private readonly rowSin: Float64Array;
  /** The whole waves' water on each zone row at `cachedTime`, if the sea comes in them. */
  private readonly rowWater?: { eta: Float64Array; q: Float64Array };
  private cachedTime = Number.NaN;
  private cachedFirstX = Number.NaN;

  /** Sea time at solver time 0, s. */
  get timeOffset(): number {
    return this.offset;
  }

  /** A new offset (the sea handover takes the donor's, spec N1); the cached phases are dropped. */
  set timeOffset(offset: number) {
    this.offset = offset;
    this.cachedTime = Number.NaN;
  }

  constructor(
    private readonly grid: ZoneGrid,
    readonly sea: SeaState,
    readonly weights: Float64Array,
    private offset = 0,
    /** The sea's waves as whole waves (`WholeSea`) in place of its sum of sines. */
    readonly whole?: WholeSea,
  ) {
    const components = sea.components;
    this.count = components.length;
    let first = grid.nz;
    let last = -1;
    for (let iz = 0; iz < grid.nz; iz += 1) {
      for (let ix = 0; ix < grid.nx; ix += 1) {
        if (weights[iz * grid.nx + ix] <= 0) continue;
        first = Math.min(first, iz);
        last = Math.max(last, iz);
      }
    }
    this.firstRow = first;
    this.rows = Math.max(0, last - first + 1);
    const perComponent = () => new Float64Array(this.count);
    this.amplitude = perComponent(); this.kx = perComponent(); this.omega = perComponent();
    this.speedX = perComponent(); this.speedZ = perComponent();
    this.rowPhase = new Float64Array(this.rows * this.count);
    this.rowCos = new Float64Array(this.rows * this.count);
    this.rowSin = new Float64Array(this.rows * this.count);
    this.columnCos = new Float64Array(grid.nx * this.count);
    this.columnSin = new Float64Array(grid.nx * this.count);
    if (whole) this.rowWater = { eta: new Float64Array(this.rows), q: new Float64Array(this.rows) };
    components.forEach((component, c) => {
      const speed = component.omega / component.k;
      this.amplitude[c] = component.amplitude;
      this.kx[c] = component.kx;
      this.omega[c] = component.omega;
      this.speedX[c] = speed * Math.sin(component.direction);
      this.speedZ[c] = speed * Math.cos(component.direction);
      for (let r = 0; r < this.rows; r += 1) {
        this.rowPhase[r * this.count + c] = component.kz * grid.zCenters[this.firstRow + r] + component.phase;
      }
    });
  }

  target(x: number, z: number, t: number, out: WaterTarget, index = -1): void {
    const row = index >= 0 ? Math.floor(index / this.grid.nx) - this.firstRow : -1;
    if (this.whole) {
      this.wholeTarget(this.whole, row, z, t, out);
      return;
    }
    if (row < 0 || row >= this.rows) {
      this.direct(x, z, t, out);
      return;
    }
    this.refresh(t);
    const column = (index % this.grid.nx) * this.count;
    const rowBase = row * this.count;
    let eta = 0;
    let qx = 0;
    let qz = 0;
    for (let c = 0; c < this.count; c += 1) {
      // cos(kx·x + (kz·z + φ − ωt)) from the column and row factors.
      const value = this.amplitude[c] * (this.columnCos[column + c] * this.rowCos[rowBase + c] - this.columnSin[column + c] * this.rowSin[rowBase + c]);
      eta += value;
      qx += this.speedX[c] * value;
      qz += this.speedZ[c] * value;
    }
    out.eta = eta;
    out.qx = qx;
    out.qz = qz;
  }

  /** The whole waves' water: they run straight to the beach, so a row's cells all want the same. */
  private wholeTarget(whole: WholeSea, row: number, z: number, t: number, out: WaterTarget): void {
    const water = this.rowWater!, seaTime = t + this.offset;
    out.qx = 0;
    if (row < 0 || row >= this.rows) {
      const here = whole.at(z, seaTime, { eta: 0, q: 0 });
      out.eta = here.eta;
      out.qz = here.q;
      return;
    }
    if (t !== this.cachedTime) {
      const here = { eta: 0, q: 0 }, waves = whole.between(seaTime - 30, seaTime + 30);
      for (let r = 0; r < this.rows; r += 1) {
        whole.at(this.grid.zCenters[this.firstRow + r], seaTime, here, waves);
        water.eta[r] = here.eta;
        water.q[r] = here.q;
      }
      this.cachedTime = t;
    }
    out.eta = water.eta[row];
    out.qz = water.q[row];
  }

  /** The whole waves' water the zone wants at solver time `t`, row by row, surface and flux: what the device is told each step. */
  rowsAt(t: number, out: Float32Array, from = 0): void {
    const water = { eta: 0, qx: 0, qz: 0 };
    for (let r = 0; r < this.rows; r += 1) {
      this.wholeTarget(this.whole!, r, 0, t, water);
      out[from + 2 * r] = water.eta;
      out[from + 2 * r + 1] = water.qz;
    }
  }

  private refresh(t: number): void {
    const firstX = this.grid.xCenters[0];
    if (firstX !== this.cachedFirstX) {
      for (let ix = 0; ix < this.grid.nx; ix += 1) {
        const x = this.grid.xCenters[ix];
        for (let c = 0; c < this.count; c += 1) {
          this.columnCos[ix * this.count + c] = Math.cos(this.kx[c] * x);
          this.columnSin[ix * this.count + c] = Math.sin(this.kx[c] * x);
        }
      }
      this.cachedFirstX = firstX;
    }
    if (t !== this.cachedTime) {
      const seaTime = t + this.offset;
      for (let r = 0; r < this.rows; r += 1) {
        for (let c = 0; c < this.count; c += 1) {
          const phase = this.rowPhase[r * this.count + c] - this.omega[c] * seaTime;
          this.rowCos[r * this.count + c] = Math.cos(phase);
          this.rowSin[r * this.count + c] = Math.sin(phase);
        }
      }
      this.cachedTime = t;
    }
  }

  private direct(x: number, z: number, t: number, out: WaterTarget): void {
    let eta = 0;
    let qx = 0;
    let qz = 0;
    const seaTime = t + this.offset;
    this.sea.components.forEach((component, c) => {
      const value = component.amplitude * Math.cos(component.kx * x + component.kz * z - component.omega * seaTime + component.phase);
      eta += value;
      qx += this.speedX[c] * value;
      qz += this.speedZ[c] * value;
    });
    out.eta = eta;
    out.qx = qx;
    out.qz = qz;
  }
}
