import { LIP_HIT_STRIDE, SOUND_EVENT_CAPACITY, STROKE_HIT_STRIDE, SoundEvents, type RideRequest, type SurfZoneBuffers, type SurfZoneRunnerOptions } from '../wave/SurfZoneRunner';
import type { SprayLook } from '../wave/SprayCloud';
import type { ParticleLevel } from '../wave/particleBudget';
import type { SurfZoneConfig } from '../wave/SurfZoneSimulation';
import { SnapshotSampler, type SurfZoneHost, type SurfZoneInit, type SurfZoneSnapshot } from './SurfZoneHost';
import { transferables, type SurfZoneReply, type SurfZoneRequest } from './SurfZoneWorkerCore';

/** The part of a `Worker` the host uses; tests stand in a fake. */
export interface WorkerPort {
  onmessage: ((event: MessageEvent<SurfZoneReply>) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
  postMessage(request: SurfZoneRequest, transfer?: Transferable[]): void;
  terminate(): void;
}

export function createSurfZoneWorker(): WorkerPort {
  return new Worker(new URL('./surfZoneWorker.ts', import.meta.url), { type: 'module' }) as unknown as WorkerPort;
}

/** Most unsent steps kept while an advance is in flight; excess requested time is dropped. */
export const MAX_QUEUED_STEPS = 6;
/** Publish every offline physics step to preserve fresh-water cadence; explicit host options may batch catch-up. */
export const MAX_BATCH_STEPS = 1;
/** Sounds nobody has heard yet go on to the next snapshot until they are this old, s of the sea: after a standstill they don't come in a burst. */
export const SOUND_KEPT = 0.15;

export interface WorkerSurfZoneOptions {
  /** Most steps queued while an advance is in flight; online play raises it to catch up with the room's clock (spec N1). */
  maxQueuedSteps?: number;
  /** Maximum steps before publishing a snapshot; online catch-up may use larger batches. */
  maxBatchSteps?: number;
  /** An encoded sea handed over by another player, to start from (spec N1). */
  sea?: Uint8Array;
}

function emptyLike(snapshot: SurfZoneBuffers): SurfZoneBuffers {
  return {
    surface: new Float32Array(snapshot.surface.length),
    flow: new Float32Array(snapshot.flow.length),
    lip: new Float32Array(snapshot.lip.length),
    lipCount: 0,
    tubes: new Float32Array(snapshot.tubes.length),
    tubeCount: 0,
    aeration: new Float32Array(snapshot.aeration.length),
    bubbles: new Float32Array(snapshot.bubbles.length),
    bubbleCount: 0,
    spray: new Float32Array(snapshot.spray.length),
    sprayCount: 0,
    sheets: new Float32Array(snapshot.sheets.length),
    sheetCount: 0,
    ...(snapshot.groove ? { groove: new Float32Array(snapshot.groove.length), grooveCount: 0 } : {}),
    ...(snapshot.splash ? { splash: new Float32Array(snapshot.splash.length), splashCount: 0 } : {}),
    board: new Float64Array(snapshot.board.length),
    rider: new Float64Array(snapshot.rider.length),
    lipHits: new Float32Array(snapshot.lipHits.length),
    lipHitCount: 0,
    strokeHits: new Float32Array(snapshot.strokeHits.length),
    strokeHitCount: 0,
    roar: new Float32Array(snapshot.roar.length),
    reaction: new Float64Array(snapshot.reaction.length),
    front: new Float32Array(snapshot.front.length),
    frontCount: 0,
    roller: new Float32Array(snapshot.roller.length),
    rollerCount: 0,
    rollerLook: new Float32Array(snapshot.rollerLook.length),
    curl: new Float32Array(snapshot.curl.length),
    curlCount: 0,
    pocket: new Float32Array(snapshot.pocket?.length ?? 0),
    ...(snapshot.steep ? { steep: new Float32Array(snapshot.steep.length) } : {}),
    zone: new Float32Array(snapshot.zone.length),
    zoneCount: 0,
    ...(snapshot.foamSections ? { foamSections: new Float32Array(snapshot.foamSections.length), foamSectionCount: 0 } : {}),
    ...(snapshot.thrownPoints && snapshot.thrownTriangles ? {
      thrownPoints: new Float32Array(snapshot.thrownPoints.length), thrownPointCount: 0,
      thrownTriangles: new Uint32Array(snapshot.thrownTriangles.length), thrownTriangleCount: 0,
    } : {}),
  };
}

/** Whether a sound of the sea's time `made` is still to be heard at `now`; not one from before a restore, which may have put the clock back. */
const stillHeard = (made: number, now: number): boolean => now >= made && now - made <= SOUND_KEPT;

/** Hands one kind of sound on from a snapshot nobody has heard to the next, through the runner's own list, so a full one keeps all its water. */
class SoundHandover {
  private readonly events: SoundEvents;
  /** The shown snapshot's first `handed` sounds came with those before it, at these times of the sea. */
  private handed = 0;
  private readonly times = new Float64Array(SOUND_EVENT_CAPACITY);

  constructor(private readonly stride: number) {
    this.events = new SoundEvents(stride);
  }

  /** Puts the `count` sounds of the snapshot of `before` ahead of the `own` ones of the snapshot of `now`; returns how many that one has then. */
  handOn(from: Float32Array, count: number, before: number, into: Float32Array, own: number, now: number): number {
    const { events, times } = this;
    for (let i = 0; i < count; i += 1) {
      const made = i < this.handed ? times[i] : before;
      if (!stillHeard(made, now)) continue;
      times[events.count] = made;
      this.add(from, i);
    }
    this.handed = events.count;
    if (this.handed === 0) return own;
    for (let i = 0; i < own; i += 1) this.add(into, i);
    const total = events.count;
    into.set(events.data);
    events.count = 0;
    return total;
  }

  private add(data: Float32Array, i: number): void {
    const o = i * this.stride;
    this.events.add(data[o], data[o + 1], data[o + 2], data[o + 3], data[o + 4]);
  }
}

/**
 * Runs the surf zone in a Web Worker (plan §3.2, P4a). Two buffer sets take
 * turns: the page shows one snapshot while the worker fills the other. One
 * advance is in flight at a time; steps asked for meanwhile go in the next.
 */
export class WorkerSurfZone extends SnapshotSampler implements SurfZoneHost {
  readonly ready: Promise<void>;
  broke?: Error;
  init!: SurfZoneInit;
  snapshot!: SurfZoneSnapshot;
  private spare?: SurfZoneBuffers;
  private inFlight = false;
  private inFlightSteps = 0;
  private pending = 0;
  /** Other boards' pushes waiting for the next advance (spec N1). */
  private pendingReactions: number[] = [];
  private readonly maxQueuedSteps: number;
  private maxBatchSteps: number;
  /** `?snapshotPace=once`: what only the picture reads is worked out once for the steps that go together (`stepTogether`). */
  private drawnOnce = false;
  /** The ordinary solo sea, whose steps for one picture may share a snapshot (`stepTogether`). */
  private readonly solo: boolean;
  /** Held controls from the latest request; presses (pop-up, retry) kept until an advance carries them. */
  private input: RideRequest = { paddle: false, popUp: false, steer: 0, retry: false };
  /** The back foot's button: down on the latest request, and pressed since the last advance. */
  private footDown = false;
  private footPressed = false;
  /** Whether the page has heard the snapshot shown (`soundsHeard`); if not, its sounds go on to the next one. */
  private heard = false;
  private readonly landings = new SoundHandover(LIP_HIT_STRIDE);
  private readonly strokes = new SoundHandover(STROKE_HIT_STRIDE);
  /** The sea's time of the shown snapshot's knock. */
  private knockTime = 0;
  private disposed = false;
  private exports = 0;
  private readonly exporting = new Map<number, { resolve(sea: { bytes: Uint8Array; deflated: boolean }): void; reject(why: Error): void }>();

  constructor(
    readonly config: SurfZoneConfig, private readonly port: WorkerPort = createSurfZoneWorker(), options: SurfZoneRunnerOptions = {},
    host: WorkerSurfZoneOptions = {},
  ) {
    super();
    this.maxQueuedSteps = host.maxQueuedSteps ?? MAX_QUEUED_STEPS;
    this.maxBatchSteps = Math.max(1, host.maxBatchSteps ?? (host.maxQueuedSteps === undefined ? MAX_BATCH_STEPS : this.maxQueuedSteps));
    this.ready = new Promise((resolve, reject) => {
      port.onerror = (event) => {
        const why = new Error(event.message || 'The surf zone worker failed');
        if (this.init) this.breaks(why, event, host.maxQueuedSteps !== undefined);
        else reject(why);
      };
      port.onmessage = ({ data }) => {
        if (data.type === 'state') {
          this.exporting.get(data.id)?.resolve({ bytes: data.bytes, deflated: data.deflated });
          this.exporting.delete(data.id);
          return;
        }
        if (data.type === 'ready') {
          this.init = data.init;
          this.snapshot = data.snapshot;
          this.spare = emptyLike(data.snapshot);
          resolve();
        } else {
          this.handSoundsOn(data.snapshot);
          const { status: _status, ...shown } = this.snapshot;
          this.snapshot = data.snapshot;
          this.spare = shown;
          this.inFlight = false;
          this.inFlightSteps = 0;
        }
        this.flush();
      };
    });
    const { sea } = host;
    // Only the default offline one-step host grants this internal capability, at every spot and with or without a rider
    // (the M1 readback study, 2026-10-17): the worker starts the next water step on the GPU while it publishes this one.
    // Room catch-up and recorded seas supply host options and retain the ordinary device path.
    const soloOneStep = host.maxQueuedSteps === undefined && host.maxBatchSteps === undefined && sea === undefined
      && (config.compute ?? 'auto') === 'auto';
    this.solo = soloOneStep;
    port.postMessage({ type: 'start', config, options, ...(sea ? { sea } : {}), ...(soloOneStep ? { soloOneStep: true as const } : {}) }, sea ? [sea.buffer] : []);
  }

  /** Steps asked for that no snapshot shows yet: queued, and in the worker now. */
  get outstandingSteps(): number {
    return this.pending + this.inFlightSteps;
  }

  /**
   * `?snapshotPace=picture`: up to `steps` waiting steps go to the worker in one go, with one snapshot after them; `drawnOnce` (`?snapshotPace=once`): and
   * what only the picture reads is worked out once for them. Only the solo sea; a room keeps its own way.
   */
  stepTogether(steps: number, drawnOnce = false): void {
    if (!this.solo) return;
    this.maxBatchSteps = Math.max(1, steps);
    this.drawnOnce = drawnOnce;
  }

  /** The page has heard the snapshot shown (`soundFrame`). At a limit of 30 pictures up to half of them are replaced before that. */
  soundsHeard(): void {
    this.heard = true;
  }

  advance(steps: number, input?: RideRequest, reactions?: ArrayLike<number>): void {
    if (reactions) for (let i = 0; i < reactions.length; i += 1) this.pendingReactions.push(reactions[i]);
    if (input) {
      // Step 3.9o: the front pump's press is kept until an advance carries it, as the pop-up's (the field only when pressed).
      const frontPump = Boolean(this.input.frontPump || input.frontPump);
      this.input = { ...input, popUp: this.input.popUp || input.popUp, retry: this.input.retry || input.retry, place: input.place ?? this.input.place, ...(frontPump ? { frontPump } : {}) };
      // The back foot's button is held: the latest word counts, but a press let go before an advance has carried it goes with the next one.
      this.footDown = Boolean(input.backFoot);
      this.footPressed ||= this.footDown;
      if (this.footPressed) this.input.backFoot = true;
    }
    if (steps <= 0 || this.disposed) return;
    this.pending = Math.min(this.maxQueuedSteps, this.pending + steps);
    this.flush();
  }

  /** This sea for a player joining late (spec N1), from the worker once its step under way is done. */
  exportState(): Promise<{ bytes: Uint8Array; deflated: boolean }> {
    if (this.broke) return Promise.reject(this.broke);
    const id = ++this.exports;
    return new Promise((resolve, reject) => {
      this.exporting.set(id, { resolve, reject });
      this.port.postMessage({ type: 'exportState', id });
    });
  }

  /** The sea is replaced in the worker before the next advance it receives; `sea` is handed over (transferred). */
  restore(sea: Uint8Array): void {
    if (this.disposed) return;
    this.port.postMessage({ type: 'restore', sea }, [sea.buffer]);
  }

  /** The worker's spray follows the water look (G9: Classic keeps its spray), from its next step. */
  setSprayLook(look: SprayLook): void {
    if (this.disposed) return;
    this.port.postMessage({ type: 'look', look });
  }

  setSprayEnabled(enabled: boolean): void {
    if (this.disposed) return;
    this.port.postMessage({ type: 'sprayEnabled', enabled });
  }

  /** The Particles setting: the worker's spray and bubbles take the budget from their next step. */
  setParticleLevel(level: ParticleLevel): void {
    if (this.disposed) return;
    this.port.postMessage({ type: 'particles', level });
  }

  dispose(): void {
    this.disposed = true;
    this.port.terminate();
  }

  /**
   * The worker broke down after the start. An error comes once, and leaves the step under way half done, so this worker is not asked again: it ends, and
   * `broke` tells the page. A `room`'s sea is only written down: it falls behind the room's clock and is made anew for that (`OnlinePlay`).
   */
  private breaks(why: Error, { filename, lineno, colno }: ErrorEvent, room: boolean): void {
    if (this.disposed) return;
    const { config: { spot, seed }, snapshot: { status } } = this;
    console.error(`The sea stopped: ${why.message}${filename ? ` (${filename}:${lineno}:${colno})` : ''}; ${spot}, seed ${seed}, at ${status.seaTime.toFixed(3)} s${status.ride ? `, ${status.ride.phase}` : ''}`);
    if (room) return;
    this.broke = why;
    this.dispose();
    for (const { reject } of this.exporting.values()) reject(why);
    this.exporting.clear();
  }

  /** What nobody has heard of the snapshot shown goes on to the `next`: its landings and strokes ahead of the new ones, and the harder knock. */
  private handSoundsOn(next: SurfZoneSnapshot): void {
    const { snapshot, heard } = this;
    const before = snapshot.status.seaTime;
    const now = next.status.seaTime;
    next.lipHitCount = this.landings.handOn(snapshot.lipHits, heard ? 0 : snapshot.lipHitCount, before, next.lipHits, next.lipHitCount, now);
    next.strokeHitCount = this.strokes.handOn(snapshot.strokeHits, heard ? 0 : snapshot.strokeHitCount, before, next.strokeHits, next.strokeHitCount, now);
    const knock = heard ? 0 : snapshot.status.ride?.knock ?? 0;
    const { ride } = next.status;
    if (ride && knock > ride.knock && stillHeard(this.knockTime, now)) ride.knock = knock;
    else this.knockTime = now;
    this.heard = false;
  }

  private flush(): void {
    if (this.inFlight || this.pending === 0 || !this.spare || this.disposed) return;
    const buffers = this.spare;
    this.spare = undefined;
    this.inFlight = true;
    const steps = Math.min(this.pending, this.maxBatchSteps);
    this.pending -= steps;
    this.inFlightSteps = steps;
    const reactions = this.pendingReactions.length ? Float32Array.from(this.pendingReactions) : undefined;
    this.pendingReactions = [];
    const input = this.input;
    const { frontPump: _sent, backFoot: _pressed, ...held } = input;
    this.footPressed = this.footDown;
    this.input = { ...held, popUp: false, retry: false, place: undefined, ...(this.footDown ? { backFoot: true } : {}) };
    this.port.postMessage({ type: 'advance', steps, buffers, input, ...(reactions ? { reactions } : {}), ...(this.drawnOnce && steps > 1 ? { drawnOnce: true as const } : {}) }, transferables(buffers));
  }
}
