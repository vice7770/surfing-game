/**
 * A hand against its forearm, from the turns of three bones: the same numbers for a fitted clip and for a drawn frame of the game.
 * Degrees. `twist`: the forearm about itself, 0 thumb up with the forearm level in front, + palm down, - palm up. `bend`: the hand toward
 * the palm +, toward its back -. `side`: toward the thumb +, toward the little finger -. 0, 0: the middle knuckle in line with the forearm.
 */
import { Vector3 } from 'three';
import { BONES } from '../../../../../src/scene/rig/humanoidBones';
import { DEG, I, REST, REST_WORLD, add, body, cross, dot, mul, qexp, qinv, qmul, seen, skeleton, sub, toCamera, turn, unit, type Q, type V } from './pose-body';
import { basis } from './pose-solve';

const bones = skeleton();
const at = (n: string): V => bones.get(n)!.getWorldPosition(new Vector3()).toArray() as V;
const HAND = (['left', 'right'] as const).map((s, i) => {
  const r = REST.side[i], f = BONES.fingers[s];
  const long = unit(sub(at(f[2][0]), at(BONES.hand[s])));
  const row = sub(at(f[1][0]), at(f[4][0])); // little finger to index: toward the thumb
  let palm = unit(cross(long, row));
  const curl = sub(at(f[2][2]), at(f[2][0]));
  if (dot(curl, palm) < 0) palm = mul(palm, -1);
  const thumb = unit(sub(row, mul(long, dot(row, long))));
  return { long, palm, thumb, hand: dot(cross(palm, long), thumb) > 0 ? 1 : -1, back: qinv(basis(long, palm, cross(long, palm))), fore: r.foreAxis, hinge: unit(cross(unit(sub(r.elbow, r.shoulder)), r.foreAxis)), tip: sub(r.fingers, r.wrist) };
});
const ARM = [0, 9].map((k) => ({ arm: 7 + k, fore: 8 + k, hand: 9 + k }));
const perp = (v: V, f: V): V => unit(sub(v, mul(f, dot(v, f))));

export interface HandTurn { twist: number; bend: number; side: number; palm: V }
/** The axes a forearm gives: along it, the way a level forearm's palm looks at twist 0 (to the body's middle), and at twist 90 (down). */
const axes = (D: Q[], i: number) => {
  const f = turn(D[ARM[i].fore], HAND[i].fore), a = turn(D[ARM[i].arm], HAND[i].hinge);
  const middle = perp(mul(a, i ? -1 : 1), f), down = perp(cross(f, a), f);
  return { f, middle, down };
};
/** `D`: every bone's turn from rest (`body(x).D`, or `world * rest^-1` of a drawn frame); `i`: 0 the front (left) arm, 1 the rear one. */
export function handTurn(D: Q[], i: 0 | 1): HandTurn {
  const { f, middle, down } = axes(D, i), h = D[ARM[i].hand];
  const long = turn(h, HAND[i].long), palm = turn(h, HAND[i].palm), thumb = turn(h, HAND[i].thumb);
  // The palm's side of the forearm, with the hand's bend taken out: square to the forearm and to the thumb's side.
  const t = perp(thumb, f);
  let n = cross(f, t); if (dot(n, palm) < 0) n = mul(n, -1);
  return { twist: Math.atan2(dot(n, down), dot(n, middle)) / DEG, bend: Math.atan2(dot(long, n), dot(long, f)) / DEG, side: Math.asin(Math.max(-1, Math.min(1, dot(long, t)))) / DEG, palm };
}
export const drawnTurns = (world: Q[]): Q[] => world.map((w, i) => qmul(w, qinv(REST_WORLD[i])));

/**
 * Which turns put the fingers where the picture has them, the forearm kept: every twist, bend and side a wrist can do is tried. `free`: only
 * the picture counts. `usual`: with a wrist's usual size of bend (30) and side (12) counted too. Each a range: within one usual error of the best.
 */
export function handRange(x: Float64Array, mark: [number, number, number] | null | undefined, size: number, i: 0 | 1) {
  if (!mark) return null;
  const s = i ? 'R' : 'F', b = body(x), cam = toCamera(x), { f, middle, down } = axes(b.D, i);
  const long = Math.hypot(...HAND[i].tip) * x[I.armLong], wrist = b.p[`wrist${s}`];
  const sd = Math.hypot(mark[2] >= 2 ? 0.012 : 0.025, 0.02) * size;
  const all: { t: number; b: number; s: number; c: number; u: number }[] = [];
  for (let t = -80; t <= 80; t += 10) {
    const n = add(mul(middle, Math.cos(t * DEG)), mul(down, Math.sin(t * DEG)));
    const side = mul(cross(n, f), HAND[i].hand);
    for (let q = -60; q <= 70; q += 5) for (let k = -30; k <= 25; k += 5) {
      const d = add(mul(add(mul(f, Math.cos(q * DEG)), mul(n, Math.sin(q * DEG))), Math.cos(k * DEG)), mul(side, Math.sin(k * DEG)));
      const p = seen(x, cam, add(wrist, mul(d, long)));
      const c = ((p[0] - mark[0]) ** 2 + (p[1] - mark[1]) ** 2) / sd ** 2;
      all.push({ t, b: q, s: k, c, u: c + (q / 30) ** 2 + (k / 12) ** 2 });
    }
  }
  const range = (by: 'c' | 'u', of: 't' | 'b' | 's') => { const least = Math.min(...all.map((a) => a[by])), ok = all.filter((a) => a[by] <= least + 1).map((a) => a[of]); return [Math.min(...ok), Math.max(...ok)]; };
  const best = Math.min(...all.map((a) => a.c));
  return { best, free: { twist: range('c', 't'), bend: range('c', 'b'), side: range('c', 's') }, usual: { twist: range('u', 't'), bend: range('u', 'b'), side: range('u', 's') } };
}

/** The hand's three axes for a twist, a bend and a side turn, degrees, on a forearm (`axes`). */
function placed(ax: ReturnType<typeof axes>, i: 0 | 1, twist: number, bend: number, side: number) {
  const n = add(mul(ax.middle, Math.cos(twist * DEG)), mul(ax.down, Math.sin(twist * DEG))), t = mul(cross(n, ax.f), HAND[i].hand);
  const cb = Math.cos(bend * DEG), sb = Math.sin(bend * DEG);
  const long = add(mul(add(mul(ax.f, cb), mul(n, sb)), Math.cos(side * DEG)), mul(t, Math.sin(side * DEG)));
  const palm = sub(mul(n, cb), mul(ax.f, sb));
  return { n, long, palm, D: qmul(basis(long, palm, cross(long, palm)), HAND[i].back) };
}
export interface HandPicture { twist: number; bend: number; side: number; off: [number, number, number]; palmWay: V; tip: V; fore: Q; hand: Q }

/**
 * The hands of a fitted clip, the arms kept: twist, bend and side of every picture at once from (1) the finger tips' marks, (2) which way the
 * palm was seen to face, (3) what is usual, weak (twist 20 +- 45, +- 90 with a straight arm, bend 0 +- 25, side 0 +- 12), (4) smooth in time. `off`: one usual error.
 */
export function fitHands(xs: Float64Array[], ts: number[], tips: ([number, number, number] | null | undefined)[], palms: [number, V, number][], size: number, i: 0 | 1): HandPicture[] {
  const T = xs.length, N = 3 * T, s = i ? 'R' : 'F';
  const base = xs.map((x) => { const b = body(x); return { ax: axes(b.D, i), D: b.D, cam: toCamera(x), wrist: b.p[`wrist${s}`], x, loose: Math.max(0, Math.min(1, (60 - x[I[`elbow${s}`]] / DEG) / 40)) }; });
  const read = ts.map((t) => palms.filter((p) => Math.abs(p[0] - t) < 0.026));
  const residuals = (v: Float64Array): number[] => {
    const out: number[] = [];
    base.forEach((b, t) => {
      const [tw, be, si] = v.slice(3 * t, 3 * t + 3), h = placed(b.ax, i, tw, be, si), mark = tips[t];
      if (mark) {
        const p = seen(b.x, b.cam, add(b.wrist, turn(h.D, mul(HAND[i].tip, b.x[I.armLong])))), sd = Math.hypot(mark[2] >= 2 ? 0.012 : 0.025, 0.02) * size;
        const dx = (p[0] - mark[0]) / sd, dy = (p[1] - mark[1]) / sd, r = Math.hypot(dx, dy), w = r <= 2 ? 1 : Math.sqrt(4 * r - 4) / r;
        out.push(dx * w, dy * w);
      } else out.push(0, 0);
      const seenPalm = turn(b.cam, h.palm);
      for (const [, way, sd] of read[t]) { const g = unit(way); for (let k = 0; k < 3; k += 1) out.push((seenPalm[k] - g[k]) / (sd * DEG)); }
      // A straight arm turns in the shoulder as easily: the twist then holds both, and the picture doesn't tell them apart.
      out.push((tw - 20) / (45 + 45 * b.loose), be / 25, si / 12);
      for (const [q, lo, hi] of [[tw, -80 - 60 * b.loose, 85 + 60 * b.loose], [be, -70, 75], [si, -25, 32]]) out.push(q < lo ? (lo - q) / 5 : q > hi ? (q - hi) / 5 : 0);
    });
    for (let t = 2; t < T; t += 1) for (let k = 0; k < 3; k += 1) {
      const h1 = ts[t - 1] - ts[t - 2], h2 = ts[t] - ts[t - 1];
      const a = ((v[3 * t + k] - v[3 * t - 3 + k]) / h2 - (v[3 * t - 3 + k] - v[3 * t - 6 + k]) / h1) / ((h1 + h2) / 2) / [20000, 8000, 3000][k];
      out.push(Math.abs(a) <= 2 ? a : Math.sign(a) * Math.sqrt(4 * Math.abs(a) - 4));
    }
    return out;
  };
  const cost = (r: number[]) => r.reduce((c, q) => c + q * q, 0);
  const normal = (v: Float64Array, r: number[]) => {
    const J: Float64Array[] = [];
    for (let k = 0; k < N; k += 1) { const w = new Float64Array(v); w[k] += 0.1; const q = residuals(w); J.push(Float64Array.from(q, (c, n) => (c - r[n]) / 0.1)); }
    const A = J.map((a) => J.map((b) => { let c = 0; for (let n = 0; n < r.length; n += 1) c += a[n] * b[n]; return c; }));
    return { A, g: J.map((a) => { let c = 0; for (let n = 0; n < r.length; n += 1) c += a[n] * r[n]; return c; }) };
  };
  const invert = (A: number[][], more: number) => {
    const M = A.map((row, a) => [...row.map((q, b) => (a === b ? q * (1 + more) + 1e-9 : q)), ...A.map((_, b) => (a === b ? 1 : 0))]);
    for (let a = 0; a < N; a += 1) { const p = M[a][a]; for (let b = a; b < 2 * N; b += 1) M[a][b] /= p; for (let c = 0; c < N; c += 1) if (c !== a && M[c][a]) { const q = M[c][a]; for (let b = a; b < 2 * N; b += 1) M[c][b] -= q * M[a][b]; } }
    return M.map((row) => row.slice(N));
  };
  let best: { c: number; v: Float64Array } | undefined;
  for (const start of [20, 80, -60]) {
    let v = new Float64Array(N).map((_, k) => (k % 3 ? 0 : start)), r = residuals(v), c = cost(r), more = 1e-2;
    for (let round = 0; round < 25; round += 1) {
      const { A, g } = normal(v, r), before = c;
      for (let tries = 0; tries < 6; tries += 1) {
        const V = invert(A, more), w = v.map((q, a) => q - Math.max(-30, Math.min(30, V[a].reduce((d, z, b) => d + z * g[b], 0)))), r2 = residuals(w), c2 = cost(r2);
        if (c2 < c) { v = w; r = r2; c = c2; more = Math.max(1e-6, more / 5); break; }
        more *= 6;
      }
      if (before - c < 1e-3 * before) break;
    }
    if (!best || c < best.c) best = { c, v };
  }
  const v = best!.v, cover = invert(normal(v, residuals(v)).A, 0);
  return base.map((b, t) => {
    const [twist, bend, side] = v.slice(3 * t, 3 * t + 3), h = placed(b.ax, i, twist, bend, side);
    // The forearm's bone takes half of the twist, as the fit gives it (`body`).
    const was = placed(b.ax, i, handTurn(b.D, i).twist, 0, 0).n;
    const turned = Math.atan2(dot(cross(was, h.n), b.ax.f), dot(was, h.n));
    return { twist, bend, side, off: [0, 1, 2].map((k) => Math.sqrt(cover[3 * t + k][3 * t + k])) as [number, number, number], palmWay: turn(b.cam, h.palm), tip: add(b.wrist, turn(h.D, mul(HAND[i].tip, b.x[I.armLong]))), fore: qmul(qexp(mul(b.ax.f, turned / 2)), b.D[ARM[i].fore]), hand: h.D };
  });
}
/** Which way the palm faces, seen from the lens, for a twist with the hand straight. */
export const palmAt = (x: Float64Array, i: 0 | 1, twist: number): V => turn(toCamera(x), placed(axes(body(x).D, i), i, twist, 0, 0).palm);
/** The finger tips and the palm's way of a made-up hand on a fitted arm, as the lens has them: for the test. */
export function madeHand(x: Float64Array, i: 0 | 1, twist: number, bend: number, side: number) {
  const b = body(x), cam = toCamera(x), h = placed(axes(b.D, i), i, twist, bend, side);
  return { tip: seen(x, cam, add(b.p[`wrist${i ? 'R' : 'F'}`], turn(h.D, mul(HAND[i].tip, x[I.armLong])))), palm: turn(cam, h.palm) };
}
