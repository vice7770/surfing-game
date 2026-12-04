// 3.9d question 1: how fast his weight moves along the board (REGISTRATION.md §2). A plain script (bundled with rolldown, run
// with node), counted by the run queue like a game process. SLOPE=<rise over run> tilts the water (down toward +z).
//
// The game's own rider (`AttachedRider`, his address with the braced legs) standing on flat water (`PlaneWater`), started at
// V0 m/s and coasting, straight (no stick); Compress (or tall / Crouch: STANCE) from 0.2 s; at T_STEP s an input steps and is
// held to the end (T_END). One row per frame: the speed, the place (`Cz`, the body's centre of mass along the board, 0 at
// mid-length), the feet's centre of pressure (`Nz`), the stance point (`Sz`), the pitch ankle's torque, rest, reference,
// stiffness and the leg's load and length, the hip in pitch (angle, rate, torque), the board's pitch.
//
// Inputs (ARMS, ';'-separated `label=spec`, spec a ','-list of key:value):
//   fwd:<cm>         the stance forward (`stanceFwd`, 0 / 5 / 10 / 15)
//   cop:<m>          the feet's pressure target moved by m at T_STEP (`AttachedRider.copShift`)
//   pulse:<m>/<s>    and for its first s seconds moved by m more (the same channel)
//   hip:<N m>        a voluntary hip demand from T_STEP (`StandingBody.hipAsk`; + pushes the body back)
//   hipfor:<s>       the hip demand only for s seconds, then 0
//   rbb:<rad>/<s>    the ankle's command pushed back by rad for s seconds, then forward by rad for s seconds (`StandingBody.restAsk`)
//   rpush:<rad>/<s>  the ankle's command pushed back by rad for s seconds, one-sided (then 0)
//   trunk:mass       the trunk's fold moves the body's mass (`trunk: 'mass'`, step 3.5h)
//   hipbb:<N m>/<s>  a voluntary hip fold rest to rest: the demand for s seconds, then its opposite for s seconds, then 0
//   damp:<x> lean:<x> rate:<x> hipT:<x>   the lab's scales on the pitch loop's terms (`PITCH_LAB`), from the start, or
//                    from T_STEP on with scaleAt:step
//   stance:none|compress|crouch
//   V0=<m/s> T_STEP=<s> T_END=<s> OUT=<rows>
import { appendFileSync, writeFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { AttachedRider, type AttachedRiderOptions, type StanceFwd } from '../../../../../src/physics/AttachedRider';
import { BoardBody } from '../../../../../src/physics/BoardBody';
import { PlaneWater } from '../../../../../src/physics/PlaneWater';
import { PITCH_LAB } from '../../../../../src/physics/standingBody';

const STEP = 1 / 60;
const HIS: AttachedRiderOptions = { rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on', plantFloor: '6', flows: 'three', legTwist: 'braced' };
const env = process.env;
const V0S = (env.V0 ?? '8').split(',').map(Number);
const T_STEP = Number(env.T_STEP ?? 1.5);
const T_END = Number(env.T_END ?? 3.5);
// The water: a plane sloping down along +z by SLOPE (rise over run), so gravity drives the pair as a face does.
const SLOPE = Number(env.SLOPE ?? 0);
const OUT = env.OUT;
if (OUT) writeFileSync(OUT, '');
const emit = (o: unknown): void => {
  if (OUT) appendFileSync(OUT, `${JSON.stringify(o)}\n`);
  else process.stdout.write(`${JSON.stringify(o)}\n`);
};
const r = (x: number, d = 4): number | null => (Number.isFinite(x) ? Number(x.toFixed(d)) : null);
type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any

BoardBody.pitchLedger = true;
const HALF = new BoardBody().shape.length / 2;

function parse(spec: string): Record<string, string> {
  const o: Record<string, string> = {};
  for (const kv of spec.split(',').filter(Boolean)) {
    const [k, v] = kv.split(':');
    o[k] = v;
  }
  return o;
}

function run(label: string, spec: Record<string, string>, v0: number): void {
  const scales = (on: boolean): void => {
    PITCH_LAB.damping = on ? Number(spec.damp ?? 1) : 1;
    PITCH_LAB.leanGain = on ? Number(spec.lean ?? 1) : 1;
    PITCH_LAB.rateGain = on ? Number(spec.rate ?? 1) : 1;
    PITCH_LAB.hipTorque = on ? Number(spec.hipT ?? 1) : 1;
  };
  const late = spec.scaleAt === 'step';
  scales(!late);
  const fwd = spec.fwd && spec.fwd !== '0' ? { stanceFwd: spec.fwd as StanceFwd } : {};
  const stance = spec.stance ?? 'compress';
  const cop = Number(spec.cop ?? 0);
  const [pm, ps] = (spec.pulse ?? '0/0').split('/').map(Number);
  const hip = Number(spec.hip ?? 0);
  const hipFor = Number(spec.hipfor ?? Infinity);
  const [bbT, bbS] = (spec.hipbb ?? '0/0').split('/').map(Number);
  const [rbX, rbS] = (spec.rbb ?? '0/0').split('/').map(Number);
  const [rpX, rpS] = (spec.rpush ?? '0/0').split('/').map(Number);
  const board = new BoardBody();
  const tilt = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.atan(SLOPE));
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), tilt, new Vector3(0, -SLOPE * v0, v0).normalize().multiplyScalar(v0));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, ...fwd, ...(spec.trunk === 'mass' ? { trunk: 'mass' as const } : {}) });
  board.attach(rider);
  const water = new PlaneWater({ slopeZ: -SLOPE });
  for (let i = 0; i < 18; i += 1) board.step(STEP, water);
  const rd = rider as Any;
  const sb = rd.standingBody;
  for (let n = 0; n < Math.round(T_END / STEP); n += 1) {
    const t = n * STEP;
    const on = t >= 0.2 ? 1 : 0;
    Object.assign(rider, { steer: 0, compress: stance === 'compress' ? on : 0, crouch: stance === 'crouch' ? on : 0, snap: 0 });
    const since = t - T_STEP;
    if (late) scales(since >= 0);
    rd.copShift = since >= 0 ? cop + (since < ps ? pm : 0) : 0;
    sb.hipAsk = (since >= 0 && since < hipFor ? hip : 0) + (since >= 0 && since < bbS ? bbT : since >= bbS && since < 2 * bbS ? -bbT : 0);
    sb.restAsk = (since >= 0 && since < rbS ? -rbX : since >= rbS && since < 2 * rbS ? rbX : 0) + (since >= 0 && since < rpS ? -rpX : 0);
    board.step(STEP, water);
    if (!rider.attached) {
      emit({ kind: 'fell', arm: label, v0, t: r(t + STEP, 3) });
      break;
    }
    const c = (board as Any).pitchCentres;
    const v = board.velocity.length();
    emit({
      kind: 'f', arm: label, v0, t: r(t + STEP, 4), v: r(v, 3),
      Cz: r(c.body - HALF), Nz: r(c.feetAt - HALF), Sz: r(c.base - HALF), N: r(c.feet, 1), Lz: r(c.liftAt - HALF),
      tq: r(sb.torque, 2), rest: r(sb.rest, 5), ref: r(sb.reference, 5), ang: r(sb.pitch.angle, 5), k: r(sb.stiffness, 1),
      load: r(rd.legLoad, 1), L: r(rd.legLength, 4), hipA: r(sb.hip.angle, 4), hipR: r(sb.hip.rate, 4), hipT: r(sb.hip.torque, 2),
      cop: r(rd.copTarget.z, 4), zmin: r(rd.support.zMin - rd.base.z, 4), zmax: r(rd.support.zMax - rd.base.z, 4),
      pit: r((Math.asin(Math.max(-1, Math.min(1, new Vector3(0, 0, 1).applyQuaternion(board.orientation).y))) * 180) / Math.PI, 3),
    });
  }
}

const ARMS = (env.ARMS ?? 'base=').split(';').filter(Boolean).map((a) => {
  const i = a.indexOf('=');
  return [a.slice(0, i), parse(a.slice(i + 1))] as const;
});
for (const v0 of V0S) for (const [label, spec] of ARMS) run(label, spec, v0);
emit({ kind: 'done' });
