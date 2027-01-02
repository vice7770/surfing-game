/**
 * The steep section, with the line and without it: height, steepest angle, how far ahead of the white it is steep, and how long it stands, as in `../canyon-steep-2026-12-23/probe/table.ts` and `reach.ts`.
 * Env: REC (a recording without its extension), STEEP (the angle that counts as steep: 65 for Big, 55 for Medium).
 */
import { SteepFaceTracker } from '../../../../src/wave/SteepFaceTracker';
import { emptyLane, lanesFor, setSteepLanes, steepHeight, steepPlace } from '../../../../src/wave/steepMap';
import { RecordedSea } from './sea';

const E = process.env, way = -1 as const, DEG = 180 / Math.PI, lane = emptyLane(), point = { z: 0, q: 0, w: 0 };
const PLACES = [0, 2, 4, 8], steep = Number(E.STEEP ?? 65);
const med = (v: number[]) => { const s = [...v].sort((a, b) => a - b); return s.length ? s[s.length >> 1] : Number.NaN; }, f = (v: number, n = 1) => (v === v ? v.toFixed(n) : '-');
/** `REACH=50`: with the shoulder brought forward over 50 m, in place of the straight form. */
const REACH = Number(E.REACH ?? 0);
for (const line of [0, Number(E.LINE ?? 1)]) {
  setSteepLanes(lanesFor(line ? REACH : 0));
  const sea = new RecordedSea(E.REC!), tracker = new SteepFaceTracker(way, { from: 40, reef: 67, to: -70 }), { map } = tracker;
  tracker.line = REACH ? 0 : line;
  tracker.reach = line ? REACH : 0;
  const angle = (slot: number, x: number): { H: number; g: number; top: number; foot: number } | undefined => {
    if (!map.laneAt(slot, x, lane)) return undefined;
    let last: [number, number] | undefined, before: [number, number] | undefined, top = 0, high = Number.NaN, low = Number.NaN;
    for (let u = 0; u <= lane.L; u += 0.05) {
      steepPlace(lane, u, point);
      const here: [number, number] = [point.z, steepHeight(lane, point, sea.on(Math.round(x), lane.zc + u))];
      if (before) top = Math.max(top, Math.atan2(before[1] - here[1], here[0] - before[0]) * DEG);
      before = last; last = here;
      if (high !== high) high = here[0];
      if (low !== low && here[1] <= lane.low + 0.05 * (lane.top - lane.low)) low = here[0];
    }
    return { H: lane.top - lane.low, g: lane.g, top, foot: low - high };
  };
  const waves = new Map<number, { t: number[]; front: number[]; at: { H: number; top: number; foot: number }[][]; reach: number[] }>();
  let lastTime = Number.NaN;
  for (let n = 0; n < sea.count; n += 1) {
    sea.load(n);
    tracker.update(sea, sea.time, n ? sea.time - lastTime : 1 / 60); lastTime = sea.time;
    if (n % 3) continue;
    for (const wave of tracker.read()) {
      if (!(map.count(wave.slot) > 0)) continue;
      const here = angle(wave.slot, wave.front);
      if (!here || !(here.g > 0.8)) continue;
      const row = waves.get(wave.id) ?? { t: [], front: [], at: PLACES.map(() => []), reach: [] };
      waves.set(wave.id, row);
      row.t.push(sea.time); row.front.push(wave.front);
      PLACES.forEach((a, k) => { const s = angle(wave.slot, wave.front + way * a); if (s) row.at[k].push(s); });
      let far = 0; while (far < 20 && (angle(wave.slot, wave.front + way * far)?.top ?? 0) >= steep) far += 0.5;
      row.reach.push(far);
    }
  }
  console.log(`${E.REC!.split('/').pop()} ${line ? 'line ' : 'today'}`);
  for (const [id, { t, front, at, reach }] of waves) if (t.length >= 40) {
    console.log(`  wave ${String(id).padStart(2)} from ${f(t[0])} s, x ${f(front[0], 0)} to ${f(front.at(-1)!, 0)}, whole ${f(t.length / 20)} s, ${f((front[0] - front.at(-1)!) / (t.at(-1)! - t[0]))} m/s | ${at.map((list, k) => `${PLACES[k]} m: ${f(med(list.map((s) => s.H)), 2)} m ${f(med(list.map((s) => s.top)), 0)} deg, foot ${f(med(list.map((s) => s.foot)))}`).join(' | ')} | ${steep} deg for ${f(med(reach))} m`);
  }
}
