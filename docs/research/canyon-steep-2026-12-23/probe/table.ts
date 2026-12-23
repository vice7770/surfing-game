/**
 * Step 1's table: the steep face (`SteepFaceTracker`, `SteepMap`) followed over a recorded sea, every step, and measured beside the white.
 * Env: REC (recording without extension), OUT (a file of rows and sections), SHOW (times to write the sections of), WAVE.
 */
import { writeFileSync } from 'node:fs';
import { SteepFaceTracker } from '../../../../src/wave/SteepFaceTracker';
import { STEEP_SLOTS, STEEP_HEAD, STEEP_LANES, STEEP_LANE_STRIDE, STEEP_SLOT_FLOATS, emptyLane, steepHeight, steepPlace, type SteepPoint } from '../../../../src/wave/steepMap';
import { RecordedSea } from './sea';

const E = process.env, sea = new RecordedSea(E.REC!), way = -1 as const;
const tracker = new SteepFaceTracker(way, { from: 40, reef: 67, to: -70 }), { map } = tracker;
const lane = emptyLane(), point: SteepPoint = { z: 0, q: 0, w: 0 };
const DEG = 180 / Math.PI;
const PLACES = [0, 2, 4, 6, 8, 12];
const show = (E.SHOW ?? '').split(',').filter(Boolean).map(Number);
const rows: any[] = [], sections: any[] = [];

/** The face at x: its points, and what is read off them. */
function section(slot: number, x: number, keep = false) {
  if (!map.laneAt(slot, x, lane)) return undefined;
  const P: number[][] = [];
  for (let u = -14; u <= lane.L + 14; u += u < -2 || u > lane.L + 1 ? 0.5 : 0.05) {
    steepPlace(lane, u, point);
    const own = sea.eta(x, lane.zc + u);
    P.push([point.z, steepHeight(lane, point, own), lane.zc + u, u, own]);
  }
  const H = lane.top - lane.low, face = P.filter((p) => p[3] >= 0 && p[3] <= lane.L);
  const at = (q: number) => { const y = lane.low + q * H; for (let i = 1; i < face.length; i += 1) if (face[i][1] <= y) return face[i][0]; return NaN; };
  const deg = (a: number, b: number) => Math.atan2(H * (b - a), at(a) - at(b)) * DEG;
  let steepest = 0, folds = 0, own = 0, bump = 0;
  for (let i = 1; i < P.length; i += 1) if (P[i][0] <= P[i - 1][0]) folds += 1;
  for (let i = 2; i < face.length; i += 1) steepest = Math.max(steepest, Math.atan2(face[i - 2][1] - face[i][1], face[i][0] - face[i - 2][0]) * DEG);
  // A step up again on the way down the face, m.
  for (let i = 1, least = Infinity; i < face.length; i += 1) { least = Math.min(least, face[i][1]); bump = Math.max(bump, face[i][1] - least); }
  for (let u = 0; u < lane.L; u += 0.5) own = Math.max(own, Math.atan(sea.eta(x, lane.zc + u) - sea.eta(x, lane.zc + u + 1)) * DEG);
  // The tightest bend of the lower half, m.
  let bend = 0; for (let i = 8; i < face.length - 8; i += 2) { const q = (face[i][1] - lane.low) / H; if (q > 0.5 || q < 0.05) continue; const a = face[i - 8], b = face[i], c = face[i + 8], s1 = Math.atan2(a[1] - b[1], b[0] - a[0]), s2 = Math.atan2(b[1] - c[1], c[0] - b[0]); bend = Math.max(bend, (s1 - s2) / (0.5 * (Math.hypot(a[0] - b[0], a[1] - b[1]) + Math.hypot(c[0] - b[0], c[1] - b[1])))); }
  return { H, g: lane.g, d: lane.d, L: lane.L, m: lane.m, c: lane.c, low3: deg(0.05, 0.33), mid3: deg(0.33, 0.66), top3: deg(0.66, 0.95), steepest, foot: at(0.05) - at(0.999), own, folds, bump, radius: 1 / bend, zc: lane.zc, ...(keep ? { P: P.map((p) => p.map((v) => Math.round(v * 1000) / 1000)) } : {}) };
}

let ms = 0, folds = 0, edge = 0, last = Number.NaN;
const lead: Record<number, number[]> = {};
for (let n = 0; n < sea.count; n += 1) {
  sea.load(n);
  const dt = n ? sea.time - last : 1 / 60; last = sea.time;
  const from = performance.now(); tracker.update(sea, sea.time, dt); ms += performance.now() - from;
  const waves = tracker.read();
  for (const wave of waves) {
    if (!(map.count(wave.slot) > 0)) { rows.push({ t: sea.time, wave: wave.id, a: 0, front: wave.front, lead: wave.lead, g: 0, idle: 1 }); continue; }
    const o = wave.slot * STEEP_SLOT_FLOATS + STEEP_HEAD + 6;
    for (const k of [0, 1, 2, STEEP_LANES - 3, STEEP_LANES - 2, STEEP_LANES - 1]) edge = Math.max(edge, tracker.lanes[o + k * STEEP_LANE_STRIDE]);
    // The drawn foam's own leading end on this crest: the front's wave nearest ahead or behind.
    const drawn = sea.fronts(n).filter((f) => f[1] === 1).map((f) => f[3]).sort((p, q) => Math.abs(p - wave.front) - Math.abs(q - wave.front))[0];
    for (const a of PLACES) {
      const s = section(wave.slot, wave.front + way * a, false);
      if (!s) continue;
      folds += s.folds;
      rows.push({ t: sea.time, wave: wave.id, a, front: wave.front, lead: wave.lead, drawn, ...s });
    }
  }
  for (const T of show) if (Math.abs(sea.time - T) < 1 / 120) for (const wave of waves) if (map.count(wave.slot) > 0 && (!E.WAVE || Number(E.WAVE) === wave.id)) sections.push({ t: sea.time, wave: wave.id, front: wave.front, at: PLACES.map((a) => ({ a, ...section(wave.slot, wave.front + way * a, true) })) });
}
if (E.OUT) writeFileSync(E.OUT, JSON.stringify({ rec: { swell: sea.head.swell, seed: sea.head.seed, hold: sea.head.hold, pace: sea.head.pace }, rows, sections }));

const med = (v: number[]) => { const s = v.filter((q) => q === q).sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : NaN; }, f = (v: number, n = 1) => (v === v ? v.toFixed(n) : '-');
console.log(`${sea.head.swell} ${sea.head.seed}: ${sea.count} steps, crossings ${folds}, share left at the outer lanes ${edge.toFixed(3)}, ${(ms / sea.count).toFixed(3)} ms a step`);
for (const id of [...new Set(rows.map((r) => r.wave))]) {
  const all = rows.filter((r) => r.wave === id && r.a === 0), on = all.filter((r) => r.g > 0.8);
  const whole = on.length / 60;
  console.log(`wave ${id}: ${f(all[0].t)}-${f(all.at(-1).t)} s, front ${f(all[0].front)} to ${f(all.at(-1).front)}, most share ${f(Math.max(...all.map((r) => r.g)), 2)}; whole ${f(whole)} s${on.length ? ` (${f(on[0].t)} to ${f(on.at(-1).t)} s, x ${f(on[0].front)} to ${f(on.at(-1).front)}, ${f((on[0].front - on.at(-1).front) / Math.max(0.1, on.at(-1).t - on[0].t))} m/s; the drawn foam ${f(med(on.map((r) => (r.front - r.drawn) * way)))} m behind)` : ''}`);
  if (whole < 1) continue;
  const times = new Set(on.map((r) => r.t));
  for (const a of PLACES) { const r = rows.filter((q) => q.wave === id && q.a === a && times.has(q.t)); if (r.length) console.log(`   ${String(a).padStart(2)} m: height ${f(med(r.map((q) => q.H)), 2)}, share ${f(med(r.map((q) => q.g)), 2)}, thirds ${['low3', 'mid3', 'top3', 'steepest'].map((k) => f(med(r.map((q) => q[k])), 0)).join(' / ')} (own ${f(med(r.map((q) => q.own)), 0)}), foot ${f(med(r.map((q) => q.foot)))} m, radius ${f(med(r.map((q) => q.radius)))} m, crest forward ${f(med(r.map((q) => q.d)))} m, in ${f(med(r.map((q) => q.c)))} m/s, rise on the way down ${f(1000 * Math.max(...r.map((q) => q.bump)), 0)} mm`); }
}
