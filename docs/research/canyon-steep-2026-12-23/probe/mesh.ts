/**
 * How far the strip's flat pieces lie from the map's own surface, over a recorded sea: the middle of every edge and of every cell of the
 * strip, square to the surface, m. Only where the map moves the water. Env: REC.
 */
import { STRIP, STRIP_ROWS, stripRow } from '../../../../src/scene/water/steepGlsl';
import { SteepFaceTracker } from '../../../../src/wave/SteepFaceTracker';
import { STEEP_LANE_SPACING, STEEP_SLOTS, STEEP_SLOT_FLOATS, emptyLane, steepHeight, steepPlace } from '../../../../src/wave/steepMap';
import { RecordedSea } from './sea';

const sea = new RecordedSea(process.env.REC!), tracker = new SteepFaceTracker(-1, { from: 40, reef: 67, to: -70 }), { map } = tracker, lane = emptyLane(), point = { z: 0, q: 0, w: 0 };
const at = (slot: number, x: number, r: number): number[] | undefined => {
  if (!map.laneAt(slot, x, lane)) return undefined;
  const u = stripRow(r, lane.L); steepPlace(lane, u, point);
  return [x, steepHeight(lane, point, sea.eta(x, lane.zc + u)), point.z, u, lane.g, lane.L];
};
let bent = ''; const turn = (angle: number, place: string) => { if (angle > bend) { bend = angle; bent = place; } };
const sorted: number[] = []; let last = NaN, worst = 0, where = "", bend = 0;
for (let n = 0; n < sea.count; n += 1) {
  sea.load(n); tracker.update(sea, sea.time, n ? sea.time - last : 1 / 60); last = sea.time; if (n % 60) continue;
  for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
    if (!(map.count(slot) > 0)) continue;
    const x0 = tracker.lanes[slot * STEEP_SLOT_FLOATS] + STEEP_LANE_SPACING;
    for (let s = 0; s < STRIP.stations - 1; s += 1) for (let r = 0; r < STRIP_ROWS - 1; r += 1) {
      const x = x0 + STRIP.apart * s, p = [at(slot, x, r), at(slot, x + STRIP.apart, r), at(slot, x, r + 1), at(slot, x + STRIP.apart, r + 1)], c = at(slot, x + STRIP.apart / 2, r + 0.5);
      if (!c || p.some((q) => !q) || c[4] < 0.05 || c[3] < 0 || c[3] > c[5]) continue;
      const [a, b, d, e] = p as number[][], du = [d[0] + e[0] - a[0] - b[0], d[1] + e[1] - a[1] - b[1], d[2] + e[2] - a[2] - b[2]], ds = [b[0] + e[0] - a[0] - d[0], b[1] + e[1] - a[1] - d[1], b[2] + e[2] - a[2] - d[2]];
      const normal = [du[1] * ds[2] - du[2] * ds[1], du[2] * ds[0] - du[0] * ds[2], du[0] * ds[1] - du[1] * ds[0]], size = Math.hypot(...normal) || 1;
      // The cell is cut along b-d: its middle lies on that edge.
      const off = Math.abs((c[0] - (b[0] + d[0]) / 2) * normal[0] + (c[1] - (b[1] + d[1]) / 2) * normal[1] + (c[2] - (b[2] + d[2]) / 2) * normal[2]) / size;
      sorted.push(off); if (off > worst) { worst = off; where = `${sea.time.toFixed(1)} s, station ${s}, row ${r}, u ${c[3].toFixed(2)} of ${c[5].toFixed(1)} m, share ${c[4].toFixed(2)}`; }
      const f = at(slot, x, r + 2); if (f && r + 2 < STRIP_ROWS) turn(Math.abs(Math.atan2(a[1] - d[1], d[2] - a[2]) - Math.atan2(d[1] - f[1], f[2] - d[2])) * (180 / Math.PI), `${sea.time.toFixed(1)} s, x ${x}, row ${r}, u ${c[3].toFixed(2)} of ${c[5].toFixed(1)} m, share ${c[4].toFixed(2)}`);
    }
  }
}
sorted.sort((a, b) => a - b); const share = (q: number) => (1000 * sorted[Math.floor(q * (sorted.length - 1))]).toFixed(2);
console.log(`${sea.head.swell} ${sea.head.seed}: ${sorted.length} cells of the face; off the map by ${share(0.5)} mm (half), ${share(0.99)} (99 in 100), ${share(0.999)} (999 in 1000), ${(1000 * worst).toFixed(1)} at most (${where}); at most ${bend.toFixed(1)} degrees between two pieces (${bent})`);
