import { SPILLING_CURL } from '../SpillingCurl';

/**
 * When a breaking crest's foam starts (docs/research/foam-engine/START.md). While a lip falls it holds its own share of what
 * the wave loses; the rest either makes no foam until the landing, or feeds the front from the first moment.
 *
 *   landing  no foam before the lip has landed, anywhere: the owner's word of 11 October 2026;
 *   steep    foam from the first moment on the reef's very steep strip only (`onSteepStrip`);
 *   crest    foam from the first moment on every wave.
 */
export const FOAM_STARTS = ['landing', 'steep', 'crest'] as const;
export type FoamStart = (typeof FOAM_STARTS)[number];
export const FOAM_START: FoamStart = 'steep';

/** How much of a place, x along the beach and z across it, m, is the very steep strip: 0 none of it, 1 all. */
export type SteepStrip = (x: number, z: number) => number;

/** The Canyon's very steep strip. There is none yet: whoever builds it answers here, and nothing else in the engine has to change. */
export const onSteepStrip: SteepStrip = () => 0;

/** A thin lip on the very steep strip lands this much sooner than the spilling curl's: after 0.36 √H s, not 0.6 √H (B). */
export const STEEP_CLOCK = 0.36 / SPILLING_CURL.impactClock;
