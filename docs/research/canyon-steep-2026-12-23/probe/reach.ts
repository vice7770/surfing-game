/**
 * How far along the wave the wall is steep: the furthest place ahead of the white where its steepest part has DEG degrees, over recorded seas, while the shape is whole
 * beside the white; how fast the white runs there; and how long a place has been steep before the white comes. Env: RECS (recordings without extension, a list), DEG.
 */
import { SteepFaceTracker } from '../../../../src/wave/SteepFaceTracker';
import { STEEP_SLOTS, STEEP_SLOT_FLOATS, SteepCurve, emptyLane } from '../../../../src/wave/steepMap';
import { RecordedSea } from './sea';

const DEG = 180 / Math.PI, want = Number(process.env.DEG ?? 65), lane = emptyLane(), curve = new SteepCurve(), f = (v: number, n = 1) => v.toFixed(n);
const at = (v: number[], q: number) => (v.length ? [...v].sort((a, b) => a - b)[Math.min(v.length - 1, Math.floor(q * v.length))] : Number.NaN);
const steepest = (): number => { let most = 0; curve.set(lane); for (let k = 0.02; k < 0.9; k += 0.02) { curve.at(k * lane.L); most = Math.max(most, Math.atan2(-curve.H * curve.qu, curve.zu) * DEG); } return most; };
for (const rec of process.env.RECS!.split(',')) {
  const sea = new RecordedSea(rec), tracker = new SteepFaceTracker(-1, { from: 40, reef: 67, to: -70 }), waves = new Map<number, { reach: number[]; end: number[]; front: number[]; time: number[]; since: Map<number, number>; early: number[]; high: number[] }>();
  let last = 0;
  for (let n = 0; n < sea.count; n += 1) {
    sea.load(n); tracker.update(sea, sea.time, n ? sea.time - last : 1 / 60); last = sea.time;
    for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
      const o = slot * STEEP_SLOT_FLOATS, { lanes, map } = tracker;
      if (!(lanes[o + 1] > 0)) continue;
      const front = lanes[o + 4], way = lanes[o + 5], id = lanes[o + 6];
      const wave = waves.get(id) ?? { reach: [], end: [], front: [], time: [], since: new Map(), early: [], high: [] };
      waves.set(id, wave);
      // When each place along the shore first was as steep, and when the white came to it.
      for (let x = Math.ceil(front - 26); x <= front + 26; x += 1) {
        if (!map.laneAt(slot, x, lane)) continue;
        const ahead = (x - front) * way, steep = lane.g > 0 && steepest() >= want;
        if (ahead > 0) { if (steep) { if (!wave.since.has(x)) wave.since.set(x, sea.time); } else wave.since.delete(x); } else if (wave.since.has(x)) { wave.early.push(sea.time - wave.since.get(x)!); wave.since.delete(x); }
      }
      if (!map.laneAt(slot, front, lane) || lane.g < 0.9) continue;
      wave.high.push(lane.top - lane.low);
      let far = 0, end = 0;
      for (let a = 0; a < 25; a += 0.25) { if (!map.laneAt(slot, front + a * way, lane)) break; if (steepest() >= want && far >= a - 0.26) far = a; if (lane.g > 0.02) end = a; }
      wave.reach.push(far); wave.end.push(end); wave.front.push(front); wave.time.push(sea.time);
    }
  }
  for (const [id, w] of waves) {
    if (w.time.length < 90) continue;
    const span = w.time[w.time.length - 1] - w.time[0], short = w.time.filter((_, i) => w.reach[i] < 0.6 * at(w.reach, 0.5) && w.time[w.time.length - 1] - w.time[i] < 4).length / 60;
    console.log(`${rec.split('/').pop()} wave ${id}: whole ${f(w.time.length / 60)} s, ${f(at(w.high, 0.5), 2)} m, white ${f(Math.abs(w.front[w.front.length - 1] - w.front[0]) / span)} m/s; ${want} degrees reach ${f(at(w.reach, 0.5))} m (${f(at(w.reach, 0.1))} to ${f(at(w.reach, 0.9))}), the shape ends at ${f(at(w.end, 0.5))}; a place is that steep ${f(at(w.early, 0.5), 2)} s before the white (${f(at(w.early, 0.1), 2)} to ${f(at(w.early, 0.9), 2)}); in the last 4 s the reach is short for ${f(short)} s`);
  }
}
