/** What a ride is asked: the speed at the foot, and the turn at the top as the count on the Canyon reads it (`kicks.py`), from above and as the beach sees it, and what the body did for it (`stripride.ts`, `searide.ts`). `foam` is one of the columns: m from the white's line. */
import { DEG, wrap } from '../../../../../scripts/timing-moments';
import { STEP, type Any } from './sea';

export const r3 = (x: number | null | undefined): number | null => (x === undefined || x === null || !Number.isFinite(x) ? null : Math.round(x * 1000) / 1000);
/** What the ride is asked: the speed at the foot, and the turn at the top as the count on the Canyon reads it (`kicks.py`), from above and as the beach sees it. */
export function reader(COLUMNS: readonly string[], WAY: number): (r: { rows: number[][]; deep: number[]; fell?: number; look?: number }) => Any {
  const c = (k: string): number => { const i = COLUMNS.indexOf(k); if (i < 0) throw new Error(k); return i; };
  const C = Object.fromEntries(['t', 'qx', 'qy', 'qz', 'qw', 'stick', 'snap', 'face', 'ahead', 'load', 'through', 'slopeX', 'slopeZ', 'foam', 'reserve', 'legRate', 'by', 'twist', 'y', 'z', 'hy', 'hz'].map((k) => [k, c(k)]));
  return (r) => {
  const R = r.rows, n = r.fell === undefined ? R.length : R.length - 1, slope = R.map((x) => Math.atan(Math.hypot(x[C.slopeX], x[C.slopeZ])) * DEG), round: number[] = [], seen: number[] = []; let last = Number.NaN;
  for (const x of R) {
    const [a, b, e, w] = [x[C.qx], x[C.qy], x[C.qz], x[C.qw]], nx = 2 * (a * e + w * b), ny = 2 * (b * e - w * a), nz = 1 - 2 * (a * a + b * b), up = Math.atan2(-nz, WAY * nx) * DEG;
    last = Number.isFinite(last) ? last + wrap(up - last) : up; round.push(last); seen.push(Math.hypot(nx, ny) < 0.35 ? Number.NaN : Math.atan2(ny, WAY * nx) * DEG);
  }
  const out: Any = {}; let low = false;
  for (let i = 0; i < n; i += 1) { if (slope[i] < 8) low = true; if (low && slope[i] >= 10) { out.foot = r3(i * STEP); out.v = [-18, 0, 18, 30].map((k) => (i + k >= 0 && i + k < n ? r3(R[i + k][C.through]) : null)); out.slopes = [18, 30].map((k) => (i + k < n ? r3(slope[i + k]) : null)); out.footFoam = r3(R[i][C.foam]); break; } }
  // The throw; for a movement without a hand (`look`) the moment it is looked at from.
  const o = r.look === undefined ? R.findIndex((x) => x[C.stick] < -0.05) : R.findIndex((x) => x[C.t] >= r.look!), b = R.findIndex((x) => x[C.snap] > 0.5); if (b >= 0) out.button = { t: r3((b + 1) * STEP), slope: r3(slope[b]), face: r3(R[b][C.face]), v: r3(R[b][C.through]) };
  if (o < 0 || o >= n) return out;
  let h = o; for (let i = o; i < Math.min(n, o + 90); i += 1) if (round[i] > round[h]) h = i;
  const at = (i: number): Any => ({ face: r3(R[i][C.face]), slope: r3(slope[i]), v: r3(R[i][C.through]), foam: r3(R[i][C.foam]), load: r3(R[i][C.load]), reserve: r3(R[i][C.reserve]) }), base = 360 * Math.round(round[o] / 360);
  out.throw = { t: r3((o + 1) * STEP), ...at(o) }; out.top = { t: r3((h + 1) * STEP), nose: r3(round[h] - base), ...at(h) };
  for (const a of [20, 45]) for (let i = h; i < n; i += 1) if (round[i] - base <= -a && R[i][C.load] > 0.2) { out[`c${a}`] = r3((i - h) * STEP); if (a === 45) out.at45 = at(i); break; }
  let k = -1; for (let i = o; i < Math.min(n, o + 90); i += 1) if (Number.isFinite(seen[i]) && (k < 0 || seen[i] > seen[k])) k = i;
  // The turn needs both views: seen from the beach so far below, and from above at least 10 below the crest's line (level: at or under it), with the crest still behind the board and 15 degrees of wall under it all the way there. A board that leaves over the back only looks as if it came down: `over`, s after the highest nose.
  if (k >= 0) {
    out.sTop = { nose: r3(seen[k]), above: r3(round[k] - base), ...at(k) }; let low = Math.max(seen[k], round[k] - base);
    for (let i = k; i < Math.min(n, k + 60); i += 1) {
      if (R[i][C.ahead] <= 0 || (slope[i] < 15 && R[i][C.face] > 0.7)) { out.over = r3((i - k) * STEP); break; }
      const from = round[i] - base; if (Number.isFinite(seen[i])) { if (i <= k + 36) low = Math.min(low, Math.max(seen[i], from)); if (seen[i] <= 0 && from <= 0) out.s0 ??= r3((i - k) * STEP); for (const a of [20, 45]) if (seen[i] <= -a && from <= -10) out[`s${a}`] ??= r3((i - k) * STEP); }
      if (out.s45 !== undefined) break;
    }
    out.sLow = r3(low);
    // From the highest nose until it is level again: the least load and speed (after that the clips' own surfers carry nothing: load at -0.2 .. +0.4 s 1.44, 0.80, 0.76, 0.46, 0.01, 0.00, 0.60 in clips 52 to 54). `stays`: 0.45 s after the highest nose, seen and from above.
    if (out.s0 !== undefined) { const part = R.slice(k, k + Math.round(out.s0 / STEP) + 1); out.hold = r3(Math.min(...part.map((x) => x[C.load]))); out.slow = r3(Math.min(...part.map((x) => x[C.through]))); }
    // `hang`: the hips from the board in the plane across the wave, deg from plumb, + toward the beach: the most from the throw until 45 below (or 0.4 s after the highest nose), and at the highest. The clips' stand at 48 to 78 there; past 90 a surfer hangs head down.
    const hang = (i: number): number => Math.atan2(R[i][C.hz] - R[i][C.z], R[i][C.hy] - R[i][C.y]) * DEG, till = Math.min(n - 1, k + (out.s45 === undefined ? 24 : Math.round(out.s45 / STEP))); let most = -180;
    for (let i = o; i <= till; i += 1) if (R[i][C.load] > 0.05 || i <= k) most = Math.max(most, hang(i));
    out.hang = r3(most); out.sTop.hang = r3(hang(k));
    if (k + 27 < R.length) out.stays = [r3(seen[k + 27]), r3(round[k + 27] - base)];
  }
  // What the body did for it: from 0.6 s before the highest nose as seen (from the button on) until 45 below, or 0.3 s after: the legs' quickest stretch, m/s; the most load, body weights; the body's quickest rise, m/s; the most twist, deg, and its pace, deg/s; how deep the body's middle was in the water, m.
  if (k >= 0) { const a = Math.max(b, 1, k - 36), z = Math.min(n - 1, k + (out.s45 === undefined ? 18 : Math.round(out.s45 / STEP))), top = (f: (i: number) => number, from = a): number | null => { let x = -Infinity; for (let i = from; i <= z; i += 1) if (Number.isFinite(f(i))) x = Math.max(x, f(i)); return r3(x); }; out.did = { legs: top((i) => R[i][C.legRate]), load: top((i) => R[i][C.load]), rise: top((i) => (R[i][C.by] - R[i - 1][C.by]) / STEP), twist: top((i) => Math.abs(R[i][C.twist])), pace: top((i) => Math.abs(R[i][C.twist] - R[i - 1][C.twist]) / STEP), deep: top((i) => r.deep[i], Math.max(1, k - 12)) }; }
  out.after = r3((n - o) * STEP); return out;
}; }
