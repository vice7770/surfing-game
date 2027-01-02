import type { SeaState } from './SeaState';
import type { SurfZoneConfig, TankLayout } from './SurfZoneSimulation';
import { solitaryShape } from './steadyWave';
import { speedOf, WholeSea } from './wholeSea';

export type PoolRunConfig = Pick<SurfZoneConfig, 'spot' | 'poolRun' | 'poolWaves' | 'peelingPool' | 'stage'>;

export function poolRunOn(config: PoolRunConfig): boolean {
  return config.spot === 'pool' && config.poolRun === 'on' && config.poolWaves !== 'barrel'
    && !config.peelingPool && (config.stage ?? 2) === 2;
}

/** Lengths in metres. The crests run straight toward the beach (+z) on both sides of the tip. */
export const POOL_RUN = {
  /** Seconds from crest to crest at the machine. */
  period: 10,
  /** Seconds from hand-over to the first crest at the waiting surfer. */
  first: 9,
  /**
   * Seconds the column that fills the tank runs before the tank itself. The surge of its start from still water is back from the beach after 105 to 115 s:
   * with the sea's usual 75 s it came under the third and fourth wave of the 2.1 m pool, a second crest of 14 and 9 per cent behind them.
   */
  settle: 150,
  /** Metres of a row across the machine's zone, as fine as the rest: on the other seas' 4 m the 1.5 m wave lost 3 to 4 per cent of its height there. */
  rows: 1,
  /**
   * Still depth under the machine in wave heights. Over 2 H the crest came to the line 2.0 to 2.3 m behind beside the white; over this one it hangs back 0.5 to 0.7 m, and
   * at all three sizes as many of the test surfers or more are still up after 9 s (189 rides each, docs/research/pool-wave-2027-01-01 on claude/pool-wave).
   */
  floor: 1.59375,
  /** Metres toward shore for each metre the reef climbs. */
  climb: 40,
  /** Still depth at the break line, in the lagoon and at the breaking limit beyond the arms, in H. */
  lineDepth: 1.125,
  topDepth: 0.825,
  /** Level run after the climb. */
  top: 14,
  /** Metres toward shore per metre down the back of the reef. */
  descent: 12,
  /** Angle of either arm to a crest, degrees. */
  angle: 60,
  /** Half the length of the straight tip. With 4 m fewer were still up after 9 s on the largest wave (18 of 100 in place of 26). */
  half: 8,
  /** Distance over which the tip turns onto either arm. */
  corner: 4,
  /** Along-shore distance from the centre to the end of either arm. */
  reach: 90,
  /** Width over which the reef gives way to the deep return channel. */
  fade: 20,
  /** From the centre to either wall. */
  halfWidth: 114,
  /** Space left before the beach, measured from the unrounded plan of the reef. */
  inside: 20,
  /** Metres toward shore per metre up the beach. */
  beach: 12,
  /** End of the tank past the waterline. */
  shore: 14,
  /** Least distance between the machine and the foot of the climb. */
  quiet: 6,
  /** Length of the machine's relaxation zone. */
  zone: 50,
  /** Breaking onset everywhere the break is free. */
  onset: 0.35,
  /** The bench's join threshold on free cells. Only held cells block diagonal inheritance. */
  join: 0,
  /** The surfer waits this far along from the straight tip and this far seaward of the line. */
  startAlong: 11,
  startOut: 17,
  /** The board's nose at the start, degrees along the wave from straight to the beach, toward the open face: as a player would lie, and as every ride of the trials began. */
  startNose: 25,
  /** Foam may start this far along either arm beyond the straight tip. */
  startPast: 2,
  /** White further in belongs to an older wave. */
  startBehind: 25,
  /** Passes to settle the depth under a solitary wave on the bench. */
  rounds: 6,
  /** Seconds between samples of the machine's water. */
  sample: 0.01,
  /** Read the white this many times per second. */
  ticks: 20,
} as const;

export interface PoolRunShape {
  readonly height: number;
  readonly floor: number;
  readonly top: number;
  readonly lineDepth: number;
  readonly climbBehind: number;
  readonly climb: number;
  readonly tipZ: number;
  readonly edge: number;
}

const slope = Math.tan((POOL_RUN.angle * Math.PI) / 180);
const shapes = new Map<number, PoolRunShape>();

/** Height is crest over the water between waves at the machine, in metres. */
export function poolRunShape(height: number): PoolRunShape {
  const known = shapes.get(height);
  if (known) return known;
  const p = POOL_RUN;
  const floor = p.floor * height, top = p.topDepth * height, lineDepth = p.lineDepth * height;
  const climb = (floor - lineDepth) * p.climb, climbBehind = (lineDepth - top) * p.climb;
  // Lay out the straight arms first. Rounding the corner leaves a little more lagoon at their ends.
  const innerZ = -lineDepth * p.beach - p.inside - p.top - climbBehind;
  const tipZ = innerZ - (p.reach - p.half) * slope;
  const edge = Math.floor(tipZ - climb - p.quiet);
  const shape = { height, floor, top, lineDepth, climb, climbBehind, tipZ, edge };
  shapes.set(height, shape);
  return shape;
}

export function poolRunLineZ(x: number, shape: PoolRunShape): number {
  const u = Math.abs(x) - POOL_RUN.half;
  return u <= 0 ? shape.tipZ : shape.tipZ + slope * (Math.hypot(u, POOL_RUN.corner) - POOL_RUN.corner);
}

/** Still depth below the waterline, negative on dry land. Both slopes are measured along z. */
export function poolRunDepth(x: number, z: number, shape: PoolRunShape): number {
  const p = POOL_RUN;
  if (z <= shape.tipZ - shape.climb) return shape.floor;
  const behind = z - poolRunLineZ(x, shape);
  let depth = behind < shape.climbBehind
    ? Math.min(shape.floor, shape.lineDepth - behind / p.climb)
    : Math.min(shape.lineDepth, shape.top + Math.max(0, behind - shape.climbBehind - p.top) / p.descent);
  if (Math.abs(x) > p.reach) {
    // Even at the very start of the fade the bench cuts the channel to at least lagoon depth.
    const t = Math.min(1, (Math.abs(x) - p.reach) / p.fade);
    depth = Math.max(shape.lineDepth, depth + (shape.floor - depth) * t * t * (3 - 2 * t));
  }
  return Math.min(depth, -z / p.beach);
}

export function poolRunTank(shape: PoolRunShape): TankLayout {
  const { edge } = shape;
  // End the tank's blend while both floors are still level. Resolve the whole climb in fine rows.
  return {
    offshore: edge - POOL_RUN.zone, zoneInner: edge, blendEnd: edge + POOL_RUN.quiet,
    fineFrom: edge, shore: POOL_RUN.shore, edgeDepth: shape.floor,
  };
}

export function poolRunHeld(x: number, z: number, shape: PoolRunShape): boolean {
  return Math.abs(x) <= POOL_RUN.reach
    ? z < poolRunLineZ(x, shape)
    : poolRunDepth(x, z, shape) > shape.lineDepth;
}

export function poolRunTakeOff(shape: PoolRunShape): { x: number; z: number } {
  const x = POOL_RUN.half + POOL_RUN.startAlong;
  return { x, z: poolRunLineZ(x, shape) };
}

/** One lasting wave every period. The return stream lowers the water the next wave runs on. */
export function poolRunMachine(shape: PoolRunShape, at: number): WholeSea {
  const { height, floor, edge } = shape, { period, zone } = POOL_RUN;
  let form = solitaryShape(height, floor), rest = 0, back = 0;
  for (let round = 0; round < POOL_RUN.rounds; round += 1) {
    // Area under both halves, counting the crest once. The return flux is in m²/s.
    let area = 0;
    form.eta.forEach((e, k) => { area += (k ? 2 : 1) * e * form.step; });
    back = area / period;
    // The bench uses full depth here and lowered depth for the final speed below.
    // This leaves a small positive mean surface, measured separately in the period test.
    rest = back / (form.speed - back / floor);
    form = solitaryShape(height, floor - rest);
  }
  const speed = form.speed - back / (floor - rest);
  // Travel in seconds down the waiting column, including the last fraction of a metre.
  const takeOff = poolRunTakeOff(shape), end = takeOff.z - POOL_RUN.startOut;
  let way = 0;
  for (let z = edge; z < end; z += 1) {
    const dz = Math.min(1, end - z);
    way += dz / speedOf(height, poolRunDepth(takeOff.x, z + dz / 2, shape) - rest);
  }
  const wave = { at, way, height, speed };

  // WholeSea reads seconds from the crest. Sample both halves alike, with exactly one period on each side.
  const count = Math.ceil(period / POOL_RUN.sample), step = period / count;
  const eta = new Float64Array(2 * count + 1), flux = new Float64Array(eta.length);
  for (let i = 0; i <= count; i += 1) {
    const f = i * step * speed / form.step, k = Math.floor(f);
    const e = k + 1 < form.eta.length ? form.eta[k] + (form.eta[k + 1] - form.eta[k]) * (f - k) : 0;
    eta[count - i] = eta[count + i] = e;
  }
  // Return exactly the water in the sampled wave. The last pass above used the previous form's area.
  // WholeSea stores flux divided by speed, so summing the samples over one period gives the return in metres.
  const returnHeight = eta.reduce((sum, e) => sum + e, 0) / count;
  for (let i = 0; i <= count; i += 1) {
    const e = eta[count + i];
    // Neighbouring triangles add to one even between samples, so the return stream stays level.
    const share = 1 - i / count;
    eta[count - i] = eta[count + i] = e - rest * share;
    flux[count - i] = flux[count + i] = e - returnHeight * share;
  }
  // The form is unchanged across the level zone. WholeSea supplies the travel time between its two ends.
  const water = { way, speed, before: period, after: period, step, eta: [eta, eta], flux: [flux, flux] };
  return new WholeSea([wave], [water], period, edge, floor, zone);
}

/** A single sine has a flat envelope. Anchor the set clock to an actual edge crest. */
export function poolRunPlan(shape: PoolRunShape, sea: SeaState, spinUp: number, requestedLead?: number) {
  const { kz, phase, omega } = sea.components[0];
  const { period } = POOL_RUN;
  const at = ((kz * shape.edge + phase) / omega % period + period) % period;
  const whole = poolRunMachine(shape, at);
  // Three periods after the surfer's first wave, measured back to the edge.
  const lead = requestedLead ?? (3 * period + POOL_RUN.first - whole.waves[0].way);
  const setPeakSeaTime = at + Math.ceil((spinUp + lead - at) / period) * period;
  const handOverSeaTime = setPeakSeaTime - lead;
  const plan = { setPeakSeaTime, handOverSeaTime, warmStartSeaTime: handOverSeaTime - spinUp };
  const { x } = poolRunTakeOff(shape);
  const depthAt = (z: number) => poolRunDepth(x, z, shape) + (sea.depth - shape.floor);
  return { whole, depthAt, plan };
}
