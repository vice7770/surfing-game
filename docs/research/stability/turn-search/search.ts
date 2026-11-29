/**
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
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { TEST_WAVE_STARTS, testWaveOverrides } from '../../../../src/game/testWave';
import { AttachedRider } from '../../../../src/physics/AttachedRider';
import { BoardBody as BoardBodyClass } from '../../../../src/physics/BoardBody';
import { stanceRoom } from '../../../../src/physics/humanBalance';
import { WOBBLE, wobbleOff } from '../../../../src/physics/wobbleKnobs';
import { PLAN_BOUNDS, PLAN_FREE, PLAN_VALUES, PlannedTurn } from '../../../../src/physics/plannedTurn';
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
interface Outcome { stood: boolean; lasts: boolean; fellAt: number | null; cause: string | null; h25: number | null; v25: number | null; lowest: number | null; pk30: number | null; h20: number | null }
function score(o: Outcome, guard: number): number {
  if (!o.stood || o.lowest === null) return -1;
  if (o.lasts && o.h25 !== null && o.v25 !== null) return (o.v25 >= guard ? 4000 : 2000) + o.h25 + 0.001 * o.lowest;
  return 100 * (o.fellAt ?? 0) + o.lowest;
}
const wrapDeg = (d: number): number => ((((d + 180) % 360) + 360) % 360) - 180;

/** One case's ride in the search: its script, the plan (undefined for the no-plan control), and what it records. */
interface Ride { tag: string; search: number; k: number; x: number[] | null; script: Script; session: RideSession; gauge: WaveFrameGauge; sprinting: boolean; seenBehind: boolean;
  cueAt?: number; todayAt?: number; popAt?: number; standAt?: number; fellAt?: number; cause?: string; passedAt?: number; arrival?: number; done: boolean;
  rows: string[]; h10?: number; h20?: number; h25?: number; v25?: number; lowest: number; pk30: number; side: number }

function searchMode(): void {
  const SEED = Number(process.env.SEED ?? 1);
  const SWELL = (process.env.SWELL ?? 'big') as 'medium' | 'big';
  const WAVE = Number(process.env.WAVE ?? 1);
  const REPLAY = process.env.MODE === 'replay';
  const TRIAL = Number(process.env.TRIAL ?? 20);
  let LAMBDA = Number(process.env.LAMBDA ?? 16);
  let SIGMA = Number(process.env.SIGMA ?? 0.3);
  const RIDES = Number(process.env.RIDES ?? 400);
  // SEARCHES: `<script>#<rng seed>#<guard m/s>` per search, comma-separated; the no-plan control rides once per script.
  // Replay: PLANS = a JSON file of [{ tag, script, values (the 16 scaled values) }].
  // Amendment 2: with SETTINGS (a file), the searches' λ and σ₀ are read from it once the sea has reached the wave (the
  // process waits for the file there), so a search's approach can run while the pilot finishes.
  const makeSearches = () => (REPLAY ? [] : (process.env.SEARCHES ?? '').split(',').filter(Boolean).map((s, i) => {
    const [script, seed, guard] = s.split('#');
    return { i, script: parseScript(script), seed: Number(seed), guard: Number(guard), cma: new Cma(PLAN_VALUES, LAMBDA, SIGMA, Number(seed)), rides: 0, best: Number.NEGATIVE_INFINITY, bestK: -1 };
  }));
  let searches = makeSearches();
  const plans: { tag: string; script: string; values: number[] }[] = REPLAY ? JSON.parse(readFileSync(process.env.PLANS!, 'utf8')) : [];
  const scripts = [...new Set([...searches.map((s) => s.script.name), ...plans.map((p) => p.script)])];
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
    return { tag, search, k, x, script, session, gauge: new WaveFrameGauge({ directionX: Math.sin(direction), directionZ: Math.cos(direction) }), sprinting: false, seenBehind: false, done: false,
      rows: [], lowest: Number.POSITIVE_INFINITY, pk30: Number.NEGATIVE_INFINITY, side: script.steer };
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
    session.step(STEP, water, input);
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
    return { stood, lasts, fellAt, cause: ride.cause ?? null, h25: ride.h25 ?? null, v25: ride.v25 ?? null, lowest: Number.isFinite(ride.lowest) ? ride.lowest : null, pk30: Number.isFinite(ride.pk30) ? ride.pk30 : null, h20: ride.h20 ?? null };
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
      physical.invalidateSurfaceNodeCache();
    }
    const rides: Ride[] = [];
    for (const s of scripts) rides.push(newRide(`ctl:${s}`, -1, -1, parseScript(s), null, null));
    const asked = searches.map((s) => s.cma.ask());
    searches.forEach((s, i) => asked[i].forEach((x, k) => rides.push(newRide(`s${s.i}:g${gen}:k${k}`, s.i, k, s.script, x, scaled(x)))));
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
      const scores = outs.map((o) => score(o, s.guard));
      mine.forEach((ride, k) => {
        s.rides += 1;
        const better = scores[k] > s.best;
        if (better) { s.best = scores[k]; s.bestK = s.rides; }
        emit({ kind: 'ride', search: s.i, script: s.script.name, rng: s.seed, gen, k, n: s.rides, score: scores[k], best: better, x: ride.x!, values: scaled(ride.x!), hash: hash(ride.rows), ...outs[k] });
        if (better) appendFileSync(OUT!, `${ride.rows.join('\n')}\n`);
      });
      s.cma.tell(mine.map((x) => x.x!), scores);
      emit({ kind: 'gen', seaMs: Math.round(seaMs), rideMs: Math.round(rideMs), steps, rideSteps, search: s.i, script: s.script.name, rng: s.seed, gen, rides: s.rides, best: r(s.best, 6), bestAt: s.bestK, genBest: r(Math.max(...scores), 6), sigma: r(s.cma.sigma, 6), mean: s.cma.m.map((v) => r(v, 5)), seconds: (Date.now() - g0) / 1000 });
    }
  }
  emit({ kind: 'done', seconds: (Date.now() - wall) / 1000 });
}

void Vector3;
if (MODE === 'search' || MODE === 'replay') searchMode();
else throw new Error(`unknown MODE ${MODE}`);
