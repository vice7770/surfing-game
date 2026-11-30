/**
 * 3.6z Part A2's substep probe (README Part A2): `scripts/stability-ride.ts` run unchanged, with a read-only wrapper on
 * `AttachedRider.finish` (the substep that ends with `endStep`'s four tests) that keeps the last 60 substeps' posture
 * error, limit, flight time, capture margin, body position and posture target, and prints them as `sub` rows when the
 * rider separates. Reads only; writes nothing the game reads.
 */
import { appendFileSync } from 'node:fs';
import { AttachedRider } from '../../../../src/physics/AttachedRider';

type Any = Record<string, any>;
const ring: Record<string, unknown>[] = [];
const proto = AttachedRider.prototype as unknown as Any;
const finish = proto.finish;
const OUT = process.env.SUBOUT ?? '/dev/stdout';
proto.finish = function (this: Any, h: number, board: Any) {
  const was = this.attached;
  const r = finish.call(this, h, board);
  if (was) {
    const t = this.target, p = this.position;
    ring.push({ pe: +this.postureError.toFixed(5), lim: this.limit, ft: +this.flightTime.toFixed(4), mg: +(this.human?.state?.margin ?? NaN).toFixed(4),
      fz: this.human?.frozen ? 1 : 0, px: +p.x.toFixed(4), py: +p.y.toFixed(4), pz: +p.z.toFixed(4), tx: +t.x.toFixed(4), ty: +t.y.toFixed(4), tz: +t.z.toFixed(4),
      res: +this.balanceReserve.toFixed(5), lr: +this.leg.rest.toFixed(4), le: +this.leg.extension.toFixed(4), inC: this.inContact ? 1 : 0, snap: +(this.snapping ?? 0).toFixed(3), h,
      bx: +(board as Any).position.x.toFixed(4), by: +(board as Any).position.y.toFixed(4), bz: +(board as Any).position.z.toFixed(4),
      bux: +(board as Any).orientation.x.toFixed(4), buy: +(board as Any).orientation.y.toFixed(4), buz: +(board as Any).orientation.z.toFixed(4), buw: +(board as Any).orientation.w.toFixed(4),
      phase: this.phase, upright: this.upright ? 1 : 0, free: this.freeBody ? 1 : 0, bank: +this.bank.angle.toFixed(4) });
    if (ring.length > 60) ring.shift();
    if (!this.attached) {
      for (const [i, row] of ring.entries()) appendFileSync(OUT, JSON.stringify({ kind: 'sub', i: i - ring.length + 1, test: this.fallTest, ...row }) + '\n');
      ring.length = 0;
    }
  }
  return r;
};
