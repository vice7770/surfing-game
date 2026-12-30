/**
 * Dev only: the turn at the top on every body: from `FROM` to `TO` s after the stand (10.9 to 11.3), with topBody=on: the most the rear upper arm points behind the chest, the fastest shoulder and elbow of either arm (rad/s), and how near the
 * rear palm comes to the middle line of a leg (cm; a thigh is about 8 thick there, a shin 5) and to the line up the trunk (cm). Args: states files; BODIES (1,2,3,4,5), SWITCHES (json), REAR (right).
 */
import '../../../../scripts/stability-location';
import { Vector3 } from 'three';
import { lay, statesOf, type Picture } from '../../draw-top-2026-12-30/tools/lay';
const E = process.env, from = Number(E.FROM ?? 10.9), to = Number(E.TO ?? 11.3), rear = E.REAR ?? 'right', r = rear === 'left' ? 0 : 1, f = (x: number, d = 0) => x.toFixed(d).padStart(5), v = (a: number[]) => new Vector3(a[0], a[1], a[2]);
const off = (p: Vector3, a: Vector3, b: Vector3) => { const line = b.clone().sub(a), u = Math.max(0, Math.min(1, p.clone().sub(a).dot(line) / line.lengthSq())); return a.clone().addScaledVector(line, u).distanceTo(p) * 100; };
console.log('ride, body | rear arm behind | fastest shoulder, elbow | rear palm from a thigh, a shin, the trunk');
for (const file of process.argv.slice(2)) for (const n of (E.BODIES ?? '1,2,3,4,5').split(',')) {
  const { stand, frames, name } = statesOf(file), t0 = frames[0].t + stand, P = lay(file, { body: `public/assets/surfers/new/surfer${n}.glb`, switches: JSON.parse(E.SWITCHES ?? '{"topBody":"on"}') }).filter((p: Picture) => p.phase === 'standing' && p.t - t0 >= from && p.t - t0 <= to);
  const most = (g: (p: Picture) => number) => Math.max(...P.map(g).filter(Number.isFinite)), least = (g: (p: Picture) => number) => -most((p) => -g(p)), S = ['left', 'right'], palm = (p: Picture) => v(p.at[`palm ${rear}`]);
  const middle = (p: Picture, k: string) => v(p.at[`${k} left`]).add(v(p.at[`${k} right`])).multiplyScalar(0.5);
  console.log(`${name.padEnd(12)} ${n} |${f(most((p) => p.arm[r].behind))} |${f(most((p) => Math.max(...S.map((s) => p.fast[`shoulder ${s}`]))), 1)}${f(most((p) => Math.max(...S.map((s) => p.fast[`elbow ${s}`]))), 1)} |${f(least((p) => Math.min(...S.map((s) => off(palm(p), v(p.at[`hip ${s}`]), v(p.at[`knee ${s}`]))))), 1)}${f(least((p) => Math.min(...S.map((s) => off(palm(p), v(p.at[`knee ${s}`]), v(p.at[`ankle ${s}`]))))), 1)}${f(least((p) => off(palm(p), middle(p, 'hip'), middle(p, 'shoulder'))), 1)}`);
}
