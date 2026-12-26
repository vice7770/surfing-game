/**
 * Dev only: how deep the drawn board stands in the face, and how evenly it goes, with the drawing a step behind the water (today)
 * and in step with it (`?boardStep=water`, `SnapshotTrack`). Rides a scouted ride again (`scripts/surf-film/scout.ts`) on the game's own surf zone
 * without drawing it. Env: RIDE, SEA (its two files), OUT. The depths are square to the face, m, the water over the deck positive.
 */
import './stability-location';
import { readFileSync, writeFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { SnapshotTrack } from '../src/game/snapshotTrack';
import { LocalSurfZone } from '../src/game/SurfZoneHost';
import { createWaterSample } from '../src/physics/SurfWater';
import { BOARD_CENTRE, BOARD_LENGTH, deckAt } from '../src/scene/rig/boardDeck';
import { SurfHand } from '../src/dev/surfHand';

const E = process.env, STEP = 1 / 60, DEG = 180 / Math.PI, IDLE = { paddle: false, popUp: false, steer: 0, retry: false } as any;
const ride = JSON.parse(readFileSync(E.RIDE!, 'utf8')), sea = Uint8Array.from(Buffer.from(JSON.parse(readFileSync(E.SEA!, 'utf8')).sea, 'base64'));
const host = new LocalSurfZone(ride.config, { rider: true, stance: 'regular' } as any, sea), runner = host.runner as any;
const place = Math.round(ride.placed / STEP), tick = () => Math.round(runner.simulation.solver.time / STEP);
while (tick() < place - 1) host.advance(1, IDLE);
const hand = new SurfHand(host.runner, { placed: ride.placed, start: ride.start, hand: ride.hand });
const sample = createWaterSample(), heightAt = (x: number, z: number, y: number): number => runner.water.sampleAt(x, y, z, sample).surfaceY;
const on = (pose: ArrayLike<number>, share: number) => { const z = share * BOARD_LENGTH; return new Vector3(0, deckAt(z), z).sub(BOARD_CENTRE).applyQuaternion(new Quaternion(pose[3], pose[4], pose[5], pose[6])).add(new Vector3(pose[0], pose[1], pose[2])); };
/** Along the face's normal from a place to the water, m (over it: the water is higher), and the face's slope there, degrees. */
const square = (p: Vector3): [number, number] => {
  const q = p.clone(), n = new Vector3(), e = 0.25; let d = 0;
  for (let k = 0; k < 4; k += 1) {
    n.set(-(heightAt(q.x + e, q.z, q.y) - heightAt(q.x - e, q.z, q.y)) / (2 * e), 1, -(heightAt(q.x, q.z + e, q.y) - heightAt(q.x, q.z - e, q.y)) / (2 * e)).normalize();
    d += (heightAt(q.x, q.z, q.y) - q.y) * n.y; q.copy(p).addScaledVector(n, d);
  }
  return [d, Math.acos(n.y) * DEG];
};

// The pictures: a display's callbacks come within a millisecond of their time. With the lock every second one of 120 a second draws. `late`: the sea comes out of its worker so many ms after it was asked.
let seed = 7; const chance = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const PLANS = [{ name: '60 locked', gap: 2, late: 0 }, { name: '60 locked, worker', gap: 2, late: 9 }, { name: '120', gap: 1, late: 0 }, { name: '120, worker', gap: 1, late: 9 }];
const WAYS = { behind: () => new SnapshotTrack(), carried: () => new SnapshotTrack(true), newest: undefined };
interface Frame { at: number; dt: number; newest: number }
const plans = PLANS.map(({ name, gap, late }) => {
  // Which step each picture has as its newest, as `physicalFrame` counts them.
  const frames: Frame[] = [], asked: { at: number; steps: number }[] = []; let bank = STEP / 2, done = 0, was = 0;
  for (let n = gap; n * (STEP / 2) < ride.rows.length * STEP; n += gap) {
    const now = n * (STEP / 2) + (chance() - 0.5) * 0.002, dt = now - was; was = now; bank += dt; let steps = 0;
    while (bank >= STEP && steps < 3) { bank -= STEP; steps += 1; }
    if (steps) { done += steps; asked.push({ at: now + (late ? (late + 6 * (chance() - 0.5)) / 1000 : 0), steps: done }); }
    let newest = -1; for (let k = asked.length - 1; k >= 0; k -= 1) if (asked[k].at <= now) { newest = asked[k].steps; break; }
    frames.push({ at: n * (STEP / 2), dt, newest });
  }
  return { name, frames, next: 0, ways: Object.entries(WAYS).map(([way, make]) => ({ way, track: make?.(), rider: new Float64Array(host.snapshot.rider.length), board: new Float64Array(8), rows: [] as number[][] })) };
});
const rows: number[][] = []; let before = Float64Array.from(host.snapshot.board), apart = 0;
for (let n = 0; n < ride.rows.length; n += 1) {
  host.advance(1, { ...IDLE, ...hand.last, popUp: false, ...(n === 0 ? { place: hand.placement } : {}) });
  const mine = hand.rows[n], his = ride.rows[n], pose = host.snapshot.board; if (his) apart = Math.max(apart, Math.hypot(mine[2] - his[2], mine[3] - his[3], mine[4] - his[4]));
  if (mine[1] === 3) {
    const [, slope] = square(on(pose, 0)), v = Math.hypot(pose[0] - before[0], pose[1] - before[1], pose[2] - before[2]) / STEP;
    rows.push([n, slope, v, ...[-0.45, 0, 0.45].flatMap((s) => [square(on(pose, s))[0], square(on(before, s))[0]]), mine[18], mine[22]]);
  }
  for (const plan of plans) while (plan.next < plan.frames.length && plan.frames[plan.next].newest <= n + 1) {
    const f = plan.frames[plan.next]; plan.next += 1; if (f.newest !== n + 1 || f.newest < 1) continue;
    for (const w of plan.ways) {
      if (w.track) { w.track.push(host.snapshot.status.seaTime, host.snapshot.rider, pose); w.track.sample(f.dt, w.rider, w.board); } else w.board.set(pose);
      if (mine[1] === 3) w.rows.push([f.at, w.board[0], w.board[1], w.board[2], square(on(w.board, 0))[0], square(on(w.board, -0.45))[0]]);
    }
  }
  before = Float64Array.from(pose);
}
const r = (v: number, k = 1) => +v.toFixed(k), share = (list: number[], s: number) => [...list].sort((a, b) => a - b)[Math.min(list.length - 1, Math.floor(list.length * s))] ?? NaN;
const even = plans.flatMap(({ name, ways }) => ways.map(({ way, rows: at }) => {
  const place: number[] = [], depth: number[] = [], step = name.startsWith('60') ? STEP : STEP / 2;
  for (let k = 2; k < at.length; k += 1) { const [a, b, c] = [at[k - 2], at[k - 1], at[k]]; if (c[0] - a[0] > 2.5 * step) continue; place.push(100 * Math.hypot(...[1, 2, 3].map((i) => c[i] - 2 * b[i] + a[i]))); depth.push(100 * Math.abs(c[4] - 2 * b[4] + a[4])); }
  const mean = at.reduce((sum, q) => sum + q[4], 0) / at.length;
  return { pictures: name, way, n: place.length, placeHalf: r(share(place, 0.5), 2), place95: r(share(place, 0.95), 2), depthHalf: r(share(depth, 0.5), 2), depth95: r(share(depth, 0.95), 2), meanDepth: r(100 * mean) };
}));
writeFileSync(E.OUT!, JSON.stringify({ ride: ride.name, columns: 'step slope speed tail tailBehind middle middleBehind nose noseBehind stick face', rows, even }));
console.log(ride.name, 'standing', rows.length, 'steps, farthest from the stored ride mm', r(apart * 1000, 3)); console.table(even);
for (const [from, to] of [[0, 10], [10, 20], [20, 30], [30, 40], [40, 55]]) { const at = rows.filter((q) => q[1] >= from && q[1] < to); if (at.length) console.log(`${from}-${to} deg: ${at.length} steps; deeper by the step behind, cm: tail ${r(100 * share(at.map((q) => q[4] - q[3]), 0.5))}, middle ${r(100 * share(at.map((q) => q[6] - q[5]), 0.5))}, 95%: ${r(100 * share(at.map((q) => q[6] - q[5]), 0.95))}`); }
