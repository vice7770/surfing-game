import type { BoardSpraySheet } from '../wave/SprayCloud';
import { SNAP_FAN } from '../wave/snapFan';
import type { BoardShape } from './boardShape';

/**
 * The spray a planing board throws (board-spray, 2026-10-29, after the water-physics advisor's ruling of that day):
 * drawn only, from the hull's own state. Nothing here changes the board, the rider, the water or the sound.
 *
 * Each cross-section of the hull (a station of patches across the beam) is a wedge entering the water, the 2D+t view of
 * a planing hull (Faltinsen 2005, ch. 9). Its bottom meets the water at W, the hull's speed into it along the bottom's
 * normal, and moves through it at V along its path f̂ in the bottom's plane. Across that path, toward the side the
 * bottom rises to (ŝ), the bottom stands at β_e to the surface; a banked board is half a V hull, its roll its dead-rise
 * (NACA TN 4187, Savitsky, Prowse & Lueders 1958), and drift (the tail skidding) turns the trim into it as well.
 * - **The jet (β_e over 15°):** where the waterline crosses the bottom, the water rises up it to a spray root at
 *   tan α = k(β) tan τ_e / tan β_e from the path (Savitsky 1964, with Zhao & Faltinsen 1993's pile-up k in place of
 *   Wagner's π/2; tan τ_e = W/V). Over the water it leaves at κ·2V sin α (κ 0.8, Savitsky & Breslin 1958's measured
 *   blisters) along sin α f̂ + cos α ŝ, 8° above the bottom's plane. Its water: Wagner's jet, k/(4 cos β)·ρ·W·D per
 *   metre of hull a second, D the low rail's depth (the jet δ = c tan²β / 2π at the root's speed). It runs over the dry
 *   bottom at 2α from the path and leaves at the high (outside) rail, or over the tail edge when it misses the rail.
 *   The low rail throws none: with thick rails at large roll the cross-flow does not separate there (TN 4187).
 * - **The flat board (β_e under 5°):** no jet but Savitsky & Breslin's side blister off both rails at the spray root
 *   (the foremost wetted station), sideways over the water at s(τ)·V and e(τ) up (`BLISTER`); its water from the
 *   momentum the hull turns, ṁ = L tan τ / 2V (L the hull's lift). Between 5° and 15° the two blend.
 * - **Drops:** 2–5 mm off carves, 1–3 mm off fast sheets (the air breaks anything over 12σ/(ρ_a U²); Aalbers & Hoving
 *   2019 for the jet-thickness limit): they fall at `fall` (Gunn & Kinzer 1949), and the mist share rises with the
 *   sheet's speed (inferred). Nothing is thrown backward over the water.
 */

/** Sheets a board throws at most: off each side. */
export const BOARD_SHEETS = 2;
/** The most the splash of `?snapSplash=on` has: beside them the root's of a bottom pressed into the water, and a leading rail's (`throwPressed`). */
export const SPLASH_SHEETS = 4;
/** The packed sheet's fields, in order (`packBoardSheets`). */
const SHEET_FIELDS = [
  'x', 'y', 'z', 'alongX', 'alongZ', 'length', 'vx', 'vy', 'vz', 'flux', 'spread', 'fall', 'mist', 'boardX', 'boardY', 'boardZ',
  'thickness', 'fan', 'breakup', 'onset', 'side', 'source', 'tearX', 'tearY', 'tearZ', 'tearAlongX', 'tearAlongZ', 'tearLength',
  'tearVX', 'tearVY', 'tearVZ', 'aftVX', 'aftVY', 'aftVZ', 'foreVX', 'foreVY', 'foreVZ', 'fluxMean',
  'rise', 'waterX', 'waterY', 'waterZ', 'foot',
] as const satisfies readonly (keyof BoardSpraySheet)[];
/** Floats per packed sheet (`packBoardSheets`): `SHEET_FIELDS`. */
export const BOARD_SHEET_STRIDE = SHEET_FIELDS.length;
/** Where each field sits in a packed sheet. */
export const SHEET_AT = Object.fromEntries(SHEET_FIELDS.map((name, k) => [name, k])) as Record<(typeof SHEET_FIELDS)[number], number>;
const WATER_DENSITY = 1025;
const GRAVITY = 9.81;
const DEGREE = Math.PI / 180;
/** The sheet's measured share of its potential-flow speed (Savitsky & Breslin 1958: 0.77–0.87 at β 20–30°). */
const KAPPA = 0.8;
/** The sheet leaves this far above the bottom's plane (the measured blisters: 6–12°). */
const LAUNCH_TILT = 8 * DEGREE;
/** Below FLAT the bottom throws the flat blister, over JET the jet; between, both blend. */
const FLAT = 5 * DEGREE;
const JET = 15 * DEGREE;
/**
 * The jet's run over the dry bottom goes at 2α from the path (spray-sheet): from 2α of EXIT_ACROSS (90°) it runs straight
 * across its station, so it leaves at the high rail where it rose (the run's limit at 90°; snap-fan, 2026-11-05). Before,
 * past 90° tan(2α) turned negative and was floored at 1e-3, so the run reached a thousand times across the beam and the
 * exit was put over the tail along the negative slope: Snap's nose-up trim over the nearly flat stations ahead of the tail
 * (β 5–13°) gives α of 45–68°, and on still water at 7 m/s a sheet's root was drawn 1–220 m to the side of its board, its
 * curtain timed by that run. A carve's sunk low rail can do it too (6 m/s, 10° trim, 14° bank, 15 cm deep: 10 m).
 */
const EXIT_ACROSS = Math.PI / 2;
/** Spawned this far above the surface, m: a sheet heading down a face is not taken back at once. */
const LIFT_OFF = 0.04;
/** The drops' velocities spread this share of the sheet's either way (provisional). */
const SHEET_SPREAD = 0.15;
/** Zhao & Faltinsen 1993's pile-up k against the dead-rise (via Iafrati, Table 1; 50° extrapolated). */
const PILE_UP = { degrees: [0, 10, 20, 30, 40, 50], k: [Math.PI / 2, 1.56, 1.51, 1.42, 1.29, 1.2] } as const;
/**
 * Savitsky & Breslin 1958's flat-plate side blister against the trim, degrees: its sideways speed over the water as a
 * share of V, and its elevation, degrees (4° extrapolated by the advisor).
 */
const BLISTER = {
  trim: [4, 6, 8, 10, 12, 15], sideways: [0.25, 0.3, 0.37, 0.47, 0.52, 0.57], elevation: [47, 51, 47, 42, 44, 49],
} as const;

function interpolate(xs: readonly number[], ys: readonly number[], x: number): number {
  if (x <= xs[0]) return ys[0];
  for (let i = 1; i < xs.length; i += 1) {
    if (x <= xs[i]) return ys[i - 1] + ((ys[i] - ys[i - 1]) * (x - xs[i - 1])) / (xs[i] - xs[i - 1]);
  }
  return ys[ys.length - 1];
}

function smoothstep(from: number, to: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

/** The pile-up k at dead-rise `beta`, rad. */
export function pileUp(beta: number): number {
  return interpolate(PILE_UP.degrees, PILE_UP.k, beta / DEGREE);
}

/**
 * The drops a sheet leaving at `speed` m/s breaks into: their fall speed, m/s (2–5 mm off slow carve sheets, 1–3 mm off
 * fast ones; Gunn & Kinzer), and the share drawn as mist (5 % to 5 m/s, rising to 22 % by 12 m/s; inferred).
 */
export function sheetDrops(speed: number, out: { fall: number; mist: number } = { fall: 0, mist: 0 }): { fall: number; mist: number } {
  const fast = Math.min(1, Math.max(0, (speed - 5) / 7));
  out.fall = 7.5 - 2.25 * fast; out.mist = 0.05 + 0.17 * fast;
  return out;
}

export function createBoardSpraySheet(): BoardSpraySheet {
  return {
    x: 0, y: 0, z: 0, alongX: 0, alongZ: 0, length: 0, vx: 0, vy: 0, vz: 0, flux: 0, spread: 0, fall: 7, mist: 0.05,
    boardX: 0, boardY: 0, boardZ: 0, thickness: 0, fan: 0, breakup: 0, onset: 0, side: 1, source: 0,
    tearX: 0, tearY: 0, tearZ: 0, tearAlongX: 0, tearAlongZ: 1, tearLength: 0, tearVX: 0, tearVY: 0, tearVZ: 0,
    aftVX: 0, aftVY: 0, aftVZ: 0, foreVX: 0, foreVY: 0, foreVZ: 0, fluxMean: 0.5,
    rise: 0, waterX: 0, waterY: 0, waterZ: 0, foot: 0,
  };
}

const AIR_DENSITY = 1.2;
const SURFACE_TENSION = 0.072;
const KINEMATIC_VISCOSITY = 1e-6;
/**
 * The curtain's clock (spray-sheet, 2026-10-30; the water-physics advisor's rulings of that day). The air's sinuous
 * waves (Squire 1953) grow on the sheet from the rail at n and tear it after N_t e-folds: t_b = N_t / n, N_t = 2.5
 * (provisional, to calibrate against footage; a smooth nozzle sheet needs 12–13, Clark & Dombrowski; Gaillard et al.
 * 2021), clamped to 12/n and `longest`. The turbulent wall jet's onset (Dai, Hsiang & Faeth 1997: roughness at
 * 0.061·D·Re_D^¼, D = 4h; first drops (x_i − x_r)/Λ = 18 800·We_Λ^−0.67, Λ = h/2) is not in series with it: the
 * bottom's boundary layer is 2.5–6 mm after the run, against cm-thick sheets, so the spray root's near-potential water
 * leaves the rail smooth; the onset is only when the sheet sheds its first drops, capped at the tear.
 */
export const CURTAIN_CLOCK = { foldings: 2.5, shortest: 0.01, longest: 0.3, thinnest: 0.001, jetShare: 0.5 } as const;

/**
 * Squire's growth rate of the sheet's sinuous waves, 1/s, for a sheet `thickness` m thick moving through the air at
 * `speed` m/s: ρ_a U² / √(2σρh) in the long-wave limit (ρ_a U² h/2σ under 27/16), 0.385 ρ_a^1.5 U³ / (σ√ρ) past it.
 */
export function squireGrowth(thickness: number, speed: number): number {
  const weber = (AIR_DENSITY * speed * speed * thickness) / (2 * SURFACE_TENSION);
  return weber < 27 / 16
    ? (AIR_DENSITY * speed * speed) / Math.sqrt(2 * SURFACE_TENSION * WATER_DENSITY * thickness)
    : (0.385 * AIR_DENSITY ** 1.5 * speed ** 3) / (SURFACE_TENSION * Math.sqrt(WATER_DENSITY));
}

/**
 * When the turbulent sheet sheds its first drops, s after it leaves the hull: Dai, Hsiang & Faeth's onset run, less what
 * it ran over the bottom (`run`, m), at `wallSpeed` m/s.
 */
export function curtainOnset(thickness: number, wallSpeed: number, run: number): number {
  if (!(thickness > 0) || !(wallSpeed > 0)) return 0;
  const d = 4 * thickness;
  const rough = 0.061 * d * ((wallSpeed * d) / KINEMATIC_VISCOSITY) ** 0.25;
  const half = thickness / 2;
  const weber = (WATER_DENSITY * wallSpeed * wallSpeed * half) / SURFACE_TENSION;
  const first = rough + half * 18_800 * weber ** -0.67;
  return Math.max(0, (first - run) / wallSpeed);
}

/**
 * The curtain a sheet leaves the hull as: `flux` kg/s off `width` m of rail, crossing it at `across` m/s relative to the
 * hull (normal to the root line), through the air at `airSpeed` m/s, having run `run` m over the bottom at `wallSpeed`
 * m/s, `jetShare` of it the jet's. Its thickness there, m (ṁ / ρ L |(U − U_hull)·n̂|: a line source, no 1/r thinning),
 * when it first sheds drops and when it tears, s (0: no curtain: drops at once). No curtain where it is the flat
 * blister's, under a millimetre, or tears within CURTAIN_CLOCK.shortest.
 */
export function sprayCurtain(
  flux: number, width: number, across: number, airSpeed: number, wallSpeed: number, run: number, jetShare: number,
): { thickness: number; onset: number; breakup: number } {
  const thickness = across > 0 && width > 0 ? flux / (WATER_DENSITY * across * width) : 0;
  if (!(thickness >= CURTAIN_CLOCK.thinnest) || !(airSpeed > 0.5) || jetShare < CURTAIN_CLOCK.jetShare) return { thickness, onset: 0, breakup: 0 };
  const growth = squireGrowth(thickness, airSpeed);
  const onset = curtainOnset(thickness, wallSpeed, run);
  const breakup = Math.min(CURTAIN_CLOCK.foldings / growth, CURTAIN_CLOCK.longest);
  return breakup < CURTAIN_CLOCK.shortest ? { thickness, onset: 0, breakup: 0 } : { thickness, onset: Math.min(onset, breakup), breakup };
}

/**
 * A hull's state for its spray: its patches station by station (`stations` × `lanes`, slot `i * lanes + j` the j-th
 * across, from −x to +x, of the i-th station from the tail), and per patch: its across and along place in the board's
 * frame, its width, its bottom centre (world), how deep it lies under the surface (m, negative above), the water's
 * velocity there and the hull's (world, m/s), and whether the water there is the sea's. The board's axes (world): across
 * (+x), up, and along (+z); the hull's lift, N (what the water holds up).
 */
export interface HullSprayState {
  stations: number;
  lanes: number;
  stationLength: number;
  width: ArrayLike<number>;
  across: ArrayLike<number>;
  along: ArrayLike<number>;
  point: ArrayLike<number>;
  depth: ArrayLike<number>;
  water: ArrayLike<number>;
  hull: ArrayLike<number>;
  sea: ArrayLike<number>;
  axisX: ArrayLike<number>;
  axisY: ArrayLike<number>;
  axisZ: ArrayLike<number>;
  lift: number;
  /** The wind over the water, m/s along +z (onshore): the sheet tears by its speed through the air. */
  wind: number;
  /**
   * Where a jet steeper than 45° off its path leaves (snap-fan, 2026-11-05; `EXIT_ACROSS`): by default at the high rail
   * of its own station; 'old' as before, placed by a run whose length went through tan(2α) < 0 (the `?snapFan=old` dev
   * switch, for A/Bs).
   */
  exits?: 'old';
  /** The water's pressure on the hull, N (world): given only for the splash of `?snapSplash=on`. With it a bottom that is pressed into the water throws by that push (`throwPressed`). */
  broad?: { x: number; y: number; z: number };
  /** For the same: the surface's own direction at each patch (world), and how deep the patch lies square to it, m. Left out: level water, and `depth`. */
  normal?: ArrayLike<number>;
  deep?: ArrayLike<number>;
}

/**
 * **What a turning board throws** (`?snapSplash=on`; order 33, 28 December 2026: set to the clips, for the owner said the splash "barely carries any" water). The jet and the blister above are a
 * planing hull's. In a turn at the top the tail is swept round and pressed into the wall, and in the clips a closed fan stands over it, 2.2 m high and 2.8 m long (docs/research/timing/README.md).
 *
 * Each wet spot of the bottom that is pushed into the water throws the water its push can carry: it leaves `pace` times as fast as the spot goes through the water (the clips' 5.4 m/s, 2.3 to
 * 6.7, at the 5 m/s a tail is swept with), toward where the bottom pushes it, and as steeply as the bottom itself stands against the horizon: water runs off a plate along
 * the plate. It can't go into the water it comes from: it leaves at least `off` degrees over the surface, so on a wall it goes up over the crest. That is the middle of a step's water; round it the
 * water opens up, out and along the edge (`SNAP_FAN` in `wave/snapFan.ts`), where it is drawn.
 *
 * Three bounds hold always: it carries no more momentum than the push that throws it, no more energy than that push's own work (N times the speed into the water), and it is no more water than the
 * spot pushes aside. It grows with both: with
 * how squarely the bottom meets the water (`meets`, degrees; a board that rides straight is under them), with its tilt to the surface (`FLAT` to `JET`) and with how fast the board is swept
 * round (`sweeps`, degrees a second; with the nose going up and down as well `nods`, for a board that rides straight bobs at 30 and more). It knows no trick and no moment.
 * Only a real push throws a wall: under the first of `real`, kg/s, the water stays today's drops, from the second on all of it is thrown. And only a fast one (the owner's "sharp and fast movement of the board in the water"): the same
 * push gives the more kilos the slower the bottom goes through the water, so a board that only stalls threw 126 kg/s at 2 m/s. Its water leaves at `fast` m/s in the mean, or it stays today's as well: none under the first, all from the second.
 *
 * **It comes out of the wave** (order 34; the owner: "the spray a mass of water comes from the wave that is being displaced by the sharp and fast movement of the board in the water"). It leaves along the
 * line on the water over its pressed edge, from the first wet station of it to the last (`waterline`), however few of them throw. And water pulled out of a surface stretches: beside what flies there is
 * slower water down to none, up to `foot` times as much, so that the sheet hangs together from the wave to its rim. Three bounds hold with it too: what flies has 0.78 of the speed on average and the slow water 0.2
 * (`SPLASH.fan`), so together they carry no more than the push and its work, and they are never more water than the patch pushes aside.
 */
export const THROWN = { pace: 1, off: 15, meets: [12, 20], sweeps: [20, 60], meetsRound: [8, 16], nods: [30, 100], real: [18, 28], fast: [3, 3.3], aft: 3, foot: 1 } as const;

/** A `HullSprayState` to fill: its arrays made for `stations` × `lanes` patches. */
export interface HullSprayBuffers extends HullSprayState {
  width: Float64Array;
  across: Float64Array;
  along: Float64Array;
  point: Float64Array;
  depth: Float64Array;
  water: Float64Array;
  hull: Float64Array;
  sea: Float64Array;
  normal: Float64Array;
  deep: Float64Array;
  axisX: Float64Array;
  axisY: Float64Array;
  axisZ: Float64Array;
}

export function createHullSprayBuffers(stations: number, lanes: number, stationLength: number): HullSprayBuffers {
  const n = stations * lanes;
  return {
    stations, lanes, stationLength, width: new Float64Array(n), across: new Float64Array(n), along: new Float64Array(n),
    point: new Float64Array(n * 3), depth: new Float64Array(n), water: new Float64Array(n * 3), hull: new Float64Array(n * 3),
    sea: new Float64Array(n), normal: new Float64Array(n * 3).map((_, k) => (k % 3 === 1 ? 1 : 0)), deep: new Float64Array(n), axisX: new Float64Array(3), axisY: new Float64Array(3), axisZ: new Float64Array(3), lift: 0, wind: 0,
  };
}

/**
 * A board shape's patches as `HullSprayState` orders them (station by station from the tail, −x to +x across each),
 * for a hull drawn from a pose (another player's board): each slot's bottom centre from the board's centre of mass in
 * the board's frame (x, y, z), and its width across, m.
 */
export interface HullSprayLayout {
  stations: number;
  lanes: number;
  stationLength: number;
  local: Float64Array;
  width: Float64Array;
}

export function hullSprayLayout(shape: BoardShape): HullSprayLayout {
  const byStation = new Map<number, number[]>();
  shape.patches.forEach((patch, k) => {
    const list = byStation.get(patch.position.z) ?? [];
    list.push(k);
    byStation.set(patch.position.z, list);
  });
  const stationsZ = [...byStation.keys()].sort((a, b) => a - b);
  const lanes = byStation.get(stationsZ[0])!.length;
  const stationLength = shape.patches[0].length;
  const local = new Float64Array(stationsZ.length * lanes * 3);
  const width = new Float64Array(stationsZ.length * lanes);
  const center = shape.centerOfMass;
  stationsZ.forEach((z, i) => {
    byStation.get(z)!.forEach((k, j) => {
      const o = i * lanes + j;
      const patch = shape.patches[k];
      local[o * 3] = patch.position.x - center.x;
      local[o * 3 + 1] = patch.position.y - center.y;
      local[o * 3 + 2] = patch.position.z - center.z;
      width[o] = patch.area / stationLength;
    });
  });
  return { stations: stationsZ.length, lanes, stationLength, local, width };
}

/** One side's sheet, summed over its sources, water-weighted. */
interface SideSum {
  flux: number;
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  /** The hull's own velocity where it leaves (world, m/s), and the water's. */
  bx: number; by: number; bz: number;
  wx: number; wy: number; wz: number;
  /** How much of it is the jet's (not the flat blister's), and its run over the bottom, root to rail, water-weighted. */
  jet: number; run: number;
  fall: number; mist: number;
  /** Its exits' extent along the board (board frame, m), and their water-weighted sum. */
  first: number; last: number; along: number;
  /** For the launch's straight-line fit along the root (spray-rework): Σ f·a², and Σ f·a·v. */
  aa: number; avx: number; avy: number; avz: number;
}
const sums: [SideSum, SideSum] = [createSum(), createSum()];
/** The same for what a swept and pressed bottom throws (`throwPressed`): off the tail's stations, and off the rest. Sheets of their own. Empty without `HullSprayState.broad`. */
const rails: [SideSum, SideSum] = [createSum(), createSum()];
const everySum = [...sums, ...rails] as const;
function createSum(): SideSum {
  return {
    flux: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, bx: 0, by: 0, bz: 0, wx: 0, wy: 0, wz: 0, jet: 0, run: 0, fall: 0, mist: 0,
    first: Infinity, last: -Infinity, along: 0, aa: 0, avx: 0, avy: 0, avz: 0,
  };
}
function clear(sum: SideSum): void {
  sum.flux = 0; sum.x = 0; sum.y = 0; sum.z = 0; sum.vx = 0; sum.vy = 0; sum.vz = 0; sum.fall = 0; sum.mist = 0;
  sum.bx = 0; sum.by = 0; sum.bz = 0; sum.wx = 0; sum.wy = 0; sum.wz = 0; sum.jet = 0; sum.run = 0;
  sum.first = Infinity; sum.last = -Infinity; sum.along = 0;
  sum.aa = 0; sum.avx = 0; sum.avy = 0; sum.avz = 0;
}
/** Only the share `k` of a sum's water. */
function scale(sum: SideSum, k: number): void {
  for (const name of ['flux', 'x', 'y', 'z', 'vx', 'vy', 'vz', 'fall', 'mist', 'bx', 'by', 'bz', 'wx', 'wy', 'wz', 'jet', 'run', 'along', 'aa', 'avx', 'avy', 'avz'] as const) sum[name] *= k;
}
const drops = { fall: 0, mist: 0 };
/**
 * Add `flux` kg/s leaving patch `at` of `hull` at (x, y, z) (world), `along` m along the board, at (vx, vy, vz) over the
 * ground.
 */
function add(sum: SideSum, hull: HullSprayState, at: number, flux: number, x: number, y: number, z: number, along: number, vx: number, vy: number, vz: number): void {
  if (!(flux > 0)) return;
  sum.bx += flux * hull.hull[at * 3]; sum.by += flux * hull.hull[at * 3 + 1]; sum.bz += flux * hull.hull[at * 3 + 2];
  sum.wx += flux * hull.water[at * 3]; sum.wy += flux * hull.water[at * 3 + 1]; sum.wz += flux * hull.water[at * 3 + 2];
  sheetDrops(Math.hypot(vx, vy, vz), drops);
  sum.flux += flux;
  sum.x += flux * x; sum.y += flux * y; sum.z += flux * z;
  sum.vx += flux * vx; sum.vy += flux * vy; sum.vz += flux * vz;
  sum.fall += flux * drops.fall; sum.mist += flux * drops.mist;
  sum.first = Math.min(sum.first, along);
  sum.last = Math.max(sum.last, along);
  sum.along += flux * along;
  sum.aa += flux * along * along;
  sum.avx += flux * along * vx; sum.avy += flux * along * vy; sum.avz += flux * along * vz;
}

/** A station's reading: its wetted patches' mean speed into the water and its path through it (world), and its depth line. */
interface Station {
  wet: number;
  into: number;
  px: number; py: number; pz: number;
  /** Depth across the beam: D(x) = depth0 + slope·x, m (x in the board's frame). */
  depth0: number;
  slope: number;
  half: number;
  z: number;
}
const station: Station = { wet: 0, into: 0, px: 0, py: 0, pz: 0, depth0: 0, slope: 0, half: 0, z: 0 };

function readStation(hull: HullSprayState, i: number, out: Station): void {
  const { lanes, width, across, along, depth, water, hull: velocity, sea, axisY } = hull;
  const nx = -axisY[0];
  const ny = -axisY[1];
  const nz = -axisY[2];
  let sumX = 0; let sumD = 0; let sumXX = 0; let sumXD = 0; let beam = 0;
  out.wet = 0; out.into = 0; out.px = 0; out.py = 0; out.pz = 0; out.z = along[i * lanes];
  for (let j = 0; j < lanes; j += 1) {
    const k = i * lanes + j;
    const x = across[k];
    const d = depth[k];
    sumX += x; sumD += d; sumXX += x * x; sumXD += x * d;
    beam += width[k];
    if (!(d > 0) || !(sea[k] > 0)) continue;
    out.wet += 1;
    const ux = velocity[k * 3] - water[k * 3];
    const uy = velocity[k * 3 + 1] - water[k * 3 + 1];
    const uz = velocity[k * 3 + 2] - water[k * 3 + 2];
    const normal = ux * nx + uy * ny + uz * nz;
    out.into += Math.max(0, normal);
    out.px += ux - normal * nx; out.py += uy - normal * ny; out.pz += uz - normal * nz;
  }
  const spread = lanes * sumXX - sumX * sumX;
  out.slope = spread > 0 ? (lanes * sumXD - sumX * sumD) / spread : 0;
  out.depth0 = (sumD - out.slope * sumX) / lanes;
  out.half = beam / 2;
  if (out.wet === 0) return;
  out.into /= out.wet;
  out.px /= out.wet; out.py /= out.wet; out.pz /= out.wet;
}

/** How far a station's path runs along the surface, 0 (pressed straight in) to 1 (`growing`'s reach, for the jet). */
function alongSurface(hull: HullSprayState, i: number): number {
  const { lanes, depth, water, hull: velocity, sea, axisY: Y, normal } = hull;
  let v = 0, down = 0;
  for (let k = i * lanes; k < (i + 1) * lanes; k += 1) {
    if (!(depth[k] > 0) || !(sea[k] > 0)) continue;
    let square = 0, sinks = 0, cos = 0;
    for (let m = 0; m < 3; m += 1) { const u = velocity[k * 3 + m] - water[k * 3 + m], n = normal ? normal[k * 3 + m] : m === 1 ? 1 : 0; square -= u * Y[m]; sinks -= u * n; cos += Y[m] * n; }
    if (square > 0) { v += square; down += sinks * cos; }
  }
  return v > 0 ? Math.min(1, Math.max(0, 1 - down / v)) : 1;
}
/** What today's jet has of each station's push in this step (`hullSpraySheets`). */
const jetOf: number[] = [];
/** What `throwPressed` reads of each patch, kept from step to step so that a step makes nothing new: its speed into the water square to the bottom (0: it throws nothing), and its share of the push. */
const patchInto: number[] = [];
const patchShare: number[] = [];
const LEVEL = [0, 1, 0] as const;
/** The pressed edge's line on the water, station by station: how hard it presses there (0: it doesn't), and the place on the surface over its edge (x, y, z). */
const waterline: Float64Array[] = [];
/** How much of the slow water a patch throws, kg/s, over what it throws fast: summed for the two sheets. */
const slow = [0, 0];

/** What the swept and pressed bottom throws (`THROWN`), into `rails`: the first `aft` stations' into the one, for the tail lies much deeper than the rest on a steep board, all others' into the other. Returns the share of the push that throws. */
function throwPressed(hull: HullSprayState): number {
  const { stations, lanes, stationLength, width, across, along, point, depth, water, hull: velocity, sea, axisX: X, axisY: Y, axisZ: Z } = hull;
  const { normal, deep } = hull, under = normal ?? LEVEL, step = normal ? 3 : 0, count = stations * lanes, far = (count - lanes) * 3, long = along[count - lanes] - along[0] || 1;
  const newtons = hull.broad!.x * Y[0] + hull.broad!.y * Y[1] + hull.broad!.z * Y[2];
  const turns = (A: ArrayLike<number>) => ((velocity[far] - velocity[0]) * A[0] + (velocity[far + 1] - velocity[1]) * A[1] + (velocity[far + 2] - velocity[2]) * A[2]) / long;
  const turn = turns(X), round = smoothstep(THROWN.sweeps[0] * DEGREE, THROWN.sweeps[1] * DEGREE, Math.abs(turn)), nods = smoothstep(THROWN.nods[0] * DEGREE, THROWN.nods[1] * DEGREE, Math.hypot(turn, turns(Y)));
  if (!(newtons > 0) || !(round > 0 || nods > 0)) return 0;
  let all = 0;
  for (let p = 0; p < count; p += 1) {
    patchInto[p] = 0;
    if (!(depth[p] > 0) || !(sea[p] > 0)) continue;
    const ux = velocity[p * 3] - water[p * 3], uy = velocity[p * 3 + 1] - water[p * 3 + 1], uz = velocity[p * 3 + 2] - water[p * 3 + 2], into = -(ux * Y[0] + uy * Y[1] + uz * Y[2]);
    if (!(into > 0)) continue;
    // The hull's patches make the push so: speed into the water times speed.
    patchInto[p] = into; patchShare[p] = width[p] * into * Math.hypot(ux, uy, uz); all += patchShare[p];
  }
  const tilt = Math.acos(Math.min(1, Math.max(-1, Y[1])));
  let taken = 0, toward = 0, paces = 0;
  slow[0] = 0; slow[1] = 0;
  for (let i = 0; i < stations; i += 1) (waterline[i] ??= new Float64Array(4)).fill(0);
  for (let p = 0; p < count; p += 1) {
    if (!(patchInto[p] > 0)) continue;
    const nx = under[p * step], ny = under[p * step + 1], nz = under[p * step + 2], cos = Math.min(1, Y[0] * nx + Y[1] * ny + Y[2] * nz), beta = Math.acos(cos), station = Math.floor(p / lanes);
    if (!(cos > 0) || !(beta > FLAT)) continue;
    const into = patchInto[p], fast = patchShare[p] / (width[p] * into), meets = Math.asin(Math.min(1, into / fast)) / DEGREE;
    const mine = (Math.max(round * smoothstep(THROWN.meetsRound[0], THROWN.meetsRound[1], meets), nods * smoothstep(THROWN.meets[0], THROWN.meets[1], meets)) * smoothstep(FLAT, JET, beta) * (1 - jetOf[station]) * newtons * patchShare[p]) / all;
    // Along the surface, where the bottom pushes the water: how steep the surface is that way, and so how high the water leaves.
    const px = cos * nx - Y[0], py = cos * ny - Y[1], pz = cos * nz - Y[2], level = Math.hypot(px, pz) || 1e-9;
    // It leaves where the bottom comes out of the water that way, or at the board's edge before.
    const tx = px * X[0] + py * X[1] + pz * X[2], tz = px * Z[0] + py * Z[1] + pz * Z[2], l = Math.hypot(tx, tz) || 1, down = deep ? deep[p] : depth[p];
    let half = 0; for (let j = 0; j < lanes; j += 1) half += width[station * lanes + j] / 2;
    const climbs = (tx * (nx * X[0] + ny * X[1] + nz * X[2]) + tz * (nx * Z[0] + ny * Z[1] + nz * Z[2])) / l, reach = (to: number, from: number, way: number) => (Math.abs(way) > 1e-6 ? (to - from) / way : Infinity);
    const go = Math.max(0, Math.min(climbs > 1e-4 ? down / climbs : Infinity, reach(Math.sign(tx) * half, across[p], tx / l), reach(tz > 0 ? along[count - 1] + stationLength / 2 : along[0] - stationLength / 2, along[p], tz / l)));
    const dx = (tx / l) * go, dz = (tz / l) * go, still = Math.max(0, down - go * climbs), out3 = (m: number, over: number) => point[p * 3 + m] + X[m] * dx + Z[m] * dz + over * under[p * step + m];
    // The edge's line has it whether it throws or not: the whole wetted length of the pressed edge.
    waterline[station][0] += patchShare[p]; toward += (patchShare[p] * tx) / l;
    if (!(mine > 0) || !Number.isFinite(go)) continue;
    const rises = Math.min(SNAP_FAN.most * DEGREE, Math.max(tilt, Math.atan2(py, level) + THROWN.off * DEGREE));
    const speed = THROWN.pace * fast, out = (speed * Math.cos(rises)) / level, kg = Math.min(mine / speed, (2 * mine * into) / (speed * speed), WATER_DENSITY * width[p] * stationLength * into);
    const part = station < THROWN.aft ? 0 : 1, sum = rails[part];
    // Beside it the slow water: as much, but with it no more than the patch pushes aside.
    taken += mine; paces += kg * speed; sum.jet += kg; slow[part] += Math.min(THROWN.foot * kg, WATER_DENSITY * width[p] * stationLength * into - kg);
    add(sum, hull, p, kg, out3(0, still + LIFT_OFF), out3(1, still + LIFT_OFF), out3(2, still + LIFT_OFF), along[p] + dz,
      water[p * 3] + out * px, water[p * 3 + 1] + speed * Math.sin(rises), water[p * 3 + 2] + out * pz);
  }
  // That edge is the rail toward which the bottom pushes the water. (Where the water leaves the bottom itself, the places of a deep tail lie close together: a root of a hand's width.)
  for (let i = 0; i < stations; i += 1) {
    const line = waterline[i]; if (!(line[0] > 0)) continue;
    let p = toward < 0 ? i * lanes : (i + 1) * lanes - 1; const inward = toward < 0 ? 1 : -1;
    while (!(depth[p] > 0) || !(sea[p] > 0)) p += inward;
    for (let m = 0; m < 3; m += 1) line[m + 1] = point[p * 3 + m] - (inward * X[m] * width[p]) / 2 + (deep ? deep[p] : depth[p]) * under[p * step + m];
  }
  const kilos = rails[0].jet + rails[1].jet, real = smoothstep(THROWN.real[0], THROWN.real[1], kilos) * smoothstep(THROWN.fast[0], THROWN.fast[1], paces / Math.max(1e-9, kilos));
  for (let part = 0; part < 2; part += 1) { if (real > 0) scale(rails[part], real); else clear(rails[part]); slow[part] *= real; }
  return Math.min(1, (real * taken) / newtons);
}

/** A pressed bottom's sheet, laid on the waterline of its edge (`waterline`): the tail's from the first wet station, the other's to the last, and either the whole of it where the other throws nothing. */
function layRoot(sheet: BoardSpraySheet, hull: HullSprayState, part: number, mean: number, foot: number, sum: SideSum): void {
  const { stations, lanes, along } = hull, wet = (i: number) => waterline[i][0] > 0;
  let first = 0, last = stations - 1;
  while (first < last && !wet(first)) first += 1;
  while (last > first && !wet(last)) last -= 1;
  if (rails[1 - part].flux > 0) {
    // The two meet where the tail's stations end.
    if (part === 0) { last = Math.min(last, THROWN.aft); while (last > first && !wet(last)) last -= 1; }
    else { first = Math.max(first, THROWN.aft); while (first < last && !wet(first)) first += 1; }
  }
  const a = waterline[first], b = waterline[last], from = along[first * lanes], to = along[last * lanes];
  sheet.waterX = sum.wx / sum.flux; sheet.waterY = sum.wy / sum.flux; sheet.waterZ = sum.wz / sum.flux; sheet.foot = foot;
  sheet.rise = 0;
  if (!(a[0] > 0) || !(b[0] > 0) || last === first) return;
  const dx = b[1] - a[1], dy = b[2] - a[2], dz = b[3] - a[3], length = Math.hypot(dx, dy, dz);
  if (!(length > 0.5 * hull.stationLength)) return;
  // The line's points are the stations' middles; at its own ends the edge goes on for half a station.
  const half = hull.stationLength / 2, before = part === 0 || !(rails[0].flux > 0) ? half : 0, behind = part === 1 || !(rails[1].flux > 0) ? half : 0;
  sheet.x = a[1] - (dx / length) * before; sheet.y = a[2] - (dy / length) * before; sheet.z = a[3] - (dz / length) * before; sheet.length = length + before + behind;
  sheet.alongX = dx / length; sheet.alongZ = dz / length; sheet.rise = dy / length;
  sheet.fluxMean = Math.min(0.8, Math.max(0.2, (mean - from) / (to - from)));
}

/**
 * The sheets a hull throws now (`HullSprayState`), into `out`: how many. One a side that throws any, its root the
 * stations it leaves from, its water summed and its launch velocity (over the ground) the water-weighted mean.
 */
export function hullSpraySheets(hull: HullSprayState, out: BoardSpraySheet[]): number {
  const { stations, lanes, stationLength, across, point, depth, water, axisX, axisY, axisZ } = hull;
  for (const sum of everySum) clear(sum);
  // The bottom's depth along the board (the trim's slope against the surface, dD/dz), over the stations' centre lines.
  let sz = 0; let sd = 0; let szz = 0; let szd = 0;
  for (let i = 0; i < stations; i += 1) {
    readStation(hull, i, station);
    sz += station.z; sd += station.depth0; szz += station.z * station.z; szd += station.z * station.depth0;
  }
  const lengthwise = stations * szz - sz * sz > 0 ? (stations * szd - sz * sd) / (stations * szz - sz * sz) : 0;
  const tail = hull.along[0] - stationLength / 2;
  let blend = 0;
  let wetStations = 0;
  let front = -1;
  for (let i = 0; i < stations; i += 1) {
    jetOf[i] = 0;
    readStation(hull, i, station);
    if (station.wet === 0) continue;
    const speed = Math.hypot(station.px, station.py, station.pz);
    if (!(speed > 0.5) || !(station.into > 0)) continue;
    front = i;
    // The path in the bottom's plane (board frame) and across it, toward the side the bottom rises to.
    const fx = (station.px * axisX[0] + station.py * axisX[1] + station.pz * axisX[2]) / speed;
    const fz = (station.px * axisZ[0] + station.py * axisZ[1] + station.pz * axisZ[2]) / speed;
    let sx = -fz;
    let szAcross = fx;
    if (station.slope * sx + lengthwise * szAcross > 0) { sx = -sx; szAcross = -szAcross; }
    const beta = Math.atan(Math.abs(station.slope * sx + lengthwise * szAcross));
    const weight = smoothstep(FLAT, JET, beta);
    wetStations += 1;
    blend += weight;
    // The jet: only where the waterline crosses the bottom, the low rail under water and the high one out of it.
    const side = sx >= 0 ? 1 : -1;
    const low = station.depth0 - side * station.slope * station.half;
    const high = station.depth0 + side * station.slope * station.half;
    if (!(weight > 0) || !(low > 0) || !(high < 0)) continue;
    // The jet is right for a path along the surface; where the station is also pressed in, that share is its root's (`throwPressed`).
    const steady = hull.broad ? alongSurface(hull, i) : 1;
    if (hull.broad) jetOf[i] = weight * steady;
    const k = pileUp(beta);
    const tanTau = station.into / speed;
    const alpha = Math.atan2(k * tanTau, Math.tan(beta));
    const flux = (k / (4 * Math.cos(beta))) * WATER_DENSITY * station.into * low * stationLength * weight * steady;
    // Over the water: κ·2V sin α along sin α f̂ + cos α ŝ, tilted up off the bottom's plane.
    const launch = KAPPA * 2 * speed * Math.sin(alpha);
    const ax = Math.sin(alpha) * fx + Math.cos(alpha) * sx;
    const az = Math.sin(alpha) * fz + Math.cos(alpha) * szAcross;
    let dx = ax * axisX[0] + az * axisZ[0];
    let dy = ax * axisX[1] + az * axisZ[1];
    let dz = ax * axisX[2] + az * axisZ[2];
    const tilt = Math.tan(LAUNCH_TILT);
    dx += tilt * axisY[0]; dy += tilt * axisY[1]; dz += tilt * axisY[2];
    const norm = Math.hypot(dx, dy, dz) || 1;
    // Where it leaves: from the root (the waterline) over the dry bottom at 2α from the path, at the high rail, or over the tail.
    // A jet at 45° or more off its path (2α of 90° or more: a high trim over a nearly flat station) runs straight across
    // to the high rail at its own station (EXIT_ACROSS).
    const root = -station.depth0 / station.slope;
    const reach = Math.abs(side * station.half - root);
    const back = hull.exits !== 'old' && 2 * alpha >= EXIT_ACROSS ? 0 : reach / Math.max(1e-3, Math.tan(2 * alpha));
    let exitAcross = side * station.half;
    let exitAlong = station.z - back;
    if (exitAlong < tail) {
      exitAcross = root + side * (station.z - tail) * Math.tan(2 * alpha);
      exitAlong = tail;
    }
    const at = i * lanes + (side > 0 ? lanes - 1 : 0);
    const wx = point[at * 3] + axisX[0] * (exitAcross - across[at]) + axisZ[0] * (exitAlong - station.z);
    const wz = point[at * 3 + 2] + axisX[2] * (exitAcross - across[at]) + axisZ[2] * (exitAlong - station.z);
    const surface = point[at * 3 + 1] + depth[at];
    const sum = sums[side > 0 ? 1 : 0];
    sum.jet += flux;
    // Its run over the dry bottom, root to where it leaves: at 2α from the path (the spray-sheet's turbulent onset).
    sum.run += flux * Math.hypot(exitAcross - root, station.z - exitAlong);
    add(sum, hull, at, flux, wx, surface + LIFT_OFF, wz, exitAlong,
      water[at * 3] + (launch * dx) / norm, water[at * 3 + 1] + (launch * dy) / norm, water[at * 3 + 2] + (launch * dz) / norm);
  }
  // What the pressed bottom throws is no longer the blister's.
  const taken = hull.broad ? throwPressed(hull) : 0;
  // The flat board's side blister, off both rails at its spray root (the foremost wetted station), for the share of the
  // hull that is flat.
  const flatShare = wetStations > 0 ? (1 - blend / wetStations) * (1 - taken) : 0;
  if (front >= 0 && flatShare > 0 && hull.lift > 0) {
    readStation(hull, front, station);
    const speed = Math.hypot(station.px, station.py, station.pz);
    const tanTau = station.into / speed;
    const trim = Math.atan(tanTau) / DEGREE;
    const flux = (hull.lift * tanTau) / (2 * speed) * flatShare;
    const sideways = interpolate(BLISTER.trim, BLISTER.sideways, trim) * speed;
    const elevation = interpolate(BLISTER.trim, BLISTER.elevation, trim) * DEGREE;
    // Off each rail, sideways over the water (across the path, outward), and up at the blister's elevation.
    const hx = station.px / speed;
    const hz = station.pz / speed;
    const flat = Math.hypot(hx, hz) || 1;
    for (const rail of [-1, 1]) {
      // The rail's outward direction (its side of the board, level), less its share along the path.
      let cx = rail * axisX[0];
      let cz = rail * axisX[2];
      const on = (cx * hx + cz * hz) / (flat * flat);
      cx -= on * hx;
      cz -= on * hz;
      const level = Math.hypot(cx, cz);
      if (!(level > 1e-6)) continue;
      cx /= level;
      cz /= level;
      const at = front * lanes + (rail > 0 ? lanes - 1 : 0);
      const edge = rail * station.half;
      const wx = point[at * 3] + axisX[0] * (edge - across[at]);
      const wz = point[at * 3 + 2] + axisX[2] * (edge - across[at]);
      const surface = point[at * 3 + 1] + depth[at];
      add(sums[rail > 0 ? 1 : 0], hull, at, flux / 2, wx, surface + LIFT_OFF, wz, station.z,
        water[at * 3] + cx * sideways, water[at * 3 + 1] + sideways * Math.tan(elevation), water[at * 3 + 2] + cz * sideways);
    }
  }
  // With the hull's push known, all the thrown water together never carries more than it.
  let spare = 1;
  if (hull.broad) {
    let kx = 0; let ky = 0; let kz = 0;
    for (const sum of everySum) { kx += sum.vx - sum.wx; ky += sum.vy - sum.wy; kz += sum.vz - sum.wz; }
    const carried = Math.hypot(kx, ky, kz);
    spare = Math.min(1, Math.hypot(hull.broad.x, hull.broad.y, hull.broad.z) / Math.max(1e-6, carried));
  }
  let count = 0;
  const horizontal = Math.hypot(axisZ[0], axisZ[2]) || 1;
  for (const sum of everySum) {
    if (!(sum.flux > 0) || count >= out.length) continue;
    const sheet = out[count];
    count += 1;
    const span = Math.max(stationLength, sum.last - sum.first);
    sheet.alongX = axisZ[0] / horizontal;
    sheet.alongZ = axisZ[2] / horizontal;
    // From its aftmost exit to its foremost (spray-sheet: not centred on its water's mean, which a heavy tail and a
    // light nose put past the tail), about a station either side of a lone one.
    const mean = sum.along / sum.flux;
    const back = span > stationLength ? mean - sum.first : stationLength * 0.5;
    sheet.x = sum.x / sum.flux - axisZ[0] * back;
    sheet.y = sum.y / sum.flux;
    sheet.z = sum.z / sum.flux - axisZ[2] * back;
    sheet.length = span;
    sheet.vx = sum.vx / sum.flux;
    sheet.vy = sum.vy / sum.flux;
    sheet.vz = sum.vz / sum.flux;
    sheet.flux = sum.flux * spare;
    sheet.spread = SHEET_SPREAD * Math.hypot(sheet.vx, sheet.vy, sheet.vz);
    sheet.fall = sum.fall / sum.flux;
    sheet.mist = sum.mist / sum.flux;
    sheet.boardX = sum.bx / sum.flux;
    sheet.boardY = sum.by / sum.flux;
    sheet.boardZ = sum.bz / sum.flux;
    sheet.side = sum === sums[0] ? -1 : sum === sums[1] ? 1 : (sheet.vx - sheet.boardX) * axisX[0] + (sheet.vy - sheet.boardY) * axisX[1] + (sheet.vz - sheet.boardZ) * axisX[2] >= 0 ? 1 : -1;
    // Its launch along the root (spray-rework): the water-weighted straight-line fit against the place along it, at
    // its two ends (the tail's stations, sweeping wider with the yaw, throw faster than the mean); a lone station's is
    // the mean.
    const spreadAlong = sum.aa / sum.flux - mean * mean;
    const fit = span > stationLength && spreadAlong > 1e-6;
    const slope = (moment: number, average: number) => (fit ? (moment / sum.flux - mean * average) / spreadAlong : 0);
    const sx = slope(sum.avx, sheet.vx);
    const sy = slope(sum.avy, sheet.vy);
    const sz = slope(sum.avz, sheet.vz);
    const aft = sum.first - mean;
    const fore = sum.last - mean;
    sheet.aftVX = sheet.vx + sx * aft; sheet.aftVY = sheet.vy + sy * aft; sheet.aftVZ = sheet.vz + sz * aft;
    sheet.foreVX = sheet.vx + sx * fore; sheet.foreVY = sheet.vy + sy * fore; sheet.foreVZ = sheet.vz + sz * fore;
    sheet.fluxMean = fit ? Math.min(1, Math.max(0, (mean - sum.first) / (sum.last - sum.first))) : 0.5;
    const part = rails.indexOf(sum);
    if (part >= 0) layRoot(sheet, hull, part, mean, spare * slow[part], sum);
    else { sheet.rise = 0; sheet.waterX = 0; sheet.waterY = 0; sheet.waterZ = 0; sheet.foot = 0; }
    // The sheet itself (spray-sheet): how thick it leaves the hull, and when it sheds its first drops and tears.
    const rx = sheet.vx - sheet.boardX;
    const ry = sheet.vy - sheet.boardY;
    const rz = sheet.vz - sheet.boardZ;
    const onRoot = rx * sheet.alongX + rz * sheet.alongZ;
    const across = Math.sqrt(Math.max(0, rx * rx + ry * ry + rz * rz - onRoot * onRoot));
    const airSpeed = Math.hypot(sheet.vx, sheet.vy, sheet.vz - hull.wind);
    const curtain = sprayCurtain(sheet.flux, span, across, airSpeed, Math.hypot(rx, ry, rz), sum.jet > 0 ? sum.run / sum.jet : 0, sum.jet / sum.flux);
    sheet.thickness = curtain.thickness;
    sheet.onset = curtain.onset;
    sheet.breakup = curtain.breakup;
    // For the splash (`splashOf`): 1 for what a pressed bottom throws.
    sheet.fan = sum === rails[0] || sum === rails[1] ? 1 : 0;
    // Where it tears, as if the hull had held its course (the history's `tearOf` places it where the water went).
    placeTear(sheet, sheet.x, sheet.y, sheet.z, sheet.alongX, sheet.alongZ, sheet.length, rx, ry, rz, sheet.vx, sheet.vy, sheet.vz, sheet.breakup);
  }
  return count;
}

/** The sheets for the splash of `?snapSplash=on`: the hull as `BoardBody.spraySheets` left it, with the water's pressure on it, N (`HullSprayState.broad`). Reads only. */
export function splashSheets(hull: HullSprayState, push: { x: number; y: number; z: number }, out: BoardSpraySheet[]): number {
  hull.broad = push;
  const count = hullSpraySheets(hull, out);
  hull.broad = undefined;
  // Without a real push it is today's water to the last drop.
  return out.slice(0, count).some((sheet) => sheet.fan === 1) ? count : hullSpraySheets(hull, out);
}

/** `sheets` packed for a message (`BOARD_SHEET_STRIDE` floats each). */
export function packBoardSheets(sheets: readonly BoardSpraySheet[], out: Float32Array<ArrayBufferLike> = new Float32Array(sheets.length * BOARD_SHEET_STRIDE)): Float32Array<ArrayBufferLike> {
  sheets.forEach((sheet, n) => {
    for (let k = 0; k < BOARD_SHEET_STRIDE; k += 1) out[n * BOARD_SHEET_STRIDE + k] = sheet[SHEET_FIELDS[k]];
  });
  return out;
}

/** Packed sheets back (`packBoardSheets`). */
export function unpackBoardSheets(packed: ArrayLike<number>): BoardSpraySheet[] {
  const sheets: BoardSpraySheet[] = [];
  for (let o = 0; o + BOARD_SHEET_STRIDE <= packed.length; o += BOARD_SHEET_STRIDE) {
    const sheet = createBoardSpraySheet();
    for (let k = 0; k < BOARD_SHEET_STRIDE; k += 1) sheet[SHEET_FIELDS[k]] = packed[o + k];
    sheets.push(sheet);
  }
  return sheets;
}

/**
 * Where a sheet tears (spray-sheet): its root line then (from (x, y, z), `length` m along (alongX, alongZ)) carried
 * `age` s at (carryX, carryY, carryZ) and pulled down by gravity since; and its water's velocity there, from (vx, vy, vz)
 * over the ground at the root.
 */
export function placeTear(
  sheet: BoardSpraySheet, x: number, y: number, z: number, alongX: number, alongZ: number, length: number,
  carryX: number, carryY: number, carryZ: number, vx: number, vy: number, vz: number, age: number,
): void {
  sheet.tearX = x + carryX * age;
  sheet.tearY = y + carryY * age - 0.5 * GRAVITY * age * age;
  sheet.tearZ = z + carryZ * age;
  sheet.tearAlongX = alongX;
  sheet.tearAlongZ = alongZ;
  sheet.tearLength = length;
  sheet.tearVX = vx;
  sheet.tearVY = vy - GRAVITY * age;
  sheet.tearVZ = vz;
}

/** One root line a sheet left from, and its water's velocity over the ground then. */
interface SheetRow {
  time: number;
  x: number; y: number; z: number;
  alongX: number; alongZ: number; length: number;
  vx: number; vy: number; vz: number;
}

/**
 * The root lines a sheet has left from lately (spray-sheet; the advisor: a turning board's curtain is the water it
 * launched from where it was, not the present sheet carried along rigidly): one a step, for `keep` s, by key (a board
 * and a side). `at` reads the row launched `age` s before `now`, between the two nearest.
 */
const ROW_FIELDS = ['x', 'y', 'z', 'alongX', 'alongZ', 'length', 'vx', 'vy', 'vz'] as const;

export class SheetHistory {
  private readonly rows = new Map<string, SheetRow[]>();

  constructor(private readonly keep = CURTAIN_CLOCK.longest + 0.05) {}

  push(key: string, time: number, sheet: BoardSpraySheet): void {
    let list = this.rows.get(key);
    if (!list) {
      list = [];
      this.rows.set(key, list);
    }
    const last = list.at(-1);
    if (last && time <= last.time) list.pop();
    list.push({
      time, x: sheet.x, y: sheet.y, z: sheet.z, alongX: sheet.alongX, alongZ: sheet.alongZ, length: sheet.length,
      vx: sheet.vx, vy: sheet.vy, vz: sheet.vz,
    });
  }

  /** A packed sheet's row (`packBoardSheets`, at `o`). */
  pushPacked(key: string, time: number, packed: ArrayLike<number>, o: number): void {
    const sheet = this.scratch;
    for (const name of ROW_FIELDS) sheet[name] = packed[o + SHEET_AT[name]];
    this.push(key, time, sheet);
  }

  private readonly scratch = createBoardSpraySheet();

  /** Forget rows older than `keep`, and boards' sides that threw nothing for `missing` s. */
  prune(now: number, missing: number): void {
    for (const [key, list] of this.rows) {
      if (!list.length || now - list[list.length - 1].time > missing) {
        this.rows.delete(key);
        continue;
      }
      while (list.length > 2 && now - list[1].time > this.keep) list.shift();
    }
  }

  /** How far back the rows of `key` go, s. */
  span(key: string, now: number): number {
    const list = this.rows.get(key);
    return list?.length ? now - list[0].time : 0;
  }

  /** The row launched `age` s before `now` (interpolated; the oldest one past the history), into `out`; false with none. */
  at(key: string, now: number, age: number, out: SheetRow): boolean {
    const list = this.rows.get(key);
    if (!list?.length) return false;
    const time = now - age;
    let b = list.length - 1;
    while (b > 0 && list[b - 1].time >= time) b -= 1;
    const later = list[b];
    const earlier = list[Math.max(0, b - 1)];
    const f = later.time > earlier.time ? Math.min(1, Math.max(0, (time - earlier.time) / (later.time - earlier.time))) : 1;
    out.x = earlier.x + (later.x - earlier.x) * f;
    out.y = earlier.y + (later.y - earlier.y) * f;
    out.z = earlier.z + (later.z - earlier.z) * f;
    out.alongX = earlier.alongX + (later.alongX - earlier.alongX) * f;
    out.alongZ = earlier.alongZ + (later.alongZ - earlier.alongZ) * f;
    out.length = earlier.length + (later.length - earlier.length) * f;
    out.vx = earlier.vx + (later.vx - earlier.vx) * f;
    out.vy = earlier.vy + (later.vy - earlier.vy) * f;
    out.vz = earlier.vz + (later.vz - earlier.vz) * f;
    out.time = time;
    return true;
  }

  /** Each sheet's tear placed where its water went (`placeTear` with the row it left from), `breakup` s ago. */
  tearOf(key: string, now: number, sheet: BoardSpraySheet): void {
    if (!(sheet.breakup > 0) || !this.at(key, now, sheet.breakup, this.row)) return;
    const age = Math.min(sheet.breakup, now - this.row.time);
    const row = this.row;
    placeTear(sheet, row.x, row.y, row.z, row.alongX, row.alongZ, row.length, row.vx, row.vy, row.vz, row.vx, row.vy, row.vz, age);
  }

  private readonly row: SheetRow = { time: 0, x: 0, y: 0, z: 0, alongX: 0, alongZ: 0, length: 0, vx: 0, vy: 0, vz: 0 };
}

export function createSheetRow(): SheetRow {
  return { time: 0, x: 0, y: 0, z: 0, alongX: 0, alongZ: 0, length: 0, vx: 0, vy: 0, vz: 0 };
}
