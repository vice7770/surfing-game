/**
 * **The lying body, measured** (part 1 of the order for `?lying=body`): how the board, the pelvis, the chest and the head move while the
 * surfer lies, paddles, gets up and stands.
 *
 * READ ONLY. It sends the game's own inputs and reads the session after each 60 Hz step; the sea is the stability report's own organic drive
 * (`scripts/stability-ride.ts`), its riders read the water and never push it.
 *
 *  * `MODE=flat` — `PlaneWater`: one rider through a fixed programme (`FLAT`, its first `PARTS` parts), then pop-ups at ten places of the stroke.
 *  * `MODE=sea` — the Canyon (`SWELL=medium|big`, `SEED`, `PERIODS`): for every wave the drive detects, one rider per script of `SCRIPTS`:
 *    `none`, `compress` (paddle, sprint, pop on the cue, stand to `HOLD` s; Compress from 0.2 s after the stand), `idle` (lies at the lineup, no
 *    input), `turn` (paddles out to sea from the lineup, the stick 2 s left, 2 s right, 2 s straight), `out` (25 m inside the break, paddling out
 *    through the white water), `inlie` (25 m inside, lying still, nose to the beach, the white water from behind). `none12`, `none24`: the
 *    same drive from 12 and 24 m nearer the beach, `nonex9`, `none12x-9`: from 9 m along the wave, either way; a letter after it asks for an experiment (`f` the body 12 cm forward, `s` the hand-overs'
 *    two flat-water kicks taken out), so that bodies meet the same waves. With no experiment asked the ride is the game's to the bit.
 *    `b` last (`none12b`, `inlieb`): the same surfer with a body of their own (`?lying=body`), and `b1`, `b2`...: that body with the values `VARIANTS`
 *    gives it (`{"b1":{"LIMBS.damping":0.5}}`, the constants of `lyingBody.ts`), so that bodies meet the same waves.
 *    `n` before the side (`compress12nL`): the stick and R2 (or L2) right at the stand, whatever `DELAY` says, the stick for `STICK_N` s if that is given.
 *    `g` before that (`none12gL`, `none12gnL`): the surfer rides goofy.
 *
 *    `t1`, `t2`... before that (`none12t1b`, `nonet2`): the surfer stands up at a given second after being placed, not on the cue, so that two
 *    bodies stand up at the same moment of the same wave. `POPS` = a JSON file `{"t1":{"5|none12":9.2}}`, by wave and start (`read/pops.mjs`).
 *
 * The rows go to `OUT` as one JSON header line (`columns`, the segments) in `OUT.json` and Float64 rows in `OUT.bin`.
 */
import '../../../../../scripts/stability-location';
import { readAddress } from '../../../../../scripts/stability-address';
import { closeSync, openSync, readFileSync, writeFileSync, writeSync } from 'node:fs';
import { Vector3 } from 'three';
import { surfZoneConfigFor } from '../../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../../src/game/SurfConditions';
import { AttachedRider } from '../../../../../src/physics/AttachedRider';
import { PhysicalSurfWater } from '../../../../../src/physics/PhysicalSurfWater';
import { PlaneWater } from '../../../../../src/physics/PlaneWater';
import { RideSession, type RideInput } from '../../../../../src/physics/RideSession';
import * as LYING from '../../../../../src/physics/lyingBody';
import { deckHeight, postureCenter } from '../../../../../src/physics/riderPosture';
import { StandingBody } from '../../../../../src/physics/standingBody';
import { createWaterSample, type SurfWater } from '../../../../../src/physics/SurfWater';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../../../../../src/physics/takeOffCue';
import { WaveFrameGauge, type WaveFrame } from '../../../../../src/physics/waveFrame';
import { SurfZoneSimulation, rideLineupAlong, rideLineupOffset, type SurfZoneConfig } from '../../../../../src/wave/SurfZoneSimulation';
import { RIDER_KEYS } from './rider-keys';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const STEP = 1 / 60;
const MODE = process.env.MODE ?? 'flat';
const ADDRESS = readAddress(process.env.ADDRESS!, process.env.EXTRA ?? '');
const OUT = process.env.OUT!;
const HOLD = Number(process.env.HOLD ?? 5);
/** How long the stick is held over from the stand on, s (`none12L` and its like). */
const STICK = Number(process.env.STICK ?? 1);
/** How long after the stand the stick goes over, s; with it R2 comes from 0.2 s, as the owner's hands do (`DELAY=0.2`). 0: both from the stand on. */
const DELAY = Number(process.env.DELAY ?? 0);
/** How long the stick stays over for a script with `n` before its side, s, so that two hands are ridden on the same waves. */
const STICK_N = Number(process.env.STICK_N ?? STICK);
const TERMS = ['buoyancy', 'pressure', 'addedMass', 'radiation', 'friction', 'bed', 'fins', 'rails', 'froth', 'suction'] as const;
const xyz = (name: string): string[] => [`${name}.x`, `${name}.y`, `${name}.z`];
const PARTS = ['pelvis', 'torso', 'head', 'armL', 'armR', 'legL', 'legR'];
const COLUMNS = [
  'seg', 't', 'sea', 'phase', 'att', 'paddle', 'sprint', 'steer',
  ...xyz('bp'), 'bq.x', 'bq.y', 'bq.z', 'bq.w', ...xyz('bv'), ...xyz('bw'),
  ...xyz('rp'), 'rq.x', 'rq.y', 'rq.z', 'rq.w', ...xyz('rv'),
  ...xyz('pelvis'), ...xyz('chest'), ...xyz('head'), ...xyz('handL'), ...xyz('handR'),
  ...xyz('contact'), 'load', 'apart', 'inContact', 'error',
  'shift', 'shiftRate', 'strokeRoll', 'stroke', 'cycle', 'handLoadL', 'handLoadR', 'cue',
  ...TERMS.flatMap((t) => xyz(t)),
  ...['pelvis', 'torso', 'head', 'armL', 'armR', 'legL', 'legR', 'handL', 'handR'].flatMap((p) => xyz(`w.${p}`)),
  'eta', 'slopeX', 'slopeZ', 'flowX', 'flowY', 'flowZ', 'foam', 'nose', 'tail', 'ahead', 'face', 'bar', ...xyz('drive'),
  ...PARTS.flatMap((p) => xyz(`at.${p}`)), ...PARTS.flatMap((p) => xyz(`go.${p}`)), 'limit', 'off.x', 'off.y', 'off.z', 'off.pitch', 'off.twist', 'off.roll', 'hands', 'carryL', 'carryR',
  // Standing: the lean asked and the body's own, rad; the ankles' rest asked, had and their moment, N·m; the load along the legs, N; where the feet's push works, m; the legs' rest and length; the hips' moment; the water balance's share; the rise's clock.
  'askLean', 'bank', 'askRest', 'rest', 'ankle', 'legLoad', 'copX', 'copZ', 'legRest', 'legExt', 'hips', 'share', 'clock',
  // The fall test: the capture point from the middle of the feet (m), the feet's own box on the deck, what is left, the edge it is nearest (left, right, nose, tail), grip and knees used, the test that ended the ride.
  'capX', 'capZ', 'soleX0', 'soleX1', 'soleZ0', 'soleZ1', 'margin', 'side', 'weightPast', 'grip', 'knee', 'test',
];
const LIMITS: Record<string, number> = { none: 0, impact: 1, flight: 2, slip: 3, tip: 4 };
const PHASE: Record<string, number> = { prone: 0, push: 1, landing: 2, standing: 3, recover: 4, fallen: 5, climb: 6, dive: 7 };
/** `OUT=….jsonl`: no recording; one line a ride with what the tables need (`tally`), written as each ends, and a last line about the sea. */
const LINES = OUT.endsWith('.jsonl');
/** With `.jsonl`: these columns too, every step from the stand on, in the ride's line (`TRACE=t,copX,askLean`), rounded to 1e-6. */
const TRACE = (process.env.TRACE ?? '').split(',').filter(Boolean);
/** The same four times a second while the surfer lies there and gets up (`WAY=t,bp.x,bp.z`). */
const WAY = (process.env.WAY ?? '').split(',').filter(Boolean);
const picked = (r: number[], names: string[]): (number | null)[] => names.map((c) => (Number.isFinite(r[C[c]]) ? Number(r[C[c]].toFixed(6)) : null));
const file = openSync(LINES ? OUT : `${OUT}.bin`, 'w');
const segments: Record<string, unknown>[] = [];
let pending: number[] = [];
const flush = (): void => {
  if (pending.length) writeSync(file, new Uint8Array(Float64Array.from(pending).buffer));
  pending = [];
};

/** The substeps of the latest step whose contact could not carry the body, and the drive of the last one (read before the rider moves on). */
const apart = new WeakMap<object, number>();
const settle = AttachedRider.prototype.settle;
AttachedRider.prototype.settle = function (this: AttachedRider, ...args) {
  const ok = settle.apply(this, args);
  if (!ok) apart.set(this, (apart.get(this) ?? 0) + 1);
  return ok;
};

/**
 * Experiments on this probe's own objects, the game's source untouched, asked per rider (`rider.tryout`):
 * `forward`: the stiff body lies that far nearer the nose, m (`FORWARD` for all riders);
 * `smooth`: the two kicks of the hand-overs taken out: the hips' sliding speed is kept through a change of phase
 * (`beginTransition` zeroes it), and the ankles' torques ease in over 0.3 s after the landing.
 */
const FORWARD = Number(process.env.FORWARD ?? 0);
const SMOOTH = process.env.SMOOTH === '1';
/** `ARMS=1`: the weight of each arm goes with its hand (today it stays at one place); `WIDE=<m>`: the hand that swings forward goes that much further out. */
const ARMS = process.env.ARMS === '1';
const WIDE = Number(process.env.WIDE ?? 0);
const hand = new Vector3();
/** `TURN=<deg>`: the shoulders turn that far on the board, each way, the shoulder of the arm over the water up, as an inner torque of a trunk of `TRUNK` kg m² (no rule for the board's roll). */
const TURN = (Number(process.env.TURN ?? 0) * Math.PI) / 180;
const TRUNK = Number(process.env.TRUNK ?? 2);
const LEAD = Number(process.env.LEAD ?? 0.8);
const length = new Vector3();
const EASE = 0.3;
function recentre(rider: Any): void {
  const c = postureCenter(rider.parts, rider.partMasses);
  // The arms' own momentum: the centre's rate as the solver's `drive` wants it.
  if (ARMS && rider.wasCentre && rider.tryStep > 0) rider.postureRate.set((c.x - rider.wasCentre.x) / rider.tryStep, (c.y - rider.wasCentre.y) / rider.tryStep, (c.z - rider.wasCentre.z) / rider.tryStep);
  rider.wasCentre = c;
  rider.localCenter.set(c.x, c.y, c.z);
}
{
  const proto = AttachedRider.prototype as Any;
  const { updatePosture, beginTransition, setAnkle, prepare: ready } = proto;
  proto.prepare = function (this: Any, h: number, ...rest: unknown[]) {
    this.tryStep = h;
    this.lyingOn = (rest[0] as Any).orientation;
    return ready.call(this, h, ...rest);
  };
  proto.updatePosture = function (this: Any) {
    updatePosture.call(this);
    const forward = this.tryout?.forward ?? FORWARD;
    if ((forward === 0 && !ARMS) || this.phase !== 'prone' || this.phaseDuration > 0) return;
    if (ARMS) {
      this.armsIn = Math.max(0, Math.min(1, (this.armsIn ?? 0) + ((this.paddle ? 1 : -1) * (this.tryStep ?? 0)) / 0.5));
      const ease = this.armsIn * this.armsIn * (3 - 2 * this.armsIn);
      for (const side of [0, 1]) {
        this.handLocal(side, hand);
        const share = this.pullShare;
        const s = (this.armPhase(side) - share) / (1 - share);
        const out = side === 0 ? 1 : -1;
        const x = hand.x + (s > 0 ? out * WIDE * Math.sin(Math.PI * s) ** 2 : 0);
        // Half way from the shoulder to the hand.
        const at = [(out * 0.2 + x) / 2, (deckHeight(this.shape, 0.1) + 0.2 + hand.y) / 2, (0.1 + hand.z) / 2];
        for (let k = 0; k < 3; k += 1) this.parts[(3 + side) * 3 + k] += ease * (at[k] - this.parts[(3 + side) * 3 + k]);
      }
    }
    if (forward === 0) { recentre(this); return; }
    for (let i = 0; i < 7; i += 1) {
      const z = this.parts[i * 3 + 2];
      this.parts[i * 3 + 1] += deckHeight(this.shape, z + forward) - deckHeight(this.shape, z);
      this.parts[i * 3 + 2] = z + forward;
    }
    recentre(this);
  };
  const { couple } = proto;
  proto.couple = function (this: Any, system: Float64Array, rhs: Float64Array, h: number) {
    couple.call(this, system, rhs, h);
    if (TURN === 0 || this.phase !== 'prone' || this.phaseDuration > 0) return;
    this.turning = Math.max(0, Math.min(1, (this.turning ?? 0) + ((this.paddle ? 1 : -1) * h) / 0.5));
    const w = (2 * Math.PI) / this.strokeCycle;
    // The turn, right shoulder up +: at its most at `LEAD` of the right arm's cycle. About the board's length (+z, forward) that is a positive turn.
    const turn = this.turning * TURN * Math.cos(2 * Math.PI * (this.armPhase(1) - LEAD));
    const push = TRUNK * w * w * turn * h; // minus the trunk's own rate of change of momentum
    length.set(0, 0, 1).applyQuaternion(this.lyingOn);
    rhs[3] += push * length.x; rhs[4] += push * length.y; rhs[5] += push * length.z;
  };
  proto.beginTransition = function (this: Any, ...args: unknown[]) {
    const { x, z } = this.balanceRate;
    beginTransition.apply(this, args);
    if (this.tryout?.smooth ?? SMOOTH) { this.balanceRate.x = x; this.balanceRate.z = z; }
  };
  proto.setAnkle = function (this: Any, demand: number, angle: number) {
    if (this.tryout?.smooth ?? SMOOTH) this.standingBody.easeIn = this.phase === 'standing' && this.phaseDuration > 0 ? Math.min(1, this.phaseTime / EASE) : 1;
    setAnkle.call(this, demand * (this.standingBody?.easeIn ?? 1), angle);
  };
  const body = StandingBody.prototype as Any;
  const { prepare } = body;
  body.prepare = function (this: Any, ...args: unknown[]) {
    prepare.apply(this, args);
    if (this.easeIn !== undefined) this.torque *= this.easeIn;
  };
}

const sample = createWaterSample();
const p = new Vector3();
function row(seg: number, t: number, sea: number, session: RideSession, water: SurfWater, input: RideInput, frame?: WaveFrame): void {
  const { board } = session;
  const rd = session.rider as Any;
  const out = pending;
  const vec = (v: { x: number; y: number; z: number }): void => { out.push(v.x, v.y, v.z); };
  const before = out.length;
  out.push(seg, t, sea, session.ducking ? PHASE.dive : session.phase === 'prone' && rd.climbingOn ? PHASE.climb : PHASE[session.phase], rd.attached ? 1 : 0, input.paddle ? 1 : 0, input.sprint ? 1 : 0, input.steer);
  vec(board.centerOfMass);
  out.push(board.orientation.x, board.orientation.y, board.orientation.z, board.orientation.w);
  vec(board.velocity);
  vec(board.angularVelocity);
  vec(rd.position);
  out.push(rd.orientation.x, rd.orientation.y, rd.orientation.z, rd.orientation.w);
  vec(rd.velocity);
  for (let i = 0; i < 5; i += 1) vec(session.renderPoint(i, p));
  vec(rd.contact.force);
  out.push(rd.contact.load, apart.get(rd) ?? 0, rd.inContact ? 1 : 0, rd.postureError);
  apart.set(rd, 0);
  out.push(rd.balance.x, rd.balanceRate.x, rd.strokeRoll, rd.strokePhase, rd.strokeCycle, rd.handLoad[0], rd.handLoad[1], rd.popUpCue ? 1 : 0);
  for (const term of TERMS) vec((board.forces as Any)[term]);
  for (let k = 0; k < 27; k += 1) out.push(rd.reaction[k] / STEP);
  const at = board.centerOfMass;
  const w = water.sampleAt(at.x, at.y, at.z, sample);
  out.push(water.surfaceAt(at.x, at.z), w.slopeX, w.slopeZ, w.flowX, w.flowY, w.flowZ, Math.max(w.breaking ?? 0, w.voidFraction ?? 0));
  const half = board.shape.length / 2;
  for (const z of [half - 0.01, -half + 0.01]) {
    board.toWorld({ x: 0, y: deckHeight(board.shape, z), z }, p);
    out.push(p.y - water.surfaceAt(p.x, p.z));
  }
  out.push(frame?.valid ? frame.aheadOfCrest : Number.NaN, frame?.valid ? frame.faceHeight : Number.NaN, session.phase === 'standing' ? rd.balanceReserve : Number.NaN);
  vec(rd.drive);
  // Off the board or diving with it, the swimmer's own parts.
  const swims = session.surfer.active;
  for (let i = 0; i < 7; i += 1) vec(swims ? session.surfer.nodes[i].position : rd.partPosition(i, p));
  for (let i = 0; i < 7; i += 1) vec(swims ? session.surfer.nodes[i].velocity : rd.partSpeed(i, p));
  const own = rd.ownBody ? rd.own : undefined;
  out.push(LIMITS[rd.limit] ?? 0, ...(own ? own.hold.off : [0, 0, 0, 0, 0, 0]), own ? own.hands : 0, own?.carry?.[0] ?? 0, own?.carry?.[1] ?? 0);
  out.push(rd.leanAsked, rd.bank.angle, rd.heldAnkleRaw ?? 0, rd.ankleRest, rd.ankleTorque, rd.legLoad, rd.smoothedCop.x, rd.smoothedCop.z, rd.leg.rest, rd.leg.extension, rd.swingTorque, rd.waterBalance?.share ?? 0, rd.phaseTime);
  const h = rd.human.state, feet = rd.support;
  out.push(h.across, h.along, feet.xMin, feet.xMax, feet.zMin, feet.zMax, h.margin, ['left', 'right', 'nose', 'tail'].indexOf(h.toward), h.weightPast ? 1 : 0, rd.frictionUsed ?? 0, rd.kneeUsed ?? 0, ['flight', 'capture', 'sway', 'posture'].indexOf(rd.fallTest) + 1);
  if (out.length - before !== COLUMNS.length) throw new Error(`row ${out.length - before} of ${COLUMNS.length}`);
  if (LINES) {
    tally(seg, out.slice(before));
    out.length = before;
  } else if (out.length > 200_000) flush();
}

interface Tally { last?: number[]; since: number; lying: { n: number; off: number; over: number; roll: number; speed: number }; steps: Record<string, number[]>; most: Record<string, number>; pop?: number[]; stand?: number[]; lowest: number; red: number; foam: number; rows: number; bits: number; way?: (number | null)[][]; trace?: (number | null)[][] }
const tallies = new Map<number, Tally>();
const C = Object.fromEntries(COLUMNS.map((name, i) => [name, i]));
const WORDS = new Float64Array(COLUMNS.length);
const NAMES = ['paddling', 'push', 'landing', 'standing', 'recover'];
/** The board's horizontal speed, its nose over the horizon and its left rail's rise, degrees, and how far it is ahead of the crest. */
const board4 = (r: number[]): number[] => {
  const [x, y, z, w] = [r[C['bq.x']], r[C['bq.y']], r[C['bq.z']], r[C['bq.w']]];
  const deg = (v: number): number => (Math.asin(Math.max(-1, Math.min(1, v))) * 180) / Math.PI;
  return [Math.hypot(r[C['bv.x']], r[C['bv.z']]), deg(2 * (y * z - w * x)), deg(2 * (x * y + w * z)), r[C.ahead]].map((v) => Number(v.toFixed(3)));
};
/** One ride's sums: the deck lost and the board turned over while lying, the head's step in speed by phase (counts by 1 cm/s) and around a change of phase, and the board at the pop and at the stand. */
function tally(seg: number, r: number[]): void {
  let k = tallies.get(seg);
  if (!k) tallies.set(seg, (k = { rows: 0, bits: 0x811c9dc5, since: 9, lying: { n: 0, off: 0, over: 0, roll: 0, speed: 0 }, steps: {}, most: {}, lowest: Number.POSITIVE_INFINITY, red: 0, foam: Number(r[C.foam].toFixed(2)) }));
  const phase = r[C.phase];
  const b = board4(r);
  if (phase === 0 && r[C.att]) {
    const up = 1 - 2 * (r[C['bq.x']] ** 2 + r[C['bq.z']] ** 2);
    k.lying.n += 1; k.lying.off += r[C.inContact] ? 0 : 1; k.lying.over += up < 0.3 ? 1 : 0; k.lying.roll = Math.max(k.lying.roll, Math.abs(b[2])); k.lying.speed = Math.max(k.lying.speed, b[0]);
  }
  if (k.last && r[C.att]) {
    const step = Math.hypot(...['x', 'y', 'z'].map((a) => r[C[`go.head.${a}`]] - k.last![C[`go.head.${a}`]]));
    k.since = phase === k.last[C.phase] ? k.since + 1 : 0;
    if (phase === 1 && k.last[C.phase] === 0) k.pop = b;
    if (phase === 3 && k.last[C.phase] === 2) k.stand = b;
    for (const name of [NAMES[phase] ?? 'other', ...(k.since < 3 ? ['change'] : [])]) {
      const bins = (k.steps[name] ??= []);
      const at = Math.min(300, Math.floor(step * 100));
      bins[at] = (bins[at] ?? 0) + 1;
      k.most[name] = Math.max(k.most[name] ?? 0, step);
    }
  }
  if (TRACE.length && (phase === 3 || k.trace)) (k.trace ??= []).push(picked(r, TRACE));
  else if (WAY.length && k.rows % 15 === 0) (k.way ??= []).push(picked(r, WAY));
  k.rows += 1;
  // Every number of every step but the ride's own place in the list (column 0), as its bits: two rides with the same `bits` are the same ride.
  WORDS.set(r.slice(1));
  for (const word of new Uint32Array(WORDS.buffer, 0, (r.length - 1) * 2)) k.bits = Math.imul(k.bits ^ word, 0x01000193) >>> 0;
  if (Number.isFinite(r[C.bar])) { k.lowest = Math.min(k.lowest, r[C.bar]); k.red += r[C.bar] < 0.3 ? 1 : 0; }
  k.last = r;
}
/** A finished ride's line. */
function line(seg: number): void {
  const k = tallies.get(seg);
  const steps = Object.fromEntries(Object.entries(k?.steps ?? {}).map(([name, bins]) => [name, Object.fromEntries(Object.entries(bins))]));
  writeSync(file, `${JSON.stringify({ kind: 'ride', ...segments[seg], rows: k?.rows, bits: k?.bits, foam: k?.foam, lying: k?.lying, pop: k?.pop, stand: k?.stand, lowest: k && Number.isFinite(k.lowest) ? k.lowest : null, red: k?.red, most: k?.most, steps, ...(k?.way ? { way: k.way } : {}), ...(k?.trace ? { trace: k.trace } : {}) })}\n`);
  tallies.delete(seg);
}

const POPS = (process.env.POPS ? JSON.parse(readFileSync(process.env.POPS, 'utf8')) : {}) as Record<string, Record<string, number>>;
/** One body's own values (`VARIANTS`), put in before its step and taken out after it. */
const VARIANTS = JSON.parse(process.env.VARIANTS ?? '{}') as Record<string, Record<string, number>>;
/** Values for the whole run (`SET`, as one of `VARIANTS`), for the flat programme. */
for (const [path, value] of Object.entries(JSON.parse(process.env.SET ?? '{}') as Record<string, number>)) {
  const [group, key] = path.split('.');
  if (typeof (LYING as Any)[group]?.[key] !== 'number') throw new Error(`no value ${path}`);
  (LYING as Any)[group][key] = value;
}
function withVariant(name: string | undefined, run: () => void): void {
  const asked = name ? VARIANTS[name] : undefined;
  if (!asked) { run(); return; }
  const kept: [Any, string, number][] = [];
  for (const [path, value] of Object.entries(asked)) {
    const [group, key] = path.split('.');
    const from = (LYING as Any)[group];
    if (typeof from?.[key] !== 'number') throw new Error(`no value ${path}`);
    kept.push([from, key, from[key]]);
    from[key] = value;
  }
  run();
  for (const [from, key, value] of kept) from[key] = value;
}

function riderOptions(config: Record<string, unknown>): Record<string, unknown> {
  const opts: Record<string, unknown> = {};
  for (const key of RIDER_KEYS) if (config[key] !== undefined) opts[key] = config[key];
  return opts;
}
const finish = (header: Record<string, unknown>): void => {
  if (LINES) {
    writeSync(file, `${JSON.stringify({ kind: 'end', ...header, rides: segments.length })}\n`);
    closeSync(file);
    return;
  }
  flush();
  closeSync(file);
  writeFileSync(`${OUT}.json`, JSON.stringify({ ...header, columns: COLUMNS, segments }));
};

/** The flat programme: [name, seconds, paddle, sprint, steer]. */
const FLAT: [string, number, boolean, boolean, number][] = [
  ['rest', 10, false, false, 0], ['cruise', 14, true, false, 0], ['sprint', 9, true, true, 0], ['cruise2', 6, true, false, 0], ['left', 6, true, false, 1],
  ['right', 6, true, false, -1], ['coast', 5, false, false, 0], ['sweep', 6, false, false, 0.45], ['sweepFast', 6, false, false, 1], ['rest2', 5, false, false, 0],
];
function flatMode(): void {
  (globalThis as { location?: { search: string } }).location = { search: ADDRESS };
  const config = surfZoneConfigFor(physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), 1, true) as SurfZoneConfig & Record<string, unknown>;
  const opts = riderOptions(config);
  const water = new PlaneWater();
  if (process.env.BODY === '1') opts.lying = 'body';
  const session = new RideSession(opts as ConstructorParameters<typeof RideSession>[0]);
  session.place({ x: 0, z: 0, heading: 0, speed: 0, phase: 'prone' }, water);
  let t = 0;
  const parts = Number(process.env.PARTS ?? FLAT.length);
  FLAT.slice(0, parts).forEach(([name, seconds, paddle, sprint, steer], seg) => {
    segments.push({ seg, name, from: t });
    for (let k = 0; k < Math.round(seconds / STEP); k += 1) {
      const input: RideInput = { paddle, sprint, popUp: false, steer };
      session.step(STEP, water, input);
      t += STEP;
      row(seg, t, t, session, water, input);
    }
  });
  // Pop-ups from the sprint at ten places of the stroke, each on a fresh rider, read to 1.5 s after the stand.
  for (let k = 0; k < 10 && parts === FLAT.length; k += 1) {
    const seg = FLAT.length + k;
    segments.push({ seg, name: `pop${k}`, from: 0 });
    const s = new RideSession(opts as ConstructorParameters<typeof RideSession>[0]);
    s.place({ x: 0, z: 0, heading: 0, speed: 0, phase: 'prone' }, water);
    const popAt = 7 + (k * 60) / 70 / 10;
    let stood = Number.NaN;
    for (let n = 0; n < 60 * 12; n += 1) {
      const now = n * STEP;
      const lying = s.phase === 'prone';
      const popUp = now >= popAt && now < popAt + STEP;
      const input: RideInput = { paddle: lying && now < popAt, sprint: lying && now > 4 && now < popAt, popUp, steer: 0 };
      s.step(STEP, water, input);
      row(seg, now, now, s, water, input);
      if (s.phase === 'standing' && Number.isNaN(stood)) stood = now;
      if (!s.rider.attached || now > stood + 1.5) break;
    }
  }
  finish({ mode: 'flat', address: ADDRESS });
}

/**
 * `MODE=states`: the states between: lying down again from standing (on a slope of water, at 5 m/s), the duck-dive and the climb back on, knocked off the
 * board and back on it from the water, and turning round with one arm. `BODY=1` with the body of its own.
 */
function statesMode(): void {
  (globalThis as { location?: { search: string } }).location = { search: ADDRESS };
  const config = surfZoneConfigFor(physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), 1, true) as SurfZoneConfig & Record<string, unknown>;
  const opts = { ...riderOptions(config), ...(process.env.BODY === '1' ? { lying: 'body' } : {}) };
  const ride = (name: string, water: PlaneWater, start: Any, seconds: number, act: (t: number, s: RideSession) => Partial<RideInput>): void => {
    const seg = segments.length;
    segments.push({ seg, name, from: 0 });
    const s = new RideSession(opts as ConstructorParameters<typeof RideSession>[0]);
    s.place({ x: 0, z: 0, heading: 0, speed: 0, phase: 'prone', ...start }, water);
    for (let n = 0; n < seconds * 60; n += 1) {
      const input: RideInput = { paddle: false, popUp: false, steer: 0, ...act(n * STEP, s) };
      s.step(STEP, water, input);
      row(seg, n * STEP, n * STEP, s, water, input);
    }
  };
  const at = (t: number, when: number): boolean => t >= when && t < when + STEP * 0.999;
  for (const wait of [0.5, 0.9, 1.4]) {
    ride(`down${wait}`, new PlaneWater({ slopeZ: -0.25 }), { speed: 5, phase: 'standing' }, 5, (t) => ({ popUp: at(t, wait) }));
    ride(`downCompress${wait}`, new PlaneWater({ slopeZ: -0.25 }), { speed: 5, phase: 'standing' }, 5, (t) => ({ compress: t < wait ? 1 : 0, popUp: at(t, wait) }));
  }
  ride('upAndDown', new PlaneWater({ slopeZ: -0.25 }), { speed: 5 }, 8, (t, s) => ({ popUp: at(t, 1) || (at(t, 2.6) && s.phase === 'standing') }));
  for (const slope of [0.15, 0.25, 0.35]) for (const speed of [3, 5, 7]) ride(`stay${slope}_${speed}`, new PlaneWater({ slopeZ: -slope }), { speed }, 7, (t) => ({ popUp: at(t, 1) }));
  for (const hold of [0.6, 1.5]) ride(`dive${hold}`, new PlaneWater(), { speed: 1 }, 9, (t) => ({ paddle: t < 1 || t > 6, duckDive: t >= 1 && t < 1 + hold ? 1 : 0 }));
  for (const push of [2, 4, 6]) {
    ride(`knocked${push}`, new PlaneWater(), { speed: 1 }, 14, (t, s) => {
      if (at(t, 1)) { s.board.velocity.x += push; s.board.velocity.y -= push / 2; s.board.angularVelocity.z += push; }
      return { reel: t > 2.5 && s.phase === 'fallen', popUp: at(t, 2.5) };
    });
  }
  ride('oneArm', new PlaneWater(), {}, 8, (t) => ({ steer: t < 4 ? 1 : -1 }));
  finish({ mode: 'states', address: ADDRESS });
}

interface Rider {
  script: string; body?: string; moment?: string; seg: number; session: RideSession; gauge: WaveFrameGauge; sprinting: boolean; seenBehind: boolean;
  popAt?: number; standAt?: number; fellAt?: number; passedAt?: number; arrival?: number; done: boolean;
}
function seaMode(): void {
  const SEED = Number(process.env.SEED ?? 1);
  const PERIODS = Number(process.env.PERIODS ?? 12);
  const SWELL = (process.env.SWELL ?? 'medium') as 'medium' | 'big';
  const SCRIPTS = (process.env.SCRIPTS ?? 'none,compress,idle,turn,out,inlie').split(',');
  const TRIAL = 20;
  (globalThis as { location?: { search: string } }).location = { search: ADDRESS };
  const settings = physicalSettingsFor('canyon', { swell: SWELL, tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'auto' });
  const config = { ...surfZoneConfigFor(settings, SEED, true), compute: 'cpu' } as SurfZoneConfig & Record<string, unknown>;
  const opts = riderOptions(config);
  const sim = new SurfZoneSimulation(config);
  const physical = PhysicalSurfWater.forSimulation(sim, undefined, 1);
  const water: SurfWater = {
    sampleAt: (x, y, z, o) => physical.sampleAt(x, y, z, o), surfaceAt: (x, z) => physical.surfaceAt(x, z),
    addReaction: () => {}, setSampleTime: (offset: number) => physical.setSampleTime(offset),
  };
  const focus = sim.breakPoint();
  const startX = focus.x + rideLineupAlong(config);
  const startZ = focus.z - rideLineupOffset(config);
  const later = config.cueLater === 'on';
  const cueSample = createWaterSample();
  const direction = (config.directionDegrees * Math.PI) / 180;
  const travel = { x: Math.sin(direction), z: Math.cos(direction) };
  const active: { placed: number; riders: Rider[] }[] = [];
  /** `WAVES=3,5`: only those waves are ridden; the sea ends with the last of them. */
  const only = process.env.WAVES?.split(',').map(Number);
  const place = (wave: number): void => {
    if (only && !only.includes(wave)) return;
    const riders = SCRIPTS.map((whole): Rider => {
      const [, script, moment, body] = /^(.*?)(t\d)?(b\d*)?$/.exec(whole) as unknown as [string, string, string | undefined, string | undefined];
      const session = new RideSession({ ...opts, ...(body ? { lying: 'body' } : {}), ...(/g(x-?\d+)?n?[LR]?$/.test(script) ? { stance: 'goofy' } : {}) } as ConstructorParameters<typeof RideSession>[0]);
      // `out15`: paddling out from 15 m inside the break instead of 25.
      const [, from] = /^out(\d*)$/.exec(script) ?? [];
      const inside = from !== undefined || script === 'inlie';
      const depth = Number(from || 25);
      // `none12fs`: the organic drive from 12 m nearer the beach (`f` the body 12 cm forward, `s` the kicks taken out).
      const drive = /^(none|crouch|compress)(\d*)(f?)(s?)(p?)(g?)(?:x(-?\d+))?(n?)([LR]?)$/.exec(script);
      if (drive) (session.rider as Any).tryout = { forward: drive[3] ? 0.12 : 0, smooth: drive[4] === 's' };
      const nearer = Number(drive?.[2] || 0);
      // `nonex9`, `none12x-9`: that many metres along the wave, toward +x (another place of the same wave, with its own slope).
      const along = Number(drive?.[7] || 0);
      const seaward = direction + Math.PI;
      const x = startX + (inside ? depth * travel.x : nearer * travel.x) + along * travel.z;
      const z = (inside ? focus.z + depth * travel.z : startZ + nearer * travel.z) - along * travel.x;
      session.place({ x, z, heading: from !== undefined || script === 'turn' ? seaward : 0, speed: 0, phase: 'prone' }, water);
      const seg = segments.length;
      segments.push({ seg, name: whole, wave, placed: sim.solver.time });
      return { script, ...(body ? { body } : {}), ...(moment ? { moment } : {}), seg, session, gauge: new WaveFrameGauge({ directionX: travel.x, directionZ: travel.z }), sprinting: false, seenBehind: false, done: false };
    });
    active.push({ placed: sim.solver.time, riders });
  };
  const stepRider = (rider: Rider, t: number): void => {
    const { session, script } = rider;
    const { board } = session;
    const frame = rider.gauge.update(water, board.centerOfMass, board.velocity, STEP, 55);
    const prone = session.phase === 'prone';
    let input: RideInput = { paddle: false, popUp: false, steer: 0 };
    if (script === 'turn') input = { paddle: prone, popUp: false, steer: t < 3 ? 0 : [1, -1, 0][Math.floor((t - 3) / 2) % 3] };
    else if (/^out/.test(script)) input = { paddle: prone, popUp: false, steer: 0 };
    else if (/^(none|crouch|compress)/.test(script)) {
      // The stability report's organic drive, line for line (`stepRider` in `scripts/stability-ride.ts`).
      if (frame.valid && frame.aheadOfCrest > 3 && frame.crestSpeed > 2) rider.seenBehind = true;
      const closing = frame.crestSpeed - frame.speedShoreward;
      const toCrest = rider.seenBehind && frame.valid && frame.aheadOfCrest > 0 && closing > 0.5 ? frame.aheadOfCrest / closing : Number.POSITIVE_INFINITY;
      if (rider.arrival === undefined && rider.seenBehind && frame.valid && frame.aheadOfCrest <= 0.5 && frame.crestSpeed > 2) rider.arrival = t;
      const today = prone && (session.rider.popUpCue || inTakeOffWindow(frame));
      const cue = prone && playerCue(today, today && later ? speedThroughWater(board, water, cueSample) : 0, later);
      let pop = false;
      if (prone && rider.popAt === undefined && rider.seenBehind) {
        if (!rider.sprinting && toCrest <= 2) rider.sprinting = true;
        const given = rider.moment ? POPS[rider.moment]?.[`${segments[rider.seg]!.wave}|${script}`] : undefined;
        if (given === undefined ? cue : t >= given - 1e-6) pop = true;
      }
      if (pop) rider.popAt = t;
      const since = rider.standAt === undefined ? -1 : t - rider.standAt;
      // `crouch12L`, `compressR`: L2 or R2 held since the pop (the game lets it through from the first step of standing on), and the stick over for the first second after the stand (`none12L`: the stick alone).
      const stick = /[LR]$/.test(script);
      const delay = /n[LR]$/.test(script) ? 0 : DELAY;
      const held = script.startsWith('compress') && session.phase === 'standing' && ((stick && !delay) || since >= 0.2 - 1e-6);
      const low = stick && script.startsWith('crouch') && session.phase === 'standing';
      const over = stick && since >= delay - 1e-6 && since < delay + (/n[LR]$/.test(script) ? STICK_N : STICK) - 1e-6 ? (script.endsWith('L') ? 1 : -1) : 0;
      input = { paddle: prone && !pop && rider.popAt === undefined, sprint: prone && rider.sprinting && !pop, popUp: pop, steer: over, ...(held ? { compress: 1 } : {}), ...(low ? { crouch: 1 } : {}) };
    }
    // `none12p`: today's body, its push-up posture 25 cm further back, over the place where the feet land (the bundle is edited to read it; see `cheap` in the runs).
    (globalThis as Any).tryNo = Number(/b(\d)$/.exec(rider.body ?? '')?.[1] ?? 0);
    (globalThis as Any).pushBack = /p[LR]?$/.test(script) ? 0.25 : 0;
    withVariant(rider.body, () => session.step(STEP, water, input));
    if (session.phase === 'standing' && rider.standAt === undefined) rider.standAt = t;
    row(rider.seg, t, sim.solver.time, session, water, input, frame);
    if (!session.rider.attached) { rider.fellAt = t; rider.done = true; }
    if (/^(none|crouch|compress)/.test(script)) {
      if (rider.passedAt === undefined && rider.arrival !== undefined && frame.valid && frame.aheadOfCrest < -1.5 && session.phase !== 'standing') rider.passedAt = t;
      if (rider.standAt !== undefined && t - rider.standAt >= HOLD) rider.done = true;
      if (rider.passedAt !== undefined && t > rider.passedAt + 1) rider.done = true;
      if (rider.popAt === undefined && rider.standAt === undefined && t > TRIAL - 1) rider.done = true;
      if (rider.popAt !== undefined && rider.standAt === undefined && session.phase === 'prone' && t > rider.popAt + 3) rider.done = true;
    }
    if (t >= TRIAL && rider.standAt === undefined) rider.done = true;
    if (rider.done) Object.assign(segments[rider.seg], { popAt: rider.popAt ?? null, standAt: rider.standAt ?? null, fellAt: rider.fellAt ?? null, cause: session.separation ?? null });
    if (rider.done && LINES) line(rider.seg);
  };
  // The report's own wave trigger (the crest seen CREST_PROBE m seaward of the start).
  const probeZ = startZ - 36;
  const span = Math.round((0.5 * config.peakPeriod) / STEP);
  const minRise = 0.3 * config.significantHeight;
  const history: number[] = [];
  let last = Number.NEGATIVE_INFINITY;
  let waves = 0;
  const end = sim.solver.time + PERIODS * config.peakPeriod;
  while ((sim.solver.time < end && !(only && waves >= Math.max(...only))) || active.length > 0) {
    sim.step(STEP);
    const t = sim.solver.time;
    if (t < end) {
      history.push(water.surfaceAt(startX, probeZ));
      if (history.length > span) history.shift();
      const n = history.length;
      if (n >= 3 && history[n - 2] > history[n - 3] && history[n - 2] >= history[n - 1] && history[n - 2] - Math.min(...history) >= minRise && t - last > 0.4 * config.peakPeriod) {
        last = t;
        waves += 1;
        place(waves);
      }
    }
    for (let k = active.length - 1; k >= 0; k -= 1) {
      for (const rider of active[k].riders) if (!rider.done) stepRider(rider, t - active[k].placed);
      if (active[k].riders.every((rider) => rider.done)) active.splice(k, 1);
    }
  }
  finish({ mode: 'sea', swell: SWELL, seed: SEED, periods: PERIODS, waves, address: ADDRESS, options: opts, hs: config.significantHeight, tp: config.peakPeriod, start: [startX, startZ], direction });
}

if (MODE === 'flat') flatMode();
else if (MODE === 'states') statesMode();
else seaMode();
