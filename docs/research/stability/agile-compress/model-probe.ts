/**
 * 3.8b's model probe (read-only): the balance's designs on today's picture and on the legs' twist (`twistLegs`), against
 * the true plant with today's twist and with 3.8a's `braced` twist. His weights (`riderBody: 'two'`, `plantFloor: 6`, the
 * tuck's row). For each speed, depth and rail:
 * - the closed loop's least damping and its frequency (`closedLoop`, the senses 0.1 s late): today (today's plant and
 *   design), `braced` (the braced plant, today's design) and the picture (the braced plant, the braced design);
 * - the steady turn the reference aims for a lean of LEAN degrees (the 'tan' turn `tick` solves, the twist asked 0): the
 *   board's yaw rate (deg/s), the slip (deg), the ankle's rest (deg) and the twist torque (N·m), on each design's model;
 * - the twist row of the LQR gain (N·m per unit state) on each design.
 * Bundle with rolldown and run under node; prints JSON lines.
 */
import { DEFAULT_WEIGHTS, PREDICT_DELAY, CONTROL_STEP, closedLoop, discretise, continuousPlant, leastDamping, legTwistAt, plantAt, scheduledDesign, steadyTurn, SCHEDULE_RAILS, type DesignWeights } from '../../../../src/physics/predictiveBalance';
import { eigenvalues } from '../../../../src/physics/rollModel';

const LEAN = Number(process.env.LEAN ?? 20);
const LAMBDA = Number(process.env.LAMBDA ?? 0);
const HIS: DesignWeights = { ...DEFAULT_WEIGHTS, riderBody: 'two', plantFloor: 6 };
const PIC: DesignWeights = { ...HIS, twistLegs: 'braced', ...(LAMBDA > 0 ? { twistLegDamp: LAMBDA } : {}) };
const deg = (r: number) => (r * 180) / Math.PI;
const steps = Math.round(PREDICT_DELAY / CONTROL_STEP);

function truePlant(speed: number, depth: number, rail: number, legs: boolean) {
  const lt = legTwistAt(depth, 'braced', LAMBDA);
  const { y, t } = plantAt(speed, depth, { rail, body: true, plantFloor: 6, stanceDeep: true, ...(legs ? { twistStiffness: lt.stiffness, twistDamping: lt.damping } : {}) });
  const { a, b } = continuousPlant(y, t);
  return discretise(a, b, CONTROL_STEP);
}

function aim(d: ReturnType<typeof scheduledDesign>, lean: number) {
  const bank = (lean * Math.PI) / 180;
  const t = steadyTurn(d.phi, d.gamma, Math.tan(bank), 0);
  const f = bank / Math.tan(bank);
  return { yawRate: deg(t.x[4]), slip: deg(t.x[5]), ankle: deg(t.u[0] * f), twistTorque: t.u[1], roll: deg(t.x[0] * f) };
}

for (const speed of [5.5, 6.5, 7.5, 8.5]) {
  for (const depth of [0, 0.195, 0.3, 0.45]) {
    for (const rail of [SCHEDULE_RAILS[0], SCHEDULE_RAILS[2], SCHEDULE_RAILS[3]]) {
      const dS = scheduledDesign(speed, depth, rail, HIS);
      const dB = scheduledDesign(speed, depth, rail, PIC);
      const tS = truePlant(speed, depth, rail, false);
      const tB = truePlant(speed, depth, rail, true);
      const ld = (p: { phi: number[][]; gamma: number[][] }, d: typeof dS) => {
        try { return leastDamping(eigenvalues(closedLoop(p.phi, p.gamma, steps, d), { maxIterations: 5000 })); } catch { return { damping: Number.NaN, frequency: Number.NaN, radius: Number.NaN }; }
      };
      const today = ld(tS, dS);
      const braced = ld(tB, dS);
      const picture = ld(tB, dB);
      const legs = legTwistAt(depth, 'braced', LAMBDA);
      console.log(JSON.stringify({
        speed, depth, rail: Math.round(deg(rail)), lean: LEAN, lambda: LAMBDA, legs,
        damping: { today: today.damping, braced: braced.damping, picture: picture.damping },
        hz: { today: today.frequency, braced: braced.frequency, picture: picture.frequency },
        aim: { today: aim(dS, LEAN), picture: aim(dB, LEAN) },
        coordinated: deg((9.81 * Math.tan((LEAN * Math.PI) / 180)) / speed),
        kTwist: { today: dS.k[1].slice(0, 10), picture: dB.k[1].slice(0, 10) },
        kAnkle: { today: dS.k[0].slice(0, 10), picture: dB.k[0].slice(0, 10) },
      }));
    }
  }
}
