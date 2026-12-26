/**
 * The wall as a body feels it on a recorded wave (`src/dev/steepWave.ts`): a small mass without friction that slides up it and down again, with what it has
 * seen from the wave (half its speed squared + g x height); how far the wall 0.3 s on lies from where `SteepPatch.ahead` says it will; and what one
 * question costs. Env: WAVE (the .wave.gz), IN (the speed the masses come at the wall with, m/s, as the wave sees them).
 */
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { SteepPatch, emptyTouch } from '../../../../src/physics/SteepPatch';
import { createWaterSample } from '../../../../src/physics/SurfWater';
import { SteepWave } from '../../../../src/dev/steepWave';
import { STEEP_FLOATS } from '../../../../src/wave/steepMap';

const E = process.env, bytes = gunzipSync(readFileSync(E.WAVE!)), wave = new SteepWave(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer);
const f = (v: number, n = 2) => v.toFixed(n), med = (v: number[]) => [...v].sort((a, b) => a - b)[v.length >> 1], touch = emptyTouch();
console.log(`${wave.head.swell} ${wave.head.seed}: ${f(wave.from, 1)} to ${f(wave.to, 1)} s`);
let from = 0, run = 0, best = 0, start = 0;
for (let t = wave.from; t < wave.to; t += 0.1) { wave.seek(t); if (wave.shareAt(wave.front) > 0.8) { if (!run) from = t; run += 0.1; if (run > best) { best = run; start = from; } } else run = 0; }
console.log(`share over 0.8 at the white from ${f(start, 1)} s for ${f(best, 1)} s`);
wave.seek(start + best / 2);
console.log(`half way: front x ${f(wave.front, 1)}, height ${f(wave.highAt(wave.front))} m, crest z ${f(wave.crestAt(wave.front), 1)}, foot ${f(wave.footAt(wave.front), 1)}`);

// The wave moves on 960 times a second here: at 60 the surface is put right by a millimetre a step, which a mass on so hard a wall feels.
const WAVE_STEP = 1 / 960, SUB = Number(E.SUB ?? 12), dt = WAVE_STEP / SUB, stiff = 4e5, offs: number[] = [], steady: number[] = [];
for (let begin = start; begin < start + best - 1.6; begin += 0.8) for (const ahead of [1, 3]) for (const come of (E.IN ?? '3.5,4.5').split(',').map(Number)) {
  wave.seek(begin);
  // Beside the white, a metre ahead of the foot; along the shore it goes with the white, so that it stays by the whole wall.
  const c0 = wave.pace, x = wave.front + ahead * wave.way, p = [x, 0, wave.footAt(x) + 1], v = [(wave.frontAfter(1.2) - wave.front) / 1.2, 0, c0 - come];
  p[1] = wave.surfaceAt(p[0], p[2]);
  // The wall travels with the white: along the shore as fast as that runs, toward the beach as its crest there does. Seen from there a wall that keeps its shape stands still.
  const go = [v[0], (wave.crestAfter(1.2) - wave.crestAt(wave.front)) / 1.2];
  v[2] = go[1] - come;
  let first = NaN, off = 0, high = -Infinity, work = 0, plain = 0, down = false;
  for (let n = 0; n * dt < 1.6; n += 1) {
    if (n % SUB === 0 && n > 0) wave.advance(WAVE_STEP);
    const hit = wave.patch.touch(p[0], p[1], p[2], (n % SUB) * dt, touch), push = hit && touch.deep > 0 ? stiff * touch.deep : 0;
    if (!hit) break;
    const now = 0.5 * ((v[0] - go[0]) ** 2 + v[1] ** 2 + (v[2] - go[1]) ** 2) + 9.81 * p[1] + (push ? 0.5 * stiff * touch.deep ** 2 : 0);
    if (n === 0) first = now;
    off = Math.max(off, Math.abs(now - first - work)); plain = Math.max(plain, Math.abs(now - first));
    // What the wall gives by moving otherwise than with the white: its growing, its fading and its changes of pace.
    work += push * (touch.square - go[0] * touch.normalX - go[1] * touch.normalZ) * dt;
    high = Math.max(high, p[1]); if (p[1] < high - 0.4) down = true;
    v[0] += push * touch.normalX * dt; v[1] += (push * touch.normalY - 9.81) * dt; v[2] += push * touch.normalZ * dt;
    for (let i = 0; i < 3; i += 1) p[i] += v[i] * dt;
    if (down && p[2] > wave.footAt(p[0]) + 0.5) break;
  }
  const square = 0.5 * c0 * c0;
  if (E.EACH) console.log(`from ${f(begin, 1)} s, ${ahead} m ahead of the white, at ${come} m/s: up to ${f(high)} m, ${down ? 'and down again' : 'not down again'}, ${f((100 * plain) / square, 1)} %, counted ${f((100 * off) / square, 1)} %`);
  if (down) { offs.push((100 * off) / square); steady.push((100 * plain) / square); }
}
console.log(`${offs.length} masses up and down: seen from the white they keep what they have (against half its pace squared) within ${f(med(steady), 1)} % (half of them), ${f(Math.max(...steady), 1)} % at most; with the wave's own changes counted in, ${f(med(offs), 1)} %, ${f(Math.max(...offs), 1)} % at most`);

// The wall 0.3 s on.
const guess = new SteepPatch({ surface: (x, z, out) => wave.surface(x, z - wave.pace * 0.3, out), flow: (x, z, out) => wave.flow(x, z - wave.pace * 0.3, out), bed: (x, z) => wave.bed(x, z) }), lanes = new Float64Array(STEEP_FLOATS), miss: number[] = [], turned: number[] = [], other = emptyTouch();
for (let t = start; t < start + best - 0.4; t += 0.1) {
  wave.seek(t); guess.set(wave.patch.ahead(0.3, lanes), lanes, 0);
  const said: [number, number, number, number][] = [];
  for (const a of [2, 4, 6]) for (const s of [0.3, 0.6, 0.9]) { const x = wave.front + (a + 2) * wave.way, z = wave.crestAt(x) + wave.pace * 0.3 + s * (wave.footAt(x) - wave.crestAt(x)); const y = guess.heightAt(x, z); if (Number.isFinite(y) && guess.touch(x, y, z, 0, other)) said.push([x, y, z, Math.acos(other.normalY)]); }
  wave.seek(t + 0.3);
  for (const [x, y, z, tilt] of said) if (wave.patch.touch(x, y, z, 0, touch)) { miss.push(100 * Math.abs(touch.deep)); turned.push((Math.abs(Math.acos(touch.normalY) - tilt) * 180) / Math.PI); }
}
console.log(`0.3 s ahead: the wall within ${f(med(miss), 0)} cm and ${f(med(turned), 0)} degrees (half), ${f([...miss].sort((a, b) => a - b)[Math.floor(0.9 * miss.length)], 0)} cm and ${f([...turned].sort((a, b) => a - b)[Math.floor(0.9 * turned.length)], 0)} degrees (nine in ten), ${miss.length} places`);

const sample = createWaterSample(); wave.seek(start + best / 2);
const x = wave.front + 2 * wave.way, z0 = wave.crestAt(x), z1 = wave.footAt(x) + 1; let sum = 0;
for (const N of [20000, 200000]) { const began = performance.now(); for (let n = 0; n < N; n += 1) { const z = z0 + ((z1 - z0) * (n % 97)) / 97; wave.patch.touch(x + 0.01 * (n % 50), 0.4, z, 0, touch); sum += touch.deep; } console.log(`${N} questions: ${f((1000 * (performance.now() - began)) / N)} microseconds each`); }
wave.sampleAt(x, 0.2, 0.5 * (z0 + z1), sample); console.log(sum > 1e9 ? '' : `a sample on the wall: ${JSON.stringify(sample, (_k, v) => (typeof v === 'number' ? Math.round(1000 * v) / 1000 : v))}`);
