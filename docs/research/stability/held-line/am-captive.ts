// 3.9q phase 16 (REGISTRATION.md amendment X.3): the added-mass entry's split on flat still water, a captive board.
// The roll-plant lab (`docs/research/new-rider/roll-plant/plant.ts`, as phase 4 used it through 3.2m's settled probe):
// the board with the 73 kg rigid point rider, towed on flat water at a held speed, slip 0 and yaw rate 0, pitch and
// heave free. After SETTLE s level, its roll is ramped linearly to RAIL° over RAMP s with the matching roll rate (the
// board's orientation set at each substep's start and its roll rate set to the ramp's), then held for HOLD s.
// One JSON row per 1/60 s frame from the ramp's start: the lab's reads, the roll ledger's entries, and `am-tap.ts`'s
// split of the added-mass entry.
//
//   SPEEDS=8,9   RAILS=0,10,20,30,-20   SETTLE=2.5   RAMP=0.25   HOLD=2   OUT=<file>
//
// Reads src/ and the lab; changes nothing there.
import { appendFileSync } from 'node:fs';
import { BoardBody } from '../../../../src/physics/BoardBody';
import { DEG, Flat, Lab, STEP, euler, r } from '../../new-rider/roll-plant/plant';
import { amRow, installAmTap, setPreHook } from './am-tap';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Any = any;

const SPEEDS = (process.env.SPEEDS ?? '8,9').split(',').map(Number);
const RAILS = (process.env.RAILS ?? '0,10,20,30,-20').split(',').map(Number);
const SETTLE = Number(process.env.SETTLE ?? 2.5);
const RAMP = Number(process.env.RAMP ?? 0.25);
const HOLD = Number(process.env.HOLD ?? 2);

(BoardBody as Any).rollLedger = true;
installAmTap(BoardBody);

function emit(line: unknown): void {
  const out = process.env.OUT;
  if (out) appendFileSync(out, `${JSON.stringify(line)}\n`);
  else process.stdout.write(`${JSON.stringify(line)}\n`);
}

for (const v of SPEEDS) {
  for (const rail of RAILS) {
    const lab = new Lab(new Flat(), 'point');
    const b = lab.board as Any;
    lab.place(v);
    lab.hold = { speed: v, roll: 0, yawRate: 0, slip: 0 };
    for (let i = 0; i < Math.round(SETTLE / STEP); i += 1) lab.frame();
    // The ramp: t runs over the substeps from the ramp's start; the lab's own hold sets the roll at each substep's start
    // (and zeroes its rate), so the hold's roll is the ramp's at t, and the rate is put back here before the physics.
    const rate = RAMP > 0 ? rail / DEG / RAMP : 0;
    let t = 0;
    const labSub = b.substep;
    b.substep = (h: number, w: unknown) => {
      lab.hold.roll = (rail / DEG) * Math.min(1, RAMP > 0 ? t / RAMP : 1);
      labSub(h, w);
      t += h;
    };
    setPreHook(b, () => {
      if (t < RAMP && rate !== 0) {
        const R = b.rotation as number[];
        (b.angularVelocity as Any).x += rate * R[2];
        (b.angularVelocity as Any).y += rate * R[5];
        (b.angularVelocity as Any).z += rate * R[8];
      }
    });
    const frames = Math.round((RAMP + HOLD) / STEP);
    for (let i = 0; i < frames; i += 1) {
      lab.frame();
      const read = lab.read();
      const R = b.rotation as number[];
      const q = b.roll as Record<string, number>;
      const am = amRow(b, STEP);
      emit({
        kind: 'cap', v, rail, t: r(t, 5), roll: r(read.roll, 3), rollRate: r(read.rollRate * DEG, 2), pitch: r(read.pitch, 3),
        draft: r(read.draft, 4), speed: r(read.speed, 3), leftY: r(R[3], 5), heading: r(euler(b.orientation).heading * DEG, 3),
        // X.4b: the ledger is a mean moment already at the step's end (\`BoardBody.step\` scales it by 1/dt).
        qAm: r(q.addedMass), qP: r(q.pressure), qRad: r(q.radiation), qB: r(q.buoyancy),
        qFin: r(q.fins), qRail: r(q.rails), qTot: r(q.total), ...am,
      });
    }
    setPreHook(b, null);
  }
}
emit({ kind: 'done' });
