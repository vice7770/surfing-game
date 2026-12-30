/**
 * Low turns on level water with the rows of `ride.ts`, for the one-step misses (`onestep.ts`): the surfer placed at a speed, a stance held (or let go after LET s), the stick out for OUT s and then back; the board is pushed on as hard as it
 * took to keep the speed before the turn, as in `level.ts`.
 *   env ADDRESS (a file with the page's address) EXTRA SPEEDS AMOUNTS HANDS OUTS LETS (0: held) OUT (without its ending)
 */
import { closeSync, openSync, readFileSync, writeFileSync, writeSync } from 'node:fs';
import { Vector3 } from 'three';
import '../../../../../scripts/stability-location';
import { configOf } from '../../../../../scripts/timing-ride';
import { PlaneWater } from '../../../../../src/physics/PlaneWater';
import { RideSession } from '../../../../../src/physics/RideSession';
import { COLUMNS, rowOf } from './rows';
import type { Any } from './sea';

const E = process.env, STEP = 1 / 60, HAND = 0.1, nums = (v: string): number[] => v.split(',').map(Number), address = `${readFileSync(E.ADDRESS!, 'utf8').trim()}${E.EXTRA ?? ''}`;
const config = configOf(address, 'big', 1) as Any, options: Any = {};
for (const [, k] of readFileSync('scripts/stability-ride.ts', 'utf8').split('const RIDER_KEYS = [')[1].split('] as const')[0].replace(/\/\/.*$/gm, '').matchAll(/'(\w+)'/g)) if (config[k] !== undefined) options[k] = config[k];
const water = new PlaneWater({ depth: 6 }), sea = { water } as Any, f = new Vector3(), W = COLUMNS.length, file = openSync(`${E.OUT!}.f32`, 'w');
const lines = [JSON.stringify({ kind: 'sea', swell: 'big', seed: 1, address, columns: COLUMNS })];
let at = 0, wave = 0;
for (const speed of nums(E.SPEEDS!)) {
  wave += 1;
  for (const hands of E.HANDS!.split(',')) for (const amount of nums(E.AMOUNTS!)) for (const out of nums(E.OUTS!)) for (const letGo of nums(E.LETS ?? '0')) {
    const s = new RideSession(options); s.place({ x: 0, z: 0, heading: 0, speed, phase: 'standing' }, water);
    const r = s.rider as Any, b = s.board, hold = { stick: 0, r2: hands === 'compress' ? 1 : 0, l2: hands === 'crouch' ? 1 : 0 };
    const step = (): void => { s.step(STEP, water, { paddle: false, steer: hold.stick, ...(hold.l2 > 0 ? { crouch: hold.l2 } : {}), ...(hold.r2 > 0 ? { compress: hold.r2 } : {}) } as Any); f.set(0, 0, 1).applyQuaternion(r.heading); };
    let push = 0;
    for (let i = 0; i < 60; i += 1) {
      step();
      const miss = speed - (b.mass * b.velocity.dot(f) + r.mass * r.velocity.dot(f)) / (b.mass + r.mass); b.velocity.addScaledVector(f, miss); r.velocity.addScaledVector(f, miss); if (i >= 40) push += miss / STEP / 20;
    }
    const n = Math.round((out + 1) / STEP), rows = new Float32Array(W * n); let count = 0;
    for (let i = 1; i <= n && r.attached; i += 1) {
      const t = i * STEP, go = (now: number, to: number): number => now + Math.max(-STEP / HAND, Math.min(STEP / HAND, to - now));
      hold.stick = go(hold.stick, t <= out ? amount : 0);
      if (letGo > 0 && t > letGo) { hold.r2 = go(hold.r2, 0); hold.l2 = go(hold.l2, 0); }
      step(); rowOf(sea, s, t, undefined, { stick: hold.stick, l2: hold.l2, r2: hold.r2 }, rows, count * W); count += 1;
      f.multiplyScalar(push * STEP); b.velocity.add(f); r.velocity.add(f);
    }
    writeSync(file, new Uint8Array(rows.buffer, 0, count * W * 4));
    lines.push(JSON.stringify({ kind: 'ride', wave, name: `level ${hands} ${speed} ${amount} ${out} ${letGo}`, fell: r.attached ? null : count * STEP, at, count }));
    at += count;
  }
}
closeSync(file); writeFileSync(`${E.OUT!}.jsonl`, `${lines.join('\n')}\n`);
