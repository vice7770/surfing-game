/**
 * The pivot on level water: the weight goes back in `SHIFT` s, then the hips throw the trunk against the board for `THROW` s, as hard as the game's hips and the feet's grip allow; with the stick out from the moment
 * the weight goes, or without. How far the nose comes round in 0.3 s from the throw.
 * The grip: with the weight uneven the two feet can only hold what the lighter one holds (`CAP=feet`: share of the lighter foot × friction × load × the feet's spacing); `CAP=game`: as if it were half and half.
 *   env ADDRESS OUT  FEET SHARES HANDS SPEEDS STICK=0,1 THROWS=0,1 CAP SHIFT THROW EXTRA
 */
import { writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { PlaneWater } from '../../../../../src/physics/PlaneWater';
import { Weight, feet, setFoot } from './foot';
import { riderOptions, session, type Any } from './lab';

const E = process.env, STEP = 1 / 60, DEG = 180 / Math.PI, HAND = 0.1, FRICTION = 0.9, HIPS = 100, nums = (v: string): number[] => v.split(',').map(Number);
const options = riderOptions(E.ADDRESS!, E.EXTRA ?? 'turnForce=on'), water = new PlaneWater({ depth: 6 }), f = new Vector3(), SHIFT = Number(E.SHIFT ?? 0.25), THROW = Number(E.THROW ?? 0.3), two = (v: number): number => Math.round(v * 100) / 100;
function ride(foot: number, share: number, hands: string, speed: number, stick: number, thrown: number, cap: string): Any {
  const s = session(options, speed, water), r = s.rider as Any, b = s.board; setFoot(r, foot);
  const weight = new Weight(r, foot); let now = -9, steer = 0, most = 0, used = 0;
  const { predictor } = r, tick = predictor.tick.bind(predictor);
  predictor.tick = (...a: Any[]) => {
    const u = tick(...a); if (!thrown || now < SHIFT || now >= SHIFT + THROW) return u;
    const { share: s1 } = feet(r), feetHold = 2 * Math.min(s1, 1 - s1) * FRICTION * Math.max(0, r.legLoad) * ((0.93 - foot) / 2);
    most = Math.min(HIPS, cap === 'feet' ? Math.min(a[5].twist, feetHold) : a[5].twist); used = Math.max(used, most);
    const v = Array.from(u as ArrayLike<number>); v[1] = Number(E.SIGN ?? -1) * most; return v;
  };
  const input = (): Any => ({ paddle: false, steer, ...(hands === 'crouch' ? { crouch: 1 } : {}), ...(hands === 'compress' ? { compress: 1 } : {}) });
  for (let i = 0; i < 90; i += 1) {
    s.step(STEP, water, input()); f.set(0, 0, 1).applyQuaternion(r.heading);
    const miss = speed - (b.mass * b.velocity.dot(f) + r.mass * r.velocity.dot(f)) / (b.mass + r.mass); b.velocity.addScaledVector(f, miss); r.velocity.addScaledVector(f, miss);
  }
  if (share !== 0.5) weight.go(0, share, SHIFT);
  const way: number[] = [0], pace: number[] = [speed]; let turned = 0, rate = 0, slip = 0, pitch = -99, place = 9, end = 0;
  for (let i = 1; i <= 120; i += 1) {
    const t = i * STEP; now = t; steer += Math.max(-STEP / HAND, Math.min(STEP / HAND, (stick && t <= SHIFT + THROW ? 1 : 0) - steer));
    if (share !== 0.5 && Math.abs(t - SHIFT - THROW) < STEP / 2) weight.go(t, 0.5, SHIFT);
    weight.step(t); s.step(STEP, water, input()); if (!r.attached) break;
    end = t; const yaw = b.angularVelocity.y as number; turned += yaw * STEP * DEG; way.push(turned); pace.push(Math.hypot(b.velocity.x, b.velocity.z));
    if (t <= SHIFT + THROW + 0.2) { f.set(0, 0, 1).applyQuaternion(b.orientation); rate = Math.max(rate, yaw * DEG); slip = Math.max(slip, Math.abs(Math.atan2(f.x * b.velocity.z - f.z * b.velocity.x, f.x * b.velocity.x + f.z * b.velocity.z)) * DEG); pitch = Math.max(pitch, Math.atan2(f.y, Math.hypot(f.x, f.z)) * DEG); place = Math.min(place, feet(r).place); }
  }
  const at = (t: number): number => way[Math.min(way.length - 1, Math.round(t / STEP))];
  return { d3: two(at(SHIFT + 0.3) - at(SHIFT)), most: two(Math.max(...way)), end: two(turned), rate: Math.round(rate), slip: two(slip), pitch: two(pitch), place: two(place), nm: Math.round(used), v1: two(pace[Math.min(pace.length - 1, 60)]), fell: r.attached ? null : two(end) };
}
const lines: string[] = [];
for (const cap of (E.CAP ?? 'feet').split(',')) for (const foot of nums(E.FEET ?? '0.3,0.22,0.15,0.09')) for (const share of nums(E.SHARES ?? '0.5,0.4,0.15')) for (const hands of (E.HANDS ?? 'tall,crouch,compress').split(',')) for (const speed of nums(E.SPEEDS ?? '3,4,5,6')) for (const stick of nums(E.STICK ?? '0,1')) for (const thrown of nums(E.THROWS ?? '0,1'))
  lines.push(JSON.stringify({ cap, foot, front: share, hands, speed, stick, thrown, ...ride(foot, share, hands, speed, stick, thrown, cap) }));
writeFileSync(E.OUT!, `${lines.join('\n')}\n`);
