import type { SurfSpot } from './Bathymetry';
import { waveKinematics, type WaveNumberFunction } from './dispersion';
import { POOL, POOL_STRAIGHT_EDGE_HEIGHT, type PoolBarrelSize, type PoolWaves } from './poolSizes';
import { poolRunDepth, type PoolRunShape } from './poolRun';
import { SeaState } from './SeaState';

// The pool as a whole, its measures, sizes and kinds of wave: `poolSizes.ts`.
export * from './poolSizes';

/** Where the beach face meets the deck, z, m. */
export function poolDeckZ(): number {
  return POOL.deck / POOL.shoreSlope;
}

/** Where the terrace begins, z, m: seaward of the tip's face by `terraceLead`. */
export function poolTerraceZ(): number {
  const p = POOL;
  return p.apexZ - (p.terraceDepth - p.crestDepth) / p.gradient - p.terraceLead;
}

/** Where the ramp rises from the machine's floor, z, m. */
export function poolRampFootZ(): number {
  return poolTerraceZ() - (POOL.feedDepth - POOL.terraceDepth) / POOL.rampSlope;
}

/**
 * Where the machine's wave starts breaking at the take-off, m deep for a wave H m high at the feed: the size probe's
 * first breaks at x 27 (2026-10-01) were 1.73, 1.85 and 2.20 m deep for H 0.85, 1.05 and 1.3, about 0.84 + 1.04 H.
 * At 1.5 H (the break-line probe's contour) riders waited 13–23 m inside the break, in its whitewater.
 */
export const POOL_BREAK_DEPTH = { base: 0.84, perMetre: 1.04 } as const;

/** How deep the pool's wave of height H at the feed first breaks at the take-off, m. */
export function poolBreakDepth(height: number): number {
  return POOL_BREAK_DEPTH.base + POOL_BREAK_DEPTH.perMetre * height;
}

/** smoothstep, kept here so this module and Bathymetry's import only each other's types. */
function ease(edge0: number, edge1: number, value: number): number {
  const t = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/** A finger's planform, its crest line: the training floor's (`POOL`) or the Barrel floor's (`POOL_BARREL`'s own keys). */
export interface PoolPlanform {
  apexZ: number; armAngle: number; outerArmAngle: number; bendX: number; bendWidth: number; tipRounding: number; alongShore: number;
}

/** The crest line's slope dz/d|x| at along-shore position x: the hyperbola's at the tip, its arms easing from armAngle to outerArmAngle. */
function crestSlope(u: number, p: PoolPlanform = POOL): number {
  const bend = ease(p.bendX - p.bendWidth / 2, p.bendX + p.bendWidth / 2, u);
  const angle = p.armAngle + (p.outerArmAngle - p.armAngle) * bend;
  return Math.tan((angle * Math.PI) / 180) * (u / Math.hypot(u, p.tipRounding));
}

/**
 * The crest line's z at |x| on a 0.25 m table, integrated from its slope; rebuilt when its planform changes (the probes set
 * it). One table per planform (the training's keyed on all of `POOL`, as before the Barrel floor), a few kept.
 */
const CREST_STEP = 0.25;
const crestTables = new Map<string, Float64Array>();
function crestTableFor(p: PoolPlanform = POOL): Float64Array {
  const key = p === POOL ? JSON.stringify(POOL) : `planform ${JSON.stringify(p)}`;
  const cached = crestTables.get(key);
  if (cached) return cached;
  const count = Math.ceil(p.alongShore / CREST_STEP) + 2;
  const z = new Float64Array(count);
  for (let i = 1; i < count; i += 1) z[i] = z[i - 1] + (CREST_STEP * (crestSlope((i - 1) * CREST_STEP, p) + crestSlope(i * CREST_STEP, p))) / 2;
  if (crestTables.size >= 8) crestTables.clear();
  crestTables.set(key, z);
  return z;
}

/** Where the crest line (the top of the reef's arms) crosses along-shore position x: rounded at the tip, bent outward. */
export function poolCrestZ(x: number, p: PoolPlanform = POOL): number {
  const table = crestTableFor(p);
  const at = Math.min(table.length - 1.001, Math.abs(x) / CREST_STEP);
  const i = Math.floor(at);
  return p.apexZ + table[i] + (table[i + 1] - table[i]) * (at - i);
}

/** The share of a step along +z that lies square to the crest line at along-shore position x: the cosine of the line's angle there. */
export function poolNormalShare(x: number, p: PoolPlanform = POOL): number {
  return 1 / Math.hypot(1, crestSlope(Math.abs(x), p));
}

/** The arm the pool's peel is measured on: the right one (riders wait there), out to where its taper ends. */
export function poolRiddenAt(x: number): boolean {
  return x >= 0 && x <= POOL.armLength + POOL.taperWidth;
}

/** How far each arm has tapered into the terrace at along-shore position x: 0 on the reef, 1 past its end. */
export function poolTaper(x: number): number {
  return ease(POOL.armLength, POOL.armLength + POOL.taperWidth, Math.abs(x));
}

/** The pool's still depth below datum at (x, z), m; negative on the deck. */
export function poolDepth(x: number, z: number): number {
  const p = POOL;
  // The ramp square to the crests, from the machine's floor up to the terrace.
  const ramp = Math.min(p.feedDepth, p.terraceDepth + Math.max(0, poolTerraceZ() - z) * p.rampSlope);
  // The reef: its crest deepening along each arm's taper, its face climbing along the waves' path, its top, the lagoon.
  const taper = poolTaper(x);
  const crestLine = poolCrestZ(x);
  const ramped = p.crestDepth + (p.crestEndDepth - p.crestDepth) * Math.min(1, Math.abs(x) / p.armLength);
  const crest = ramped + (p.terraceDepth - ramped) * taper;
  const lagoon = p.lagoonDepth + (p.terraceDepth - p.lagoonDepth) * taper;
  // The face and the lagoon's edge climb at `gradient` square to the crest line.
  const normal = poolNormalShare(x);
  const face = crest + Math.max(0, crestLine - z) * normal * p.gradient;
  const inside = Math.max(0, z - crestLine - p.flatWidth) * normal;
  const reef = z <= crestLine ? face : Math.min(lagoon, crest + inside * p.gradient);
  const bed = Math.min(ramp, reef);
  // The beach face at the shore end, up to the deck.
  const beach = Math.max(-p.deck, -z * p.shoreSlope);
  return Math.min(bed, beach);
}

/**
 * The Barrel mode's floor (docs/research/pool-barrel-2026-11-01; the water-physics advisor's design, 2026-11-01): the
 * training finger's planform (its tip, its arms at `POOL.armAngle` easing to `POOL.outerArmAngle`, `poolCrestZ`) under the
 * same machine (its feed, zone, ramp foot and terrace edge, so `poolTankLayout` is the same), with the face made a tube's:
 * - **a level platform** `platformDepth` deep from `platformLead` m seaward of the terrace's edge (`poolBarrelPlatformZ`) to the face's knee, so the 1.8 m
 *   faces cross it unbroken (H/h about 0.48–0.52 on it; Nelson's and Gourlay's 0.55 limit on a level bed and a reef flat,
 *   via Saket et al. 2017; the training terrace's 2.5 m would hold them at 0.65–0.68), and crests reach the knee straight;
 * - **no ridges seaward of it:** seaward of the platform the bed is the ramp alone, square to the crests, from the
 *   machine's floor at the training ramp's foot (`poolRampFootZ`) up to the platform: the finger's faces don't run on as
 *   the training's do (on a 1:9.5 face they would reach the zone's edge about 6 m deep), so the zone's inner edge is the
 *   plain feed and has no step;
 * - **one steep face** square to the crest line from the knee to the crest: `gradient` about 1:9.5, so along the breaking
 *   ray (α_b about 50°) it is about 1:14.5, Mead & Black's (2001) X 14–15 and vortex ratio Y = 0.065 X + 0.821 of
 *   1.73–1.80, their "extreme" class (Pipeline 1.56–1.92), and ξb about 0.64–0.70 at 1.5–1.8 m faces (plunging; Battjes
 *   1974). One slope, not two: Mead & Black's band (h_b ± 2.5 m) spans the whole face at both sizes, so a gentler lower
 *   part would soften Y. At the tip, met square, it is `tipGradient` (X 15 there too), easing to `gradient` by |x|
 *   `tipEase`. The knee is rounded over ±`kneeRounding` m;
 * - **its crest** `crestDepth` deep at the tip, easing to `armCrestDepth` by |x| `crestEase`: a low relative crest
 *   submergence (h_c/H 0.5–0.6; Blenkinsopp & Chaplin's 1:10 reef broke more intensely as it fell; Surf Ranch's bar is at
 *   0.48), no shallower than 0.8 m so the 1.8 m wave's trough and backwash leave water on the top;
 * - **a reef top** `flatWidth` m wide square to the crest line, then the lagoon's inner slope at `lagoonSlope` down to
 *   `lagoonDepth`;
 * - **the barrel section** along each arm to |x| `armLength` (u 24–103 m along the arm from the tip; riders wait at
 *   `takeOffX` on it), then **a back-off** over `taperWidth` m, the crest deepening to the platform with the face's
 *   gradient held, so the wave backs off into a shoulder to kick out on and the lagoon drains through the channels beside
 *   it; past the taper the platform runs level to the beach face, the same across the window's open side edges.
 * Mutable for the probes.
 */
export const POOL_BARREL = {
  /** Its planform (`PoolPlanform`): the training finger's, unless a key here differs. */
  apexZ: -210,
  armAngle: 71,
  outerArmAngle: 65,
  bendX: 40,
  bendWidth: 14,
  tipRounding: 15,
  alongShore: 280,
  platformDepth: 4.5,
  gradient: 1 / 9.5,
  tipGradient: 1 / 14,
  tipEase: 15,
  crestDepth: 1.0,
  armCrestDepth: 0.9,
  crestEase: 25,
  /** The crest's depth where the barrel section ends (|x| `armLength`), reached linearly from |x| `crestEase`. */
  outerCrestDepth: 0.6,
  kneeRounding: 3,
  flatWidth: 6,
  lagoonSlope: 1 / 18,
  lagoonDepth: 1.8,
  armLength: 45,
  taperWidth: 25,
  /**
   * The solver's breaking age passes to a cell from the diagonal parents behind its face only where the cell's own surface
   * rises at least `ageJoin` √(g h) (`KennedyOptions.diagonalJoin`, as the Canyon's `CANYON.ageJoin`; 0: rule A, as the
   * training floor runs). Measured (pool-barrel, 2026-11-01): under rule A the aged threshold ran from the tip's focus
   * along the crest at 6–20 m/s, so the inner arm broke at 2.0–2.2 m under 1.3 m crests (H/h about 0.6) and the line
   * stalled for 3–7 s around x 34–38 where the tip's focus faded and the natural break took over; gated, each part of the
   * crest breaks at its own threshold, as in nature (Dally 1990; Goda 1992's sideways spread, 0–C_b; the advisor).
   */
  ageJoin: 0.5,
  /** Where riders wait, x, m: on the right arm's plunging section (the training's `POOL.takeOffX` unless measured otherwise). */
  takeOffX: 27,
  /**
   * Where riders start, m seaward (along −z) of the take-off: 6, not the other spots' 11 (`RIDE_LINEUP_OFFSET`). The face
   * along +z at x 27 is 1:26, so 11 m out is only 0.4 m deeper, and the headless riders there were left on the crest by
   * most 1.8 m waves (0–2 of 12 rides against 3–6 of 12 from 4–8 m out; the catch probe, pool-barrel 2026-11-01).
   */
  startOut: 6,
  /** How far seaward of the training terrace's edge (`poolTerraceZ`) the platform begins, m: room for the knee near the tip. */
  platformLead: 20,
};

/** Where the barrel floor's platform begins, z, m: the ramp below it, the platform shoreward of it. */
export function poolBarrelPlatformZ(): number {
  return poolTerraceZ() - POOL_BARREL.platformLead;
}

/** The barrel floor's ramp, from the machine's floor at the training ramp's foot to the platform at the terrace's edge, m deep. */
function barrelRamp(z: number): number {
  const p = POOL;
  const foot = poolRampFootZ();
  const edge = poolBarrelPlatformZ();
  if (z <= foot) return p.feedDepth;
  return POOL_BARREL.platformDepth + ((edge - z) * (p.feedDepth - POOL_BARREL.platformDepth)) / (edge - foot);
}

/**
 * The barrel face's depth `seaward` m out from its crest square to the crest line: the face at `gradient` from `crest`
 * down to the platform, its knee rounded by a parabola tangent to both over ±`kneeRounding` m (never wider than the face).
 */
function barrelFace(crest: number, gradient: number, seaward: number): number {
  const b = POOL_BARREL;
  const knee = (b.platformDepth - crest) / gradient;
  const half = Math.min(b.kneeRounding, knee);
  if (seaward <= knee - half) return crest + seaward * gradient;
  if (seaward >= knee + half) return b.platformDepth;
  const left = knee + half - seaward;
  return b.platformDepth - (gradient * left * left) / (4 * half);
}

/** How far each barrel arm has backed off into the platform at along-shore position x: 0 on its barrel section, 1 past its taper. */
export function poolBarrelTaper(x: number): number {
  return ease(POOL_BARREL.armLength, POOL_BARREL.armLength + POOL_BARREL.taperWidth, Math.abs(x));
}

/** The barrel floor's face gradient square to the crest line at along-shore position x: `tipGradient` at the tip, `gradient` from |x| `tipEase`. */
export function poolBarrelGradient(x: number): number {
  const b = POOL_BARREL;
  return b.tipGradient + (b.gradient - b.tipGradient) * ease(0, b.tipEase, Math.abs(x));
}

/** The barrel floor's crest depth at along-shore position x, m: easing from the tip's to the arm's, then backing off to the platform. */
export function poolBarrelCrestDepth(x: number): number {
  const b = POOL_BARREL;
  const u = Math.abs(x);
  const along = Math.min(1, Math.max(0, (u - b.crestEase) / (b.armLength - b.crestEase)));
  const arm = b.crestDepth + (b.armCrestDepth - b.crestDepth) * ease(0, b.crestEase, u) + (b.outerCrestDepth - b.armCrestDepth) * along;
  return arm + (b.platformDepth - arm) * poolBarrelTaper(x);
}

/** The Barrel mode's still depth below datum at (x, z), m; negative on the deck (`POOL_BARREL`). */
export function poolBarrelDepth(x: number, z: number): number {
  const p = POOL;
  const b = POOL_BARREL;
  const beach = Math.max(-p.deck, -z * p.shoreSlope);
  // Seaward of the terrace's edge, the ramp alone, square to the crests: no ridges run on (the advisor, 2026-11-01).
  if (z < poolBarrelPlatformZ()) return Math.min(barrelRamp(z), beach);
  const crest = poolBarrelCrestDepth(x);
  const crestLine = poolCrestZ(x, b);
  const normal = poolNormalShare(x, b);
  let reef: number;
  if (z <= crestLine) reef = barrelFace(crest, poolBarrelGradient(x), (crestLine - z) * normal);
  else {
    // The top, square to the crest line, then the lagoon's inner slope down to the lagoon (the platform past the taper).
    const lagoon = b.lagoonDepth + (b.platformDepth - b.lagoonDepth) * poolBarrelTaper(x);
    const inside = Math.max(0, (z - crestLine) * normal - b.flatWidth);
    reef = Math.min(lagoon, crest + inside * b.lagoonSlope);
  }
  return Math.min(reef, beach);
}

/** The wave height the machine makes at the tank's edge for each Barrel size, m: set so the surf meter reads its face (the size probe). */
export const POOL_BARREL_EDGE_HEIGHT: Record<PoolBarrelSize, number> = { small: 0.99, big: 1.24 };

/**
 * Where the machine's wave starts breaking at the barrel's take-off, m deep for a wave H m high at the feed: the frame
 * probe's first breaks at x 26–28 (pool-barrel, 2026-11-01) were 1.36 and 1.90 m deep for H 0.99 and 1.24 (1.5 and 1.8 m
 * faces), a line through the two (the bigger wave breaks further down the face, on its steeper ray).
 */
export const POOL_BARREL_BREAK_DEPTH = { base: -0.78, perMetre: 2.16 } as const;

/** How deep the pool's wave of height H at the feed first breaks at the barrel's take-off, m. */
export function poolBarrelBreakDepth(height: number): number {
  return POOL_BARREL_BREAK_DEPTH.base + POOL_BARREL_BREAK_DEPTH.perMetre * height;
}

/** The arm the barrel's peel is measured on: the right one (riders wait there), out to where its back-off ends. */
export function poolBarrelRiddenAt(x: number): boolean {
  return x >= 0 && x <= POOL_BARREL.armLength + POOL_BARREL.taperWidth;
}

/**
 * The Barrel mode's layouts (pool-barrel-straight, 2026-11-01): 'straight', the default, one straight reef the machine's
 * oblique wave peels along from the +x end (`POOL_STRAIGHT`); 'aframe', step 1's mirrored A-frame (`POOL_BARREL`), kept
 * for A/B (`?poolBarrel=aframe`).
 */
export type PoolBarrelLayout = 'straight' | 'aframe';

/** The pool's floors: the training A-frame, the Barrel's straight reef, the Barrel's A-frame. */
export type PoolFloor = 'training' | PoolBarrelLayout;

/** Which floor a sea runs: Training unless its waves are the Barrel's; then the straight reef unless the A-frame is asked for. */
export function poolFloorOf(config: { poolWaves?: PoolWaves; poolBarrel?: PoolBarrelLayout }): PoolFloor {
  if (config.poolWaves !== 'barrel') return 'training';
  return config.poolBarrel === 'aframe' ? 'aframe' : 'straight';
}

/**
 * The Barrel mode's straight floor (docs/research/pool-barrel-straight-2026-11-01; the water-physics advisor's layout,
 * 2026-11-01): the owner's "straight, starting from right to left", a right-hander from the +x end along one reef, its
 * crests straight lines from the machine to the beach. As in real pools, straight peeling crests come from angling the
 * generated wave onto a straight reef, not from refraction over a V. Under the same machine (its 9 m feed, zone, ramp foot):
 * - **the machine's regular wave travels obliquely** toward −x (`side` +1), so the crest's +x end leads. The window's sides
 *   wrap (`periodicWaves` n > 0): the wave's direction is the one whose along-shore wavenumber is 2πn / W at the feed (kx is
 *   conserved by Snell over a bed uniform along x), so an oblique regular wave crosses the walls exactly, with no shadow
 *   from the zone's upwave corner and no reflection off the downwave wall. n 2: about 39° at the feed and 27–30° on the
 *   platform. (Open sides, n 0, shade the reef's start and reflect at −x; the side feed's linear transform is out of range on
 *   the 1:8.6 ramp and the 1:8 beach, and lagged Padang's crests 15–28 m.)
 * - **a level platform** `platformDepth` deep from `platformLead` m seaward of the training terrace's edge (step 1: at 3.25 m
 *   the waves broke at the knee);
 * - **one straight reef** at `reefAngle`° to x, seaward at its +x start (`startX`, `startZ`), so the crest meets it at
 *   θ_p + φ ≈ 68–70°, the A-frame arm's angle, and peels along it at c_p / sin(θ_p + φ), about 7 m/s (a reef parallel to the
 *   machine could not peel slower than the feed's celerity, 8.8 m/s, α_b about 32°: pros only). Square to its line: a face
 *   at `gradient` from the knee (rounded ±`kneeRounding` m) to the crest; the crest's depth along the reef (s from the start,
 *   `crestProfile`: rising from the platform over 30 m, the take-off section easing to the barrel's crest, the barrel, a
 *   back-off and the fade back to the platform); a top `flatWidth` m across; behind it a slope `backSlope` straight back
 *   down to the platform (no shallow lagoon: the bed stays periodic, the return flow slow, and the bores re-break on the
 *   beach);
 * - the beach face and deck as the training floor's; the columns at the walls are the plain ramp, platform and beach.
 * `side` −1 mirrors it into a left-hander (x → −x). Mutable for the probes.
 */
export const POOL_STRAIGHT = {
  side: 1,
  /** Along-shore wavelengths of the machine's wave in the window (its sides wrap); 0: open sides at `direction`°. */
  periodicWaves: 2,
  direction: 39,
  platformDepth: 4.5,
  platformLead: 20,
  /** The reef's start (s = 0): where its crest line leaves the platform, x and z, m (before mirroring). */
  startX: 115,
  startZ: -221,
  reefAngle: 40,
  gradient: 1 / 9.5,
  kneeRounding: 3,
  /** The crest's depth along the reef: [s, depth] knots, m, eased between (smoothstep), the platform's depth beyond. */
  crestProfile: [[0, 4.5], [30, 1.6], [65, 0.9], [175, 0.9], [205, 2.0], [235, 4.5]] as [number, number][],
  flatWidth: 6,
  backSlope: 1 / 10,
  /**
   * Where riders wait: s along the reef, m (the advisor's, where the white has come down the start's convex end); and how
   * far seaward of the take-off they start, m, by size (the catch probe's best: 18 m at 1.5 m faces, 13.5 m at 1.8 m; the
   * face along +z there is 1:12.4, so nearer starts sit barely deeper than the break), eased between on the sea's Hs.
   */
  takeOffS: 40,
  startOut: { small: 18, big: 13.5 },
  /** The breaking age's gate along the crests (as the A-frame Barrel's and the Canyon's): the reef's start is a convex end. */
  ageJoin: 0.5,
  /**
   * A land barrier on the wrap column, `wrapWallWidth` m wide, from the beach out to z `wrapWallFrom` (0: none, the
   * default): the walled pool's own side wall where the bores and currents are, which stops the along-shore current the
   * wrap lets circulate behind the reef (the advisor's fix). Measured at 1.8 m over 600 s with 2 m: the current stays
   * under 0.15 m/s, but the line ends sooner (median u 136 against 152) and the fastest water reaches 11 m/s, so it is
   * off (the owner's call; docs/research/pool-barrel-straight-2026-11-01).
   */
  wrapWallWidth: 0,
  wrapWallFrom: -150,
};

/** Where the straight floor's platform begins, z, m. */
export function poolStraightPlatformZ(): number {
  return poolTerraceZ() - POOL_STRAIGHT.platformLead;
}

/**
 * The straight reef's along (s, from its start) and seaward (n, square to its line) distances at (x, z), m; `startX`,
 * its start where it is not `POOL_STRAIGHT`'s (the reference size's longer reef, `poolRefLine`).
 */
export function poolStraightFrame(x: number, z: number, startX: number = POOL_STRAIGHT.startX): { s: number; n: number } {
  const r = POOL_STRAIGHT;
  const phi = (r.reefAngle * Math.PI) / 180;
  const dx = r.side * x - startX;
  const dz = z - r.startZ;
  // Along the reef: toward −x (mirrored) and shoreward; seaward: square to it, toward −z.
  return { s: -dx * Math.cos(phi) + dz * Math.sin(phi), n: -dx * Math.sin(phi) - dz * Math.cos(phi) };
}

/** The point on the straight reef's crest line s m from its start, (x, z), m; `startX` as `poolStraightFrame`'s. */
export function poolStraightAt(s: number, startX: number = POOL_STRAIGHT.startX): { x: number; z: number } {
  const r = POOL_STRAIGHT;
  const phi = (r.reefAngle * Math.PI) / 180;
  return { x: r.side * (startX - s * Math.cos(phi)), z: r.startZ + s * Math.sin(phi) };
}

/** The straight reef's crest depth s m along it, m: `crestProfile`'s knots eased, the platform's depth beyond them. */
export function poolStraightCrestDepth(s: number, shape: PoolStraightShape = POOL_STRAIGHT): number {
  const knots = shape.crestProfile;
  if (s <= knots[0][0] || s >= knots[knots.length - 1][0]) return shape.platformDepth;
  let k = 1;
  while (s > knots[k][0]) k += 1;
  const [s0, d0] = knots[k - 1];
  const [s1, d1] = knots[k];
  return d0 + (d1 - d0) * ease(s0, s1, s);
}

/**
 * The straight Barrel's steeper reef ledge (`?poolFloor=ledge`, pool-ledge-floor 2026-11-08; the advisor's step-7 ruling,
 * docs/research/pool-tube-wall-2026-11-04/advisor-ruling.md, adopted by the owner on the M4 L13 batch): the reef42-type
 * face from the platform to the crest at about 1:4.5 along the wave's ray, `gradient` square to the reef (× cos α, about
 * 0.4–0.5), its knee rounded ±`kneeRounding` m. The crest profile, `flatWidth` and `backSlope` stay `POOL_STRAIGHT`'s.
 * Mutable for the probes.
 */
export const POOL_LEDGE = { gradient: 1 / 2.0, kneeRounding: 1 };

/**
 * The straight Barrel's shallow inside (`?poolFloor=inside`, after-tube 2026-11-11; the advisor's ruling 12,
 * docs/research/after-tube-2026-11-11/ruling-12.md): behind the reef's top a level shelf `step` m deeper than the crest
 * (never deeper than the platform), `width` m across square to the reef, then `POOL_STRAIGHT.backSlope` down to the
 * platform as today. The default floor drops from the top straight to 4.5 m, so the bore behind the tube is in over 2 m
 * of water within 1.2 s and stops breaking; real pools keep a shallow inside behind the reef (Wavegarden Cove's bays
 * average 0.5–1.2 m; Lost Shore's reef waves "enter the bay as whitewater") with a deep channel for the return flow.
 * Ours: the shelf follows the crest's own profile along the reef, so it is 1.2 m behind the barrel and gone at the
 * reef's deep ends, which with the trough before the beach are the return channels. Everything seaward of the top's
 * inner edge is `POOL_STRAIGHT`'s, unchanged. A level shelf holds a bore only to H about 0.4–0.55 h: the white runs on
 * some 30–40 m behind the tube, not to the shore. Provisional sizes; mutable for the probes.
 */
export const POOL_INSIDE = { step: 0.3, width: 16 };

/** What sizes the straight reef across its line: its platform, its crest along it and its top (`POOL_STRAIGHT`'s, or `POOL_REF`'s). */
export interface PoolStraightShape {
  platformDepth: number; crestProfile: [number, number][]; flatWidth: number;
  /** Its wrapped window's width, m, where it is not `POOL.alongShore` (the reference size's): where the wrap's wall stands. */
  alongShore?: number;
  /** Its start along shore (s = 0), m, where it is not `POOL_STRAIGHT.startX` (the reference size's longer reef). */
  startX?: number;
}

/**
 * The straight Barrel re-sized to the owner's reference (`?poolSize=ref`; ruling 13,
 * docs/research/pool-look-reference-2026-11-11/ruling-13.md): today's 1.8 m Barrel made `scale` times larger by Froude,
 * for faces of 2 m. Depths × 1.11 (the platform, the crest's profile, written out as the ruling gives them), the top and
 * the knee's rounding × 1.11, the period × √1.11; slopes, the reef's angle and line, the lengths along the reef, the
 * machine's floor and its direction's rule unchanged. `edgeHeight`: the machine's wave at the tank's edge, m, tuned so the
 * foot crest on the knee is 1.11 × the 1.8 m Barrel's (the ref probe). `startOut` and the first break's depth are the
 * 1.8 m Barrel's × 1.11 (`poolStraightBreakDepth`, `poolStraightStartOut`). `alongShore`: its wrapped window's width, m
 * (ruling 14, ruling-14.md beside it): the default's 280 m × 1.11, so two of the 10.5 s wave's along-shore wavelengths
 * cross it at the copy's direction (36.8° at the feed, `poolStraightDirection`; kept at 280 m the sea turned to 41.8°).
 * Read by `alongShoreOf`; `POOL.alongShore` is every other pool's. Opt-in; provisional. Mutable for the probes.
 *
 * Step 4 (ruling 16, ruling-16.md beside it): the lengths ALONG the reef's line × 1.11 as well. `crestProfile`'s knots
 * stand at s × 1.11 (the reef is 260.9 m long in place of 235 m), `startX` is the 1.8 m Barrel's 115 m × 1.11 (the line
 * starts 12.7 m nearer the +x side; its end comes out at x −72 and z −53, 17 m nearer the beach than before; `startZ`
 * is kept), `takeOffS` its 40 m × 1.11. `short` keeps the lengths as they were (the 1.8 m Barrel's own), the
 * `?poolReef=short` A/B (`poolRefLine`).
 */
export const POOL_REF = {
  scale: 1.11,
  face: 2.0,
  period: 10.5,
  edgeHeight: 1.47,
  platformDepth: 5.0,
  crestProfile: [[0, 5.0], [33.3, 1.78], [72.2, 1.0], [194.3, 1.0], [227.6, 2.2], [260.9, 5.0]] as [number, number][],
  startX: 127.7,
  takeOffS: 44.4,
  flatWidth: 6.7,
  kneeRounding: 3.3,
  alongShore: 311,
  short: { crestProfile: [[0, 5.0], [30, 1.78], [65, 1.0], [175, 1.0], [205, 2.2], [235, 5.0]] as [number, number][] },
};

/** The reference size's reef-length switch (`SurfZoneConfig.poolReef`): 'short', the 1.8 m Barrel's own lengths along the line; none, × 1.11. */
export type PoolReefSwitch = 'short';

/** The reference size's reef line: its crest knots, its start along shore and its take-off along it (`POOL_REF`; 'short', the lengths before step 4). */
export function poolRefLine(reef?: PoolReefSwitch): { crestProfile: [number, number][]; startX: number; takeOffS: number } {
  return reef === 'short' ? { crestProfile: POOL_REF.short.crestProfile, startX: POOL_STRAIGHT.startX, takeOffS: POOL_STRAIGHT.takeOffS }
    : { crestProfile: POOL_REF.crestProfile, startX: POOL_REF.startX, takeOffS: POOL_REF.takeOffS };
}

/** The straight Barrel's size switch (`SurfZoneConfig.poolSize`): 'ref', the reference's 2 m faces (`POOL_REF`); none, the Small / Big sizes. */
export type PoolSizeSwitch = 'ref';

/** Whether a sea runs the reference size: only the straight Barrel floor takes it (`?poolSize=ref`). */
export function poolRefOn(config: { spot?: string; poolWaves?: PoolWaves; poolBarrel?: PoolBarrelLayout; poolSize?: PoolSizeSwitch }): boolean {
  return config.poolSize === 'ref' && (config.spot === undefined || config.spot === 'pool') && poolFloorOf(config) === 'straight';
}

/** The machine's period for a sea, s: `POOL.period`, or the reference size's (`POOL_REF.period`). */
export function poolPeriodOf(config: { spot?: string; poolWaves?: PoolWaves; poolBarrel?: PoolBarrelLayout; poolSize?: PoolSizeSwitch }): number {
  return poolRefOn(config) ? POOL_REF.period : POOL.period;
}

/**
 * The straight floor at the reference size (`POOL_REF`, `?poolSize=ref`), m; with `inside`, `POOL_INSIDE`'s shelf × its
 * scale; `alongShore`, its window's width (`POOL_REF.alongShore`, or `?poolWindow`'s), which only the wrap's wall reads;
 * `reef`, its lengths along the line (`poolRefLine`).
 */
export function poolStraightRefDepth(x: number, z: number, inside = false, alongShore: number = POOL_REF.alongShore, reef?: PoolReefSwitch): number {
  const r = POOL_REF;
  const line = poolRefLine(reef);
  return poolStraightDepthWith(x, z, { gradient: POOL_STRAIGHT.gradient, kneeRounding: r.kneeRounding },
    inside ? { step: POOL_INSIDE.step * r.scale, width: POOL_INSIDE.width * r.scale } : undefined,
    { platformDepth: r.platformDepth, crestProfile: line.crestProfile, flatWidth: r.flatWidth, alongShore, startX: line.startX });
}

/** The straight Barrel's floor, by `?poolFloor`: today's (undefined, the default), the steeper ledge, or the shallow inside. */
export type PoolFloorFace = 'ledge' | 'inside';

/** The Barrel mode's straight floor's still depth below datum at (x, z), m; negative on the deck (`POOL_STRAIGHT`). */
export function poolStraightDepth(x: number, z: number): number {
  return poolStraightDepthWith(x, z, POOL_STRAIGHT);
}

/** The straight floor with its steeper ledge (`POOL_LEDGE`, `?poolFloor=ledge`), m. */
export function poolStraightLedgeDepth(x: number, z: number): number {
  return poolStraightDepthWith(x, z, POOL_LEDGE);
}

/** The straight floor with its shallow inside behind the reef (`POOL_INSIDE`, `?poolFloor=inside`), m. */
export function poolStraightInsideDepth(x: number, z: number): number {
  return poolStraightDepthWith(x, z, POOL_STRAIGHT, POOL_INSIDE);
}

/**
 * The straight floor's still depth with its reef face's `gradient` and `kneeRounding` from `face`, m; with `inside`, a
 * level shelf behind the top (`POOL_INSIDE`); with `shape`, its platform, crest profile and top in place of
 * `POOL_STRAIGHT`'s (`POOL_REF`).
 */
export function poolStraightDepthWith(x: number, z: number, face: { gradient: number; kneeRounding: number }, inside?: { step: number; width: number }, shape?: PoolStraightShape): number {
  const p = POOL;
  const r = { ...POOL_STRAIGHT, gradient: face.gradient, kneeRounding: face.kneeRounding, ...(shape ? { platformDepth: shape.platformDepth, flatWidth: shape.flatWidth } : {}) };
  const beach = Math.max(-p.deck, -z * p.shoreSlope);
  const edge = poolStraightPlatformZ();
  if (z < edge) {
    // The ramp square to the tank, from the machine's floor at the training ramp's foot up to the platform.
    const foot = poolRampFootZ();
    const ramp = z <= foot ? p.feedDepth : r.platformDepth + ((edge - z) * (p.feedDepth - r.platformDepth)) / (edge - foot);
    return Math.min(ramp, beach);
  }
  // The wrap's land barrier (none by default): the deck, from the beach out to `wrapWallFrom`.
  if (r.wrapWallWidth > 0 && z > r.wrapWallFrom && Math.abs(x) >= (shape?.alongShore ?? p.alongShore) / 2 - r.wrapWallWidth / 2) return -p.deck;
  const { s, n } = poolStraightFrame(x, z, shape?.startX);
  const crest = shape ? poolStraightCrestDepth(s, shape) : poolStraightCrestDepth(s);
  let reef: number;
  if (n >= 0) {
    // The face square to the crest line, from the crest down to the platform, its knee rounded.
    const knee = (r.platformDepth - crest) / r.gradient;
    const half = Math.min(r.kneeRounding, knee);
    if (n <= knee - half) reef = crest + n * r.gradient;
    else if (n >= knee + half) reef = r.platformDepth;
    else {
      const left = knee + half - n;
      reef = r.platformDepth - (r.gradient * left * left) / (4 * half);
    }
  } else if (inside) {
    // The top, down to the shelf, the shelf, then back down to the platform (ruling 12).
    const behind = Math.max(0, -n - r.flatWidth);
    const shelf = Math.min(r.platformDepth, crest + inside.step);
    const end = inside.step / r.backSlope + inside.width;
    reef = behind <= end ? Math.min(shelf, crest + behind * r.backSlope) : Math.min(r.platformDepth, shelf + (behind - end) * r.backSlope);
  } else {
    // The top, then straight back down to the platform.
    reef = Math.min(r.platformDepth, crest + Math.max(0, -n - r.flatWidth) * r.backSlope);
  }
  return Math.min(reef, beach);
}

/**
 * Where the machine's wave first breaks at the straight floor's take-off, m deep for a wave H m high at the feed: the frame
 * probe's first breaks at s 40–50 (x 78–84) were 1.52 and 1.91 m deep for H 1.05 and 1.32 (1.5 and 1.8 m faces).
 */
export const POOL_STRAIGHT_BREAK_DEPTH = { base: 0.01, perMetre: 1.44 } as const;

/** How far seaward of the straight floor's take-off riders start for a machine wave H m high at the feed, m (`startOut`). */
export function poolStraightStartOut(height: number, size?: PoolSizeSwitch): number {
  // The reference size (`POOL_REF`): the 1.8 m Barrel's start × its scale.
  if (size === 'ref') return POOL_STRAIGHT.startOut.big * POOL_REF.scale;
  const { small, big } = POOL_STRAIGHT.startOut;
  const t = Math.min(1, Math.max(0, (height - POOL_STRAIGHT_EDGE_HEIGHT.small) / (POOL_STRAIGHT_EDGE_HEIGHT.big - POOL_STRAIGHT_EDGE_HEIGHT.small)));
  return small + (big - small) * t;
}

/** How deep the pool's wave of height H at the feed first breaks at the straight floor's take-off, m. */
export function poolStraightBreakDepth(height: number, size?: PoolSizeSwitch): number {
  // The reference size (`POOL_REF`): the 1.8 m Barrel's first break × its scale (the fit is not read past its sizes).
  if (size === 'ref') return poolStraightBreakDepth(POOL_STRAIGHT_EDGE_HEIGHT.big) * POOL_REF.scale;
  return POOL_STRAIGHT_BREAK_DEPTH.base + POOL_STRAIGHT_BREAK_DEPTH.perMetre * height;
}

/** The straight reef the peel is measured on: its columns from its start to its end; `line`, the reference size's (`poolRefLine`). */
export function poolStraightRiddenAt(x: number, line: { crestProfile: [number, number][]; startX: number } = POOL_STRAIGHT): boolean {
  const knots = line.crestProfile;
  const start = poolStraightAt(knots[0][0], line.startX).x;
  const end = poolStraightAt(knots[knots.length - 1][0], line.startX).x;
  return x <= Math.max(start, end) && x >= Math.min(start, end);
}

/**
 * The machine's wave direction on the straight floor, rad from +z (toward −x for `side` +1): `direction`°, or with wrapped
 * sides the one whose along-shore wavenumber k sin θ is 2π n / W at the feed (`waveNumber`, the solver's k there).
 */
export function poolStraightDirection(waveNumber: number, alongShore = POOL.alongShore): number {
  const s = POOL_STRAIGHT;
  const theta = s.periodicWaves > 0 ? Math.asin(Math.min(1, (2 * Math.PI * s.periodicWaves) / (alongShore * waveNumber))) : (s.direction * Math.PI) / 180;
  return -s.side * theta;
}

/** The pool's bed for its floor: the training A-frame (the default), the Barrel's straight reef or its A-frame. */
export function poolSpot(waves: PoolWaves = 'training', barrel?: PoolBarrelLayout, face?: PoolFloorFace, size?: PoolSizeSwitch, window?: number, reef?: PoolReefSwitch, run?: PoolRunShape): SurfSpot {
  if (run && waves !== 'barrel') return { name: 'pool', depthAt: (x, z) => poolRunDepth(x, z, run) };
  const floor = poolFloorOf({ poolWaves: waves, poolBarrel: barrel });
  // The reference size (`?poolSize=ref`, the straight floor's): its own shape, with the shallow inside if asked; never the
  // ledge. `window`: its wrapped window's width, m (`alongShoreOf`), read at this size alone; `reef`, its lengths along the line.
  if (size === 'ref' && floor === 'straight') return { name: 'pool', depthAt: (x, z) => poolStraightRefDepth(x, z, face === 'inside', window, reef) };
  const straight = face === 'ledge' ? poolStraightLedgeDepth : face === 'inside' ? poolStraightInsideDepth : poolStraightDepth;
  return { name: 'pool', depthAt: floor === 'training' ? poolDepth : floor === 'aframe' ? poolBarrelDepth : straight };
}

/**
 * The machine's sea: one regular wave of height H = Hs/√2 at the edge, every POOL.period s, square to the tank
 * (`direction` 0, the training and A-frame floors) or oblique (the straight floor's, rad from +z); `period`, the
 * reference size's own (`poolPeriodOf`).
 * Every wave is the same one, so the pool needs no seed.
 */
export function poolSea(significantHeight: number, depth: number, waveNumberAt: WaveNumberFunction, direction = 0, period = POOL.period): SeaState {
  const height = significantHeight / Math.SQRT2;
  return new SeaState([{ amplitude: height / 2, omega: (2 * Math.PI) / period, direction, phase: 0 }], depth, waveNumberAt);
}

/** The machine's relaxation zone is this many wavelengths at its floor long: 1.5–2 absorb a 10 s wave (the advisor). */
const POOL_ZONE_WAVELENGTHS = 1.75;

/**
 * The pool's tank across shore, m (a TankLayout without its edge depth): the relaxation zone over the machine's
 * floor ending just seaward of the ramp, the fine grid from just seaward of the terrace to the shore.
 */
export function poolTankLayout(shore: number, floor: PoolFloor | PoolWaves = 'training'): { offshore: number; zoneInner: number; blendEnd: number; fineFrom: number; shore: number } {
  const zoneInner = poolRampFootZ() - 10;
  const zone = POOL_ZONE_WAVELENGTHS * waveKinematics(POOL.period, POOL.feedDepth).wavelength;
  // The Barrel floors' platforms begin seaward of the terrace's edge: their 1 m cells from 10 m seaward of it, as the terrace's.
  // ('barrel' alone is the A-frame's, as step 1 called it.)
  const platform = floor === 'straight' ? poolStraightPlatformZ() : floor === 'aframe' || floor === 'barrel' ? poolBarrelPlatformZ() : poolTerraceZ();
  const fineFrom = Math.min(poolTerraceZ(), platform) - 10;
  return { offshore: zoneInner - zone, zoneInner, blendEnd: zoneInner + 10, fineFrom, shore };
}
