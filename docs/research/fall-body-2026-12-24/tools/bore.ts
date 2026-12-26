/**
 * A small bore to try the fallen body in, in milliseconds: a fast skin over slower water as the recorded white water has it (`foam.ts`: 6.2 m/s in the top 0.2 m, 2.4 m/s below, 12 % air, k 0.65), the
 * eddies as the game's. The body starts from a recorded fall's parts (env ROWS: foam.ts's rows, the first after the feet left), turned about the vertical and at other moments of the eddies.
 * What it prints per body: how far the trunk turns the way the wave rolls over and in all from 0.5 to 2 s, the hips' angle, how often the head goes below the hips, the head's time under.
 */
import { readFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { DetachedSurfer, type BodyWaterField } from '../../../../src/physics/DetachedSurfer';
import { FallMuscles } from '../../../../src/physics/fallMuscles';
import { eddyVelocity } from '../../../../src/physics/eddies';
import { hipBend, lean, turned } from './waterTurn';
type Any = any;
const E = process.env, STEP = 1 / 60, D = 180 / Math.PI, SKIN = Number(E.SKIN ?? 0.2), FAST = Number(E.FAST ?? 6.2), SLOW = Number(E.SLOW ?? 2.4), K = Number(E.K ?? 0.65), RISE = Number(E.RISE ?? 0.8), DEEP = Number(E.DEEP ?? 0);
const start = readFileSync(E.ROWS!, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).find((r: Any) => r.parts && !r.on && r.t > 0.05)!;
const eddy = new Vector3(), up = new Vector3(0, 1, 0);
function run(muscles: boolean, yaw: number, clock0: number, still: boolean, trace = false): Any {
  const s = new DetachedSurfer(), turn = new Quaternion().setFromAxisAngle(up, yaw), parts: number[] = [], rates: number[] = [], c = new Vector3(), v = new Vector3(), M = [20, 23, 5, 5, 5, 7.5, 7.5], P = start.parts;
  P.forEach((p: Any, i: number) => { c.addScaledVector(new Vector3(...(p.p as [number, number, number])), M[i] / 73); v.addScaledVector(new Vector3(...(p.v as [number, number, number])), M[i] / 73); });
  P.forEach((p: Any) => { parts.push(...new Vector3(...(p.p as [number, number, number])).sub(c).applyQuaternion(turn).add(new Vector3(0, -0.1, 0)).toArray()); rates.push(...new Vector3(...(p.v as [number, number, number])).sub(v).applyQuaternion(turn).add(v).toArray()); });
  if (muscles) s.muscles = new FallMuscles();
  s.start({ center: new Vector3(0, -0.1, 0), orientation: turn, velocity: v.clone(), angularVelocity: new Vector3(), parts, ...(muscles ? { rates } : {}) });
  let t = 0; const carried = new Vector3();
  const field: BodyWaterField = { sampleAt(p, out) {
    const d = -p.y, share = 1 / (1 + Math.exp((d - SKIN) / 0.025));
    out.surfaceY = 0; out.bedY = -4; out.wet = true; out.outsideDomain = false; out.breaking = 0.3; out.voidFraction = d < 0.6 ? 0.12 : 0;
    // DEEP: the same step spread over this depth instead of the skin.
    out.flow.set(0, RISE * Math.max(0, 1 - t), DEEP > 0 ? SLOW + (FAST - SLOW) * Math.max(0, 1 - d / DEEP) : SLOW + (FAST - SLOW) * share);
    if (K > 0) out.flow.add(eddyVelocity(p.x - carried.x, p.y - carried.y, p.z - carried.z, clock0 + t, K, eddy));
  } };
  let was: number | undefined, net = 0, roll = 0, all = 0, hips = 0, n = 0, over = 0, under = 0, down = false; const q = (i: number) => s.nodes[i].position;
  while (t < 3) {
    if (muscles && !still) carried.addScaledVector(s.waterAround, STEP);
    s.step(STEP, field, { stroke: false, steer: 0 }); t += STEP;
    const l = lean(q(0), q(1)), knees = new Vector3().addVectors(q(5), q(6)).multiplyScalar(0.5).sub(q(0)), trunk = new Vector3().subVectors(q(1), q(0));
    if (t > 0.5 && t <= 2) { if (was !== undefined) { const d = turned(was, l) * D; roll += s.spin(c).x * STEP * D; net += d; all += Math.abs(d); } hips += (hipBend(trunk, q(5).clone().sub(q(0))) + hipBend(trunk, q(6).clone().sub(q(0)))) / 2; n += 1; const low = q(2).y < q(0).y - 0.2; if (low && !down) over += 1; down = low; }
    was = l; if (s.underwater) under += STEP;
    if (trace && Math.round(t / STEP) % 6 === 0) console.log(`${t.toFixed(1)} s trunk ${(l * D).toFixed(0)}° hip joint bent ${hipBend(trunk, knees).toFixed(0)}° head ${q(2).y.toFixed(2)} hips ${q(0).y.toFixed(2)} legs ${q(5).y.toFixed(2)} ${q(6).y.toFixed(2)} speed ${s.nodes[0].velocity.z.toFixed(1)} ${muscles ? `strength ${s.muscles!.strength.toFixed(2)} ${Object.entries(s.muscles!.share).map(([k, x]) => `${k} ${x.toFixed(1)}`).join(' ')}` : ''}`);
  }
  return { net, roll, all, hips: hips / n, over, under };
}
const q = (v: number[], p: number) => { const s = v.slice().sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
if (E.TRACE) run(E.TRACE !== 'today', Number(E.YAW ?? 0) / D, 0, false, true);
else for (const [name, muscles, still] of [['today', false, true], ['muscles', true, false], ['muscles, eddies standing', true, true]] as [string, boolean, boolean][]) {
  const all: Any[] = []; const began = performance.now();
  for (let y = 0; y < 8; y += 1) for (let c = 0; c < 8; c += 1) all.push(run(muscles, (y * Math.PI) / 4, c * 1.7, still));
  const g = (k: string) => all.map((r) => r[k]) as number[];
  console.log(`${name.padEnd(26)} body ${q(g('roll'), 0.5).toFixed(0)} [${q(g('roll'), 0.1).toFixed(0)} ${q(g('roll'), 0.9).toFixed(0)}]° trunk net ${q(g('net'), 0.5).toFixed(0)} [${q(g('net'), 0.1).toFixed(0)} ${q(g('net'), 0.9).toFixed(0)}]° | in all ${q(g('all'), 0.5).toFixed(0)} [${q(g('all'), 0.1).toFixed(0)}]° >=180: ${g('all').filter((x) => x >= 180).length} net>=180: ${g('net').filter((x) => x >= 180).length} of ${all.length} | hip joint bent ${q(g('hips'), 0.5).toFixed(0)}° | head low ${q(g('over'), 0.5)} times | under ${q(g('under'), 0.5).toFixed(2)} s | ${((performance.now() - began) / all.length / 180 * 1000).toFixed(0)} us a step`);
}
