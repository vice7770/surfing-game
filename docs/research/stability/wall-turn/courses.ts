/**
 * How a wall runs over the sea: the white's end along the beach, the crest toward it, how high the wall is and how much of its shape it has, so far along from the white.
 *   env WAVEGZ=<file.wave.gz> AT=<from s>,<from s>… [FOR=3] node dist/wall-turn/courses.mjs
 */
import { r, wave } from './wholeRide';

const w = wave!, SPOTS = [1, 3, 5, 8, 12, 16], long = Number(process.env.FOR ?? 3), P = 0.3;
for (const t0 of (process.env.AT ?? '').split(',').map(Number)) {
  console.log(`from ${t0} s: t | white runs along, m/s | crest comes at a fixed place, m/s | crest's slant, deg | high m at ${SPOTS.join(', ')} m | share of the shape there`);
  for (let t = t0; t <= t0 + long + 1e-9; t += 0.5) {
    const a = Math.max(w.from, t - P / 2), b = Math.min(w.to, t + P / 2), at = (q: number): { front: number; z: (x: number) => number } => { w.seek(q); const front = w.front; return { front, z: (x) => w.crestAt(x) }; };
    w.seek(t); const f = w.front, xs = SPOTS.map((s) => f + w.way * s), high = xs.map((x) => w.highAt(x)), part = xs.map((x) => w.shareAt(x)), slant = (Math.atan2(w.crestAt(xs[2]) - w.crestAt(xs[0]), 4) * 180) / Math.PI;
    const A = at(a), fa = A.front, za = xs.map((x) => A.z(x)), B = at(b), fb = B.front, zb = xs.map((x) => B.z(x));
    console.log(`  ${r(t, 2)} | ${r((w.way * (fb - fa)) / (b - a), 1)} | ${xs.map((_, i) => r((zb[i] - za[i]) / (b - a), 1)).join(' ')} | ${r(slant, 0)} | ${high.map((x) => r(x, 2)).join(' ')} | ${part.map((x) => r(x, 2)).join(' ')}`);
  }
}
