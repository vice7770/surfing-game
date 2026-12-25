/**
 * Every wall of a recorded sea, for the question which of them a surfer can turn on (order 24, step B): how high, how fast, how quickly the water runs through its crest, how long it stands and how far ahead of the
 * white it is steep. The seas are recordings of `canyon-steep-2026-12-23/probe/record.ts` (heights and white, 60 a second); the wall is followed again by the game's own `SteepFaceTracker`, the water on it is the game's own
 * law (`SteepPatch`, with the half height's pace, `?steepPace=half`).
 *   env REC=<recording without extension> OUT=<jsonl> node dist/wall-turn/walls.mjs          one row every 0.1 s for each wave with a wall
 *   env WAVES=<file.wave.gz,...> node dist/wall-turn/walls.mjs                                 the check below
 * The recordings hold no flow. What the law asks for is the water's own speed at the wall's foot; still water is taken there. `WAVES` sets that, and a guess from the height at the foot (u = c * height / depth), beside the flow
 * that two recorded waves do hold: still water is right in the middle on both (0.00 and -0.05 m/s at the crest; one in ten is 0.7 and 1.7 m/s too low, one in ten 0.8 and 1.1 too high), the guess is 0.8 m/s too high on
 * Medium. So a wave's middle value is good and a single moment's isn't.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { SteepPatch, emptyTouch, type SteepUnder, type SteepUnderPoint } from '../../../../src/physics/SteepPatch';
import { SteepFaceTracker } from '../../../../src/wave/SteepFaceTracker';
import { SteepCurve, SteepMap, emptyLane, steepFoot, type SteepLane } from '../../../../src/wave/steepMap';
import { SteepWave } from '../../../../src/dev/steepWave';
import { RecordedSea } from '../../canyon-steep-2026-12-23/probe/sea';

const E = process.env, DEG = 180 / Math.PI, G = 9.81, r = (x: number, d = 2): number | null => (Number.isFinite(x) ? Math.round(x * 10 ** d) / 10 ** d : null);
const AT = [0, 1, 2, 3, 4, 5, 6, 8], curve = new SteepCurve();
/** How steep the wall is at its steepest, deg. */
const steepest = (lane: SteepLane): number => { let most = 0; curve.set(lane); for (let k = 0.02; k < 0.9; k += 0.02) { curve.at(k * lane.L); most = Math.max(most, Math.atan2(-curve.H * curve.qu, curve.zu) * DEG); } return most; };

if (E.REC) {
  const sea = new RecordedSea(E.REC), way = -1 as const, tracker = new SteepFaceTracker(way, { from: 40, reef: 67, to: -70 }); tracker.halfPace = true;
  const own = (x: number, z: number, out: SteepUnderPoint): void => { const h = 0.05; out.height = sea.eta(x, z); out.slopeX = (sea.eta(x + h, z) - sea.eta(x - h, z)) / (2 * h); out.slopeZ = (sea.eta(x, z + h) - sea.eta(x, z - h)) / (2 * h); out.rate = 0; };
  const under: SteepUnder = { surface: own, flow: (_x, _z, out) => { out.x = out.z = 0; } };
  const patch = new SteepPatch(under), touch = emptyTouch(), lane = emptyLane(), old = emptyLane();
  patch.halfPace = true;
  writeFileSync(E.OUT!, `${JSON.stringify({ rec: E.REC.split('/').pop(), swell: sea.head.swell, seed: sea.head.seed, steps: sea.count, cols: ['a', 'share', 'high', 'steepest', 'half', 'crest', 'up', 'through', 'length'] })}\n`);
  let last = Number.NaN;
  for (let n = 0; n < sea.count; n += 1) {
    sea.load(n); tracker.update(sea, sea.time, n ? sea.time - last : 1 / 60); last = sea.time;
    if (n % 6 || !tracker.live) continue;
    patch.set(tracker.lanes, tracker.before, tracker.since, tracker.earlier, tracker.past);
    const was = new SteepMap(tracker.earlier);
    for (const wave of tracker.read()) {
      const at: (number | null)[][] = [];
      for (const a of AT) {
        const x = wave.front + way * a; if (!(tracker.map.count(wave.slot) > 0) || !tracker.map.laneAt(wave.slot, x, lane) || !(lane.g > 0.02)) continue;
        if (!was.laneAt(wave.slot, x, old) || !(tracker.past > 0)) continue;
        const half = (lane.zc + lane.m - old.zc - old.m) / tracker.past, crest = (lane.zc + lane.d - old.zc - old.d) / tracker.past, high = lane.top - lane.low, z = lane.zc + lane.d, found = patch.touch(x, patch.heightAt(x, z) - 0.03, z, 0, touch);
        // `up`: the water's speed as it comes over the crest, seen by the half height's pace; `through`: seen from the crest itself.
        at.push([a, r(lane.g), r(high), r(steepest(lane), 1), r(half), r(crest), found ? r(touch.up) : null, found ? r(Math.hypot(touch.flowZ - crest, touch.flowY)) : null, r(steepFoot(lane))]);
      }
      if (at.length) appendFileSync(E.OUT!, `${JSON.stringify({ t: r(sea.time), id: wave.id, front: r(wave.front, 1), at })}\n`);
    }
  }
  console.log(`${E.REC.split('/').pop()}: ${sea.count} steps to ${sea.time} s`);
}
for (const file of (E.WAVES ?? '').split(',').filter(Boolean)) {
  const bytes = gunzipSync(readFileSync(file)), wave = new SteepWave(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer), lane = emptyLane(), before = emptyLane(), flow = { x: 0, z: 0 }, own: SteepUnderPoint = { height: 0, slopeX: 0, slopeZ: 0, rate: 0 };
  wave.patch.halfPace = true;
  const diff: number[] = [], real: number[] = [], through: number[] = [], still0: number[] = [], is: number[] = [];
  for (let t = wave.from + 0.5; t < wave.to; t += 0.1) for (const a of [2, 4]) {
    wave.seek(t - 0.2); const x0 = wave.front, w = wave.way; wave.seek(t); const x = wave.front + w * a; void x0;
    if (wave.shareAt(x) < 0.8) continue;
    wave.patch.map.laneAt(0, x, lane); wave.seek(t - 0.2); if (!wave.patch.map.laneAt(0, x, before)) continue;
    const half = (lane.zc + lane.m - before.zc - before.m) / 0.2; wave.seek(t);
    wave.flow(x, lane.zc + lane.L, flow); wave.surface(x, lane.zc + lane.L, own);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const still = (wave as any).stillDepthAt(x, lane.zc + lane.L) as number, guess = (Math.max(3, half) * own.height) / Math.max(0.3, still + own.height);
    real.push(flow.z); diff.push(guess - flow.z);
    const H = lane.top - lane.low, q = (u: number): number => Math.sqrt(Math.max((0.17 * half) ** 2, (u - half) ** 2 - 2 * G * H)); through.push(q(guess) - q(flow.z)); still0.push(q(0) - q(flow.z)); is.push(q(flow.z));
  }
  const at = (v: number[], p: number): string => { const s = [...v].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))].toFixed(2); };
  for (const [name, v] of [['the flow at the foot, m/s', real], ['worked out less real, m/s', diff], ['what that does to the speed through the crest, m/s', through], ['the same with still water at the foot, m/s', still0], ['the speed through the crest itself, m/s', is]] as const) console.log(`${file.split('/').pop()} ${name}: one in ten under ${at(v, 0.1)}, half ${at(v, 0.5)}, nine in ten under ${at(v, 0.9)} (${v.length} places)`);
}
