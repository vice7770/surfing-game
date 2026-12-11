// 3.9q phase 22 (REGISTRATION.md amendment AE.5): the face picture's dose, without a sea. For his weights (the benches'
// `weights` row: riderBody two, plantFloor 6) against P1 and P2, at the schedule's knots: the plant's righting, grip and
// yaw moment per slip as the design reads them, and the steady turn each design asks for a lean of 10 deg (the
// reference `steadyTurn` makes, `PredictiveController.tick`'s call): its slip, its yaw rate, the board's roll, the body's
// bank and the ankle's rest. Read only; no game process. Prints one JSON line per knot.
//   rolldown face-dose.ts -o <scratch>/bin/face-dose.mjs --format esm --platform node && node <scratch>/bin/face-dose.mjs
import { DEFAULT_WEIGHTS, plantAt, scheduledDesign, steadyTurn, type DesignWeights } from '../../../../src/physics/predictiveBalance';
import { facePictureScales } from '../../../../src/physics/facePicture';

const DEG = Math.PI / 180;
const HIS: DesignWeights = { ...DEFAULT_WEIGHTS, riderBody: 'two', plantFloor: 6 };
const ARMS: [string, DesignWeights][] = [['A0', HIS], ['P1', { ...HIS, picture: 'faceRighting' }], ['P2', { ...HIS, picture: 'face' }]];
const r = (x: number, n = 3) => Math.round(x * 10 ** n) / 10 ** n;
for (const v of [8.5, 9, 10, 11, 12]) {
  for (const depth of [0, 0.3]) {
    for (const railDeg of [0, 10, 15]) {
      const rail = railDeg * DEG;
      const row: Record<string, unknown> = { v, depth, rail: railDeg };
      for (const [name, w] of ARMS) {
        const kind = w.picture === 'face' || w.picture === 'faceRighting' ? w.picture : undefined;
        const scales = kind ? facePictureScales(v, rail, kind) : undefined;
        const p = plantAt(v, depth, { rail, body: true, plantFloor: 6, ...(scales ? { scales } : {}) }).y;
        const d = scheduledDesign(v, depth, rail, w);
        const t = steadyTurn(d.phi, d.gamma, Math.tan(10 * DEG), 0);
        // States [phi, phidot, theta, thetadot, r, beta, theta_t, omega_u]: the board's roll, the body's bank, the yaw
        // rate and the slip; the ankle's rest is u[0]. Signs as the model's.
        row[name] = {
          heelRoll: r(p.heelRoll, 1), slipSide: r(p.slipSide, 1), slipYaw: r(p.slipYaw, 1), yawDamping: r(p.yawDamping, 1),
          k0: d.k[0].slice(0, 6).map((x) => r(x, 3)),
          turn: { roll: r(t.x[0] / DEG, 3), bank: r(t.x[2] / DEG, 3), yawRate: r(t.x[4] / DEG, 3), slip: r(t.x[5] / DEG, 3), rest: r(t.u[0] / DEG, 3) },
        };
      }
      process.stdout.write(`${JSON.stringify(row)}\n`);
    }
  }
}
