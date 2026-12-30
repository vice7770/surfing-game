/**
 * Dev only: every ride given drawn with `?topBody=on` and without: how many pictures differ at all (any joint, any digit), when and by how much, where the clips' shape at the top comes in, and the judder of the hips and the head
 * on the board, and of the ride's own hips: what is left of their way in the board's levelled frame when its mean over 0.1 s each way is taken off, mm RMS (faster than about 4 Hz), in the pictures that differ.
 * Args: states files; EVERY (every n-th picture).
 */
import '../../../../scripts/stability-location';
import { Vector3, Quaternion } from 'three';
import { levelHeading } from '../../../../src/scene/rig/boardFrame';
import { lay, statesOf, type Picture } from './lay';
const every = Number(process.env.EVERY ?? 1), UP = new Vector3(0, 1, 0);
console.log(`${60 / every} pictures a second\nride | pictures (standing) | differ at all, over 1 cm, over 5 | from .. to, s after the stand | hips, head, farthest joint: cm at s | clips' shape at most | judder of hips, head: today, on (mm)`);
for (const file of process.argv.slice(2)) {
  const { stand, frames, name } = statesOf(file), t0 = frames[0].t + stand, a = lay(file, { every }), b = lay(file, { every, switches: { topBody: 'on' } }), boards = new Map<number, number[]>(frames.map((f: any) => [f.t, f.board])), riders = new Map<number, number[]>(frames.map((f: any) => [f.t, f.rider]));
  const apart = (k: string, i: number) => Math.hypot(...a[i].at[k].map((x, j) => x - b[i].at[k][j])) * 100, most: Record<string, [number, number]> = { hips: [0, 0], head: [0, 0] };
  let far: [string, number, number] = ['', 0, 0]; const off: number[] = [], over = [0, 0];
  a.forEach((p, i) => {
    const d = Object.keys(p.at).map((k) => [k, apart(k, i)] as const).sort((x, y) => y[1] - x[1])[0], t = p.t - t0;
    if (d[1] > 0 || Object.keys(p.joints).some((k) => p.joints[k].some((x, j) => x !== b[i].joints[k][j]))) off.push(i);
    if (d[1] > 1) over[0] += 1; if (d[1] > 5) over[1] += 1;
    if (d[1] > far[1]) far = [d[0], d[1], t];
    for (const k in most) if (apart(k, i) > most[k][0]) most[k] = [apart(k, i), t];
  });
  const judder = (rows: Picture[], k: string, places = (p: Picture) => p.at[k]) => {
    const way = rows.map((p) => { const [x, y, z, ...q] = boards.get(p.t)!, nose = levelHeading(new Quaternion(q[0], q[1], q[2], q[3]), true, new Vector3()), left = new Vector3().crossVectors(UP, nose), d = new Vector3(...places(p) as [number, number, number]).sub(new Vector3(x, y, z)); return [d.dot(left), d.y, d.dot(nose)]; });
    const wide = Math.round(6 / every); let sum = 0, n = 0;
    for (const i of off) { if (rows[i].phase !== 'standing' || i < wide || i + wide >= rows.length || rows[i + wide].phase !== 'standing') continue; const near = way.slice(i - wide, i + wide + 1); sum += [0, 1, 2].reduce((s, j) => s + (way[i][j] - near.reduce((q, w) => q + w[j], 0) / near.length) ** 2, 0); n += 1; }
    return n ? (Math.sqrt(sum / n) * 1000).toFixed(1) : '-';
  };
  const say = ([d, t]: readonly [number, number]) => `${d.toFixed(1)}${d ? ` at ${t.toFixed(2)}` : ''}`;
  console.log(`${name} | ${a.length} (${a.filter((p) => p.phase === 'standing').length}) | ${off.length}, ${over[0]}, ${over[1]} | ${off.length ? `${(a[off[0]].t - t0).toFixed(2)} .. ${(a[off.at(-1)!].t - t0).toFixed(2)}` : '-'} | ${say(most.hips)}, ${say(most.head)}, ${far[0]} ${say([far[1], far[2]])} | ${Math.max(...a.map((p) => p.lip.share)).toFixed(2)} -> ${Math.max(...b.map((p) => p.lip.share)).toFixed(2)}, steep ${Math.max(...b.map((p) => p.lip.steep)).toFixed(3)} | ${judder(a, 'hips')}, ${judder(a, 'head')} -> ${judder(b, 'hips')}, ${judder(b, 'head')}; the ride's hips ${judder(b, '', (p) => riders.get(p.t)!.slice(0, 3))}`);
}
