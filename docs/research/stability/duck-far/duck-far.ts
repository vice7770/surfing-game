/**
 * 3.9k part 6 (`docs/research/stability/duck-far/REGISTRATION.md`): the far-out duck dive on the big wave, measured.
 *
 * A copy of part 4's H3 (`../ocean-states/duck-ocean.ts`, itself a copy of `scripts/duck-dive-report.ts`), always on the
 * ocean (Canyon B, Big, his address plus `--ocean '<extra>'`), with:
 * - **the yield** (`--every S`): a new set of paddlers every S s of sea, each set on its own clock (measured, or given up
 *   after 40 s, as part 4's episodes), instead of one set at a time. The set spawned at sea time 0 is part 4's first
 *   episode, paddler for paddler (control C1). `--every 0` is part 4's episode logic;
 * - **the timing sweep** (`--sweep`): more paddlers in the on-time lane (along −2 m), the dive started at 0.3, 1, 5, 9 and
 *   15 m from the broken water (D2);
 * - **the measures** for every dive: the wave at the press (the broken water's distance, the breaking under the board, the
 *   surface's slope along the board, the water's velocity at the nose, middle and tail), the board's pitch in the world and
 *   against the local surface, its rates, its depths, a **pitch-moment ledger** about its centre of mass (the board's own
 *   ledger, `BoardBody.pitchLedger`, a measurement switch that changes nothing; its `pressure` split here into the hull law
 *   and the plate's cross-flow drag; the dive's impulses after the board's step, booked at `applyImpulse` by who gave them),
 *   the closure against the board's measured `I·Δω`, the end and which hand-back test held it (`backOver`'s four), the
 *   setback, the breath, the join, the lie after it and any re-fall within 2 s of lying;
 * - **the sea survey** (`--survey <path>`): the breaking and the surface along the travel line through the break point,
 *   every 0.25 s;
 * - **flat water** (`--flat`): part 4's four flat dives (H1's cases) with the same measures (D3).
 *
 * Nothing here writes to the game: every hook calls the game's own method with the same arguments and only reads after.
 * Rows (JSON lines) to `--rows`: `ds` (a dive's or an on-top paddler's series, every 3rd frame, from 2 s before to 8 s
 * after), `dx` (one summary per paddler measured), `sv` (the survey), `set` (spawns), `done`.
 *
 *   node duck-far.mjs --seed 1 --minutes 6 --every 4 --sweep --ocean '&cueLater=on…&barBreak=vb' --rows T-s1.jsonl
 *   node duck-far.mjs --flat --ocean '&cueLater=on…' --rows flat-T.jsonl
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { Matrix4, Vector3 } from 'three';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { PRESSURE_COEFFICIENT, SUBMERGED, WATER } from '../../../../src/physics/hullForces';
import { deckHeight } from '../../../../src/physics/riderPosture';
import type { LipParcelSource } from '../../../../src/physics/DetachedSurfer';
import { PlaneWater } from '../../../../src/physics/PlaneWater';
import { PhysicalSurfWater } from '../../../../src/physics/PhysicalSurfWater';
import { RideSession, type RideInput } from '../../../../src/physics/RideSession';
import { BoardBody } from '../../../../src/physics/BoardBody';
import { createWaterSample, type SurfWater } from '../../../../src/physics/SurfWater';
import type { SurfZoneConfig } from '../../../../src/wave/SurfZoneSimulation';
import { SURF_ZONE_STEP, SurfZoneRunner } from '../../../../src/wave/SurfZoneRunner';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const option = (name: string): string | undefined => {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] : undefined;
};
const flag = (name: string): boolean => process.argv.includes(`--${name}`);
const SEED = Number(option('seed') ?? 1);
const MINUTES = Number(option('minutes') ?? 3);
const EVERY = Number(option('every') ?? 0);
const SWEEP = flag('sweep');
const FLAT = flag('flat');
const OCEAN = option('ocean') ?? '';
const ROWS = option('rows');
const SURVEY = option('survey');
/**
 * Amendment A1 (REGISTRATION.md): `--pairWith <T rows>` spawns the staggered sets only at the sea times of the other run's
 * staggered sets that met broken water far out (a measured far-out paddler), with the same variants, instead of every
 * `--every` s. The chain runs as always. On the same seed the sea is the same (ghost paddlers), so the paired sets start
 * at the same places and times as those that met on the other water.
 */
const PAIR = option('pairWith');
/** The waters in this process: T (today's), K (`flowW=kinematic`), or both on the same sea. */
const WATERS = (option('waters') ?? (OCEAN.includes('flowW=kinematic') ? 'K' : 'T')).split(',');
const inside = 25;
if (ROWS) writeFileSync(ROWS, '');
if (SURVEY) writeFileSync(SURVEY, '');
const rowOut = (line: unknown): void => { if (ROWS) appendFileSync(ROWS, `${JSON.stringify(line)}\n`); };
const OWNER = '?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on';
const RIDER_KEYS = [
  'stroke', 'swim', 'extension', 'duckBody', 'snap', 'snapQuick', 'snapPivot', 'snapRecentre', 'snapDepth', 'snapStamp',
  'agile', 'legDrive', 'hull', 'railSuction', 'compressPull', 'carveFlex', 'snapLegs', 'snapCross', 'legPower', 'rider',
  'feltFrame', 'kneeRoom', 'stanceReach', 'ankleLimit', 'ankleRange', 'bankClamp', 'bodyBank', 'askCap', 'stanceDeep',
  'deepen', 'armCarry', 'trunk', 'buoyFrame', 'waterHeel', 'mountAgree', 'riderBody', 'riderCost', 'plantFloor', 'plantSpeed',
  'deckHollow', 'snapUpturn', 'swing', 'faceTrim', 'holdLine', 'slowStand', 'leanPace', 'turnGains', 'pushAnkle', 'pushTwist', 'wobbleNotch', 'turnAim', 'turnPlan', 'notchScope', 'turnFirst', 'flows', 'legTwist', 'twistPicture', 'legTwistDamp', 'ankleLever', 'leanMetres', 'turnDip', 'rollEdge', 'boardFirst', 'reverseDip', 'entryPace',
] as const;
const oceanSettings = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'auto' });
const oceanConfig = (seed: number): SurfZoneConfig & Record<string, unknown> => {
  (globalThis as { location?: { search: string } }).location = { search: `${OWNER}${OCEAN}` };
  return { ...surfZoneConfigFor(oceanSettings, seed, true), compute: 'cpu' } as SurfZoneConfig & Record<string, unknown>;
};
const baseConfig = oceanConfig(SEED);
const riderOpts: Record<string, unknown> = {};
for (const key of RIDER_KEYS) if (baseConfig[key] !== undefined) riderOpts[key] = baseConfig[key];
const newSession = (): RideSession => new RideSession(riderOpts as ConstructorParameters<typeof RideSession>[0]);
const direction = baseConfig.directionDegrees as number;
const DEG = 180 / Math.PI;
const STEP = SURF_ZONE_STEP;
const r4 = (x: number): number => Number(x.toFixed(4));
const r3 = (x: number): number => Number(x.toFixed(3));
const r2 = (x: number): number => Number(x.toFixed(2));

// The measurement switch: the board's own pitch ledger (step 3.8l), read only (`pitchLedger.test.ts`: nothing in the
// solve reads it). Control C1 checks it changes no row.
BoardBody.pitchLedger = true;

/** Part 4's `boardState`, unchanged (control C1 compares its fields). */
const oA = new Vector3();
const oB = new Vector3();
const oS = createWaterSample();
function boardState(board: RideSession['board'], water: SurfWater) {
  const fwd = oA.set(0, 0, 1).applyQuaternion(board.orientation);
  const left = oB.set(1, 0, 0).applyQuaternion(board.orientation);
  const w = board.angularVelocity;
  const L = board.shape.length;
  const deck = (z: number): number => { const p = board.toWorld({ x: 0, y: deckHeight(board.shape, z), z }, new Vector3()); return water.surfaceAt(p.x, p.z) - p.y; };
  const bottom = (z: number): number => { const p = board.toWorld({ x: 0, y: board.shape.curves.rocker(Math.min(1, Math.max(0, z / L + 0.5))), z }, new Vector3()); return p.y - water.surfaceAt(p.x, p.z); };
  const p = board.position;
  water.sampleAt(p.x, water.surfaceAt(p.x, p.z) - 0.05, p.z, oS);
  const fx = oS.wet && !oS.outsideDomain ? oS.flowX : 0;
  const fz = oS.wet && !oS.outsideDomain ? oS.flowZ : 0;
  return {
    pit: Math.asin(Math.max(-1, Math.min(1, fwd.y))) * DEG, rol: Math.asin(Math.max(-1, Math.min(1, left.y))) * DEG,
    wr: (w.x * fwd.x + w.y * fwd.y + w.z * fwd.z) * DEG, dM: deck(0), dN: deck(L / 2 - 0.05), dT: deck(-L / 2 + 0.05),
    cN: bottom(L / 2 - 0.02), cM: bottom(0), cT: bottom(-L / 2 + 0.02), vy: board.velocity.y, eta: water.surfaceAt(p.x, p.z),
    dr: Math.hypot(board.velocity.x - fx, board.velocity.z - fz), vG: Math.hypot(board.velocity.x, board.velocity.z), spin: w.length(), brk: oS.breaking ?? 0,
  };
}

/** What this round adds to a row: the slope along the board, pitch against it, the pitch rate, the flow at three stations. */
const xA = new Vector3();
const xB = new Vector3();
const xS = createWaterSample();
function extraState(board: RideSession['board'], water: SurfWater, travel: Vector3) {
  const L = board.shape.length;
  const nose = board.toWorld({ x: 0, y: 0, z: L / 2 }, xA);
  const tail = board.toWorld({ x: 0, y: 0, z: -L / 2 }, xB);
  const run = Math.hypot(nose.x - tail.x, nose.z - tail.z);
  // The surface's slope along the board: the chord between the surface over its nose and over its tail (+ up toward the nose).
  const slope = Math.atan2(water.surfaceAt(nose.x, nose.z) - water.surfaceAt(tail.x, tail.z), Math.max(run, 1e-6)) * DEG;
  const fwd = new Vector3(0, 0, 1).applyQuaternion(board.orientation);
  const left = new Vector3(1, 0, 0).applyQuaternion(board.orientation);
  const pit = Math.asin(Math.max(-1, Math.min(1, fwd.y))) * DEG;
  const w = board.angularVelocity;
  // The pitch rate about the board's lateral axis (−left), + nose rising, deg/s.
  const wp = -(w.x * left.x + w.y * left.y + w.z * left.z) * DEG;
  const flow: number[] = [];
  for (const z of [L / 2 - 0.1, 0, -L / 2 + 0.1]) {
    const p = board.toWorld({ x: 0, y: board.shape.curves.rocker(Math.min(1, Math.max(0, z / L + 0.5))), z }, xA);
    const top = water.surfaceAt(p.x, p.z);
    water.sampleAt(p.x, Math.min(p.y, top - 0.05), p.z, xS);
    const ok = xS.wet && !xS.outsideDomain;
    flow.push(ok ? xS.flowY : 0, ok ? xS.flowX * travel.x + xS.flowZ * travel.z : 0);
  }
  const v = board.velocity;
  return { slope, pitS: pit - slope, wp, vT: v.x * travel.x + v.z * travel.z, flow };
}

// ---------------------------------------------------------------------------------------------------------------
// The ledger's hooks: on one session's board, duck body and swimmer. Each calls the original with the same arguments.
// ---------------------------------------------------------------------------------------------------------------
const TAGS = ['press', 'knee', 'ropeChest', 'ropeHands', 'shiftAcross', 'shiftAlong', 'contact', 'other'] as const;
type Tag = (typeof TAGS)[number];
interface Probe {
  tag: Tag | 'duck';
  ropeN: number;
  shiftN: number;
  /** This step, N·m·s about the pitch axis: the plate's explicit and implicit pressure, all pressure (a check), the impulses by tag. */
  plateEx: number;
  plateIm: number;
  presEx: number;
  presIm: number;
  pd: Float64Array;
  imp: Record<Tag, number>;
  /** The impulses' vertical parts, N·s, by tag (what holds the board down). */
  vimp: Record<Tag, number>;
}
const zeroTags = (): Record<Tag, number> => Object.fromEntries(TAGS.map((t) => [t, 0])) as Record<Tag, number>;
const lA = new Vector3();
function instrument(session: RideSession): Probe {
  const board = session.board as Any;
  const pr: Probe = { tag: 'other', ropeN: 0, shiftN: 0, plateEx: 0, plateIm: 0, presEx: 0, presIm: 0, pd: new Float64Array(board.count), imp: zeroTags(), vimp: zeroTags() };
  const pitchPatch = board.pitchPatch;
  board.pitchPatch = function (this: Any, k: number, h: number, relative: Any, force: Any) {
    pitchPatch.call(this, k, h, relative, force);
    const rx = this.arm[k * 3]; const ry = this.arm[k * 3 + 1]; const rz = this.arm[k * 3 + 2];
    const P = force.pressure;
    pr.presEx += h * this.pitchOf(ry * P.z - rz * P.y, rz * P.x - rx * P.z, rx * P.y - ry * P.x);
    pr.pd[k] = 0;
    const area = this.area[k];
    const deep = area > 0 && force.wettedArea / area >= 1 && force.deckWettedArea / area >= 1 ? this.plateShare[k] : 0;
    if (!(deep > 0)) return;
    const nx = this.normal[k * 3]; const ny = this.normal[k * 3 + 1]; const nz = this.normal[k * 3 + 2];
    const vn = relative.x * nx + relative.y * ny + relative.z * nz;
    const speed = Math.hypot(relative.x, relative.y, relative.z);
    if (vn === 0 || !(speed > 0)) return;
    const density = WATER.density * (1 - (this.samples[k].voidFraction ?? 0));
    const faceArea = this.bandSide[k] !== 0 ? this.bandFace[k] : area;
    const kd = 0.5 * density * faceArea * deep * (SUBMERGED.normalDrag - PRESSURE_COEFFICIENT);
    const p = kd * Math.abs(vn) * vn;
    const fx = -p * nx; const fy = -p * ny; const fz = -p * nz;
    pr.plateEx += h * this.pitchOf(ry * fz - rz * fy, rz * fx - rx * fz, rx * fy - ry * fx);
    pr.pd[k] = 2 * kd * Math.abs(vn) * h;
  };
  const resolveBed = board.resolveBed;
  board.resolveBed = function (this: Any, h: number) {
    const [dvx, dvy, dvz, dwx, dwy, dwz] = this.rhs;
    for (let k = 0; k < this.count; k += 1) {
      const damping = this.damping[k];
      if (!(damping > 0)) { pr.pd[k] = 0; continue; }
      const rx = this.arm[k * 3]; const ry = this.arm[k * 3 + 1]; const rz = this.arm[k * 3 + 2];
      const nx = this.normal[k * 3]; const ny = this.normal[k * 3 + 1]; const nz = this.normal[k * 3 + 2];
      const cx = ry * nz - rz * ny; const cy = rz * nx - rx * nz; const cz = rx * ny - ry * nx;
      const change = dvx * nx + dvy * ny + dvz * nz + dwx * cx + dwy * cy + dwz * cz;
      const about = this.pitchOf(cx, cy, cz);
      pr.presIm += -damping * change * about;
      if (pr.pd[k] > 0) pr.plateIm += -pr.pd[k] * change * about;
      pr.pd[k] = 0;
    }
    return resolveBed.call(this, h);
  };
  const applyImpulse = board.applyImpulse;
  board.applyImpulse = function (this: Any, J: Vector3, P: Vector3) {
    applyImpulse.call(this, J, P);
    const c = this.centerOfMass;
    const rx = P.x - c.x; const ry = P.y - c.y; const rz = P.z - c.z;
    let tag: Tag;
    if (pr.tag === 'duck') tag = this.toLocal(P, lA).z < -0.2 ? 'knee' : 'press';
    else tag = pr.tag;
    pr.imp[tag] += this.pitchOf(ry * J.z - rz * J.y, rz * J.x - rx * J.z, rx * J.y - ry * J.x);
    pr.vimp[tag] += J.y;
  };
  const db = session.duckBody as Any;
  const dbStep = db.step;
  db.step = function (this: Any, ...a: unknown[]) { pr.tag = 'duck'; pr.ropeN = 0; try { return dbStep.apply(this, a); } finally { pr.tag = 'other'; } };
  const rope = db.rope;
  db.rope = function (this: Any, ...a: unknown[]) { const prev = pr.tag; pr.tag = pr.ropeN === 0 ? 'ropeChest' : 'ropeHands'; pr.ropeN += 1; try { return rope.apply(this, a); } finally { pr.tag = prev; } };
  const balance = db.balance;
  db.balance = function (this: Any, ...a: unknown[]) { pr.shiftN = 0; return balance.apply(this, a); };
  const shove = db.shove;
  db.shove = function (this: Any, ...a: unknown[]) { const prev = pr.tag; pr.tag = pr.shiftN === 0 ? 'shiftAcross' : 'shiftAlong'; pr.shiftN += 1; try { return shove.apply(this, a); } finally { pr.tag = prev; } };
  const sf = session.surfer as Any;
  const contact = sf.resolveBoardContact;
  sf.resolveBoardContact = function (this: Any, b: Any) { const prev = pr.tag; pr.tag = 'contact'; try { return contact.call(this, b); } finally { pr.tag = prev; } };
  return pr;
}
function resetProbe(pr: Probe): void {
  pr.plateEx = 0; pr.plateIm = 0; pr.presEx = 0; pr.presIm = 0;
  for (const t of TAGS) { pr.imp[t] = 0; pr.vimp[t] = 0; }
}

/** The board's own angular momentum change on the pitch axis over a session step: I_w(end)·(ω_end − ω_start), N·m·s. */
const mR = new Matrix4();
function pitchIdw(board: Any, w0: Vector3): number {
  mR.makeRotationFromQuaternion(board.orientation);
  const e = mR.elements; // column-major: column j is the board's axis j in the world
  const R = [e[0], e[4], e[8], e[1], e[5], e[9], e[2], e[6], e[10]]; // row-major
  const Ib = board.bodyInertia as number[];
  const dw = [board.angularVelocity.x - w0.x, board.angularVelocity.y - w0.y, board.angularVelocity.z - w0.z];
  // I_w·dw = R·Ib·Rᵀ·dw
  const b = [0, 0, 0];
  for (let i = 0; i < 3; i += 1) b[i] = R[0 * 3 + i] * dw[0] + R[1 * 3 + i] * dw[1] + R[2 * 3 + i] * dw[2];
  const c = [0, 0, 0];
  for (let i = 0; i < 3; i += 1) c[i] = Ib[i * 3] * b[0] + Ib[i * 3 + 1] * b[1] + Ib[i * 3 + 2] * b[2];
  const L = [0, 0, 0];
  for (let i = 0; i < 3; i += 1) L[i] = R[i * 3] * c[0] + R[i * 3 + 1] * c[1] + R[i * 3 + 2] * c[2];
  // The pitch axis: −(board x) in the world, + lifting the nose.
  return -(L[0] * R[0] + L[1] * R[3] + L[2] * R[6]);
}

const LEDGER = ['hull', 'plate', 'addedMass', 'radiation', 'buoyancy', 'friction', 'bed', 'fins', 'rails', 'froth', 'suction', 'gyro', 'riderResid', ...TAGS] as const;
type LedgerKey = (typeof LEDGER)[number];
/** One session step's ledger, N·m·s about the pitch axis, and the closure's two sides. */
function stepLedger(board: Any, pr: Probe, dt: number, measured: number): { lg: Record<LedgerKey, number>; booked: number; measured: number; presCheck: number } {
  const q = board.pitch;
  const lg = {} as Record<LedgerKey, number>;
  const plate = pr.plateEx + pr.plateIm;
  lg.hull = q.pressure * dt - plate;
  lg.plate = plate;
  lg.addedMass = q.addedMass * dt;
  lg.radiation = q.radiation * dt;
  lg.buoyancy = q.buoyancy * dt;
  lg.friction = q.friction * dt;
  lg.bed = q.bed * dt;
  lg.fins = q.fins * dt;
  lg.rails = q.rails * dt;
  lg.froth = q.froth * dt;
  lg.suction = q.suction * dt;
  lg.gyro = q.gyro * dt;
  lg.riderResid = q.rider * dt;
  for (const t of TAGS) lg[t] = pr.imp[t];
  let booked = 0;
  for (const k of LEDGER) booked += lg[k];
  return { lg, booked, measured, presCheck: q.pressure * dt - (pr.presEx + pr.presIm) };
}

// ---------------------------------------------------------------------------------------------------------------
// The dive's record.
// ---------------------------------------------------------------------------------------------------------------
/** Ledger windows from the press, s (registered): before it (−0.5–0), then 0–0.1, 0.1–0.2, 0.2–0.3, 0.3–0.5, 0.5–1.0. */
const WINDOWS = [[-0.5, 0], [0, 0.1], [0.1, 0.2], [0.2, 0.3], [0.3, 0.5], [0.5, 1.0]] as const;
const MARKS = [0.1, 0.2, 0.3, 0.5, 1.0];
const DUCK_BACK = { depth: 0.45, chest: 0.45, up: 0.82, rate: 1.5, wait: 6 };
interface Dive {
  pre?: Record<string, unknown>;
  marks: Record<string, Record<string, number>>;
  win: { lg: Record<LedgerKey, number>; vimp: Record<Tag, number>; booked: number; measured: number; abs: number; presCheck: number; n: number }[];
  rollMax: number; flips: number; flipsBig: number; lastSign: number; lastBig: number;
  nose: number; tail: number; deck: number; noseFirst?: number; tailFirst?: number; pitchMax: number; pitSMax: number;
  end?: string; endAt?: number; grabbed?: boolean; joinV?: number; lastJv?: number; lieAt?: number; brMin: number;
  /** backOver: s eligible, s failing each test, the last second's failing shares, and the first eligible step's tests. */
  elig: number; fail: { depth: number; up: number; rate: number; chest: number }; last: { depth: number; up: number; rate: number; chest: number; n: number }[];
  afterLie?: { pit: number[]; rol: number[]; refall?: number };
}
const newDive = (): Dive => ({
  marks: {}, win: WINDOWS.map(() => ({ lg: Object.fromEntries(LEDGER.map((k) => [k, 0])) as Record<LedgerKey, number>, vimp: zeroTags(), booked: 0, measured: 0, abs: 0, presCheck: 0, n: 0 })),
  rollMax: 0, flips: 0, flipsBig: 0, lastSign: 0, lastBig: 0, nose: 0, tail: 0, deck: 0, pitchMax: -90, pitSMax: -90, brMin: 1,
  elig: 0, fail: { depth: 0, up: 0, rate: 0, chest: 0 }, last: [],
});

const bA = new Vector3();
const bB = new Vector3();
/** `RideSession.backOver`'s four tests, read after the step: true where the test passes. */
function backTests(session: RideSession, water: SurfWater): { depth: boolean; up: boolean; rate: boolean; chest: boolean } {
  const board = session.board;
  const deck = board.toWorld({ x: 0, y: deckHeight(board.shape, 0), z: 0 }, bA);
  const depth = water.surfaceAt(deck.x, deck.z) - deck.y <= DUCK_BACK.depth;
  const up = new Vector3(0, 1, 0).applyQuaternion(board.orientation).y >= DUCK_BACK.up;
  const rate = board.angularVelocity.length() <= DUCK_BACK.rate;
  const chest = board.toLocal(session.surfer.getPartPosition('torso', bB), bA);
  const above = chest.y - deckHeight(board.shape, chest.z);
  const over = above > -0.05 && above < DUCK_BACK.chest && Math.abs(chest.x) < board.shape.maxWidth / 2 + 0.1 && Math.abs(chest.z) < board.shape.length / 2;
  return { depth, up, rate, chest: over };
}

interface Tracked {
  /** Where the clock starts: the press (divers) or the broken water's arrival (on top). */
  t0: number;
  dive: Dive;
  ring: Record<string, unknown>[];
  /** Ledger sums over the current 3-frame row. */
  rowLg: Record<LedgerKey, number>;
  rowN: number;
  lastRow: number;
  /** Whether its series rows are written (the far-out paddlers and the flat dives). */
  series: boolean;
  /** Before the clock starts (the ocean): the last 0.5 s of step ledgers, folded into the window before the press at its start. */
  preL?: { lg: Record<LedgerKey, number>; vimp: Record<Tag, number>; booked: number; measured: number; presCheck: number }[];
}

/** One step's read: rows, marks, windows, the dive's counters. `t` is the paddler's clock before this step. */
function readStep(id: Record<string, unknown>, tr: Tracked, session: RideSession, water: SurfWater, travel: Vector3, pr: Probe, t: number, dt: number,
  wasDucking: boolean, diving: boolean, measured: number, held: number, lipDv: number, ahead: number): void {
  // Part 4's convention: a row at `since` holds the state after the step that starts at `since` (the first dive row, 0,
  // is after the first ducking step).
  const since = t - tr.t0;
  const b = boardState(session.board, water);
  const x = extraState(session.board, water, travel);
  const { lg, booked, measured: meas, presCheck } = stepLedger(session.board, pr, dt, measured);
  const d = tr.dive;
  // Windows by the step's start (the press at 0).
  WINDOWS.forEach(([a, z], i) => {
    if (since >= a - 1e-9 && since < z - 1e-9) {
      const w = d.win[i];
      for (const k of LEDGER) { w.lg[k] += lg[k]; w.abs += Math.abs(lg[k]); }
      for (const tg of TAGS) w.vimp[tg] += pr.vimp[tg];
      w.booked += booked;
      w.measured += meas;
      w.presCheck += presCheck;
      w.n += 1;
    }
  });
  for (const k of LEDGER) tr.rowLg[k] += lg[k];
  tr.rowN += 1;
  for (const m of MARKS) if (Math.abs(since - m) < dt / 2) d.marks[String(m)] = { pit: r3(b.pit), pitS: r3(x.pitS), slope: r3(x.slope), wp: r2(x.wp), rol: r3(b.rol), dN: r4(b.dN), dM: r4(b.dM), dT: r4(b.dT) };
  if (since >= 0) {
    if (diving) {
      const sgn = Math.sign(b.wr);
      if (sgn !== 0 && d.lastSign !== 0 && sgn !== d.lastSign) d.flips += 1;
      if (sgn !== 0) d.lastSign = sgn;
      if (Math.abs(b.wr) > 0.5 * DEG) { if (d.lastBig !== 0 && sgn !== d.lastBig) d.flipsBig += 1; d.lastBig = sgn; }
    }
    if (session.ducking) {
      d.nose = Math.max(d.nose, b.dN); d.tail = Math.max(d.tail, b.dT); d.deck = Math.max(d.deck, b.dM);
      d.rollMax = Math.max(d.rollMax, Math.abs(b.rol));
      d.pitchMax = Math.max(d.pitchMax, b.pit); d.pitSMax = Math.max(d.pitSMax, x.pitS);
      if (d.noseFirst === undefined && b.dN > 0.05) d.noseFirst = since;
      if (d.tailFirst === undefined && b.dT > 0.05) d.tailFirst = since;
    }
    d.brMin = Math.min(d.brMin, session.breath.level);
    if (session.ducking && session.surfer.active) {
      const m = session.surfer.linearMomentum(new Vector3()).divideScalar(session.surfer.mass);
      d.lastJv = m.sub(session.board.velocity).length();
    }
    const db = session.duckBody;
    if (session.ducking && db.released > 0 && db.press.value <= 0.05 && db.knee.value <= 0.05) {
      const bt = backTests(session, water);
      d.elig += dt;
      for (const k of ['depth', 'up', 'rate', 'chest'] as const) if (!bt[k]) d.fail[k] += dt;
      d.last.push({ depth: bt.depth ? 0 : 1, up: bt.up ? 0 : 1, rate: bt.rate ? 0 : 1, chest: bt.chest ? 0 : 1, n: 1 });
      if (d.last.length > Math.round(1 / dt)) d.last.shift();
    }
    if (wasDucking && !session.ducking && d.end === undefined) {
      d.endAt = since - held;
      d.end = session.rider.attached ? 'hand-back' : db.released > DUCK_BACK.wait ? 'timeout' : 'grip-lost';
      d.grabbed = session.recovery.state !== 'free';
      d.joinV = d.lastJv;
    }
    const lying = session.rider.attached && !session.ducking && !session.rider.climbingOn && session.phase === 'prone';
    if (d.end !== undefined && d.lieAt === undefined && lying) { d.lieAt = since - held; d.afterLie = { pit: [], rol: [] }; }
    if (d.afterLie && d.lieAt !== undefined && since - held - d.lieAt <= 2) {
      if (lying) { d.afterLie.pit.push(b.pit); d.afterLie.rol.push(Math.abs(b.rol)); }
      if (!session.rider.attached && d.afterLie.refall === undefined) d.afterLie.refall = since - held - d.lieAt;
    }
  }
  const frame = Math.round(since / dt);
  if (frame % 3 === 0) {
    const s = session.surfer as Any;
    const row: Record<string, unknown> = {
      kind: 'ds', ...id, t: r3(since), dk: session.ducking ? 1 : 0, at: session.rider.attached ? 1 : 0,
      pit: r3(b.pit), pitS: r3(x.pitS), slope: r3(x.slope), wp: r2(x.wp), rol: r3(b.rol), wr: r2(b.wr),
      dN: r4(b.dN), dM: r4(b.dM), dT: r4(b.dT), cN: r4(b.cN), cM: r4(b.cM), cT: r4(b.cT),
      vG: r3(b.vG), dr: r3(b.dr), vT: r3(x.vT), vy: r3(b.vy), eta: r3(b.eta), brk: r3(b.brk), ahead: Number.isFinite(ahead) ? ahead : -1,
      flow: x.flow.map(r2), lip: r3(lipDv), press: r3(session.duckBody.press.value), knee: r3(session.duckBody.knee.value), kOn: session.duckBody.kneeOn ? 1 : 0,
      pull: Math.round(session.duckBody.pull), br: r3(session.breath.level),
      lg: Object.fromEntries(LEDGER.map((k) => [k, r3(tr.rowLg[k] / (tr.rowN * dt))])),
    };
    if (s.active) {
      const com = s.centerOfMass(new Vector3());
      row.sD = r3(water.surfaceAt(com.x, com.z) - com.y);
      const chest = session.board.toLocal(s.getPartPosition('torso', new Vector3()), new Vector3());
      row.ch = [r3(chest.x), r3(chest.y), r3(chest.z)];
    }
    for (const k of LEDGER) tr.rowLg[k] = 0;
    tr.rowN = 0;
    if (since < 0) { tr.ring.push(row); if (tr.ring.length > 40) tr.ring.shift(); } else if (since <= 8 + 1e-9 && tr.series) rowOut(row);
  }
}

function diveSummary(d: Dive): Record<string, unknown> {
  const n = (x?: number) => (x === undefined ? null : r3(x));
  const med = (a: number[]) => { if (!a.length) return null; const s = [...a].sort((p, q) => p - q); return r3(s[Math.floor(s.length / 2)]); };
  const lastShare = (k: 'depth' | 'up' | 'rate' | 'chest') => (d.last.length ? r3(d.last.reduce((s, e) => s + e[k], 0) / d.last.length) : null);
  return {
    pre: d.pre, marks: d.marks,
    win: d.win.map((w, i) => ({ from: WINDOWS[i][0], to: WINDOWS[i][1], n: w.n, ...Object.fromEntries(LEDGER.map((k) => [k, r3(w.lg[k] / Math.max(1e-9, (WINDOWS[i][1] - WINDOWS[i][0])))])),
      vimp: Object.fromEntries(TAGS.map((t) => [t, r2(w.vimp[t] / (WINDOWS[i][1] - WINDOWS[i][0]))])),
      booked: r3(w.booked / (WINDOWS[i][1] - WINDOWS[i][0])), measured: r3(w.measured / (WINDOWS[i][1] - WINDOWS[i][0])), abs: r3(w.abs / (WINDOWS[i][1] - WINDOWS[i][0])), presCheck: r4(w.presCheck) })),
    rollMax: n(d.rollMax), flips: n(d.flips), flipsBig: n(d.flipsBig), nose: n(d.nose), tail: n(d.tail), deck: n(d.deck), noseFirst: n(d.noseFirst), tailFirst: n(d.tailFirst),
    pitchMax: n(d.pitchMax), pitSMax: n(d.pitSMax), end: d.end ?? null, endAfterLetGo: n(d.endAt), grabbed: d.grabbed ?? null, joinV: n(d.joinV), lieAfterLetGo: n(d.lieAt), brMin: r4(d.brMin),
    elig: n(d.elig), fail: Object.fromEntries(Object.entries(d.fail).map(([k, v]) => [k, r3(v)])),
    lastSecond: { depth: lastShare('depth'), up: lastShare('up'), rate: lastShare('rate'), chest: lastShare('chest') },
    afterLie: d.afterLie ? { pitMed: med(d.afterLie.pit), rolMax: d.afterLie.rol.length ? r3(Math.max(...d.afterLie.rol)) : null, refall: n(d.afterLie.refall) } : null,
  };
}

// ---------------------------------------------------------------------------------------------------------------
// D3: flat water (part 4's H1 duck cases).
// ---------------------------------------------------------------------------------------------------------------
function flatMode(): void {
  const travel = new Vector3(0, 0, 1);
  for (const from of ['rest', 'cruise'] as const) for (const hold of [1.5, 3]) {
    const water = new PlaneWater({ depth: 20 });
    const session = newSession();
    session.place({ x: 0, z: 0, heading: 0, speed: 0, phase: 'prone' }, water);
    const pr = instrument(session);
    const idle = { paddle: false, popUp: false, steer: 0 };
    const pre = 120 + (from === 'cruise' ? 240 : 0);
    const tr: Tracked = { t0: pre * STEP, dive: newDive(), ring: [], rowLg: Object.fromEntries(LEDGER.map((k) => [k, 0])) as Record<LedgerKey, number>, rowN: 0, lastRow: 0, series: true };
    const id = { seed: 0, set: 0, v: `flat ${hold}@${from}`, water: 'flat' };
    const n = pre + Math.round((hold + 10) / STEP);
    for (let k = 0; k < n; k += 1) {
      const t = k * STEP;
      const since = t - tr.t0;
      const diving = since >= -1e-9 && since < hold - 1e-9;
      const input: RideInput = { ...idle, paddle: from === 'cruise' && k >= 120 && k < pre, duckDive: diving ? 1 : 0 };
      if (k === pre) tr.dive.pre = { ...preState(session, water, travel), ahead: -1 };
      const wasDucking = session.ducking;
      const w0 = session.board.angularVelocity.clone();
      resetProbe(pr);
      session.step(STEP, water, input);
      const meas = pitchIdw(session.board, w0);
      readStep(id, tr, session, water, travel, pr, t, STEP, wasDucking, diving, meas, hold, 0, Infinity);
    }
    for (const row of tr.ring.filter((r) => (r.t as number) >= -2)) rowOut({ ...row, pre: 1 });
    rowOut({ kind: 'dx', ...id, hold, from, ...diveSummary(tr.dive) });
  }
}

/** The state just before the press: the board, the wave under it and around it. */
function preState(session: RideSession, water: SurfWater, travel: Vector3): Record<string, unknown> {
  const b = boardState(session.board, water);
  const x = extraState(session.board, water, travel);
  return { pit: r3(b.pit), pitS: r3(x.pitS), slope: r3(x.slope), wp: r2(x.wp), rol: r3(b.rol), vG: r3(b.vG), dr: r3(b.dr), vT: r3(x.vT), vy: r3(b.vy), eta: r3(b.eta), brk: r3(b.brk), flow: x.flow.map(r2), dN: r4(b.dN), dM: r4(b.dM), dT: r4(b.dT) };
}

// ---------------------------------------------------------------------------------------------------------------
// The Canyon (D1, D2).
// ---------------------------------------------------------------------------------------------------------------
const HOLD = 1.5;
const BROKEN = 0.3;
const LOOK = 20;
const AFTER = 4;
const GIVE_UP = 40;
interface Variant { name: string; diveAt?: number; along: number; deeper: number }
const VARIANTS: Variant[] = [
  { name: 'on top', along: -6, deeper: 0 },
  { name: 'dive on time (2.5 m)', diveAt: 2.5, along: -2, deeper: 0 },
  { name: 'dive early (9 m)', diveAt: 9, along: 2, deeper: 0 },
  { name: 'dive late (0.3 m)', diveAt: 0.3, along: 6, deeper: 0 },
  { name: 'on top, 15 m inside', along: -2, deeper: 15 },
  { name: 'dive on time, 15 m inside', diveAt: 2.5, along: 2, deeper: 15 },
];
if (SWEEP) for (const at of [0.3, 1, 5, 9, 15]) VARIANTS.push({ name: `sweep ${at} m`, diveAt: at, along: -2, deeper: 0 });
const FAR = new Set(['on top', 'dive on time (2.5 m)', 'dive early (9 m)', 'dive late (0.3 m)', ...VARIANTS.filter((v) => v.name.startsWith('sweep')).map((v) => v.name)]);

interface Paddler {
  variant: Variant; session: RideSession; pr: Probe; water: SurfWater; w: string; start: Vector3; inputs: RideInput[]; diveStart: number; hitAt: number; depth: number; done: boolean;
  set: number; fell?: { cause: string; at: number }; tr?: Tracked; result?: Record<string, unknown>; after: boolean; clock: number; swimSep?: number;
}

function oceanMode(): void {
  const radians = (direction * Math.PI) / 180;
  const travel = new Vector3(Math.sin(radians), 0, Math.cos(radians));
  const seaward = Math.atan2(-travel.x, -travel.z);
  const across = new Vector3(travel.z, 0, -travel.x);
  // The runner's own water is the address's: T, or K with `&flowW=kinematic` (as part 4, one process per water; the brief).
  // `--waters T,K` on a T address adds a second view of the same sea for K, built as the runner builds its own
  // (`PhysicalSurfWater.forSimulation`) with `flowW: 'kinematic'` (the only reader of `flowW`): for smoke runs only.
  const runner = new SurfZoneRunner(baseConfig, {});
  const own = baseConfig.flowW === 'kinematic' ? 'K' : 'T';
  const ghost = (water: Any): SurfWater => ({ sampleAt: (x, y, z, out) => water.sampleAt(x, y, z, out), surfaceAt: (x, z) => water.surfaceAt(x, z), addReaction() {} });
  const waters: { w: string; water: SurfWater; raw: Any }[] = [];
  for (const w of WATERS) {
    if (w === own) waters.push({ w, water: ghost(runner.water), raw: runner.water });
    else if (w !== 'K') throw new Error(`water ${w} on a ${own} address`);
    else {
      const cfg = runner.simulation.config as Any;
      const before = cfg.flowW;
      cfg.flowW = 'kinematic';
      const raw = PhysicalSurfWater.forSimulation(runner.simulation, (runner as Any).contactQueries, (runner as Any).grid.spacing);
      if (before === undefined) delete cfg.flowW; else cfg.flowW = before;
      waters.push({ w, water: ghost(raw), raw });
    }
  }
  const recoil = new Vector3();
  const lip: LipParcelSource = {
    forEachContactNear: (center, reach, visit) => runner.simulation.lip.forEachContactNear(center, reach, (parcel) => {
      recoil.copy(parcel.velocity);
      visit(parcel);
      parcel.velocity.copy(recoil);
    }),
  };
  const here = createWaterSample();
  const point = new Vector3();
  const brokenAhead = (raw: Any, at: Vector3): number => {
    for (let d = 0; d <= LOOK; d += 0.5) {
      point.copy(at).addScaledVector(travel, -d);
      raw.sampleAt(point.x, point.y, point.z, here);
      if (!here.outsideDomain && here.breaking >= BROKEN) return d;
    }
    return Infinity;
  };
  const stillAlong = (inputs: readonly RideInput[]): number => {
    const water = new PlaneWater({ level: baseConfig.tide as number, depth: 5 });
    const session = newSession();
    session.place({ x: 0, z: 0, heading: seaward, speed: 0, phase: 'prone' }, water);
    const from = session.board.position.clone();
    for (const input of inputs) session.step(STEP, water, input);
    return session.board.position.clone().sub(from).dot(travel);
  };
  const focus = runner.focus;
  rowOut({ kind: 'control', seed: SEED, minutes: MINUTES, every: EVERY, sweep: SWEEP, waters: WATERS, ocean: OCEAN, focus, direction, travel: [r4(travel.x), r4(travel.z)], riderOpts, variants: VARIANTS.map((v) => v.name), tide: baseConfig.tide });
  let paddlers: Paddler[] = [];
  // Sets: the chain (part 4's episodes, its six variants, one at a time) and the staggered sets (every EVERY s from EVERY s on).
  const sets: { id: number; chain: boolean; time: number; spawned: number; members: Paddler[]; closed: boolean }[] = [];
  let setId = 0;
  /** Part 4's episodes, one chain per water (part 4 ran each water as its own process): the open chain set's id by water. */
  const chainOpen = new Map<string, number>();
  const spawnSet = (sea: number, chain: boolean, only?: string): void => {
    const members: Paddler[] = [];
    for (const { w, water } of waters) for (const variant of chain ? VARIANTS.slice(0, 6) : VARIANTS.filter((v) => FAR.has(v.name))) {
      if (only !== undefined && w !== only) continue;
      const session = newSession();
      const at = new Vector3(focus.x, 0, focus.z).addScaledVector(travel, inside + variant.deeper).addScaledVector(across, variant.along);
      session.place({ x: at.x, z: at.z, heading: seaward, speed: 0, phase: 'prone' }, water);
      const pr = instrument(session);
      members.push({ variant, session, pr, water, w, start: session.board.position.clone(), inputs: [], diveStart: -1, hitAt: -1, depth: 0, done: false, set: setId, after: false, clock: 0 });
    }
    sets.push({ id: setId, chain, time: 0, spawned: sea, members, closed: false });
    rowOut({ kind: 'set', seed: SEED, set: setId, chain: chain ? 1 : 0, w: only ?? null, sea: r3(sea) });
    if (chain && only !== undefined) chainOpen.set(only, setId);
    paddlers.push(...members);
    setId += 1;
  };
  for (const { w } of waters) spawnSet(0, true, w);
  const steps = Math.round((MINUTES * 60) / STEP);
  const everySteps = EVERY > 0 && !PAIR ? Math.round(EVERY / STEP) : 0;
  const pairSteps = new Set<number>();
  if (PAIR) {
    const spawned = new Map<number, number>();
    const met = new Set<number>();
    for (const line of readFileSync(PAIR, 'utf8').split('\n')) {
      if (!line.trim()) continue;
      const r = JSON.parse(line) as Record<string, unknown>;
      if (r.kind === 'set' && r.chain === 0) spawned.set(r.set as number, r.sea as number);
      if (r.kind === 'dx' && r.far === 1 && r.chain === 0 && r.setback !== undefined) met.add(r.set as number);
    }
    for (const id of met) pairSteps.add(Math.round(spawned.get(id)! / STEP));
    rowOut({ kind: 'pair', seed: SEED, from: PAIR.split('/').pop(), sets: [...met].sort((a, b) => a - b), steps: [...pairSteps].sort((a, b) => a - b) });
  }
  let measured = 0;
  let abandoned = 0;
  const started = performance.now();
  const rawOf = new Map(waters.map((x) => [x.water, x.raw]));
  for (let step = 0; step < steps; step += 1) {
    if ((everySteps > 0 && step > 0 && step % everySteps === 0) || pairSteps.has(step)) spawnSet(step * STEP, false);
    runner.advance(1);
    const sea = (step + 1) * STEP;
    if (SURVEY && step % 15 === 0) {
      const line: number[][] = [];
      for (let dd = -40; dd <= 80; dd += 1) {
        point.set(focus.x, 0, focus.z).addScaledVector(travel, dd);
        runner.water.sampleAt(point.x, 0, point.z, here);
        line.push([r2(here.breaking ?? 0), r2(here.surfaceY), r2(here.flowX * travel.x + here.flowZ * travel.z)]);
      }
      appendFileSync(SURVEY, `${JSON.stringify({ seed: SEED, sea: r3(sea), from: -40, line })}\n`);
    }
    for (const s of sets) if (!s.closed) s.time += STEP;
    for (const p of paddlers) {
      if (p.done && !p.after) continue;
      const { session, water } = p;
      const raw = rawOf.get(water);
      // Part 4's clock: the inputs' count times the step while measuring (the duck's hold and the measure compare against it).
      const t = p.after ? p.clock : p.inputs.length * STEP;
      const ahead = p.after ? Infinity : brokenAhead(raw, session.board.position);
      let input: RideInput;
      let diving = false;
      if (!p.after) {
        if (p.variant.diveAt !== undefined && p.diveStart < 0 && ahead <= p.variant.diveAt) p.diveStart = t;
        if (p.hitAt < 0 && ahead === 0) p.hitAt = t;
        diving = p.diveStart >= 0 && t - p.diveStart < HOLD;
        input = { paddle: !diving, popUp: false, steer: 0, duckDive: diving ? 1 : 0 };
        p.inputs.push(input);
      } else {
        input = { paddle: true, popUp: false, steer: 0, duckDive: 0 };
      }
      // Off the board, the swim back (part 4's `both`), as H3.
      if (p.swimSep !== undefined && !session.rider.attached && !session.ducking) {
        const chest = session.surfer.getPartPosition('torso', oA);
        const c = session.board.centerOfMass;
        const bearing = Math.atan2(c.x - chest.x, c.z - chest.z);
        const wrap = Math.atan2(Math.sin(bearing - session.surfer.heading), Math.cos(bearing - session.surfer.heading));
        input = { paddle: true, popUp: false, steer: Math.max(-1, Math.min(1, 2 * wrap)), reel: true };
      } else if (p.swimSep !== undefined) input = { paddle: false, popUp: false, steer: 0 };
      const isFar = FAR.has(p.variant.name);
      p.tr ??= { t0: Infinity, dive: newDive(), ring: [], rowLg: Object.fromEntries(LEDGER.map((k) => [k, 0])) as Record<LedgerKey, number>, rowN: 0, lastRow: 0, series: isFar || sets[p.set].chain };
      const tr = p.tr;
      if (tr.t0 === Infinity) {
        // The tracked clock starts at the press (divers) or at the broken water's arrival (on top); the ring holds the 2 s before.
        if (p.variant.diveAt !== undefined && p.diveStart >= 0) tr.t0 = p.diveStart;
        else if (p.variant.diveAt === undefined && p.hitAt >= 0) tr.t0 = p.hitAt;
        if (tr.t0 !== Infinity) {
          tr.dive.pre = { ...preState(session, water, travel), ahead: Number.isFinite(ahead) ? ahead : -1 };
          // The window before the press (−0.5–0 s): the ledgers of the 30 steps before it.
          const w = tr.dive.win[0];
          for (const e of tr.preL ?? []) {
            for (const k of LEDGER) { w.lg[k] += e.lg[k]; w.abs += Math.abs(e.lg[k]); }
            for (const tg of TAGS) w.vimp[tg] += e.vimp[tg];
            w.booked += e.booked; w.measured += e.measured; w.presCheck += e.presCheck; w.n += 1;
          }
          tr.preL = undefined;
          for (const row of tr.ring) {
            row.t = r3((row.t as number) - tr.t0);
            if ((row.t as number) >= -2 && tr.series) rowOut({ ...row, pre: 1 });
          }
          tr.ring.length = 0;
        }
      }
      const wasOn = session.rider.attached;
      const wasDucking = session.ducking;
      const w0 = session.board.angularVelocity.clone();
      resetProbe(p.pr);
      session.step(STEP, water, input);
      const meas = pitchIdw(session.board, w0);
      // The swim back starts at the first separation that is not the duck's own start (read before the lip, as H3).
      if (wasOn && !session.rider.attached && !session.ducking && p.swimSep === undefined) p.swimSep = t;
      // The lip, then how much it changed the body's speed this step.
      const vBefore = session.rider.attached && !session.ducking ? session.rider.velocity.clone() : session.surfer.active ? session.surfer.linearMomentum(new Vector3()).divideScalar(session.surfer.mass) : new Vector3();
      const id = { seed: SEED, w: p.w, set: p.set, v: p.variant.name };
      if (tr.t0 !== Infinity) readStep(id, tr, session, water, travel, p.pr, t, STEP, wasDucking, diving, meas, p.variant.diveAt !== undefined ? HOLD : 0, 0, ahead);
      else if (tr.series) {
        const e = stepLedger(session.board, p.pr, STEP, meas);
        (tr.preL ??= []).push({ ...e, vimp: { ...p.pr.vimp } });
        if (tr.preL.length > 30) tr.preL.shift();
      }
      if (tr.t0 === Infinity && tr.series && Math.round(t / STEP) % 3 === 0) {
        // Not yet tracked: the ring keeps the last 2 s (every 3rd frame), clocked by the paddler's own time.
        const b = boardState(session.board, water);
        const x = extraState(session.board, water, travel);
        tr.ring.push({ kind: 'ds', ...id, t: r3(t), dk: session.ducking ? 1 : 0, at: session.rider.attached ? 1 : 0, pit: r3(b.pit), pitS: r3(x.pitS), slope: r3(x.slope), wp: r2(x.wp), rol: r3(b.rol), wr: r2(b.wr), dN: r4(b.dN), dM: r4(b.dM), dT: r4(b.dT), cN: r4(b.cN), cM: r4(b.cM), cT: r4(b.cT), vG: r3(b.vG), dr: r3(b.dr), vT: r3(x.vT), vy: r3(b.vy), eta: r3(b.eta), brk: r3(b.brk), ahead: Number.isFinite(ahead) ? ahead : -1, flow: x.flow.map(r2) });
        if (tr.ring.length > 40) tr.ring.shift();
      }
      session.strike(lip);
      const vAfter = session.rider.attached && !session.ducking ? session.rider.velocity.clone() : session.surfer.active ? session.surfer.linearMomentum(new Vector3()).divideScalar(session.surfer.mass) : new Vector3();
      const lipDv = vAfter.sub(vBefore).length();
      if (lipDv > 1e-6 && isFar) rowOut({ kind: 'lip', ...id, t: r3(t - (Number.isFinite(tr.t0) ? tr.t0 : 0)), tracked: Number.isFinite(tr.t0) ? 1 : 0, dv: r3(lipDv) });
      p.clock = t + STEP;
      if (wasOn && !session.rider.attached && !p.fell && !p.after) {
        const phase = p.diveStart >= 0 && t - p.diveStart < HOLD ? 'ducking' : p.diveStart >= 0 ? 'after the dive' : 'on top';
        p.fell = { cause: `${session.separation ?? 'balance'} (${phase})`, at: p.hitAt >= 0 ? t - p.hitAt : -1 };
      }
      if (!p.after) {
        raw.sampleAt(session.board.position.x, session.board.position.y, session.board.position.z, here);
        if (diving) p.depth = Math.max(p.depth, here.surfaceY - session.board.position.y);
        if (session.board.outsideDomain) p.done = true;
        if (p.hitAt >= 0 && t - p.hitAt >= AFTER) {
          const along = session.board.position.clone().sub(p.start).dot(travel);
          const setback = along - stillAlong(p.inputs);
          p.result = { setback: Number(setback.toFixed(6)), stayedOn: session.rider.attached ? 1 : 0, depth: Number(p.depth.toFixed(6)), fell: p.fell ?? null, hitAt: r3(p.hitAt), diveStart: p.diveStart >= 0 ? r3(p.diveStart) : null, spawnedAt: r3(sets[p.set].spawned), hitSea: r3(sets[p.set].spawned + p.hitAt + STEP), chain: sets[p.set].chain ? 1 : 0 };
          p.done = true;
          measured += 1;
          p.after = true;
        }
      } else {
        // Followed past its measure: a dive to its end, lying and 2 s on (12 s from the press at most), a swim to lying (20 s), the series to 8 s.
        const since = p.clock - (Number.isFinite(tr.t0) ? tr.t0 : 0);
        const d = tr.dive;
        const swimOpen = p.swimSep !== undefined && !(session.rider.attached && !session.ducking && session.phase === 'prone' && !session.rider.climbingOn) && p.clock - p.swimSep < 20;
        const diveOpen = p.variant.diveAt !== undefined && p.diveStart >= 0 && (d.end === undefined || d.lieAt === undefined || since - HOLD - d.lieAt < 2) && since < 12;
        const seriesOpen = tr.series && Number.isFinite(tr.t0) && since <= 8;
        if (!(swimOpen || diveOpen || seriesOpen) || session.board.outsideDomain) p.after = false;
      }
      if (p.done && !p.after) {
        rowOut({ kind: 'dx', seed: SEED, w: p.w, set: p.set, v: p.variant.name, far: isFar ? 1 : 0, ...(p.result ?? { unmeasured: 1, hitAt: p.hitAt >= 0 ? r3(p.hitAt) : null, diveStart: p.diveStart >= 0 ? r3(p.diveStart) : null }),
          swimSep: p.swimSep !== undefined ? r3(p.swimSep - (Number.isFinite(tr.t0) ? tr.t0 : 0)) : null, ...(Number.isFinite(tr.t0) ? diveSummary(tr.dive) : {}) });
      }
    }
    // Sets: measured when all their paddlers are measured (or out); given up after GIVE_UP s (their paddlers with a result go on).
    for (const s of sets) {
      if (s.closed) continue;
      if (s.members.every((p) => p.done)) s.closed = true;
      else if (s.time > GIVE_UP) {
        s.closed = true;
        abandoned += 1;
        rowOut({ kind: 'abandon', seed: SEED, set: s.id, sea: r3(sea) });
        for (const p of s.members) if (!p.done) { p.done = true; p.after = false; rowOut({ kind: 'dx', seed: SEED, w: p.w, set: p.set, v: p.variant.name, far: FAR.has(p.variant.name) ? 1 : 0, abandoned: 1, hitAt: p.hitAt >= 0 ? r3(p.hitAt) : null, diveStart: p.diveStart >= 0 ? r3(p.diveStart) : null }); }
      }
    }
    // Part 4's episodes: the next chain set of a water as soon as its last is measured or given up (control C1).
    for (const { w } of waters) if (sets[chainOpen.get(w)!].closed) spawnSet(sea, true, w);
    paddlers = paddlers.filter((p) => !(p.done && !p.after));
  }
  for (const p of paddlers) rowOut({ kind: 'dx', seed: SEED, w: p.w, set: p.set, v: p.variant.name, far: FAR.has(p.variant.name) ? 1 : 0, open: 1, ...(p.result ?? {}), hitAt: p.hitAt >= 0 ? r3(p.hitAt) : null, diveStart: p.diveStart >= 0 ? r3(p.diveStart) : null, ...(p.tr && Number.isFinite(p.tr.t0) ? diveSummary(p.tr.dive) : {}) });
  rowOut({ kind: 'done', seed: SEED, sets: setId, measured, abandoned, wall: r2((performance.now() - started) / 1000), sea: MINUTES * 60 });
}

if (FLAT) flatMode();
else oceanMode();
