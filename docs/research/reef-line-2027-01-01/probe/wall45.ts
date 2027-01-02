/**
 * How long and along which stretch a wall of 45 degrees or more stands within 5 m of the white's end, wave by wave, on a recorded sea with today's wall (`LINE=1`: with the line; `REACH=35`: with the shoulder brought forward over 35 m). 20 looks a second.
 * Env: RECS (recordings, with a space between).
 */
import { SteepFaceTracker } from '../../../../src/wave/SteepFaceTracker';
import { emptyLane, lanesFor, setSteepLanes, steepHeight, steepPlace } from '../../../../src/wave/steepMap';
import { RecordedSea } from './sea';

const E = process.env, DEG = 180 / Math.PI, lane = emptyLane(), point = { z: 0, q: 0, w: 0 }, med = (v: number[]) => [...v].sort((a, b) => a - b)[v.length >> 1] ?? NaN;
setSteepLanes(lanesFor(Number(E.REACH ?? 0)));
for (const rec of E.RECS!.split(' ')) {
  const sea = new RecordedSea(rec), tracker = new SteepFaceTracker(-1, { from: 40, reef: 67, to: -70 }), { map } = tracker, waves = new Map<number, { t: number[]; x: number[]; H: number[]; top: number[] }>();
  tracker.halfPace = true;
  tracker.line = Number(E.LINE ?? 0);
  tracker.reach = Number(E.REACH ?? 0);
  let last = NaN;
  for (let n = 0; n < sea.count; n += 1) {
    sea.load(n); tracker.update(sea, sea.time, n ? sea.time - last : 1 / 60); last = sea.time;
    if (n % 3) continue;
    for (const wave of tracker.read()) {
      if (!(map.count(wave.slot) > 0)) continue;
      let most = 0, high = 0;
      for (let a = 0; a <= 5; a += 1) {
        if (!map.laneAt(wave.slot, wave.front - a, lane)) continue;
        let before: [number, number] | undefined, older: [number, number] | undefined;
        for (let u = 0; u <= lane.L; u += 0.05) {
          steepPlace(lane, u, point);
          const here: [number, number] = [point.z, steepHeight(lane, point, sea.on(Math.round(wave.front - a), lane.zc + u))];
          if (older) most = Math.max(most, Math.atan2(older[1] - here[1], here[0] - older[0]) * DEG);
          older = before; before = here;
        }
        high = Math.max(high, lane.top - lane.low);
      }
      if (most < 45) continue;
      const row = waves.get(wave.id) ?? { t: [], x: [], H: [], top: [] }; waves.set(wave.id, row);
      row.t.push(sea.time); row.x.push(wave.front); row.H.push(high); row.top.push(most);
    }
  }
  console.log(rec.split('/').pop(), 'from', sea.head.from ?? '', 'steps', sea.count);
  for (const [id, r] of waves) if (r.t.length >= 20) console.log(`  wave ${id}: ${r.t[0].toFixed(1)} to ${r.t.at(-1)!.toFixed(1)} s, ${(r.t.length / 20).toFixed(1)} s of 45 degrees or more, white's end x ${Math.max(...r.x).toFixed(0)} to ${Math.min(...r.x).toFixed(0)}, height ${med(r.H).toFixed(2)} m, steepest ${med(r.top).toFixed(0)}`);
}
