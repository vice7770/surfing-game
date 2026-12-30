/** `judge.ts`'s count on rides that `flat.ts` or `top.ts` wrote down (RUNS: their paths without the ending): one line a ride, to be laid beside `both-views.py`'s. */
import { readFileSync } from 'node:fs';
import { DEG, wrap } from '../../../../../scripts/timing-moments';
import type { Any } from '../../top-turn/tools/sea';
import { judge, type Tick } from './judge';

for (const run of process.env.RUNS!.split(',')) {
  const L = readFileSync(`${run}.jsonl`, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l) as Any), cols = L[0].columns as string[], W = cols.length, buf = readFileSync(`${run}.f32`), all = new Float32Array(buf.buffer, buf.byteOffset, buf.byteLength / 4), c = Object.fromEntries(cols.map((k, i) => [k, i])) as Record<string, number>;
  for (const d of L) if (d.kind === 'ride' && d.count) {
    const g = (i: number, k: string): number => all[(d.at + i) * W + c[k]], rows: Tick[] = []; let b = -1, fell = d.count;
    for (let i = 0; i < d.count; i += 1) {
      const [x, y, z, w] = ['qx', 'qy', 'qz', 'qw'].map((k) => g(i, k)), nx = 2 * (x * z + w * y), ny = 2 * (y * z - w * x), nz = 1 - 2 * (x * x + y * y), above = Math.atan2(-nz, -nx) * DEG, last = rows[i - 1];
      rows.push({ t: g(i, 't'), nose: Math.atan2(ny, -nx) * DEG, above: last ? last.above + wrap(above - last.above) : above, seen: Math.hypot(nx, ny), load: g(i, 'load'), face: g(i, 'face'), ahead: g(i, 'ahead'), pace: Math.hypot(g(i, 'vx') - g(i, 'flowx'), g(i, 'vy') - g(i, 'flowy'), g(i, 'vz') - g(i, 'flowz')), body: Math.atan2(g(i, 'hz') - g(i, 'z'), g(i, 'hy') - g(i, 'y')) * DEG, hips: -1, chest: -1, tail: c.tailUnder === undefined ? 1 : g(i, 'tailUnder') });
      if (b < 0 && g(i, 'snap') > 0.5) b = i; if (d.fell !== null && fell === d.count && g(i, 't') >= d.fell) fell = i;
    }
    if (b < 0 || b >= fell) { console.log(JSON.stringify([run.split('/').pop(), d.name, d.arm, null])); continue; }
    const v = judge(rows, b, fell); console.log(JSON.stringify([run.split('/').pop(), d.name, d.arm, +v.nose.toFixed(2), v.level ? 1 : 0, v.whole ? 1 : 0, v.to45 === undefined ? null : +v.to45.toFixed(2), +v.high.toFixed(2), v.good ? 1 : 0, v.loose ? 1 : 0, v.pass ? 1 : 0, v.both45 === undefined ? null : +v.both45.toFixed(2)]));
  }
}
