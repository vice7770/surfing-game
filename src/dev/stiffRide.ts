/**
 * Dev only, a test and never a cure: the game's board with a surfer who can't fall. The body is a load of seven masses fixed over the deck in Compress, square to it, and an outside hand rolls the two together to
 * the angle the plan asks for and holds them there. Along the board the hand does what feet can: it moves the weight, as far as the feet reach (`REACH`). It answers one question: do the hull, the fins and the water let the board go up a steep face and
 * come round at its top? What the hand had to do says how far that is from what feet can do.
 */
import { Vector3 } from 'three';
import { BoardBody } from '../physics/BoardBody';
import { createWaterSample } from '../physics/SurfWater';
import { RideSession } from '../physics/RideSession';
import { RIDER_PARTS } from '../physics/riderPosture';
import { SteepFace, SteepFaceWater } from '../wave/pool/SteepFace';
import { SteepStrip, SteepStripWater, type StripOptions } from '../wave/pool/SteepStrip';
import { RecordedWall, type RecordedWave, type Wall } from './recordedWall';
import { WhiteOn, type WhiteOptions } from './whiteOn';

/** As `TwoTurns`, with the board's own roll on the water and how far its nose points out of the water's plane (`trim`), deg, for each part of the ride. */
export interface StiffPlan {
  at: number; turn: number; rest: number; high: number; back: number;
  roll1: number; roll2: number; roll3: number; trim0: number; trim1: number; trim2: number; trim3: number;
  /** The shoulders' throw at the turn back: the torque they give the board about its own upright, N m, and for how long, s. */
  twist?: number; throwFor?: number;
  /** After the way down: from this height on (0 to 1) the board turns along the wave again, rolled `roll4`, until its nose is `run` degrees round (90: along the wave). None: it goes straight on. */
  low?: number; roll4?: number; run?: number;
  /** Where the hips twist the upper body to against the board, deg, + the way the nose comes round at the top (`StiffSpec.coil`): in the low turn, from its end on, and once the board has been as high as `coilHigh` (0 to 1). When the turn back is done (`back`) the hips bring the upper body square again. */
  coil0?: number; coil1?: number; coil2?: number; coilHigh?: number;
  /** How fast the board is rolled into the low turn, deg/s: a body that stands has to fall into it first. None: as fast as anywhere (`ROLL_PACE`). */
  pace1?: number;
}
export interface StiffSpec { shape: 'bend' | 'round'; along: number; side: 1 | -1;
  /** The strip's own height, depth, pace and steepness along the crest, where they aren't the clip's. */
  strip?: Omit<StripOptions, 'shape'>;
  /** How far from the board's middle line the weight may work to hold the roll, m; none: as far as it takes, the outside hand. */
  room?: number;
  /**
   * `deck` (or none): the body stays square to the deck, one stiff piece with it. `force`: the body always stands in line with the push its feet feel, so it never tips the board: its weight works at the deck. `feet`: as
   * `force`, and the board is held by springs as stiff as our surfer's ankles. The hand of the other two is as strong as the thing it turns is heavy: with the weight at the deck that is the board alone, and in a turn it
   * held the board 12 degrees short of the roll asked for while it pressed 1 cm from the middle line.
   */
  stand?: 'deck' | 'force' | 'feet';
  /**
   * The hips' twist, the body's own means: only the legs' share of the body's weight in a turn about the upright (`lower`, kg m2) goes with the board, the upper body's (`upper`) turns on it by the hips, at most `torque` N m and what the feet's
   * grip passes on, within `range` deg to each side. What one gets the other gives; nothing comes from outside. None: the whole body turns with the board. Our surfer in Compress: 1.24, 1.96, 100, 50.
   */
  coil?: { lower: number; upper: number; torque: number; range: number };
  /** From this time on, s, the hand is held to other limits: the roll's reach across the board and the weight's along it, m (0: it lets go). */
  after?: { from: number; room?: number; reach?: number };
  /** With the game's own white water behind the foam's line (`whiteOn.ts`); none as it comes. */
  white?: WhiteOptions;
  /** On a recorded wave (`recordedWall.ts`), from this moment of it, s; `shape` and `side` count for nothing then. */
  moment?: number;
  ahead: number; speed: number; heading: number; two: StiffPlan }
const STEP = 1 / 60, DEG = 180 / Math.PI, G = 9.81, MASSES = [20, 23, 5, 5, 5, 7.5, 7.5];
/** How fast the hand may roll the board, deg/s, how quickly it closes a miss, 1/s, and how hard it holds the rate, 1/s. */
const ROLL_PACE = 300, CLOSE = 14, HOLD = 50;
/** `feet`: the springs across the board (our surfer's ankles) and along it (a guess: the weight goes from the middle to a foot for about 8 degrees), N m/rad, and their dampers, N m s/rad. */
const ANKLE = 800, ANKLE_DAMP = 80, LEGS = 1600, LEGS_DAMP = 160;
/** The hips' twist: how stiffly it goes where it is asked to, N m/rad and N m s/rad, the muscles' lag, s, the feet's grip about the upright, m times the push (friction 0.9, half the feet's spacing 0.315), and the joints' own stop past the range, N m/rad and N m s/rad. */
const COIL = 300, COIL_DAMP = 30, COIL_LAG = 0.05, COIL_GRIP = 0.9 * 0.315, COIL_STOP = 2000, COIL_STOP_DAMP = 50;
/** How far the weight can go along the board from the body's middle, m: to either foot. */
const REACH = 0.31;
/** The deck under the feet in the board's frame, m. */
const DECK = 0.07;

const strips = new Map<string, SteepStrip>();
export function stripFor(shape: 'bend' | 'round', own?: StiffSpec['strip']): SteepStrip { const key = JSON.stringify([shape, own]); let one = strips.get(key); if (!one) strips.set(key, (one = new SteepStrip({ shape, ...own }))); return one; }

/** Where the body's masses are over the board in Compress: read once from the game's own surfer after 0.8 s on level water. */
let shown: RideSession | undefined;
let body: { mass: number; point: { x: number; y: number; z: number } }[] | undefined;
export function compressed(options: Record<string, unknown>): NonNullable<typeof body> {
  if (body) return body;
  const face = new SteepFace({ top: 22 }), water = new SteepFaceWater(face, 'square');
  const session = new RideSession({ ...options, stance: 'regular' } as ConstructorParameters<typeof RideSession>[0]);
  session.place({ x: 0, z: 200, heading: 0, speed: 9, phase: 'standing', followSurface: true }, water);
  for (let n = 0; n < 48; n += 1) session.step(STEP, water, { paddle: false, popUp: false, steer: 0, compress: n > 6 ? 1 : 0 } as Parameters<RideSession['step']>[2]);
  shown = session;
  const at = new Vector3(), local = new Vector3();
  const drawn = RIDER_PARTS.map((_, i) => session.board.toLocal(session.renderPoint(i, at), new Vector3()));
  session.renderPoint = (i, out) => session.board.toWorld(drawn[i], out);
  body = RIDER_PARTS.map((_, i) => { session.rider.partPosition(i, at); session.board.toLocal(at, local); return { mass: MASSES[i], point: { x: 0, y: local.y, z: local.z } }; });
  return body;
}

export class StiffRide {
  readonly face: Wall;
  readonly water: SteepStripWater | RecordedWall | WhiteOn;
  readonly board: BoardBody;
  /** The game's surfer in that crouch, only to be drawn on the board. */
  readonly session: RideSession;
  readonly side: 1 | -1;
  stage = 0;
  turned: number;
  /** The roll asked and had, deg, + to the side the nose turns to on the way up. */
  asked = 0;
  roll = 0;
  /** The push of the deck on the body, body weights along the deck's up; how far it leans from that across the board, deg; and where it would have to work to hold the body without the hand, m from the middle line. */
  load = 1; lean = 0; room = 0;
  private n = 0;
  private mark = 0; private markAt = 0; private rate = 0;
  private readonly weight: number;
  /** The body's middle over the deck, m, and where it would be if it stood in line with the push. */
  readonly tall: number;
  readonly body = new Vector3();
  /** The body's middle: over the deck, m, and along the board. */
  readonly middle: Vector3;
  private readonly felt = new Vector3(0, G, 0);
  private readonly before = new Vector3();
  private readonly N = new Vector3(0, 1, 0);
  private readonly lined = new Vector3(0, 1, 0);
  constructor(readonly spec: StiffSpec, options: Record<string, unknown>, wave?: RecordedWave) {
    if (wave) { const wall = new RecordedWall(wave, spec.moment ?? wave.from, spec.along); wall.time = 0; this.face = wall; this.water = spec.white ? new WhiteOn(wall, wall, spec.white) : wall; this.side = wall.side; }
    else { const strip = stripFor(spec.shape, spec.strip); strip.time = 0; strip.foam = spec.along; strip.side = spec.side; this.face = strip; this.water = new SteepStripWater(strip); if (spec.white) this.water = new WhiteOn(this.water, strip, spec.white); this.side = spec.side; }
    const whole = compressed(options);
    // With the hips' twist only the legs' share turns with the board: the masses closer to the middle, along the board.
    const all = whole.reduce((s, p) => s + p.mass, 0), mid = whole.reduce((s, p) => s + p.mass * p.point.z, 0) / all, near = spec.coil ? Math.sqrt(spec.coil.lower / whole.reduce((s, p) => s + p.mass * (p.point.z - mid) ** 2, 0)) : 1;
    const load = spec.stand === 'force' || spec.stand === 'feet' ? whole.map((p) => ({ mass: p.mass, point: { x: p.point.x, y: DECK, z: spec.coil ? mid + near * (p.point.z - mid) : p.point.z } })) : whole;
    this.tall = whole.reduce((s, p) => s + p.mass * p.point.y, 0) / whole.reduce((s, p) => s + p.mass, 0) - DECK;
    this.session = shown!;
    this.weight = load.reduce((s, p) => s + p.mass, 0);
    this.middle = load.reduce((s, p) => s.add(new Vector3(p.point.x, p.point.y, p.point.z).multiplyScalar(p.mass / this.weight)), new Vector3());
    const session = new RideSession({ ...options, stance: 'regular' } as ConstructorParameters<typeof RideSession>[0]);
    session.place({ x: 0, z: spec.ahead, heading: (this.side * spec.heading * Math.PI) / 180, speed: spec.speed, phase: 'standing', followSurface: true }, this.water);
    this.board = new BoardBody({ hull: options.hull as 'rail', substeps: 8, payloads: load, ...(options.railSuction ? { railSuction: options.railSuction as 'off' } : {}), ...(options.buoyFrame ? { buoyFrame: options.buoyFrame as 'hull' } : {}) });
    this.board.place(session.board.position.clone(), session.board.orientation.clone(), session.board.velocity.clone());
    this.turned = spec.heading;
    this.show();
    // The hand works inside the board's own substeps, before each.
    const inner = this.board as unknown as { substep(h: number, water: unknown): void }, own = inner.substep.bind(this.board);
    inner.substep = (h, water) => { this.hand(h); own(h, water); };
  }
  get time(): number { return this.n * STEP; }
  get ahead(): number { return this.board.position.z - this.face.crestAt(this.face.time, this.board.position.x); }
  /** How high up the wave the board is, 0 to 1. */
  get high(): number { const { x, y } = this.board.position; return this.face.highOf?.(x, y) ?? y / this.face.height; }
  get along(): number { return this.face.along(this.board.position.x, this.face.time); }
  private readonly nose = new Vector3(); private readonly left = new Vector3(); private readonly up = new Vector3(); private readonly turn = new Vector3();
  private readonly at = new Vector3(); private readonly sample = createWaterSample();
  /** How far along the board the weight works from the body's middle, m, and how far across it the hand's roll would need it. */
  place = 0; across = 0;
  private throwAt = -1; private trimAsked = 0;
  /** What the hand has given so far about the nose's line, about the board's left and, as the shoulders' throw, about the board's up, N m s. */
  readonly gave = { roll: 0, nod: 0, throw: 0 };

  /** The hips' twist: the upper body against the board, deg, + the way the nose comes round at the top, how fast the upper body turns about the deck's upright, rad/s, and the push between the two, N m. */
  coil = 0; private upperSpin = Number.NaN; private coilAsked = 0; private thrown = false; coilPush = 0;

  /** Puts the drawn surfer's board where this one is. */
  private show(): void {
    const { board } = this.session;
    board.place(this.board.position.clone(), this.board.orientation.clone(), this.board.velocity.clone(), this.board.angularVelocity.clone());
  }

  private axes(): void {
    const q = this.board.orientation;
    this.nose.set(0, 0, 1).applyQuaternion(q); this.left.set(1, 0, 0).applyQuaternion(q); this.up.set(0, 1, 0).applyQuaternion(q);
    // Rolled to its left (+x), the board's left side is under the water's plane.
    this.roll = this.side * -Math.asin(Math.max(-1, Math.min(1, this.left.dot(this.N)))) * DEG;
  }

  /** The hand's roll and the weight's place, for one substep. */
  private hand(h: number): void {
    const { board } = this, P = this.spec.two;
    const goal = [0, P.roll1, P.roll2, -P.roll3, 0, P.roll4 ?? 0, 0][this.stage], most = (this.stage === 1 ? P.pace1 ?? ROLL_PACE : ROLL_PACE) * h, step = Math.max(-most, Math.min(most, goal - this.asked));
    this.asked += step;
    this.trimAsked += ([P.trim0, P.trim1, P.trim2, P.trim3, 5, P.trim1, 5][this.stage] - this.trimAsked) * (1 - Math.exp(-h / 0.05));
    this.axes();
    const w = board.angularVelocity, rolls = w.dot(this.nose);
    const want = -this.side * (step / h + CLOSE * (this.asked - this.roll)) / DEG;
    const push = Math.max(0, this.load) * this.weight * G;
    const inner = (board as unknown as { bodyInverseInertia: number[] }).bodyInverseInertia, hold = (1 - Math.exp(-HOLD * h)) / h;
    let torque = ((want - rolls) * hold) / inner[8];
    // The spring and its damper at the end of the substep, so that the light board doesn't shake in it.
    const feet = this.spec.stand === 'feet';
    if (feet) torque = ((-this.side * (ANKLE * (this.asked - this.roll) + (ANKLE_DAMP * step) / h)) / DEG - ANKLE_DAMP * rolls) / (1 + inner[8] * h * (ANKLE_DAMP + ANKLE * h));
    const late = this.spec.after && this.time >= this.spec.after.from ? this.spec.after : undefined, room = late?.room ?? this.spec.room;
    if (room !== undefined) torque = Math.max(-room * push, Math.min(room * push, torque));
    if (push > 0.2 * this.weight * G) this.across += (-this.side * torque / push - this.across) * (1 - Math.exp(-h / 0.02));
    const trim = Math.asin(Math.max(-1, Math.min(1, this.nose.dot(this.N)))) * DEG, dips = w.dot(this.left);
    const nod = feet ? ((LEGS * (trim - this.trimAsked)) / DEG - LEGS_DAMP * dips) / (1 + inner[0] * h * (LEGS_DAMP + LEGS * h)) : ((CLOSE * (trim - this.trimAsked) / DEG - dips) * hold) / inner[0], most2 = (late?.reach ?? REACH) * push, set = Math.max(-most2, Math.min(most2, nod));
    this.place = push > 0 ? set / push : 0;
    this.gave.roll += torque * h; this.gave.nod += set * h;
    this.turn.copy(this.nose).multiplyScalar(torque).addScaledVector(this.left, set);
    if (this.throwAt >= 0 && this.time - this.throwAt < (P.throwFor ?? 0) && !(late && late.reach === 0)) { const throws = -this.side * (P.twist ?? 0); this.turn.addScaledVector(this.up, throws); this.gave.throw += throws * h; }
    if (this.spec.coil) this.twistHips(h, push);
    // The change of the spin: the inverse of the pair's own inertia, read at its three axes one at a time.
    const inverse = inner, l = this.at.set(this.turn.dot(this.left), this.turn.dot(this.up), this.turn.dot(this.nose));
    const dx = inverse[0] * l.x + inverse[1] * l.y + inverse[2] * l.z, dy = inverse[3] * l.x + inverse[4] * l.y + inverse[5] * l.z, dz = inverse[6] * l.x + inverse[7] * l.y + inverse[8] * l.z;
    w.addScaledVector(this.left, h * dx).addScaledVector(this.up, h * dy).addScaledVector(this.nose, h * dz);
  }

  /** The hips' twist for one substep: the push between the upper body and the board, and what turning the upper body's spin along with the deck takes. */
  private twistHips(h: number, push: number): void {
    const { board } = this, P = this.spec.two, C = this.spec.coil!, w = board.angularVelocity, way = -this.side, spin = w.dot(this.up);
    if (!Number.isFinite(this.upperSpin)) this.upperSpin = spin;
    if (this.stage >= 1 && this.high >= (P.coilHigh ?? 2)) this.thrown = true;
    const goal = this.stage >= 4 ? 0 : Math.max(-C.range, Math.min(C.range, this.thrown ? P.coil2 ?? 0 : this.stage >= 2 ? P.coil1 ?? 0 : P.coil0 ?? 0));
    this.coilAsked += (goal - this.coilAsked) * (1 - Math.exp(-h / COIL_LAG));
    // All about the deck's upright, + the way the nose comes round at the top: the push on the upper body.
    const rate = way * (this.upperSpin - spin), most = Math.min(C.torque, COIL_GRIP * push), past = Math.max(0, Math.abs(this.coil) - C.range) * Math.sign(this.coil);
    let on = Math.max(-most, Math.min(most, (COIL * (this.coilAsked - this.coil)) / DEG - COIL_DAMP * rate));
    // The joints' stop pushes harder, but never more than the feet hold.
    if (past) on = Math.max(-COIL_GRIP * push, Math.min(COIL_GRIP * push, on - (COIL_STOP * past) / DEG - COIL_STOP_DAMP * rate));
    this.coilPush = on;
    this.turn.addScaledVector(this.up, -way * on).addScaledVector(this.at.crossVectors(w, this.up), -C.upper * this.upperSpin);
    this.upperSpin += (way * on * h) / C.upper;
    this.coil += rate * h * DEG;
  }

  step(): void {
    this.n += 1;
    const { board, face, water, sample } = this, P = this.spec.two;
    const t = this.time;
    // The hands' plan, from the nose's way round (0 at the beach, 90 along the wave, 180 up it).
    this.axes();
    if (Math.hypot(this.nose.x, this.nose.z) > 0.09) {
      const step = Math.atan2(this.side * this.nose.x, this.nose.z) * DEG - this.turned, moved = step - 360 * Math.round(step / 360);
      this.turned += moved; this.rate += (moved / STEP - this.rate) * (1 - Math.exp(-STEP / 0.05));
    }
    const soon = this.turned + 0.1 * this.rate, { high } = this;
    if (this.stage === 0 && t >= P.at) { this.stage = 1; this.mark = this.turned; }
    if (this.stage === 1 && soon - this.mark >= P.turn) { this.stage = 2; this.markAt = t; }
    if (this.stage === 2 && t - this.markAt >= P.rest && high >= P.high) { this.stage = 3; this.mark = this.turned; this.throwAt = t; }
    if (this.stage === 3 && this.mark - soon >= P.back) this.stage = 4;
    else if (P.roll4 !== undefined && this.stage === 4 && high <= (P.low ?? 0.3)) this.stage = 5;
    else if (this.stage === 5 && soon >= (P.run ?? 80)) this.stage = 6;
    board.toWorld(this.middle, this.at); board.velocityAt(this.at, this.before);
    face.time = t;
    board.step(STEP, water);
    this.show();
    water.setSampleTime(0);
    const c = board.position;
    water.sampleAt(c.x, c.y, c.z, sample); this.N.set(sample.normalX, sample.normalY, sample.normalZ);
    this.axes();
    // What the deck gives the body: its change of speed and its weight.
    board.toWorld(this.middle, this.at);
    const now = board.velocityAt(this.at, this.turn).sub(this.before).divideScalar(STEP); now.y += G;
    this.felt.lerp(now, 0.4);
    const f = this.felt, square = f.dot(this.up);
    this.load = square / G;
    this.lean = this.side * Math.atan2(f.dot(this.left), Math.max(0.5, square)) * DEG;
    this.room = this.tall * Math.tan(this.lean / DEG);
    if (this.spec.stand === 'force' || this.spec.stand === 'feet') { if (square > 0.3 * G) this.lined.copy(f).normalize(); this.body.copy(this.at).addScaledVector(this.lined, this.tall); } else this.body.copy(this.at);
  }
}
