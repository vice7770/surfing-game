/**
 * The water a falling body throws up, beside how fast body and board go: every EVERY-th step the board's and the body's speed, over the ground and through the water, and what is thrown (kilograms, the speed up, how high it gets);
 * then where the drops end, beside the water at that place at that moment: they end at the height the water had where they left as they left; and those still in the air, how many of them are under the water by now (hidden there). The page's own `throwFan` throws them, at the High setting.
 * Env: DIRS, ONLY, FOR (s, 1.6), EVERY (6), ARMS (JSON).
 */
import { Vector3 } from 'three';
import { BOARD_SHEET_STRIDE, createBoardSpraySheet, SHEET_AT } from '../../../../src/physics/boardSpray';
import { createWaterSample } from '../../../../src/physics/SurfWater';
import { BODY_SHEETS, bodySplashes } from '../../../../src/physics/bodySplash';
import { FAN_STRIDE, fanPosition, FanRing, throwFan } from '../../../../src/wave/boardFan';
import { STEP } from './common';
import { forEachFall } from './falls';

type Any = any;
const E = process.env, FOR = Number(E.FOR ?? 1.6), EVERY = Number(E.EVERY ?? 6), only = E.ONLY?.split(','), v = new Vector3();
let seed = 1; const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
for (const [arm, extra] of Object.entries(JSON.parse(E.ARMS ?? '{"today":{"climbWater":"board"},"new":{"climbWater":"board","fallUp":"on","fallBody":"muscles"}}')) as [string, Any][]) for (const dir of E.DIRS!.split(',')) forEachFall(dir, (f) => {
  const s = f.session, { surfer, board } = s, sheets = Array.from({ length: BODY_SHEETS }, createBoardSpraySheet), packed = new Float64Array(BODY_SHEETS * BOARD_SHEET_STRIDE), ring = new FanRing(8192), mist = new FanRing(1024), at = new Float64Array(6);
  let t = 0, k = 0, head = 0, kg = 0, up = 0; const flying: { end: number; x: number; y: number; z: number; left: number; from: Float32Array; water: number }[] = [], ends: { t: number; over: number }[] = []; let top = -Infinity;
  const surfaceAt = (x: number, z: number): number => f.water.surfaceAt(x, z), sample = createWaterSample(), speed = (p: Vector3, w: Vector3) => { f.water.sampleAt(p.x, p.y, p.z, sample); return Math.hypot(w.x - sample.flowX, w.y - sample.flowY, w.z - sample.flowZ); };
  while (t < FOR && f.next([board.position, surfer.active ? surfer.nodes[0].position : board.position])) {
    s.step(STEP, f.own, { paddle: false, popUp: false, steer: 0 }); if (f.strikes) s.strike(f.lip); t += STEP; k += 1;
    const n = bodySplashes(surfer, sheets); packed.fill(0);
    for (let i = 0; i < n; i += 1) { for (const [name, o] of Object.entries(SHEET_AT)) packed[i * BOARD_SHEET_STRIDE + o] = (sheets[i] as Any)[name] ?? 0; kg += sheets[i].flux * STEP; up = Math.max(up, sheets[i].vy); }
    throwFan(packed, n, t, STEP, 1, random, surfaceAt, 0, ring, mist, undefined, true, false);
    for (; head !== ring.head; head = (head + 1) % ring.limit) { const d = ring.data, o = head * FAN_STRIDE; fanPosition(d[o], d[o + 1], d[o + 2], d[o + 4], d[o + 5], d[o + 6], d[o + 7], 0, d[o + 10], at); flying.push({ end: d[o + 3] + d[o + 10], x: at[0], y: at[1], z: at[2], left: d[o + 3], from: d.slice(o, o + FAN_STRIDE), water: surfaceAt(d[o], d[o + 2]) }); const rise = d[o + 7] * Math.log(1 + Math.max(0, d[o + 5]) / (9.81 * d[o + 7])); fanPosition(d[o], d[o + 1], d[o + 2], d[o + 4], d[o + 5], d[o + 6], d[o + 7], 0, rise, at); top = Math.max(top, at[1] - d[o + 1]); }
    for (let i = flying.length - 1; i >= 0; i -= 1) if (flying[i].end <= t) { const [d] = flying.splice(i, 1); ends.push({ t, over: d.y - surfaceAt(d.x, d.z) }); }
    if (k % EVERY === 0) { const body = surfer.active ? surfer.linearMomentum(v).divideScalar(surfer.mass).clone() : board.velocity.clone(), q = ends.filter((e) => e.t > t - EVERY * STEP).map((e) => e.over).sort((a, b) => a - b), now = flying.map((d) => { const a = d.from; fanPosition(a[0], a[1], a[2], a[4], a[5], a[6], a[7], 0, Math.max(0, t - a[3]), at); return { over: at[1] - surfaceAt(at[0], at[2]), rose: surfaceAt(at[0], at[2]) - d.water, age: t - a[3] }; }), mid = (w: number[]) => w.sort((x, y) => x - y)[w.length >> 1] ?? 0; console.log(`${arm.padEnd(6)} ${f.name} ${t.toFixed(2)} s | board ${board.velocity.length().toFixed(1)} m/s (down ${(-board.velocity.y).toFixed(1)}), through the water ${speed(board.position, board.velocity).toFixed(1)}; body ${body.length().toFixed(1)} (down ${(-body.y).toFixed(1)}), through the water ${speed(surfer.nodes[1].position, body).toFixed(1)} | thrown so far ${kg.toFixed(0)} kg, fastest up ${up.toFixed(1)} m/s, highest drop ${Number.isFinite(top) ? top.toFixed(1) : '-'} m | ${q.length} drops ended, over the water there then: middle ${q.length ? (100 * q[q.length >> 1]).toFixed(0) : '-'} cm, tenths ${q.length ? `${(100 * q[Math.floor(q.length / 10)]).toFixed(0)} to ${(100 * q[Math.floor(q.length * 0.9)]).toFixed(0)}` : '-'} | ${now.length} in the air: ${(100 * now.filter((d) => d.over < 0).length / Math.max(1, now.length)).toFixed(0)} % under the water there now, ${(100 * now.filter((d) => d.over >= 0 && d.over < 0.1).length / Math.max(1, now.length)).toFixed(0)} % within 10 cm over it, middle ${(100 * mid(now.map((d) => d.over))).toFixed(0)} cm over it; the water under them ${(100 * mid(now.map((d) => d.rose))).toFixed(0)} cm higher than where they left, ${mid(now.map((d) => d.age)).toFixed(2)} s ago`); }
  }
}, { extra, only: only && ((name, style) => only.includes(name) || only.includes(`${name} ${style}`)) });
