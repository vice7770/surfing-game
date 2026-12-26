/**
 * What the wall gives a surfer by changing: the small masses of `felt.ts` on a recorded wave, and what they win or lose split by what changed, seen by
 * somebody who travels with the white: the wall's pace (its crest against an even travel), its height, its form (length, middle, step forward) and its
 * share. Beside it the same mass on the sea's own face, without the wall. Then how unevenly the wall's crest and height go, against the sea's own.
 * Env: WAVE, IN (m/s), OVER (s the mass is watched).
 */
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { emptyTouch } from '../../../../src/physics/SteepPatch';
import { SteepWave } from '../../../../src/dev/steepWave';
import { emptyLane, type SteepLane } from '../../../../src/wave/steepMap';

const E = process.env, bytes = gunzipSync(readFileSync(E.WAVE!)), wave = new SteepWave(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer);
const f = (v: number, n = 1) => v.toFixed(n), at = (v: number[], share: number) => [...v].sort((a, b) => a - b)[Math.min(v.length - 1, Math.floor(share * v.length))], touch = emptyTouch();
// The patch's own working: how a place moves with one part of the lane's change.
const patch = wave.patch as unknown as {
  lane: SteepLane; rate: SteepLane; along: SteepLane; at: { y: number; z: number }; curve: { w: number }; changeY: number; changeZ: number;
  sea: { slopeX: number; slopeZ: number; rate: number }; run(x: number, u: number, out: object): void; shift(by: SteepLane, rise: number, at: object): void;
};
const PARTS = { pace: ['zc'], height: ['top', 'low'], form: ['L', 'm', 'd'], share: ['g'], sea: [] } as const;
type Part = keyof typeof PARTS;
const names = Object.keys(PARTS) as Part[];

const starts: number[] = [];
for (let t = wave.from; t < wave.to - 1.7; t += 0.8) { wave.seek(t); const now = wave.shareAt(wave.front); wave.seek(t + 1.6); if (now > 0.8 && wave.shareAt(wave.front) > 0.8) starts.push(t); }

const STEP = 1 / 960, SUB = 12, dt = STEP / SUB, stiff = 4e5, over = Number(E.OVER ?? 1.6);
interface Row { t: number; ahead: number; come: number; up: number; seconds: number; whole: number; end: number; parts: Record<Part, number>; unsaid: number }
function slide(own: boolean): Row[] {
  const rows: Row[] = [], here = { height: 0, slopeX: 0, slopeZ: 0, rate: 0 };
  for (const t of starts) for (const ahead of [1, 3]) for (const come of (E.IN ?? '3.5,4.5,5.5').split(',').map(Number)) {
    wave.seek(t);
    const c = wave.pace, x = wave.front + ahead * wave.way, go = [(wave.frontAfter(1.2) - wave.front) / 1.2, (wave.crestAfter(1.2) - wave.crestAt(wave.front)) / 1.2];
    const p = [x, 0, (own ? wave.crestAt(x) + patch.lane.L - patch.lane.d : wave.footAt(x)) + 1], v = [go[0], 0, go[1] - come];
    if (own) { wave.surface(p[0], p[2], here); p[1] = here.height; } else p[1] = wave.surfaceAt(p[0], p[2]);
    const parts = Object.fromEntries(names.map((n) => [n, 0])) as Record<Part, number>, by = emptyLane();
    let first = NaN, had = 0, most = 0, given = 0, high = -Infinity, down = false, n = 0, unsaid = 0;
    for (; n * dt < over; n += 1) {
      if (n % SUB === 0 && n > 0) wave.advance(STEP);
      let nx: number, ny: number, nz: number, deep: number, u = 0;
      const offset = (n % SUB) * dt;
      if (own) {
        wave.surface(p[0], p[2], here);
        const size = Math.hypot(here.slopeX, 1, here.slopeZ);
        nx = -here.slopeX / size; ny = 1 / size; nz = -here.slopeZ / size;
        deep = (here.height + here.rate * offset - p[1]) * ny;
      } else {
        if (!wave.patch.touch(p[0], p[1], p[2], offset, touch)) break;
        ({ normalX: nx, normalY: ny, normalZ: nz, deep } = touch);
        u = touch.sourceZ - patch.lane.zc;
      }
      const push = deep > 0 ? stiff * deep : 0;
      had = 0.5 * ((v[0] - go[0]) ** 2 + v[1] ** 2 + (v[2] - go[1]) ** 2) + 9.81 * p[1] + (push ? 0.5 * stiff * deep ** 2 : 0);
      if (n === 0) first = had;
      most = Math.max(most, Math.abs(had - first)); unsaid = Math.max(unsaid, Math.abs(had - first - given));
      if (push > 0) {
        if (own) { const w = push * (here.rate * ny - go[0] * nx - go[1] * nz) * dt; parts.sea += w; given += w; } else {
          patch.run(p[0], u, patch.at);
          const { rate, along, sea } = patch, wet = patch.curve.w < 1;
          for (const name of names) {
            for (const key of Object.keys(by) as (keyof SteepLane)[]) by[key] = 0;
            for (const key of PARTS[name]) by[key] = rate[key] + go[0] * along[key] - (key === 'zc' ? go[1] : 0);
            patch.shift(by, name === 'sea' && wet ? sea.rate + go[0] * sea.slopeX + go[1] * sea.slopeZ : 0, patch.at);
            const w = push * (patch.changeY * ny + patch.changeZ * nz) * dt;
            parts[name] += w; given += w;
          }
        }
      }
      high = Math.max(high, p[1]); if (p[1] < high - 0.4) down = true;
      v[0] += push * nx * dt; v[1] += (push * ny - 9.81) * dt; v[2] += push * nz * dt;
      for (let i = 0; i < 3; i += 1) p[i] += v[i] * dt;
      if (down && p[2] > wave.footAt(p[0]) + 0.5) break;
    }
    const all = 0.005 * c * c;
    for (const name of names) parts[name] /= all;
    rows.push({ t, ahead, come, up: high, seconds: n * dt, whole: most / all, end: (had - first) / all, parts, unsaid: unsaid / all });
  }
  return rows;
}
console.log(`${wave.head.swell} ${wave.head.seed}: ${starts.length} starts from ${f(starts[0])} to ${f(starts[starts.length - 1])} s; in % of half the pace squared`);
for (const own of [false, true]) {
  const rows = slide(own), size = (name: Part) => rows.map((r) => Math.abs(r.parts[name]));
  console.log(`${own ? "the sea's own face" : 'the wall'}: ${rows.length} masses, watched ${f(at(rows.map((r) => r.seconds), 0.5))} s; the largest change ${f(at(rows.map((r) => r.whole), 0.5))} (half), ${f(at(rows.map((r) => r.whole), 0.9))} (nine in ten), ${f(Math.max(...rows.map((r) => r.whole)))}; at the end ${f(at(rows.map((r) => r.end), 0.1))} to ${f(at(rows.map((r) => r.end), 0.9))}; not accounted for ${f(Math.max(...rows.map((r) => r.unsaid)))}`);
  if (!own) console.log(`   by part, half / nine in ten: ${names.map((n) => `${n} ${f(at(size(n), 0.5))} / ${f(at(size(n), 0.9))}`).join(', ')}`);
  if (E.EACH) for (const r of rows) console.log(`   ${f(r.t)} s, ${r.ahead} m ahead, ${r.come} m/s: up to ${f(r.up, 2)} m, ${f(r.seconds, 2)} s, largest ${f(r.whole)}, end ${f(r.end)} = ${names.map((n) => `${n} ${f(r.parts[n])}`).join(', ')}`);
}

// How unevenly it goes, 2 m ahead of the white as that stands at the time: the crest's speed over a tenth of a second, and what is left of it when the even part of one second is taken off.
const lane = emptyLane(), here = { height: 0, slopeX: 0, slopeZ: 0, rate: 0 };
const crest = (x: number, guess: number): [number, number] => { let z = guess, best = -Infinity; for (let s = -2.5; s <= 2.5; s += 0.05) { wave.surface(x, guess + s, here); if (here.height > best) { best = here.height; z = guess + s; } } return [z, best]; };
const series: Record<string, number[]> = { 'the wall: crest, m/s': [], "the sea's own crest, m/s": [], 'the wall: height of the crest, m/s': [], "the sea's own, m/s": [] };
const D = 0.1;
for (let t = starts[0]; t < starts[starts.length - 1] + 1.4; t += D) {
  wave.seek(t);
  const x = wave.front + 2 * wave.way, a = wave.crestAt(x); wave.patch.map.laneAt(0, x, lane); const topA = lane.top, seaA = crest(x, lane.zc);
  wave.advance(D);
  const b = wave.crestAt(x); wave.patch.map.laneAt(0, x, lane); const topB = lane.top, seaB = crest(x, lane.zc);
  series['the wall: crest, m/s'].push((b - a) / D);
  series["the sea's own crest, m/s"].push((seaB[0] - seaA[0]) / D);
  series['the wall: height of the crest, m/s'].push((topB - topA) / D);
  series["the sea's own, m/s"].push((seaB[1] - seaA[1]) / D);
}
for (const name of ['the wall: crest, m/s', "the sea's own crest, m/s"]) console.log(`${name}, every second's mean from ${f(starts[0])} s: ${Array.from({ length: Math.floor(series[name].length / 10) }, (_, i) => f(series[name].slice(10 * i, 10 * i + 10).reduce((a, b) => a + b, 0) / 10)).join(' ')}`);
for (const [name, v] of Object.entries(series)) {
  const smooth = v.map((_, i) => { const part = v.slice(Math.max(0, i - 5), i + 6); return part.reduce((s, x) => s + x, 0) / part.length; }), left = v.map((x, i) => Math.abs(x - smooth[i]));
  console.log(`${name}: ${f(at(v, 0.05), 2)} to ${f(at(v, 0.95), 2)}; about its own second's mean ${f(at(left, 0.5), 2)} (half), ${f(at(left, 0.9), 2)} (nine in ten)`);
}
