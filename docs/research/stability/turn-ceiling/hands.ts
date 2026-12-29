/**
 * The turn from what a player's hands give today, on level water: R2 (Compress) or L2 (Crouch) or neither held, the stick out, R2 let go at some moment, the stick back; the game's own
 * balance, legs and trunk do the rest, only the most lean it is asked (`cap`) and the rail rule (`bite`) are changed in the bundle. A hand takes 0.1 s.
 *   hands: stand, crouch, compress = held all through; `r2>stand`, `r2>crouch` = Compress let go `let` s after the stick went out, to standing or to Crouch (L2 held all along).
 *   ROWS=1 keeps every ride's rows (t, lean, speed, reserve, roll, pull) for warn.py; PUSH=0 leaves out the push along the nose that stands in for the slope.
 *   env CAPS=48:0,48:45,48:50,48:55,60:55,60:60 SPEEDS=6,7,9,10.5 OUT=<f> node …/hands.mjs      (the bundle made changeable by bundle.sh)
 */
import { writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { PlaneWater } from '../../../../src/physics/PlaneWater';
import { G, STEP, read, riderOptions, session, tow, type Any } from './lab';

const E = process.env, options = riderOptions(E.ADDRESS ?? 'docs/research/stability/turn-ceiling/address.txt'), rules = globalThis as Any, water = new PlaneWater({ depth: 6 }), f = new Vector3();
const CAPS = (E.CAPS ?? '48:0,48:45,48:50,48:55,60:55,60:60').split(','), SPEEDS = (E.SPEEDS ?? '6,7,9,10.5').split(',').map(Number), STICKS = (E.STICKS ?? '0.6,0.8,1,1.2,1.4').split(',').map(Number), LETS = (E.LETS ?? '0.4,0.6,0.8,1,1.2').split(',').map(Number);
const lines: string[] = [], HAND = 0.1;
function ride(hands: string, speed: number, out: number, letGo: number | null): Any {
  const s = session(options, speed, water), rider = s.rider as Any, hold: Any = { stick: 0, r2: hands === 'compress' || hands.startsWith('r2') ? 1 : 0, l2: hands === 'crouch' || hands.endsWith('crouch') ? 1 : 0 };
  const input = (): Any => ({ paddle: false, steer: hold.stick, ...(hold.l2 > 0 ? { crouch: hold.l2 } : {}), ...(hold.r2 > 0 ? { compress: hold.r2 } : {}) });
  let push = 0;
  for (let i = 0; i < 60; i += 1) { s.step(STEP, water, input()); const p = tow(s, speed, STEP); if (i >= 40) push += p / 20; }
  const pull: number[] = [], path: number[] = [], way: number[] = [], lean: number[] = [], rows: number[][] = [];
  let turned = 0, up = 0, rail = 0, press = 0, load = 0, knees = 0, least = 1, slip = 0, over = 0, kept = 99, last = 0;
  for (let i = 1; i <= Math.round((out + 2.2) / STEP); i += 1) {
    const t = i * STEP, go = (now: number, to: number): number => now + Math.max(-STEP / HAND, Math.min(STEP / HAND, to - now));
    hold.stick = go(hold.stick, t <= out ? 1 : 0); if (letGo !== null && t > letGo) hold.r2 = go(hold.r2, 0);
    const vx = s.board.velocity.x, vz = s.board.velocity.z;
    s.step(STEP, water, input());
    if (!rider.attached) break;
    path.push((vz * s.board.velocity.x - vx * s.board.velocity.z) / Math.max(1e-6, Math.hypot(vx, vz)) / STEP / G);
    f.set(0, 0, 1).applyQuaternion(rider.heading).multiplyScalar(E.PUSH === '0' ? 0 : push * STEP); s.board.velocity.add(f); rider.velocity.add(f);
    const r = read(s); up = t; pull.push(r.pull); turned += r.yaw * STEP; way.push(turned); lean.push(r.lean); last = r.lean;
    if (E.ROWS) rows.push([t, r.lean, r.ground, rider.balanceReserve, r.rail, r.pull].map((x) => Math.round(x * 1000) / 1000));
    rail = Math.max(rail, r.rail); press = Math.max(press, Math.abs(r.press) * 1000 * Math.min(1, r.load)); load = Math.max(load, r.load); knees = Math.max(knees, r.knees); least = Math.min(least, rider.balanceReserve); slip = Math.max(slip, Math.abs(r.slip)); kept = Math.min(kept, r.ground);
    over += STEP * (Math.max(0, Math.abs(r.press) * 1000 * Math.min(1, r.load) - 130) / 10 + (rider.balanceReserve < 0.02 ? 5 : 0) + Math.max(0, r.knees - 0.97) * 50 + Math.max(0, Math.abs(r.slip) - 10));
  }
  const best = (n: number, of: number[]): number => { let m = -9; for (let i = 0; i + n <= of.length; i += 1) { let sum = 0; for (let j = 0; j < n; j += 1) sum += of[i + j]; m = Math.max(m, sum / n); } return m; };
  const deep = Math.max(...lean), r2 = (v: number): number => Math.round(v * 100) / 100;
  return { b5: r2(best(30, pull)), path: r2(best(30, path)), most1: r2(Math.max(0, ...way.slice(58).map((d, i) => d - way[i]))), all: r2(turned), rail: r2(rail), lean: r2(deep), deepAt: r2((lean.indexOf(deep) + 1) * STEP), press: Math.round(press), load: r2(load), knees: r2(knees), least: r2(least), slip: r2(slip), over: r2(over), kept: r2(kept), up: r2(up), fell: !rider.attached, last: r2(last), ...(E.ROWS ? { rows } : {}) };
}
if (!rules.__turnRules) throw new Error('the bundle is not made changeable: bundle.sh');
for (const rule of CAPS) {
  const [bite, cap] = rule.split(':').map(Number);
  rules.__turnRules(bite, cap);
  for (const speed of SPEEDS) for (const out of STICKS) {
    for (const hands of ['stand', 'crouch', 'compress']) lines.push(JSON.stringify({ rule, speed, out, hands, let: null, ...ride(hands, speed, out, null) }));
    for (const hands of ['r2>stand', 'r2>crouch']) for (const l of LETS) lines.push(JSON.stringify({ rule, speed, out, hands, let: l, ...ride(hands, speed, out, l) }));
  }
}
writeFileSync(E.OUT!, `${lines.join('\n')}\n`);
