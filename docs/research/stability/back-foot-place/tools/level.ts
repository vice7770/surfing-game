/**
 * Starts of turns on level water with the rear foot at different places (after `turn-force/tools/level.ts`): a stance held, the stick out for so long and back; the weight goes to a share on the front foot as the
 * stick goes out and comes back with it; the board is pushed on as hard as it took to keep the speed before the turn. One line a ride.
 *   env ADDRESS OUT  FEET (or `off`: no option at all) SHARES HANDS=tall,crouch,compress SPEEDS STICKS (s) TOLD SHIFT (s the weight takes) EXTRA (more of the address)
 */
import { writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { PlaneWater } from '../../../../../src/physics/PlaneWater';
import { Weight, feet, setFoot } from './foot';
import { riderOptions, session, type Any } from './lab';

const E = process.env, G = 9.81, STEP = 1 / 60, DEG = 180 / Math.PI, HAND = 0.1, nums = (v: string): number[] => v.split(',').map(Number);
const options = riderOptions(E.ADDRESS!, E.EXTRA ?? 'turnForce=on'), water = new PlaneWater({ depth: 6 }), f = new Vector3(), side = new Vector3(), up = new Vector3();
const best = (n: number, of: number[]): number => { let m = -9; for (let i = 0; i + n <= of.length; i += 1) m = Math.max(m, of.slice(i, i + n).reduce((s, v) => s + v, 0) / n); return m; };
const two = (v: number): number => Math.round(v * 100) / 100, SHIFT = Number(E.SHIFT ?? 0.35);
function ride(foot: number | undefined, share: number, hands: string, speed: number, out: number): Any {
  const s = session(options, speed, water), r = s.rider as Any, b = s.board; setFoot(r, foot, 0, 0.4, Number(E.TOLD ?? 0));
  const weight = new Weight(r, foot ?? 0.3), hold = { stick: 0 }, input = (): Any => ({ paddle: false, steer: hold.stick, ...(hands === 'crouch' ? { crouch: 1 } : {}), ...(hands === 'compress' ? { compress: 1 } : {}) });
  let push = 0;
  for (let i = 0; i < 90; i += 1) {
    s.step(STEP, water, input()); f.set(0, 0, 1).applyQuaternion(r.heading);
    const miss = speed - (b.mass * b.velocity.dot(f) + r.mass * r.velocity.dot(f)) / (b.mass + r.mass); b.velocity.addScaledVector(f, miss); r.velocity.addScaledVector(f, miss); if (i >= 70) push += miss / STEP / 20;
  }
  const pull: number[] = [], way: number[] = [], pace: number[] = []; let turned = 0, rail = 0, lean = 0, slip = 0, edge = 0, knee = 0, pitch = -99, low = 9, end = 0;
  if (foot !== undefined && share !== 0.5) weight.go(0, share, SHIFT);
  for (let i = 1; i <= Math.round((out + 2.5) / STEP); i += 1) {
    const t = i * STEP, go = (now: number, to: number): number => now + Math.max(-STEP / HAND, Math.min(STEP / HAND, to - now));
    hold.stick = go(hold.stick, t <= out ? 1 : 0); if (foot !== undefined && share !== 0.5 && Math.abs(t - out) < STEP / 2) weight.go(t, 0.5, SHIFT);
    weight.step(t); s.step(STEP, water, input()); if (!r.attached) break;
    f.set(0, 0, 1).applyQuaternion(r.heading).multiplyScalar(push * STEP); b.velocity.add(f); r.velocity.add(f);
    const v = Math.hypot(b.velocity.x, b.velocity.z), yaw = b.angularVelocity.y as number, at = feet(r);
    f.set(0, 0, 1).applyQuaternion(b.orientation); side.set(1, 0, 0).applyQuaternion(r.heading); up.set(0, 1, 0).applyQuaternion(b.orientation);
    end = t; pull.push((yaw * v) / G); turned += yaw * STEP * DEG; way.push(turned); pace.push(v); low = Math.min(low, r.balanceReserve);
    lean = Math.max(lean, r.bank.angle * DEG); rail = Math.max(rail, Math.atan2(up.dot(side), up.y) * DEG); pitch = Math.max(pitch, Math.atan2(f.y, Math.hypot(f.x, f.z)) * DEG);
    if (t <= out + 0.3) { slip = Math.max(slip, Math.abs(Math.atan2(f.x * b.velocity.z - f.z * b.velocity.x, f.x * b.velocity.x + f.z * b.velocity.z)) * DEG); edge = Math.max(edge, at.edge); knee = Math.max(knee, at.knee); }
  }
  const at = (list: number[], t: number): number | null => { const v = list[Math.round(t / STEP) - 1]; return v === undefined ? null : two(v); };
  return { d05: at(way, 0.5), d1: at(way, 1), d15: at(way, 1.5), d2: at(way, 2), all: Math.round(turned), b3: two(best(18, pull)), b5: two(best(30, pull)), v1: at(pace, 1), v2: at(pace, 2), slip: two(slip), lean: two(lean), rail: two(rail), pitch: two(pitch), edge: two(edge), knee: two(knee), low: two(low), fell: r.attached ? null : two(end) };
}
const lines: string[] = [];
for (const foot of (E.FEET ?? 'off,0.3,0.22,0.15,0.09').split(',')) for (const share of nums(E.SHARES ?? '0.5,0.4,0.15')) {
  if (foot === 'off' && share !== 0.5) continue;
  for (const hands of (E.HANDS ?? 'tall,crouch,compress').split(',')) for (const speed of nums(E.SPEEDS ?? '6,8,10')) for (const out of nums(E.STICKS ?? '0.6,1,1.4'))
    lines.push(JSON.stringify({ foot, front: share, hands, speed, out, ...ride(foot === 'off' ? undefined : Number(foot), share, hands, speed, out) }));
}
writeFileSync(E.OUT!, `${lines.join('\n')}\n`);
