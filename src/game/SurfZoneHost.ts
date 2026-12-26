import { PocketMap } from '../wave/pocketMap';
import { SteepPatch } from '../physics/SteepPatch';
import type { RenderableSurfZone } from '../scene/PhysicalSurfaceSource';
import { sampleSurfaceBed, sampleSurfaceHeight, type SurfaceGrid } from '../scene/WaterSurface';
import { SurfZoneRunner, type RideRequest, type SurfZoneBuffers, type SurfZoneRunnerOptions, type SurfZoneStatus } from '../wave/SurfZoneRunner';
import type { SprayLook } from '../wave/SprayCloud';
import type { ParticleLevel } from '../wave/particleBudget';
import type { RenderGrid, SurfZoneConfig } from '../wave/SurfZoneSimulation';
import { compress, decodeSurfZoneState, encodeSurfZoneState } from '../wave/surfZoneState';
import { TUBE_STRIDE, carveAt, carveGrid } from '../wave/tubeTable';
import { ROLLER_SLOTS, ROLLER_STRIDE } from '../wave/SpillingRoller';

/** What a surf zone fixes when it starts: its render grid, bed, break focus, window and solver column width. */
export interface SurfZoneInit {
  grid: RenderGrid;
  bed: Float32Array;
  focus: { x: number; z: number };
  windowXMin: number;
  dx: number;
}

/** One rendered moment of a surf zone. */
export interface SurfZoneSnapshot extends SurfZoneBuffers {
  status: SurfZoneStatus;
}

/**
 * The main thread's only view of a running physical surf zone (plan §3.2, P4a).
 * It renders the latest snapshot and asks for fixed steps; whoever implements it
 * (the page, or a Web Worker) owns the physics.
 */
export interface SurfZoneHost {
  readonly config: SurfZoneConfig;
  /** Resolves once the surf zone has spun up and `init` and `snapshot` exist. */
  readonly ready: Promise<void>;
  readonly init: SurfZoneInit;
  readonly snapshot: SurfZoneSnapshot;
  /** Request `steps` fixed physics steps (`SURF_ZONE_STEP` each), with the player's input for a ridden board. */
  advance(steps: number, input?: RideRequest, reactions?: ArrayLike<number>): void;
  /** `?snapshotPace=picture`: how many waiting steps may go to the worker in one go, with one snapshot after them; with `?seaStep=long` two of them share one step of the water. */
  /** `drawnOnce` (`?snapshotPace=once`): and what only the picture reads is worked out once for them. */
  stepTogether?(steps: number, drawnOnce?: boolean): void;
  /** Steps asked for that no snapshot shows yet (online pacing counts them, spec N1). */
  readonly outstandingSteps: number;
  /** This sea for a player joining late (spec N1): encoded, and compressed where the platform can. */
  exportState(): Promise<{ bytes: Uint8Array; deflated: boolean }>;
  /** Take this encoded sea (from `exportState`, decompressed) in place of the running one; the next steps go on from it (spec L2). */
  restore(sea: Uint8Array): void;
  /** The water look the spray is drawn in (G9: Classic keeps its lip-impact spray as it was). */
  setSprayLook(look: SprayLook): void;
  /** Stop stepping spray while the graphics setting hides it. */
  setSprayEnabled(enabled: boolean): void;
  /** The Particles setting (graphics): the spray's and bubbles' budget. Visual only. */
  setParticleLevel(level: ParticleLevel): void;
  /** Rendered water surface at (x, z), m: the same lookup the water shader uses. */
  heightAt(x: number, z: number): number;
  bedAt(x: number, z: number): number;
  dispose(): void;
}

/** Shared by hosts: surface and bed lookups on the snapshot's render data. */
export abstract class SnapshotSampler {
  abstract readonly init: SurfZoneInit;
  abstract readonly snapshot: SurfZoneSnapshot;

  /** The steep pocket's map over the snapshot's lanes (`PocketMap`), made at the first lookup of a sea that has it. */
  private pocketMap?: PocketMap;
  /** The steep face over the snapshot's lanes (`SteepPatch`), and the sea's time they are of. */
  private steepPatch?: SteepPatch;
  private steepTime = Number.NaN;

  heightAt(x: number, z: number): number {
    const { snapshot } = this;
    if (snapshot.steep) {
      // The steep face: the wall as drawn.
      this.steepPatch ??= new SteepPatch({
        surface: (sx, sz, out) => { out.height = sampleSurfaceHeight(this.snapshot.surface, this.init.grid, sx, sz); out.slopeX = out.slopeZ = out.rate = 0; },
        flow: (_x, _z, out) => { out.x = out.z = 0; },
        bed: (sx, sz) => this.bedAt(sx, sz),
      });
      if (this.steepTime !== snapshot.status.seaTime) {
        this.steepTime = snapshot.status.seaTime;
        this.steepPatch.set(snapshot.steep, snapshot.steep, 0);
      }
      const height = this.steepPatch.heightAt(x, z);
      if (Number.isFinite(height)) return height;
    }
    // The steep pocket: the water drawn at (x, z) is the sea's own from across shore.
    const lanes = snapshot.pocket;
    if (lanes && lanes.length > 0) {
      if (this.pocketMap?.lanes !== lanes) this.pocketMap = new PocketMap(lanes);
      z = this.pocketMap.sourceZ(x, z);
    }
    return carveAt(snapshot.tubes, snapshot.tubeCount, this.init.dx, x, z, sampleSurfaceHeight(snapshot.surface, this.init.grid, x, z));
  }

  bedAt(x: number, z: number): number {
    return sampleSurfaceBed(this.init.bed, this.init.grid, x, z);
  }
}

/** Runs the surf zone in the page: used by tests, and where Web Workers are unavailable. */
export class LocalSurfZone extends SnapshotSampler implements SurfZoneHost {
  readonly ready = Promise.resolve();
  readonly runner: SurfZoneRunner;
  readonly init: SurfZoneInit;
  readonly snapshot: SurfZoneSnapshot;

  /** `sea`: an encoded sea handed over by another player (spec N1). */
  constructor(readonly config: SurfZoneConfig, options: SurfZoneRunnerOptions = {}, sea?: Uint8Array) {
    super();
    this.runner = new SurfZoneRunner(config, options);
    // Steps come here one by one, each with its picture: `?seaStep=long` is the worker's alone (`WorkerSurfZone.stepTogether`).
    this.runner.longStep = false;
    if (sea) this.runner.simulation.importState(decodeSurfZoneState(sea));
    this.init = {
      grid: { ...this.runner.grid }, bed: this.runner.bed, focus: this.runner.focus,
      windowXMin: this.runner.windowXMin, dx: this.runner.simulation.solver.dx,
    };
    this.snapshot = { ...this.runner.createBuffers(), status: this.runner.status() };
    this.refresh();
  }

  private pendingPress: { popUp: boolean; retry: boolean; place?: RideRequest['place']; frontPump?: boolean; backFoot?: boolean } = { popUp: false, retry: false };
  /** Other boards' pushes waiting for the next step (spec N1). */
  private pendingReactions: number[] = [];
  readonly outstandingSteps = 0;

  advance(steps: number, input?: RideRequest, reactions?: ArrayLike<number>): void {
    if (input) {
      this.pendingPress.popUp ||= input.popUp;
      this.pendingPress.retry ||= input.retry;
      this.pendingPress.place = input.place ?? this.pendingPress.place;
      // Step 3.9o: the front pump's press waits for a step like the pop-up's (only set once pressed, so a request without it is unchanged).
      if (input.frontPump || this.pendingPress.frontPump) this.pendingPress.frontPump = true;
      // The back foot's button is held, but a press let go before a step has carried it waits for one too.
      if (input.backFoot) this.pendingPress.backFoot = true;
    }
    if (reactions) for (let i = 0; i < reactions.length; i += 1) this.pendingReactions.push(reactions[i]);
    if (steps <= 0) return;
    this.runner.advance(steps, input ? { ...input, ...this.pendingPress } : undefined, this.pendingReactions);
    this.pendingReactions = [];
    this.pendingPress = { popUp: false, retry: false };
    this.refresh();
  }

  exportState(): Promise<{ bytes: Uint8Array; deflated: boolean }> {
    return compress(encodeSurfZoneState(this.runner.simulation.exportState()));
  }

  restore(sea: Uint8Array): void {
    this.runner.invalidateTubeApproach();
    this.runner.simulation.importState(decodeSurfZoneState(sea));
    this.refresh();
  }

  setSprayLook(look: SprayLook): void {
    this.runner.setSprayLook(look);
  }

  setSprayEnabled(enabled: boolean): void {
    this.runner.setSprayEnabled(enabled);
  }

  setParticleLevel(level: ParticleLevel): void {
    this.runner.setParticleLevel(level);
  }

  dispose(): void {}

  /** Snapshot the runner again (tests use it after changing the simulation directly). */
  refresh(): void {
    this.runner.fill(this.snapshot);
    this.snapshot.status = this.runner.status();
  }
}

/** A host's snapshots in the shape `PhysicalSurfaceSource` resamples: copies of the render data. */
export class SnapshotSurfZone implements RenderableSurfZone {
  /**
   * `sweptBarrel`: the spot draws the swept barrel (the Padang Padang spec, Part B, PR 3), so the drawn water is never
   * carved and gets no tubes; the physics keeps its own carve for the contact until PR 4.
   */
  constructor(private readonly host: SurfZoneHost, private readonly options: { sweptBarrel?: boolean } = {}) {}

  /** Refreshes and same-time restores replace status even when the buffers are reused. */
  get revision(): object {
    return this.host.snapshot.status;
  }

  get windowXMin(): number {
    return this.host.init.windowXMin;
  }

  get seaTime(): number {
    return this.host.snapshot.status.seaTime;
  }

  renderGrid(spacing: number): SurfaceGrid {
    if (spacing !== this.host.init.grid.spacing) throw new RangeError(`The surf zone renders at ${this.host.init.grid.spacing} m, not ${spacing} m`);
    return { ...this.host.init.grid };
  }

  /** The snapshot's heights, carved by its tubes as the physics carves them unless `carve` is false (the Rich water cuts them itself, G9). */
  writeUniformSurface(data: Float32Array, grid: SurfaceGrid, carve = true): void {
    const { snapshot, init } = this.host;
    data.set(snapshot.surface);
    if (carve && !this.options.sweptBarrel) carveGrid(data, grid, snapshot.tubes, snapshot.tubeCount, init.dx);
  }

  writeTubes(into: Float32Array): number {
    if (this.options.sweptBarrel) return 0;
    const { tubes, tubeCount } = this.host.snapshot;
    const count = Math.min(tubeCount, Math.floor(into.length / TUBE_STRIDE));
    into.set(tubes.subarray(0, count * TUBE_STRIDE));
    return count;
  }

  get tubeColumnWidth(): number {
    return this.host.init.dx;
  }

  writeUniformAeration(data: Float32Array): void {
    data.set(this.host.snapshot.aeration);
  }

  /** S3: the solver columns the snapshot's roller table spans (0 at a spot without one), from its fixed size. */
  get rollerColumns(): number {
    return (this.host.snapshot.roller?.length ?? 0) / (ROLLER_SLOTS * ROLLER_STRIDE);
  }

  /** The first solver column's centre x, m, and the columns' width. */
  get rollerColumn0(): number {
    return this.host.init.windowXMin + 0.5 * this.host.init.dx;
  }

  get rollerColumnWidth(): number {
    return this.host.init.dx;
  }

  writeRoller(into: Float32Array): number {
    const { roller, rollerCount } = this.host.snapshot;
    into.set(roller.subarray(0, Math.min(roller.length, into.length)));
    return rollerCount;
  }

  /** The steep pocket's lanes (`POCKET_FLOATS`); `pocketOn` only where the sea has the pocket. */
  get pocketOn(): boolean {
    return (this.host.snapshot.pocket?.length ?? 0) > 0;
  }

  writePocket(into: Float32Array): void {
    into.set(this.host.snapshot.pocket);
  }

  /** The steep face's lanes (`STEEP_FLOATS`); `steepOn` only where the sea has it. */
  get steepOn(): boolean {
    return this.host.snapshot.steep !== undefined;
  }

  writeSteep(into: Float32Array): void {
    if (this.host.snapshot.steep) into.set(this.host.snapshot.steep);
  }

  writeUniformBed(data: Float32Array): void {
    data.set(this.host.init.bed);
  }

  writeUniformFlow(data: Float32Array): void {
    data.set(this.host.snapshot.flow);
  }
}
