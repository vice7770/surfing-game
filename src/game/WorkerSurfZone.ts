import { LIP_HIT_STRIDE, STROKE_HIT_STRIDE, SoundEvents, type RideRequest, type SurfZoneBuffers, type SurfZoneRunnerOptions } from '../wave/SurfZoneRunner';
import type { SprayLook } from '../wave/SprayCloud';
import type { ParticleLevel } from '../wave/particleBudget';
import type { SurfZoneConfig } from '../wave/SurfZoneSimulation';
import { SnapshotSampler, type SurfZoneHost, type SurfZoneInit, type SurfZoneSnapshot } from './SurfZoneHost';
import { transferables, withPushes, type SurfZoneReply, type SurfZoneRequest } from './SurfZoneWorkerCore';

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

/** What a snapshot nobody saw tells only once, into the one after it: the landings and the strokes heard, and the board's knock on a fallen surfer. */
function carryOver(unseen: SurfZoneSnapshot, next: SurfZoneSnapshot): void {
  const both = (stride: number, a: Float32Array, countA: number, b: Float32Array, countB: number): number => {
    if (countA === 0) return countB;
    const events = new SoundEvents(stride);
    for (const [list, count] of [[a, countA], [b, countB]] as const) for (let o = 0; o < count * stride; o += stride) events.add(list[o], list[o + 1], list[o + 2], list[o + 3], list[o + 4]);
    return events.drain(b);
  };
  next.lipHitCount = both(LIP_HIT_STRIDE, unseen.lipHits, unseen.lipHitCount, next.lipHits, next.lipHitCount);
  next.strokeHitCount = both(STROKE_HIT_STRIDE, unseen.strokeHits, unseen.strokeHitCount, next.strokeHits, next.strokeHitCount);
  const [was, now] = [unseen.status.ride, next.status.ride];
  if (was && now) now.knock = Math.max(was.knock, now.knock);
}

/**
 * Runs the surf zone in a Web Worker (plan §3.2, P4a). Two buffer sets take
 * turns: the page shows one snapshot while the worker fills the other. One
 * advance is in flight at a time; steps asked for meanwhile go in the next.
 * With `?seaOrders=two` (`orderAhead`) a third set lets the next one wait in the worker's mailbox.
 */
export class WorkerSurfZone extends SnapshotSampler implements SurfZoneHost {
  readonly ready: Promise<void>;
  init!: SurfZoneInit;
  snapshot!: SurfZoneSnapshot;
  /** The buffer sets that are here and not shown. */
  private readonly spare: SurfZoneBuffers[] = [];
  /** The steps of each advance in the worker, oldest first: one, or two with `orderAhead`. */
  private readonly inFlight: number[] = [];
  /** `?seaOrders=two`: a full advance may go before the last one is answered (`orderAhead`). */
  private ahead = false;
  private thirdSet = false;
  /** Whether a picture has come since the snapshot shown now did: each picture reads it, then asks for steps. */
  private seen = true;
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
  private disposed = false;
  private exports = 0;
  private readonly exporting = new Map<number, (sea: { bytes: Uint8Array; deflated: boolean }) => void>();

  constructor(
    readonly config: SurfZoneConfig, private readonly port: WorkerPort = createSurfZoneWorker(), options: SurfZoneRunnerOptions = {},
    host: WorkerSurfZoneOptions = {},
  ) {
    super();
    this.maxQueuedSteps = host.maxQueuedSteps ?? MAX_QUEUED_STEPS;
    this.maxBatchSteps = Math.max(1, host.maxBatchSteps ?? (host.maxQueuedSteps === undefined ? MAX_BATCH_STEPS : this.maxQueuedSteps));
    this.ready = new Promise((resolve, reject) => {
      port.onerror = (event) => reject(new Error(event.message || 'The surf zone worker failed'));
      port.onmessage = ({ data }) => {
        if (data.type === 'state') {
          this.exporting.get(data.id)?.({ bytes: data.bytes, deflated: data.deflated });
          this.exporting.delete(data.id);
          return;
        }
        if (data.type === 'ready') {
          this.init = data.init;
          this.snapshot = data.snapshot;
          this.spare.push(emptyLike(data.snapshot));
          this.addThirdSet();
          resolve();
        } else {
          if (this.ahead && !this.seen) carryOver(this.snapshot, data.snapshot);
          this.seen = false;
          const { status: _status, ...shown } = this.snapshot;
          this.snapshot = data.snapshot;
          this.spare.push(shown);
          this.inFlight.shift();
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
    return this.inFlight.reduce((sum, steps) => sum + steps, this.pending);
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

  /**
   * `?seaOrders=two`: when the page asks for steps and the last advance is not answered yet, the next full one goes all the same and waits in the
   * worker's mailbox, so the worker has work while the page draws and reads nothing. Only as the page asks, at a picture's begin with the input just
   * read, and at every picture's begin while it lies there its input is renewed. Only the solo sea.
   */
  orderAhead(on: boolean): void {
    if (!this.solo || on === this.ahead) return;
    this.ahead = on;
    this.addThirdSet();
  }

  private addThirdSet(): void {
    if (!this.ahead || this.thirdSet || !this.snapshot) return;
    this.thirdSet = true;
    this.spare.push(emptyLike(this.snapshot));
  }

  advance(steps: number, input?: RideRequest, reactions?: ArrayLike<number>): void {
    this.seen = true;
    if (reactions) for (let i = 0; i < reactions.length; i += 1) this.pendingReactions.push(reactions[i]);
    if (input) {
      // Step 3.9o: the front pump's press is kept until an advance carries it, as the pop-up's (the field only when pressed).
      this.input = withPushes(this.input, input);
      // The back foot's button is held: the latest word counts, but a press let go before an advance has carried it goes with the next one.
      this.footDown = Boolean(input.backFoot);
      this.footPressed ||= this.footDown;
      if (this.footPressed) this.input.backFoot = true;
    }
    if (this.disposed) return;
    // One waits in the mailbox: it takes this picture's input, if its work has not begun (`SurfZoneWorkerCore`).
    if (input && this.inFlight.length > 1) this.port.postMessage({ type: 'input', input: this.takeInput() });
    if (steps <= 0) return;
    this.pending = Math.min(this.maxQueuedSteps, this.pending + steps);
    this.flush();
    if (this.ahead && this.inFlight.length === 1 && this.pending >= this.maxBatchSteps) this.send();
  }

  /** This sea for a player joining late (spec N1), from the worker once its step under way is done. */
  exportState(): Promise<{ bytes: Uint8Array; deflated: boolean }> {
    const id = ++this.exports;
    return new Promise((resolve) => {
      this.exporting.set(id, resolve);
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

  private flush(): void {
    if (this.inFlight.length === 0 && this.pending > 0) this.send();
  }

  private send(): void {
    if (this.spare.length === 0 || this.disposed) return;
    const buffers = this.spare.shift()!;
    const steps = Math.min(this.pending, this.maxBatchSteps);
    this.pending -= steps;
    this.inFlight.push(steps);
    const reactions = this.pendingReactions.length ? Float32Array.from(this.pendingReactions) : undefined;
    this.pendingReactions = [];
    const input = this.takeInput();
    this.port.postMessage({ type: 'advance', steps, buffers, input, ...(reactions ? { reactions } : {}), ...(this.drawnOnce && steps > 1 ? { drawnOnce: true as const } : {}) }, transferables(buffers));
  }

  /** The input for a message to the worker; the pushes in it are told once and are not here any more. */
  private takeInput(): RideRequest {
    const input = this.input;
    const { frontPump: _sent, backFoot: _pressed, ...held } = input;
    this.footPressed = this.footDown;
    this.input = { ...held, popUp: false, retry: false, place: undefined, ...(this.footDown ? { backFoot: true } : {}) };
    return input;
  }
}
