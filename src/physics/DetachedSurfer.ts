import { Matrix3, Quaternion, Vector3 } from 'three';
import type { BedMaterial } from '../wave/Bathymetry';
import type { FallMuscles } from './fallMuscles';
import { REEF_FRICTION } from './BoardBody';

/** World-space sample at one body point. The water implementation owns the interpolation. */
export interface BodyWaterSample {
  surfaceY: number;
  bedY: number;
  flow: Vector3;
  wet: boolean;
  outsideDomain: boolean;
  breaking: number;
  /** The share of the water that is air (broken water's plume), 0–1; absent is clear water. */
  voidFraction?: number;
  /** Horizontal depth profile is reconstructed from solver-averaged momentum. */
  flowModel?: 'reconstructed' | 'dry' | 'outside';
  /** The seabed's unit normal and what it is made of (the Teahupo'o Reef, Part C); absent: up, and sand. */
  bedNormal?: Vector3;
  bedMaterial?: BedMaterial;
}

export interface BodyWaterField {
  sampleAt(position: Readonly<Vector3>, out: BodyWaterSample): void;
}

export interface AttachedRiderState {
  /** Rider center of mass in world coordinates. */
  center: Readonly<Vector3>;
  orientation: Readonly<Quaternion>;
  velocity: Readonly<Vector3>;
  angularVelocity: Readonly<Vector3>;
  /**
   * The rider's own body at the separation: its seven part centres in the world, x y z per part in the fall body's node
   * order (`RIDER_PARTS`). Absent, the fall body starts in its own shape about the centre of mass, turned by `orientation`.
   */
  parts?: ArrayLike<number>;
  /** How each of the `parts` moves, world, m/s: absent, they move as one body. */
  rates?: ArrayLike<number>;
  /** The `rates` are the speeds of a body of its own that lay or was getting up (`lying: 'body'`): the parts go on at them as they are, and one that lies in the board comes out of it gently. */
  ownRates?: boolean;
}

export interface SwimInput {
  stroke: boolean;
  steer: number;
  /** The Duck-dive action held in the water: take a breath and dive, 0 to 1. */
  dive?: number;
  /**
   * Only up to the air (`RideSessionOptions.fallUp`): 'ahead' swims up and forward; 'here', the hands on the board, treads water beside it (TREAD). They work
   * as hard as they can while the head is under, less and less as it comes out, and rest once it is clear (HEAD_CLEAR).
   */
  up?: 'ahead' | 'here';
}

/** Sum of external forces applied during the latest body step, in newtons. */
export interface BodyForceLedger {
  readonly gravity: Vector3;
  readonly buoyancy: Vector3;
  readonly drag: Vector3;
  readonly swim: Vector3;
}

/** External contact impulses delivered to the body since its latest step. */
export interface BodyContactLedger {
  readonly board: Vector3;
  readonly lip: Vector3;
}

/** Contact-only board seam. The later physical board owns its water forces. */
export interface BoardContactBody {
  readonly position: Vector3;
  readonly orientation: Quaternion;
  readonly halfExtents: Readonly<Vector3>;
  readonly inverseMass: number;
  /** World frame, rad/s. */
  readonly angularVelocity: Readonly<Vector3>;
  velocityAt(worldPoint: Readonly<Vector3>, out: Vector3): Vector3;
  inverseEffectiveMass(worldPoint: Readonly<Vector3>, normal: Readonly<Vector3>): number;
  applyImpulse(impulse: Readonly<Vector3>, worldPoint: Readonly<Vector3>): void;
}

/** One coarse airborne water parcel. Its full momentum persists to landing. */
export interface LipContactParcel {
  readonly id: number;
  readonly previousPosition: Readonly<Vector3>;
  readonly position: Readonly<Vector3>;
  readonly velocity: Vector3;
  readonly volume: number;
  readonly radius: number;
  /**
   * The mass one strike engages, kg, where the source knows it (the thrown lip's sheet: the water the body part
   * intercepts, ρ × thickness × area; docs/research/thrown-lip); absent, `LIP_CONTACT.fraction` of the parcel's.
   */
  readonly struckMass?: number;
}

/**
 * The airborne lip, offering what of it lies within `reach` of `center` for
 * swept contact: the sheet at its closest point there (plan P7), or a lone
 * parcel. A velocity the visitor changes goes back to the lip's water.
 */
export interface LipParcelSource {
  forEachContactNear(center: Vector3, reach: number, visit: (parcel: LipContactParcel) => void): void;
}

/** How far beyond a body part the lip is queried, m: the sheet's thickness and a step's travel of either. */
export const LIP_QUERY_MARGIN = 0.5;

export type BodyPart = 'pelvis' | 'torso' | 'head' | 'leftArm' | 'rightArm' | 'leftLeg' | 'rightLeg';

/** Read-only pose seam for the procedural surfer and recovery camera. */
export interface DetachedRiderPose {
  readonly heading: number;
  getPartPosition(part: BodyPart, out: Vector3): Vector3;
}

export interface BodyNode {
  readonly part: BodyPart;
  readonly mass: number;
  readonly radius: number;
  readonly volume: number;
  readonly position: Vector3;
  readonly velocity: Vector3;
  submersion: number;
  grounded: boolean;
}

type NodeSpec = { part: BodyPart; mass: number; local: Vector3 };

// A compact center-of-mass model, deliberately separate from the rendered limb geometry.
// Proportions sum to the provisional 73 kg reference; total mass is configurable.
const SPECS: readonly NodeSpec[] = [
  { part: 'pelvis', mass: 20, local: new Vector3(0, 0, 0) },
  { part: 'torso', mass: 23, local: new Vector3(0, 0.35, 0) },
  { part: 'head', mass: 5, local: new Vector3(0, 0.74, 0) },
  { part: 'leftArm', mass: 5, local: new Vector3(-0.36, 0.32, 0.04) },
  { part: 'rightArm', mass: 5, local: new Vector3(0.36, 0.32, 0.04) },
  { part: 'leftLeg', mass: 7.5, local: new Vector3(-0.15, -0.48, 0) },
  { part: 'rightLeg', mass: 7.5, local: new Vector3(0.15, -0.48, 0) },
];

const LINKS: readonly (readonly [number, number])[] = [
  [0, 1], [1, 2], [1, 3], [1, 4], [0, 5], [0, 6],
];

const PART_INDEX: Readonly<Record<BodyPart, number>> = {
  pelvis: 0, torso: 1, head: 2,
  leftArm: 3, rightArm: 4, leftLeg: 5, rightLeg: 6,
};

const GRAVITY = 9.81;
const WATER_DENSITY = 1000;
const AIR_DENSITY = 1.2;
const DRAG_COEFFICIENT = 0.9;
const DEFAULT_BODY_DENSITY = 950;
// Provisional contact parameters for the standalone kernel, not measured surf data.
const BOARD_RESTITUTION = 0.05;
const BOARD_FRICTION = 0.4;
const LIP_CONTACT_FRACTION = 0.05;
const MAX_LIP_BODY_DELTA_SPEED = 8;
/**
 * Diving (the wipeout spec): the arms pull and the legs kick down and forward at
 * DIVE_PITCH below level, with the stroke's thrust per limb scaled by the dive
 * input. A body of density 950 floats with about 40 N to spare fully under, so
 * the ~150 N downward share takes it under; let go, it floats back up.
 * Underwater (the head fully wet), a stroke swims up and forward at
 * SURFACE_PITCH instead of along the surface. Provisional.
 */
const DIVE_PITCH = Math.PI / 4;
const SURFACE_PITCH = Math.PI / 3;
/** The arms' and the legs' thrust per limb at full effort, N (the stroke's). */
const ARM_THRUST = 75;
const LEG_THRUST = 30;
/** Swimming up to the air (`SwimInput.up`) begins at this much control: with less, in the white water, the button does nothing and costs no breath. */
const RISING_GAIN = 0.1;
/** The head's centre this far over the water, m, and swimming up is over: the chin is out (provisional). */
const HEAD_CLEAR = 0.15;
/**
 * Beside the board, the hands on it, the legs alone tread the body up: this push of the water, N (provisional, a strong kick's). It lifts at the head: the body has no muscles
 * here that would hold head and trunk upright over legs that push, and hung from the head it is upright by itself.
 */
const TREAD = 100;
/**
 * A crawl's arm cycle, s: 0.38 cycles a second at 1.0 m/s (Kjendlie et al. 2004, as the drawn crawl's `crawlRate`). A
 * swimmer breathes at least once a cycle; its head under longer than that, it swims up for air (swim-back, 2026-10-29).
 */
const CRAWL_CYCLE = 1 / 0.38;
/** With muscles a swimmer lies stretched out and slips through the water: this much of the stroke's thrust gives the pace of the rounder body without (1.0 m/s, the crawl's). */
const CRAWL_PUSH = 0.6;
/** With muscles, a swimmer turning face down: a hand's push of the water, N, whole this far from it, rad, and less by `damp` of it for each rad/s it turns already (provisional). */
const FACE_DOWN = { push: 60, within: 0.5, damp: 0.3 } as const;
/** A face in the water swimming the crawl: the head's centre within CRAWL_FACE of its radii under the surface (provisional). */
const CRAWL_FACE = 2;

/**
 * A lip strike, for every body it can hit: the water density a parcel's mass is
 * taken at, the share of a coarse parcel's mass one strike engages, and the most
 * one strike may change a body's speed, m/s (provisional contact parameters).
 */
export const LIP_CONTACT = { density: WATER_DENSITY, fraction: LIP_CONTACT_FRACTION, maxDeltaSpeed: MAX_LIP_BODY_DELTA_SPEED } as const;

function clamp(value: number, low: number, high: number): number {
  return Math.min(high, Math.max(low, value));
}

/** Fraction of a sphere beneath a horizontal free surface. */
function submergedFraction(surfaceAboveCenter: number, radius: number): number {
  if (surfaceAboveCenter <= -radius) return 0;
  if (surfaceAboveCenter >= radius) return 1;
  const depthFromBottom = surfaceAboveCenter + radius;
  return depthFromBottom * depthFromBottom * (3 * radius - depthFromBottom)
    / (4 * radius * radius * radius);
}

type SweepHit = { fraction: number; normal: Vector3 };

/** Segment against a box expanded by a sphere radius, in board-local coordinates. */
function sweepExpandedBox(start: Vector3, end: Vector3, half: Vector3): SweepHit | undefined {
  let enter = 0;
  let exit = 1;
  let normalAxis = -1;
  let normalSign = 0;
  for (let axis = 0; axis < 3; axis += 1) {
    const origin = start.getComponent(axis);
    const movement = end.getComponent(axis) - origin;
    const extent = half.getComponent(axis);
    if (Math.abs(movement) < 1e-12) {
      if (origin < -extent || origin > extent) return undefined;
      continue;
    }
    const first = (-extent - origin) / movement;
    const second = (extent - origin) / movement;
    const near = Math.min(first, second);
    const far = Math.max(first, second);
    if (near > enter) {
      enter = near;
      normalAxis = axis;
      normalSign = movement > 0 ? -1 : 1;
    }
    exit = Math.min(exit, far);
    if (enter > exit) return undefined;
  }
  if (normalAxis < 0 || enter > 1 || exit < 0) return undefined;
  return { fraction: enter, normal: new Vector3().setComponent(normalAxis, normalSign) };
}

const totalMass = SPECS.reduce((sum, spec) => sum + spec.mass, 0);
const localCenter = SPECS.reduce(
  (center, spec) => center.addScaledVector(spec.local, spec.mass / totalMass),
  new Vector3(),
);
const localOffsets = SPECS.map((spec) => spec.local.clone().sub(localCenter));
const links = LINKS.map(([a, b]) => ({
  a, b, length: localOffsets[a].distanceTo(localOffsets[b]),
}));
/** The link between nodes `a` and `b`, by its index in LINKS. */
const linkIndex = (a: number, b: number): number => LINKS.findIndex(([p, q]) => (p === a && q === b) || (p === b && q === a));
/** Each joint's angle bounds, with the links on either side of it (their lengths set the bounds' distances). */
const angleLimits = [
  { a: 0, joint: 1, b: 2, minDegrees: 125, maxDegrees: 180 },
  { a: 0, joint: 1, b: 3, minDegrees: 35, maxDegrees: 160 },
  { a: 0, joint: 1, b: 4, minDegrees: 35, maxDegrees: 160 },
  { a: 1, joint: 0, b: 5, minDegrees: 75, maxDegrees: 180 },
  { a: 1, joint: 0, b: 6, minDegrees: 75, maxDegrees: 180 },
].map(({ a, joint, b, minDegrees, maxDegrees }) => ({
  a, b, first: linkIndex(a, joint), second: linkIndex(joint, b),
  minCos: Math.cos(minDegrees * Math.PI / 180), maxCos: Math.cos(maxDegrees * Math.PI / 180),
}));

/** The distance between the ends of two links `first` and `second` long meeting at an angle whose cosine is `cos`. */
function distanceAt(first: number, second: number, cos: number): number {
  return Math.sqrt(Math.max(0, first * first + second * second - 2 * first * second * cos));
}

/**
 * Started from the rider's own body (the phase 5 physics plan, item 2.10), the links' lengths are the posture's, a few
 * centimetres from the fall body's own (0.27–0.45 m pelvis to torso against its 0.35): they close to its own over
 * SHAPE_TIME, s, on a minimum-jerk path, as do any joint bounds the posture lay outside, so the body keeps its shape and
 * its momentum (the joints' corrections are axial and mass-weighted) and moves no faster than its own motion carries it.
 */
const SHAPE_TIME = 0.25;
/** `lying: 'body'`: a part that lies in the board's box (the lower legs, over the tail) comes out of it at this speed, m/s, instead of being placed outside. */
const PUSHED_OUT = 0.5;

/**
 * With muscles (`?fallBody=muscles`): a limb's point is as far from its root as the joint between is bent, within these, m; the muscles bend it. The trunk and the neck
 * come to the body's own lengths over `trunk`, s.
 */
const LIMB_SPAN = { arm: [0.14, 0.5], leg: [0.2, 0.52] } as const;
const TRUNK_TIME = 0.8;
/** `DetachedSurfer.struck`'s numbers a part. */
export const STRUCK_STRIDE = 8;
/**
 * With muscles, what each part offers the water, m² (its area times its drag coefficient): flowing square to its length, and along it. A body side on 0.70 in all (its sphere for each
 * part, as without: 0.36, and the same from every side), sliding lengthwise 0.19. From a body's own measures (an adult's trunk 0.35 by 0.7 m, a leg 0.85 by 0.14, an arm 0.6 by 0.09) at 1.1; provisional.
 */
export const LIMB_WATER = { across: [0.115, 0.165, 0.04, 0.06, 0.06, 0.13, 0.13], along: [0.04, 0.04, 0.035, 0.012, 0.012, 0.025, 0.025] } as const;
/** With muscles, each part's share of the body's volume over its share of the mass: a chest full of air lifts, the legs sink; the whole body floats as it does without. */
const LUNGS = (() => {
  const own = [0.985, 0, 0.88, 0.9, 0.9, 0.88, 0.88], mass = SPECS.map((spec) => spec.mass), total = mass.reduce((a, b) => a + b, 0);
  own[1] = (total - own.reduce((sum, share, i) => sum + share * mass[i], 0)) / mass[1];
  return own;
})();

/**
 * Solver-independent post-wipeout body. Seven buoyant mass points and distance
 * joints provide a deterministic first integration slice. Broad neck,
 * shoulder and hip angle bounds keep the point skeleton coherent; lip contact
 * and board grabbing belong to later P4 gates.
 */
export class DetachedSurfer implements DetachedRiderPose {
  readonly nodes: readonly BodyNode[];
  active = false;
  controlGain = 0;
  angularSpeed = 0;
  heading = 0;
  outsideDomain = false;
  /** Diving this step: the dive held, with control. */
  diving = false;
  /** The fallen body's muscles (`?fallBody=muscles`): its limbs bend and pull, each part starts at its own speed and meets the water with its own size. Absent: as it ships. */
  muscles?: FallMuscles;
  /** With muscles: per part, while it goes through the surface, the water's push on it, N, its speed against the water, m/s (x, y, z), the surface's height, m, and the water's own speed, m/s (x, y, z); else a push of 0. */
  readonly struck = new Float64Array(SPECS.length * STRUCK_STRIDE);
  /** With muscles: the water's own speed about the body, the mean over its wet parts, m/s. */
  readonly waterAround = new Vector3();
  private since = 0;
  /** Swimming up to the air this step (`SwimInput.up`), with control. */
  rising = false;
  /** Rising with the hands on the board: the legs alone tread (TREAD), the arms make no stroke. */
  treading = false;
  /**
   * Swimming at the surface with the face in the water (swim-back, 2026-10-29): a stroke swims up toward the light only
   * with the chest under too (held down), not whenever the head is: a crawl's head is in the water much of each stroke,
   * and pitched 60° up, the stroke gave half its push forward (0.70 m/s through a chop, 0.80 now). Up still with the
   * head well under (its centre deeper than CRAWL_FACE radii: plunged, not a face in the water), or under for longer
   * than a crawl's arm cycle (CRAWL_CYCLE: a breath is due). False (`swim: 'old'`): up whenever the head is under.
   */
  crawlAtSurface = true;
  /** How long the head has been under without a break, s, and how deep its centre is, m. */
  private headUnder = 0;
  private headDepth = 0;
  /** The head is fully under water. */
  underwater = false;
  readonly lastForces: BodyForceLedger = {
    gravity: new Vector3(), buoyancy: new Vector3(), drag: new Vector3(), swim: new Vector3(),
  };
  readonly lastContacts: BodyContactLedger = { board: new Vector3(), lip: new Vector3() };
  private swimEligible = false;
  private contactPending = false;
  private lipContactPending = false;
  private readonly contactedLipIds = new Set<number>();
  private readonly previous: Vector3[];
  private readonly bedY: number[];
  /** Each node's bed normal and whether it is reef (the Teahupo'o Reef, Part C). */
  private readonly bedNormal: Vector3[];
  private readonly onReef: boolean[];
  private readonly slideScratch = new Vector3();
  private readonly sample: BodyWaterSample = {
    surfaceY: 0, bedY: 0, flow: new Vector3(), wet: false, outsideDomain: false, breaking: 0,
  };
  private readonly forces: Vector3[];
  private readonly relative = new Vector3();
  private readonly strokeDirection = new Vector3();
  private readonly linkDelta = new Vector3();
  private readonly boardInverse = new Quaternion();
  private readonly boardLocalStart = new Vector3();
  private readonly boardLocalEnd = new Vector3();
  private readonly boardLocalContact = new Vector3();
  private readonly boardLocalNormal = new Vector3();
  private readonly boardWorldNormal = new Vector3();
  private readonly boardWorldContact = new Vector3();
  private readonly boardPointVelocity = new Vector3();
  private readonly boardRelativeVelocity = new Vector3();
  private readonly boardImpulse = new Vector3();
  private readonly boardTangent = new Vector3();
  private readonly expandedHalf = new Vector3();
  private readonly lipStart = new Vector3();
  private readonly lipEnd = new Vector3();
  private readonly lipTravel = new Vector3();
  private readonly lipClosest = new Vector3();
  private readonly lipRelativeVelocity = new Vector3();
  private readonly lipImpulse = new Vector3();
  private readonly controlCenter = new Vector3();
  private readonly controlLever = new Vector3();
  private readonly controlSpin = new Vector3();
  private readonly controlTorque = new Vector3();
  private readonly controlInertia = new Matrix3();
  /** The links' lengths and the joint bounds' slack at the start (from the rider's body), and how long since, s. */
  private readonly startLength = new Float64Array(LINKS.length);
  private readonly linkLength = new Float64Array(LINKS.length);
  private readonly lowSlack = new Float64Array(angleLimits.length);
  private readonly highSlack = new Float64Array(angleLimits.length);
  private shapeAge = Infinity;
  /** How far the board may push a part that is still `inBoard` out of itself in one step, m (`PUSHED_OUT`). */
  private pushedOut = 0;
  /**
   * The parts of a body that came with its parts' speeds (`lying: 'body'`) that have been in the board since then: pushed out softly. From the first step a part is out,
   * the board is as firm for it as for any other: left soft, the deck shook a surfer who dives on it (its pitch changed by 3.4 rad/s a picture, 0.7 with the firm deck).
   */
  private readonly inBoard = new Uint8Array(SPECS.length);

  constructor(readonly bodyDensity = DEFAULT_BODY_DENSITY, readonly mass = totalMass) {
    if (!Number.isFinite(bodyDensity) || bodyDensity <= 0) throw new RangeError('body density must be finite and positive');
    if (!Number.isFinite(mass) || mass <= 0) throw new RangeError('body mass must be finite and positive');
    this.nodes = SPECS.map((spec) => {
      const nodeMass = spec.mass * mass / totalMass;
      const volume = nodeMass / bodyDensity;
      return {
        part: spec.part,
        mass: nodeMass,
        volume,
        radius: Math.cbrt(3 * volume / (4 * Math.PI)),
        position: new Vector3(),
        velocity: new Vector3(),
        submersion: 0,
        grounded: false,
      };
    });
    this.previous = this.nodes.map(() => new Vector3());
    this.bedY = this.nodes.map(() => -Infinity);
    this.bedNormal = this.nodes.map(() => new Vector3(0, 1, 0));
    this.onReef = this.nodes.map(() => false);
    this.forces = this.nodes.map(() => new Vector3());
  }

  /**
   * Start the fall from the rider: at its centre of mass with its velocity and spin, each node moving with the body
   * (v + ω × r). Given the rider's parts, each node starts at its part, the body's shape eased to its own over
   * SHAPE_TIME (the phase 5 physics plan, item 2.10: from a default T-shape the arms snapped out from the rails);
   * otherwise in its own shape, turned by the rider's frame.
   */
  start(attached: AttachedRiderState): void {
    const offset = new Vector3();
    const spin = new Vector3();
    const parts = attached.parts;
    // The parts' centre of mass, so the nodes start about the rider's own: the legs' fold moves the parts a little.
    const partsCenter = new Vector3();
    if (parts) {
      for (let index = 0; index < this.nodes.length; index += 1) {
        partsCenter.x += parts[index * 3] * this.nodes[index].mass / this.mass;
        partsCenter.y += parts[index * 3 + 1] * this.nodes[index].mass / this.mass;
        partsCenter.z += parts[index * 3 + 2] * this.nodes[index].mass / this.mass;
      }
    }
    for (let index = 0; index < this.nodes.length; index += 1) {
      const node = this.nodes[index];
      if (parts) offset.set(parts[index * 3], parts[index * 3 + 1], parts[index * 3 + 2]).sub(partsCenter);
      else offset.copy(localOffsets[index]).applyQuaternion(attached.orientation);
      node.position.copy(attached.center).add(offset);
      spin.crossVectors(attached.angularVelocity, offset);
      node.velocity.copy(attached.velocity).add(spin);
      if (parts && attached.rates && attached.ownRates) node.velocity.fromArray(attached.rates, index * 3);
      node.submersion = 0;
      node.grounded = false;
    }
    if (parts && this.muscles && attached.rates && !attached.ownRates) this.ownRates(attached.rates);
    this.startShape(parts !== undefined);
    this.inBoard.fill(attached.ownRates === true ? 1 : 0);
    this.since = 0;
    this.waterAround.set(0, 0, 0);
    this.struck.fill(0);
    this.muscles?.start(this.nodes);
    const forward = new Vector3(0, 0, 1).applyQuaternion(attached.orientation);
    this.heading = Math.atan2(forward.x, forward.z);
    this.active = true;
    this.controlGain = 0;
    this.diving = false;
    this.rising = false;
    this.underwater = false;
    this.headUnder = 0;
    this.angularSpeed = attached.angularVelocity.length();
    this.outsideDomain = false;
    this.swimEligible = false;
    this.contactPending = false;
    this.lipContactPending = false;
    this.contactedLipIds.clear();
    for (const force of Object.values(this.lastForces)) force.set(0, 0, 0);
    this.lastContacts.board.set(0, 0, 0);
    this.lastContacts.lip.set(0, 0, 0);
  }

  /** Each part goes on at its own speed; the whole keeps the momentum it was given. */
  private ownRates(rates: ArrayLike<number>): void {
    const extra = this.relative.set(0, 0, 0);
    this.nodes.forEach((node, i) => {
      extra.x += ((rates[i * 3] - node.velocity.x) * node.mass) / this.mass;
      extra.y += ((rates[i * 3 + 1] - node.velocity.y) * node.mass) / this.mass;
      extra.z += ((rates[i * 3 + 2] - node.velocity.z) * node.mass) / this.mass;
    });
    this.nodes.forEach((node, i) => node.velocity.fromArray(rates, i * 3).sub(extra));
  }

  /** The way a part's limb lies, unit: the trunk's along the spine, the head's along the neck, a limb's from its root. */
  private lengthOf(index: number, out: Vector3): Vector3 {
    const from = index < 2 ? 0 : index < 5 ? 1 : 0, to = index < 2 ? 1 : index;
    out.subVectors(this.nodes[to].position, this.nodes[from].position);
    return out.lengthSq() > 1e-10 ? out.normalize() : out.set(0, 1, 0);
  }

  centerOfMass(out = new Vector3()): Vector3 {
    out.set(0, 0, 0);
    for (const node of this.nodes) out.addScaledVector(node.position, node.mass / this.mass);
    return out;
  }

  getPartPosition(part: BodyPart, out: Vector3): Vector3 {
    return out.copy(this.nodes[PART_INDEX[part]].position);
  }

  linearMomentum(out = new Vector3()): Vector3 {
    out.set(0, 0, 0);
    for (const node of this.nodes) out.addScaledVector(node.velocity, node.mass);
    return out;
  }

  /** The body's angular velocity as a whole, rad/s: its angular momentum about its centre of mass through its inertia there. */
  spin(out = new Vector3()): Vector3 {
    const center = this.centerOfMass(new Vector3());
    const lever = new Vector3();
    let xx = 0; let yy = 0; let zz = 0;
    let xy = 0; let xz = 0; let yz = 0;
    out.set(0, 0, 0);
    for (const node of this.nodes) {
      lever.subVectors(node.position, center);
      out.add(new Vector3().crossVectors(lever, node.velocity).multiplyScalar(node.mass));
      const { x, y, z } = lever;
      xx += node.mass * (y * y + z * z);
      yy += node.mass * (x * x + z * z);
      zz += node.mass * (x * x + y * y);
      xy -= node.mass * x * y;
      xz -= node.mass * x * z;
      yz -= node.mass * y * z;
    }
    const inertia = new Matrix3().set(xx, xy, xz, xy, yy, yz, xz, yz, zz);
    if (Math.abs(inertia.determinant()) < 1e-9) return out.set(0, 0, 0);
    return out.applyMatrix3(inertia.invert());
  }

  angularMomentum(out = new Vector3()): Vector3 {
    out.set(0, 0, 0);
    const center = this.centerOfMass();
    const radius = new Vector3();
    const momentum = new Vector3();
    for (const node of this.nodes) {
      radius.subVectors(node.position, center);
      momentum.copy(node.velocity).multiplyScalar(node.mass);
      out.add(radius.cross(momentum));
    }
    return out;
  }

  /** The links' lengths and the joints' slack at the start: the nodes' own (from the rider's body) or the fall body's. */
  private startShape(fromRider: boolean): void {
    for (let k = 0; k < links.length; k += 1) {
      this.startLength[k] = fromRider ? this.nodes[links[k].a].position.distanceTo(this.nodes[links[k].b].position) : links[k].length;
      this.linkLength[k] = this.startLength[k];
    }
    for (let k = 0; k < angleLimits.length; k += 1) {
      const limit = angleLimits[k];
      const first = this.linkLength[limit.first];
      const second = this.linkLength[limit.second];
      const distance = this.nodes[limit.a].position.distanceTo(this.nodes[limit.b].position);
      this.lowSlack[k] = fromRider ? Math.max(0, distanceAt(first, second, limit.minCos) - distance) : 0;
      this.highSlack[k] = fromRider ? Math.max(0, distance - distanceAt(first, second, limit.maxCos)) : 0;
    }
    this.shapeAge = fromRider ? 0 : Infinity;
  }

  /** The links' lengths this step: from the rider's posture to the fall body's own over SHAPE_TIME. */
  private easeShape(dt: number): number {
    const time = this.muscles ? TRUNK_TIME : SHAPE_TIME;
    if (!(this.shapeAge < time)) return 1;
    this.shapeAge += dt;
    const s = Math.min(1, this.shapeAge / time);
    const eased = s * s * s * (10 - 15 * s + 6 * s * s);
    for (let k = 0; k < links.length; k += 1) this.linkLength[k] = this.startLength[k] + (links[k].length - this.startLength[k]) * eased;
    return eased;
  }

  private lengthNow(link: number): number {
    return this.nodes[links[link].a].position.distanceTo(this.nodes[links[link].b].position);
  }

  private solveDistance(aIndex: number, bIndex: number, minimum: number, maximum: number): void {
    const a = this.nodes[aIndex];
    const b = this.nodes[bIndex];
    const delta = this.linkDelta.subVectors(b.position, a.position);
    const distance = delta.length();
    if (distance < 1e-9) return;
    const target = clamp(distance, minimum, maximum);
    const error = (distance - target) / distance;
    const inverseA = 1 / a.mass;
    const inverseB = 1 / b.mass;
    a.position.addScaledVector(delta, error * inverseA / (inverseA + inverseB));
    b.position.addScaledVector(delta, -error * inverseB / (inverseA + inverseB));
  }

  /**
   * Contact against a board pose held fixed over the just-completed body step.
   * Uses a swept point against an expanded box for fast impacts, then transfers
   * equal and opposite normal impulse. P4 must also sweep the moving board pose.
   */
  resolveBoardContact(board: BoardContactBody): number {
    if (!this.active || !this.contactPending) return 0;
    this.contactPending = false;
    this.boardInverse.copy(board.orientation).invert();
    let contacts = 0;
    for (let index = 0; index < this.nodes.length; index += 1) {
      const node = this.nodes[index];
      const start = this.boardLocalStart.copy(this.previous[index]).sub(board.position)
        .applyQuaternion(this.boardInverse);
      const end = this.boardLocalEnd.copy(node.position).sub(board.position)
        .applyQuaternion(this.boardInverse);
      const half = board.halfExtents;
      const closest = this.boardLocalContact.set(
        clamp(end.x, -half.x, half.x),
        clamp(end.y, -half.y, half.y),
        clamp(end.z, -half.z, half.z),
      );
      const difference = this.boardLocalNormal.subVectors(end, closest);
      const distance = difference.length();
      let penetration = 0;
      if (distance < node.radius) {
        if (distance > 1e-9) {
          difference.divideScalar(distance);
          penetration = node.radius - distance;
        } else {
          const margins = [half.x - Math.abs(end.x), half.y - Math.abs(end.y), half.z - Math.abs(end.z)];
          const axis = margins.indexOf(Math.min(...margins));
          difference.set(0, 0, 0).setComponent(axis, end.getComponent(axis) < 0 ? -1 : 1);
          closest.setComponent(axis, difference.getComponent(axis) * half.getComponent(axis));
          penetration = node.radius + margins[axis];
        }
      } else {
        this.inBoard[index] = 0;
        this.expandedHalf.set(half.x + node.radius, half.y + node.radius, half.z + node.radius);
        const hit = sweepExpandedBox(start, end, this.expandedHalf);
        if (!hit) continue;
        difference.copy(hit.normal);
        end.lerpVectors(start, end, hit.fraction);
        node.position.copy(end).applyQuaternion(board.orientation).add(board.position);
        closest.set(
          clamp(end.x, -half.x, half.x),
          clamp(end.y, -half.y, half.y),
          clamp(end.z, -half.z, half.z),
        );
      }
      contacts += 1;
      const normal = this.boardWorldNormal.copy(difference).applyQuaternion(board.orientation);
      const contactPoint = this.boardWorldContact.copy(closest).applyQuaternion(board.orientation)
        .add(board.position);
      if (penetration > 0) {
        const inverseNode = 1 / node.mass;
        const inverseTotal = inverseNode + board.inverseMass;
        const soft = this.inBoard[index] === 1 && penetration > this.pushedOut;
        const out = soft ? this.pushedOut : penetration;
        if (!soft) this.inBoard[index] = 0;
        node.position.addScaledVector(normal, out * inverseNode / inverseTotal);
        board.position.addScaledVector(normal, -out * board.inverseMass / inverseTotal);
      }
      board.velocityAt(contactPoint, this.boardPointVelocity);
      const approach = this.boardRelativeVelocity.subVectors(node.velocity, this.boardPointVelocity)
        .dot(normal);
      if (approach >= 0) continue;
      const inverseEffective = 1 / node.mass + board.inverseEffectiveMass(contactPoint, normal);
      if (!(inverseEffective > 0)) continue;
      const normalImpulse = -(1 + BOARD_RESTITUTION) * approach / inverseEffective;
      const impulse = this.boardImpulse.copy(normal).multiplyScalar(normalImpulse);
      node.velocity.addScaledVector(impulse, 1 / node.mass);
      this.lastContacts.board.add(impulse);
      board.applyImpulse(impulse.multiplyScalar(-1), contactPoint);
      board.velocityAt(contactPoint, this.boardPointVelocity);
      this.boardRelativeVelocity.subVectors(node.velocity, this.boardPointVelocity);
      const tangent = this.boardTangent.copy(this.boardRelativeVelocity)
        .addScaledVector(normal, -this.boardRelativeVelocity.dot(normal));
      const tangentialSpeed = tangent.length();
      if (tangentialSpeed < 1e-9) continue;
      tangent.divideScalar(tangentialSpeed);
      const tangentInverseMass = 1 / node.mass + board.inverseEffectiveMass(contactPoint, tangent);
      if (!(tangentInverseMass > 0)) continue;
      const frictionImpulse = Math.min(tangentialSpeed / tangentInverseMass,
        BOARD_FRICTION * normalImpulse);
      node.velocity.addScaledVector(tangent, -frictionImpulse / node.mass);
      this.lastContacts.board.addScaledVector(tangent, -frictionImpulse);
      board.applyImpulse(this.boardImpulse.copy(tangent).multiplyScalar(frictionImpulse), contactPoint);
    }
    return contacts;
  }

  /**
   * Swept contact with a coarse airborne lip parcel. Only a bounded fraction
   * of its mass participates in one strike; the equal opposite impulse changes
   * the full parcel velocity so landing deposits its post-contact momentum.
   * The wave adapter must provide a stable parcel id and updated velocity.
   */
  /** Let the lip strike each body node it reaches (`resolveLipContact`). */
  strikeBy(lip: LipParcelSource): void {
    for (const node of this.nodes) lip.forEachContactNear(node.position, node.radius + LIP_QUERY_MARGIN, (parcel) => this.resolveLipContact(parcel));
  }

  resolveLipContact(parcel: LipContactParcel): number {
    if (!this.active || !this.lipContactPending || this.contactedLipIds.has(parcel.id)
      || !(parcel.volume > 0 && parcel.radius > 0)) return 0;
    const parcelMass = WATER_DENSITY * parcel.volume;
    let contacts = 0;
    for (let index = 0; index < this.nodes.length; index += 1) {
      const node = this.nodes[index];
      const start = this.lipStart.subVectors(this.previous[index], parcel.previousPosition);
      const end = this.lipEnd.subVectors(node.position, parcel.position);
      const travel = this.lipTravel.subVectors(end, start);
      const travelSquared = travel.lengthSq();
      const combinedRadius = node.radius + parcel.radius;
      const startOutside = start.lengthSq() > combinedRadius * combinedRadius;
      let fraction = 0;
      if (startOutside) {
        if (travelSquared < 1e-12) continue;
        const along = start.dot(travel);
        const discriminant = along * along
          - travelSquared * (start.lengthSq() - combinedRadius * combinedRadius);
        if (discriminant < 0) continue;
        fraction = (-along - Math.sqrt(discriminant)) / travelSquared;
        if (fraction < 0 || fraction > 1) continue;
      }
      const nearest = this.lipClosest.copy(start).addScaledVector(travel, fraction);
      const distance = nearest.length();
      const normal = distance > 1e-9 ? nearest.divideScalar(distance) : nearest.copy(start).normalize();
      if (normal.lengthSq() < 1e-9) normal.set(0, 1, 0);
      const approach = this.lipRelativeVelocity.subVectors(node.velocity, parcel.velocity).dot(normal);
      if (approach >= 0) continue;
      const effectiveMass = Math.min(parcel.struckMass ?? parcelMass * LIP_CONTACT_FRACTION, node.mass * 0.5);
      const impulseMagnitude = Math.min(-approach / (1 / node.mass + 1 / effectiveMass),
        node.mass * MAX_LIP_BODY_DELTA_SPEED);
      const impulse = this.lipImpulse.copy(normal).multiplyScalar(impulseMagnitude);
      node.velocity.addScaledVector(impulse, 1 / node.mass);
      this.lastContacts.lip.add(impulse);
      parcel.velocity.addScaledVector(impulse, -1 / parcelMass);
      contacts += 1;
    }
    // A piece of lip strikes once per step; one that missed may still meet another node.
    if (contacts > 0) this.contactedLipIds.add(parcel.id);
    return contacts;
  }

  /**
   * With muscles, swimming: the hands press on the water, one down and one up, until the chest faces it, as a swimmer turns over. The muscles pull only inside the body and can't turn it; without this
   * it swam on its side or its back, the face under. `most`: how much of a hand's push.
   */
  private faceDown(turn: Readonly<Quaternion>, most: number): void {
    const left = this.relative.set(1, 0, 0).applyQuaternion(turn), up = left.y, chest = this.strokeDirection.set(0, 0, 1).applyQuaternion(turn);
    const [a, b] = [this.nodes[PART_INDEX.leftArm], this.nodes[PART_INDEX.rightArm]];
    const rate = (a.velocity.dot(chest) - b.velocity.dot(chest)) / Math.max(0.2, a.position.distanceTo(b.position));
    const push = clamp(Math.atan2(up, -chest.y) / FACE_DOWN.within - FACE_DOWN.damp * rate, -1, 1) * FACE_DOWN.push * most * Math.min(a.submersion, b.submersion);
    this.forces[PART_INDEX.leftArm].addScaledVector(chest, push);
    this.forces[PART_INDEX.rightArm].addScaledVector(chest, -push);
  }

  step(dt: number, water: BodyWaterField, input: SwimInput = { stroke: false, steer: 0 }): void {
    if (!this.active) return;
    if (!(dt > 0 && dt <= 1 / 20)) throw new RangeError('expected a fixed step no larger than 1/20 s');
    this.pushedOut = PUSHED_OUT * dt;

    let relativeSpeed = 0;
    let breaking = 0;
    let wetMass = 0;
    let underMass = 0;
    let air = 0;
    const around = this.waterAround.set(0, 0, 0);
    this.outsideDomain = false;
    for (const force of Object.values(this.lastForces)) force.set(0, 0, 0);
    this.lastContacts.board.set(0, 0, 0);
    this.lastContacts.lip.set(0, 0, 0);
    for (let index = 0; index < this.nodes.length; index += 1) {
      const node = this.nodes[index];
      const force = this.forces[index].set(0, -node.mass * GRAVITY, 0);
      this.lastForces.gravity.y -= node.mass * GRAVITY;
      water.sampleAt(node.position, this.sample);
      this.previous[index].copy(node.position);
      this.bedY[index] = this.sample.outsideDomain ? -Infinity : this.sample.bedY;
      const reef = !this.sample.outsideDomain && this.sample.bedMaterial === 'reef';
      this.onReef[index] = reef;
      if (reef && this.sample.bedNormal) this.bedNormal[index].copy(this.sample.bedNormal);
      else this.bedNormal[index].set(0, 1, 0);
      node.grounded = false;
      if (this.sample.outsideDomain) {
        this.outsideDomain = true;
        node.submersion = 0;
        this.struck[index * STRUCK_STRIDE] = 0;
        continue;
      }
      node.submersion = this.sample.wet
        ? submergedFraction(this.sample.surfaceY - node.position.y, node.radius) : 0;
      if (index === PART_INDEX.head) this.headDepth = this.sample.wet ? this.sample.surfaceY - node.position.y : 0;
      // Aerated water (the wipeout spec, Part B) is a lighter mixture to float and drag in.
      const mixture = WATER_DENSITY * (1 - (this.sample.voidFraction ?? 0));
      const buoyancy = mixture * GRAVITY * node.volume * node.submersion * (this.muscles ? LUNGS[index] : 1);
      force.y += buoyancy;
      this.lastForces.buoyancy.y += buoyancy;
      const relative = this.sample.wet
        ? this.relative.subVectors(node.velocity, this.sample.flow)
        : this.relative.copy(node.velocity);
      const speed = relative.length();
      const area = Math.PI * node.radius * node.radius;
      const density = mixture * node.submersion + AIR_DENSITY * (1 - node.submersion);
      if (this.muscles) {
        // Each part meets the water with its own size: broad across its length, slim along it.
        const way = this.lengthOf(index, this.linkDelta), along = relative.dot(way);
        const most = node.mass / dt, thick = Math.min(0.5 * density * LIMB_WATER.across[index] * speed, most), thin = Math.min(0.5 * density * LIMB_WATER.along[index] * speed, most);
        const push = this.strokeDirection.copy(relative).multiplyScalar(-thick).addScaledVector(way, along * (thick - thin));
        force.add(push);
        this.lastForces.drag.add(push);
        const at = index * STRUCK_STRIDE;
        this.struck[at] = node.submersion > 0 && node.submersion < 1 ? push.length() : 0;
        relative.toArray(this.struck, at + 1);
        this.struck[at + 4] = this.sample.surfaceY;
        this.strokeDirection.subVectors(node.velocity, relative).toArray(this.struck, at + 5);
        if (this.sample.wet) around.addScaledVector(this.sample.flow, node.mass * node.submersion);
      } else {
        const dragMagnitude = Math.min(
          0.5 * density * DRAG_COEFFICIENT * area * speed,
          node.mass / dt,
        );
        force.addScaledVector(relative, -dragMagnitude);
        this.lastForces.drag.addScaledVector(relative, -dragMagnitude);
      }
      underMass += node.mass * node.submersion;
      air += node.mass * node.submersion * (this.sample.voidFraction ?? 0);
      if (node.submersion > 0) {
        relativeSpeed += speed * node.mass;
        wetMass += node.mass;
        breaking = Math.max(breaking, clamp(this.sample.breaking, 0, 1));
      }
    }

    this.centerOfMass(this.controlCenter);
    this.controlSpin.set(0, 0, 0);
    let xx = 0; let yy = 0; let zz = 0;
    let xy = 0; let xz = 0; let yz = 0;
    for (const node of this.nodes) {
      this.controlLever.subVectors(node.position, this.controlCenter);
      this.controlTorque.crossVectors(this.controlLever, node.velocity).multiplyScalar(node.mass);
      this.controlSpin.add(this.controlTorque);
      const { x, y, z } = this.controlLever;
      xx += node.mass * (y * y + z * z);
      yy += node.mass * (x * x + z * z);
      zz += node.mass * (x * x + y * y);
      xy -= node.mass * x * y;
      xz -= node.mass * x * z;
      yz -= node.mass * y * z;
    }
    this.controlInertia.set(xx, xy, xz, xy, yy, yz, xz, yz, zz);
    this.angularSpeed = Math.abs(this.controlInertia.determinant()) < 1e-9
      ? 100
      : Math.min(100, this.controlSpin.applyMatrix3(this.controlInertia.invert()).length());
    const meanRelativeSpeed = wetMass > 0 ? relativeSpeed / wetMass : Infinity;
    if (this.swimEligible) {
      if (meanRelativeSpeed > 4 || this.angularSpeed > 8 || breaking > 0.7) this.swimEligible = false;
    } else if (meanRelativeSpeed < 2.5 && this.angularSpeed < 5 && breaking < 0.4) {
      this.swimEligible = true;
    }
    const calm = this.swimEligible
      ? clamp((4 - meanRelativeSpeed) / 3, 0, 1)
        * clamp((8 - this.angularSpeed) / 6, 0, 1) * (1 - breaking)
      : 0;
    this.controlGain += (calm - this.controlGain) * Math.min(1, dt * 3);
    this.heading += clamp(input.steer, -1, 1) * this.controlGain * dt * 2;

    this.underwater = this.nodes[PART_INDEX.head].submersion >= 1;
    this.headUnder = this.underwater ? this.headUnder + dt : 0;
    const dive = clamp(input.dive ?? 0, 0, 1);
    this.diving = dive > 0.05 && this.controlGain > 0;
    // How much of the way up is left: none of it out of the water, all of it with the head's centre at the surface or deeper.
    const low = input.up && !this.diving && !input.stroke && this.controlGain > RISING_GAIN ? clamp(1 + this.headDepth / HEAD_CLEAR, 0, 1) : 0;
    this.rising = low > 0;
    const effort = this.diving ? dive : this.rising ? low : input.stroke && this.controlGain > 0 ? 1 : 0;
    this.treading = this.rising && input.up === 'here';
    if (this.treading) {
      const lift = TREAD * effort * this.controlGain * (this.nodes[PART_INDEX.leftLeg].submersion + this.nodes[PART_INDEX.rightLeg].submersion) / 2;
      this.forces[PART_INDEX.head].y += lift;
      this.lastForces.swim.y += lift;
    } else if (effort > 0) {
      // Diving pulls down and forward; underwater a stroke swims up toward the light; otherwise along the surface.
      const head = this.nodes[PART_INDEX.head];
      const held = this.rising || this.underwater && (!this.crawlAtSurface || this.nodes[PART_INDEX.torso].submersion >= 1
        || this.headDepth > CRAWL_FACE * head.radius || this.headUnder > CRAWL_CYCLE);
      const pitch = this.diving ? -DIVE_PITCH : held ? SURFACE_PITCH : Math.atan(0.3);
      const direction = this.strokeDirection.set(
        Math.sin(this.heading) * Math.cos(pitch), Math.sin(pitch), Math.cos(this.heading) * Math.cos(pitch),
      );
      const crawl = this.muscles && !this.diving && !held ? CRAWL_PUSH : 1;
      for (const index of [3, 4, 5, 6]) {
        if (this.nodes[index].submersion <= 0) continue;
        const thrust = index < 5 ? ARM_THRUST : LEG_THRUST;
        const magnitude = thrust * effort * this.controlGain * this.nodes[index].submersion * crawl;
        this.forces[index].addScaledVector(direction, magnitude);
        this.lastForces.swim.addScaledVector(direction, magnitude);
      }
      if (this.muscles && input.stroke && !this.diving) this.faceDown(this.muscles.turn, effort * this.controlGain);
    }

    for (let index = 0; index < this.nodes.length; index += 1) this.nodes[index].velocity.addScaledVector(this.forces[index], dt / this.nodes[index].mass);
    if (underMass > 0) around.divideScalar(underMass);
    this.since += dt;
    this.muscles?.step(dt, this.nodes, {
      since: this.since, wet: underMass / this.mass, push: this.lastForces.drag.length() / (this.mass * GRAVITY), calm: this.controlGain, white: underMass > 0 ? air / underMass : 0, opens: input.up !== undefined || input.stroke, swims: input.stroke && !this.diving, headOut: !this.underwater,
    });
    for (const node of this.nodes) node.position.addScaledVector(node.velocity, dt);

    // Angle bounds are endpoint-distance inequalities around each joint.
    // Axial, mass-weighted corrections conserve the point system's linear
    // and angular momentum in free space.
    const shaped = this.easeShape(dt);
    for (let iteration = 0; iteration < 10; iteration += 1) {
      for (let k = 0; k < links.length; k += 1) {
        if (this.muscles && k > 1) {
          // A limb's joint is free within its reach (where the fall found it further out or in, from there).
          const [least, most] = k < 4 ? LIMB_SPAN.arm : LIMB_SPAN.leg, slack = 1 - shaped;
          this.solveDistance(links[k].a, links[k].b, least + Math.min(0, this.startLength[k] - least) * slack, most + Math.max(0, this.startLength[k] - most) * slack);
        } else this.solveDistance(links[k].a, links[k].b, this.linkLength[k], this.linkLength[k]);
      }
      for (let k = 0; k < angleLimits.length; k += 1) {
        const limit = angleLimits[k];
        const first = this.muscles && limit.first > 1 ? this.lengthNow(limit.first) : this.linkLength[limit.first];
        const second = this.muscles && limit.second > 1 ? this.lengthNow(limit.second) : this.linkLength[limit.second];
        this.solveDistance(limit.a, limit.b,
          distanceAt(first, second, limit.minCos) - this.lowSlack[k] * (1 - shaped),
          distanceAt(first, second, limit.maxCos) + this.highSlack[k] * (1 - shaped));
      }
      for (let index = 0; index < this.nodes.length; index += 1) {
        const node = this.nodes[index];
        if (this.onReef[index]) {
          // Rock: out along the bed's normal, with Coulomb friction on the move along it (position-based, Müller et al. 2007).
          const n = this.bedNormal[index];
          const penetration = node.radius - n.y * (node.position.y - this.bedY[index]);
          if (penetration > 0) {
            node.position.addScaledVector(n, penetration);
            node.grounded = true;
            const moved = this.slideScratch.subVectors(node.position, this.previous[index]);
            moved.addScaledVector(n, -moved.dot(n));
            const slide = moved.length();
            const hold = REEF_FRICTION.body * penetration;
            if (slide > 0) node.position.addScaledVector(moved, -(slide <= hold ? 1 : hold / slide));
          }
          continue;
        }
        const floor = this.bedY[index] + node.radius;
        if (node.position.y < floor) {
          node.position.y = floor;
          node.grounded = true;
        }
      }
    }

    for (let index = 0; index < this.nodes.length; index += 1) {
      const node = this.nodes[index];
      node.velocity.subVectors(node.position, this.previous[index]).divideScalar(dt);
      if (node.grounded && this.onReef[index]) {
        // On rock the bed's normal is held, and its Coulomb friction (on the positions) comes on top of the damping
        // sand's floor gives along the bed: rock grips at least as hard as sand (the Teahupo'o Reef, Part C).
        const n = this.bedNormal[index];
        const into = node.velocity.dot(n);
        if (into < 0) node.velocity.addScaledVector(n, -into);
        const along = node.velocity.dot(n);
        node.velocity.addScaledVector(n, -along).multiplyScalar(0.8).addScaledVector(n, along);
      } else if (node.grounded) {
        node.velocity.y = Math.max(0, node.velocity.y);
        node.velocity.x *= 0.8;
        node.velocity.z *= 0.8;
      }
    }
    this.contactPending = true;
    this.lipContactPending = true;
    this.contactedLipIds.clear();
  }
}
