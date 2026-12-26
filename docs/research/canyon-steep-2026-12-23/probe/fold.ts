/**
 * What of the steep wall an eye further along the wave can see, over a recorded sea: is the fold seen from the shoulder the near slope hiding the hollow behind it?
 * Env: REC, WAVE, TIMES (s, commas). For eyes at 8, 11 and 14 m ahead of the white, on the wave near half way up its face, 1.2 m over the water there. And from the film's shoulder camera: 24 m ahead, 9 m in from the crest, 2.6 m up.
 * Hidden: the share of the wall 0 to 6 m ahead of the white that the water between hides, with the new shape and without it.
 * And the water's steepest slope along the shore in each stretch ahead.
 */
import { SteepFaceTracker } from '../../../../src/wave/SteepFaceTracker';
import { emptyLane, steepHeight, steepPlace, type SteepPoint } from '../../../../src/wave/steepMap';
import { RecordedSea } from './sea';

const E = process.env, sea = new RecordedSea(E.REC!), way = -1 as const, times = E.TIMES!.split(',').map(Number);
const tracker = new SteepFaceTracker(way, { from: 40, reef: 67, to: -70 }), { map } = tracker;
const lane = emptyLane(), point: SteepPoint = { z: 0, q: 0, w: 0 }, DEG = 180 / Math.PI;
let last = 0;
for (let n = 0; n < sea.count; n += 1) {
  sea.load(n);
  tracker.update(sea, sea.time, last ? sea.time - last : 1 / 60);
  last = sea.time;
  if (!times.some((t) => Math.abs(sea.time - t) < 1 / 120)) continue;
  for (const wave of tracker.read()) {
    if (wave.slot < 0 || (E.WAVE && Number(E.WAVE) !== wave.id)) continue;
    const { front, slot } = wave;
    map.laneAt(slot, front + way * 8, lane); const nearZ = lane.zc;
    const farX = front + way * 14; map.laneAt(slot, farX, lane); const crestFar = lane.zc, slant = (crestFar - nearZ) / (6 * way);
    /** The surface on the line x as rising z and its heights; `own`: the sea's own. */
    const cache = new Map<string, { z: number[]; y: number[]; crest: number; foot: number }>();
    const line = (x: number, own: boolean) => {
      const key = `${x.toFixed(2)}${own}`, kept = cache.get(key);
      if (kept) return kept;
      const has = map.laneAt(slot, x, lane), z: number[] = [], y: number[] = [];
      // Past the lanes the sea's own water, round the crest's line carried on.
      const c = has ? lane.zc : crestFar + (x - farX) * slant, L = has ? lane.L : 10;
      for (let u = -12; u <= 26; u += u > -1 && u < L + 1 ? 0.05 : 0.25) {
        const eta = sea.eta(x, c + u);
        if (own || !has) { z.push(c + u); y.push(eta); } else { steepPlace(lane, u, point); z.push(point.z); y.push(steepHeight(lane, point, eta)); }
      }
      steepPlace(lane, 0, point); const crest = own || !has ? c : point.z; steepPlace(lane, L, point);
      const made = { z, y, crest, foot: own || !has ? c + L : point.z };
      cache.set(key, made);
      return made;
    };
    const height = (x: number, z: number, own: boolean): number => {
      const at = (gx: number) => { const { z: Z, y } = line(gx, own); let a = 0, b = Z.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (Z[m] <= z) a = m; else b = m; } return y[a] + ((y[b] - y[a]) * Math.min(1, Math.max(0, (z - Z[a]) / (Z[b] - Z[a])))); };
      const g = Math.floor(x * 4) / 4, t = (x - g) * 4;
      return t < 1e-6 ? at(g) : at(g) * (1 - t) + at(g + 0.25) * t;
    };
    const hidden = (eye: number[], own: boolean): number => {
      let all = 0, out = 0;
      for (let a = 0; a <= 6; a += 0.5) {
        const x = front + way * a, { crest, foot } = line(Math.round(x * 4) / 4, own);
        for (let q = 0.1; q <= 0.95; q += 0.1) {
          const z = crest + (foot - crest) * q, y = height(x, z, own) + 0.02;
          all += 1;
          for (let t = 0.03; t < 1; t += 0.01) if (height(x + (eye[0] - x) * t, z + (eye[2] - z) * t, own) > y + (eye[1] - y) * t) { out += 1; break; }
        }
      }
      return Math.round((100 * out) / all);
    };
    const said: string[] = [];
    for (const a of [8, 11, 14]) {
      const x = front + way * a, { crest, foot } = line(Math.round(x * 4) / 4, false), z = crest + 0.4 * (foot - crest), eye = [x, height(x, z, false) + 1.2, z];
      said.push(`${a} m: ${hidden(eye, false)} (${hidden(eye, true)})`);
    }
    { const eye = [front + way * 24, 2.6, line(Math.round(front * 4) / 4, false).crest + 9]; said.push(`film's shoulder (24 m): ${hidden(eye, false)} (${hidden(eye, true)})`); }
    // The slope along the shore, at the steepest across the face, in 2 m stretches.
    const along: string[] = [];
    for (let a = 0; a <= 14; a += 2) {
      let most = 0;
      for (let b = a; b < a + 2 && b <= 14; b += 0.5) { const x = front + way * b, { crest } = line(Math.round(x * 4) / 4, false); for (let s = 0; s < 12; s += 0.25) most = Math.max(most, Math.abs(height(x + 0.25, crest + s, false) - height(x - 0.25, crest + s, false)) / 0.5); }
      along.push((Math.atan(most) * DEG).toFixed(0));
    }
    console.log(`${sea.time.toFixed(1)} s wave ${wave.id}: hidden with the shape (without), eye ${said.join(', ')} %; steepest along the shore from the white on, each 2 m: ${along.join(' ')}`);
  }
}
