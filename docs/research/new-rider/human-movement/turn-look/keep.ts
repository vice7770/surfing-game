/**
 * A stored ride as `src/dev/peopleRides.ts` reads it, for pictures of the game's real surfers. Env: IN (a file of `ride.ts` without its end), WAVE, STANCE, NAME (the plan), OUT (`.json`), FROM, TO (s after the stand).
 */
import { writeFileSync } from 'node:fs';
import { RIDER_SNAPSHOT } from '../../../../../src/wave/SurfZoneRunner';
import { COLUMNS, at, level, rides } from './frames';

const E = process.env, W = COLUMNS.length, n = (v: number, digits = 6): number | null => (Number.isFinite(v) ? Number(v.toFixed(digits)) : null);
for (const ride of rides([E.IN!], (r) => r.wave === Number(E.WAVE) && r.stance === (E.STANCE ?? 'regular') && r.name === E.NAME)) {
  const own = new Map(ride.own), frames: unknown[] = [], first = Number(E.FROM ?? -10), last = Number(E.TO ?? 99);
  for (let i = 0; i < ride.count; i += 1) {
    const f = ride.rows.subarray(i * W, (i + 1) * W), t = f[at.t] - ride.stand!;
    if (t < first || t > last) continue;
    const sea: number[] = [];
    for (let b = -6; b <= 6; b += 1) for (let a = -6; a <= 6; a += 1) sea.push(Number(level(ride, i, f[at.x] + a * 0.5, f[at.z] + b * 0.5).toFixed(4)));
    frames.push({ t: f[at.t], rider: [...f.subarray(1, 1 + RIDER_SNAPSHOT.length)].map((v) => n(v)), board: [...f.subarray(at.x, at.x + 7)].map((v) => n(v, 7)), look: f[at.look], touch: [f[at.touch0], f[at.touch1]], held: [f[at.steer], f[at.l2], f[at.r2]], swing: f[at.pump], began: n(f[at.began]), own: own.get(i) ?? null, stroke: null, white: null, paddle: 0, sea, seaAt: [f[at.x], f[at.z]], cause: ride.fell !== null && t >= ride.fell ? ride.cause : undefined });
  }
  writeFileSync(E.OUT!, JSON.stringify({ zero: ride.stand, stance: ride.stance, rise: new URLSearchParams(ride.address).get('standRise'), frames }));
  console.log(ride.name, ride.stance, ride.wave, frames.length, 'frames, fell', ride.fell);
}
