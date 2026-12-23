/** Dev only: one surfer placed on the steep test face and ridden by a plan (`FaceDrive`), for the bench (`scripts/vertical-turn.ts`) and for the pictures (`verticalTurn.ts`): the same ride to the last digit. */
import { Vector3 } from 'three';
import { RideSession } from '../physics/RideSession';
import { SteepFace, SteepFaceWater, type FaceContact } from '../wave/pool/SteepFace';
import { FaceDrive, type FacePlan } from './faceDrive';

export interface FaceSpec extends FacePlan { shape?: 'bend' | 'round'; top: number; speed: number; heading: number; ahead: number; contact: FaceContact }
export const FACE_STEP = 1 / 60;

/** The switches of the page's config the surfer is built with. */
export const RIDER_KEYS = ['stroke', 'swim', 'extension', 'duckBody', 'snap', 'snapQuick', 'snapPivot', 'snapRecentre', 'snapDepth', 'snapStamp', 'agile', 'legDrive', 'hull', 'railSuction', 'compressPull', 'carveFlex', 'snapLegs', 'snapCross', 'legPower', 'rider',
  'feltFrame', 'kneeRoom', 'stanceReach', 'ankleLimit', 'ankleRange', 'bankClamp', 'bodyBank', 'askCap', 'stanceDeep', 'deepen', 'armCarry', 'trunk', 'buoyFrame', 'waterHeel', 'mountAgree', 'riderBody', 'riderCost', 'plantFloor', 'plantSpeed',
  'deckHollow', 'snapUpturn', 'faceTrim', 'holdLine', 'leanPace', 'turnGains', 'pushAnkle', 'pushTwist', 'wobbleNotch', 'turnAim', 'turnPlan', 'notchScope', 'turnFirst', 'deepPicture', 'slipAim', 'deepScope', 'slipShare', 'slipEnd', 'flows', 'legTwist',
  'twistPicture', 'legTwistDamp', 'ankleLever', 'leanMetres', 'turnDip', 'rollEdge', 'boardFirst', 'reverseDip', 'entryPace', 'stanceFwd', 'carveRelease', 'exitEarly', 'hipLead', 'climbUnder', 'frontPump', 'fastRail', 'bothHeld', 'waterPicture',
  'standRise', 'kneeEnd', 'balanceKnees', 'legPace', 'comeUp', 'leanIn', 'backFoot', 'railWet', 'slowBoard'];

export class FaceRide {
  readonly face: SteepFace;
  readonly water: SteepFaceWater;
  readonly session: RideSession;
  readonly drive: FaceDrive;
  steer = 0;
  private n = 0;
  constructor(readonly spec: FaceSpec, config: Record<string, unknown>) {
    const options: Record<string, unknown> = {};
    for (const key of RIDER_KEYS) if (config[key] !== undefined) options[key] = config[key];
    this.face = new SteepFace({ top: spec.top, crest: 0, ...(spec.shape ? { shape: spec.shape } : {}) });
    this.water = new SteepFaceWater(this.face, spec.contact);
    this.session = new RideSession({ ...options, stance: 'regular', ...(spec.button === 'foot' ? { backFoot: 'press' } : {}) } as ConstructorParameters<typeof RideSession>[0]);
    this.session.place({ x: 0, z: spec.ahead, heading: (spec.heading * Math.PI) / 180, speed: spec.speed, phase: 'standing', followSurface: true }, this.water);
    this.drive = new FaceDrive(spec, spec.heading);
  }
  get time(): number { return this.n * FACE_STEP; }
  /** How far ahead of the crest the board is, m. */
  get ahead(): number { return this.session.board.centerOfMass.z - this.face.crestAt(this.face.time); }
  private readonly at = { d: 0, eta: 0, slope: 0, bend: 0, q: 0 };
  step(): void {
    this.n += 1;
    const input = this.drive.next(this.time, this.session.board, this.face.above(this.ahead, this.at).eta / this.face.height);
    this.steer = input.steer;
    this.face.time = this.time;
    this.session.step(FACE_STEP, this.water, input);
    this.water.setSampleTime(0);
  }
}
export const noseOf = (ride: FaceRide, out: Vector3): Vector3 => out.set(0, 0, 1).applyQuaternion(ride.session.board.orientation);
