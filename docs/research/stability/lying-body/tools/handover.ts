/** **The hand-overs, substep by substep** (flat water): the board's and the body's velocity and the loads as lying becomes pushing, landing and standing. READ ONLY. */
import '../../../../../scripts/stability-location';
import { readAddress } from '../../../../../scripts/stability-address';
import { surfZoneConfigFor } from '../../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../../src/game/SurfConditions';
import { AttachedRider } from '../../../../../src/physics/AttachedRider';
import { PlaneWater } from '../../../../../src/physics/PlaneWater';
import { RideSession } from '../../../../../src/physics/RideSession';
import { RIDER_KEYS } from './rider-keys';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const search = readAddress(process.env.ADDRESS!, '');
(globalThis as { location?: { search: string } }).location = { search };
const config = surfZoneConfigFor(physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), 1, true) as unknown as Record<string, unknown>;
const opts: Record<string, unknown> = {};
for (const key of RIDER_KEYS) if (config[key] !== undefined) opts[key] = config[key];
const slope = Number(process.env.SLOPE ?? 0);
const water = new PlaneWater({ slopeZ: -Math.tan((slope * Math.PI) / 180) });
const session = new RideSession(opts as ConstructorParameters<typeof RideSession>[0]);
session.place({ x: 0, z: 0, heading: 0, speed: Number(process.env.SPEED ?? 0), phase: 'prone' }, water);
const popAt = Number(process.env.POP ?? 7.257);
let last = '', since = 99, sub = 0, t = 0;
const proto = AttachedRider.prototype as Any;
const finish = proto.finish;
const v = (a: Any, d = 3): string => `${a.x.toFixed(d)},${a.y.toFixed(d)},${a.z.toFixed(d)}`;
proto.finish = function (this: Any, h: number, board: Any) {
  const was = { v: this.boardVelocity.clone(), w: this.boardSpin.clone(), r: this.velocity.clone() };
  finish.call(this, h, board);
  sub += 1;
  if (this.phase !== last) { since = 0; console.log(`--- ${last} > ${this.phase} at ${t.toFixed(3)}`); last = this.phase; }
  since += 1;
  if (since <= Number(process.env.ROWS ?? 6)) {
    const dv = board.velocity.clone().sub(was.v), dw = board.angularVelocity.clone().sub(was.w), dr = this.velocity.clone().sub(was.r);
    console.log(`${since} h${(h * 1000).toFixed(2)}ms board dv ${v(dv)} dw(deg/s) ${v(dw.multiplyScalar(57.3), 1)} | body dv ${v(dr)} | ok ${this.feasible} lim ${this.limit} contact/W ${v(this.impulse.clone().divideScalar(h * this.mass * 9.81), 2)} | ankle ${this.ankleTorque.toFixed(0)} pitch ${this.standingBody.torque.toFixed(0)} swing ${this.swingTorque.toFixed(0)} hip ${this.standingBody.hip.torque.toFixed(0)} twist ${(this.twistBody.torque ?? 0).toFixed(1)} leg ${(this.leg.force / 716).toFixed(2)} | roll ${(Math.asin(2 * (board.orientation.x * board.orientation.y + board.orientation.w * board.orientation.z)) * 57.3).toFixed(1)} bank ${(this.bank.angle * 57.3).toFixed(1)}`);
  }
};
for (let n = 0; n < 60 * 14 && session.rider.attached; n += 1) {
  t = n / 60;
  const lying = session.phase === 'prone';
  session.step(1 / 60, water, { paddle: lying && t < popAt, sprint: lying && t > 4 && t < popAt, popUp: t >= popAt && t < popAt + 1 / 60, steer: 0 });
}
