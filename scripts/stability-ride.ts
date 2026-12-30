/**
 * **One ride process of the stability benchmark** (`docs/research/stability/README.md`; `npm run report:stability` runs it).
 *
 * READ ONLY. Nothing here writes into the game's state: the drives send the game's own inputs, and the rows read the
 * session after each step. The drives are 3.5z's probe's (`docs/research/new-rider/3.5/take-off-stall.ts`) verbatim, its
 * instruments dropped:
 *
 *  * `MODE=tw` — the test wave (`TW=catch|ride`) on the game's own `SurfZoneRunner`, as the probe's catch mode drives it:
 *    the recorded sea restored, the rider placed on the first step (`testWaveStart`), the cue read from the runner's
 *    status, the pop on its first frame. One ride per process.
 *  * `MODE=organic` — 3.5o–3.5z's organic take-off drive on Canyon B (`SWELL=medium|big`, the Surf screen's sizes through
 *    `physicalSettingsFor`), `SEED`, `PERIODS`: a rider placed prone at the lineup for every wave the probe detects, per
 *    script in `SCRIPTS`. Riders read the water and never push it.
 *
 * Scripts: `<stance>:<steer>` with stance `none|crouch|compress|snap` (held at 1 from `C_AT` = 0.2 s after the stand) and
 * steer `straight|left|right` (±1, +1 the board's left, from `TURN_AT` = 1.0 s for `TURN_FOR` = 1.0 s); `hisway` (3.5z's
 * `cueCTv`: Compress from `C_AT`, the trim at +1 from the stand, released from the step after the first standing frame
 * with vW ≥ `TRIM_SPEED` = 4.4 m/s); `twin` (never pops: the probe's `paddle` on the test wave and `never` on the Canyon).
 *
 * One change to the organic drive: a rider that has stood is not dropped at the trial's `TRIAL` s; it rides to its hold.
 *
 * Rows (JSON lines to `OUT`): `control`, `built` (the requested switches as the config built them, the predictor's
 * weights), `stand`, `f` (each frame from the stand while attached, and the first frame off), `tw` (the twin's speed through
 * the water each frame), `summary`, `done`.
 *
 * `MARK=<s>`, for a ride held longer than the report's (`HOLD=8 MARK=5`): a `mark` row right after the row on which a hold of that many seconds would have ended the ride, so that it can be cut there.
 * `DETAIL=on` adds to each `f` row what the report itself doesn't read (`detailRow`): the nose, the board's roll, the body's lean, the lean asked, where the feet press.
 * `SEA_TOUCH=single|two`, on the Canyon: a harmless change of the sea, as a measure of how many verdicts turn by chance. `single` rounds its water to single precision after each step, as the card holds
 * it; `two` takes every step of it in at least two parts.
 *
 * The address is `ADDRESS` (a file, default `docs/research/stability/address.txt`) with `EXTRA` on top (`stability-address.ts`).
 *
 *   ./node_modules/.bin/rolldown scripts/stability-ride.ts -o dist/scripts/stability-ride.mjs --format esm --platform node
 *   env MODE=tw TW=catch SCRIPT=compress:left EXTRA='&fastRail=' OUT=<f> node --max-old-space-size=3200 dist/scripts/stability-ride.mjs
 *   env MODE=organic SWELL=medium SEED=1 PERIODS=12 SCRIPTS=hisway EXTRA=… OUT=<f> node --max-old-space-size=3200 dist/scripts/stability-ride.mjs
 */
import './stability-location';
import { ADDRESS_FILE, readAddress, switchesOf, withExtra } from './stability-address';
import { appendFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { surfZoneConfigFor } from '../src/game/PhysicalMode';
import { physicalSettingsFor } from '../src/game/SurfConditions';
import { testWaveOverrides, testWaveStart } from '../src/game/testWave';
import { AttachedRider } from '../src/physics/AttachedRider';
import type { BoardBody } from '../src/physics/BoardBody';
import { PhysicalSurfWater } from '../src/physics/PhysicalSurfWater';
import { RideSession, type RiderPlacement } from '../src/physics/RideSession';
import { createWaterSample, type SurfWater } from '../src/physics/SurfWater';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../src/physics/takeOffCue';
import { WaveFrameGauge, type WaveFrame } from '../src/physics/waveFrame';
import { cflSubsteps } from '../src/wave/ShallowWaterSolver';
import { SURF_ZONE_STEP, SurfZoneRunner, type RideRequest } from '../src/wave/SurfZoneRunner';
import { SurfZoneSimulation, rideLineupAlong, rideLineupOffset, type SurfZoneConfig } from '../src/wave/SurfZoneSimulation';
import { TEST_WAVE, type TestWaveMode } from '../src/wave/testWave';
import { timingRides } from './timing-ride';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const DEG = 180 / Math.PI;
const STEP = 1 / 60;
const G = 9.81;
const MODE = process.env.MODE ?? 'tw';
const ADDRESS = readAddress(process.env.ADDRESS ?? ADDRESS_FILE, process.env.EXTRA ?? '');
const C_AT = Number(process.env.C_AT ?? 0.2);
const TURN_AT = Number(process.env.TURN_AT ?? 1.0);
const TURN_FOR = Number(process.env.TURN_FOR ?? 1.0);
const HOLD = Number(process.env.HOLD ?? 5);
const TRIM_SPEED = Number(process.env.TRIM_SPEED ?? 4.4);
const OUT = process.env.OUT;
const DETAIL = process.env.DETAIL === 'on';
const MARK = Number(process.env.MARK ?? Number.NaN);
if (OUT) writeFileSync(OUT, '');
const r = (x: number | undefined | null, n = 4): number | null => (typeof x === 'number' && Number.isFinite(x) ? Number(x.toFixed(n)) : null);
const emit = (line: unknown): void => {
  if (OUT) appendFileSync(OUT, `${JSON.stringify(line)}\n`);
  else process.stdout.write(`${JSON.stringify(line)}\n`);
};

// ---------------------------------------------------------------------------------------------------------------
// The scripts.
// ---------------------------------------------------------------------------------------------------------------
type Stance = 'none' | 'crouch' | 'compress' | 'snap';
interface Script { name: string; stance: Stance; steer: number; trim: 'none' | 'release'; twin: boolean }
function parseScript(name: string): Script {
  if (name === 'twin') return { name, stance: 'none', steer: 0, trim: 'none', twin: true };
  if (name === 'hisway') return { name, stance: 'compress', steer: 0, trim: 'release', twin: false };
  const [stance, way] = name.split(':');
  if (!['none', 'crouch', 'compress', 'snap'].includes(stance)) throw new Error(`unknown stance in ${name}`);
  const steer = way === 'straight' ? 0 : way === 'left' ? 1 : way === 'right' ? -1 : Number.NaN;
  if (!Number.isFinite(steer)) throw new Error(`unknown steer in ${name}`);
  return { name, stance: stance as Stance, steer, trim: 'none', twin: false };
}
/** The stance and steer fields a script sends now (only nonzero ones, as the probes send them). */
function stanceInput(script: Script, standing: boolean, since: number, held = standing): Record<string, number> {
  const out: Record<string, number> = {};
  if (script.stance !== 'none' && held && since >= C_AT) out[script.stance] = 1;
  if (script.steer !== 0 && standing && since >= TURN_AT && since < TURN_AT + TURN_FOR) out.steer = script.steer;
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
/**
 * `DETAIL=on`, read only: one standing step's angles, deg, places, m, and loads. Every angle and place across the board is + toward its left (+x), as the steer.
 * `hd` the nose's heading, on `crs`'s scale; `ns` how high it points; `ro` the board's roll about the surfer's heading, from the level; `rl` the same from the water under
 * it; `b` the body's lean; `as` the lean the stick asks; `am` and `pl` the lean the planned balance aims at and the one its plan is at (empty while it has none); `sh` its
 * share of the command; `sq` what `slowBoard` adds to the lean asked; `cp` where the weight presses on the deck, off the middle line; `ld` how hard, body weights; `an` and `tk` the commands sent to the ankles (deg)
 * and the trunk (N·m); `fd` how far the legs are folded; `rm` how near the feet are to their edge, their grip or a lift; `sx` the water's tilt across the heading and
 * `sf` along it (+ down ahead); `wa` the wetted area, m²; `x`, `z`; `ah` how far ahead of the crest.
 */
const across = new Vector3(), boardUp = new Vector3(), nose = new Vector3(), ahead = new Vector3();
function detailRow(session: RideSession, water: SurfWater, aheadOfCrest: number | null): Record<string, unknown> {
  const { board } = session;
  const rd = session.rider as Any;
  across.set(1, 0, 0).applyQuaternion(rd.heading);
  ahead.set(0, 0, 1).applyQuaternion(rd.heading);
  boardUp.set(0, 1, 0).applyQuaternion(board.orientation);
  nose.set(0, 0, 1).applyQuaternion(board.orientation);
  const at = board.centerOfMass;
  const under = water.sampleAt(at.x, at.y, at.z, sample);
  const roll = Math.atan2(boardUp.dot(across), boardUp.y);
  const tilt = -Math.atan(under.slopeX * across.x + under.slopeZ * across.z);
  const planned = rd.waterBalance?.water as Any;
  const asks = planned?.held && (planned.at || Math.abs(rd.leanAsked) > 1e-6);
  const f = rd.contact.force;
  const sent = rd.predictor?.sent as number[] | undefined;
  return {
    hd: r(Math.atan2(nose.x, nose.z) * DEG, 2), ns: r(Math.asin(Math.max(-1, Math.min(1, nose.y))) * DEG, 2), ro: r(roll * DEG, 2), rl: r((roll - tilt) * DEG, 2),
    b: r(rd.bank.angle * DEG, 2), as: r(rd.leanAsked * DEG, 2), ...(asks ? { am: r(-planned.aim.x[2] * DEG, 2), pl: r(-planned.held.x[2] * DEG, 2) } : {}), sh: r(rd.waterBalance?.share, 3), ...(rd.waterBalance?.squares ? { sq: r(-rd.waterBalance.square * DEG, 2) } : {}),
    cp: r(rd.contact.centreOfPressure.x, 4), ld: r(Math.hypot(f.x, f.y, f.z) / (rd.mass * G), 3), ...(sent ? { an: r(-sent[0] * DEG, 2), tk: r(-sent[1], 1) } : {}),
    fd: r(-rd.leg.rest, 3), rm: r(rd.rawMargin, 3), sx: r(tilt * DEG, 2), sf: r(-Math.atan(under.slopeX * ahead.x + under.slopeZ * ahead.z) * DEG, 2), wa: r(board.wettedArea, 3),
    x: r(at.x, 2), z: r(at.z, 2), ah: r(aheadOfCrest, 2),
  };
}
function frameRow(session: RideSession, water: SurfWater, input: Record<string, unknown>, aheadOfCrest: number | null = null): Record<string, unknown> {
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
      // Step 3.6z Part A2 (`?flows=three` only): the bar's two further margins, the posture backstop's and the flight's.
      ...(lim.posture !== undefined ? { ps: r(lim.posture, 4), fl: r(lim.flight, 4) } : {}),
      ...(DETAIL ? detailRow(session, water, aheadOfCrest) : {}),
    });
  }
  // Step 3.6z (read-only): which of `endStep`'s tests separated the rider, on the first frame off.
  if (!rd.attached && rd.fallTest !== undefined) out.ft = rd.fallTest;
  infeasible.set(session.rider, 0);
  return out;
}
/** The switches the address asks for, as the config built them (`canyonWaves=true` is `canyonBed: 'b'`). */
function printedSwitches(search: string, config: Record<string, unknown>): Record<string, { asked: string; built: string | null }> {
  const out: Record<string, { asked: string; built: string | null }> = {};
  for (const [k, v] of switchesOf(search)) {
    const built = k === 'canyonWaves' ? (config.canyonBed === 'b' ? 'true' : String(config.canyonBed ?? null)) : config[k] === undefined || config[k] === null ? null : String(config[k]);
    out[k] = { asked: v, built };
  }
  return out;
}

/**
 * A `parts` row at the ride's end: `old`, the seconds (as `standSea` counts them) with steps for which the rule without `?waterSteps=one` takes more than one part (how many of each second's), and `more`, the steps taken so.
 * A ride that ends before the first of them rides the same sea, to the digit, with that switch and without.
 */
function watchParts(sim: SurfZoneSimulation): () => void {
  const { solver } = sim, own = solver.stepParts, old: Record<string, number> = {};
  let more = 0;
  solver.stepParts = (dt: number): number => {
    const parts = own.call(solver, dt), second = Math.floor(solver.time);
    if (cflSubsteps(dt, solver.maxStableStep()) > 1) old[second] = (old[second] ?? 0) + 1;
    if (parts > 1) more += 1;
    return parts;
  };
  return () => emit({ kind: 'parts', more, old });
}

/** `SEA_TOUCH`: the sea's step, with a change that means nothing. */
function touched(sim: SurfZoneSimulation): (dt: number) => void {
  const touch = process.env.SEA_TOUCH ?? '', { solver } = sim, own = solver.stepParts;
  if (touch === '') return (dt) => sim.step(dt);
  if (touch === 'two') {
    solver.stepParts = (dt: number): number => Math.max(2, own.call(solver, dt));
    return (dt) => sim.step(dt);
  }
  if (touch !== 'single') throw new Error(`SEA_TOUCH=single|two, not ${touch}`);
  return (dt) => {
    sim.step(dt);
    for (const field of [solver.h, solver.qx, solver.qz]) for (let i = 0; i < field.length; i += 1) field[i] = Math.fround(field[i]);
  };
}

// ---------------------------------------------------------------------------------------------------------------
// MODE=tw: the test wave, one ride per process (3.5z's catch mode).
// ---------------------------------------------------------------------------------------------------------------
function testWaveMode(): void {
  const TW = (process.env.TW ?? 'catch') as TestWaveMode;
  const script = parseScript(process.env.SCRIPT ?? 'none:straight');
  const SECONDS = Number(process.env.SECONDS ?? (TW === 'catch' ? 12 : 8));
  const search = withExtra(ADDRESS, `&testWave=${TW}`);
  (globalThis as { location?: { search: string } }).location = { search };
  const settings = { ...physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), tide: 0, windSpeed: 0 };
  const config = surfZoneConfigFor(settings, TEST_WAVE.seed, false, testWaveOverrides(TW, undefined)) as SurfZoneConfig & Record<string, unknown>;
  const wall = Date.now();
  const runner = new SurfZoneRunner(config, { rider: true });
  const { simulation } = runner;
  const start = simulation.exportState();
  const parts = watchParts(simulation);
  const session = runner.session!;
  emit({ kind: 'control', mode: 'tw', tw: TW, script: script.name, search, seaTime: simulation.seaTime, spinUp: (Date.now() - wall) / 1000, cAt: C_AT, turnAt: TURN_AT, turnFor: TURN_FOR, hold: HOLD, trimSpeed: TRIM_SPEED });
  emit({ kind: 'built', switches: printedSwitches(search, config) });
  simulation.importState(start);
  runner.invalidateTubeApproach();
  const placement: RiderPlacement = testWaveStart(TW).placement;
  const seaAt0 = simulation.seaTime;
  let cueAt = Number.NaN, standAt = Number.NaN, fellAt = Number.NaN, passedAt = Number.NaN;
  let popped = false;
  let marked = false;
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
    const stance = stanceInput(script, standing, since, !Number.isNaN(standAt));
    const trim = trimOf(script, standing, since, session, runner.water);
    const steer = stance.steer ?? 0;
    delete stance.steer;
    const request: RideRequest = {
      paddle: TW === 'catch' && lying && !popped, popUp, steer, retry: false, ...stance, ...(trim ? { trim } : {}),
      ...(step === 0 ? { place: placement } : {}),
    };
    runner.advance(1, request);
    const st = runner.status().ride!;
    if (st.phase === 'standing' && Number.isNaN(standAt)) {
      standAt = t;
      emit({ kind: 'stand', t: r(t), sea: r(seaAt0 + t), refusal: (session.rider as Any).popUpReport.refusal ?? null });
    }
    if (!weights && st.phase === 'standing') {
      weights = true;
      const w = (session.rider as Any).predictor?.weights;
      emit({ kind: 'weights', plantFloor: w?.plantFloor ?? null, plantSpeed: w?.plantSpeed ?? null, weights: w ?? null });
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
      emit({ kind: 'f', t: r(t), tS: r(t - standAt), ...frameRow(session, runner.water, request as unknown as Record<string, unknown>, wf.valid ? wf.aheadOfCrest : null) });
    }
    if (!marked && t - standAt >= MARK) { marked = true; emit({ kind: 'mark' }); }
    if (!Number.isNaN(fellAt)) break;
    if (!Number.isNaN(standAt) && t - standAt >= HOLD) break;
  }
  emit({
    kind: 'summary', mode: 'tw', tw: TW, script: script.name, cue: r(cueAt), stand: r(standAt), standSea: Number.isNaN(standAt) ? null : r(seaAt0 + standAt), fell: r(fellAt),
    fellAfterStand: !Number.isNaN(fellAt) && !Number.isNaN(standAt) ? r(fellAt - standAt) : null, cause: runner.status().ride?.separation ?? null,
  });
  parts();
  emit({ kind: 'done', seconds: (Date.now() - wall) / 1000 });
}

// ---------------------------------------------------------------------------------------------------------------
// MODE=organic: 3.5z's organic drive (`take-off-stall.ts` `organicMode`), its instruments dropped.
// ---------------------------------------------------------------------------------------------------------------
const RIDER_KEYS = [
  'stroke', 'swim', 'extension', 'duckBody', 'snap', 'snapQuick', 'snapPivot', 'snapRecentre', 'snapDepth', 'snapStamp',
  'agile', 'legDrive', 'hull', 'railSuction', 'compressPull', 'carveFlex', 'snapLegs', 'snapCross', 'legPower', 'rider',
  'feltFrame', 'kneeRoom', 'stanceReach', 'ankleLimit', 'ankleRange', 'bankClamp', 'bodyBank', 'askCap', 'stanceDeep',
  'deepen', 'armCarry', 'trunk', 'buoyFrame', 'waterHeel', 'mountAgree', 'riderBody', 'riderCost', 'plantFloor', 'plantSpeed',
  'deckHollow', 'snapUpturn', 'swing', 'faceTrim', 'holdLine', 'slowStand', 'leanPace', 'turnGains', 'pushAnkle', 'pushTwist', 'wobbleNotch', 'turnAim', 'turnPlan', 'notchScope', 'turnFirst', 'deepPicture', 'slipAim', 'deepScope', 'slipShare', 'slipEnd', 'flows', 'legTwist', 'twistPicture', 'legTwistDamp', 'ankleLever', 'leanMetres', 'turnDip', 'rollEdge', 'boardFirst', 'reverseDip', 'entryPace', 'stanceFwd', 'carveRelease', 'exitEarly', 'hipLead', 'climbUnder',
  // The front pump on a button (`?frontPump=on|legs`).
  'frontPump',
  // 3.9v phase 2: the fast-turn hold (`?fastRail=on|early`).
  'fastRail',
  // Both stances held, the deeper one counts (`?bothHeld=deeper`).
  'bothHeld',
  // The balance that knows the water (`?waterPicture=on|quick|tall|plan|face`).
  'waterPicture',
  // The slower rise after the pop-up (`?standRise=slow|gentle|path`), the knees that let go with Compress (`?kneeEnd=release`), and a balance that
  // doesn't bend them by itself (`?balanceKnees=off`); legs that wait for the feet (`?legPace=feet`); and the stick and the stance let go
  // together, which stands the surfer up (`?comeUp=quick`), the quicker lean into a turn (`?leanIn=quick`),
  // and the press of the back foot (`?backFoot=press`), which no ride of the report makes.
  'standRise', 'kneeEnd', 'balanceKnees', 'legPace', 'comeUp', 'leanIn', 'backFoot',
  // Water that climbs the tilted board (`?railWet=on`).
  'railWet', 'wallGlide',
  // On a slow board, square to the water (`?slowBoard=square`).
  'slowBoard',
  // A quick hand gets a quick turn (`?quickHands=off|on|late`).
  'quickHands',
  // The turn follows the force (`?turnForce=on`).
  'turnForce',
  // And the turn back at the plan's own pace (`?turnHold=free`).
  'turnHold',
  // The Snap in the rhythm of the turn (`?snapMove=rhythm`).
  'snapMove',
  // The surfer's own body while lying and getting up (`?lying=body`).
  'lying',
  // Climbing back on after a fall, dry only inside the board (`?climbWater=board`); the report's rides end at the fall.
  'climbWater',
  // After a fall the get-up button swims up too (`?fallUp=on`); the report's rides end at the fall.
  'fallUp',
  // The fallen body has muscles (`?fallBody=muscles`): each part's speed is only read while riding.
  'fallBody',
] as const;
function organicMode(): void {
  const SEED = Number(process.env.SEED ?? 1);
  const PERIODS = Number(process.env.PERIODS ?? 12);
  const SWELL = (process.env.SWELL ?? 'medium') as 'medium' | 'big';
  const TRIAL = Number(process.env.TRIAL ?? 20);
  const SPRINT = 2;
  const CREST_PROBE = 36;
  const SCRIPTS = (process.env.SCRIPTS ?? 'hisway').split(',').filter(Boolean).map(parseScript);
  const search = ADDRESS;
  (globalThis as { location?: { search: string } }).location = { search };
  const settings = physicalSettingsFor('canyon', { swell: SWELL, tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'auto' });
  const config = { ...surfZoneConfigFor(settings, SEED, true), compute: 'cpu' } as SurfZoneConfig & Record<string, unknown>;
  const opts: Record<string, unknown> = {};
  for (const key of RIDER_KEYS) if (config[key] !== undefined) opts[key] = config[key];
  const wall = Date.now();
  const sim = new SurfZoneSimulation(config);
  const parts = watchParts(sim), stepSea = touched(sim);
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
  emit({ kind: 'control', mode: 'organic', swell: SWELL, hs: config.significantHeight, tp: config.peakPeriod, seed: SEED, periods: PERIODS, scripts: SCRIPTS.map((s) => s.name), search, riderOptions: opts, cAt: C_AT, turnAt: TURN_AT, turnFor: TURN_FOR, hold: HOLD, trimSpeed: TRIM_SPEED, spinUp: (Date.now() - wall) / 1000 });
  emit({ kind: 'built', switches: printedSwitches(search, config) });
  interface Rider {
    script: Script; session: RideSession; gauge: WaveFrameGauge; sprinting: boolean; seenBehind: boolean;
    cueAt?: number; todayAt?: number; popAt?: number; standAt?: number; fellAt?: number; cause?: string; passedAt?: number; arrival?: number; marked?: boolean; done: boolean;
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
      trial.riders.push({ script, session, gauge: new WaveFrameGauge({ directionX: Math.sin(direction), directionZ: Math.cos(direction) }), sprinting: false, seenBehind: false, done: false });
    }
    return trial;
  };
  let weights = false;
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
    const stance = stanceInput(rider.script, standing, since);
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
        emit({ kind: 'weights', plantFloor: w?.plantFloor ?? null, plantSpeed: w?.plantSpeed ?? null, weights: w ?? null });
      }
    }
    const attached = session.rider.attached;
    if (rider.script.twin) {
      if (attached && rider.todayAt !== undefined && t >= rider.todayAt - 0.5) emit({ kind: 'tw', wave: trial.index, t: r(t), ph: session.phase, vW: r(vThrough(board, water).vW, 3) });
    } else if (rider.standAt !== undefined && (attached || rider.fellAt === undefined)) {
      emit({ kind: 'f', script: rider.script.name, wave: trial.index, t: r(t), tS: r(t - rider.standAt), ...frameRow(session, water, input as unknown as Record<string, unknown>, frame.valid ? frame.aheadOfCrest : null) });
      if (!rider.marked && t - rider.standAt >= MARK) { rider.marked = true; emit({ kind: 'mark', script: rider.script.name, wave: trial.index }); }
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
    stepSea(STEP);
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
  }
  for (const trial of trials) for (const rider of trial.riders) {
    emit({
      kind: 'summary', mode: 'organic', swell: SWELL, seed: SEED, script: rider.script.name, wave: trial.index, placed: r(trial.placed), cue: r(rider.cueAt), pop: r(rider.popAt), stand: r(rider.standAt),
      standSea: rider.standAt === undefined ? null : r(trial.placed + rider.standAt), fell: r(rider.fellAt),
      fellAfterStand: rider.fellAt !== undefined && rider.standAt !== undefined ? r(rider.fellAt - rider.standAt) : null, cause: rider.cause ?? null,
    });
  }
  parts();
  emit({ kind: 'done', waves, seconds: (Date.now() - wall) / 1000 });
  // Beside the rows, not among them: which of the sea's loops ran on the kernels (`SeaFields`), and how often.
  if (OUT) console.log(`the sea's loops: ${sim.solver.fields ? `on the kernels, ${JSON.stringify(sim.solver.fields.ran)}` : 'in JavaScript'}`);
}

void Vector3;
if (MODE === 'tw') testWaveMode();
else if (MODE === 'organic') organicMode();
// The time map's rides (`report:timing`), with this list of the surfer's switches.
else if (MODE === 'timing') timingRides(RIDER_KEYS);
else throw new Error(`unknown MODE ${MODE}`);
