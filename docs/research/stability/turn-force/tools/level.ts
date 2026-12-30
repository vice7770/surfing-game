/**
 * A player's low turn on level water (after `hands.ts` of `stability/turn-ceiling`, whose speeds, hands and measures it keeps): a stance held, the stick out for so long, Compress let go at some moment or not, the
 * stick back; the board is pushed on as hard as it took to keep the speed before the turn. One line a ride.
 * EASE: instead of let go, the trigger of the stance held (HANDS compress or crouch) eased off evenly from LETS on over so many seconds each; 0: held at half from LETS on.
 *   env ARMS='{"new":{}}' (settings.ts, one name each) SPEEDS STICKS LETS AMOUNTS (the stick's way, 1) HANDS OUT ADDRESS
 */
import '../../../../../scripts/stability-location';
import { readFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { surfZoneConfigFor } from '../../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../../src/game/SurfConditions';
import { PlaneWater } from '../../../../../src/physics/PlaneWater';
import { RideSession } from '../../../../../src/physics/RideSession';
import { settle } from './settings';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const E = process.env, G = 9.81, STEP = 1 / 60, DEG = 180 / Math.PI, HAND = 0.1, nums = (v: string): number[] => v.split(',').map(Number);
const search = `?${readFileSync(E.ADDRESS!, 'utf8').trim().replace(/^\?/, '')}&turnForce=on`;
(globalThis as Any).location = { search };
const config = surfZoneConfigFor(physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'auto' }), 1, true) as Any;
const list = readFileSync('scripts/stability-ride.ts', 'utf8'), body = list.slice(list.indexOf('const RIDER_KEYS = ['), list.indexOf('] as const;', list.indexOf('const RIDER_KEYS = ['))), options: Any = { turnForce: 'on' };
for (const m of body.replace(/\/\/.*$/gm, '').matchAll(/'([A-Za-z]+)'/g)) if (config[m[1]] !== undefined) options[m[1]] = config[m[1]];
const water = new PlaneWater({ depth: 6 }), f = new Vector3(), side = new Vector3(), up = new Vector3();
const ARMS = JSON.parse(E.ARMS ?? '{"new":{}}') as Record<string, Any>, SPEEDS = nums(E.SPEEDS ?? '6,7,9'), STICKS = nums(E.STICKS ?? '0.6,0.8,1,1.4'), LETS = nums(E.LETS ?? '0.4,0.6,0.8'), AMOUNTS = nums(E.AMOUNTS ?? '1'), HANDS = (E.HANDS ?? 'tall,crouch,compress,legs').split(',');
const EASE = E.EASE ? nums(E.EASE) : [];
const best = (n: number, of: number[]): number => { let m = -9; for (let i = 0; i + n <= of.length; i += 1) m = Math.max(m, of.slice(i, i + n).reduce((s, v) => s + v, 0) / n); return m; };
function ride(set: Any, hands: string, speed: number, out: number, AMOUNT: number, letGo?: number, ease?: number): Any {
  const s = new RideSession(options); s.place({ x: 0, z: 0, heading: 0, speed, phase: 'standing' }, water); settle(s, set);
  const r = s.rider as Any, b = s.board, hold = { stick: 0, r2: hands === 'compress' || hands === 'legs' ? 1 : 0, l2: hands === 'crouch' ? 1 : 0 };
  const input = (): Any => ({ paddle: false, steer: hold.stick, ...(hold.l2 > 0 ? { crouch: hold.l2 } : {}), ...(hold.r2 > 0 ? { compress: hold.r2 } : {}) });
  let push = 0;
  for (let i = 0; i < 60; i += 1) {
    s.step(STEP, water, input()); f.set(0, 0, 1).applyQuaternion(r.heading);
    const miss = speed - (b.mass * b.velocity.dot(f) + r.mass * r.velocity.dot(f)) / (b.mass + r.mass); b.velocity.addScaledVector(f, miss); r.velocity.addScaledVector(f, miss); if (i >= 40) push += miss / STEP / 20;
  }
  const side1 = Math.sign(AMOUNT) || 1, pull: number[] = [], way: number[] = [], leans: number[] = [], bars: number[] = [], rows: number[][] = []; let asked: number | null = null, need: number | null = null; let turned = 0, rail = 0, press = 0, load = 0, leg = 0, end = 0, slow = 99, red: number | null = null;
  for (let i = 1; i <= Math.round((out + 2.5) / STEP); i += 1) {
    const t = i * STEP, go = (now: number, to: number): number => now + Math.max(-STEP / HAND, Math.min(STEP / HAND, to - now));
    hold.stick = go(hold.stick, t <= out ? AMOUNT : 0); if (letGo !== undefined && t > letGo) { if (ease === undefined) hold.r2 = go(hold.r2, 0); else hold[hands === 'crouch' ? 'l2' : 'r2'] = ease > 0 ? Math.max(0, 1 - (t - letGo) / ease) : go(hold[hands === 'crouch' ? 'l2' : 'r2'], 0.5); }
    s.step(STEP, water, input()); if (!r.attached) break;
    f.set(0, 0, 1).applyQuaternion(r.heading).multiplyScalar(push * STEP); b.velocity.add(f); r.velocity.add(f);
    const v = Math.hypot(b.velocity.x, b.velocity.z), yaw = b.angularVelocity.y as number, bar = r.balanceReserve as number;
    side.set(1, 0, 0).applyQuaternion(r.heading); up.set(0, 1, 0).applyQuaternion(b.orientation);
    end = t; pull.push((side1 * yaw * v) / G); turned += side1 * yaw * STEP * DEG; way.push(turned); leans.push(side1 * r.bank.angle * DEG); bars.push(bar); slow = Math.min(slow, v);
    rail = Math.max(rail, side1 * Math.atan2(up.dot(side), up.y) * DEG); press = Math.max(press, Math.abs(r.desiredCop.x) * 1000); load = Math.max(load, r.contact.force.length() / (r.mass * G));
    if (leans[leans.length - 1] >= Math.max(...leans)) leg = r.legLength;
    if (bar >= 0.3) red = null; else red ??= t; if ((r.turnForce?.needs ?? 0) < 1) need = null; else need ??= t; if ((r.turnForce?.asks ?? 0) > 1) asked ??= t;
    if (E.ROWS) rows.push([t, v, hold.stick, hold.r2, r.leanAsked * DEG, leans[i - 1], Math.atan2(up.dot(side), up.y) * DEG, r.legLength, r.contact.force.length() / (r.mass * G), pull[i - 1], turned, bar, ((r.waterBalance?.planner?.at?.[2] ?? 0) as number) * DEG, (r.desiredCop.x as number) * 1000, (r.kneeUsed as number), (r.frictionUsed as number), (r.human.state.margin as number), (r.turnForce?.asks ?? 0) as number, (r.turnForce?.needs ?? 0) as number, 100 * (((r.contact.centreOfPressure.z as number) + 0.589) / 0.63), 100 * ((r.turnForce?.place ?? 0) as number), ((r.waterBalance?.raw?.[0] ?? 0) as number) * DEG, hold.l2, r.leg.rest as number, r.restRate as number, Number.isNaN((r.turnForce?.since ?? Number.NaN) as number) ? 0 : 1].map((x) => Math.round(x * 1000) / 1000));
  }
  const fell = !r.attached, two = (v: number): number => Math.round(v * 100) / 100, till = Math.min(bars.length, Math.round((out + 0.5) / STEP));
  return { b5: two(best(30, pull)), b3: two(best(18, pull)), d1: Math.round(way[57] ?? turned), at: [1, 1.5, 2, 2.5, 3].map((t) => { const i = Math.round(t / STEP) - 1; return i < way.length ? [Math.round(way[i]), Math.round(leans[i])] : null; }), all: Math.round(turned), lean: Math.round(Math.max(...leans)), rail: Math.round(rail), leg: two(leg), press: Math.round(press), load: two(load), least: two(Math.min(...bars)), inTurn: two(Math.min(...bars.slice(0, till))), slow: two(slow), fell, end: two(end), warn: fell && red !== null ? two(end - red) : null, needs: need !== null ? two(end - need) : null, asks: asked !== null ? two(end - asked) : null, last: Math.round(leans[leans.length - 1] ?? 0), ...(E.ROWS ? { rows } : {}) };
}
const lines: string[] = [];
for (const [arm, set] of Object.entries(ARMS)) for (const amount of AMOUNTS) for (const speed of SPEEDS) for (const out of STICKS) for (const hands of HANDS) for (const l of hands === 'legs' || EASE.length > 0 ? LETS : [undefined]) for (const ease of EASE.length > 0 ? EASE : [undefined]) lines.push(JSON.stringify({ arm, amount, speed, out, hands, let: l ?? null, ...(ease !== undefined ? { ease } : {}), ...ride(set, hands, speed, out, amount, l, ease) }));
writeFileSync(E.OUT!, `${lines.join('\n')}\n`);
