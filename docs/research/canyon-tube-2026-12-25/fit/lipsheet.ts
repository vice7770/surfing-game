/** A first look at Way A in numbers: the runs' lip as a sheet of its own on the approved wall of a recorded sea. Env REC, AT (seconds, commas), OUT, WAVE. Nothing here is the game's. */
import { readFileSync, writeFileSync } from 'node:fs';
import { SteepFaceTracker } from 'STEEP_WALL_BRANCH/src/wave/SteepFaceTracker';
import { emptyLane } from 'STEEP_WALL_BRANCH/src/wave/steepMap';
import { RecordedSea } from 'STEEP_WALL_BRANCH/docs/research/canyon-steep-2026-12-23/probe/sea';
const E = process.env, book = JSON.parse(readFileSync(E.BOOK!, 'utf8')), { rows: ROWS, tip: TIP, ps, cases } = book, AGES = ps.length;
const table = new Float64Array(cases.length * AGES * ROWS * 2); cases.forEach((c: any, n: number) => c.at.forEach((a: any, i: number) => a.forEach((r: any, j: number) => { table[2 * ((n * AGES + i) * ROWS + j)] = r[0]; table[2 * ((n * AGES + i) * ROWS + j) + 1] = r[1]; })));
const smooth = (t: number) => { const s = Math.min(1, Math.max(0, t)); return s * s * (3 - 2 * s); };
const SHOULDER = 0.08;
const wallAhead = (p: number, H: number) => { const ang = ((65 + 15 * Math.min(1, Math.max(0, (H - 1.2) / 0.6))) * Math.PI) / 180, r = 1 - Math.cos(ang), h = (1 - SHOULDER) / r, s = SHOULDER / r, l = Math.sin(ang) / r, q = Math.max(0, 1 - p); return p <= SHOULDER ? Math.sqrt(Math.max(0, p * (2 * s - p))) : l - Math.sqrt(Math.max(0, q * (2 * h - q))); };
export interface Passed { t: number; H: number; low: number; over: number }
const STEP = 0.25, sheet = new Float32Array(3 * 64 * ROWS * 4);
/** The sheet of one wave at `t`: stations every STEP m from the white's end back. Returns how many. */
function lip(map: any, slot: number, front: number, t: number, passed: Map<number, Passed>, lane: any, out: Float32Array): number {
  let n = 0;
  for (let x = Math.ceil(front / STEP) * STEP; n < 64; x += STEP) {
    const k = Math.floor(x / 2) * 2, a = passed.get(k), b = passed.get(k + 2), f = (x - k) / 2;
    if (!b && !a) break;
    const pa = a ?? b!, pb = b ?? a!, since = Math.max(0, t - (pa.t + f * (pb.t - pa.t))), H0 = pa.H + f * (pb.H - pa.H), low = pa.low + f * (pb.low - pa.low), over = pa.over + f * (pb.over - pa.over);
    let c = 0; while (c < cases.length - 2 && over > cases[c + 1].over) c += 1;
    const w = Math.min(1.15, Math.max(0, (over - cases[c].over) / (cases[c + 1].over - cases[c].over))), T = Math.sqrt(H0) * (cases[c].T_rootH * (1 - w) + cases[c + 1].T_rootH * w), p = since / T;
    if (p > cases[c].lands * (1 - w) + cases[c + 1].lands * w) break;
    if (!map.laneAt(slot, x, lane)) break;
    const grows = smooth((over - 0.8) / 0.12) * smooth(p / 0.25), q = (p / ps[AGES - 1]) * (AGES - 1), i = Math.min(AGES - 2, Math.floor(q)), s = q - i, H = H0 * (1 - 0.07 * smooth(p / 1.15));
    const o0 = 2 * (c * AGES + i) * ROWS, o1 = o0 + 2 * ROWS, q0 = o0 + 2 * AGES * ROWS, q1 = q0 + 2 * ROWS;
    // How far the underside's end stands off the wall: taken off the underside from the tip on, so that the lip always ends in the wall.
    const at = (j: number, d: number) => (1 - w) * ((1 - s) * table[o0 + 2 * j + d] + s * table[o1 + 2 * j + d]) + w * ((1 - s) * table[q0 + 2 * j + d] + s * table[q1 + 2 * j + d]);
    const endY = at(ROWS - 1, 1), off = at(ROWS - 1, 0) - wallAhead(1 - endY, H);
    for (let j = 0; j < ROWS; j += 1) {
      const y = at(j, 1), z = at(j, 0) - off * smooth((j - TIP) / (ROWS - 1 - TIP)), on = wallAhead(1 - Math.min(1, y), H), g = grows, o = 4 * (n * ROWS + j);
      out[o] = x; out[o + 1] = low + H * y; out[o + 2] = lane.zc + lane.d + H * (on + (z - on) * g); out[o + 3] = p;
    }
    n += 1;
  }
  return n;
}
const sea = new RecordedSea(E.REC!), tracker = new SteepFaceTracker(-1, { from: 40, reef: 67, to: -70 }), { map } = tracker, lane = emptyLane(), waves = new Map<number, Map<number, Passed>>(), at = E.AT!.split(',').map(Number), out: any[] = []; let last = NaN, spent = 0, asked = 0;
for (let n = 0; n < sea.count; n += 1) {
  sea.load(n); const dt = n ? sea.time - last : 1 / 60; last = sea.time; tracker.update(sea, sea.time, dt);
  for (const w of tracker.read()) {
    if (!(map.count(w.slot) > 0)) continue;
    let passed = waves.get(w.id); if (!passed) waves.set(w.id, (passed = new Map()));
    for (let x = Math.ceil(w.front / 2) * 2; x <= w.front + 4; x += 2) if (!passed.has(x) && map.laneAt(w.slot, x, lane) && lane.g > 0.9) passed.set(x, { t: sea.time - (x - w.front) / Math.max(3, w.speed), H: lane.top - lane.low, low: lane.low, over: (lane.top - lane.low) / sea.stillDepthAt(x, lane.zc + lane.d) });
    const t0 = performance.now(), count = lip(map, w.slot, w.front, sea.time, passed, lane, sheet); if (count) { spent += performance.now() - t0; asked += 1; }
    if (w.id === Number(E.WAVE) && at.some((q) => Math.abs(q - sea.time) < 1 / 120)) {
      const wall: number[][] = [];
      for (let x = Math.floor(w.front) - 14; x <= w.front + 16; x += 0.5) if (map.laneAt(w.slot, x, lane)) wall.push([x, lane.zc + lane.d, lane.low, lane.top, lane.L, lane.g, lane.m]);
      out.push({ t: sea.time, front: w.front, v: w.speed, stations: count, rows: ROWS, tip: TIP, sheet: Array.from(sheet.subarray(0, 4 * count * ROWS), (v) => Math.round(v * 1e4) / 1e4), wall });
      const s = (n: number, j: number, d: number) => sheet[4 * (n * ROWS + j) + d]; let kink = 0; for (let i = 1; i < count - 1; i += 1) for (let j = 0; j < ROWS; j += 1) kink = Math.max(kink, Math.abs(s(i - 1, j, 2) - 2 * s(i, j, 2) + s(i + 1, j, 2)), Math.abs(s(i - 1, j, 1) - 2 * s(i, j, 1) + s(i + 1, j, 1)));
      console.log('t', sea.time.toFixed(2), 'front', w.front.toFixed(1), 'pace', w.speed.toFixed(1), 'stations', count, '=', (count * STEP).toFixed(1), 'm; last share of the fall', s(count - 1, 0, 3)?.toFixed(2), '| lip ahead of its crest', [2, 8, 14, 20, count - 1].filter((q) => q < count).map((q) => (s(q, TIP, 2) - s(q, 0, 2)).toFixed(2)).join(' '), '| largest corner between neighbours', (100 * kink).toFixed(1), 'cm');
    }
  }
}
console.log('one sheet worked out in', (spent / asked).toFixed(3), 'ms, middle of', asked); writeFileSync(E.OUT!, JSON.stringify(out));
