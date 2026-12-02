/**
 * **3.8l's glide bench** (README §4.1): his rider standing straight on still water at a held speed, the pitch ledger on.
 *
 * The water is a planar face whose slope holds the speed (the brief's "force along the track that makes no moment, like
 * a slope's gravity", made literal: gravity's share along the face acts at each body's own centre of mass). Placed
 * standing on a sloped plane the rider falls at once, so each ride starts on flat water at the target speed and the
 * face tilts in over RAMP s (smoothstep), pivoted under the board's centre of mass each frame so the surface under the
 * board never jumps (the water at a point moves up or down at θ̇·(z − z_board), given in the samples).
 *
 * Between about 4 and 8 m/s the hull's drag falls as the speed rises (the planing hump's back), so a still face holds no
 * speed there: the speed runs away from its equilibrium within seconds (measured, README §4.1). So the face's angle is a
 * slow loop on the speed: θ = θ₀ + K_P (v* − v̄) + K_I ∫(v* − v̄), v̄ the speed low-passed over SMOOTH (1 s, well
 * below the board's 1.5–2 Hz pitch), K_P 2.5°/(m/s), K_I 0.5°/(m/s·s), rate-limited to LIMIT (1°/s); (version 1, run at
 * 19:40, had 0.25 s, 4°, 1° and 2°/s, and chattered in a 1.5 Hz limit cycle with the board's pitch: README §4.1); θ₀ the last speed's angle (fastest first). The board
 * is placed LEAD (1 m/s) faster than the target, since it slows on the flat start. The rider
 * reads the face's normal into his pitch reference, so the loop is kept slow and its θ is logged every frame (`th`,
 * `thR` its rate): rows with |θ̇| > 0.5°/s are left out of the means by the readers. Rows: every frame of
 * [READ, END] s.
 *
 * Per stance (`none` tall, `compress`, `crouch`; held from 0.2 s; no stick, no trim) and speed (SPEEDS, fastest first, each
 * search starting from the last θ found): one ride. Rows:
 * `g` every frame from FREEZE − 2 (and every 15th before): the speed, θ, the pitch to the surface and the attack to
 * the flow (deg, the attack from the board's own axis, as the advisor's `hull_groups.py`), the tail's draft (m,
 * `BoardBody.tailDepth`), and the pitch ledger (both views, as `pitch-probe.ts`'s `p` row).
 *
 *   ./node_modules/.bin/rolldown docs/research/stability/pitch-ledger/glide.ts -o <bin>/glide.mjs --format esm --platform node
 *   OUT=<file> EXTRA='&deckHollow=dry' SPEEDS=10,8,6,5,4 STANCES=none,compress,crouch node --max-old-space-size=3200 <bin>/glide.mjs
 *   KNOBS='name=value,…' sets the probe-only knobs (`src/physics/wobbleKnobs.ts`), as every probe does.
 */
import '../../../../scripts/stability-location';
import { appendFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { BoardBody } from '../../../../src/physics/BoardBody';
import { BANK_SOURCES, bankLedger } from '../../../../src/physics/bankLedger';
import { RideSession } from '../../../../src/physics/RideSession';
import type { SurfWater, WaterSample } from '../../../../src/physics/SurfWater';
import { WOBBLE } from '../../../../src/physics/wobbleKnobs';

type Any = any;
const DEG = 180 / Math.PI;
const STEP = 1 / 60;
const OWNER = '?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced';
const KEYS = ['rider', 'feltFrame', 'riderBody', 'stanceReach', 'deepen', 'cueLater', 'plantFloor', 'flows', 'legTwist', 'deckHollow', 'hull', 'railSuction'];
const EXTRA = process.env.EXTRA ?? '';
const OUT = process.env.OUT ?? '/dev/stdout';
const SPEEDS = (process.env.SPEEDS ?? '10,8,6,5,4').split(',').map(Number);
const STANCES = (process.env.STANCES ?? 'none,compress,crouch').split(',');
const RAMP = Number(process.env.RAMP ?? 1.5);
const READ = Number(process.env.READ ?? 5);
const LEAD = Number(process.env.LEAD ?? 1);
const LIMIT = Number(process.env.LIMIT ?? 1) / DEG;
const SMOOTH = Number(process.env.SMOOTH ?? 1);
const GAIN_P = Number(process.env.GAIN_P ?? 2.5) / DEG;
const GAIN_I = Number(process.env.GAIN_I ?? 0.5) / DEG;
const END = Number(process.env.END ?? 10);
const KNOBS: Record<string, number> = {};
for (const pair of (process.env.KNOBS ?? '').split(',').filter(Boolean)) {
  const [k, v] = pair.split('=');
  if (!(k in WOBBLE)) throw new Error(`unknown knob ${k}`);
  (WOBBLE as Any)[k] = Number(v);
  KNOBS[k] = Number(v);
}
const r = (x: number | undefined | null, n = 4): number | null => (typeof x === 'number' && Number.isFinite(x) ? Number(x.toFixed(n)) : null);

BoardBody.pitchLedger = true;
bankLedger.on = true;
bankLedger.pitch = true;

/** Still water under a plane that falls θ toward +z, pivoted under the board each frame (see the header). */
class HoldWater implements SurfWater {
  /** Surface y = level + slope·z (slope = −tan θ). */
  level = 0;
  slope = 0;
  /** The plane's tilt rate this frame, 1/s (dslope/dt), and the pivot's z. */
  rate = 0;
  pivot = 0;
  surfaceAt(_x: number, z: number): number { return this.level + this.slope * z; }
  sampleAt(_x: number, _y: number, z: number, out: WaterSample): WaterSample {
    const norm = Math.hypot(this.slope, 1);
    const surfaceY = this.level + this.slope * z;
    Object.assign(out, {
      surfaceY, stillDepth: 3, waterDepth: 3, bedY: surfaceY - 3, wet: true, outsideDomain: false, slopeX: 0, slopeZ: this.slope,
      normalX: 0, normalY: 1 / norm, normalZ: -this.slope / norm, flowX: 0, flowY: this.rate * (z - this.pivot), flowZ: 0, regime: 'profile',
      breaking: 0, voidFraction: 0, bedNormalX: 0, bedNormalY: 1 / norm, bedNormalZ: -this.slope / norm, bedMaterial: 'sand',
    });
    return out;
  }
  addReaction(): void {}
  /** A new slope, the surface under `z` kept where it is; `dt` the frame. */
  tilt(slope: number, z: number, dt: number): void {
    const y = this.level + this.slope * z;
    this.rate = (slope - this.slope) / dt;
    this.pivot = z;
    this.slope = slope;
    this.level = y - slope * z;
  }
}

function options(): Record<string, unknown> {
  (globalThis as Any).location = { search: OWNER + EXTRA };
  const settings = physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
  const config = surfZoneConfigFor(settings, 1, true) as Any;
  const out: Record<string, unknown> = {};
  for (const key of KEYS) if (config[key] !== undefined) out[key] = config[key];
  return out;
}

const emit = (line: unknown): void => appendFileSync(OUT, `${JSON.stringify(line)}\n`);
if (OUT !== '/dev/stdout') writeFileSync(OUT, '');
const opts = options();
emit({ kind: 'control', search: OWNER + EXTRA, riderOptions: opts, speeds: SPEEDS, stances: STANCES, ramp: RAMP, read: READ, end: END, knobs: KNOBS });
const fwd = new Vector3();
const up = new Vector3();

/** One ride held at `target` by the face's loop from `start` (rad); frames of [READ, END] emitted. */
function ride(stance: string, target: number, start: number): { fell: number | null; a: number; v: number; last: number; theta: number } {
  const water = new HoldWater();
  const s = new RideSession(opts as Any);
  // Placed LEAD m/s fast: the board slows on the flat start while the face tilts in.
  s.place({ x: 0, z: 0, heading: 0, speed: target + LEAD, phase: 'standing' }, water);
  const board = s.board as Any;
  const rider = s.rider as Any;
  let fell: number | null = null;
  let last = 0;
  let theta = 0;
  let rate = 0;
  let smooth = target;
  let integral = 0;
  const KP = GAIN_P;
  const KI = GAIN_I;
  const ts: number[] = [];
  const vs: number[] = [];
  for (let n = 0; n < Math.round(END / STEP); n += 1) {
    const t = n * STEP;
    const input: Any = { paddle: false, popUp: false, steer: 0 };
    if (t >= 0.2 && stance !== 'none') input[stance] = 1;
    s.step(STEP, water, input);
    if (!rider.attached) { fell = t; break; }
    const v = board.velocity.length();
    last = v;
    // The face's angle for the next frame: the loop on the speed, faded in over the ramp, pivoted under the board.
    smooth += (v - smooth) * (1 - Math.exp(-STEP / SMOOTH));
    const error = target - smooth;
    if (t >= RAMP) integral += error * STEP;
    const x = Math.min(1, (t + STEP) / RAMP);
    const want = Math.max(0, Math.min(25 / DEG, (start + KP * error + KI * integral) * x * x * (3 - 2 * x)));
    const next = t < RAMP ? want : theta + Math.max(-LIMIT * STEP, Math.min(LIMIT * STEP, want - theta));
    rate = (next - theta) / STEP;
    theta = next;
    if (-Math.tan(theta) !== water.slope) water.tilt(-Math.tan(theta), board.centerOfMass.z, STEP);
    else water.rate = 0;
    if (t >= READ) { ts.push(t); vs.push(v); }
    if (t < READ) continue;
    fwd.set(0, 0, 1).applyQuaternion(board.orientation);
    up.set(0, 1, 0).applyQuaternion(board.orientation);
    const ns = new Vector3(0, 1, -water.slope).normalize();
    const pitch = Math.asin(Math.max(-1, Math.min(1, fwd.dot(ns)))) * DEG;
    const u = board.velocity as Vector3;
    const attack = Math.asin(Math.max(-1, Math.min(1, -u.dot(up) / Math.max(1e-9, u.length())))) * DEG;
    const q = board.pitch;
    const c = board.pitchCentres;
    const pm: Record<string, number | null> = {};
    const pa: Record<string, number | null> = {};
    for (const key of BANK_SOURCES) {
      if (bankLedger.pitchMoment[key] !== 0) pm[key] = r(bankLedger.pitchMoment[key], 2);
      if (bankLedger.pitchAccel[key] !== 0) pa[key] = r(bankLedger.pitchAccel[key], 3);
    }
    const F = board.forces;
    emit({
      kind: 'g', stance, target, t: r(t, 3), v: r(v, 4), th: r(theta * DEG, 4), thR: r(rate * DEG, 3), pitch: r(pitch, 3), att: r(attack, 3), tD: r(board.tailDepth(), 4),
      legLen: r(rider.legLength, 4), Fp: [r(F.pressure.x, 1), r(F.pressure.y, 1), r(F.pressure.z, 1)], Ffr: [r(F.friction.x, 1), r(F.friction.y, 1), r(F.friction.z, 1)],
      Fb: [r(F.buoyancy.x, 1), r(F.buoyancy.y, 1), r(F.buoyancy.z, 1)], Ffin: [r(F.fins.x, 1), r(F.fins.y, 1), r(F.fins.z, 1)],
      Fam: [r(F.addedMass.x, 1), r(F.addedMass.y, 1), r(F.addedMass.z, 1)], Frad: [r(F.radiation.x, 1), r(F.radiation.y, 1), r(F.radiation.z, 1)],
      Frw: [r(rider.waterForce.x, 1), r(rider.waterForce.y, 1), r(rider.waterForce.z, 1)],
      bf: [r(fwd.x, 5), r(fwd.y, 5), r(fwd.z, 5)], bu: [r(up.x, 5), r(up.y, 5), r(up.z, 5)], mb: board.mass, mr: rider.mass,
      mB: r(q.buoyancy, 2), mP: r(q.pressure, 2), mAm: r(q.addedMass, 2), mRad: r(q.radiation, 2), mFr: r(q.friction, 2), mBed: r(q.bed, 2),
      mFin: r(q.fins, 2), mRl: r(q.rails, 2), mFro: r(q.froth, 2), mSuc: r(q.suction, 2), mGy: r(q.gyro, 3), mTot: r(q.total, 3),
      mRid: r(q.rider, 2), mFt: r(q.feet, 2), mHip: r(q.hip, 2), mCpl: r(q.couples, 2),
      L: r(c.lift, 1), Lz: r(c.liftAt, 4), B: r(c.buoy, 1), Bz: r(c.buoyAt, 4), N: r(c.feet, 1), Nz: r(c.feetAt, 4), S: r(c.shear, 1),
      Cz: r(c.body, 4), Gz: r(c.line, 4), Sz: r(c.base, 4), A: r(c.wetArea, 4), Lw: r(c.wetLength, 4), wA: r(c.wetAft, 4), wF: r(c.wetFore, 4), at: r(c.attack, 3), ap: c.apart,
      pm, pa, pmT: r(bankLedger.pitchMomentTotal, 2), paT: r(bankLedger.pitchAccelTotal, 3), pcl: bankLedger.pitchClosure, psp: bankLedger.pitchSplit, pst: bankLedger.steps,
    });
  }
  // The mean acceleration and speed over [READ, END] (least squares).
  const n = ts.length;
  let a = Number.NaN;
  let v = Number.NaN;
  if (n > 10) {
    const mt = ts.reduce((x, y) => x + y, 0) / n;
    v = vs.reduce((x, y) => x + y, 0) / n;
    let sxy = 0;
    let sxx = 0;
    for (let i = 0; i < n; i += 1) { sxy += (ts[i] - mt) * (vs[i] - v); sxx += (ts[i] - mt) ** 2; }
    a = sxy / sxx;
  }
  return { fell, a, v, last, theta };
}

for (const stance of STANCES) {
  let start = 10 / DEG;
  for (const target of SPEEDS) {
    const read = ride(stance, target, start);
    emit({ kind: 'ride', stance, target, th0: r(start * DEG, 4), th: r(read.theta * DEG, 4), fell: r(read.fell, 3), a: r(read.a, 4), v: r(read.v, 4), vEnd: r(read.last, 4) });
    if (read.fell === null) start = read.theta;
  }
}
emit({ kind: 'done' });
