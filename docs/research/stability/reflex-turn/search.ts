/**
 * **3.7c** (`../reflex-turn/README.md` §0.2): 3.7b's probe with two changes, marked `3.7c`: the score `scoreTurn` (a
 * lasting ride scores fully only if it turns) and rule 10's floor on the lean part.
 *
 * **3.7a** (`../look-ahead/README.md` §0.2): 3.6y's probe, copied, with one addition, named `3.7a` below: with AHEAD=on,
 * a read-only `ahead` row per ride, what the rider can see of the sea ahead on the same tick as the `sense` row (the
 * stick's first control tick past the deadband). The board's pose is read on that tick (in the `PredictiveController.tick`
 * wrapper); the sea is sampled with `SurfWater.surfaceAt` and `sampleAt` right after that ride's step returns, when the
 * sea is still the state the tick saw (in the bench's drive the sea steps before every rider and no rider pushes it; in
 * the test-wave drive the runner steps the sea before the rider) and the bodies' sample time is back at 0. The row is
 * emitted apart from the ride's rows, so their hashes stay 3.6y's. Nothing else changed.
 *
 * **3.6y** (`../plan-library/README.md` §0.2): 3.6x's probe, copied, with three additions, each named `3.6y` below:
 * a search may free only the two commands (`#cmd`, Part 1b); `MODE=matrix` rides every given plan on every given side
 * (Part 2); and a read-only `sense` row records what the balance controller has on the stick's first control tick past
 * the deadband (Part 3). Nothing else changed.
 *
 * **3.6x's search probe** (`docs/research/stability/turn-search/README.md` §0.4): one process per Canyon Big wave. It
 * spins the sea up and rides it to the wave's placement exactly as the organic drive of 3.6w's probe (`../less-stick/probe.ts`,
 * `organicMode`) does, keeps the sea there (`SurfZoneSimulation.exportState`), and then runs generations: each restores
 * that sea (from the second on), places on the wave one no-plan control rider per script and λ riders per search, each
 * with its own planned turn (`src/physics/plannedTurn.ts`, the 16 values scaled by their bounds), rides them all on the
 * one sea (riders read the water and never push it) to the hold or the fall, scores them (`score`, registered in the
 * README) and updates each search's CMA-ES. `MODE=replay` rides given plans on a fresh sea (no restore), with the
 * controls.
 *
 * The rows: 3.6w's probe's `stand`, `f` and `o` rows, unchanged (the o row adds the plan's parts `pA`, `pT`, `pL`, `pTa`,
 * toward the steer, rad / N·m / deg / rad, on planned riders; planned riders' rows carry `rid`); the control riders' rows
 * of the first generation in full; every ride that improves its search's best, in full; per ride a `ride` row, per
 * generation and search a `gen` row, and per generation a `ctl` row (the control's rows' hash against the first's).
 *
 *   env MODE=search SEED=3 WAVE=3 SEARCHES='compress:left#1#6.431' LAMBDA=16 SIGMA=0.3 RIDES=400 OUT=<f> node --max-old-space-size=3200 search.mjs
 *   env MODE=replay SEED=3 WAVE=3 PLANS=<plans.json> OUT=<f> node --max-old-space-size=3200 search.mjs
 *
 * The shared helpers below (the scripts, the rows) are 3.6w's probe's, copied unchanged.
 */
import '../../../../scripts/stability-location';
import { createHash } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { appendFileSync, existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { TEST_WAVE_STARTS, testWaveOverrides } from '../../../../src/game/testWave';
import { AttachedRider } from '../../../../src/physics/AttachedRider';
import { BoardBody as BoardBodyClass } from '../../../../src/physics/BoardBody';
import { stanceRoom } from '../../../../src/physics/humanBalance';
import { WOBBLE, wobbleOff } from '../../../../src/physics/wobbleKnobs';
import { PLAN_BOUNDS, PLAN_BOUNDS_ALL, PLAN_FREE, PLAN_VALUES, PLAN_VALUES_POSTURE, PlannedTurn } from '../../../../src/physics/plannedTurn';
import { PredictiveController } from '../../../../src/physics/predictiveBalance';
import { record, restore } from './restore';
import type { BoardBody } from '../../../../src/physics/BoardBody';
import { PhysicalSurfWater } from '../../../../src/physics/PhysicalSurfWater';
import { RideSession, type RiderPlacement } from '../../../../src/physics/RideSession';
import { createWaterSample, type SurfWater } from '../../../../src/physics/SurfWater';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../../../../src/physics/takeOffCue';
import { WaveFrameGauge, type WaveFrame } from '../../../../src/physics/waveFrame';
import { SURF_ZONE_STEP, SurfZoneRunner, type RideRequest } from '../../../../src/wave/SurfZoneRunner';
import { SurfZoneSimulation, rideLineupAlong, rideLineupOffset, type SurfZoneConfig } from '../../../../src/wave/SurfZoneSimulation';
import { TEST_WAVE, type TestWaveMode } from '../../../../src/wave/testWave';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const DEG = 180 / Math.PI;
const STEP = 1 / 60;
const G = 9.81;
const OWNER = '?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on';
const MODE = process.env.MODE ?? 'search';
const EXTRA = process.env.EXTRA ?? '&cueLater=on&plantFloor=6';
const C_AT = Number(process.env.C_AT ?? 0.2);
const TURN_AT = Number(process.env.TURN_AT ?? 1.0);
const TURN_FOR = Number(process.env.TURN_FOR ?? 1.0);
const HOLD = Number(process.env.HOLD ?? 5);
const TRIM_SPEED = Number(process.env.TRIM_SPEED ?? 4.4);
const OUT = process.env.OUT;
if (OUT) writeFileSync(OUT, '');
// 3.6c: the diagnostic knobs, set before anything is built.
for (const pair of (process.env.KNOBS ?? '').split(',').filter(Boolean)) {
  const [k, v] = pair.split('=');
  if (!(k in WOBBLE)) throw new Error(`unknown knob ${k}`);
  (WOBBLE as Record<string, number>)[k] = Number(v);
}
const KNOBS = { ...WOBBLE, off: wobbleOff() };
const BARE = process.env.BARE === 'on';
const r = (x: number | undefined | null, n = 4): number | null => (typeof x === 'number' && Number.isFinite(x) ? Number(x.toFixed(n)) : null);
const emit = (line: unknown): void => {
  if (OUT) appendFileSync(OUT, `${JSON.stringify(line)}\n`);
  else process.stdout.write(`${JSON.stringify(line)}\n`);
};

// ---------------------------------------------------------------------------------------------------------------
// The scripts.
// ---------------------------------------------------------------------------------------------------------------
type Stance = 'none' | 'crouch' | 'compress' | 'snap';
interface Script { name: string; stance: Stance; steer: number; trim: 'none' | 'release'; twin: boolean; shape: 'step' | 'ramp' | 'in' | 'out'; letGo?: number; pattern?: 'rev' | 'long'; turnFor?: number }
function parseScript(full: string): Script {
  // 3.6b amendment 0.11: `<script>~ramp|~in|~out`, the steer's shape (the keys' AxisRamp in and out, in only, out only).
  const [name, shape] = full.split('~');
  if (shape !== undefined && !['ramp', 'in', 'out'].includes(shape)) throw new Error(`unknown shape in ${full}`);
  // 3.6w: `<stance>@<L>:left|right` and `hisway@<L>:left|right`, the bench's drive with the full stick held L s (0.5 or
  // 0.75) from TURN_AT in place of TURN_FOR; the name keeps its `:left|right` ending, so the report's steer sign reads it.
  const at = /^(compress|crouch|hisway)@(0\.5|0\.75)(:left|:right)$/.exec(name);
  if (name.includes('@') && !at) throw new Error(`unknown length in ${full}`);
  const base = parseScriptBase(at ? `${at[1]}${at[3]}` : name);
  return { ...base, name: full, shape: (shape ?? 'step') as Script['shape'], ...(at ? { turnFor: Number(at[2]) } : {}) };
}
function parseScriptBase(name: string): Omit<Script, 'shape'> {
  if (name === 'twin') return { name, stance: 'none', steer: 0, trim: 'none', twin: true };
  if (name === 'hisway') return { name, stance: 'compress', steer: 0, trim: 'release', twin: false };
  if (name === 'hisway:left' || name === 'hisway:right') return { name, stance: 'compress', steer: name.endsWith('left') ? 1 : -1, trim: 'release', twin: false };
  // 3.6c (M7): his way with Compress let go `x` s before the steer (`release0.4:left`), or riding straight (`release0.4`).
  const rel = /^release(0|0\.2|0\.4|0\.6)(?::(left|right))?$/.exec(name);
  if (rel) return { name, stance: 'compress', steer: rel[2] === 'left' ? 1 : rel[2] === 'right' ? -1 : 0, trim: 'release', twin: false, letGo: Number(rel[1]) };
  const [stance, way] = name.split(':');
  if (!['none', 'crouch', 'compress', 'snap'].includes(stance)) throw new Error(`unknown stance in ${name}`);
  // 3.6j: the reversal and the continued turn (left first), deciding nothing.
  if (way === 'rev' || way === 'long') return { name, stance: stance as Stance, steer: 1, trim: 'none', twin: false, pattern: way };
  const steer = way === 'straight' ? 0 : way === 'left' ? 1 : way === 'right' ? -1 : Number.NaN;
  if (!Number.isFinite(steer)) throw new Error(`unknown steer in ${name}`);
  return { name, stance: stance as Stance, steer, trim: 'none', twin: false };
}
/** The stance and steer fields a script sends now (only nonzero ones, as the probes send them). */
/** The keys' ramp (`src/game/InputAxes.ts` AxisRamp, RAMP_TIME 0.2 s), per ride, for the shaped steers. */
const RAMP_TIME = 0.2;
const ramps = new WeakMap<object, { v: number }>();
function stanceInput(script: Script, standing: boolean, since: number, held = standing, key?: object): Record<string, number> {
  const out: Record<string, number> = {};
  if (script.stance !== 'none' && held && since >= C_AT && !(script.letGo !== undefined && since >= TURN_AT - script.letGo)) out[script.stance] = 1;
  // 3.6w: the script's own length, if it has one; otherwise TURN_FOR, as before.
  const span = script.pattern ? 2 * TURN_FOR : script.turnFor ?? TURN_FOR;
  const sign = script.pattern === 'rev' && since >= TURN_AT + TURN_FOR ? -1 : 1;
  const target = script.steer !== 0 && standing && since >= TURN_AT && since < TURN_AT + span ? sign * script.steer : 0;
  if (script.shape === 'step' || key === undefined) {
    if (target !== 0) out.steer = target;
    return out;
  }
  let ramp = ramps.get(key);
  if (!ramp) { ramp = { v: 0 }; ramps.set(key, ramp); }
  const rising = target !== 0 && (Math.abs(target) > Math.abs(ramp.v) || Math.sign(target) !== Math.sign(ramp.v));
  const eased = script.shape === 'ramp' || (script.shape === 'in' && target !== 0 && rising) || (script.shape === 'out' && !rising);
  if (eased) {
    const step = STEP / RAMP_TIME;
    const gap = target - ramp.v;
    ramp.v = Math.abs(gap) <= step ? target : ramp.v + Math.sign(gap) * step;
  } else ramp.v = target;
  if (ramp.v !== 0) out.steer = ramp.v;
  return out;
}
/** 3.5z's `cueCTv` trim (`take-off-stall.ts` `trimOf`), verbatim for that script. */
const vSample = createWaterSample();
const released = new WeakSet<object>();
function trimOf(script: Script, standing: boolean, since: number, session: RideSession, water: SurfWater): number {
  if (!standing || since < 0 || script.trim !== 'release') return 0;
  if (released.has(session)) return 0;
  if (speedThroughWater(session.board, water, vSample) >= TRIM_SPEED) { released.add(session); return 0; }
  return 1;
}

// ---------------------------------------------------------------------------------------------------------------
// The read-only rows.
// ---------------------------------------------------------------------------------------------------------------
/** M2: substeps whose coupled contact was infeasible (`settleStanding` false), per rider, read through a wrapper. */
const infeasible = new Map<AttachedRider, number>();
{
  const AR = AttachedRider.prototype as Any;
  const settleStanding = AR.settleStanding;
  AR.settleStanding = function (this: AttachedRider, ...a: unknown[]): boolean {
    const ok = settleStanding.apply(this, a) as boolean;
    if (!ok) infeasible.set(this, (infeasible.get(this) ?? 0) + 1);
    return ok;
  };
}
const sample = createWaterSample();
function vThrough(board: BoardBody, water: SurfWater): { vW: number; ux: number; uz: number } {
  const under = water.sampleAt(board.position.x, board.position.y, board.position.z, sample);
  const flowX = under.outsideDomain ? 0 : under.flowX;
  const flowZ = under.outsideDomain ? 0 : under.flowZ;
  const ux = board.velocity.x - flowX;
  const uz = board.velocity.z - flowZ;
  return { vW: Math.hypot(ux, uz), ux, uz };
}
function frameRow(session: RideSession, water: SurfWater, input: Record<string, unknown>): Record<string, unknown> {
  const board = session.board;
  const rd = session.rider as Any;
  const { vW, ux, uz } = vThrough(board, water);
  const W = (board.mass + rd.mass) * G;
  const u = Math.hypot(ux, uz);
  const froth = u > 1e-6 ? ((board.forces as Any).froth.x * ux + (board.forces as Any).froth.z * uz) / u / W : 0;
  const out: Record<string, unknown> = {
    ph: session.phase, at: rd.attached ? 1 : 0, vW: r(vW, 3), vG: r(Math.hypot(board.velocity.x, board.velocity.z), 3),
    crs: r(Math.atan2(board.velocity.x, board.velocity.z) * DEG, 3), yaw: r(board.angularVelocity.y * DEG, 3), fr: r(froth, 4),
    st: input.steer ?? 0, tr: input.trim ?? 0, sc: input.crouch ?? input.compress ?? input.snap ?? 0,
  };
  if (rd.attached && session.phase === 'standing') {
    const lim = rd.balanceLimits;
    const sup = rd.support as { xMin: number; xMax: number; zMin: number; zMax: number };
    const s = rd.human.state;
    const midX = (sup.xMin + sup.xMax) / 2;
    const midZ = (sup.zMin + sup.zMax) / 2;
    const headX = 1 - Math.abs(rd.desiredCop.x - midX) / ((sup.xMax - sup.xMin) / 2);
    const pastZ = Math.max(0, s.along - (sup.zMax - midZ), -s.along - (midZ - sup.zMin));
    const m2 = infeasible.get(session.rider) ?? 0;
    Object.assign(out, {
      res: r(rd.balanceReserve, 5), mg: r(lim.margin, 4), gr: r(lim.grip, 4), kn: r(lim.knee, 4), lim: lim.limit,
      m1: headX <= 0 ? 1 : 0, m2: m2 > 0 ? 1 : 0, m3: s.beyond ? 1 : 0, mf: pastZ > 0 ? 1 : 0,
    });
  }
  infeasible.set(session.rider, 0);
  return out;
}
const PROBE = (process.env.PROBE ?? 'on') !== 'off';
if (PROBE) {
  (BoardBodyClass as Any).yawLedger = true;
  (BoardBodyClass as Any).rollLedger = true;
  // 3.6c (M1): the yaw ledger booked closed (`yawLedgerClosed`); `duplicate` carries what the shipped one adds.
  (BoardBodyClass as Any).yawLedgerClosed = true;
}
/**
 * 3.6c: per-step sums over the substeps, read in a wrapper of `finish` (which runs once a substep after the board has
 * moved): the twist joint's active work −τ_a θ̇_t h (J; τ_a `twistBody.active`, θ̇_t the twist's rate after the solve),
 * the passive spring's and damper's (−kθ θ̇ h, −cθ̇² h), and the twist's reaction on the board, τ_b about the leg's line
 * projected on the world's up, as an angular impulse (N·m·s). Read only: the wrapper calls the original and reads.
 */
interface Sums { wAct: number; wK: number; wC: number; jTw: number; h: number; n: number }
const sums = new Map<AttachedRider, Sums>();
{
  const AR = AttachedRider.prototype as Any;
  const finish = AR.finish;
  AR.finish = function (this: Any, h: number, board: Any): unknown {
    const tb = this.twistBody;
    const coupled = PROBE && tb.coupled && tb.inertia > 0;
    const active = tb.active;
    const angle0 = tb.angle;
    const out = finish.call(this, h, board);
    if (coupled) {
      let m = sums.get(this);
      if (!m) { m = { wAct: 0, wK: 0, wC: 0, jTw: 0, h: 0, n: 0 }; sums.set(this, m); }
      const rate = tb.rate;
      const mid = (angle0 + tb.angle) / 2;
      m.wAct += -active * rate * h;
      m.wK += -this.twistStiffness * mid * rate * h;
      m.wC += -this.twistDamping * rate * rate * h;
      m.jTw += tb.torque * this.up.y * h;
      m.h += h;
      m.n += 1;
    }
    return out;
  };
}
const qc = new Vector3();
/** 3.6c's read-only `w` row (README §0.3): the closed yaw ledger, the roll ledger, the twist, the leg, the ankle, the capture point, the depths. */
function wobbleRow(session: RideSession, step: number): Record<string, unknown> | null {
  if (!PROBE) return null;
  const rd = session.rider as Any;
  const board = session.board as Any;
  if (!rd.attached || session.phase !== 'standing') { sums.delete(session.rider); return null; }
  const y = board.yaw, q = board.roll;
  const tb = rd.twistBody;
  const leg = rd.leg;
  const s = rd.human.state;
  const sup = rd.support as { xMin: number; xMax: number };
  const along = qc.set(0, 0, 1).applyQuaternion(board.orientation);
  const p = board.angularVelocity.dot(along);
  const m = sums.get(session.rider) ?? { wAct: 0, wK: 0, wC: 0, jTw: 0, h: 0, n: 0 };
  sums.delete(session.rider);
  const held = Math.max(0, rd.heldDepth ?? 0);
  const yd = rd.yawDepth as number;
  const inv = qa.copy(board.velocity);
  const local = inv.applyQuaternion(board.orientation.clone().invert());
  const pf = rd.pairFelt as Vector3;
  return {
    yB: r(y.buoyancy, 3), yP: r(y.pressure, 3), yAm: r(y.addedMass, 3), yRad: r(y.radiation, 3), yFr: r(y.friction, 3), yBed: r(y.bed, 3),
    yFin: r(y.fins, 3), yRail: r(y.rails, 3), yFro: r(y.froth, 3), ySuc: r(y.suction, 3), yGy: r(y.gyro, 3), yRid: r(y.rider, 3), yTot: r(y.total, 3), yDup: r(y.duplicate, 3),
    qB: r(q.buoyancy, 3), qP: r(q.pressure, 3), qAm: r(q.addedMass, 3), qRad: r(q.radiation, 3), qFr: r(q.friction, 3), qBed: r(q.bed, 3),
    qFin: r(q.fins, 3), qRail: r(q.rails, 3), qFro: r(q.froth, 3), qSuc: r(q.suction, 3), qGy: r(q.gyro, 3), qRid: r(q.rider, 3), qTot: r(q.total, 3),
    p: r(p, 5), om: r(board.angularVelocity.y, 5), uy: r(rd.up.y, 5), turn: r(rd.up.dot(board.angularVelocity), 5),
    twA: r(tb.angle, 5), twR: r(tb.rate, 5), twAct: r(tb.active, 4), twT: r(tb.torque, 4), twU: r(tb.upper, 5), twI: r(tb.inertia, 4), held: r(rd.heldTwist, 4),
    low: r(rd.yawInertia - tb.beta, 4), grip: r(0.9 * Math.max(0, rd.legLoad) * 0.315, 3),
    wAct: r(m.wAct, 6), wK: r(m.wK, 6), wC: r(m.wC, 6), jTw: r(m.jTw, 6), sH: r(m.h, 6), sN: m.n,
    lr: r(leg.rest, 5), le: r(leg.extension, 5), lv: r(leg.rate, 5), lf: r(leg.force, 2), lL: r(rd.legLoad, 2), lk: r(rd.legStiffness, 1), lrr: r(rd.restRate, 5), lh: r(leg.height, 4),
    aT: r(rd.ankleTorque, 3), aRest: r(rd.ankleRest, 5), ank: r(rd.bank.angle, 5), swT: r(rd.swingTorque, 3), sw: r(rd.swing.angle, 5),
    cA: r(s.across, 5), cPA: r(s.pointAcross, 5), cSA: r(s.speedAcross, 5), cTA: r(s.tiltAcross, 5), cOA: r(s.offsetAcross, 5), cFA: r(s.feltAcross, 5),
    cH: r(s.height, 4), cW: r(s.omega, 4), cR: r(s.reach, 5), cM: r(s.margin, 5), cT: s.toward, cHalf: r((sup.xMax - sup.xMin) / 2, 5), cPast: r(s.pastAcross, 5),
    cAl: r(s.along, 5), bey: s.beyond ? 1 : 0, wp: s.weightPast ? 1 : 0, fz: rd.human.frozen ? 1 : 0,
    hd: r(held, 4), yd: r(yd, 4), kt: r(stanceRoom(held, rd.stanceReach).kneeTravel, 4), ktY: r(stanceRoom(yd, rd.stanceReach).kneeTravel, 4), kn: r(rd.human.knees, 4),
    vx: r(local.x, 4), vz: r(local.z, 4), pfX: r(pf.x, 4), pfY: r(pf.y, 4), pfZ: r(pf.z, 4), ffin: r(board.forces.fins.length(), 2), nS: rd.predictor?.senses?.length ?? null, step,
  };
}
const qa = new Vector3();
const qb = new Vector3();
/** 3.6j: whether the ankle's rest command sits at its bound (`predictiveBank`'s clamp: the range one way, the rail's bite the other). */
function atRange(wanted: number, rail: number, range: number, room: number): number {
  const lo = rail > 0 ? -room : -range;
  const hi = rail > 0 ? range : room;
  return wanted <= lo + 1e-9 || wanted >= hi - 1e-9 ? 1 : 0;
}
/** 3.6b's read-only onset row (README §0.3): everything in the rider's own signs except where noted. */
function onsetRow(session: RideSession): Record<string, unknown> | null {
  if (!PROBE) return null;
  const rd = session.rider as Any;
  const board = session.board as Any;
  if (!rd.attached || session.phase !== 'standing') return null;
  const side = qa.set(1, 0, 0).applyQuaternion(rd.heading);
  const up = qb.set(0, 1, 0).applyQuaternion(board.orientation);
  const roll = Math.atan2(up.dot(side), up.y);
  const wu = rd.waterUp as Vector3;
  const rail = roll - Math.atan2(wu.dot(side), wu.y);
  const fwd = qa.set(0, 0, 1).applyQuaternion(board.orientation);
  const hdg = Math.atan2(fwd.x, fwd.z);
  const pr = rd.predictor;
  const ref = pr?.reference?.x ?? [];
  const xh = pr?.predicted ?? [];
  const lp = rd.leanProbe ?? {};
  const tb = rd.twistBody ?? {};
  const y = board.yaw, rl = board.roll;
  const depth = Math.max(0, rd.heldDepth ?? 0);
  return {
    hdg: r(hdg * DEG, 3), roll: r(roll * DEG, 3), rail: r(rail * DEG, 3), bank: r(rd.bank.angle * DEG, 3), bankRate: r(rd.bank.rate * DEG, 2),
    ask: r(rd.leanAsked * DEG, 3), cap: r(lp.cap * DEG, 3), want: r(lp.want * DEG, 3), vS: r(lp.speedThrough, 3), pl: lp.planing,
    aRaw: r(rd.heldAnkleRaw, 5), aRest: r(rd.ankleRest, 5), aRoom: r(rd.ankleRoom, 5), aBite: r(rd.ankleBite, 5),
    sw: r(rd.swing.angle, 4), swR: r(rd.swing.rate, 3), swT: r(rd.swingTorque, 2), hip: r(stanceRoom(depth, rd.stanceReach).hipRange, 3),
    tw: r(rd.heldTwist, 3), twA: r(tb.angle, 4), twAct: r(tb.active, 3),
    rRoll: r(-(ref[0] ?? NaN) * DEG, 3), rBank: r(-(ref[2] ?? NaN) * DEG, 3), rYaw: r(-(ref[4] ?? NaN) * DEG, 3),
    rRollR: r(-(ref[1] ?? NaN) * DEG, 3), rBankR: r(-(ref[3] ?? NaN) * DEG, 3), eOn: rd.entryOn ? 1 : 0, plOn: pr?.plan?.on ? 1 : 0,
    uA: r(pr?.sent?.[0], 5), uT: r(pr?.sent?.[1], 3),
    pRoll: r(-(xh[0] ?? NaN) * DEG, 3), pBank: r(-(xh[2] ?? NaN) * DEG, 3), pYaw: r(-(xh[4] ?? NaN) * DEG, 3),
    sRail: r(rd.schedRail * DEG, 3), dep: r(depth, 4), yd: r(rd.yawDepth, 4),
    fL: r(rd.feltLean * DEG, 3), fLs: r(-(pr?.feltSensed ?? 0) * DEG, 3), tA: r(rd.tiltAsked * DEG, 3), tR: r((roll - rd.bank.angle) * DEG, 3),
    uRaw: r(pr?.raw?.[0], 5), aSat: atRange(rd.heldAnkleRaw - (rd.anklePlumb ?? 0) * roll, rail, rd.ankleRoom, rd.ankleBite), frOn: pr?.freeOn ? 1 : 0,
    yRails: r(y.rails, 2), yFins: r(y.fins, 2), yPress: r(y.pressure, 2), yRider: r(y.rider, 2), yTot: r(y.total, 2), yFr: r(y.friction, 2), yAm: r(y.addedMass, 2),
    rRails: r(rl.rails, 2), rFins: r(rl.fins, 2), rPress: r(rl.pressure, 2), rRider: r(rl.rider, 2), rTot: r(rl.total, 2), rBuoy: r(rl.buoyancy, 2),
    asF: r(rd.assistForce.length(), 3), loF: r(rd.leanOutForce.length(), 3), cyF: r(rd.carryForce?.length?.() ?? 0, 3),
    // 3.6t, read only: the board's slip through the water (β, deg, the model's sign, exactly as 3.6d's twin probe logs it),
    // the feet's torque over the soles' moment (|ankleTorque| / soleBound(), checked not enforced on his address) and the
    // twist's raw command (N·m, the model's sign).
    beta: r(slipOf(rd) * DEG, 3), fTq: r(feetOver(rd), 4), uRawT: r(pr?.raw?.[1], 3),
    // 3.6u, read only (3.6s's fields): the reference's and the prediction's slip (rad, the model's sign).
    rSlip: r(ref[5], 6), pSlip: r(xh[5], 6),
    // 3.6w, read only: whether the slip share acted on the controller's last tick.
    sOn: pr?.slipOn ? 1 : 0,
  };
}

const sfw = new Vector3();
const slf = new Vector3();
/** 3.6d's β (`response-probe.ts`): the board's velocity through the water against the rider's heading, rad, the model's sign. */
function slipOf(rd: Any): number {
  sfw.set(0, 0, 1).applyQuaternion(rd.heading);
  slf.set(1, 0, 0).applyQuaternion(rd.heading);
  const bv = rd.boardVelocity as Vector3;
  const wf = rd.waterFlow as { x: number; z: number };
  const vx = bv.x - wf.x, vz = bv.z - wf.z;
  return Math.atan2(-(vx * slf.x + bv.y * slf.y + vz * slf.z), vx * sfw.x + bv.y * sfw.y + vz * sfw.z);
}
/** The feet's torque over the soles' moment (`AttachedRider.soleBound`, a pure read); NaN with no load. */
function feetOver(rd: Any): number {
  const b = rd.soleBound();
  return b > 0 ? Math.abs(rd.ankleTorque) / b : Number.NaN;
}

/** The switches the address asks for, as the config built them (`canyonWaves=true` is `canyonBed: 'b'`). */
function printedSwitches(search: string, config: Record<string, unknown>): Record<string, { asked: string; built: string | null }> {
  const out: Record<string, { asked: string; built: string | null }> = {};
  for (const [k, v] of new URLSearchParams(search)) {
    const built = k === 'canyonWaves' ? (config.canyonBed === 'b' ? 'true' : String(config.canyonBed ?? null)) : config[k] === undefined || config[k] === null ? null : String(config[k]);
    out[k] = { asked: v, built };
  }
  return out;
}


const RIDER_KEYS = [
  'stroke', 'swim', 'extension', 'duckBody', 'snap', 'snapQuick', 'snapPivot', 'snapRecentre', 'snapDepth', 'snapStamp',
  'agile', 'legDrive', 'hull', 'railSuction', 'compressPull', 'carveFlex', 'snapLegs', 'snapCross', 'legPower', 'rider',
  'feltFrame', 'kneeRoom', 'stanceReach', 'ankleLimit', 'ankleRange', 'bankClamp', 'bodyBank', 'askCap', 'stanceDeep',
  'deepen', 'armCarry', 'trunk', 'buoyFrame', 'waterHeel', 'mountAgree', 'riderBody', 'riderCost', 'plantFloor', 'plantSpeed',
  'deckHollow', 'snapUpturn', 'swing', 'faceTrim', 'holdLine', 'slowStand', 'leanPace', 'turnGains', 'pushAnkle', 'pushTwist', 'wobbleNotch', 'turnAim', 'turnPlan', 'notchScope', 'turnFirst', 'deepPicture', 'slipAim', 'deepScope', 'slipShare', 'slipEnd',
] as const;

// ---------------------------------------------------------------------------------------------------------------
// 3.6y (README §0.2, Part 3): what the balance controller has on the stick's first control tick past the deadband.
// Read only: `predictiveBank` is wrapped to know whose tick runs, and `PredictiveController.tick` to copy its arguments
// and, after it, the filter's estimate (`estimate`, the state `steps` ticks ago and the bias, as updated on that tick)
// and its prediction of the state now (`predicted`); each wrapper calls the original with the same `this` and
// arguments and returns its result. The tick is the first on which the rider's stick is past STEER_DEADBAND (0.05),
// the condition `AttachedRider.planTick` latches a plan on. One `sense` row per ride, emitted at once (not in the
// ride's own rows, so their hashes stay 3.6x's). On with MODE=matrix, or SENSE=on.
// ---------------------------------------------------------------------------------------------------------------
const SENSE_DEADBAND = 0.05;
const SENSE = (process.env.SENSE ?? (MODE === 'matrix' ? 'on' : 'off')) === 'on';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const senseOf = new Map<AttachedRider, { ride: any; wave: number; done: boolean }>();
let senseNow = 0;
let senseRider: Any = null;
if (SENSE) {
  const AR = AttachedRider.prototype as Any;
  const bank = AR.predictiveBank;
  AR.predictiveBank = function (this: Any, ...a: unknown[]): unknown {
    const prev = senseRider;
    senseRider = this;
    try { return bank.apply(this, a); } finally { senseRider = prev; }
  };
  const PC = PredictiveController.prototype as Any;
  const tick = PC.tick;
  PC.tick = function (this: Any, ...a: Any[]): unknown {
    const rd = senseRider;
    const info = rd ? senseOf.get(rd) : undefined;
    const first = info !== undefined && !info.done && Math.abs(rd.steer) > SENSE_DEADBAND;
    const before = first ? (this.estimate as number[]).slice() : null;
    const out = tick.apply(this, a);
    if (first) {
      info.done = true;
      const ride = info.ride;
      // 3.7a: the board's pose on this tick, for the `ahead` row (sampled after the ride's step, `flushAhead`).
      if (AHEAD && ride.session) {
        const board = ride.session.board as Any;
        const fwd = new Vector3(0, 0, 1).applyQuaternion(board.orientation);
        aheadPending.set(rd, { ride, wave: info.wave, t: senseNow, x: board.position.x, y: board.position.y, z: board.position.z, psi: Math.atan2(fwd.x, fwd.z), side: Math.sign(rd.steer) });
      }
      emit({
        kind: 'sense', script: ride.script.name, wave: info.wave, t: senseNow, tS: ride.standAt === undefined ? null : senseNow - ride.standAt, ...(ride.x === null ? {} : { rid: ride.tag }),
        sense: Array.from(a[0] as ArrayLike<number>), speed: a[1], depth: a[2], bankAsked: a[3], twistAsked: a[4], limits: a[5], rail: a[6], tilt: a[7], face: a[8],
        hold: a[9] ?? null, entryOn: a[10] ?? null, stickHeld: a[12] ?? null,
        estBefore: before, est: (this.estimate as number[]).slice(), predicted: (this.predicted as number[]).slice(), ticks: this.ticks,
        sent: (this.sent as number[]).slice(), planned: (this.planned as number[]).slice(), steer: rd.steer, leanAsked: rd.leanAsked, twistAskedRider: rd.twistAsked,
      });
    }
    return out;
  };
}
// ---------------------------------------------------------------------------------------------------------------
// 3.7a (README §0.2): the `ahead` row. On with AHEAD=on (it needs SENSE=on: the same tick).
// The board's frame is horizontal: f = its heading (the deck's long axis, (0,0,1) in the board's orientation, projected
// on the horizontal: ψ = atan2(f.x, f.z), the `o` row's `hdg`); s = the stick's sign on the tick (+1 left, which turns
// ψ up, −1 right); u45 = f turned by s·45° toward the stick's side, l = f turned by s·90°. η(x, z) = `surfaceAt`;
// the slope along a unit u = ∇η·u, with ∇η = (`slopeX`, `slopeZ`) of `sampleAt` at that point. p = the board's position.
// The 15 registered features (README §0.2, amendment 1):
//   aH1..aH4 = η(p + d·f) − η(p), d = 1, 2, 3, 4 m;   aS1..aS4 = ∇η(p + d·f)·f;
//   tH2, tH4 = η(p + d·u45) − η(p), d = 2, 4 m;      tS2, tS4 = ∇η(p + d·u45)·u45;
//   sAlong = ∇η(p)·f;  sAcross = ∇η(p)·l;  hLow = η(p) − min η over p + r(sin θ, cos θ), r = 0..5 m by 1, θ = k·22.5°.
// Beside (not features): the pose, η(p), the board's height above it, and the samples' regime and breaking.
// ---------------------------------------------------------------------------------------------------------------
const AHEAD = (process.env.AHEAD ?? 'off') === 'on';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const aheadPending = new Map<AttachedRider, { ride: any; wave: number; t: number; x: number; y: number; z: number; psi: number; side: number }>();
const aheadSample = createWaterSample();
function flushAhead(rider: AttachedRider, water: SurfWater): void {
  const p = aheadPending.get(rider);
  if (!p) return;
  aheadPending.delete(rider);
  const eta = (x: number, z: number): number => water.surfaceAt(x, z);
  const slope = (x: number, z: number, ux: number, uz: number): { s: number; regime: string; breaking: number } => {
    const o = water.sampleAt(x, eta(x, z), z, aheadSample);
    return { s: o.slopeX * ux + o.slopeZ * uz, regime: o.regime, breaking: o.breaking };
  };
  const dir = (a: number): [number, number] => [Math.sin(a), Math.cos(a)];
  const [fx, fz] = dir(p.psi);
  const [ux, uz] = dir(p.psi + p.side * Math.PI / 4);
  const [lx, lz] = dir(p.psi + p.side * Math.PI / 2);
  const e0 = eta(p.x, p.z);
  const feats: Record<string, number> = {};
  const beside: Record<string, unknown> = {};
  for (const d of [1, 2, 3, 4]) {
    const x = p.x + d * fx, z = p.z + d * fz;
    feats[`aH${d}`] = eta(x, z) - e0;
    const s = slope(x, z, fx, fz);
    feats[`aS${d}`] = s.s;
    beside[`aB${d}`] = [s.regime, s.breaking];
  }
  for (const d of [2, 4]) {
    const x = p.x + d * ux, z = p.z + d * uz;
    feats[`tH${d}`] = eta(x, z) - e0;
    const s = slope(x, z, ux, uz);
    feats[`tS${d}`] = s.s;
    beside[`tB${d}`] = [s.regime, s.breaking];
  }
  const under = slope(p.x, p.z, fx, fz);
  feats.sAlong = under.s;
  feats.sAcross = slope(p.x, p.z, lx, lz).s;
  let low = e0;
  for (let rr = 1; rr <= 5; rr += 1) for (let k = 0; k < 16; k += 1) {
    const [cx, cz] = dir((k * Math.PI) / 8);
    low = Math.min(low, eta(p.x + rr * cx, p.z + rr * cz));
  }
  feats.hLow = e0 - low;
  const ride = p.ride;
  emit({
    kind: 'ahead', script: ride.script.name, wave: p.wave, t: p.t, tS: ride.standAt === undefined ? null : p.t - ride.standAt, ...(ride.x === null ? {} : { rid: ride.tag }),
    side: p.side, x: p.x, y: p.y, z: p.z, psi: p.psi, eta: e0, above: p.y - e0, under: [under.regime, under.breaking], feats, ...beside,
  });
}

/** The report's `lastRun` (`stability-report.ts`), verbatim in its rule: the onset of the last run of hit frames. */
function lastRunOf(frames: Any[], hit: (f: Any) => boolean): number | null {
  const BRIDGE = 0.05;
  if (frames.length === 0) return null;
  const end = frames[frames.length - 1].tS as number;
  let last = -1;
  for (let i = frames.length - 1; i >= 0; i -= 1) if (hit(frames[i])) { last = i; break; }
  if (last < 0 || end - frames[last].tS > BRIDGE + 1e-9) return null;
  let onset = frames[last].tS as number;
  let prevHit = onset;
  for (let i = last - 1; i >= 0; i -= 1) {
    if (!hit(frames[i])) continue;
    if (prevHit - frames[i].tS > BRIDGE + STEP + 1e-9) break;
    onset = frames[i].tS;
    prevHit = onset;
  }
  return onset;
}
/** The report's escape (the last run of any escape mark, else the fall) and its least froth drag before it, from f rows. */
function frothOf(rows: string[]): { frothMin: number | null; escapeAt: number | null } {
  const standing = rows.filter((x) => x.startsWith('{"kind":"f"')).map((x) => JSON.parse(x)).filter((f) => typeof f.res === 'number');
  const fellRow = rows.filter((x) => x.startsWith('{"kind":"f"')).map((x) => JSON.parse(x)).find((f) => f.at === 0);
  const fellAt = fellRow ? fellRow.tS : standing.length ? standing[standing.length - 1].tS : 0;
  const escape = lastRunOf(standing, (f) => f.m1 || f.m2 || f.m3 || f.mf);
  const escapeAt = Number((escape ?? fellAt).toFixed(4));
  const before = standing.filter((f) => f.tS >= 0 && f.tS <= escapeAt + 1e-9);
  return { frothMin: Number(Math.min(0, ...before.map((f) => f.fr)).toFixed(4)), escapeAt };
}

// ---------------------------------------------------------------------------------------------------------------
// 3.6x: the search (README §0.4-§0.5). CMA-ES over a planned turn's 16 values, scaled by their bounds, per case.
// ---------------------------------------------------------------------------------------------------------------
/** A small seeded generator (mulberry32) and its normals (Box-Muller), so a search is reproducible from its seed. */
function rng(seed: number): { u: () => number; n: () => number } {
  let a = seed >>> 0;
  const u = (): number => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  let spare: number | null = null;
  const n = (): number => {
    if (spare !== null) { const s = spare; spare = null; return s; }
    let p = 0, q = 0;
    while (p === 0) p = u();
    while (q === 0) q = u();
    const m = Math.sqrt(-2 * Math.log(p));
    spare = m * Math.sin(2 * Math.PI * q);
    return m * Math.cos(2 * Math.PI * q);
  };
  return { u, n };
}
/** Jacobi's eigen-decomposition of a symmetric matrix: the eigenvalues and the eigenvectors as columns. */
function eigh(c: number[][]): { d: number[]; b: number[][] } {
  const n = c.length;
  const a = c.map((row) => row.slice());
  const v: number[][] = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < 100; sweep += 1) {
    let off = 0;
    for (let i = 0; i < n; i += 1) for (let j = i + 1; j < n; j += 1) off += a[i][j] * a[i][j];
    if (off < 1e-30) break;
    for (let p = 0; p < n; p += 1) for (let q = p + 1; q < n; q += 1) {
      if (Math.abs(a[p][q]) < 1e-300) continue;
      const theta = (a[q][q] - a[p][p]) / (2 * a[p][q]);
      const t = Math.sign(theta || 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1));
      const cs = 1 / Math.sqrt(t * t + 1), sn = t * cs;
      for (let k = 0; k < n; k += 1) {
        const akp = a[k][p], akq = a[k][q];
        a[k][p] = cs * akp - sn * akq; a[k][q] = sn * akp + cs * akq;
      }
      for (let k = 0; k < n; k += 1) {
        const apk = a[p][k], aqk = a[q][k];
        a[p][k] = cs * apk - sn * aqk; a[q][k] = sn * apk + cs * aqk;
      }
      for (let k = 0; k < n; k += 1) {
        const vkp = v[k][p], vkq = v[k][q];
        v[k][p] = cs * vkp - sn * vkq; v[k][q] = sn * vkp + cs * vkq;
      }
    }
  }
  return { d: a.map((row, i) => Math.max(1e-20, row[i])), b: v };
}
/**
 * The (μ/μ_w, λ)-CMA-ES of Hansen's tutorial (2016), its default constants, maximising. The box [−1, 1]ⁿ is kept by
 * evaluating, and updating with, each sample clipped into it (README §0.4).
 */
class Cma {
  readonly n: number; readonly lambda: number; readonly mu: number; readonly w: number[]; readonly mueff: number;
  readonly cs: number; readonly ds: number; readonly cc: number; readonly c1: number; readonly cmu: number; readonly chiN: number;
  m: number[]; sigma: number; C: number[][]; ps: number[]; pc: number[]; B: number[][]; D: number[]; gen = 0;
  private readonly r: { u: () => number; n: () => number };
  constructor(n: number, lambda: number, sigma: number, seed: number) {
    this.n = n; this.lambda = lambda; this.mu = Math.floor(lambda / 2); this.r = rng(seed);
    const raw = Array.from({ length: this.mu }, (_, i) => Math.log(this.mu + 0.5) - Math.log(i + 1));
    const sum = raw.reduce((s, x) => s + x, 0);
    this.w = raw.map((x) => x / sum);
    this.mueff = 1 / this.w.reduce((s, x) => s + x * x, 0);
    this.cs = (this.mueff + 2) / (n + this.mueff + 5);
    this.ds = 1 + 2 * Math.max(0, Math.sqrt((this.mueff - 1) / (n + 1)) - 1) + this.cs;
    this.cc = (4 + this.mueff / n) / (n + 4 + (2 * this.mueff) / n);
    this.c1 = 2 / ((n + 1.3) ** 2 + this.mueff);
    this.cmu = Math.min(1 - this.c1, (2 * (this.mueff - 2 + 1 / this.mueff)) / ((n + 2) ** 2 + this.mueff));
    this.chiN = Math.sqrt(n) * (1 - 1 / (4 * n) + 1 / (21 * n * n));
    this.m = new Array(n).fill(0); this.sigma = sigma;
    this.C = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j): number => (i === j ? 1 : 0)));
    this.ps = new Array(n).fill(0); this.pc = new Array(n).fill(0);
    this.B = this.C.map((row) => row.slice()); this.D = new Array(n).fill(1);
  }
  /** λ samples, each clipped into the box. */
  ask(): number[][] {
    const out: number[][] = [];
    for (let k = 0; k < this.lambda; k += 1) {
      const z = Array.from({ length: this.n }, () => this.r.n());
      const x = this.m.map((mi, i) => { let s = 0; for (let j = 0; j < this.n; j += 1) s += this.B[i][j] * this.D[j] * z[j]; return mi + this.sigma * s; });
      out.push(x.map((v) => Math.max(-1, Math.min(1, v))));
    }
    return out;
  }
  /** The update from the samples (as evaluated) and their scores (higher better). */
  tell(xs: number[][], scores: number[]): void {
    const n = this.n;
    const order = xs.map((_, i) => i).sort((a, b) => scores[b] - scores[a] || a - b);
    const old = this.m.slice();
    const ys = order.slice(0, this.mu).map((i) => xs[i].map((v, j) => (v - old[j]) / this.sigma));
    const yw = new Array(n).fill(0);
    ys.forEach((y, k) => y.forEach((v, j) => { yw[j] += this.w[k] * v; }));
    this.m = old.map((v, j) => v + this.sigma * yw[j]);
    // C^(-1/2) yw = B D^-1 Bᵀ yw
    const bt = this.B[0].map((_, j) => { let s = 0; for (let i = 0; i < n; i += 1) s += this.B[i][j] * yw[i]; return s / Math.sqrt(this.D[j] * this.D[j]); });
    const inv = this.B.map((row) => row.reduce((s, b, j) => s + b * bt[j], 0));
    const ks = Math.sqrt(this.cs * (2 - this.cs) * this.mueff);
    this.ps = this.ps.map((p, i) => (1 - this.cs) * p + ks * inv[i]);
    const psn = Math.sqrt(this.ps.reduce((s, p) => s + p * p, 0));
    this.gen += 1;
    const hs = psn / Math.sqrt(1 - (1 - this.cs) ** (2 * this.gen)) / this.chiN < 1.4 + 2 / (n + 1) ? 1 : 0;
    const kc = Math.sqrt(this.cc * (2 - this.cc) * this.mueff);
    this.pc = this.pc.map((p, i) => (1 - this.cc) * p + hs * kc * yw[i]);
    const dh = (1 - hs) * this.cc * (2 - this.cc);
    for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) {
      let rank = 0;
      ys.forEach((y, k) => { rank += this.w[k] * y[i] * y[j]; });
      this.C[i][j] = (1 - this.c1 - this.cmu) * this.C[i][j] + this.c1 * (this.pc[i] * this.pc[j] + dh * this.C[i][j]) + this.cmu * rank;
    }
    this.sigma *= Math.exp((this.cs / this.ds) * (psn / this.chiN - 1));
    const { d, b } = eigh(this.C);
    this.D = d.map(Math.sqrt); this.B = b;
  }
}

/**
 * **The registered score** (README §0.4), higher better, ranks only: a ride lasting to the hold (no fall of any cause,
 * standing at tS ≥ HOLD) whose speed through the water at tS 2.5 meets the guard scores 4000 + its heading toward the
 * steer at tS 2.5 (deg); a lasting ride under the guard 2000 + the heading; a fall 100 × its tS. Each adds its lowest
 * balance reserve (× 0.001 when lasting, × 1 when falling), which breaks only ties.
 */
interface Outcome { stood: boolean; lasts: boolean; fellAt: number | null; cause: string | null; h25: number | null; v25: number | null; lowest: number | null; pk30: number | null; h20: number | null; frothMin?: number | null; escapeAt?: number | null }
function score(o: Outcome, guard: number): number {
  if (!o.stood || o.lowest === null) return -1;
  if (o.lasts && o.h25 !== null && o.v25 !== null) return (o.v25 >= guard ? 4000 : 2000) + o.h25 + 0.001 * o.lowest;
  return 100 * (o.fellAt ?? 0) + o.lowest;
}
const wrapDeg = (d: number): number => ((((d + 180) % 360) + 360) % 360) - 180;
/**
 * **3.7c's registered score** (`../reflex-turn/README.md` §0.2), higher better, ranks only. The turn a case asks for,
 * Hreq: today's H by tS 2.5 where today is up then, else half of the case's target (tall's). A fall keeps 3.6x's tier
 * (100 T + R; never stood −1). A ride that lasts with q = clamp(H / Hreq, 0, 1) of that turn: q = 1 scores 3.6x's lasting
 * tier (4000 or, under the guard, 2000, + H + 0.001 R); q < 1 scores as a fall at tS 1 + 4q (100 (1 + 4q) + R), so a ride
 * that lasts but does not turn (q = 0) scores as a fall at the stick, below every ride of today's on its case.
 */
function scoreTurn(o: Outcome, c: { guard: number; H: number | null; target: number }): number {
  if (!o.stood || o.lowest === null) return -1;
  if (!o.lasts) return 100 * (o.fellAt ?? 0) + o.lowest;
  const need = c.H !== null ? c.H : 0.5 * c.target;
  const q = o.h25 === null ? 0 : Math.max(0, Math.min(1, o.h25 / need));
  if (q >= 1 && o.v25 !== null) return (o.v25 >= c.guard ? 4000 : 2000) + o.h25! + 0.001 * o.lowest;
  return 100 * (1 + 4 * q) + o.lowest;
}

/** One case's ride in the search: its script, the plan (undefined for the no-plan control), and what it records. */
interface Ride { tag: string; search: number; k: number; x: number[] | null; script: Script; session: RideSession; gauge: WaveFrameGauge; sprinting: boolean; seenBehind: boolean;
  cueAt?: number; todayAt?: number; popAt?: number; standAt?: number; fellAt?: number; cause?: string; passedAt?: number; arrival?: number; done: boolean;
  rows: string[]; h10?: number; h20?: number; h25?: number; v25?: number; lowest: number; pk30: number; side: number }


/**
 * Part 2's lockstep (README §0.7): each member process writes its own scores for a group's generation to SHARED_DIR and
 * waits for every member's; the group's score is the sum over the members in SHARED_GROUPS' order (`L=s1w5+s2w6+s3w6;…`),
 * so every member's CMA-ES (built alike from the same seed) takes the same update and asks the same next plans.
 */
function sharedScores(group: string, gen: number, own: number[]): number[] {
  const dir = process.env.SHARED_DIR!, me = process.env.SHARED_ME!;
  const members = (process.env.SHARED_GROUPS ?? '').split(';').map((g) => g.split('=')).find(([name]) => name === group)?.[1]?.split('+') ?? [];
  if (!members.includes(me)) throw new Error(`${me} is not a member of ${group}`);
  const file = (m: string): string => `${dir}/${group}.g${gen}.${m}.json`;
  writeFileSync(`${file(me)}.tmp`, JSON.stringify(own));
  renameSync(`${file(me)}.tmp`, file(me));
  const nap = new Int32Array(new SharedArrayBuffer(4));
  const t0 = Date.now();
  const all = members.map((m) => {
    while (!existsSync(file(m))) {
      if (Date.now() - t0 > 3600e3) throw new Error(`waited an hour for ${file(m)}`);
      Atomics.wait(nap, 0, 0, 2000);
    }
    return JSON.parse(readFileSync(file(m), 'utf8')) as number[];
  });
  const sum = own.map((_, k) => all.reduce((a, xs) => a + xs[k], 0));
  emit({ kind: 'shared', group, gen, members, scores: all, sum });
  return sum;
}

function searchMode(): void {
  const SEED = Number(process.env.SEED ?? 1);
  const SWELL = (process.env.SWELL ?? 'big') as 'medium' | 'big';
  const WAVE = Number(process.env.WAVE ?? 1);
  // 3.6y: `MODE=matrix` is a replay (a fresh sea, no restore) of every plan in PLANS on every script in MSCRIPTS.
  const MATRIX = process.env.MODE === 'matrix';
  const REPLAY = process.env.MODE === 'replay' || MATRIX;
  const TRIAL = Number(process.env.TRIAL ?? 20);
  let LAMBDA = Number(process.env.LAMBDA ?? 16);
  let SIGMA = Number(process.env.SIGMA ?? 0.3);
  const RIDES = Number(process.env.RIDES ?? 400);
  // SEARCHES: `<script>#<rng seed>#<guard m/s>` per search, comma-separated; the no-plan control rides once per script.
  // Replay: PLANS = a JSON file of [{ tag, script, values (the 16 scaled values) }].
  // Amendment 2: with SETTINGS (a file), the searches' λ and σ₀ are read from it once the sea has reached the wave (the
  // process waits for the file there), so a search's approach can run while the pilot finishes.
  const makeSearches = () => (REPLAY ? [] : (process.env.SEARCHES ?? '').split(',').filter(Boolean).map((s, i) => {
    // 3.6y (Part 1b): a fifth field `cmd` frees only the two commands (the ankle's and the twist's, 8 values); the asked
    // lean and twist parts are held at 0. Otherwise (empty or `all`) all four channels, 16 values, as 3.6x.
    const [script, seed, guard, group, free] = s.split('#');
    if (free !== undefined && free !== '' && free !== 'all' && free !== 'cmd') throw new Error(`unknown channels ${free}`);
    const cmd = free === 'cmd';
    const expand = (x: number[]): number[] => (cmd ? [...x, ...new Array<number>(PLAN_VALUES - x.length).fill(0)] : x);
    return { i, script: parseScript(script), seed: Number(seed), guard: Number(guard), group: group || null, free: cmd ? 'cmd' : 'all', expand, cma: new Cma(cmd ? 2 * PLAN_FREE : PLAN_VALUES, LAMBDA, SIGMA, Number(seed)), rides: 0, best: Number.NEGATIVE_INFINITY, bestK: -1 };
  }));
  let searches = makeSearches();
  // 3.6y (Part 2): with MATRIX, PLANS = [{ tag, values }] and each plan rides every script of MSCRIPTS, tagged `<tag>@<script>`.
  const MSCRIPTS = (process.env.MSCRIPTS ?? 'compress:left,compress:right').split(',').filter(Boolean);
  const given: { tag: string; script?: string; values: number[] }[] = REPLAY ? JSON.parse(readFileSync(process.env.PLANS!, 'utf8')) : [];
  const plans: { tag: string; script: string; values: number[] }[] = MATRIX
    ? given.flatMap((p) => MSCRIPTS.map((sc) => ({ tag: `${p.tag}@${sc}`, script: sc, values: p.values })))
    : given.map((p) => ({ tag: p.tag, script: p.script!, values: p.values }));
  const scripts = MATRIX ? MSCRIPTS : [...new Set([...searches.map((s) => s.script.name), ...plans.map((p) => p.script)])];
  const search = `${OWNER}${EXTRA}`;
  (globalThis as { location?: { search: string } }).location = { search };
  const settings = physicalSettingsFor('canyon', { swell: SWELL, tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'auto' });
  const config = { ...surfZoneConfigFor(settings, SEED, true), compute: 'cpu' } as SurfZoneConfig & Record<string, unknown>;
  const opts: Record<string, unknown> = {};
  for (const key of RIDER_KEYS) if (config[key] !== undefined) opts[key] = config[key];
  const wall = Date.now();
  const sim = new SurfZoneSimulation(config);
  const physical = PhysicalSurfWater.forSimulation(sim, undefined, 1);
  const water: SurfWater = {
    sampleAt: (x, y, z, o) => physical.sampleAt(x, y, z, o), surfaceAt: (x, z) => physical.surfaceAt(x, z),
    addReaction: () => {}, setSampleTime: (offset: number) => physical.setSampleTime(offset),
  };
  const focus = sim.breakPoint();
  const startX = focus.x + rideLineupAlong(config);
  const startZ = focus.z - rideLineupOffset(config);
  const CUE_LATER = config.cueLater === 'on';
  const cueSample = createWaterSample();
  emit({ kind: 'control', mode: REPLAY ? 'replay' : 'search', swell: SWELL, hs: config.significantHeight, tp: config.peakPeriod, seed: SEED, wave: WAVE, scripts, search, riderOptions: opts,
    cAt: C_AT, turnAt: TURN_AT, turnFor: TURN_FOR, hold: HOLD, lambda: LAMBDA, sigma: SIGMA, rides: RIDES, searches: searches.map((s) => ({ i: s.i, script: s.script.name, seed: s.seed, guard: s.guard })), plans, spinUp: (Date.now() - wall) / 1000 });
  emit({ kind: 'built', switches: printedSwitches(search, config) });
  const direction = (config.directionDegrees * Math.PI) / 180;
  // The organic drive's wave rule (3.5z's, `organicMode`), run to wave WAVE's placement.
  const probeZ = startZ - 36;
  const span = Math.round((0.5 * config.peakPeriod) / STEP);
  const minRise = 0.3 * config.significantHeight;
  const history: number[] = [];
  let lastTrigger = Number.NEGATIVE_INFINITY;
  const end = sim.solver.time + 12 * config.peakPeriod;
  let waves = 0;
  let placed = Number.NaN;
  while (sim.solver.time < end) {
    sim.step(STEP);
    const t = sim.solver.time;
    history.push(water.surfaceAt(startX, probeZ));
    if (history.length > span) history.shift();
    const n = history.length;
    if (n >= 3 && history[n - 2] > history[n - 3] && history[n - 2] >= history[n - 1] && history[n - 2] - Math.min(...history) >= minRise && t - lastTrigger > 0.4 * config.peakPeriod) {
      lastTrigger = t;
      waves += 1;
      if (waves === WAVE) { placed = t; break; }
    }
  }
  if (Number.isNaN(placed)) throw new Error(`wave ${WAVE} not found`);
  // The sea at the placement, kept to restore every later generation from (README §0.4: used only because the
  // generations' no-plan control rides are frame-identical to the first's, which rides on from the unrestored sea).
  const state = REPLAY ? null : sim.exportState();
  const turbulence = sim.aeration.turbulence.slice();
  // Amendment 5 (README §0.16): with RESTORE=complete, every value reachable from the sea and its water is recorded here
  // and written back after each import (`restore.ts`); otherwise the import and the turbulence, as before.
  const COMPLETE = process.env.RESTORE === 'complete' && !REPLAY;
  const recorded = COMPLETE ? record({ sim, physical }) : null;
  emit({ kind: 'placed', wave: WAVE, placed: r(placed), seaTime: r(sim.seaTime), wall: (Date.now() - wall) / 1000 });
  if (process.env.SETTINGS && !REPLAY) {
    const nap = new Int32Array(new SharedArrayBuffer(4));
    while (!existsSync(process.env.SETTINGS)) Atomics.wait(nap, 0, 0, 5000);
    const set = JSON.parse(readFileSync(process.env.SETTINGS, 'utf8')) as { lambda: number; sigma: number };
    LAMBDA = set.lambda; SIGMA = set.sigma;
    searches = makeSearches();
    emit({ kind: 'settings', lambda: LAMBDA, sigma: SIGMA, wall: (Date.now() - wall) / 1000 });
  }
  let weightsOut = false;
  const newRide = (tag: string, search: number, k: number, script: Script, x: number[] | null, values: number[] | null): Ride => {
    const session = new RideSession(opts as ConstructorParameters<typeof RideSession>[0]);
    session.place({ x: startX, z: startZ, heading: 0, speed: 0, phase: 'prone' }, water);
    if (values) (session.rider as Any).plannedTurn = new PlannedTurn(values);
    const made: Ride = { tag, search, k, x, script, session, gauge: new WaveFrameGauge({ directionX: Math.sin(direction), directionZ: Math.cos(direction) }), sprinting: false, seenBehind: false, done: false,
      rows: [], lowest: Number.POSITIVE_INFINITY, pk30: Number.NEGATIVE_INFINITY, side: script.steer };
    if (SENSE) senseOf.set(session.rider, { ride: made, wave: WAVE, done: false });
    return made;
  };
  const line = (o: unknown): string => JSON.stringify(o);
  const stepRide = (ride: Ride, t: number): void => {
    const { session } = ride;
    const board = session.board;
    const frame: WaveFrame = ride.gauge.update(water, board.centerOfMass, board.velocity, STEP, 55);
    if (frame.valid && frame.aheadOfCrest > 3 && frame.crestSpeed > 2) ride.seenBehind = true;
    const closing = frame.crestSpeed - frame.speedShoreward;
    const toCrest = ride.seenBehind && frame.valid && frame.aheadOfCrest > 0 && closing > 0.5 ? frame.aheadOfCrest / closing : Number.POSITIVE_INFINITY;
    const prone = session.phase === 'prone';
    if (ride.arrival === undefined && ride.seenBehind && frame.valid && frame.aheadOfCrest <= 0.5 && frame.crestSpeed > 2) ride.arrival = t;
    const today = prone && (session.rider.popUpCue || inTakeOffWindow(frame));
    const cue = prone && playerCue(today, today && CUE_LATER ? speedThroughWater(board, water, cueSample) : 0, CUE_LATER);
    if (cue && ride.cueAt === undefined) ride.cueAt = t;
    if (today && ride.todayAt === undefined) ride.todayAt = t;
    let pop = false;
    if (prone && ride.popAt === undefined && ride.seenBehind) {
      if (!ride.sprinting && toCrest <= 2) ride.sprinting = true;
      if (cue && !ride.script.twin) pop = true;
    }
    if (pop) ride.popAt = t;
    const since = ride.standAt === undefined ? -1 : t - ride.standAt;
    const standing = session.phase === 'standing';
    const stance = stanceInput(ride.script, standing, since, standing, session);
    const steer = stance.steer ?? 0;
    delete stance.steer;
    const trim = trimOf(ride.script, standing, since, session, water);
    const input = { paddle: prone && !pop && ride.popAt === undefined, sprint: prone && ride.sprinting && !pop, popUp: pop, steer, ...stance, ...(trim ? { trim } : {}) };
    senseNow = t;
    session.step(STEP, water, input);
    // 3.7a: the `ahead` row of a tick that ran in this step (the sea unchanged since the tick; the sample time back at 0).
    if (AHEAD) flushAhead(session.rider, water);
    const tag = ride.x === null ? {} : { rid: ride.tag };
    if (session.phase === 'standing' && ride.standAt === undefined) {
      ride.standAt = t;
      ride.rows.push(line({ kind: 'stand', script: ride.script.name, wave: WAVE, t: r(t), sea: r(placed + t), refusal: (session.rider as Any).popUpReport.refusal ?? null, ...tag }));
      if (!weightsOut) {
        weightsOut = true;
        const w = (session.rider as Any).predictor?.weights;
        emit({ kind: 'weights', plantFloor: w?.plantFloor ?? null, plantSpeed: w?.plantSpeed ?? null, weights: w ?? null });
      }
    }
    const attached = session.rider.attached;
    if (ride.standAt !== undefined && (attached || ride.fellAt === undefined)) {
      const tS = t - ride.standAt;
      const f: Record<string, unknown> = { kind: 'f', script: ride.script.name, wave: WAVE, t: r(t), tS: r(tS), ...frameRow(session, water, input as unknown as Record<string, unknown>), ...tag };
      ride.rows.push(line(f));
      const o = onsetRow(session);
      if (o) {
        const plan = (session.rider as Any).plannedTurn as PlannedTurn | undefined;
        const oo: Record<string, unknown> = { kind: 'o', script: ride.script.name, wave: WAVE, tS: r(tS), ...o, ...(plan ? { pA: r(plan.now[0], 5), pT: r(plan.now[1], 3), pL: r(plan.now[2] * DEG, 3), pTa: r(plan.now[3], 5) } : {}), ...tag };
        ride.rows.push(line(oo));
        const ts = oo.tS as number;
        const hdg = oo.hdg as number;
        if (Math.abs(ts - 1.0) < 0.009) ride.h10 = hdg;
        if (ride.h10 !== undefined) {
          const d = ride.side * wrapDeg(hdg - ride.h10);
          if (Math.abs(ts - 2.0) < 0.009) ride.h20 = d;
          if (Math.abs(ts - 2.5) < 0.009) ride.h25 = d;
          if (ts >= 1.0 - 1e-9 && ts <= 3.0 + 1e-9) ride.pk30 = Math.max(ride.pk30, d);
        }
      }
      if (typeof f.res === 'number') ride.lowest = Math.min(ride.lowest, f.res as number);
      if (Math.abs((f.tS as number) - 2.5) < 0.009 && typeof f.vW === 'number') ride.v25 = f.vW as number;
      void wobbleRow(session, Math.round(t / STEP));
    }
    if (!attached && ride.fellAt === undefined) { ride.fellAt = t; ride.cause = session.separation ?? '?'; ride.done = true; }
    if (ride.passedAt === undefined && ride.arrival !== undefined && frame.valid && frame.aheadOfCrest < -1.5 && session.phase !== 'standing') ride.passedAt = t;
    if (ride.standAt !== undefined && t - ride.standAt >= HOLD) ride.done = true;
    if (ride.passedAt !== undefined && t > ride.passedAt + 1) ride.done = true;
    if (ride.popAt === undefined && ride.standAt === undefined && t > TRIAL - 1) ride.done = true;
    if (ride.popAt !== undefined && ride.standAt === undefined && session.phase === 'prone' && t > ride.popAt + 3) ride.done = true;
  };
  const outcome = (ride: Ride): Outcome => {
    const stood = ride.standAt !== undefined;
    const fellAt = ride.fellAt !== undefined && stood ? ride.fellAt - ride.standAt! : null;
    const lastS = stood ? Number(JSON.parse(ride.rows.filter((x) => x.startsWith('{"kind":"f"')).at(-1) ?? '{"tS":0}').tS) : 0;
    const lasts = stood && fellAt === null && lastS >= HOLD - 1e-6;
    // 3.6y: for a fall, the report's escape and froth (`stability-report.ts` `measure`, `lastRun`), from this ride's own f rows.
    const froth = fellAt !== null ? frothOf(ride.rows) : { frothMin: null, escapeAt: null };
    return { stood, lasts, fellAt, cause: ride.cause ?? null, h25: ride.h25 ?? null, v25: ride.v25 ?? null, lowest: Number.isFinite(ride.lowest) ? ride.lowest : null, pk30: Number.isFinite(ride.pk30) ? ride.pk30 : null, h20: ride.h20 ?? null, ...froth };
  };
  const hash = (rows: string[]): string => createHash('sha1').update(rows.join('\n')).digest('hex');
  const ctlHash = new Map<string, string>();
  const scaled = (x: number[]): number[] => x.map((v, i) => v * PLAN_BOUNDS[Math.floor(i / PLAN_FREE)]);
  const gens = REPLAY ? 1 : Math.max(...searches.map(() => Math.ceil(RIDES / LAMBDA)));
  for (let gen = 0; gen < gens; gen += 1) {
    const g0 = Date.now();
    if (gen > 0) {
      sim.importState(state!);
      sim.aeration.turbulence.set(turbulence);
      if (recorded) {
        const res = restore({ sim, physical }, recorded);
        emit({ kind: 'restore', gen, wrote: res.wrote, same: res.same, missing: res.missing.length, first: res.missing.slice(0, 5) });
      }
      physical.invalidateSurfaceNodeCache();
    }
    const rides: Ride[] = [];
    for (const s of scripts) rides.push(newRide(`ctl:${s}`, -1, -1, parseScript(s), null, null));
    const asked = searches.map((s) => s.cma.ask());
    searches.forEach((s, i) => asked[i].forEach((x, k) => rides.push(newRide(`s${s.i}:g${gen}:k${k}`, s.i, k, s.script, x, scaled(s.expand(x))))));
    for (const p of plans) rides.push(newRide(p.tag, -1, -1, parseScript(p.script), [], p.values));
    for (const ride of rides) stepRide(ride, 0);
    let seaMs = 0, rideMs = 0, steps = 0, rideSteps = 0;
    while (rides.some((x) => !x.done)) {
      const c0 = performance.now();
      sim.step(STEP);
      // The organic drive reads the wave probe's surface every step until its end (`organicMode`); read here too, discarded.
      if (sim.solver.time < end) void water.surfaceAt(startX, probeZ);
      const t = sim.solver.time - placed;
      const c1 = performance.now();
      for (const ride of rides) if (!ride.done) { stepRide(ride, t); rideSteps += 1; }
      seaMs += c1 - c0; rideMs += performance.now() - c1; steps += 1;
      if (t >= TRIAL) for (const ride of rides) if (ride.standAt === undefined) ride.done = true;
    }
    // The no-plan controls: their rows (the first generation's in full), and every later generation's against it.
    for (const ride of rides.filter((x) => x.x === null && !REPLAY)) {
      const h = hash(ride.rows);
      if (gen === 0) { ctlHash.set(ride.script.name, h); appendFileSync(OUT!, `${ride.rows.join('\n')}\n`); }
      emit({ kind: 'ctl', gen, script: ride.script.name, same: ctlHash.get(ride.script.name) === h, ...outcome(ride) });
    }
    emit({ kind: 'cost', gen, seaMs: Math.round(seaMs), rideMs: Math.round(rideMs), steps, rideSteps, riders: rides.length });
    if (REPLAY) {
      for (const ride of rides) { appendFileSync(OUT!, `${ride.rows.join('\n')}\n`); emit({ kind: 'replay', tag: ride.tag, script: ride.script.name, hash: hash(ride.rows), ...outcome(ride) }); }
      break;
    }
    for (const s of searches) {
      const mine = rides.filter((x) => x.search === s.i).sort((a, b) => a.k - b.k);
      const outs = mine.map(outcome);
      const own = outs.map((o) => score(o, s.guard));
      // Part 2 (README §0.7): a shared search's score is the sum of its members' (one case per process, in lockstep).
      const scores = s.group ? sharedScores(s.group, gen, own) : own;
      mine.forEach((ride, k) => {
        s.rides += 1;
        const better = scores[k] > s.best;
        if (better) { s.best = scores[k]; s.bestK = s.rides; }
        emit({ kind: 'ride', search: s.i, script: s.script.name, rng: s.seed, gen, k, n: s.rides, score: scores[k], ...(s.group ? { own: own[k], group: s.group } : {}), best: better, free: s.free, x: ride.x!, values: scaled(s.expand(ride.x!)), hash: hash(ride.rows), ...outs[k] });
        if (better) appendFileSync(OUT!, `${ride.rows.join('\n')}\n`);
      });
      s.cma.tell(mine.map((x) => x.x!), scores);
      emit({ kind: 'gen', seaMs: Math.round(seaMs), rideMs: Math.round(rideMs), steps, rideSteps, search: s.i, script: s.script.name, rng: s.seed, gen, rides: s.rides, best: r(s.best, 6), bestAt: s.bestK, genBest: r(Math.max(...scores), 6), sigma: r(s.cma.sigma, 6), mean: s.cma.m.map((v) => r(v, 5)), seconds: (Date.now() - g0) / 1000 });
    }
  }
  emit({ kind: 'done', seconds: (Date.now() - wall) / 1000 });
}


// ---------------------------------------------------------------------------------------------------------------
// 3.6x Part 2 (README §0.7): 3.6w's probe's two drives, copied unchanged but for one line each, `planFor`: with
// PLANS = a JSON file {script: the 16 scaled values}, that script's riders carry that planned turn.
// ---------------------------------------------------------------------------------------------------------------
const PLAN_BY_SCRIPT: Record<string, number[]> = process.env.PLANS && (MODE === 'tw' || MODE === 'organic') ? JSON.parse(readFileSync(process.env.PLANS, 'utf8')) : {};
function planFor(script: string, session: RideSession): void {
  const values = PLAN_BY_SCRIPT[script];
  if (values) (session.rider as Any).plannedTurn = new PlannedTurn(values);
  // 3.7b: with REFLEX = a JSON file { x, scales, scripts }, those scripts' riders carry that reflex (the test wave).
  if (REFLEX_GIVEN && REFLEX_GIVEN.scripts.includes(script)) {
    const rx = new Reflex(session.rider, REFLEX_GIVEN.x, REFLEX_GIVEN.scales);
    (session.rider as Any).plannedTurn = rx;
    twReflex = rx;
  }
}
function testWaveMode(): void {
  const TW = (process.env.TW ?? 'catch') as TestWaveMode;
  const script = parseScript(process.env.SCRIPT ?? 'none:straight');
  const SECONDS = Number(process.env.SECONDS ?? (TW === 'catch' ? 12 : 8));
  const search = `${OWNER}&testWave=${TW}${EXTRA}`;
  (globalThis as { location?: { search: string } }).location = { search };
  const settings = { ...physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), tide: 0, windSpeed: 0 };
  const config = surfZoneConfigFor(settings, TEST_WAVE.seed, false, testWaveOverrides(TW, undefined)) as SurfZoneConfig & Record<string, unknown>;
  const wall = Date.now();
  const runner = new SurfZoneRunner(config, { rider: true });
  const { simulation } = runner;
  const start = simulation.exportState();
  const session = runner.session!;
  // 3.6x Part 2: the side's shared plan on this script's rider, if one is given (the rider is the session's own for the ride).
  planFor(script.name, session);
  // 3.6y (Part 3's test wave): the sense row on this ride's first tick past the deadband, with SENSE=on.
  // 3.7a: with the session, for the `ahead` row's pose.
  const twRide: { script: Script; standAt?: number; x: null; tag: string; session: RideSession } = { script, x: null, tag: 'tw', session };
  if (SENSE) senseOf.set(session.rider, { ride: twRide, wave: 0, done: false });
  emit({ kind: 'control', mode: 'tw', knobs: KNOBS, tw: TW, script: script.name, search, seaTime: simulation.seaTime, spinUp: (Date.now() - wall) / 1000, cAt: C_AT, turnAt: TURN_AT, turnFor: TURN_FOR, hold: HOLD, trimSpeed: TRIM_SPEED });
  emit({ kind: 'built', switches: printedSwitches(search, config) });
  simulation.importState(start);
  runner.invalidateTubeApproach();
  const placement: RiderPlacement = TEST_WAVE_STARTS[TW].placement;
  const seaAt0 = simulation.seaTime;
  let cueAt = Number.NaN, standAt = Number.NaN, fellAt = Number.NaN, passedAt = Number.NaN;
  let popped = false;
  let weights = false;
  const total = Math.round(SECONDS / SURF_ZONE_STEP);
  for (let step = 0; step < total; step += 1) {
    const t = (step + 1) * SURF_ZONE_STEP;
    const st0 = runner.status().ride;
    const lying = st0 ? st0.phase === 'prone' : true;
    const cue = st0?.cue ?? false;
    if (TW === 'catch' && lying && cue && Number.isNaN(cueAt) && step > 0) cueAt = t - SURF_ZONE_STEP;
    const popUp = TW === 'catch' && !script.twin && !popped && !Number.isNaN(cueAt);
    if (popUp) popped = true;
    const since = Number.isNaN(standAt) ? -1 : t - standAt;
    const standing = session.phase === 'standing';
    // The probe's catch mode holds the stance from C_AT after the stand whatever the phase; the steer needs 'standing'.
    const stance = stanceInput(script, standing, since, !Number.isNaN(standAt), session);
    const trim = trimOf(script, standing, since, session, runner.water);
    const steer = stance.steer ?? 0;
    delete stance.steer;
    const request: RideRequest = {
      paddle: TW === 'catch' && lying && !popped, popUp, steer, retry: false, ...stance, ...(trim ? { trim } : {}),
      ...(step === 0 ? { place: placement } : {}),
    };
    senseNow = t;
    runner.advance(1, request);
    // 3.7a: the `ahead` row of a tick that ran in this step (the runner stepped the sea before the rider).
    if (AHEAD) flushAhead(session.rider, runner.water);
    const st = runner.status().ride!;
    if (st.phase === 'standing' && Number.isNaN(standAt)) {
      standAt = t;
      twRide.standAt = t;
      emit({ kind: 'stand', t: r(t), sea: r(seaAt0 + t), refusal: (session.rider as Any).popUpReport.refusal ?? null });
    }
    if (!weights && st.phase === 'standing') {
      weights = true;
      const w = (session.rider as Any).predictor?.weights;
      const calm = (session.rider as Any).predictor?.calm;
      emit({ kind: 'weights', plantFloor: w?.plantFloor ?? null, plantSpeed: w?.plantSpeed ?? null, weights: w ?? null, ...(calm ? { calm } : {}) });
    }
    if (st.phase === 'fallen' && Number.isNaN(fellAt)) fellAt = t;
    const wf = st.wave;
    if (script.twin) {
      if (Number.isNaN(passedAt) && !Number.isNaN(cueAt) && wf.valid && wf.aheadOfCrest < -1.5) passedAt = t;
      if (session.rider.attached) emit({ kind: 'tw', t: r(t), ph: session.phase, vW: r(vThrough(session.board, runner.water).vW, 3) });
      if (!Number.isNaN(passedAt) && t > passedAt + 1) break;
      continue;
    }
    if (!Number.isNaN(standAt) && (session.rider.attached || !Number.isNaN(fellAt))) {
      emit({ kind: 'f', t: r(t), tS: r(t - standAt), ...frameRow(session, runner.water, request as unknown as Record<string, unknown>) });
      const o = onsetRow(session);
      if (o) emit({ kind: 'o', tS: r(t - standAt), ...o });
      const w = wobbleRow(session, step);
      if (w) emit({ kind: 'w', tS: r(t - standAt), ...w });
    }
    if (!Number.isNaN(fellAt)) break;
    if (!Number.isNaN(standAt) && t - standAt >= HOLD) break;
  }
  emit({
    kind: 'summary', mode: 'tw', tw: TW, script: script.name, cue: r(cueAt), stand: r(standAt), standSea: Number.isNaN(standAt) ? null : r(seaAt0 + standAt), fell: r(fellAt),
    fellAfterStand: !Number.isNaN(fellAt) && !Number.isNaN(standAt) ? r(fellAt - standAt) : null, cause: runner.status().ride?.separation ?? null,
  });
  // 3.7b: the reflex's own counts, if this ride carried one.
  if (twReflex) emit({ kind: 'reflex', script: script.name, ...twReflex.report() });
  emit({ kind: 'done', seconds: (Date.now() - wall) / 1000 });
}

function organicMode(): void {
  const SEED = Number(process.env.SEED ?? 1);
  const PERIODS = Number(process.env.PERIODS ?? 12);
  const SWELL = (process.env.SWELL ?? 'medium') as 'medium' | 'big';
  const TRIAL = Number(process.env.TRIAL ?? 20);
  const SPRINT = 2;
  const CREST_PROBE = 36;
  const SCRIPTS = (process.env.SCRIPTS ?? 'hisway').split(',').filter(Boolean).map(parseScript);
  const search = `${OWNER}${EXTRA}`;
  (globalThis as { location?: { search: string } }).location = { search };
  const settings = physicalSettingsFor('canyon', { swell: SWELL, tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'auto' });
  const config = { ...surfZoneConfigFor(settings, SEED, true), compute: 'cpu' } as SurfZoneConfig & Record<string, unknown>;
  const opts: Record<string, unknown> = {};
  for (const key of RIDER_KEYS) if (config[key] !== undefined) opts[key] = config[key];
  const wall = Date.now();
  const sim = new SurfZoneSimulation(config);
  const physical = PhysicalSurfWater.forSimulation(sim, undefined, 1);
  const water: SurfWater = {
    sampleAt: (x, y, z, o) => physical.sampleAt(x, y, z, o), surfaceAt: (x, z) => physical.surfaceAt(x, z),
    addReaction: () => {}, setSampleTime: (offset: number) => physical.setSampleTime(offset),
  };
  const focus = sim.breakPoint();
  const startX = focus.x + rideLineupAlong(config);
  const startZ = focus.z - rideLineupOffset(config);
  const CUE_LATER = config.cueLater === 'on';
  const cueSample = createWaterSample();
  emit({ kind: 'control', mode: 'organic', knobs: KNOBS, bare: BARE, swell: SWELL, hs: config.significantHeight, tp: config.peakPeriod, seed: SEED, periods: PERIODS, scripts: SCRIPTS.map((s) => s.name), search, riderOptions: opts, cAt: C_AT, turnAt: TURN_AT, turnFor: TURN_FOR, hold: HOLD, trimSpeed: TRIM_SPEED, spinUp: (Date.now() - wall) / 1000 });
  emit({ kind: 'built', switches: printedSwitches(search, config) });
  interface Rider {
    script: Script; session: RideSession; gauge: WaveFrameGauge; sprinting: boolean; seenBehind: boolean;
    cueAt?: number; todayAt?: number; popAt?: number; standAt?: number; fellAt?: number; cause?: string; passedAt?: number; arrival?: number; done: boolean;
  }
  interface Trial { placed: number; riders: Rider[]; index: number }
  const trials: Trial[] = [];
  const active: Trial[] = [];
  const direction = (config.directionDegrees * Math.PI) / 180;
  const place = (index: number): Trial => {
    const trial: Trial = { placed: sim.solver.time, index, riders: [] };
    for (const script of SCRIPTS) {
      const session = new RideSession(opts as ConstructorParameters<typeof RideSession>[0]);
      session.place({ x: startX, z: startZ, heading: 0, speed: 0, phase: 'prone' }, water);
      planFor(script.name, session);
      trial.riders.push({ script, session, gauge: new WaveFrameGauge({ directionX: Math.sin(direction), directionZ: Math.cos(direction) }), sprinting: false, seenBehind: false, done: false });
    }
    return trial;
  };
  let weights = false;
  // 3.6c (M1): bare boards, each copied from a ridden board at tS 0.5 s and stepped on the same water, no rider.
  const bares = new Map<Rider, { board: Any; left: number; wave: number; k: number }>();
  const spawnBare = (rider: Rider, wave: number): void => {
    const b = rider.session.board as Any;
    const bare = new BoardBodyClass({}) as Any;
    bare.place(b.position.clone(), b.orientation.clone(), b.velocity.clone(), b.angularVelocity.clone());
    bares.set(rider, { board: bare, left: 120, wave, k: 0 });
  };
  const stepBares = (): void => {
    for (const b of bares.values()) {
      if (b.left <= 0) continue;
      b.board.step(STEP, water);
      b.left -= 1;
      b.k += 1;
      const y = b.board.yaw;
      const q = b.board.roll;
      const sum = y.buoyancy + y.pressure + y.addedMass + y.radiation + y.friction + y.bed + y.fins + y.rails + y.froth + y.suction + y.gyro;
      emit({
        kind: 'bare', wave: b.wave, k: b.k, rider: y.rider, shipped: y.rider - y.duplicate + y.suction, dup: y.duplicate, sum, total: y.total,
        fins: y.fins, rails: y.rails, pressure: y.pressure, buoyancy: y.buoyancy, addedMass: y.addedMass, radiation: y.radiation, froth: y.froth, bed: y.bed, suction: y.suction,
        rollRider: q.rider, rollTotal: q.total, vG: Math.hypot(b.board.velocity.x, b.board.velocity.z), yawRate: b.board.angularVelocity.y, wetted: b.board.wettedArea,
      });
    }
  };
  const stepRider = (rider: Rider, t: number, trial: Trial): void => {
    const { session } = rider;
    const board = session.board;
    const frame: WaveFrame = rider.gauge.update(water, board.centerOfMass, board.velocity, STEP, 55);
    if (frame.valid && frame.aheadOfCrest > 3 && frame.crestSpeed > 2) rider.seenBehind = true;
    const closing = frame.crestSpeed - frame.speedShoreward;
    const toCrest = rider.seenBehind && frame.valid && frame.aheadOfCrest > 0 && closing > 0.5 ? frame.aheadOfCrest / closing : Number.POSITIVE_INFINITY;
    const prone = session.phase === 'prone';
    if (rider.arrival === undefined && rider.seenBehind && frame.valid && frame.aheadOfCrest <= 0.5 && frame.crestSpeed > 2) rider.arrival = t;
    const today = prone && (session.rider.popUpCue || inTakeOffWindow(frame));
    const cue = prone && playerCue(today, today && CUE_LATER ? speedThroughWater(board, water, cueSample) : 0, CUE_LATER);
    if (cue && rider.cueAt === undefined) rider.cueAt = t;
    if (today && rider.todayAt === undefined) rider.todayAt = t;
    let pop = false;
    if (prone && rider.popAt === undefined && rider.seenBehind) {
      if (!rider.sprinting && toCrest <= SPRINT) rider.sprinting = true;
      if (cue && !rider.script.twin) pop = true;
    }
    if (pop) rider.popAt = t;
    const since = rider.standAt === undefined ? -1 : t - rider.standAt;
    const standing = session.phase === 'standing';
    const stance = stanceInput(rider.script, standing, since, standing, session);
    const steer = stance.steer ?? 0;
    delete stance.steer;
    const trim = trimOf(rider.script, standing, since, session, water);
    const input = { paddle: prone && !pop && rider.popAt === undefined, sprint: prone && rider.sprinting && !pop, popUp: pop, steer, ...stance, ...(trim ? { trim } : {}) };
    session.step(STEP, water, input);
    if (session.phase === 'standing' && rider.standAt === undefined) {
      rider.standAt = t;
      emit({ kind: 'stand', script: rider.script.name, wave: trial.index, t: r(t), sea: r(trial.placed + t), refusal: (session.rider as Any).popUpReport.refusal ?? null });
      if (!weights) {
        weights = true;
        const w = (session.rider as Any).predictor?.weights;
        const calm = (session.rider as Any).predictor?.calm;
        emit({ kind: 'weights', plantFloor: w?.plantFloor ?? null, plantSpeed: w?.plantSpeed ?? null, weights: w ?? null, ...(calm ? { calm } : {}) });
      }
    }
    const attached = session.rider.attached;
    if (rider.script.twin) {
      if (attached && rider.todayAt !== undefined && t >= rider.todayAt - 0.5) emit({ kind: 'tw', wave: trial.index, t: r(t), ph: session.phase, vW: r(vThrough(board, water).vW, 3) });
    } else if (rider.standAt !== undefined && (attached || rider.fellAt === undefined)) {
      emit({ kind: 'f', script: rider.script.name, wave: trial.index, t: r(t), tS: r(t - rider.standAt), ...frameRow(session, water, input as unknown as Record<string, unknown>) });
      const o = onsetRow(session);
      if (o) emit({ kind: 'o', script: rider.script.name, wave: trial.index, tS: r(t - rider.standAt), ...o });
      const w = wobbleRow(session, Math.round(t / STEP));
      if (w) emit({ kind: 'w', script: rider.script.name, wave: trial.index, tS: r(t - rider.standAt), ...w });
      if (BARE && rider.script.name === 'none:straight' && !bares.has(rider) && t - rider.standAt >= 0.5 && session.rider.attached) spawnBare(rider, trial.index);
    }
    if (!attached && rider.fellAt === undefined) { rider.fellAt = t; rider.cause = session.separation ?? '?'; rider.done = true; }
    if (rider.passedAt === undefined && rider.arrival !== undefined && frame.valid && frame.aheadOfCrest < -1.5 && session.phase !== 'standing') rider.passedAt = t;
    if (rider.standAt !== undefined && t - rider.standAt >= HOLD) rider.done = true;
    if (rider.passedAt !== undefined && t > rider.passedAt + 1) rider.done = true;
    if (rider.popAt === undefined && rider.standAt === undefined && t > TRIAL - 1) rider.done = true;
    if (rider.popAt !== undefined && rider.standAt === undefined && session.phase === 'prone' && t > rider.popAt + 3) rider.done = true;
  };
  const probeZ = startZ - CREST_PROBE;
  const span = Math.round((0.5 * config.peakPeriod) / STEP);
  const minRise = 0.3 * config.significantHeight;
  const history: number[] = [];
  let lastTrigger = Number.NEGATIVE_INFINITY;
  const end = sim.solver.time + PERIODS * config.peakPeriod;
  let waves = 0;
  while (sim.solver.time < end || active.length > 0) {
    sim.step(STEP);
    const t = sim.solver.time;
    if (t < end) {
      history.push(water.surfaceAt(startX, probeZ));
      if (history.length > span) history.shift();
      const n = history.length;
      if (n >= 3 && history[n - 2] > history[n - 3] && history[n - 2] >= history[n - 1] && history[n - 2] - Math.min(...history) >= minRise
        && t - lastTrigger > 0.4 * config.peakPeriod) {
        lastTrigger = t;
        waves += 1;
        const trial = place(waves);
        trials.push(trial);
        active.push(trial);
      }
    }
    for (let k = active.length - 1; k >= 0; k -= 1) {
      const trial = active[k];
      for (const rider of trial.riders) if (!rider.done) stepRider(rider, t - trial.placed, trial);
      // The probes drop the whole trial at TRIAL s after placing it, which cut a late stand short of its hold. Here a
      // rider that has not stood is dropped then exactly as before (so no rider stands that did not stand in the probes),
      // and a rider that stood rides on to its hold or its fall.
      if (t - trial.placed >= TRIAL) for (const rider of trial.riders) if (rider.standAt === undefined) rider.done = true;
      if (trial.riders.every((rider) => rider.done)) active.splice(k, 1);
    }
    if (BARE) stepBares();
  }
  for (const trial of trials) for (const rider of trial.riders) {
    emit({
      kind: 'summary', mode: 'organic', swell: SWELL, seed: SEED, script: rider.script.name, wave: trial.index, placed: r(trial.placed), cue: r(rider.cueAt), pop: r(rider.popAt), stand: r(rider.standAt),
      standSea: rider.standAt === undefined ? null : r(trial.placed + rider.standAt), fell: r(rider.fellAt),
      fellAfterStand: rider.fellAt !== undefined && rider.standAt !== undefined ? r(rider.fellAt - rider.standAt) : null, cause: rider.cause ?? null,
    });
  }
  emit({ kind: 'done', waves, seconds: (Date.now() - wall) / 1000 });
}

// ---------------------------------------------------------------------------------------------------------------
// 3.7b (`../reflex/README.md` §0.2-§0.4, amendment 1): a learned reflex, and the fold search.
//
// **The reflex** stands where a probe's planned turn stands (`AttachedRider.plannedTurn`): `planTick` calls `partAt(c, τ)`
// for c = 0..5 on every control tick from the stick's first tick past STEER_DEADBAND, before that tick's
// `PredictiveController.tick`. On channel 0 the reflex computes all six parts from what the controller has then (its
// prediction of the state now and its reference, as its previous tick left them; the stick) and returns them one by one.
//   part_c(τ) = clamp_{±bound_c}( plan_c(τ) + w(τ) · Σ_j G_cj · z_j )
//   c: 0 ankle, 1 twist, 2 lean, 3 twist asked, 4 the legs' depth, 5 the hips' fore-aft (amendment 1's hook);
//   plan_c(τ): the planned turn (`PlannedTurn.partAt`, 24 values = x[0..23] × the channel's bound, PLAN_BOUNDS_ALL);
//   z_j = −s · (x̂_i − r_i), i = RX_STATE[j]: the prediction's error from the reference, toward the steer;
//   G_cj, on the four feedback channels RX_FB = [ankle, lean, depth, fore-aft] only:
//         x[24 + 6k + j] × bound_c / (scale_j × √6), c = RX_FB[k], scale_j = the RMS of z_j over the window on today's
//         no-plan rides of the fold's training turns (measured in the fold's first pass by zero reflexes);
//   the window: τ from 0 to the stick's release + RX_AFTER s; w = 1, then a straight fall to 0 over its last RX_TAPER s.
// The rider then clamps the totals as for any plan (no bound widened). All-zero x adds nothing anywhere, bit for bit.
// ---------------------------------------------------------------------------------------------------------------
const RX_STATE = [2, 3, 0, 1, 4, 6] as const;
const RX_NAMES = ['bank', 'bankRate', 'roll', 'rollRate', 'yawRate', 'twist'] as const;
const RX_IN = RX_STATE.length;
const RX_CHANNELS = 6;
const RX_FB = [0, 2, 4, 5] as const;
const RX_VALUES = PLAN_VALUES_POSTURE + RX_FB.length * RX_IN;
const RX_AFTER = 2.0;
const RX_TAPER = 0.4;
const RX_DEADBAND = 0.05;
const RX_TWIST_RANGE = 0.87;
/** 3.7c: the share of the stick's own ask the total lean asked keeps toward the steer while the stick is held (rule 10). */
const RX_LEAN_FLOOR = 0.7;
class Reflex {
  /** The planned part's 24 scaled values (channel-major, toward the steer), as a planned turn carries them. */
  readonly values: Float64Array;
  readonly channels = RX_CHANNELS;
  private readonly plan: PlannedTurn;
  /** G_cj, per unit of the raw input (rad, rad/s), [channel][input]; rows of the channels without feedback are 0. */
  readonly gain: number[][];
  ticks = -1;
  side = 0;
  readonly now = [0, 0, 0, 0, 0, 0];
  private readonly parts = [0, 0, 0, 0, 0, 0];
  releaseAt = Number.NaN;
  /** With `record`, the raw inputs' sums of squares over the window (for the scales' rule). */
  readonly rec: { n: number; sq: number[] } | null;
  private readonly st = { calls: 0, window: 0, partClamp: [0, 0, 0, 0, 0, 0], leanClamp: 0, twistAskClamp: 0, depthAtBound: 0, trimAtBound: 0, leanFloor: 0, peak: [0, 0, 0, 0, 0, 0], fbPeak: [0, 0, 0, 0, 0, 0] };
  constructor(private readonly rider: Any, x: readonly number[], scales: readonly number[] | null, record = false) {
    if (x.length !== RX_VALUES) throw new Error(`a reflex takes ${RX_VALUES} values, not ${x.length}`);
    for (const v of x) if (!Number.isFinite(v) || v < -1 - 1e-12 || v > 1 + 1e-12) throw new Error('a reflex takes values in [-1, 1]');
    const planned = x.slice(0, PLAN_VALUES_POSTURE).map((v, i) => v * PLAN_BOUNDS_ALL[Math.floor(i / PLAN_FREE)]);
    this.plan = new PlannedTurn(planned);
    this.values = this.plan.values;
    const any = x.slice(PLAN_VALUES_POSTURE).some((v) => v !== 0);
    if (any && (!scales || scales.length !== RX_IN || scales.some((v) => !(v > 0)))) throw new Error('a reflex with gains needs its six scales');
    this.gain = Array.from({ length: RX_CHANNELS }, (_, c) => Array.from({ length: RX_IN }, (_, j) => {
      const k = (RX_FB as readonly number[]).indexOf(c);
      if (k < 0) return 0;
      const v = x[PLAN_VALUES_POSTURE + k * RX_IN + j];
      return v === 0 ? 0 : (v * PLAN_BOUNDS_ALL[c]) / (scales![j] * Math.sqrt(RX_IN));
    }));
    this.rec = record ? { n: 0, sq: new Array(RX_IN).fill(0) } : null;
  }
  partAt(channel: number, tau: number): number {
    if (channel === 0) this.compute(tau);
    return this.parts[channel] ?? 0;
  }
  private compute(tau: number): void {
    const p = this.parts;
    p.fill(0);
    this.st.calls += 1;
    const rd = this.rider;
    if (Number.isNaN(this.releaseAt) && tau > 0 && Math.abs(rd.steer) <= RX_DEADBAND) this.releaseAt = tau;
    const end = Number.isNaN(this.releaseAt) ? Number.POSITIVE_INFINITY : this.releaseAt + RX_AFTER;
    if (!(tau < end)) return;
    this.st.window += 1;
    const pr = rd.predictor;
    const xh = pr.predicted as number[];
    const ref = pr.reference.x as number[];
    const s = this.side;
    const z = new Array<number>(RX_IN);
    for (let j = 0; j < RX_IN; j += 1) {
      const i = RX_STATE[j];
      const e = -s * (xh[i] - ref[i]);
      z[j] = Number.isFinite(e) ? e : 0;
    }
    if (this.rec) { this.rec.n += 1; for (let j = 0; j < RX_IN; j += 1) this.rec.sq[j] += z[j] * z[j]; }
    const w = Math.min(1, (end - tau) / RX_TAPER);
    for (let c = 0; c < RX_CHANNELS; c += 1) {
      let fb = 0;
      const g = this.gain[c];
      for (let j = 0; j < RX_IN; j += 1) if (g[j] !== 0) fb += g[j] * z[j];
      fb *= w;
      let v = this.plan.partAt(c, tau) + fb;
      const bound = PLAN_BOUNDS_ALL[c];
      if (v > bound || v < -bound) { this.st.partClamp[c] += 1; v = Math.max(-bound, Math.min(bound, v)); }
      // 3.7c, rule 10's bound: while the stick is held, the lean part may not take the total lean asked toward the steer
      // below RX_LEAN_FLOOR of the stick's own ask (s × leanAsked); it may shape the lean, never cancel the stick.
      if (c === 2 && Math.abs(rd.steer) > RX_DEADBAND) {
        const floor = Math.min(0, -(1 - RX_LEAN_FLOOR) * s * rd.leanAsked);
        if (v < floor) { this.st.leanFloor += 1; v = floor; }
      }
      p[c] = v || 0;
      this.st.peak[c] = Math.max(this.st.peak[c], Math.abs(p[c]));
      this.st.fbPeak[c] = Math.max(this.st.fbPeak[c], Math.abs(fb));
    }
    // Read only: whether the rider's own clamps on the totals will bind (the asked lean and twist on this tick; the leg's
    // rest and the trim's target as they stand from the last substep).
    if (p[2] !== 0) {
      const bound = Math.max(rd.planLeanBound, Math.abs(rd.leanAsked));
      if (Math.abs(rd.leanAsked + s * p[2]) > bound) this.st.leanClamp += 1;
    }
    if (p[3] !== 0 && Math.abs(rd.twistAsked + s * p[3]) > RX_TWIST_RANGE) this.st.twistAskClamp += 1;
    if (p[4] !== 0 && (rd.leg.rest <= -0.3 + 1e-9 || rd.leg.rest >= -1e-9)) this.st.depthAtBound += 1;
    if (p[5] !== 0) {
      const range = (0.2 * (rd.feet.front - rd.feet.rear)) / 2;
      if (Math.abs(rd.copTarget.z) >= range - 1e-9) this.st.trimAtBound += 1;
    }
  }
  report(): Record<string, unknown> {
    return { side: this.side, releaseAt: r(this.releaseAt, 4), ...this.st, peak: this.st.peak.map((v) => r(v, 5)), fbPeak: this.st.fbPeak.map((v) => r(v, 5)) };
  }
}
const REFLEX_GIVEN: { x: number[]; scales: number[]; scripts: string[] } | null = process.env.REFLEX ? JSON.parse(readFileSync(process.env.REFLEX, 'utf8')) : null;
let twReflex: Reflex | null = null;

/**
 * 3.7b's lockstep exchange (3.6x Part 2's `sharedScores`, generalised): each member writes its own vector for a group's
 * key to SHARED_DIR and waits for every member's (SHARED_GROUPS: `A=s1a+s1b+…;B=…`), in the members' fixed order.
 */
function exchange(group: string, key: string, own: number[]): number[][] {
  const dir = process.env.SHARED_DIR!, me = process.env.SHARED_ME!;
  const members = (process.env.SHARED_GROUPS ?? '').split(';').map((g) => g.split('=')).find(([name]) => name === group)?.[1]?.split('+') ?? [];
  if (!members.includes(me)) throw new Error(`${me} is not a member of ${group}`);
  const file = (m: string): string => `${dir}/${group}.${key}.${m}.json`;
  writeFileSync(`${file(me)}.tmp`, JSON.stringify(own));
  renameSync(`${file(me)}.tmp`, file(me));
  const nap = new Int32Array(new SharedArrayBuffer(4));
  const t0 = Date.now();
  const all = members.map((m) => {
    while (!existsSync(file(m))) {
      if (Date.now() - t0 > 3 * 3600e3) throw new Error(`waited three hours for ${file(m)}`);
      Atomics.wait(nap, 0, 0, 2000);
    }
    return JSON.parse(readFileSync(file(m), 'utf8')) as number[];
  });
  emit({ kind: 'shared', group, key, members, own, all: all.map((xs) => xs.map((v) => r(v, 6))) });
  return all;
}

/**
 * **3.7b's fold mode** (README §0.4). One process per seed and a set of its waves (WAVES=5,6), serving one or more folds
 * (GROUPS=A or B,C), each fold's CMA-ES built alike in every member (its generator seed GROUP_SEEDS) and kept in lockstep
 * by `exchange`. The sea is run once to the last wave, keeping each wave's placement (the export, the turbulence and the
 * complete restore's record, 3.6x amendment 5). Then:
 *   pass `rec`: on every wave, the no-plan controls (Compress left and right; their rows in full) and two zero reflexes
 *     that record the inputs (must ride as the controls, frame for frame); each fold's six scales from its members' sums;
 *   generation g: on every wave (restored), the controls (their hash against pass `rec`'s) and every fold's λ reflexes on
 *     both sides; a candidate's own score = the sum of 3.6x's score (each case's guard) over this process's cases; the
 *     fold's = the sum over its members; the fold's best (the highest sum, the earlier on a tie) has its rides' rows
 *     written in full.
 * After PILOT generations a process waits for SETTINGS ({ gens, lambda, sigma }) and stops if λ or σ₀ differ from its own.
 * FRESH=on: one wave, no export and no restore (a fresh replay): the controls, and REFLEXES = [{ tag, x, scales, scripts }].
 */
function foldMode(): void {
  const SEED = Number(process.env.SEED ?? 1);
  const WAVES = (process.env.WAVES ?? '').split(',').filter(Boolean).map(Number).sort((a, b) => a - b);
  const FRESH = process.env.FRESH === 'on';
  if (WAVES.length === 0 || (FRESH && WAVES.length !== 1)) throw new Error('WAVES: one or more waves (one with FRESH=on)');
  const GROUPS = FRESH ? [] : (process.env.GROUPS ?? '').split(',').filter(Boolean);
  const GROUP_SEEDS: Record<string, number> = { A: 1, B: 2, C: 3 };
  const LAMBDA = Number(process.env.LAMBDA ?? 16);
  const SIGMA = Number(process.env.SIGMA ?? 0.3);
  const PILOT = Number(process.env.PILOT ?? 4);
  let GENS = Number(process.env.GENS ?? Number.POSITIVE_INFINITY);
  const TRIAL = Number(process.env.TRIAL ?? 20);
  const cases = JSON.parse(readFileSync(process.env.CASES!, 'utf8')).cases as { id: string; guard: number; H: number | null; target: number }[];
  const caseOf = (wave: number, script: string): { id: string; guard: number; H: number | null; target: number } => {
    const c = cases.find((x) => x.id === `big:s${SEED}:w${wave}:${script}`);
    if (!c) throw new Error(`no case big:s${SEED}:w${wave}:${script}`);
    return c;
  };
  const SIDES = ['compress:left', 'compress:right'];
  const given: { tag: string; x: number[]; scales: number[]; scripts: string[] }[] = FRESH && process.env.REFLEXES ? JSON.parse(readFileSync(process.env.REFLEXES, 'utf8')) : [];
  const CTL = FRESH ? (process.env.CTL ?? 'compress:left,compress:right,compress:straight').split(',').filter(Boolean) : SIDES;
  const search = `${OWNER}${EXTRA}`;
  (globalThis as { location?: { search: string } }).location = { search };
  const settings = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'auto' });
  const config = { ...surfZoneConfigFor(settings, SEED, true), compute: 'cpu' } as SurfZoneConfig & Record<string, unknown>;
  const opts: Record<string, unknown> = {};
  for (const key of RIDER_KEYS) if (config[key] !== undefined) opts[key] = config[key];
  const wall = Date.now();
  // Amendment 2 (README §0.12): one sea per process, run once from the spin-up to its last wave, keeping each wave's
  // placement; a pass on a wave restores that placement BEFORE its riders are placed (they sample the water when placed).
  interface Snap { wave: number; placed: number; sim: SurfZoneSimulation; physical: PhysicalSurfWater; water: SurfWater; state: Any; turbulence: Float32Array | Float64Array; recorded: ReturnType<typeof record> | null }
  const approach = (sim: SurfZoneSimulation): Snap[] => {
    const physical = PhysicalSurfWater.forSimulation(sim, undefined, 1);
    const water: SurfWater = {
      sampleAt: (x, y, z, o) => physical.sampleAt(x, y, z, o), surfaceAt: (x, z) => physical.surfaceAt(x, z),
      addReaction: () => {}, setSampleTime: (offset: number) => physical.setSampleTime(offset),
    };
    const out: Snap[] = [];
    const history: number[] = [];
    let lastTrigger = Number.NEGATIVE_INFINITY;
    let waves = 0;
    while (sim.solver.time < end) {
      sim.step(STEP);
      const t = sim.solver.time;
      history.push(water.surfaceAt(startX, probeZ));
      if (history.length > span) history.shift();
      const n = history.length;
      if (n >= 3 && history[n - 2] > history[n - 3] && history[n - 2] >= history[n - 1] && history[n - 2] - Math.min(...history) >= minRise && t - lastTrigger > 0.4 * config.peakPeriod) {
        lastTrigger = t;
        waves += 1;
        if (WAVES.includes(waves)) {
          const snap: Snap = FRESH ? { wave: waves, placed: t, sim, physical, water, state: null, turbulence: new Float64Array(0), recorded: null }
            : { wave: waves, placed: t, sim, physical, water, state: sim.exportState(), turbulence: sim.aeration.turbulence.slice(), recorded: record({ sim, physical }) };
          emit({ kind: 'placed', wave: waves, placed: r(t), seaTime: r(sim.seaTime), leaves: snap.recorded?.leaves.length ?? null, wall: (Date.now() - wall) / 1000, rssMB: Math.round(process.memoryUsage().rss / 1e6) });
          out.push(snap);
          if (out.length === WAVES.length) return out;
        }
      }
    }
    throw new Error(`waves ${WAVES} not all found`);
  };
  const first = new SurfZoneSimulation(config);
  const focus = first.breakPoint();
  const end = first.solver.time + 12 * config.peakPeriod;
  const startX = focus.x + rideLineupAlong(config);
  const startZ = focus.z - rideLineupOffset(config);
  const CUE_LATER = config.cueLater === 'on';
  const cueSample = createWaterSample();
  emit({ kind: 'control', mode: FRESH ? 'fresh' : 'fold', swell: 'big', hs: config.significantHeight, tp: config.peakPeriod, seed: SEED, waves: WAVES, groups: GROUPS, search, riderOptions: opts,
    cAt: C_AT, turnAt: TURN_AT, turnFor: TURN_FOR, hold: HOLD, lambda: LAMBDA, sigma: SIGMA, pilot: PILOT, reflex: { inputs: RX_NAMES, state: RX_STATE, feedback: RX_FB, after: RX_AFTER, taper: RX_TAPER, values: RX_VALUES, leanFloor: RX_LEAN_FLOOR, score: '3.7c' },
    given: given.map((g) => ({ tag: g.tag, scripts: g.scripts })), spinUp: (Date.now() - wall) / 1000 });
  emit({ kind: 'built', switches: printedSwitches(search, config) });
  const direction = (config.directionDegrees * Math.PI) / 180;
  const probeZ = startZ - 36;
  const span = Math.round((0.5 * config.peakPeriod) / STEP);
  const minRise = 0.3 * config.significantHeight;
  const snaps: Snap[] = approach(first);

  interface FRide extends Ride { wave: number; placed: number; reflex: Reflex | null; group: string | null; water: SurfWater }
  let weightsOut = false;
  const line = (o: unknown): string => JSON.stringify(o);
  const newRide = (snap: Snap, tag: string, script: Script, x: number[] | null, scales: number[] | null, group: string | null, k: number, rec = false): FRide => {
    const session = new RideSession(opts as ConstructorParameters<typeof RideSession>[0]);
    const water = snap.water;
    session.place({ x: startX, z: startZ, heading: 0, speed: 0, phase: 'prone' }, water);
    const reflex = x ? new Reflex(session.rider, x, scales, rec) : null;
    if (reflex) (session.rider as Any).plannedTurn = reflex;
    return { tag, search: -1, k, x, script, session, gauge: new WaveFrameGauge({ directionX: Math.sin(direction), directionZ: Math.cos(direction) }), sprinting: false, seenBehind: false, done: false,
      rows: [], lowest: Number.POSITIVE_INFINITY, pk30: Number.NEGATIVE_INFINITY, side: script.steer, wave: snap.wave, placed: snap.placed, reflex, group, water };
  };
  // 3.6x's `stepRide`, copied unchanged but for the ride's own wave and placement (WAVE and placed there).
  const stepRide = (ride: FRide, t: number): void => {
    const { session, water } = ride;
    const board = session.board;
    const frame: WaveFrame = ride.gauge.update(water, board.centerOfMass, board.velocity, STEP, 55);
    if (frame.valid && frame.aheadOfCrest > 3 && frame.crestSpeed > 2) ride.seenBehind = true;
    const closing = frame.crestSpeed - frame.speedShoreward;
    const toCrest = ride.seenBehind && frame.valid && frame.aheadOfCrest > 0 && closing > 0.5 ? frame.aheadOfCrest / closing : Number.POSITIVE_INFINITY;
    const prone = session.phase === 'prone';
    if (ride.arrival === undefined && ride.seenBehind && frame.valid && frame.aheadOfCrest <= 0.5 && frame.crestSpeed > 2) ride.arrival = t;
    const today = prone && (session.rider.popUpCue || inTakeOffWindow(frame));
    const cue = prone && playerCue(today, today && CUE_LATER ? speedThroughWater(board, water, cueSample) : 0, CUE_LATER);
    if (cue && ride.cueAt === undefined) ride.cueAt = t;
    if (today && ride.todayAt === undefined) ride.todayAt = t;
    let pop = false;
    if (prone && ride.popAt === undefined && ride.seenBehind) {
      if (!ride.sprinting && toCrest <= 2) ride.sprinting = true;
      if (cue && !ride.script.twin) pop = true;
    }
    if (pop) ride.popAt = t;
    const since = ride.standAt === undefined ? -1 : t - ride.standAt;
    const standing = session.phase === 'standing';
    const stance = stanceInput(ride.script, standing, since, standing, session);
    const steer = stance.steer ?? 0;
    delete stance.steer;
    const trim = trimOf(ride.script, standing, since, session, water);
    const input = { paddle: prone && !pop && ride.popAt === undefined, sprint: prone && ride.sprinting && !pop, popUp: pop, steer, ...stance, ...(trim ? { trim } : {}) };
    senseNow = t;
    session.step(STEP, water, input);
    const tag = ride.x === null ? {} : { rid: ride.tag };
    if (session.phase === 'standing' && ride.standAt === undefined) {
      ride.standAt = t;
      ride.rows.push(line({ kind: 'stand', script: ride.script.name, wave: ride.wave, t: r(t), sea: r(ride.placed + t), refusal: (session.rider as Any).popUpReport.refusal ?? null, ...tag }));
      if (!weightsOut) {
        weightsOut = true;
        const w = (session.rider as Any).predictor?.weights;
        emit({ kind: 'weights', plantFloor: w?.plantFloor ?? null, plantSpeed: w?.plantSpeed ?? null, weights: w ?? null });
      }
    }
    const attached = session.rider.attached;
    if (ride.standAt !== undefined && (attached || ride.fellAt === undefined)) {
      const tS = t - ride.standAt;
      const f: Record<string, unknown> = { kind: 'f', script: ride.script.name, wave: ride.wave, t: r(t), tS: r(tS), ...frameRow(session, water, input as unknown as Record<string, unknown>), ...tag };
      ride.rows.push(line(f));
      const o = onsetRow(session);
      if (o) {
        const plan = (session.rider as Any).plannedTurn as PlannedTurn | undefined;
        const oo: Record<string, unknown> = { kind: 'o', script: ride.script.name, wave: ride.wave, tS: r(tS), ...o, ...(plan ? { pA: r(plan.now[0], 5), pT: r(plan.now[1], 3), pL: r(plan.now[2] * DEG, 3), pTa: r(plan.now[3], 5), pD: r(plan.now[4], 5), pF: r(plan.now[5], 5), lr: r((session.rider as Any).leg.rest, 5), cz: r((session.rider as Any).copTarget.z, 5) } : {}), ...tag };
        ride.rows.push(line(oo));
        const ts = oo.tS as number;
        const hdg = oo.hdg as number;
        if (Math.abs(ts - 1.0) < 0.009) ride.h10 = hdg;
        if (ride.h10 !== undefined) {
          const d = ride.side * wrapDeg(hdg - ride.h10);
          if (Math.abs(ts - 2.0) < 0.009) ride.h20 = d;
          if (Math.abs(ts - 2.5) < 0.009) ride.h25 = d;
          if (ts >= 1.0 - 1e-9 && ts <= 3.0 + 1e-9) ride.pk30 = Math.max(ride.pk30, d);
        }
      }
      if (typeof f.res === 'number') ride.lowest = Math.min(ride.lowest, f.res as number);
      if (Math.abs((f.tS as number) - 2.5) < 0.009 && typeof f.vW === 'number') ride.v25 = f.vW as number;
      void wobbleRow(session, Math.round(t / STEP));
    }
    if (!attached && ride.fellAt === undefined) { ride.fellAt = t; ride.cause = session.separation ?? '?'; ride.done = true; }
    if (ride.passedAt === undefined && ride.arrival !== undefined && frame.valid && frame.aheadOfCrest < -1.5 && session.phase !== 'standing') ride.passedAt = t;
    if (ride.standAt !== undefined && t - ride.standAt >= HOLD) ride.done = true;
    if (ride.passedAt !== undefined && t > ride.passedAt + 1) ride.done = true;
    if (ride.popAt === undefined && ride.standAt === undefined && t > TRIAL - 1) ride.done = true;
    if (ride.popAt !== undefined && ride.standAt === undefined && session.phase === 'prone' && t > ride.popAt + 3) ride.done = true;
  };
  const outcome = (ride: FRide): Outcome => {
    const stood = ride.standAt !== undefined;
    const fellAt = ride.fellAt !== undefined && stood ? ride.fellAt - ride.standAt! : null;
    const lastS = stood ? Number(JSON.parse(ride.rows.filter((x) => x.startsWith('{"kind":"f"')).at(-1) ?? '{"tS":0}').tS) : 0;
    const lasts = stood && fellAt === null && lastS >= HOLD - 1e-6;
    const froth = fellAt !== null ? frothOf(ride.rows) : { frothMin: null, escapeAt: null };
    return { stood, lasts, fellAt, cause: ride.cause ?? null, h25: ride.h25 ?? null, v25: ride.v25 ?? null, lowest: Number.isFinite(ride.lowest) ? ride.lowest : null, pk30: Number.isFinite(ride.pk30) ? ride.pk30 : null, h20: ride.h20 ?? null, ...froth };
  };
  const hash = (rows: string[]): string => createHash('sha1').update(rows.join('\n')).digest('hex');
  /** One pass of one wave: restore its sea (unless FRESH), ride every ride to its hold or fall. */
  /** Restore a wave's placement (unless FRESH, where the one sea is still there); called before its riders are placed. */
  const seaAt = (snap: Snap, label: string): void => {
    if (FRESH) return;
    const { sim, physical } = snap;
    sim.importState(snap.state);
    sim.aeration.turbulence.set(snap.turbulence);
    const res = restore({ sim, physical }, snap.recorded!);
    if (res.missing.length > 0) emit({ kind: 'restore', at: label, wave: snap.wave, wrote: res.wrote, same: res.same, missing: res.missing.length, first: res.missing.slice(0, 5) });
    physical.invalidateSurfaceNodeCache();
    if (Math.abs(sim.solver.time - snap.placed) > 1e-9) throw new Error(`restored to ${sim.solver.time}, not ${snap.placed}`);
  };
  /** One pass of one wave, its sea already at the placement (`seaAt`): every ride to its hold or fall. */
  const ridePass = (snap: Snap, rides: FRide[], label: string): { seaMs: number; rideMs: number; steps: number } => {
    const { sim, water } = snap;
    for (const ride of rides) stepRide(ride, 0);
    let seaMs = 0, rideMs = 0, steps = 0;
    while (rides.some((x) => !x.done)) {
      const c0 = performance.now();
      sim.step(STEP);
      if (sim.solver.time < end) void water.surfaceAt(startX, probeZ);
      const t = sim.solver.time - snap.placed;
      const c1 = performance.now();
      for (const ride of rides) if (!ride.done) stepRide(ride, t);
      seaMs += c1 - c0; rideMs += performance.now() - c1; steps += 1;
      if (t >= TRIAL) for (const ride of rides) if (ride.standAt === undefined) ride.done = true;
    }
    emit({ kind: 'cost', at: label, wave: snap.wave, seaMs: Math.round(seaMs), rideMs: Math.round(rideMs), steps, riders: rides.length });
    return { seaMs, rideMs, steps };
  };

  if (FRESH) {
    const snap = snaps[0];
    seaAt(snap, 'fresh');
    const rides: FRide[] = CTL.map((s) => newRide(snap, `ctl:${s}`, parseScript(s), null, null, null, -1));
    for (const g of given) for (const s of g.scripts) rides.push(newRide(snap, `${g.tag}@${s}`, parseScript(s), g.x, g.scales, null, -1));
    ridePass(snap, rides, 'fresh');
    for (const ride of rides) {
      appendFileSync(OUT!, `${ride.rows.join('\n')}\n`);
      emit({ kind: 'replay', tag: ride.tag, script: ride.script.name, wave: ride.wave, hash: hash(ride.rows), ...outcome(ride), ...(ride.reflex ? { reflex: ride.reflex.report() } : {}) });
    }
    emit({ kind: 'done', seconds: (Date.now() - wall) / 1000 });
    return;
  }

  // Pass `rec`: the controls in full, and the zero reflexes that record the inputs.
  const ctlHash = new Map<string, string>();
  const sums = { n: 0, sq: new Array(RX_IN).fill(0) };
  const zero = new Array(RX_VALUES).fill(0);
  for (const snap of snaps) {
    seaAt(snap, 'rec');
    const rides = SIDES.map((s) => newRide(snap, `ctl:${s}`, parseScript(s), null, null, null, -1));
    for (const s of SIDES) rides.push(newRide(snap, `zero@${s}`, parseScript(s), zero, null, null, -1, true));
    ridePass(snap, rides, 'rec');
    for (const ride of rides) {
      const h = hash(ride.rows);
      if (ride.x === null) {
        ctlHash.set(`${snap.wave}:${ride.script.name}`, h);
        appendFileSync(OUT!, `${ride.rows.join('\n')}\n`);
        emit({ kind: 'ctl', gen: 'rec', wave: snap.wave, script: ride.script.name, hash: h, ...outcome(ride) });
      } else {
        // The zero reflex's rows carry `rid` and the plan's parts; its frames are compared without them (as `ident.py`).
        const bare = ride.rows.map((x) => { const o = JSON.parse(x); for (const k of ['rid', 'pA', 'pT', 'pL', 'pTa', 'pD', 'pF', 'lr', 'cz']) delete o[k]; return JSON.stringify(o); });
        const rec = ride.reflex!.rec!;
        sums.n += rec.n;
        rec.sq.forEach((v, j) => { sums.sq[j] += v; });
        emit({ kind: 'zero', wave: snap.wave, script: ride.script.name, sameAsControl: hash(bare) === ctlHash.get(`${snap.wave}:${ride.script.name}`), parts0: ride.rows.every((x) => !x.startsWith('{"kind":"o"') || /"pA":0,"pT":0,"pL":0,"pTa":0,"pD":0,"pF":0/.test(x)), n: rec.n, sq: rec.sq, reflex: ride.reflex!.report() });
      }
    }
  }
  const scales: Record<string, number[]> = {};
  for (const g of GROUPS) {
    const all = exchange(g, 'rec', [sums.n, ...sums.sq]);
    const n = all.reduce((a, xs) => a + xs[0], 0);
    scales[g] = sums.sq.map((_, j) => Math.sqrt(all.reduce((a, xs) => a + xs[1 + j], 0) / n));
    emit({ kind: 'scales', group: g, ticks: n, names: RX_NAMES, scales: scales[g] });
  }

  // The generations.
  const folds = GROUPS.map((g) => ({ g, cma: new Cma(RX_VALUES, LAMBDA, SIGMA, GROUP_SEEDS[g]), best: Number.NEGATIVE_INFINITY, bestAt: -1, n: 0 }));
  for (let gen = 0; ; gen += 1) {
    if (gen >= PILOT && !Number.isFinite(GENS)) {
      const nap = new Int32Array(new SharedArrayBuffer(4));
      while (!existsSync(process.env.SETTINGS!)) Atomics.wait(nap, 0, 0, 5000);
      const set = JSON.parse(readFileSync(process.env.SETTINGS!, 'utf8')) as { gens: number; lambda: number; sigma: number };
      emit({ kind: 'settings', ...set, wall: (Date.now() - wall) / 1000 });
      if (set.lambda !== LAMBDA || set.sigma !== SIGMA) { emit({ kind: 'stop', why: 'settings differ from the pilot', lambda: LAMBDA, sigma: SIGMA }); return; }
      GENS = set.gens;
    }
    if (gen >= GENS) break;
    const g0 = Date.now();
    const asked = folds.map((f) => f.cma.ask());
    const own = folds.map(() => new Array<number>(LAMBDA).fill(0));
    const kept = folds.map(() => Array.from({ length: LAMBDA }, () => [] as string[]));
    let seaMs = 0, rideMs = 0;
    for (const snap of snaps) {
      seaAt(snap, `g${gen}`);
      const rides = SIDES.map((s) => newRide(snap, `ctl:${s}`, parseScript(s), null, null, null, -1));
      // DEBUG_CANDS (machinery checks only): `off` rides no candidates, `zero` rides them with x = 0.
      const dbg = process.env.DEBUG_CANDS;
      if (dbg !== 'off') folds.forEach((f, fi) => asked[fi].forEach((x, k) => { for (const s of SIDES) rides.push(newRide(snap, `${f.g}:g${gen}:k${k}@w${snap.wave}:${s}`, parseScript(s), dbg === 'zero' ? x.map(() => 0) : x, scales[f.g], f.g, k)); }));
      const c = ridePass(snap, rides, `g${gen}`);
      seaMs += c.seaMs; rideMs += c.rideMs;
      for (const ride of rides) {
        if (ride.x === null) {
          emit({ kind: 'ctl', gen, wave: snap.wave, script: ride.script.name, same: ctlHash.get(`${snap.wave}:${ride.script.name}`) === hash(ride.rows), ...outcome(ride) });
          continue;
        }
        const fi = GROUPS.indexOf(ride.group!);
        const o = outcome(ride);
        const sc = scoreTurn(o, caseOf(snap.wave, ride.script.name));
        own[fi][ride.k] += sc;
        kept[fi][ride.k].push(ride.rows.join('\n'));
        emit({ kind: 'ride', group: ride.group, gen, k: ride.k, wave: snap.wave, script: ride.script.name, rid: ride.tag, score: sc, hash: hash(ride.rows), ...o, reflex: ride.reflex!.report() });
      }
    }
    folds.forEach((f, fi) => {
      const all = exchange(f.g, `g${gen}`, own[fi]);
      const sum = own[fi].map((_, k) => all.reduce((a, xs) => a + xs[k], 0));
      asked[fi].forEach((x, k) => {
        f.n += 1;
        const better = sum[k] > f.best;
        if (better) { f.best = sum[k]; f.bestAt = f.n; appendFileSync(OUT!, `${kept[fi][k].join('\n')}\n`); }
        emit({ kind: 'cand', group: f.g, gen, k, n: f.n, own: own[fi][k], score: sum[k], best: better, x });
      });
      f.cma.tell(asked[fi], sum);
      emit({ kind: 'gen', group: f.g, gen, best: r(f.best, 6), bestAt: f.bestAt, genBest: r(Math.max(...sum), 6), sigma: r(f.cma.sigma, 6), mean: f.cma.m.map((v) => r(v, 5)), seaMs: Math.round(seaMs), rideMs: Math.round(rideMs), seconds: (Date.now() - g0) / 1000 });
    });
  }
  emit({ kind: 'done', seconds: (Date.now() - wall) / 1000 });
}

void Vector3;
if (MODE === 'fold') foldMode();
else if (MODE === 'search' || MODE === 'replay' || MODE === 'matrix') searchMode();
else if (MODE === 'tw') testWaveMode();
else if (MODE === 'organic') organicMode();
else throw new Error(`unknown MODE ${MODE}`);
