/** Dev only: what goes on in a ride, every so many ticks, for looking at it. env LOOK=<jsonl> KEY=spec|mid LINE=n FROM TO EVERY (s from its highest nose). */
import { readFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { judgeOf } from './vertical-turn-free';
import { options, wave } from './vertical-turn-plan';
import { FaceRide, FACE_STEP as STEP } from '../src/dev/faceRide';
import { driveBody } from '../src/dev/bodyPlan';
import { createWaterSample } from '../src/physics/SurfWater';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const key = process.env.KEY ?? 'spec', L = readFileSync(process.env.LOOK!, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((l) => l[key]), n = Number(process.env.LINE ?? 0), o = L[n < 0 ? L.length + n : n], spec = o[key], plan = spec.trials.body, base = { ...spec, trials: { ...spec.trials } }; delete base.trials.body;
const run = new FaceRide(base, options, wave), rider = run.session.rider as Any, { board } = run.session; driveBody(run, { plan }); let fell: number | undefined, why = ''; rider.separate = (c: string): void => { if (fell === undefined) { fell = run.time; why = `${c}/${rider.fallTest}`; } };
const judge = judgeOf(run, { clip: true, turn: true, stay: 2, less: {} }), rows: Any[] = [], seen: Any[] = [], q = new Quaternion(), v = new Vector3(), water = createWaterSample(), D = 180 / Math.PI, { side } = run;
while (run.time < 4.8 && fell === undefined) {
  run.step(); rows.push(judge.read()); const h = rider.human.state, c = board.centerOfMass, w = run.water.sampleAt(c.x, c.y, c.z, water); q.copy(board.orientation).conjugate(); const at = v.copy(rider.position).sub(board.position).applyQuaternion(q).toArray(); const rel = v.copy(rider.velocity).sub(board.velocity).applyQuaternion(q).toArray(); const spin = v.copy(board.angularVelocity).applyQuaternion(q).toArray(); const g = v.set(0, 1, 0).applyQuaternion(q).toArray(); const n1 = v.set(w.normalX, w.normalY, w.normalZ).applyQuaternion(q).toArray(); const f = rider.contact?.force, fb = f ? v.set(f.x, f.y, f.z).applyQuaternion(q).divideScalar(rider.mass * 9.81).toArray() : [0, 0, 0];
  const way = v.set(board.velocity.x - w.flowX, board.velocity.y - w.flowY, board.velocity.z - w.flowZ).applyQuaternion(q).toArray();
  seen.push({ t: run.time, c: side * h.across, al: h.along, p: side * (rider.contact?.centreOfPressure?.x ?? 0), at, rel, spin, g, n1, fb, way, sw: side * rider.swing.angle, tw: -side * rider.twistBody.angle, leg: rider.leg.rest, post: rider.postureError, froz: rider.human.frozen, gone: h.gone ?? 0, vy: rider.velocity.y, knee: rider.kneeUsed, fr: rider.frictionUsed });
}
const j = judge.clip(rows, fell, why); console.log(JSON.stringify(j)); const F = Number(process.env.FROM ?? -0.5), G = Number(process.env.TO ?? 1), E = Math.round(Number(process.env.EVERY ?? 0.05) / STEP);
console.log('  s    | nose high | capture press | body across up along | its speed across up along | deck turns pitch yaw roll | up in deck x y z | water up in deck x y z | way side up on | force across up along | lean shoulders legRest posture friction');
seen.forEach((s, i) => { const d = s.t - j.t; if (d < F - 1e-6 || d > G + 1e-6 || Math.round(d / STEP) % E !== 0) return; const f = (x: number, k = 2): string => x.toFixed(k).padStart(k + 4), r = rows[i]; console.log(`${f(d)} | ${f(r.pitch, 0)} ${f(r.high)} | ${f(s.c)} ${f(s.p)} | ${f(side * s.at[0])} ${f(s.at[1])} ${f(s.at[2])} | ${f(side * s.rel[0], 1)} ${f(s.rel[1], 1)} ${f(s.rel[2], 1)} | ${f(s.spin[0] * D, 0)} ${f(s.spin[1] * D, 0)} ${f(s.spin[2] * D, 0)} | ${f(side * s.g[0])} ${f(s.g[1])} ${f(s.g[2])} | ${f(side * s.n1[0])} ${f(s.n1[1])} ${f(s.n1[2])} | ${f(side * s.way[0], 1)} ${f(s.way[1], 1)} ${f(s.way[2], 1)} | ${f(side * s.fb[0])} ${f(s.fb[1])} ${f(s.fb[2])} | ${f(s.sw)} ${f(s.tw)} ${f(s.leg)} ${f(s.post)} ${f(s.fr)}${s.froz ? ' light' : ''}`); });
