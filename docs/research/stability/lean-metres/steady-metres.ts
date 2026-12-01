/**
 * 3.8d: the balance's steady turn per stance, read-only. For each depth knot, speed and rail, the design's steady turn
 * at the lean asked (the 'tan' space, as `PredictiveController.tick` solves it): the board's roll, the body's bank, the
 * yaw rate, the ankle's lagged rest, the ankle torque k (θ − φ − δ) the reference holds, and the lean inside the felt
 * vertical e = θ − atan(v r / g). Prints one JSON line per case.
 *
 *   ./node_modules/.bin/rolldown docs/research/stability/lean-metres/steady-metres.ts -o <scratch>/steady.mjs --format esm --platform node
 *   node <scratch>/steady.mjs
 */
import { DEFAULT_WEIGHTS, scheduledDesign, steadyTurn } from '../../../../src/physics/predictiveBalance';

const DEG = 180 / Math.PI;
const weights = { ...DEFAULT_WEIGHTS, plantFloor: 6 };
const bank = (50 * Math.PI) / 180;
for (const v of [8, 9.5, 10.5]) {
  for (const rail of [0.15, 0.35]) {
    for (const depth of [0, 0.195, 0.3, 0.45]) {
      const d = scheduledDesign(v, depth, rail, weights);
      const t = steadyTurn(d.phi, d.gamma, Math.tan(bank), 0);
      const f = bank / Math.tan(bank);
      const x = t.x.map((q, i) => (i === 0 || i === 2 || i === 8 ? q * f : q));
      const torque = 800 * (x[2] - x[0] - x[8]);
      const e = x[2] - Math.atan((v * x[4]) / 9.81);
      // Per unit of the linear lean (the reference is linear in tan(bank)): its parts.
      const u = steadyTurn(d.phi, d.gamma, 1, 0);
      console.log(JSON.stringify({ v, rail, depth, roll: +(x[0] * DEG).toFixed(2), bank: +(x[2] * DEG).toFixed(2), yawRate: +(x[4] * DEG).toFixed(2), slip: +(x[5] * DEG).toFixed(2), rest: +(x[8] * DEG).toFixed(2), uRest: +(t.u[0] * f * DEG).toFixed(2), torque: +torque.toFixed(1), eDeg: +(e * DEG).toFixed(2), unit: { roll: +u.x[0].toFixed(4), yaw: +u.x[4].toFixed(4), rest: +u.x[8].toFixed(4), torque: +(800 * (1 - u.x[0] - u.x[8])).toFixed(1) } }));
    }
  }
}

// The moment ratio per speed and rail (the 'moment' arm's k), on the controller's own blend.
import { PredictiveController } from '../../../../src/physics/predictiveBalance';
const pc = new PredictiveController(weights);
for (const rail of [0.1, 0.25, 0.4]) {
  const row: string[] = [];
  for (const v of [4, 5, 6, 7, 8, 9, 10, 11, 12]) row.push(`${v}: ${pc.momentRatio(v, 0.3, rail).toFixed(3)} / ${pc.momentRatio(v, 0.45, rail).toFixed(3)}`);
  console.log(`k (Compress / tuck), rail ${rail}: ${row.join('; ')}`);
}
