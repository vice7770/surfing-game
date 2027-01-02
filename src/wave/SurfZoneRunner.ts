import { POCKET_FLOATS } from './pocketMap';
import { STEEP_FLOATS, SteepStack } from './steepMap';
import { ROLLER_SLOTS, ROLLER_STRIDE } from './SpillingRoller';
import { BAND_LOOK_STRIDE, CURL_CAPACITY, CURL_STRIDE } from './SpillingCurl';
import { FOAM_SECTION_STRIDE } from './foamEngine/foamSections';
import { STRIP_PARCELS } from './PlungingLip';
import { Vector3 } from 'three';
import { withPocketReflex } from '../game/pocketReflex';
import { RideAnalyzer, type Maneuver, type RideReport } from '../game/rideAnalysis';
import type { AttachedRider, OwnRise, PaddleStroke, PopUpReport, RiderSeparation } from '../physics/AttachedRider';
import { FRONT_PUMP_TIME, frontPumpSwing } from '../physics/frontPump';
import { BoardBody } from '../physics/BoardBody';
import { PhysicalSurfWater, STEEP_CELL } from '../physics/PhysicalSurfWater';
import { RideSession, type RideInput, type RiderPlacement } from '../physics/RideSession';
import type { StanceName } from '../physics/riderPosture';
import { createWaterSample } from '../physics/SurfWater';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../physics/takeOffCue';
import { WaveFrameGauge, type WaveFrame } from '../physics/waveFrame';
import { whiteWaterAhead, type WhiteWaterNear } from '../physics/whiteWaterAhead';
import type { PeelEstimate } from './Breaking';
import { BoussinesqSolver } from './BoussinesqSolver';
import { deviceStepRefusal } from './gpu/GpuBoussinesq';
import { BubbleCloud } from './BubbleCloud';
import { BOARD_SPRAY_CAPACITY, SPRAY_CAPACITY, SPRAY_STRIDE, SprayCloud, WHITEWATER_CAPACITY, type BoardSpraySheet, type LipImpact, type SprayLook, type StrokeSplash } from './SprayCloud';
import { BODY_SHEETS, bodySplashes } from '../physics/bodySplash';
import { BOARD_SHEETS, SPLASH_SHEETS, BOARD_SHEET_STRIDE, SheetHistory, createBoardSpraySheet, packBoardSheets, unpackBoardSheets, splashSheets } from '../physics/boardSpray';
import { BoardGroove, grooveFloats, type GrooveSea } from './boardGroove';
import { BoardSplash, SPLASH_STEPS, SPLASH_STRIDE } from './boardSplash';
import type { ParticleLevel } from './particleBudget';
import { TUBE_CAPACITY, TUBE_STRIDE } from './tubeTable';
import { libraryFromBytes } from './barrel/barrelLibrary';
import { decodeWaveCase } from './library/caseFormat';
import { CURVE_STRIDE } from './library/libraryLoft';
import { WaveLibrary } from './library/WaveLibrary';
import { FRONT_CAPACITY, FRONT_STRIDE } from './barrel/frontRecords';
import { SweptContact, type SweptSurfaceQueries } from './barrel/sweptContact';
import { cloneTubeApproachObservation, createTubeApproachObservation,
  type TubeApproachCue, type TubeApproachRequest, type TubeBodyPoint, type TubeApproachObservation } from './barrel/tubeApproach';
import { BARREL_SLOPE } from './barrel/sweptLoft';
import { THROWN_SHEET_STRIDE } from './thrownLip/ThrownLip';
import { SurfZoneSimulation, rideLineupAlong, rideLineupOffset, sweptBarrelOn, tankRiderBounds, type RenderGrid, type SolverDevice, type SurfZoneConfig, type SurfZoneStart } from './SurfZoneSimulation';
import type { RiderBounds } from '../physics/riderBounds';
import type { BreakerType } from './SwellReadout';
import type { SurfReading } from './SurfMeter';
import { foamFelt } from './testWave';

export { surfZoneSea } from './SurfZoneSimulation';

/** Fixed simulation step, s: the game's physics rate. */
export const SURF_ZONE_STEP = 1 / 60;
/** Device steps the DEVICE row's whole-upload counts cover: a second of sea (barrel-gpu). */
export const DEVICE_WINDOW = 60;
const WORKER_CONTACT_OWNER = Symbol('private worker contact owner');
/** A snapshot's lip parcel: x, y, z, world column, index along its strip, the strip's launch time, the parcel's age (plan P7), its volume, m³, and its kind: 0 a jet's water, 1 a splash-up's (G9). */
export const LIP_STRIDE = 9;

/** Sound (S1): lip landings and paddle strokes are kept between snapshots, at most this many of each; more merge into the nearest. */
export const SOUND_EVENT_CAPACITY = 64;
/** A lip landing for sound: x, z, volume (m³), impact speed (m/s), spare. */
export const LIP_HIT_STRIDE = 5;
/** A paddle stroke for sound: x, z, the work the hand did (J), spare. */
export const STROKE_HIT_STRIDE = 4;
/** The breaking roar is reported in this many along-shore sectors of the window: power, x, z each. */
export const ROAR_SECTORS = 8;

/**
 * Events for sound between two snapshots (S1). Past its capacity an event is
 * merged into the nearest one kept: its amount is added and its peak (and its
 * largest, a lip's own water) kept, so a burst of landings keeps all its water in
 * fewer, louder places.
 */
export class SoundEvents {
  readonly data: Float32Array;
  count = 0;

  constructor(private readonly stride: number, private readonly capacity = SOUND_EVENT_CAPACITY) {
    this.data = new Float32Array(capacity * stride);
  }

  add(x: number, z: number, amount: number, peak = 0, largest = 0): void {
    const { data, stride } = this;
    if (this.count < this.capacity) {
      const o = this.count * stride;
      data[o] = x;
      data[o + 1] = z;
      data[o + 2] = amount;
      data[o + 3] = peak;
      if (stride > 4) data[o + 4] = largest;
      this.count += 1;
      return;
    }
    let nearest = 0;
    let best = Infinity;
    for (let i = 0; i < this.count; i += 1) {
      const d = (data[i * stride] - x) ** 2 + (data[i * stride + 1] - z) ** 2;
      if (d < best) {
        best = d;
        nearest = i;
      }
    }
    data[nearest * stride + 2] += amount;
    data[nearest * stride + 3] = Math.max(data[nearest * stride + 3], peak);
    if (stride > 4) data[nearest * stride + 4] = Math.max(data[nearest * stride + 4], largest);
  }

  /** Copy the events into a snapshot's buffer and start afresh; returns how many. */
  drain(into: Float32Array): number {
    const count = this.count;
    into.set(this.data.subarray(0, count * this.stride));
    this.count = 0;
    return count;
  }
}
/** A board's push on the water, as snapshots and the network carry it: x, z, jx, jz (spec N1). */
export const REACTION_STRIDE = 4;
/** Most lip parcels and bubbles a snapshot carries. */
const PARCEL_CAPACITY = 4096;
/** A riderless board waits this far seaward of the break line, m. */
const LINEUP_OFFSET = 25;

/** The edge hint (the rider's bounds): shown once the rider is this far past them, m, again every so many seconds held there, s, and cleared within the last, m. */
const EDGE_HINT_DEPTH = 0.5;
const EDGE_HINT_REPEAT = 4;
const EDGE_HINT_CLEAR = 0.1;

export interface SurfZoneRunnerOptions {
  /** Carry a riderless board on the water (P4c). */
  board?: boolean;
  /** Carry a board with a rider the player controls (P4d). */
  rider?: boolean;
  /** The render grid's spacing, m. Large Padang windows use 2 m; explicit close-shot spacing takes precedence. */
  renderSpacing?: number;
  /** Online (spec N1): where the rider first waits, m along shore from the take-off and seaward of the break line. */
  spawnAlong?: number;
  spawnOut?: number;
  /** The player's stance for the first ride (the stances spec); later rides take the request's. */
  stance?: StanceName;
  /** The slow-board row in the settings for the first ride (`AttachedRider.setSlowBoard`); later rides take the request's. */
  slowBoard?: boolean;
  /** The row "Quick moves" for the first ride (`AttachedRider.setQuickHands`); later rides take the request's. */
  quickHands?: 'off' | 'on' | 'late';
  /**
   * The barrel library's case files (public/barrels, in the index's order). At a swept spot the board and rider
   * collide with the swept surface the page draws (the Padang Padang spec, Part B, PR 4); without them they ride the
   * carved water, as before. Every sea at a swept spot runs the crash on them (PR 5).
   */
  barrelCases?: readonly Uint8Array[];
  /** Build the swept contact with no board or rider of the runner's own (reports whose bots ride `water`). */
  contact?: boolean;
  /**
   * C2 step 3 (`SurfZoneConfig.wave` 'library'): the wave library's BRL3 case files (public/library). With them the 2 m
   * pool's breaking wave is the library's, drawn and felt (`WaveZone`); without them, the sea's, as before.
   */
  waveCases?: readonly Uint8Array[];
}

/** The player's request for a batch of steps: the ride's input, and a quick retry. */
export interface RideRequest extends RideInput {
  retry: boolean;
  /** Dev tube controller: request copied mouth guidance from current contact geometry. */
  tubeGuide?: boolean;
  /** Online (spec N1): a retry puts the rider here, and later retries too (a free spot in the lineup). */
  spawnAt?: { x: number; z: number };
  /** Surf School (spec L2): put the rider here, standing or lying, as a restart. */
  place?: RiderPlacement;
  /** The pocket reflex rides with the player (the riding-the-wave spec). */
  pocketReflex?: boolean;
  /** The player's stance, taken up at the next ride (a retry or a placement), never mid-ride. */
  stance?: StanceName;
  /** The slow-board row in the settings, taken up as the stance is. */
  slowBoard?: boolean;
  /** The row "Quick moves" in the settings, taken up as the stance is. */
  quickHands?: 'off' | 'on' | 'late';
  /** The drawing wants to know of white water on its way to a lying surfer (`?bodyMoves=clips`): looked for only then. */
  seesWhite?: boolean;
  /** Online (board-spray): the other players' boards' sheets for this batch, from their poses (`BOARD_SHEET_STRIDE` each). */
  boardSheets?: Float32Array;
}

/** The rider's phases in snapshot order, `fallen` once in the water. */
export const RIDER_PHASES = ['prone', 'push', 'landing', 'standing', 'recover', 'fallen'] as const;
/**
 * Layout of a snapshot's rider array: seven drawn points (x, y, z each), then
 * phase, cue, presence and heading; the duck-dive's press (0–1), the leash's
 * plug (x, y, z), the leash's bits and the swimmer's bits, the breath (the wipeout spec),
 * the upper body's twist, rad (the movement-flow spec), and the weight the rider
 * feels, the front foot's share of the load smoothed (`AttachedRider.contact.weight`,
 * the phase-5 physics plan's W1; NaN unless upright; local only, not on the wire).
 */
export const RIDER_SNAPSHOT = { points: 0, phase: 21, cue: 22, present: 23, heading: 24, duck: 25, plug: 26, leash: 29, swim: 30, breath: 31, twist: 32, weight: 33, snap: 34, length: 35 } as const;
/** `RIDER_SNAPSHOT.leash`: the leash is worn whole, has snapped, is being reeled in. */
export const LEASH_BITS = { worn: 1, snapped: 2, reeling: 4 } as const;
/**
 * `RIDER_SNAPSHOT.swim`: the fallen surfer strokes, dives, has its head under; or, on the board again, is still climbing
 * on from the water (`AttachedRider.climbingOn`, swim-back 2026-10-29); or the rider is in the two-body duck-dive
 * (`RideSession.ducking`, duck-drawn 2026-10-31): the drawn points are then the swimmer's own parts, its head under or not.
 */
export const SWIM_BITS = { stroking: 1, diving: 2, under: 4, climbing: 8, ducking: 16 } as const;

const IDLE: RideRequest = { paddle: false, popUp: false, steer: 0, retry: false };

/**
 * How far a front pump's arm swing is now, 0–1 at its middle, and which hand goes forward by its sign: + the front one (the
 * odd pumps), − the rear one; 0 with none running. As `AttachedRider.renderPoint` swings the hands: read from the ride, never written.
 */
export function frontPumpSwingNow(rider: Pick<AttachedRider, 'frontPumpProbe' | 'frontPumpLegsProbe'>): number {
  const { on, ck, n } = rider.frontPumpProbe;
  const period = rider.frontPumpLegsProbe.T;
  return on ? (n % 2 === 1 ? 1 : -1) * frontPumpSwing(period > 0 ? (ck * FRONT_PUMP_TIME) / period : ck) : 0;
}

/** Where the feet press now, copied out of the ride (`SurfZoneConfig.pressure`). */
const pressOf = ({ force, centreOfPressure, frontShare, load }: AttachedRider['contact']) => ({ force: force.toArray(), place: centreOfPressure.toArray(), front: frontShare, load });

/**
 * The rider's snapshot (`RIDER_SNAPSHOT`) from a ride session, or all zeros with
 * no session: what the page draws the rider from (`fill`, and the body film).
 */
export function writeRiderSnapshot(session: RideSession | undefined, cue: boolean, out: Float64Array, point: Vector3): void {
  out.fill(0);
  if (!session) return;
  for (let i = 0; i < 7; i += 1) session.renderPoint(i, point).toArray(out, RIDER_SNAPSHOT.points + i * 3);
  out[RIDER_SNAPSHOT.phase] = RIDER_PHASES.indexOf(session.phase);
  out[RIDER_SNAPSHOT.cue] = cue ? 1 : 0;
  out[RIDER_SNAPSHOT.present] = 1;
  out[RIDER_SNAPSHOT.heading] = session.heading;
  out[RIDER_SNAPSHOT.duck] = session.duckPress;
  out[RIDER_SNAPSHOT.breath] = session.breath.level;
  out[RIDER_SNAPSHOT.twist] = session.rider.attached ? session.rider.drawnTwist : 0;
  out[RIDER_SNAPSHOT.weight] = session.rider.attached ? session.rider.contact.weight : Number.NaN;
  // Snap held, 0–1 (snap-arms-gate): the rig draws Snap's arms only on it, so Compress's tail-heavy turns are not Snap.
  out[RIDER_SNAPSHOT.snap] = session.rider.attached ? session.rider.snapShown : 0;
  session.leashPlug(point).toArray(out, RIDER_SNAPSHOT.plug);
  const { leash, surfer } = session;
  out[RIDER_SNAPSHOT.leash] = (leash.snapped ? LEASH_BITS.snapped : LEASH_BITS.worn) | (leash.reeling ? LEASH_BITS.reeling : 0);
  out[RIDER_SNAPSHOT.swim] = (!surfer.active ? (session.rider.climbingOn ? SWIM_BITS.climbing : 0)
    : (surfer.diving ? SWIM_BITS.diving : surfer.lastForces.swim.lengthSq() > 0 && !surfer.treading ? SWIM_BITS.stroking : 0) | (surfer.underwater ? SWIM_BITS.under : 0))
    | (session.ducking ? SWIM_BITS.ducking : 0);
}

/**
 * **What let go at a fall** (step 3.2v, and the Logbook's fall readout): the balance limit that bound at the
 * separation, whether the weight left the feet across the board, the speed over ground there, m/s, and the steer
 * the ride was asking for on the last step the rider was on the board, −1 (right) to 1 (left).
 *
 * `limit: 'posture'` is the default (old) rider and a prone one: there the reserve is **one filtered minimum** of the
 * feet's lateral and longitudinal headroom and their grip (`AttachedRider.rawMargin`, low-passed into
 * `balanceMargin`), and the three are never kept apart — so on that rider this says only that the minimum ran out,
 * never which of the three. 'margin' | 'grip' | 'knee' come from `?rider=new`, where they are separate numbers.
 */
export interface BrokenLimit {
  limit: 'margin' | 'grip' | 'knee' | 'posture' | 'flight';
  across: boolean;
  speed: number;
  steer: number;
}

/** Why no device steps the water where one was asked for (`SurfZoneStatus.deviceNote`): none answered in time, it broke, or there is none. */
export const DEVICE_NOTE = { late: 'no WebGPU device in time', failed: 'the WebGPU device failed', none: 'no WebGPU device' } as const;

/** The Wave Lab readout's values, as plain data that can cross the worker boundary. */
export interface SurfZoneStatus {
  seaTime: number;
  timeToSet: number;
  /** Wall-clock time of the latest step, water and board, ms. */
  stepMs: number;
  /** Full worker processing cost, including visual fields, particles, contact and snapshot generation. */
  pipelineMs?: {
    water: number; breaking: number; front: number; lip: number; foam: number; airSources: number; aeration: number;
    board: number; contact: number; bubbles: number; spray: number; sounds: number;
    step: number; surface: number; snapshotAeration: number; flow: number; snapshotFields: number; snapshot: number; summary: number;
    batch: number; batchSteps: number; total: number;
    deviceSubsteps: number; devicePack: number; deviceCfl: number; deviceEncode: number; deviceMap: number; deviceUnpack: number;
    /** The latest device step's traffic: bytes written to and read back from the GPU, readback maps and queue submissions. */
    deviceUploadBytes: number; deviceReadbackBytes: number; deviceMaps: number; deviceSubmits: number;
    /**
     * Over the last DEVICE_WINDOW device steps (a second of sea; barrel-gpu, 2026-11-06): how many sent the whole
     * water, the whole plunge zone, or the whole layout, and the mean bytes uploaded a step.
     */
    deviceFullWater: number; deviceFullPlunge: number; deviceLayouts: number; deviceUploadMean: number;
  };
  /** Where the water steps: on the GPU (plan P6) or the CPU. */
  compute: 'gpu' | 'cpu';
  /** Why the water steps on the CPU where a device was asked for (`deviceStepRefusal`, or none came); undefined otherwise. */
  deviceNote?: string;
  cells: number;
  breakPoint: { x: number; z: number };
  /** Still depth at the break point, including tide, m. */
  breakDepth: number;
  breaker: { value: number; type: BreakerType };
  breakingFraction: number;
  /** The surf at the take-off over the last 2 minutes (the wave-sizes spec); undefined while measuring. */
  surf?: SurfReading;
  peel?: PeelEstimate;
  /**
   * The Canyon with its beach peaks (canyon-beach-break): each peak's stretch of shore, breaker and peel, so a readout can
   * follow its view (the Wave Lab's card); `breaker` and `peel` above are the peak nearest the rider's (else the take-off's).
   */
  peaks?: { from: number; to: number; breaker: { value: number; type: BreakerType }; peel?: PeelEstimate }[];
  lipLaunches: number;
  lipVolume: number;
  /**
   * The thrown lip's own cost (the Wave Pool's Thrown lip), ms a step over the last snapshot's steps: its stations,
   * flight, landings and releases, and the sheet's build. Absent without it.
   */
  thrownLipMs?: number;
  /** Breaks that threw a plunging jet, and that spilled as a roller (plan P7). */
  lipJets: number;
  lipRollers: number;
  lipAirborne: number;
  /** Spray and mist particles in the air. */
  spray: number;
  onsetScale: number;
  /** The riderless board: its speed, m/s, and how often it left the water's domain and was put back in the lineup. */
  board?: { speed: number; resets: number };
  /**
   * The ride: the rider's phase; its speed over ground (horizontal, as GPS studies measure it) and the board's
   * whole speed; the pop-up cue and latest pop-up; why it last fell; how often it restarted; the rider
   * measured against the wave under it; the ride in progress's latest manoeuvre, and the last finished
   * ride's report (its id counts up).
   */
  ride?: {
    phase: (typeof RIDER_PHASES)[number]; speed: number; boardSpeed: number; cue: boolean; popUp: PopUpReport;
    separation?: RiderSeparation;
    /** Step 3.6z (`?flows=three` only; absent otherwise): the head's look from the plan, −1 to 1 in the stick's signs. Local only. */
    look?: number;
    /** How far each hand (left, right) really is at the water or in the face, 0–1 (`AttachedRider.handTouch`). For the drawing, local only. */
    touch?: [number, number];
    /** `turnForce`: the stick has gone over to the other side, and the surfer hasn't ridden straight since (`TurnForce.back`): a steering key asks for the full stick there. Local only; absent without the switch. */
    turnBack?: boolean;
    /** `pressure` only, on the board: the push on the surfer under the feet, N, where on the board it presses, m from its middle (x to its left, z to the nose), the front foot's share, and the step's highest load, body weights. */
    press?: { force: [number, number, number]; place: [number, number, number]; front: number; load: number };
    /** How far a front pump's arm swing is, −1 to 1 (`frontPumpSwingNow`; 0 with none running, absent without `?frontPump`). For the drawing, local only. */
    pumpSwing?: number;
    /** When the rider's phase began, sea time, s; absent off the board. For the drawing, local only. */
    phaseBegan?: number;
    /** A surfer with a body of their own gets up (`AttachedRider.ownRiseAt`; `?lying=body`). For the drawing, local only. */
    ownRise?: OwnRise;
    /** The paddler's arms (`AttachedRider.paddleStroke`). For the drawing, local only. */
    stroke?: PaddleStroke;
    /** Lying: the white water on its way to the board (`whiteWaterAhead`), while the drawing asks for it (`RideRequest.seesWhite`). Local only. */
    white?: WhiteWaterNear;
    resets: number; wave: WaveFrame; live?: Maneuver; report?: RideReport & { id: number };
    /** The rider's balance reserve, 0–1 (0 once fallen). */
    balance: number;
    /**
     * **Which of the reserve's three limits is nearest, and the three themselves** (step 3.2v,
     * `AttachedRider.balanceLimits`): `balance` above is their minimum, and until now which one it was never left the
     * physics. `broke` is the limit at the moment of the latest fall, the speed over ground there, m/s, and the steer
     * the ride was asking for on the last step the rider was on the board, kept until the next ride starts — so the
     * owner's own ride says what let go rather than only how close it came.
     */
    balanceLimit?: { limit: 'margin' | 'grip' | 'knee' | 'posture' | 'flight'; margin: number; grip: number; knee: number; posture?: number; flight?: number; across: boolean; past: number; toward?: 'left' | 'right' | 'nose' | 'tail' };
    broke?: BrokenLimit;
    /** Standing, the body's bank on its ankles, rad, toward the board's +x (its left); 0 otherwise (the dev autopilot's flow). */
    bank?: number;
    /** Optional dev guidance. This is a geometry observation, not a completed ride. */
    tubeApproach?: TubeApproachCue;
    /** Same-query passive scalar evidence; absence does not classify an unobserved route. */
    tubeApproachObservation?: TubeApproachObservation;
    /** Same-step dev witnesses: drawn tips/centres and the physical part spheres, observed without moving the rider. */
    tubeBody?: { seaTime: number; renderPoints: TubeBodyPoint[]; partSpheres: TubeBodyPoint[] };
    /** The leash (the wipeout spec): snapped, its tension (N) and the ends' distance (m), and whether it is being reeled in. */
    leash: { snapped: boolean; tension: number; distance: number; reeling: boolean };
    /** The duck-dive's press, 0–1. */
    duck: number;
    /** Fallen, the board is within the grab's reach. */
    boardInReach: boolean;
    /** The hardest the board knocked the fallen surfer since the last snapshot, N·s (sound). */
    knock: number;
    /** The breath held, 1 full to 0 (Part B), and how often a rider held down too long was rescued. */
    breath: number;
    rescues: number;
    /**
     * The sprint paddle (the owner's choices of 2026-10-22): its reserve, 1 full to 0 (`PaddleReserve`), whether it
     * is spent and waiting to refill, whether the rider paddles lying down, and whether it sprints.
     */
    sprint?: { reserve: number; spent: boolean; paddling: boolean; sprinting: boolean };
    /** How often the rider has been held at the window's bounds (`SurfZoneRunner.bounds`): the HUD hints at each new one. */
    edgeHolds?: number;
  };
}

/** How long a sea waits for its GPU device before stepping on the CPU, ms. */
export const DEVICE_WAIT_MS = 15000;

/**
 * Arrays a snapshot fills: the render grid's (height, foam) and (u, w), packed
 * lip and bubble positions, and the board's pose (position, quaternion x y z w,
 * then 1 when there is a board).
 */
export interface SurfZoneBuffers {
  surface: Float32Array;
  flow: Float32Array;
  lip: Float32Array;
  lipCount: number;
  /** The flying tubes as a `tubeTable` (G9): the page carves the raw `surface` with them. */
  tubes: Float32Array;
  tubeCount: number;
  /** G9: the air breaking drove in, (void fraction, plume depth) per render node. */
  aeration: Float32Array;
  bubbles: Float32Array;
  bubbleCount: number;
  /** Spray and mist: x, y, z, size and opacity per particle (`SPRAY_STRIDE`). */
  spray: Float32Array;
  sprayCount: number;
  /** The board's spray sheets this step (spray-sheet; `BOARD_SHEET_STRIDE` each), drawn as curtains; none with them off. */
  sheets: Float32Array;
  sheetCount: number;
  /** `?boardGroove=on`: the slices of the groove the board has cut, newest first (`GROOVE_STRIDE` each), and with `?grooveBank=on` behind them the banks (`GROOVE_BANK_AT`); absent without it. */
  groove?: Float32Array;
  grooveCount?: number;
  /** `?boardSplash=engine`: what the hull threw in the last steps, oldest first (`SPLASH_STRIDE` each); absent without it. */
  splash?: Float32Array;
  splashCount?: number;
  board: Float64Array;
  rider: Float64Array;
  /** Sound (S1): lip landings since the last snapshot (`LIP_HIT_STRIDE`). */
  lipHits: Float32Array;
  lipHitCount: number;
  /** Sound (S1): an attached paddler's strokes since the last snapshot (`STROKE_HIT_STRIDE`). */
  strokeHits: Float32Array;
  strokeHitCount: number;
  /** Sound (S1): breaking roar by along-shore sector: Σ B·|q|·area (m⁴/s), and its weighted x and z. */
  roar: Float32Array;
  /** Online (spec N1): the board's push on the water since the last snapshot: its point (x, z) and impulse (jx, jz). */
  reaction: Float64Array;
  /** The swept barrel's front points (the Padang Padang spec, Part B, PR 3): `FRONT_STRIDE` floats each. */
  front: Float32Array;
  frontCount: number;
  /**
   * The roller lenses' table at a spilling spot (the Canyon roller lens, S3): `ROLLER_FIELD`, slot-major, 2 slots ×
   * `rollerCount` solver columns × 8; empty at every other spot.
   */
  roller: Float32Array;
  rollerCount: number;
  /**
   * Beside the roller's drawn table, with the spilling lip: each entry's time since its curl landed and its wave's H
   * (`BAND_LOOK_FIELD`, `BAND_LOOK_STRIDE` floats per slot and column), for the roller front (drawn only); empty without it.
   */
  rollerLook: Float32Array;
  /** The Canyon foam engine's sections (`?foamEngine=on`): `FOAM_SECTION_FIELD`, `FOAM_SECTION_STRIDE` floats each; absent without it. */
  foamSections?: Float32Array;
  foamSectionCount?: number;
  /**
   * The spilling lip's curls at a spilling spot (the Canyon spilling lip): `CURL_FIELD`, `CURL_STRIDE` floats a slice,
   * `curlCount` of them; empty at every other spot.
   */
  curl: Float32Array;
  curlCount: number;
  /** The Canyon's steep pocket: its lanes (`POCKET_FLOATS`, `PocketMap`), the map the page draws the water through; empty without it. */
  pocket: Float32Array;
  /** The Canyon's steep face (`?canyonFace=steep`): its lanes (`STEEP_FLOATS`, `SteepMap`), which the page's strip is drawn from; absent without it. */
  steep?: Float32Array;
  /**
   * C2 step 3 (`?wave=library`): the library's overturn curves (`CURVE`, `CURVE_STRIDE` floats each, `zoneCount` of them),
   * lofted on the page over the very nodes the surface carries; empty without the library zone.
   */
  zone: Float32Array;
  zoneCount: number;
  /**
   * The thrown lip's sheet (the Wave Pool's Thrown lip; `ThrownLip.writeSheet`), the same triangles the rider meets:
   * its points (`THROWN_SHEET_STRIDE` floats each: x, y, z and thickness), `thrownPointCount` of them, and its triangles'
   * point indices, three each, `thrownTriangleCount` of them. Absent without the thrown lip.
   */
  thrownPoints?: Float32Array;
  thrownPointCount?: number;
  thrownTriangles?: Uint32Array;
  thrownTriangleCount?: number;
}

/** The thrown sheet's room in a snapshot: points, and triangles. */
export const THROWN_SHEET_CAPACITY = { points: 8192, triangles: 16384 } as const;

/**
 * Steps a physical surf zone and its bubbles at a fixed rate and fills
 * snapshots for the renderer (plan §3.2, P4a). Pure and deterministic: it
 * runs unchanged in the Web Worker and, for tests and fallback, in the page.
 */
export class SurfZoneRunner {
  readonly simulation: SurfZoneSimulation;
  readonly bubbles: BubbleCloud;
  readonly spray: SprayCloud;
  /** Hidden spray has no effect on water, rider physics or sound. */
  private sprayEnabled = true;
  /** The boards throw spray (board-spray; `SurfZoneConfig.boardSpray`), as curtains that tear into drops (`spraySheet`). */
  private readonly boardSprays: boolean;
  private readonly curtains: boolean;
  /** `?boardGroove=on`: the groove the board cuts, read from its hull after each step. */
  private readonly groove?: BoardGroove;
  /** `?boardSplash=engine`: what the hull throws each step, for the page's pieces of foam. */
  private readonly splash?: BoardSplash;
  /** This step's sheets off the board (`BOARD_SHEETS` at most), and how many; and the other players' (`setRemoteSheets`). */
  private readonly boardSheets: BoardSpraySheet[] = Array.from({ length: BOARD_SHEETS }, createBoardSpraySheet);
  /** `?snapSplash=on`: the splash's own sheets. */
  private readonly railSheets: BoardSpraySheet[] = Array.from({ length: SPLASH_SHEETS }, createBoardSpraySheet);
  private readonly sheetsInUse: BoardSpraySheet[] = [];
  private bodySheets?: BoardSpraySheet[];
  private remoteSheets: readonly BoardSpraySheet[] = [];
  /** The board's sheets' root lines lately, by side (spray-sheet): where their water tears. */
  private readonly sheetHistory = new SheetHistory();
  /** How many of this step's sheets are this board's (the first ones), for the snapshot's drawn curtain. */
  private ownSheets = 0;
  /** Uniform render grid over the window and the whole tank. */
  readonly grid: RenderGrid;
  /** Bed elevation per render node (fixed until the window slides). */
  readonly bed: Float32Array;
  /** Where the break line crosses x = 0: the camera's focus. */
  readonly focus: { x: number; z: number };
  /** The board, riderless or ridden, sampling the water through the `SurfWater` seam. */
  board?: BoardBody;
  /** The board, its rider and the rider's fall body, when the player rides. New ones only when their numbers are lost (`stepBodies`). */
  session?: RideSession;
  private readonly newSession?: () => RideSession;
  /** What the page has said of the surfer last: a new one is set by it. */
  private readonly said: Pick<RideRequest, 'stance' | 'slowBoard' | 'quickHands'> = {};
  /** The swept barrel's contact at a swept spot, given the barrel files (the Padang Padang spec, Part B, PR 4). */
  readonly contact?: SweptContact;
  private readonly contactQueries?: SweptSurfaceQueries;
  /** The worker's face contact's heights (`SweptContact.forFaceWorker`): the water's, through a cache of their own. */
  private readonly faceHeights?: { invalidate(): void; heightAt(x: number, z: number): number; bedAt(x: number, z: number): number };
  /** Built by `forWorker`: only the worker's own runner may take the solo water prefetch. */
  private readonly workerOwned: boolean;
  /** The contact's last update, ms. */
  contactMs = 0;
  private readonly contactRecords = new Float32Array(FRONT_CAPACITY * FRONT_STRIDE);
  /** C2 step 3: the bodies' places the library's contact lofts near (x, z pairs). */
  private readonly nearBodies = new Float64Array(4);
  private rideResets = 0;
  /**
   * Step 3.2v: the balance limit that let go at the latest fall, and the speed over ground there, m/s. Taken on the
   * frame the rider separates — after that the capture state is whatever it was left at — and held until the rider is
   * back on the board, which is what lets the HUD name the fall the owner just had.
   */
  private broke?: BrokenLimit;
  private wasAttached = false;
  /**
   * The steer asked for on the last step that began with the rider on the board, −1 (right) to 1 (left): what the
   * ride handed the physics, so the pocket reflex's steer counts as asked for too. A batch applies one input to every
   * one of its steps (`stepBodies`), so this is the input of the step the rider fell on, not a later one.
   */
  private lastSteer = 0;
  private readonly lipHits = new SoundEvents(LIP_HIT_STRIDE);
  private readonly strokeHits = new SoundEvents(STROKE_HIT_STRIDE);
  private readonly point = new Vector3();
  private readonly momentum = new Vector3();
  readonly water: PhysicalSurfWater;
  private readonly breaker: SurfZoneStatus['breaker'];
  private readonly breakDepth: number;
  private readonly lineup: Vector3;
  private readonly rideLineup: Vector3;
  private boardResets = 0;
  /** The hardest board knock on the fallen surfer since the last snapshot, and at it, N·s. */
  private knock = 0;
  /** Riders held down too long and rescued to the lineup (Part B). */
  private rescues = 0;
  /** Where the rider is held (`tankRiderBounds`), and how often it has been held at them (for the HUD's hint). */
  readonly bounds: RiderBounds;
  private edgeHolds = 0;
  private heldAtEdge = 0;
  private snapshotKnock = 0;
  private boardMs = 0;
  private bubbleMs = 0;
  private sprayMs = 0;
  private soundMs = 0;
  private pipelineStepMs = 0;
  /**
   * `?snapshotPace=once` (docs/research/drawn-once-2026-12-26): of the steps that go together, what the picture alone reads (the foam, its
   * sections, the bubbles, the spray) is worked out once, for the time of all of them: in the last but one, while the card has the last one's
   * water. The water, the air, the board, the surfer and the sounds keep every step, to the bit; so do the lip's columns and the board's splash.
   * The worker's page says it with each advance.
   */
  drawnOnce = false;
  /** What steps threw up that the spray has not had yet (`drawnOnce`): it goes with the next one. */
  private readonly thrown = { impacts: [] as LipImpact[], drawn: [] as LipImpact[], strokes: [] as StrokeSplash[] };
  private batchMs = 0;
  private batchSteps = 0;
  /** Why the water stays on the CPU though a device was asked for (`useDevice`), for the DEVICE row. */
  private deviceNote?: string;
  /** The last DEVICE_WINDOW device steps' whole uploads and bytes (barrel-gpu), a ring. */
  private readonly deviceWindow = { fullWater: new Uint8Array(DEVICE_WINDOW), fullPlunge: new Uint8Array(DEVICE_WINDOW),
    layouts: new Uint8Array(DEVICE_WINDOW), bytes: new Float64Array(DEVICE_WINDOW), next: 0, filled: 0 };
  private fillMs = 0;
  private snapshotFieldsMs = 0;
  /** The breaking cells, as the kernels list them for the roar. */
  private roarCells?: Uint32Array;
  /** The rider against the wave (spec P9 phase 0), and the peel angle it uses, refreshed once per simulated second. */
  private readonly gauge?: WaveFrameGauge;
  private wave?: WaveFrame;
  private tubeApproach?: TubeApproachCue;
  private tubeApproachObservation?: TubeApproachObservation;
  private tubeBodyTime = Number.NaN;
  private readonly tubeBody = Array.from({ length: 14 }, () => ({ x: 0, y: 0, z: 0, radius: 0 }));
  private peelAngle = 0;
  private peelAge = Infinity;
  /** The ride in progress read from its trace (spec P9), and the last finished ride's report. */
  private analyzer?: RideAnalyzer;
  private rideReport?: RideReport & { id: number };
  private rides = 0;
  private readonly rideSample = createWaterSample();
  private readonly whiteSample = createWaterSample();
  private seesWhite = false;
  private readonly axis = new Vector3();

  /** `'warm'` leaves the spin-up, and seating the board and rider, to `spinUp` (the worker spins up on its GPU). */
  constructor(readonly config: SurfZoneConfig, options: SurfZoneRunnerOptions = {}, start: SurfZoneStart = 'spun-up', internal?: typeof WORKER_CONTACT_OWNER) {
    // At a swept spot the cases run the crash in every sea (PR 5), and the rider's contact with a board or rider (PR 4).
    const slope = BARREL_SLOPE[config.spot];
    const library = options.barrelCases && sweptBarrelOn(config) && slope !== undefined ? libraryFromBytes(options.barrelCases, config.tubeShape, config.spot, config.heldRule) : undefined;
    const waveLibrary = options.waveCases && config.wave === 'library' && options.waveCases.length > 0
      ? new WaveLibrary(options.waveCases.map(decodeWaveCase)) : undefined;
    this.simulation = new SurfZoneSimulation(config, start, library, waveLibrary);
    this.workerOwned = internal === WORKER_CONTACT_OWNER;
    const requestedGrid = this.simulation.renderGrid(options.renderSpacing ?? 1);
    const renderSpacing = options.renderSpacing ?? 1;
    this.bubbles = new BubbleCloud(config.seed, PARCEL_CAPACITY);
    this.spray = new SprayCloud(config.seed, SPRAY_CAPACITY, WHITEWATER_CAPACITY, BOARD_SPRAY_CAPACITY);
    // `?lipVeil=on` (C2 step 5g): a plunging lip throws the veil, and the air it drives carries it. Off by default.
    this.spray.veil = config.lipVeil === 'on';
    // `?sprayMist=thin`: mist thins as it spreads and the air carries it apart. Off by default.
    this.spray.thinMist = config.sprayMist !== undefined;
    this.boardSprays = config.boardSpray !== 'off';
    this.curtains = config.spraySheet !== 'off';
    if (config.fallBody === 'muscles') this.bodySheets = Array.from({ length: BODY_SHEETS }, createBoardSpraySheet);
    this.groove = config.boardGroove === 'on' ? new BoardGroove(config.grooveBank === 'on') : undefined;
    this.splash = config.boardSplash === 'engine' ? new BoardSplash() : undefined;
    this.grid = requestedGrid.spacing === renderSpacing ? requestedGrid : this.simulation.renderGrid(renderSpacing);
    this.bed = new Float32Array(this.grid.nx * this.grid.nz);
    this.simulation.writeUniformBed(this.bed, this.grid);
    this.focus = this.simulation.breakPoint();
    this.breaker = this.simulation.iribarren();
    this.breakDepth = this.simulation.spot.depthAt(this.focus.x, this.focus.z) + config.tide;
    const zone = this.simulation.waveZone;
    if (zone && (options.rider || options.board || options.contact)) {
      // C2 step 3: the library's overturn is the contact, built over the felt nodes each step (`updateContact`).
      this.contact = SweptContact.forLoft(() => zone.loft.result);
      this.contactQueries = this.contact;
    } else if (library && (options.rider || options.board || options.contact) && this.simulation.front) {
      // The step 3 ruling's tube at the pool's straight Barrel (`TubeFace`): its contact's loft as its drawing's. In the
      // worker its rows' heights and normals are found as the queries need them (pool-barrel-perf; the same answers), as
      // before with `?contactRows=old`.
      const face = this.simulation.tubeFace;
      this.contact = face && internal === WORKER_CONTACT_OWNER && config.contactRows !== 'old'
        ? SweptContact.forFaceWorker(library, slope!, face)
        : new SweptContact(library, slope!, face ? { face } : {});
      this.contactQueries = this.contact;
    }
    this.water = PhysicalSurfWater.forSimulation(this.simulation, this.contactQueries, renderSpacing);
    // Its rows are found as the bodies' queries need them, some outside any cache scope (a lone board's step): they read the
    // water through a node cache of their own, emptied at each update.
    if (this.contact && this.contact.rowsOnDemand) this.faceHeights = this.water.createCachedPlainSurface();
    this.bounds = tankRiderBounds(this.simulation.config);
    this.lineup = new Vector3(this.focus.x, 0, this.focus.z - LINEUP_OFFSET);
    // The rider starts, and relaunches, `rideLineupOffset` seaward of the break line (11 m; nearer at the Canyon's Big).
    this.rideLineup = new Vector3(this.focus.x + rideLineupAlong(config) + (options.spawnAlong ?? 0), 0, this.focus.z - (options.spawnOut ?? rideLineupOffset(config)));
    if (options.rider) {
      const direction = (config.directionDegrees * Math.PI) / 180;
      this.gauge = new WaveFrameGauge({ directionX: Math.sin(direction), directionZ: Math.cos(direction) });
      const ride = (): RideSession => new RideSession({
        washOff: !!this.simulation.poolWave,
        stance: this.said.stance, ...(config.stroke ? { stroke: config.stroke } : {}), ...(config.swim ? { swim: config.swim } : {}),
        ...(config.extension ? { extension: config.extension } : {}), ...(config.duckBody ? { duckBody: config.duckBody } : {}),
        ...(config.snap ? { snap: config.snap } : {}), ...(config.snapQuick ? { snapQuick: config.snapQuick } : {}),
        ...(config.snapPivot ? { snapPivot: config.snapPivot } : {}), ...(config.snapRecentre ? { snapRecentre: config.snapRecentre } : {}),
        ...(config.snapDepth ? { snapDepth: config.snapDepth } : {}), ...(config.snapStamp ? { snapStamp: config.snapStamp } : {}), ...(config.agile ? { agile: config.agile } : {}), ...(config.legDrive ? { legDrive: config.legDrive } : {}), ...(config.hull ? { hull: config.hull } : {}), ...(config.railSuction ? { railSuction: config.railSuction } : {}), ...(config.compressPull ? { compressPull: config.compressPull } : {}), ...(config.carveFlex ? { carveFlex: config.carveFlex } : {}), ...(config.snapLegs ? { snapLegs: config.snapLegs } : {}), ...(config.snapCross ? { snapCross: config.snapCross } : {}), ...(config.legPower ? { legPower: config.legPower } : {}), ...(config.rider ? { rider: config.rider } : {}), ...(config.feltFrame ? { feltFrame: config.feltFrame } : {}), ...(config.kneeRoom ? { kneeRoom: config.kneeRoom } : {}), ...(config.stanceReach ? { stanceReach: config.stanceReach } : {}), ...(config.ankleLimit ? { ankleLimit: config.ankleLimit } : {}), ...(config.ankleRange ? { ankleRange: config.ankleRange } : {}), ...(config.bankClamp ? { bankClamp: config.bankClamp } : {}), ...(config.bodyBank ? { bodyBank: config.bodyBank } : {}), ...(config.askCap ? { askCap: config.askCap } : {}), ...(config.stanceDeep ? { stanceDeep: config.stanceDeep } : {}), ...(config.deepen ? { deepen: config.deepen } : {}), ...(config.armCarry ? { armCarry: config.armCarry } : {}), ...(config.flows ? { flows: config.flows } : {}), ...(config.legTwist ? { legTwist: config.legTwist } : {}), ...(config.twistPicture ? { twistPicture: config.twistPicture } : {}), ...(config.legTwistDamp ? { legTwistDamp: config.legTwistDamp } : {}), ...(config.ankleLever ? { ankleLever: config.ankleLever } : {}), ...(config.leanMetres ? { leanMetres: config.leanMetres } : {}), ...(config.turnDip ? { turnDip: config.turnDip } : {}), ...(config.rollEdge ? { rollEdge: config.rollEdge } : {}), ...(config.boardFirst ? { boardFirst: config.boardFirst } : {}), ...(config.reverseDip ? { reverseDip: config.reverseDip } : {}), ...(config.entryPace ? { entryPace: config.entryPace } : {}), ...(config.stanceFwd ? { stanceFwd: config.stanceFwd } : {}), ...(config.carveRelease ? { carveRelease: config.carveRelease } : {}), ...(config.exitEarly ? { exitEarly: config.exitEarly } : {}), ...(config.hipLead ? { hipLead: config.hipLead } : {}), ...(config.climbUnder ? { climbUnder: config.climbUnder } : {}), ...(config.frontPump ? { frontPump: config.frontPump } : {}), ...(config.trunk ? { trunk: config.trunk } : {}), ...(config.buoyFrame ? { buoyFrame: config.buoyFrame } : {}), ...(config.waterHeel ? { waterHeel: config.waterHeel } : {}), ...(config.mountAgree ? { mountAgree: config.mountAgree } : {}), ...(config.riderBody ? { riderBody: config.riderBody } : {}), ...(config.riderCost ? { riderCost: config.riderCost } : {}), ...(config.plantFloor ? { plantFloor: config.plantFloor } : {}), ...(config.plantSpeed ? { plantSpeed: config.plantSpeed } : {}), ...(config.faceTrim ? { faceTrim: config.faceTrim } : {}), ...(config.holdLine ? { holdLine: config.holdLine } : {}), ...(config.leanPace ? { leanPace: config.leanPace } : {}), ...(config.turnGains ? { turnGains: config.turnGains } : {}), ...(config.pushAnkle ? { pushAnkle: config.pushAnkle } : {}), ...(config.pushTwist ? { pushTwist: config.pushTwist } : {}), ...(config.wobbleNotch ? { wobbleNotch: config.wobbleNotch } : {}), ...(config.turnAim ? { turnAim: config.turnAim } : {}), ...(config.turnPlan ? { turnPlan: config.turnPlan } : {}), ...(config.notchScope ? { notchScope: config.notchScope } : {}), ...(config.turnFirst ? { turnFirst: config.turnFirst } : {}), ...(config.deepPicture ? { deepPicture: config.deepPicture } : {}), ...(config.slipAim ? { slipAim: config.slipAim } : {}), ...(config.deepScope ? { deepScope: config.deepScope } : {}), ...(config.slipShare ? { slipShare: config.slipShare } : {}), ...(config.slipEnd ? { slipEnd: config.slipEnd } : {}), ...(config.fastRail ? { fastRail: config.fastRail } : {}), ...(config.bothHeld ? { bothHeld: config.bothHeld } : {}), ...(config.waterPicture ? { waterPicture: config.waterPicture } : {}), ...(config.standRise ? { standRise: config.standRise } : {}), ...(config.kneeEnd ? { kneeEnd: config.kneeEnd } : {}), ...(config.balanceKnees ? { balanceKnees: config.balanceKnees } : {}), ...(config.legPace ? { legPace: config.legPace } : {}), ...(config.comeUp ? { comeUp: config.comeUp } : {}), ...(config.leanIn ? { leanIn: config.leanIn } : {}), ...(config.quickHands ? { quickHands: config.quickHands } : {}), ...(config.turnForce ? { turnForce: config.turnForce } : {}), ...(config.turnHold ? { turnHold: config.turnHold } : {}), ...(config.turnBack ? { turnBack: config.turnBack } : {}), ...(config.snapMove ? { snapMove: config.snapMove } : {}), ...(config.slowBoard ? { slowBoard: config.slowBoard } : {}), ...(config.lying ? { lying: config.lying } : {}), ...(config.backFoot ? { backFoot: config.backFoot } : {}), ...(config.deckHollow ? { deckHollow: config.deckHollow } : {}), ...(config.railWet ? { railWet: config.railWet } : {}), ...(config.wallGlide ? { wallGlide: config.wallGlide } : {}), ...(config.deckRead ? { deckRead: config.deckRead } : {}), ...(config.snapLine ? { snapLine: config.snapLine } : {}), ...(config.climbWater ? { climbWater: config.climbWater } : {}), ...(config.fallUp ? { fallUp: config.fallUp } : {}), ...(config.fallBody ? { fallBody: config.fallBody } : {}),
        ...(config.snapUpturn ? { snapUpturn: config.snapUpturn } : {}),
      });
      this.newSession = () => {
        const session = ride(), { slowBoard, quickHands } = this.said;
        if (this.simulation.poolWave) session.rider.resumeSprintLine = true;
        if (slowBoard !== undefined) session.rider.setSlowBoard(slowBoard);
        if (quickHands !== undefined) session.rider.setQuickHands(quickHands);
        return session;
      };
      Object.assign(this.said, { stance: options.stance, slowBoard: options.slowBoard, quickHands: options.quickHands });
      this.session = this.newSession();
      this.board = this.session.board;
    } else if (options.board) {
      this.board = new BoardBody(config.duckBody === 'old' ? { submerged: 'old' } : {});
      // A riderless board keeps the hull law (the plate is the two-body duck-dive's, `RideSession.ducking`).
      this.board.plateAllowed = false;
    }
    if (start === 'spun-up') this.seat();
  }

  /** Only WorkerCore retains this runner; replies never publish the owner or query backend. */
  static forWorker(config: SurfZoneConfig, options: SurfZoneRunnerOptions = {}, start: SurfZoneStart = 'spun-up'): SurfZoneRunner {
    return new SurfZoneRunner(config, options, start, WORKER_CONTACT_OWNER);
  }

  /** Spin a `'warm'`-built surf zone up (on its device when it has one), then seat the board and rider on it. */
  async spinUp(): Promise<void> {
    await this.simulation.spinUp();
    this.seat();
  }

  /** The board, and its rider, in the lineup on the spun-up water. */
  private seat(): void {
    if (this.session) this.launchRide();
    else this.launchBoard();
  }

  /** What the spray reads from the surf zone each step. */
  private get sprayScene() {
    const { simulation, thrown } = this;
    // A detached rider's last strokes are stale: only an attached paddler splashes.
    const own = this.session?.rider.attached ? this.session.rider.strokes : undefined;
    // With those of the steps since the last spray (`keepForSpray`). A tube's breath is a rate, and goes on from step to step: this step's.
    const all = <T>(before: readonly T[], now: readonly T[]): readonly T[] => (before.length > 0 ? [...before, ...now] : now);
    const strokes = thrown.strokes.length > 0 ? all(thrown.strokes, own ?? []) : own;
    return {
      // The boards' drops are the page's fan (spray-rework), but for #171's (`?boardSpray=old`).
      boardSheets: this.config.boardSpray === 'old' ? this.sheetsInUse : undefined,
      solver: simulation.solver, foam: simulation.foam, lipImpacts: all(thrown.impacts, simulation.lipImpacts), drawnImpacts: all(thrown.drawn, simulation.drawnImpacts),
      rollerToes: () => simulation.rollerToes(),
      windSpeed: this.config.windSpeed ?? 0, strokes,
      spits: simulation.lip.spits, eruptions: simulation.lip.eruptions, rollers: simulation.poolWave?.rollers ?? simulation.lip.rollers,
    };
  }

  /** The water look the spray is drawn in: Classic keeps its lip-impact drops as they were before G9. */
  setSprayLook(look: SprayLook): void {
    this.spray.look = look;
  }

  /** Stop invisible spray work and discard old drops before it is shown again. */
  setSprayEnabled(enabled: boolean): void {
    this.sprayEnabled = enabled;
    if (!enabled) this.spray.clear();
  }

  /** The Particles setting (graphics): the spray's and bubbles' budget, from the next step. Visual only. */
  setParticleLevel(level: ParticleLevel): void {
    this.spray.setLevel(level);
    this.bubbles.setLevel(level);
  }

  get windowXMin(): number {
    return this.simulation.windowXMin;
  }

  /**
   * Each step, in order: the water and its lip advance; the board samples that
   * water, integrates and hands its reactions back; lip parcels that swept
   * through the rider or the fallen surfer strike it; the bubbles follow the
   * water. A snapshot (`fill`) shows the state after the last step.
   */
  advance(steps: number, input: RideRequest = IDLE, reactions?: ArrayLike<number>): void {
    const batchStart = performance.now();
    this.applyRemote(reactions);
    this.takeRemoteSheets(input.boardSheets);
    for (let step = 0; step < steps; step += 1) {
      const start = performance.now();
      this.simulation.step(SURF_ZONE_STEP);
      this.stepBodies(step, input);
      this.followWater(input);
      this.pipelineStepMs = performance.now() - start;
    }
    this.batchMs = performance.now() - batchStart;
    this.batchSteps = steps;
  }

  /**
   * Internal initialization from the ordinary solo worker, never a graphics/user setting: at every spot, ridden or not
   * (the M1 readback study, 2026-10-17). The future step reads only committed water and is published only by the next
   * requested step, so the sea steps exactly as without it.
   */
  enableSoloWaterPrefetch(): boolean {
    if (!this.workerOwned || !this.simulation.device?.prepareStep) return false;
    this.simulation.enableSoloWaterPrefetch();
    return true;
  }

  /** `advance` with the water stepped on the simulation's device, when it has one (plan P6). */
  async advanceAsync(steps: number, input: RideRequest = IDLE, reactions?: ArrayLike<number>): Promise<void> {
    const batchStart = performance.now();
    if ((reactions !== undefined || steps < 1) && this.simulation.hasWaterPrefetch) await this.simulation.discardWaterPrefetch();
    this.applyRemote(reactions);
    this.takeRemoteSheets(input.boardSheets);
    // How long the picture has waited for the last step, s, and whether what is only drawn is worked out for that one already (`drawnOnce`).
    let waited = 0, drawn = false;
    for (let step = 0; step < steps; step += 1) {
      const start = performance.now();
      const ahead = reactions === undefined;
      await this.simulation.stepAsync(SURF_ZONE_STEP, ahead);
      this.countDeviceStep();
      this.stepBodies(step, input);
      // The bodies' pushes are the last to change this water: the next goes to the card now, and the rest is worked out beside it.
      // Synchronous pack/CFL/encode/submit is real current CPU work: include it in step and batch wall times.
      if (ahead) this.simulation.prefetchWater(SURF_ZONE_STEP);
      if (this.drawnOnce && step < steps - 1 && this.simulation.pictureWaits) {
        waited += SURF_ZONE_STEP;
        drawn = step === steps - 2;
        this.keepForPicture(input, drawn ? waited + SURF_ZONE_STEP : 0);
        this.pipelineStepMs = performance.now() - start;
        continue;
      }
      this.simulation.finishStep();
      this.followWater(input, waited, drawn);
      waited = 0;
      drawn = false;
      this.pipelineStepMs = performance.now() - start;
    }
    this.batchMs = performance.now() - batchStart;
    this.batchSteps = steps;
  }

  /** The window's whole uploads and mean bytes a step (all 0 without a device step yet). */
  private deviceWindowCounts(): { deviceFullWater: number; deviceFullPlunge: number; deviceLayouts: number; deviceUploadMean: number } {
    const w = this.deviceWindow;
    let fullWater = 0, fullPlunge = 0, layouts = 0, bytes = 0;
    for (let k = 0; k < w.filled; k += 1) {
      fullWater += w.fullWater[k]; fullPlunge += w.fullPlunge[k]; layouts += w.layouts[k]; bytes += w.bytes[k];
    }
    return { deviceFullWater: fullWater, deviceFullPlunge: fullPlunge, deviceLayouts: layouts, deviceUploadMean: w.filled ? bytes / w.filled : 0 };
  }

  /** The device step just taken into the window of whole uploads (the DEVICE row). */
  private countDeviceStep(): void {
    const transfer = this.simulation.device?.transfer;
    if (!transfer) return;
    const w = this.deviceWindow;
    w.fullWater[w.next] = transfer.fullWater > 0 ? 1 : 0;
    w.fullPlunge[w.next] = transfer.fullPlunge > 0 ? 1 : 0;
    w.layouts[w.next] = transfer.layouts > 0 ? 1 : 0;
    w.bytes[w.next] = transfer.uploadBytes;
    w.next = (w.next + 1) % DEVICE_WINDOW;
    w.filled = Math.min(DEVICE_WINDOW, w.filled + 1);
  }

  /** Other players' boards pushing on this water (spec N1): x, z, jx, jz each (`REACTION_STRIDE`). */
  private applyRemote(reactions?: ArrayLike<number>): void {
    if (!reactions) return;
    for (let o = 0; o + REACTION_STRIDE <= reactions.length; o += REACTION_STRIDE) {
      this.water.applyRemoteReaction(reactions[o], reactions[o + 1], reactions[o + 2], reactions[o + 3]);
    }
  }

  /** Step stage 2 water on a device from `create` (the GPU); false when it offers none and the CPU keeps stepping. */
  async useDevice(
    create: (solver: BoussinesqSolver) => Promise<SolverDevice | undefined>, waitMs = DEVICE_WAIT_MS,
  ): Promise<boolean> {
    const { solver } = this.simulation;
    if (this.simulation.poolWave || !(solver instanceof BoussinesqSolver)) return false;
    // `?barrelGpu=off`: the periodic sea on the CPU, as before barrel-gpu.
    if (this.config.barrelGpu === 'off' && solver.periodicAlongShore) {
      this.deviceNote = 'periodic along shore, kept on the CPU (?barrelGpu=off)';
      return false;
    }
    try {
      // A GPU process that never answers (seen when WebGPU wedges) would leave the sea unbuilt: step on the CPU.
      let late = false;
      const request = create(solver);
      const device = await Promise.race([request, new Promise<'late'>((resolve) => setTimeout(() => resolve('late'), waitMs))]);
      if (device === 'late') {
        late = true;
        console.warn(`No surf zone device within ${waitMs} ms; stepping on the CPU.`);
        void request.then((arrived) => arrived?.dispose(), () => undefined);
      }
      if (!late) this.simulation.device = device as SolverDevice | undefined;
      // barrel-gpu's switches: how the CPU's changes go up (the same water on the device either way).
      this.simulation.device?.configure?.({
        water: this.config.deviceWater === 'old' ? 'span' : 'runs', plunge: this.config.devicePlunge === 'old' ? 'whole' : 'cells',
      });
      // Why the water stays on the CPU, for the DEVICE row: a setup the kernels do not cover, or no device at all.
      this.deviceNote = this.simulation.device ? undefined : late ? DEVICE_NOTE.late : deviceStepRefusal(solver) ?? DEVICE_NOTE.none;
    } catch (error) {
      console.warn('No surf zone device; stepping on the CPU.', error);
      this.deviceNote = DEVICE_NOTE.failed;
    }
    return this.simulation.device !== undefined;
  }

  /**
   * The swept surface after the water's step, before any body samples it: once a step, no extra substeps (the
   * advisor's ruling 3).
   */
  private updateContact(): void {
    const { contact, simulation, contactQueries } = this;
    const zone = simulation.waveZone;
    if (zone && contact) {
      // C2 step 3: the overturn's loft over the nodes as felt, then its contact over it.
      const start = performance.now();
      // Only near the bodies: the board, and the fallen surfer's.
      const near = this.nearBodies;
      let count = 0;
      if (this.board) { near[count++] = this.board.position.x; near[count++] = this.board.position.z; }
      if (this.session?.surfer.active) { const pelvis = this.session.surfer.nodes[0].position; near[count++] = pelvis.x; near[count++] = pelvis.z; }
      this.water.withSurfaceNodeCache(() => zone.contactLoft((x, z) => this.water.plainSurfaceAt(x, z), near.subarray(0, count)));
      contact.update(this.contactRecords, 0, this.config.tide, () => this.config.tide);
      this.contactMs = performance.now() - start;
      return;
    }
    if (!contactQueries || !simulation.front) return;
    const start = performance.now();
    // Only the points whose waves plunge a tube (the spot's tube regime, `tubeFootMax`): the rest are not felt as one.
    const count = simulation.writeTubeRecords(this.contactRecords);
    // The solver has finished all water mutations; the contact only reads heights for this synchronous build.
    if (this.faceHeights) {
      this.faceHeights.invalidate();
      contact!.update(this.contactRecords, count, this.config.tide, this.faceHeights.heightAt, this.faceHeights.bedAt);
    } else this.water.withSurfaceNodeCache(() => {
      const { solver } = simulation;
      contact!.update(this.contactRecords, count, this.config.tide, (x, z) => this.water.plainSurfaceAt(x, z), (x, z) => solver.sampleCentered(solver.bed, x, z));
    });
    this.contactMs = performance.now() - start;
  }

  /** The board, rider and particles after the water's step `step` of a batch. */
  private stepBodies(step: number, input: RideRequest): void {
    const { board, session } = this;
    this.updateContact();
    this.seesWhite = input.seesWhite === true;
    if (session) {
      // A press (pop-up, retry, the front pump) counts once per batch; held controls apply to every step.
      const request = step === 0 ? input : { ...input, popUp: false, retry: false, place: undefined, ...(input.frontPump ? { frontPump: false } : {}) };
      // The stance and the slow-board row change between rides: at a retry or a placement, or while the rider is off the board (a fallen
      // rider climbs back on without a retry, and nothing is drawn from the rider meanwhile).
      if (request.retry || request.place || !session.rider.attached) {
        if (request.stance) session.rider.stance = request.stance;
        if (request.slowBoard !== undefined) session.rider.setSlowBoard(request.slowBoard);
      }
      // "Quick moves" acts on a standing surfer only, so its row is taken up while one lies on the board or gets up, too: turned on before the wave, it counts on it.
      // Nothing said (never chosen, or the settings reset), and the address counts.
      const quick = request.quickHands ?? this.config.quickHands, { said } = this;
      said.stance = request.stance ?? said.stance; said.slowBoard = request.slowBoard ?? said.slowBoard; said.quickHands = quick;
      if (quick !== undefined && (request.retry || request.place || !session.rider.attached || session.rider.phase !== 'standing')) session.rider.setQuickHands(quick);
      if (request.retry) {
        if (request.spawnAt) this.rideLineup.set(request.spawnAt.x, 0, request.spawnAt.z);
        this.rideResets += 1;
        this.launchRide();
      }
      if (request.place) {
        this.invalidateTubeApproach();
        this.rideResets += 1;
        session.place(request.place, this.water);
        this.gauge?.reset();
        // A restart drops the ride in progress unreported.
        this.analyzer = new RideAnalyzer(1, request.place.phase === 'standing');
      }
      const start = performance.now();
      const ridden = request.pocketReflex ? withPocketReflex(request, this.wave, session.phase, session.rider.snapWaits) : request;
      // The steer of the last step on the board, for `broke` below: read before the step, so a step that ends in a
      // fall is the one recorded.
      if (session.rider.attached) this.lastSteer = ridden.steer;
      // The bodies push only the water's discharge (and tally their reactions): its surface heights, bed, lenses and
      // tubes hold through the step, so its render-node heights are found once each (the M1 CPU study, 2026-10-19).
      this.water.steepCell = session.phase === 'fallen' ? STEEP_CELL.fallen : STEEP_CELL.riding;
      this.water.steepGoesWith(session.board.velocity);
      this.water.withSurfaceNodeCache(() => session.step(SURF_ZONE_STEP, this.water, ridden));
      // A ride that has lost a number ends here: the lip's drops would take it over from the body they strike, and the camera follows the body.
      const { sound } = session;
      // At a swept spot the lip strikes through the contact; its parcels' strips are off, so they would strike from
      // where nothing is drawn (the advisor's ruling 4).
      // The test wave's foam is drawn only (`foamFelt`): its lip's parcels do not strike the rider either, nor the thrown lip's sheet.
      if (sound && foamFelt(this.config)) {
        if (this.simulation.poolWave) session.strike(this.simulation.poolWave.curtain);
        else if (!this.contactQueries) session.strike(this.simulation.lip);
        // The thrown lip owns the falling lip there (the swept contact keeps the root and the face): its sheet strikes.
        else if (this.simulation.crash?.thrown) session.strike(this.simulation.crash.thrown);
      }
      if (session.surfer.active) { const knock = session.surfer.lastContacts.board.length(); if (knock > this.knock) this.knock = knock; }
      // The rider stays in the simulated window (the owner, 2026-10-09): past the bounds it is slowed and drawn back.
      this.noteEdge(session.holdInside(this.bounds, SURF_ZONE_STEP));
      this.boardMs = performance.now() - start;
      const lost = !sound || session.board.outsideDomain || (session.surfer.active && session.surfer.outsideDomain);
      // Held down too long (Part B): rescued to the lineup, where R would put the rider.
      const heldDown = !lost && session.breath.empty;
      if (lost || heldDown) {
        this.rideResets += 1;
        if (heldDown) this.rescues += 1;
        if (!sound) {
          // Nothing in them can be trusted any more: a new surfer on a new board, as the page has set them. It should never come to this, so it says so.
          console.warn(`The ride lost a number at ${this.simulation.seaTime.toFixed(2)} s of the sea (${session.phase}); a new one begins.`);
          this.session = this.newSession!();
          this.board = this.session.board;
        }
        this.launchRide();
      }
    } else if (board) {
      const start = performance.now();
      board.step(SURF_ZONE_STEP, this.water);
      this.boardMs = performance.now() - start;
      if (board.outsideDomain || !Number.isFinite(board.position.x + board.position.y + board.position.z)) {
        this.boardResets += 1;
        this.launchBoard();
      }
    }
  }

  /**
   * The rest of a step, which changes neither the water nor the bodies: the ride's measures, the bubbles, the spray, the groove, the splash and
   * the sounds. What is only drawn makes up for the `waited` s before it as well (`drawnOnce`), or has its bubbles and spray already (`drawn`,
   * `keepForPicture`).
   */
  private followWater(input: RideRequest, waited = 0, drawn = false): void {
    if (this.session) this.measureRide(input.tubeGuide === true);
    if (!drawn) this.stepClouds(SURF_ZONE_STEP + waited);
    else if (this.sprayEnabled) {
      // The boards' sheets hang on the hull: the last step's. What this step threw goes with the next picture's spray.
      this.collectSheets();
      this.keepForSpray();
      this.thrown.drawn.push(...this.simulation.drawnImpacts);
    }
    let phase = performance.now();
    // The splash first: the bank beside the groove is what it leaves of the water pushed aside.
    if (this.splash) this.throwSplash(this.splash);
    if (this.groove) this.cutGroove(this.groove, SURF_ZONE_STEP + waited);
    const end = performance.now();
    this.sprayMs += end - phase;
    phase = end;
    this.collectSounds();
    this.soundMs = performance.now() - phase;
  }

  /** The bubbles and the spray, moved on by `dt` s. */
  private stepClouds(dt: number): void {
    const start = performance.now();
    this.bubbles.update(this.simulation, dt);
    const end = performance.now();
    this.bubbleMs = end - start;
    if (this.sprayEnabled) {
      this.collectSheets();
      this.spray.update(this.sprayScene, dt);
    }
    for (const list of Object.values(this.thrown)) list.length = 0;
    this.sprayMs = performance.now() - end;
  }

  /**
   * A step whose picture is a later one's (`drawnOnce`): what the ride and the ear need of every step, and the board's splash, whose pieces are born
   * step by step of the ride. `picture` > 0, in the last but one of them: what is only drawn as well, for that many seconds, while the card works
   * out the last one's water.
   */
  private keepForPicture(input: RideRequest, picture: number): void {
    if (this.session) this.measureRide(input.tubeGuide === true);
    this.noteFall();
    this.collectSounds();
    if (picture > 0) {
      this.simulation.finishStep(SURF_ZONE_STEP);
      this.stepClouds(picture);
    } else if (this.sprayEnabled) {
      this.keepForSpray();
      this.collectSheets();
    }
    if (this.splash) this.throwSplash(this.splash);
  }

  /** What this step threw up and would be gone by the next: the landings and the strokes. (The drawn lip's splashes come with its columns, `finishStep`.) */
  private keepForSpray(): void {
    const { impacts, strokes } = this.thrown;
    impacts.push(...this.simulation.lipImpacts);
    if (this.session?.rider.attached) for (const stroke of this.session.rider.strokes) strokes.push({ ...stroke });
  }

  /**
   * The HUD's edge hint: counted when the rider goes EDGE_HINT_DEPTH past the bounds, and again every EDGE_HINT_REPEAT
   * seconds it is held there; it clears once the rider is back within EDGE_HINT_CLEAR of them.
   */
  private noteEdge(depth: number): void {
    if (depth >= EDGE_HINT_DEPTH) {
      if (this.heldAtEdge === 0 || this.heldAtEdge >= EDGE_HINT_REPEAT) {
        this.edgeHolds += 1;
        this.heldAtEdge = 0;
      }
      this.heldAtEdge += SURF_ZONE_STEP;
    } else if (depth <= EDGE_HINT_CLEAR) {
      this.heldAtEdge = 0;
    }
  }

  /** The sheets the boards throw this step (board-spray): this board's, from its hull, and the other players'. */
  private collectSheets(): void {
    const sheets = this.sheetsInUse;
    sheets.length = 0;
    if (!this.boardSprays) return;
    const count = this.board ? this.board.spraySheets(this.boardSheets, this.config.windSpeed ?? 0, this.config.snapFan) : 0;
    // The tear where the water went (spray-sheet): each side's root lines lately.
    const now = this.simulation.solver.time;
    for (let n = 0; n < count; n += 1) {
      const sheet = this.boardSheets[n];
      sheet.source = 0;
      const key = `0:${sheet.side}`;
      this.sheetHistory.push(key, now, sheet);
      this.sheetHistory.tearOf(key, now, sheet);
      sheets.push(sheet);
    }
    this.sheetHistory.prune(now, 0.1);
    this.ownSheets = count;
    for (const sheet of this.remoteSheets) sheets.push(sheet);
    // Without the curtains the drops leave the hull at once, as before spray-sheet.
    if (!this.curtains) for (const sheet of sheets) sheet.breakup = 0;
  }

  /** `?boardGroove=on`: this step's cut, from the hull as `spraySheets` left it. Reads only: neither the board nor the water changes. */
  private cutGroove(groove: BoardGroove, dt: number): void {
    const { board, water, grooveSample: sample, grooveSea: wall } = this;
    // With the spray hidden or off nothing has read the hull this step.
    const count = !board ? 0 : this.sprayEnabled && this.boardSprays ? this.ownSheets : board.spraySheets(this.boardSheets, this.config.windSpeed ?? 0, this.config.snapFan);
    let thrown = 0;
    for (let n = 0; n < count; n += 1) thrown += this.boardSheets[n].flux;
    const hull = board?.['sprayState'];
    if (hull) water.sampleAt(hull.point[0], hull.point[1], hull.point[2], sample);
    groove.step(dt, hull, {
      depth: hull && sample.wet && !sample.outsideDomain ? sample.waterDepth : 0, normalX: sample.normalX, normalY: sample.normalY, normalZ: sample.normalZ, thrown,
      ridden: this.session?.rider.attached ?? true, ...(wall ? { wall } : {}), ...(this.splash ? { flies: this.flies } : {}),
    }, (x, z, out) => {
      if (wall) water.seaSample(x, this.simulation.heightAt(x, z) - 0.05, z, sample);
      else water.sampleAt(x, water.surfaceAt(x, z) - 0.05, z, sample);
      out.x = sample.outsideDomain ? 0 : sample.flowX;
      out.z = sample.outsideDomain ? 0 : sample.flowZ;
    });
  }

  private readonly grooveSample = createWaterSample();
  /** The steep face's shape at a mark, by the step's own lanes; absent in a sea without it. */
  private get grooveSea(): GrooveSea | undefined {
    const { steep } = this.simulation;
    if (!steep) return undefined;
    return this.grooveWall ??= {
      own: (x, z) => { this.grooveStack.at(steep.map, x); return this.grooveStack.own(z); },
      drawn: (x, z) => { this.grooveStack.at(steep.map, x); return this.grooveStack.put(z, 0, this.grooveSpot).z; },
    };
  }
  private grooveWall?: GrooveSea;
  private readonly grooveStack = new SteepStack();
  private readonly grooveSpot = { z: 0, y: 0 };

  /** What the hull threw at the splash's last step and what stood at its foot, kg/s. */
  private flies = 0;
  /** `?boardSplash=engine`: this step's sheets and the tail, from the hull as `spraySheets` left it. Reads only, as `cutGroove`. */
  private throwSplash(splash: BoardSplash): void {
    const { board, session } = this;
    const count = !board ? 0 : this.sprayEnabled && this.boardSprays ? this.ownSheets : board.spraySheets(this.boardSheets, this.config.windSpeed ?? 0, this.config.snapFan);
    // `?snapSplash=on`: the same hull read once more for the splash alone, with the water's push on it.
    const state = board?.['sprayState'], rail = this.config.snapSplash && state;
    const thrown = rail ? splashSheets(rail, board!.forces.pressure, this.railSheets) : count;
    this.flies = 0;
    for (let n = 0; n < thrown; n += 1) { const sheet = (rail ? this.railSheets : this.boardSheets)[n]; this.flies += sheet.flux + sheet.foot; }
    splash.step(this.simulation.seaTime, state, rail ? this.railSheets : this.boardSheets, thrown, session && !session.rider.attached ? 'loose' : session?.phase === 'prone' ? 'lying' : 'up', Boolean(rail));
  }

  /** Other players' sheets (board-spray), thrown on every step of this batch: they come with each frame's request. */
  private takeRemoteSheets(packed?: Float32Array): void {
    this.remoteSheets = packed && this.boardSprays ? unpackBoardSheets(packed) : [];
  }

  /** The sheets thrown in the latest step (board-spray): the dev tools' reading. */
  boardSheetsNow(): readonly BoardSpraySheet[] {
    return this.sheetsInUse;
  }

  /** Each step's lip landings and paddle strokes, kept for the next snapshot's sound (S1). */
  private collectSounds(): void {
    for (const impact of this.simulation.lipImpacts) {
      // The lip's own water for the crash's pitch (Part C): a jet parcel's share of its strip; a splash-up none.
      const lip = (impact.kind ?? 0) === 0 ? (impact.whole ?? impact.volume) * STRIP_PARCELS : 0;
      this.lipHits.add(impact.x, impact.z, impact.volume, Math.hypot(impact.vx, impact.vy, impact.vz), lip);
    }
    if (this.session?.rider.attached) {
      for (const stroke of this.session.rider.strokes) {
        this.strokeHits.add(stroke.x, stroke.z, Math.hypot(stroke.jx, stroke.jy, stroke.jz) * stroke.speed);
      }
    }
  }

  /** Board and rider back in the lineup: prone, nose to the beach. */
  private launchRide(): void {
    this.invalidateTubeApproach();
    this.session?.reset(this.rideLineup, 0, this.water);
    this.gauge?.reset();
    // A restart drops the ride in progress unreported.
    if (this.session) this.analyzer = new RideAnalyzer();
  }

  /** The rider against the wave after the latest step (the gauge's own frame, overwritten each step). */
  get waveFrame(): WaveFrame | undefined {
    return this.wave;
  }

  /**
   * The pop-up cue the HUD shows, lying down: planing down a face (the rider's
   * own cue), or caught by the wave high on it (the take-off window, read from
   * the gauge's latest frame).
   */
  get cue(): boolean {
    const { session } = this;
    if (!session || session.phase !== 'prone') return false;
    const pool = this.simulation.poolWave;
    // The ordinary planing cue can fire while still slower than the
    // machine, or persist after the paddler has run down onto the flat.
    if (pool) return !!this.wave && this.wave.speedShoreward >= pool.takeOffSpeed && inTakeOffWindow(this.wave);
    return session.rider.popUpCue || (this.wave !== undefined && inTakeOffWindow(this.wave));
  }

  /**
   * The pop-up cue the player is shown (the ride status's `cue`: the HUD's prompt and its readers): `cue`, and with
   * `?cueLater=on` only once the board moves `CUE_LATER_SPEED` through the water (step 3.5u). The drawn body's cue bit
   * (the snapshot) stays on `cue`.
   */
  get playerCue(): boolean {
    const today = this.cue;
    if (!today || this.config.cueLater !== 'on') return today;
    return playerCue(today, speedThroughWater(this.session!.board, this.water, this.cueSample), true);
  }

  private readonly cueSample = createWaterSample();

  /** The white water on its way to the lying surfer's board. */
  private whiteWater({ board, heading }: RideSession): WhiteWaterNear {
    const nose = new Vector3(Math.sin(heading), 0, Math.cos(heading));
    return whiteWaterAhead(this.water, board.position, board.velocity, nose, this.whiteSample, { time: Infinity, from: 0 });
  }

  /** The rider (on the board, or fallen) against the wave under it. */
  private measureRide(tubeGuide = false): void {
    const { session, gauge } = this;
    if (!session || !gauge) return;
    this.peelAge += SURF_ZONE_STEP;
    if (this.peelAge >= 1) {
      this.peelAge = 0;
      // The peel of the peak the rider is on (the Canyon's beach peaks; the spot's one peel elsewhere).
      this.peelAngle = this.simulation.peelEstimate(session.board.centerOfMass.x)?.angleDegrees ?? 0;
    }
    const body = session.rider.attached ? session.board : undefined;
    const position = body ? body.centerOfMass : session.surfer.centerOfMass(this.point);
    const velocity = body ? body.velocity : session.surfer.linearMomentum(this.momentum).divideScalar(session.surfer.mass);
    // The gauge only reads the water: its ~185 surface queries share render nodes, found once each.
    this.wave = this.water.withSurfaceNodeCache(() => gauge.update(this.water, position, velocity, SURF_ZONE_STEP, this.peelAngle));
    this.measureTubeApproach(tubeGuide);
    this.analyze(position, velocity);
  }

  /** A restored sea or a restarted actor cannot retain guidance from the preceding geometry. */
  invalidateTubeApproach(): void {
    this.tubeApproach = undefined;
    this.tubeApproachObservation = undefined;
    this.tubeBodyTime = Number.NaN;
  }

  private measureTubeApproach(enabled: boolean): void {
    const { session, contactQueries, wave } = this;
    if (!enabled || !session || session.phase !== 'standing' || !session.rider.attached || !contactQueries) {
      this.invalidateTubeApproach();
      return;
    }
    const origin = session.board.position;
    const rayX = wave?.valid ? wave.directionX : 0, rayZ = wave?.valid ? wave.directionZ : 1;
    let bodyHeight = 0, halfWidth = 0.3, halfDepth = 0.8;
    const include = (x: number, y: number, z: number, radius: number) => {
      bodyHeight = Math.max(bodyHeight, y + radius - origin.y + 0.05);
      halfWidth = Math.max(halfWidth, Math.abs((x - origin.x) * rayZ - (z - origin.z) * rayX) + radius + 0.03);
      halfDepth = Math.max(halfDepth, Math.abs((x - origin.x) * rayX + (z - origin.z) * rayZ) + radius + 0.03);
    };
    for (let i = 0; i < 7; i += 1) {
      const point = session.renderPoint(i, this.point), drawn = this.tubeBody[i];
      drawn.x = point.x; drawn.y = point.y; drawn.z = point.z; drawn.radius = 0;
      include(point.x, point.y, point.z, 0);
      const part = session.rider.partPosition(i, this.point), sphere = this.tubeBody[i + 7];
      sphere.x = part.x; sphere.y = part.y; sphere.z = part.z;
      sphere.radius = Math.cbrt(3 * session.rider.partVolumes[i] / (4 * Math.PI));
      include(part.x, part.y, part.z, sphere.radius);
    }
    // The board's actual oriented footprint also has to pass the opening.
    for (const side of [-1, 1]) for (const end of [-1, 1]) {
      const corner = session.board.toWorld(this.axis.set(side * session.board.shape.maxWidth / 2, 0,
        end * session.board.shape.length / 2), this.point);
      include(corner.x, origin.y, corner.z, 0);
    }
    const request: TubeApproachRequest = {
      x: origin.x, z: origin.z, seaTime: this.simulation.seaTime, bodyHeight, halfWidth, halfDepth,
      envelopeRayX: rayX, envelopeRayZ: rayZ,
      body: this.tubeBody, preferredFront: this.tubeApproach?.frontId, reach: 16,
    };
    this.tubeBodyTime = request.seaTime;
    this.tubeApproachObservation = createTubeApproachObservation(request);
    this.tubeApproach = contactQueries.approachNear(request, this.tubeApproachObservation);
  }

  /** The step's sample for the ride's analyzer; a finished ride's report is kept and a new ride awaited. */
  private analyze(position: Vector3, velocity: Vector3): void {
    const { session, analyzer, wave } = this;
    if (!session || !analyzer || !wave) return;
    const here = this.water.sampleAt(position.x, position.y, position.z, this.rideSample);
    const left = this.axis.set(1, 0, 0).applyQuaternion(session.board.orientation);
    // The two speed columns the analyzer needs, and they are not the same number: `speed` over the ground, and the
    // board's speed through the water along its heading, `boardVelocity·forward − waterFlow·forward`. The heading is
    // the board's forward projected flat (`RideSession.heading`), so its horizontal unit is (sin, cos).
    const forwardX = Math.sin(session.heading);
    const forwardZ = Math.cos(session.heading);
    const throughWater = (velocity.x - here.flowX) * forwardX + (velocity.z - here.flowZ) * forwardZ;
    analyzer.push({
      t: this.simulation.seaTime, x: position.x, z: position.z, heading: session.heading,
      speed: Math.hypot(velocity.x, velocity.z), throughWater, roll: Math.asin(Math.max(-1, Math.min(1, left.y))),
      load: session.rider.contact.load, phase: session.phase, wave, depth: here.stillDepth, breakingHere: here.breaking,
    });
    const report = analyzer.report();
    if (!report) return;
    this.rides += 1;
    this.rideReport = { ...report, id: this.rides };
    this.analyzer = new RideAnalyzer();
  }

  /** Float the board level in the lineup, nose to the beach, at rest on the surface. */
  private launchBoard(): void {
    const { board, lineup } = this;
    if (!board) return;
    const surface = this.water.surfaceAt(lineup.x, lineup.z);
    board.place(new Vector3(lineup.x, surface + board.shape.centerOfMass.y - 0.01, lineup.z));
  }

  createBuffers(): SurfZoneBuffers {
    const nodes = this.grid.nx * this.grid.nz;
    return {
      surface: new Float32Array(nodes * 2),
      flow: new Float32Array(nodes * 2),
      lip: new Float32Array(PARCEL_CAPACITY * LIP_STRIDE),
      lipCount: 0,
      tubes: new Float32Array(TUBE_CAPACITY * TUBE_STRIDE),
      tubeCount: 0,
      aeration: new Float32Array(nodes * 2),
      bubbles: new Float32Array(PARCEL_CAPACITY * 3),
      bubbleCount: 0,
      spray: new Float32Array((SPRAY_CAPACITY + WHITEWATER_CAPACITY + BOARD_SPRAY_CAPACITY) * SPRAY_STRIDE),
      sprayCount: 0,
      sheets: new Float32Array((BOARD_SHEETS + (this.config.fallBody === 'muscles' ? BODY_SHEETS : 0)) * BOARD_SHEET_STRIDE),
      sheetCount: 0,
      ...(this.groove ? { groove: new Float32Array(grooveFloats(this.config.grooveBank === 'on')), grooveCount: 0 } : {}),
      ...(this.splash ? { splash: new Float32Array(SPLASH_STEPS * SPLASH_STRIDE), splashCount: 0 } : {}),
      board: new Float64Array(8),
      rider: new Float64Array(RIDER_SNAPSHOT.length),
      lipHits: new Float32Array(SOUND_EVENT_CAPACITY * LIP_HIT_STRIDE),
      lipHitCount: 0,
      strokeHits: new Float32Array(SOUND_EVENT_CAPACITY * STROKE_HIT_STRIDE),
      strokeHitCount: 0,
      roar: new Float32Array(ROAR_SECTORS * 3),
      reaction: new Float64Array(REACTION_STRIDE),
      front: new Float32Array(FRONT_CAPACITY * FRONT_STRIDE),
      frontCount: 0,
      roller: new Float32Array(this.simulation.rollerColumns * ROLLER_SLOTS * ROLLER_STRIDE),
      rollerCount: 0,
      rollerLook: new Float32Array(this.simulation.curl ? this.simulation.rollerColumns * ROLLER_SLOTS * BAND_LOOK_STRIDE : 0),
      ...(this.simulation.foamEngine ? { foamSections: new Float32Array(this.simulation.foamSectionCapacity * FOAM_SECTION_STRIDE), foamSectionCount: 0 } : {}),
      curl: new Float32Array(this.simulation.curl ? CURL_CAPACITY * CURL_STRIDE : 0),
      curlCount: 0,
      pocket: new Float32Array(this.simulation.pocket ? POCKET_FLOATS : 0),
      ...(this.simulation.steep ? { steep: new Float32Array(STEEP_FLOATS) } : {}),
      zone: new Float32Array(this.simulation.waveZone ? this.simulation.waveZone.surface.curves.length : 0),
      zoneCount: 0,
      ...(this.simulation.crash?.thrown || this.simulation.poolWave ? {
        thrownPoints: new Float32Array(THROWN_SHEET_CAPACITY.points * THROWN_SHEET_STRIDE), thrownPointCount: 0,
        thrownTriangles: new Uint32Array(THROWN_SHEET_CAPACITY.triangles * 3), thrownTriangleCount: 0,
      } : {}),
    };
  }

  /** The thrown lip's cost as last read: ms a step, and its summed ms and sea time then. */
  private thrownCost = { ms: 0, lastMs: 0, lastSteps: 0 };

  /** The thrown lip's ms a step since the last status (`SurfZoneStatus.thrownLipMs`). */
  private thrownLipCost(): number {
    const thrown = this.simulation.crash?.thrown;
    if (!thrown) return 0;
    const ms = thrown.stepMs + thrown.sheetMs;
    const time = this.simulation.solver.time;
    const c = this.thrownCost;
    const dt = time - c.lastSteps;
    const cost = dt > 0 ? ((ms - c.lastMs) / dt) * SURF_ZONE_STEP : c.ms;
    c.ms = cost;
    c.lastMs = ms;
    c.lastSteps = time;
    return cost;
  }

  fill(buffers: SurfZoneBuffers): void {
    const start = performance.now();
    const { simulation, grid } = this;
    grid.xMin = simulation.windowXMin;
    // Raw heights: the page carves them with the tubes (G9), exactly as the physics does.
    simulation.writeUniformSnapshot(buffers.surface, buffers.flow, buffers.aeration, grid);
    this.snapshotFieldsMs = performance.now() - start;
    buffers.tubeCount = simulation.lip.writeTubes(buffers.tubes, TUBE_CAPACITY);
    buffers.rollerCount = buffers.roller.length > 0 ? simulation.writeRoller(buffers.roller, buffers.rollerLook) : 0;
    if (buffers.foamSections) buffers.foamSectionCount = simulation.writeFoamSections(buffers.foamSections);
    buffers.curlCount = buffers.curl.length > 0 ? simulation.writeCurls(buffers.curl) : 0;
    if (buffers.pocket.length > 0) simulation.writePocket(buffers.pocket);
    if (buffers.steep) simulation.writeSteep(buffers.steep);
    let parcels = 0;
    simulation.lip.forEachActiveParcel((parcel) => {
      if (parcels >= PARCEL_CAPACITY) return;
      const o = parcels * LIP_STRIDE;
      buffers.lip[o] = parcel.x;
      buffers.lip[o + 1] = parcel.y;
      buffers.lip[o + 2] = parcel.z;
      buffers.lip[o + 3] = parcel.column;
      buffers.lip[o + 4] = parcel.index;
      buffers.lip[o + 5] = parcel.launchTime;
      buffers.lip[o + 6] = parcel.age;
      buffers.lip[o + 7] = parcel.volume;
      buffers.lip[o + 8] = parcel.kind;
      parcels += 1;
    });
    buffers.lipCount = parcels;
    const thrown = simulation.poolWave?.curtain ?? simulation.crash?.thrown;
    if (thrown && buffers.thrownPoints && buffers.thrownTriangles) {
      const written = thrown.writeSheet(buffers.thrownPoints, buffers.thrownTriangles);
      buffers.thrownPointCount = written.points;
      buffers.thrownTriangleCount = written.triangles;
    }
    buffers.bubbleCount = Math.min(PARCEL_CAPACITY, this.bubbles.count);
    buffers.bubbles.set(this.bubbles.positions.subarray(0, buffers.bubbleCount * 3));
    buffers.sprayCount = Math.min(buffers.spray.length / SPRAY_STRIDE, this.spray.count);
    buffers.spray.set(this.spray.particles.subarray(0, buffers.sprayCount * SPRAY_STRIDE));
    // The board's sheets as of the last step, to draw as curtains on the page (spray-sheet).
    const drawn = this.curtains && this.sprayEnabled ? Math.min(this.ownSheets, BOARD_SHEETS) : 0;
    if (drawn > 0) packBoardSheets(this.sheetsInUse.slice(0, drawn), buffers.sheets);
    buffers.sheetCount = drawn;
    // `?fallBody=muscles`: then the water a falling body throws up.
    if (this.bodySheets && this.curtains && this.sprayEnabled && this.session) {
      const thrown = bodySplashes(this.session.surfer, this.bodySheets);
      if (thrown > 0) packBoardSheets(this.bodySheets.slice(0, thrown), buffers.sheets.subarray(drawn * BOARD_SHEET_STRIDE));
      buffers.sheetCount = drawn + thrown;
    }
    if (this.groove && buffers.groove) buffers.grooveCount = this.groove.pack(buffers.groove);
    if (this.splash && buffers.splash) buffers.splashCount = this.splash.pack(buffers.splash);
    const { board } = this;
    buffers.board.fill(0);
    if (board) {
      board.position.toArray(buffers.board, 0);
      board.orientation.toArray(buffers.board, 3);
      buffers.board[7] = 1;
    }
    writeRiderSnapshot(this.session, this.cue, buffers.rider, this.point);
    buffers.lipHitCount = this.lipHits.drain(buffers.lipHits);
    this.snapshotKnock = this.knock;
    this.knock = 0;
    buffers.strokeHitCount = this.strokeHits.drain(buffers.strokeHits);
    this.water.drainReaction(buffers.reaction);
    this.measureRoar(buffers.roar);
    // The drawn tubes: as the contact's, only the points whose waves plunge one (`tubeFootMax`).
    buffers.frontCount = simulation.writeTubeRecords(buffers.front);
    // C2 step 3: the library's overturn curves, which the page lofts over the same nodes (`LibraryZone`).
    const zone = simulation.waveZone?.surface;
    if (zone && buffers.zone.length > 0) {
      const count = Math.min(zone.curveCount, Math.floor(buffers.zone.length / CURVE_STRIDE));
      buffers.zone.set(zone.curves.subarray(0, count * CURVE_STRIDE));
      buffers.zoneCount = count;
    } else buffers.zoneCount = 0;
    this.fillMs = performance.now() - start;
  }

  /**
   * The breaking roar by along-shore sector (S1): each cell's breaking strength
   * times its discharge, over its area. Provisional as a measure of loudness: it
   * follows how much water is breaking and how fast it moves.
   */
  private measureRoar(roar: Float32Array): void {
    const { solver } = this.simulation;
    const { nx, nz, dx, dz, qx, qz, xCenters, zCenters } = solver;
    // The whitewater's breaking: at a swept spot it waits for the barrel's touchdown (PR 5).
    const strength = this.simulation.whitewaterStrength;
    roar.fill(0);
    const perSector = nx / ROAR_SECTORS;
    const add = (i: number, ix: number, iz: number, b: number) => {
      const power = b * Math.hypot(qx[i], qz[i]) * dx * dz[iz];
      if (!(power > 0)) return;
      const o = Math.min(ROAR_SECTORS - 1, Math.floor(ix / perSector)) * 3;
      roar[o] += power;
      roar[o + 1] += power * xCenters[ix];
      roar[o + 2] += power * zCenters[iz];
    };
    const { fields } = solver;
    if (fields?.hold(strength, (this.roarCells ??= fields.u32(nx * nz)))) {
      const cells = this.roarCells;
      const count = fields.kernels.positive(strength.byteOffset, nx * nz, cells.byteOffset);
      for (let n = 0; n < count; n += 1) {
        const i = cells[n];
        const iz = Math.floor(i / nx);
        add(i, i - iz * nx, iz, strength[i]);
      }
    } else for (let iz = 0; iz < nz; iz += 1) {
      for (let ix = 0; ix < nx; ix += 1) {
        const i = iz * nx + ix;
        const b = strength[i];
        if (b > 0) add(i, ix, iz, b);
      }
    }
    for (let o = 0; o < roar.length; o += 3) {
      if (roar[o] > 0) {
        roar[o + 1] /= roar[o];
        roar[o + 2] /= roar[o];
      }
    }
  }

  /**
   * Step 3.2v: the limit that let go, taken on the first snapshot after the rider came off the board. The capture
   * state and the contact's two shares are not cleared by the separation — nothing calls `project` once the rider is
   * off — so this reads the fall's own values, and it is cleared when the rider is back on.
   * With `drawnOnce` the steps that write no status note it as well: the speed is that of the fall's own step.
   */
  private noteFall(): void {
    if (!this.session) return;
    const attached = this.session.rider.attached;
    if (this.wasAttached && !attached) {
      const limits = this.session.rider.balanceLimits;
      this.broke = {
        limit: limits.limit,
        across: limits.across,
        speed: Math.hypot(this.session.board.velocity.x, this.session.board.velocity.z),
        steer: this.lastSteer,
      };
    } else if (attached && !this.wasAttached) {
      this.broke = undefined;
    }
    this.wasAttached = attached;
  }

  status(): SurfZoneStatus {
    const start = performance.now();
    const { simulation } = this;
    this.noteFall();
    // The readout's peak (the Canyon's beach peaks): the one nearest the rider, else the take-off's.
    const near = this.session ? this.session.board.centerOfMass.x : this.focus.x;
    const peaks = simulation.readoutPeaks();
    const status: SurfZoneStatus = {
      seaTime: simulation.seaTime,
      timeToSet: simulation.timeToSet,
      stepMs: simulation.lastStepMs + this.boardMs,
      compute: simulation.device ? 'gpu' : 'cpu',
      ...(simulation.device || !this.deviceNote ? {} : { deviceNote: this.deviceNote }),
      cells: simulation.solver.nx * simulation.solver.nz,
      breakPoint: { ...this.focus },
      breakDepth: this.breakDepth,
      breaker: simulation.breakerNear(near) ?? { ...this.breaker },
      breakingFraction: simulation.breakingFraction(),
      surf: simulation.surf.reading(simulation.solver.time),
      peel: simulation.peelEstimate(near),
      ...(peaks ? { peaks } : {}),
      lipLaunches: simulation.lipLaunches,
      lipVolume: simulation.lipVolume,
      ...(simulation.crash?.thrown ? { thrownLipMs: this.thrownLipCost() } : {}),
      lipJets: simulation.lipJets,
      lipRollers: simulation.lipRollers,
      lipAirborne: simulation.lip.airborneVolume(),
      spray: this.spray.count,
      onsetScale: simulation.breaking.onsetScale,
      board: this.board && !this.session ? { speed: this.board.velocity.length(), resets: this.boardResets } : undefined,
      ride: this.session ? {
        phase: this.session.phase,
        speed: Math.hypot(this.session.board.velocity.x, this.session.board.velocity.z),
        boardSpeed: this.session.board.velocity.length(),
        cue: this.playerCue,
        popUp: { ...this.session.rider.popUpReport },
        separation: this.session.separation,
        ...(this.config.flows === 'three' ? { look: this.session.rider.attached ? this.session.rider.flowLook : 0 } : {}),
        touch: [this.session.rider.handTouch(0), this.session.rider.handTouch(1)],
        ...(this.config.turnForce ? { turnBack: this.session.rider.attached && this.session.rider.turnForce?.back === true } : {}),
        ...(this.config.pressure && this.session.rider.attached ? { press: pressOf(this.session.rider.contact) } : {}),
        ...(this.config.frontPump ? { pumpSwing: frontPumpSwingNow(this.session.rider) } : {}),
        ...(this.session.rider.attached ? { phaseBegan: simulation.seaTime - this.session.rider.inPhase } : {}),
        stroke: this.session.rider.paddleStroke,
        ...(this.config.lying ? { ownRise: this.session.rider.ownRiseAt(simulation.seaTime) } : {}),
        ...(this.seesWhite && this.session.phase === 'prone' ? { white: this.whiteWater(this.session) } : {}),
        resets: this.rideResets,
        wave: { ...(this.wave ?? this.gauge!.update(this.water, this.session.board.centerOfMass, this.session.board.velocity, 0, this.peelAngle)) },
        live: this.analyzer?.latest && { ...this.analyzer.latest },
        report: this.rideReport && { ...this.rideReport, maneuvers: this.rideReport.maneuvers.map((maneuver) => ({ ...maneuver })) },
        balance: this.session.phase === 'fallen' ? 0 : this.session.rider.balanceReserve,
        balanceLimit: this.session.rider.balanceLimits,
        ...(this.broke ? { broke: { ...this.broke } } : {}),
        bank: this.session.rider.attached ? this.session.rider.bank.angle : 0,
        ...(this.tubeApproach?.seaTime === simulation.seaTime ? { tubeApproach: {
          ...this.tubeApproach, mouth: { ...this.tubeApproach.mouth }, inside: { ...this.tubeApproach.inside },
        } } : {}),
        ...(this.tubeApproachObservation?.seaTime === simulation.seaTime ? {
          tubeApproachObservation: cloneTubeApproachObservation(this.tubeApproachObservation),
        } : {}),
        ...(this.tubeBodyTime === simulation.seaTime ? { tubeBody: {
          seaTime: this.tubeBodyTime, renderPoints: this.tubeBody.slice(0, 7).map(p => ({ ...p })),
          partSpheres: this.tubeBody.slice(7).map(p => ({ ...p })),
        } } : {}),
        leash: { snapped: this.session.leash.snapped, tension: this.session.leash.tension, distance: this.session.leash.distance, reeling: this.session.leash.reeling },
        duck: this.session.duckPress,
        boardInReach: this.session.surfer.active && this.session.recovery.state === 'free' && this.session.recovery.inReach(this.session.board),
        knock: this.snapshotKnock,
        breath: this.session.breath.level,
        rescues: this.rescues,
        sprint: {
          reserve: this.session.reserve.level, spent: this.session.reserve.spent,
          paddling: this.session.rider.attached && this.session.rider.phase === 'prone' && this.session.rider.paddle,
          sprinting: this.session.rider.sprintPaddling,
        },
        edgeHolds: this.edgeHolds,
      } : undefined,
    };
    const summary = performance.now() - start;
    const device = simulation.device?.diagnostics;
    const transfer = simulation.device?.transfer;
    status.pipelineMs = {
      ...simulation.stepCosts, board: this.boardMs, contact: this.contactMs,
      bubbles: this.bubbleMs, spray: this.sprayMs, sounds: this.soundMs, step: this.pipelineStepMs,
      // The three fields now share one pass; retain the old diagnostic keys at zero for existing consumers.
      surface: 0, snapshotAeration: 0, flow: 0, snapshotFields: this.snapshotFieldsMs, snapshot: this.fillMs, summary,
      batch: this.batchMs, batchSteps: this.batchSteps,
      total: (this.batchMs + this.fillMs + summary) / Math.max(1, this.batchSteps),
      deviceSubsteps: device?.substeps ?? 0, devicePack: device?.pack ?? 0, deviceCfl: device?.cfl ?? 0,
      deviceEncode: device?.encode ?? 0, deviceMap: device?.map ?? 0, deviceUnpack: device?.unpack ?? 0,
      deviceUploadBytes: transfer?.uploadBytes ?? 0, deviceReadbackBytes: transfer?.readbackBytes ?? 0,
      deviceMaps: transfer?.maps ?? 0, deviceSubmits: transfer?.submits ?? 0,
      ...this.deviceWindowCounts(),
    };
    return status;
  }
}
