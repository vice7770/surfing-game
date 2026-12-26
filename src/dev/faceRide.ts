/** Dev only: one surfer placed on the steep test face and ridden by a plan (`FaceDrive`), for the bench (`scripts/vertical-turn.ts`) and for the pictures (`verticalTurn.ts`): the same ride to the last digit. */
import { Vector3 } from 'three';
import { RideSession } from '../physics/RideSession';
import { SteepFace, SteepFaceWater, type FaceContact } from '../wave/pool/SteepFace';
import { SteepStrip, SteepStripWater, type StripOptions } from '../wave/pool/SteepStrip';
import { FaceDrive, type FacePlan } from './faceDrive';
import { tryOn, type Trials } from './knowWall';
import { driveBody } from './bodyPlan';
import { RecordedWall, type RecordedWave, type Wall } from './recordedWall';
import { WhiteOn, type WhiteOptions } from './whiteOn';

export interface FaceSpec extends FacePlan { shape?: 'bend' | 'round'; top: number; speed: number; heading: number; ahead: number; contact: FaceContact;
  /** Beside the foam, on `SteepStrip`: how far along from the foam the surfer starts, m, and which way the strip runs (−1: to the right of a surfer who faces the beach). `top` and `contact` count for nothing then. */
  along?: number; side?: 1 | -1;
  /** The strip's own height, depth, pace and steepness along the crest, where they aren't the clip's. */
  strip?: Omit<StripOptions, 'shape'>;
  /** With the game's own white water behind the foam's line (`whiteOn.ts`); none as it comes. */
  white?: WhiteOptions;
  /** On a recorded wave (`recordedWall.ts`), from this moment of it, s; `shape`, `side` and `strip` count for nothing then. */
  moment?: number;
  /** Trials put on the game's surfer from outside (`knowWall.ts`). */
  trials?: Trials;
}
const strips = new Map<string, SteepStrip>();
function stripOf(options: StripOptions): SteepStrip { const key = JSON.stringify(options); let one = strips.get(key); if (!one) strips.set(key, (one = new SteepStrip(options))); return one; }
export const FACE_STEP = 1 / 60;

/** The switches of the page's config the surfer is built with. */
export const RIDER_KEYS = ['stroke', 'swim', 'extension', 'duckBody', 'snap', 'snapQuick', 'snapPivot', 'snapRecentre', 'snapDepth', 'snapStamp', 'agile', 'legDrive', 'hull', 'railSuction', 'compressPull', 'carveFlex', 'snapLegs', 'snapCross', 'legPower', 'rider',
  'feltFrame', 'kneeRoom', 'stanceReach', 'ankleLimit', 'ankleRange', 'bankClamp', 'bodyBank', 'askCap', 'stanceDeep', 'deepen', 'armCarry', 'trunk', 'buoyFrame', 'waterHeel', 'mountAgree', 'riderBody', 'riderCost', 'plantFloor', 'plantSpeed',
  'deckHollow', 'snapUpturn', 'faceTrim', 'holdLine', 'leanPace', 'turnGains', 'pushAnkle', 'pushTwist', 'wobbleNotch', 'turnAim', 'turnPlan', 'notchScope', 'turnFirst', 'deepPicture', 'slipAim', 'deepScope', 'slipShare', 'slipEnd', 'flows', 'legTwist',
  'twistPicture', 'legTwistDamp', 'ankleLever', 'leanMetres', 'turnDip', 'rollEdge', 'boardFirst', 'reverseDip', 'entryPace', 'stanceFwd', 'carveRelease', 'exitEarly', 'hipLead', 'climbUnder', 'frontPump', 'fastRail', 'bothHeld', 'waterPicture',
  'standRise', 'kneeEnd', 'balanceKnees', 'legPace', 'comeUp', 'leanIn', 'backFoot', 'railWet', 'slowBoard'];

export class FaceRide {
  readonly face: SteepFace | Wall;
  readonly water: SteepFaceWater | SteepStripWater | RecordedWall | WhiteOn;
  readonly side: 1 | -1;
  readonly session: RideSession;
  readonly drive: FaceDrive;
  /** What the trial `wall` told the balance: the tilt of the water to come, deg, and how much it counted. */
  told?: { tilt: number; weight: number };
  steer = 0;
  /** What the hands gave on the last step. */
  input: Partial<ReturnType<FaceDrive['next']>> = {};
  private n = 0;
  constructor(readonly spec: FaceSpec, config: Record<string, unknown>, wave?: RecordedWave) {
    const options: Record<string, unknown> = {};
    for (const key of RIDER_KEYS) if (config[key] !== undefined) options[key] = config[key];
    this.side = wave?.way ?? spec.side ?? 1;
    if (wave) {
      const wall = new RecordedWall(wave, spec.moment ?? wave.from, spec.along ?? 1);
      wall.time = 0; this.side = wall.side;
      this.face = wall; this.water = spec.white ? new WhiteOn(wall, wall, spec.white) : wall;
    } else if (spec.along !== undefined) {
      const strip = stripOf({ shape: spec.shape ?? 'bend', ...spec.strip });
      strip.time = 0; strip.foam = spec.along; strip.side = this.side;
      this.face = strip; this.water = new SteepStripWater(strip);
      if (spec.white) this.water = new WhiteOn(this.water, strip, spec.white);
    } else {
      const face = new SteepFace({ top: spec.top, crest: 0, ...(spec.shape ? { shape: spec.shape } : {}) });
      this.face = face; this.water = new SteepFaceWater(face, spec.contact);
    }
    this.session = new RideSession({ ...options, stance: 'regular', ...(spec.button === 'foot' ? { backFoot: 'press' } : {}), ...spec.trials?.options } as ConstructorParameters<typeof RideSession>[0]);
    if (this.water instanceof RecordedWall) this.water.goesWith();
    this.session.place({ x: 0, z: spec.ahead, heading: (this.side * spec.heading * Math.PI) / 180, speed: spec.speed, phase: 'standing', followSurface: true }, this.water);
    this.drive = new FaceDrive(spec, spec.heading, this.side);
    if (spec.trials) this.told = tryOn(this, spec.trials);
    if (spec.trials?.body) driveBody(this, { plan: spec.trials.body });
  }
  get time(): number { return this.n * FACE_STEP; }
  /** How far ahead of the crest the board is, m. */
  get ahead(): number { const { x, z } = this.session.board.centerOfMass; return z - (this.face as Wall).crestAt(this.face.time, x); }
  /** How far along from the foam the board is, m (0 on the wave without a strip). */
  get along(): number { return this.face instanceof SteepFace ? 0 : this.face.along(this.session.board.centerOfMass.x, this.face.time); }
  /** How high up the wave a place is, 0 at its foot to 1 at its crest. */
  highOf(x: number, y: number): number { return this.face instanceof SteepFace ? y / this.face.height : (this.face.highOf?.(x, y) ?? y / this.face.height); }
  step(): void {
    this.n += 1;
    const at = this.session.board.centerOfMass;
    const input = this.drive.next(this.time, this.session.board, this.highOf(at.x, this.water.surfaceAt(at.x, at.z)));
    this.steer = this.side * input.steer; this.input = input;
    this.face.time = this.time;
    if (this.water instanceof RecordedWall) this.water.goesWith(this.session.board.velocity);
    this.session.step(FACE_STEP, this.water, input);
    this.water.setSampleTime(0);
  }
}
export const noseOf = (ride: FaceRide, out: Vector3): Vector3 => out.set(0, 0, 1).applyQuaternion(ride.session.board.orientation);
