import { CANYON, type SpotName } from '../Bathymetry';
import { GRAVITY } from '../dispersion';
import type { FrontOptions } from './BreakingFront';
import type { OnsetTables } from './sliceClock';
import { POOL_REF, poolRefLine, poolRefOn, poolStraightFrame, type PoolBarrelLayout, type PoolReefSwitch, type PoolSizeSwitch, type PoolWaves } from '../pool';

/**
 * What a spot needs for the swept barrel (Padang Padang Part B, PR 7): the Navier–Stokes transect its library cases
 * were run on, and where its breaking front follows crests from. A spot draws and rides the swept barrel only when it
 * is in SWEPT_BARREL (src/wave/SurfZoneSimulation.ts, the owner's switch) and has an entry here; switching one on is
 * adding it to SWEPT_BARREL.
 */
export interface BarrelSpot {
  /**
   * The library runs' bed slope along the wave's path (O'Dea et al. 2021's predictor: over half a wavelength offshore
   * of the break): the loft and the contact take the nearest slope's cases.
   */
  slope: number;
  /** The runs' foot: its still depth at mid tide, m (the cases' h0). The front follows and sizes crests from there. */
  footDepth: number;
  /** The transect's join and throw tables (sliceClock). */
  onset: OnsetTables;
  /**
   * Where the front follows crests from: the fine zone's first row, or the relaxation zone's inner edge, for a spot whose
   * foot lies seaward of its fine zone anywhere along it, in the 4 m cells (Padang Padang's peak, since the peak PR).
   */
  frontFrom: 'fine' | 'zone';
  /** The front's rules (BreakingFront's `FrontOptions`): Padang Padang's crest jumps, the Reef's jumps and late join. */
  front?: FrontOptions;
  /**
   * Whether its jets leave and land on the barrel's clock (the swept crash, PR 5), unless the config says otherwise: on
   * where not given. Off at the Canyon, whose spilling front, roller and curl draw its white as the owner approved them,
   * and whose water stays exactly as it was measured (the advisor, 2026-10-22).
   */
  crash?: boolean;
  /**
   * Where its waves plunge a tube, the surf-similarity number ξ_f = S / √(η_foot / L0) at least this (S the transect's
   * `slope`, η_foot a point's foot crest, L0 = g T² / 2π); below it they curl or fold, draw no tube and are not felt as
   * one, and the spot's own look draws them (`tubeFootMax`). None: every point draws its tube (Padang Padang).
   */
  tubeFrom?: number;
  /**
   * A front's tube-regime piece draws its tube, is felt as one and takes the spilling curl's columns only once its span
   * along the crest has reached this many of its wave heights H (its drawn height at the throw), and from then on (the
   * advisor's fourth ruling, 2026-10-22: Medium's 0.25 m open runs at the Canyon were patchy fresh onsets, "pods", not
   * plunging sections; a peeling front passes 1 H within 0.2–0.4 s while its lead is still steepening). A minimum
   * front width, not a minimum open run. None: every piece draws (Padang Padang). Inferred, provisional.
   */
  tubeSpan?: number;
  /**
   * Its cases are one family: one floor run at several sizes, whose slopes along their rays differ only because a bigger
   * wave breaks deeper on it (the Wave Pool's straight reef; the advisor, 2026-11-01). Each case takes the spot's slope in
   * the library, so a slice blends them by its own A0 (`libraryFromBytes`).
   */
  family?: true;
  /**
   * Where its front follows crests, by the crest's place (x, z): elsewhere a crest is no barrel's (the Wave Pool's beach,
   * whose shore break past the reef's ends would join on the band and draw tubes from the reef's cases). None: anywhere.
   */
  frontAt?: (x: number, z: number) => boolean;
  /**
   * The surfable tube (the water-physics advisor's step 3 ruling, 2026-11-03; `TubeFace`, the config's switches): its
   * cases stand on the solver's lower face, the support never under the solver's surface, slices from the cases' earliest
   * frames on a join `lead(footHeight)` m deeper than the throw (`FrontOptions.lead`), the thrown clock capped. None: the
   * fitted piece (every spot but the Wave Pool's straight Barrel).
   */
  faceAnchor?: { lead: (footHeight: number) => number; ramp: (footHeight: number) => number };
}

/**
 * The highest foot crest at a spot that plunges a tube under swell of `period` s (`BarrelSpot.tubeFrom`), m: Infinity
 * where every point does. ξ_f ≥ ξ means η_foot ≤ (S / ξ)² L0. Only + − × ÷ (π a constant).
 */
export function tubeFootMax(spot: SpotName, period: number): number {
  const record = BARREL_SPOTS[spot];
  if (record?.tubeFrom === undefined) return Infinity;
  const ratio = record.slope / record.tubeFrom;
  return ratio * ratio * ((GRAVITY * period * period) / (2 * Math.PI));
}

/**
 * The Canyon's three tube runs (docs/research/canyon-tube-runs, the owner's M4, level 13, on the reef bed's 1:23 to the
 * 2.2 m hinge from the 6 m platform): each case's foot crest (its A0 × 6 m, from the scout) and the still depth where its
 * face went vertical, m (`plunge_measure.py`), and its period, s. a38 is Big's typical wave (a tube), a49 Big's sets (a
 * fold at the crest), a29 Medium's sets (a curl, under-resolved: a lower bound).
 */
const CANYON_RUNS = {
  a29: { foot: 1.2682458461538462, vertical: 2.788606727843102, period: 11 },
  a38: { foot: 1.8599071679999999, vertical: 2.740354281192891, period: 14 },
  a49: { foot: 2.5191580799999995, vertical: 3.590326732873789, period: 14 },
} as const;
/** The throw line through the three runs (the advisor, 2026-10-22): its slope in the foot crest at 14 s, and per second of period. */
const CANYON_THROW_SLOPE = (CANYON_RUNS.a49.vertical - CANYON_RUNS.a38.vertical) / (CANYON_RUNS.a49.foot - CANYON_RUNS.a38.foot);
const CANYON_THROW_INTERCEPT = CANYON_RUNS.a38.vertical - CANYON_THROW_SLOPE * CANYON_RUNS.a38.foot;
const CANYON_THROW_PERIOD = (CANYON_RUNS.a29.vertical - CANYON_THROW_INTERCEPT - CANYON_THROW_SLOPE * CANYON_RUNS.a29.foot)
  / (CANYON_RUNS.a29.period - CANYON_RUNS.a38.period);

/**
 * The Canyon's transect (the tube from Basilisk, 2026-10-22; the water-physics advisor's rulings): its 6 m platform, the
 * arm's face at 1:23 along the waves' path (`CANYON.pathSlope`) to the 2.2 m hinge and the 1 m top. All provisional.
 * - **The join:** the game's solver's fresh onset on that transect (the spotOnset probe, 2026-10-22: H0 6, 1:23 to a 1 m
 *   flat; regular waves at 9, 11, 12 and 14 s), each wave's first onset against its highest over the band, the median of
 *   12 waves. Small drives (1–1.4 m, the advisor's third ruling: Medium's crests sat under the lowest row) give a row
 *   only where at least 6 of the 12 waves fresh-break on the slope: 1.25 and 1.4 m at 11 and 12 s (12 s at 1.25 m on 6
 *   waves) and 1.1–1.4 m at 14 s; at 9 s every one broke a single wave. Left out: drives where only 1–2 waves onset
 *   (one wave is no table row), saturated drives (9 s at 3.5 and 4 m, whose band crest fell as the drive grew), and rows
 *   whose onset lies at or seaward of the band's shallow edge (11 and 14 s at 4 m: the band must stay seaward of every
 *   onset). 14 s at 3.5 m is kept, 0.09 m inside it. Under its period's lowest row a crest clamps to it and joins only if
 *   the solver breaks it there (measured: it seldom does), so it draws no tube and the curl draws it.
 *   Flagged: the 12 s rows' larger drives onset 0.5–1 m shallower than at 11 and 14 s for the same band crest; to check
 *   on 2D seeds (12 s, Practice) within about 0.3 m before trusting them.
 * - **The band:** Padang Padang's 6–5 m at 7 m, scaled to the 6 m foot.
 * - **The throw:** the still depth where the Navier–Stokes face goes vertical, a line in the foot crest with a period term
 *   (`CANYON_RUNS`): d = 0.342 + 1.289 η − 0.270 (T − 14), exact through the three runs; canyon23f74_a38 (14 s, 1.886 m
 *   → 2.761 m, not staged) lies 0.013 m off it. a29 went vertical 0.81 m deeper than the 14 s line alone puts it, so the
 *   period is real. Clamped to the runs' foot crests (1.27–2.52 m) and periods (11–14 s): unclamped, a 9 s wave would
 *   throw 0.5 m deeper than an 11 s one. No floor. At 11 s the solver and Navier–Stokes agree (a29 vertical at 2.79 m,
 *   its first onset 2.67 m): zero lag, as for Padang Padang's small 14 s wave; at 14 s the solver breaks first.
 * - **The front:** `joinPast` 1.5 H, the Reef's rule, so a zero-lag crest the solver breaks just past its throw depth
 *   joins and throws there, rather than being dropped as unbroken (bar: at most about 20 % unbroken).
 * - **The crash:** off (`crash`), so the Canyon's water, its spilling front, roller and curl are exactly as measured
 *   and approved; the tube is drawn and felt, and its white waits for the tube's own touchdown.
 * - **The tube's regime:** a tube where ξ_f ≥ 0.54 (`tubeFrom`): between a29 (0.531, a curl) and f74 (0.554, a tube),
 *   Battjes's 0.4 at the break on these runs: foot crests up to 0.82, 1.22, 1.46 and 1.98 m at 9, 11, 12 and 14 s.
 *   Elsewhere the spilling curl draws. Its library holds a38 alone (`BARREL_CASE_NOTES`): a tube case never blends
 *   with a curl case.
 */
const CANYON_ONSET: OnsetTables = {
  h0: 6,
  band: [(6 / 7) * 6, (5 / 7) * 6],
  join: [
    { period: 9, rows: [[1.07, 1.89], [1.48, 2.41], [1.79, 2.85], [2.05, 3.24]] },
    { period: 11, rows: [[0.81, 1.93], [0.91, 2.11], [0.97, 2.2], [1.23, 2.67], [1.42, 3.15], [1.6, 3.63], [2.09, 4.11]] },
    { period: 12, rows: [[0.94, 1.76], [1.07, 1.85], [1.14, 1.98], [1.43, 2.67], [1.76, 3.07], [2.15, 3.07], [2.55, 3.28], [2.84, 3.41]] },
    { period: 14, rows: [[0.89, 1.8], [1.03, 1.98], [1.17, 2.2], [1.26, 2.28], [1.86, 2.8], [2.34, 3.2], [2.77, 3.63], [3.22, 4.2]] },
  ],
  throwDepth: {
    intercept: CANYON_THROW_INTERCEPT, slope: CANYON_THROW_SLOPE, heights: [CANYON_RUNS.a29.foot, CANYON_RUNS.a49.foot],
    period: { slope: CANYON_THROW_PERIOD, reference: 14, periods: [11, 14] },
  },
};

/**
 * Where the Wave Pool's straight Barrel's front sizes its crests, m still depth: on the face's knee, in its rounding (the
 * platform is 4.5 m), not at the platform's seaward edge 20–100 m out, where the crests on the plunging section stood 13–20 %
 * lower than 10 m seaward of the knee (the join probe, pool-barrel-drawing; the advisor's 5 % rule, 2026-11-01). Inferred.
 */
export const POOL_FOOT_DEPTH = 4.4;

/**
 * The Wave Pool's straight Barrel's transect (pool-barrel-drawing, 2026-11-01; the water-physics advisor's rulings; all
 * provisional until step 2's level-13 cases land): the 4.5 m platform up the reef's 1:9.5 face (1:18.7 along the ray at
 * the 1.5 m faces, 1:21.6 at 1.8 m) to its 0.9 m crest.
 * - **The band:** Padang Padang's 6–5 m at 7 m, scaled to the 4.5 m platform (3.86–3.21 m), 1.2 m deeper than the deepest
 *   plunging onset (2.03 m).
 * - **The join:** where the game's own 2D solver's white starts on the reef's plunging section (u 40–90), against the band
 *   crest the front's own tracks read there, one row per machine height: the two sizes (1.05 and 1.32 m at the feed) and
 *   the size sweep's 1.15, 1.27 and 1.4 m (docs/research/pool-barrel-straight-2026-11-01/runs, frame-*.txt and e2-*.txt:
 *   each 10 m bin's median onset depth, strength over 0.3, the median over u 40–90; the band crests from the join probe,
 *   docs/research/pool-barrel-drawing-2026-11-01). Not Kennedy's fresh onset (the advisor's first ruling): on this oblique
 *   peel the white reaches a column along the crest before its own crest rises fresh, so fresh onsets fire on only 10–67 %
 *   of the plunging section's columns, 0.3–0.8 m shallower than the white the player sees, and a tube thrown there would
 *   trail the white line by 4–10 m (measured; the advisor to confirm).
 * - **The throw:** where the Navier–Stokes face goes vertical, the line through the owner's two level-13 runs (`POOL_RUNS`,
 *   pool-tube-runs, 2026-11-02), clamped to their foot crests, as the Canyon's. It lies deeper than the join for every crest
 *   the game sizes (its foot crests 0.84 / 1.08 m on the knee against the runs' 1.22 / 1.60 m on the 2D platform: a 2D ray
 *   has no spreading), so the lip still throws where it joins (zero lag). Scaled by Froude to the game's foot crests the
 *   runs go vertical at 1.51 and 1.94 m, by the solver's white at 1.43 and 1.91 m (pool-tube-cases, 2026-11-03). With
 *   `joinPast` 3 H, a crest the solver breaks just past its depth joins and throws there rather than
 *   being dropped as unbroken: the Canyon's and the Reef's 1.5 H joined 0.67–0.83 of the waves in each column of the
 *   plunging section at 1.5 m faces and 0.17–0.5 past s 70 at 1.8 m; 3 H joins every wave there (measured; the white's
 *   onset depth spreads 1.11–1.70 m at 1.5 m faces, p10–p90, so 1.5 H, 0.15 m of depth on the 1:12.4 face, misses its
 *   shallower third).
 */
export const POOL_JOIN: OnsetTables['join'] = [
  { period: 10, rows: [[0.76, 1.43], [0.82, 1.60], [0.88, 1.83], [0.89, 1.91], [0.92, 1.96]] },
];
/**
 * The Wave Pool's straight Barrel's two level-13 runs (docs/research/pool-tube-runs/summary.json, the owner's M4 Pro,
 * 2026-11-02): each case's foot crest on the 4.5 m platform (its A0 × 4.5 m) and the still depth where its face went
 * vertical, m (`plunge_measure.py`).
 */
const POOL_RUNS = {
  small: { foot: 1.2175797780000002, vertical: 2.186503564818101 },
  big: { foot: 1.5961954500000002, vertical: 2.5439602165335673 },
} as const;
const POOL_THROW_SLOPE = (POOL_RUNS.big.vertical - POOL_RUNS.small.vertical) / (POOL_RUNS.big.foot - POOL_RUNS.small.foot);
const POOL_ONSET: OnsetTables = {
  h0: POOL_FOOT_DEPTH,
  band: [(6 / 7) * 4.5, (5 / 7) * 4.5],
  join: POOL_JOIN,
  throwDepth: {
    intercept: POOL_RUNS.small.vertical - POOL_THROW_SLOPE * POOL_RUNS.small.foot, slope: POOL_THROW_SLOPE,
    heights: [POOL_RUNS.small.foot, POOL_RUNS.big.foot],
  },
};

/**
 * Where the Wave Pool's straight reef's front follows crests (the advisor, 2026-11-01): along the reef from `from` to
 * `to` m of its length (s), and no further inside than `behind` m behind its crest line (n; its 6 m top and the slope down
 * behind it), so the beach's shore break, past the reef's ends and inside it, is never the barrel's. `to` is where the
 * reef stops plunging: the solver throws lip jets on under half its onsets from s 90–100 at both sizes
 * (docs/research/pool-barrel-straight-2026-11-01, frame-*.txt), and past it its smaller waves break over the 0.9 m crest
 * and spill, so a tube joined there late (`joinPast`) would draw on a spilling bore (measured on the solver's own plunge
 * test, which the game's path does not run: 0.17–0.33 of the waves at s 120–180 with the front to 205. On the game's path,
 * the crash's lips at the reference size with the front to 194, ruling 17 measured 62–76 % of the waves throwing at
 * u 120–160: the old number is not the game's). The advisor's gate on the solver's own plunge test, by the floor's measured place:
 * the throw's test does not run at a swept spot with the crash (`throwLip`). Its convex start whitens s 0–30 as one
 * section.
 */
export const POOL_FRONT_REACH = { from: 20, to: 100, behind: 30 } as const;

/**
 * The front's reach at the reference size with its lengths along the reef × 1.11 (`?poolSize=ref`, ruling 16):
 * `POOL_FRONT_REACH` × 1.11, written out as the ruling gives it, on the reference's own line (`poolRefBarrelSpot`).
 */
export const POOL_REF_FRONT_REACH = { from: 22.2, to: 111, behind: 33.3 } as const;

/**
 * The reference size's second reach (`?poolReach=long`, ruling 17's build 1; opt-in): the same reach with its end at
 * s 150 in place of 111, so the tube is drawn 39 m further along the reef. Ruling 17 measured the game's own lips there
 * (62–76 % of the waves throw at u 120–160 with the front to 194); the reef's flat crest runs to s 194, and 150 is as far
 * as the ruling lets the reach go. Read only on the long reef (`poolRefBarrelSpot`).
 */
export const POOL_REF_FRONT_REACH_LONG = { ...POOL_REF_FRONT_REACH, to: 150 } as const;

/** The reference size's reach switch (`SurfZoneConfig.poolReach`): 'long', the front's reach to s 150; none, to 111. */
export type PoolReachSwitch = 'long';

/**
 * The straight Barrel's lagged join (the advisor's step 3 ruling, 2026-11-03): Δd = |τ_e| C S_ray m deeper than the throw,
 * so a slice starts at its case's earliest frame (τ_e = −3 √(h0/g): 1.69 s before the throw at 1.5 m, 1.91 s at 1.8 m)
 * with its crest coming shoreward at C up the ray's slope: 0.45 m at the 1.5 m faces' foot crest (0.84 m on the knee)
 * and 0.50 m at the 1.8 m faces' (1.08 m), linear between, clamped. Provisional.
 */
export const POOL_LEAD = { heights: [0.84, 1.08], depths: [0.45, 0.5], ramps: [0.85, 0.96] } as const;

/** The straight Barrel's lagged join's depth past its throw for a crest of foot height `footHeight`, m (`POOL_LEAD`). */
export function poolLead(footHeight: number): number {
  const [low, high] = POOL_LEAD.heights;
  const t = Math.min(1, Math.max(0, (footHeight - low) / (high - low)));
  return POOL_LEAD.depths[0] + t * (POOL_LEAD.depths[1] - POOL_LEAD.depths[0]);
}

/**
 * The lagged join's formation ramp, s (the advisor's step 3 fallback: 0.85 s at the 1.5 m faces' foot crest, 0.96 s at
 * the 1.8 m faces', half the case's earliest frame's lead), linear between, clamped. Measured: the slice clock starts a
 * lagged join at τ −0.4–0 s, not at the case's earliest −1.7 s (its fit follows the neighbours'), and the join comes
 * 0.7–1.4 s before the throw; without the ramp the wall appeared at once.
 */
export function poolRamp(footHeight: number): number {
  const [low, high] = POOL_LEAD.heights;
  const t = Math.min(1, Math.max(0, (footHeight - low) / (high - low)));
  return POOL_LEAD.ramps[0] + t * (POOL_LEAD.ramps[1] - POOL_LEAD.ramps[0]);
}

/** Whether a crest at (x, z) is on the Wave Pool's straight reef, as its front follows them (`POOL_FRONT_REACH`). */
export function poolStraightFrontAt(x: number, z: number): boolean {
  const { s, n } = poolStraightFrame(x, z);
  return s >= POOL_FRONT_REACH.from && s <= POOL_FRONT_REACH.to && n >= -POOL_FRONT_REACH.behind;
}

/** Every spot's barrel transect, where its cases are in the library. */
export const BARREL_SPOTS: Partial<Record<SpotName, BarrelSpot>> = {
  canyon: {
    get slope() { return CANYON.pathSlope; }, get footDepth() { return CANYON.shelfDepth; }, onset: CANYON_ONSET, frontFrom: 'zone',
    front: { joinPast: 1.5 }, crash: false, tubeFrom: 0.54, tubeSpan: 1,
  },
  // The Wave Pool's straight Barrel only (`sweptBarrelOn`): its 1.5 m case's 1:18.7 along the ray as the family's slope.
  pool: {
    slope: 1 / 18.7, footDepth: POOL_FOOT_DEPTH, onset: POOL_ONSET, frontFrom: 'fine',
    front: { joinPast: 3 }, family: true, frontAt: poolStraightFrontAt, faceAnchor: { lead: poolLead, ramp: poolRamp },
  },
};

/**
 * The Wave Pool's straight Barrel's transect at the reference size (`?poolSize=ref`, ruling 13; `POOL_REF`): the same
 * transect 1.11 times larger. Its foot is 1.11 × deeper, so the band, the join and the throw scale with it (`onsetTiming`
 * reads the tables by its foot over the tables'); the lagged join's depths × 1.11 and its ramp × √1.11, at 1.11 × the foot
 * crest. The slope and its rules are the pool's. Step 4 (ruling 16): the reef's lengths along its line are × 1.11 too, so
 * the front's reach is the reference's own, on its own line (`POOL_REF_FRONT_REACH`, `poolRefLine`); with `reef` 'short'
 * (`?poolReef=short`) the lengths and the reach are the pool's, as before step 4. With `reach` 'long' (`?poolReach=long`)
 * the long reef's reach ends at s 150 (`POOL_REF_FRONT_REACH_LONG`); the short reef's is the pool's either way.
 */
export function poolRefBarrelSpot(reef?: PoolReefSwitch, long?: PoolReachSwitch): BarrelSpot {
  const pool = BARREL_SPOTS.pool!;
  const k = POOL_REF.scale;
  const reach = long === 'long' ? POOL_REF_FRONT_REACH_LONG : POOL_REF_FRONT_REACH;
  const { startX } = poolRefLine(reef);
  const frontAt = reef === 'short' ? pool.frontAt : (x: number, z: number) => {
    const { s, n } = poolStraightFrame(x, z, startX);
    return s >= reach.from && s <= reach.to && n >= -reach.behind;
  };
  return {
    ...pool, footDepth: POOL_FOOT_DEPTH * k, frontAt,
    faceAnchor: { lead: (footHeight: number) => k * poolLead(footHeight / k), ramp: (footHeight: number) => Math.sqrt(k) * poolRamp(footHeight / k) },
  };
}

/** A sea's barrel transect: its spot's (`BARREL_SPOTS`), or the pool's at the reference size (`SurfZoneConfig.poolSize`). */
export function barrelSpotOf(config: { spot: SpotName; poolWaves?: PoolWaves; poolBarrel?: PoolBarrelLayout; poolSize?: PoolSizeSwitch; poolReef?: PoolReefSwitch; poolReach?: PoolReachSwitch }): BarrelSpot | undefined {
  return config.spot === 'pool' && poolRefOn(config) ? poolRefBarrelSpot(config.poolReef, config.poolReach) : BARREL_SPOTS[config.spot];
}
