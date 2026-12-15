/**
 * Round B, the deep turn: the balance's own aim at full stick on Vicente's address, read only (no ride).
 *
 * For Compress (0.30 m), each speed and each rail of the picture: the design the balance schedules (`scheduledDesign`, the
 * address's weights with `fastRail=on`, the rows `G12b`) and its steady turn for the 50 deg the full stick asks, in the
 * 'tan' space as `PredictiveController.tick` solves it (3.8d's `steady-metres.ts`, with this address's weights):
 * - the board's roll, the yaw rate, the ankle's rest and the ankle torque k (θ − φ − δ) the aim holds (the rider's push);
 * - the load of that turn, m g / cos(atan(v r / g)), and the lever the aim asks of the hull = the torque / the load;
 * - the picture's own board: the water's roll moment per rad of roll about the board's centre (`heelRoll`), and the
 *   picture's righting at the aim's roll if it grew with the roll all the way (heelRoll × roll).
 * The game's schedule holds the picture's rail at 12 deg (`SCHEDULE_RAIL_CAP`); the other rails are the picture the
 * board's own rail would give.
 *
 *   ./node_modules/.bin/rolldown docs/research/stability/deep-turn/aim.ts -o <scratch>/aim.mjs --format esm --platform node
 *   node <scratch>/aim.mjs
 */
import { DEFAULT_WEIGHTS, plantAt, railTableFor, scheduledDesign, steadyTurn, type DesignWeights } from '../../../../src/physics/predictiveBalance';

const DEG = 180 / Math.PI;
const G = 9.81;
const MASS = 73;
// The address's weights, as the run's `weights` row prints them (fastRail=on: railRows G12b).
const weights = { ...DEFAULT_WEIGHTS, heaveSense: false, stanceDeep: true, riderBody: 'two', plantFloor: 6, railRows: 'G12b' } as DesignWeights;
const bank = (50 * Math.PI) / 180;
const depth = 0.3;
for (const v of [9, 9.5, 10, 10.5, 10.7, 11, 11.5]) {
  for (const railDeg of [12, 20, 30, 40]) {
    const rail = railDeg / DEG;
    const d = scheduledDesign(v, depth, rail, weights);
    const t = steadyTurn(d.phi, d.gamma, Math.tan(bank), 0);
    const f = bank / Math.tan(bank);
    const x = t.x.map((q, i) => (i === 0 || i === 2 || i === 8 ? q * f : q));
    const torque = 800 * (x[2] - x[0] - x[8]);
    const own = Math.atan((v * x[4]) / G);
    const load = (MASS * G) / Math.cos(own);
    const { y } = plantAt(v, depth, { rail, body: true, plantFloor: 6, stanceDeep: true, railTable: railTableFor(weights) });
    console.log(JSON.stringify({
      v, rail: railDeg, roll: +(x[0] * DEG).toFixed(1), yawRate: +(x[4] * DEG).toFixed(1), slip: +(x[5] * DEG).toFixed(2), rest: +x[8].toFixed(4),
      torque: +torque.toFixed(1), turnLean: +(own * DEG).toFixed(1), leanPastTurn: +((x[2] - own) * DEG).toFixed(1), loadBw: +(load / (MASS * G)).toFixed(3),
      lever: +(torque / load).toFixed(4), heelRoll: +y.heelRoll.toFixed(1), heelRollTimesRoll: +(y.heelRoll * x[0]).toFixed(1), height: +y.height.toFixed(3),
      kRoll: +d.k[0][0].toFixed(4), kRollRate: +d.k[0][1].toFixed(4), kBank: +d.k[0][2].toFixed(4), kBankRate: +d.k[0][3].toFixed(4), kYaw: +d.k[0][4].toFixed(4), kSlip: +d.k[0][5].toFixed(4),
    }));
  }
}
