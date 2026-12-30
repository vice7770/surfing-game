/**
 * The balance's picture against the ride, tick by tick (with the ankle's rest and the twist's push as the body had them, not as the balance believed them): for each stored tick (`ride.ts`'s rows) the state it had, what the picture with the law says the next one is, and what it was.
 * Env: RUNS (files without their ending, by comma), OUT (.f32). A row: ride, tick, t, the ten states now, the two commands, speed, depth, rail read, tilt, load, press; the picture's word without the law and with it; the ten states of the next tick.
 */
import { closeSync, openSync, readFileSync, writeSync } from 'node:fs';
import { railPull } from '../../../../../src/physics/predictiveBalance';
import { LAW_STATES, LAW_WEIGHTS, waterLawAt, waterMiss } from '../../../../../src/physics/waterLaw';
import { PlannedWaterBalance, facePush } from '../../../../../src/physics/waterPicture';
import '../../../../../scripts/stability-location';
import { configOf } from '../../../../../scripts/timing-ride';
import { RideSession } from '../../../../../src/physics/RideSession';
import type { Any } from './sea';

const RAD = Math.PI / 180, runs = process.env.RUNS!.split(','), file = openSync(process.env.OUT!, 'w');
// The weights of the balance that rode: from a surfer made with the sea's own address.
const options: Any = {}, config = configOf(JSON.parse(readFileSync(`${runs[0]}.jsonl`, 'utf8').split('\n')[0]).address, 'big', 1) as Any;
for (const [, k] of readFileSync('scripts/stability-ride.ts', 'utf8').split('const RIDER_KEYS = [')[1].split('] as const')[0].replace(/\/\/.*$/gm, '').matchAll(/'(\w+)'/g)) if (config[k] !== undefined) options[k] = config[k];
const weights = (new RideSession(options).rider as Any).waterBalance.water.weights;
// TOP: the speed from which the picture stays as it is (`WaterBalance.aimTop`; the turning rule sets 10.5 m/s in a turn).
const TOP = Number(process.env.TOP ?? 'Infinity');
const wb = new PlannedWaterBalance(weights) as Any, none = new Float64Array(10), full = new Float64Array(10), law = new Float64Array(LAW_WEIGHTS), miss = new Float64Array(4);
let id = 0, bad = 0, n = 0;
for (const run of runs) {
  const lines = readFileSync(`${run}.jsonl`, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any), names = lines[0].columns as string[], W = names.length, I = Object.fromEntries(names.map((c, i) => [c, i])) as Record<string, number>;
  const bytes = readFileSync(`${run}.f32`), all = new Float32Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / 4);
  for (const l of lines) {
    if (l.kind !== 'ride') continue;
    id += 1;
    const at = (k: number, c: string): number => all[(l.at + k) * W + I[c]];
    const state = (k: number): number[] => {
      const s = [0, 1, 2, 3, 4, 5, 6].map((i) => at(k, `s${i}`)), v = Math.max(1, at(k, 'forward'));
      return [s[0] - s[5], s[1] - s[6], s[0], s[1], s[2] - s[4], -Math.atan2(at(k, 'side'), v), s[3], s[2], -at(k, 'ankleRest') * RAD, -at(k, 'active')];
    };
    const out: number[] = [];
    for (let k = 1; k + 1 < l.count; k += 1) {
      if (at(k, 'phase') !== 3 || at(k + 1, 'phase') !== 3 || at(k + 1, 'reserve') === 0) continue;
      const x = state(k), y = state(k + 1), v = Math.min(TOP, at(k, 'forward')), depth = at(k, 'depth'), ask = Math.abs(at(k, 'ask')) * RAD, tilt = -at(k, 'tilt') * RAD, u = [-at(k, 'sentAnkle') * RAD, -at(k, 'sentTwist')];
      let rail = ask; for (let q = 0; q < 2; q += 1) rail = Math.atan(Math.tan(ask) / railPull(v, rail)); rail = Math.min(12 * RAD, rail);
      if (!x.every(Number.isFinite) || !y.every(Number.isFinite)) { bad += 1; continue; }
      wb.read(v, depth, rail); wb.tilt = tilt;
      wb.onward(x, u[0], u[1], v, full);
      waterLawAt(v, depth, law); waterMiss(law, x, v, miss); miss[1] += facePush(x[0], tilt); none.set(full); LAW_STATES.forEach((i, q) => { none[i] -= miss[q]; });
      out.push(id, k, at(k, 't'), ...x, ...u, v, depth, rail, tilt, at(k, 'load'), at(k, 'copx'), ...none, ...full, ...y);
      n += 1;
    }
    writeSync(file, new Uint8Array(new Float32Array(out).buffer));
  }
}
closeSync(file);
console.log(JSON.stringify({ rides: id, ticks: n, bad }));
