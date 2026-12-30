/** Dev only: every ride given drawn with `?topBody=on` and without: how many pictures differ at all (any joint, any digit), when, and by how much. Args: states files; EVERY. */
import '../../../../scripts/stability-location';
import { lay, statesOf } from './lay';
const every = Number(process.env.EVERY ?? 1);
console.log('ride | pictures (standing) | differ | from .. to, s after the stand | farthest joint, cm');
for (const file of process.argv.slice(2)) {
  const { stand, frames, name } = statesOf(file), t0 = frames[0].t + stand, a = lay(file, { every }), b = lay(file, { every, switches: { topBody: 'on' } });
  let far = 0, at = 0; const off: number[] = [];
  a.forEach((p, i) => {
    const q = b[i], d = Math.max(...Object.keys(p.at).map((k) => Math.hypot(...p.at[k].map((x, j) => x - q.at[k][j]))));
    if (d > 0 || Object.keys(p.joints).some((k) => p.joints[k].some((x, j) => x !== q.joints[k][j]))) off.push(p.t - t0);
    if (d > far) { far = d; at = p.t - t0; }
  });
  console.log(`${name} | ${a.length} (${a.filter((p) => p.phase === 'standing').length}) | ${off.length} | ${off.length ? `${off[0].toFixed(2)} .. ${off.at(-1)!.toFixed(2)}` : '-'} | ${(far * 100).toFixed(1)}${far ? ` at ${at.toFixed(2)}` : ''}`);
}
