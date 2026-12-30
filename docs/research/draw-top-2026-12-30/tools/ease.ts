/** Dev only: how fast and how smoothly the hips go over the board (its levelled frame): the ride's own, today's drawing, and `?topBody=on` as it is or with other settings. Args: states:from:to…; V (JSON: name to `TOP_BODY` entries). */
import '../../../../scripts/stability-location';
import { Quaternion, Vector3 } from 'three';
import { levelHeading } from '../../../../src/scene/rig/boardFrame';
import { TOP_BODY } from '../../../../src/scene/rig/topBody';
import { lay, statesOf } from './lay';
const UP = new Vector3(0, 1, 0);
const VARIANTS: Record<string, any> = JSON.parse(process.env.V ?? '{"now":{}}'), base = { ...TOP_BODY };
const rides = process.argv.slice(2).map((x) => { const [file, from, to] = x.split(':'); return [file, +from, +to] as const; });
for (const [file, from, to] of rides) {
  const { stand, frames, name } = statesOf(file), t0 = frames[0].t + stand;
  const board = new Map<number, any>(frames.map((f: any) => [f.t, f]));
  const line = (what: string, rows: any[], at: (q: any) => number[]) => {
    const way = rows.map((q) => { const f = board.get(q.t), [x, y, z, ...o] = f.board, nose = levelHeading(new Quaternion(o[0], o[1], o[2], o[3]), true, new Vector3()), left = new Vector3().crossVectors(UP, nose), d = new Vector3(...(at(q) as [number, number, number])).sub(new Vector3(x, y, z)); return [d.dot(left), d.y, d.dot(nose)]; });
    let v = 0, a = 0, sum = 0, n = 0;
    for (let i = 1; i + 1 < rows.length; i += 1) { const t = rows[i].t - t0; if (t < from || t > to) continue; const dt = rows[i].t - rows[i - 1].t, sp = way[i].map((x, k) => (x - way[i - 1][k]) / dt), ac = way[i].map((x, k) => (way[i + 1][k] - 2 * x + way[i - 1][k]) / dt / dt); v = Math.max(v, Math.hypot(...sp)); a = Math.max(a, Math.hypot(...ac)); sum += Math.hypot(...ac) ** 2; n += 1; }
    let off = 0, mean = 0, m = 0; rows.forEach((q) => { const t = q.t - t0; if (t < from || t > to) return; const r = board.get(q.t).rider, d = Math.hypot(...at(q).map((x, k) => x - r[k])); off = Math.max(off, d); mean += d; m += 1; });
    console.log(`${name.padEnd(18)} ${what.padEnd(26)} speed ${v.toFixed(2)} m/s, acceleration most ${a.toFixed(0)} rms ${Math.sqrt(sum / n).toFixed(1)} m/s2, off the ride's hips mean ${((mean / m) * 100).toFixed(1)} most ${(off * 100).toFixed(1)} cm`);
  };
  const today = lay(file);
  line("the ride's", today, (q) => board.get(q.t).rider.slice(0, 3)); line('today', today, (q) => q.at.hips);
  for (const [k, v] of Object.entries(VARIANTS)) { Object.assign(TOP_BODY as any, base, v); line(k, lay(file, { switches: { topBody: 'on' } }), (q) => q.at.hips); }
}
