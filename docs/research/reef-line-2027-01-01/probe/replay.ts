/**
 * The steep wall on a recorded sea (`record.ts`), as the game has it today and with the wave's own line (`?reefLine=straight`): where the top, the half height and the foot of the
 * drawn wave stand in every column, how steep it is, and how even the top goes from step to step.
 *
 *   env REC=<recording> MODE=sea|today|line|<metres of reach> OUT=<file.json> [EVERY=6] [FROM= TO=] [LANES=<file.bin>] node replay.mjs
 *
 * `sea`: the sea's own water, no wall. The crest of each wave is followed in the sea's own water, apart from the wall's follower.
 */
import { openSync, writeFileSync, writeSync } from 'node:fs';
import { SteepFaceTracker } from '../../../../src/wave/SteepFaceTracker';
import { STEEP_HEAD, STEEP_LANES, STEEP_LANE_STRIDE, STEEP_SLOTS, STEEP_SLOT_FLOATS, SteepStack, lanesFor, setSteepLanes, type SteepSpot } from '../../../../src/wave/steepMap';
import { RecordedSea } from './sea';

const E = process.env, sea = new RecordedSea(E.REC!), MODE = E.MODE ?? 'today', EVERY = Number(E.EVERY ?? 6), { x0, w, d, z0 } = sea.head;
/** `MODE=35`: the corner stays and the shoulder comes forward to it over 35 m (`?reefLine=35`). */
const REACH = Number(MODE) > 1 ? Number(MODE) : 0;
setSteepLanes(lanesFor(REACH));
const tracker = new SteepFaceTracker(-1, { from: 40, reef: 67, to: -70 });
tracker.halfPace = true;
tracker.line = MODE === 'line' ? 1 : REACH ? 0 : Number(MODE) || 0;
tracker.reach = REACH;
const stack = new SteepStack(), spot: SteepSpot = { z: 0, y: 0 }, r = (v: number, n = 2) => (Number.isFinite(v) ? Number(v.toFixed(n)) : null);
/** One column's front as drawn, from the sea's crest at zc: its top, its half height, its foot (a tenth), the steepest place, and how far its places fold. */
function front(x: number, zc: number, wall: boolean) {
  const n = wall ? stack.at(tracker.map, x) : 0, Z: number[] = [], Y: number[] = [];
  for (let u = -12; u <= 26; u += u > -2 && u < 12 ? 0.1 : 0.25) {
    const y = sea.on(x, zc + u);
    if (n) { stack.put(zc + u, y, spot); Z.push(spot.z); Y.push(spot.y); } else { Z.push(zc + u); Y.push(y); }
  }
  let top = 0;
  for (let k = 0; k < Z.length; k += 1) if (Z[k] > zc - 9 && Z[k] < zc + 8 && (Y[k] > Y[top] || Z[top] <= zc - 9)) top = k;
  let low = top, steep = 0, fold = 0;
  for (let k = top; k < Z.length && Z[k] < Z[top] + 15; k += 1) { if (Y[k] < Y[low]) low = k; if (Y[k] > Y[low] + 0.5 * (Y[top] - Y[low])) break; }
  for (let k = 1; k < Z.length; k += 1) fold = Math.max(fold, Z[k - 1] - Z[k]);
  for (let k = top; k < low; k += 1) if (Z[k + 1] - Z[k] > 1e-4) steep = Math.max(steep, Math.atan2(Y[k] - Y[k + 1], Z[k + 1] - Z[k]) * 180 / Math.PI);
  const falls = (q: number) => { const y = Y[low] + q * (Y[top] - Y[low]); for (let k = top; k < low; k += 1) if (Y[k + 1] <= y) return Z[k] + ((Z[k + 1] - Z[k]) * (Y[k] - y)) / Math.max(1e-9, Y[k] - Y[k + 1]); return NaN; };
  return { z: Z[top], y: Y[top], h: Y[top] - Y[low], a: steep, m: falls(0.5), f: falls(0.1), fold };
}
const W = { from: -100, to: 125 }, XS: number[] = [];
for (let x = W.from; x <= W.to; x += 1) XS.push(x);
/** The waves: each one's crest in the sea's own water, column by column, from the moment it passes z -215 at x 100. */
interface Wave { id: number; z: Float64Array; born: number; gone: boolean; frames: any[] }
const waves: Wave[] = [];
const pick = (x: number, z: number, half: number): number => {
  let best = -9, at = z;
  for (let k = Math.ceil(z - half - z0); k <= Math.floor(z + half - z0); k += 1) { const v = sea.at(x - x0, k); if (v > best && k > 0 && k < d - 1) { best = v; at = k; } }
  if (best === -9) return z;
  const a = sea.at(x - x0, at - 1), b = sea.at(x - x0, at), c = sea.at(x - x0, at + 1), den = a - 2 * b + c;
  return z0 + at + (den < -1e-6 ? Math.max(-0.5, Math.min(0.5, (0.5 * (a - c)) / den)) : 0);
};
const gauge: number[] = [], STARTS = { x: 100, z: E.START ? Number(E.START) : -215, high: sea.head.swell === 'big' ? 1.1 : 0.6 };
const laneFile = E.LANES ? openSync(E.LANES, 'w') : 0;
let last = NaN, ms = 0, same = 0;
const even: any[] = [];
for (let n = 0; n < sea.count; n += 1) {
  sea.load(n);
  const dt = n ? sea.time - last : 1 / 60; last = sea.time;
  if (MODE !== 'sea') { const t = performance.now(); tracker.update(sea, sea.time, dt); ms += performance.now() - t; }
  if (MODE === 'today' && n > 1200) for (let i = 0; i < tracker.lanes.length; i += 1) same = Math.max(same, Math.abs(tracker.lanes[i] - sea.lanes[i]));
  if (laneFile) writeSync(laneFile, new Uint8Array(tracker.lanes.buffer));
  gauge.push(sea.at(STARTS.x - x0, STARTS.z - z0));
  const g = gauge.length - 7;
  if (g > 6 && gauge[g] > STARTS.high * 0.7 && gauge.slice(g - 6, g + 7).every((v) => v <= gauge[g]) && !waves.some((q) => !q.gone && Math.abs(q.z[XS.indexOf(STARTS.x)] - STARTS.z) < 5)) {
    const z = new Float64Array(XS.length).fill(STARTS.z), c = XS.indexOf(STARTS.x);
    z[c] = pick(STARTS.x, STARTS.z, 3);
    for (let i = c + 1; i < XS.length; i += 1) z[i] = pick(XS[i], z[i - 1], 1.6);
    for (let i = c - 1; i >= 0; i -= 1) z[i] = pick(XS[i], z[i + 1], 1.6);
    waves.push({ id: waves.length + 1, z, born: sea.time, gone: false, frames: [] });
  }
  for (const wave of waves) {
    if (wave.gone) continue;
    for (let i = 0; i < XS.length; i += 1) wave.z[i] = pick(XS[i], wave.z[i] + 6.5 * dt, 1.1);
    if (n % 6 === 0) for (let i = 3; i < XS.length - 3; i += 1) {
      const m = Array.from(wave.z.slice(i - 3, i + 4)).sort((a, b) => a - b)[3];
      if (Math.abs(wave.z[i] - m) > 1.5) wave.z[i] = pick(XS[i], m, 1);
    }
    if (wave.z[XS.indexOf(-50)] > -50) { wave.gone = true; continue; }
    if (n % EVERY) continue;
    const f: any = { t: r(sea.time, 3), sea: [], z: [], y: [], h: [], a: [], m: [], f: [], g: [], w: [] };
    let fold = 0;
    XS.forEach((x, i) => {
      const q = front(x, wave.z[i], MODE !== 'sea');
      fold = Math.max(fold, q.fold);
      let share = 0;
      for (let k = 0; k < stack.count && MODE !== 'sea'; k += 1) if (Math.abs(stack.lanes[k].zc - wave.z[i]) < 6) share = Math.max(share, stack.lanes[k].g);
      let white = 0;
      for (let u = -3; u <= 8 && !white; u += 1) if (sea.whiteAt(x, wave.z[i] + u)) white = 1;
      f.sea.push(r(wave.z[i])); f.z.push(r(q.z)); f.y.push(r(q.y)); f.h.push(r(q.h)); f.a.push(r(q.a, 1)); f.m.push(r(q.m)); f.f.push(r(q.f)); f.g.push(r(share)); f.w.push(white);
    });
    f.fold = r(fold, 4);
    f.front = (tracker as any).waves.map((q: any) => {
      let g = 0, d = 0; const head = q.slot * STEEP_SLOT_FLOATS + STEEP_HEAD, near: any = q.lanes.get(Math.round(q.front / 2));
      if (q.slot >= 0) for (let k = 0; k < STEEP_LANES; k += 1) { g = Math.max(g, tracker.lanes[head + k * STEEP_LANE_STRIDE + 6]); d = Math.max(d, Math.abs(tracker.lanes[head + k * STEEP_LANE_STRIDE + 5])); }
      return { id: q.id, front: r(q.front), slot: q.slot, waits: q.waits, g: r(g), d: r(d), z: r(near?.zc), h: r(near ? near.top - near.low : NaN), born: r(q.born), line: r(q.lineZ), slant: r(q.slant, 4), pace: r(q.linePace), up: q.up, lives: r(q.lives ?? 1) };
    });
    wave.frames.push(f);
  }
  // Each lane's drawn crest from step to step (zc + d), for how even it goes.
  if (MODE !== 'sea') {
    const row: number[] = [sea.time];
    for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
      const head = slot * STEEP_SLOT_FLOATS, L = tracker.lanes;
      if (!(L[head + 1] > 0)) continue;
      for (let k = 3; k < STEEP_LANES - 3; k += 1) { const o = head + STEEP_HEAD + k * STEEP_LANE_STRIDE; if (L[o + 6] > 0) row.push(L[head + 6], L[head] + 2 * k, L[o] + L[o + 5], L[o], L[o + 6], L[o + 1], L[o + 5]); }
    }
    even.push(row);
  }
}
sea.close();
writeFileSync(E.OUT!, JSON.stringify({ rec: { swell: sea.head.swell, seed: sea.head.seed, extra: sea.head.extra }, mode: MODE, xs: XS, waves: waves.map(({ id, born, frames }) => ({ id, born, frames })), ...(E.EVEN ? { even } : {}) }));
console.log(`${MODE}: ${waves.length} waves from ${waves.map((q) => q.born.toFixed(1)).join(', ')} s, ${(ms / sea.count).toFixed(3)} ms a step${MODE === 'today' ? `, the game's own lanes within ${same.toExponential(1)} after 20 s` : ''}`);
