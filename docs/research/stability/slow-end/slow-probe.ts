/**
 * **3.8f: `slow-probe.ts`** (`REGISTRATION.md` §2.2) is `scripts/stability-ride.ts`'s organic mode with these changes and
 * nothing else; every one is read-only or input-side, and no file under `src/` changes:
 *
 * 1. **Rider variants in one process.** `VARIANTS` is `name=extra;name=extra…` (extra appended to his address and to
 *    `EXTRA`). Each variant's address is parsed through the game's own `surfZoneConfigFor` and its rider options are taken
 *    from that config exactly as the ride process takes them (`RIDER_KEYS`). The sea is built from the base address; a
 *    variant whose config differs from the base's outside `RIDER_KEYS`, or whose built switches are not the asked ones,
 *    stops the process. Scripts are `variant/script`.
 * 2. **`KNOBS`** (`ankleGain=0.99`, …) written into `WOBBLE` (`src/physics/wobbleKnobs.ts`) for the whole process.
 * 3. **The press nudge.** `hisway~e` / `hisway~l` press Compress on frame N − 1 / N + 1 after the stand, N read from
 *    `PRESS` (a JSON file: `{ "<variant>": { "<seed>:<wave>": N } }`); the trim is his way's.
 * 4. **The long hold.** A script ending in `^` rides to `LONG_HOLD` s (default 8) after the stand; an `h5` row marks the
 *    frame on which the 5 s hold would have ended (the report's `t − standAt ≥ HOLD`).
 * 5. **Read-only `o` and `w` rows** (3.8d's probe's fields that need no ledger flag) on the his-way riders and on every
 *    rider when `TRACE_ALL=on`.
 *
 *   ./node_modules/.bin/rolldown docs/research/stability/slow-end/slow-probe.ts -o <bin>/slow-probe.mjs --format esm --platform node
 *   env SWELL=medium SEED=1 PERIODS=12 KNOBS=ankleGain=1 VARIANTS='today=;braced=&legTwist=braced' \
 *     SCRIPTS='today/hisway^,braced/hisway^,today/twin' PRESS=<press.json> OUT=<f> node --max-old-space-size=3200 <bin>/slow-probe.mjs
 */
import '../../../../scripts/stability-location';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { AttachedRider } from '../../../../src/physics/AttachedRider';
import type { BoardBody } from '../../../../src/physics/BoardBody';
import { stanceRoom } from '../../../../src/physics/humanBalance';
import { PhysicalSurfWater } from '../../../../src/physics/PhysicalSurfWater';
import { RideSession } from '../../../../src/physics/RideSession';
import { createWaterSample, type SurfWater } from '../../../../src/physics/SurfWater';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../../../../src/physics/takeOffCue';
import { WaveFrameGauge, type WaveFrame } from '../../../../src/physics/waveFrame';
import { WOBBLE, wobbleOff } from '../../../../src/physics/wobbleKnobs';
import { SurfZoneSimulation, rideLineupAlong, rideLineupOffset, type SurfZoneConfig } from '../../../../src/wave/SurfZoneSimulation';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const DEG = 180 / Math.PI;
const STEP = 1 / 60;
const G = 9.81;
const OWNER = '?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on';
const EXTRA = process.env.EXTRA ?? '&cueLater=on&plantFloor=6&flows=three';
const C_AT = Number(process.env.C_AT ?? 0.2);
const TURN_AT = Number(process.env.TURN_AT ?? 1.0);
const TURN_FOR = Number(process.env.TURN_FOR ?? 1.0);
const HOLD = Number(process.env.HOLD ?? 5);
const LONG_HOLD = Number(process.env.LONG_HOLD ?? 8);
const TRIM_SPEED = Number(process.env.TRIM_SPEED ?? 4.4);
const TRACE_ALL = process.env.TRACE_ALL === 'on';
const OUT = process.env.OUT;
if (OUT) writeFileSync(OUT, '');
const r = (x: number | undefined | null, n = 4): number | null => (typeof x === 'number' && Number.isFinite(x) ? Number(x.toFixed(n)) : null);
const emit = (line: unknown): void => {
  if (OUT) appendFileSync(OUT, `${JSON.stringify(line)}\n`);
  else process.stdout.write(`${JSON.stringify(line)}\n`);
};
for (const pair of (process.env.KNOBS ?? '').split(',').filter(Boolean)) {
  const [k, v] = pair.split('=');
  if (!(k in WOBBLE)) throw new Error(`unknown knob ${k}`);
  (WOBBLE as Record<string, number>)[k] = Number(v);
}
const KNOBS = { ...WOBBLE, off: wobbleOff() };
const PRESS: Record<string, Record<string, number>> = process.env.PRESS ? JSON.parse(readFileSync(process.env.PRESS, 'utf8')) : {};

// ---------------------------------------------------------------------------------------------------------------
// The scripts.
// ---------------------------------------------------------------------------------------------------------------
type Stance = 'none' | 'crouch' | 'compress' | 'snap';
interface Script { name: string; variant: string; base: string; stance: Stance; steer: number; trim: 'none' | 'release'; twin: boolean; shift: number; hold: number; trace: boolean }
function parseScript(full: string): Script {
  const slash = full.indexOf('/');
  if (slash < 0) throw new Error(`script ${full}: variant/script`);
  const variant = full.slice(0, slash);
  let name = full.slice(slash + 1);
  const long = name.endsWith('^');
  if (long) name = name.slice(0, -1);
  const hold = long ? LONG_HOLD : HOLD;
  if (name === 'twin') return { name: full, variant, base: 'twin', stance: 'none', steer: 0, trim: 'none', twin: true, shift: 0, hold, trace: false };
  if (name === 'hisway' || name === 'hisway~e' || name === 'hisway~l') {
    return { name: full, variant, base: 'hisway', stance: 'compress', steer: 0, trim: 'release', twin: false, shift: name === 'hisway~e' ? -1 : name === 'hisway~l' ? 1 : 0, hold, trace: true };
  }
  const [stance, way] = name.split(':');
  if (!['none', 'crouch', 'compress', 'snap'].includes(stance)) throw new Error(`unknown stance in ${full}`);
  const steer = way === 'straight' ? 0 : way === 'left' ? 1 : way === 'right' ? -1 : Number.NaN;
  if (!Number.isFinite(steer)) throw new Error(`unknown steer in ${full}`);
  return { name: full, variant, base: name, stance: stance as Stance, steer, trim: 'none', twin: false, shift: 0, hold, trace: TRACE_ALL || name === 'none:left' };
}
/** The stance and steer fields a script sends now (only nonzero ones, as the probes send them). */
function stanceInput(script: Script, standing: boolean, since: number, pressAt: number | undefined): Record<string, number> {
  const out: Record<string, number> = {};
  // The press nudge (3.8f): from frame `pressAt` after the stand; otherwise the ride process's own `since >= C_AT`.
  const pressed = pressAt !== undefined ? since >= 0 && Math.round(since / STEP) >= pressAt : since >= C_AT;
  if (script.stance !== 'none' && standing && pressed) out[script.stance] = 1;
  if (script.steer !== 0 && standing && since >= TURN_AT && since < TURN_AT + TURN_FOR) out.steer = script.steer;
  return out;
}
const vSample = createWaterSample();
const released = new WeakSet<object>();
function trimOf(script: Script, standing: boolean, since: number, session: RideSession, water: SurfWater): number {
  if (!standing || since < 0 || script.trim !== 'release') return 0;
  if (released.has(session)) return 0;
  if (speedThroughWater(session.board, water, vSample) >= TRIM_SPEED) { released.add(session); return 0; }
  return 1;
}

// ---------------------------------------------------------------------------------------------------------------
// The read-only rows (the ride process's `f` row verbatim; 3.8d's `o`/`w` fields that need no ledger).
// ---------------------------------------------------------------------------------------------------------------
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
      ...(lim.posture !== undefined ? { ps: r(lim.posture, 4), fl: r(lim.flight, 4) } : {}),
    });
  }
  if (!rd.attached && rd.fallTest !== undefined) out.ft = rd.fallTest;
  infeasible.set(session.rider, 0);
  return out;
}
const qa = new Vector3();
const qb = new Vector3();
/** 3.8d's `w` and `o` fields (README §0.3 of 3.6c, 3.6b), those that need no ledger flag, merged in one row. */
function traceRow(session: RideSession): Record<string, unknown> | null {
  const rd = session.rider as Any;
  const board = session.board as Any;
  if (!rd.attached || session.phase !== 'standing') return null;
  const tb = rd.twistBody ?? {};
  const leg = rd.leg;
  const s = rd.human.state;
  const sup = rd.support as { xMin: number; xMax: number };
  const side = qa.set(1, 0, 0).applyQuaternion(rd.heading);
  const up = qb.set(0, 1, 0).applyQuaternion(board.orientation);
  const roll = Math.atan2(up.dot(side), up.y);
  const wu = rd.waterUp as Vector3;
  const rail = roll - Math.atan2(wu.dot(side), wu.y);
  const fwd = qa.set(0, 0, 1).applyQuaternion(board.orientation);
  const hdg = Math.atan2(fwd.x, fwd.z);
  const lp = rd.leanProbe ?? {};
  const held = Math.max(0, rd.heldDepth ?? 0);
  const local = qb.copy(board.velocity).applyQuaternion(board.orientation.clone().invert());
  return {
    hdg: r(hdg * DEG, 3), roll: r(roll * DEG, 3), rail: r(rail * DEG, 3), bank: r(rd.bank.angle * DEG, 3), bankRate: r(rd.bank.rate * DEG, 2),
    ask: r(rd.leanAsked * DEG, 3), vS: r(lp.speedThrough, 3), pl: lp.planing,
    tw: r(rd.heldTwist, 4), twA: r(tb.angle, 5), twR: r(tb.rate, 5), twAct: r(tb.active, 4), twT: r(tb.torque, 4), twU: r(tb.upper, 5), twI: r(tb.inertia, 4),
    chain: r(rd.chainTwist, 3), om: r(board.angularVelocity.y, 5),
    lr: r(leg.rest, 5), le: r(leg.extension, 5), lf: r(leg.force, 2), lL: r(rd.legLoad, 2), lLen: r(rd.legLength, 5),
    aT: r(rd.ankleTorque, 3), aRest: r(rd.ankleRest, 5), swT: r(rd.swingTorque, 3), sw: r(rd.swing.angle, 5),
    cA: r(s.across, 5), cPA: r(s.pointAcross, 5), cSA: r(s.speedAcross, 5), cTA: r(s.tiltAcross, 5), cFA: r(s.feltAcross, 5),
    cH: r(s.height, 4), cW: r(s.omega, 4), cR: r(s.reach, 5), cM: r(s.margin, 5), cT: s.toward, cHalf: r((sup.xMax - sup.xMin) / 2, 5),
    bey: s.beyond ? 1 : 0, hd: r(held, 4), kt: r(stanceRoom(held, rd.stanceReach).kneeTravel, 4), kn: r(rd.human.knees, 4),
    vx: r(local.x, 4), vz: r(local.z, 4), copX: r(rd.contact.centreOfPressure.x, 5),
  };
}
function printedSwitches(search: string, config: Record<string, unknown>): Record<string, { asked: string; built: string | null }> {
  const out: Record<string, { asked: string; built: string | null }> = {};
  for (const [k, v] of new URLSearchParams(search)) {
    const built = k === 'canyonWaves' ? (config.canyonBed === 'b' ? 'true' : String(config.canyonBed ?? null)) : config[k] === undefined || config[k] === null ? null : String(config[k]);
    out[k] = { asked: v, built };
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// The organic drive (`stability-ride.ts` `organicMode`, verbatim but for the variants, the press and the hold).
// ---------------------------------------------------------------------------------------------------------------
const RIDER_KEYS = [
  'stroke', 'swim', 'extension', 'duckBody', 'snap', 'snapQuick', 'snapPivot', 'snapRecentre', 'snapDepth', 'snapStamp',
  'agile', 'legDrive', 'hull', 'railSuction', 'compressPull', 'carveFlex', 'snapLegs', 'snapCross', 'legPower', 'rider',
  'feltFrame', 'kneeRoom', 'stanceReach', 'ankleLimit', 'ankleRange', 'bankClamp', 'bodyBank', 'askCap', 'stanceDeep',
  'deepen', 'armCarry', 'trunk', 'buoyFrame', 'waterHeel', 'mountAgree', 'riderBody', 'riderCost', 'plantFloor', 'plantSpeed',
  'deckHollow', 'snapUpturn', 'swing', 'faceTrim', 'holdLine', 'slowStand', 'leanPace', 'turnGains', 'pushAnkle', 'pushTwist', 'wobbleNotch', 'turnAim', 'turnPlan', 'notchScope', 'turnFirst', 'deepPicture', 'slipAim', 'deepScope', 'slipShare', 'slipEnd', 'flows', 'legTwist', 'twistPicture', 'legTwistDamp', 'ankleLever', 'leanMetres', 'turnDip',
] as const;
function main(): void {
  const SEED = Number(process.env.SEED ?? 1);
  const PERIODS = Number(process.env.PERIODS ?? 12);
  const SWELL = (process.env.SWELL ?? 'medium') as 'medium' | 'big';
  const TRIAL = Number(process.env.TRIAL ?? 20);
  const SPRINT = 2;
  const CREST_PROBE = 36;
  const SCRIPTS = (process.env.SCRIPTS ?? '').split(',').filter(Boolean).map(parseScript);
  const settings = physicalSettingsFor('canyon', { swell: SWELL, tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'auto' });
  // The variants: each parsed through the game's own config, its rider options taken as the ride process takes them.
  const variants = new Map<string, { search: string; opts: Record<string, unknown> }>();
  const search = `${OWNER}${EXTRA}`;
  (globalThis as { location?: { search: string } }).location = { search };
  const config = { ...surfZoneConfigFor(settings, SEED, true), compute: 'cpu' } as SurfZoneConfig & Record<string, unknown>;
  const riderKeys = new Set<string>(RIDER_KEYS);
  const seaOf = (c: Record<string, unknown>): string => JSON.stringify(Object.keys(c).sort().filter((k) => !riderKeys.has(k)).map((k) => [k, c[k]]));
  const baseSea = seaOf(config);
  for (const spec of (process.env.VARIANTS ?? 'today=').split(';').filter(Boolean)) {
    const eq = spec.indexOf('=');
    const name = spec.slice(0, eq);
    const vSearch = `${search}${spec.slice(eq + 1)}`;
    (globalThis as { location?: { search: string } }).location = { search: vSearch };
    const vc = { ...surfZoneConfigFor(settings, SEED, true), compute: 'cpu' } as Record<string, unknown>;
    const switches = printedSwitches(vSearch, vc);
    const bad = Object.entries(switches).filter(([, v]) => v.asked !== v.built);
    if (bad.length) throw new Error(`variant ${name}: refused, ${JSON.stringify(bad)}`);
    if (seaOf(vc) !== baseSea) throw new Error(`variant ${name}: its sea config differs from the base address's`);
    const opts: Record<string, unknown> = {};
    for (const key of RIDER_KEYS) if (vc[key] !== undefined) opts[key] = vc[key];
    variants.set(name, { search: vSearch, opts });
    emit({ kind: 'variant', name, search: vSearch, switches, riderOptions: opts });
  }
  (globalThis as { location?: { search: string } }).location = { search };
  for (const s of SCRIPTS) if (!variants.has(s.variant)) throw new Error(`script ${s.name}: no variant ${s.variant}`);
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
  emit({ kind: 'control', mode: 'organic', probe: 'slow-probe', swell: SWELL, hs: config.significantHeight, tp: config.peakPeriod, seed: SEED, periods: PERIODS, scripts: SCRIPTS.map((s) => s.name), search, knobs: KNOBS, press: PRESS, cAt: C_AT, turnAt: TURN_AT, turnFor: TURN_FOR, hold: HOLD, longHold: LONG_HOLD, trimSpeed: TRIM_SPEED, spinUp: (Date.now() - wall) / 1000 });
  emit({ kind: 'built', switches: printedSwitches(search, config) });
  interface Rider {
    script: Script; session: RideSession; gauge: WaveFrameGauge; sprinting: boolean; seenBehind: boolean; pressAt?: number; marked: boolean;
    cueAt?: number; todayAt?: number; popAt?: number; standAt?: number; fellAt?: number; cause?: string; passedAt?: number; arrival?: number; done: boolean;
  }
  interface Trial { placed: number; riders: Rider[]; index: number }
  const trials: Trial[] = [];
  const active: Trial[] = [];
  const direction = (config.directionDegrees * Math.PI) / 180;
  const place = (index: number): Trial => {
    const trial: Trial = { placed: sim.solver.time, index, riders: [] };
    for (const script of SCRIPTS) {
      const session = new RideSession(variants.get(script.variant)!.opts as ConstructorParameters<typeof RideSession>[0]);
      session.place({ x: startX, z: startZ, heading: 0, speed: 0, phase: 'prone' }, water);
      let pressAt: number | undefined;
      if (script.shift !== 0) {
        const n = PRESS[script.variant]?.[`${SEED}:${index}`];
        // No press frame in the table: this wave did not stand (or press) in the reference; the nudged script presses by
        // the ride process's rule shifted by its frame (C_AT ± 1/60 rounded to frames), and the row says so.
        pressAt = n !== undefined ? n + script.shift : Math.round(C_AT / STEP) + script.shift;
        if (n === undefined) emit({ kind: 'pressMissing', script: script.name, wave: index, pressAt });
      }
      trial.riders.push({ script, session, gauge: new WaveFrameGauge({ directionX: Math.sin(direction), directionZ: Math.cos(direction) }), sprinting: false, seenBehind: false, done: false, pressAt, marked: false });
    }
    return trial;
  };
  const weightsSeen = new Set<string>();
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
    const stance = stanceInput(rider.script, standing, since, rider.pressAt);
    const steer = stance.steer ?? 0;
    delete stance.steer;
    const trim = trimOf(rider.script, standing, since, session, water);
    const input = { paddle: prone && !pop && rider.popAt === undefined, sprint: prone && rider.sprinting && !pop, popUp: pop, steer, ...stance, ...(trim ? { trim } : {}) };
    session.step(STEP, water, input);
    if (session.phase === 'standing' && rider.standAt === undefined) {
      rider.standAt = t;
      emit({ kind: 'stand', script: rider.script.name, wave: trial.index, t: r(t), sea: r(trial.placed + t), refusal: (session.rider as Any).popUpReport.refusal ?? null });
      if (!weightsSeen.has(rider.script.variant)) {
        weightsSeen.add(rider.script.variant);
        const w = (session.rider as Any).predictor?.weights;
        emit({ kind: 'weights', variant: rider.script.variant, plantFloor: w?.plantFloor ?? null, plantSpeed: w?.plantSpeed ?? null, weights: w ?? null });
      }
    }
    const attached = session.rider.attached;
    if (rider.script.twin) {
      if (attached && rider.todayAt !== undefined && t >= rider.todayAt - 0.5) emit({ kind: 'tw', script: rider.script.name, wave: trial.index, t: r(t), ph: session.phase, vW: r(vThrough(board, water).vW, 3) });
    } else if (rider.standAt !== undefined && (attached || rider.fellAt === undefined)) {
      emit({ kind: 'f', script: rider.script.name, wave: trial.index, t: r(t), tS: r(t - rider.standAt), ...frameRow(session, water, input as unknown as Record<string, unknown>) });
      if (rider.script.trace) {
        const o = traceRow(session);
        if (o) emit({ kind: 'o', script: rider.script.name, wave: trial.index, tS: r(t - rider.standAt), ...o });
      }
    }
    if (!attached && rider.fellAt === undefined) { rider.fellAt = t; rider.cause = session.separation ?? '?'; rider.done = true; }
    if (rider.passedAt === undefined && rider.arrival !== undefined && frame.valid && frame.aheadOfCrest < -1.5 && session.phase !== 'standing') rider.passedAt = t;
    // The 5 s hold's end, marked (the report's rule); a long-hold script rides on to its own hold.
    if (rider.standAt !== undefined && !rider.marked && t - rider.standAt >= HOLD) {
      rider.marked = true;
      emit({ kind: 'h5', script: rider.script.name, wave: trial.index, t: r(t), tS: r(t - rider.standAt), fell: rider.fellAt !== undefined });
    }
    if (rider.standAt !== undefined && t - rider.standAt >= rider.script.hold) rider.done = true;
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
      if (t - trial.placed >= TRIAL) for (const rider of trial.riders) if (rider.standAt === undefined) rider.done = true;
      if (trial.riders.every((rider) => rider.done)) active.splice(k, 1);
    }
  }
  for (const trial of trials) for (const rider of trial.riders) {
    emit({
      kind: 'summary', mode: 'organic', swell: SWELL, seed: SEED, script: rider.script.name, wave: trial.index, placed: r(trial.placed), cue: r(rider.cueAt), pop: r(rider.popAt), stand: r(rider.standAt),
      standSea: rider.standAt === undefined ? null : r(trial.placed + rider.standAt), fell: r(rider.fellAt),
      fellAfterStand: rider.fellAt !== undefined && rider.standAt !== undefined ? r(rider.fellAt - rider.standAt) : null, cause: rider.cause ?? null, pressAt: rider.pressAt ?? null,
    });
  }
  emit({ kind: 'done', waves, seconds: (Date.now() - wall) / 1000 });
}

void Vector3;
main();
