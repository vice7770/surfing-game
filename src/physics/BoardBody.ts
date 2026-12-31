import { Quaternion, Vector3 } from 'three';
import type { AttachedRider } from './AttachedRider';
import type { BoardContactBody } from './DetachedSurfer';
import { RAIL_BAND, buildBoardShape, type BoardShape } from './boardShape';
import { THRUSTER, createFinForce, finForce, type FinSpec } from './finForces';
import { hollowWetShare, railDepth, transomDry } from './deckHollow';
import { RAIL_SUCTION, STEEP_PLATE, WATER, WET_RAMP, columnShare, createPatchForce, patchForce, planingScales, railWetShare, submergedShare, wettedShare, type PatchForce, type WorldPatch } from './hullForces';
import { bankLedger } from './bankLedger';
import { WOBBLE } from './wobbleKnobs';
import { solveLinear } from './legSpring';
import { createWaterSample, type SurfWater, type WaterSample } from './SurfWater';
import type { BoardSpraySheet } from '../wave/SprayCloud';
import { createHullSprayBuffers, hullSpraySheets, type HullSprayBuffers } from './boardSpray';

interface Vec { x: number; y: number; z: number }

/** A rigid mass carried by the board at a board-frame point: a stand-in for the rider's weight until P4d. */
export interface BoardPayload {
  mass: number;
  point: Vec;
}

/** Work done on the board since it was placed, J. With the kinetic energy it closes the energy ledger. */
export interface BoardWork {
  gravity: number;
  buoyancy: number;
  pressure: number;
  /** Exchanged with the water the board sets moving along its normals. */
  addedMass: number;
  radiation: number;
  friction: number;
  bed: number;
  /** Done by the rider's contact on the board. */
  rider: number;
  /** Done by the water on the fins and on the rails' side faces. */
  fins: number;
  rails: number;
  /** Done by a roller's froth on the hull (the Canyon roller lens, S3): a stand-in for its turbulence; 0 elsewhere. */
  froth: number;
  /** Done by the buried rail band's suction (`hull: 'rail'`, step 3.2u); 0 on a flat-bottomed board. */
  suction: number;
}

/**
 * The froth drag in a roller lens's footprint (the Canyon roller lens, S3; the owner's decision of 2026-10-07,
 * provisional), N·s/m³: per square metre of wetted hull, per unit of the lens's development, per m/s by which the board
 * outruns the lens's water. Sized so a board in a developed roller rides at no more than about 1.2 c (measured 1.10 c).
 */
const FROTH_DRAG = 500;

/**
 * The froth's stress on a patch of hull in a roller lens's footprint where the lens reaches (bottom-stop, 2026-10-29),
 * Pa, along the roller's own direction: FROTH_DRAG·g on the speed `ahead` (m/s) by which the patch outruns the roller's
 * water, on the share of the patch's depth under the surface, `immersion` (m), that the lens's thickness covers, and
 * never more than the roller's grip on the face there (`WaterSample.lensGrip`). Needs the sample's lens fields.
 */
export function frothStress(sample: WaterSample, ahead: number, immersion: number): number {
  const inLens = sample.lensThickness === undefined || !(immersion > sample.lensThickness) ? 1 : sample.lensThickness / immersion;
  return Math.min(FROTH_DRAG * sample.lensScale! * ahead * inLens, sample.lensGrip!);
}

export interface BoardBodyOptions {
  shape?: BoardShape;
  payloads?: BoardPayload[];
  /** Substeps per `step` (4 at 1/60 s). */
  substeps?: number;
  /** The fin set; the reference thruster by default, none with []. */
  fins?: readonly FinSpec[];
  /**
   * Under water (duck-two-body, 2026-10-31): `'plate'` (the default) meets the water as a submerged plate once its deck
   * is under, with a plate's cross-flow drag, added mass and roll inertia (`SUBMERGED`); `'old'` as before, the planing
   * hull's one-sided law at any depth (`?duckBody=old`).
   */
  submerged?: 'plate' | 'old';
  /**
   * The hollow over a banked planing deck (deck-hollow, 2026-11-10; `HOLLOW`'s note), opt-in: 'on' keeps the deck, and
   * an upright rider's parts over it, dry below the surface line while the hollow behind the low rail's entry is open
   * (the `?deckHollow=on` dev switch, to ride). By default as before: wet wherever the sampled surface is above them.
   * `'dry'` (3.8j, `?deckHollow=dry`): `'on'` plus the tail's air path (`TRANSOM`): while the tail's bottom edge is under
   * at V/√(g·d_T) ≥ 2.5, a station whose rails are both under is vented too, so the slow, nose-high, nearly level board
   * keeps its standing legs dry while it planes.
   */
  deckHollow?: 'on' | 'dry';
  /**
   * The hull's cross-section (step 3.2u, `?hull=rail`), opt-in: `'rail'` gives the board a real rail band with its own
   * normals and the band's suction (`BoardShape`'s `RAIL_BAND`, `hullForces`' `RAIL_SUCTION`), in place of the single
   * flat-bottom normal every patch has carried until now. By default as before: a flat sheet with a knife edge.
   */
  hull?: 'rail';
  /**
   * Where the hydrostatic support points (step 3.3d, `?buoyFrame=hull`), opt-in: `'hull'` resolves it along the **hull**
   * normal where the deck is dry and the patch planes, blending back to the water-surface normal as it floats or
   * submerges (`hullForces`' `HULL_BUOYANCY`, the wave-shape advisor's item 2, logged in
   * `docs/research/water-physics/consult-log.md`). By default as before: along the water-surface normal everywhere.
   */
  buoyFrame?: 'hull';
  /**
   * The band's suction, separately from its geometry, so the round can tell the section's own effect from the grip's
   * (the advisor's ruling was to build both, and its own prediction was that the section alone measures the same):
   * `'off'` builds the section and makes no suction. Ignored without `hull: 'rail'`.
   */
  railSuction?: 'off';
  /**
   * The rail side-face foils, which `hull: 'rail'` drops because the band's own facets carry that surface and keeping
   * both counts the rail twice (step 3.2u). `'on'` keeps them **alongside** the band — a diagnostic, and one of the two
   * flags Part 19 §5 named to settle why the section makes the rider lean at all, since the dropped side faces are one
   * of the three unseparated causes. Deliberately double-counts the rail, so it is for probes only and reaches no
   * switch; ignored without `hull: 'rail'`, where the side faces are on already.
   */
  railFaces?: 'on';
  /**
   * **The rolled bottom's spray root, sized by roll** (step 3.8m, `?railWet=on`), opt-in: while a rider stands on the
   * board (`AttachedRider.attached && upright`), each station's rolled bottom wets up toward its low edge as a wedge's
   * spray root does (`liftWetting`, `hullForces`' `RAIL_WET`), on a planing station only (`F_d²/(1 + F_d²)`). The slab's
   * volume and the low rail are untouched. By default as before: a rolled bottom wets only where it lies under the surface.
   */
  railWet?: 'on';
  /**
   * **The bottom at a steep angle to the flow carries what towed plates carry** (`hullForces`' `STEEP_PLATE`, `?wallGlide=on`), opt-in: while a rider stands on the board, its push gains the plate's cross-flow and, under a dry
   * deck, the standing pressure of the water beside a tail that runs deep, both square to the bottom. By default as before. For the bench, words joined by `-`: `cross` the plate's law, `column` the standing pressure, `square` the
   * slab's own support square to the bottom (`on` is these three), and `root`, not in `on`: the push gathered behind the spray root as Shuford's (`STEEP_PLATE` says why it stays out).
   */
  wallGlide?: string;
}

/**
 * A rail's side face resists the board sliding sideways into the water with
 * this pressure coefficient (a bluff face, p = ½ρ C |v| max(0, v·n)); a modelling
 * choice. It wets over its own height.
 */
const RAIL_PRESSURE = 1;

/**
 * When a buried rail ventilates and lets go (step 3.2u; the water-physics advisor's latch of 2026-11-14, from Breslin &
 * Skalak 1959 and Aguiar Ferreira et al. 2026). The owner's bar for the shaped rail was that **the turn should end when
 * the rail ventilates — a spin-out — rather than when the force law runs out of surface**, so this is the part of the
 * round that is for the feel rather than for the force.
 *
 * - `arcMin`/`arcFull`: the band's **wetted leeward arc** — how far past separation the flow has turned on this rail —
 *   below which it sheds instead of wrapping, so there is no suction. A hard 30° tucked edge never reaches it, which is
 *   why the tail third of this section makes no suction and the round forward rail does [I, the advisor].
 * - `inception`: the leeward turn past which ventilation can start at all, read as a strut's incidence. Breslin
 *   measured spontaneous inception over 22–26° for the rounded NACA 4412 and 15–18° for the sharp-edged arc; Aguiar
 *   Ferreira et al. agree, 15° at Fr 0.5 rising past 25° by Fr 1.0–1.5 [M]. Ours is the round one. Mapping a rail
 *   band's wrap onto a strut's chord incidence is [I].
 * - It is the **enabling** condition, not the trigger: our leeward arc is past inception from the first frame, so an
 *   angle-only latch would ventilate permanently. What triggers it is the loading passing Breslin's own measured line
 *   (`RAIL_SUCTION.cap`, 2.5 ρ g h): **the rail lets go when it comes shallow or the cross-flow spikes, and the rider
 *   gets it back by unloading**, which is the owner's bar from a measured line rather than from a feel.
 * - `lag`: one convective time, so the cavity takes about 3.5 of them to establish (Aguiar Ferreira et al. measure
 *   3.5 c/u for the nose type, which is 0.47–0.65 s at our wetted lengths and speeds) [M]. Not a hard switch: the
 *   suction's roll moment increases the roll, and switched instantly against the board's small roll inertia it rings at
 *   four substeps. Re-wetting with the same lag is [I] — no source for an asymmetry.
 */
const RAIL_LATCH = { arcMin: (15 * Math.PI) / 180, arcFull: (20 * Math.PI) / 180, inception: (24 * Math.PI) / 180, lag: 0.15 } as const;

/** A fin or a rail face in the board frame, relative to the centre of mass. */
interface Foil {
  kind: 'fin' | 'rail';
  local: Vec;
  normal: Vec;
  fin?: FinSpec;
  area: number;
  height: number;
}

/**
 * Added mass of a flat section wetted over beam b, ρπb²/8 per unit length (the
 * planing strip-theory value, Zarnick 1978), spread over the section: ρπb/8 per
 * unit of area projected on the local water surface, against motion into it. The rate of change of added mass (the slam
 * term) is left to the planing pressure, and the water's own acceleration is
 * left to the hydrostatic slope force. Added mass gained as a patch wets meets it
 * inelastically, sharing its normal momentum (von Kármán's water-entry model).
 */
const ADDED_MASS_PER_AREA = Math.PI / 8;
/**
 * A submerged plate's added mass per unit length (duck-two-body; Newman 1977, *Marine Hydrodynamics*, §4.13, a flat
 * plate of half-width a): ρπa² for motion normal to it, water on both faces, twice the planing strip's one-sided ρπb²/8
 * (`ADDED_MASS_PER_AREA`, a = b/2). Going under, each station gains the other side's ρπb²/8 along the board's normal at
 * its centre, by its share under. Its roll is left to the strip's spread: spread evenly across the beam, the one-sided
 * added mass gives ρπb⁴/96 a metre about the long axis, already more than the deep plate's own ρπa⁴/8 = ρπb⁴/128 (and
 * 2.7 times the one-sided plate's), so nothing is added.
 */
const PLATE_ADDED_MASS = Math.PI / 8;
/**
 * A body moving under the surface radiates waves with an amplitude falling as e^(−kd) with its depth d, their energy as
 * e^(−2kd), k = ω²/g for its motion's frequency ω (Newman 1977, *Marine Hydrodynamics*, §6.17). For a board heaving and
 * rolling over a second and a half or so, k is about 1.8 /m: a third left at 30 cm, a sixth at half a metre. The free
 * board's (as the plate): with the rigid rider on it the hull law stands as calibrated.
 */
const RADIATED_WAVENUMBER = (2 * Math.PI / 1.5) ** 2 / 9.81;
/**
 * The water's own acceleration on the added mass (ruling 3, the water-physics advisor's advisor-ruling-3.md §2; the Wave
 * Pool's straight Barrel only, `WaterSample.wallWater`). In a fluid that accelerates, a body also feels that acceleration
 * acting on its added mass, not only on the mass it displaces (Maxey & Riley 1983; Auton, Hunt & Prud'homme 1988): the
 * hull law left the water's acceleration to the hydrostatic slope force, which covers only the displaced mass, and a flat
 * board's added mass (100–180 kg) dominates its own 2.54 kg. So each wetted patch in the case's wall water takes its added
 * mass times the water's acceleration along the surface's normal ν, m_a (Du/Dt·ν) ν, and a submerged plate's stations the
 * same on their other side along the board's normal. Du/Dt is the change of the water sampled along the patch's path,
 * smoothed over `smoothing` s (about three 1/60 s steps: the sea and the case change at steps) and capped at `cap` m/s²
 * (5 g, just above the 4.7 g computed in overturning faces, Peregrine, Cokelet & McIver 1980). Provisional. Only in the
 * wall water: anywhere else it would change the hull law riders are tuned on, the owner's call (not made).
 *
 * Two rules for Du/Dt (`WaterSample.wallFollow`, step 2 of the surfer track, docs/research/board-in-water/b-wall):
 * - along the patch's path (the first rule, `?tubeInertia=path`, and without `?wallBody=stream`): the flow sampled where
 *   the patch is now against the flow where it was a substep before, (u(x, t) − u(x − v h, t − h)) / h = ∂u/∂t + (v·∇)u.
 *   A fast board crossing a step in the flow reads the step as an acceleration of the water;
 * - following the water (`wallFollow`, the default with `?wallBody=stream`): the flow where the patch's last water has
 *   moved to, x_last + u_last h, against u_last, (u(x_last + u_last h, t) − u(x_last, t − h)) / h = ∂u/∂t + (u·∇)u, the
 *   water's own material acceleration (one more flow sample a wall patch a substep). The board's speed is not in it.
 *
 * A water that knows its own Du/Dt says so (`WaterSample.flowAccel`, C2's ruling 28, decision 8): C2's library zone
 * reads it from the Basilisk case's own frames (step 4). Then neither rule differences anything: the sample's
 * acceleration is taken as it comes, smoothed and capped the same way, and it is the water that pushes the added mass,
 * wherever the library's water is (its own wall is the case's wall). Without the field, the two rules above.
 */
const WATER_INERTIA = { smoothing: 3 / 60, cap: 5 * 9.81 } as const;
/** A submerged plate lies under a plain surface: one whose normal is within 45° of straight up. */
const PLATE_SURFACE_NORMAL = Math.SQRT1_2;
/**
 * Wave radiation damping of motion into the surface at each wetted patch, as a share of the
 * critical heave damping of a floating strip with that added mass: a modelling
 * choice so a floating board settles in a cycle or two rather than ringing.
 * Per unit area it is ρ · 2ζ√(gπb/8).
 */
const RADIATION_DAMPING = 0.5;

/** Rounds in which a loose board's own twist finds the middle of its substep: at 44 rad/s the last one moves it by less than a millionth. */
const TWIST_ROUNDS = 6;
/**
 * A loose board that turns faster than this, rad/s, takes that rule (`BoardBody.ownTwist`). A slower one keeps the older, which adds less than a third to the spin's energy in a second there
 * (200 directions, in the air): so the slow falls, and the swims and climbs that follow them, move bit for bit as they were tuned.
 */
const FAST_SPIN = 10;
/**
 * Water entry is impulsive: a face must take several substeps to wet, or a
 * rail-first landing is resolved while the board is still rolled. A substep is
 * halved, up to this many times, while any face approaching the water would
 * cross more than `ENTRY_CROSSING` of the wetting ramp within it.
 */
const MAX_REFINEMENT = 4;
const ENTRY_CROSSING = WET_RAMP / 4;

/**
 * Substeps per step while a rider stands. The standing rider is kept upright by
 * a drive from the board's spin in the previous substep. At 1/240 s that lag
 * pumps the board's roll in a hard carve. At 1/960 s a 13–16 Hz roll jitter
 * remained (P4e's Mode A): in a carve it bounced the pressure onto the feet's
 * edge, where the light board rolled onto its rail in a tenth of a second and
 * threw the rider after about 2.8 s at full lean. At 1/1920 s the jitter is gone.
 */
const STANDING_SUBSTEPS = 32;

/** Seabed contact: Coulomb friction of foam on sand, share of penetration removed per substep, allowed overlap (m), passes. */
const BED_FRICTION = 0.6;
const BED_BIAS = 0.2;
const BED_SLOP = 0.002;
const BED_ITERATIONS = 4;
/** Wet reef grips harder than sand (the Teahupo'o Reef, Part C; provisional, docs/research/teahupoo-reef-sources.md). */
export const REEF_FRICTION = { board: 0.8, body: 0.8 } as const;
/** A strike on reef: the approach speed along the bed's normal that counts, m/s (Part C; provisional). */
export const REEF_STRIKE_SPEED = 1;

/** 3 × 3 row-major product R A Rᵀ, using `t` as scratch. */
function rotateTensor(r: number[], a: number[], out: number[], t: number[]): void {
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) t[i * 3 + j] = r[i * 3] * a[j] + r[i * 3 + 1] * a[3 + j] + r[i * 3 + 2] * a[6 + j];
  }
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) out[i * 3 + j] = t[i * 3] * r[j * 3] + t[i * 3 + 1] * r[j * 3 + 1] + t[i * 3 + 2] * r[j * 3 + 2];
  }
}

/** The water at one of the board's places: what the board reads of it (`SurfWater.feltAt`), or all of it from a water that has only that. */
const feel = (water: SurfWater, x: number, y: number, z: number, out: WaterSample, reach?: number): WaterSample =>
  (water.feltAt ? water.feltAt(x, y, z, out, reach) : water.sampleAt(x, y, z, out));

/** Adds `m` times the 6-vector `a` times itself to the 6 × 6 system: a push along one direction, for as much inertia or damping. */
function addSquare(system: Float64Array, m: number, a: ArrayLike<number>): void {
  const a0 = a[0], a1 = a[1], a2 = a[2], a3 = a[3], a4 = a[4], a5 = a[5];
  for (let i = 0, o = 0; i < 6; i += 1, o += 6) {
    const f = m * a[i];
    system[o] += f * a0;
    system[o + 1] += f * a1;
    system[o + 2] += f * a2;
    system[o + 3] += f * a3;
    system[o + 4] += f * a4;
    system[o + 5] += f * a5;
  }
}

function invert3(m: number[]): number[] {
  const [a, b, c, d, e, f, g, h, i] = m;
  const A = e * i - f * h;
  const B = -(d * i - f * g);
  const C = d * h - e * g;
  const det = a * A + b * B + c * C;
  return [A / det, -(b * i - c * h) / det, (b * f - c * e) / det, B / det, (a * i - c * g) / det, -(a * f - c * d) / det, C / det, -(a * h - b * g) / det, (a * e - b * d) / det];
}

/**
 * Solve the 6 × 6 system A x = b in place by Gaussian elimination with partial
 * pivoting; x overwrites b and A is destroyed. The board alone is symmetric; a
 * standing rider, carried at the feet but pushing along its own line, is not.
 */
function solve6(a: Float64Array, b: Float64Array): void {
  for (let col = 0; col < 6; col += 1) {
    let pivot = col;
    for (let row = col + 1; row < 6; row += 1) if (Math.abs(a[row * 6 + col]) > Math.abs(a[pivot * 6 + col])) pivot = row;
    if (pivot !== col) {
      for (let k = 0; k < 6; k += 1) {
        const t = a[col * 6 + k];
        a[col * 6 + k] = a[pivot * 6 + k];
        a[pivot * 6 + k] = t;
      }
      const t = b[col];
      b[col] = b[pivot];
      b[pivot] = t;
    }
    const diagonal = a[col * 6 + col];
    for (let row = col + 1; row < 6; row += 1) {
      const factor = a[row * 6 + col] / diagonal;
      if (factor === 0) continue;
      for (let k = col; k < 6; k += 1) a[row * 6 + k] -= factor * a[col * 6 + k];
      b[row] -= factor * b[col];
    }
  }
  for (let row = 5; row >= 0; row -= 1) {
    let value = b[row];
    for (let k = row + 1; k < 6; k += 1) value -= a[row * 6 + k] * b[k];
    b[row] = value / a[row * 6 + row];
  }
}

/**
 * The shortboard as one rigid body on sampled water (board plan B1, wave plan
 * P4c). Its mass and inertia come from the reference hull, plus any payloads.
 * Each substep samples the water at every bottom patch and applies buoyancy,
 * planing pressure (concentrated behind each strip's spray root) and skin
 * friction there (`hullForces`), gravity at the centre of mass, and seabed
 * contact at each patch's bottom and deck points.
 *
 * - **Water inertia:** added mass, water entry and radiation damping against
 *   each wetted patch's motion into the local surface (see the constants), so
 *   the light board moves with the water it sets moving and settles instead of
 *   ringing. Planing and sliding along a face move no point into the surface, so
 *   their lift stays with the pressure.
 * - **Integration:** semi-implicit Euler, with the planing pressure linearly
 *   implicit along each patch normal and the water's inertia implicit, so a
 *   light board meeting water fast (a drop, a riderless board in whitewater)
 *   stops without bouncing off its own pressure. Substeps halve while a face
 *   enters the water.
 * - **Reactions:** each patch's hydrodynamic impulse over the step is handed to
 *   the water once, after the step, at the patch's mean position.
 * - **Contact seam:** it is the `BoardContactBody` the detached surfer strikes
 *   and grabs. The contact box is centred on the board's own centre of mass, and
 *   moves of `position` made between steps are carried into the body.
 * - **The seabed** pushes along its own normal, with sand's or wet reef's friction (the Teahupo'o Reef, Part C).
 * - **Not modelled yet:** fins and rail grip (P4e).
 */
export class BoardBody implements BoardContactBody {
  readonly shape: BoardShape;
  /** Board and payloads, kg. */
  readonly mass: number;
  readonly inverseMass: number;
  readonly halfExtents: Vector3;
  /** The board's own centre of mass: the contact box centre. */
  readonly position = new Vector3();
  readonly orientation = new Quaternion();
  /** Centre of mass of the board and payloads, and its velocity. */
  readonly centerOfMass = new Vector3();
  readonly velocity = new Vector3();
  /** World frame, rad/s. */
  readonly angularVelocity = new Vector3();
  readonly work: BoardWork = { gravity: 0, buoyancy: 0, pressure: 0, addedMass: 0, radiation: 0, friction: 0, bed: 0, rider: 0, fins: 0, rails: 0, froth: 0, suction: 0 };
  /** The rider standing or lying on the board, coupled through its contacts. */
  rider?: AttachedRider;
  /** Mean forces over the latest step, N. */
  readonly forces = {
    buoyancy: new Vector3(), pressure: new Vector3(), addedMass: new Vector3(), radiation: new Vector3(), friction: new Vector3(), bed: new Vector3(),
    fins: new Vector3(), rails: new Vector3(), froth: new Vector3(), suction: new Vector3(),
  };
  /**
   * The yaw ledger (step 3.2q, a measurement tool and not part of the sim): who twisted the board about the world's up
   * over the latest step. Each entry is a mean torque, N·m, positive turning the nose toward the board's left; `total`
   * is the board's own I·Δω about that axis, and `rider` the residual — everything the rider's coupling carries,
   * its own yaw inertia resisting the turn as well as what its feet push. Only filled while `yawLedger` is on, so the
   * default game pays one branch per substep and nothing else.
   */
  static yawLedger = false;
  /**
   * **Step 3.6c (`docs/research/stability/wobble/README.md` M1), a measurement switch and not part of the sim: the yaw
   * ledger booked as the roll ledger is.** Off (the default) the yaw ledger is exactly as it was, `waterTy` and all, so
   * every earlier probe reads what it read. On (only while `yawLedger` is on too), `waterTy` is not booked wholesale
   * (the settle loop's `radiated` and `inertia` already carry its explicit half: the roll ledger's note below), ruling
   * 3's wall push and `plateWall` are booked at their own sites as the roll ledger books them, `suction` is in the
   * residual, and the part left out is booked in `duplicate`, so the shipped residual is `rider − duplicate + suction`.
   * Read only inside the ledger's branches: the solve, the state and every force are the same either way.
   */
  static yawLedgerClosed = false;
  readonly yaw = {
    buoyancy: 0, pressure: 0, addedMass: 0, radiation: 0, friction: 0, bed: 0, fins: 0, rails: 0, froth: 0, suction: 0, gyro: 0, rider: 0, total: 0,
    duplicate: 0,
  };
  /**
   * **The roll ledger (step 3.3h, a measurement tool and not part of the sim): who ROLLS the board, per source, in
   * N·m.** The yaw ledger's exact twin, one axis over. Step 3.3g measured the deck at **63.7–91.4° of roll at the
   * fall in 12 of 12 full-stick runs** against a largest commandable lean of 40.8–50.0°, and said plainly that it had
   * measured the in-plane *force* and not the roll *moment*, which are not the same thing. This is that instrument.
   *
   * **The datum, stated, because every angle on this track must carry one.** Each entry is a mean torque over the
   * latest step, N·m, about **the board's own long axis** — the board frame's +z, the axis a surfboard rolls about —
   * taken as the world vector `(rotation[2], rotation[5], rotation[8])` at the substep that books it, which is the
   * same axis and the same expression `bandLedger.rollMoment` has used since step 3.2u. **Positive is the right-hand
   * sense about board +z, which lifts the board's +x rail** (and so pushes the board over onto its −x rail). The
   * axis is the *instantaneous* one: torque balance holds instantly, so projecting every source and the board's own
   * angular impulse on the same axis is exact, and at the fastest roll this track has measured (354 °/s) the axis
   * itself moves 0.37° across a 1/960 s substep.
   *
   * `total` is the board's own `I·Δω` projected on that axis — the angular impulse it actually took, divided by the
   * step — and `rider` is the residual, `total` less every water entry and the gyroscopic term: **everything the
   * rider's coupling carries**, the feet's push on the deck and the pair's own inertia resisting the roll together,
   * exactly as the yaw ledger's `rider` is defined. It is a residual and is reported as one, never as a measured
   * contact torque.
   *
   * Only filled while `rollLedger` is on, so the default game pays one branch per substep and nothing else.
   */
  static rollLedger = false;
  readonly roll = {
    buoyancy: 0, pressure: 0, addedMass: 0, radiation: 0, friction: 0, bed: 0, fins: 0, rails: 0, froth: 0, suction: 0, gyro: 0, rider: 0, total: 0,
  };
  /**
   * **The pitch ledger (step 3.8l, a measurement tool and not part of the sim): who PITCHES the board, per source, in
   * N·m, and where along the board each load acts.** The roll ledger's sibling one axis over
   * (`docs/research/stability/pitch-ledger/README.md`).
   *
   * **The datum.** Each moment is a mean over the latest step, N·m, about **the board's own lateral axis through its
   * centre of mass**, taken as the world vector `−(rotation[0], rotation[3], rotation[6])` (board −x) at the substep that
   * books it. **Positive lifts the nose** (board +z toward board +y): the axis is `forward × up`. As the roll ledger's,
   * the axis is the instantaneous one, so projecting every source and the board's own angular impulse on it is exact.
   *
   * - The water's entries (`buoyancy` … `gyro`) are booked at the same sites and with the same split as the roll
   *   ledger's: the explicit totals at assembly, the implicit pressure, radiation and added mass in the settle loop,
   *   the foils' implicit halves in `settleFoils`, ruling 3's wall push and `plateWall` at their own sites, the bed
   *   outside the solve. `total` is the board's own `I·Δω` on the axis.
   * - `rider` is the residual, `total` less every water entry and the gyroscopic term, exactly as the roll ledger's.
   * - `feet` is **measured, not a residual**: `−arm × J` of the rider's own contact impulse `J` (`AttachedRider.finish`),
   *   the push along the line of force through the body's centre of mass, which meets the deck at the feet's centre of
   *   pressure. `hip` is the pitch hip's couple on the board (`StandingBody.hip`). `couples = rider − feet − hip` is what
   *   is left: the swing's, the twist's, the hand's and the yaw coupling's moments about this axis, and the solve-apart
   *   substeps' difference. It is the board-alone view's closure.
   *
   * `centres` are means over the step, each weighted by its own load: along the board **from the tail**, m (the board
   * frame's z + length / 2), the pressure's and the buoyancy's normal loads along the board's up (N), the feet's normal
   * load and shear (N, the board's up and forward), the wetted bottom area (m²), the strip wetted length
   * (`wettedLength`, m) and the wetted span's ends, the pressure-weighted local attack of the wetted bottom (deg: each
   * patch's own flow angle into its own face, `asin(v_rel·n/|v_rel|)`), and the rider's centre of mass and stance point.
   *
   * Only filled while `pitchLedger` is on, so the default game pays a flag check at each booking site (one per patch in
   * the hull loop) and nothing else; read by nothing in the game (`pitchLedger.test.ts`).
   */
  static pitchLedger = false;
  readonly pitch = {
    buoyancy: 0, pressure: 0, addedMass: 0, radiation: 0, friction: 0, bed: 0, fins: 0, rails: 0, froth: 0, suction: 0, gyro: 0, rider: 0, total: 0,
    feet: 0, hip: 0, couples: 0,
  };
  readonly pitchCentres = {
    /** The pressure's normal load along the board's up (N, explicit + implicit) and its centre from the tail (m). */
    lift: 0, liftAt: 0,
    /** The buoyancy's load along the board's up (N) and its centre (m). */
    buoy: 0, buoyAt: 0,
    /** The feet's normal load (N), its centre of pressure (m), their shear along the board's forward (N). */
    feet: 0, feetAt: 0, shear: 0,
    /** The rider's centre of mass and stance point along the board (m), the step's mean while standing. */
    body: 0, base: 0, standing: 0,
    /**
     * The body's weight line along the effective gravity (g less the body's acceleration, `−(J/h + water)/m`), from the
     * centre of mass down to the deck, where it meets it (m from the tail, load-weighted as `feetAt`); `body` is the
     * same centre of mass along the deck's normal (the advisor's two datums, README §2).
     */
    line: 0,
    /** Wetted bottom area (m²), the strip wetted length (m) and the wetted span's aft and fore ends (m). */
    wetArea: 0, wetLength: 0, wetAft: 0, wetFore: 0,
    /** The pressure-weighted local attack of the wetted bottom (deg). */
    attack: 0,
    /** Substeps whose rider was solved apart (`pushBoard`, `pushCapped`). */
    apart: 0,
  };
  /** Accumulators for `pitchCentres`, reset each step. */
  private readonly pitchSums = new Float64Array(18);
  /** The board frame's z of the tail, m, and of the composite centre of mass (for `pitchCentres`). */
  private readonly tailZ: number;
  private readonly massZ: number;
  /** Hull volume under water and wetted bottom area at the latest substep. */
  submergedVolume = 0;
  wettedArea = 0;
  /** Patches that sampled beyond the water's domain at the latest substep. */
  outsidePatches = 0;
  /** Substeps taken in the latest step, with water-entry refinement. */
  substepsTaken = 0;

  /**
   * The hollow over the deck at the latest substep (`deckHollow: 'on'` or `'dry'`; `placeHollow`): whether one can stand,
   * where along the board the low rail goes under (board frame z, m), the water's speed along the board, m/s, and each
   * station's air path (its low rail's deck edge under the surface, its high rail's above; with `'dry'`, also both under
   * while the tail's air path is open).
   */
  hollowOpen = false;
  /**
   * The tail's air path at the latest substep (`deckHollow: 'dry'`, 3.8j; `TRANSOM`): the tail's bottom edge under the
   * surface, m (−∞ out of the water), and whether the path is open. Read only; 0 and false on every other board.
   */
  hollowTailDepth = 0;
  hollowTailOpen = false;
  private readonly hollow: boolean;
  private readonly hollowTail: boolean;
  private hollowEntry = 0;
  private hollowSpeed = 0;
  private readonly hollowVent: Uint8Array;
  /**
   * The rail band (`hull: 'rail'`, step 3.2u). `bandTurn` is each patch's own turn angle around the band (rad, unsigned,
   * datum the flat bottom's tangent; 0 on a flat patch), `bandSide` its rail (+1 the board's +x, −1 the other, 0 off the
   * band), `bandFace` its true area and `localUp` its station's deck direction in the board frame. `bandGate` is the
   * suction's own gate this substep, 0 to 1 (`placeBand`), and `vented` the ventilated share per station, latched and
   * lagged. `bandStation` lists each station's band patches.
   */
  private readonly band: boolean;
  private readonly suctionOn: boolean;
  private readonly bandTurn: Float64Array;
  private readonly bandSide: Int8Array;
  private readonly bandFace: Float64Array;
  private readonly bandSweep: Float64Array;
  private readonly localUp: Float64Array;
  private readonly bandGate: Float64Array;
  private readonly vented: Float64Array;
  private readonly ventLatched: Uint8Array;
  private readonly bandStation: Int32Array[];
  private readonly bandPatch: { faceArea: number; up: Vec; tangent: Vec; gate: number } = { faceArea: 0, up: { x: 0, y: 0, z: 0 }, tangent: { x: 0, y: 0, z: 1 }, gate: 0 };
  /**
   * The band's own ledger at the latest substep, for the probes (`hull.probe.ts`, `libturn.ts`): the band's suction and
   * pressure as world vectors (N), its wetted facets and wetted **planform** area, the largest |normal.x| over wetted
   * patches (0 on a flat board, by construction — the advisor's build check), the share of band facets sitting at the
   * suction's cap, the mean suction pressure and cap (Pa), and the ventilated share over the stations with a buried rail.
   */
  readonly bandLedger = {
    suction: new Vector3(), pressure: new Vector3(), wetFacets: 0, wetArea: 0, maxNormalX: 0,
    cappedShare: 0, pressurePa: 0, capPa: 0, ventedShare: 0, rollMoment: 0,
  };
  /** The wetted patches' mean flow along the board, m/s (positive: the water meets the nose first). */
  private alongFlow = 0;
  private readonly substeps: number;
  /** This step's length and the time into it the next substep starts, s: when its samples are taken (`setSampleTime`). */
  private stepSpan = 0;
  private stepElapsed = 0;
  private readonly count: number;
  private readonly bodyInertia: number[];
  private readonly bodyInverseInertia: number[];
  /** Board centre of mass relative to the composite centre, board frame. */
  private readonly boardOffset: Vec;
  private readonly local: Float64Array;
  private readonly localNormal: Float64Array;
  private readonly area: Float64Array;
  private readonly thickness: Float64Array;
  private readonly alongBoard: Float64Array;
  /** Added mass and radiation damping per unit wetted area, and their values this substep, by patch. */
  private readonly addedMassPerArea: Float64Array;
  private readonly radiationPerArea: Float64Array;
  private readonly addedMass: Float64Array;
  /** Added mass gained this substep: water newly set moving, which shares the patch's momentum into the surface. */
  private readonly entrained: Float64Array;
  private readonly previousAddedMass: Float64Array;
  private readonly radiation: Float64Array;
  /** Each patch's speed into the local water surface, and that surface's normal, at the start of the substep. */
  private readonly surfaceSpeed: Float64Array;
  private readonly surfaceNormal: Float64Array;
  private readonly foils: Foil[];
  private readonly foilArm: Float64Array;
  private readonly foilNormal: Float64Array;
  private readonly foilDamping: Float64Array;
  private readonly foilReaction: Float64Array;
  private readonly foilMean: Float64Array;
  /** Fin and rail force and torque this substep: fins F, T, then rails F, T. */
  private readonly foilTotals = new Float64Array(12);
  private readonly finOut = createFinForce();
  private readonly foilSample = createWaterSample();
  private readonly foilScratch = new Vector3();
  private readonly foilPoint = new Vector3();
  /** Patch indices of each strip along the board, tail to nose, and each patch's planing pressure scale. */
  private readonly strips: Int32Array[];
  /** Under water as a plate (`BoardBodyOptions.submerged`), and how: each patch's share of it this substep, the stations. */
  private readonly plate: boolean;
  private readonly plateShare: Float64Array;
  /**
   * Step 3.3d (`BoardBodyOptions.buoyFrame`): 1 to resolve the hydrostatic support along the hull normal where the deck
   * is dry and the patch planes, 0 — the default — to leave it on the water-surface normal everywhere, as before.
   */
  private readonly buoyHull: number;
  /** Step 3.8m (`railWet: 'on'`): the rolled bottom's spray root while a rider stands (`liftWetting`). */
  private readonly railWet: boolean;
  /** `wallGlide`: the two parts of `STEEP_PLATE` this board has (undefined: the hull as it ships), the column's share set each substep; and whether they act now (a rider stands on the board). */
  private readonly steep?: { cross: boolean; column: number };
  private readonly steepColumn: boolean;
  private readonly steepFall: number;
  private readonly steepSquare: number;
  private steepNow = false;
  /**
   * Step 3.8m, **probes only**: the roll-plant lab's board carries its rider as a payload, with no `AttachedRider` to stand,
   * so the lab sets this to let `railWet` act on a riderless board. Never set by the game; false by default.
   */
  static railWetRiderless = false;
  /** Whether the bottom's wetting is lifted this substep (step 3.8l's knob `rollWet`, or 3.8m's `railWet` while he stands). */
  private lifting = false;
  /**
   * Whether it may meet the water as a submerged plate now (duck-two-body): its owner's say. A board a swimmer holds keeps
   * the hull law the hold and the climb were calibrated on, as one with the rigid rider on it does.
   */
  plateAllowed = true;
  /**
   * Whether somebody's hands hold it now (a diver, a swimmer): its owner's say. A held board keeps the older rule for its
   * own twist (`substep`) at any rate, the one the dives and the climb back on were tuned with.
   */
  held = false;
  /** Whether nobody has it in this step, neither standing or lying on it nor by hand: settled as the step begins, for the whole of it. */
  private loose = true;
  /** The board's share of a submerged plate this substep (`plateDepth`), and what of its wave radiation reaches the surface. */
  private plateShareNow = 0;
  private radiationDepth = 1;
  /** Each station's patches, its beam and its mid-thickness centre (board frame, about the centre of mass). */
  private readonly stationPatches: Int32Array[];
  private readonly stationBeam: Float64Array;
  private readonly stationLocal: Float64Array;
  /** This substep: each station's plate added mass along the board's normal, and its arm (world). */
  private readonly stationHeave: Float64Array;
  private readonly stationArm: Float64Array;
  /**
   * The water's acceleration on the added mass (`WATER_INERTIA`), by patch: whether it was in the wall water at its last
   * sample, the water's velocity there, its smoothed acceleration, and this substep's impulse along ν (N·s); and whether any
   * patch is in the wall water this substep, and the plate's share of the impulse (force and torque).
   */
  private readonly wallSeen: Uint8Array;
  private readonly wallFlow: Float64Array;
  private readonly wallAccel: Float64Array;
  private readonly wallPush: Float64Array;
  /** Following the water (`WaterSample.wallFollow`): each patch's place at its last wall sample, and the substep span since. */
  private readonly wallPoint: Float64Array;
  private readonly wallScratch = createWaterSample();
  private lastSpan = 0;
  private wallAny = false;
  /** This substep's length, s (the plate's share of `WATER_INERTIA`'s impulse). */
  private substepSpan = 0;
  private readonly plateWall = new Float64Array(6);

  private readonly pressureScale: Float64Array;
  /** `wallGlide`: how far in front of its centre each patch's planing push stands, m along the board toward the nose (`planingScales`). */
  private readonly pressureAhead: Float64Array;
  private readonly stripAhead: Float64Array;
  private readonly stripShares: Float64Array;
  private readonly stripBeams: Float64Array;
  private readonly stripScales: Float64Array;
  private readonly beam: Float64Array;
  private readonly stationLength: number;
  private readonly samples: WaterSample[];
  private readonly arm: Float64Array;
  private readonly normal: Float64Array;
  private readonly point: Float64Array;
  private readonly damping: Float64Array;
  private readonly reaction: Float64Array;
  private readonly meanPosition: Float64Array;
  private readonly bedImpulse: Float64Array;
  /** Seconds since a point of the board last struck reef faster than REEF_STRIKE_SPEED along the bed's normal (Part C). */
  reefStrikeAge = Infinity;
  private readonly rotation = new Array<number>(9).fill(0);
  private readonly worldInertia = new Array<number>(9).fill(0);
  private readonly worldInverseInertia = new Array<number>(9).fill(0);
  private readonly system = new Float64Array(36);
  private readonly rhs = new Float64Array(6);
  private readonly systemCopy = new Float64Array(36);
  private readonly rhsCopy = new Float64Array(6);
  /** A standing rider joins with its leg's rate as a seventh unknown (spec P9) and its bank's as an eighth (the turn redesign). */
  private readonly system8 = new Float64Array(64);
  private readonly rhs8 = new Float64Array(8);
  /** The new surfer standing (`AttachedRider.freeBody`): the 9 × 9 system and its right-hand side. */
  private readonly system9 = new Float64Array(81);
  private readonly rhs9 = new Float64Array(9);
  private readonly lastPosition = new Vector3();
  private readonly patch: WorldPatch = { position: { x: 0, y: 0, z: 0 }, normal: { x: 0, y: 0, z: 0 }, area: 0, thickness: 0 };
  private readonly force = createPatchForce();
  private readonly spin = new Quaternion();
  private readonly inverse = new Quaternion();
  private readonly scratch = new Vector3();
  private readonly armScratch = new Vector3();
  private readonly normalScratch = new Vector3();
  private readonly upScratch = new Vector3();
  private readonly relative = { x: 0, y: 0, z: 0 };
  private readonly direction = new Float64Array(6);
  private readonly tensorScratch = new Array<number>(9).fill(0);

  constructor(options: BoardBodyOptions = {}) {
    const shape = options.shape ?? buildBoardShape(undefined, undefined, undefined, options.hull === 'rail' ? 'rail' : 'flat');
    const payloads = options.payloads ?? [];
    this.shape = shape;
    this.substeps = options.substeps ?? 4;
    this.plate = options.submerged !== 'old';
    this.hollow = options.deckHollow === 'on' || options.deckHollow === 'dry';
    this.hollowTail = options.deckHollow === 'dry';
    this.buoyHull = options.buoyFrame === 'hull' ? 1 : 0;
    this.railWet = options.railWet === 'on';
    const parts = options.wallGlide === 'on' ? ['cross', 'column', 'square'] : (options.wallGlide ?? '').split('-');
    this.steepColumn = parts.includes('column');
    this.steepSquare = parts.includes('square') ? 1 : 0;
    const root = parts.find((part) => part.startsWith('root'));
    this.steepFall = root ? Number(root.slice(4) || 0) / 100 || STEEP_PLATE.fall : 0.5;
    if (options.wallGlide) this.steep = { cross: parts.includes('cross'), column: 0 };
    this.mass = shape.mass + payloads.reduce((sum, payload) => sum + payload.mass, 0);
    this.inverseMass = 1 / this.mass;
    const maxThickness = Math.max(...shape.patches.map((patch) => patch.thickness));
    this.halfExtents = new Vector3(shape.maxWidth / 2, maxThickness / 2, shape.length / 2);

    const board = shape.centerOfMass;
    const center = { x: board.x * shape.mass, y: board.y * shape.mass, z: board.z * shape.mass };
    for (const { mass, point } of payloads) {
      center.x += mass * point.x;
      center.y += mass * point.y;
      center.z += mass * point.z;
    }
    center.x /= this.mass;
    center.y /= this.mass;
    center.z /= this.mass;
    this.boardOffset = { x: board.x - center.x, y: board.y - center.y, z: board.z - center.z };
    this.tailZ = -shape.length / 2;
    this.massZ = center.z;
    // Parallel axis: the board's own tensor, moved to the composite centre, plus the payload points.
    const inertia = [...shape.inertia];
    const addPoint = (mass: number, r: Vec) => {
      const rr = [r.x, r.y, r.z];
      const r2 = r.x * r.x + r.y * r.y + r.z * r.z;
      for (let i = 0; i < 3; i += 1) for (let j = 0; j < 3; j += 1) inertia[i * 3 + j] += mass * ((i === j ? r2 : 0) - rr[i] * rr[j]);
    };
    addPoint(shape.mass, this.boardOffset);
    for (const { mass, point } of payloads) addPoint(mass, { x: point.x - center.x, y: point.y - center.y, z: point.z - center.z });
    this.bodyInertia = inertia;
    this.bodyInverseInertia = invert3(inertia);

    const count = shape.patches.length;
    this.count = count;
    this.local = new Float64Array(count * 3);
    this.localNormal = new Float64Array(count * 3);
    this.area = new Float64Array(count);
    this.thickness = new Float64Array(count);
    this.alongBoard = new Float64Array(count);
    this.wetLift = new Float64Array(count);
    shape.patches.forEach((patch, k) => {
      this.local.set([patch.position.x - center.x, patch.position.y - center.y, patch.position.z - center.z], k * 3);
      this.localNormal.set([patch.normal.x, patch.normal.y, patch.normal.z], k * 3);
      this.area[k] = patch.area;
      this.thickness[k] = patch.thickness;
      this.alongBoard[k] = patch.position.z;
    });
    this.band = shape.section === 'rail';
    this.suctionOn = this.band && options.railSuction !== 'off';
    this.bandTurn = new Float64Array(count);
    this.bandSide = new Int8Array(count);
    this.bandFace = Float64Array.from(shape.patches, (patch) => patch.band?.faceArea ?? patch.area);
    this.bandSweep = new Float64Array(count);
    this.localUp = new Float64Array(count * 3);
    this.bandGate = new Float64Array(count);
    shape.patches.forEach((patch, k) => {
      const up = patch.band ? patch.band.up : { x: -patch.normal.x, y: -patch.normal.y, z: -patch.normal.z };
      this.localUp.set([up.x, up.y, up.z], k * 3);
      if (!patch.band) return;
      this.bandTurn[k] = patch.band.turn;
      this.bandSide[k] = patch.band.side;
      this.bandSweep[k] = patch.band.sweep;
    });
    this.stationLength = shape.patches[0].length;
    // Each station's beam: its patches' planform over the station length.
    const beam = new Map<number, number>();
    for (const patch of shape.patches) beam.set(patch.position.z, (beam.get(patch.position.z) ?? 0) + patch.area / patch.length);
    this.addedMassPerArea = new Float64Array(count);
    this.radiationPerArea = new Float64Array(count);
    shape.patches.forEach((patch, k) => {
      const b = beam.get(patch.position.z) ?? 0;
      this.addedMassPerArea[k] = WATER.density * ADDED_MASS_PER_AREA * b;
      this.radiationPerArea[k] = WATER.density * 2 * RADIATION_DAMPING * Math.sqrt((WATER.gravity * Math.PI * b) / 8);
    });
    this.addedMass = new Float64Array(count);
    this.wallSeen = new Uint8Array(count);
    this.wallFlow = new Float64Array(3 * count);
    this.wallAccel = new Float64Array(3 * count);
    this.wallPush = new Float64Array(count);
    this.wallPoint = new Float64Array(3 * count);
    this.plateShare = new Float64Array(count);
    // The stations, tail to nose: each one's patches, its beam and its centre at mid-thickness, area-weighted.
    const stationZs = [...beam.keys()].sort((a, b) => a - b);
    this.stationPatches = stationZs.map((z) => Int32Array.from(shape.patches.flatMap((patch, k) => (patch.position.z === z ? [k] : []))));
    this.stationBeam = Float64Array.from(stationZs, (z) => beam.get(z) ?? 0);
    this.stationLocal = new Float64Array(stationZs.length * 3);
    this.stationPatches.forEach((list, i) => {
      let weight = 0;
      for (const k of list) {
        const a = this.area[k];
        weight += a;
        for (let d = 0; d < 3; d += 1) this.stationLocal[i * 3 + d] += a * (this.local[k * 3 + d] - (this.localNormal[k * 3 + d] * this.thickness[k]) / 2);
      }
      for (let d = 0; d < 3; d += 1) this.stationLocal[i * 3 + d] /= weight || 1;
    });
    this.hollowVent = new Uint8Array(stationZs.length);
    this.vented = new Float64Array(stationZs.length * 2);
    this.ventLatched = new Uint8Array(stationZs.length * 2);
    this.bandStation = stationZs.map((z) => Int32Array.from(shape.patches.flatMap((patch, k) => (patch.position.z === z && patch.band ? [k] : []))));
    this.stationHeave = new Float64Array(stationZs.length);
    this.stationArm = new Float64Array(stationZs.length * 3);
    this.entrained = new Float64Array(count);
    this.previousAddedMass = new Float64Array(count);
    this.radiation = new Float64Array(count);
    this.surfaceSpeed = new Float64Array(count);
    // The j-th patch across each station forms strip j, sorted tail to nose.
    const strips: number[][] = [];
    const placed = new Map<number, number>();
    shape.patches.forEach((patch, k) => {
      const j = placed.get(patch.position.z) ?? 0;
      placed.set(patch.position.z, j + 1);
      (strips[j] ??= []).push(k);
    });
    this.strips = strips.map((strip) => Int32Array.from(strip.sort((a, b) => shape.patches[a].position.z - shape.patches[b].position.z)));
    this.pressureScale = new Float64Array(count).fill(1);
    this.pressureAhead = new Float64Array(count);
    this.stripAhead = new Float64Array(beam.size);
    this.stripShares = new Float64Array(beam.size);
    this.stripBeams = new Float64Array(beam.size);
    this.stripScales = new Float64Array(beam.size);
    this.beam = Float64Array.from(shape.patches, (patch) => beam.get(patch.position.z) ?? 0);
    this.surfaceNormal = new Float64Array(count * 3);
    this.samples = shape.patches.map(() => createWaterSample());
    this.arm = new Float64Array(count * 3);
    this.normal = new Float64Array(count * 3);
    this.point = new Float64Array(count * 3);
    this.damping = new Float64Array(count);
    this.reaction = new Float64Array(count * 3);
    this.meanPosition = new Float64Array(count * 2);
    this.bedImpulse = new Float64Array(count * 2 * 3);
    this.foils = this.buildFoils(options.fins ?? THRUSTER, center, shape.taper, options.railFaces === 'on');
    const foilCount = this.foils.length;
    this.foilArm = new Float64Array(foilCount * 3);
    this.foilNormal = new Float64Array(foilCount * 3);
    this.foilDamping = new Float64Array(foilCount);
    this.foilReaction = new Float64Array(foilCount * 3);
    this.foilMean = new Float64Array(foilCount * 2);
    this.place(new Vector3());
  }

  /**
   * Fins at their roots on the bottom, and a side face at each station of each rail — **except** with the rail section
   * (step 3.2u), where the band's own facets carry that surface and the bluff side faces would count the rail twice.
   * Dropping them also means `shape.taper` no longer reaches anything that moves (the advisor's trap 3: it feeds this
   * function, and only the rail faces' height used it; the fins never did).
   */
  private buildFoils(fins: readonly FinSpec[], center: Vec, railTaper: number, keepRailFaces = false): Foil[] {
    const { shape } = this;
    const foils: Foil[] = [];
    const s = (z: number) => Math.min(1, Math.max(0, z / shape.length + 0.5));
    for (const fin of fins) {
      const z = -shape.length / 2 + fin.fromTail;
      const half = shape.curves.width(s(z)) / 2;
      const x = fin.side === 0 ? 0 : fin.side * (half - fin.fromRail);
      foils.push({ kind: 'fin', local: { x: x - center.x, y: shape.curves.rocker(s(z)) - center.y, z: z - center.z }, normal: { x: 1, y: 0, z: 0 }, fin, area: fin.area, height: fin.depth });
    }
    const stations = shape.section === 'rail' && !keepRailFaces ? [] : [...new Set(shape.patches.map((patch) => patch.position.z))].sort((a, b) => a - b);
    for (const z of stations) {
      const half = shape.curves.width(s(z)) / 2;
      const height = shape.curves.thickness(s(z)) * (1 - railTaper);
      for (const side of [1, -1]) {
        foils.push({
          kind: 'rail',
          local: { x: side * half - center.x, y: shape.curves.rocker(s(z)) + height / 2 - center.y, z: z - center.z },
          normal: { x: side, y: 0, z: 0 },
          area: this.stationLength * height,
          height,
        });
      }
    }
    return foils;
  }

  get outsideDomain(): boolean {
    return this.outsidePatches > 0;
  }

  /** Put the board's own centre of mass at `position`, moving uniformly at `velocity` and spinning at `angularVelocity`. */
  place(position: Vector3, orientation = new Quaternion(), velocity = new Vector3(), angularVelocity = new Vector3()): void {
    this.orientation.copy(orientation).normalize();
    this.updateRotation();
    const offset = this.rotate(this.boardOffset, this.scratch);
    this.centerOfMass.copy(position).sub(offset);
    this.velocity.copy(velocity);
    this.angularVelocity.copy(angularVelocity);
    this.syncPosition();
    this.previousAddedMass.fill(0);
    this.reefStrikeAge = Infinity;
    for (const key of Object.keys(this.work) as (keyof BoardWork)[]) this.work[key] = 0;
  }

  /** Put a rider on the board, in its posture and moving with the board. */
  attach(rider: AttachedRider): void {
    this.rider = rider;
    rider.mount(this);
  }

  /** A board-frame point (the shape's coordinates) in the world. */
  toWorld(local: Readonly<Vec>, out: Vector3): Vector3 {
    const c = this.shape.centerOfMass;
    return out.set(local.x - c.x, local.y - c.y, local.z - c.z).applyQuaternion(this.orientation).add(this.position);
  }

  /** A world point in the board frame. */
  toLocal(world: Readonly<Vec>, out: Vector3): Vector3 {
    const c = this.shape.centerOfMass;
    this.inverse.copy(this.orientation).invert();
    return out.set(world.x - this.position.x, world.y - this.position.y, world.z - this.position.z).applyQuaternion(this.inverse).add(c);
  }

  /** A board-frame 3 × 3 tensor (row-major) in the world: R A Rᵀ. */
  rotateTensor(local: number[], out: number[]): void {
    this.updateRotation();
    rotateTensor(this.rotation, local, out, this.tensorScratch);
  }

  kineticEnergy(): number {
    const w = this.angularVelocity;
    const I = this.worldInertia;
    const Iw = [I[0] * w.x + I[1] * w.y + I[2] * w.z, I[3] * w.x + I[4] * w.y + I[5] * w.z, I[6] * w.x + I[7] * w.y + I[8] * w.z];
    return 0.5 * this.mass * this.velocity.lengthSq() + 0.5 * (w.x * Iw[0] + w.y * Iw[1] + w.z * Iw[2]);
  }

  /** Height of the lowest point of the hull slab, m. */
  lowestPoint(): number {
    this.updateRotation();
    let lowest = Infinity;
    for (let k = 0; k < this.count; k += 1) {
      const r = this.rotateArray(this.local, k, this.armScratch);
      const n = this.rotateArray(this.localNormal, k, this.normalScratch);
      const bottom = this.centerOfMass.y + r.y;
      lowest = Math.min(lowest, bottom, bottom - n.y * this.thickness[k]);
    }
    return lowest;
  }

  velocityAt(worldPoint: Readonly<Vector3>, out: Vector3): Vector3 {
    const w = this.angularVelocity;
    const rx = worldPoint.x - this.centerOfMass.x;
    const ry = worldPoint.y - this.centerOfMass.y;
    const rz = worldPoint.z - this.centerOfMass.z;
    return out.set(this.velocity.x + w.y * rz - w.z * ry, this.velocity.y + w.z * rx - w.x * rz, this.velocity.z + w.x * ry - w.y * rx);
  }

  inverseEffectiveMass(worldPoint: Readonly<Vector3>, normal: Readonly<Vector3>): number {
    this.updateRotation();
    return this.inverseEffective(worldPoint.x - this.centerOfMass.x, worldPoint.y - this.centerOfMass.y, worldPoint.z - this.centerOfMass.z, normal.x, normal.y, normal.z);
  }

  applyImpulse(impulse: Readonly<Vector3>, worldPoint: Readonly<Vector3>): void {
    this.updateRotation();
    this.impulseAt(worldPoint.x - this.centerOfMass.x, worldPoint.y - this.centerOfMass.y, worldPoint.z - this.centerOfMass.z, impulse.x, impulse.y, impulse.z);
  }

  /**
   * The sheets of spray the hull throws now (board-spray, 2026-10-29; `boardSpray.ts`), into `out`: how many. Drawn only:
   * nothing here changes the board. `exits` 'old': a steep jet's exit placed as before snap-fan (`HullSprayState.exits`).
   */
  spraySheets(out: BoardSpraySheet[], wind = 0, exits?: 'old'): number {
    const lanes = this.strips.length;
    const stations = this.strips[0].length;
    const spray = this.sprayState ??= createHullSprayBuffers(stations, lanes, this.stationLength);
    const { width, across, along, point, depth, water, hull, sea, normal, deep, axisX, axisY, axisZ } = spray;
    // What the water holds up, N (the step's mean pressure and buoyancy): the flat board's blister turns its momentum.
    spray.lift = Math.max(0, this.forces.pressure.y + this.forces.buoyancy.y);
    spray.wind = wind;
    spray.exits = exits;
    const r = this.rotation;
    axisX[0] = r[0]; axisX[1] = r[3]; axisX[2] = r[6];
    axisY[0] = r[1]; axisY[1] = r[4]; axisY[2] = r[7];
    axisZ[0] = r[2]; axisZ[1] = r[5]; axisZ[2] = r[8];
    const { velocity: v, angularVelocity: w } = this;
    for (let j = 0; j < lanes; j += 1) {
      const strip = this.strips[j];
      for (let i = 0; i < stations; i += 1) {
        const k = strip[i];
        const o = i * lanes + j;
        const sample = this.samples[k];
        width[o] = this.area[k] / this.stationLength;
        across[o] = this.local[k * 3];
        along[o] = this.local[k * 3 + 2];
        point[o * 3] = this.point[k * 3];
        point[o * 3 + 1] = this.point[k * 3 + 1];
        point[o * 3 + 2] = this.point[k * 3 + 2];
        depth[o] = sample.surfaceY - this.point[k * 3 + 1];
        // Square to the surface: level water tells the depth straight up, the steep wall (it says what a thing weighs in it) that depth times its normal's rise (`SteepPatch.apply`).
        deep[o] = sample.buoyancyNormal === undefined ? depth[o] * sample.normalY : depth[o] / Math.max(0.1, sample.normalY);
        normal[o * 3] = sample.normalX;
        normal[o * 3 + 1] = sample.normalY;
        normal[o * 3 + 2] = sample.normalZ;
        water[o * 3] = sample.flowX;
        water[o * 3 + 1] = sample.flowY;
        water[o * 3 + 2] = sample.flowZ;
        const rx = this.arm[k * 3];
        const ry = this.arm[k * 3 + 1];
        const rz = this.arm[k * 3 + 2];
        hull[o * 3] = v.x + w.y * rz - w.z * ry;
        hull[o * 3 + 1] = v.y + w.z * rx - w.x * rz;
        hull[o * 3 + 2] = v.z + w.x * ry - w.y * rx;
        sea[o] = sample.wet && !sample.outsideDomain ? 1 : 0;
      }
    }
    return hullSpraySheets(spray, out);
  }

  /** `spraySheets`'s hull state, made on first use. */
  private sprayState?: HullSprayBuffers;

  /** Advance by `dt` on `water`, then hand the water its reactions. */
  step(dt: number, water: SurfWater): void {
    // A contact solver may have moved the board between steps.
    this.centerOfMass.add(this.scratch.subVectors(this.position, this.lastPosition));
    // The new surfer standing free (step 3.2) asks for its own count (`AttachedRider.standingSubsteps`).
    this.loose = !this.rider?.attached && !this.held;
    const substeps = this.rider?.attached && this.rider.upright ? Math.max(this.substeps, this.rider.standingSubsteps ?? STANDING_SUBSTEPS) : this.substeps;
    const h = dt / substeps;
    this.reaction.fill(0);
    this.meanPosition.fill(0);
    this.foilReaction.fill(0);
    this.foilMean.fill(0);
    for (const force of Object.values(this.forces)) force.set(0, 0, 0);
    if (BoardBody.yawLedger) for (const key of Object.keys(this.yaw) as (keyof BoardBody['yaw'])[]) this.yaw[key] = 0;
    if (BoardBody.rollLedger) for (const key of Object.keys(this.roll) as (keyof BoardBody['roll'])[]) this.roll[key] = 0;
    if (BoardBody.pitchLedger) {
      for (const key of Object.keys(this.pitch) as (keyof BoardBody['pitch'])[]) this.pitch[key] = 0;
      this.pitchSums.fill(0);
      this.pitchCentres.apart = 0;
    }
    if (bankLedger.on) bankLedger.begin();
    this.rider?.beginStep(dt, this, water);
    this.substepsTaken = 0;
    this.stepSpan = dt;
    this.stepElapsed = 0;
    for (let s = 0; s < substeps; s += 1) this.advance(h, water, 0);
    // Back to the water's own time for whatever samples it next (the rider's cue, other bodies).
    water.setSampleTime?.(0);
    const inverseDt = 1 / dt;
    for (const force of Object.values(this.forces)) force.multiplyScalar(inverseDt);
    if (BoardBody.yawLedger) {
      const y = this.yaw;
      y.rider = BoardBody.yawLedgerClosed
        ? y.total - (y.buoyancy + y.pressure + y.addedMass + y.radiation + y.friction + y.bed + y.fins + y.rails + y.froth + y.suction + y.gyro)
        : y.total - (y.buoyancy + y.pressure + y.addedMass + y.radiation + y.friction + y.bed + y.fins + y.rails + y.froth + y.gyro);
      for (const key of Object.keys(y) as (keyof BoardBody['yaw'])[]) y[key] *= inverseDt;
    }
    if (BoardBody.rollLedger) {
      const q = this.roll;
      // `suction` is inside the sum here where the yaw ledger leaves it out: it is booked as an angular impulse like
      // every other entry, and it measures 0.0 N·m on every cell this track rides (Part 19 §1 item 2), so including it
      // moves no published number and makes the residual honest if a case ever turns it on.
      q.rider = q.total - (q.buoyancy + q.pressure + q.addedMass + q.radiation + q.friction + q.bed + q.fins + q.rails + q.froth + q.suction + q.gyro);
      for (const key of Object.keys(q) as (keyof BoardBody['roll'])[]) q[key] *= inverseDt;
    }
    if (BoardBody.pitchLedger) this.closePitch(inverseDt);
    if (bankLedger.on) bankLedger.close(dt);
    this.rider?.endStep(dt, water, this);
    for (let k = 0; k < this.count; k += 1) {
      const jx = this.reaction[k * 3];
      const jy = this.reaction[k * 3 + 1];
      const jz = this.reaction[k * 3 + 2];
      if (jx === 0 && jy === 0 && jz === 0) continue;
      water.addReaction(this.meanPosition[k * 2] * inverseDt, this.meanPosition[k * 2 + 1] * inverseDt, jx, jy, jz);
    }
    for (let k = 0; k < this.foils.length; k += 1) {
      const jx = this.foilReaction[k * 3];
      const jy = this.foilReaction[k * 3 + 1];
      const jz = this.foilReaction[k * 3 + 2];
      if (jx === 0 && jy === 0 && jz === 0) continue;
      water.addReaction(this.foilMean[k * 2] * inverseDt, this.foilMean[k * 2 + 1] * inverseDt, jx, jy, jz);
    }
  }

  /**
   * Fins and rail faces this substep: their forces and torques into `foilTotals`,
   * and their sideways damping into the implicit system along each normal.
   */
  private applyFoils(h: number, water: SurfWater, system: Float64Array): void {
    const ft = this.foilTotals;
    ft.fill(0);
    const { velocity: v, angularVelocity: w, centerOfMass: c, orientation: q } = this;
    const inverse = this.inverse.copy(q).invert();
    for (let k = 0; k < this.foils.length; k += 1) {
      const foil = this.foils[k];
      const root = this.foilScratch.set(foil.local.x, foil.local.y, foil.local.z).applyQuaternion(q).add(c);
      let fx = 0;
      let fy = 0;
      let fz = 0;
      let damping = 0;
      const n = this.foilPoint.set(foil.normal.x, foil.normal.y, foil.normal.z).applyQuaternion(q);
      let nx = n.x;
      let ny = n.y;
      let nz = n.z;
      let px = root.x;
      let py = root.y;
      let pz = root.z;
      if (foil.kind === 'fin' && foil.fin) {
        // The fin hangs from its root along the board's down; it grips with the part in the water.
        const down = this.foilPoint.set(0, -1, 0).applyQuaternion(q);
        const tipX = root.x + down.x * foil.height;
        const tipY = root.y + down.y * foil.height;
        const tipZ = root.z + down.z * foil.height;
        const sample = feel(water, (root.x + tipX) / 2, (root.y + tipY) / 2, (root.z + tipZ) / 2, this.foilSample);
        let immersed = 0;
        if (sample.wet && !sample.outsideDomain) {
          const low = Math.min(root.y, tipY);
          const span = Math.abs(root.y - tipY);
          immersed = span > 1e-9 ? Math.min(1, Math.max(0, (sample.surfaceY - low) / span)) : sample.surfaceY > low ? 1 : 0;
        }
        // Centre of the wetted part, from the lower end.
        const lowIsTip = tipY < root.y;
        const share = immersed / 2;
        px = lowIsTip ? tipX + (root.x - tipX) * share : root.x + (tipX - root.x) * share;
        py = lowIsTip ? tipY + (root.y - tipY) * share : root.y + (tipY - root.y) * share;
        pz = lowIsTip ? tipZ + (root.z - tipZ) * share : root.z + (tipZ - root.z) * share;
        const rx = px - c.x;
        const ry = py - c.y;
        const rz = pz - c.z;
        const relative = this.foilScratch.set(
          v.x + w.y * rz - w.z * ry - sample.flowX,
          v.y + w.z * rx - w.x * rz - sample.flowY,
          v.z + w.x * ry - w.y * rx - sample.flowZ,
        ).applyQuaternion(inverse);
        const out = finForce(foil.fin, relative, immersed, this.finOut);
        // Step 3.6c's diagnostic knob (`wobbleKnobs.ts`, `fins`; 1 by default, read by no address): the fin's lift slope.
        if (WOBBLE.fins !== 1) {
          out.force.x *= WOBBLE.fins;
          out.force.y *= WOBBLE.fins;
          out.force.z *= WOBBLE.fins;
          out.damping *= WOBBLE.fins;
        }
        const force = this.foilScratch.set(out.force.x, out.force.y, out.force.z).applyQuaternion(q);
        fx = force.x;
        fy = force.y;
        fz = force.z;
        const normal = this.foilPoint.set(out.normal.x, out.normal.y, out.normal.z).applyQuaternion(q);
        nx = normal.x;
        ny = normal.y;
        nz = normal.z;
        damping = out.damping;
      } else {
        // A rail's side face: one-sided pressure against sliding sideways into the water.
        const sample = feel(water, px, py, pz, this.foilSample, 0.5 * foil.height + 1e-6);
        const share = sample.wet && !sample.outsideDomain ? Math.min(1, Math.max(0, 0.5 + (sample.surfaceY - py) / foil.height)) : 0;
        const rx = px - c.x;
        const ry = py - c.y;
        const rz = pz - c.z;
        const ux = v.x + w.y * rz - w.z * ry - sample.flowX;
        const uy = v.y + w.z * rx - w.x * rz - sample.flowY;
        const uz = v.z + w.x * ry - w.y * rx - sample.flowZ;
        const into = ux * nx + uy * ny + uz * nz;
        const speed = Math.hypot(ux, uy, uz);
        if (into > 0 && share > 0 && speed > 0) {
          const k2 = 0.5 * WATER.density * RAIL_PRESSURE * share * foil.area;
          fx = -k2 * speed * into * nx;
          fy = -k2 * speed * into * ny;
          fz = -k2 * speed * into * nz;
          damping = k2 * (speed + (into * into) / speed);
        }
      }
      const rx = px - c.x;
      const ry = py - c.y;
      const rz = pz - c.z;
      this.foilArm[k * 3] = rx;
      this.foilArm[k * 3 + 1] = ry;
      this.foilArm[k * 3 + 2] = rz;
      this.foilNormal[k * 3] = nx;
      this.foilNormal[k * 3 + 1] = ny;
      this.foilNormal[k * 3 + 2] = nz;
      this.foilDamping[k] = damping * h;
      const base = foil.kind === 'fin' ? 0 : 6;
      ft[base] += fx;
      ft[base + 1] += fy;
      ft[base + 2] += fz;
      ft[base + 3] += ry * fz - rz * fy;
      ft[base + 4] += rz * fx - rx * fz;
      ft[base + 5] += rx * fy - ry * fx;
      this.foilReaction[k * 3] += fx * h;
      this.foilReaction[k * 3 + 1] += fy * h;
      this.foilReaction[k * 3 + 2] += fz * h;
      this.foilMean[k * 2] += px * h;
      this.foilMean[k * 2 + 1] += pz * h;
      if (damping > 0) {
        const a = this.direction;
        a[0] = nx;
        a[1] = ny;
        a[2] = nz;
        a[3] = ry * nz - rz * ny;
        a[4] = rz * nx - rx * nz;
        a[5] = rx * ny - ry * nx;
        const coefficient = damping * h;
        addSquare(system, coefficient, a);
      }
    }
  }

  /** After the solve: the implicit part of each fin's and rail's sideways impulse, and their work. */
  private settleFoils(h: number, du: Float64Array, avx: number, avy: number, avz: number, awx: number, awy: number, awz: number): void {
    const ft = this.foilTotals;
    const [dvx, dvy, dvz, dwx, dwy, dwz] = du;
    for (let kind = 0; kind < 2; kind += 1) {
      const b = kind * 6;
      const work = h * (ft[b] * avx + ft[b + 1] * avy + ft[b + 2] * avz + ft[b + 3] * awx + ft[b + 4] * awy + ft[b + 5] * awz);
      const force = kind === 0 ? this.forces.fins : this.forces.rails;
      force.x += h * ft[b];
      force.y += h * ft[b + 1];
      force.z += h * ft[b + 2];
      // The explicit yaw is booked with the rest of the right-hand side, in `substep`.
      if (kind === 0) this.work.fins += work;
      else this.work.rails += work;
    }
    for (let k = 0; k < this.foils.length; k += 1) {
      const damping = this.foilDamping[k];
      if (!(damping > 0)) continue;
      const rx = this.foilArm[k * 3];
      const ry = this.foilArm[k * 3 + 1];
      const rz = this.foilArm[k * 3 + 2];
      const nx = this.foilNormal[k * 3];
      const ny = this.foilNormal[k * 3 + 1];
      const nz = this.foilNormal[k * 3 + 2];
      const cx = ry * nz - rz * ny;
      const cy = rz * nx - rx * nz;
      const cz = rx * ny - ry * nx;
      const change = dvx * nx + dvy * ny + dvz * nz + dwx * cx + dwy * cy + dwz * cz;
      const mean = avx * nx + avy * ny + avz * nz + awx * cx + awy * cy + awz * cz;
      const impulse = -damping * change;
      const fin = this.foils[k].kind === 'fin';
      if (fin) this.work.fins += impulse * mean;
      else this.work.rails += impulse * mean;
      const force = fin ? this.forces.fins : this.forces.rails;
      force.x += impulse * nx;
      force.y += impulse * ny;
      force.z += impulse * nz;
      if (BoardBody.yawLedger) {
        if (fin) this.yaw.fins += impulse * cy;
        else this.yaw.rails += impulse * cy;
      }
      if (BoardBody.rollLedger) {
        const about = impulse * this.rollOf(cx, cy, cz);
        if (fin) this.roll.fins += about;
        else this.roll.rails += about;
      }
      if (BoardBody.pitchLedger) {
        const about = impulse * this.pitchOf(cx, cy, cz);
        if (fin) this.pitch.fins += about;
        else this.pitch.rails += about;
      }
      this.foilReaction[k * 3] += impulse * nx;
      this.foilReaction[k * 3 + 1] += impulse * ny;
      this.foilReaction[k * 3 + 2] += impulse * nz;
    }
  }

  private advance(h: number, water: SurfWater, depth: number): void {
    if (depth < MAX_REFINEMENT && this.entering(h)) {
      this.advance(h / 2, water, depth + 1);
      this.advance(h / 2, water, depth + 1);
    } else {
      this.substepsTaken += 1;
      // The water's state is the step's end: this substep samples it as it was at its start.
      water.setSampleTime?.(this.stepElapsed - this.stepSpan);
      this.substep(h, water);
      this.stepElapsed += h;
    }
  }

  /**
   * Whether a face moving into the water, against the latest samples, would wet
   * too fast in a substep of `h`. Its depth changes at its speed into the local
   * surface, relative to the water: gliding along a sloping face enters nothing.
   */
  private entering(h: number): boolean {
    this.updateRotation();
    const { samples, velocity: v, angularVelocity: w, centerOfMass: c } = this;
    for (let k = 0; k < this.count; k += 1) {
      const sample = samples[k];
      if (!sample.wet || sample.outsideDomain) continue;
      const r = this.rotateArray(this.local, k, this.armScratch);
      const n = this.rotateArray(this.localNormal, k, this.normalScratch);
      for (let face = 0; face < 2; face += 1) {
        const t = face === 0 ? 0 : this.thickness[k];
        const rx = r.x - n.x * t;
        const ry = r.y - n.y * t;
        const rz = r.z - n.z * t;
        const ux = v.x + w.y * rz - w.z * ry - sample.flowX;
        const uy = v.y + w.z * rx - w.x * rz - sample.flowY;
        const uz = v.z + w.x * ry - w.y * rx - sample.flowZ;
        const sinking = -(uy - sample.slopeX * ux - sample.slopeZ * uz) * h;
        if (!(sinking > ENTRY_CROSSING)) continue;
        const depth = sample.surfaceY - (c.y + ry);
        if (depth < WET_RAMP / 2 && depth + sinking > -WET_RAMP / 2) return true;
      }
    }
    return false;
  }

  /**
   * A world torque (or angular impulse) resolved about the board's own long axis — the roll ledger's datum (`roll`):
   * board frame +z in the world, `(rotation[2], rotation[5], rotation[8])`, positive in the right-hand sense, which
   * lifts the +x rail. Valid after `updateRotation`, which every caller is downstream of.
   */
  private rollOf(tx: number, ty: number, tz: number): number {
    return tx * this.rotation[2] + ty * this.rotation[5] + tz * this.rotation[8];
  }

  /**
   * A world torque (or angular impulse) resolved about the board's own lateral axis — the pitch ledger's datum
   * (`pitch`): board frame −x in the world, `−(rotation[0], rotation[3], rotation[6])`, positive lifting the nose.
   * Public so the rider can book its own share (`AttachedRider.finish`); it reads, never writes.
   */
  pitchOf(tx: number, ty: number, tz: number): number {
    return -(tx * this.rotation[0] + ty * this.rotation[3] + tz * this.rotation[6]);
  }

  /** Step 3.8l's knob `rollWet`: each patch's lift of its bottom's wetting depth this substep (m; zero with the knob off). */
  private readonly wetLift: Float64Array;

  /**
   * Step 3.8l's knob `rollWet`: per station, `rollWet` × (the station's deepest patch depth − the patch's), where it is under.
   * Step 3.8m (`railWet: 'on'`, the knob at 0): the same lift with the share sized by the station's roll against the
   * local surface (`railWetShare`, φ from the board's lateral axis against the surface normal at the station's low
   * patch) and gated to a planing station by the Froude share `F_d²/(1 + F_d²)` on the station's keel depth (its deepest
   * patch's depth) and that patch's speed through the water, so a floating or slow board keeps the shipped wetting.
   */
  private liftWetting(): void {
    const { samples, point } = this;
    this.wetLift.fill(0);
    const sized = !(WOBBLE.rollWet > 0);
    for (const list of this.stationPatches) {
      let low = -Infinity;
      let lowAt = -1;
      for (const k of list) {
        const sample = samples[k];
        if (sample.wet && !sample.outsideDomain) {
          const depth = sample.surfaceY - point[k * 3 + 1];
          if (depth > low) {
            low = depth;
            lowAt = k;
          }
        }
      }
      if (!(low > 0)) continue;
      let share = WOBBLE.rollWet;
      if (sized) {
        // The station's deadrise against the local surface: the board's lateral axis (rotation's first column) on the
        // surface's normal, (−∂η/∂x, 1, −∂η/∂z) normalised, as the buoyancy's own direction reads it.
        const sample = samples[lowAt];
        const r = this.rotation;
        const nl = Math.hypot(sample.slopeX, 1, sample.slopeZ);
        const across = Math.abs(-r[0] * sample.slopeX + r[3] - r[6] * sample.slopeZ) / nl;
        const roll = Math.asin(Math.min(1, across));
        // The planing share on the keel's depth: 0 at rest, ≈1 planing (`HULL_BUOYANCY`'s group).
        const { arm, velocity: v, angularVelocity: w } = this;
        const rx = arm[lowAt * 3];
        const ry = arm[lowAt * 3 + 1];
        const rz = arm[lowAt * 3 + 2];
        const ux = v.x + w.y * rz - w.z * ry - sample.flowX;
        const uy = v.y + w.z * rx - w.x * rz - sample.flowY;
        const uz = v.z + w.x * ry - w.y * rx - sample.flowZ;
        const vsq = ux * ux + uy * uy + uz * uz;
        const planing = vsq > 0 ? vsq / (vsq + WATER.gravity * low) : 0;
        share = railWetShare(roll) * planing;
        if (!(share > 0)) continue;
      }
      for (const k of list) {
        const sample = samples[k];
        if (sample.wet && !sample.outsideDomain) this.wetLift[k] = share * (low - (sample.surfaceY - point[k * 3 + 1]));
      }
    }
  }

  /** Step 3.8l: a world point's height in the board frame, its y (m), read-only. */
  heightOf(world: Readonly<Vec>): number {
    const r = this.rotation;
    return (world.x - this.position.x) * r[1] + (world.y - this.position.y) * r[4] + (world.z - this.position.z) * r[7] + this.shape.centerOfMass.y;
  }

  /** Step 3.8l: a world point's place along the board, the board frame's z (m), read-only (`toLocal`'s z without its scratch). */
  alongOf(world: Readonly<Vec>): number {
    const r = this.rotation;
    return (world.x - this.position.x) * r[2] + (world.y - this.position.y) * r[5] + (world.z - this.position.z) * r[8] + this.shape.centerOfMass.z;
  }

  /** Step 3.8l: one patch's explicit loads and places into `pitchCentres` (read-only; `patchForce`'s output as it is). */
  private pitchPatch(k: number, h: number, relative: Vec, force: PatchForce, ahead: number): void {
    const r = this.rotation;
    const ux = r[1];
    const uy = r[4];
    const uz = r[7];
    const sums = this.pitchSums;
    const at = this.alongBoard[k] - this.tailZ;
    const p = force.pressure;
    const lift = p.x * ux + p.y * uy + p.z * uz;
    sums[0] += h * lift;
    sums[1] += h * lift * (at + ahead);
    const b = force.buoyancy;
    const buoy = b.x * ux + b.y * uy + b.z * uz;
    if (buoy !== 0) {
      const c = this.centerOfMass;
      const bp = force.buoyancyPoint;
      const along = (bp.x - c.x) * r[2] + (bp.y - c.y) * r[5] + (bp.z - c.z) * r[8] + this.massZ - this.tailZ;
      sums[2] += h * buoy;
      sums[3] += h * buoy * along;
    }
    if (lift > 0) {
      const nx = this.normal[k * 3];
      const ny = this.normal[k * 3 + 1];
      const nz = this.normal[k * 3 + 2];
      const speed = Math.sqrt(relative.x * relative.x + relative.y * relative.y + relative.z * relative.z);
      if (speed > 0) {
        const into = Math.max(-1, Math.min(1, (relative.x * nx + relative.y * ny + relative.z * nz) / speed));
        sums[14] += h * lift * Math.asin(into);
        sums[15] += h * lift;
      }
    }
  }

  /**
   * Step 3.8l: the rider's own share of the pitch ledger, booked by `AttachedRider.finish` after the solve: the moment
   * of its contact impulse on the board (`−arm × J`, N·m·s on the ledger's axis), the pitch hip's couple (N·m·s), and
   * the feet's normal and shear impulses (N·s along the board's up and forward) with the centre of pressure, the body's
   * centre of mass and the stance point, each along the board in the board frame (z, m). Read-only.
   */
  bookPitchRider(feet: number, hip: number, normal: number, shear: number, cop: number, body: number, base: number, line: number, h: number, apart: boolean): void {
    this.pitch.feet += feet;
    this.pitch.hip += hip;
    const sums = this.pitchSums;
    sums[4] += normal;
    sums[5] += normal * (cop - this.tailZ);
    sums[6] += shear;
    sums[7] += h * (body - this.tailZ);
    sums[8] += h * (base - this.tailZ);
    sums[9] += h;
    sums[17] += normal * (line - this.tailZ);
    if (apart) this.pitchCentres.apart += 1;
  }

  /** Step 3.8l: the step closes: the ledger's entries become means over it, the centres load-weighted means. */
  private closePitch(inverseDt: number): void {
    const q = this.pitch;
    q.rider = q.total - (q.buoyancy + q.pressure + q.addedMass + q.radiation + q.friction + q.bed + q.fins + q.rails + q.froth + q.suction + q.gyro);
    q.couples = q.rider - q.feet - q.hip;
    for (const key of Object.keys(q) as (keyof BoardBody['pitch'])[]) q[key] *= inverseDt;
    const s = this.pitchSums;
    const c = this.pitchCentres;
    const ratio = (a: number, b: number) => (b !== 0 ? a / b : Number.NaN);
    c.lift = s[0] * inverseDt;
    c.liftAt = ratio(s[1], s[0]);
    c.buoy = s[2] * inverseDt;
    c.buoyAt = ratio(s[3], s[2]);
    c.feet = s[4] * inverseDt;
    c.feetAt = ratio(s[5], s[4]);
    c.shear = s[6] * inverseDt;
    c.body = ratio(s[7], s[9]);
    c.base = ratio(s[8], s[9]);
    c.standing = s[9] * inverseDt;
    c.line = ratio(s[17], s[4]);
    c.wetArea = s[10] * inverseDt;
    c.wetLength = s[11] * inverseDt;
    c.wetAft = ratio(s[12], s[16]);
    c.wetFore = ratio(s[13], s[16]);
    c.attack = (ratio(s[14], s[15]) * 180) / Math.PI;
  }

  private substep(h: number, water: SurfWater): void {
    this.lastSpan = this.substepSpan;
    this.substepSpan = h;
    this.updateRotation();
    const { count, arm, normal, point, samples, centerOfMass: c, velocity: v, angularVelocity: w } = this;
    let wetMin = Infinity;
    let wetMax = -Infinity;
    this.outsidePatches = 0;
    for (let k = 0; k < count; k += 1) {
      const r = this.rotateArray(this.local, k, this.armScratch);
      const n = this.rotateArray(this.localNormal, k, this.normalScratch);
      const o = k * 3;
      arm[o] = r.x; arm[o + 1] = r.y; arm[o + 2] = r.z;
      normal[o] = n.x; normal[o + 1] = n.y; normal[o + 2] = n.z;
      point[o] = c.x + r.x; point[o + 1] = c.y + r.y; point[o + 2] = c.z + r.z;
      const sample = feel(water, point[o], point[o + 1], point[o + 2], samples[k]);
      if (sample.outsideDomain) this.outsidePatches += 1;
      if (sample.wet && !sample.outsideDomain && wettedShare(sample.surfaceY - (c.y + r.y)) > 0) {
        wetMin = Math.min(wetMin, this.alongBoard[k]);
        wetMax = Math.max(wetMax, this.alongBoard[k]);
      }
    }
    // Step 3.8l's knob `rollWet` (0 off): each station's rolled bottom wets up toward its low edge (`wetLift`).
    // Step 3.8m (`railWet: 'on'`): the same, sized by roll, only while a rider stands (`liftWetting`).
    this.lifting = WOBBLE.rollWet > 0 || (this.railWet && (this.rider ? this.rider.attached && this.rider.upright : BoardBody.railWetRiderless));
    if (this.lifting) {
      this.liftWetting();
      for (let k = 0; k < count; k += 1) {
        const sample = samples[k];
        if (sample.wet && !sample.outsideDomain && wettedShare(sample.surfaceY - point[k * 3 + 1] + this.wetLift[k]) > 0) {
          wetMin = Math.min(wetMin, this.alongBoard[k]);
          wetMax = Math.max(wetMax, this.alongBoard[k]);
        }
      }
    }
    const wettedLength = wetMax >= wetMin ? wetMax - wetMin + this.stationLength : this.stationLength;
    this.steepNow = this.steep !== undefined && this.rider !== undefined && this.rider.attached && this.rider.upright;
    this.placePressure();
    if (this.hollow) this.placeHollow();
    if (this.steep && this.steepNow && this.steepColumn) {
      let area = 0;
      for (let k = 0; k < count; k += 1) if (samples[k].wet && !samples[k].outsideDomain) area += this.area[k] * wettedShare(samples[k].surfaceY - point[k * 3 + 1] + (this.lifting ? this.wetLift[k] : 0));
      this.steep.column = columnShare(wettedLength, area);
    }
    this.placeBand(h, wettedLength);
    // With the rigid rider on it (lying, climbing on, standing) the board keeps the hull law the rider was calibrated on:
    // a rigid body perched on a deep board is no physical pair (it is top-heavy; a real one moves), and its climb back
    // on leaned on that law's damping. The plate is the free board's, and the ducking board's under the two-body dive.
    const plateDepth = this.plate && this.plateAllowed && !this.rider?.attached ? this.plateDepth() : -Infinity;
    this.plateShareNow = submergedShare(plateDepth);
    this.radiationDepth = plateDepth > 0 ? Math.exp(-2 * RADIATED_WAVENUMBER * plateDepth) : 1;

    // Forces, torques about the centre of mass, and the implicit pressure matrix.
    const { system, rhs, force, patch } = this;
    system.fill(0);
    const totals = { bx: 0, by: 0, bz: 0, btx: 0, bty: 0, btz: 0, px: 0, py: 0, pz: 0, ptx: 0, pty: 0, ptz: 0, fx: 0, fy: 0, fz: 0, ftx: 0, fty: 0, ftz: 0, sx: 0, sy: 0, sz: 0, stx: 0, sty: 0, stz: 0 };
    // The band's own ledger this substep (`bandLedger`), so the round can read the suction and the band's share apart.
    const ledger = this.bandLedger;
    ledger.suction.set(0, 0, 0);
    ledger.pressure.set(0, 0, 0);
    ledger.wetFacets = 0;
    ledger.wetArea = 0;
    ledger.rollMoment = 0;
    // A roller's froth on the hull (below): its own ledger, 0 outside a lens.
    let frothX = 0;
    let frothZ = 0;
    let frothTx = 0;
    let frothTy = 0;
    let frothTz = 0;
    let submerged = 0;
    let wetted = 0;
    let waterX = 0;
    let waterY = 0;
    let waterZ = 0;
    let waterTx = 0;
    let waterTy = 0;
    let waterTz = 0;
    this.wallAny = false;
    for (let k = 0; k < count; k += 1) {
      const rx = arm[k * 3];
      const ry = arm[k * 3 + 1];
      const rz = arm[k * 3 + 2];
      const nx = normal[k * 3];
      const ny = normal[k * 3 + 1];
      const nz = normal[k * 3 + 2];
      const sample = samples[k];
      patch.position.x = point[k * 3];
      patch.position.y = point[k * 3 + 1];
      patch.position.z = point[k * 3 + 2];
      patch.normal.x = nx;
      patch.normal.y = ny;
      patch.normal.z = nz;
      patch.area = this.area[k];
      patch.thickness = this.thickness[k];
      if (this.bandSide[k] !== 0) {
        const up = this.rotateArray(this.localUp, k, this.upScratch);
        const band = this.bandPatch;
        band.faceArea = this.bandFace[k];
        band.up.x = up.x;
        band.up.y = up.y;
        band.up.z = up.z;
        band.tangent.x = this.rotation[2];
        band.tangent.y = this.rotation[5];
        band.tangent.z = this.rotation[8];
        band.gate = this.bandGate[k];
        patch.band = band;
      } else patch.band = undefined;
      const { relative } = this;
      relative.x = v.x + w.y * rz - w.z * ry - sample.flowX;
      relative.y = v.y + w.z * rx - w.x * rz - sample.flowY;
      relative.z = v.z + w.x * ry - w.y * rx - sample.flowZ;
      // Under water (duck-two-body): the whole board is a submerged plate as far as its shallowest face is under
      // (`plateDepth`, from the patches sampled above), never a buried rail or a deep tail of a board still in the surface.
      const share = this.plateShareNow;
      this.plateShare[k] = share;
      const deckWet = this.hollowOpen ? this.hollowWetAt(this.alongBoard[k], sample.surfaceY - (patch.position.y - ny * patch.thickness), sample) : 1;
      if (this.lifting || WOBBLE.buoyColumn >= 0 || this.steepNow) {
        // Step 3.8l's knobs: the rolled bottom's wetting lift, and the column under the deck while a rider stands (W1s);
        // step 3.8m's `railWet` takes the lift's path.
        const column = WOBBLE.buoyColumn >= 0 && this.rider?.attached && this.rider.upright ? WOBBLE.buoyColumn : -1;
        patchForce(patch, sample, relative, wettedLength, force, this.pressureScale[k], share, deckWet, this.steepNow ? Math.max(this.buoyHull, this.steepSquare) : this.buoyHull, this.lifting ? this.wetLift[k] : 0, column, this.steepNow ? this.steep : undefined);
      } else patchForce(patch, sample, relative, wettedLength, force, this.pressureScale[k], share, deckWet, this.buoyHull);
      submerged += force.submerged * patch.area * patch.thickness;
      wetted += force.wettedArea;
      const b = force.buoyancy;
      const bx = force.buoyancyPoint.x - c.x;
      const by = force.buoyancyPoint.y - c.y;
      const bz = force.buoyancyPoint.z - c.z;
      totals.bx += b.x;
      totals.by += b.y;
      totals.bz += b.z;
      totals.btx += by * b.z - bz * b.y;
      totals.bty += bz * b.x - bx * b.z;
      totals.btz += bx * b.y - by * b.x;
      const p = force.pressure;
      const ahead = this.steepNow ? this.pressureAhead[k] * force.rootShare : 0;
      if (BoardBody.pitchLedger) this.pitchPatch(k, h, relative, force, ahead);
      totals.px += p.x;
      totals.py += p.y;
      totals.pz += p.z;
      totals.ptx += ry * p.z - rz * p.y;
      totals.pty += rz * p.x - rx * p.z;
      totals.ptz += rx * p.y - ry * p.x;
      let hx = rx;
      let hy = ry;
      let hz = rz;
      if (ahead !== 0) {
        const r = this.rotation;
        hx += ahead * r[2];
        hy += ahead * r[5];
        hz += ahead * r[8];
        totals.ptx += ahead * (r[5] * p.z - r[8] * p.y);
        totals.pty += ahead * (r[8] * p.x - r[2] * p.z);
        totals.ptz += ahead * (r[2] * p.y - r[5] * p.x);
      }
      const q = force.suction;
      if (q.x !== 0 || q.y !== 0 || q.z !== 0) {
        totals.sx += q.x;
        totals.sy += q.y;
        totals.sz += q.z;
        totals.stx += ry * q.z - rz * q.y;
        totals.sty += rz * q.x - rx * q.z;
        totals.stz += rx * q.y - ry * q.x;
        ledger.suction.x += q.x;
        ledger.suction.y += q.y;
        ledger.suction.z += q.z;
        // Positive meaning the suction is taking the board further over onto the buried rail, about the board's own axis.
        ledger.rollMoment += (ry * q.z - rz * q.y) * this.rotation[2] + (rz * q.x - rx * q.z) * this.rotation[5] + (rx * q.y - ry * q.x) * this.rotation[8];
      }
      if (this.bandSide[k] !== 0 && force.wettedArea > 0) {
        ledger.wetFacets += 1;
        ledger.wetArea += force.wettedArea;
        ledger.pressure.x += p.x;
        ledger.pressure.y += p.y;
        ledger.pressure.z += p.z;
      }
      const f = force.friction;
      totals.fx += f.x;
      totals.fy += f.y;
      totals.fz += f.z;
      totals.ftx += ry * f.z - rz * f.y;
      totals.fty += rz * f.x - rx * f.z;
      totals.ftz += rx * f.y - ry * f.x;
      this.reaction[k * 3] += (b.x + p.x + f.x + q.x) * h;
      this.reaction[k * 3 + 1] += (b.y + p.y + f.y + q.y) * h;
      this.reaction[k * 3 + 2] += (b.z + p.z + f.z + q.z) * h;
      // Froth drag, its own ledger (`forces.froth`, `work.froth`): in a roller lens's footprint only (the Canyon roller
      // lens, S3; the owner's decision of 2026-10-07, option B; provisional). A stand-in for the turbulence the thin lens
      // cannot represent: a board in whitewater is surrounded by turbulent, aerated water travelling with the bore, and
      // that froth holds back a board that outruns it. It is one-sided (the advisor, 2026-10-07): a board slower than the
      // roller's water is already pushed by the lens's unsheltered flow on the body and by the hull's forces, so a
      // symmetric drag would count that push twice. So only the board's speed past the lens's water, along its flow, is
      // dragged, linearly, scaled by the lens's development and the wetted hull. Nothing outside a lens.
      // Where it holds froth (bottom-stop, 2026-10-29, after the water-physics advisor's ruling of that day), with the
      // lens's fields (`?froth=old`, or a water that leaves them out: as before, in full anywhere in the footprint):
      // - a young roller reaches only so far down the face, the further the more developed (ξ ≤ g; spillers' rollers
      //   grow to their full length over 5–8 breaker depths, Svendsen 1984; Duncan's steady ones cover ~60 % of the face);
      // - the board is held back only past the roller's own water, c·n̂ (not the g-blended flow, slower in a young lens);
      // - never harder than the roller's grip on the face there, ρ(1 − ᾱ)·g·t·sin θ (Duncan's shear, Martins et al. 2018
      //   eq. 1), a few tens to a hundred Pa where it is thin;
      // - and only on the share of the patch's depth the lens covers (a hull below it runs in green water).
      // Dragged in full down to a young lens's toe, past its g-blended flow and without a cap, a straight-in rider on the
      // lower half of a Big face was braked at 0.3–0.55 body weights by froth that is not drawn there, and thrown; the
      // bare board then stopped dead (about 11 g).
      const reached = sample.lensReach === undefined || sample.lensScale === undefined || sample.lensReach <= sample.lensScale;
      if (sample.lensScale !== undefined && sample.lensScale > 0 && reached) {
        const wettedHere = force.wettedArea + force.deckWettedArea;
        const ownX = sample.lensSpeedX ?? sample.lensFlowX!;
        const ownZ = sample.lensSpeedZ ?? sample.lensFlowZ!;
        const flow = Math.sqrt(ownX * ownX + ownZ * ownZ);
        const ex = flow > 0 ? ownX / flow : 0;
        const ez = flow > 0 ? ownZ / flow : 0;
        const ahead = Math.max(0, (relative.x + sample.flowX - ownX) * ex + (relative.z + sample.flowZ - ownZ) * ez);
        let drag: number;
        let dx: number;
        let dz: number;
        if (sample.lensGrip === undefined) {
          // As before: N·s/m on the speed past the lens's water.
          drag = FROTH_DRAG * sample.lensScale * wettedHere;
          dx = ahead * ex;
          dz = ahead * ez;
        } else {
          // N, along the roller's own direction.
          drag = frothStress(sample, ahead, sample.surfaceY - point[k * 3 + 1]) * wettedHere;
          dx = ex;
          dz = ez;
        }
        if (drag > 0 && ahead > 0) {
          const fx = -drag * dx;
          const fz = -drag * dz;
          frothX += fx;
          frothZ += fz;
          frothTx += ry * fz;
          frothTy += rz * fx - rx * fz;
          frothTz += -ry * fx;
          this.reaction[k * 3] += fx * h;
          this.reaction[k * 3 + 2] += fz * h;
        }
      }
      this.meanPosition[k * 2] += patch.position.x * h;
      this.meanPosition[k * 2 + 1] += patch.position.z * h;
      // Planing pressure acts along the normal (generalized direction [n, r × n]),
      // linearly implicit.
      const damping = force.pressureDamping * h;
      this.damping[k] = damping;
      if (damping > 0) {
        const a = this.direction;
        a[0] = nx;
        a[1] = ny;
        a[2] = nz;
        a[3] = hy * nz - hz * ny;
        a[4] = hz * nx - hx * nz;
        a[5] = hx * ny - hy * nx;
        addSquare(system, damping, a);
      }
      // The water's inertia answers the patch's motion into the local surface, along
      // its sampled normal ν (generalized direction [ν, r × ν]), over
      // the patch's projection on it: added mass, water entry and radiation, all
      // implicit. Planing and sliding along a face move no point into the surface,
      // so they leave the lift to the pressure.
      // Bounded slopes describe buoyancy's height graph; they lose a fold's actual normal.
      const ux = sample.normalX;
      const uy = sample.normalY;
      const uz = sample.normalZ;
      this.surfaceNormal[k * 3] = ux;
      this.surfaceNormal[k * 3 + 1] = uy;
      this.surfaceNormal[k * 3 + 2] = uz;
      const projection = Math.abs(nx * ux + ny * uy + nz * uz);
      // Water entry in a roller lens's footprint (the Canyon roller lens, S3; the owner's decision of 2026-10-07,
      // option B; provisional): a board landing on the roller meets aerated water travelling with the bore, not still
      // green water, so its entry and radiation are taken against the lens's own surface water (its flow along the
      // shore and across it; its vertical, the water's own less g of it), at the mixture's density, (1 − α)ρ, where the
      // hull enters. Anywhere else, as before.
      const entryLens = sample.lensScale !== undefined;
      const froth = entryLens ? 1 - (sample.voidFraction ?? 0) : 1;
      // The strip's one-sided added mass, at any depth; under water the plate's other side is added below (`plateInertia`).
      const addedMass = entryLens
        ? froth * this.addedMassPerArea[k] * (force.wettedArea + force.deckWettedArea) * projection
        : this.addedMassPerArea[k] * (force.wettedArea + force.deckWettedArea) * projection;
      // Its waves are radiated from below the surface: weaker the deeper, as e^(−2kd) (`RADIATED_WAVENUMBER`).
      const radiation = this.radiationDepth * (entryLens ? froth * this.radiationPerArea[k] * force.wettedArea * projection : this.radiationPerArea[k] * force.wettedArea * projection);
      const intoSurface = entryLens
        ? (relative.x + sample.flowX - sample.lensFlowX!) * ux + (relative.y + sample.lensScale! * sample.flowY) * uy
          + (relative.z + sample.flowZ - sample.lensFlowZ!) * uz
        : relative.x * ux + relative.y * uy + relative.z * uz;
      // Water entry (von Kármán): added mass gained this substep meets the patch inelastically.
      const entrained = Math.max(0, addedMass - this.previousAddedMass[k]);
      this.previousAddedMass[k] = addedMass;
      this.addedMass[k] = addedMass;
      this.entrained[k] = entrained;
      this.radiation[k] = radiation;
      this.surfaceSpeed[k] = intoSurface;
      const push = -(h * radiation + entrained) * intoSurface;
      const cx = ry * uz - rz * uy;
      const cy = rz * ux - rx * uz;
      const cz = rx * uy - ry * ux;
      waterX += push * ux;
      waterY += push * uy;
      waterZ += push * uz;
      waterTx += push * cx;
      waterTy += push * cy;
      waterTz += push * cz;
      const inertia = h * radiation + addedMass + entrained;
      if (inertia > 0) {
        const a = this.direction;
        a[0] = ux;
        a[1] = uy;
        a[2] = uz;
        a[3] = cx;
        a[4] = cy;
        a[5] = cz;
        addSquare(system, inertia, a);
      }
      // Ruling 3 (`WATER_INERTIA`): in the case's wall water, the water's own acceleration on the added mass, along ν.
      if (sample.wallWater || sample.flowAccelX !== undefined) {
        const push = (sample.flowAccelX !== undefined
          ? this.waterAccel(k, sample, h, ux, uy, uz)
          : sample.wallFollow ? this.wallFollowing(k, sample, water, ux, uy, uz) : this.wallInertia(k, sample, h, ux, uy, uz)) * addedMass * h;
        this.wallPush[k] = push;
        waterX += push * ux;
        waterY += push * uy;
        waterZ += push * uz;
        waterTx += push * cx;
        waterTy += push * cy;
        waterTz += push * cz;
        // Ruling 3's wall push is the one `waterT` entry with no settle-loop twin, so the roll ledger books it here.
        if (BoardBody.rollLedger) this.roll.addedMass += push * this.rollOf(cx, cy, cz);
        if (BoardBody.pitchLedger) this.pitch.addedMass += push * this.pitchOf(cx, cy, cz);
        // Step 3.6c: the closed yaw ledger books it here as well (`yawLedgerClosed`).
        if (BoardBody.yawLedger && BoardBody.yawLedgerClosed) {
          this.yaw.addedMass += push * cy;
          this.yaw.duplicate -= push * cy;
        }
        this.reaction[k * 3] += push * ux;
        this.reaction[k * 3 + 1] += push * uy;
        this.reaction[k * 3 + 2] += push * uz;
      } else if (this.wallSeen[k] !== 0) {
        this.wallSeen[k] = 0;
        this.wallPush[k] = 0;
        this.wallAccel[3 * k] = 0;
        this.wallAccel[3 * k + 1] = 0;
        this.wallAccel[3 * k + 2] = 0;
      }
    }
    this.submergedVolume = submerged;
    this.wettedArea = wetted;
    if (BoardBody.pitchLedger) {
      const sums = this.pitchSums;
      sums[10] += h * wetted;
      sums[11] += h * wettedLength;
      if (wetMax >= wetMin) {
        sums[12] += h * (wetMin - this.stationLength / 2 - this.tailZ);
        sums[13] += h * (wetMax + this.stationLength / 2 - this.tailZ);
        sums[16] += h;
      }
    }
    this.plateInertia(system);
    if (this.wallAny) {
      waterX += this.plateWall[0];
      waterY += this.plateWall[1];
      waterZ += this.plateWall[2];
      waterTx += this.plateWall[3];
      waterTy += this.plateWall[4];
      waterTz += this.plateWall[5];
      if (BoardBody.rollLedger) this.roll.addedMass += this.rollOf(this.plateWall[3], this.plateWall[4], this.plateWall[5]);
      if (BoardBody.pitchLedger) this.pitch.addedMass += this.pitchOf(this.plateWall[3], this.plateWall[4], this.plateWall[5]);
      // Step 3.6c: the closed yaw ledger books it here as well (`yawLedgerClosed`).
      if (BoardBody.yawLedger && BoardBody.yawLedgerClosed) {
        this.yaw.addedMass += this.plateWall[4];
        this.yaw.duplicate -= this.plateWall[4];
      }
    }
    this.applyFoils(h, water, system);
    const ft = this.foilTotals;

    const I = this.worldInertia;
    const Iw = [I[0] * w.x + I[1] * w.y + I[2] * w.z, I[3] * w.x + I[4] * w.y + I[5] * w.z, I[6] * w.x + I[7] * w.y + I[8] * w.z];
    const gyro = this.loose && w.lengthSq() > FAST_SPIN * FAST_SPIN ? this.ownTwist(h, Iw) : [w.y * Iw[2] - w.z * Iw[1], w.z * Iw[0] - w.x * Iw[2], w.x * Iw[1] - w.y * Iw[0]];
    const weight = -this.mass * WATER.gravity;
    rhs[0] = h * (totals.bx + totals.px + totals.sx + totals.fx + ft[0] + ft[6]) + waterX;
    rhs[1] = h * (weight + totals.by + totals.py + totals.sy + totals.fy + ft[1] + ft[7]) + waterY;
    rhs[2] = h * (totals.bz + totals.pz + totals.sz + totals.fz + ft[2] + ft[8]) + waterZ;
    rhs[3] = h * (totals.btx + totals.ptx + totals.stx + totals.ftx + ft[3] + ft[9] - gyro[0]) + waterTx;
    rhs[4] = h * (totals.bty + totals.pty + totals.sty + totals.fty + ft[4] + ft[10] - gyro[1]) + waterTy;
    rhs[5] = h * (totals.btz + totals.ptz + totals.stz + totals.ftz + ft[5] + ft[11] - gyro[2]) + waterTz;
    if (frothX !== 0 || frothZ !== 0) {
      rhs[0] += h * frothX;
      rhs[2] += h * frothZ;
      rhs[3] += h * frothTx;
      rhs[4] += h * frothTy;
      rhs[5] += h * frothTz;
    }
    if (bankLedger.on) {
      // **Step 3.3l, the bank ledger**: the board's own rows of `b`, split by source, exactly as the six lines above
      // sum them. Recomputed rather than threaded through those lines, so the shipped arithmetic above is untouched
      // and its floating-point order is the same with the ledger on and off (`bankLedger.test.ts`).
      bankLedger.beginSubstep();
      bankLedger.bookBoard('weight', 0, h * weight, 0, 0, 0, 0);
      bankLedger.bookBoard('buoyancy', h * totals.bx, h * totals.by, h * totals.bz, h * totals.btx, h * totals.bty, h * totals.btz);
      bankLedger.bookBoard('pressure', h * totals.px, h * totals.py, h * totals.pz, h * totals.ptx, h * totals.pty, h * totals.ptz);
      bankLedger.bookBoard('suction', h * totals.sx, h * totals.sy, h * totals.sz, h * totals.stx, h * totals.sty, h * totals.stz);
      bankLedger.bookBoard('friction', h * totals.fx, h * totals.fy, h * totals.fz, h * totals.ftx, h * totals.fty, h * totals.ftz);
      bankLedger.bookBoard('fins', h * ft[0], h * ft[1], h * ft[2], h * ft[3], h * ft[4], h * ft[5]);
      bankLedger.bookBoard('rails', h * ft[6], h * ft[7], h * ft[8], h * ft[9], h * ft[10], h * ft[11]);
      bankLedger.bookBoard('gyro', 0, 0, 0, -h * gyro[0], -h * gyro[1], -h * gyro[2]);
      bankLedger.bookBoard('addedMass', waterX, waterY, waterZ, waterTx, waterTy, waterTz);
      if (frothX !== 0 || frothZ !== 0) bankLedger.bookBoard('froth', h * frothX, 0, h * frothZ, h * frothTx, h * frothTy, h * frothTz);
    }
    if (BoardBody.yawLedger) {
      const y = this.yaw;
      y.buoyancy += h * totals.bty;
      y.pressure += h * totals.pty;
      y.friction += h * totals.fty;
      y.fins += h * ft[4];
      y.rails += h * ft[10];
      // Step 3.6c (`yawLedgerClosed`): the closed ledger leaves `waterTy` out (its wall and plate parts are booked at
      // their own sites) and books what it leaves out in `duplicate`.
      if (BoardBody.yawLedgerClosed) y.duplicate += waterTy;
      else y.addedMass += waterTy;
      y.froth += h * frothTy;
      y.gyro -= h * gyro[1];
    }
    if (BoardBody.rollLedger) {
      const q = this.roll;
      q.buoyancy += h * this.rollOf(totals.btx, totals.bty, totals.btz);
      q.pressure += h * this.rollOf(totals.ptx, totals.pty, totals.ptz);
      q.friction += h * this.rollOf(totals.ftx, totals.fty, totals.ftz);
      q.fins += h * this.rollOf(ft[3], ft[4], ft[5]);
      q.rails += h * this.rollOf(ft[9], ft[10], ft[11]);
      q.froth += h * this.rollOf(frothTx, frothTy, frothTz);
      q.gyro -= h * this.rollOf(gyro[0], gyro[1], gyro[2]);
      // **`waterT` is deliberately NOT booked here, and this is where the roll ledger departs from the yaw ledger.**
      // `waterT` holds the explicit half of the surface-normal push, `−(h·radiation + entrained)·intoSurface`, and the
      // settle loop's `radiated` and `inertia` already carry that same half: `radiated + inertia` works out to
      // `push − (D·Δu)_surface`, so booking `waterT` as well counts `push` twice. The yaw ledger does exactly that
      // (`y.addedMass += waterTy` beside its settle entries), and it is why its `rider` residual cannot close. Measured
      // here: a bare board heeled 20° in still water books `rider` = **0.086 N·m on a total of 0.463** with `waterT`
      // in, and **0.0000 on 0.463** with it out (step 3.3h's positive control, `rollLedger.test.ts`). The two `waterT`
      // entries that have no settle twin — ruling 3's wall push and `plateWall` — are booked at their own sites above.
    }
    if (BoardBody.pitchLedger) {
      // Step 3.8l, the pitch ledger: the roll ledger's explicit entries on the board's lateral axis, `waterT` left out
      // for the same reason (its settle twin carries it).
      const q = this.pitch;
      q.buoyancy += h * this.pitchOf(totals.btx, totals.bty, totals.btz);
      q.pressure += h * this.pitchOf(totals.ptx, totals.pty, totals.ptz);
      q.friction += h * this.pitchOf(totals.ftx, totals.fty, totals.ftz);
      q.fins += h * this.pitchOf(ft[3], ft[4], ft[5]);
      q.rails += h * this.pitchOf(ft[9], ft[10], ft[11]);
      q.froth += h * this.pitchOf(frothTx, frothTy, frothTz);
      q.gyro -= h * this.pitchOf(gyro[0], gyro[1], gyro[2]);
      // The bank ledger's pair attribution about the same axis (`bankLedger.pitch`), read in `coupleStanding`.
      if (bankLedger.on && bankLedger.pitch) bankLedger.setPitchAxis(-this.rotation[0], -this.rotation[3], -this.rotation[6]);
    }
    for (let i = 0; i < 3; i += 1) {
      system[i * 6 + i] += this.mass;
      for (let j = 0; j < 3; j += 1) system[(i + 3) * 6 + j + 3] += I[i * 3 + j];
    }
    // A rider joins the solve as a composite body; if its contact cannot give the
    // impulse that needs, the two are solved apart with the impulse it can give.
    const { rider } = this;
    if (rider?.attached) rider.prepare(h, this, water);
    // Step 3.9o (`frontPump`): the front pump's push along the heading, through the centre of mass. Off, nothing.
    if (rider?.attached && rider.frontPumping) rider.addFrontPump(rhs, h);
    // The new surfer standing free: its own yaw inertia turns with the board through the feet (step 3.2b; nothing otherwise).
    if (rider?.attached) rider.coupleYaw(system, rhs, this);
    if (rider?.attached && rider.ownBody) {
      // `lying: 'body'`: two bodies and what holds them together, solved in one go.
      rider.holdBoard(system, rhs, h);
    } else if (rider?.attached && rider.upright) {
      // Standing, the leg's rate is a seventh unknown and the bank's an eighth; the new surfer standing
      // (`rider: 'new'`), the body's speed along its forward axis a ninth (`StandingBody`).
      const n = rider.freeBody ? 9 : 8;
      const s8 = (n === 9 ? this.system9 : this.system8).fill(0);
      const r8 = (n === 9 ? this.rhs9 : this.rhs8).fill(0);
      for (let i = 0; i < 6; i += 1) {
        for (let j = 0; j < 6; j += 1) s8[i * n + j] = system[i * 6 + j];
        r8[i] = rhs[i];
      }
      rider.coupleStanding(s8, r8, h);
      solveLinear(s8, r8, n);
      // Step 3.3l: this file's own answer against the game's, on the rows the bank ledger reads (read-only).
      if (bankLedger.on) bankLedger.verify(r8);
      // `legPower: 'cap'` (ruling 27's A-lite), or the new surfer standing (its power window): a met contact over the
      // legs' power is solved apart too, and apart the board takes only what the legs transmit, within their power (`pushCapped`).
      if (rider.settleStanding(r8, h, this) && !(rider.powerCapped && rider.overPower(r8, h))) {
        for (let i = 0; i < 6; i += 1) rhs[i] = r8[i];
      } else if (rider.powerCapped) {
        // Step 3.3l: the standing system did not decide this substep, so its attribution does not describe it.
        if (bankLedger.on) bankLedger.apart += 1;
        this.pushCapped(system, rhs, rider, h);
      } else {
        if (bankLedger.on) bankLedger.apart += 1;
        rider.pushBoard(rhs);
        solve6(system, rhs);
      }
    } else if (rider?.attached) {
      this.systemCopy.set(system);
      this.rhsCopy.set(rhs);
      rider.couple(system, rhs, h);
      solve6(system, rhs);
      if (!rider.settle(rhs, h, this)) {
        system.set(this.systemCopy);
        rhs.set(this.rhsCopy);
        rider.pushBoard(rhs);
        solve6(system, rhs);
      }
    } else {
      solve6(system, rhs);
    }
    const dvx = rhs[0], dvy = rhs[1], dvz = rhs[2], dwx = rhs[3], dwy = rhs[4], dwz = rhs[5];

    const avx = v.x + dvx / 2;
    const avy = v.y + dvy / 2;
    const avz = v.z + dvz / 2;
    const awx = w.x + dwx / 2;
    const awy = w.y + dwy / 2;
    const awz = w.z + dwz / 2;
    // Patch by patch, the implicit impulses: the rest of the planing pressure along
    // the normal, and all of the radiation, added mass and entry vertically.
    for (let k = 0; k < count; k += 1) {
      const damping = this.damping[k];
      const radiation = this.radiation[k];
      const addedMass = this.addedMass[k];
      const entrained = this.entrained[k];
      if (!(damping > 0) && !(radiation > 0) && !(addedMass > 0)) continue;
      const rx = arm[k * 3];
      const ry = arm[k * 3 + 1];
      const rz = arm[k * 3 + 2];
      const nx = normal[k * 3];
      const ny = normal[k * 3 + 1];
      const nz = normal[k * 3 + 2];
      const cx = ry * nz - rz * ny;
      const cy = rz * nx - rx * nz;
      const cz = rx * ny - ry * nx;
      const change = dvx * nx + dvy * ny + dvz * nz + dwx * cx + dwy * cy + dwz * cz;
      const mean = avx * nx + avy * ny + avz * nz + awx * cx + awy * cy + awz * cz;
      const pressure = -damping * change;
      const ux = this.surfaceNormal[k * 3];
      const uy = this.surfaceNormal[k * 3 + 1];
      const uz = this.surfaceNormal[k * 3 + 2];
      const sx = ry * uz - rz * uy;
      const sy = rz * ux - rx * uz;
      const sz = rx * uy - ry * ux;
      const surfaceChange = dvx * ux + dvy * uy + dvz * uz + dwx * sx + dwy * sy + dwz * sz;
      const surfaceMean = avx * ux + avy * uy + avz * uz + awx * sx + awy * sy + awz * sz;
      const radiated = -h * radiation * (this.surfaceSpeed[k] + surfaceChange);
      const inertia = -addedMass * surfaceChange - entrained * (this.surfaceSpeed[k] + surfaceChange);
      const water = radiated + inertia;
      this.work.pressure += pressure * mean;
      this.work.radiation += radiated * surfaceMean;
      this.work.addedMass += inertia * surfaceMean;
      if (this.wallAny && this.samples[k].wallWater) {
        // Ruling 3's push (`WATER_INERTIA`), already in the solve and the water's reaction: its ledgers.
        const push = this.wallPush[k];
        this.work.addedMass += push * surfaceMean;
        this.forces.addedMass.x += push * ux;
        this.forces.addedMass.y += push * uy;
        this.forces.addedMass.z += push * uz;
      }
      this.forces.pressure.x += pressure * nx;
      this.forces.pressure.y += pressure * ny;
      this.forces.pressure.z += pressure * nz;
      this.forces.radiation.x += radiated * ux;
      this.forces.radiation.y += radiated * uy;
      this.forces.radiation.z += radiated * uz;
      this.forces.addedMass.x += inertia * ux;
      this.forces.addedMass.y += inertia * uy;
      this.forces.addedMass.z += inertia * uz;
      if (BoardBody.yawLedger) {
        this.yaw.pressure += pressure * cy;
        this.yaw.radiation += radiated * sy;
        this.yaw.addedMass += inertia * sy;
      }
      if (BoardBody.rollLedger) {
        this.roll.pressure += pressure * this.rollOf(cx, cy, cz);
        this.roll.radiation += radiated * this.rollOf(sx, sy, sz);
        this.roll.addedMass += inertia * this.rollOf(sx, sy, sz);
      }
      if (BoardBody.pitchLedger) {
        this.pitch.pressure += pressure * this.pitchOf(cx, cy, cz);
        this.pitch.radiation += radiated * this.pitchOf(sx, sy, sz);
        this.pitch.addedMass += inertia * this.pitchOf(sx, sy, sz);
        // The implicit pressure's normal load and its place, into the pressure's centre (`pitchCentres.lift`).
        const lift = pressure * (nx * this.rotation[1] + ny * this.rotation[4] + nz * this.rotation[7]);
        this.pitchSums[0] += lift;
        this.pitchSums[1] += lift * (this.alongBoard[k] - this.tailZ);
      }
      this.reaction[k * 3] += pressure * nx + water * ux;
      this.reaction[k * 3 + 1] += pressure * ny + water * uy;
      this.reaction[k * 3 + 2] += pressure * nz + water * uz;
    }

    this.settlePlate(dvx, dvy, dvz, dwx, dwy, dwz, avx, avy, avz, awx, awy, awz);
    this.settleFoils(h, rhs, avx, avy, avz, awx, awy, awz);
    this.work.gravity += h * weight * avy;
    this.work.buoyancy += h * (totals.bx * avx + totals.by * avy + totals.bz * avz + totals.btx * awx + totals.bty * awy + totals.btz * awz);
    this.work.pressure += h * (totals.px * avx + totals.py * avy + totals.pz * avz + totals.ptx * awx + totals.pty * awy + totals.ptz * awz);
    this.work.friction += h * (totals.fx * avx + totals.fy * avy + totals.fz * avz + totals.ftx * awx + totals.fty * awy + totals.ftz * awz);
    this.forces.buoyancy.x += h * totals.bx;
    this.forces.buoyancy.y += h * totals.by;
    this.forces.buoyancy.z += h * totals.bz;
    this.forces.pressure.x += h * totals.px;
    this.forces.pressure.y += h * totals.py;
    this.forces.pressure.z += h * totals.pz;
    this.forces.friction.x += h * totals.fx;
    this.forces.friction.y += h * totals.fy;
    this.forces.friction.z += h * totals.fz;
    if (totals.sx !== 0 || totals.sy !== 0 || totals.sz !== 0) {
      this.work.suction += h * (totals.sx * avx + totals.sy * avy + totals.sz * avz + totals.stx * awx + totals.sty * awy + totals.stz * awz);
      this.forces.suction.x += h * totals.sx;
      this.forces.suction.y += h * totals.sy;
      this.forces.suction.z += h * totals.sz;
      // `h *` as every other entry has it (step 3.2v): without it this one entry accumulates a torque rather than an
      // angular impulse and the `/ dt` below leaves it a factor `substeps` too large. Ledger only — `yawLedger` is off
      // in the game — and it never showed because the suction measures 0.0 N through every ride (Part 19 §1 item 2).
      if (BoardBody.yawLedger) this.yaw.suction += h * totals.sty;
      if (BoardBody.rollLedger) this.roll.suction += h * this.rollOf(totals.stx, totals.sty, totals.stz);
      if (BoardBody.pitchLedger) this.pitch.suction += h * this.pitchOf(totals.stx, totals.sty, totals.stz);
    }
    if (frothX !== 0 || frothZ !== 0) {
      this.work.froth += h * (frothX * avx + frothZ * avz + frothTx * awx + frothTy * awy + frothTz * awz);
      this.forces.froth.x += h * frothX;
      this.forces.froth.z += h * frothZ;
    }
    if (BoardBody.yawLedger) this.yaw.total += I[3] * dwx + I[4] * dwy + I[5] * dwz;
    // Step 3.8l: the same angular impulse on the pitch ledger's datum.
    if (BoardBody.pitchLedger) {
      this.pitch.total += this.pitchOf(
        I[0] * dwx + I[1] * dwy + I[2] * dwz,
        I[3] * dwx + I[4] * dwy + I[5] * dwz,
        I[6] * dwx + I[7] * dwy + I[8] * dwz,
      );
    }
    // The board's own angular impulse about its long axis: (I·Δω) resolved on the roll ledger's datum.
    if (BoardBody.rollLedger) {
      this.roll.total += this.rollOf(
        I[0] * dwx + I[1] * dwy + I[2] * dwz,
        I[3] * dwx + I[4] * dwy + I[5] * dwz,
        I[6] * dwx + I[7] * dwy + I[8] * dwz,
      );
    }
    v.x += dvx;
    v.y += dvy;
    v.z += dvz;
    w.x += dwx;
    w.y += dwy;
    w.z += dwz;

    this.resolveBed(h);

    c.addScaledVector(v, h);
    const spin = this.spin.set(w.x * h * 0.5, w.y * h * 0.5, w.z * h * 0.5, 0).multiply(this.orientation);
    const q = this.orientation;
    q.set(q.x + spin.x, q.y + spin.y, q.z + spin.z, q.w + spin.w).normalize();
    this.updateRotation();
    this.syncPosition();
    if (rider?.attached) rider.finish(h, this);
  }

  /**
   * `legPower: 'cap'` (ruling 27's A-lite), the standing rider and the board solved apart: the board keeps its own water
   * forces and takes from the feet only what the legs give, resisting freely but pushing only with the leg's own force
   * and within the legs' power (`AttachedRider.limitPush`). The solve is linear in the push, so the board's response to a
   * share of it is the same share between its responses to none of it and to all of it.
   */
  private pushCapped(system: Float64Array, rhs: Float64Array, rider: AttachedRider, h: number): void {
    this.systemCopy.set(system);
    this.rhsCopy.set(rhs);
    rider.pushBoard(rhs);
    solve6(system, rhs);
    if (rider.pushKept(rhs, h)) return;
    const base = this.rhsCopy;
    system.set(this.systemCopy);
    rider.pushDrives(base);
    solve6(system, base);
    const share = rider.limitPush(base, rhs, h);
    for (let i = 0; i < 6; i += 1) rhs[i] = base[i] + share * (rhs[i] - base[i]);
  }

  /**
   * Where each patch sits in the planing pressure distribution: along each strip,
   * from the end the flow meets first, behind its spray root (`planingScales`).
   */
  private placePressure(): void {
    const { samples, point, arm, velocity: v, angularVelocity: w, rotation: r } = this;
    let flowX = 0;
    let flowY = 0;
    let flowZ = 0;
    let shares = 0;
    for (let k = 0; k < this.count; k += 1) {
      const sample = samples[k];
      const share = sample.wet && !sample.outsideDomain
        ? (this.lifting ? wettedShare(sample.surfaceY - point[k * 3 + 1] + this.wetLift[k]) : wettedShare(sample.surfaceY - point[k * 3 + 1])) : 0;
      if (!(share > 0)) continue;
      shares += share;
      const rx = arm[k * 3];
      const ry = arm[k * 3 + 1];
      const rz = arm[k * 3 + 2];
      flowX += share * (v.x + w.y * rz - w.z * ry - sample.flowX);
      flowY += share * (v.y + w.z * rx - w.x * rz - sample.flowY);
      flowZ += share * (v.z + w.x * ry - w.y * rx - sample.flowZ);
    }
    this.pressureScale.fill(1);
    this.pressureAhead.fill(0);
    const speed = Math.hypot(flowX, flowY, flowZ);
    this.alongFlow = 0;
    if (!(speed > 0)) return;
    // The board's long axis is the rotation's third column.
    const along = (flowX * r[2] + flowY * r[5] + flowZ * r[8]) / speed;
    this.alongFlow = (along * speed) / shares;
    const noseFirst = along > 0;
    for (const strip of this.strips) {
      const n = strip.length;
      for (let i = 0; i < n; i += 1) {
        const k = strip[noseFirst ? n - 1 - i : i];
        const sample = samples[k];
        this.stripShares[i] = sample.wet && !sample.outsideDomain
          ? (this.lifting ? wettedShare(sample.surfaceY - point[k * 3 + 1] + this.wetLift[k]) : wettedShare(sample.surfaceY - point[k * 3 + 1])) : 0;
        this.stripBeams[i] = this.beam[k];
      }
      planingScales(this.stripShares, this.stationLength, this.stripBeams, along * along, this.stripScales, this.steepNow ? this.steepFall : 0.5, this.stripAhead);
      for (let i = 0; i < n; i += 1) {
        const k = strip[noseFirst ? n - 1 - i : i];
        this.pressureScale[k] = this.stripScales[i];
        this.pressureAhead[k] = noseFirst ? this.stripAhead[i] : -this.stripAhead[i];
      }
    }
  }

  /**
   * The rail band's suction gate this substep, per station and per rail (step 3.2u; `RAIL_SUCTION` and `RAIL_LATCH`).
   * Walking each station's band facets:
   * - a facet is **leeward** where the flow has turned past it, `v_rel · n < 0`; the station's wetted leeward arc is
   *   the sweep's share those facets hold, and the gate opens over `arcMin`…`arcFull` of it;
   * - the **air path** is this rail buried while the other one's band is out of the water — the same test
   *   `placeHollow` makes for the deck, taken on the band itself so it does not need `deckHollow: 'on'`;
   * - **Taylor's condition**, that the body-driven downward acceleration u²/c beat g, which for our wetted lengths is
   *   satisfied above about 3 m/s: it gates a slow drift, not surfing;
   * - the **latch**: the rail ventilates when the suction the flow asks for passes Breslin's sustainable line
   *   (`RAIL_SUCTION.cap`) with the arc past inception and an air path, and re-wets when it falls back under, both
   *   through a first-order lag of `RAIL_LATCH.lag`.
   * `bandLedger.maxNormalX` is filled whether or not the suction is on: it is 0 on a flat board by construction, so it
   * is the advisor's own build check — below 0.5 the band is not wetted or not resolved, which is a bug and not physics.
   */
  private placeBand(h: number, wettedLength: number): void {
    const L = this.bandLedger;
    L.maxNormalX = 0;
    L.wetFacets = 0;
    L.wetArea = 0;
    L.cappedShare = 0;
    L.pressurePa = 0;
    L.capPa = 0;
    L.ventedShare = 0;
    if (!this.band) return;
    const { samples, point, arm, normal, velocity: v, angularVelocity: w, rotation: r } = this;
    for (let k = 0; k < this.count; k += 1) {
      const sample = samples[k];
      if (!sample.wet || sample.outsideDomain) continue;
      if (wettedShare(sample.surfaceY - point[k * 3 + 1]) > 0) L.maxNormalX = Math.max(L.maxNormalX, Math.abs(normal[k * 3]));
    }
    this.bandGate.fill(0);
    if (!this.suctionOn) return;
    // The board's long axis, the rotation's third column: the rail's own direction, which fixes the cross-plane.
    const tx = r[2];
    const ty = r[5];
    const tz = r[8];
    const taylor = Math.sqrt(WATER.gravity * Math.max(0.2, wettedLength));
    const gate = [0, 0];
    let sides = 0;
    let ventedSum = 0;
    let capped = 0;
    let facets = 0;
    let pressureSum = 0;
    let capSum = 0;
    for (let st = 0; st < this.bandStation.length; st += 1) {
      const list = this.bandStation[st];
      if (list.length === 0) continue;
      const wet = [0, 0];
      const lee = [0, 0];
      const dry = [0, 0];
      const asked = [0, 0];
      const limit = [0, 0];
      const fastest = [0, 0];
      let sweep = 0;
      for (const k of list) {
        const side = this.bandSide[k] > 0 ? 1 : 0;
        sweep = this.bandSweep[k];
        const sample = samples[k];
        const depth = sample.wet && !sample.outsideDomain ? sample.surfaceY - point[k * 3 + 1] : -Infinity;
        if (!(wettedShare(depth) > 0)) {
          dry[side] += 1;
          continue;
        }
        wet[side] += 1;
        const rx = arm[k * 3];
        const ry = arm[k * 3 + 1];
        const rz = arm[k * 3 + 2];
        const ux = v.x + w.y * rz - w.z * ry - sample.flowX;
        const uy = v.y + w.z * rx - w.x * rz - sample.flowY;
        const uz = v.z + w.x * ry - w.y * rx - sample.flowZ;
        if (ux * normal[k * 3] + uy * normal[k * 3 + 1] + uz * normal[k * 3 + 2] >= 0) continue;
        lee[side] += 1;
        const speed = Math.hypot(ux, uy, uz);
        const along = ux * tx + uy * ty + uz * tz;
        const cross = Math.min(Math.hypot(ux - along * tx, uy - along * ty, uz - along * tz), RAIL_SUCTION.crossCap * speed);
        asked[side] = Math.max(asked[side], 0.5 * WATER.density * RAIL_SUCTION.coefficient * cross * cross);
        limit[side] = Math.max(limit[side], RAIL_SUCTION.cap * WATER.density * WATER.gravity * Math.min(RAIL_SUCTION.depthCap, depth));
        fastest[side] = Math.max(fastest[side], speed);
      }
      for (let side = 0; side < 2; side += 1) {
        const arc = (sweep * lee[side]) / RAIL_BAND.facets;
        const open = Math.min(1, Math.max(0, (arc - RAIL_LATCH.arcMin) / (RAIL_LATCH.arcFull - RAIL_LATCH.arcMin)));
        const i = st * 2 + side;
        const path = dry[1 - side] > 0;
        if (this.ventLatched[i]) {
          if (!(asked[side] > limit[side])) this.ventLatched[i] = 0;
        } else if (asked[side] > limit[side] && arc > RAIL_LATCH.inception && path && fastest[side] > taylor) {
          this.ventLatched[i] = 1;
        }
        const target = this.ventLatched[i] ? 1 : 0;
        this.vented[i] += (target - this.vented[i]) * (1 - Math.exp(-h / RAIL_LATCH.lag));
        gate[side] = open * (1 - this.vented[i]);
        if (wet[side] > 0) {
          sides += 1;
          ventedSum += this.vented[i];
        }
        if (lee[side] > 0) {
          facets += lee[side];
          pressureSum += lee[side] * Math.min(asked[side], limit[side]);
          capSum += lee[side] * limit[side];
          if (asked[side] > limit[side]) capped += lee[side];
        }
      }
      for (const k of list) this.bandGate[k] = gate[this.bandSide[k] > 0 ? 1 : 0];
    }
    L.ventedShare = sides > 0 ? ventedSum / sides : 0;
    L.cappedShare = facets > 0 ? capped / facets : 0;
    L.pressurePa = facets > 0 ? pressureSum / facets : 0;
    L.capPa = facets > 0 ? capSum / facets : 0;
  }

  /**
   * The hollow over the deck this substep (`HOLLOW`'s note), from the patches' samples. One can stand only under an
   * upright rider (never lying, climbing on or duck-diving: those bodies and their board are in the water) on a board
   * the right way up with water running along it. Walking the stations from the end the flow meets first:
   * - each rail's deck edge is placed against the surface sampled at its own patches (`railDepth`);
   * - the hollow opens where the lower one first goes under, between that station and the one ahead of it (the board's
   *   end, if the first station is already under);
   * - a station has its air path while its low rail is under and its high rail is out. Both under: no vent, wet;
   * - with `deckHollow: 'dry'` (3.8j, `TRANSOM`), also while the board runs nose first and the tail's air path is open
   *   (the tail's bottom edge under, V/√(g·d_T) ≥ 2.5): then a station whose rails are both under is vented too. Every
   *   such station lies between the tail and the entry, since the entry is the first station from the nose with a rail
   *   under. The seal clock still runs from the entry, and the Froude cut still applies at each station's own depth.
   */
  private placeHollow(): void {
    this.hollowOpen = false;
    const { rider, stationPatches, stationLength, rotation } = this;
    if (this.hollowTail) {
      this.hollowTailOpen = false;
      this.hollowTailDepth = 0;
    }
    if (!rider?.attached || !rider.upright || !(rotation[4] > 0) || this.alongFlow === 0) return;
    const noseFirst = this.alongFlow > 0;
    const lead = noseFirst ? 1 : -1;
    const n = stationPatches.length;
    // 3.8j: the tail's air path, only on `'dry'` (so `'on'` reads exactly as it did) and only with the flow nose first.
    let tail = false;
    if (this.hollowTail && noseFirst) {
      this.hollowTailDepth = this.tailDepth();
      tail = transomDry(this.alongFlow, this.hollowTailDepth);
      this.hollowTailOpen = tail;
    }
    let entry = Number.NaN;
    let before = 0;
    for (let i = 0; i < n; i += 1) {
      const s = noseFirst ? n - 1 - i : i;
      const list = stationPatches[s];
      const last = list.length - 1;
      const left = railDepth(this.deckDepth(list[0]), this.deckDepth(list[Math.min(1, last)]));
      const right = railDepth(this.deckDepth(list[last]), this.deckDepth(list[Math.max(0, last - 1)]));
      const low = Math.max(left, right);
      this.hollowVent[s] = low > 0 && (Math.min(left, right) < 0 || tail) ? 1 : 0;
      if (Number.isNaN(entry) && low > 0) {
        const z = this.alongBoard[list[0]];
        entry = i === 0 || !Number.isFinite(before) ? z + (lead * stationLength) / 2 : z + (lead * stationLength * low) / (low - before);
      }
      before = low;
    }
    if (Number.isNaN(entry)) return;
    this.hollowEntry = entry;
    this.hollowSpeed = Math.abs(this.alongFlow);
    this.hollowOpen = true;
  }

  /**
   * How far the tail's bottom edge lies under the surface, m (−∞ out of the water; 3.8j, `TRANSOM`): along each strip,
   * the bottom's depth at the tail station's patch, carried half a station aft to the board's end by the slope to the
   * next station's patch (`railDepth`'s rule, along the board); the deepest strip's, so a banked tail reads its low
   * corner. The depths are taken against the surface sampled at each patch's own bottom point.
   */
  private tailDepth(): number {
    let deepest = -Infinity;
    for (const strip of this.strips) {
      if (strip.length < 2) continue;
      deepest = Math.max(deepest, railDepth(this.bottomDepth(strip[0]), this.bottomDepth(strip[1])));
    }
    return deepest;
  }

  /** How far patch `k`'s bottom lies under the surface sampled there, m (−∞ out of the water). */
  private bottomDepth(k: number): number {
    const sample = this.samples[k];
    if (!sample.wet || sample.outsideDomain) return -Infinity;
    return sample.surfaceY - this.point[k * 3 + 1];
  }

  /** How far patch `k`'s deck lies under the surface sampled at the patch, m (−∞ out of the water). */
  private deckDepth(k: number): number {
    const sample = this.samples[k];
    if (!sample.wet || sample.outsideDomain) return -Infinity;
    return sample.surfaceY - (this.point[k * 3 + 1] - this.normal[k * 3 + 1] * this.thickness[k]);
  }

  /**
   * The wet share (`hollowWetShare`) of what stands over the deck at `z` along the board (board frame, m), the deck
   * there `depth` m under the surface of `sample`, taken at the thing itself: a deck patch, or an upright rider's part
   * inside the planform. 1 (wet as the surface line says) with no hollow, at a station without an air path, and under
   * a lip or in a tube, whose water covers it from above. Broken water is the plume's air or a roller lens's own flow.
   */
  hollowWetAt(z: number, depth: number, sample: WaterSample): number {
    if (!this.hollowOpen || sample.covered || sample.waterFloorY !== undefined || sample.ceilingY !== undefined) return 1;
    const station = Math.min(this.hollowVent.length - 1, Math.max(0, Math.floor((z + this.shape.length / 2) / this.stationLength)));
    if (!this.hollowVent[station]) return 1;
    return hollowWetShare((this.hollowEntry - z) * Math.sign(this.alongFlow), this.hollowSpeed, depth, Math.max(sample.voidFraction ?? 0, sample.lensShare ?? 0));
  }

  /**
   * Sequential impulses keeping the slab's bottom and deck points above the seabed: along the bed's own normal, with
   * Coulomb friction in its plane (sand's, or wet reef's, Part C). On a flat bed the normal is up and the tangents
   * x and z, as before.
   */
  private resolveBed(h: number): void {
    const { count, arm, normal, samples, bedImpulse } = this;
    this.reefStrikeAge += h;
    bedImpulse.fill(0);
    let touching = false;
    for (let k = 0; k < count && !touching; k += 1) {
      const bed = samples[k].bedY;
      const y = this.centerOfMass.y + arm[k * 3 + 1];
      touching = bed > y - normal[k * 3 + 1] * this.thickness[k] - 0.05 || bed > y - 0.05;
    }
    if (!touching) return;
    const v = this.velocity;
    const w = this.angularVelocity;
    for (let iteration = 0; iteration < BED_ITERATIONS; iteration += 1) {
      for (let k = 0; k < count; k += 1) {
        const sample = samples[k];
        const bed = sample.bedY;
        const nx = sample.bedNormalX;
        const ny = sample.bedNormalY;
        const nz = sample.bedNormalZ;
        const reef = sample.bedMaterial === 'reef';
        const mu = reef ? REEF_FRICTION.board : BED_FRICTION;
        // The bed's tangents: x with its part along n removed, then t2 = t1 × n (x and z on a flat bed).
        let t1x = 1 - nx * nx;
        let t1y = -nx * ny;
        let t1z = -nx * nz;
        const t1n = Math.hypot(t1x, t1y, t1z);
        t1x /= t1n;
        t1y /= t1n;
        t1z /= t1n;
        const t2x = t1y * nz - t1z * ny;
        const t2y = t1z * nx - t1x * nz;
        const t2z = t1x * ny - t1y * nx;
        for (let face = 0; face < 2; face += 1) {
          const t = face === 0 ? 0 : this.thickness[k];
          const rx = arm[k * 3] - normal[k * 3] * t;
          const ry = arm[k * 3 + 1] - normal[k * 3 + 1] * t;
          const rz = arm[k * 3 + 2] - normal[k * 3 + 2] * t;
          const slot = (k * 2 + face) * 3;
          // How deep the point lies under the bed's plane, along its normal.
          const penetration = (bed - (this.centerOfMass.y + ry)) * ny;
          if (!(penetration > 0) && bedImpulse[slot + 1] === 0) continue;
          const vn = (v.x + w.y * rz - w.z * ry) * nx + (v.y + w.z * rx - w.x * rz) * ny + (v.z + w.x * ry - w.y * rx) * nz;
          if (reef && iteration === 0 && penetration > 0 && -vn > REEF_STRIKE_SPEED) this.reefStrikeAge = 0;
          const target = (BED_BIAS * Math.max(0, penetration - BED_SLOP)) / h;
          const inverse = this.inverseEffective(rx, ry, rz, nx, ny, nz);
          const total = Math.max(0, bedImpulse[slot + 1] + (target - vn) / inverse);
          const normalImpulse = total - bedImpulse[slot + 1];
          bedImpulse[slot + 1] = total;
          if (normalImpulse !== 0) this.bedWork(rx, ry, rz, nx * normalImpulse, ny * normalImpulse, nz * normalImpulse);
          // Coulomb friction in the bed's plane, within the cone of the accumulated normal impulse.
          const px = v.x + w.y * rz - w.z * ry;
          const py = v.y + w.z * rx - w.x * rz;
          const pz = v.z + w.x * ry - w.y * rx;
          const v1 = px * t1x + py * t1y + pz * t1z;
          const v2 = px * t2x + py * t2y + pz * t2z;
          if (!(Math.hypot(v1, v2) > 0) && bedImpulse[slot] === 0 && bedImpulse[slot + 2] === 0) continue;
          let f1 = bedImpulse[slot] - v1 / this.inverseEffective(rx, ry, rz, t1x, t1y, t1z);
          let f2 = bedImpulse[slot + 2] - v2 / this.inverseEffective(rx, ry, rz, t2x, t2y, t2z);
          const limit = mu * total;
          const magnitude = Math.hypot(f1, f2);
          if (magnitude > limit) {
            f1 *= limit / magnitude;
            f2 *= limit / magnitude;
          }
          const i1 = f1 - bedImpulse[slot];
          const i2 = f2 - bedImpulse[slot + 2];
          bedImpulse[slot] = f1;
          bedImpulse[slot + 2] = f2;
          if (i1 !== 0 || i2 !== 0) this.bedWork(rx, ry, rz, i1 * t1x + i2 * t2x, i1 * t1y + i2 * t2y, i1 * t1z + i2 * t2z);
        }
      }
    }
  }

  /** Apply a bed impulse and book its work, ½ J · (v_before + v_after) at the point. */
  private bedWork(rx: number, ry: number, rz: number, ix: number, iy: number, iz: number): void {
    const v = this.velocity;
    const w = this.angularVelocity;
    const before = ix * (v.x + w.y * rz - w.z * ry) + iy * (v.y + w.z * rx - w.x * rz) + iz * (v.z + w.x * ry - w.y * rx);
    this.impulseAt(rx, ry, rz, ix, iy, iz);
    const after = ix * (v.x + w.y * rz - w.z * ry) + iy * (v.y + w.z * rx - w.x * rz) + iz * (v.z + w.x * ry - w.y * rx);
    this.work.bed += (before + after) / 2;
    this.forces.bed.x += ix;
    this.forces.bed.y += iy;
    this.forces.bed.z += iz;
    // A bed impulse is applied outside the solve, and `impulseAt` turns it into exactly I⁻¹ (r × J), so its angular
    // impulse goes into the total as well as into its own entry.
    if (BoardBody.yawLedger) {
      this.yaw.bed += rz * ix - rx * iz;
      this.yaw.total += rz * ix - rx * iz;
    }
    if (BoardBody.rollLedger) {
      const about = this.rollOf(ry * iz - rz * iy, rz * ix - rx * iz, rx * iy - ry * ix);
      this.roll.bed += about;
      this.roll.total += about;
    }
    if (BoardBody.pitchLedger) {
      const about = this.pitchOf(ry * iz - rz * iy, rz * ix - rx * iz, rx * iy - ry * ix);
      this.pitch.bed += about;
      this.pitch.total += about;
    }
  }

  private impulseAt(rx: number, ry: number, rz: number, ix: number, iy: number, iz: number): void {
    this.velocity.x += ix * this.inverseMass;
    this.velocity.y += iy * this.inverseMass;
    this.velocity.z += iz * this.inverseMass;
    const tx = ry * iz - rz * iy;
    const ty = rz * ix - rx * iz;
    const tz = rx * iy - ry * ix;
    const J = this.worldInverseInertia;
    this.angularVelocity.x += J[0] * tx + J[1] * ty + J[2] * tz;
    this.angularVelocity.y += J[3] * tx + J[4] * ty + J[5] * tz;
    this.angularVelocity.z += J[6] * tx + J[7] * ty + J[8] * tz;
  }

  private inverseEffective(rx: number, ry: number, rz: number, nx: number, ny: number, nz: number): number {
    const cx = ry * nz - rz * ny;
    const cy = rz * nx - rx * nz;
    const cz = rx * ny - ry * nx;
    const J = this.worldInverseInertia;
    return this.inverseMass + cx * (J[0] * cx + J[1] * cy + J[2] * cz) + cy * (J[3] * cx + J[4] * cy + J[5] * cz) + cz * (J[6] * cx + J[7] * cy + J[8] * cz);
  }

  /**
   * How deep the board's shallowest face is under the surface, m (negative: some of it is out): its patches' upper faces
   * (the deck, or the bottom of a capsized board), each against the water sampled over it. Outside the water: −∞.
   */
  private plateDepth(): number {
    let shallowest = Infinity;
    for (let k = 0; k < this.count; k += 1) {
      const sample = this.samples[k];
      if (!sample.wet || sample.outsideDomain) return -Infinity;
      // Under a plain surface only: in a fold, under an overhang or against a steep face (the curl, a tube's water) the
      // water over the board is no free surface it is deep beneath. Both its sampled normal and its height graph's slope
      // must say so (the normal's sign alone is no outward convention in a fold).
      if (!(sample.normalY >= PLATE_SURFACE_NORMAL) || sample.slopeX * sample.slopeX + sample.slopeZ * sample.slopeZ > 1) return -Infinity;
      const y = this.point[k * 3 + 1];
      const upper = Math.max(y, y - this.normal[k * 3 + 1] * this.thickness[k]);
      shallowest = Math.min(shallowest, sample.surfaceY - upper);
    }
    return shallowest;
  }

  /**
   * The submerged plate's water inertia (duck-two-body), station by station, into the implicit system: each station's
   * other side's added mass along the board's normal at its centre (heave, and pitch through its arm), scaled by how far
   * the board is under (`plateShare`), in the water's density there.
   */
  private plateInertia(system: Float64Array): void {
    const { stationPatches, stationBeam, stationLocal, stationHeave, stationArm, rotation: r } = this;
    stationHeave.fill(0);
    if (this.wallAny) this.plateWall.fill(0);
    if (!this.plate) return;
    // The board's normal (its y axis), world.
    const nx = r[1]; const ny = r[4]; const nz = r[7];
    const a = this.direction;
    for (let i = 0; i < stationPatches.length; i += 1) {
      const list = stationPatches[i];
      let share = 0;
      let density = 0;
      for (const k of list) {
        share += this.plateShare[k];
        density += WATER.density * (1 - (this.samples[k].voidFraction ?? 0));
      }
      share /= list.length;
      density /= list.length;
      if (!(share > 0)) continue;
      const beam = stationBeam[i];
      const heave = share * density * PLATE_ADDED_MASS * beam * beam * this.stationLength;
      stationHeave[i] = heave;
      const lx = stationLocal[i * 3]; const ly = stationLocal[i * 3 + 1]; const lz = stationLocal[i * 3 + 2];
      const rx = r[0] * lx + r[1] * ly + r[2] * lz;
      const ry = r[3] * lx + r[4] * ly + r[5] * lz;
      const rz = r[6] * lx + r[7] * ly + r[8] * lz;
      stationArm[i * 3] = rx; stationArm[i * 3 + 1] = ry; stationArm[i * 3 + 2] = rz;
      a[0] = nx; a[1] = ny; a[2] = nz;
      a[3] = ry * nz - rz * ny; a[4] = rz * nx - rx * nz; a[5] = rx * ny - ry * nx;
      for (let p = 0; p < 6; p += 1) for (let q = 0; q < 6; q += 1) system[p * 6 + q] += heave * a[p] * a[q];
      if (this.wallAny) {
        // Ruling 3 (`WATER_INERTIA`): the other side's added mass takes the wall water's acceleration along the board's
        // normal, from the station's patches in it (their smoothed accelerations, by their share of the station).
        let along = 0;
        for (const k of list) if (this.samples[k].wallWater) along += this.wallAccel[3 * k] * nx + this.wallAccel[3 * k + 1] * ny + this.wallAccel[3 * k + 2] * nz;
        const push = (heave * along * this.substepSpan) / list.length;
        for (let d = 0; d < 6; d += 1) this.plateWall[d] += push * a[d];
      }
    }
  }

  /**
   * C2's ruling 28, decision 8 (`WaterSample.flowAccel`): patch k takes the water's own material acceleration, as the
   * water reports it, along the surface's normal (ux, uy, uz), m/s². Nothing is differenced; the smoothing and the cap
   * are the other rules' (`WATER_INERTIA`), and the state is kept the same way, so a patch that crosses between a water
   * that reports its acceleration and one that does not keeps one smoothed history.
   */
  private waterAccel(k: number, sample: WaterSample, h: number, ux: number, uy: number, uz: number): number {
    const o = 3 * k;
    const acc = this.wallAccel;
    const flow = this.wallFlow;
    const share = this.wallSeen[k] !== 0 && h > 0 ? Math.min(1, h / WATER_INERTIA.smoothing) : 1;
    acc[o] += ((sample.flowAccelX ?? 0) - acc[o]) * share;
    acc[o + 1] += ((sample.flowAccelY ?? 0) - acc[o + 1]) * share;
    acc[o + 2] += ((sample.flowAccelZ ?? 0) - acc[o + 2]) * share;
    const size = Math.sqrt(acc[o] * acc[o] + acc[o + 1] * acc[o + 1] + acc[o + 2] * acc[o + 2]);
    if (size > WATER_INERTIA.cap) {
      const scale = WATER_INERTIA.cap / size;
      acc[o] *= scale;
      acc[o + 1] *= scale;
      acc[o + 2] *= scale;
    }
    this.wallSeen[k] = 1;
    this.wallAny = true;
    flow[o] = sample.flowX;
    flow[o + 1] = sample.flowY;
    flow[o + 2] = sample.flowZ;
    const at = this.wallPoint;
    at[o] = this.point[o];
    at[o + 1] = this.point[o + 1];
    at[o + 2] = this.point[o + 2];
    return acc[o] * ux + acc[o + 1] * uy + acc[o + 2] * uz;
  }

  /**
   * Ruling 3 (`WATER_INERTIA`): patch k's wall water's smoothed acceleration along the surface's normal (ux, uy, uz), m/s²,
   * from its sample this substep of length `h`; its state kept for the next.
   */
  private wallInertia(k: number, sample: WaterSample, h: number, ux: number, uy: number, uz: number): number {
    const o = 3 * k;
    const acc = this.wallAccel;
    const flow = this.wallFlow;
    if (this.wallSeen[k] !== 0 && h > 0) {
      const share = Math.min(1, h / WATER_INERTIA.smoothing);
      acc[o] += ((sample.flowX - flow[o]) / h - acc[o]) * share;
      acc[o + 1] += ((sample.flowY - flow[o + 1]) / h - acc[o + 1]) * share;
      acc[o + 2] += ((sample.flowZ - flow[o + 2]) / h - acc[o + 2]) * share;
      const size = Math.sqrt(acc[o] * acc[o] + acc[o + 1] * acc[o + 1] + acc[o + 2] * acc[o + 2]);
      if (size > WATER_INERTIA.cap) {
        const scale = WATER_INERTIA.cap / size;
        acc[o] *= scale;
        acc[o + 1] *= scale;
        acc[o + 2] *= scale;
      }
    }
    this.wallSeen[k] = 1;
    this.wallAny = true;
    flow[o] = sample.flowX;
    flow[o + 1] = sample.flowY;
    flow[o + 2] = sample.flowZ;
    return acc[o] * ux + acc[o + 1] * uy + acc[o + 2] * uz;
  }

  /**
   * Ruling 3 (`WATER_INERTIA`), following the water (`WaterSample.wallFollow`): patch k's wall water's smoothed material
   * acceleration along the surface's normal (ux, uy, uz), m/s². Its last sample's water, at x_last with u_last a substep
   * (`lastSpan`) ago, has moved to x_last + u_last·lastSpan: the flow there now, less u_last, over lastSpan, is Du/Dt. The
   * smoothing and the cap are the path rule's (`wallInertia`); its state kept for the next.
   */
  private wallFollowing(k: number, sample: WaterSample, water: SurfWater, ux: number, uy: number, uz: number): number {
    const o = 3 * k;
    const acc = this.wallAccel;
    const flow = this.wallFlow;
    const at = this.wallPoint;
    const span = this.lastSpan;
    if (this.wallSeen[k] !== 0 && span > 0) {
      const moved = water.sampleAt(at[o] + flow[o] * span, at[o + 1] + flow[o + 1] * span, at[o + 2] + flow[o + 2] * span, this.wallScratch);
      const share = Math.min(1, span / WATER_INERTIA.smoothing);
      acc[o] += ((moved.flowX - flow[o]) / span - acc[o]) * share;
      acc[o + 1] += ((moved.flowY - flow[o + 1]) / span - acc[o + 1]) * share;
      acc[o + 2] += ((moved.flowZ - flow[o + 2]) / span - acc[o + 2]) * share;
      const size = Math.sqrt(acc[o] * acc[o] + acc[o + 1] * acc[o + 1] + acc[o + 2] * acc[o + 2]);
      if (size > WATER_INERTIA.cap) {
        const scale = WATER_INERTIA.cap / size;
        acc[o] *= scale;
        acc[o + 1] *= scale;
        acc[o + 2] *= scale;
      }
    }
    this.wallSeen[k] = 1;
    this.wallAny = true;
    flow[o] = sample.flowX;
    flow[o + 1] = sample.flowY;
    flow[o + 2] = sample.flowZ;
    at[o] = this.point[o];
    at[o + 1] = this.point[o + 1];
    at[o + 2] = this.point[o + 2];
    return acc[o] * ux + acc[o + 1] * uy + acc[o + 2] * uz;
  }

  /** The submerged plate's inertia impulses this substep: the ledgers, and the water's reaction, spread over each station. */
  private settlePlate(dvx: number, dvy: number, dvz: number, dwx: number, dwy: number, dwz: number, avx: number, avy: number, avz: number, awx: number, awy: number, awz: number): void {
    if (!this.plate) return;
    const { stationPatches, stationHeave, stationArm, rotation: r } = this;
    const nx = r[1]; const ny = r[4]; const nz = r[7];
    for (let i = 0; i < stationPatches.length; i += 1) {
      const heave = stationHeave[i];
      if (!(heave > 0)) continue;
      const rx = stationArm[i * 3]; const ry = stationArm[i * 3 + 1]; const rz = stationArm[i * 3 + 2];
      const cx = ry * nz - rz * ny; const cy = rz * nx - rx * nz; const cz = rx * ny - ry * nx;
      const change = dvx * nx + dvy * ny + dvz * nz + dwx * cx + dwy * cy + dwz * cz;
      const mean = avx * nx + avy * ny + avz * nz + awx * cx + awy * cy + awz * cz;
      const inertia = -heave * change;
      this.work.addedMass += inertia * mean;
      this.forces.addedMass.x += inertia * nx;
      this.forces.addedMass.y += inertia * ny;
      this.forces.addedMass.z += inertia * nz;
      if (BoardBody.yawLedger) this.yaw.addedMass += inertia * cy;
      if (BoardBody.rollLedger) this.roll.addedMass += inertia * this.rollOf(cx, cy, cz);
      if (BoardBody.pitchLedger) this.pitch.addedMass += inertia * this.pitchOf(cx, cy, cz);
      // The water takes the heave's impulse back, shared by the station's patches.
      const list = stationPatches[i];
      for (const k of list) {
        this.reaction[k * 3] += (inertia * nx) / list.length;
        this.reaction[k * 3 + 1] += (inertia * ny) / list.length;
        this.reaction[k * 3 + 2] += (inertia * nz) / list.length;
      }
    }
  }

  /**
   * The twist ω × Iω that a fast loose board puts on itself by turning, N·m, over a substep. It only leads the spin round: it is taken at the substep's middle (the implicit midpoint rule, the
   * middle found in `TWIST_ROUNDS` rounds, the energy then set right to the last digit), where it neither feeds nor brakes it. Taken at the start, as under a surfer, whose board turns slowly, it adds
   * energy in every substep, and the more the faster: a board thrown up at 22 rad/s had three times the energy after a second and was no number after 2.7 s, and the sea stopped (2026-12-31).
   * What it leaves: the lie goes on with the spin of the substep's end, so the axis of a board that whirls at 44 rad/s wanders by 7° in a second and a half, and at 90 rad/s by up to 17°.
   */
  private ownTwist(h: number, Iw: readonly number[]): [number, number, number] {
    const { worldInertia: I, worldInverseInertia: J, angularVelocity: w } = this;
    let ex = w.x, ey = w.y, ez = w.z;
    for (let round = 0; round < TWIST_ROUNDS; round += 1) {
      const mx = (w.x + ex) / 2, my = (w.y + ey) / 2, mz = (w.z + ez) / 2;
      const lx = I[0] * mx + I[1] * my + I[2] * mz, ly = I[3] * mx + I[4] * my + I[5] * mz, lz = I[6] * mx + I[7] * my + I[8] * mz;
      const tx = my * lz - mz * ly, ty = mz * lx - mx * lz, tz = mx * ly - my * lx;
      ex = w.x - h * (J[0] * tx + J[1] * ty + J[2] * tz);
      ey = w.y - h * (J[3] * tx + J[4] * ty + J[5] * tz);
      ez = w.z - h * (J[6] * tx + J[7] * ty + J[8] * tz);
    }
    const lx = I[0] * ex + I[1] * ey + I[2] * ez, ly = I[3] * ex + I[4] * ey + I[5] * ez, lz = I[6] * ex + I[7] * ey + I[8] * ez;
    const after = ex * lx + ey * ly + ez * lz, right = after > 0 ? Math.sqrt((w.x * Iw[0] + w.y * Iw[1] + w.z * Iw[2]) / after) : 1;
    return [(Iw[0] - right * lx) / h, (Iw[1] - right * ly) / h, (Iw[2] - right * lz) / h];
  }

  private updateRotation(): void {
    const { x, y, z, w } = this.orientation;
    const r = this.rotation;
    r[0] = 1 - 2 * (y * y + z * z);
    r[1] = 2 * (x * y - z * w);
    r[2] = 2 * (x * z + y * w);
    r[3] = 2 * (x * y + z * w);
    r[4] = 1 - 2 * (x * x + z * z);
    r[5] = 2 * (y * z - x * w);
    r[6] = 2 * (x * z - y * w);
    r[7] = 2 * (y * z + x * w);
    r[8] = 1 - 2 * (x * x + y * y);
    rotateTensor(r, this.bodyInertia, this.worldInertia, this.tensorScratch);
    rotateTensor(r, this.bodyInverseInertia, this.worldInverseInertia, this.tensorScratch);
  }

  private rotate(v: Vec, out: Vector3): Vector3 {
    const r = this.rotation;
    return out.set(r[0] * v.x + r[1] * v.y + r[2] * v.z, r[3] * v.x + r[4] * v.y + r[5] * v.z, r[6] * v.x + r[7] * v.y + r[8] * v.z);
  }

  private rotateArray(values: Float64Array, k: number, out: Vector3): Vector3 {
    const r = this.rotation;
    const x = values[k * 3];
    const y = values[k * 3 + 1];
    const z = values[k * 3 + 2];
    return out.set(r[0] * x + r[1] * y + r[2] * z, r[3] * x + r[4] * y + r[5] * z, r[6] * x + r[7] * y + r[8] * z);
  }

  private syncPosition(): void {
    this.position.copy(this.centerOfMass).add(this.rotate(this.boardOffset, this.scratch));
    this.lastPosition.copy(this.position);
  }
}
