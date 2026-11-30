/**
 * 3.6z Part A2's substep probe (README Part A2): `scripts/stability-ride.ts` run unchanged, with a read-only wrapper on
 * `AttachedRider.finish` (the substep that ends with `endStep`'s four tests) that keeps the last 60 substeps' posture
 * error, limit, flight time, capture margin, body position and posture target, and prints them as `sub` rows when the
 * rider separates. Reads only; writes nothing the game reads.
 */
import './sub-patch';
import '../../../../scripts/stability-ride';
