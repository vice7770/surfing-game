/**
 * 3.9s (snap-pivot/REGISTRATION.md): a copy of 3.9r's `../fast-snap/snap-face.ts` with the round's entry arms riding the
 * same sea in the same process. `--arms a=<file>,b=<file>,...` (`entry-law.ts`'s arms): for each, a second set of the
 * snap bots is placed where the unarmed set is placed and ridden under that arm, its rows written to its own file (an
 * `entry` row first, then the same rows as `--sn`'s, with an `en` row, the law's reading, after each standing step's
 * `sn` row). The unarmed set is 3.9r's: its bots are made and stepped first, its rows go to `--sn`, and the `--json`
 * file reads it alone. The bots are ghosts (they push back on nothing), so the sets do not meet. Without `--arms`
 * nothing changes.
 */
// 3.9r (REGISTRATION.md, docs/research/stability/fast-snap): 3.9q's `held-probe.ts` (copied) with the snap bots (D2) and
// nothing else. Without `--snap 1` every row is the original's.
//  `--snap 1 --sn <file.jsonl>`: at each crest's held start (C2b's, the original's: the first curl onset of each crest
//  near the take-off, the face two columns ahead) the original's held lines and S-lines are not placed; these are, each
//  his address standing, Compress held from the first step, trim 0 (as C2b):
//    `sline`      C2b's S-line as it is (placed at psi 50 deg from the fall line at 5 m/s over the water's own speed; C1's
//                 controller holds psi 50 until the share of the face falls under 0.2; full stick up; the turn back down at
//                 a share above 0.6 or after 1.2 s; released at psi 50 or after 1.2 s), to 8 s: the reference turn.
//    `slinesnap`  the same with each turn back down as a snap: on the step the down turn starts, Snap (1) and the stick
//                 full down the face; Compress let go SNAP_OVERLAP (0.1 s) after the press; Snap and the stick held until
//                 the board's level heading has turned 90 deg the stick's way since the press, or SNAP_MAX (1.0 s); then
//                 both let go, and Compress pressed again SNAP_BACK (0.2 s) after the release. To 8 s.
//    `top`        placed on the fall line through the held start where the face's share is nearest `--top-share`, heading
//                 `--top-psi` from the fall line (past 90: up the face), at each of `--snap-speeds` (m/s over the water's
//                 own speed); C1's controller holds that heading for `--top-set` s; then the snap as above (press, hold to
//                 90 deg or 1.0 s, release), then the stick 0 for SNAP_AFTER (2.5 s).
//    `cut`        placed as C2b's held lines (psi 50) at each of `--cut-speeds`; C1's controller holds psi 50 for 0.5 s;
//                 then the snap as above (a turn back toward the curl), then the stick 0 for 2.5 s.
//  Rows, to `--sn` (one JSON object per line): `bot` (each bot's parameters and the tap's meta), `ev` (up | press |
//  release, with the time, the level heading before the step, psi and the share), `sn` (after each step: the tap's row
//  from `snap-tap.ts`, with `sp` the phase (-1 held, 0 released, 1 up, 2 the snap or the down turn), `st` the stick and
//  `S` the face's row: share, height, the fall line's heading and psi), `end` (how each bot ended).
/**
 * 3.9q phase 2 (REGISTRATION.md amendment G): `upTurn` added to `RIDER_KEYS`, so an arm's `--extra '&upTurn=…'` reaches the
 * rider (G4, descriptive). With the switch off every row is phase 1's.
 *
 * Round 3.9q, 1b (REGISTRATION.md §3): 3.9j's bot probe (`../turn-round/bot-probe.ts`, copied) with one read-only tap and
 * nothing else; the held line's driver, rows and S-line are 3.9j's, byte for byte:
 * - `--tap 1` (the default; `--tap 0` is 3.9j's probe exactly): the board's yaw (closed), roll and pitch ledgers are
 *   switched on (`BoardBody.yawLedger`, `yawLedgerClosed`, `rollLedger`, `pitchLedger`: booking-only flags), with two
 *   read-only wrappers: `BoardBody.applyFoils` (after the original, each fin's attack recomputed exactly as the original
 *   computed it, from the same state and a water sample of its own at the same point and sample time) and
 *   `PredictiveController.tick` (after the original, the limits it was handed). Each held-line bot gets a `taps` list
 *   (in `bots` order), one row per sample, read after the step (the bot's own `psiNow` is read before it):
 *   - the board: orientation `q`, velocity `v`, spin `om`, the flow at its centre `w` (the water sample, as the
 *     stability rows read it), the surface gradient `gr` (the ±0.5 m central differences `fallAt` uses), the face
 *     after the step (`sh` share, `H`, `fh` the fall line's heading, deg), the heading-, through-water- and ground-course
 *     ψ (`pH`, `pW`, `pG`, deg, toward the peel);
 *   - the step's mean water forces by part, world N (`F`: P pressure, B buoyancy, fr friction, fin, rl rails, am added
 *     mass, rad radiation, fro froth, suc suction, bed), the water on the rider's body (`Frw`, its last substep) and the
 *     legs' push on the deck (`Fl`, minus `AttachedRider.contact.force`, the step's mean);
 *   - the three ledgers' moments about the board's centre of mass, N·m (`Y` world up, `R` the board's long axis, `Pt` its
 *     lateral axis: the same keys, `rid` the rider's residual, `tot` I·Δω, `gy` gyro; `Pt` adds `ft`, `hip`, `cpl`), and
 *     `pc`, the pitch ledger's centres (m from the tail);
 *   - each fin's attack (`fa`, deg, `finForce`'s own sign) and immersion (`fi`), the step's means;
 *   - the rider: lean asked `ask`, its cap `cap`, the stick's want `want`, the body's bank `bank`, the board's roll
 *     from the world's level `roll` and its rail on the water `rail` (`prepareBank`'s definitions), deg, the rider's
 *     signs; the ankle (`aRaw`, `aRest`, `aRoom`, `aBite`, rad; `aSat` 1 at its bound), the twist (`tw` sent, `twAct`,
 *     N·m; `limT`, `limA` the limits the tick was handed), the hip's swing (`sw` rad, `hipR` its range), the balance's
 *     aim (`rf`: roll, bank, deg; yaw rate, deg/s) and prediction (`pd`, the same), the stance's depth `dep`, the trim
 *     `trm`, the place along the board (`Ch`, the centre of mass's board z, m, 0 at mid-length, 3.8y's end-of-step place),
 *     the feet's centre of pressure (`cop`, board x and z, m), front share `fs` and load `ld`, the reserve `res` and
 *     `balanceLimits` (`lim`, `mg`, `gp`, `kn`, `ps`, `fl`).
 *   Per bot also `tapMeta`: the masses, the board's length and its centre of mass along it (`scz`).
 *
 * `--trim x` (3.9q D1): the held-line bots' trim x held through the line; 0 (the default) is 3.9j's input.
 *
 * The control (REGISTRATION.md §5): with the tap on, every key 3.9j wrote equals 3.9j's file at zero tolerance (but the
 * wall clock); the tap adds the keys `tap`, `taps`, `tapMeta`.
 *
 * Round 3.9j, part C (REGISTRATION.md §5): W1b's bot probe (`canyon-bar-break/hold/bot-probe.ts`, copied) with five changes
 * and nothing else; the held line's driver and rows are W1b's:
 * 1. `--extra <address part>` (default empty), appended to the address after the rule: `&flowW=kinematic` and the arms'
 *    switches reach the config, and the build check (every asked key built) covers them;
 * 2. `RIDER_KEYS` += `stanceFwd`, `carveRelease`, `exitEarly` (the merged report's list), so the arms reach the rider;
 * 3. `heldSteer`, a new top-level array: per held line (in `bots` order) the stick it sent on each sample, so the full lock is
 *    read, not guessed; the `bots` rows are untouched;
 * 4. **C2, the S-line** (`--sline 1`, the default; `--sline 0` rides none): at each crest that starts the held lines, one more
 *    rider placed as C1's ψ 50° line, holding Compress (1) from its first step, in its own list (`slines`) with its own budget
 *    object, stepped after the held lines on the same ghost water (the riders read the water and never push it). Its stick
 *    (ψ from the local fall line toward the peel; "up" raises ψ toward the crest, stick +1 for a +x peel, "down" −1):
 *    - released (0) from the placement;
 *    - up: from the first step a released rider's share of the face is below 0.2;
 *    - down: from the first step an up turn has the share above 0.6, or 1.2 s after the up turn started (the stick goes
 *      from up to down in that step);
 *    - the down turn ends once ψ is 50° or less, or 1.2 s after it started; then released until the next up turn;
 *    - for 8 s from the placement, or a fall.
 *    Each S-line sample: t, ground, through, share, riding, psiNow, res, st (the stick sent), ph (0 released, 1 up, 2 down),
 *    and the step's budget `bud` (W1b's order). Each turn: { side: 'up' | 'down', t0, t1, ground0, ground1, through0,
 *    through1, h0, h1 (the board's heading, deg) }.
 * 5. **C2b** (REGISTRATION.md §13): `--sstart held` starts each S-line on C1's controller (ψ 50°, gain `--gain`, the same
 *    target as `stepBots`) until its first trigger (share below 0.2: the up turn); its samples' `ph` is -1 meanwhile. From
 *    the trigger on, item 4's drive unchanged. `--sstart released` (the default) is item 4 as registered.
 *
 * Round W1b (2026-12-09), parts 4 and 5: W1's face-and-hold probe (`claude/bar-break` `102558b9`,
 * `docs/research/canyon-bar-break/face-probe.ts`) ported to his rider and his address. The changes, and nothing else:
 * - the address is his ride address (`OWNER` below, the stability report's `OWNER` and his switches) plus `&barBreak=…`;
 * - the bot riders are `RideSession`s built from that address the way the stability report builds its riders (every key of
 *   the report's `RIDER_KEYS` that the config carries), on the report's water wrapper (`setSampleTime` passed through);
 * - the bot's steer gain is `--gain` (W1's 2.5 by default);
 * - each bot sample also records the balance reserve (`balanceReserve`) and the board's speed through the water (the
 *   solver's depth-mean flow at the board, horizontal);
 * - each bot sample also carries the step's speed budget (`budget.ts`, 3.8h's level budget, through the water), `bud`:
 *   [slope, Fp + Fb, Ffr, Ffin, Frl, Ffro, the rest of the water's parts (Fam + Frad + Fbed + Fsuc + Fr), rel, wch, res, du,
 *   u, the hull's drag over load], m/s over the step except u (m/s) and the ratio; null on a bot's first step;
 * - each onset also records its cell's still depth, its distance up the beach to its column's shoreline and `canyonBarAt`.
 *
 * W1's header follows, unchanged.
 *
 * canyon-bar-break W1 (2026-12-08): the face-and-hold probe. Canyon B at Medium or Big, down the game's own config path
 * (`?canyonWaves=true`, plus `?barBreak=vb|kennedy` for a rule), stage 2 on the CPU, its upcoast peak's +x arm from the tip
 * (x −112) to the bowl (`bowlFrom`, x −57). Headless, one process. Writes one JSON file of rows; `face-report.ts` reads them.
 *
 *   npx rolldown docs/research/canyon-bar-break/face-probe.ts -o <scratch>/face-probe.mjs --format esm --platform node
 *   node <scratch>/face-probe.mjs --rule today|vb|kennedy --size medium|big --seed 1 --periods 12 --json <file>
 *
 * Every 1/60 s step (the game's) it reads the solver's breaking on the arm. Definitions:
 * - **an onset**: in one column, the most seaward breaking cell (strength > 0, still depth > 0.5 m) appearing where the column
 *   had none for 1.5 s, or more than 10 m seaward of its last (a new crest). Its age at first sight > one step (1/60 s) means
 *   it took an age from a breaking parent (`inheritedAge`, rule A): an **inherited** onset. Otherwise its own (fresh).
 * - **by the curl**: an onset whose neighbour column (1 m along shore) broke on the same crest (within 8 m across shore) in
 *   the 1.5 s before: the break arriving along the crest. Its direction is the way it arrived (+1: peeling toward +x).
 * - **the face**: the surface η = h + bed (the solver's, as the board meets it; the roller lens is 0.5–3 cm and never writes
 *   the water), along the steepest-ascent direction d through the face's steepest cell, sampled bilinearly every 0.25 m
 *   over ±5 m. `local`: its steepest 0.5 m chord; `chord2`: its steepest 2 m chord; H: the crest (highest point up to 8 m
 *   up the face) over the trough (lowest up to 8 m down it). Degrees.
 * - **the hold**: for each curl onset at (x0, t0), the face 2–6 m along shore either side (ahead: the way the break
 *   arrived), at t0 + 0.5, 0.75 … 2 s, its steepest cell searched across shore over the crest's travel; each sample tagged
 *   broken (solver strength > 0 within 2 m of it) or not.
 * - **the crest water at onset**: at the crest of the onset's profile, the depth-mean flow along the wave's travel (−d) over
 *   the crest's speed c, and the game's reconstructed surface flow (`horizontalProfileGain` at the surface, the profile the
 *   bodies feel) over c. c: the onset column's steepest-cell travel over the next 0.25 s, along −d.
 * - **stability**: NaN anywhere; the solver's Froude-cap counters; switched cells (wet, still depth > 0.05 m, not dispersing:
 *   the 0.8 d and Froude-2 switch) per step, whole window and the arm.
 * - **the white line**: every 0.25 s, per column of the arm region (x −122 to −57), the most seaward cell with white > 0.3
 *   (the drawn white, `whitewaterStrength`, and the solver's own) deeper than 0.5 m; the longest run of columns whose white
 *   lies within 4 m across shore of the last (one column may be skipped), along shore, m. A wave: a new run more than 15 m
 *   seaward of the live one. Per wave its longest line.
 * - **take-off breaks**: crests whose onset falls in the take-off's columns (x −114 to −110).
 * - **the floor**: breaking > 0.3 where no bar raises the bed (`canyonBarAt` −1), the still depth 4 m or more, and z < −60:
 *   cells per step and the longest along-shore run of such columns in a step (a close-out across the floor).
 * - **the peel**: the readout's (`peelEstimate`, the +x arm's angle) each second; and per crest, from its curl onsets in the
 *   first 25 m from the tip: the curl's speed along the crest (perpendicular to d) v, α = atan(c / v), and c / sin α.
 * - **the bot line** (each ridden standing tall and holding Compress): at the first curl onset of each crest in x −108 to −100, two ghost riders (they feel the water and
 *   push back on nothing, so the sea is unchanged) placed standing on the face 2 m ahead of the curl at its steepest cell,
 *   5 m/s along their heading on top of the water's flow, each holding its nose ψ = 50° or 60° off the local fall line
 *   toward the peel by a proportional steer, for 3 s. Each step: its ground speed, its height on the face (over the trough,
 *   as a share of H along the fall line through it) and whether it still rides. The rider is the game's default rider
 *   (`RideSession` with no options), or `--rider new` (`?rider=new`). A probe of the wave, not of feel.
 */
import { appendFileSync, writeFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { horizontalProfileGain } from '../../../../src/physics/PhysicalBodyWaterField';
import { PhysicalSurfWater } from '../../../../src/physics/PhysicalSurfWater';
import { RideSession } from '../../../../src/physics/RideSession';
import { BoardBody } from '../../../../src/physics/BoardBody';
import { PredictiveController } from '../../../../src/physics/predictiveBalance';
import { stanceRoom } from '../../../../src/physics/humanBalance';
import { deckHeight, duckPose, postureCenter, riderPose, stanceFeet, type StanceName } from '../../../../src/physics/riderPosture';
import { createWaterSample } from '../../../../src/physics/SurfWater';
import type { SurfWater } from '../../../../src/physics/SurfWater';
import { canyonBarAt, canyonShape } from '../../../../src/wave/Bathymetry';
import type { BoussinesqSolver } from '../../../../src/wave/BoussinesqSolver';
import { GRAVITY } from '../../../../src/wave/dispersion';
import { SurfZoneSimulation, type SurfZoneConfig } from '../../../../src/wave/SurfZoneSimulation';
import { Budget } from '../../canyon-bar-break/hold/budget';
import { installSnapTap, snapMeta, snapRow } from './snap-tap';
import { ENTRY_ARMS, armEntry, entryRow, type EntryArm } from './entry-law';

const arg = (name: string, fallback: string) => { const i = process.argv.indexOf(`--${name}`); return i >= 0 ? process.argv[i + 1] : fallback; };
const RULE = arg('rule', 'today');
const SIZE = arg('size', 'medium');
const SEED = Number(arg('seed', '1'));
const PERIODS = Number(arg('periods', '12'));
const JSON_OUT = arg('json', '');
const GAIN = Number(arg('gain', '2.5'));
/** 3.9j: the address's extra part, and the S-line on or off. */
const EXTRA = arg('extra', '');
const SLINE = arg('sline', '1') !== '0';
/** 3.9j C2b (REGISTRATION.md §13): the S-line's start, `released` (§5, the default) or `held` (C1's controller at ψ 50° until the first trigger). */
const SSTART = arg('sstart', 'released');
if (SSTART !== 'released' && SSTART !== 'held') throw new Error(`--sstart released|held, not ${SSTART}`);
/** 3.9q: the read-only tap (REGISTRATION.md §3), on by default; `--tap 0` is 3.9j's probe. */
const TAP = arg('tap', '1') !== '0';
/** 3.9r: the snap bots (header). */
const SNAP = arg('snap', '0') !== '0';
const SN_OUT = arg('sn', '');
if (SNAP && !SN_OUT) throw new Error('--snap 1 needs --sn <file.jsonl>');
if (SNAP) installSnapTap();
const TOP_PSI = Number(arg('top-psi', '100'));
const TOP_SHARE = Number(arg('top-share', '0.3'));
const TOP_SET = Number(arg('top-set', '0.25'));
const SNAP_SPEEDS = arg('snap-speeds', '8,9.5,11').split(',').map(Number);
const CUT_SPEEDS = arg('cut-speeds', '6.5,8,9.5').split(',').map(Number);
/** 3.9q D1 (REGISTRATION.md §4): the held-line bots' trim, held through the line (0, the default, is 3.9j's input). */
const TRIM_HELD = Number(arg('trim', '0'));
if (!(TRIM_HELD >= -1 && TRIM_HELD <= 1)) throw new Error(`--trim -1..1, not ${TRIM_HELD}`);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
/**
 * 3.9q D5 (REGISTRATION.md amendment B, the coordinator's 10:55 note): his stance moved `--stance-move <m>` toward the
 * nose, probe-only, past the game's three 3.9b values (`?stanceFwd=5|10|15`, which `AttachedRider` reads only as those).
 * Right after each session is made, before `place`, it sets the rider's `stanceForward` and recomputes exactly what the
 * constructor derives from it (AttachedRider.ts, the constructor's end: `feet`, the pose's `parts`/`fromParts`/`support`,
 * `proneHeight` and the duck poses); nothing between the option's parse and those lines reads it, and every later use
 * reads the field. Its control (§B.3): `--stance-move 0.15` on today's address equals `&stanceFwd=15` row for row.
 * Empty (the default) leaves the session untouched.
 */
const STANCE_MOVE = arg('stance-move', '');
if (STANCE_MOVE !== '' && !(Number(STANCE_MOVE) >= 0 && Number(STANCE_MOVE) <= 0.4)) throw new Error(`--stance-move 0..0.4 m, not ${STANCE_MOVE}`);
/**
 * 3.9q D6 (REGISTRATION.md amendment C.2): `--twist-side up` clamps each control tick's twist command on the held-line
 * bots (never the S-lines) to the turn's side. The bots all ride `direction` +1 and turn up the face on the + stick;
 * `AttachedRider` sends `heldTwist = −u[1]` and the board takes `+active` about the leg, so the twist against the turn
 * is u[1] > 0, clamped to 0. Written into the controller's sent command and the newest entry of its command history,
 * as its own clamps are, so its estimate is fed what was sent. Empty (the default) leaves the session untouched.
 */
const TWIST_SIDE = arg('twist-side', '');
if (TWIST_SIDE !== '' && TWIST_SIDE !== 'up') throw new Error(`--twist-side up, not ${TWIST_SIDE}`);
let twistClamps = 0;
function clampTwist(session: RideSession): void {
  if (TWIST_SIDE === '') return;
  const pr = (session.rider as Any).predictor;
  if (!pr) throw new Error('--twist-side: the rider has no predictive balance');
  const tick = pr.tick.bind(pr);
  pr.tick = (...args: unknown[]) => {
    const u = tick(...args) as number[];
    if (u[1] > 0) {
      u[1] = 0;
      const history = pr.commands as number[][];
      if (history.length) history[history.length - 1][1] = 0;
      twistClamps += 1;
    }
    return u;
  };
}
// 3.9q amendment E, D7 (probe-only): the held-line bots' start lean. `plumb`: the game's own placed-start posture
// (`RiderPlacement.posture: 'plumb'`, step 3.1: the leg line measured along gravity, plumb across and in pitch). `half`:
// the same path with the leg line measured along the unit halfway between gravity's up and the deck's normal, by a
// wrapper on the rider's `standingBody.measure` and `bankOf` for the mount only (where the plumb path passes gravity's
// up, the half unit is passed instead). The S-lines are placed as today.
const START_LEAN = arg('start-lean', '');
if (START_LEAN !== '' && START_LEAN !== 'plumb' && START_LEAN !== 'half') throw new Error(`--start-lean plumb|half, not ${START_LEAN}`);
let halfSubstitutions = 0;
function placeBot(session: RideSession, placement: Parameters<RideSession['place']>[0], water: Parameters<RideSession['place']>[1]): void {
  if (START_LEAN === '') { session.place(placement, water); return; }
  const plumb = { ...placement, posture: 'plumb' as const };
  if (START_LEAN === 'plumb') { session.place(plumb, water); return; }
  const sb = (session.rider as Any).standingBody;
  const board = session.board as Any;
  const ownMeasure = Object.prototype.hasOwnProperty.call(sb, 'measure');
  const ownBankOf = Object.prototype.hasOwnProperty.call(sb, 'bankOf');
  const measure = sb.measure;
  const bankOf = sb.bankOf;
  const isUp = (v: Vector3 | undefined) => v !== undefined && v.x === 0 && v.y === 1 && v.z === 0;
  const half = () => {
    halfSubstitutions += 1;
    return new Vector3(0, 1, 0).applyQuaternion(board.orientation).add(new Vector3(0, 1, 0)).normalize();
  };
  sb.measure = function (this: unknown, heading: unknown, up: unknown, pitch: unknown, lean?: Vector3) {
    return measure.call(this, heading, up, pitch, isUp(lean) ? half() : lean);
  };
  sb.bankOf = function (this: unknown, heading: unknown, v: Vector3) {
    return bankOf.call(this, heading, isUp(v) ? half() : v);
  };
  try {
    session.place(plumb, water);
  } finally {
    if (ownMeasure) sb.measure = measure; else delete sb.measure;
    if (ownBankOf) sb.bankOf = bankOf; else delete sb.bankOf;
  }
}
function moveStance(session: RideSession): void {
  if (STANCE_MOVE === '') return;
  const forward = Number(STANCE_MOVE);
  const r = session.rider as Any;
  const shape = session.board.shape;
  r.stanceForward = forward;
  r.feet = stanceFeet(shape, forward);
  const pose = riderPose(shape, r.posePhase(), r.stance, forward);
  // Into the arrays the constructor made (same length), so any reference to them stays good.
  r.parts.set(pose.parts);
  r.fromParts.set(pose.parts);
  r.support = pose.support;
  const lying = postureCenter(riderPose(shape, 'prone', r.stance, forward).parts, r.partMasses);
  r.proneHeight = lying.y - deckHeight(shape, lying.z);
  const ducks = (stance: StanceName) => {
    const press = duckPose(shape, 'duckPress', stance);
    const knee = duckPose(shape, 'duckKnee', stance);
    const prone = postureCenter(riderPose(shape, 'prone', stance, forward).parts, r.partMasses);
    const pressed = postureCenter(press.parts, r.partMasses);
    const kneeling = postureCenter(knee.parts, r.partMasses);
    return {
      press: press.parts, knee: knee.parts, support: press.support,
      shiftPress: new Vector3(pressed.x - prone.x, pressed.y - prone.y, pressed.z - prone.z),
      shiftKnee: new Vector3(kneeling.x - pressed.x, kneeling.y - pressed.y, kneeling.z - pressed.z),
    };
  };
  r.ducks = { regular: ducks('regular'), goofy: ducks('goofy') };
}
if (TAP) {
  // Booking-only flags: each ledger is filled at its own sites and read by nothing in the game.
  BoardBody.yawLedger = true;
  BoardBody.yawLedgerClosed = true;
  BoardBody.rollLedger = true;
  BoardBody.pitchLedger = true;
}
/** Per board, the step's fin reads: [Σ h·imm·attack, Σ h·imm, Σ h] for left, right, centre (THRUSTER's order by name). */
const FIN_ORDER: Record<string, number> = { left: 0, right: 1, centre: 2 };
const finAcc = new WeakMap<object, Float64Array>();
if (TAP) {
  const BB = BoardBody.prototype as Any;
  const step = BB.step;
  BB.step = function (this: Any, ...a: unknown[]) {
    let acc = finAcc.get(this);
    if (!acc) { acc = new Float64Array(9); finAcc.set(this, acc); }
    acc.fill(0);
    return step.apply(this, a);
  };
  const applyFoils = BB.applyFoils;
  const finSample = createWaterSample();
  const qInv = new Quaternion();
  const root = new Vector3();
  const down = new Vector3();
  const rel = new Vector3();
  BB.applyFoils = function (this: Any, h: number, water: SurfWater, system: Float64Array) {
    const out = applyFoils.call(this, h, water, system);
    const acc = finAcc.get(this);
    if (!acc) return out;
    // `applyFoils`' own fin branch, recomputed from the same state (read only): the wetted centre, the flow there, the
    // velocity relative to it in the board frame, and `planeForce`'s attack with the fin's toe.
    const { velocity: v, angularVelocity: w, centerOfMass: c, orientation: q } = this;
    qInv.copy(q).invert();
    for (const foil of this.foils as Any[]) {
      if (foil.kind !== 'fin' || !foil.fin) continue;
      const k = FIN_ORDER[foil.fin.name];
      if (k === undefined) continue;
      root.set(foil.local.x, foil.local.y, foil.local.z).applyQuaternion(q).add(c);
      down.set(0, -1, 0).applyQuaternion(q);
      const tipX = root.x + down.x * foil.height, tipY = root.y + down.y * foil.height, tipZ = root.z + down.z * foil.height;
      const sample = water.sampleAt((root.x + tipX) / 2, (root.y + tipY) / 2, (root.z + tipZ) / 2, finSample);
      let immersed = 0;
      if (sample.wet && !sample.outsideDomain) {
        const low = Math.min(root.y, tipY);
        const span = Math.abs(root.y - tipY);
        immersed = span > 1e-9 ? Math.min(1, Math.max(0, (sample.surfaceY - low) / span)) : sample.surfaceY > low ? 1 : 0;
      }
      acc[k * 3 + 2] += h;
      if (!(immersed > 0)) continue;
      const lowIsTip = tipY < root.y;
      const share = immersed / 2;
      const px = lowIsTip ? tipX + (root.x - tipX) * share : root.x + (tipX - root.x) * share;
      const py = lowIsTip ? tipY + (root.y - tipY) * share : root.y + (tipY - root.y) * share;
      const pz = lowIsTip ? tipZ + (root.z - tipZ) * share : root.z + (tipZ - root.z) * share;
      const rx = px - c.x, ry = py - c.y, rz = pz - c.z;
      rel.set(v.x + w.y * rz - w.z * ry - sample.flowX, v.y + w.z * rx - w.x * rz - sample.flowY, v.z + w.x * ry - w.y * rx - sample.flowZ).applyQuaternion(qInv);
      const toe = -foil.fin.side * foil.fin.toe;
      const cx = Math.sin(toe), cz = Math.cos(toe);
      const along = rel.x * cx + rel.z * cz;
      const across = rel.x * cz - rel.z * cx;
      const attack = along >= 0 ? Math.atan2(across, along) : Math.atan2(across, -along);
      acc[k * 3] += h * immersed * attack;
      acc[k * 3 + 1] += h * immersed;
    }
    return out;
  };
}
/** The limits each controller's last tick was handed (read only). */
const tickLimits = new WeakMap<object, { ankle: number; twist: number }>();
if (TAP) {
  const PC = PredictiveController.prototype as Any;
  const tick = PC.tick;
  PC.tick = function (this: Any, ...a: unknown[]) {
    const u = tick.apply(this, a);
    const lim = a[5] as { ankle: number; twist: number } | undefined;
    if (lim) tickLimits.set(this, { ankle: lim.ankle, twist: lim.twist });
    return u;
  };
}
/** His ride address (the brief), without the rule. `flowW` stays off. */
const OWNER = '?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry';
/** The stability report's `RIDER_KEYS` (`scripts/stability-ride.ts`), verbatim: the rider's options read from the config. */
const RIDER_KEYS = [
  'stroke', 'swim', 'extension', 'duckBody', 'snap', 'snapQuick', 'snapPivot', 'snapRecentre', 'snapDepth', 'snapStamp',
  'agile', 'legDrive', 'hull', 'railSuction', 'compressPull', 'carveFlex', 'snapLegs', 'snapCross', 'legPower', 'rider',
  'feltFrame', 'kneeRoom', 'stanceReach', 'ankleLimit', 'ankleRange', 'bankClamp', 'bodyBank', 'askCap', 'stanceDeep',
  'deepen', 'armCarry', 'trunk', 'buoyFrame', 'waterHeel', 'mountAgree', 'riderBody', 'riderCost', 'plantFloor', 'plantSpeed',
  'deckHollow', 'snapUpturn', 'swing', 'faceTrim', 'holdLine', 'slowStand', 'leanPace', 'turnGains', 'pushAnkle', 'pushTwist', 'wobbleNotch', 'turnAim', 'turnPlan', 'notchScope', 'turnFirst', 'deepPicture', 'slipAim', 'deepScope', 'slipShare', 'slipEnd', 'flows', 'legTwist', 'twistPicture', 'legTwistDamp', 'ankleLever', 'leanMetres', 'turnDip', 'rollEdge', 'boardFirst', 'reverseDip', 'entryPace', 'stanceFwd', 'carveRelease', 'exitEarly', 'upTurn',
] as const;
/** Each line is ridden twice: standing tall (Compress 0) and holding Compress (1, the way the owner rides). */
const COMPRESSES = [0, 1];
const SEARCH = `${OWNER}${RULE === 'today' ? '' : `&barBreak=${RULE}`}${EXTRA}`;
(globalThis as unknown as { location: { search: string } }).location = { search: SEARCH };
const settings = physicalSettingsFor('canyon', { swell: SIZE, tide: 'mid', wind: 'calm', time: 'midday' } as never, { stage: 2, compute: 'cpu' } as never);
const config = surfZoneConfigFor(settings as never, SEED, false, { stage: 2, compute: 'cpu' }) as SurfZoneConfig;
if (config.canyonBed !== 'b' || (RULE !== 'today' && config.barBreak !== RULE) || (RULE === 'today' && config.barBreak !== undefined)) throw new Error(`config: canyonBed ${config.canyonBed}, barBreak ${config.barBreak}`);
// The build check (the stability report's): every switch the address asks for, as the config built it.
const riderOptions: Record<string, unknown> = {};
for (const key of RIDER_KEYS) if ((config as unknown as Record<string, unknown>)[key] !== undefined) riderOptions[key] = (config as unknown as Record<string, unknown>)[key];
const built: Record<string, { asked: string; built: string | null }> = {};
for (const [k, v] of new URLSearchParams(SEARCH)) {
  const c = config as unknown as Record<string, unknown>;
  built[k] = { asked: v, built: k === 'canyonWaves' ? (config.canyonBed === 'b' ? 'true' : String(config.canyonBed ?? null)) : c[k] === undefined || c[k] === null ? null : String(c[k]) };
}
const refused = Object.entries(built).filter(([, b]) => b.asked !== b.built);
if (refused.length) throw new Error(`refused: ${JSON.stringify(refused)}`);
const started = Date.now();
const sim = new SurfZoneSimulation(config, 'spun-up');
const solver = sim.solver as BoussinesqSolver;
const { nx, nz, xCenters, zCenters, dx } = solver;
const B = canyonShape('b');
const TIP = B.upPeakX;
const ARM_END = TIP + B.bowlFrom;
const STEP = 1 / 60;
const SWASH = 0.5;
const col = (x: number) => Math.min(nx - 1, Math.max(0, Math.round((x - xCenters[0]) / dx)));
const armCols: number[] = [];
for (let c = col(TIP); c <= col(ARM_END); c += 1) armCols.push(c);
const regionCols: number[] = [];
for (let c = col(TIP - 10); c <= col(ARM_END); c += 1) regionCols.push(c);
/** The arm and the bowl, to where its crest has backed off (the arm's line runs on into it). */
const wideCols: number[] = [];
for (let c = col(TIP - 10); c <= col(TIP + B.bowlEnd + B.bowlBackOff); c += 1) wideCols.push(c);
const firstRow = solver.rowBelow(sim.tank.fineFrom);
/** Each column's shoreline: the first cell shoreward (+z) of the fine region with still depth 0 or less. */
const shoreZ = new Float64Array(nx).fill(Number.NaN);
for (let c = 0; c < nx; c += 1) for (let iz = firstRow; iz < nz; iz += 1) if (solver.restLevel - solver.bed[iz * nx + c] <= 0) { shoreZ[c] = zCenters[iz]; break; }
const deg = (slope: number) => (Math.atan(slope) * 180) / Math.PI;

const eta = (x: number, z: number) => solver.sampleCentered(solver.h, x, z) + solver.sampleCentered(solver.bed, x, z);
const etaCell = (i: number) => solver.h[i] + solver.bed[i];
const still = (i: number) => solver.restLevel - solver.bed[i];

/** The surface's gradient at a cell, by central differences on the grid (one-sided at the edges). */
function gradientAt(ix: number, iz: number): { gx: number; gz: number } {
  const i = iz * nx + ix;
  const l = ix > 0 ? i - 1 : i, r = ix < nx - 1 ? i + 1 : i;
  const d = iz > 0 ? i - nx : i, u = iz < nz - 1 ? i + nx : i;
  const gx = (etaCell(r) - etaCell(l)) / ((r - l) * dx || dx);
  const span = zCenters[u === i ? iz : iz + 1] - zCenters[d === i ? iz : iz - 1];
  const gz = (etaCell(u) - etaCell(d)) / (span || 1);
  return { gx, gz };
}

interface Face { x: number; z: number; dx: number; dz: number; local: number; chord2: number; H: number; crestX: number; crestZ: number; troughDepth: number }
/** The face through (x, z) along the steepest ascent there (unit (dx, dz)): its chords, height and crest. */
function faceThrough(x: number, z: number, gx: number, gz: number): Face | undefined {
  const g = Math.hypot(gx, gz);
  if (!(g > 1e-4)) return undefined;
  const ux = gx / g, uz = gz / g;
  const S = 0.25, N = 32; // ±8 m
  const prof: number[] = [];
  for (let k = -N; k <= N; k += 1) prof.push(eta(x + k * S * ux, z + k * S * uz));
  let local = -Infinity, chord2 = -Infinity;
  for (let k = N - 20; k <= N + 20; k += 1) { // ±5 m
    if (k - 1 >= 0 && k + 1 < prof.length) local = Math.max(local, (prof[k + 1] - prof[k - 1]) / (2 * S));
    if (k - 4 >= 0 && k + 4 < prof.length) chord2 = Math.max(chord2, (prof[k + 4] - prof[k - 4]) / (8 * S));
  }
  let crest = -Infinity, crestK = N, trough = Infinity;
  for (let k = N; k < prof.length; k += 1) if (prof[k] > crest) { crest = prof[k]; crestK = k; }
  for (let k = 0; k <= N; k += 1) trough = Math.min(trough, prof[k]);
  const s = (crestK - N) * S;
  return {
    x, z, dx: ux, dz: uz, local: deg(local), chord2: deg(chord2), H: crest - trough, crestX: x + s * ux, crestZ: z + s * uz,
    troughDepth: trough - solver.restLevel,
  };
}

/** The steepest front-facing cell (η rising seaward, ∂η/∂z < 0) in column `c` between zFrom and zTo, and its face. */
function faceInColumn(c: number, zFrom: number, zTo: number): Face | undefined {
  let best = -1, bestG = 0, bx = 0, bz = 0;
  for (let iz = Math.max(1, solver.rowBelow(zFrom)); iz < nz - 1 && zCenters[iz] <= zTo; iz += 1) {
    const i = iz * nx + c;
    if (solver.h[i] < 0.1 || still(i) < SWASH) continue;
    const { gx, gz } = gradientAt(c, iz);
    if (!(gz < 0)) continue;
    const g = Math.hypot(gx, gz);
    if (g > bestG) { bestG = g; best = iz; bx = gx; bz = gz; }
  }
  return best < 0 ? undefined : faceThrough(xCenters[c], zCenters[best], bx, bz);
}

/** Where the front in column `c` crosses mid-height (half way from `trough` to `crest`), interpolated, between zFrom and zTo. */
function frontZ(c: number, zFrom: number, zTo: number, level: number): number {
  for (let iz = Math.max(0, solver.rowBelow(zFrom)); iz < nz - 1 && zCenters[iz] <= zTo; iz += 1) {
    const a = etaCell(iz * nx + c), b = etaCell((iz + 1) * nx + c);
    if (a >= level && b < level) return zCenters[iz] + ((a - level) / (a - b)) * (zCenters[iz + 1] - zCenters[iz]);
  }
  return Number.NaN;
}

function brokenNear(x: number, z: number): boolean {
  for (let ox = -2; ox <= 2; ox += 1) for (let oz = -2; oz <= 2; oz += 1) {
    const i = solver.cellIndex(x + ox, z + oz);
    if (i >= 0 && sim.breaking.strength[i] > 0) return true;
  }
  return false;
}

// ---- state ----
interface Onset {
  t: number; x: number; z: number; age: number; inherited: boolean; curl: boolean; direction: number; crest: number; still?: number; toShore?: number | null; bar?: number;
  face?: Face; uMean?: number; uSurface?: number; c?: number; depth?: number;
}
const onsets: Onset[] = [];
const lastFront = new Float64Array(nx).fill(Number.NaN);
const lastSeen = new Float64Array(nx).fill(-Infinity);
const lastOnsetT = new Float64Array(nx).fill(-Infinity);
const lastOnsetZ = new Float64Array(nx).fill(Number.NaN);
const lastOnsetCrest = new Int32Array(nx).fill(-1);
let crestCount = 0;
interface HoldSample { onset: number; tau: number; side: 'ahead' | 'behind'; offset: number; chord2: number; local: number; H: number; broken: boolean; u: number }
const holds: HoldSample[] = [];
const pending: { at: number; run: () => void }[] = [];
const schedule = (at: number, run: () => void) => pending.push({ at, run });

// The white line.
interface WaveLine { start: number; z: number; longest: number; frames: number }
type LineKind = 'drawn' | 'solver' | 'drawnWide' | 'solverWide';
const LINE_KINDS: LineKind[] = ['drawn', 'solver', 'drawnWide', 'solverWide'];
const lines: Record<LineKind, WaveLine[]> = { drawn: [], solver: [], drawnWide: [], solverWide: [] };
const liveLine: Record<LineKind, WaveLine | undefined> = { drawn: undefined, solver: undefined, drawnWide: undefined, solverWide: undefined };
const frameLines: Record<LineKind, number[]> = { drawn: [], solver: [], drawnWide: [], solverWide: [] };
function whiteLine(values: ArrayLike<number>, cols = regionCols): { length: number; z: number } | undefined {
  const white = cols.map((c) => {
    for (let iz = firstRow; iz < nz; iz += 1) {
      const i = iz * nx + c;
      if (values[i] > 0.3 && still(i) > SWASH && solver.h[i] > 0.05) return zCenters[iz];
    }
    return Number.NaN;
  });
  let best: { length: number; z: number } | undefined;
  const used = new Uint8Array(white.length);
  for (let k = 0; k < white.length; k += 1) {
    if (white[k] !== white[k] || used[k]) continue;
    let high = k, last = white[k], sum = white[k], n = 1;
    used[k] = 1;
    for (let m = k + 1; m < white.length;) {
      const next = white[m] === white[m] && Math.abs(white[m] - last) <= 4 ? m
        : m + 1 < white.length && white[m + 1] === white[m + 1] && Math.abs(white[m + 1] - last) <= 4 ? m + 1 : -1;
      if (next < 0) break;
      high = next; last = white[next]; sum += white[next]; n += 1; used[next] = 1; m = next + 1;
    }
    const length = (high - k) * dx;
    if (!best || length > best.length) best = { length, z: sum / n };
  }
  return best;
}

// Stability.
let nan = false;
let switchedSum = 0, switchedArmSum = 0, steps = 0;
const caps0 = { all: solver.froudeCaps, wet: solver.froudeCapsInWater };
// The floor.
let floorCellSteps = 0, floorRunMax = 0, floorFrames = 0;
const floorMask = new Uint8Array(nx * nz);
for (let iz = 0; iz < nz; iz += 1) for (let ix = 0; ix < nx; ix += 1) {
  const i = iz * nx + ix;
  floorMask[i] = zCenters[iz] < -60 && still(i) >= 4 && canyonBarAt(xCenters[ix], zCenters[iz], B) < 0 ? 1 : 0;
}
// The readout's peel.
const readoutPeel: number[] = [];

// The bot lines.
const water = PhysicalSurfWater.forSimulation(sim);
const ghost: SurfWater = {
  sampleAt: (x, y, z, out) => water.sampleAt(x, y, z, out),
  surfaceAt: (x, z) => water.surfaceAt(x, z),
  addReaction() {},
  setSampleTime: (offset: number) => water.setSampleTime(offset),
};
interface Bot { psi: number; compress: number; crest: number; session: RideSession; t0: number; x0: number; z0: number; samples: { t: number; ground: number; through: number; share: number; riding: boolean; psiNow: number; res: number | null; bud: number[] | null }[]; done: boolean; direction: number; end?: string }
const bots: Bot[] = [];
/** 3.9j: each held line's stick per sample, in `bots` order (read only). */
const heldSteer = new Map<Bot, number[]>();
const budget = new Budget();
const botCrests = new Set<number>();
const forward = new Vector3();
const scratchQ = new Quaternion();
function headingOf(session: RideSession): number {
  forward.set(0, 0, 1).applyQuaternion(scratchQ.copy(session.board.orientation));
  return Math.atan2(forward.x, forward.z);
}
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** The fall line at (x, z): the steepest descent's heading, and the face's height share there. */
function fallAt(x: number, z: number): { heading: number; share: number; H: number } | undefined {
  const h = 0.5;
  const gx = (eta(x + h, z) - eta(x - h, z)) / (2 * h);
  const gz = (eta(x, z + h) - eta(x, z - h)) / (2 * h);
  const g = Math.hypot(gx, gz);
  if (!(g > 1e-3)) return undefined;
  const ux = gx / g, uz = gz / g;
  let crest = -Infinity, trough = Infinity;
  for (let s = 0; s <= 8; s += 0.25) crest = Math.max(crest, eta(x + s * ux, z + s * uz));
  for (let s = 0; s <= 8; s += 0.25) trough = Math.min(trough, eta(x - s * ux, z - s * uz));
  const here = eta(x, z);
  const H = crest - trough;
  return { heading: Math.atan2(-ux, -uz), share: H > 0.05 ? (here - trough) / H : 0, H };
}
// 3.9q: the tap's rows (REGISTRATION.md §3), read after each bot's step. Nothing here writes into the game.
const taps = new Map<Bot, Record<string, unknown>[]>();
const tapMeta = new Map<Bot, Record<string, unknown>>();
const tapWater = createWaterSample();
const tq = new Vector3();
const tu = new Vector3();
const DEGQ = 180 / Math.PI;
/** `exit-probe.ts`' `atRange` (3.6j): whether the ankle's rest command sits at its bound. */
function atRange(wanted: number, rail: number, range: number, room: number): number {
  const lo = rail > 0 ? -room : -range;
  const hi = rail > 0 ? range : room;
  return wanted <= lo + 1e-9 || wanted >= hi - 1e-9 ? 1 : 0;
}
function tapRow(bot: Bot, steer: number): Record<string, unknown> {
  const { session } = bot;
  const board = session.board as Any;
  const rd = session.rider as Any;
  const k = (x: number, n = 3) => (Number.isFinite(x) ? Number(x.toFixed(n)) : null);
  const v3 = (v: { x: number; y: number; z: number }, n = 2) => [k(v.x, n), k(v.y, n), k(v.z, n)];
  const p = board.position as Vector3;
  const v = board.velocity as Vector3;
  const q = board.orientation as Quaternion;
  const hh = 0.5;
  const gx = (eta(p.x + hh, p.z) - eta(p.x - hh, p.z)) / (2 * hh);
  const gz = (eta(p.x, p.z + hh) - eta(p.x, p.z - hh)) / (2 * hh);
  const under = ghost.sampleAt(p.x, p.y, p.z, tapWater);
  const wx = under.outsideDomain ? 0 : under.flowX, wy = under.outsideDomain ? 0 : under.flowY, wz = under.outsideDomain ? 0 : under.flowZ;
  const fall = fallAt(p.x, p.z);
  const heading = headingOf(session);
  const dir = bot.direction;
  const psi = (a: number) => (fall ? k((dir * wrap(a - fall.heading) * 180) / Math.PI, 3) : null);
  const F = board.forces;
  const row: Record<string, unknown> = {
    t: k(bot.samples[bot.samples.length - 1].t, 4),
    q: [k(q.x, 6), k(q.y, 6), k(q.z, 6), k(q.w, 6)], v: v3(v, 3), om: v3(board.angularVelocity, 4), w: [k(wx), k(wy), k(wz)],
    gr: [k(gx, 5), k(gz, 5)], sh: fall ? k(fall.share, 4) : null, H: fall ? k(fall.H, 3) : null, fh: fall ? k(fall.heading * DEGQ, 3) : null,
    pH: psi(heading), pW: psi(Math.atan2(v.x - wx, v.z - wz)), pG: psi(Math.atan2(v.x, v.z)),
    F: { P: v3(F.pressure, 1), B: v3(F.buoyancy, 1), fr: v3(F.friction, 1), fin: v3(F.fins, 1), rl: v3(F.rails, 1), am: v3(F.addedMass, 1), rad: v3(F.radiation, 1), fro: v3(F.froth, 1), suc: v3(F.suction, 1), bed: v3(F.bed, 1) },
    st: k(steer, 4),
  };
  const led = (o: Record<string, number>, extra: string[] = []) => {
    const out: Record<string, number | null> = { P: k(o.pressure, 2), B: k(o.buoyancy, 2), fr: k(o.friction, 2), fin: k(o.fins, 2), rl: k(o.rails, 2), am: k(o.addedMass, 2), rad: k(o.radiation, 2), fro: k(o.froth, 2), suc: k(o.suction, 2), bed: k(o.bed, 2), gy: k(o.gyro, 3), rid: k(o.rider, 2), tot: k(o.total, 3) };
    for (const e of extra) out[e] = k(o[e], 2);
    return out;
  };
  row.Y = led(board.yaw, ['duplicate']);
  row.R = led(board.roll);
  row.Pt = led(board.pitch, ['feet', 'hip', 'couples']);
  const c = board.pitchCentres;
  row.pc = { L: k(c.lift, 1), Lz: k(c.liftAt, 4), B: k(c.buoy, 1), Bz: k(c.buoyAt, 4), N: k(c.feet, 1), Nz: k(c.feetAt, 4), S: k(c.shear, 1), Cz: k(c.body, 4), Sz: k(c.base, 4), wA: k(c.wetAft, 4), wF: k(c.wetFore, 4), Lw: k(c.wetLength, 4), A: k(c.wetArea, 4), at: k(c.attack, 3) };
  const acc = finAcc.get(board);
  if (acc) {
    row.fa = [0, 1, 2].map((i) => (acc[i * 3 + 1] > 0 ? k((acc[i * 3] / acc[i * 3 + 1]) * DEGQ, 3) : null));
    row.fi = [0, 1, 2].map((i) => (acc[i * 3 + 2] > 0 ? k(acc[i * 3 + 1] / acc[i * 3 + 2], 3) : null));
  }
  if (rd.attached && session.rider.phase === 'standing') {
    const side = tq.set(1, 0, 0).applyQuaternion(rd.heading);
    const up = tu.set(0, 1, 0).applyQuaternion(q);
    const roll = Math.atan2(up.dot(side), up.y);
    const wu = rd.waterUp as Vector3;
    const rail = roll - Math.atan2(wu.dot(side), wu.y);
    const lim = rd.balanceLimits;
    const pr = rd.predictor;
    const ref = pr?.reference?.x ?? [];
    const xh = pr?.predicted ?? [];
    const limits = pr ? tickLimits.get(pr) : undefined;
    const depth = Math.max(0, rd.heldDepth ?? 0);
    Object.assign(row, {
      ask: k(rd.leanAsked * DEGQ), cap: k(rd.leanProbe.cap * DEGQ), want: k(rd.leanProbe.want * DEGQ), vS: k(rd.leanProbe.speedThrough), pl: rd.leanProbe.planing,
      bank: k(rd.bank.angle * DEGQ), roll: k(roll * DEGQ), rail: k(rail * DEGQ),
      aRaw: k(rd.heldAnkleRaw, 5), aRest: k(rd.ankleRest, 5), aRoom: k(rd.ankleRoom, 5), aBite: k(rd.ankleBite, 5),
      aSat: atRange(rd.heldAnkleRaw - (rd.anklePlumb ?? 0) * roll, rail, rd.ankleRoom, rd.ankleBite),
      tw: k(rd.heldTwist, 3), twAct: k(rd.twistBody.active, 3), limT: limits ? k(limits.twist, 3) : null, limA: limits ? k(limits.ankle, 5) : null,
      sw: k(rd.swing.angle, 4), hipR: k(stanceRoom(depth, rd.stanceReach).hipRange, 3),
      rf: [k(-(ref[0] ?? NaN) * DEGQ), k(-(ref[2] ?? NaN) * DEGQ), k(-(ref[4] ?? NaN) * DEGQ)],
      pd: [k(-(xh[0] ?? NaN) * DEGQ), k(-(xh[2] ?? NaN) * DEGQ), k(-(xh[4] ?? NaN) * DEGQ)],
      dep: k(depth, 4), trm: k(rd.trim, 4), Ch: k(board.alongOf(rd.position), 4),
      cop: [k(rd.contact.centreOfPressure.x, 4), k(rd.contact.centreOfPressure.z, 4)], fs: k(rd.contact.frontShare, 3), ld: k(rd.contact.load, 3),
      Fl: v3({ x: -rd.contact.force.x, y: -rd.contact.force.y, z: -rd.contact.force.z }, 1), Frw: v3(rd.waterForce, 1),
      res: k(rd.balanceReserve, 4), lim: lim.limit, mg: k(lim.margin, 4), gp: k(lim.grip, 4), kn: k(lim.knee, 4), ps: k(lim.posture ?? NaN, 4), fl: k(lim.flight ?? NaN, 4),
    });
  }
  if (!tapMeta.has(bot)) tapMeta.set(bot, { mb: board.mass, mr: rd.mass, L: board.shape.length, scz: board.shape.centerOfMass.z, dir });
  return row;
}
function stepBots(time: number): void {
  for (const bot of bots) {
    if (bot.done) continue;
    const { session } = bot;
    const p = session.board.position;
    const fall = fallAt(p.x, p.z);
    const heading = headingOf(session);
    const target = fall ? fall.heading + bot.direction * (bot.psi * Math.PI) / 180 : heading;
    const error = wrap(target - heading);
    const steer = Math.max(-1, Math.min(1, GAIN * error));
    session.step(STEP, ghost, { paddle: false, popUp: false, steer, trim: TRIM_HELD, crouch: 0, compress: bot.compress });
    { let list = heldSteer.get(bot); if (!list) { list = []; heldSteer.set(bot, list); } list.push(steer); }
    const riding = session.rider.attached && session.rider.phase === 'standing';
    const b = budget.read(session, ghost, riding);
    const k = (x: number, n = 5) => Number(x.toFixed(n));
    const bud = b ? [
      k(b.terms.slope), k(b.terms.Fp + b.terms.Fb), k(b.terms.Ffr), k(b.terms.Ffin), k(b.terms.Frl), k(b.terms.Ffro),
      k(b.terms.Fam + b.terms.Frad + b.terms.Fbed + b.terms.Fsuc + b.terms.Fr), k(b.terms.rel), k(b.terms.wch), k(b.terms.res), k(b.terms.du), k(b.u, 3), k(b.dragOverLoad, 4),
    ] : null;
    const v = session.board.velocity;
    const q = session.board.position;
    const depth = solver.sampleCentered(solver.h, q.x, q.z);
    const fx = depth > 0.05 ? solver.sampleCentered(solver.qx, q.x, q.z) / depth : 0, fz = depth > 0.05 ? solver.sampleCentered(solver.qz, q.x, q.z) / depth : 0;
    const reserve = riding ? (session.rider as unknown as { balanceReserve: number }).balanceReserve : Number.NaN;
    bot.samples.push({
      t: time - bot.t0, ground: Math.hypot(v.x, v.z), through: Math.hypot(v.x - fx, v.z - fz), res: Number.isFinite(reserve) ? reserve : null, bud, share: fall?.share ?? 0, riding,
      psiNow: fall ? (bot.direction * wrap(heading - fall.heading) * 180) / Math.PI : Number.NaN,
    });
    if (TAP) { let list = taps.get(bot); if (!list) { list = []; taps.set(bot, list); } list.push(tapRow(bot, steer)); }
    if (time - bot.t0 >= 3 || !riding) {
      bot.done = true;
      bot.end = riding ? 'held 3 s' : `${session.separation ?? session.rider.phase} at ${(time - bot.t0).toFixed(2)} s`;
    }
  }
}

// 3.9j, C2: the S-line (REGISTRATION.md §5).
const S_PSI = 50;
const S_LOW = 0.2, S_HIGH = 0.6, S_TURN = 1.2, S_RIDE = 8;
interface STurn { side: 'up' | 'down'; t0: number; t1?: number; ground0: number; ground1?: number; through0: number; through1?: number; h0: number; h1?: number }
interface SLine {
  crest: number; session: RideSession; t0: number; x0: number; z0: number; done: boolean; direction: number; end?: string;
  /** -1 held (C2b's start, C1's controller), 0 released, 1 up, 2 down; `since` the turn's start (s from placement). */
  phase: -1 | 0 | 1 | 2; since: number; turns: STurn[];
  samples: { t: number; ground: number; through: number; share: number; riding: boolean; psiNow: number; res: number | null; st: number; ph: number; bud: number[] | null }[];
}
const slines: SLine[] = [];
const sBudget = new Budget();
function speeds(session: RideSession): { ground: number; through: number } {
  const v = session.board.velocity, q = session.board.position;
  const depth = solver.sampleCentered(solver.h, q.x, q.z);
  const fx = depth > 0.05 ? solver.sampleCentered(solver.qx, q.x, q.z) / depth : 0, fz = depth > 0.05 ? solver.sampleCentered(solver.qz, q.x, q.z) / depth : 0;
  return { ground: Math.hypot(v.x, v.z), through: Math.hypot(v.x - fx, v.z - fz) };
}
function stepSlines(time: number): void {
  for (const line of slines) {
    if (line.done) continue;
    const { session } = line;
    const t = time - line.t0;
    const p = session.board.position;
    const fall = fallAt(p.x, p.z);
    const heading = headingOf(session);
    const psi = fall ? (line.direction * wrap(heading - fall.heading) * 180) / Math.PI : Number.NaN;
    const share = fall?.share ?? 0;
    const sp = speeds(session);
    const start = (side: 'up' | 'down'): void => {
      const last = line.turns[line.turns.length - 1];
      if (last && last.t1 === undefined) { last.t1 = t; last.ground1 = sp.ground; last.through1 = sp.through; last.h1 = (heading * 180) / Math.PI; }
      line.phase = side === 'up' ? 1 : 2;
      line.since = t;
      line.turns.push({ side, t0: t, ground0: sp.ground, through0: sp.through, h0: (heading * 180) / Math.PI });
    };
    const release = (): void => {
      const last = line.turns[line.turns.length - 1];
      if (last && last.t1 === undefined) { last.t1 = t; last.ground1 = sp.ground; last.through1 = sp.through; last.h1 = (heading * 180) / Math.PI; }
      line.phase = 0;
    };
    if ((line.phase === 0 || line.phase === -1) && fall && share < S_LOW) start('up');
    else if (line.phase === 1 && ((fall && share > S_HIGH) || t - line.since >= S_TURN - 1e-9)) start('down');
    else if (line.phase === 2 && ((fall && psi <= S_PSI) || t - line.since >= S_TURN - 1e-9)) release();
    // C2b's held start: C1's controller (`stepBots`), the same target and gain, until the first trigger.
    const held = line.phase === -1 ? Math.max(-1, Math.min(1, GAIN * wrap((fall ? fall.heading + (line.direction * S_PSI * Math.PI) / 180 : heading) - heading))) : 0;
    const steer = line.phase === -1 ? held : line.phase === 1 ? line.direction : line.phase === 2 ? -line.direction : 0;
    session.step(STEP, ghost, { paddle: false, popUp: false, steer, trim: 0, crouch: 0, compress: 1 });
    const riding = session.rider.attached && session.rider.phase === 'standing';
    const b = sBudget.read(session, ghost, riding);
    const k = (x: number, n = 5) => Number(x.toFixed(n));
    const bud = b ? [
      k(b.terms.slope), k(b.terms.Fp + b.terms.Fb), k(b.terms.Ffr), k(b.terms.Ffin), k(b.terms.Frl), k(b.terms.Ffro),
      k(b.terms.Fam + b.terms.Frad + b.terms.Fbed + b.terms.Fsuc + b.terms.Fr), k(b.terms.rel), k(b.terms.wch), k(b.terms.res), k(b.terms.du), k(b.u, 3), k(b.dragOverLoad, 4),
    ] : null;
    const after = speeds(session);
    const p2 = session.board.position;
    const fall2 = fallAt(p2.x, p2.z);
    const h2 = headingOf(session);
    const reserve = riding ? (session.rider as unknown as { balanceReserve: number }).balanceReserve : Number.NaN;
    line.samples.push({
      t: time - line.t0, ground: after.ground, through: after.through, share: fall2?.share ?? 0, riding,
      psiNow: fall2 ? (line.direction * wrap(h2 - fall2.heading) * 180) / Math.PI : Number.NaN,
      res: Number.isFinite(reserve) ? reserve : null, st: steer, ph: line.phase, bud,
    });
    if (time - line.t0 >= S_RIDE - 1e-9 || !riding) {
      line.done = true;
      const last = line.turns[line.turns.length - 1];
      if (last && last.t1 === undefined) { last.t1 = t; last.ground1 = after.ground; last.through1 = after.through; last.h1 = (h2 * 180) / Math.PI; }
      line.end = riding ? `held ${S_RIDE} s` : `${session.separation ?? session.rider.phase} at ${(time - line.t0).toFixed(2)} s`;
    }
  }
}

// ---- 3.9r: the snap bots (header; REGISTRATION.md §2.2) ----
const SNAP_OVERLAP = 0.1, SNAP_BACK = 0.2, SNAP_MAX = 1.0, SNAP_AFTER = 2.5, CUT_PSI = 50, CUT_SET = 0.5;
type SnapKind = 'sline' | 'slinesnap' | 'top' | 'cut';
interface SnapBot {
  id: number; kind: SnapKind; v0: number; psi0: number; set: number; crest: number; session: RideSession; t0: number;
  direction: number; done: boolean; end?: string; phase: -1 | 0 | 1 | 2; since: number; turn: number;
  pressAt: number; relAt: number; turned: number; hPrev: number; presses: number; arm: SnapArm;
}
// 3.9s: the sets of snap bots. The first is 3.9r's (unarmed, `--sn`); `--arms` adds one set an arm, each with its own file.
interface SnapArm { entry?: EntryArm; out: string; bots: SnapBot[] }
const snapArms: SnapArm[] = [{ out: SN_OUT, bots: [] }];
for (const pair of arg('arms', '').split(',').filter(Boolean)) {
  const cut = pair.indexOf('=');
  const name = pair.slice(0, cut) as EntryArm;
  if (cut < 1 || !ENTRY_ARMS.includes(name) || !pair.slice(cut + 1)) throw new Error(`--arms: ${pair} is not <arm>=<file>`);
  snapArms.push({ entry: name, out: pair.slice(cut + 1), bots: [] });
}
const snapBots = snapArms[0].bots;
const emitSn = (arm: SnapArm, row: unknown): void => { if (arm.out) appendFileSync(arm.out, `${JSON.stringify(row)}\n`); };
if (SNAP) for (const arm of snapArms) { writeFileSync(arm.out, ''); if (arm.entry) emitSn(arm, { kind: 'entry', arm: arm.entry }); }
const kS = (x: number | undefined, n = 4) => (x !== undefined && Number.isFinite(x) ? Number(x.toFixed(n)) : null);
/** The point on the fall line through (x, z) whose share of the face is nearest `want` (within 6 m either way). */
function atShare(x: number, z: number, want: number): { x: number; z: number; share: number } | undefined {
  const f0 = fallAt(x, z);
  if (!f0) return undefined;
  const ux = -Math.sin(f0.heading), uz = -Math.cos(f0.heading);
  let best: { d: number; x: number; z: number; share: number } | undefined;
  for (let d = -6; d <= 6 + 1e-9; d += 0.25) {
    const f = fallAt(x + d * ux, z + d * uz);
    if (!f || f.H < 0.6 * f0.H) continue;
    const off = Math.abs(f.share - want);
    if (!best || off < best.d) best = { d: off, x: x + d * ux, z: z + d * uz, share: f.share };
  }
  return best;
}
function placeSnaps(crest: number, time: number, ahead: { x: number; z: number }): void {
  for (const arm of snapArms) placeSnapsOf(arm, crest, time, ahead);
}
function placeSnapsOf(arm: SnapArm, crest: number, time: number, ahead: { x: number; z: number }): void {
  const add = (kind: SnapKind, x: number, z: number, psi0: number, v0: number, set: number): void => {
    const f = fallAt(x, z);
    if (!f) return;
    const session = new RideSession(riderOptions as ConstructorParameters<typeof RideSession>[0]);
    session.place({ x, z, heading: f.heading + (psi0 * Math.PI) / 180, speed: v0, phase: 'standing', followSurface: true }, ghost);
    if (arm.entry) armEntry(session, arm.entry);
    const bot: SnapBot = {
      id: arm.bots.length, kind, v0, psi0, set, crest, session, t0: time, direction: 1, done: false, phase: -1, since: 0, turn: 0,
      pressAt: Number.NaN, relAt: Number.NaN, turned: 0, hPrev: Number.NaN, presses: 0, arm,
    };
    arm.bots.push(bot);
    emitSn(arm, { kind: 'bot', id: bot.id, bot: kind, v0, psi0, set, crest, t0: kS(time), x0: kS(x, 2), z0: kS(z, 2), share0: kS(f.share), H: kS(f.H, 3), meta: snapMeta(session) });
  };
  add('sline', ahead.x, ahead.z, S_PSI, 5, 0);
  add('slinesnap', ahead.x, ahead.z, S_PSI, 5, 0);
  const top = atShare(ahead.x, ahead.z, TOP_SHARE);
  if (top) for (const v0 of SNAP_SPEEDS) add('top', top.x, top.z, TOP_PSI, v0, TOP_SET);
  for (const v0 of CUT_SPEEDS) add('cut', ahead.x, ahead.z, CUT_PSI, v0, CUT_SET);
}
function stepSnaps(time: number): void {
  for (const arm of snapArms) for (const bot of arm.bots) {
    if (bot.done) continue;
    const { session } = bot;
    const t = time - bot.t0;
    const p = session.board.position;
    const fall = fallAt(p.x, p.z);
    const heading = headingOf(session);
    const psi = fall ? (bot.direction * wrap(heading - fall.heading) * 180) / Math.PI : Number.NaN;
    const share = fall?.share ?? 0;
    if (bot.phase === 2 && Number.isFinite(bot.hPrev)) bot.turned += -bot.direction * wrap(heading - bot.hPrev);
    bot.hPrev = heading;
    const before = bot.phase;
    const sline = bot.kind === 'sline' || bot.kind === 'slinesnap';
    const snapTurn = bot.kind !== 'sline';
    const press = (): void => { bot.phase = 2; bot.since = t; bot.turn += 1; bot.turned = 0; bot.pressAt = t; bot.presses += 1; };
    if (sline) {
      if ((bot.phase === 0 || bot.phase === -1) && fall && share < S_LOW) { bot.phase = 1; bot.since = t; bot.turn += 1; }
      else if (bot.phase === 1 && ((fall && share > S_HIGH) || t - bot.since >= S_TURN - 1e-9)) press();
      else if (bot.phase === 2 && (snapTurn ? bot.turned >= Math.PI / 2 || t - bot.since >= SNAP_MAX - 1e-9 : (fall && psi <= S_PSI) || t - bot.since >= S_TURN - 1e-9)) { bot.phase = 0; bot.relAt = t; }
    } else if (bot.phase === -1 && t >= bot.set - 1e-9) press();
    else if (bot.phase === 2 && (bot.turned >= Math.PI / 2 || t - bot.since >= SNAP_MAX - 1e-9)) { bot.phase = 0; bot.relAt = t; }
    if (bot.phase !== before) emitSn(bot.arm, { kind: 'ev', id: bot.id, what: bot.phase === 1 ? 'up' : bot.phase === 2 ? 'press' : 'release', tS: kS(t), hdg: kS((heading * 180) / Math.PI, 3), psi: kS(psi, 3), sh: kS(share), tn: bot.turn, dir: bot.direction });
    // C1's controller (the original's `stepBots`) holds the placed heading until the first trigger.
    const held = Math.max(-1, Math.min(1, GAIN * wrap((fall ? fall.heading + (bot.direction * bot.psi0 * Math.PI) / 180 : heading) - heading)));
    const steer = bot.phase === -1 ? held : bot.phase === 1 ? bot.direction : bot.phase === 2 ? -bot.direction : 0;
    const snapOn = snapTurn && bot.phase === 2;
    const sinceRelease = Number.isFinite(bot.relAt) ? t - bot.relAt : Number.POSITIVE_INFINITY;
    const letGo = snapTurn && ((bot.phase === 2 && t - bot.since >= SNAP_OVERLAP - 1e-9) || (bot.phase !== 2 && sinceRelease < SNAP_BACK - 1e-9));
    session.step(STEP, ghost, { paddle: false, popUp: false, steer, trim: 0, crouch: 0, compress: letGo ? 0 : 1, ...(snapOn ? { snap: 1 } : {}) });
    const riding = session.rider.attached && session.rider.phase === 'standing';
    const q = session.board.position;
    const fall2 = fallAt(q.x, q.z);
    const h2 = headingOf(session);
    emitSn(bot.arm, {
      kind: 'sn', id: bot.id, tS: kS(t), sp: bot.phase, dir: bot.direction, tn: bot.turn, st: kS(steer),
      S: { sh: kS(fall2?.share), H: kS(fall2?.H, 3), fh: kS(fall2 ? (fall2.heading * 180) / Math.PI : undefined, 3), pH: kS(fall2 ? (bot.direction * wrap(h2 - fall2.heading) * 180) / Math.PI : undefined, 3) },
      ...snapRow(session, ghost),
    });
    const enRow = bot.arm.entry && riding ? entryRow(session) : null;
    if (enRow) emitSn(bot.arm, { kind: 'en', id: bot.id, tS: kS(t), ...enRow });
    const endAt = sline ? S_RIDE : Number.isFinite(bot.relAt) ? bot.relAt + SNAP_AFTER : bot.set + SNAP_MAX + SNAP_AFTER;
    if (t + STEP >= endAt - 1e-9 || !riding) {
      bot.done = true;
      bot.end = riding ? 'held' : `${session.separation ?? session.rider.phase} at ${(t + STEP).toFixed(2)} s`;
      emitSn(bot.arm, { kind: 'end', id: bot.id, bot: bot.kind, end: bot.end, t: kS(t + STEP), fell: !riding, cause: riding ? null : (session.separation ?? session.rider.phase), pressAt: kS(bot.pressAt), relAt: kS(bot.relAt), presses: bot.presses });
    }
  }
}

// ---- run ----
const until = solver.time + PERIODS * config.peakPeriod;
let nextFrame = Math.ceil(solver.time * 4) / 4;
let nextSecond = Math.ceil(solver.time);
const t0run = solver.time;
while (solver.time < until) {
  sim.step(STEP);
  const time = solver.time;
  steps += 1;
  // Stability, each step.
  let switched = 0, switchedArm = 0;
  for (let iz = firstRow; iz < nz; iz += 1) for (let ix = 0; ix < nx; ix += 1) {
    const i = iz * nx + ix;
    if (solver.h[i] > 0.05 && still(i) > 0.05 && solver.mask[i] === 0) { switched += 1; if (ix >= armCols[0] && ix <= armCols[armCols.length - 1]) switchedArm += 1; }
  }
  switchedSum += switched; switchedArmSum += switchedArm;
  // Onsets on the arm.
  const strength = sim.breaking.strength, age = sim.breaking.age;
  for (const c of armCols) {
    let front = -1;
    for (let iz = firstRow; iz < nz; iz += 1) {
      const i = iz * nx + c;
      if (strength[i] > 0 && still(i) > SWASH && solver.h[i] > 0.05) { front = iz; break; }
    }
    if (front < 0) continue;
    const z = zCenters[front];
    const fresh = time - lastSeen[c] > 1.5 || z < lastFront[c] - 10;
    lastSeen[c] = time; lastFront[c] = z;
    if (!fresh) continue;
    const i = front * nx + c;
    // By the curl: a neighbour broke on this crest in the last 1.5 s.
    let curl = false, direction = 0, crest = -1, latest = -Infinity;
    for (const side of [-1, 1]) {
      const n = c + side;
      if (n < 0 || n >= nx) continue;
      // The most recent neighbour's onset, before this step, on the same crest: the break came from its side.
      if (time - lastOnsetT[n] <= 1.5 && time - lastOnsetT[n] > 1e-9 && Math.abs(lastOnsetZ[n] - z) <= 8 && lastOnsetT[n] > latest) {
        latest = lastOnsetT[n]; curl = true; direction = -side; crest = lastOnsetCrest[n];
      }
    }
    if (crest < 0) crest = crestCount++;
    const onset: Onset = { t: time, x: xCenters[c], z, age: age[i], inherited: age[i] > STEP + 1e-9, curl, direction, crest, still: still(i), toShore: Number.isFinite(shoreZ[c]) ? shoreZ[c] - z : null, bar: canyonBarAt(xCenters[c], z, B) };
    const { gx, gz } = gradientAt(c, front);
    // The onset cell may sit at the face's top or toe: its face is the steepest front cell within 3 m across shore.
    onset.face = faceInColumn(c, z - 3, z + 3) ?? faceThrough(xCenters[c], z, gx, gz);
    if (onset.face) {
      const f = onset.face;
      const ci = solver.cellIndex(f.crestX, f.crestZ);
      const depth = solver.sampleCentered(solver.h, f.crestX, f.crestZ);
      onset.depth = depth;
      if (ci >= 0 && depth > 0.05) {
        const qx = solver.sampleCentered(solver.qx, f.crestX, f.crestZ), qz = solver.sampleCentered(solver.qz, f.crestX, f.crestZ);
        onset.uMean = -(qx * f.dx + qz * f.dz) / depth;
        const omega = (2 * Math.PI) / config.peakPeriod;
        const kh = sim.sea.waveNumberAt(omega, depth) * depth;
        onset.uSurface = onset.uMean * horizontalProfileGain(kh, depth, depth, Math.min(1, Math.max(0, solver.sampleCentered(sim.breaking.strength, f.crestX, f.crestZ))));
      }
      // The crest's speed: the front's mid-height crossing in this column now and 0.5 s on, along −d.
      const level = solver.restLevel + f.troughDepth + 0.5 * f.H;
      const z0 = frontZ(c, f.z - 4, f.z + 4, level);
      schedule(time + 0.5, () => {
        const z1 = frontZ(c, z0 - 1, z0 + 8, level);
        if (Number.isFinite(z0) && Number.isFinite(z1)) onset.c = ((z1 - z0) / 0.5) * Math.abs(f.dz);
      });
    }
    onsets.push(onset);
    const index = onsets.length - 1;
    lastOnsetT[c] = time; lastOnsetZ[c] = z; lastOnsetCrest[c] = crest;
    if (curl && onset.face) {
      for (let tau = 0.5; tau <= 2.0001; tau += 0.25) {
        schedule(time + tau, () => {
          for (const side of ['ahead', 'behind'] as const) {
            for (let off = 2; off <= 6; off += 1) {
              const cc = c + (side === 'ahead' ? direction : -direction) * off;
              if (cc < 0 || cc >= nx) continue;
              const f = faceInColumn(cc, z - 4, z + 8 * tau + 4);
              if (!f) continue;
              const depth = solver.sampleCentered(solver.h, f.x, f.z);
              const u = depth > 0.05 ? -(solver.sampleCentered(solver.qx, f.x, f.z) * f.dx + solver.sampleCentered(solver.qz, f.x, f.z) * f.dz) / depth : 0;
              holds.push({ onset: index, tau, side, offset: off, chord2: f.chord2, local: f.local, H: f.H, broken: brokenNear(f.x, f.z), u });
            }
          }
        });
      }
      // The bot lines: the first curl onset of each crest near the take-off, peeling toward +x.
      if (direction > 0 && onset.x >= TIP + 4 && onset.x <= TIP + 12 && !botCrests.has(crest)) {
        botCrests.add(crest);
        const ahead = faceInColumn(Math.min(nx - 1, c + 2), z - 3, z + 3);
        if (ahead) {
          const fall = fallAt(ahead.x, ahead.z);
          if (fall && SNAP) placeSnaps(crest, time, ahead);
          else if (fall) {
            for (const psi of [50, 60]) {
              for (const compress of COMPRESSES) {
                const session = new RideSession(riderOptions as ConstructorParameters<typeof RideSession>[0]);
                moveStance(session);
                clampTwist(session);
                placeBot(session, { x: ahead.x, z: ahead.z, heading: fall.heading + (psi * Math.PI) / 180, speed: 5, phase: 'standing', followSurface: true }, ghost);
                bots.push({ psi, compress, crest, session, t0: time, x0: ahead.x, z0: ahead.z, samples: [], done: false, direction: 1 });
              }
            }
            if (SLINE) {
              const session = new RideSession(riderOptions as ConstructorParameters<typeof RideSession>[0]);
              moveStance(session);
              session.place({ x: ahead.x, z: ahead.z, heading: fall.heading + (S_PSI * Math.PI) / 180, speed: 5, phase: 'standing', followSurface: true }, ghost);
              slines.push({ crest, session, t0: time, x0: ahead.x, z0: ahead.z, samples: [], turns: [], done: false, direction: 1, phase: SSTART === 'held' ? -1 : 0, since: 0 });
            }
          }
        }
      }
    }
  }
  stepBots(time);
  stepSlines(time);
  if (SNAP) stepSnaps(time);
  for (let k = pending.length - 1; k >= 0; k -= 1) if (pending[k].at <= time + 1e-9) { pending[k].run(); pending.splice(k, 1); }
  // The floor, each step.
  {
    const s = sim.breaking.strength;
    let run = 0, best = 0, any = false;
    for (let ix = 0; ix < nx; ix += 1) {
      let here = false;
      for (let iz = firstRow; iz < nz; iz += 1) { const i = iz * nx + ix; if (floorMask[i] && s[i] > 0.3) { floorCellSteps += 1; here = true; } }
      run = here ? run + 1 : 0;
      best = Math.max(best, run);
      any ||= here;
    }
    floorRunMax = Math.max(floorRunMax, best * dx);
    if (any) floorFrames += 1;
  }
  if (time >= nextFrame) {
    nextFrame += 0.25;
    for (const kind of LINE_KINDS) {
      const line = whiteLine(kind.startsWith('drawn') ? sim.whitewaterStrength : sim.breaking.strength, kind.endsWith('Wide') ? wideCols : regionCols);
      const live = liveLine[kind];
      if (!line) continue;
      frameLines[kind].push(line.length);
      if (!live || line.z < live.z - 15) {
        const wave = { start: time, z: line.z, longest: line.length, frames: 1 };
        lines[kind].push(wave);
        liveLine[kind] = wave;
      } else {
        live.z = line.z; live.longest = Math.max(live.longest, line.length); live.frames += 1;
      }
    }
  }
  if (time >= nextSecond) {
    nextSecond += 1;
    for (let i = 0; i < solver.h.length; i += 1) if (!Number.isFinite(solver.h[i]) || !Number.isFinite(solver.qx[i]) || !Number.isFinite(solver.qz[i])) { nan = true; break; }
    const peel = sim.peelEstimate(TIP + 10);
    if (peel?.peak) readoutPeel.push(peel.peak.left);
    if (nan) break;
  }
}

const result = {
  rule: RULE, size: SIZE, seed: SEED, periods: PERIODS, search: SEARCH, rider: 'his (the address)', gain: GAIN, built, riderOptions,
  from: t0run, to: solver.time, wallSeconds: (Date.now() - started) / 1000, steps,
  config: { significantHeight: config.significantHeight, peakPeriod: config.peakPeriod, canyonBed: config.canyonBed, barBreak: config.barBreak ?? null },
  stability: {
    nan, froudeCaps: solver.froudeCaps - caps0.all, froudeCapsInWater: solver.froudeCapsInWater - caps0.wet,
    switchedPerStep: switchedSum / steps, switchedArmPerStep: switchedArmSum / steps,
  },
  floor: { cellSteps: floorCellSteps, stepsWithAny: floorFrames, longestRun: floorRunMax },
  onsets, holds, lines, frameLines, readoutPeel,
  bots: bots.map((b) => ({ psi: b.psi, compress: b.compress, crest: b.crest, t0: b.t0, x0: b.x0, z0: b.z0, end: b.end, samples: b.samples })),
  // 3.9j: the held lines' sticks, the extra, and the S-lines (REGISTRATION.md §5).
  extra: EXTRA, sstart: SSTART, heldSteer: bots.map((b) => heldSteer.get(b) ?? []),
  slines: slines.map((l) => ({ crest: l.crest, t0: l.t0, x0: l.x0, z0: l.z0, end: l.end ?? 'run ended', turns: l.turns, samples: l.samples })),
  // 3.9q: the tap (REGISTRATION.md §3); absent with `--tap 0`.
  ...(TRIM_HELD !== 0 ? { trimHeld: TRIM_HELD } : {}),
  ...(STANCE_MOVE !== '' ? { stanceMove: Number(STANCE_MOVE) } : {}),
  ...(TWIST_SIDE !== '' ? { twistSide: TWIST_SIDE, twistClamps } : {}),
  ...(START_LEAN !== '' ? { startLean: START_LEAN, halfSubstitutions } : {}),
  ...(SNAP ? { snap: { top: { psi: TOP_PSI, share: TOP_SHARE, set: TOP_SET }, speeds: SNAP_SPEEDS, cutSpeeds: CUT_SPEEDS, bots: snapBots.map((b) => ({ id: b.id, kind: b.kind, v0: b.v0, crest: b.crest, t0: b.t0, end: b.end ?? 'run ended', pressAt: b.pressAt, relAt: b.relAt, presses: b.presses })) } } : {}),
  ...(TAP ? { tap: true, tapMeta: bots.map((b) => tapMeta.get(b) ?? null), taps: bots.map((b) => taps.get(b) ?? []) } : {}),
};
if (JSON_OUT) writeFileSync(JSON_OUT, JSON.stringify(result));
console.log(`${RULE} ${SIZE} seed ${SEED}: ${steps} steps, ${solver.time - t0run} s in ${result.wallSeconds.toFixed(0)} s; onsets ${onsets.length} (curl ${onsets.filter((o) => o.curl).length}), holds ${holds.length}, bots ${bots.length}, slines ${slines.length} (${SSTART}), nan ${nan}`);
