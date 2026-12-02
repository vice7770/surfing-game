/**
 * The hollow over a banked planing deck (deck-hollow, 2026-11-10; opt-in, `BoardBodyOptions.deckHollow`, the
 * `?deckHollow=on` dev switch; `?deckHollow=dry` adds the tail's air path, `TRANSOM`). The cause: a loaded board banked in a turn runs with its low rail and part of its deck
 * below the surface around it, but the water does not lie on that deck. The flow leaves the low rail and an air-open
 * hollow stands over the deck behind the point where the rail went under, until the water falls back in. So what
 * stands in the hollow (the deck's own skin, an upright rider's legs) is dry down to the deck, for a time.
 *
 * The rule is the water-physics advisor's, provisional (docs/research/water-physics/consult-log.md, the row of
 * 2026-11-10, "the hollow over a banked planing deck"), and its three numbers are that row's:
 * - a station `distance` behind where the low rail goes under has been open for t = distance / speed, `speed` the
 *   water's along the board;
 * - the hollow seals T = `seal`·√(depth / g) after it opens, `depth` the deck's depth under the surface sampled there
 *   (impact-to-seal time of a cavity, independent of speed: Bergmann et al. 2009 measured 2.49, Glasheen & McMahon
 *   1996 as quoted there about 2.3);
 * - the wet share goes 0 → 1 by smoothstep from `closing`·T to T (the ramp's form is the advisor's inference);
 * - below a depth Froude number speed / √(g·depth) of `planing` the board is off the plane and nothing separates: wet.
 */
export const HOLLOW = { seal: 2.3, closing: 0.6, planing: 1.5 } as const;

const GRAVITY = 9.81;

/**
 * The wet share, 0–1, of what stands in the hollow over the deck: 0 open (dry between the surface line and the deck),
 * 1 as if the surface lay flat over it. `distance` m behind the low rail's entry, `speed` m/s of the water along the
 * board, `depth` m of the deck under the sampled surface, and `foam`, the share of broken water there (0–1): a
 * turbulent bore has no clean separation, so the hollow fades out with it.
 */
export function hollowWetShare(distance: number, speed: number, depth: number, foam = 0): number {
  if (!(depth > 0)) return 1;
  if (!(speed >= HOLLOW.planing * Math.sqrt(GRAVITY * depth))) return 1;
  const age = Math.max(0, distance) / speed / (HOLLOW.seal * Math.sqrt(depth / GRAVITY));
  const x = Math.min(1, Math.max(0, (age - HOLLOW.closing) / (1 - HOLLOW.closing)));
  const sealed = x * x * (3 - 2 * x);
  return sealed + (1 - sealed) * Math.min(1, Math.max(0, foam));
}

/**
 * The air path at the tail (3.8j, `deckHollow: 'dry'`, the `?deckHollow=dry` dev switch; Vicente's rule 12 of
 * 2026-12-02, "keeping your legs elevated and mostly dry above the water's surface"). The rule is the water-physics
 * advisor's, and its form is the advisor's inference [I] (`docs/research/stability/after-turn/advisor-drag.md` §1 on
 * `claude/after-turn`; the consult log's row of 2026-12-02):
 * - a planing hull's transom runs dry, the water leaving its bottom edge clean with the air open behind it, above a
 *   transom-draft Froude number V/√(g·d_T) of about `froude` (Haase et al. 2016 and its review: Robards & Doctors 2003
 *   and Maki et al. 2006 about 2.5, Hadler et al. 2007 2–2.5 for a transom beam over draft of 1–3.5; Haase's own
 *   catamaran dry at 2.5 in the tank, 2.4 in URANS and 2.2 at full-scale Reynolds number; a ship's number applied to a
 *   surfboard's tail is the advisor's transfer). CFD of a surfboard under 70 kgf at 6 m/s puts the surface about 0.17 m
 *   below the tail (D'Ambrosio 2020, fig. 7b);
 * - so, while the tail's bottom edge is under and V/√(g·d_T) ≥ `froude`, the stations whose rails are both under, from
 *   the tail forward to the hollow's entry, have an air path from the tail. `HOLLOW`'s Froude cut and seal clock stay as
 *   they are. `V` is the hollow's speed, the water's along the board; `d_T` the tail's bottom edge under the surface.
 */
export const TRANSOM = { froude: 2.5 } as const;

/** Whether the tail's air path is open (`TRANSOM`): its bottom edge `depth` m under the surface, the water along the board at `speed` m/s. */
export function transomDry(speed: number, depth: number): boolean {
  return depth > 0 && speed >= TRANSOM.froude * Math.sqrt(GRAVITY * depth);
}

/**
 * How far a rail's deck edge lies under the surface, m (negative: above it), from the depths of the two deck patches
 * nearest it across the board, `outer` and `inner`, evenly spaced: the edge is half a spacing past the outer one.
 */
export function railDepth(outer: number, inner: number): number {
  return Number.isFinite(outer) && Number.isFinite(inner) ? outer + (outer - inner) / 2 : outer;
}
