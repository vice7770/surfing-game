/**
 * Finds the pose of the game's surfer (`pose-body.ts`) that explains points put on a clip, all pictures of a window at once: least squares
 * with (1) the points, (2) the rules of a body (joint limits, nothing through anything, feet on the deck by construction, usual human
 * places, all weak), (3) smooth movement in time. Levenberg-Marquardt on a banded matrix. It also says how far each number can be off.
 */
import { DEG, D, HEIGHT, I, LAYOUT, STEP, add, body, cross, deck, dot, len, moved, mul, neutral, qexp, qinv, qlog, qmul, quat, seen, setQuat, sub, toCamera, turn, unit, BOARD_LENGTH, CENTRE, TO_TOES, railHalfWidth, type Body, type Q, type V } from './pose-body';

export type Point = [number, number, number] | null;
export interface Picture { t: number; p: Record<string, Point> }
/**
 * What a reader said that points can't: `look` is which way a part faces, `chest`, `pelvis`, `head`, in the camera (x right, y up, z to the
 * lens; only its direction counts), good to `sd` degrees; `near`/`far` that one mark is nearer to the lens than another by `by` body heights
 * (`sd` in body heights), and with `cover` that it hides it: no further off in the picture than that; `onDeck` that a mark lies on the deck (`sd` in m); `open`
 * how far the deck is turned to the lens, degrees (0 edge-on, below 0 the bottom shows), from the board's width against its length;
 * `heading` where the nose points (as `Setup.yaw`), where two headings fit alike and the wave decides.
 */
export interface Hint { from?: number; to?: number; look?: 'chest' | 'pelvis' | 'head'; way?: V; near?: string; far?: string; by?: number; cover?: number; onDeck?: string; open?: number; heading?: number; sd: number }
export interface Setup {
  /** Degrees: the lens' look down and the board's heading in the picture (90: nose to the right, 0: to the lens), each with how sure. */
  tilt: [number, number]; yaw: [number, number][]; hints: Hint[];
  /** The usual error of a clearly seen point, share of the body's height. */
  error?: number; boardLength?: [number, number];
  /** One over the lens' distance, 1/m, and how sure; left out: a far lens. */
  close?: [number, number];
}
export const MARKS = ['crown', 'chin', 'nose', 'neck', 'shoulderF', 'elbowF', 'wristF', 'fingersF', 'shoulderR', 'elbowR', 'wristR', 'fingersR', 'hipF', 'kneeF', 'ankleF', 'toesF', 'hipR', 'kneeR', 'ankleR', 'toesR', 'boardNose', 'boardTail', 'railL', 'railR'];
/** How well a mark on a person can stand for our joint, share of body height, on top of the reader's own error. Hips are read through clothes. */
const LOOSE: Record<string, number> = { crown: 0.03, chin: 0.02, nose: 0.015, neck: 0.03, shoulderF: 0.03, shoulderR: 0.03, hipF: 0.04, hipR: 0.04, kneeF: 0.012, kneeR: 0.012, fingersF: 0.02, fingersR: 0.02, toesF: 0.015, toesR: 0.015, boardNose: 0.02, boardTail: 0.03, railL: 0.012, railR: 0.012 };
/** The board's edge from near the tail to near the nose: half width, height, place along. */
const EDGE: V[] = [-0.42, -0.3, -0.15, 0, 0.15, 0.27, 0.36, 0.44].map((f) => { const z = f * BOARD_LENGTH; return [railHalfWidth(z), deck(z) - 0.015 - CENTRE[1], z - CENTRE[2]]; });

export function residuals(x: Float64Array, pic: Picture, size: number, set: Setup, start: [number, number], out: number[]): number[] {
  out.length = 0;
  const b: Body = body(x);
  const cam = toCamera(x);
  const { p, m } = b;
  const error = set.error ?? 0.012;
  // 1. The points. A gross mistake counts less and less (Huber's square root form).
  // A rail's mark says where the edge runs, not which place along it: its way to the drawn edge counts. Which edge is `railL` changes as the
  // board rolls: the pairing that fits better.
  const edge = (side: number) => EDGE.map(([half, y, z]) => seen(x, cam, turn(b.board, [side * half, y, z])));
  const apart = (o: Point, line: number[][]) => {
    if (!o) return 0;
    let least = 1e9;
    for (let i = 1; i < line.length; i += 1) {
      const [ax, ay] = line[i - 1], dx = line[i][0] - ax, dy = line[i][1] - ay;
      const u = Math.max(0, Math.min(1, ((o[0] - ax) * dx + (o[1] - ay) * dy) / (dx * dx + dy * dy + 1e-9)));
      least = Math.min(least, Math.hypot(o[0] - ax - u * dx, o[1] - ay - u * dy));
    }
    return least;
  };
  const rail: Record<string, number> = {};
  if (pic.p.railL || pic.p.railR) {
    const e = [edge(-1), edge(1)];
    const [a0, b0, a1, b1] = [apart(pic.p.railL, e[0]), apart(pic.p.railR, e[1]), apart(pic.p.railL, e[1]), apart(pic.p.railR, e[0])];
    [rail.railL, rail.railR] = a0 + b0 <= a1 + b1 ? [a0, b0] : [a1, b1];
  }
  for (const k of MARKS) {
    const o = pic.p[k];
    if (!o || !(o[2] > 0)) { out.push(0, 0); continue; }
    const sd = Math.hypot(o[2] >= 2 ? error : 0.025, LOOSE[k] ?? 0.01) * size;
    if (k in rail) { const r = rail[k] / sd; out.push(r <= 2 ? r : Math.sqrt(4 * r - 4), 0); continue; }
    const s = seen(x, cam, p[k]);
    const dx = (s[0] - o[0]) / sd, dy = (s[1] - o[1]) / sd;
    const r = Math.hypot(dx, dy);
    const w = r <= 2 ? 1 : Math.sqrt(4 * r - 4) / r;
    out.push(dx * w, dy * w);
  }
  // 2. What is usual (weak) and what can't be (strong).
  const near = (v: number, mean: number, sd: number) => out.push((v - mean) / sd);
  const within = (v: number, lo: number, hi: number, sd: number) => out.push(v < lo ? (lo - v) / sd : v > hi ? (v - hi) / sd : 0);
  const a = (n: string) => x[I[n]] / DEG;
  near(a('tilt'), set.tilt[0], set.tilt[1]); near(a('level'), 0, 2); near(x[I.close], set.close?.[0] ?? 0, set.close?.[1] ?? 0.01); near(a('yaw'), start[0], start[1]);
  near(x[I.boardScale] * BOARD_LENGTH, set.boardLength?.[0] ?? BOARD_LENGTH, set.boardLength?.[1] ?? 0.08);
  near(x[I.trunkLong], 1, 0.05); near(x[I.armLong], 1, 0.06); near(x[I.legLong], 1, 0.05);
  near(a('pitch'), 0, 25); near(a('roll'), 0, 40);
  near(a('flex'), 25, 20); within(a('flex'), -10, 70, 4); near(a('twist'), 0, 18); within(a('twist'), -45, 45, 4); near(a('side'), 0, 10); within(a('side'), -30, 30, 4);
  near(m.headTurn / DEG, 15, 35); within(m.headTurn / DEG, -85, 85, 5); near(m.headNod / DEG, -10, 25); within(m.headNod / DEG, -65, 50, 5); near(m.headSide / DEG, 0, 18);
  // The pelvis: to the toes, open to the nose. Read half off its front and half off its upside, so a deep fold still has a direction.
  const up = turn(quat(x, 'pelvis'), [0, 1, 0]);
  near(Math.atan2(p.pelvisFacing[2] + 0.5 * up[2], -p.pelvisFacing[0] - 0.5 * up[0]) / DEG, 25, 35);
  // The weight over the feet: on the line that leans half as far as the board rolls, and between the feet.
  const w = sub(p.mass, p.feet);
  near(Math.atan2(-w[0], w[1]) / DEG, 0.5 * a('roll'), 16); near(w[2], 0, 0.14);
  for (const [s, i] of [['F', 0], ['R', 1]] as const) {
    const rise = m[`armRise${s}`] / DEG;
    near(a(`lift${s}`), Math.max(0, (rise - 30) / 3), 6); near(a(`forward${s}`), 15 * Math.max(-0.7, m[`armFront${s}`]), 7);
    near(rise, 45, 45); within(rise, 0, 155, 6); within(m[`armFront${s}`], -0.85, 2, 0.08); within(m[`armOut${s}`], -0.55, 2, 0.08);
    near(m[`armTurn${s}`] / DEG, 20, 40); within(m[`armTurn${s}`] / DEG, -70, 95, 6);
    near(a(`elbow${s}`), 35, 35); within(a(`elbow${s}`), 4, 145, 3);
    near(a(`palm${s}`), 0, 30); near(a(`wrist${s}`), 0, 18);
    within(m[`over${s}`], 0, 0, 0.008);
    near(a(`knee${s}`), s === 'F' ? 5 : 12, 18); within(a(`heel${s}`), 0, 55, 2); near(a(`heel${s}`), 0, s === 'F' ? 10 : 20);
    within(m[`bend${s}`] / DEG, 6, 150, 4); within(m[`ankleFlex${s}`] / DEG, -35, 40, 4);
    // A crouch folds the hips as it bends the knees (nobody sinks with the trunk leaning back), and no knee is far from half bent for long.
    near((m[`hipFlex${s}`] - 0.85 * m[`bend${s}`]) / DEG, 8, 20); near(m[`bend${s}`] / DEG, 60, 45);
    within(m[`hipFlex${s}`] / DEG, -20, 128, 4); within(m[`hipOut${s}`] / DEG, -22, 62, 4); near(m[`hipTurn${s}`] / DEG, 10, 25); within(m[`hipTurn${s}`] / DEG, -40, 60, 5);
    near(x[I[`footX${s}`]], 0, 0.07); near(x[I[`footZ${s}`]], i ? -0.6 : 0.05, 0.15); near(a(`footTurn${s}`), i ? 5 : 28, 14);
  }
  near(x[I.footZF] - x[I.footZR], 0.68, 0.12);
  // Nothing through anything: marks of the arms and knees against trunk, head, thighs, shins and deck, m.
  const inv = qinv(b.D[3]), spine = sub(p.neck, p.pelvis);
  const line = (v: V, c: V, d: V, r: number) => { const cd = sub(d, c); const t = Math.max(0, Math.min(1, dot(sub(v, c), cd) / dot(cd, cd))); within(len(sub(v, add(c, mul(cd, t)))), r, 9, 0.015); };
  const boardInv = qinv(b.board);
  for (const [s, o] of [['F', 'R'], ['R', 'F']] as const) {
    const fore = mul(add(p[`elbow${s}`], p[`wrist${s}`]), 0.5);
    for (const [v, r] of [[p[`elbow${s}`], 0.04], [fore, 0.035], [p[`wrist${s}`], 0.03], [p[`fingers${s}`], 0.01]] as const) {
      // The trunk is wide and flat: 0.145 m to the side, 0.1 m to the front and back.
      const t = Math.max(0, Math.min(1, dot(sub(v, p.pelvis), spine) / dot(spine, spine)));
      const q = turn(inv, sub(v, add(p.pelvis, mul(spine, t))));
      within(Math.sqrt((q[0] / (0.145 + r)) ** 2 + (q[2] / (0.1 + r)) ** 2 + (q[1] / 0.12) ** 2), 1, 99, 0.12);
      line(v, p.hipF, p.kneeF, 0.065 + r); line(v, p.hipR, p.kneeR, 0.065 + r);
      line(v, p.kneeF, p.ankleF, 0.045 + r); line(v, p.kneeR, p.ankleR, 0.045 + r);
      line(v, p.head, p.crown, 0.09 + r);
    }
    line(p[`knee${s}`], p[`hip${o}`], p[`knee${o}`], 0.11); line(p[`knee${s}`], p[`knee${o}`], p[`ankle${o}`], 0.095);
    for (const [v, clear] of [[p[`knee${s}`], 0.05], [p[`wrist${s}`], 0.02], [p[`fingers${s}`], 0.005]] as const) {
      const l = add(turn(boardInv, v), CENTRE);
      const over = Math.abs(l[2]) < BOARD_LENGTH / 2 && Math.abs(l[0]) < railHalfWidth(l[2]) + 0.02;
      const h = l[1] - deck(l[2]);
      out.push(over && h < clear && h > -0.35 ? (clear - h) / 0.015 : 0);
    }
  }
  // 3. What the reader's notes say.
  for (const h of set.hints) {
    const on = pic.t >= (h.from ?? -1e9) - 1e-6 && pic.t <= (h.to ?? 1e9) + 1e-6;
    if (h.heading !== undefined) out.push(on ? (a('yaw') - h.heading) / h.sd : 0);
    else if (h.look) {
      if (!on) { out.push(0, 0, 0); continue; }
      const f = turn(cam, p[`${h.look}Facing`]), g = unit(h.way!);
      for (let i = 0; i < 3; i += 1) out.push((f[i] - g[i]) / (h.sd * DEG));
    } else if (h.open !== undefined) out.push(on ? (Math.asin(turn(qmul(cam, b.board), [0, 1, 0])[2]) / DEG - h.open) / h.sd : 0);
    else if (h.onDeck) {
      const l = add(turn(boardInv, p[h.onDeck]), CENTRE);
      out.push(on ? (l[1] - deck(l[2]) - 0.015) / h.sd : 0);
    } else {
      const d = turn(cam, sub(p[h.near!], p[h.far!]));
      out.push(on ? Math.min(0, d[2] / HEIGHT - (h.by ?? 0)) / h.sd : 0, on && h.cover ? Math.max(0, Math.hypot(d[0], d[1]) / HEIGHT - h.cover) / h.sd : 0);
    }
  }
  return out;
}

/** Second differences in time (or first, for what should stay put), a picture's gaps of any length. */
interface Link { t: number; e: number; r: number[]; w: number[] }
function links(xs: Float64Array[], ts: number[]): Link[] {
  const out: Link[] = [];
  for (const e of LAYOUT) {
    const i = I[e.name], d = D[e.name];
    for (let t = 1; t < xs.length; t += 1) {
      if (e.stiff) {
        const sd = e.stiff * Math.sqrt(ts[t] - ts[t - 1]);
        out.push({ t: t - 1, e: d, r: [(xs[t][i] - xs[t - 1][i]) / sd], w: [-1 / sd, 1 / sd] });
      }
      if (!e.calm || t < 2) continue;
      const h1 = ts[t - 1] - ts[t - 2], h2 = ts[t] - ts[t - 1];
      const k = 1 / ((e.calm * (h1 + h2)) / 2);
      const at = (n: number): Q => [xs[n][i], xs[n][i + 1], xs[n][i + 2], xs[n][i + 3]];
      const v = e.quat ? sub(mul(qlog(qmul(qinv(at(t - 1)), at(t))), 1 / h2), mul(qlog(qmul(qinv(at(t - 2)), at(t - 1))), 1 / h1)) : [(xs[t][i] - xs[t - 1][i]) / h2 - (xs[t - 1][i] - xs[t - 2][i]) / h1];
      // A strong push now and then is human: from twice the usual size on it counts by its size, not its square.
      const size = Math.hypot(...v) * k;
      const soft = size <= 2 ? 1 : Math.sqrt(4 * size - 4) / size;
      out.push({ t: t - 2, e: d, r: v.map((z) => z * k * soft), w: [(k * soft) / h1, -k * soft * (1 / h1 + 1 / h2), (k * soft) / h2] });
    }
  }
  return out;
}

export interface Fit { xs: Float64Array[]; cost: number; points: number; cover?: Float64Array[] }

export function solve(start: Float64Array[], pics: Picture[], size: number, set: Setup, yaw: [number, number], rounds = 60, cover = false): Fit {
  const T = pics.length, N = T * STEP, B = 3 * STEP;
  const ts = pics.map((p) => p.t);
  let xs = start;
  const total = (ys: Float64Array[]) => {
    let c = 0;
    const r: number[] = [];
    for (let t = 0; t < T; t += 1) { residuals(ys[t], pics[t], size, set, yaw, r); for (const v of r) c += v * v; }
    for (const l of links(ys, ts)) for (const v of l.r) c += v * v;
    return c;
  };
  // Lower band, row by row: A[i * B + (i - j)] for j <= i.
  const A = new Float64Array(N * B), L = new Float64Array(N * B), g = new Float64Array(N);
  const assemble = () => {
    A.fill(0); g.fill(0);
    const r: number[] = [], r2: number[] = [], d = new Float64Array(STEP);
    for (let t = 0; t < T; t += 1) {
      residuals(xs[t], pics[t], size, set, yaw, r);
      const J: Float64Array[] = [];
      for (let k = 0; k < STEP; k += 1) {
        const h = k === D.tx || k === D.ty ? 0.05 : 1e-4;
        d[k] = h; residuals(moved(xs[t], d), pics[t], size, set, yaw, r2); d[k] = 0;
        const col = new Float64Array(r.length);
        for (let i = 0; i < r.length; i += 1) col[i] = (r2[i] - r[i]) / h;
        J.push(col);
      }
      for (let a = 0; a < STEP; a += 1) {
        const ia = t * STEP + a, ja = J[a];
        for (let i = 0; i < r.length; i += 1) g[ia] += ja[i] * r[i];
        for (let c = 0; c <= a; c += 1) { const jc = J[c]; let v = 0; for (let i = 0; i < r.length; i += 1) v += ja[i] * jc[i]; A[ia * B + (a - c)] += v; }
      }
    }
    for (const l of links(xs, ts)) for (let n = 0; n < l.r.length; n += 1) for (let a = 0; a < l.w.length; a += 1) {
      const ia = (l.t + a) * STEP + l.e + n;
      g[ia] += l.w[a] * l.r[n];
      for (let c = 0; c <= a; c += 1) A[ia * B + (a - c) * STEP] += l.w[a] * l.w[c];
    }
  };
  const factor = (lambda: number) => {
    for (let i = 0; i < N; i += 1) {
      const j0 = Math.max(0, i - B + 1), io = i * B + i;
      for (let j = j0; j <= i; j += 1) {
        let s = A[i * B + (i - j)];
        if (i === j) s += lambda * (s + 1e-6);
        const jo = j * B + j;
        for (let k = Math.max(j0, j - B + 1); k < j; k += 1) s -= L[io - k] * L[jo - k];
        if (i === j) { if (s <= 0) return false; L[i * B] = Math.sqrt(s); } else L[i * B + (i - j)] = s / L[j * B];
      }
    }
    return true;
  };
  const back = (b: Float64Array) => {
    for (let i = 0; i < N; i += 1) { let s = b[i]; for (let j = Math.max(0, i - B + 1); j < i; j += 1) s -= L[i * B + (i - j)] * b[j]; b[i] = s / L[i * B]; }
    for (let i = N - 1; i >= 0; i -= 1) { const v = b[i] / L[i * B]; b[i] = v; for (let j = Math.max(0, i - B + 1); j < i; j += 1) b[j] -= L[i * B + (i - j)] * v; }
    return b;
  };
  let cost = total(xs), lambda = 1e-2;
  for (let round = 0; round < rounds; round += 1) {
    assemble();
    let better = false;
    for (let tries = 0; tries < 8; tries += 1) {
      if (factor(lambda)) {
        const step = back(g.map((v) => -v));
        // No single trial turns a joint by more than about 35 degrees.
        const ys = xs.map((x, t) => { const d = step.slice(t * STEP, (t + 1) * STEP); for (let k = 0; k < STEP; k += 1) if (k !== D.tx && k !== D.ty) d[k] = Math.max(-0.6, Math.min(0.6, d[k])); return moved(x, d); });
        const c = total(ys);
        if (c < cost) { better = cost - c > 2e-4 * cost; xs = ys; cost = c; lambda = Math.max(1e-7, lambda / 5); break; }
      }
      lambda *= 6;
    }
    if (!better) break;
  }
  let points = 0;
  const r: number[] = [];
  xs.forEach((x, t) => { residuals(x, pics[t], size, set, yaw, r); for (let i = 0; i < MARKS.length * 2; i += 1) points += r[i] * r[i]; });
  const fit: Fit = { xs, cost, points };
  if (cover) {
    // How far each number can be off if this is the right one of the possible poses: each picture's own block of the inverse.
    assemble(); factor(1e-9);
    fit.cover = xs.map((_, t) => {
      const C = new Float64Array(STEP * STEP);
      for (let k = 0; k < STEP; k += 1) { const b = new Float64Array(N); b[t * STEP + k] = 1; back(b); C.set(b.subarray(t * STEP, (t + 1) * STEP), k * STEP); }
      return C;
    });
  }
  return fit;
}

// --- Several starts, so that a wrong depth doesn't stay ------------------------------------------------------------------
/** The turn whose axes are x, y, z. */
export function basis(x: V, y: V, z: V): Q {
  const tr = x[0] + y[1] + z[2];
  if (tr > 0) { const s = 2 * Math.sqrt(tr + 1); return [(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4]; }
  if (x[0] > y[1] && x[0] > z[2]) { const s = 2 * Math.sqrt(1 + x[0] - y[1] - z[2]); return [s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s]; }
  if (y[1] > z[2]) { const s = 2 * Math.sqrt(1 + y[1] - x[0] - z[2]); return [(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s]; }
  const s = 2 * Math.sqrt(1 + z[2] - x[0] - y[1]); return [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s];
}
/** An arm, or half of it, turned to the other side of the picture plane: the same in the picture. */
function flipArm(x: Float64Array, s: 'F' | 'R', what: 'upper' | 'fore' | 'both'): Float64Array {
  const y = new Float64Array(x), b = body(x), cam = toCamera(x), inv = qinv(cam);
  const m = (v: V, yes: boolean): V => { const c = turn(cam, v); return yes ? turn(inv, [c[0], c[1], -c[2]]) : v; };
  const u = unit(m(sub(b.p[`elbow${s}`], b.p[`shoulder${s}`]), what !== 'fore')), f = unit(m(sub(b.p[`wrist${s}`], b.p[`elbow${s}`]), what !== 'upper'));
  let front = sub(f, mul(u, dot(f, u)));
  if (len(front) < 0.05) front = sub(b.p.chestFacing, mul(u, dot(b.p.chestFacing, u)));
  const z = unit(front), up = mul(u, -1);
  setQuat(y, `arm${s}`, qmul(qinv(b.D[6 + (s === 'F' ? 0 : 9)]), basis(cross(up, z), up, z)));
  y[I[`elbow${s}`]] = Math.max(8 * DEG, Math.acos(Math.max(-1, Math.min(1, dot(u, f)))));
  return y;
}

export interface Other { what: string; more: number; xs: Float64Array[] }
export interface Answer extends Fit { size: number; yaw: [number, number]; others: Other[] }

export function fitClip(pics: Picture[], set: Setup, log: (s: string) => void = () => {}): Answer {
  // How large the surfer is, px a metre: a part is never seen longer than it is, so the longest seen of each kind.
  const long: number[] = [];
  const parts: [string, string, number][] = [['kneeF', 'ankleF', 0.4054], ['kneeR', 'ankleR', 0.4054], ['hipF', 'kneeF', 0.3897], ['hipR', 'kneeR', 0.3897], ['shoulderF', 'elbowF', 0.243], ['shoulderR', 'elbowR', 0.243], ['elbowF', 'wristF', 0.2244], ['elbowR', 'wristR', 0.2244], ['crown', 'chin', 0.23]];
  for (const [a, b, l] of parts) {
    const ls = pics.flatMap((p) => (p.p[a] && p.p[b] ? [Math.hypot(p.p[a]![0] - p.p[b]![0], p.p[a]![1] - p.p[b]![1]) / l] : [])).sort((u, v) => u - v);
    if (ls.length > 2) long.push(ls[Math.floor(ls.length * 0.85)]);
  }
  long.sort((a, b) => a - b);
  const scale = long[Math.floor(long.length * 0.7)];
  const size = scale * HEIGHT;
  log(`surfer about ${size.toFixed(0)} px tall standing`);
  const begin = (yaw: number, lean: number, open: number) => pics.map((pic) => {
    const x = neutral();
    x[I.scale] = Math.log(scale); x[I.yaw] = yaw * DEG; x[I.tilt] = set.tilt[0] * DEG;
    setQuat(x, 'pelvis', qmul(qexp([0, open * DEG, 0]), qmul(TO_TOES, qexp([lean * DEG, 0, 0]))));
    // Slide the picture so that the middle of the seen points meets the body's.
    const b = body(x), cam = toCamera(x);
    let n = 0, dx = 0, dy = 0;
    for (const k of MARKS) { const o = pic.p[k]; if (!o || k.startsWith('rail') || k.startsWith('board')) continue; const s = seen(x, cam, b.p[k]); dx += o[0] - s[0]; dy += o[1] - s[1]; n += 1; }
    if (n) { x[I.tx] += dx / n; x[I.ty] += dy / n; }
    return x;
  });
  const all: { what: string; fit: Fit; yaw: [number, number] }[] = [];
  for (const yaw of set.yaw) for (const [lean, open] of [[15, 25], [45, 60], [45, 0]]) {
    const fit = solve(begin(yaw[0], lean, open), pics, size, set, yaw, 40);
    all.push({ what: `start: board at ${yaw[0]}, lean ${lean}, open ${open}`, fit, yaw });
    log(`${all.at(-1)!.what}: ${fit.cost.toFixed(0)} (points ${fit.points.toFixed(0)}), board ${(fit.xs[0][I.yaw] / DEG).toFixed(0)} to ${(fit.xs.at(-1)![I.yaw] / DEG).toFixed(0)}`);
  }
  all.sort((a, b) => a.fit.cost - b.fit.cost);
  const { yaw } = all[0];
  let { fit } = all[0];
  const others: Other[] = [];
  // Each arm the other way round, the whole window and each half.
  const T = pics.length;
  for (let pass = 0; pass < 2; pass += 1) {
    let changed = false;
    for (const s of ['F', 'R'] as const) for (const what of ['upper', 'fore', 'both'] as const) for (const [a, b] of [[0, T], [0, Math.ceil(T / 2)], [Math.floor(T / 2), T]]) {
      let next = solve(fit.xs.map((x, t) => (t >= a && t < b ? flipArm(x, s, what) : x)), pics, size, set, yaw, 7);
      if (next.cost < fit.cost + 30) next = solve(next.xs, pics, size, set, yaw, 14);
      const name = `${s === 'F' ? 'front' : 'rear'} arm, ${what}, pictures ${a} to ${b - 1}, to the other side`;
      if (next.cost < fit.cost - 0.5) { log(`${name}: ${fit.cost.toFixed(0)} -> ${next.cost.toFixed(0)}`); fit = next; changed = true; }
      others.push({ what: name, more: next.cost, xs: next.xs });
    }
    if (!changed) break;
  }
  const last = solve(fit.xs, pics, size, set, yaw, 60, true);
  const rest = [...all.map((o) => ({ what: o.what, more: o.fit.cost, xs: o.fit.xs })), ...others].map((o) => ({ ...o, more: o.more - last.cost }));
  return { ...last, size, yaw, others: rest };
}
