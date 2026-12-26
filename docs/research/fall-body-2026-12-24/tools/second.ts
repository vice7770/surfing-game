/**
 * Why a surfer who has climbed back on goes in again: each climb after a recorded fall, step by step from its start to 3 s on (or until the board loses the surfer).
 * Env: DIRS, ARMS (as `rows.ts`), FOR (s after the fall, 12), ONLY, OUT (jsonl, a line a climb).
 */
import { appendFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { createWaterSample } from '../../../../src/physics/SurfWater';
import { postureCenter } from '../../../../src/physics/riderPosture';
import { backKeys, STEP } from './common';
import { forEachFall } from './falls';

type Any = any;
const E = process.env, FOR = Number(E.FOR ?? 12), D = 180 / Math.PI, at = createWaterSample();
if (E.OUT) writeFileSync(E.OUT, '');
const r3 = (v: number) => +v.toFixed(3);
/** `steps`: s since the climb began; climbing on (1), lying (0); the body's middle along the board (toward the nose), across it and over its own balance point, m; the nose's rise and the deck's roll, degrees; the water's surface over the nose, the balance point and the tail, m; how fast the board and the surface over it rise, m/s; the water's own rise and its speed against the board, m/s; the share of air there, and the breaking; the surfer's head under the surface, m; the get-up key. */
for (const [arm, extra] of Object.entries(JSON.parse(E.ARMS!)) as [string, Any][]) for (const dir of E.DIRS!.split(',')) forEachFall(dir, (f) => {
  const s = f.session, keys = backKeys(), b = s.board, half = b.shape.length / 2, p = new Vector3(), head = new Vector3(), flow = new Vector3();
  let t = 0, n = 0, climb: Any, was = 0;
  const done = (how: string) => { if (climb && E.OUT) appendFileSync(E.OUT, `${JSON.stringify({ ...climb, how })}\n`); climb = undefined; };
  while (t < FOR && f.next([b.position, s.surfer.active ? s.surfer.nodes[0].position : b.position])) {
    const on0 = s.rider.attached, input: Any = { paddle: false, popUp: false, steer: 0, ...keys(t, on0, s.recovery.state !== 'free') };
    s.step(STEP, f.own, input); if (f.strikes) s.strike(f.lip); t += STEP;
    const over = f.water.surfaceAt(b.position.x, b.position.z), rise = (over - was) / STEP; was = over;
    if (!s.rider.attached) { done(`off: ${s.rider.separation ?? s.separation ?? '?'}`); continue; }
    if (!on0) { n += 1; climb = { fall: `${dir.split('/').pop()} ${f.name} ${f.style}`, wave: `${dir.split('/').pop()} ${f.n} ${f.name.split(' ').pop()}`, arm, n, began: r3(t), steps: [] }; }
    if (!climb) continue;
    const since = t - climb.began, q = b.orientation;
    if (since > 3) { done('on it after 3 s'); continue; }
    const depth = (z: number) => { p.set(0, 0, z).applyQuaternion(q).add(b.position); return f.water.surfaceAt(p.x, p.z) - p.y; }, c = postureCenter(s.rider.parts, s.rider.partMasses);
    const up = p.set(0, 1, 0).applyQuaternion(q).y, noseUp = Math.asin(Math.max(-1, Math.min(1, p.set(0, 0, 1).applyQuaternion(q).y))) * D, side = Math.asin(Math.max(-1, Math.min(1, p.set(1, 0, 0).applyQuaternion(q).y))) * D;
    f.water.sampleAt(b.position.x, Math.min(b.position.y, over - 0.03), b.position.z, at); flow.set(at.flowX, at.flowY, at.flowZ).sub(b.velocity); s.renderPoint(2, head);
    climb.steps.push([r3(since), s.rider.climbingOn ? 1 : 0, r3(c.z), r3(c.x), r3(c.y), r3(noseUp), r3(up < 0 ? 180 - side : side), r3(depth(half)), r3(over - b.position.y), r3(depth(-half)), r3(b.velocity.y), r3(rise), r3(at.flowY), r3(flow.length()), r3(at.voidFraction ?? 0), r3(at.breaking), r3(f.water.surfaceAt(head.x, head.z) - head.y), input.reel || input.popUp ? 1 : 0, r3(p.set(0, 0, 1).applyQuaternion(q).dot(flow)), r3(up)]);
  }
  done('the recording ends');
}, { extra, only: E.ONLY ? (name, style) => E.ONLY!.split(',').some((x) => x === name || x === style || x === `${name} ${style}`) : undefined });
