/**
 * What the repaired hull does more than the hull as it ships, at every stored tick of the runs, and what that adds to the balance's word for the next tick: both hulls set down on flat water at the tick's own state (`hull.ts`), at the
 * sink and trim at which each carries what the feet press.
 *   env RUNS (files without their ending, by comma), OUT (.f32), EVERY (1), WEIGH (ride: the feet's force and place as ridden; own: the load felt, along the lean, at the middle of the feet)
 * A row: ride, tick, off (the worse balance left of the two), more yaw moment, side force, roll moment, then what that adds in a tick to the roll rate, the lean's rate, the turn and the slip; the ride's trim and depth of the middle of mass, both
 * hulls' trim, sink and roll moment.
 */
import { closeSync, openSync, readFileSync, writeSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { LAW_STATES } from '../../../../../src/physics/waterLaw';
import { railPull } from '../../../../../src/physics/predictiveBalance';
import { RideSession } from '../../../../../src/physics/RideSession';
import { Answer, Hull, optionsOf, type Any, type At, type Found } from './hull';

const E = process.env, RAD = Math.PI / 180, runs = E.RUNS!.split(','), EVERY = Number(E.EVERY ?? 1), own = E.WEIGH === 'own', file = openSync(E.OUT!, 'w');
const address = (JSON.parse(readFileSync(`${runs[0]}.jsonl`, 'utf8').split('\n')[0]).address as string).replace(/&wallGlide=[^&]*/, '');
const mended = optionsOf(`${address}&wallGlide=on`), shipped = optionsOf(address), hulls = [new Hull(mended), new Hull(shipped)], answer = new Answer((new RideSession(shipped).rider as Any).waterBalance.water.weights);
const s0 = new RideSession(shipped); s0.place({ x: 0, z: 0, heading: 0, speed: 8, phase: 'standing' }, (hulls[0] as Any).water);
const middle = new Vector3().subVectors(s0.board.centerOfMass, s0.board.position).applyQuaternion(s0.board.orientation.clone().invert()).z, q = new Quaternion(), ahead = new Vector3();
let id = 0, n = 0, lost = 0; const began = performance.now();
for (const run of runs) {
  const lines = readFileSync(`${run}.jsonl`, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any), names = lines[0].columns as string[], W = names.length, I = Object.fromEntries(names.map((c, i) => [c, i])) as Record<string, number>;
  const bytes = readFileSync(`${run}.f32`), all = new Float32Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / 4);
  for (const l of lines) {
    if (l.kind !== 'ride') continue;
    id += 1;
    const at = (k: number, c: string): number => all[(l.at + k) * W + I[c]], out: number[] = [];
    let kept: (Found | undefined)[] = [undefined, undefined];
    for (let k = 1; k + 1 < l.count; k += 1) {
      if (at(k, 'phase') !== 3 || at(k + 1, 'phase') !== 3 || at(k + 1, 'reserve') === 0 || k % EVERY !== 0) continue;
      const v = at(k, 'forward'), depth = at(k, 'depth'), ask = Math.abs(at(k, 'ask')) * RAD, tilt = -at(k, 'tilt') * RAD, roll = at(k, 's0') - at(k, 's5');
      let rail = ask; for (let i = 0; i < 2; i += 1) rail = Math.atan(Math.tan(ask) / railPull(v, rail)); rail = Math.min(12 * RAD, rail);
      const state: At = { roll: roll - tilt, rollRate: at(k, 's1') - at(k, 's6'), turn: at(k, 's2') - at(k, 's4'), slip: -Math.atan2(at(k, 'side'), Math.max(1, v)), speed: v };
      const push = own ? at(k, 'load') * 73 * 9.81 * Math.cos(at(k, 's0')) : at(k, 'fy'), along = own ? -0.244 : at(k, 'copz') - middle;
      if (!(v > 2.5) || !Number.isFinite(push) || !(push > 40)) { lost += 1; continue; }
      const f = hulls.map((h, i) => h.find(state, push, along, kept[i])); kept = f;
      const more = [f[0].yaw - f[1].yaw, f[0].side - f[1].side, f[0].roll - f[1].roll], g = answer.at(Math.min(10.5, v), depth, rail);
      q.set(at(k, 'qx'), at(k, 'qy'), at(k, 'qz'), at(k, 'qw')); ahead.set(0, 0, 1).applyQuaternion(q);
      out.push(id, k, Math.max(f[0].off, f[1].off), ...more, ...LAW_STATES.map((i) => g[i][0] * more[0] + g[i][1] * more[1] + g[i][2] * more[2]), Math.asin(Math.max(-1, Math.min(1, ahead.y))), at(k, 'y'), f[0].trim, f[1].trim, f[0].sink, f[1].sink, f[0].roll, f[1].roll);
      n += 1;
    }
    writeSync(file, new Uint8Array(new Float32Array(out).buffer));
  }
}
closeSync(file);
console.log(JSON.stringify({ rides: id, ticks: n, lost, middle, passes: Math.round((hulls[0].passes + hulls[1].passes) / n), s: Math.round((performance.now() - began) / 100) / 10 }));
