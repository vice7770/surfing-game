/**
 * A pool on the bench, for `pool-wave.ts` (`BENCH=<json>`): a level machine floor, a reef whose edge runs away from its tip on both sides, and a machine that sends a wave in its lasting form every T seconds.
 * The game's own solver steps it; nothing of the game's pool is in it. Lengths in m, angles in degrees, depths below the still water.
 */
import { BoussinesqSolver } from '../src/wave/BoussinesqSolver';
import { relaxationRamp } from '../src/wave/ShallowWaterSolver';
import { solitaryShape } from '../src/wave/steadyWave';

export interface BenchPool {
  /** The wave at the machine, and the seconds between two. */
  H: number; T: number;
  /** The machine's floor, then each climb as [1 in so many, up to this depth], in order; the last one ends at the line where the white may begin. */
  floor: [number, ...[number, number][]];
  /** The line's angle from the crests, its half-length square to the waves at the tip, and how far along shore it goes before the reef fades. */
  angle: number; half: number; reach: number;
  /** One arm only (toward +x), or both. */
  arms?: 1 | 2;
  /** The reef's top behind the line, the lagoon behind it, and the beach as 1 in so many. */
  top?: number; lagoon?: number; beach?: number;
  /** Water between the arms' inner end and the beach's foot, and between the machine and the first climb. */
  inside?: number; quiet?: number;
  /** The machine's zone; the onset; whether the break waits for the line. */
  zone?: number; onset?: number; held?: boolean;
  /** Only the half toward +x of a pool with two arms, a wall on its axis being its mirror (true unless given false). */
  mirror?: boolean;
  /** Where the surfer waits: so far along from the tip and so far out from the line there. */
  startX?: number; startOut?: number;
  sharp?: boolean;
}

export interface BenchSea { solver: BoussinesqSolver; step(dt: number): void; breakPoint(): { x: number; z: number }; lineZ(x: number): number; depthAt(x: number, z: number): number; machine: { speed: number; rest: number; back: number; edge: number } }

export function benchSea(p: BenchPool): BenchSea {
  const [D, ...climbs] = p.floor, slope = Math.tan((p.angle * Math.PI) / 180), lagoon = p.lagoon ?? 1.6, beach = p.beach ?? 12, top = p.top ?? 14, arms = p.arms ?? 2, last = climbs.length ? climbs[climbs.length - 1][1] : D;
  // The profile seaward of the line: [metres out, depth], from the line outward.
  const out: [number, number][] = [[0, last]];
  for (let i = climbs.length - 1; i >= 0; i -= 1) { const from = i ? climbs[i - 1][1] : D; out.push([out[out.length - 1][0] + (from - climbs[i][1]) * climbs[i][0], from]); }
  const climb = out[out.length - 1][0], innerZ = -(lagoon * beach) - (p.inside ?? 20) - top, tipZ = innerZ - (p.reach - p.half) * slope, half = p.reach + 24, mirror = arms === 2 && p.mirror !== false;
  // The line, its corner at the tip rounded over a few metres.
  const lineZ = (x: number): number => { const u = Math.max(0, (arms === 2 ? Math.abs(x) : x) - p.half); return tipZ + slope * (Math.hypot(u, 4) - 4); };
  const profile = (ahead: number): number => {
    if (ahead >= 0) { let k = 1; while (k < out.length - 1 && ahead > out[k][0]) k += 1; if (out.length < 2 || ahead >= climb) return D; const [a, da] = out[k - 1], [b, db] = out[k]; return da + ((db - da) * (ahead - a)) / (b - a); }
    return Math.min(Math.max(last, lagoon), last + Math.max(0, -ahead - top) / 12);
  };
  const smooth = (v: number): number => { const t = Math.min(1, Math.max(0, v)); return t * t * (3 - 2 * t); };
  const depthAt = (x: number, z: number): number => {
    const reef = profile(lineZ(x) - z), past = smooth((Math.abs(x) - p.reach) / 20), deep = Math.max(lagoon, Math.min(D, reef + (D - reef) * past));
    return Math.min(past > 0 ? deep : reef, -z / beach);
  };
  const edge = Math.floor(tipZ - climb - (p.quiet ?? 6)), zone = p.zone ?? 50, far = edge - zone, shore = 14;
  const solver = new BoussinesqSolver({ ...(mirror ? { nx: Math.round(half), xMin: 0 } : { nx: Math.round(2 * half), xMin: -half, xBoundary: 'periodic' as const }), dx: 1, zEdges: Float64Array.from({ length: shore - far + 1 }, (_, i) => far + i) }, depthAt,
    { ...(p.sharp === false ? {} : { sharpCrests: true }), breaking: { onset: p.onset ?? 0.32, onsetAt: () => p.onset ?? 0.32, joinAt: () => 0 } });
  // The lasting form on this depth; what a wave carries in runs out again evenly until the next.
  let form = solitaryShape(p.H, D), rest = 0, back = 0;
  for (let i = 0; i < 6; i += 1) { let mass = 0; form.eta.forEach((e, k) => { mass += (k ? 2 : 1) * e * form.step; }); back = mass / p.T; rest = mass / (form.speed - back / D) / p.T; form = solitaryShape(p.H, D - rest); }
  const speed = form.speed - back / (D - rest), shape = (x: number): number => { const f = Math.abs(x) / form.step, k = Math.floor(f); return k + 1 < form.eta.length ? form.eta[k] + (form.eta[k + 1] - form.eta[k]) * (f - k) : 0; };
  const { nx, nz, zCenters, xCenters } = solver, weights = new Float64Array(nx * nz), first = 4, row = { z: Number.NaN, t: Number.NaN, eta: 0, q: 0 };
  for (let iz = 0; iz < nz; iz += 1) if (zCenters[iz] < edge) weights.fill(relaxationRamp((edge - zCenters[iz]) / zone), iz * nx, (iz + 1) * nx);
  solver.addRelaxationZone({ weights, target: (_x: number, z: number, t: number, o: { eta: number; qx: number; qz: number }) => {
    if (z !== row.z || t !== row.t) {
      let e = 0;
      for (let n = Math.floor((t - first) / p.T) - 3; n <= (t - first) / p.T + 3; n += 1) if (n >= 0) e += shape(z - edge - speed * (t - first - n * p.T));
      const on = Math.min(1, t / first);
      row.z = z; row.t = t; row.eta = e - rest * on; row.q = speed * e - back * on;
    }
    o.eta = row.eta; o.qx = 0; o.qz = row.q;
  } });
  if (p.held !== false) for (let iz = 0; iz < nz; iz += 1) for (let ix = 0; ix < nx; ix += 1) { const x = xCenters[ix], past = Math.abs(x) > p.reach; if (past ? depthAt(x, zCenters[iz]) > 1 : zCenters[iz] < lineZ(x)) solver.holdBreak(iz * nx + ix, true); }
  const startX = p.startX ?? p.half + 4;
  return { solver, step: (dt) => solver.step(dt), breakPoint: () => ({ x: startX, z: lineZ(startX) }), lineZ, depthAt, machine: { speed, rest, back: back / D, edge } };
}
