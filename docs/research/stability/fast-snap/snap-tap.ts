/**
 * **3.9r: the snap's tap** (REGISTRATION.md §4), shared by the round's three probes (`snap-probe.ts`: D1 on flat water and
 * D3 from a real catch; `snap-face.ts`: D2 on the face). READ ONLY: every wrapper calls the original with its own
 * arguments and then reads; nothing here writes into the game's state.
 *
 * `installSnapTap()` switches on the board's booking-only ledgers (`BoardBody.yawLedger`, `yawLedgerClosed`,
 * `pitchLedger`) and installs three read-only wrappers:
 *  - `BoardBody.step`: clears the step's fin sums;
 *  - `BoardBody.applyFoils`: after the original, each fin's attack and force recomputed exactly as the original computed
 *    them (the same state, a water sample of its own at the same point and sample time, the game's own `finForce`, times
 *    the `fins` knob): per fin and step, the time, the immersed time, the immersion-weighted attack, the time past
 *    FIN_STALL (immersed, |attack| > 18 deg), the force's impulse (world x, z), its angular impulse about the world's up
 *    through the board's centre of mass, and its impulse along the fin's own normal;
 *  - `AttachedRider.finish` (once a substep, after the board has moved): the twist's reaction on the board about the
 *    world's up as an angular impulse (`twistBody.torque` x `up.y` x h), and the substeps counted.
 *
 * `snapRow(session, water)` is one row for the step just run (every key is the step's end unless noted `mean`):
 *  - the board: `hdg` the heading (deg, atan2 of the nose's x and z: + is a turn to the board's left, the steer's + side),
 *    `pit` the nose's pitch (deg, up +), `roll` and `rail` (deg, `prepareBank`'s definitions: the roll about the heading
 *    from the world's level and less the water's tilt), `xc` and `v` the centre of mass and its velocity, `om` the spin
 *    (world, rad/s), `fl` the water's flow at the board's centre and `sl` the surface's slope there, `vW`, `vG` the speed
 *    through the water and over the ground (level, m/s), `crs` the course through the water (deg, the heading's
 *    convention) and `slip` = heading less course (deg, wrapped: + the nose turned further left than the path);
 *  - the fins (left, right, centre): `fi` immersed share (mean), `fa` attack (deg, immersion-weighted mean, `finForce`'s
 *    sign), `fs` seconds past the stall in the step, `fF` the mean force (world x, z, N), `fY` the mean yaw moment about the
 *    board's centre of mass (N m), `fN` the mean force along the fin's normal (N);
 *  - `Y` the closed yaw ledger's mean moments about the board's centre of mass (N m, + turning the nose to the board's
 *    left; `rid` the rider's residual, `tot` the board's own I dw/dt), and `F` the mean water forces by part (world N);
 *  - the rider: `xr`, `vr` its centre of mass and velocity (world), `bank` (deg), `ask`, `cap`, `want` the lean asked, its
 *    cap and the stick's own want (deg), `twAsk` the twist asked (deg), `twA`, `twR` the twist's angle and rate (deg,
 *    deg/s), `twU` the upper body's own turn rate (deg/s), `twAct` the active torque (N m), `twT` the twist's whole
 *    torque on the board along the leg line (N m, the last substep), `twJ` its mean about the world's up (N m), `twCmd`
 *    the balance's command (N m), `twI` the upper body's yaw inertia and `yI` the share the board carries rigidly
 *    (`yawInertia`, kg m2), `uy` the leg line's vertical part;
 *  - the weight: `copT` the pressure's target along the board (m from the stance's middle), `cop` the centre of pressure
 *    (board x, z, m), `fs0` the front foot's share, `ld` the load (body weights), `Fc` the mean contact force on the
 *    rider (world N), `Ch` the centre of mass along the board (m from mid-length), `ft` the feet (rear, front, board z,
 *    m), `pc` the pitch ledger's centres (`N`, `Nz` the feet's load and its centre from the tail, `Lz` the lift's, `Sz` the
 *    stance point, `wA`, `wF` the wetted span's ends, `Lw` its length), `bp`, `hp` the pitch ankle's and hip's angles (deg);
 *  - the legs: `dep` the depth held (m), `lr`, `le`, `lf` the rest, the extension and the force, `lL` the load (N);
 *  - the balance: `res` the reserve, `lim` its limit's name with `mg`, `gp`, `kn`, `ps`, `fl2`; `aRest` the ankle's rest
 *    (rad), `sw` the hip's swing (rad), `rfY`, `pdY` the aim's and the prediction's yaw rate (deg/s, the rider's sign);
 *  - `in` the inputs as the rider holds them (`st` steer, `sn` Snap, `cp` Compress, `cr` crouch, `tr` trim), `at` attached,
 *    `ph` the phase.
 * `snapMeta(session)`: the masses, the board's length and inertia about the world's up now, the fins' places.
 */
import { Quaternion, Vector3 } from 'three';
import { AttachedRider } from '../../../../src/physics/AttachedRider';
import { BoardBody } from '../../../../src/physics/BoardBody';
import { FIN_STALL, createFinForce, finForce } from '../../../../src/physics/finForces';
import type { RideSession } from '../../../../src/physics/RideSession';
import { createWaterSample, type SurfWater } from '../../../../src/physics/SurfWater';
import { WOBBLE } from '../../../../src/physics/wobbleKnobs';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const DEG = 180 / Math.PI;
const FIN_ORDER: Record<string, number> = { left: 0, right: 1, centre: 2 };
/** Per board and fin, the step's sums: h, h imm, h imm attack, h past stall, h Fx, h Fz, h yaw, h Fn. */
const N_FIN = 8;
const finAcc = new WeakMap<object, Float64Array>();
/** Per rider, the step's sums: the twist's angular impulse about the world's up on the board, the time, the substeps. */
const twistAcc = new WeakMap<object, { j: number; h: number; n: number }>();
let installed = false;

export function installSnapTap(): void {
  if (installed) return;
  installed = true;
  (BoardBody as Any).yawLedger = true;
  (BoardBody as Any).yawLedgerClosed = true;
  (BoardBody as Any).pitchLedger = true;
  const BB = BoardBody.prototype as Any;
  const step = BB.step;
  BB.step = function (this: Any, ...a: unknown[]) {
    let acc = finAcc.get(this);
    if (!acc) { acc = new Float64Array(3 * N_FIN); finAcc.set(this, acc); }
    acc.fill(0);
    if (this.rider) twistAcc.set(this.rider, { j: 0, h: 0, n: 0 });
    return step.apply(this, a);
  };
  const applyFoils = BB.applyFoils;
  const sample = createWaterSample();
  const out = createFinForce();
  const qInv = new Quaternion();
  const root = new Vector3();
  const down = new Vector3();
  const rel = new Vector3();
  const force = new Vector3();
  const normal = new Vector3();
  BB.applyFoils = function (this: Any, h: number, water: SurfWater, system: Float64Array) {
    const result = applyFoils.call(this, h, water, system);
    const acc = finAcc.get(this);
    if (!acc) return result;
    const { velocity: v, angularVelocity: w, centerOfMass: c, orientation: q } = this;
    qInv.copy(q).invert();
    for (const foil of this.foils as Any[]) {
      if (foil.kind !== 'fin' || !foil.fin) continue;
      const k = FIN_ORDER[foil.fin.name];
      if (k === undefined) continue;
      root.set(foil.local.x, foil.local.y, foil.local.z).applyQuaternion(q).add(c);
      down.set(0, -1, 0).applyQuaternion(q);
      const tipX = root.x + down.x * foil.height, tipY = root.y + down.y * foil.height, tipZ = root.z + down.z * foil.height;
      const s = water.sampleAt((root.x + tipX) / 2, (root.y + tipY) / 2, (root.z + tipZ) / 2, sample);
      let immersed = 0;
      if (s.wet && !s.outsideDomain) {
        const low = Math.min(root.y, tipY);
        const span = Math.abs(root.y - tipY);
        immersed = span > 1e-9 ? Math.min(1, Math.max(0, (s.surfaceY - low) / span)) : s.surfaceY > low ? 1 : 0;
      }
      const o = k * N_FIN;
      acc[o] += h;
      if (!(immersed > 0)) continue;
      const lowIsTip = tipY < root.y;
      const share = immersed / 2;
      const px = lowIsTip ? tipX + (root.x - tipX) * share : root.x + (tipX - root.x) * share;
      const py = lowIsTip ? tipY + (root.y - tipY) * share : root.y + (tipY - root.y) * share;
      const pz = lowIsTip ? tipZ + (root.z - tipZ) * share : root.z + (tipZ - root.z) * share;
      const rx = px - c.x, ry = py - c.y, rz = pz - c.z;
      rel.set(v.x + w.y * rz - w.z * ry - s.flowX, v.y + w.z * rx - w.x * rz - s.flowY, v.z + w.x * ry - w.y * rx - s.flowZ).applyQuaternion(qInv);
      const f = finForce(foil.fin, { x: rel.x, y: rel.y, z: rel.z }, immersed, out);
      const knob = WOBBLE.fins;
      force.set(f.force.x * knob, f.force.y * knob, f.force.z * knob).applyQuaternion(q);
      normal.set(f.normal.x, f.normal.y, f.normal.z).applyQuaternion(q);
      acc[o + 1] += h * immersed;
      acc[o + 2] += h * immersed * f.attack;
      if (Math.abs(f.attack) > FIN_STALL) acc[o + 3] += h;
      acc[o + 4] += h * force.x;
      acc[o + 5] += h * force.z;
      acc[o + 6] += h * (rz * force.x - rx * force.z);
      acc[o + 7] += h * (force.x * normal.x + force.y * normal.y + force.z * normal.z);
    }
    return result;
  };
  const AR = AttachedRider.prototype as Any;
  const finish = AR.finish;
  AR.finish = function (this: Any, h: number, board: Any): unknown {
    const result = finish.call(this, h, board);
    const tb = this.twistBody;
    const m = twistAcc.get(this);
    if (m && tb && tb.coupled && tb.inertia > 0) {
      m.j += tb.torque * this.up.y * h;
      m.h += h;
      m.n += 1;
    }
    return result;
  };
}

const k = (x: number | undefined | null, n = 3): number | null => (typeof x === 'number' && Number.isFinite(x) ? Number(x.toFixed(n)) : null);
const v3 = (v: { x: number; y: number; z: number }, n = 3): (number | null)[] => [k(v.x, n), k(v.y, n), k(v.z, n)];
const wrapDeg = (a: number): number => ((((a + 180) % 360) + 360) % 360) - 180;
const tSample = createWaterSample();
const ta = new Vector3();
const tb2 = new Vector3();
const tc = new Vector3();

export function snapMeta(session: RideSession): Record<string, unknown> {
  const board = session.board as Any;
  const rd = session.rider as Any;
  const fins: Record<string, unknown>[] = [];
  for (const foil of board.foils as Any[]) {
    if (foil.kind !== 'fin' || !foil.fin) continue;
    fins.push({ name: foil.fin.name, x: k(foil.local.x, 4), y: k(foil.local.y, 4), z: k(foil.local.z, 4), h: k(foil.height, 4), toe: k((foil.fin.toe ?? 0) * DEG, 3), side: foil.fin.side });
  }
  return { mb: board.mass, mr: rd.mass, L: board.shape.length, scz: board.shape.centerOfMass.z, fins, stall: FIN_STALL * DEG, feet: rd.feet ? [k(rd.feet.rear, 4), k(rd.feet.front, 4)] : null };
}

export function snapRow(session: RideSession, water: SurfWater): Record<string, unknown> {
  const board = session.board as Any;
  const rd = session.rider as Any;
  const q = board.orientation as Quaternion;
  const fwd = ta.set(0, 0, 1).applyQuaternion(q);
  const hdg = Math.atan2(fwd.x, fwd.z) * DEG;
  const pit = Math.asin(Math.max(-1, Math.min(1, fwd.y))) * DEG;
  const p = board.position as Vector3;
  const v = board.velocity as Vector3;
  const under = water.sampleAt(p.x, p.y, p.z, tSample);
  const fx = under.outsideDomain ? 0 : under.flowX, fy = under.outsideDomain ? 0 : under.flowY, fz = under.outsideDomain ? 0 : under.flowZ;
  const ux = v.x - fx, uz = v.z - fz;
  const crs = Math.atan2(ux, uz) * DEG;
  const row: Record<string, unknown> = {
    hdg: k(hdg, 3), pit: k(pit, 3), xc: v3(board.centerOfMass, 4), v: v3(v, 4), om: v3(board.angularVelocity, 5),
    fl: [k(fx), k(fy), k(fz)], sl: [k(under.slopeX, 5), k(under.slopeZ, 5)], vW: k(Math.hypot(ux, uz), 4), vG: k(Math.hypot(v.x, v.z), 4),
    crs: k(crs, 3), slip: k(wrapDeg(hdg - crs), 3), at: rd.attached ? 1 : 0, ph: session.phase,
  };
  const acc = finAcc.get(board);
  if (acc) {
    const each = (f: (o: number) => number | null): (number | null)[] => [0, 1, 2].map((i) => f(i * N_FIN));
    row.fi = each((o) => (acc[o] > 0 ? k(acc[o + 1] / acc[o], 3) : null));
    row.fa = each((o) => (acc[o + 1] > 0 ? k((acc[o + 2] / acc[o + 1]) * DEG, 3) : null));
    row.fs = each((o) => k(acc[o + 3], 5));
    row.fF = each((o) => (acc[o] > 0 ? k(acc[o + 4] / acc[o], 2) : null)).concat(each((o) => (acc[o] > 0 ? k(acc[o + 5] / acc[o], 2) : null)));
    row.fY = each((o) => (acc[o] > 0 ? k(acc[o + 6] / acc[o], 3) : null));
    row.fN = each((o) => (acc[o] > 0 ? k(acc[o + 7] / acc[o], 2) : null));
  }
  const y = board.yaw;
  row.Y = {
    P: k(y.pressure, 3), B: k(y.buoyancy, 3), fr: k(y.friction, 3), fin: k(y.fins, 3), rl: k(y.rails, 3), am: k(y.addedMass, 3), rad: k(y.radiation, 3),
    fro: k(y.froth, 3), suc: k(y.suction, 3), bed: k(y.bed, 3), gy: k(y.gyro, 4), rid: k(y.rider, 3), tot: k(y.total, 4), dup: k(y.duplicate, 3),
  };
  const F = board.forces;
  row.F = { P: v3(F.pressure, 1), B: v3(F.buoyancy, 1), fr: v3(F.friction, 1), fin: v3(F.fins, 1), rl: v3(F.rails, 1), am: v3(F.addedMass, 1), rad: v3(F.radiation, 1), fro: v3(F.froth, 1), suc: v3(F.suction, 1), bed: v3(F.bed, 1) };
  if (rd.attached && session.phase === 'standing') {
    const side = tb2.set(1, 0, 0).applyQuaternion(rd.heading);
    const up = tc.set(0, 1, 0).applyQuaternion(q);
    const roll = Math.atan2(up.dot(side), up.y);
    const wu = rd.waterUp as Vector3;
    const rail = roll - Math.atan2(wu.dot(side), wu.y);
    const t = rd.twistBody;
    const m = twistAcc.get(rd);
    const lim = rd.balanceLimits;
    const pr = rd.predictor;
    const ref = pr?.reference?.x ?? [];
    const xh = pr?.predicted ?? [];
    const c = board.pitchCentres;
    const sb = rd.standingBody;
    Object.assign(row, {
      roll: k(roll * DEG), rail: k(rail * DEG), xr: v3(rd.position, 4), vr: v3(rd.velocity, 4),
      bank: k(rd.bank.angle * DEG), ask: k(rd.leanAsked * DEG), cap: k(rd.leanProbe.cap * DEG), want: k(rd.leanProbe.want * DEG),
      twAsk: k(rd.twistAsked * DEG), twA: k(t.angle * DEG), twR: k(t.rate * DEG, 2), twU: k(t.upper * DEG, 2), twAct: k(t.active, 3), twT: k(t.torque, 3),
      twJ: m && m.h > 0 ? k(m.j / m.h, 3) : null, twCmd: k(rd.heldTwist, 3), twI: k(t.inertia, 4), yI: k(rd.yawInertia, 4), uy: k(rd.up.y, 5),
      copT: k(rd.copTarget.z, 4), cop: [k(rd.contact.centreOfPressure.x, 4), k(rd.contact.centreOfPressure.z, 4)], fs0: k(rd.contact.frontShare, 3), ld: k(rd.contact.load, 3),
      Fc: v3(rd.contact.force, 1), Ch: k(board.alongOf(rd.position), 4),
      pc: c ? { N: k(c.feet, 1), Nz: k(c.feetAt, 4), Lz: k(c.liftAt, 4), L: k(c.lift, 1), Sz: k(c.base, 4), wA: k(c.wetAft, 4), wF: k(c.wetFore, 4), Lw: k(c.wetLength, 4) } : null,
      bp: sb ? k(sb.pitch.angle * DEG) : null, hp: sb ? k(sb.hip.angle * DEG) : null,
      dep: k(Math.max(0, rd.heldDepth ?? 0), 4), lr: k(rd.leg.rest, 4), le: k(rd.leg.extension, 4), lf: k(rd.leg.force, 1), lL: k(rd.legLoad, 1),
      res: k(rd.balanceReserve, 4), lim: lim.limit, mg: k(lim.margin, 4), gp: k(lim.grip, 4), kn: k(lim.knee, 4), ps: k(lim.posture ?? NaN, 4), fl2: k(lim.flight ?? NaN, 4),
      aRest: k(rd.ankleRest, 5), sw: k(rd.swing.angle, 4), rfY: k(-(ref[4] ?? NaN) * DEG), pdY: k(-(xh[4] ?? NaN) * DEG),
      in: { st: k(rd.steer, 4), sn: k(rd.snap, 3), cp: k(rd.compress, 3), cr: k(rd.crouch, 3), tr: k(rd.trim, 3) },
    });
  }
  return row;
}
